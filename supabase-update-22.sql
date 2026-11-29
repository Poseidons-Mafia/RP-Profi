-- =============================================================
--  Wiwang Law – Update 22: Portal der Staatsanwaltschaft
--
--  Diesen ganzen Text in Supabase unter "SQL Editor" einfügen und
--  auf "Run" klicken. Voraussetzung: Updates 2 bis 21.
--  Kann gefahrlos mehrfach ausgeführt werden.
--
--  Idee:
--  • Die Staatsanwaltschaft bekommt EINEN gemeinsamen Zugang
--    (E-Mail + Passwort), den alle Staatsanwälte untereinander teilen.
--    Wer schreibt, gibt im Portal seinen Namen an – er steht an jeder
--    Nachricht, jedem Vorschlag und jeder Anfrage.
--  • Das StA-Konto hat KEIN Profil, keinen Rang und keine Rechte. Über die
--    normalen Tabellen sieht es nichts. Alles, was es sehen darf, liefert
--    allein sta_daten() – und nur für Akten, die die Kanzlei ausdrücklich
--    für die StA freigibt (Tabelle sta_akten):
--      – Eckdaten (Aktenzeichen, Bezeichnung, Status, Beschuldigte/r,
--        Haft, Tatvorwürfe, Ergebnis, zuständige/r Verteidiger/in)
--      – Termine der Arten Verhandlung, Haftprüfung, Vernehmung und
--        „Termin mit StA“
--      – die Nachrichten zwischen Kanzlei und StA zu dieser Akte
--      – einzeln freigegebene Unterlagen (befristet, widerrufbar; jedes
--        Öffnen wird protokolliert)
--      – den Verhandlungsstand (Vorschläge für eine Einigung / einen Deal)
--    Verlauf, Sachverhalt, Beteiligte, Beweise, Aufgaben, Rechnungen und
--    Mandantendaten sieht die StA nie.
--  • Die StA kann Termine und Kontakt anfragen (sta_anfragen), der Kanzlei
--    schreiben, Unterlagen übermitteln und Vorschläge machen/beantworten.
--  • Neues Recht „Staatsanwaltschaft“ (sta_lesen / sta_schreiben) in der
--    Rechte-Matrix. Beim ersten Ausführen bekommen es alle Ränge, die Akten
--    lesen bzw. bearbeiten dürfen – danach unter Personal → Ränge änderbar.
--  • Den StA-Zugang anlegen, Passwort setzen und sperren darf, wer
--    „Personal bearbeiten“ hat (wie beim Anlegen von Mitgliedern).
-- =============================================================


-- ---------- Rechte: nur beim ersten Ausführen verteilen ----------
-- (Läuft das Skript erneut, bleiben später geänderte Rechte unangetastet.)
do $$
begin
  if to_regclass('public.sta_akten') is null then
    update public.raenge set berechtigungen = berechtigungen || '["sta_lesen", "sta_schreiben"]'::jsonb
     where berechtigungen ? 'akten_schreiben' and not (berechtigungen ? 'sta_schreiben' or berechtigungen ? 'sta_lesen');
    update public.raenge set berechtigungen = berechtigungen || '["sta_lesen"]'::jsonb
     where berechtigungen ? 'akten_lesen' and not (berechtigungen ? 'sta_schreiben' or berechtigungen ? 'sta_lesen');
  end if;
end $$;


-- =============================================================
--  Tabellen
-- =============================================================

-- Zugänge der Staatsanwaltschaft (meist genau einer, gemeinsam genutzt)
create table if not exists public.sta_zugaenge (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  name           text not null default 'Staatsanwaltschaft',   -- Behörde, z. B. "Staatsanwaltschaft Los Santos"
  aktiv          boolean not null default true,
  created_at     timestamptz not null default now(),
  created_by     uuid references auth.users(id) on delete set null,
  zuletzt_aktiv  timestamptz,
  gesehen        timestamptz                                   -- letzter Besuch (für „neu“)
);
alter table public.sta_zugaenge enable row level security;
revoke all on public.sta_zugaenge from anon, authenticated;

-- Welche Akten sieht die StA?
create table if not exists public.sta_akten (
  id               uuid primary key default gen_random_uuid(),
  akte_id          uuid not null unique references public.akten(id) on delete cascade,
  titel            text,                                       -- Bezeichnung für die StA (sonst der Aktentitel)
  freigegeben_von  uuid references auth.users(id) on delete set null,
  created_at       timestamptz not null default now()
);

-- Nachrichten zwischen Kanzlei und StA (je Akte)
create table if not exists public.sta_nachrichten (
  id          uuid primary key default gen_random_uuid(),
  akte_id     uuid not null references public.akten(id) on delete cascade,
  von_sta     boolean not null,
  autor       uuid references auth.users(id) on delete set null,
  verfasser   text,                                            -- Name, wie er an der Nachricht steht
  text        text not null,
  created_at  timestamptz not null default now(),
  gelesen_am  timestamptz                                      -- von der Gegenseite gelesen
);
create index if not exists sta_nachrichten_akte on public.sta_nachrichten (akte_id, created_at);

-- Unterlagen: von der Kanzlei freigegeben (befristet, widerrufbar) oder von der StA übermittelt
create table if not exists public.sta_unterlagen (
  id              uuid primary key default gen_random_uuid(),
  akte_id         uuid not null references public.akten(id) on delete cascade,
  von_sta         boolean not null default false,
  beweis_id       uuid references public.beweise(id) on delete set null,  -- Kanzlei: Quelle · StA: in Beweise übernommen
  art             text not null default 'Dokument',
  titel           text not null,
  link            text,
  inhalt          text,                                        -- Text (z. B. Schriftsatz) – Stand bei der Freigabe
  beschreibung    text,
  gueltig_bis     timestamptz,                                 -- null = unbefristet
  widerrufen_am   timestamptz,
  widerrufen_von  uuid references auth.users(id) on delete set null,
  autor           uuid references auth.users(id) on delete set null,
  verfasser       text,
  created_at      timestamptz not null default now()
);
create index if not exists sta_unterlagen_akte on public.sta_unterlagen (akte_id);

-- Protokoll: Wann hat die StA welche Unterlage geöffnet?
create table if not exists public.sta_abrufe (
  id            uuid primary key default gen_random_uuid(),
  unterlage_id  uuid not null references public.sta_unterlagen(id) on delete cascade,
  akte_id       uuid not null references public.akten(id) on delete cascade,
  verfasser     text,
  zeit          timestamptz not null default now()
);
create index if not exists sta_abrufe_unterlage on public.sta_abrufe (unterlage_id, zeit desc);

-- Verhandlungsstand: Vorschläge für eine Einigung (Deal)
create table if not exists public.sta_vorschlaege (
  id                uuid primary key default gen_random_uuid(),
  akte_id           uuid not null references public.akten(id) on delete cascade,
  von_sta           boolean not null,
  autor             uuid references auth.users(id) on delete set null,
  verfasser         text,
  haft              numeric,
  geldstrafe        numeric,
  text              text not null,                             -- Bedingungen, Begründung
  status            text not null default 'offen',
  antwort           text,
  beantwortet_am    timestamptz,
  beantwortet_von   uuid references auth.users(id) on delete set null,
  beantwortet_name  text,
  created_at        timestamptz not null default now()
);
do $$ begin
  alter table public.sta_vorschlaege add constraint sta_vorschlaege_status_check
    check (status in ('offen', 'angenommen', 'abgelehnt', 'zurueckgezogen', 'ersetzt'));
