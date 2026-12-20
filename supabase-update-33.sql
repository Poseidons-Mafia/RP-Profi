-- =============================================================
--  Wiwang Law – Update 33: Spielstand „Fraktionsverwaltung“ wiederherstellen
--
--  Voraussetzung: Update 32. Kann gefahrlos mehrfach ausgeführt werden
--  (die Wiederherstellung greift nur, solange der Stand noch leer ist).
--
--  Update 32 hatte diesen Spielstand als unplausibel zurückgesetzt. Auf
--  Wunsch bleibt er erhalten: Glitzer, Statistik, Gutschein und Bonus-Stand
--  werden hier gesetzt (Stand vor Update 32). Die Sammlung liegt noch im
--  Browser des Accounts und wird einmalig über kawaii_import() übernommen –
--  nur mit Freigabe (import_erlaubt), nur Gegenstände aus dem Katalog, nur einmal.
-- =============================================================

alter table public.kawaii_schatz add column if not exists import_erlaubt boolean not null default false;

update public.kawaii_schatz set
  glitzer = 67460693,
  stats = '{"rad": 2, "boxen": 205, "slots": 2, "bester": "ti-legende", "mythisch": 14, "verdient": 12586, "legendaer": 42, "ausgegeben": 277010, "slotsGewinn": 300}'::jsonb,
  gutscheine = '{"holz": 1}'::jsonb, mitleid = 1, willkommen = true,
  bonus_tag = date '2026-12-20', bonus_serie = 1, rad_tag = date '2026-12-20',
  import_erlaubt = true, aktualisiert = now()
where user_id = '22395104-cfe1-4ad5-9217-5277ac420e3a' and glitzer = 0 and besitz = '{}'::jsonb;

-- Zustand für die Website: zusätzlich import_erlaubt
create or replace function public.kawaii_json(r public.kawaii_schatz) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare h date := public.kawaii_heute();
begin
  return jsonb_build_object(
    'glitzer', r.glitzer, 'besitz', r.besitz, 'aus', r.aus, 'gutscheine', r.gutscheine, 'stats', r.stats,
    'mitleid', r.mitleid, 'willkommen', r.willkommen, 'sticker', r.sticker, 'import_erlaubt', r.import_erlaubt,
    'bonus_offen', r.bonus_tag is distinct from h,
    'bonus_serie', r.bonus_serie,
    'bonus_naechster', case when r.bonus_tag = h - 1 then (r.bonus_serie % 7) + 1 when r.bonus_tag = h then ((r.bonus_serie) % 7) + 1 else 1 end,
    'rad_gratis', r.rad_tag is distinct from h,
    'passiv_heute', case when r.passiv_tag = h then r.passiv_summe else 0 end);
end $$;
revoke execute on function public.kawaii_json(public.kawaii_schatz) from public, anon, authenticated;

-- Einmaliger Import der Sammlung aus dem Browser (nur mit Freigabe)
create or replace function public.kawaii_import(p_besitz jsonb, p_aus jsonb) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  k text; v jsonb; neu jsonb := '{}'::jsonb; t text;
begin
  if not r.import_erlaubt then raise exception 'Kein Import freigegeben.'; end if;
  for k, v in select * from jsonb_each(case when jsonb_typeof(p_besitz) = 'object' then p_besitz else '{}'::jsonb end) loop
    if exists (select 1 from public.kawaii_belohnungen x where x.id = k and x.typ <> 'glitzer') then
      neu := neu || jsonb_build_object(k, case when jsonb_typeof(v) = 'number' then least(205, greatest(1, (v #>> '{}')::numeric::int)) else 1 end);
    end if;
  end loop;
  r.besitz := r.besitz || neu;
  foreach t in array array['design', 'fell', 'hut', 'effekt', 'klick', 'titel'] loop
    if jsonb_typeof(p_aus) = 'object' and coalesce(p_aus->>t, '') <> '' and r.besitz ? (p_aus->>t)
       and exists (select 1 from public.kawaii_belohnungen x where x.id = p_aus->>t and x.typ = t) then
      r.aus := jsonb_set(r.aus, array[t], to_jsonb(p_aus->>t));
    end if;
  end loop;
  perform public.kawaii_speichern(r);
  update public.kawaii_schatz set import_erlaubt = false where user_id = r.user_id;
  r.import_erlaubt := false;
  return jsonb_build_object('zustand', public.kawaii_json(r), 'anzahl', (select count(*) from jsonb_object_keys(neu)));
end $$;
revoke execute on function public.kawaii_import(jsonb, jsonb) from public, anon;
grant  execute on function public.kawaii_import(jsonb, jsonb) to authenticated;
