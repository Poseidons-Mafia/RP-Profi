-- =============================================================
--  Wiwang Law – Update 34: Sicherheit – fremde Discord-Konten nicht übernehmbar
--
--  Voraussetzung: Update 11 (Discord-Login), Update 26. Kann gefahrlos mehrfach
--  ausgeführt werden. Behebt mehrere Wege, über die jemand das Discord-Konto
--  (Person) eines anderen Mitglieds auf der Website hätte übernehmen können:
--
--  1. Kette „Passwort setzen → als Charakter anmelden → Passwort der Person setzen“:
--     Wer „Personal verwalten“ darf, konnte das Passwort eines fremden Charakters
--     setzen, sich als dieser Charakter anmelden und dort mit person_passwort_setzen()
--     ein Passwort für das Discord-Konto des Opfers festlegen (und bekam dessen
--     private Discord-E-Mail zurück). Damit gehörte ihm das ganze Konto samt aller
--     Charaktere und Mandanten-Zugänge.
--     → admin_set_password() setzt keine Passwörter mehr für Charaktere, die zu
--       einem Discord-Konto gehören (die melden sich nur über Discord an).
--     → person_passwort_setzen() geht nur noch in der Sitzung der Person selbst und
--       nur kurz nach einer Anmeldung mit Discord (höchstens 60 Minuten alt).
--     → mein_konto() gibt die Discord-E-Mail nur noch der Person selbst heraus,
--       nicht mehr einer Charakter-Sitzung.
--  2. Vorab angelegte Konten (Supabase verknüpft eine Discord-Anmeldung automatisch
--     mit einem vorhandenen Konto derselben bestätigten E-Mail): Wer ein Konto mit
--     der E-Mail eines künftigen Mitglieds anlegt, hätte dessen Discord-Anmeldung
--     „geerbt“. → Ein Discord-Konto (personen) darf nur zu einem echten, über Discord
--     angelegten Login gehören (Trigger personen_schutz); Charaktere, Profile und
--     StA-Zugänge mit nachträglich angehängter Discord-Anmeldung verlieren alle Rechte
--     (_fremd_verknuepft).
--  3. charakter_uebernehmen() übernimmt nur reine E-Mail-Konten.
-- =============================================================