exception when duplicate_object then null; end $$;
create index if not exists sta_vorschlaege_akte on public.sta_vorschlaege (akte_id, created_at);

-- Anfragen der StA: Termin oder Kontakt (optional zu einer Akte)
create table if not exists public.sta_anfragen (
  id             uuid primary key default gen_random_uuid(),
  akte_id        uuid references public.akten(id) on delete set null,
  art            text not null,                                -- termin | kontakt
  text           text not null,
  wunsch_beginn  timestamptz,
  wunsch_ort     text,
  autor          uuid references auth.users(id) on delete set null,
  verfasser      text,
  status         text not null default 'offen',                -- offen | angenommen | erledigt | abgelehnt
  antwort        text,
  bearbeiter     uuid references auth.users(id) on delete set null,
  bearbeitet_am  timestamptz,
  termin_id      uuid references public.termine(id) on delete set null,
  termin_beginn  timestamptz,
  termin_ort     text,
  created_at     timestamptz not null default now()
);
do $$ begin
  alter table public.sta_anfragen add constraint sta_anfragen_art_check check (art in ('termin', 'kontakt'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.sta_anfragen add constraint sta_anfragen_status_check check (status in ('offen', 'angenommen', 'erledigt', 'abgelehnt'));
exception when duplicate_object then null; end $$;
create index if not exists sta_anfragen_offen on public.sta_anfragen (status) where status in ('offen', 'angenommen');

-- Lesen: wer das Recht „Staatsanwaltschaft lesen“ hat. Schreiben nur über die Funktionen unten.
do $$
declare t text;
begin
  foreach t in array array['sta_akten', 'sta_nachrichten', 'sta_unterlagen', 'sta_abrufe', 'sta_vorschlaege', 'sta_anfragen']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Lesen" on public.%I', t);
    execute format('create policy "Lesen" on public.%I for select to authenticated using (public.hat_recht(''sta_lesen''))', t);
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null; when undefined_object then null;
    end;
  end loop;
end $$;

-- Änderungsprotokoll (Historie der Akte): Freigaben, Unterlagen, Vorschläge
do $$
declare t text;
begin
  foreach t in array array['sta_akten', 'sta_unterlagen', 'sta_vorschlaege']
  loop
    execute format('drop trigger if exists protokoll on public.%I', t);
    execute format('create trigger protokoll after insert or update or delete on public.%I
                    for each row execute function public.protokolliere()', t);
  end loop;
end $$;
-- … und lesen darf sie, wer die StA-Bereiche lesen darf (sonst wie Update 5)
drop policy if exists "Lesen" on public.protokoll;
create policy "Lesen" on public.protokoll for select to authenticated using (public.hat_recht(
  case tabelle
    when 'akten' then 'akten_lesen' when 'eintraege' then 'akten_lesen'
    when 'beteiligte' then 'akten_lesen' when 'beweise' then 'akten_lesen'
    when 'mandanten' then 'mandanten_lesen'
    when 'termine' then 'termine_lesen' when 'aufgaben' then 'termine_lesen'
    when 'rechnungen' then 'rechnungen_lesen'
    when 'buchungen' then 'buchhaltung_lesen'
    when 'sta_akten' then 'sta_lesen' when 'sta_unterlagen' then 'sta_lesen' when 'sta_vorschlaege' then 'sta_lesen'
    else 'admin_only' end));


-- =============================================================
--  Hilfen
-- =============================================================

-- Der angemeldete, aktive StA-Zugang (oder null)
create or replace function public._sta_konto()
returns public.sta_zugaenge language sql stable security definer set search_path = ''
as $$
  select z.* from public.sta_zugaenge z join auth.users u on u.id = z.user_id
   where z.user_id = auth.uid() and z.aktiv and coalesce(u.banned_until <= now(), true);
$$;
revoke execute on function public._sta_konto() from public, anon, authenticated;

-- Ist die Akte für die StA freigegeben?
create or replace function public._sta_freigegeben(p_akte uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select p_akte is not null and exists (select 1 from public.sta_akten where akte_id = p_akte); $$;
revoke execute on function public._sta_freigegeben(uuid) from public, anon, authenticated;

-- Welche Termine sieht die StA? (gemeinsame Termine – keine internen, keine Mandantengespräche)
create or replace function public._sta_termin_sichtbar(p_art text)
returns boolean language sql immutable set search_path = ''
as $$ select coalesce(p_art, '') in ('Verhandlung', 'Haftprüfung', 'Vernehmung', 'Termin mit StA'); $$;

-- Termine mit der StA (Absprachen, Deal-Gespräche) sieht der Mandant nicht automatisch
create or replace function public._portal_termin_sichtbar(p_art text)
returns boolean language sql immutable set search_path = ''
as $$ select coalesce(p_art, '') not in ('Frist', 'Wiedervorlage', 'Termin mit StA'); $$;

-- Name, der an einem Beitrag der StA steht (geteilter Zugang: jede Person nennt sich selbst)
create or replace function public._sta_verfasser(p_name text, z public.sta_zugaenge)
returns text language sql immutable set search_path = ''
as $$ select coalesce(nullif(left(regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'), 60), ''), z.name, 'Staatsanwaltschaft'); $$;
revoke execute on function public._sta_verfasser(text, public.sta_zugaenge) from public, anon, authenticated;

-- Name des angemeldeten Kanzlei-Mitglieds
create or replace function public._sta_kanzlei_name()
returns text language sql stable security definer set search_path = ''
as $$
  select coalesce((select coalesce(nullif(trim(anzeigename), ''), split_part(email, '@', 1))
                     from public.profiles where user_id = auth.uid()), 'Kanzlei');
$$;
revoke execute on function public._sta_kanzlei_name() from public, anon, authenticated;

-- Aktenzeichen für Benachrichtigungen
create or replace function public._sta_akte_nr(p_akte uuid)
returns text language sql stable security definer set search_path = ''
as $$ select coalesce((select number from public.akten where id = p_akte), 'einer Akte'); $$;
revoke execute on function public._sta_akte_nr(uuid) from public, anon, authenticated;

-- Benachrichtigung an alle aktiven StA-Zugänge (nie an sich selbst; während einer Übergabe stumm)
create or replace function public._sta_benachrichtigen(p_akte uuid, p_text text, p_link text)
returns void language plpgsql security definer set search_path = ''
as $$
declare v uuid;
begin
  if coalesce(current_setting('wiwang.stumm', true), '') = '1' then return; end if;
  for v in select z.user_id from public.sta_zugaenge z where z.aktiv and z.user_id is distinct from auth.uid() loop
    insert into public.benachrichtigungen (user_id, art, text, link, akte_id, von)
    values (v, 'sta', left(p_text, 400), p_link, p_akte, null);
  end loop;
end $$;
revoke execute on function public._sta_benachrichtigen(uuid, text, text) from public, anon, authenticated;

-- Benachrichtigung an die Kanzlei: die/der Zuständige der Akte, sonst alle mit „StA bearbeiten“
create or replace function public._sta_team_benachrichtigen(p_akte uuid, p_text text, p_link text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_zust uuid;
  v uuid;
begin
  if p_akte is not null then select zustaendig_id into v_zust from public.akten where id = p_akte; end if;
  if v_zust is not null and exists (select 1 from public.profiles where user_id = v_zust and status <> 'Ausgeschieden')
     and public.nutzer_hat_recht(v_zust, 'sta_lesen') then
    perform public.benachrichtige(v_zust, 'sta', p_text, p_link, p_akte, null);
  else
    for v in select pr.user_id from public.profiles pr
              where pr.status <> 'Ausgeschieden' and public.nutzer_hat_recht(pr.user_id, 'sta_schreiben') loop
      perform public.benachrichtige(v, 'sta', p_text, p_link, p_akte, null);
    end loop;
  end if;
end $$;
revoke execute on function public._sta_team_benachrichtigen(uuid, text, text) from public, anon, authenticated;


-- =============================================================
--  Mein Konto: StA-Zugang erkennen (sonst wie Update 12)
-- =============================================================
create or replace function public.mein_konto()
returns jsonb language plpgsql stable security definer set search_path = ''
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
      'email', u.email, 'hat_passwort', coalesce(u.encrypted_password, '') <> ''),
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
revoke execute on function public.mein_konto() from public, anon;
grant  execute on function public.mein_konto() to authenticated;


-- =============================================================
--  Kanzlei: Zugang der Staatsanwaltschaft verwalten
--  (Recht „Personal bearbeiten“, wie beim Anlegen von Mitgliedern)
-- =============================================================

-- Übersicht der Zugänge (lesen: StA lesen; die E-Mail nur mit „Personal bearbeiten“)
create or replace function public.sta_zugaenge()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare v_verwalten boolean := public.hat_recht('personal_verwalten');
begin
  if not public.hat_recht('sta_lesen') and not v_verwalten then raise exception 'Keine Berechtigung'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'user_id', z.user_id, 'name', z.name, 'aktiv', z.aktiv,
             'email', case when v_verwalten then u.email end,
             'created_at', z.created_at, 'zuletzt_aktiv', greatest(z.zuletzt_aktiv, u.last_sign_in_at),
             'gesperrt', not z.aktiv or coalesce(u.banned_until > now(), false))
           order by z.created_at)
      from public.sta_zugaenge z join auth.users u on u.id = z.user_id), '[]'::jsonb);
end $$;
revoke execute on function public.sta_zugaenge() from public, anon;
grant  execute on function public.sta_zugaenge() to authenticated;

create or replace function public.sta_zugang_anlegen(p_email text, p_passwort text, p_name text default null)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid := gen_random_uuid();
  v_email text := lower(trim(coalesce(p_email, '')));
  v_name text := coalesce(nullif(left(trim(coalesce(p_name, '')), 80), ''), 'Staatsanwaltschaft');
begin
  if not public.hat_recht('personal_verwalten') then raise exception 'Keine Berechtigung'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Ungültige E-Mail-Adresse'; end if;
  if length(coalesce(p_passwort, '')) < 8 then raise exception 'Das Passwort muss mindestens 8 Zeichen haben'; end if;
  if exists (select 1 from auth.users where lower(email) = v_email) then raise exception 'Diese E-Mail-Adresse gibt es schon'; end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated',
    v_email, extensions.crypt(p_passwort, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"],"wiwang":"sta"}'::jsonb, '{}'::jsonb, now(), now(),
    '', '', '', ''
  );
  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    gen_random_uuid(), v_id, v_id::text,
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
    'email', now(), now(), now()
  );
  insert into public.sta_zugaenge (user_id, name, created_by) values (v_id, v_name, auth.uid());
  return v_id;
end $$;
revoke execute on function public.sta_zugang_anlegen(text, text, text) from public, anon;
grant  execute on function public.sta_zugang_anlegen(text, text, text) to authenticated;

-- passwort | name | sperren | entsperren | loeschen
create or replace function public.sta_zugang_aendern(p_user uuid, p_aktion text, p_wert text default null)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.hat_recht('personal_verwalten') then raise exception 'Keine Berechtigung'; end if;
  -- Nur echte StA-Zugänge – sonst ließen sich hierüber andere Passwörter setzen
  if not exists (select 1 from public.sta_zugaenge where user_id = p_user) then raise exception 'StA-Zugang nicht gefunden'; end if;

  if p_aktion = 'passwort' then
    if length(coalesce(p_wert, '')) < 8 then raise exception 'Das Passwort muss mindestens 8 Zeichen haben'; end if;
    update auth.users set encrypted_password = extensions.crypt(p_wert, extensions.gen_salt('bf')), updated_at = now() where id = p_user;
  elsif p_aktion = 'name' then
    update public.sta_zugaenge set name = coalesce(nullif(left(trim(coalesce(p_wert, '')), 80), ''), 'Staatsanwaltschaft') where user_id = p_user;
  elsif p_aktion = 'sperren' then
    update public.sta_zugaenge set aktiv = false where user_id = p_user;
    update auth.users set banned_until = 'infinity', updated_at = now() where id = p_user;
  elsif p_aktion = 'entsperren' then
    update public.sta_zugaenge set aktiv = true where user_id = p_user;
    update auth.users set banned_until = null, updated_at = now() where id = p_user;
  elsif p_aktion = 'loeschen' then
    delete from auth.users where id = p_user;
  else
    raise exception 'Unbekannte Aktion';
  end if;
end $$;
revoke execute on function public.sta_zugang_aendern(uuid, text, text) from public, anon;
grant  execute on function public.sta_zugang_aendern(uuid, text, text) to authenticated;


-- =============================================================
--  Kanzlei: Akte für die StA freigeben / Freigabe beenden
-- =============================================================
create or replace function public.sta_akte_freigeben(p_akte uuid, p_freigeben boolean, p_titel text default null)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_titel text := nullif(left(trim(coalesce(p_titel, '')), 160), '');
  v_war boolean;
  v_nr text;
begin
  if not public.hat_recht('sta_schreiben') then raise exception 'Keine Berechtigung'; end if;
  if not exists (select 1 from public.akten where id = p_akte) then raise exception 'Akte nicht gefunden'; end if;
  v_war := public._sta_freigegeben(p_akte);
  v_nr := public._sta_akte_nr(p_akte);
  if p_freigeben then
    insert into public.sta_akten (akte_id, titel, freigegeben_von) values (p_akte, v_titel, auth.uid())
    on conflict (akte_id) do update set titel = excluded.titel;
    if not v_war then
      perform public._sta_benachrichtigen(p_akte,
        'Die Kanzlei hat Ihnen die Akte ' || v_nr || ' freigegeben: '
          || public.auszug(coalesce(v_titel, (select title from public.akten where id = p_akte)), 80),
        '#/akte/' || p_akte);
    end if;
  elsif v_war then
    delete from public.sta_akten where akte_id = p_akte;
    perform public._sta_benachrichtigen(null, 'Die Akte ' || v_nr || ' ist für Sie nicht mehr freigegeben.', '#/akten');
  end if;
end $$;
revoke execute on function public.sta_akte_freigeben(uuid, boolean, text) from public, anon;
grant  execute on function public.sta_akte_freigeben(uuid, boolean, text) to authenticated;


-- =============================================================
--  Nachrichten (beide Seiten)
-- =============================================================
create or replace function public.sta_nachricht_senden(p_akte uuid, p_text text, p_name text default null)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  z public.sta_zugaenge := public._sta_konto();
  v_text text := trim(coalesce(p_text, ''));
  v_id uuid;
  v_name text;
begin
  if length(v_text) < 1 then raise exception 'Bitte eine Nachricht eingeben'; end if;
  if length(v_text) > 4000 then raise exception 'Die Nachricht ist zu lang (höchstens 4000 Zeichen)'; end if;

  if z.user_id is not null then
    if not public._sta_freigegeben(p_akte) then raise exception 'Akte nicht gefunden'; end if;
    if (select count(*) from public.sta_nachrichten where autor = z.user_id and created_at > now() - interval '1 hour') >= 40 then
      raise exception 'Zu viele Nachrichten – bitte später erneut versuchen';
    end if;
    v_name := public._sta_verfasser(p_name, z);
    insert into public.sta_nachrichten (akte_id, von_sta, autor, verfasser, text)
    values (p_akte, true, z.user_id, v_name, v_text) returning id into v_id;
    -- Wer antwortet, hat gelesen
    update public.sta_nachrichten set gelesen_am = now() where akte_id = p_akte and not von_sta and gelesen_am is null;
    perform public._sta_team_benachrichtigen(p_akte,
      v_name || ' (StA) hat in ' || public._sta_akte_nr(p_akte) || ' geschrieben: „' || public.auszug(v_text) || '“',
      '#/akten/' || p_akte || '/sta');
  elsif public.hat_recht('sta_schreiben') then
    if not public._sta_freigegeben(p_akte) then raise exception 'Die Akte ist nicht für die Staatsanwaltschaft freigegeben'; end if;
    v_name := public._sta_kanzlei_name();
    insert into public.sta_nachrichten (akte_id, von_sta, autor, verfasser, text)
    values (p_akte, false, auth.uid(), v_name, v_text) returning id into v_id;
    update public.sta_nachrichten set gelesen_am = now() where akte_id = p_akte and von_sta and gelesen_am is null;
    perform public._sta_benachrichtigen(p_akte,
      'Neue Nachricht von ' || v_name || ' zu ' || public._sta_akte_nr(p_akte) || ': „' || public.auszug(v_text) || '“',
      '#/akte/' || p_akte || '/nachrichten');
  else
    raise exception 'Keine Berechtigung';
  end if;
  return v_id;
end $$;
revoke execute on function public.sta_nachricht_senden(uuid, text, text) from public, anon;
grant  execute on function public.sta_nachricht_senden(uuid, text, text) to authenticated;

-- Nachrichten der Gegenseite als gelesen markieren (StA bzw. Kanzlei)
create or replace function public.sta_gelesen(p_akte uuid)
returns int language plpgsql security definer set search_path = ''
as $$
declare
  z public.sta_zugaenge := public._sta_konto();
  n int;
begin
  if z.user_id is not null then
    if not public._sta_freigegeben(p_akte) then raise exception 'Akte nicht gefunden'; end if;
    update public.sta_nachrichten set gelesen_am = now() where akte_id = p_akte and not von_sta and gelesen_am is null;
  elsif public.hat_recht('sta_lesen') then
    update public.sta_nachrichten set gelesen_am = now() where akte_id = p_akte and von_sta and gelesen_am is null;
  else
    raise exception 'Keine Berechtigung';
  end if;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.sta_gelesen(uuid) from public, anon;
grant  execute on function public.sta_gelesen(uuid) to authenticated;


-- =============================================================
--  Unterlagen
-- =============================================================

-- Kanzlei gibt eine Unterlage frei (Kopie zum Zeitpunkt der Freigabe; optional befristet)
create or replace function public.sta_unterlage_freigeben(p_akte uuid, p_titel text, p_art text default 'Dokument',
  p_link text default null, p_inhalt text default null, p_beschreibung text default null,
  p_bis timestamptz default null, p_beweis uuid default null)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_titel text := nullif(left(trim(coalesce(p_titel, '')), 160), '');
  v_link text := nullif(trim(coalesce(p_link, '')), '');
  v_inhalt text := nullif(trim(coalesce(p_inhalt, '')), '');
  v_beschr text := nullif(left(trim(coalesce(p_beschreibung, '')), 2000), '');
  v_id uuid;
begin
  if not public.hat_recht('sta_schreiben') then raise exception 'Keine Berechtigung'; end if;
  if not public._sta_freigegeben(p_akte) then raise exception 'Die Akte ist nicht für die Staatsanwaltschaft freigegeben'; end if;
  if v_titel is null then raise exception 'Bitte eine Bezeichnung angeben'; end if;
  if v_link is null and v_inhalt is null and v_beschr is null then raise exception 'Bitte einen Link, einen Text oder eine Beschreibung angeben'; end if;
  if v_link is not null and v_link !~* '^https?://' then raise exception 'Der Link muss mit http:// oder https:// beginnen'; end if;
  if length(coalesce(v_inhalt, '')) > 60000 then raise exception 'Der Text ist zu lang (höchstens 60 000 Zeichen)'; end if;
  if p_bis is not null and p_bis <= now() then raise exception 'Das Ablaufdatum muss in der Zukunft liegen'; end if;
  if p_beweis is not null and not exists (select 1 from public.beweise where id = p_beweis and akte_id = p_akte) then
    raise exception 'Beweismittel nicht gefunden';
  end if;

  insert into public.sta_unterlagen (akte_id, von_sta, beweis_id, art, titel, link, inhalt, beschreibung, gueltig_bis, autor, verfasser)
  values (p_akte, false, p_beweis, coalesce(nullif(left(trim(coalesce(p_art, '')), 40), ''), 'Dokument'),
          v_titel, v_link, v_inhalt, v_beschr, p_bis, auth.uid(), public._sta_kanzlei_name())
  returning id into v_id;
  perform public._sta_benachrichtigen(p_akte,
    'Neue Unterlage zu ' || public._sta_akte_nr(p_akte) || ': ' || public.auszug(v_titel, 80)
      || coalesce(' (verfügbar bis ' || to_char(p_bis at time zone 'Europe/Berlin', 'DD.MM.YYYY, HH24:MI') || ' Uhr)', ''),
    '#/akte/' || p_akte || '/unterlagen');
  return v_id;
end $$;
revoke execute on function public.sta_unterlage_freigeben(uuid, text, text, text, text, text, timestamptz, uuid) from public, anon;
grant  execute on function public.sta_unterlage_freigeben(uuid, text, text, text, text, text, timestamptz, uuid) to authenticated;

-- Kanzlei: widerrufen | wiederherstellen | befristen (p_bis, null = unbefristet) | uebernommen (StA-Unterlage → Beweis p_beweis)
create or replace function public.sta_unterlage_aendern(p_id uuid, p_aktion text, p_bis timestamptz default null, p_beweis uuid default null)
returns void language plpgsql security definer set search_path = ''
as $$
declare u public.sta_unterlagen;
begin
  if not public.hat_recht('sta_schreiben') then raise exception 'Keine Berechtigung'; end if;
  select * into u from public.sta_unterlagen where id = p_id for update;
  if u.id is null then raise exception 'Unterlage nicht gefunden'; end if;
  if p_aktion = 'uebernommen' then
    if not u.von_sta then raise exception 'Nur Unterlagen der StA können übernommen werden'; end if;
    if p_beweis is null or not exists (select 1 from public.beweise where id = p_beweis and akte_id = u.akte_id) then
      raise exception 'Beweismittel nicht gefunden';
    end if;
    update public.sta_unterlagen set beweis_id = p_beweis where id = p_id;
    return;
  end if;
  if u.von_sta then raise exception 'Unterlagen der StA kann nur die StA ändern'; end if;
  if p_aktion = 'widerrufen' then
    update public.sta_unterlagen set widerrufen_am = now(), widerrufen_von = auth.uid() where id = p_id and widerrufen_am is null;
  elsif p_aktion = 'wiederherstellen' then
    update public.sta_unterlagen set widerrufen_am = null, widerrufen_von = null where id = p_id;
  elsif p_aktion = 'befristen' then
    if p_bis is not null and p_bis <= now() then raise exception 'Das Ablaufdatum muss in der Zukunft liegen'; end if;
    update public.sta_unterlagen set gueltig_bis = p_bis where id = p_id;
  else
    raise exception 'Unbekannte Aktion';
  end if;
end $$;
revoke execute on function public.sta_unterlage_aendern(uuid, text, timestamptz, uuid) from public, anon;
grant  execute on function public.sta_unterlage_aendern(uuid, text, timestamptz, uuid) to authenticated;

-- StA übermittelt eine Unterlage (z. B. Ermittlungsakte, Anklageschrift)
create or replace function public.sta_unterlage_uebermitteln(p_akte uuid, p_titel text, p_art text default 'Dokument',
  p_link text default null, p_beschreibung text default null, p_name text default null)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  z public.sta_zugaenge := public._sta_konto();
  v_titel text := nullif(left(trim(coalesce(p_titel, '')), 160), '');
  v_link text := nullif(trim(coalesce(p_link, '')), '');
  v_beschr text := nullif(left(trim(coalesce(p_beschreibung, '')), 4000), '');
  v_name text;
  v_id uuid;
begin
  if z.user_id is null then raise exception 'Kein Zugang der Staatsanwaltschaft'; end if;
  if not public._sta_freigegeben(p_akte) then raise exception 'Akte nicht gefunden'; end if;
  if v_titel is null then raise exception 'Bitte eine Bezeichnung angeben'; end if;
  if v_link is null and v_beschr is null then raise exception 'Bitte einen Link oder eine Beschreibung angeben'; end if;
  if v_link is not null and v_link !~* '^https?://' then raise exception 'Der Link muss mit http:// oder https:// beginnen'; end if;
  if (select count(*) from public.sta_unterlagen where autor = z.user_id and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Zu viele Unterlagen – bitte später erneut versuchen';
  end if;
  v_name := public._sta_verfasser(p_name, z);
  insert into public.sta_unterlagen (akte_id, von_sta, art, titel, link, beschreibung, autor, verfasser)
  values (p_akte, true, coalesce(nullif(left(trim(coalesce(p_art, '')), 40), ''), 'Dokument'), v_titel, v_link, v_beschr, z.user_id, v_name)
  returning id into v_id;
  perform public._sta_team_benachrichtigen(p_akte,
    v_name || ' (StA) hat zu ' || public._sta_akte_nr(p_akte) || ' eine Unterlage übermittelt: ' || public.auszug(v_titel, 80),
    '#/akten/' || p_akte || '/sta');
  return v_id;
end $$;
revoke execute on function public.sta_unterlage_uebermitteln(uuid, text, text, text, text, text) from public, anon;
grant  execute on function public.sta_unterlage_uebermitteln(uuid, text, text, text, text, text) to authenticated;

-- StA öffnet eine Unterlage der Kanzlei: Inhalt nur hierüber, jedes Öffnen wird protokolliert
create or replace function public.sta_unterlage_abrufen(p_id uuid, p_name text default null)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  z public.sta_zugaenge := public._sta_konto();
  u public.sta_unterlagen;
  v_name text;
  v_erstes boolean;
begin
  if z.user_id is null then raise exception 'Kein Zugang der Staatsanwaltschaft'; end if;
  select * into u from public.sta_unterlagen where id = p_id;
  if u.id is null or not public._sta_freigegeben(u.akte_id) then raise exception 'Unterlage nicht gefunden'; end if;
  if not u.von_sta then
    if u.widerrufen_am is not null then raise exception 'Diese Unterlage wurde zurückgezogen'; end if;
    if u.gueltig_bis is not null and u.gueltig_bis <= now() then raise exception 'Diese Unterlage ist nicht mehr verfügbar (abgelaufen)'; end if;
    v_name := public._sta_verfasser(p_name, z);
    v_erstes := not exists (select 1 from public.sta_abrufe where unterlage_id = u.id);
    insert into public.sta_abrufe (unterlage_id, akte_id, verfasser) values (u.id, u.akte_id, v_name);
    if v_erstes then
      perform public._sta_team_benachrichtigen(u.akte_id,
        v_name || ' (StA) hat die Unterlage „' || public.auszug(u.titel, 80) || '“ (' || public._sta_akte_nr(u.akte_id) || ') geöffnet',
        '#/akten/' || u.akte_id || '/sta');
    end if;
  end if;
  return jsonb_build_object('id', u.id, 'titel', u.titel, 'art', u.art, 'link', u.link, 'inhalt', u.inhalt,
                            'beschreibung', u.beschreibung, 'gueltig_bis', u.gueltig_bis, 'created_at', u.created_at,
                            'verfasser', u.verfasser);
end $$;
revoke execute on function public.sta_unterlage_abrufen(uuid, text) from public, anon;
grant  execute on function public.sta_unterlage_abrufen(uuid, text) to authenticated;


-- =============================================================
--  Verhandlungsstand: Vorschläge (beide Seiten)
-- =============================================================
create or replace function public.sta_vorschlag_senden(p_akte uuid, p_haft numeric, p_geldstrafe numeric, p_text text, p_name text default null)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  z public.sta_zugaenge := public._sta_konto();
  v_text text := trim(coalesce(p_text, ''));
  v_sta boolean;
  v_name text;
  v_id uuid;
  v_kurz text;
begin
  if z.user_id is not null then
    v_sta := true;
    if not public._sta_freigegeben(p_akte) then raise exception 'Akte nicht gefunden'; end if;
    if (select count(*) from public.sta_vorschlaege where autor = z.user_id and created_at > now() - interval '1 hour') >= 15 then
      raise exception 'Zu viele Vorschläge – bitte später erneut versuchen';
    end if;
    v_name := public._sta_verfasser(p_name, z);
  elsif public.hat_recht('sta_schreiben') then
    v_sta := false;
    if not public._sta_freigegeben(p_akte) then raise exception 'Die Akte ist nicht für die Staatsanwaltschaft freigegeben'; end if;
    v_name := public._sta_kanzlei_name();
  else
    raise exception 'Keine Berechtigung';
  end if;
  if length(v_text) < 2 then raise exception 'Bitte den Vorschlag beschreiben (Bedingungen, Begründung)'; end if;
  if length(v_text) > 4000 then raise exception 'Der Text ist zu lang (höchstens 4000 Zeichen)'; end if;
  if coalesce(p_haft, 0) < 0 or coalesce(p_geldstrafe, 0) < 0 then raise exception 'Haft und Geldstrafe dürfen nicht negativ sein'; end if;

  -- Ein neuer Vorschlag ersetzt alle noch offenen (Gegenvorschlag bzw. Überarbeitung)
  update public.sta_vorschlaege set status = 'ersetzt' where akte_id = p_akte and status = 'offen';
  insert into public.sta_vorschlaege (akte_id, von_sta, autor, verfasser, haft, geldstrafe, text)
  values (p_akte, v_sta, auth.uid(), v_name, nullif(p_haft, 0), nullif(p_geldstrafe, 0), v_text) returning id into v_id;

  v_kurz := concat_ws(' · ',
    case when nullif(p_haft, 0) is not null then trim_scale(p_haft)::text || ' ' || coalesce((select daten ->> 'haft_einheit' from public.einstellungen where id = 1), 'HE') end,
    case when nullif(p_geldstrafe, 0) is not null then coalesce((select daten ->> 'waehrung' from public.einstellungen where id = 1), '$') || trim_scale(p_geldstrafe)::text end);
  if v_sta then
    perform public._sta_team_benachrichtigen(p_akte,
      v_name || ' (StA) macht in ' || public._sta_akte_nr(p_akte) || ' einen Vorschlag' || coalesce(': ' || nullif(v_kurz, ''), '')
        || ' – „' || public.auszug(v_text, 100) || '“', '#/akten/' || p_akte || '/sta');
  else
    perform public._sta_benachrichtigen(p_akte,
      v_name || ' macht in ' || public._sta_akte_nr(p_akte) || ' einen Vorschlag' || coalesce(': ' || nullif(v_kurz, ''), '')
        || ' – bitte prüfen', '#/akte/' || p_akte || '/verhandlung');
  end if;
  return v_id;
end $$;
revoke execute on function public.sta_vorschlag_senden(uuid, numeric, numeric, text, text) from public, anon;
grant  execute on function public.sta_vorschlag_senden(uuid, numeric, numeric, text, text) to authenticated;

-- angenommen | abgelehnt (nur die Gegenseite) · zurueckgezogen (nur die eigene Seite)
create or replace function public.sta_vorschlag_beantworten(p_id uuid, p_status text, p_antwort text default null, p_name text default null)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  z public.sta_zugaenge := public._sta_konto();
  x public.sta_vorschlaege;
  v_sta boolean;
  v_name text;
  v_antwort text := nullif(left(trim(coalesce(p_antwort, '')), 2000), '');
  v_wort text;
begin
  select * into x from public.sta_vorschlaege where id = p_id for update;
  if z.user_id is not null then
    v_sta := true;
    if x.id is null or not public._sta_freigegeben(x.akte_id) then raise exception 'Vorschlag nicht gefunden'; end if;
    v_name := public._sta_verfasser(p_name, z);
  elsif public.hat_recht('sta_schreiben') then
    v_sta := false;
    if x.id is null then raise exception 'Vorschlag nicht gefunden'; end if;
    v_name := public._sta_kanzlei_name();
  else
    raise exception 'Keine Berechtigung';
  end if;
  if p_status not in ('angenommen', 'abgelehnt', 'zurueckgezogen') then raise exception 'Unbekannte Antwort'; end if;
  if x.status <> 'offen' then raise exception 'Über diesen Vorschlag ist schon entschieden'; end if;
  if p_status = 'zurueckgezogen' and x.von_sta <> v_sta then raise exception 'Nur wer den Vorschlag gemacht hat, kann ihn zurückziehen'; end if;
  if p_status <> 'zurueckgezogen' and x.von_sta = v_sta then raise exception 'Über den eigenen Vorschlag entscheidet die Gegenseite'; end if;

  update public.sta_vorschlaege
     set status = p_status, antwort = v_antwort, beantwortet_am = now(), beantwortet_von = auth.uid(), beantwortet_name = v_name
   where id = p_id;

  v_wort := case p_status when 'angenommen' then 'angenommen' when 'abgelehnt' then 'abgelehnt' else 'zurückgezogen' end;
  if v_sta then
    perform public._sta_team_benachrichtigen(x.akte_id,
      v_name || ' (StA) hat ' || case when p_status = 'zurueckgezogen' then 'den eigenen Vorschlag' else 'Ihren Vorschlag' end
        || ' in ' || public._sta_akte_nr(x.akte_id) || ' ' || v_wort || coalesce(': „' || public.auszug(v_antwort) || '“', ''),
      '#/akten/' || x.akte_id || '/sta');
  else
    perform public._sta_benachrichtigen(x.akte_id,
      v_name || ' hat ' || case when p_status = 'zurueckgezogen' then 'den Vorschlag der Kanzlei' else 'Ihren Vorschlag' end
        || ' in ' || public._sta_akte_nr(x.akte_id) || ' ' || v_wort || coalesce(': „' || public.auszug(v_antwort) || '“', ''),
      '#/akte/' || x.akte_id || '/verhandlung');
  end if;
end $$;
revoke execute on function public.sta_vorschlag_beantworten(uuid, text, text, text) from public, anon;
grant  execute on function public.sta_vorschlag_beantworten(uuid, text, text, text) to authenticated;


-- =============================================================
--  Anfragen der StA (Termin, Kontakt)
-- =============================================================
create or replace function public.sta_anfrage_senden(p_art text, p_akte uuid, p_text text,
  p_wunsch timestamptz default null, p_ort text default null, p_name text default null)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  z public.sta_zugaenge := public._sta_konto();
  v_text text := trim(coalesce(p_text, ''));
  v_ort text := nullif(left(trim(coalesce(p_ort, '')), 120), '');
  v_name text;
  v_id uuid;
begin
  if z.user_id is null then raise exception 'Kein Zugang der Staatsanwaltschaft'; end if;
  if p_art not in ('termin', 'kontakt') then raise exception 'Unbekannte Art der Anfrage'; end if;
  if p_akte is not null and not public._sta_freigegeben(p_akte) then raise exception 'Akte nicht gefunden'; end if;
  if length(v_text) < 2 then raise exception 'Bitte beschreiben Sie Ihr Anliegen'; end if;
  if length(v_text) > 2000 then raise exception 'Der Text ist zu lang (höchstens 2000 Zeichen)'; end if;
  if p_wunsch is not null and p_wunsch < now() - interval '1 hour' then raise exception 'Der Wunschtermin liegt in der Vergangenheit'; end if;
  if (select count(*) from public.sta_anfragen where autor = z.user_id and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Zu viele Anfragen – bitte später erneut versuchen';
  end if;
  v_name := public._sta_verfasser(p_name, z);
  insert into public.sta_anfragen (akte_id, art, text, wunsch_beginn, wunsch_ort, autor, verfasser)
  values (p_akte, p_art, v_text, p_wunsch, v_ort, z.user_id, v_name) returning id into v_id;
  perform public._sta_team_benachrichtigen(p_akte,
    v_name || ' (StA) ' || case when p_art = 'termin' then 'bittet um einen Termin' else 'bittet um Kontakt' end
      || coalesce(' (' || (select number from public.akten where id = p_akte) || ')', '')
      || coalesce(' – Wunsch: ' || to_char(p_wunsch at time zone 'Europe/Berlin', 'DD.MM.YYYY, HH24:MI') || ' Uhr', '')
      || ': „' || public.auszug(v_text) || '“', '#/sta');
  return v_id;
end $$;
revoke execute on function public.sta_anfrage_senden(text, uuid, text, timestamptz, text, text) from public, anon;
grant  execute on function public.sta_anfrage_senden(text, uuid, text, timestamptz, text, text) to authenticated;

-- Kanzlei: übernehmen | erledigen | ablehnen | wieder öffnen, optional mit Antwort und bestätigtem Termin
-- (ein bestätigter Termin wird als „Termin mit StA“ im Kalender angelegt – braucht „Termine bearbeiten“)
create or replace function public.sta_anfrage_bearbeiten(p_id uuid, p_status text, p_antwort text default null,
  p_termin timestamptz default null, p_ort text default null)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  x public.sta_anfragen;
  v_antwort text := nullif(left(trim(coalesce(p_antwort, '')), 2000), '');
  v_ort text := nullif(left(trim(coalesce(p_ort, '')), 120), '');
  v_termin uuid;
  v_wer text := public._sta_kanzlei_name();
  v_text text;
begin
  if not public.hat_recht('sta_schreiben') then raise exception 'Keine Berechtigung'; end if;
  if p_status not in ('offen', 'angenommen', 'erledigt', 'abgelehnt') then raise exception 'Unbekannter Status'; end if;
  select * into x from public.sta_anfragen where id = p_id for update;
  if x.id is null then raise exception 'Anfrage nicht gefunden'; end if;

  if p_termin is not null then
    if not public.hat_recht('termine_schreiben') then raise exception 'Zum Bestätigen eines Termins fehlt das Recht „Termine bearbeiten“'; end if;
    -- Die StA erfährt es über die Antwort – keine zweite Meldung „Neuer Termin“
    perform set_config('wiwang.sta_stumm', '1', true);
    if x.termin_id is not null and exists (select 1 from public.termine where id = x.termin_id) then
      update public.termine set beginn = p_termin, ort = coalesce(v_ort, ort) where id = x.termin_id;
      v_termin := x.termin_id;
    else
      insert into public.termine (akte_id, titel, art, beginn, ort, notiz, verantwortlich)
      values (x.akte_id, 'Termin mit der Staatsanwaltschaft' || coalesce(' (' || x.verfasser || ')', ''), 'Termin mit StA',
              p_termin, v_ort, 'Anfrage der StA: ' || x.text, auth.uid())
      returning id into v_termin;
    end if;
    perform set_config('wiwang.sta_stumm', '', true);
  end if;

  update public.sta_anfragen
     set status = p_status,
         antwort = coalesce(v_antwort, antwort),
         bearbeiter = case when p_status = 'offen' then null else auth.uid() end,
         bearbeitet_am = case when p_status = 'offen' then null else now() end,
         termin_id = coalesce(v_termin, termin_id),
         termin_beginn = coalesce(p_termin, termin_beginn),
         termin_ort = case when p_termin is not null then v_ort else termin_ort end
   where id = p_id;

  if p_status = 'offen' then return; end if;
  v_text := case
    when p_termin is not null then v_wer || ' hat Ihren Termin bestätigt: ' || to_char(p_termin at time zone 'Europe/Berlin', 'DD.MM.YYYY, HH24:MI') || ' Uhr'
                                    || coalesce(', ' || v_ort, '') || coalesce(' – „' || public.auszug(v_antwort) || '“', '')
    when v_antwort is not null then v_wer || ' hat auf Ihre Anfrage geantwortet: „' || public.auszug(v_antwort) || '“'
    when p_status = 'angenommen' then v_wer || ' kümmert sich um Ihre Anfrage.'
    when p_status = 'abgelehnt' then 'Ihre Anfrage wurde abgelehnt.'
    else 'Ihre Anfrage wurde erledigt.' end;
  perform public._sta_benachrichtigen(x.akte_id, v_text, '#/anfragen');
end $$;
revoke execute on function public.sta_anfrage_bearbeiten(uuid, text, text, timestamptz, text) from public, anon;
grant  execute on function public.sta_anfrage_bearbeiten(uuid, text, text, timestamptz, text) to authenticated;


-- =============================================================
--  Portal der StA: alles, was sie sehen darf – in einem Stück
-- =============================================================
create or replace function public.sta_daten()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  z public.sta_zugaenge := public._sta_konto();
  e jsonb;
begin
  if z.user_id is null then raise exception 'Kein Zugang der Staatsanwaltschaft'; end if;
  select daten into e from public.einstellungen where id = 1;
  e := coalesce(e, '{}'::jsonb);

  return jsonb_build_object(
    'name', z.name,
    'gesehen', z.gesehen,
    'kanzlei', jsonb_build_object(
      'kanzlei', coalesce(e ->> 'kanzlei', 'Wiwang Law'), 'ort', e ->> 'ort', 'telefon', e ->> 'telefon',
      'adresse', e ->> 'adresse', 'waehrung', e ->> 'waehrung', 'haft_einheit', e ->> 'haft_einheit'),
    'akten', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', a.id, 'number', a.number, 'title', coalesce(sa.titel, a.title), 'status', a.status,
               'typ', a.typ, 'area', a.area, 'az_extern', a.az_extern,
               'mandant', coalesce(m.name, a.client),
               'in_haft', a.in_haft, 'haft_bis', a.haft_bis,
               'ergebnis', a.ergebnis, 'ergebnis_datum', a.ergebnis_datum,
               'freigegeben_am', sa.created_at, 'updated_at', a.updated_at,
               'zustaendig', case when zp.user_id is null then a.lawyer else
                 coalesce(nullif(trim(zp.anzeigename), ''), split_part(zp.email, '@', 1)) end,
               'zustaendig_telefon', zp.telefon,
               'vorwuerfe', coalesce((
                 select jsonb_agg(jsonb_build_object('paragraph', v ->> 'paragraph', 'titel', v ->> 'titel', 'anzahl', v -> 'anzahl',
                          'geldstrafe', v -> 'geldstrafe', 'haft', v -> 'haft', 'geldstrafe_min', v -> 'geldstrafe_min',
                          'haft_min', v -> 'haft_min', 'deliktsart', v -> 'deliktsart', 'gesamt_erhoeht', v -> 'gesamt_erhoeht'))
                   from jsonb_array_elements(case when jsonb_typeof(a.vorwuerfe) = 'array' then a.vorwuerfe else '[]'::jsonb end) v), '[]'::jsonb),
               'termine', coalesce((
                 select jsonb_agg(jsonb_build_object('id', t.id, 'titel', t.titel, 'art', t.art, 'beginn', t.beginn,
                          'ort', t.ort, 'erledigt', t.erledigt, 'created_at', t.created_at) order by t.beginn)
                   from public.termine t where t.akte_id = a.id and public._sta_termin_sichtbar(t.art)), '[]'::jsonb),
               'nachrichten', coalesce((
                 select jsonb_agg(jsonb_build_object('id', n.id, 'von_sta', n.von_sta, 'verfasser', n.verfasser, 'text', n.text,
                          'created_at', n.created_at, 'gelesen_am', n.gelesen_am) order by n.created_at)
                   from public.sta_nachrichten n where n.akte_id = a.id), '[]'::jsonb),
               'unterlagen', coalesce((
                 select jsonb_agg(jsonb_build_object('id', u.id, 'von_sta', u.von_sta, 'art', u.art, 'titel', u.titel,
                          'beschreibung', u.beschreibung, 'gueltig_bis', u.gueltig_bis, 'created_at', u.created_at,
                          'verfasser', u.verfasser,
                          -- Link nur bei eigenen Unterlagen; die der Kanzlei öffnet sta_unterlage_abrufen (protokolliert)
                          'link', case when u.von_sta then u.link end,
                          'hat_link', u.link is not null, 'hat_text', u.inhalt is not null,
                          'uebernommen', u.von_sta and u.beweis_id is not null,
                          'abgerufen', exists (select 1 from public.sta_abrufe ab where ab.unterlage_id = u.id))
                          order by u.created_at desc)
                   from public.sta_unterlagen u
                  where u.akte_id = a.id
                    and (u.von_sta or (u.widerrufen_am is null and (u.gueltig_bis is null or u.gueltig_bis > now())))), '[]'::jsonb),
               'vorschlaege', coalesce((
                 select jsonb_agg(jsonb_build_object('id', x.id, 'von_sta', x.von_sta, 'verfasser', x.verfasser,
                          'haft', x.haft, 'geldstrafe', x.geldstrafe, 'text', x.text, 'status', x.status,
                          'antwort', x.antwort, 'beantwortet_am', x.beantwortet_am, 'beantwortet_name', x.beantwortet_name,
                          'created_at', x.created_at) order by x.created_at)
                   from public.sta_vorschlaege x where x.akte_id = a.id), '[]'::jsonb))
             order by (a.status = 'Geschlossen'), a.updated_at desc nulls last)
        from public.sta_akten sa
        join public.akten a on a.id = sa.akte_id
        left join public.mandanten m on m.id = a.mandant_id
        left join public.profiles zp on zp.user_id = a.zustaendig_id), '[]'::jsonb),
    'anfragen', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', q.id, 'art', q.art, 'text', q.text, 'akte_id', case when public._sta_freigegeben(q.akte_id) then q.akte_id end,
               'wunsch_beginn', q.wunsch_beginn, 'wunsch_ort', q.wunsch_ort, 'verfasser', q.verfasser,
               'status', q.status, 'antwort', q.antwort, 'bearbeitet_am', q.bearbeitet_am,
               'termin_beginn', q.termin_beginn, 'termin_ort', q.termin_ort, 'created_at', q.created_at,
               'bearbeiter', case when bp.user_id is null then null else coalesce(nullif(trim(bp.anzeigename), ''), 'Kanzlei') end)
             order by q.created_at desc)
        from public.sta_anfragen q
        left join public.profiles bp on bp.user_id = q.bearbeiter
       where q.created_at > now() - interval '120 days'), '[]'::jsonb));
