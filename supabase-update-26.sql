-- =============================================================
--  Wiwang Law – Update 26: Sicherheits- & Leistungs-Härtung
--
--  Diesen ganzen Text in Supabase unter "SQL Editor" einfügen und
--  auf "Run" klicken. Voraussetzung: Updates 2 bis 25.
--  Kann gefahrlos mehrfach ausgeführt werden.
--
--  Was dieses Skript verbessert:
--  1. Admin- & Konto-Schutz:
--     • ist_admin_konto() erkennt nun auch das Discord-Personenkonto
--       und sämtliche Charaktere eines Admins und ist nicht mehr von
--       außen abfragbar.
--     • admin_list_users(), admin_set_password() und personal_sperren()
--       wirken nur auf Mitarbeiter-Profile (nie auf Discord-Hauptkonten,
--       Mandanten- oder StA-Zugänge) und verhindern Rechteausweitung.
--       Personal-Verwalter (Chairman / Vice Chairman) können weiterhin
--       Passwörter für Mitarbeiter setzen.
--     • profil_schutz() schützt Admin-Profile vor jeder Änderung durch
--       Nicht-Admins.
--  2. Sofortige Sperrwirkung:
--     • hat_recht(), nutzer_hat_recht() und ist_mitglied() prüfen
--       nun auch Sperrungen (auth.users.banned_until sowie
--       charaktere.status / personen.status).
--  3. Nigel-Budget & Einstellungen:
--     • Direktes Einfügen in ki_nutzung durch den Browser wird gesperrt
--       (die Edge Function bucht Kosten nun selbst).
--     • sta_ki_zaehlen() nicht mehr direkt durch den Browser aufrufbar.
--     • einstellungen_ki_budget_schutz() schützt neben ki_budget_monat
--       auch daten -> 'nigel' vor Änderungen durch Nicht-Admins.
--     • ki_profil, ki_vorlagen, pinnwand und verhandlungen (Kostenbremse)
--       zusätzlich abgesichert.
--  4. Fehlende Spalten & Portal-Daten:
--     • eintraege.titel und eintraege.daten festgeschrieben.
--     • portal_daten() liefert nun vollständige Strafrahmen-Felder
--       (haft_min, geldstrafe_min, deliktsart, gesamt_erhoeht).
--  5. Leistung:
--     • Fehlende Indizes auf häufig abgefragten Spalten ergänzt und
--       die Protokoll-Leseregel (InitPlan) beschleunigt.
-- =============================================================

