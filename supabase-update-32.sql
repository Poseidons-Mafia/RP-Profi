-- =============================================================
--  Wiwang Law – Update 32: Glücksboxen serverseitig (gegen Schummeln)
--
--  Diesen ganzen Text in Supabase unter "SQL Editor" einfügen und
--  auf "Run" klicken. Voraussetzung: Update 31.
--  Kann gefahrlos mehrfach ausgeführt werden.
--
--  Bis Update 31 hat der Browser seinen Spielstand selbst berechnet und
--  gespeichert – damit ließ sich Glitzer beliebig setzen. Jetzt gilt:
--    * Der Browser darf kawaii_schatz NICHT mehr schreiben (nur lesen).
--    * Alles, was Glitzer oder Belohnungen verändert, läuft über die
--      Funktionen unten. Sie würfeln selbst (random() in der Datenbank),
--      prüfen Guthaben, Gutscheine und Besitz und begrenzen das
--      Nebenbei-Verdienen (Mindestabstände, höchstens 400 ✦ am Tag,
--      Sticker-Glitzer nur einmal je Sticker).
--    * Spielstände, die nicht durch Spielen entstanden sein können,
--      werden zurückgesetzt (siehe Abschnitt „Bereinigung“).
-- =============================================================

-- ---------- Spalten (statt eines frei beschreibbaren JSON) ----------
alter table public.kawaii_schatz
  add column if not exists besitz       jsonb   not null default '{}'::jsonb,
  add column if not exists aus          jsonb   not null default '{}'::jsonb,
  add column if not exists gutscheine   jsonb   not null default '{}'::jsonb,
  add column if not exists stats        jsonb   not null default '{}'::jsonb,
  add column if not exists sticker      jsonb   not null default '[]'::jsonb,
  add column if not exists zuletzt      jsonb   not null default '{}'::jsonb,
  add column if not exists mitleid      integer not null default 0,
  add column if not exists willkommen   boolean not null default false,
  add column if not exists bonus_tag    date,
  add column if not exists bonus_serie  integer not null default 0,
  add column if not exists rad_tag      date,
  add column if not exists passiv_tag   date,
  add column if not exists passiv_summe integer not null default 0,
  add column if not exists umgestellt   boolean not null default false;

-- Browser darf nur noch lesen
drop policy if exists "Eigenen anlegen" on public.kawaii_schatz;
drop policy if exists "Eigenen ändern" on public.kawaii_schatz;
revoke insert, update, delete on public.kawaii_schatz from anon, authenticated;
revoke insert, update, delete on public.kawaii_glitzer_buchungen from anon, authenticated;

