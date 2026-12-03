-- =============================================================
--  Wiwang Law – Update 25: Ermittlungswand
--
--  Diesen ganzen Text in Supabase unter "SQL Editor" einfügen und
--  auf "Run" klicken. Voraussetzung: Updates 2 bis 24.
--  Kann gefahrlos mehrfach ausgeführt werden.
--
--  Neu:
--  • wand_karten: Karten an der Ermittlungswand einer Akte – angepinnte
--    Beteiligte, Beweise, Verlaufseinträge, Tatvorwürfe, der Mandant sowie
--    eigene Zettel und Nigels Zettel (offene Fragen, Ansatzpunkte).
--    Position (x, y), leichte Drehung, Farbe, Stempel von Nigel (daten).
--    Jede Quelle (bezug) hängt höchstens einmal an derselben Wand.
--  • wand_faeden: rote Fäden zwischen zwei Karten – Verbindung oder
--    Widerspruch, mit Beschriftung; Nigels Vorschläge (status 'vorschlag')
--    werden angenommen oder verworfen.
--  • wand_analysen: Nigels Befund (Lagebild, Tathergang, Fragen …) je Lauf.
--  • Rechte wie bei den Akten: Lesen = Akten lesen, Schreiben = Akten
--    bearbeiten. Live-Updates für alle, die dieselbe Wand offen haben.
--  Bestehende Daten werden nicht verändert.
-- =============================================================

create table if not exists public.wand_karten (
  id          uuid primary key default gen_random_uuid(),
  akte_id     uuid not null references public.akten(id) on delete cascade,
  art         text not null,                     -- mandant | beteiligter | beweis | eintrag | vorwurf | zettel | frage | ansatz
  bezug       text,                              -- Quelle (id bzw. Schlüssel des Tatvorwurfs); bei Zetteln leer
  titel       text,                              -- Momentaufnahme der Quelle bzw. Überschrift
  text        text,                              -- Momentaufnahme der Quelle bzw. Inhalt des Zettels
  farbe       text,
  x           numeric not null default 0,
  y           numeric not null default 0,
  drehung     numeric not null default 0,
  daten       jsonb,                             -- z. B. Tatvorwurf, Stempel von Nigel
  von_nigel   boolean not null default false,
  status      text,                              -- 'vorschlag' = von Nigel, noch nicht übernommen
  autor       uuid references auth.users(id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
do $$ begin
  alter table public.wand_karten add constraint wand_karten_art_check
    check (art in ('mandant', 'beteiligter', 'beweis', 'eintrag', 'vorwurf', 'zettel', 'frage', 'ansatz'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.wand_karten add constraint wand_karten_status_check check (status is null or status = 'vorschlag');
exception when duplicate_object then null; end $$;
create unique index if not exists wand_karten_einmal on public.wand_karten (akte_id, art, bezug) where bezug is not null;
create index if not exists wand_karten_akte on public.wand_karten (akte_id);

create table if not exists public.wand_faeden (
  id           uuid primary key default gen_random_uuid(),
  akte_id      uuid not null references public.akten(id) on delete cascade,
  von          uuid not null references public.wand_karten(id) on delete cascade,
  nach         uuid not null references public.wand_karten(id) on delete cascade,
  art          text not null default 'verbindung', -- verbindung | widerspruch
  text         text,                               -- Beschriftung am Faden
  begruendung  text,                               -- Nigels Begründung
  von_nigel    boolean not null default false,
  status       text,                               -- 'vorschlag' = von Nigel, noch nicht bestätigt
  autor        uuid references auth.users(id) on delete set null default auth.uid(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
do $$ begin
  alter table public.wand_faeden add constraint wand_faeden_art_check check (art in ('verbindung', 'widerspruch'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.wand_faeden add constraint wand_faeden_status_check check (status is null or status = 'vorschlag');
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.wand_faeden add constraint wand_faeden_zwei_karten check (von <> nach);
exception when duplicate_object then null; end $$;
create index if not exists wand_faeden_akte on public.wand_faeden (akte_id);

create table if not exists public.wand_analysen (
  id          uuid primary key default gen_random_uuid(),
  akte_id     uuid not null references public.akten(id) on delete cascade,
  daten       jsonb not null,                    -- Lagebild, Widersprüche, Tathergang, Fragen, Ansatzpunkte, Stempel
  modell      text,
  kosten      numeric,
  autor       uuid references auth.users(id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now()
);
create index if not exists wand_analysen_akte on public.wand_analysen (akte_id, created_at desc);

drop trigger if exists setze_updated_at on public.wand_karten;
create trigger setze_updated_at before update on public.wand_karten for each row execute function public.setze_updated_at();
drop trigger if exists setze_updated_at on public.wand_faeden;
create trigger setze_updated_at before update on public.wand_faeden for each row execute function public.setze_updated_at();

-- Rechte wie bei den Akten, Live-Updates
do $$
declare t text;
begin
  foreach t in array array['wand_karten', 'wand_faeden', 'wand_analysen']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Lesen" on public.%I', t);
    execute format('drop policy if exists "Anlegen" on public.%I', t);
    execute format('drop policy if exists "Ändern" on public.%I', t);
    execute format('drop policy if exists "Löschen" on public.%I', t);
    execute format('create policy "Lesen" on public.%I for select to authenticated using (public.hat_recht(''akten_lesen''))', t);
    execute format('create policy "Anlegen" on public.%I for insert to authenticated with check (public.hat_recht(''akten_schreiben''))', t);
    execute format('create policy "Ändern" on public.%I for update to authenticated using (public.hat_recht(''akten_schreiben'')) with check (public.hat_recht(''akten_schreiben''))', t);
    execute format('create policy "Löschen" on public.%I for delete to authenticated using (public.hat_recht(''akten_schreiben''))', t);
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null; when undefined_object then null;
    end;
  end loop;
end $$;

-- Zur Kontrolle
select to_regclass('public.wand_karten') as karten, to_regclass('public.wand_faeden') as faeden, to_regclass('public.wand_analysen') as analysen;