-- ---------- 1. Admin- & Konto-Schutz ----------
-- Aktiv-Prüfung für ein Konto (nicht in auth.users gesperrt und ggf. Charakter + Person frei)
create or replace function public._konto_aktiv(p_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select not exists (
    select 1 from auth.users u where u.id = p_user and u.banned_until > now()
  )
  and not exists (
    select 1 from public.charaktere c join public.personen p on p.user_id = c.person_id
     where c.user_id = p_user and (c.status <> 'frei' or p.status <> 'frei')
  );
$$;
revoke execute on function public._konto_aktiv(uuid) from public, anon, authenticated;

-- Aktive Admin-Rechte (wie Update 12, zusätzlich Sperr-Prüfung und nicht von außen abfragbar):
-- Personenkonto (Lobby) und Mandanten-Charaktere bleiben ausdrücklich KEINE Admins.
create or replace function public.ist_admin_konto(p_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public._konto_aktiv(p_user) and (
    exists (select 1 from public.admins where user_id = p_user)
    or exists (select 1 from public.charaktere c join public.personen p on p.user_id = c.person_id
                where c.user_id = p_user and c.art = 'mitarbeiter' and c.status = 'frei' and p.status = 'frei' and p.ist_admin)
  );
$$;
revoke execute on function public.ist_admin_konto(uuid) from public, anon, authenticated;

-- Ziel-Schutz: gehört das Konto zu einem Admin (inkl. Personenkonto und sämtlicher Charaktere)?
create or replace function public._ist_admin_ziel(p_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = p_user)
      or exists (select 1 from public.personen where user_id = p_user and ist_admin)
      or exists (select 1 from public.charaktere c join public.personen p on p.user_id = c.person_id
                  where c.user_id = p_user and p.ist_admin);
$$;
revoke execute on function public._ist_admin_ziel(uuid) from public, anon, authenticated;

-- ---------- 2. Rechteprüfung mit sofortiger Sperrwirkung ----------
create or replace function public.hat_recht(p_recht text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  with k as (
    select case p_recht
      when 'personal_verwalten' then 'personal_schreiben'
      when 'personal_sehen'     then 'personal_lesen'
      when 'rechnungen'         then 'rechnungen_schreiben'
      when 'buchhaltung_sehen'  then 'buchhaltung_lesen'
      when 'buchhaltung_buchen' then 'buchhaltung_schreiben'
      when 'gesetzbuch'         then 'gesetzbuch_schreiben'
      when 'einstellungen'      then 'einstellungen_schreiben'
      else p_recht end as p
  )
  select public._konto_aktiv(auth.uid()) and (
    public.is_admin() or exists (
      select 1 from k, public.profiles pr join public.raenge r on r.id = pr.rang_id
       where pr.user_id = auth.uid()
         and pr.status <> 'Ausgeschieden'
         and (r.berechtigungen ? k.p or r.berechtigungen ? p_recht
              or (k.p like '%\_lesen' and r.berechtigungen ? (left(k.p, length(k.p) - 6) || '_schreiben'))
              or (k.p = 'ki_sehen' and r.berechtigungen ? 'ki_assistent')))
  );
$$;
revoke execute on function public.hat_recht(text) from public, anon;
grant  execute on function public.hat_recht(text) to authenticated;

create or replace function public.nutzer_hat_recht(p_user uuid, p_recht text)
returns boolean language sql stable security definer set search_path = ''
as $$
  with k as (
    select case p_recht
      when 'personal_verwalten' then 'personal_schreiben'
      when 'personal_sehen'     then 'personal_lesen'
      when 'rechnungen'         then 'rechnungen_schreiben'
      when 'buchhaltung_sehen'  then 'buchhaltung_lesen'
      when 'buchhaltung_buchen' then 'buchhaltung_schreiben'
      when 'gesetzbuch'         then 'gesetzbuch_schreiben'
      when 'einstellungen'      then 'einstellungen_schreiben'
      else p_recht end as p
  )
  select public._konto_aktiv(p_user) and (
    public.ist_admin_konto(p_user) or exists (
      select 1 from k, public.profiles pr join public.raenge r on r.id = pr.rang_id
       where pr.user_id = p_user
         and pr.status <> 'Ausgeschieden'
         and (r.berechtigungen ? k.p or r.berechtigungen ? p_recht
              or (k.p like '%\_lesen' and r.berechtigungen ? (left(k.p, length(k.p) - 6) || '_schreiben'))
              or (k.p = 'ki_sehen' and r.berechtigungen ? 'ki_assistent')))
  );
$$;
revoke execute on function public.nutzer_hat_recht(uuid, text) from public, anon, authenticated;

create or replace function public.ist_mitglied()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public._konto_aktiv(auth.uid()) and (
    public.is_admin() or exists (
      select 1 from public.profiles where user_id = auth.uid() and status <> 'Ausgeschieden')
  );
$$;
revoke execute on function public.ist_mitglied() from public, anon;
grant  execute on function public.ist_mitglied() to authenticated;

-- admin_list_users: nur Mitarbeiter-Profile (keine Discord-Personenkonten, Mandanten oder StA)
create or replace function public.admin_list_users()
returns table(id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz, is_admin boolean, gesperrt boolean)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.hat_recht('personal_verwalten') then raise exception 'Keine Berechtigung'; end if;
  return query
    select u.id, u.email::text, u.created_at, u.last_sign_in_at,
           public._ist_admin_ziel(u.id),
           coalesce(u.banned_until > now(), false)
      from auth.users u
     where exists (select 1 from public.profiles pr where pr.user_id = u.id)
     order by u.created_at;
end $$;
revoke execute on function public.admin_list_users() from public, anon;
grant  execute on function public.admin_list_users() to authenticated;

-- admin_set_password: für Admin und Personal-Verwalter (Chairman / Vice Chairman),
-- aber nur für Mitarbeiter-Profile, nie für Admins (durch Nicht-Admins) und nie für Konten mit mehr Rechten
create or replace function public.admin_set_password(p_user_id uuid, p_password text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  ziel_rechte jsonb;
begin
  if not public.hat_recht('personal_verwalten') then raise exception 'Keine Berechtigung'; end if;
  if not exists (select 1 from public.profiles where user_id = p_user_id) then
    raise exception 'Passwörter können hier nur für Mitarbeiter-Profile gesetzt werden';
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
revoke execute on function public.admin_set_password(uuid, text) from public, anon;
grant  execute on function public.admin_set_password(uuid, text) to authenticated;

-- personal_sperren: nur Mitarbeiter-Profile und nie Admins
create or replace function public.personal_sperren(p_user_id uuid, p_gesperrt boolean)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.hat_recht('personal_verwalten') then raise exception 'Keine Berechtigung'; end if;
  if p_user_id = auth.uid() then raise exception 'Du kannst dich nicht selbst sperren'; end if;
  if not exists (select 1 from public.profiles where user_id = p_user_id) then
    raise exception 'Hier können nur Mitarbeiter-Profile gesperrt werden';
  end if;
  if public._ist_admin_ziel(p_user_id) then raise exception 'Der Admin kann nicht gesperrt werden'; end if;
  update auth.users set banned_until = case when p_gesperrt then 'infinity'::timestamptz else null end, updated_at = now()
   where id = p_user_id;
end $$;
revoke execute on function public.personal_sperren(uuid, boolean) from public, anon;
grant  execute on function public.personal_sperren(uuid, boolean) to authenticated;

-- profil_schutz: Admin-Profile auch gegen Änderungen an Name/Telefon/Discord durch Nicht-Admins schützen
create or replace function public.profil_schutz()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  rechte jsonb;
begin
  if coalesce(current_setting('request.jwt.claims', true), '') = '' or public.is_admin() then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.user_id <> auth.uid()
     and not exists (select 1 from public.charaktere c where c.user_id = new.user_id and c.person_id = auth.uid())
     and public._ist_admin_ziel(new.user_id) then
    raise exception 'Beim Admin kann das nur der Admin selbst ändern';
  end if;
  if tg_op = 'INSERT' then
    if not public.hat_recht('personal_verwalten') then
      new.rang_id := null; new.status := 'Aktiv'; new.eintritt := current_date; new.personalnummer := null;
      return new;
    end if;
  elsif new.rang_id is not distinct from old.rang_id and new.status is not distinct from old.status
        and new.eintritt is not distinct from old.eintritt and new.personalnummer is not distinct from old.personalnummer then
    return new;
  end if;

  if not public.hat_recht('personal_verwalten') then
    raise exception 'Keine Berechtigung, Rang oder Status zu ändern';
  end if;
  if new.user_id = auth.uid() then
    raise exception 'Den eigenen Rang oder Status kann nur der Admin ändern';
  end if;
  if public._ist_admin_ziel(new.user_id) then
    raise exception 'Beim Admin kann das nur der Admin selbst ändern';
  end if;
  if new.rang_id is not null and (tg_op = 'INSERT' or new.rang_id is distinct from old.rang_id) then
    select berechtigungen into rechte from public.raenge where id = new.rang_id;
    if exists (select 1 from jsonb_array_elements_text(coalesce(rechte, '[]'::jsonb)) e(recht) where not public.hat_recht(e.recht)) then
      raise exception 'Du kannst keinen Rang vergeben, der mehr Rechte hat als du selbst';
    end if;
  end if;
  return new;
end $$;

-- ---------- 3. Nigel-Budget, Einstellungen & RLS-Härtung ----------
-- Direktes Einfügen in ki_nutzung durch Browser verhindern (Edge Function nutzt service_role)
drop policy if exists "Anlegen" on public.ki_nutzung;

-- sta_ki_zaehlen nicht mehr direkt durch Browser aufrufbar (Edge Function schreibt per service_role)
revoke execute on function public.sta_ki_zaehlen(text) from public, anon, authenticated;

-- Neben ki_budget_monat auch daten -> 'nigel' (System-Prompt, Kostenlimit, Modi) nur für Admins änderbar
create or replace function public.einstellungen_ki_budget_schutz()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if coalesce(current_setting('request.jwt.claims', true), '') = '' or public.is_admin() then
    return new;
  end if;
  if new.ki_budget_monat is distinct from old.ki_budget_monat then
    raise exception 'Das KI-Budget der Kanzlei kann nur der Admin ändern';
  end if;
  if (coalesce(new.daten, '{}'::jsonb) -> 'nigel') is distinct from (coalesce(old.daten, '{}'::jsonb) -> 'nigel') then
    raise exception 'Nigels Kanzlei-Vorgaben kann nur der Admin ändern';
  end if;
  return new;
end $$;

-- ki_profil nur für aktive Mitglieder
drop policy if exists "Eigene" on public.ki_profil;
create policy "Eigene" on public.ki_profil for all to authenticated
  using (user_id = (select auth.uid()) and (select public.ist_mitglied()))
  with check (user_id = (select auth.uid()) and (select public.ist_mitglied()));

-- ki_vorlagen: Ändern/Löschen nur mit ki_assistent
drop policy if exists "Ändern" on public.ki_vorlagen;
create policy "Ändern" on public.ki_vorlagen for update to authenticated
  using ((select public.hat_recht('ki_assistent')) and (user_id = (select auth.uid()) or (user_id is null and (select public.hat_recht('einstellungen_schreiben')))))
  with check ((select public.hat_recht('ki_assistent')) and (user_id = (select auth.uid()) or (user_id is null and (select public.hat_recht('einstellungen_schreiben')))));
drop policy if exists "Löschen" on public.ki_vorlagen;
create policy "Löschen" on public.ki_vorlagen for delete to authenticated
  using ((select public.hat_recht('ki_assistent')) and (user_id = (select auth.uid()) or (user_id is null and (select public.hat_recht('einstellungen_schreiben')))));

-- pinnwand: Ändern/Löschen nur für aktive Mitglieder
drop policy if exists "Ändern" on public.pinnwand;
create policy "Ändern" on public.pinnwand for update to authenticated
  using ((select public.ist_mitglied()) and (created_by = (select auth.uid()) or (select public.hat_recht('einstellungen_schreiben'))))
  with check ((select public.ist_mitglied()) and (created_by = (select auth.uid()) or (select public.hat_recht('einstellungen_schreiben'))));
drop policy if exists "Löschen" on public.pinnwand;
create policy "Löschen" on public.pinnwand for delete to authenticated
  using ((select public.ist_mitglied()) and (created_by = (select auth.uid()) or (select public.hat_recht('einstellungen_schreiben'))));

-- verhandlungen: Kostenbremse & Zähler vor direktem Zurücksetzen schützen; manuelle Runden zählen nicht gegen automatische Grenze
create or replace function public.verhandlung_nigel_sperre(p_id uuid, p_auto boolean default true)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v public.verhandlungen;
begin
  if not (public.hat_recht('akten_schreiben') and public.hat_recht('ki_assistent')) then
    raise exception 'Keine Berechtigung';
  end if;
  select * into v from public.verhandlungen where id = p_id for update;
  if v.id is null then return jsonb_build_object('ok', false, 'grund', 'fehlt'); end if;
  if v.status <> 'laeuft' then return jsonb_build_object('ok', false, 'grund', 'beendet'); end if;
  if v.nigel_sperre_bis is not null and v.nigel_sperre_bis > now() then
    return jsonb_build_object('ok', false, 'grund', 'laeuft', 'von', v.nigel_von);
  end if;
  if p_auto and not v.nigel_auto then return jsonb_build_object('ok', false, 'grund', 'aus'); end if;
  if p_auto and v.nigel_runden >= v.nigel_max then return jsonb_build_object('ok', false, 'grund', 'grenze'); end if;
  if p_auto and v.nigel_zuletzt is not null and v.nigel_zuletzt > now() - interval '30 seconds' then
    return jsonb_build_object('ok', false, 'grund', 'pause');
  end if;
  update public.verhandlungen
     set nigel_sperre_bis = now() + interval '150 seconds',
         nigel_von = auth.uid(),
         nigel_runden = case when p_auto then nigel_runden + 1 else nigel_runden end
   where id = p_id;
  return jsonb_build_object('ok', true, 'runde', case when p_auto then v.nigel_runden + 1 else v.nigel_runden end, 'max', v.nigel_max);
end $$;

create or replace function public.verhandlungen_nigel_schutz()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if coalesce(current_setting('request.jwt.claims', true), '') = '' or public.is_admin() then
    return new;
  end if;
  if new.nigel_runden < old.nigel_runden then new.nigel_runden := old.nigel_runden; end if;
  if new.nigel_kosten < old.nigel_kosten then new.nigel_kosten := old.nigel_kosten; end if;
  return new;
end $$;
drop trigger if exists verhandlungen_nigel_schutz on public.verhandlungen;
create trigger verhandlungen_nigel_schutz before update on public.verhandlungen
  for each row execute function public.verhandlungen_nigel_schutz();

-- ---------- 4. Fehlende Spalten & Portal-Daten ----------
alter table public.eintraege add column if not exists typ       text;
alter table public.eintraege add column if not exists titel     text;
alter table public.eintraege add column if not exists daten     jsonb;
alter table public.eintraege add column if not exists zeitpunkt timestamptz;

-- portal_daten(): vollständige Strafrahmen-Felder für Tatvorwürfe mitliefern
create or replace function public.portal_daten()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  c public.charaktere;
  m public.mandanten;
  e jsonb;
begin
  select ch.* into c from public.charaktere ch join public.personen p on p.user_id = ch.person_id
   where ch.user_id = auth.uid() and ch.art = 'mandant' and ch.status = 'frei' and p.status = 'frei';
  if c.id is null then raise exception 'Kein freigeschalteter Mandanten-Zugang'; end if;
  select * into m from public.mandanten where id = c.mandant_id;
  select daten into e from public.einstellungen where id = 1;
  e := coalesce(e, '{}'::jsonb);

  return jsonb_build_object(
    'name', c.name,
    'gesehen', c.portal_gesehen,
    'kanzlei', jsonb_build_object(
      'kanzlei', coalesce(e ->> 'kanzlei', 'Wiwang Law'), 'ort', e ->> 'ort', 'telefon', e ->> 'telefon',
      'waehrung', e ->> 'waehrung', 'haft_einheit', e ->> 'haft_einheit', 'zahlungsziel_tage', e -> 'zahlungsziel_tage',
      'rechnung_einleitung', e ->> 'rechnung_einleitung', 'rechnung_hinweis', e ->> 'rechnung_hinweis'),
    'mandant', case when m.id is null then null else jsonb_build_object(
      'id', m.id, 'name', m.name, 'telefon', m.telefon, 'discord', m.discord, 'adresse', m.adresse) end,
    'akten', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', a.id, 'number', a.number, 'title', a.title, 'status', a.status, 'rolle', pa.rolle,
               'area', a.area, 'typ', a.typ, 'opponent', a.opponent, 'az_extern', a.az_extern,
               'mandant', coalesce(hm.name, a.client),
               'in_haft', a.in_haft, 'haft_bis', a.haft_bis,
               'ergebnis', a.ergebnis, 'ergebnis_details', a.ergebnis_details, 'ergebnis_datum', a.ergebnis_datum,
               'created_at', a.created_at, 'updated_at', a.updated_at,
               'zustaendig', case when zp.user_id is null then a.lawyer else
                 coalesce(nullif(trim(zp.anzeigename), ''), split_part(zp.email, '@', 1)) end,
               'zustaendig_telefon', zp.telefon,
               'bewertung', (select jsonb_build_object('sterne', bw.sterne, 'text', bw.text, 'am', bw.updated_at)
                               from public.portal_bewertungen bw where bw.akte_id = a.id and bw.mandant_id = c.mandant_id),
               'vorwuerfe', coalesce((
                 select jsonb_agg(jsonb_build_object(
                          'paragraph', v ->> 'paragraph', 'titel', v ->> 'titel',
                          'anzahl', v -> 'anzahl', 'geldstrafe', v -> 'geldstrafe', 'haft', v -> 'haft',
                          'geldstrafe_min', v -> 'geldstrafe_min', 'haft_min', v -> 'haft_min',
                          'deliktsart', v ->> 'deliktsart', 'gesamt_erhoeht', v -> 'gesamt_erhoeht'))
                   from jsonb_array_elements(case when jsonb_typeof(a.vorwuerfe) = 'array' then a.vorwuerfe else '[]'::jsonb end) v), '[]'::jsonb),
               'termine', coalesce((
                 select jsonb_agg(jsonb_build_object('id', t.id, 'titel', t.titel, 'art', t.art, 'beginn', t.beginn,
                          'ort', t.ort, 'erledigt', t.erledigt, 'created_at', t.created_at) order by t.beginn)
                   from public.termine t where t.akte_id = a.id and public._portal_termin_sichtbar(t.art)), '[]'::jsonb),
               'verlauf', coalesce((
                 select jsonb_agg(jsonb_build_object('id', ei.id, 'art', ei.art, 'text', ei.text, 'created_at', ei.created_at,
                          'vom_mandanten', ei.mandant_id is not null,
                          'eigene', ei.mandant_id is not distinct from c.mandant_id and ei.mandant_id is not null,
                          'von', case when ei.mandant_id is not null then em.name
                                      else coalesce(nullif(trim(ep.anzeigename), ''), 'Kanzlei') end)
                          order by ei.created_at)
                   from public.eintraege ei
                   left join public.mandanten em on em.id = ei.mandant_id
                   left join public.profiles ep on lower(ep.email) = lower(ei.author)
                  where ei.akte_id = a.id and ei.fuer_mandant), '[]'::jsonb),
               'beweise', coalesce((
                 select jsonb_agg(jsonb_build_object('id', b.id, 'art', b.art, 'titel', b.titel, 'link', b.link,
                          'beschreibung', b.beschreibung, 'created_at', b.created_at) order by b.created_at desc)
                   from public.beweise b where b.akte_id = a.id and b.fuer_mandant), '[]'::jsonb))
             order by (a.status = 'Geschlossen'), a.created_at desc)
        from public._portal_akten(c.mandant_id) pa
        join public.akten a on a.id = pa.akte_id
        left join public.mandanten hm on hm.id = a.mandant_id
        left join public.profiles zp on zp.user_id = a.zustaendig_id), '[]'::jsonb),
    'rechnungen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', r.id, 'nummer', r.nummer, 'datum', r.datum, 'betreff', r.betreff, 'empfaenger', r.empfaenger,
               'positionen', r.positionen, 'summe', r.summe, 'status', r.status, 'bezahlt_am', r.bezahlt_am,
               'zahlung_gemeldet_am', r.zahlung_gemeldet_am,
               'akte_id', r.akte_id, 'akte_number', ra.number,
               'unterzeichner', coalesce(nullif(trim(up.anzeigename), ''), 'Wiwang Law'),
               'unterzeichner_titel', case when ur.id is null then up.titel
                                           when ur.ist_sonstiges then coalesce(nullif(up.rang_eigen, ''), ur.name) else ur.name end)
             order by r.datum desc, r.nummer desc)
        from public.rechnungen r
        left join public.akten ra on ra.id = r.akte_id
        left join public.profiles up on up.user_id = r.unterzeichner
        left join public.raenge ur on ur.id = up.rang_id
       where c.mandant_id is not null and r.mandant_id = c.mandant_id and r.status <> 'Storniert'), '[]'::jsonb),
    'anliegen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', x.id, 'art', x.art, 'text', x.text, 'erreichbar', x.erreichbar, 'status', x.status,
               'akte_id', x.akte_id, 'antwort', x.antwort, 'bearbeitet_am', x.bearbeitet_am, 'created_at', x.created_at,
               'bearbeiter', case when bp.user_id is null then null
                                  else coalesce(nullif(trim(bp.anzeigename), ''), 'Kanzlei') end)
             order by x.created_at desc)
        from public.portal_anliegen x
        left join public.profiles bp on bp.user_id = x.bearbeiter
       where x.charakter_id = c.id and x.created_at > now() - interval '90 days'), '[]'::jsonb));