-- ---------- Katalog der Belohnungen (wie js/kawaii-schatz.js) ----------
create table if not exists public.kawaii_belohnungen (
  id   text primary key,
  typ  text not null,
  s    text not null,
  wert integer not null default 0
);
alter table public.kawaii_belohnungen enable row level security;
drop policy if exists "Lesen" on public.kawaii_belohnungen;
create policy "Lesen" on public.kawaii_belohnungen for select to authenticated using (true);
insert into public.kawaii_belohnungen (id, typ, s, wert) values
  ('g-50', 'glitzer', 'gewoehnlich', 0),
  ('st-erdbeere', 'sticker', 'gewoehnlich', 0),
  ('st-dango', 'sticker', 'gewoehnlich', 0),
  ('st-cupcake', 'sticker', 'gewoehnlich', 0),
  ('st-bonbon', 'sticker', 'gewoehnlich', 0),
  ('st-teddy', 'sticker', 'gewoehnlich', 0),
  ('st-onigiri', 'sticker', 'gewoehnlich', 0),
  ('st-tee', 'sticker', 'gewoehnlich', 0),
  ('st-klammer', 'sticker', 'gewoehnlich', 0),
  ('kl-blubb', 'klick', 'gewoehnlich', 0),
  ('ti-glueckskeks', 'titel', 'gewoehnlich', 0),
  ('g-120', 'glitzer', 'ungewoehnlich', 0),
  ('st-panda', 'sticker', 'ungewoehnlich', 0),
  ('st-fuchs', 'sticker', 'ungewoehnlich', 0),
  ('st-frosch', 'sticker', 'ungewoehnlich', 0),
  ('st-ballon', 'sticker', 'ungewoehnlich', 0),
  ('st-paragraph', 'sticker', 'ungewoehnlich', 0),
  ('st-hammer', 'sticker', 'ungewoehnlich', 0),
  ('kl-gloeckchen', 'klick', 'ungewoehnlich', 0),
  ('kl-xylophon', 'klick', 'ungewoehnlich', 0),
  ('ef-herzen', 'effekt', 'ungewoehnlich', 0),
  ('fe-schoko', 'fell', 'ungewoehnlich', 0),
  ('ti-hasenfreund', 'titel', 'ungewoehnlich', 0),
  ('g-300', 'glitzer', 'selten', 0),
  ('st-wal', 'sticker', 'selten', 0),
  ('st-planet', 'sticker', 'selten', 0),
  ('st-richterin', 'sticker', 'selten', 0),
  ('kl-gummiente', 'klick', 'selten', 0),
  ('kl-retro', 'klick', 'selten', 0),
  ('ef-blasen', 'effekt', 'selten', 0),
  ('ef-schnee', 'effekt', 'selten', 0),
  ('de-minze', 'design', 'selten', 0),
  ('de-pfirsich', 'design', 'selten', 0),
  ('de-lavendel', 'design', 'selten', 0),
  ('hu-brille', 'hut', 'selten', 0),
  ('hu-bluemchen', 'hut', 'selten', 0),
  ('fe-minze', 'fell', 'selten', 0),
  ('fe-lavendel', 'fell', 'selten', 0),
  ('fr-frosti', 'freund', 'selten', 0),
  ('ti-boxfan', 'titel', 'selten', 0),
  ('g-700', 'glitzer', 'episch', 0),
  ('st-drache', 'sticker', 'episch', 0),
  ('st-kristall', 'sticker', 'episch', 0),
  ('kl-laser', 'klick', 'episch', 0),
  ('kl-harfe', 'klick', 'episch', 0),
  ('ef-blueten', 'effekt', 'episch', 0),
  ('ef-feuerwerk', 'effekt', 'episch', 0),
  ('de-ozean', 'design', 'episch', 0),
  ('de-matcha', 'design', 'episch', 0),
  ('de-erdbeermilch', 'design', 'episch', 0),
  ('de-vaporwave', 'design', 'episch', 0),
  ('hu-zauberhut', 'hut', 'episch', 0),
  ('hu-kopfhoerer', 'hut', 'episch', 0),
  ('fe-mondstein', 'fell', 'episch', 0),
  ('fe-geist', 'fell', 'episch', 0),
  ('ti-profi', 'titel', 'episch', 0),
  ('g-2000', 'glitzer', 'legendaer', 0),
  ('st-krone', 'sticker', 'legendaer', 0),
  ('st-pokal', 'sticker', 'legendaer', 0),
  ('kl-orchester', 'klick', 'legendaer', 0),
  ('ef-muenzen', 'effekt', 'legendaer', 0),
  ('de-gold', 'design', 'legendaer', 0),
  ('de-galaxie', 'design', 'legendaer', 0),
  ('de-gameboy', 'design', 'legendaer', 0),
  ('hu-krone', 'hut', 'legendaer', 0),
  ('hu-zylinder', 'hut', 'legendaer', 0),
  ('fe-gold', 'fell', 'legendaer', 0),
  ('ti-baron', 'titel', 'legendaer', 0),
  ('g-10000', 'glitzer', 'mythisch', 0),
  ('de-regenbogen', 'design', 'mythisch', 0),
  ('hu-heiligenschein', 'hut', 'mythisch', 0),
  ('fe-regenbogen', 'fell', 'mythisch', 0),
  ('ef-regenbogen', 'effekt', 'mythisch', 0),
  ('fr-glitzerhuf', 'freund', 'mythisch', 0),
  ('ti-legende', 'titel', 'mythisch', 0)
on conflict (id) do update set typ = excluded.typ, s = excluded.s, wert = excluded.wert;

