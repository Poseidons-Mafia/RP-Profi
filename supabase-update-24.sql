-- =============================================================
--  Wiwang Law – Update 24: Gerichtssaal-Modus
--
--  Diesen ganzen Text in Supabase unter "SQL Editor" einfügen und
--  auf "Run" klicken. Voraussetzung: Updates 2 bis 23.
--  Kann gefahrlos mehrfach ausgeführt werden.
--
--  Neu:
--  • verhandlungen: eine laufende (oder beendete) Hauptverhandlung zu
--    einer Akte – Phase (Eröffnung … Urteil), Dauer, wer gestartet hat,
--    Nigels Live-Hinweise (an/aus, Kostenbremse, Verbrauch).
--    Je Akte läuft höchstens eine Verhandlung gleichzeitig.
--  • verhandlung_notizen: das gemeinsame Live-Protokoll – Notizen,
--    Phasenwechsel und Nigels Hinweise (Einspruch, Widerspruch, Frage
--    an Zeugen, Paragraph & Strafrahmen). Alle Anwesenden sehen sofort,
--    was die anderen schreiben (Live-Updates).
--  • Rechte wie bei den Akten: Lesen = Akten lesen, Schreiben = Akten
--    bearbeiten. Nigel im Gerichtssaal braucht zusätzlich „Nigel verwenden“.
--  • verhandlung_nigel_sperre / verhandlung_nigel_fertig: Damit bei
--    mehreren Anwesenden nicht jeder Browser gleichzeitig Nigel fragt
--    (doppelte Kosten), holt sich immer nur einer die „Sperre“; die
--    automatische Hinweisrunde zählt gegen die Kostenbremse der Verhandlung.
--  Bestehende Daten werden nicht verändert.
-- =============================================================