-- ---------- Hilfsfunktion: Konto mit fremd angehängter Discord-Anmeldung ----------
-- Discord-Anmeldungen gehören ausschließlich zu Personen. Hat ein Charakter, ein
-- Mitarbeiter-Profil oder ein StA-Zugang eine Discord-Anmeldung, wurde sie über die
-- automatische E-Mail-Verknüpfung von Supabase angehängt → solche Sitzungen sperren.
create or replace function public._fremd_verknuepft(p_user uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select p_user is not null
     and exists (select 1 from auth.identities i where i.user_id = p_user and i.provider = 'discord')
     and (exists (select 1 from public.charaktere c where c.user_id = p_user)
          or exists (select 1 from public.profiles pr where pr.user_id = p_user)
          or exists (select 1 from public.sta_zugaenge s where s.user_id = p_user)
          or coalesce((select u.raw_app_meta_data ->> 'provider' from auth.users u where u.id = p_user), 'discord') <> 'discord');
$$;
revoke execute on function public._fremd_verknuepft(uuid) from public, anon, authenticated;

create or replace function public._konto_aktiv(p_user uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select not exists (
    select 1 from auth.users u where u.id = p_user and u.banned_until > now()
  )
  and not exists (
    select 1 from public.charaktere c join public.personen p on p.user_id = c.person_id
     where c.user_id = p_user and (c.status <> 'frei' or p.status <> 'frei')
  )
  and not public._fremd_verknuepft(p_user);
$$;

create or replace function public.meine_person() returns uuid
language sql stable security definer set search_path = ''
as $$
  select case when public._fremd_verknuepft(auth.uid()) then null else coalesce(
    (select user_id from public.personen where user_id = auth.uid()),
    (select person_id from public.charaktere where user_id = auth.uid())) end;
$$;

create or replace function public._portal_charakter() returns public.charaktere
language sql stable security definer set search_path = ''
as $$
  select ch.* from public.charaktere ch join public.personen p on p.user_id = ch.person_id
   where ch.user_id = auth.uid() and ch.art = 'mandant' and ch.status = 'frei' and p.status = 'frei'
     and not public._fremd_verknuepft(auth.uid());
$$;

create or replace function public.mein_mandant() returns uuid
language sql stable security definer set search_path = ''
as $$
  select c.mandant_id from public.charaktere c join public.personen p on p.user_id = c.person_id
   where c.user_id = auth.uid() and c.art = 'mandant' and c.status = 'frei' and p.status = 'frei'
     and not public._fremd_verknuepft(auth.uid());
$$;

create or replace function public._sta_konto() returns public.sta_zugaenge
language sql stable security definer set search_path = ''
as $$
  select z.* from public.sta_zugaenge z join auth.users u on u.id = z.user_id
   where z.user_id = auth.uid() and z.aktiv and coalesce(u.banned_until <= now(), true)
     and not public._fremd_verknuepft(auth.uid());
$$;

-- ---------- Schutz: personen nur für echte Discord-Logins ----------
create or replace function public.personen_schutz() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  u auth.users;
begin
  select * into u from auth.users where id = new.user_id;
  if u.id is null then raise exception 'Login nicht gefunden'; end if;
  -- nur Logins, die über Discord angelegt wurden (keine Charaktere, Mitarbeiter-, StA- oder Altkonten)
  if coalesce(u.raw_app_meta_data ->> 'provider', '') <> 'discord'
     or u.raw_app_meta_data ? 'wiwang'
     or exists (select 1 from auth.identities i where i.user_id = new.user_id and i.provider <> 'discord')
     or exists (select 1 from public.charaktere c where c.user_id = new.user_id)
     or exists (select 1 from public.profiles pr where pr.user_id = new.user_id)
     or exists (select 1 from public.sta_zugaenge s where s.user_id = new.user_id) then
    raise exception 'Dieses Login ist kein reines Discord-Konto und kann nicht als Discord-Konto geführt werden'
      using errcode = '42501';
  end if;
  -- die gespeicherte Discord-ID muss zur Discord-Anmeldung dieses Logins gehören
  if new.discord_id is not null and not exists (
    select 1 from auth.identities i
     where i.user_id = new.user_id and i.provider = 'discord'
       and (i.provider_id = new.discord_id or i.identity_data ->> 'provider_id' = new.discord_id
            or i.identity_data ->> 'sub' = new.discord_id)) then
    raise exception 'Discord-ID passt nicht zur Anmeldung' using errcode = '42501';
  end if;
  return new;
end $$;
revoke execute on function public.personen_schutz() from public, anon, authenticated;

drop trigger if exists personen_schutz on public.personen;
create trigger personen_schutz before insert or update of user_id, discord_id on public.personen
  for each row execute function public.personen_schutz();

-- ---------- Passwort der Person: nur selbst, nur kurz nach der Discord-Anmeldung ----------
create or replace function public.person_passwort_setzen(p_passwort text) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_person uuid := public.meine_person();
  v_email text;
  v_frisch boolean;
begin
  if v_person is null then raise exception 'Kein Discord-Konto verknüpft'; end if;
  -- Nicht aus einer Charakter-Sitzung heraus: Wer (z. B. über ein gesetztes Passwort) nur einen
  -- Charakter benutzt, darf damit nicht das ganze Discord-Konto übernehmen.
  if auth.uid() is distinct from v_person then
    raise exception 'Aus Sicherheitsgründen geht das nur direkt nach der Anmeldung mit Discord: abmelden, mit Discord anmelden und in der Charakterauswahl „Passwort“ wählen.';
  end if;
  -- Nur mit frischer Discord-Anmeldung (höchstens 60 Minuten alt), nicht mit einem bloßen Passwort-Login
  select exists (
    select 1 from jsonb_array_elements(case when jsonb_typeof(auth.jwt() -> 'amr') = 'array' then auth.jwt() -> 'amr' else '[]'::jsonb end) a
     where a ->> 'method' = 'oauth'
       and coalesce((a ->> 'timestamp')::bigint, 0) >= extract(epoch from now())::bigint - 3600)
    into v_frisch;
  if not v_frisch then
    raise exception 'Bitte melde dich zuerst neu mit Discord an (aus Sicherheitsgründen höchstens eine Stunde vorher) und lege das Passwort dann direkt fest.';
  end if;
  if (select status from public.personen where user_id = v_person) <> 'frei' then
    raise exception 'Erst nach der Freigabe möglich';
  end if;
  if length(coalesce(p_passwort, '')) < 8 then raise exception 'Das Passwort muss mindestens 8 Zeichen haben'; end if;
  select email into v_email from auth.users where id = v_person;
  if coalesce(v_email, '') = '' then raise exception 'Dein Discord-Konto hat keine E-Mail-Adresse'; end if;
  update auth.users
     set encrypted_password = extensions.crypt(p_passwort, extensions.gen_salt('bf')),
         email_confirmed_at = coalesce(email_confirmed_at, now()),
         updated_at = now()
   where id = v_person;
  return v_email;
end $$;

-- ---------- mein_konto: Discord-E-Mail nur für die Person selbst ----------
create or replace function public.mein_konto() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_person uuid;
  v_art text;
  p public.personen;
  u auth.users;
  z public.sta_zugaenge;
begin
  if v_uid is null then return jsonb_build_object('art', 'abgemeldet'); end if;
  if public._fremd_verknuepft(v_uid) then return jsonb_build_object('art', 'unbekannt'); end if;
  if exists (select 1 from public.personen where user_id = v_uid) then
    v_art := 'person'; v_person := v_uid;
  elsif exists (select 1 from public.charaktere where user_id = v_uid) then
    select person_id, case when art = 'mandant' then 'mandant' else 'charakter' end
      into v_person, v_art from public.charaktere where user_id = v_uid;
  elsif exists (select 1 from public.sta_zugaenge where user_id = v_uid) then
    select * into z from public.sta_zugaenge where user_id = v_uid;
    return jsonb_build_object('art', 'sta', 'sta', jsonb_build_object('name', z.name, 'aktiv', z.aktiv));
  elsif exists (select 1 from auth.identities where user_id = v_uid and provider = 'discord') then
    v_art := 'neu';
  elsif exists (select 1 from public.profiles where user_id = v_uid) then
    v_art := 'mitglied';
  else
    v_art := 'unbekannt';
  end if;
  if v_person is null then return jsonb_build_object('art', v_art); end if;

  select * into p from public.personen where user_id = v_person;
  select * into u from auth.users where id = v_person;
  return jsonb_build_object(
    'art', v_art,
    'person', jsonb_build_object(
      'status', p.status, 'ist_admin', p.ist_admin,
      'discord_name', p.discord_name, 'discord_benutzer', p.discord_benutzer, 'avatar_url', p.avatar_url,
      'server_mitglied', p.server_mitglied, 'server_geprueft_am', p.server_geprueft_am,
      -- private Discord-E-Mail nur in der Sitzung der Person selbst (nie in einer Charakter-Sitzung)
      'email', case when v_uid = v_person then u.email end,
      'hat_passwort', coalesce(u.encrypted_password, '') <> ''),
    'charaktere', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', c.id,
               'art', c.art,
               'name', coalesce(nullif(trim(pr.anzeigename), ''), c.name),
               'status', c.status,
               'aktiv', c.user_id is not distinct from v_uid,
               'zuletzt_aktiv', c.zuletzt_aktiv,
               'created_at', c.created_at,
               'rang', case when c.art = 'mandant' then 'Mandant'
                            when r.ist_sonstiges then coalesce(nullif(pr.rang_eigen, ''), r.name) else r.name end,
               'profil_status', pr.status)
             order by c.created_at)
        from public.charaktere c
        left join public.profiles pr on pr.user_id = c.user_id
        left join public.raenge r on r.id = pr.rang_id
       where c.person_id = v_person), '[]'::jsonb));