-- ---------- Bereinigung ----------
-- Bisherige Spielstände einmalig übernehmen – aber nur, wenn sie plausibel sind:
-- Guthaben höchstens so hoch wie insgesamt verdient (plus Puffer) und nicht absurd.
-- Alles andere startet neu (inkl. Willkommensgeschenk).
update public.kawaii_schatz s set
  besitz     = case when ok then coalesce(s.daten->'besitz', '{}'::jsonb) else '{}'::jsonb end,
  aus        = case when ok then coalesce(s.daten->'aus', '{}'::jsonb) else '{}'::jsonb end,
  gutscheine = case when ok then coalesce(s.daten->'gutscheine', '{}'::jsonb) else '{}'::jsonb end,
  stats      = case when ok then coalesce(s.daten->'stats', '{}'::jsonb) else '{}'::jsonb end,
  mitleid    = case when ok then least(39, greatest(0, coalesce((s.daten->>'mitleid')::int, 0))) else 0 end,
  willkommen = case when ok then coalesce((s.daten->>'willkommen')::boolean, false) else false end,
  glitzer    = case when ok then s.glitzer else 0 end,
  daten      = '{}'::jsonb,
  umgestellt = true
from (
  select user_id,
         (glitzer <= coalesce((daten->'stats'->>'verdient')::bigint, 0) + 1000
          and glitzer <= 20000
          and coalesce((daten->'stats'->>'ausgegeben')::bigint, 0) <= coalesce((daten->'stats'->>'verdient')::bigint, 0) + 1000) as ok
    from public.kawaii_schatz
) p
where p.user_id = s.user_id and not s.umgestellt;

do $$
begin
  alter table public.kawaii_schatz add constraint kawaii_schatz_glitzer_grenze check (glitzer between 0 and 100000000);
exception when duplicate_object then null;
end $$;

-- ---------- Hilfsfunktionen (nur intern) ----------
create or replace function public.kawaii_heute() returns date language sql stable set search_path = ''
as $$ select (now() at time zone 'Europe/Berlin')::date $$;

create or replace function public.kawaii_stat(p_stats jsonb, p_key text, p_delta bigint) returns jsonb
language sql immutable set search_path = ''
as $$ select jsonb_set(coalesce(p_stats, '{}'::jsonb), array[p_key], to_jsonb(coalesce((p_stats->>p_key)::bigint, 0) + p_delta)) $$;

create or replace function public.kawaii_rang(p_s text) returns integer language sql immutable set search_path = ''
as $$ select coalesce(array_position(array['gewoehnlich','ungewoehnlich','selten','episch','legendaer','mythisch'], p_s), 0) $$;

-- Eigene Zeile holen (anlegen, falls neu) und für die Änderung sperren
create or replace function public.kawaii_zeile() returns public.kawaii_schatz
language plpgsql security definer set search_path = ''
as $$
declare r public.kawaii_schatz;
begin
  if auth.uid() is null then raise exception 'Nicht angemeldet.'; end if;
  insert into public.kawaii_schatz (user_id, umgestellt) values (auth.uid(), true) on conflict (user_id) do nothing;
  select * into r from public.kawaii_schatz where user_id = auth.uid() for update;
  return r;
end $$;

create or replace function public.kawaii_json(r public.kawaii_schatz) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare h date := public.kawaii_heute();
begin
  return jsonb_build_object(
    'glitzer', r.glitzer, 'besitz', r.besitz, 'aus', r.aus, 'gutscheine', r.gutscheine, 'stats', r.stats,
    'mitleid', r.mitleid, 'willkommen', r.willkommen, 'sticker', r.sticker,
    'bonus_offen', r.bonus_tag is distinct from h,
    'bonus_serie', r.bonus_serie,
    'bonus_naechster', case when r.bonus_tag = h - 1 then (r.bonus_serie % 7) + 1 when r.bonus_tag = h then ((r.bonus_serie) % 7) + 1 else 1 end,
    'rad_gratis', r.rad_tag is distinct from h,
    'passiv_heute', case when r.passiv_tag = h then r.passiv_summe else 0 end);
end $$;

