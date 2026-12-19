-- =============================================================
--  Wiwang Law – Update 31: Glitzer je Account (Glücksboxen)
--
--  Diesen ganzen Text in Supabase unter "SQL Editor" einfügen und
--  auf "Run" klicken. Voraussetzung: Updates 2 bis 30.
--  Kann gefahrlos mehrfach ausgeführt werden.
--
--  Bisher lag der Spielstand der Glücksboxen (Glitzer, Sammlung) nur im
--  Browser. Jetzt:
--    * kawaii_schatz: Spielstand je Account (gleich auf allen Geräten).
--      Jede*r liest und schreibt nur den eigenen; mit dem Recht
--      „glitzer_lesen“ sieht man alle.
--    * kawaii_glitzer_buchungen: Aufladungen (und Abzüge) durch die
--      Verwaltung. Die Website holt offene Buchungen beim nächsten Besuch
--      ab und schreibt sie dem Spielstand gut.
--    * Neues Recht (Bereich „Glitzer“ in Team → Ränge & Rechte):
--      glitzer_lesen = Glitzer aller Accounts einsehen,
--      glitzer_schreiben = Glitzer aufladen oder abziehen.
--  Kein echtes Geld – reiner Zeitvertreib.
-- =============================================================

create table if not exists public.kawaii_schatz (
  user_id      uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  glitzer      integer not null default 0,
  daten        jsonb not null default '{}'::jsonb,
  aktualisiert timestamptz not null default now()
);
do $$
begin
  alter table public.kawaii_schatz add constraint kawaii_schatz_groesse_check
    check (glitzer >= 0 and pg_column_size(daten) < 200000);
exception when duplicate_object then null;
end $$;

alter table public.kawaii_schatz enable row level security;
drop policy if exists "Lesen" on public.kawaii_schatz;
create policy "Lesen" on public.kawaii_schatz for select to authenticated
  using (user_id = auth.uid() or public.hat_recht('glitzer_lesen'));
drop policy if exists "Eigenen anlegen" on public.kawaii_schatz;
create policy "Eigenen anlegen" on public.kawaii_schatz for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists "Eigenen ändern" on public.kawaii_schatz;
create policy "Eigenen ändern" on public.kawaii_schatz for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists public.kawaii_glitzer_buchungen (
  id        bigint generated always as identity primary key,
  user_id   uuid not null references auth.users(id) on delete cascade,
  betrag    integer not null,
  grund     text not null default '',
  von       uuid references auth.users(id) on delete set null,
  erstellt  timestamptz not null default now(),
  abgeholt  timestamptz
);
do $$
begin
  alter table public.kawaii_glitzer_buchungen add constraint kawaii_glitzer_buchungen_check
    check (betrag <> 0 and betrag between -1000000 and 1000000 and length(grund) <= 200);
exception when duplicate_object then null;
end $$;
create index if not exists kawaii_glitzer_buchungen_offen_idx on public.kawaii_glitzer_buchungen (user_id) where abgeholt is null;

alter table public.kawaii_glitzer_buchungen enable row level security;
drop policy if exists "Lesen" on public.kawaii_glitzer_buchungen;
create policy "Lesen" on public.kawaii_glitzer_buchungen for select to authenticated
  using (user_id = auth.uid() or public.hat_recht('glitzer_lesen'));
-- Schreiben nur über die Funktionen unten

-- Aufladen (positiver Betrag) oder abziehen (negativer Betrag).
-- p_user = null: alle Accounts mit Profil, die nicht ausgeschieden sind.
-- Ergebnis: Anzahl der Buchungen
create or replace function public.kawaii_aufladen(p_user uuid, p_betrag integer, p_grund text)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  v_anzahl integer;
begin
  if not public.hat_recht('glitzer_schreiben') then
    raise exception 'Keine Berechtigung, Glitzer aufzuladen.';
  end if;
  if coalesce(p_betrag, 0) = 0 or abs(p_betrag) > 1000000 then
    raise exception 'Ungültiger Betrag.';
  end if;
  if p_user is null then
    insert into public.kawaii_glitzer_buchungen (user_id, betrag, grund, von)
    select pr.user_id, p_betrag, left(coalesce(p_grund, ''), 200), auth.uid()
      from public.profiles pr
     where coalesce(pr.status, 'Aktiv') <> 'Ausgeschieden';
    get diagnostics v_anzahl = row_count;
  else
    insert into public.kawaii_glitzer_buchungen (user_id, betrag, grund, von)
    values (p_user, p_betrag, left(coalesce(p_grund, ''), 200), auth.uid());
    v_anzahl := 1;
  end if;
  return v_anzahl;
end $$;
revoke execute on function public.kawaii_aufladen(uuid, integer, text) from public, anon;
grant  execute on function public.kawaii_aufladen(uuid, integer, text) to authenticated;

-- Offene Buchungen des eigenen Accounts abholen (atomar: jede nur einmal)
create or replace function public.kawaii_abholen()
returns table (id bigint, betrag integer, grund text, von uuid, erstellt timestamptz)
language sql security definer set search_path = ''
as $$
  update public.kawaii_glitzer_buchungen b
     set abgeholt = now()
   where b.user_id = auth.uid() and b.abgeholt is null
  returning b.id, b.betrag, b.grund, b.von, b.erstellt;
$$;
revoke execute on function public.kawaii_abholen() from public, anon;
grant  execute on function public.kawaii_abholen() to authenticated;