end $$;
revoke execute on function public.sta_daten() from public, anon;
grant  execute on function public.sta_daten() to authenticated;

-- Besuch merken (für „neu“); liefert den vorigen Zeitpunkt
create or replace function public.sta_besuch()
returns timestamptz language plpgsql security definer set search_path = ''
as $$
declare
  z public.sta_zugaenge := public._sta_konto();
begin
  if z.user_id is null then raise exception 'Kein Zugang der Staatsanwaltschaft'; end if;
  update public.sta_zugaenge set gesehen = now(), zuletzt_aktiv = now() where user_id = z.user_id;
  return z.gesehen;
end $$;
revoke execute on function public.sta_besuch() from public, anon;
grant  execute on function public.sta_besuch() to authenticated;


-- =============================================================
--  Benachrichtigungen an die StA: Termine und Akte
-- =============================================================
create or replace function public.sta_hinweis_termin()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_wann text := to_char(new.beginn at time zone 'Europe/Berlin', 'DD.MM.YYYY, HH24:MI') || ' Uhr';
begin
  if new.akte_id is null or new.erledigt or not public._sta_termin_sichtbar(new.art)
     or coalesce(current_setting('wiwang.sta_stumm', true), '') = '1'
     or not public._sta_freigegeben(new.akte_id) then
    return null;
  end if;
  if tg_op = 'INSERT' then
    perform public._sta_benachrichtigen(new.akte_id,
      'Neuer Termin zu ' || public._sta_akte_nr(new.akte_id) || ': ' || public.auszug(new.titel, 80) || ' – ' || v_wann,
      '#/akte/' || new.akte_id || '/termine');
  elsif new.beginn is distinct from old.beginn then
    perform public._sta_benachrichtigen(new.akte_id,
      'Termin verschoben (' || public._sta_akte_nr(new.akte_id) || '): ' || public.auszug(new.titel, 80) || ' – jetzt ' || v_wann,
      '#/akte/' || new.akte_id || '/termine');
  end if;
  return null;