create or replace function public.kawaii_speichern(r public.kawaii_schatz) returns void
language sql security definer set search_path = ''
as $$
  update public.kawaii_schatz set glitzer = r.glitzer, besitz = r.besitz, aus = r.aus, gutscheine = r.gutscheine,
    stats = r.stats, sticker = r.sticker, zuletzt = r.zuletzt, mitleid = r.mitleid, willkommen = r.willkommen,
    bonus_tag = r.bonus_tag, bonus_serie = r.bonus_serie, rad_tag = r.rad_tag, passiv_tag = r.passiv_tag,
    passiv_summe = r.passiv_summe, aktualisiert = now()
  where user_id = r.user_id;
$$;

create or replace function public.kawaii_wuerfeln(p_box text) returns text
language plpgsql volatile set search_path = ''
as $$
declare
  namen text[] := array['gewoehnlich','ungewoehnlich','selten','episch','legendaer','mythisch'];
  w numeric[] := case p_box
    when 'holz'   then array[62, 26, 9, 2.5, 0.45, 0.05]
    when 'bonbon' then array[35, 35, 20, 7.5, 2.2, 0.3]
    when 'sterne' then array[0, 0, 60, 30, 8.5, 1.5]
    when 'mythos' then array[0, 0, 0, 70, 25, 5] end;
  rest numeric := random() * 100;
  letzte text;
begin
  for i in 1..6 loop
    if w[i] > 0 then
      letzte := namen[i];
      rest := rest - w[i];
      if rest <= 0 then return namen[i]; end if;
    end if;
  end loop;
  return letzte;
end $$;

-- ---------- Öffentliche Funktionen (für die Website) ----------
create or replace function public.kawaii_zustand() returns jsonb
language plpgsql security definer set search_path = ''
as $$ begin return public.kawaii_json(public.kawaii_zeile()); end $$;

create or replace function public.kawaii_willkommen() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare r public.kawaii_schatz := public.kawaii_zeile(); neu boolean := not r.willkommen;
begin
  if neu then
    r.willkommen := true;
    r.glitzer := r.glitzer + 500;
    r.stats := public.kawaii_stat(r.stats, 'verdient', 500);
    r.gutscheine := jsonb_set(r.gutscheine, '{holz}', to_jsonb(coalesce((r.gutscheine->>'holz')::int, 0) + 1));
    perform public.kawaii_speichern(r);
  end if;
  return jsonb_build_object('zustand', public.kawaii_json(r), 'neu', neu);
end $$;

create or replace function public.kawaii_tagesbonus() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  h date := public.kawaii_heute();
  tag integer; betrag integer; gut text;
begin
  if r.bonus_tag = h then raise exception 'Der Tagesbonus wurde heute schon abgeholt.'; end if;
  r.bonus_serie := case when r.bonus_tag = h - 1 then r.bonus_serie + 1 else 1 end;
  r.bonus_tag := h;
  tag := ((r.bonus_serie - 1) % 7) + 1;
  betrag := (array[50, 80, 120, 160, 220, 300, 500])[tag];
  r.glitzer := r.glitzer + betrag;
  r.stats := public.kawaii_stat(r.stats, 'verdient', betrag);
  if tag = 7 then
    gut := case when r.bonus_serie % 14 = 0 then 'bonbon' else 'holz' end;
    r.gutscheine := jsonb_set(r.gutscheine, array[gut], to_jsonb(coalesce((r.gutscheine->>gut)::int, 0) + 1));
  end if;
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r), 'tag', tag, 'serie', r.bonus_serie, 'glitzer', betrag, 'gutschein', gut);
end $$;

-- Nebenbei verdienen: feste Beträge, Mindestabstände, Tagesdeckel 400 ✦; Sticker je Sticker einmal 40 ✦
create or replace function public.kawaii_verdienen(p_art text, p_detail text default '') returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  h date := public.kawaii_heute();
  betrag integer; abstand interval; letzte timestamptz;
  sticker_ok text[] := array['hallo','kuscheln','nomnom','pssst','karussell','schwindelig','bff','hohoho','nachteule','piepi','tofu','enten','schnecki','flausch','glueck','herzjaeger','herzkoenig','zauberwort','gerufen','parade','geheimcode','logo','konfetti','kaching','flink','erstebox','boxsammler','mythfund','jackpot','glueckstag','sammler'];
