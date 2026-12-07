-- =============================================================
--  Update 26: Private E-Mail-Adressen nicht mehr herausgeben
--  Discord-Konten (public.personen) melden sich mit ihrer echten
--  Discord-E-Mail an. Diese Adressen wurden bisher in der
--  Personalverwaltung (Recht personal_verwalten) und in der
--  Admin-Kontenübersicht ausgeliefert. Ab jetzt nie mehr.
--  Die Kanzlei-Logins (@wiwang.de) bleiben sichtbar.
-- =============================================================

create or replace function public.admin_list_users()
 returns table(id uuid, email text, created_at timestamp with time zone, last_sign_in_at timestamp with time zone, is_admin boolean, gesperrt boolean)
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
begin
  if not public.hat_recht('personal_verwalten') then raise exception 'Keine Berechtigung'; end if;
  return query
    select u.id,
           case when exists (select 1 from public.personen p where p.user_id = u.id) then null else u.email::text end,
           u.created_at, u.last_sign_in_at,
           public.ist_admin_konto(u.id),
           coalesce(u.banned_until > now(), false)
      from auth.users u order by u.created_at;
end $function$;

CREATE OR REPLACE FUNCTION public.admin_konten()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not public.is_admin() then raise exception 'Nur für Admins'; end if;
  return jsonb_build_object(
    'personen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'user_id', p.user_id, 'status', p.status, 'ist_admin', p.ist_admin,
               'discord_name', p.discord_name, 'discord_benutzer', p.discord_benutzer, 'discord_id', p.discord_id,
               'avatar_url', p.avatar_url, 'server_mitglied', p.server_mitglied, 'server_geprueft_am', p.server_geprueft_am,
               'created_at', p.created_at, 'freigegeben_am', p.freigegeben_am,
               'letzte_anmeldung', greatest(u.last_sign_in_at, (select max(c2.zuletzt_aktiv) from public.charaktere c2 where c2.person_id = p.user_id)),
               'ich', p.user_id = public.meine_person(),
               'charaktere', coalesce((
                 select jsonb_agg(jsonb_build_object(
                          'id', c.id, 'user_id', c.user_id, 'status', c.status, 'uebernommen', c.uebernommen,
                          'art', c.art, 'mandant_id', c.mandant_id, 'mandant_name', m.name, 'notiz', c.notiz,
                          'name', coalesce(nullif(trim(pr.anzeigename), ''), c.name),
                          'created_at', c.created_at, 'freigegeben_am', c.freigegeben_am, 'zuletzt_aktiv', c.zuletzt_aktiv,
                          'rang', case when c.art = 'mandant' then 'Mandant'
                                       when r.ist_sonstiges then coalesce(nullif(pr.rang_eigen, ''), r.name) else r.name end,
                          'profil_status', pr.status)
                        order by c.created_at)
                   from public.charaktere c
                   left join public.profiles pr on pr.user_id = c.user_id
                   left join public.raenge r on r.id = pr.rang_id
                   left join public.mandanten m on m.id = c.mandant_id
                  where c.person_id = p.user_id), '[]'::jsonb))
             order by (p.status = 'wartet') desc, p.created_at desc)
        from public.personen p join auth.users u on u.id = p.user_id), '[]'::jsonb),
    'ohne_discord', coalesce((
      select jsonb_agg(jsonb_build_object(
               'user_id', pr.user_id, 'name', coalesce(nullif(trim(pr.anzeigename), ''), split_part(u.email, '@', 1)),
               'email', u.email, 'letzte_anmeldung', u.last_sign_in_at, 'profil_status', pr.status,
               'gesperrt', coalesce(u.banned_until > now(), false),
               'ist_admin', exists (select 1 from public.admins a where a.user_id = pr.user_id))
             order by pr.anzeigename)
        from public.profiles pr join auth.users u on u.id = pr.user_id
       where not exists (select 1 from public.charaktere c where c.user_id = pr.user_id)), '[]'::jsonb));
end $function$;