end $$;
revoke execute on function public.portal_daten() from public, anon;
grant  execute on function public.portal_daten() to authenticated;

-- ---------- 5. Indizes & Protokoll-Policy (InitPlan) ----------
create index if not exists ki_nutzung_zeit_idx                on public.ki_nutzung (zeit desc);
create index if not exists eintraege_akte_created_idx         on public.eintraege (akte_id, created_at desc);
create index if not exists eintraege_mandant_created_idx      on public.eintraege (mandant_id, created_at desc) where mandant_id is not null;
create index if not exists profiles_rang_id_idx               on public.profiles (rang_id);
create index if not exists profiles_email_lower_idx           on public.profiles (lower(email));
create index if not exists buchungen_soll_idx                 on public.buchungen (soll);
create index if not exists buchungen_haben_idx                on public.buchungen (haben);
create index if not exists wand_faeden_von_idx                on public.wand_faeden (von);
create index if not exists wand_faeden_nach_idx               on public.wand_faeden (nach);
create index if not exists sta_nachrichten_autor_created_idx  on public.sta_nachrichten (autor, created_at desc);
create index if not exists sta_unterlagen_autor_created_idx   on public.sta_unterlagen (autor, created_at desc);
create index if not exists sta_vorschlaege_autor_created_idx  on public.sta_vorschlaege (autor, created_at desc);
create index if not exists sta_anfragen_autor_created_idx     on public.sta_anfragen (autor, created_at desc);
create index if not exists sta_anfragen_created_idx           on public.sta_anfragen (created_at desc);
create index if not exists sta_anfragen_akte_idx              on public.sta_anfragen (akte_id) where akte_id is not null;
create index if not exists sta_abrufe_akte_idx                on public.sta_abrufe (akte_id);
create index if not exists sta_ki_nutzung_zeit_idx            on public.sta_ki_nutzung (zeit);
create index if not exists portal_anliegen_akte_idx           on public.portal_anliegen (akte_id) where akte_id is not null;
create index if not exists portal_anliegen_mandant_idx        on public.portal_anliegen (mandant_id);
create index if not exists portal_bewertungen_mandant_idx     on public.portal_bewertungen (mandant_id);
create index if not exists verhandlung_notizen_akte_idx       on public.verhandlung_notizen (akte_id);
create index if not exists ki_nachrichten_user_idx            on public.ki_nachrichten (user_id);
create index if not exists ki_vorlagen_user_idx               on public.ki_vorlagen (user_id) where user_id is not null;
create index if not exists benachrichtigungen_akte_idx        on public.benachrichtigungen (akte_id) where akte_id is not null;

-- Protokoll-Policy mit InitPlan-Subselects statt Pro-Zeile-Funktionsaufruf
drop policy if exists "Lesen" on public.protokoll;
create policy "Lesen" on public.protokoll for select to authenticated using (
  (tabelle in ('akten', 'eintraege', 'beteiligte', 'beweise') and (select public.hat_recht('akten_lesen')))
  or (tabelle = 'mandanten' and (select public.hat_recht('mandanten_lesen')))
  or (tabelle in ('termine', 'aufgaben') and (select public.hat_recht('termine_lesen')))
  or (tabelle = 'rechnungen' and (select public.hat_recht('rechnungen_lesen')))
  or (tabelle = 'buchungen' and (select public.hat_recht('buchhaltung_lesen')))
  or (tabelle in ('sta_akten', 'sta_unterlagen', 'sta_vorschlaege') and (select public.hat_recht('sta_lesen')))
  or (select public.is_admin())
);

-- Zur Kontrolle
select to_regclass('public.ki_nutzung_zeit_idx') as ki_idx,
       (select count(*) from information_schema.columns
         where table_schema = 'public' and table_name = 'eintraege' and column_name in ('titel', 'daten')) as eintraege_spalten;