begin
  if p_art = 'sticker' then
    if not (coalesce(p_detail, '') = any (sticker_ok)) or r.sticker ? p_detail then
      return jsonb_build_object('zustand', public.kawaii_json(r), 'betrag', 0);
    end if;
    r.sticker := r.sticker || to_jsonb(p_detail);
    betrag := 40;
  else
    select v.b, v.a into betrag, abstand from (values
      ('seite', 1, interval '3 seconds'), ('herz', 25, interval '100 seconds'), ('streicheln', 3, interval '4 seconds'),
      ('fuettern', 5, interval '3 seconds'), ('freund', 10, interval '20 seconds'), ('freund_selten', 30, interval '20 seconds'),
      ('nigel', 5, interval '10 seconds'), ('angelegt', 15, interval '8 seconds'), ('bezahlt', 20, interval '8 seconds')
    ) as v(art, b, a) where v.art = p_art;
    if betrag is null then raise exception 'Unbekannte Art.'; end if;
    if p_art = 'freund_selten' and not (r.besitz ? 'fr-frosti' or r.besitz ? 'fr-glitzerhuf') then betrag := 0; end if;
    letzte := (r.zuletzt->>p_art)::timestamptz;
    if letzte is not null and letzte + abstand > now() then betrag := 0; end if;
    if r.passiv_tag is distinct from h then r.passiv_tag := h; r.passiv_summe := 0; end if;
    betrag := greatest(0, least(betrag, 400 - r.passiv_summe));
    if betrag = 0 then return jsonb_build_object('zustand', public.kawaii_json(r), 'betrag', 0); end if;
    r.passiv_summe := r.passiv_summe + betrag;
    r.zuletzt := jsonb_set(r.zuletzt, array[p_art], to_jsonb(now()));
  end if;
  r.glitzer := r.glitzer + betrag;
  r.stats := public.kawaii_stat(r.stats, 'verdient', betrag);
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r), 'betrag', betrag);
end $$;

-- Box öffnen: Preis/Gutschein prüfen, würfeln, Glücksgarantie, Doppelte → Glitzer
create or replace function public.kawaii_box(p_box text, p_anzahl integer, p_gratis boolean default false) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  basis integer := case p_box when 'holz' then 100 when 'bonbon' then 250 when 'sterne' then 600 when 'mythos' then 1500 end;
  preis integer; gut integer; sel text; b public.kawaii_belohnungen; neu boolean; rueck integer;
  erg jsonb := '[]'::jsonb;
begin
  if basis is null then raise exception 'Unbekannte Box.'; end if;
  if p_anzahl is null or p_anzahl not in (1, 5) then raise exception 'Ungültige Anzahl.'; end if;
  if p_gratis then
    p_anzahl := 1;
    gut := coalesce((r.gutscheine->>p_box)::int, 0);
    if gut < 1 then raise exception 'Kein Gutschein für diese Box.'; end if;
    r.gutscheine := jsonb_set(r.gutscheine, array[p_box], to_jsonb(gut - 1));
  else
    preis := case when p_anzahl = 5 then round(basis * 5 * 0.9) else basis end;
    if r.glitzer < preis then raise exception 'Nicht genug Glitzer.'; end if;
    r.glitzer := r.glitzer - preis;
    r.stats := public.kawaii_stat(r.stats, 'ausgegeben', preis);
  end if;
  for i in 1..p_anzahl loop
    sel := public.kawaii_wuerfeln(p_box);
    if r.mitleid >= 39 and public.kawaii_rang(sel) < public.kawaii_rang('legendaer') then
      sel := case when random() < 0.9 then 'legendaer' else 'mythisch' end;
    end if;
    r.mitleid := case when public.kawaii_rang(sel) >= public.kawaii_rang('legendaer') then 0 else r.mitleid + 1 end;
    select * into b from public.kawaii_belohnungen x where x.s = sel
      order by -ln(1 - random()) / (case when x.typ <> 'glitzer' and not (r.besitz ? x.id) then 1.6 else 1 end) limit 1;
    neu := true; rueck := 0;
    if b.typ = 'glitzer' then
      r.glitzer := r.glitzer + b.wert;
      r.stats := public.kawaii_stat(r.stats, 'verdient', b.wert);
    elsif r.besitz ? b.id then
      neu := false;
      rueck := (array[10, 25, 60, 150, 500, 2000])[public.kawaii_rang(sel)];
      r.besitz := jsonb_set(r.besitz, array[b.id], to_jsonb(coalesce((r.besitz->>b.id)::int, 1) + 1));
      r.glitzer := r.glitzer + rueck;
    else
      r.besitz := r.besitz || jsonb_build_object(b.id, 1);
    end if;
    if sel = 'mythisch' then r.stats := public.kawaii_stat(r.stats, 'mythisch', 1); end if;
    if sel = 'legendaer' then r.stats := public.kawaii_stat(r.stats, 'legendaer', 1); end if;
    if public.kawaii_rang(sel) > coalesce((select public.kawaii_rang(x.s) from public.kawaii_belohnungen x where x.id = r.stats->>'bester'), 0) then
      r.stats := jsonb_set(r.stats, '{bester}', to_jsonb(b.id));
    end if;
    erg := erg || jsonb_build_object('id', b.id, 'neu', neu, 'rueck', rueck, 'glitzer', case when b.typ = 'glitzer' then b.wert else 0 end);
  end loop;
  r.stats := public.kawaii_stat(r.stats, 'boxen', p_anzahl);
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r), 'ergebnisse', erg);
end $$;