end $$;

-- ---------- Passwort setzen (Personal): nie für Charaktere eines Discord-Kontos ----------
create or replace function public.admin_set_password(p_user_id uuid, p_password text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  ziel_rechte jsonb;
begin
  if not public.hat_recht('personal_verwalten') then raise exception 'Keine Berechtigung'; end if;
  if not exists (select 1 from public.profiles where user_id = p_user_id) then
    raise exception 'Passwörter können hier nur für Mitarbeiter-Profile gesetzt werden';
  end if;
  -- Charaktere gehören zu einem Discord-Konto und melden sich nur darüber an. Ein Passwort würde es
  -- anderen erlauben, sich als dieser Charakter anzumelden – das gibt es nicht (auch nicht für den Admin).
  if exists (select 1 from public.charaktere where user_id = p_user_id)
     or exists (select 1 from public.personen where user_id = p_user_id)
     or exists (select 1 from auth.identities where user_id = p_user_id and provider <> 'email') then
    raise exception 'Dieser Zugang gehört zu einem Discord-Konto – die Anmeldung läuft nur über Discord, ein Passwort lässt sich hier nicht setzen.';
  end if;
  if not public.is_admin() then
    if public._ist_admin_ziel(p_user_id) then
      raise exception 'Das Passwort des Admins kann nur der Admin ändern';
    end if;
    select r.berechtigungen into ziel_rechte
      from public.profiles pr join public.raenge r on r.id = pr.rang_id
     where pr.user_id = p_user_id;
    if exists (
      select 1 from jsonb_array_elements_text(coalesce(ziel_rechte, '[]'::jsonb)) e(recht)
       where not public.hat_recht(e.recht)
    ) then
      raise exception 'Du kannst kein Passwort für jemanden setzen, der mehr Rechte hat als du selbst';
    end if;
  end if;
  if length(coalesce(p_password, '')) < 6 then raise exception 'Passwort muss mindestens 6 Zeichen haben'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now()
   where id = p_user_id;
end $$;

-- ---------- Bestehenden Charakter übernehmen: nur reine E-Mail-Konten ----------
create or replace function public.charakter_uebernehmen(p_email text, p_passwort text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_person uuid := public.meine_person();
  p public.personen;
  u auth.users;
  v_name text;
begin
  if v_person is null then return jsonb_build_object('ok', false, 'fehler', 'Bitte zuerst mit Discord anmelden'); end if;
  select * into p from public.personen where user_id = v_person for update;
  if not p.server_mitglied then return jsonb_build_object('ok', false, 'fehler', 'Du bist nicht Mitglied des Discord-Servers'); end if;
  if p.status in ('gesperrt', 'abgelehnt') then return jsonb_build_object('ok', false, 'fehler', 'Dein Zugang ist gesperrt'); end if;
  if p.fehlversuche >= 5 and p.fehlversuch_am > now() - interval '15 minutes' then
    return jsonb_build_object('ok', false, 'fehler', 'Zu viele Fehlversuche. Bitte in 15 Minuten erneut versuchen.');
  end if;

  select * into u from auth.users
   where email = lower(trim(coalesce(p_email, '')))
     and coalesce(encrypted_password, '') <> ''
     and encrypted_password = extensions.crypt(coalesce(p_passwort, ''), encrypted_password);
  if u.id is null then
    update public.personen
       set fehlversuche = case when fehlversuch_am > now() - interval '15 minutes' then fehlversuche + 1 else 1 end,
           fehlversuch_am = now()
     where user_id = v_person;
    return jsonb_build_object('ok', false, 'fehler', 'E-Mail oder Passwort falsch');
  end if;

  if exists (select 1 from public.personen where user_id = u.id)
     or exists (select 1 from auth.identities where user_id = u.id and provider <> 'email') then
    return jsonb_build_object('ok', false, 'fehler', 'Das ist ein Discord-Konto, kein Charakter');
  end if;
  if exists (select 1 from public.charaktere where user_id = u.id) then
    return jsonb_build_object('ok', false, 'fehler', 'Dieser Charakter ist schon mit einem Discord-Konto verknüpft');
  end if;
  if exists (select 1 from public.sta_zugaenge where user_id = u.id) then
    return jsonb_build_object('ok', false, 'fehler', 'Das ist ein Zugang der Staatsanwaltschaft, kein Charakter');
  end if;
  if coalesce(u.banned_until > now(), false) then
    return jsonb_build_object('ok', false, 'fehler', 'Dieser Zugang ist gesperrt');
  end if;
  select coalesce(nullif(trim(anzeigename), ''), split_part(email, '@', 1)) into v_name
    from public.profiles where user_id = u.id;
  if v_name is null then return jsonb_build_object('ok', false, 'fehler', 'Zu diesem Konto gibt es kein Mitglied'); end if;

  insert into public.charaktere (person_id, user_id, name, status, uebernommen, freigegeben_am)
  values (v_person, u.id, v_name, 'frei', true, now());
  update public.personen
     set status = case when status = 'wartet' then 'frei' else status end,
         freigegeben_am = coalesce(freigegeben_am, now()),
         ist_admin = ist_admin or exists (select 1 from public.admins where user_id = u.id),
         fehlversuche = 0
   where user_id = v_person;
  -- Die alten Zugangsdaten gelten ab jetzt nicht mehr – Anmeldung über Discord
  perform public._zufallspasswort_setzen(u.id);
  update public.profiles set discord = coalesce(nullif(discord, ''), p.discord_benutzer) where user_id = u.id;
  return jsonb_build_object('ok', true, 'name', v_name);
end $$;

-- ---------- Kontrolle ----------
select
  (select count(*) from public.personen) as personen,
  (select count(*) from auth.identities i where i.provider = 'discord' and public._fremd_verknuepft(i.user_id)) as fremd_verknuepft,
  (select count(*) from public.personen pe join auth.users u on u.id = pe.user_id
    where coalesce(u.raw_app_meta_data ->> 'provider', '') <> 'discord') as personen_ohne_discord_login;