create table if not exists public.verhandlungen (
  id                uuid primary key default gen_random_uuid(),
  akte_id           uuid not null references public.akten(id) on delete cascade,
  termin_id         uuid references public.termine(id) on delete set null,
  status            text not null default 'laeuft',
  phase             text not null default 'eroeffnung',
  phase_seit        timestamptz not null default now(),
  begonnen_am       timestamptz not null default now(),
  beendet_am        timestamptz,
  gestartet_von     uuid references auth.users(id) on delete set null default auth.uid(),
  beendet_von       uuid references auth.users(id) on delete set null,
  ausgang           text,                                 -- urteil | vertagt
  eintrag_id        uuid references public.eintraege(id) on delete set null, -- Protokoll im Verlauf
  -- Nigel: automatische Hinweise, Kostenbremse (Runden je Verhandlung), Verbrauch
  nigel_auto        boolean not null default true,
  nigel_max         integer not null default 30,
  nigel_runden      integer not null default 0,
  nigel_kosten      numeric not null default 0,
  nigel_bis         timestamptz,                          -- bis zu dieser Notiz hat Nigel alles gelesen
  nigel_sperre_bis  timestamptz,                          -- gerade fragt jemand Nigel (bis spätestens …)
  nigel_von         uuid references auth.users(id) on delete set null,
  nigel_zuletzt     timestamptz,                          -- Ende der letzten Runde (Abstand zwischen automatischen Runden)
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
do $$ begin
  alter table public.verhandlungen add constraint verhandlungen_status_check check (status in ('laeuft', 'beendet'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.verhandlungen add constraint verhandlungen_phase_check
    check (phase in ('eroeffnung', 'anklage', 'einlassung', 'beweisaufnahme', 'plaedoyers', 'letztes_wort', 'urteil'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.verhandlungen add constraint verhandlungen_nigel_max_check check (nigel_max between 0 and 200);
exception when duplicate_object then null; end $$;
-- (für Datenbanken, in denen die Tabelle schon ohne diese Spalte angelegt wurde)
alter table public.verhandlungen add column if not exists nigel_zuletzt timestamptz;
-- Je Akte höchstens eine laufende Verhandlung
create unique index if not exists verhandlungen_eine_laufende on public.verhandlungen (akte_id) where status = 'laeuft';
create index if not exists verhandlungen_akte on public.verhandlungen (akte_id, begonnen_am desc);

drop trigger if exists setze_updated_at on public.verhandlungen;
create trigger setze_updated_at before update on public.verhandlungen
  for each row execute function public.setze_updated_at();

create table if not exists public.verhandlung_notizen (
  id              uuid primary key default gen_random_uuid(),
  verhandlung_id  uuid not null references public.verhandlungen(id) on delete cascade,
  akte_id         uuid not null references public.akten(id) on delete cascade,
  typ             text not null default 'notiz',          -- notiz | phase | hinweis
  phase           text,
  text            text not null default '',
  daten           jsonb,                                  -- Hinweis: art, titel, bezug, paragraph
  status          text,                                   -- Hinweis: offen | gemerkt | erledigt | verworfen
  autor           uuid references auth.users(id) on delete set null default auth.uid(),
  created_at      timestamptz not null default now(),
  bearbeitet_am   timestamptz
);
do $$ begin
  alter table public.verhandlung_notizen add constraint verhandlung_notizen_typ_check check (typ in ('notiz', 'phase', 'hinweis'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.verhandlung_notizen add constraint verhandlung_notizen_status_check
    check (status is null or status in ('offen', 'gemerkt', 'erledigt', 'verworfen'));
exception when duplicate_object then null; end $$;
create index if not exists verhandlung_notizen_verhandlung on public.verhandlung_notizen (verhandlung_id, created_at);

-- Rechte wie bei den Akten
do $$
declare t text;
begin
  foreach t in array array['verhandlungen', 'verhandlung_notizen']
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

-- Nigel-Runde beginnen: Nur ein Browser zur Zeit fragt Nigel. Automatische Runden zählen gegen die
-- Kostenbremse (nigel_max) und laufen nur, wenn „Automatisch“ an ist. Ergebnis: { ok, grund }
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
  -- Automatisch höchstens alle 30 Sekunden (egal, wessen Browser fragt)
  if p_auto and v.nigel_zuletzt is not null and v.nigel_zuletzt > now() - interval '30 seconds' then
    return jsonb_build_object('ok', false, 'grund', 'pause');
  end if;
  update public.verhandlungen
     set nigel_sperre_bis = now() + interval '150 seconds', nigel_von = auth.uid(), nigel_runden = nigel_runden + 1
   where id = p_id;
  return jsonb_build_object('ok', true, 'runde', v.nigel_runden + 1, 'max', v.nigel_max);
end $$;
revoke execute on function public.verhandlung_nigel_sperre(uuid, boolean) from public, anon;
grant  execute on function public.verhandlung_nigel_sperre(uuid, boolean) to authenticated;

-- Nigel-Runde beenden: Sperre lösen, gelesenen Stand und Kosten vermerken (auch nach einem Fehler aufrufen)
create or replace function public.verhandlung_nigel_fertig(p_id uuid, p_bis timestamptz default null, p_kosten numeric default 0)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.hat_recht('akten_schreiben') then raise exception 'Keine Berechtigung'; end if;
  update public.verhandlungen
     set nigel_sperre_bis = null,
         nigel_zuletzt = now(),
         nigel_bis = greatest(coalesce(nigel_bis, p_bis), coalesce(p_bis, nigel_bis)),
         nigel_kosten = nigel_kosten + greatest(0, coalesce(p_kosten, 0))
   where id = p_id and (nigel_von = auth.uid() or nigel_sperre_bis is null or nigel_sperre_bis <= now());
end $$;
revoke execute on function public.verhandlung_nigel_fertig(uuid, timestamptz, numeric) from public, anon;
grant  execute on function public.verhandlung_nigel_fertig(uuid, timestamptz, numeric) to authenticated;

-- Zur Kontrolle
select to_regclass('public.verhandlungen') as verhandlungen,
       to_regclass('public.verhandlung_notizen') as notizen;