-- Glücksrad: 1× am Tag gratis, sonst 60 ✦
create or replace function public.kawaii_rad() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  h date := public.kawaii_heute();
  w integer[] := array[24, 12, 22, 8, 14, 5, 14, 1];
  glitzer integer[] := array[25, 0, 50, 250, 75, 0, 100, 1000];
  gut text[] := array[null, 'holz', null, null, null, 'bonbon', null, null];
  rest numeric := random() * 100; feld integer := 1;
begin
  if r.rad_tag is distinct from h then r.rad_tag := h;
  else
    if r.glitzer < 60 then raise exception 'Nicht genug Glitzer.'; end if;
    r.glitzer := r.glitzer - 60;
    r.stats := public.kawaii_stat(r.stats, 'ausgegeben', 60);
  end if;
  for i in 1..8 loop rest := rest - w[i]; if rest <= 0 then feld := i; exit; end if; end loop;
  if glitzer[feld] > 0 then
    r.glitzer := r.glitzer + glitzer[feld];
    r.stats := public.kawaii_stat(r.stats, 'verdient', glitzer[feld]);
  else
    r.gutscheine := jsonb_set(r.gutscheine, array[gut[feld]], to_jsonb(coalesce((r.gutscheine->>gut[feld])::int, 0) + 1));
  end if;
  r.stats := public.kawaii_stat(r.stats, 'rad', 1);
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r), 'feld', feld - 1);
end $$;

-- Spielautomat: Einsatz 10/25/50/100
create or replace function public.kawaii_automat(p_einsatz integer) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  sym text[] := array['🥕','🍓','💗','⭐','🎀','💎','🐰'];
  w integer[] := array[30, 25, 20, 12, 8, 4, 1];
  x3 integer[] := array[3, 5, 8, 15, 25, 50, 150];
  walzen integer[] := '{}'; rest numeric; faktor numeric := 0; gewinn integer;
begin
  if p_einsatz is null or p_einsatz not in (10, 25, 50, 100) then raise exception 'Ungültiger Einsatz.'; end if;
  if r.glitzer < p_einsatz then raise exception 'Nicht genug Glitzer.'; end if;
  r.glitzer := r.glitzer - p_einsatz;
  r.stats := public.kawaii_stat(r.stats, 'ausgegeben', p_einsatz);
  for j in 1..3 loop
    rest := random() * 100;
    for i in 1..7 loop rest := rest - w[i]; if rest <= 0 then walzen := walzen || i; exit; end if; end loop;
    if array_length(walzen, 1) < j then walzen := walzen || 1; end if;
  end loop;
  if walzen[1] = walzen[2] and walzen[2] = walzen[3] then faktor := x3[walzen[1]];
  elsif (walzen[1] = 7)::int + (walzen[2] = 7)::int + (walzen[3] = 7)::int = 2 then faktor := 10;
  elsif walzen[1] = walzen[2] or walzen[2] = walzen[3] or walzen[1] = walzen[3] then faktor := 1.5;
  end if;
  gewinn := floor(p_einsatz * faktor);
  if gewinn > 0 then
    r.glitzer := r.glitzer + gewinn;
    r.stats := public.kawaii_stat(r.stats, 'verdient', gewinn);
    r.stats := public.kawaii_stat(r.stats, 'slotsGewinn', gewinn);
  end if;
  r.stats := public.kawaii_stat(r.stats, 'slots', 1);
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r),
    'walzen', jsonb_build_array(sym[walzen[1]], sym[walzen[2]], sym[walzen[3]]), 'gewinn', gewinn, 'faktor', faktor);