end $$;
drop trigger if exists sta_hinweis on public.termine;
create trigger sta_hinweis after insert or update of beginn on public.termine
  for each row execute function public.sta_hinweis_termin();

create or replace function public.sta_hinweis_akte()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_text text;
begin
  if not public._sta_freigegeben(new.id) then return null; end if;
  if new.ergebnis is not null and new.ergebnis is distinct from old.ergebnis then
    v_text := 'Ergebnis in ' || coalesce(new.number, 'einer Akte') || ': ' || new.ergebnis;
  elsif new.status is distinct from old.status then
    v_text := 'Die Akte ' || coalesce(new.number, '') || ' ist jetzt „' || new.status || '“';
  elsif new.in_haft is distinct from old.in_haft then
    v_text := 'Akte ' || coalesce(new.number, '') || ': ' || case when new.in_haft then 'Beschuldigte/r in Haft' else 'Haft beendet' end;
  end if;
  if v_text is not null then
    perform public._sta_benachrichtigen(new.id, v_text, '#/akte/' || new.id);
  end if;
  return null;
end $$;
drop trigger if exists sta_hinweis on public.akten;
create trigger sta_hinweis after update of status, ergebnis, in_haft on public.akten
  for each row execute function public.sta_hinweis_akte();


-- Zur Kontrolle
select (select count(*) from public.sta_zugaenge) as sta_zugaenge,
       (select count(*) from public.sta_akten) as freigegebene_akten,
       (select string_agg(name, ', ' order by sortierung) from public.raenge where berechtigungen ? 'sta_schreiben') as raenge_sta_bearbeiten,
       (select string_agg(name, ', ' order by sortierung) from public.raenge where berechtigungen ? 'sta_lesen') as raenge_sta_lesen;