end $$;

-- Ausrüsten: nur, was man besitzt
create or replace function public.kawaii_ausruesten(p_typ text, p_id text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare r public.kawaii_schatz := public.kawaii_zeile();
begin
  if p_typ not in ('design', 'fell', 'hut', 'effekt', 'klick', 'titel') then raise exception 'Ungültiger Typ.'; end if;
  if coalesce(p_id, '') <> '' then
    if not (r.besitz ? p_id) or not exists (select 1 from public.kawaii_belohnungen x where x.id = p_id and x.typ = p_typ) then
      raise exception 'Das besitzt du (noch) nicht.';
    end if;
  end if;
  r.aus := jsonb_set(r.aus, array[p_typ], to_jsonb(coalesce(p_id, '')));
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r));
end $$;

-- Aufladen (Recht glitzer_schreiben): wirkt sofort, Buchung dient als Protokoll und Benachrichtigung
create or replace function public.kawaii_aufladen(p_user uuid, p_betrag integer, p_grund text)
returns integer language plpgsql security definer set search_path = ''
as $$
declare v_anzahl integer;
begin
  if not public.hat_recht('glitzer_schreiben') then raise exception 'Keine Berechtigung, Glitzer aufzuladen.'; end if;
  if coalesce(p_betrag, 0) = 0 or abs(p_betrag) > 1000000 then raise exception 'Ungültiger Betrag.'; end if;
  create temporary table if not exists kawaii_ziele (user_id uuid) on commit drop;
  delete from kawaii_ziele;
  if p_user is null then
    insert into kawaii_ziele select pr.user_id from public.profiles pr where coalesce(pr.status, 'Aktiv') <> 'Ausgeschieden';
  else
    insert into kawaii_ziele values (p_user);
  end if;
  insert into public.kawaii_schatz (user_id, umgestellt) select z.user_id, true from kawaii_ziele z on conflict (user_id) do nothing;
  update public.kawaii_schatz s set glitzer = least(100000000, greatest(0, s.glitzer + p_betrag)),
         stats = case when p_betrag > 0 then public.kawaii_stat(s.stats, 'verdient', p_betrag) else s.stats end,
         aktualisiert = now()
    from kawaii_ziele z where s.user_id = z.user_id;
  insert into public.kawaii_glitzer_buchungen (user_id, betrag, grund, von)
  select z.user_id, p_betrag, left(coalesce(p_grund, ''), 200), auth.uid() from kawaii_ziele z;
  get diagnostics v_anzahl = row_count;
  return v_anzahl;
end $$;

-- Rechte: öffentliche Funktionen für angemeldete Nutzer, Hilfsfunktionen nur intern
do $$
declare f text;
begin
  foreach f in array array['kawaii_zustand()', 'kawaii_willkommen()', 'kawaii_tagesbonus()', 'kawaii_verdienen(text, text)',
    'kawaii_box(text, integer, boolean)', 'kawaii_rad()', 'kawaii_automat(integer)', 'kawaii_ausruesten(text, text)',
    'kawaii_aufladen(uuid, integer, text)', 'kawaii_abholen()'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['kawaii_zeile()', 'kawaii_json(public.kawaii_schatz)', 'kawaii_speichern(public.kawaii_schatz)',
    'kawaii_wuerfeln(text)', 'kawaii_stat(jsonb, text, bigint)', 'kawaii_rang(text)', 'kawaii_heute()'] loop
    execute format('revoke execute on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;
