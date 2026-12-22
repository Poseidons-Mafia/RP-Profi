-- =============================================================
--  Wiwang Law – Update 36: Glücksboxen – neue Boxen, neue Seltenheitsgrade
--
--  Diesen ganzen Text in Supabase unter "SQL Editor" einfügen und
--  auf "Run" klicken. Voraussetzung: Updates 31 bis 35.
--  Kann gefahrlos mehrfach ausgeführt werden. Glitzer, Sammlung,
--  Gutscheine und Statistik aller Accounts bleiben erhalten.
--
--  Bisher sagte ein Seltenheitsgrad nur, WIE SELTEN etwas ist. Die neuen
--  Grade haben je eine eigene Spielregel – sie sagen, WIE man etwas bekommt:
--    fluechtig  (Zeit)        nur zu bestimmten Stunden, Tagen, Jahreszeiten
--    relikt     (Geduld)      kommt in Scherben; genug Scherben = ganzes Stück
--    verflucht  (Opfer)       schräg, zahlt aber täglich Schmerzensgeld, wenn man es trägt
--    lebendig   (Wachstum)    ein Ei, das mit jeder geöffneten Box wächst
--    gebraut    (Wissen)      nie in Boxen; nur durch das richtige Rezept in Nigels Teekessel
--    kanzlei    (Teamarbeit)  alle füllen denselben Topf; ist er voll, haben es alle
--    unikat     (Einmaligkeit) gibt es genau ein Mal in der Kanzlei (höchstens 3 je Account)
--    wandelbar  (Abwechslung) sieht je nach Tageszeit, Wochentag, Jahreszeit oder Mond anders aus (zeigt die Website)
--    wander     (Ruhm)        gibt es ein Mal und zieht zum nächsten Finder weiter; bringt Preisgeld, solange er da ist
--    geschenk   (Großzügigkeit) kann man nicht behalten, nur verschenken; ins eigene Album kommt es nur geschenkt
--    orden      (Ehrgeiz)     nie in Boxen; nur für erfüllte Aufgaben
--    schillernd (Überraschung) kein eigenes Stück, sondern ein Glanz, den jedes Stück haben kann
--
--  Außerdem behoben: Glitzer-Gewinne („Handvoll Glitzer“ bis „Glitzer-Jackpot“)
--  hatten seit Update 32 den Wert 0 und zahlten nichts aus.
--
--  Der Abschnitt KATALOG wird aus js/kawaii-katalog*.js erzeugt:
--    node tools/gluecksboxen/katalog-sql.mjs
-- =============================================================

-- ---------- Spielstand: neue Spalten ----------
alter table public.kawaii_schatz
  add column if not exists scherben   jsonb not null default '{}'::jsonb,   -- Relikte: { id: Anzahl Scherben }
  add column if not exists schillernd jsonb not null default '{}'::jsonb,   -- { id: true }
  add column if not exists wachstum   jsonb not null default '{}'::jsonb,   -- Lebendige: { id: 0–100 }
  add column if not exists rezepte    jsonb not null default '{}'::jsonb,   -- Gebrautes: { id: [zutat, zutat] }
  add column if not exists alben      jsonb not null default '{}'::jsonb,   -- { album: abgeholte Stufe 1–4 }
  add column if not exists aus_seit   jsonb not null default '{}'::jsonb,   -- { typ: Datum, seit dem es ausgerüstet ist }
  add column if not exists wahl       jsonb,                                -- offene „Qual der Wahl“: [id, id, id]
  add column if not exists kapsel     timestamptz,                          -- Zeitkapsel vergraben am
  add column if not exists geschenke  jsonb not null default '{}'::jsonb;   -- gefundene Geschenke, die noch verschenkt werden wollen: { id: Anzahl }

-- ---------- Katalog ----------
alter table public.kawaii_belohnungen
  add column if not exists thema text not null default '',
  add column if not exists teile integer not null default 1,   -- Relikt: Scherben bis ganz · Kanzleischatz und Orden: Ziel
  add column if not exists zeit  jsonb,                        -- Flüchtige: Zeitfenster (kawaii_unterwegs)
  add column if not exists aufgabe text not null default '';   -- Orden: was gezählt wird (kawaii_zaehler)
create index if not exists kawaii_belohnungen_s_idx on public.kawaii_belohnungen (s, thema);

create table if not exists public.kawaii_boxen (
  id      text primary key,
  preis   integer not null check (preis > 0),
  chancen jsonb   not null default '{}'::jsonb,   -- { grad: Prozent }
  schiller numeric not null default 1.5,          -- Prozent je Fund
  regel   text    not null default ''             -- '' | thema | gleich | wahl | kapsel | tag | neu | tausch
);
alter table public.kawaii_boxen add column if not exists typen jsonb;  -- Regel „tag“: je Wochentag (Montag zuerst) die Arten
alter table public.kawaii_boxen enable row level security;
drop policy if exists "Lesen" on public.kawaii_boxen;
create policy "Lesen" on public.kawaii_boxen for select to authenticated using (true);

-- Rezepte sind geheim: niemand darf sie lesen (die Website kennt nur Tipps)
create table if not exists public.kawaii_rezepte (
  a text not null, b text not null, ergebnis text not null,
  primary key (a, b), check (a collate "C" < b collate "C")
);
alter table public.kawaii_rezepte enable row level security;
revoke all on public.kawaii_rezepte from anon, authenticated;

-- Unikate: wer das Einzelstück hat
create table if not exists public.kawaii_unikate (
  id      text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  seit    timestamptz not null default now()
);
alter table public.kawaii_unikate enable row level security;
drop policy if exists "Lesen" on public.kawaii_unikate;
create policy "Lesen" on public.kawaii_unikate for select to authenticated using (user_id = auth.uid() or public.ist_mitglied());

-- Wanderpokale: bei wem der Pokal gerade steht (gehört nie fest zur Sammlung, kawaii_json rechnet ihn dazu)
create table if not exists public.kawaii_pokale (
  id      text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  seit    timestamptz not null default now(),
  wechsel integer not null default 0
);
alter table public.kawaii_pokale enable row level security;
drop policy if exists "Lesen" on public.kawaii_pokale;
create policy "Lesen" on public.kawaii_pokale for select to authenticated using (user_id = auth.uid() or public.ist_mitglied());

-- Post: Geschenke von anderen (von = null: Nigel) und Trostpreise für weitergezogene Pokale.
-- Der Empfänger öffnet sie selbst (kawaii_post_oeffnen) – so fasst niemand einen fremden Spielstand an.
create table if not exists public.kawaii_post (
  nr       bigint generated always as identity primary key,
  an       uuid not null references auth.users(id) on delete cascade,
  art      text not null check (art in ('geschenk', 'trost')),
  id       text not null,
  von      uuid references auth.users(id) on delete set null,
  gruss    smallint not null default 0 check (gruss between 0 and 30),   -- Nummer eines festen Satzes, kein freier Text
  glitzer  integer not null default 0,
  am       timestamptz not null default now(),
  geoeffnet timestamptz
);
create index if not exists kawaii_post_offen_idx on public.kawaii_post (an) where geoeffnet is null;
alter table public.kawaii_post enable row level security;
revoke all on public.kawaii_post from anon, authenticated;

-- Kanzleischatz: gemeinsamer Topf je Stück
create table if not exists public.kawaii_kanzleischatz (
  id     text primary key,
  sort   integer not null default 0,
  ziel   integer not null check (ziel > 0),
  stand  integer not null default 0,
  fertig timestamptz
);
create table if not exists public.kawaii_kanzlei_beitraege (
  id      text not null references public.kawaii_kanzleischatz(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  anzahl  integer not null default 0,
  primary key (id, user_id)
);
alter table public.kawaii_kanzleischatz enable row level security;
alter table public.kawaii_kanzlei_beitraege enable row level security;
drop policy if exists "Lesen" on public.kawaii_kanzleischatz;
create policy "Lesen" on public.kawaii_kanzleischatz for select to authenticated using (true);
drop policy if exists "Lesen" on public.kawaii_kanzlei_beitraege;
create policy "Lesen" on public.kawaii_kanzlei_beitraege for select to authenticated using (user_id = auth.uid() or public.ist_mitglied());

revoke insert, update, delete on public.kawaii_belohnungen, public.kawaii_boxen, public.kawaii_unikate, public.kawaii_pokale,
  public.kawaii_kanzleischatz, public.kawaii_kanzlei_beitraege from anon, authenticated;

-- >>> KATALOG (erzeugt von tools/gluecksboxen/katalog-sql.mjs – nicht von Hand ändern)

-- 5238 Stücke: Kennung, Art, Grad, Glitzer-Wert, Album, Teile (Scherben bzw. Ziel), Zeitfenster, bei Orden die Aufgabe
with stuecke (id, typ, s, wert, thema, teile, zeit) as (values
  ('g-50', 'glitzer', 'gewoehnlich', 50, '', 1, null), ('g-35', 'glitzer', 'gewoehnlich', 35, '', 1, null),
  ('g-120', 'glitzer', 'ungewoehnlich', 120, '', 1, null), ('g-150', 'glitzer', 'ungewoehnlich', 150, '', 1, null),
  ('g-300', 'glitzer', 'selten', 300, '', 1, null), ('g-333', 'glitzer', 'selten', 333, '', 1, null), ('g-700', 'glitzer', 'episch', 700, '', 1, null),
  ('g-800', 'glitzer', 'episch', 800, '', 1, null), ('g-2000', 'glitzer', 'legendaer', 2000, '', 1, null),
  ('g-2500', 'glitzer', 'legendaer', 2500, '', 1, null), ('g-10000', 'glitzer', 'mythisch', 10000, '', 1, null),
  ('st-erdbeere', 'sticker', 'gewoehnlich', 0, 'naschwerk', 1, null), ('st-dango', 'sticker', 'gewoehnlich', 0, 'naschwerk', 1, null),
  ('st-cupcake', 'sticker', 'gewoehnlich', 0, 'naschwerk', 1, null), ('st-bonbon', 'sticker', 'gewoehnlich', 0, 'naschwerk', 1, null),
  ('st-keks', 'sticker', 'gewoehnlich', 0, 'naschwerk', 1, null), ('st-lolli', 'sticker', 'gewoehnlich', 0, 'naschwerk', 1, null),
  ('st-pudding', 'sticker', 'gewoehnlich', 0, 'naschwerk', 1, null), ('st-popcorn', 'sticker', 'gewoehnlich', 0, 'naschwerk', 1, null),
  ('st-honig', 'sticker', 'gewoehnlich', 0, 'naschwerk', 1, null), ('st-marshmallow', 'sticker', 'gewoehnlich', 0, 'naschwerk', 1, null),
  ('ti-glueckskeks', 'titel', 'gewoehnlich', 0, 'naschwerk', 1, null), ('ti-naschkatze', 'titel', 'gewoehnlich', 0, 'naschwerk', 1, null),
  ('kl-knusper', 'klick', 'gewoehnlich', 0, 'naschwerk', 1, null), ('st-donut', 'sticker', 'ungewoehnlich', 0, 'naschwerk', 1, null),
  ('st-softeis', 'sticker', 'ungewoehnlich', 0, 'naschwerk', 1, null), ('st-waffel', 'sticker', 'ungewoehnlich', 0, 'naschwerk', 1, null),
  ('st-pfannkuchen', 'sticker', 'ungewoehnlich', 0, 'naschwerk', 1, null), ('st-tortenstueck', 'sticker', 'ungewoehnlich', 0, 'naschwerk', 1, null),
  ('st-schokolade', 'sticker', 'ungewoehnlich', 0, 'naschwerk', 1, null), ('fe-schoko', 'fell', 'ungewoehnlich', 0, 'naschwerk', 1, null),
  ('ti-kruemel', 'titel', 'ungewoehnlich', 0, 'naschwerk', 1, null), ('ef-streusel', 'effekt', 'ungewoehnlich', 0, 'naschwerk', 1, null),
  ('hi-bonbonregen', 'himmel', 'ungewoehnlich', 0, 'naschwerk', 1, null), ('st-geburtstagstorte', 'sticker', 'selten', 0, 'naschwerk', 1, null),
  ('st-eisbecher', 'sticker', 'selten', 0, 'naschwerk', 1, null), ('st-mondkuchen', 'sticker', 'selten', 0, 'naschwerk', 1, null),
  ('de-pfirsich', 'design', 'selten', 0, 'naschwerk', 1, null), ('de-karamell', 'design', 'selten', 0, 'naschwerk', 1, null),
  ('hu-cupcake', 'hut', 'selten', 0, 'naschwerk', 1, null), ('mu-streusel', 'muster', 'selten', 0, 'naschwerk', 1, null),
  ('ti-zuckerschock', 'titel', 'selten', 0, 'naschwerk', 1, null), ('me-eiswagen', 'melodie', 'selten', 0, 'naschwerk', 1, null),
  ('st-zuckerwatte', 'sticker', 'episch', 0, 'naschwerk', 1, null), ('st-bubbletea', 'sticker', 'episch', 0, 'naschwerk', 1, null),
  ('de-erdbeermilch', 'design', 'episch', 0, 'naschwerk', 1, null), ('de-zuckerwatte', 'design', 'episch', 0, 'naschwerk', 1, null),
  ('ha-bonbonkette', 'hals', 'episch', 0, 'naschwerk', 1, null), ('ze-zuckerstange', 'zeiger', 'episch', 0, 'naschwerk', 1, null),
  ('st-hochzeitstorte', 'sticker', 'legendaer', 0, 'naschwerk', 1, null), ('hu-torte', 'hut', 'legendaer', 0, 'naschwerk', 1, null),
  ('hi-konditorei', 'himmel', 'legendaer', 0, 'naschwerk', 1, null), ('ti-zuckerbaron', 'titel', 'legendaer', 0, 'naschwerk', 1, null),
  ('de-schlaraffenland', 'design', 'mythisch', 0, 'naschwerk', 1, null), ('fe-einhorneis', 'fell', 'mythisch', 0, 'naschwerk', 1, null),
  ('st-onigiri', 'sticker', 'gewoehnlich', 0, 'kueche', 1, null), ('st-tee', 'sticker', 'gewoehnlich', 0, 'kueche', 1, null),
  ('st-toast', 'sticker', 'gewoehnlich', 0, 'kueche', 1, null), ('st-ei', 'sticker', 'gewoehnlich', 0, 'kueche', 1, null),
  ('st-pommes', 'sticker', 'gewoehnlich', 0, 'kueche', 1, null), ('st-reis', 'sticker', 'gewoehnlich', 0, 'kueche', 1, null),
  ('st-suppe', 'sticker', 'gewoehnlich', 0, 'kueche', 1, null), ('st-salz', 'sticker', 'gewoehnlich', 0, 'kueche', 1, null),
  ('st-maiskolben', 'sticker', 'gewoehnlich', 0, 'kueche', 1, null), ('st-sandwich', 'sticker', 'gewoehnlich', 0, 'kueche', 1, null),
  ('ti-teetrinker', 'titel', 'gewoehnlich', 0, 'kueche', 1, null), ('ti-resteesser', 'titel', 'gewoehnlich', 0, 'kueche', 1, null),
  ('kl-loeffel', 'klick', 'gewoehnlich', 0, 'kueche', 1, null), ('st-ramen', 'sticker', 'ungewoehnlich', 0, 'kueche', 1, null),
  ('st-sushi', 'sticker', 'ungewoehnlich', 0, 'kueche', 1, null), ('st-pizza', 'sticker', 'ungewoehnlich', 0, 'kueche', 1, null),
  ('st-burger', 'sticker', 'ungewoehnlich', 0, 'kueche', 1, null), ('st-kaffee', 'sticker', 'ungewoehnlich', 0, 'kueche', 1, null),
  ('st-breze', 'sticker', 'ungewoehnlich', 0, 'kueche', 1, null), ('fe-toast', 'fell', 'ungewoehnlich', 0, 'kueche', 1, null),
  ('ti-kaffee', 'titel', 'ungewoehnlich', 0, 'kueche', 1, null), ('hi-dampf', 'himmel', 'ungewoehnlich', 0, 'kueche', 1, null),
  ('ef-reiskoerner', 'effekt', 'ungewoehnlich', 0, 'kueche', 1, null), ('st-bento', 'sticker', 'selten', 0, 'kueche', 1, null),
  ('st-fondue', 'sticker', 'selten', 0, 'kueche', 1, null), ('st-chili', 'sticker', 'selten', 0, 'kueche', 1, null),
  ('hu-kochmuetze', 'hut', 'selten', 0, 'kueche', 1, null), ('de-sojasauce', 'design', 'selten', 0, 'kueche', 1, null),
  ('mu-reiskorn', 'muster', 'selten', 0, 'kueche', 1, null), ('me-teekessel', 'melodie', 'selten', 0, 'kueche', 1, null),
  ('sp-koch', 'spruch', 'selten', 0, 'kueche', 1, null), ('st-paella', 'sticker', 'episch', 0, 'kueche', 1, null),
  ('st-hummer', 'sticker', 'episch', 0, 'kueche', 1, null), ('de-matcha', 'design', 'episch', 0, 'kueche', 1, null),
  ('de-kupferkessel', 'design', 'episch', 0, 'kueche', 1, null), ('kl-fritteuse', 'klick', 'episch', 0, 'kueche', 1, null),
  ('ze-staebchen', 'zeiger', 'episch', 0, 'kueche', 1, null), ('st-samowar', 'sticker', 'legendaer', 0, 'kueche', 1, null),
  ('ha-geschirrtuch', 'hals', 'legendaer', 0, 'kueche', 1, null), ('ti-teezeremonie', 'titel', 'legendaer', 0, 'kueche', 1, null),
  ('hi-foodtruck', 'himmel', 'legendaer', 0, 'kueche', 1, null), ('st-ursuppe', 'sticker', 'mythisch', 0, 'kueche', 1, null),
  ('ef-funkentee', 'effekt', 'mythisch', 0, 'kueche', 1, null), ('st-tulpe', 'sticker', 'gewoehnlich', 0, 'garten', 1, null),
  ('st-gaensebluemchen', 'sticker', 'gewoehnlich', 0, 'garten', 1, null), ('st-kaktus', 'sticker', 'gewoehnlich', 0, 'garten', 1, null),
  ('st-setzling', 'sticker', 'gewoehnlich', 0, 'garten', 1, null), ('st-klee', 'sticker', 'gewoehnlich', 0, 'garten', 1, null),
  ('st-pilz', 'sticker', 'gewoehnlich', 0, 'garten', 1, null), ('st-marienkaefer', 'sticker', 'gewoehnlich', 0, 'garten', 1, null),
  ('st-blatt', 'sticker', 'gewoehnlich', 0, 'garten', 1, null), ('st-zwiebel', 'sticker', 'gewoehnlich', 0, 'garten', 1, null),
  ('st-moehre', 'sticker', 'gewoehnlich', 0, 'garten', 1, null), ('ti-giesskanne', 'titel', 'gewoehnlich', 0, 'garten', 1, null),
  ('ti-unkraut', 'titel', 'gewoehnlich', 0, 'garten', 1, null), ('kl-tropf', 'klick', 'gewoehnlich', 0, 'garten', 1, null),
  ('st-sonnenblume', 'sticker', 'ungewoehnlich', 0, 'garten', 1, null), ('st-rose', 'sticker', 'ungewoehnlich', 0, 'garten', 1, null),
  ('st-schmetterling', 'sticker', 'ungewoehnlich', 0, 'garten', 1, null), ('st-biene', 'sticker', 'ungewoehnlich', 0, 'garten', 1, null),
  ('st-ahorn', 'sticker', 'ungewoehnlich', 0, 'garten', 1, null), ('st-raupe', 'sticker', 'ungewoehnlich', 0, 'garten', 1, null),
  ('fe-wiese', 'fell', 'ungewoehnlich', 0, 'garten', 1, null), ('hi-pusteblume', 'himmel', 'ungewoehnlich', 0, 'garten', 1, null),
  ('ti-pusteblume', 'titel', 'ungewoehnlich', 0, 'garten', 1, null), ('st-bonsai', 'sticker', 'selten', 0, 'garten', 1, null),
  ('st-klee4', 'sticker', 'selten', 0, 'garten', 1, null), ('st-bambus', 'sticker', 'selten', 0, 'garten', 1, null),
  ('de-minze', 'design', 'selten', 0, 'garten', 1, null), ('de-lavendel', 'design', 'selten', 0, 'garten', 1, null),
  ('de-sonnenblume', 'design', 'selten', 0, 'garten', 1, null), ('hu-bluemchen', 'hut', 'selten', 0, 'garten', 1, null),
  ('hu-strohhut', 'hut', 'selten', 0, 'garten', 1, null), ('fe-minze', 'fell', 'selten', 0, 'garten', 1, null),
  ('fe-lavendel', 'fell', 'selten', 0, 'garten', 1, null), ('mu-blaetter', 'muster', 'selten', 0, 'garten', 1, null),
  ('me-fruehling', 'melodie', 'selten', 0, 'garten', 1, null), ('st-lotus', 'sticker', 'episch', 0, 'garten', 1, null),
  ('st-kirschbaum', 'sticker', 'episch', 0, 'garten', 1, null), ('ef-blueten', 'effekt', 'episch', 0, 'garten', 1, null),
  ('de-dschungel', 'design', 'episch', 0, 'garten', 1, null), ('ha-blumenkette', 'hals', 'episch', 0, 'garten', 1, null),
  ('ze-gaertner', 'zeiger', 'episch', 0, 'garten', 1, null), ('st-goldapfel', 'sticker', 'legendaer', 0, 'garten', 1, null),
  ('hu-blumentopf', 'hut', 'legendaer', 0, 'garten', 1, null), ('hi-bluetenregen', 'himmel', 'legendaer', 0, 'garten', 1, null),
  ('ti-gartenarchitekt', 'titel', 'legendaer', 0, 'garten', 1, null), ('de-elfenwald', 'design', 'mythisch', 0, 'garten', 1, null),
  ('fe-bluetenmochi', 'fell', 'mythisch', 0, 'garten', 1, null), ('st-huhn', 'sticker', 'gewoehnlich', 0, 'tiere', 1, null),
  ('st-schwein', 'sticker', 'gewoehnlich', 0, 'tiere', 1, null), ('st-maus', 'sticker', 'gewoehnlich', 0, 'tiere', 1, null),
  ('st-hund', 'sticker', 'gewoehnlich', 0, 'tiere', 1, null), ('st-katze', 'sticker', 'gewoehnlich', 0, 'tiere', 1, null),
  ('st-kuh', 'sticker', 'gewoehnlich', 0, 'tiere', 1, null), ('st-ameise', 'sticker', 'gewoehnlich', 0, 'tiere', 1, null),
  ('st-taube', 'sticker', 'gewoehnlich', 0, 'tiere', 1, null), ('st-schaf', 'sticker', 'gewoehnlich', 0, 'tiere', 1, null),
  ('st-igel', 'sticker', 'gewoehnlich', 0, 'tiere', 1, null), ('ti-dosenoeffner', 'titel', 'gewoehnlich', 0, 'tiere', 1, null),
  ('ti-streichelprofi', 'titel', 'gewoehnlich', 0, 'tiere', 1, null), ('kl-mieps', 'klick', 'gewoehnlich', 0, 'tiere', 1, null),
  ('st-panda', 'sticker', 'ungewoehnlich', 0, 'tiere', 1, null), ('st-fuchs', 'sticker', 'ungewoehnlich', 0, 'tiere', 1, null),
  ('st-frosch', 'sticker', 'ungewoehnlich', 0, 'tiere', 1, null), ('st-eule', 'sticker', 'ungewoehnlich', 0, 'tiere', 1, null),
  ('st-koala', 'sticker', 'ungewoehnlich', 0, 'tiere', 1, null), ('st-eichhoernchen', 'sticker', 'ungewoehnlich', 0, 'tiere', 1, null),
  ('st-pferd', 'sticker', 'ungewoehnlich', 0, 'tiere', 1, null), ('ti-hasenfreund', 'titel', 'ungewoehnlich', 0, 'tiere', 1, null),
  ('fe-kuh', 'fell', 'ungewoehnlich', 0, 'tiere', 1, null), ('ef-pfoten', 'effekt', 'ungewoehnlich', 0, 'tiere', 1, null),
  ('st-faultier', 'sticker', 'selten', 0, 'tiere', 1, null), ('st-flamingo', 'sticker', 'selten', 0, 'tiere', 1, null),
  ('st-otter', 'sticker', 'selten', 0, 'tiere', 1, null), ('fe-fuchs', 'fell', 'selten', 0, 'tiere', 1, null),
  ('fe-tiger', 'fell', 'selten', 0, 'tiere', 1, null), ('hu-katzenohren', 'hut', 'selten', 0, 'tiere', 1, null),
  ('de-flamingo', 'design', 'selten', 0, 'tiere', 1, null), ('mu-pfoten', 'muster', 'selten', 0, 'tiere', 1, null),
  ('sp-katze', 'spruch', 'selten', 0, 'tiere', 1, null), ('st-pfau', 'sticker', 'episch', 0, 'tiere', 1, null),
  ('st-wolf', 'sticker', 'episch', 0, 'tiere', 1, null), ('fe-panda', 'fell', 'episch', 0, 'tiere', 1, null),
  ('ha-glocke', 'hals', 'episch', 0, 'tiere', 1, null), ('hi-vogelzug', 'himmel', 'episch', 0, 'tiere', 1, null),
  ('ze-pfote', 'zeiger', 'episch', 0, 'tiere', 1, null), ('st-loewe', 'sticker', 'legendaer', 0, 'tiere', 1, null),
  ('fe-leopard', 'fell', 'legendaer', 0, 'tiere', 1, null), ('de-safari', 'design', 'legendaer', 0, 'tiere', 1, null),
  ('ti-zoodirektor', 'titel', 'legendaer', 0, 'tiere', 1, null), ('st-einhornfohlen', 'sticker', 'mythisch', 0, 'tiere', 1, null),
  ('ef-glueckskatzen', 'effekt', 'mythisch', 0, 'tiere', 1, null), ('st-schulranzen', 'sticker', 'gewoehnlich', 0, 'schule', 1, null),
  ('st-tafelschwamm', 'sticker', 'gewoehnlich', 0, 'schule', 1, null), ('st-hausaufgabenhund', 'sticker', 'gewoehnlich', 0, 'schule', 1, null),
  ('st-spickzettel', 'sticker', 'gewoehnlich', 0, 'schule', 1, null), ('st-schulkantine', 'sticker', 'gewoehnlich', 0, 'schule', 1, null),
  ('st-turnhallenduft', 'sticker', 'gewoehnlich', 0, 'schule', 1, null), ('st-geodreieck', 'sticker', 'gewoehnlich', 0, 'schule', 1, null),
  ('st-tintenkiller', 'sticker', 'gewoehnlich', 0, 'schule', 1, null), ('st-klassenkasse', 'sticker', 'gewoehnlich', 0, 'schule', 1, null),
  ('st-elternabend', 'sticker', 'gewoehnlich', 0, 'schule', 1, null), ('st-wandertag', 'sticker', 'gewoehnlich', 0, 'schule', 1, null),
  ('st-brotdose', 'sticker', 'gewoehnlich', 0, 'schule', 1, null), ('st-kaugummitisch', 'sticker', 'gewoehnlich', 0, 'schule', 1, null),
  ('st-schulbus', 'sticker', 'gewoehnlich', 0, 'schule', 1, null), ('st-melden', 'sticker', 'gewoehnlich', 0, 'schule', 1, null),
  ('ti-schaufenster', 'titel', 'gewoehnlich', 0, 'schule', 1, null), ('ti-streberhase', 'titel', 'gewoehnlich', 0, 'schule', 1, null),
  ('ti-groessepause', 'titel', 'gewoehnlich', 0, 'schule', 1, null), ('kl-schulgong', 'klick', 'gewoehnlich', 0, 'schule', 1, null),
  ('st-referat', 'sticker', 'ungewoehnlich', 0, 'schule', 1, null), ('st-schultuete', 'sticker', 'ungewoehnlich', 0, 'schule', 1, null),
  ('st-vertretungsstunde', 'sticker', 'ungewoehnlich', 0, 'schule', 1, null), ('st-bockspringen', 'sticker', 'ungewoehnlich', 0, 'schule', 1, null),
  ('st-textaufgabe', 'sticker', 'ungewoehnlich', 0, 'schule', 1, null), ('st-vokabeltest', 'sticker', 'ungewoehnlich', 0, 'schule', 1, null),
  ('st-klassenhamster', 'sticker', 'ungewoehnlich', 0, 'schule', 1, null), ('st-overhead', 'sticker', 'ungewoehnlich', 0, 'schule', 1, null),
  ('st-klassenfoto', 'sticker', 'ungewoehnlich', 0, 'schule', 1, null), ('st-zeugnis', 'sticker', 'ungewoehnlich', 0, 'schule', 1, null),
  ('st-schultheater', 'sticker', 'ungewoehnlich', 0, 'schule', 1, null), ('fe-kreidetafel', 'fell', 'ungewoehnlich', 0, 'schule', 1, null),
  ('mu-schulsachen', 'muster', 'ungewoehnlich', 0, 'schule', 1, null), ('hi-schulschluss', 'himmel', 'ungewoehnlich', 0, 'schule', 1, null),
  ('kl-quietschkreide', 'klick', 'ungewoehnlich', 0, 'schule', 1, null), ('ti-hundgefressen', 'titel', 'ungewoehnlich', 0, 'schule', 1, null),
  ('ti-baumzwei', 'titel', 'ungewoehnlich', 0, 'schule', 1, null), ('st-einsmitstern', 'sticker', 'selten', 0, 'schule', 1, null),
  ('st-maeppchen', 'sticker', 'selten', 0, 'schule', 1, null), ('st-schulleitung', 'sticker', 'selten', 0, 'schule', 1, null),
  ('st-abgeschrieben', 'sticker', 'selten', 0, 'schule', 1, null), ('st-weisserstift', 'sticker', 'selten', 0, 'schule', 1, null),
  ('st-dieeinelehrkraft', 'sticker', 'selten', 0, 'schule', 1, null), ('st-lesenacht', 'sticker', 'selten', 0, 'schule', 1, null),
  ('st-backpulvervulkan', 'sticker', 'selten', 0, 'schule', 1, null), ('hu-apfel', 'hut', 'selten', 0, 'schule', 1, null),
  ('ha-schluesselkind', 'hals', 'selten', 0, 'schule', 1, null), ('ti-klassenclown', 'titel', 'selten', 0, 'schule', 1, null),
  ('st-durchsage', 'sticker', 'episch', 0, 'schule', 1, null), ('st-letzterschultag', 'sticker', 'episch', 0, 'schule', 1, null),
  ('st-fensterreihe', 'sticker', 'episch', 0, 'schule', 1, null), ('st-abschlussball', 'sticker', 'episch', 0, 'schule', 1, null),
  ('de-schultafel', 'design', 'episch', 0, 'schule', 1, null), ('sp-lehrkraftmochi', 'spruch', 'episch', 0, 'schule', 1, null),
  ('ze-zeigestock', 'zeiger', 'episch', 0, 'schule', 1, null), ('fr-rubina', 'freund', 'episch', 0, 'schule', 1, null),
  ('ti-klassensprecher', 'titel', 'episch', 0, 'schule', 1, null), ('st-mathebestanden', 'sticker', 'legendaer', 0, 'schule', 1, null),
  ('st-heftvon94', 'sticker', 'legendaer', 0, 'schule', 1, null), ('me-haenschenklein', 'melodie', 'legendaer', 0, 'schule', 1, null),
  ('ti-musterschueler', 'titel', 'legendaer', 0, 'schule', 1, null), ('st-ewigeferien', 'sticker', 'mythisch', 0, 'schule', 1, null),
  ('ef-ferienbeginn', 'effekt', 'mythisch', 0, 'schule', 1, null), ('st-reagenzglas', 'sticker', 'gewoehnlich', 0, 'labor', 1, null),
  ('st-laborkaffee', 'sticker', 'gewoehnlich', 0, 'labor', 1, null), ('st-schutzbrille', 'sticker', 'gewoehnlich', 0, 'labor', 1, null),
  ('st-kittelfleck', 'sticker', 'gewoehnlich', 0, 'labor', 1, null), ('st-mikroskop', 'sticker', 'gewoehnlich', 0, 'labor', 1, null),
  ('st-bunsenbrenner', 'sticker', 'gewoehnlich', 0, 'labor', 1, null), ('st-atom', 'sticker', 'gewoehnlich', 0, 'labor', 1, null),
  ('st-trockeneis', 'sticker', 'gewoehnlich', 0, 'labor', 1, null), ('st-biogefahr', 'sticker', 'gewoehnlich', 0, 'labor', 1, null),
  ('st-roterknopf', 'sticker', 'gewoehnlich', 0, 'labor', 1, null), ('st-laborratte', 'sticker', 'gewoehnlich', 0, 'labor', 1, null),
  ('st-einweghandschuh', 'sticker', 'gewoehnlich', 0, 'labor', 1, null), ('st-magnetismus', 'sticker', 'gewoehnlich', 0, 'labor', 1, null),
  ('st-periodensystem', 'sticker', 'gewoehnlich', 0, 'labor', 1, null), ('st-versucheins', 'sticker', 'gewoehnlich', 0, 'labor', 1, null),
  ('ti-indertheorie', 'titel', 'gewoehnlich', 0, 'labor', 1, null), ('ti-hypothese', 'titel', 'gewoehnlich', 0, 'labor', 1, null),
  ('ti-knopfdruecker', 'titel', 'gewoehnlich', 0, 'labor', 1, null), ('kl-reagenz', 'klick', 'gewoehnlich', 0, 'labor', 1, null),
  ('st-schroedinger', 'sticker', 'ungewoehnlich', 0, 'labor', 1, null), ('st-klon', 'sticker', 'ungewoehnlich', 0, 'labor', 1, null),
  ('st-gehirnimglas', 'sticker', 'ungewoehnlich', 0, 'labor', 1, null), ('st-zeitschleife', 'sticker', 'ungewoehnlich', 0, 'labor', 1, null),
  ('st-antischwerkraft', 'sticker', 'ungewoehnlich', 0, 'labor', 1, null), ('st-laserpointer', 'sticker', 'ungewoehnlich', 0, 'labor', 1, null),
  ('st-studie', 'sticker', 'ungewoehnlich', 0, 'labor', 1, null), ('st-fehlversuch', 'sticker', 'ungewoehnlich', 0, 'labor', 1, null),
  ('st-dampfmaschine', 'sticker', 'ungewoehnlich', 0, 'labor', 1, null), ('st-designermoehre', 'sticker', 'ungewoehnlich', 0, 'labor', 1, null),
  ('st-gruenerschleim', 'sticker', 'ungewoehnlich', 0, 'labor', 1, null), ('fe-versuchskaninchen', 'fell', 'ungewoehnlich', 0, 'labor', 1, null),
  ('mu-laborglas', 'muster', 'ungewoehnlich', 0, 'labor', 1, null), ('hi-teilchen', 'himmel', 'ungewoehnlich', 0, 'labor', 1, null),
  ('kl-kurzschluss', 'klick', 'ungewoehnlich', 0, 'labor', 1, null), ('ti-neunvonzehn', 'titel', 'ungewoehnlich', 0, 'labor', 1, null),
  ('ti-kontrollgruppe', 'titel', 'ungewoehnlich', 0, 'labor', 1, null), ('st-heureka', 'sticker', 'selten', 0, 'labor', 1, null),
  ('st-nobelabsage', 'sticker', 'selten', 0, 'labor', 1, null), ('st-perpetuum', 'sticker', 'selten', 0, 'labor', 1, null),
  ('st-wurmloch', 'sticker', 'selten', 0, 'labor', 1, null), ('st-unsichtbartrank', 'sticker', 'selten', 0, 'labor', 1, null),
  ('st-crashtest', 'sticker', 'selten', 0, 'labor', 1, null), ('st-doppelblind', 'sticker', 'selten', 0, 'labor', 1, null),
  ('st-geschrumpft', 'sticker', 'selten', 0, 'labor', 1, null), ('hu-laborkolben', 'hut', 'selten', 0, 'labor', 1, null),
  ('ha-kittelkragen', 'hals', 'selten', 0, 'labor', 1, null), ('ti-drmochi', 'titel', 'selten', 0, 'labor', 1, null),
  ('st-teleporter', 'sticker', 'episch', 0, 'labor', 1, null), ('st-kaltekaffeefusion', 'sticker', 'episch', 0, 'labor', 1, null),
  ('st-mochizwei', 'sticker', 'episch', 0, 'labor', 1, null), ('st-weltformel', 'sticker', 'episch', 0, 'labor', 1, null),
  ('de-geheimlabor', 'design', 'episch', 0, 'labor', 1, null), ('sp-professormochi', 'spruch', 'episch', 0, 'labor', 1, null),
  ('ze-pipette', 'zeiger', 'episch', 0, 'labor', 1, null), ('fr-blobbi', 'freund', 'episch', 0, 'labor', 1, null),
  ('ti-verrueckt', 'titel', 'episch', 0, 'labor', 1, null), ('st-fehlendeselement', 'sticker', 'legendaer', 0, 'labor', 1, null),
  ('st-nobelfueralles', 'sticker', 'legendaer', 0, 'labor', 1, null), ('me-zarathustra', 'melodie', 'legendaer', 0, 'labor', 1, null),
  ('ti-weltformel', 'titel', 'legendaer', 0, 'labor', 1, null), ('st-geglueckt', 'sticker', 'mythisch', 0, 'labor', 1, null),
  ('ef-kettenreaktion', 'effekt', 'mythisch', 0, 'labor', 1, null), ('st-klappe37', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null),
  ('st-kinokarte', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null), ('st-popcorneimer', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null),
  ('st-regiestuhl', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null), ('st-filmkamera', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null),
  ('st-drehbuch', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null), ('st-kunstblut', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null),
  ('st-windmaschine', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null), ('st-greenscreen', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null),
  ('st-filmschminke', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null), ('st-tonangel', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null),
  ('st-komparserie', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null), ('st-dreidbrille', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null),
  ('st-setcatering', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null), ('st-abspann', 'sticker', 'gewoehnlich', 0, 'filmstudio', 1, null),
  ('ti-statist', 'titel', 'gewoehnlich', 0, 'filmstudio', 1, null), ('ti-spoiler', 'titel', 'gewoehnlich', 0, 'filmstudio', 1, null),
  ('ti-originalton', 'titel', 'gewoehnlich', 0, 'filmstudio', 1, null), ('kl-filmklappe', 'klick', 'gewoehnlich', 0, 'filmstudio', 1, null),
  ('st-stuntdouble', 'sticker', 'ungewoehnlich', 0, 'filmstudio', 1, null), ('st-filmkuss', 'sticker', 'ungewoehnlich', 0, 'filmstudio', 1, null),
  ('st-verfolgungsjagd', 'sticker', 'ungewoehnlich', 0, 'filmstudio', 1, null), ('st-teilsieben', 'sticker', 'ungewoehnlich', 0, 'filmstudio', 1, null),
  ('st-filmfehler', 'sticker', 'ungewoehnlich', 0, 'filmstudio', 1, null), ('st-dankesrede', 'sticker', 'ungewoehnlich', 0, 'filmstudio', 1, null),
  ('st-filmkritik', 'sticker', 'ungewoehnlich', 0, 'filmstudio', 1, null), ('st-stummfilmklavier', 'sticker', 'ungewoehnlich', 0, 'filmstudio', 1, null),
  ('st-untertitel', 'sticker', 'ungewoehnlich', 0, 'filmstudio', 1, null), ('st-cliffhanger', 'sticker', 'ungewoehnlich', 0, 'filmstudio', 1, null),
  ('st-tierfilmstimme', 'sticker', 'ungewoehnlich', 0, 'filmstudio', 1, null), ('fe-schwarzweiss', 'fell', 'ungewoehnlich', 0, 'filmstudio', 1, null),
  ('mu-filmrolle', 'muster', 'ungewoehnlich', 0, 'filmstudio', 1, null), ('hi-popcornregen', 'himmel', 'ungewoehnlich', 0, 'filmstudio', 1, null),
  ('kl-dundunduun', 'klick', 'ungewoehnlich', 0, 'filmstudio', 1, null), ('ti-spieltbeschaeftigt', 'titel', 'ungewoehnlich', 0, 'filmstudio', 1, null),
  ('ti-letztereihe', 'titel', 'ungewoehnlich', 0, 'filmstudio', 1, null), ('st-goldenezitrone', 'sticker', 'selten', 0, 'filmstudio', 1, null),
  ('st-riesenaffe', 'sticker', 'selten', 0, 'filmstudio', 1, null), ('st-stadtmonster', 'sticker', 'selten', 0, 'filmstudio', 1, null),
  ('st-sonnenritt', 'sticker', 'selten', 0, 'filmstudio', 1, null), ('st-filmhund', 'sticker', 'selten', 0, 'filmstudio', 1, null),
  ('st-zeitlupe', 'sticker', 'selten', 0, 'filmstudio', 1, null), ('st-rueckblende', 'sticker', 'selten', 0, 'filmstudio', 1, null),
  ('st-geschnitten', 'sticker', 'selten', 0, 'filmstudio', 1, null), ('hu-filmklappe', 'hut', 'selten', 0, 'filmstudio', 1, null),
  ('ha-federboa', 'hals', 'selten', 0, 'filmstudio', 1, null), ('ti-filmreif', 'titel', 'selten', 0, 'filmstudio', 1, null),
  ('st-goldenefigur', 'sticker', 'episch', 0, 'filmstudio', 1, null), ('st-verschollenerolle', 'sticker', 'episch', 0, 'filmstudio', 1, null),
  ('st-erstenimm', 'sticker', 'episch', 0, 'filmstudio', 1, null), ('st-deinfilm', 'sticker', 'episch', 0, 'filmstudio', 1, null),
  ('de-premierenabend', 'design', 'episch', 0, 'filmstudio', 1, null), ('sp-regiemochi', 'spruch', 'episch', 0, 'filmstudio', 1, null),
  ('ze-regiezeiger', 'zeiger', 'episch', 0, 'filmstudio', 1, null), ('fr-klausklappe', 'freund', 'episch', 0, 'filmstudio', 1, null),
  ('ti-dankteltern', 'titel', 'episch', 0, 'filmstudio', 1, null), ('st-langfassung', 'sticker', 'legendaer', 0, 'filmstudio', 1, null),
  ('st-kinofuerdich', 'sticker', 'legendaer', 0, 'filmstudio', 1, null), ('me-entertainer', 'melodie', 'legendaer', 0, 'filmstudio', 1, null),
  ('ti-abspannbleiber', 'titel', 'legendaer', 0, 'filmstudio', 1, null), ('st-viertewand', 'sticker', 'mythisch', 0, 'filmstudio', 1, null),
  ('ef-blitzlichtgewitter', 'effekt', 'mythisch', 0, 'filmstudio', 1, null), ('st-hofnarr', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null),
  ('st-zugbruecke', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null), ('st-burggraben', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null),
  ('st-thron', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null), ('st-hofknicks', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null),
  ('st-kammerdiener', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null), ('st-gelage', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null),
  ('st-turmzimmer', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null), ('st-kerker', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null),
  ('st-hofmalerin', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null), ('st-herold', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null),
  ('st-quietschruestung', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null), ('st-schosshund', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null),
  ('st-steuereintreiber', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null), ('st-ritterturnier', 'sticker', 'gewoehnlich', 0, 'koenigshof', 1, null),
  ('ti-vonundzu', 'titel', 'gewoehnlich', 0, 'koenigshof', 1, null), ('ti-blaublut', 'titel', 'gewoehnlich', 0, 'koenigshof', 1, null),
  ('ti-hofnarr', 'titel', 'gewoehnlich', 0, 'koenigshof', 1, null), ('kl-fanfare', 'klick', 'gewoehnlich', 0, 'koenigshof', 1, null),
  ('st-erbsenprinzessin', 'sticker', 'ungewoehnlich', 0, 'koenigshof', 1, null), ('st-thronfolge', 'sticker', 'ungewoehnlich', 0, 'koenigshof', 1, null),
  ('st-audienz', 'sticker', 'ungewoehnlich', 0, 'koenigshof', 1, null), ('st-vorkoster', 'sticker', 'ungewoehnlich', 0, 'koenigshof', 1, null),
  ('st-hofintrige', 'sticker', 'ungewoehnlich', 0, 'koenigshof', 1, null), ('st-minnesang', 'sticker', 'ungewoehnlich', 0, 'koenigshof', 1, null),
  ('st-morgenduell', 'sticker', 'ungewoehnlich', 0, 'koenigshof', 1, null), ('st-kuerbiskutsche', 'sticker', 'ungewoehnlich', 0, 'koenigshof', 1, null),
  ('st-puderwolke', 'sticker', 'ungewoehnlich', 0, 'koenigshof', 1, null), ('st-staatsbesuch', 'sticker', 'ungewoehnlich', 0, 'koenigshof', 1, null),
  ('st-reichsapfel', 'sticker', 'ungewoehnlich', 0, 'koenigshof', 1, null), ('fe-hermelin', 'fell', 'ungewoehnlich', 0, 'koenigshof', 1, null),
  ('mu-lilien', 'muster', 'ungewoehnlich', 0, 'koenigshof', 1, null), ('ef-hofstaat', 'effekt', 'ungewoehnlich', 0, 'koenigshof', 1, null),
  ('kl-wachssiegel', 'klick', 'ungewoehnlich', 0, 'koenigshof', 1, null), ('ti-vorkoster', 'titel', 'ungewoehnlich', 0, 'koenigshof', 1, null),
  ('ti-kroenchenrichter', 'titel', 'ungewoehnlich', 0, 'koenigshof', 1, null), ('st-koenigsveto', 'sticker', 'selten', 0, 'koenigshof', 1, null),
  ('st-schachmatt', 'sticker', 'selten', 0, 'koenigshof', 1, null), ('st-marmorbueste', 'sticker', 'selten', 0, 'koenigshof', 1, null),
  ('st-kronleuchter', 'sticker', 'selten', 0, 'koenigshof', 1, null), ('st-maerchenhochzeit', 'sticker', 'selten', 0, 'koenigshof', 1, null),
  ('st-kinderkoenig', 'sticker', 'selten', 0, 'koenigshof', 1, null), ('st-falknerei', 'sticker', 'selten', 0, 'koenigshof', 1, null),
  ('st-heckenlabyrinth', 'sticker', 'selten', 0, 'koenigshof', 1, null), ('hu-schloss', 'hut', 'selten', 0, 'koenigshof', 1, null),
  ('ha-koenigsmantel', 'hals', 'selten', 0, 'koenigshof', 1, null), ('ti-durchlaucht', 'titel', 'selten', 0, 'koenigshof', 1, null),
  ('st-magnacarta', 'sticker', 'episch', 0, 'koenigshof', 1, null), ('st-spiegelsaal', 'sticker', 'episch', 0, 'koenigshof', 1, null),
  ('st-sonnenkoenig', 'sticker', 'episch', 0, 'koenigshof', 1, null), ('st-kronjuwelendose', 'sticker', 'episch', 0, 'koenigshof', 1, null),
  ('de-thronsaal', 'design', 'episch', 0, 'koenigshof', 1, null), ('sp-koenigmochi', 'spruch', 'episch', 0, 'koenigshof', 1, null),
  ('ze-koenigszeiger', 'zeiger', 'episch', 0, 'koenigshof', 1, null), ('fr-kunibert', 'freund', 'episch', 0, 'koenigshof', 1, null),
  ('ti-thronfolger', 'titel', 'episch', 0, 'koenigshof', 1, null), ('st-passendekrone', 'sticker', 'legendaer', 0, 'koenigshof', 1, null),
  ('st-schlossmitinternet', 'sticker', 'legendaer', 0, 'koenigshof', 1, null), ('me-godsave', 'melodie', 'legendaer', 0, 'koenigshof', 1, null),
  ('ti-majestaet', 'titel', 'legendaer', 0, 'koenigshof', 1, null), ('st-pferdregiert', 'sticker', 'mythisch', 0, 'koenigshof', 1, null),
  ('fe-porzellan', 'fell', 'mythisch', 0, 'koenigshof', 1, null), ('st-treppenhaus', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null),
  ('st-klingelschild', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null), ('st-putzplan', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null),
  ('st-sonntagsbohrer', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null), ('st-mietminderung', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null),
  ('st-nebenkosten', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null), ('st-kellerabteil', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null),
  ('st-trittschall', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null), ('st-umzugshilfe', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null),
  ('st-zuckerborgen', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null), ('st-blumengiessen', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null),
  ('st-aufzugdefekt', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null), ('st-fahrradkeller', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null),
  ('st-balkonkraut', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null), ('st-fussmatte', 'sticker', 'gewoehnlich', 0, 'mietshaus', 1, null),
  ('ti-dritterstock', 'titel', 'gewoehnlich', 0, 'mietshaus', 1, null), ('ti-kehrwoche', 'titel', 'gewoehnlich', 0, 'mietshaus', 1, null),
  ('ti-obendrueber', 'titel', 'gewoehnlich', 0, 'mietshaus', 1, null), ('kl-dingdong', 'klick', 'gewoehnlich', 0, 'mietshaus', 1, null),
  ('st-waschkeller', 'sticker', 'ungewoehnlich', 0, 'mietshaus', 1, null), ('st-nachtruhe', 'sticker', 'ungewoehnlich', 0, 'mietshaus', 1, null),
  ('st-hoffest', 'sticker', 'ungewoehnlich', 0, 'mietshaus', 1, null), ('st-hellhoerig', 'sticker', 'ungewoehnlich', 0, 'mietshaus', 1, null),
  ('st-verliehenedose', 'sticker', 'ungewoehnlich', 0, 'mietshaus', 1, null), ('st-moebelaufbau', 'sticker', 'ungewoehnlich', 0, 'mietshaus', 1, null),
  ('st-nachbarskatze', 'sticker', 'ungewoehnlich', 0, 'mietshaus', 1, null), ('st-treppenzettel', 'sticker', 'ungewoehnlich', 0, 'mietshaus', 1, null),
  ('st-besichtigung', 'sticker', 'ungewoehnlich', 0, 'mietshaus', 1, null), ('st-kaution', 'sticker', 'ungewoehnlich', 0, 'mietshaus', 1, null),
  ('st-winterbalkon', 'sticker', 'ungewoehnlich', 0, 'mietshaus', 1, null), ('fe-backstein', 'fell', 'ungewoehnlich', 0, 'mietshaus', 1, null),
  ('mu-haeuserzeile', 'muster', 'ungewoehnlich', 0, 'mietshaus', 1, null), ('hi-waescheleine', 'himmel', 'ungewoehnlich', 0, 'mietshaus', 1, null),
  ('kl-moebelruecken', 'klick', 'ungewoehnlich', 0, 'mietshaus', 1, null), ('ti-zuckerleiher', 'titel', 'ungewoehnlich', 0, 'mietshaus', 1, null),
  ('ti-treppenplausch', 'titel', 'ungewoehnlich', 0, 'mietshaus', 1, null), ('st-altbaustuck', 'sticker', 'selten', 0, 'mietshaus', 1, null),
  ('st-kuchennebenan', 'sticker', 'selten', 0, 'mietshaus', 1, null), ('st-schluesseldienst', 'sticker', 'selten', 0, 'mietshaus', 1, null),
  ('st-vermieterbrief', 'sticker', 'selten', 0, 'mietshaus', 1, null), ('st-dachgeschoss', 'sticker', 'selten', 0, 'mietshaus', 1, null),
  ('st-posaune', 'sticker', 'selten', 0, 'mietshaus', 1, null), ('st-dackelvierter', 'sticker', 'selten', 0, 'mietshaus', 1, null),
  ('st-hofregenbogen', 'sticker', 'selten', 0, 'mietshaus', 1, null), ('hu-blumenkasten', 'hut', 'selten', 0, 'mietshaus', 1, null),
  ('ha-bademantel', 'hals', 'selten', 0, 'mietshaus', 1, null), ('ti-hausgemeinschaft', 'titel', 'selten', 0, 'mietshaus', 1, null),
  ('st-bezahlbar', 'sticker', 'episch', 0, 'mietshaus', 1, null), ('st-guteseele', 'sticker', 'episch', 0, 'mietshaus', 1, null),
  ('st-alleverreist', 'sticker', 'episch', 0, 'mietshaus', 1, null), ('st-dachluke', 'sticker', 'episch', 0, 'mietshaus', 1, null),
  ('de-treppenhaus', 'design', 'episch', 0, 'mietshaus', 1, null), ('sp-nachbarmochi', 'spruch', 'episch', 0, 'mietshaus', 1, null),
  ('ze-klingelfinger', 'zeiger', 'episch', 0, 'mietshaus', 1, null), ('fr-karton', 'freund', 'episch', 0, 'mietshaus', 1, null),
  ('ti-mietfreiimkopf', 'titel', 'episch', 0, 'mietshaus', 1, null), ('st-altermietvertrag', 'sticker', 'legendaer', 0, 'mietshaus', 1, null),
  ('st-zuverlaessigeraufzug', 'sticker', 'legendaer', 0, 'mietshaus', 1, null), ('me-londonbridge', 'melodie', 'legendaer', 0, 'mietshaus', 1, null),
  ('ti-eigentuemerversammlung', 'titel', 'legendaer', 0, 'mietshaus', 1, null), ('st-einstimmig', 'sticker', 'mythisch', 0, 'mietshaus', 1, null),
  ('hi-fensterlichter', 'himmel', 'mythisch', 0, 'mietshaus', 1, null), ('st-spaeti', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-buntetuete', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null), ('st-brausepulver', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-eistruhe', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null), ('st-pfandflasche', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-comicheft', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null), ('st-quengelware', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-bechermitdeckel', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null), ('st-tiefkuehlpizza', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-delfinfeuerzeug', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null), ('st-wundertuete', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-ladenklingel', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null), ('st-batterien', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-sonnenkerne', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null), ('st-dosenravioli', 'sticker', 'gewoehnlich', 0, 'spaetkauf', 1, null),
  ('ti-nurmilch', 'titel', 'gewoehnlich', 0, 'spaetkauf', 1, null), ('ti-buntgemischt', 'titel', 'gewoehnlich', 0, 'spaetkauf', 1, null),
  ('ti-passend', 'titel', 'gewoehnlich', 0, 'spaetkauf', 1, null), ('kl-ladenklingel', 'klick', 'gewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-nachtschalter', 'sticker', 'ungewoehnlich', 0, 'spaetkauf', 1, null), ('st-wieimmer', 'sticker', 'ungewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-eisvon97', 'sticker', 'ungewoehnlich', 0, 'spaetkauf', 1, null), ('st-letztechips', 'sticker', 'ungewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-anschreiben', 'sticker', 'ungewoehnlich', 0, 'spaetkauf', 1, null), ('st-kleingeldturm', 'sticker', 'ungewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-ladenkatze', 'sticker', 'ungewoehnlich', 0, 'spaetkauf', 1, null), ('st-wachmacher', 'sticker', 'ungewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-einzelbanane', 'sticker', 'ungewoehnlich', 0, 'spaetkauf', 1, null), ('st-schlagzeile', 'sticker', 'ungewoehnlich', 0, 'spaetkauf', 1, null),
  ('st-fuenfeuroschirm', 'sticker', 'ungewoehnlich', 0, 'spaetkauf', 1, null), ('fe-wassereis', 'fell', 'ungewoehnlich', 0, 'spaetkauf', 1, null),
  ('mu-bonbonglas', 'muster', 'ungewoehnlich', 0, 'spaetkauf', 1, null), ('ef-brausefunken', 'effekt', 'ungewoehnlich', 0, 'spaetkauf', 1, null),
  ('kl-dosenzisch', 'klick', 'ungewoehnlich', 0, 'spaetkauf', 1, null), ('ti-nachladenschluss', 'titel', 'ungewoehnlich', 0, 'spaetkauf', 1, null),
  ('ti-centstuecke', 'titel', 'ungewoehnlich', 0, 'spaetkauf', 1, null), ('st-treuekarte', 'sticker', 'selten', 0, 'spaetkauf', 1, null),
  ('st-mondlimonade', 'sticker', 'selten', 0, 'spaetkauf', 1, null), ('st-fehlendesbild', 'sticker', 'selten', 0, 'spaetkauf', 1, null),
  ('st-gummiherz', 'sticker', 'selten', 0, 'spaetkauf', 1, null), ('st-nachtfalter', 'sticker', 'selten', 0, 'spaetkauf', 1, null),
  ('st-gleichwiederda', 'sticker', 'selten', 0, 'spaetkauf', 1, null), ('st-emailleschild', 'sticker', 'selten', 0, 'spaetkauf', 1, null),
  ('st-getraenkekiste', 'sticker', 'selten', 0, 'spaetkauf', 1, null), ('hu-gestuerzteiswaffel', 'hut', 'selten', 0, 'spaetkauf', 1, null),
  ('ha-kassenbon', 'hals', 'selten', 0, 'spaetkauf', 1, null), ('ti-bestelltwieimmer', 'titel', 'selten', 0, 'spaetkauf', 1, null),
  ('st-pfandwagen', 'sticker', 'episch', 0, 'spaetkauf', 1, null), ('st-ersteseuro', 'sticker', 'episch', 0, 'spaetkauf', 1, null),
  ('st-neonoffen', 'sticker', 'episch', 0, 'spaetkauf', 1, null), ('st-sechskugeln', 'sticker', 'episch', 0, 'spaetkauf', 1, null),
  ('de-neonreklame', 'design', 'episch', 0, 'spaetkauf', 1, null), ('sp-spaetimochi', 'spruch', 'episch', 0, 'spaetkauf', 1, null),
  ('ze-preisschild', 'zeiger', 'episch', 0, 'spaetkauf', 1, null), ('fr-lottelimo', 'freund', 'episch', 0, 'spaetkauf', 1, null),
  ('ti-spaetikenner', 'titel', 'episch', 0, 'spaetkauf', 1, null), ('st-ladenschluessel', 'sticker', 'legendaer', 0, 'spaetkauf', 1, null),
  ('st-ewigepackung', 'sticker', 'legendaer', 0, 'spaetkauf', 1, null), ('me-augustin', 'melodie', 'legendaer', 0, 'spaetkauf', 1, null),
  ('ti-eckenlegende', 'titel', 'legendaer', 0, 'spaetkauf', 1, null), ('st-hatgeschlossen', 'sticker', 'mythisch', 0, 'spaetkauf', 1, null),
  ('hu-leuchtreklame', 'hut', 'mythisch', 0, 'spaetkauf', 1, null), ('st-ersatzblitz', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null),
  ('st-pegasus', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null), ('st-ambrosia', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null),
  ('st-lorbeeren', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null), ('st-fluegelschuhe', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null),
  ('st-sisyphos', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null), ('st-zyklop', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null),
  ('st-amorspfeil', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null), ('st-minotaurus', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null),
  ('st-kerberos', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null), ('st-tempelsaeule', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null),
  ('st-atheneeule', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null), ('st-dionysos', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null),
  ('st-poseidonslaune', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null), ('st-opfergabe', 'sticker', 'gewoehnlich', 0, 'olymp', 1, null),
  ('ti-halbgott', 'titel', 'gewoehnlich', 0, 'olymp', 1, null), ('ti-olympmieter', 'titel', 'gewoehnlich', 0, 'olymp', 1, null),
  ('ti-steinroller', 'titel', 'gewoehnlich', 0, 'olymp', 1, null), ('kl-goettergong', 'klick', 'gewoehnlich', 0, 'olymp', 1, null),
  ('st-midas', 'sticker', 'ungewoehnlich', 0, 'olymp', 1, null), ('st-achilles', 'sticker', 'ungewoehnlich', 0, 'olymp', 1, null),
  ('st-narziss', 'sticker', 'ungewoehnlich', 0, 'olymp', 1, null), ('st-persephone', 'sticker', 'ungewoehnlich', 0, 'olymp', 1, null),
  ('st-atlas', 'sticker', 'ungewoehnlich', 0, 'olymp', 1, null), ('st-delphi', 'sticker', 'ungewoehnlich', 0, 'olymp', 1, null),
  ('st-kentaur', 'sticker', 'ungewoehnlich', 0, 'olymp', 1, null), ('st-lebensfaden', 'sticker', 'ungewoehnlich', 0, 'olymp', 1, null),
  ('st-styxfaehre', 'sticker', 'ungewoehnlich', 0, 'olymp', 1, null), ('st-arachne', 'sticker', 'ungewoehnlich', 0, 'olymp', 1, null),
  ('st-augiasstall', 'sticker', 'ungewoehnlich', 0, 'olymp', 1, null), ('fe-goldenesvlies', 'fell', 'ungewoehnlich', 0, 'olymp', 1, null),
  ('mu-amphoren', 'muster', 'ungewoehnlich', 0, 'olymp', 1, null), ('hi-olympblick', 'himmel', 'ungewoehnlich', 0, 'olymp', 1, null),
  ('kl-fluegelschlag', 'klick', 'ungewoehnlich', 0, 'olymp', 1, null), ('ti-goetterpost', 'titel', 'ungewoehnlich', 0, 'olymp', 1, null),
  ('ti-zwoelfaufgaben', 'titel', 'ungewoehnlich', 0, 'olymp', 1, null), ('st-goetterrat', 'sticker', 'selten', 0, 'olymp', 1, null),
  ('st-herasblick', 'sticker', 'selten', 0, 'olymp', 1, null), ('st-nemesis', 'sticker', 'selten', 0, 'olymp', 1, null),
  ('st-ariadnefaden', 'sticker', 'selten', 0, 'olymp', 1, null), ('st-sphinxraetsel', 'sticker', 'selten', 0, 'olymp', 1, null),
  ('st-nektar', 'sticker', 'selten', 0, 'olymp', 1, null), ('st-orpheus', 'sticker', 'selten', 0, 'olymp', 1, null),
  ('st-insternbild', 'sticker', 'selten', 0, 'olymp', 1, null), ('hu-fluegelhelm', 'hut', 'selten', 0, 'olymp', 1, null),
  ('ha-toga', 'hals', 'selten', 0, 'olymp', 1, null), ('ti-musenkuss', 'titel', 'selten', 0, 'olymp', 1, null),
  ('st-prometheus', 'sticker', 'episch', 0, 'olymp', 1, null), ('st-blitzwidmung', 'sticker', 'episch', 0, 'olymp', 1, null),
  ('st-pegasusfohlen', 'sticker', 'episch', 0, 'olymp', 1, null), ('st-akropolis', 'sticker', 'episch', 0, 'olymp', 1, null),
  ('de-olymp', 'design', 'episch', 0, 'olymp', 1, null), ('sp-goettermochi', 'spruch', 'episch', 0, 'olymp', 1, null),
  ('ze-zeusfinger', 'zeiger', 'episch', 0, 'olymp', 1, null), ('fr-kerberosjunior', 'freund', 'episch', 0, 'olymp', 1, null),
  ('ti-goettlich', 'titel', 'episch', 0, 'olymp', 1, null), ('st-goetterfunken', 'sticker', 'legendaer', 0, 'olymp', 1, null),
  ('st-zwietrachtsapfel', 'sticker', 'legendaer', 0, 'olymp', 1, null), ('me-derschwan', 'melodie', 'legendaer', 0, 'olymp', 1, null),
  ('ti-titan', 'titel', 'legendaer', 0, 'olymp', 1, null), ('st-olympschluessel', 'sticker', 'mythisch', 0, 'olymp', 1, null),
  ('ef-goetterblitze', 'effekt', 'mythisch', 0, 'olymp', 1, null), ('st-umhangtuer', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null),
  ('st-unterhosedrueber', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null),
  ('st-geheimidentitaet', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null), ('st-telefonzelle', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null),
  ('st-spinnenbiss', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null), ('st-muellkraft', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null),
  ('st-superschurke', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null), ('st-weltherrschaft', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null),
  ('st-roentgenblick', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null), ('st-superschnell', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null),
  ('st-gummimensch', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null), ('st-gedankenleser', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null),
  ('st-heldenpose', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null), ('st-mochisignal', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null),
  ('st-busheben', 'sticker', 'gewoehnlich', 0, 'superhelden', 1, null), ('ti-ohneumhang', 'titel', 'gewoehnlich', 0, 'superhelden', 1, null),
  ('ti-sidekick', 'titel', 'gewoehnlich', 0, 'superhelden', 1, null), ('ti-tagsuebernormal', 'titel', 'gewoehnlich', 0, 'superhelden', 1, null),
  ('kl-wusch', 'klick', 'gewoehnlich', 0, 'superhelden', 1, null), ('st-laserblick', 'sticker', 'ungewoehnlich', 0, 'superhelden', 1, null),
  ('st-unsichtbarheld', 'sticker', 'ungewoehnlich', 0, 'superhelden', 1, null),
  ('st-heldenlandung', 'sticker', 'ungewoehnlich', 0, 'superhelden', 1, null),
  ('st-schurkenversteck', 'sticker', 'ungewoehnlich', 0, 'superhelden', 1, null),
  ('st-heldenhaftpflicht', 'sticker', 'ungewoehnlich', 0, 'superhelden', 1, null),
  ('st-doppelleben', 'sticker', 'ungewoehnlich', 0, 'superhelden', 1, null), ('st-superhund', 'sticker', 'ungewoehnlich', 0, 'superhelden', 1, null),
  ('st-hochhaussprung', 'sticker', 'ungewoehnlich', 0, 'superhelden', 1, null), ('st-heldenpause', 'sticker', 'ungewoehnlich', 0, 'superhelden', 1, null),
  ('st-erzfeind', 'sticker', 'ungewoehnlich', 0, 'superhelden', 1, null), ('st-schurkenlachen', 'sticker', 'ungewoehnlich', 0, 'superhelden', 1, null),
  ('fe-superheld', 'fell', 'ungewoehnlich', 0, 'superhelden', 1, null), ('mu-comic', 'muster', 'ungewoehnlich', 0, 'superhelden', 1, null),
  ('hi-umhangverkehr', 'himmel', 'ungewoehnlich', 0, 'superhelden', 1, null), ('kl-heldenlandung', 'klick', 'ungewoehnlich', 0, 'superhelden', 1, null),
  ('ti-harmloserschurke', 'titel', 'ungewoehnlich', 0, 'superhelden', 1, null), ('ti-katzenretter', 'titel', 'ungewoehnlich', 0, 'superhelden', 1, null),
  ('st-einzigeschwaeche', 'sticker', 'selten', 0, 'superhelden', 1, null), ('st-superoma', 'sticker', 'selten', 0, 'superhelden', 1, null),
  ('st-heldenteam', 'sticker', 'selten', 0, 'superhelden', 1, null), ('st-paralleluniversum', 'sticker', 'selten', 0, 'superhelden', 1, null),
  ('st-bossekatze', 'sticker', 'selten', 0, 'superhelden', 1, null), ('st-letztesekunde', 'sticker', 'selten', 0, 'superhelden', 1, null),
  ('st-umhangwaesche', 'sticker', 'selten', 0, 'superhelden', 1, null), ('st-tieffluggeblitzt', 'sticker', 'selten', 0, 'superhelden', 1, null),
  ('hu-heldenmaske', 'hut', 'selten', 0, 'superhelden', 1, null), ('ha-heldenumhang', 'hals', 'selten', 0, 'superhelden', 1, null),
  ('ti-weltretter', 'titel', 'selten', 0, 'superhelden', 1, null), ('st-erstausgabecomic', 'sticker', 'episch', 0, 'superhelden', 1, null),
  ('st-superkraftwahl', 'sticker', 'episch', 0, 'superhelden', 1, null), ('st-geheimbasis', 'sticker', 'episch', 0, 'superhelden', 1, null),
  ('st-superuhr', 'sticker', 'episch', 0, 'superhelden', 1, null), ('de-comicheft', 'design', 'episch', 0, 'superhelden', 1, null),
  ('sp-supermochi', 'spruch', 'episch', 0, 'superhelden', 1, null), ('ze-heldenfaust', 'zeiger', 'episch', 0, 'superhelden', 1, null),
  ('fr-dunkelflausch', 'freund', 'episch', 0, 'superhelden', 1, null), ('ti-strenggeheim', 'titel', 'episch', 0, 'superhelden', 1, null),
  ('st-weltgerettet', 'sticker', 'legendaer', 0, 'superhelden', 1, null), ('st-ersterumhang', 'sticker', 'legendaer', 0, 'superhelden', 1, null),
  ('me-toreador', 'melodie', 'legendaer', 0, 'superhelden', 1, null), ('ti-superkraftschlafen', 'titel', 'legendaer', 0, 'superhelden', 1, null),
  ('st-echtesuperkraft', 'sticker', 'mythisch', 0, 'superhelden', 1, null), ('ef-heldenkraft', 'effekt', 'mythisch', 0, 'superhelden', 1, null),
  ('st-pinselwasser', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null), ('st-leereleinwand', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null),
  ('st-farbpalette', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null), ('st-malkittel', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null),
  ('st-staffelei', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null), ('st-farbklecks', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null),
  ('st-anspitzer', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null), ('st-radiergummi', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null),
  ('st-geschmolzenerstift', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null), ('st-knete', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null),
  ('st-wellenschere', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null), ('st-klebestift', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null),
  ('st-strichmaennchen', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null), ('st-aktzeichnen', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null),
  ('st-toepferkurs', 'sticker', 'gewoehnlich', 0, 'atelier', 1, null), ('ti-farbeanderhose', 'titel', 'gewoehnlich', 0, 'atelier', 1, null),
  ('ti-strichfigur', 'titel', 'gewoehnlich', 0, 'atelier', 1, null), ('ti-modernekunst', 'titel', 'gewoehnlich', 0, 'atelier', 1, null),
  ('kl-spruehdose', 'klick', 'gewoehnlich', 0, 'atelier', 1, null), ('st-selbstportraet', 'sticker', 'ungewoehnlich', 0, 'atelier', 1, null),
  ('st-stillleben', 'sticker', 'ungewoehnlich', 0, 'atelier', 1, null), ('st-vernissage', 'sticker', 'ungewoehnlich', 0, 'atelier', 1, null),
  ('st-kunstkritik', 'sticker', 'ungewoehnlich', 0, 'atelier', 1, null), ('st-schiefesbild', 'sticker', 'ungewoehnlich', 0, 'atelier', 1, null),
  ('st-museumsaufsicht', 'sticker', 'ungewoehnlich', 0, 'atelier', 1, null), ('st-aquarell', 'sticker', 'ungewoehnlich', 0, 'atelier', 1, null),
  ('st-origamischwan', 'sticker', 'ungewoehnlich', 0, 'atelier', 1, null), ('st-mandala', 'sticker', 'ungewoehnlich', 0, 'atelier', 1, null),
  ('st-stillesmodell', 'sticker', 'ungewoehnlich', 0, 'atelier', 1, null), ('st-kunstraub', 'sticker', 'ungewoehnlich', 0, 'atelier', 1, null),
  ('fe-palettenkleckse', 'fell', 'ungewoehnlich', 0, 'atelier', 1, null), ('mu-pinselstriche', 'muster', 'ungewoehnlich', 0, 'atelier', 1, null),
  ('ef-farbkleckserei', 'effekt', 'ungewoehnlich', 0, 'atelier', 1, null), ('kl-radieren', 'klick', 'ungewoehnlich', 0, 'atelier', 1, null),
  ('ti-kunstbanause', 'titel', 'ungewoehnlich', 0, 'atelier', 1, null), ('ti-malennachzahlen', 'titel', 'ungewoehnlich', 0, 'atelier', 1, null),
  ('st-sonnenblumeninoel', 'sticker', 'selten', 0, 'atelier', 1, null), ('st-derschrei', 'sticker', 'selten', 0, 'atelier', 1, null),
  ('st-weissaufweiss', 'sticker', 'selten', 0, 'atelier', 1, null), ('st-skizzenbuch', 'sticker', 'selten', 0, 'atelier', 1, null),
  ('st-goldrahmen', 'sticker', 'selten', 0, 'atelier', 1, null), ('st-marmorblock', 'sticker', 'selten', 0, 'atelier', 1, null),
  ('st-daumenkino', 'sticker', 'selten', 0, 'atelier', 1, null), ('st-museumsshop', 'sticker', 'selten', 0, 'atelier', 1, null),
  ('hu-bilderrahmen', 'hut', 'selten', 0, 'atelier', 1, null), ('ha-kuenstlerschal', 'hals', 'selten', 0, 'atelier', 1, null),
  ('ti-ueberdenrand', 'titel', 'selten', 0, 'atelier', 1, null), ('st-mochilisa', 'sticker', 'episch', 0, 'atelier', 1, null),
  ('st-dachbodenfund', 'sticker', 'episch', 0, 'atelier', 1, null), ('st-goldenepalette', 'sticker', 'episch', 0, 'atelier', 1, null),
  ('st-signatur', 'sticker', 'episch', 0, 'atelier', 1, null), ('de-seerosen', 'design', 'episch', 0, 'atelier', 1, null),
  ('sp-kunstmochi', 'spruch', 'episch', 0, 'atelier', 1, null), ('ze-pinselzeiger', 'zeiger', 'episch', 0, 'atelier', 1, null),
  ('fr-farbtube', 'freund', 'episch', 0, 'atelier', 1, null), ('ti-lebenskunst', 'titel', 'episch', 0, 'atelier', 1, null),
  ('st-faelschung', 'sticker', 'legendaer', 0, 'atelier', 1, null), ('st-blauephase', 'sticker', 'legendaer', 0, 'atelier', 1, null),
  ('me-promenade', 'melodie', 'legendaer', 0, 'atelier', 1, null), ('ti-inoel', 'titel', 'legendaer', 0, 'atelier', 1, null),
  ('st-einpunkt', 'sticker', 'mythisch', 0, 'atelier', 1, null), ('fe-sternenwirbel', 'fell', 'mythisch', 0, 'atelier', 1, null),
  ('st-linkerhandschuh', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null), ('st-schirmgebirge', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null),
  ('st-schluesselohnetuer', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null), ('st-gebissimglas', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null),
  ('st-brillenkiste', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null), ('st-verlorenerteddy', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null),
  ('st-ewigerturnbeutel', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null),
  ('st-geldboersemitzettel', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null), ('st-hutohnekopf', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null),
  ('st-einstiefel', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null), ('st-thermoskanne', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null),
  ('st-dingbraun', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null), ('st-verlustanzeige', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null),
  ('st-bahnbuch', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null), ('st-kopfhoererknoten', 'sticker', 'gewoehnlich', 0, 'fundbuero', 1, null),
  ('ti-verliertalles', 'titel', 'gewoehnlich', 0, 'fundbuero', 1, null), ('ti-nurlinke', 'titel', 'gewoehnlich', 0, 'fundbuero', 1, null),
  ('ti-brilleaufdernase', 'titel', 'gewoehnlich', 0, 'fundbuero', 1, null), ('kl-klemmschublade', 'klick', 'gewoehnlich', 0, 'fundbuero', 1, null),
  ('st-fuerimmerring', 'sticker', 'ungewoehnlich', 0, 'fundbuero', 1, null), ('st-buskleid', 'sticker', 'ungewoehnlich', 0, 'fundbuero', 1, null),
  ('st-ubahntuba', 'sticker', 'ungewoehnlich', 0, 'fundbuero', 1, null), ('st-trambahnfisch', 'sticker', 'ungewoehnlich', 0, 'fundbuero', 1, null),
  ('st-schaufensterpuppe', 'sticker', 'ungewoehnlich', 0, 'fundbuero', 1, null), ('st-gelberschirm', 'sticker', 'ungewoehnlich', 0, 'fundbuero', 1, null),
  ('st-nurdersattel', 'sticker', 'ungewoehnlich', 0, 'fundbuero', 1, null), ('st-gluecksmuenze', 'sticker', 'ungewoehnlich', 0, 'fundbuero', 1, null),
  ('st-leineohnehund', 'sticker', 'ungewoehnlich', 0, 'fundbuero', 1, null), ('st-verwischtenummer', 'sticker', 'ungewoehnlich', 0, 'fundbuero', 1, null),
  ('st-einschlittschuh', 'sticker', 'ungewoehnlich', 0, 'fundbuero', 1, null), ('fe-ringelsocke', 'fell', 'ungewoehnlich', 0, 'fundbuero', 1, null),
  ('mu-faeustlinge', 'muster', 'ungewoehnlich', 0, 'fundbuero', 1, null), ('hi-schirmflug', 'himmel', 'ungewoehnlich', 0, 'fundbuero', 1, null),
  ('kl-welcherwar', 'klick', 'ungewoehnlich', 0, 'fundbuero', 1, null), ('ti-kekslohn', 'titel', 'ungewoehnlich', 0, 'fundbuero', 1, null),
  ('ti-ebennochda', 'titel', 'ungewoehnlich', 0, 'fundbuero', 1, null), ('st-finderlohn', 'sticker', 'selten', 0, 'fundbuero', 1, null),
  ('st-sockenglueck', 'sticker', 'selten', 0, 'fundbuero', 1, null), ('st-busschatzkarte', 'sticker', 'selten', 0, 'fundbuero', 1, null),
  ('st-taxigeige', 'sticker', 'selten', 0, 'fundbuero', 1, null), ('st-verlorenezeit', 'sticker', 'selten', 0, 'fundbuero', 1, null),
  ('st-herrenloserschatten', 'sticker', 'selten', 0, 'fundbuero', 1, null), ('st-langsameschildkroete', 'sticker', 'selten', 0, 'fundbuero', 1, null),
  ('st-gebrauchterzauberstab', 'sticker', 'selten', 0, 'fundbuero', 1, null), ('hu-fundstapel', 'hut', 'selten', 0, 'fundbuero', 1, null),
  ('ha-schnurhandschuhe', 'hals', 'selten', 0, 'fundbuero', 1, null), ('ti-findetwieder', 'titel', 'selten', 0, 'fundbuero', 1, null),
  ('st-verlorenermut', 'sticker', 'episch', 0, 'fundbuero', 1, null), ('st-einhornhufeisen', 'sticker', 'episch', 0, 'fundbuero', 1, null),
  ('st-kindheitserinnerung', 'sticker', 'episch', 0, 'fundbuero', 1, null), ('st-wolkesieben', 'sticker', 'episch', 0, 'fundbuero', 1, null),
  ('de-regalbeige', 'design', 'episch', 0, 'fundbuero', 1, null), ('sp-fundmochi', 'spruch', 'episch', 0, 'fundbuero', 1, null),
  ('ze-suchlicht', 'zeiger', 'episch', 0, 'fundbuero', 1, null), ('fr-faeustling', 'freund', 'episch', 0, 'fundbuero', 1, null),
  ('ti-zuletztgesucht', 'titel', 'episch', 0, 'fundbuero', 1, null), ('st-bernsteinzimmer', 'sticker', 'legendaer', 0, 'fundbuero', 1, null),
  ('st-anderesocke', 'sticker', 'legendaer', 0, 'fundbuero', 1, null), ('me-amazinggrace', 'melodie', 'legendaer', 0, 'fundbuero', 1, null),
  ('ti-wiedergefunden', 'titel', 'legendaer', 0, 'fundbuero', 1, null), ('st-jackentaschenglueck', 'sticker', 'mythisch', 0, 'fundbuero', 1, null),
  ('ef-gefunden', 'effekt', 'mythisch', 0, 'fundbuero', 1, null), ('st-bahnumacht', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null),
  ('st-doenerumdrei', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null), ('st-stadttaube', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null),
  ('st-strassenmusik', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null), ('st-roteampel', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null),
  ('st-dachbar', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null), ('st-umleitung', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null),
  ('st-martinshorn', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null), ('st-parkplatzsuche', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null),
  ('st-lastenrad', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null), ('st-rolltreppe', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null),
  ('st-baeckerschlange', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null), ('st-litfasssaeule', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null),
  ('st-aufzugschweigen', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null), ('st-pfuetzentaxi', 'sticker', 'gewoehnlich', 0, 'grossstadt', 1, null),
  ('ti-letztebahn', 'titel', 'gewoehnlich', 0, 'grossstadt', 1, null), ('ti-stadtpflanze', 'titel', 'gewoehnlich', 0, 'grossstadt', 1, null),
  ('ti-schuldbewusst', 'titel', 'gewoehnlich', 0, 'grossstadt', 1, null), ('kl-tuerenschliessen', 'klick', 'gewoehnlich', 0, 'grossstadt', 1, null),
  ('st-laternenlicht', 'sticker', 'ungewoehnlich', 0, 'grossstadt', 1, null), ('st-dachkatze', 'sticker', 'ungewoehnlich', 0, 'grossstadt', 1, null),
  ('st-troedelmarkt', 'sticker', 'ungewoehnlich', 0, 'grossstadt', 1, null), ('st-poetryslam', 'sticker', 'ungewoehnlich', 0, 'grossstadt', 1, null),
  ('st-graffiti', 'sticker', 'ungewoehnlich', 0, 'grossstadt', 1, null), ('st-bahnsteigdurchsage', 'sticker', 'ungewoehnlich', 0, 'grossstadt', 1, null),
  ('st-nachtbus', 'sticker', 'ungewoehnlich', 0, 'grossstadt', 1, null), ('st-cafeohnepreise', 'sticker', 'ungewoehnlich', 0, 'grossstadt', 1, null),
  ('st-imbisswagen', 'sticker', 'ungewoehnlich', 0, 'grossstadt', 1, null), ('st-wgkueche', 'sticker', 'ungewoehnlich', 0, 'grossstadt', 1, null),
  ('st-stadtfuchs', 'sticker', 'ungewoehnlich', 0, 'grossstadt', 1, null), ('fe-fahrbahn', 'fell', 'ungewoehnlich', 0, 'grossstadt', 1, null),
  ('mu-stadtplan', 'muster', 'ungewoehnlich', 0, 'grossstadt', 1, null), ('hi-stadtlichter', 'himmel', 'ungewoehnlich', 0, 'grossstadt', 1, null),
  ('kl-radweg', 'klick', 'ungewoehnlich', 0, 'grossstadt', 1, null), ('ti-nachtschwaermer', 'titel', 'ungewoehnlich', 0, 'grossstadt', 1, null),
  ('ti-kleinerladen', 'titel', 'ungewoehnlich', 0, 'grossstadt', 1, null), ('st-skyline', 'sticker', 'selten', 0, 'grossstadt', 1, null),
  ('st-allerletztebahn', 'sticker', 'selten', 0, 'grossstadt', 1, null), ('st-jazzkeller', 'sticker', 'selten', 0, 'grossstadt', 1, null),
  ('st-dachgarten', 'sticker', 'selten', 0, 'grossstadt', 1, null), ('st-blauebruecke', 'sticker', 'selten', 0, 'grossstadt', 1, null),
  ('st-altesstadtbad', 'sticker', 'selten', 0, 'grossstadt', 1, null), ('st-fensterputz', 'sticker', 'selten', 0, 'grossstadt', 1, null),
  ('st-parkkarussell', 'sticker', 'selten', 0, 'grossstadt', 1, null), ('hu-skylineband', 'hut', 'selten', 0, 'grossstadt', 1, null),
  ('ha-ubahnschal', 'hals', 'selten', 0, 'grossstadt', 1, null), ('ti-strassenlaerm', 'titel', 'selten', 0, 'grossstadt', 1, null),
  ('st-freierparkplatz', 'sticker', 'episch', 0, 'grossstadt', 1, null), ('st-puenktlichebahn', 'sticker', 'episch', 0, 'grossstadt', 1, null),
  ('st-stadtatmetaus', 'sticker', 'episch', 0, 'grossstadt', 1, null), ('st-stadtstern', 'sticker', 'episch', 0, 'grossstadt', 1, null),
  ('de-neonregen', 'design', 'episch', 0, 'grossstadt', 1, null), ('sp-stadtmochi', 'spruch', 'episch', 0, 'grossstadt', 1, null),
  ('ze-taxizeiger', 'zeiger', 'episch', 0, 'grossstadt', 1, null), ('fr-taubegurr', 'freund', 'episch', 0, 'grossstadt', 1, null),
  ('ti-fussgaengerzone', 'titel', 'episch', 0, 'grossstadt', 1, null), ('st-zimmermitblick', 'sticker', 'legendaer', 0, 'grossstadt', 1, null),
  ('st-erstebahn', 'sticker', 'legendaer', 0, 'grossstadt', 1, null), ('me-turmuhr', 'melodie', 'legendaer', 0, 'grossstadt', 1, null),
  ('ti-stadtgespraech', 'titel', 'legendaer', 0, 'grossstadt', 1, null), ('st-stromausfall', 'sticker', 'mythisch', 0, 'grossstadt', 1, null),
  ('ef-lichtermeer', 'effekt', 'mythisch', 0, 'grossstadt', 1, null), ('st-steppenlaeufer', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-schwingtuer', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null), ('st-sheriffstern', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-lasso', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null), ('st-stachelschatten', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-hufeisen', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null), ('st-bohnenabend', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-goldwaesche', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null), ('st-steckbrief', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-planwagen', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null), ('st-satteltasche', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-kutschenverspaetung', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-praeriehund', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null), ('st-horizontstaub', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-saloonklavier', 'sticker', 'gewoehnlich', 0, 'wilderwesten', 1, null), ('ti-hilfssheriff', 'titel', 'gewoehnlich', 0, 'wilderwesten', 1, null),
  ('ti-pausenbrotduell', 'titel', 'gewoehnlich', 0, 'wilderwesten', 1, null), ('ti-greenhorn', 'titel', 'gewoehnlich', 0, 'wilderwesten', 1, null),
  ('kl-sporen', 'klick', 'gewoehnlich', 0, 'wilderwesten', 1, null), ('st-wasserduell', 'sticker', 'ungewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-goldrausch', 'sticker', 'ungewoehnlich', 0, 'wilderwesten', 1, null), ('st-telegrafenmast', 'sticker', 'ungewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-kaktusumarmung', 'sticker', 'ungewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-geduldigergeier', 'sticker', 'ungewoehnlich', 0, 'wilderwesten', 1, null), ('st-rodeohase', 'sticker', 'ungewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-eisenbahnraub', 'sticker', 'ungewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-geisterstadt', 'sticker', 'ungewoehnlich', 0, 'wilderwesten', 1, null), ('st-bueffelherde', 'sticker', 'ungewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-klapperschlange', 'sticker', 'ungewoehnlich', 0, 'wilderwesten', 1, null),
  ('st-hufschmiede', 'sticker', 'ungewoehnlich', 0, 'wilderwesten', 1, null), ('fe-sattelleder', 'fell', 'ungewoehnlich', 0, 'wilderwesten', 1, null),
  ('mu-kakteenfeld', 'muster', 'ungewoehnlich', 0, 'wilderwesten', 1, null), ('hi-steppenroller', 'himmel', 'ungewoehnlich', 0, 'wilderwesten', 1, null),
  ('kl-mundharmonika', 'klick', 'ungewoehnlich', 0, 'wilderwesten', 1, null), ('ti-sattelfest', 'titel', 'ungewoehnlich', 0, 'wilderwesten', 1, null),
  ('ti-langsamerzug', 'titel', 'ungewoehnlich', 0, 'wilderwesten', 1, null), ('st-goldnugget', 'sticker', 'selten', 0, 'wilderwesten', 1, null),
  ('st-westwaerts', 'sticker', 'selten', 0, 'wilderwesten', 1, null), ('st-zeugekaktus', 'sticker', 'selten', 0, 'wilderwesten', 1, null),
  ('st-verandaabend', 'sticker', 'selten', 0, 'wilderwesten', 1, null), ('st-wundermittel', 'sticker', 'selten', 0, 'wilderwesten', 1, null),
  ('st-lokpfiff', 'sticker', 'selten', 0, 'wilderwesten', 1, null), ('st-ponyexpress', 'sticker', 'selten', 0, 'wilderwesten', 1, null),
  ('st-kreisspur', 'sticker', 'selten', 0, 'wilderwesten', 1, null), ('hu-zehngallonen', 'hut', 'selten', 0, 'wilderwesten', 1, null),
  ('ha-bandana', 'hals', 'selten', 0, 'wilderwesten', 1, null), ('ti-gesuchtlaune', 'titel', 'selten', 0, 'wilderwesten', 1, null),
  ('st-keksduell', 'sticker', 'episch', 0, 'wilderwesten', 1, null), ('st-goldader', 'sticker', 'episch', 0, 'wilderwesten', 1, null),
  ('st-wildpferde', 'sticker', 'episch', 0, 'wilderwesten', 1, null), ('st-praeriesterne', 'sticker', 'episch', 0, 'wilderwesten', 1, null),
  ('de-praerieabend', 'design', 'episch', 0, 'wilderwesten', 1, null), ('sp-sheriffmochi', 'spruch', 'episch', 0, 'wilderwesten', 1, null),
  ('ze-sheriffzeiger', 'zeiger', 'episch', 0, 'wilderwesten', 1, null), ('fr-rollo', 'freund', 'episch', 0, 'wilderwesten', 1, null),
  ('ti-kantinensheriff', 'titel', 'episch', 0, 'wilderwesten', 1, null), ('st-friedlichestadt', 'sticker', 'legendaer', 0, 'wilderwesten', 1, null),
  ('st-schnellehand', 'sticker', 'legendaer', 0, 'wilderwesten', 1, null), ('me-ohsusanna', 'melodie', 'legendaer', 0, 'wilderwesten', 1, null),
  ('ti-sonnenuntergangsritt', 'titel', 'legendaer', 0, 'wilderwesten', 1, null), ('st-weissespferd', 'sticker', 'mythisch', 0, 'wilderwesten', 1, null),
  ('fe-palomino', 'fell', 'mythisch', 0, 'wilderwesten', 1, null), ('st-gamepad', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-extraleben', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null), ('st-dreiherzen', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-pixelmuenze', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null), ('st-endgegner', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-ladebildschirm', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null), ('st-speicherpunkt', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-tutorial', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null), ('st-gameover', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-highscore', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null), ('st-cheatcode', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-dorfbewohner', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null), ('st-nebenquest', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-vollesinventar', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null), ('st-heiltrank', 'sticker', 'gewoehnlich', 0, 'pixelwelt', 1, null),
  ('ti-nurnocheinlevel', 'titel', 'gewoehnlich', 0, 'pixelwelt', 1, null), ('ti-spielerzwei', 'titel', 'gewoehnlich', 0, 'pixelwelt', 1, null),
  ('ti-ohnetutorial', 'titel', 'gewoehnlich', 0, 'pixelwelt', 1, null), ('kl-pixelsprung', 'klick', 'gewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-wasserlevel', 'sticker', 'ungewoehnlich', 0, 'pixelwelt', 1, null), ('st-unsichtbarewand', 'sticker', 'ungewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-begleitmission', 'sticker', 'ungewoehnlich', 0, 'pixelwelt', 1, null), ('st-patchnotes', 'sticker', 'ungewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-glitch', 'sticker', 'ungewoehnlich', 0, 'pixelwelt', 1, null), ('st-speedrun', 'sticker', 'ungewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-ohnekabel', 'sticker', 'ungewoehnlich', 0, 'pixelwelt', 1, null), ('st-energieleiste', 'sticker', 'ungewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-rotekarte', 'sticker', 'ungewoehnlich', 0, 'pixelwelt', 1, null), ('st-lag', 'sticker', 'ungewoehnlich', 0, 'pixelwelt', 1, null),
  ('st-pausegedrueckt', 'sticker', 'ungewoehnlich', 0, 'pixelwelt', 1, null), ('fe-glitch', 'fell', 'ungewoehnlich', 0, 'pixelwelt', 1, null),
  ('mu-pixelinvasion', 'muster', 'ungewoehnlich', 0, 'pixelwelt', 1, null), ('hi-klotzregen', 'himmel', 'ungewoehnlich', 0, 'pixelwelt', 1, null),
  ('kl-muenzpling', 'klick', 'ungewoehnlich', 0, 'pixelwelt', 1, null), ('ti-hundertprozent', 'titel', 'ungewoehnlich', 0, 'pixelwelt', 1, null),
  ('ti-controllerschuld', 'titel', 'ungewoehnlich', 0, 'pixelwelt', 1, null), ('st-geheimlevel', 'sticker', 'selten', 0, 'pixelwelt', 1, null),
  ('st-goldcontroller', 'sticker', 'selten', 0, 'pixelwelt', 1, null), ('st-halbesherz', 'sticker', 'selten', 0, 'pixelwelt', 1, null),
  ('st-modulkiste', 'sticker', 'selten', 0, 'pixelwelt', 1, null), ('st-pixeldrache', 'sticker', 'selten', 0, 'pixelwelt', 1, null),
  ('st-truhenfanfare', 'sticker', 'selten', 0, 'pixelwelt', 1, null), ('st-sofaduell', 'sticker', 'selten', 0, 'pixelwelt', 1, null),
  ('st-kartenende', 'sticker', 'selten', 0, 'pixelwelt', 1, null), ('hu-pixelkrone', 'hut', 'selten', 0, 'pixelwelt', 1, null),
  ('ha-controllerband', 'hals', 'selten', 0, 'pixelwelt', 1, null), ('ti-schlafanzugsieg', 'titel', 'selten', 0, 'pixelwelt', 1, null),
  ('st-perfekterlauf', 'sticker', 'episch', 0, 'pixelwelt', 1, null), ('st-entwicklerraum', 'sticker', 'episch', 0, 'pixelwelt', 1, null),
  ('st-schwertplus', 'sticker', 'episch', 0, 'pixelwelt', 1, null), ('st-voicechat', 'sticker', 'episch', 0, 'pixelwelt', 1, null),
  ('de-bossarena', 'design', 'episch', 0, 'pixelwelt', 1, null), ('sp-spielmochi', 'spruch', 'episch', 0, 'pixelwelt', 1, null),
  ('ze-pixelhand', 'zeiger', 'episch', 0, 'pixelwelt', 1, null), ('fr-pixie', 'freund', 'episch', 0, 'pixelwelt', 1, null),
  ('ti-montagsboss', 'titel', 'episch', 0, 'pixelwelt', 1, null), ('st-nullverzoegerung', 'sticker', 'legendaer', 0, 'pixelwelt', 1, null),
  ('st-letzterversuch', 'sticker', 'legendaer', 0, 'pixelwelt', 1, null), ('me-korobeiniki', 'melodie', 'legendaer', 0, 'pixelwelt', 1, null),
  ('ti-abspanngucker', 'titel', 'legendaer', 0, 'pixelwelt', 1, null), ('st-wahresende', 'sticker', 'mythisch', 0, 'pixelwelt', 1, null),
  ('ef-levelup', 'effekt', 'mythisch', 0, 'pixelwelt', 1, null), ('st-schaefchenzaehlen', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null),
  ('st-kaltekissenseite', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null), ('st-schlafanzuggericht', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null),
  ('st-fallinsnichts', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null), ('st-traumwecker', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null),
  ('st-schlafwandeln', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null), ('st-traumtagebuch', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null),
  ('st-zahntraum', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null), ('st-pruefungstraum', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null),
  ('st-warmemilch', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null), ('st-nachttischlampe', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null),
  ('st-sabberfleck', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null), ('st-schnarchkonzert', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null),
  ('st-deckendieb', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null), ('st-traumflug', 'sticker', 'gewoehnlich', 0, 'traumland', 1, null),
  ('ti-fuenfminuten', 'titel', 'gewoehnlich', 0, 'traumland', 1, null), ('ti-fremdetraeume', 'titel', 'gewoehnlich', 0, 'traumland', 1, null),
  ('ti-langschlaefer', 'titel', 'gewoehnlich', 0, 'traumland', 1, null), ('kl-gaehner', 'klick', 'gewoehnlich', 0, 'traumland', 1, null),
  ('st-sprechendetuer', 'sticker', 'ungewoehnlich', 0, 'traumland', 1, null), ('st-endlostreppe', 'sticker', 'ungewoehnlich', 0, 'traumland', 1, null),
  ('st-unbekanntegeburtstagstorte', 'sticker', 'ungewoehnlich', 0, 'traumland', 1, null),
  ('st-wattewiese', 'sticker', 'ungewoehnlich', 0, 'traumland', 1, null), ('st-katzemitschirm', 'sticker', 'ungewoehnlich', 0, 'traumland', 1, null),
  ('st-schmelzendeuhr', 'sticker', 'ungewoehnlich', 0, 'traumland', 1, null), ('st-fischimaufzug', 'sticker', 'ungewoehnlich', 0, 'traumland', 1, null),
  ('st-dejavu', 'sticker', 'ungewoehnlich', 0, 'traumland', 1, null), ('st-honiglauf', 'sticker', 'ungewoehnlich', 0, 'traumland', 1, null),
  ('st-schlafsand', 'sticker', 'ungewoehnlich', 0, 'traumland', 1, null), ('st-mittagsruhe', 'sticker', 'ungewoehnlich', 0, 'traumland', 1, null),
  ('fe-schlummer', 'fell', 'ungewoehnlich', 0, 'traumland', 1, null), ('mu-schafsprung', 'muster', 'ungewoehnlich', 0, 'traumland', 1, null),
  ('hi-traumwolken', 'himmel', 'ungewoehnlich', 0, 'traumland', 1, null), ('kl-spieldose', 'klick', 'ungewoehnlich', 0, 'traumland', 1, null),
  ('ti-halbschlafzuhoerer', 'titel', 'ungewoehnlich', 0, 'traumland', 1, null), ('ti-traumdeuter', 'titel', 'ungewoehnlich', 0, 'traumland', 1, null),
  ('st-klartraum', 'sticker', 'selten', 0, 'traumland', 1, null), ('st-fliegendesbett', 'sticker', 'selten', 0, 'traumland', 1, null),
  ('st-traumfabrik', 'sticker', 'selten', 0, 'traumland', 1, null), ('st-mondanfassen', 'sticker', 'selten', 0, 'traumland', 1, null),
  ('st-traumpost', 'sticker', 'selten', 0, 'traumland', 1, null), ('st-traumimtraum', 'sticker', 'selten', 0, 'traumland', 1, null),
  ('st-vergessenertraum', 'sticker', 'selten', 0, 'traumland', 1, null), ('st-wolkenelefant', 'sticker', 'selten', 0, 'traumland', 1, null),
  ('hu-schlafbrille', 'hut', 'selten', 0, 'traumland', 1, null), ('ha-bettdecke', 'hals', 'selten', 0, 'traumland', 1, null),
  ('ti-hobbyschlafen', 'titel', 'selten', 0, 'traumland', 1, null), ('st-achtstunden', 'sticker', 'episch', 0, 'traumland', 1, null),
  ('st-netteralbtraum', 'sticker', 'episch', 0, 'traumland', 1, null), ('st-traumhaus', 'sticker', 'episch', 0, 'traumland', 1, null),
  ('st-traumwiedersehen', 'sticker', 'episch', 0, 'traumland', 1, null), ('de-lavendelkissen', 'design', 'episch', 0, 'traumland', 1, null),
  ('sp-traummochi', 'spruch', 'episch', 0, 'traumland', 1, null), ('ze-traumzeiger', 'zeiger', 'episch', 0, 'traumland', 1, null),
  ('fr-schaf38', 'freund', 'episch', 0, 'traumland', 1, null), ('ti-tagtraeumer', 'titel', 'episch', 0, 'traumland', 1, null),
  ('st-rekordschlaf', 'sticker', 'legendaer', 0, 'traumland', 1, null), ('st-wahrgeworden', 'sticker', 'legendaer', 0, 'traumland', 1, null),
  ('me-traeumerei', 'melodie', 'legendaer', 0, 'traumland', 1, null), ('ti-ausgeschlafen', 'titel', 'legendaer', 0, 'traumland', 1, null),
  ('st-bleibendertraum', 'sticker', 'mythisch', 0, 'traumland', 1, null), ('hi-einschlafschnuppen', 'himmel', 'mythisch', 0, 'traumland', 1, null),
  ('st-glockenkuh', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null), ('st-eingelaufeneschuhe', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null),
  ('st-gipfelbuch', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null), ('st-brotzeitbrett', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null),
  ('st-edelweiss', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null), ('st-zweistunden', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null),
  ('st-wanderstock', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null), ('st-proviant', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null),
  ('st-rucksackruecken', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null), ('st-kuhfladen', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null),
  ('st-jodler', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null), ('st-aussichtsbank', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null),
  ('st-mittelstation', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null), ('st-faltkarte', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null),
  ('st-wettersturz', 'sticker', 'gewoehnlich', 0, 'almhuette', 1, null), ('ti-seilbahnwandern', 'titel', 'gewoehnlich', 0, 'almhuette', 1, null),
  ('ti-ersterhuette', 'titel', 'gewoehnlich', 0, 'almhuette', 1, null), ('ti-duschjodler', 'titel', 'gewoehnlich', 0, 'almhuette', 1, null),
  ('kl-almglocke', 'klick', 'gewoehnlich', 0, 'almhuette', 1, null), ('st-kaiserschmarrn', 'sticker', 'ungewoehnlich', 0, 'almhuette', 1, null),
  ('st-huettenkueche', 'sticker', 'ungewoehnlich', 0, 'almhuette', 1, null), ('st-gaemse', 'sticker', 'ungewoehnlich', 0, 'almhuette', 1, null),
  ('st-almabtrieb', 'sticker', 'ungewoehnlich', 0, 'almhuette', 1, null), ('st-beleidigterkuckuck', 'sticker', 'ungewoehnlich', 0, 'almhuette', 1, null),
  ('st-alphorn', 'sticker', 'ungewoehnlich', 0, 'almhuette', 1, null), ('st-bergsee', 'sticker', 'ungewoehnlich', 0, 'almhuette', 1, null),
  ('st-steinmaennchen', 'sticker', 'ungewoehnlich', 0, 'almhuette', 1, null), ('st-almmilch', 'sticker', 'ungewoehnlich', 0, 'almhuette', 1, null),
  ('st-kachelofen', 'sticker', 'ungewoehnlich', 0, 'almhuette', 1, null), ('st-sommerski', 'sticker', 'ungewoehnlich', 0, 'almhuette', 1, null),
  ('fe-loden', 'fell', 'ungewoehnlich', 0, 'almhuette', 1, null), ('mu-alpenpanorama', 'muster', 'ungewoehnlich', 0, 'almhuette', 1, null),
  ('ef-almwiese', 'effekt', 'ungewoehnlich', 0, 'almhuette', 1, null), ('kl-echo', 'klick', 'ungewoehnlich', 0, 'almhuette', 1, null),
  ('ti-nurbrotzeit', 'titel', 'ungewoehnlich', 0, 'almhuette', 1, null), ('ti-ohneempfang', 'titel', 'ungewoehnlich', 0, 'almhuette', 1, null),
  ('st-gipfelsonne', 'sticker', 'selten', 0, 'almhuette', 1, null), ('st-alpengluehen', 'sticker', 'selten', 0, 'almhuette', 1, null),
  ('st-enzian', 'sticker', 'selten', 0, 'almhuette', 1, null), ('st-steinadler', 'sticker', 'selten', 0, 'almhuette', 1, null),
  ('st-bergkaese', 'sticker', 'selten', 0, 'almhuette', 1, null), ('st-huettenabend', 'sticker', 'selten', 0, 'almhuette', 1, null),
  ('st-wolkenmeer', 'sticker', 'selten', 0, 'almhuette', 1, null), ('st-bernhardiner', 'sticker', 'selten', 0, 'almhuette', 1, null),
  ('hu-schneehaube', 'hut', 'selten', 0, 'almhuette', 1, null), ('ha-kletterseil', 'hals', 'selten', 0, 'almhuette', 1, null),
  ('ti-nurbergauf', 'titel', 'selten', 0, 'almhuette', 1, null), ('st-gipfelstille', 'sticker', 'episch', 0, 'almhuette', 1, null),
  ('st-yetisommer', 'sticker', 'episch', 0, 'almhuette', 1, null), ('st-letztehuette', 'sticker', 'episch', 0, 'almhuette', 1, null),
  ('st-kantensteinbock', 'sticker', 'episch', 0, 'almhuette', 1, null), ('de-bergseeblau', 'design', 'episch', 0, 'almhuette', 1, null),
  ('sp-almmochi', 'spruch', 'episch', 0, 'almhuette', 1, null), ('ze-eispickel', 'zeiger', 'episch', 0, 'almhuette', 1, null),
  ('fr-vroni', 'freund', 'episch', 0, 'almhuette', 1, null), ('ti-huettenzauber', 'titel', 'episch', 0, 'almhuette', 1, null),
  ('st-alleinamgipfel', 'sticker', 'legendaer', 0, 'almhuette', 1, null), ('st-omavronislaib', 'sticker', 'legendaer', 0, 'almhuette', 1, null),
  ('me-moldau', 'melodie', 'legendaer', 0, 'almhuette', 1, null), ('ti-achttausender', 'titel', 'legendaer', 0, 'almhuette', 1, null),
  ('st-huettenmilchstrasse', 'sticker', 'mythisch', 0, 'almhuette', 1, null), ('fe-gipfelschnee', 'fell', 'mythisch', 0, 'almhuette', 1, null),
  ('st-cappuccino', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null), ('st-espresso', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null),
  ('st-nurkaennchen', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null), ('st-kuchenvitrine', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null),
  ('st-zuckertuetchen', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null), ('st-fensterbuero', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null),
  ('st-steckdosenplatz', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null), ('st-falschername', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null),
  ('st-hafermilch', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null), ('st-kaffeeloeffel', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null),
  ('st-trinkgeldglas', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null), ('st-nebentisch', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null),
  ('st-serviettenidee', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null), ('st-croissantkruemel', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null),
  ('st-holzstabzeitung', 'sticker', 'gewoehnlich', 0, 'cafe', 1, null), ('ti-aufeinenkaffee', 'titel', 'gewoehnlich', 0, 'cafe', 1, null),
  ('ti-milchbart', 'titel', 'gewoehnlich', 0, 'cafe', 1, null), ('ti-fuennefplatz', 'titel', 'gewoehnlich', 0, 'cafe', 1, null),
  ('kl-siebtraeger', 'klick', 'gewoehnlich', 0, 'cafe', 1, null), ('st-schaumschwan', 'sticker', 'ungewoehnlich', 0, 'cafe', 1, null),
  ('st-zweigabeln', 'sticker', 'ungewoehnlich', 0, 'cafe', 1, null), ('st-koffeinfrei', 'sticker', 'ungewoehnlich', 0, 'cafe', 1, null),
  ('st-barista', 'sticker', 'ungewoehnlich', 0, 'cafe', 1, null), ('st-katzencafe', 'sticker', 'ungewoehnlich', 0, 'cafe', 1, null),
  ('st-cafeschach', 'sticker', 'ungewoehnlich', 0, 'cafe', 1, null), ('st-handmuehle', 'sticker', 'ungewoehnlich', 0, 'cafe', 1, null),
  ('st-letzterkaesekuchen', 'sticker', 'ungewoehnlich', 0, 'cafe', 1, null), ('st-regentagfenster', 'sticker', 'ungewoehnlich', 0, 'cafe', 1, null),
  ('st-affogato', 'sticker', 'ungewoehnlich', 0, 'cafe', 1, null), ('st-erstesdate', 'sticker', 'ungewoehnlich', 0, 'cafe', 1, null),
  ('fe-cappuccino', 'fell', 'ungewoehnlich', 0, 'cafe', 1, null), ('mu-kaffeebohnen', 'muster', 'ungewoehnlich', 0, 'cafe', 1, null),
  ('hi-kaffeeduft', 'himmel', 'ungewoehnlich', 0, 'cafe', 1, null), ('kl-loeffelklirren', 'klick', 'ungewoehnlich', 0, 'cafe', 1, null),
  ('ti-koffeinanteil', 'titel', 'ungewoehnlich', 0, 'cafe', 1, null), ('ti-fenstergast', 'titel', 'ungewoehnlich', 0, 'cafe', 1, null),
  ('st-silberkaennchen', 'sticker', 'selten', 0, 'cafe', 1, null), ('st-kaffeehausmusik', 'sticker', 'selten', 0, 'cafe', 1, null),
  ('st-tortenstreit', 'sticker', 'selten', 0, 'cafe', 1, null), ('st-perfektebohne', 'sticker', 'selten', 0, 'cafe', 1, null),
  ('st-caferoman', 'sticker', 'selten', 0, 'cafe', 1, null), ('st-nachschlag', 'sticker', 'selten', 0, 'cafe', 1, null),
  ('st-sonntagsgeschirr', 'sticker', 'selten', 0, 'cafe', 1, null), ('st-gewuerzlatte', 'sticker', 'selten', 0, 'cafe', 1, null),
  ('hu-kaffeefilter', 'hut', 'selten', 0, 'cafe', 1, null), ('ha-baristaschuerze', 'hals', 'selten', 0, 'cafe', 1, null),
  ('ti-schaumschlaeger', 'titel', 'selten', 0, 'cafe', 1, null), ('st-perfektecrema', 'sticker', 'episch', 0, 'cafe', 1, null),
  ('st-kaffeeumvier', 'sticker', 'episch', 0, 'cafe', 1, null), ('st-spendierterkaffee', 'sticker', 'episch', 0, 'cafe', 1, null),
  ('st-tortenwagen', 'sticker', 'episch', 0, 'cafe', 1, null), ('de-milchkaffee', 'design', 'episch', 0, 'cafe', 1, null),
  ('sp-baristamochi', 'spruch', 'episch', 0, 'cafe', 1, null), ('ze-loeffelzeiger', 'zeiger', 'episch', 0, 'cafe', 1, null),
  ('fr-tassilo', 'freund', 'episch', 0, 'cafe', 1, null), ('ti-kaffeesatzleser', 'titel', 'episch', 0, 'cafe', 1, null),
  ('st-nieleertasse', 'sticker', 'legendaer', 0, 'cafe', 1, null), ('st-ersteskaffeehaus', 'sticker', 'legendaer', 0, 'cafe', 1, null),
  ('me-granvals', 'melodie', 'legendaer', 0, 'cafe', 1, null), ('ti-kaffeehauslegende', 'titel', 'legendaer', 0, 'cafe', 1, null),
  ('st-endlosernachmittag', 'sticker', 'mythisch', 0, 'cafe', 1, null), ('ef-schaumwoelkchen', 'effekt', 'mythisch', 0, 'cafe', 1, null),
  ('st-sandinschuhen', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null), ('st-oase', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null),
  ('st-wanderduene', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null), ('st-sonnenstich', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null),
  ('st-feldflasche', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null), ('st-wuestenskorpion', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null),
  ('st-wuestenfuchs', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null), ('st-kamelparkplatz', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null),
  ('st-tanzendeeidechse', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null), ('st-sandsturm', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null),
  ('st-minztee', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null), ('st-datteln', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null),
  ('st-wuestenzelt', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null), ('st-mistkaefer', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null),
  ('st-tankstelle412', 'sticker', 'gewoehnlich', 0, 'wueste', 1, null), ('ti-sandimgetriebe', 'titel', 'gewoehnlich', 0, 'wueste', 1, null),
  ('ti-karawanenende', 'titel', 'gewoehnlich', 0, 'wueste', 1, null), ('ti-trockenhumor', 'titel', 'gewoehnlich', 0, 'wueste', 1, null),
  ('kl-sandrieseln', 'klick', 'gewoehnlich', 0, 'wueste', 1, null), ('st-wuestenbus', 'sticker', 'ungewoehnlich', 0, 'wueste', 1, null),
  ('st-pyramide', 'sticker', 'ungewoehnlich', 0, 'wueste', 1, null), ('st-kamelgedaechtnis', 'sticker', 'ungewoehnlich', 0, 'wueste', 1, null),
  ('st-teppichflug', 'sticker', 'ungewoehnlich', 0, 'wueste', 1, null), ('st-basar', 'sticker', 'ungewoehnlich', 0, 'wueste', 1, null),
  ('st-wuestenrose', 'sticker', 'ungewoehnlich', 0, 'wueste', 1, null), ('st-wasserloch', 'sticker', 'ungewoehnlich', 0, 'wueste', 1, null),
  ('st-riesensanduhr', 'sticker', 'ungewoehnlich', 0, 'wueste', 1, null), ('st-wuestennacht', 'sticker', 'ungewoehnlich', 0, 'wueste', 1, null),
  ('st-springmaus', 'sticker', 'ungewoehnlich', 0, 'wueste', 1, null), ('st-sphinx', 'sticker', 'ungewoehnlich', 0, 'wueste', 1, null),
  ('fe-duenen', 'fell', 'ungewoehnlich', 0, 'wueste', 1, null), ('mu-karawanenzug', 'muster', 'ungewoehnlich', 0, 'wueste', 1, null),
  ('hi-sandwehen', 'himmel', 'ungewoehnlich', 0, 'wueste', 1, null), ('kl-kamelmurren', 'klick', 'ungewoehnlich', 0, 'wueste', 1, null),
  ('ti-fatamorgana', 'titel', 'ungewoehnlich', 0, 'wueste', 1, null), ('ti-kamelfluesterer', 'titel', 'ungewoehnlich', 0, 'wueste', 1, null),
  ('st-wuestensterne', 'sticker', 'selten', 0, 'wueste', 1, null), ('st-grabkammer', 'sticker', 'selten', 0, 'wueste', 1, null),
  ('st-wuestenbluete', 'sticker', 'selten', 0, 'wueste', 1, null), ('st-karawanserei', 'sticker', 'selten', 0, 'wueste', 1, null),
  ('st-salzsee', 'sticker', 'selten', 0, 'wueste', 1, null), ('st-weisseskamel', 'sticker', 'selten', 0, 'wueste', 1, null),
  ('st-dschinnprobezeit', 'sticker', 'selten', 0, 'wueste', 1, null), ('st-wuestenexpress', 'sticker', 'selten', 0, 'wueste', 1, null),
  ('hu-oasenhut', 'hut', 'selten', 0, 'wueste', 1, null), ('ha-pharaokragen', 'hals', 'selten', 0, 'wueste', 1, null),
  ('ti-bluehttrocken', 'titel', 'selten', 0, 'wueste', 1, null), ('st-echteoase', 'sticker', 'episch', 0, 'wueste', 1, null),
  ('st-letztertropfen', 'sticker', 'episch', 0, 'wueste', 1, null), ('st-singendeduene', 'sticker', 'episch', 0, 'wueste', 1, null),
  ('st-duenensonne', 'sticker', 'episch', 0, 'wueste', 1, null), ('de-wuestensand', 'design', 'episch', 0, 'wueste', 1, null),
  ('sp-wuestenmochi', 'spruch', 'episch', 0, 'wueste', 1, null), ('ze-sonnenzeiger', 'zeiger', 'episch', 0, 'wueste', 1, null),
  ('fr-katikaktus', 'freund', 'episch', 0, 'wueste', 1, null), ('ti-sandherrscher', 'titel', 'episch', 0, 'wueste', 1, null),
  ('st-versunkenestadt', 'sticker', 'legendaer', 0, 'wueste', 1, null), ('st-nacht1002', 'sticker', 'legendaer', 0, 'wueste', 1, null),
  ('me-kairo', 'melodie', 'legendaer', 0, 'wueste', 1, null), ('ti-karawanenlegende', 'titel', 'legendaer', 0, 'wueste', 1, null),
  ('st-wuestenquelle', 'sticker', 'mythisch', 0, 'wueste', 1, null), ('fe-skarabaeus', 'fell', 'mythisch', 0, 'wueste', 1, null),
  ('st-frackpinguin', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null), ('st-langeunterhose', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null),
  ('st-eisblumen', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null), ('st-eisscholle', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null),
  ('st-bauchrobbe', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null), ('st-eisangeln', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null),
  ('st-schlittenhund', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null), ('st-bartzapfen', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null),
  ('st-polarkakao', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null), ('st-thermometerende', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null),
  ('st-schneebrille', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null), ('st-erbsensuppe112', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null),
  ('st-polarfunk', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null), ('st-eisbohrkern', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null),
  ('st-polflagge', 'sticker', 'gewoehnlich', 0, 'polarstation', 1, null), ('ti-eingefroren', 'titel', 'gewoehnlich', 0, 'polarstation', 1, null),
  ('ti-fuenfteschicht', 'titel', 'gewoehnlich', 0, 'polarstation', 1, null), ('ti-kaltefuesse', 'titel', 'gewoehnlich', 0, 'polarstation', 1, null),
  ('kl-eisknacken', 'klick', 'gewoehnlich', 0, 'polarstation', 1, null), ('st-eisbaerbesuch', 'sticker', 'ungewoehnlich', 0, 'polarstation', 1, null),
  ('st-pinguinreihe', 'sticker', 'ungewoehnlich', 0, 'polarstation', 1, null),
  ('st-motorschlitten', 'sticker', 'ungewoehnlich', 0, 'polarstation', 1, null), ('st-iglu', 'sticker', 'ungewoehnlich', 0, 'polarstation', 1, null),
  ('st-mitternachtssonne', 'sticker', 'ungewoehnlich', 0, 'polarstation', 1, null),
  ('st-polarnacht', 'sticker', 'ungewoehnlich', 0, 'polarstation', 1, null), ('st-schneeeule', 'sticker', 'ungewoehnlich', 0, 'polarstation', 1, null),
  ('st-walross', 'sticker', 'ungewoehnlich', 0, 'polarstation', 1, null), ('st-versorgungsschiff', 'sticker', 'ungewoehnlich', 0, 'polarstation', 1, null),
  ('st-kuschelkolonie', 'sticker', 'ungewoehnlich', 0, 'polarstation', 1, null),
  ('st-wetterballon', 'sticker', 'ungewoehnlich', 0, 'polarstation', 1, null), ('fe-eisbaer', 'fell', 'ungewoehnlich', 0, 'polarstation', 1, null),
  ('mu-pinguinparade', 'muster', 'ungewoehnlich', 0, 'polarstation', 1, null), ('ef-atemwolke', 'effekt', 'ungewoehnlich', 0, 'polarstation', 1, null),
  ('kl-pinguinruf', 'klick', 'ungewoehnlich', 0, 'polarstation', 1, null), ('ti-ueberwinterung', 'titel', 'ungewoehnlich', 0, 'polarstation', 1, null),
  ('ti-pinguingang', 'titel', 'ungewoehnlich', 0, 'polarstation', 1, null), ('st-stationspolarlicht', 'sticker', 'selten', 0, 'polarstation', 1, null),
  ('st-stationsbibliothek', 'sticker', 'selten', 0, 'polarstation', 1, null), ('st-pinguinkueken', 'sticker', 'selten', 0, 'polarstation', 1, null),
  ('st-eishoehle', 'sticker', 'selten', 0, 'polarstation', 1, null), ('st-buckelwal', 'sticker', 'selten', 0, 'polarstation', 1, null),
  ('st-suedpolpost', 'sticker', 'selten', 0, 'polarstation', 1, null), ('st-expeditionstagebuch', 'sticker', 'selten', 0, 'polarstation', 1, null),
  ('st-eisskulptur', 'sticker', 'selten', 0, 'polarstation', 1, null), ('hu-pinguinhut', 'hut', 'selten', 0, 'polarstation', 1, null),
  ('ha-parkakragen', 'hals', 'selten', 0, 'polarstation', 1, null), ('ti-schmilzteis', 'titel', 'selten', 0, 'polarstation', 1, null),
  ('st-suedpolzufuss', 'sticker', 'episch', 0, 'polarstation', 1, null), ('st-antarktisstille', 'sticker', 'episch', 0, 'polarstation', 1, null),
  ('st-pinguinhochzeit', 'sticker', 'episch', 0, 'polarstation', 1, null), ('st-erstegurke', 'sticker', 'episch', 0, 'polarstation', 1, null),
  ('de-packeis', 'design', 'episch', 0, 'polarstation', 1, null), ('sp-polarmochi', 'spruch', 'episch', 0, 'polarstation', 1, null),
  ('ze-pinguinzeiger', 'zeiger', 'episch', 0, 'polarstation', 1, null), ('fr-rosalinde', 'freund', 'episch', 0, 'polarstation', 1, null),
  ('ti-kuehlregalpol', 'titel', 'episch', 0, 'polarstation', 1, null), ('st-verschollenesschiff', 'sticker', 'legendaer', 0, 'polarstation', 1, null),
  ('st-schneemann1911', 'sticker', 'legendaer', 0, 'polarstation', 1, null), ('me-midwinter', 'melodie', 'legendaer', 0, 'polarstation', 1, null),
  ('ti-ewigeseis', 'titel', 'legendaer', 0, 'polarstation', 1, null), ('st-polarkrone', 'sticker', 'mythisch', 0, 'polarstation', 1, null),
  ('hi-suedlicht', 'himmel', 'mythisch', 0, 'polarstation', 1, null), ('st-pfandtasse', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-schokofruechte', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-zukleinesbroetchen', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-maronen', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null), ('st-holzbude', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-schupfnudeln', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null), ('st-strohstern', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-kerzenpyramide', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-raeuchermaennchen', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-bimmelbahn', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null), ('st-kinderpunsch', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-lichterkettenknoten', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-reibekuchen', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-holzeisenbahn', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-kaltezehen', 'sticker', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null), ('ti-innengluehend', 'titel', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('ti-budenbummel', 'titel', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null), ('ti-pfandtassen', 'titel', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('kl-nussknacken', 'klick', 'gewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-weihnachtskarussell', 'sticker', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-christstollen', 'sticker', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-posaunenchor', 'sticker', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-eisstock', 'sticker', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-baumspitzenengel', 'sticker', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-krippenschaf', 'sticker', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-crepesstand', 'sticker', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-rathauseisbahn', 'sticker', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-muetzenstand', 'sticker', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-zuckerstangenglas', 'sticker', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('st-kutschfahrt', 'sticker', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null), ('fe-zimtstern', 'fell', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('mu-christbaumkugeln', 'muster', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('hi-adventslichter', 'himmel', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('kl-kugelzerbricht', 'klick', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('ti-christkindvertretung', 'titel', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null),
  ('ti-mehrlametta', 'titel', 'ungewoehnlich', 0, 'weihnachtsmarkt', 1, null), ('st-marktschneekugel', 'sticker', 'selten', 0, 'weihnachtsmarkt', 1, null),
  ('st-engelschor', 'sticker', 'selten', 0, 'weihnachtsmarkt', 1, null), ('st-mundgeblasen', 'sticker', 'selten', 0, 'weihnachtsmarkt', 1, null),
  ('st-erstermarktschnee', 'sticker', 'selten', 0, 'weihnachtsmarkt', 1, null), ('st-weihnachtsstern', 'sticker', 'selten', 0, 'weihnachtsmarkt', 1, null),
  ('st-schnitzkunst', 'sticker', 'selten', 0, 'weihnachtsmarkt', 1, null), ('st-wunschzettelkasten', 'sticker', 'selten', 0, 'weihnachtsmarkt', 1, null),
  ('st-letztebude', 'sticker', 'selten', 0, 'weihnachtsmarkt', 1, null), ('hu-pyramidenhut', 'hut', 'selten', 0, 'weihnachtsmarkt', 1, null),
  ('ha-lichterkette', 'hals', 'selten', 0, 'weihnachtsmarkt', 1, null), ('ti-baumspitze', 'titel', 'selten', 0, 'weihnachtsmarkt', 1, null),
  ('st-freierstehtisch', 'sticker', 'episch', 0, 'weihnachtsmarkt', 1, null), ('st-rotewangen', 'sticker', 'episch', 0, 'weihnachtsmarkt', 1, null),
  ('st-marktnachschluss', 'sticker', 'episch', 0, 'weihnachtsmarkt', 1, null),
  ('st-weihnachtsfrieden', 'sticker', 'episch', 0, 'weihnachtsmarkt', 1, null), ('de-zimtundnelke', 'design', 'episch', 0, 'weihnachtsmarkt', 1, null),
  ('sp-budenmochi', 'spruch', 'episch', 0, 'weihnachtsmarkt', 1, null), ('ze-kerzenzeiger', 'zeiger', 'episch', 0, 'weihnachtsmarkt', 1, null),
  ('fr-lebkuchenlasse', 'freund', 'episch', 0, 'weihnachtsmarkt', 1, null), ('ti-geschenkeimseptember', 'titel', 'episch', 0, 'weihnachtsmarkt', 1, null),
  ('st-allerersterweihnachtsmarkt', 'sticker', 'legendaer', 0, 'weihnachtsmarkt', 1, null),
  ('st-viertekerze', 'sticker', 'legendaer', 0, 'weihnachtsmarkt', 1, null), ('me-deckthehalls', 'melodie', 'legendaer', 0, 'weihnachtsmarkt', 1, null),
  ('ti-weihnachtswunder', 'titel', 'legendaer', 0, 'weihnachtsmarkt', 1, null), ('st-marktstern', 'sticker', 'mythisch', 0, 'weihnachtsmarkt', 1, null),
  ('fe-lichterglanz', 'fell', 'mythisch', 0, 'weihnachtsmarkt', 1, null), ('st-bauzaunloch', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-betonkaffee', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null), ('st-helmpflicht', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-kleinerbagger', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null), ('st-kieshaufen', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-baupause', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null), ('st-bauradio', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-wasserwaage', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null), ('st-bauplan', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-presslufthammer', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-mobilesklo', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null), ('st-zementsack', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-baugrubensee', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null), ('st-einbetoniert', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-krummernagel', 'sticker', 'gewoehnlich', 0, 'grossbaustelle', 1, null), ('ti-augenmass', 'titel', 'gewoehnlich', 0, 'grossbaustelle', 1, null),
  ('ti-bauzaunleitung', 'titel', 'gewoehnlich', 0, 'grossbaustelle', 1, null), ('ti-drittepause', 'titel', 'gewoehnlich', 0, 'grossbaustelle', 1, null),
  ('kl-presslufthammer', 'klick', 'gewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-rueckwaertslaster', 'sticker', 'ungewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-geruest', 'sticker', 'ungewoehnlich', 0, 'grossbaustelle', 1, null), ('st-bauverzug', 'sticker', 'ungewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-eimerkette', 'sticker', 'ungewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-abrissbirne', 'sticker', 'ungewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-grundstein', 'sticker', 'ungewoehnlich', 0, 'grossbaustelle', 1, null), ('st-badebagger', 'sticker', 'ungewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-polier', 'sticker', 'ungewoehnlich', 0, 'grossbaustelle', 1, null), ('st-krankabine', 'sticker', 'ungewoehnlich', 0, 'grossbaustelle', 1, null),
  ('st-schiefefliese', 'sticker', 'ungewoehnlich', 0, 'grossbaustelle', 1, null), ('st-baumaus', 'sticker', 'ungewoehnlich', 0, 'grossbaustelle', 1, null),
  ('fe-rohbau', 'fell', 'ungewoehnlich', 0, 'grossbaustelle', 1, null), ('mu-baumaschinen', 'muster', 'ungewoehnlich', 0, 'grossbaustelle', 1, null),
  ('ef-baustaub', 'effekt', 'ungewoehnlich', 0, 'grossbaustelle', 1, null), ('kl-mauerkelle', 'klick', 'ungewoehnlich', 0, 'grossbaustelle', 1, null),
  ('ti-frischgestrichen', 'titel', 'ungewoehnlich', 0, 'grossbaustelle', 1, null),
  ('ti-hochhinaus', 'titel', 'ungewoehnlich', 0, 'grossbaustelle', 1, null), ('st-richtkranz', 'sticker', 'selten', 0, 'grossbaustelle', 1, null),
  ('st-fundamentmuenze', 'sticker', 'selten', 0, 'grossbaustelle', 1, null), ('st-feldhamster', 'sticker', 'selten', 0, 'grossbaustelle', 1, null),
  ('st-goldenekelle', 'sticker', 'selten', 0, 'grossbaustelle', 1, null), ('st-baugenehmigung', 'sticker', 'selten', 0, 'grossbaustelle', 1, null),
  ('st-nachtbaustelle', 'sticker', 'selten', 0, 'grossbaustelle', 1, null), ('st-statik', 'sticker', 'selten', 0, 'grossbaustelle', 1, null),
  ('st-stahltraegerpause', 'sticker', 'selten', 0, 'grossbaustelle', 1, null), ('hu-kranhut', 'hut', 'selten', 0, 'grossbaustelle', 1, null),
  ('ha-absperrbandschal', 'hals', 'selten', 0, 'grossbaustelle', 1, null), ('ti-eigenegefahr', 'titel', 'selten', 0, 'grossbaustelle', 1, null),
  ('st-rechterwinkel', 'sticker', 'episch', 0, 'grossbaustelle', 1, null), ('st-vordemtermin', 'sticker', 'episch', 0, 'grossbaustelle', 1, null),
  ('st-unterbudget', 'sticker', 'episch', 0, 'grossbaustelle', 1, null), ('st-kranballett', 'sticker', 'episch', 0, 'grossbaustelle', 1, null),
  ('de-sichtbeton', 'design', 'episch', 0, 'grossbaustelle', 1, null), ('sp-baumochi', 'spruch', 'episch', 0, 'grossbaustelle', 1, null),
  ('ze-baggerarm', 'zeiger', 'episch', 0, 'grossbaustelle', 1, null), ('fr-zementine', 'freund', 'episch', 0, 'grossbaustelle', 1, null),
  ('ti-grundsteinleger', 'titel', 'episch', 0, 'grossbaustelle', 1, null), ('st-fertigerflughafen', 'sticker', 'legendaer', 0, 'grossbaustelle', 1, null),
  ('st-neunhundertetagen', 'sticker', 'legendaer', 0, 'grossbaustelle', 1, null), ('me-thisoldman', 'melodie', 'legendaer', 0, 'grossbaustelle', 1, null),
  ('ti-baumeister', 'titel', 'legendaer', 0, 'grossbaustelle', 1, null), ('st-letztebaustelle', 'sticker', 'mythisch', 0, 'grossbaustelle', 1, null),
  ('ef-allesfertig', 'effekt', 'mythisch', 0, 'grossbaustelle', 1, null), ('st-reistuete', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null),
  ('st-sitzordnung', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null), ('st-platzkaertchen', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null),
  ('st-ringevergessen', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null), ('st-straussfang', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null),
  ('st-halbekrawatte', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null), ('st-hochzeitsschuhe', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null),
  ('st-scheppernddosen', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null), ('st-freudentraenen', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null),
  ('st-dankeskarten', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null), ('st-drittertoaster', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null),
  ('st-blumenkind', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null), ('st-hochzeitsband', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null),
  ('st-konfettiueberall', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null), ('st-fotobox', 'sticker', 'gewoehnlich', 0, 'hochzeit', 1, null),
  ('ti-wegendertorte', 'titel', 'gewoehnlich', 0, 'hochzeit', 1, null), ('ti-straussfaenger', 'titel', 'gewoehnlich', 0, 'hochzeit', 1, null),
  ('ti-einmarschweinen', 'titel', 'gewoehnlich', 0, 'hochzeit', 1, null), ('kl-jawort', 'klick', 'gewoehnlich', 0, 'hochzeit', 1, null),
  ('st-etwasblaues', 'sticker', 'ungewoehnlich', 0, 'hochzeit', 1, null), ('st-brautentfuehrung', 'sticker', 'ungewoehnlich', 0, 'hochzeit', 1, null),
  ('st-omasrede', 'sticker', 'ungewoehnlich', 0, 'hochzeit', 1, null), ('st-ehevertrag', 'sticker', 'ungewoehnlich', 0, 'hochzeit', 1, null),
  ('st-erstertanz', 'sticker', 'ungewoehnlich', 0, 'hochzeit', 1, null), ('st-hochzeitstauben', 'sticker', 'ungewoehnlich', 0, 'hochzeit', 1, null),
  ('st-standesamt', 'sticker', 'ungewoehnlich', 0, 'hochzeit', 1, null), ('st-polonaise', 'sticker', 'ungewoehnlich', 0, 'hochzeit', 1, null),
  ('st-mitternachtssuppe', 'sticker', 'ungewoehnlich', 0, 'hochzeit', 1, null), ('st-geldschwein', 'sticker', 'ungewoehnlich', 0, 'hochzeit', 1, null),
  ('st-trauzeugenpanik', 'sticker', 'ungewoehnlich', 0, 'hochzeit', 1, null), ('fe-spitze', 'fell', 'ungewoehnlich', 0, 'hochzeit', 1, null),
  ('mu-ringeundherzen', 'muster', 'ungewoehnlich', 0, 'hochzeit', 1, null), ('hi-reisregen', 'himmel', 'ungewoehnlich', 0, 'hochzeit', 1, null),
  ('kl-glasklopfen', 'klick', 'ungewoehnlich', 0, 'hochzeit', 1, null), ('ti-trauzeuge', 'titel', 'ungewoehnlich', 0, 'hochzeit', 1, null),
  ('ti-tischsieben', 'titel', 'ungewoehnlich', 0, 'hochzeit', 1, null), ('st-goldenehochzeit', 'sticker', 'selten', 0, 'hochzeit', 1, null),
  ('st-burgtrauung', 'sticker', 'selten', 0, 'hochzeit', 1, null), ('st-heimlichehochzeit', 'sticker', 'selten', 0, 'hochzeit', 1, null),
  ('st-liebesschloss', 'sticker', 'selten', 0, 'hochzeit', 1, null), ('st-hochzeitsmandeln', 'sticker', 'selten', 0, 'hochzeit', 1, null),
  ('st-hochzeitsoldtimer', 'sticker', 'selten', 0, 'hochzeit', 1, null), ('st-tortenfiguren', 'sticker', 'selten', 0, 'hochzeit', 1, null),
  ('st-hochzeitstag', 'sticker', 'selten', 0, 'hochzeit', 1, null), ('hu-brautschleier', 'hut', 'selten', 0, 'hochzeit', 1, null),
  ('ha-ringkissen', 'hals', 'selten', 0, 'hochzeit', 1, null), ('ti-traumpaarsofa', 'titel', 'selten', 0, 'hochzeit', 1, null),
  ('st-leisesja', 'sticker', 'episch', 0, 'hochzeit', 1, null), ('st-regenhochzeit', 'sticker', 'episch', 0, 'hochzeit', 1, null),
  ('st-allerletzteslied', 'sticker', 'episch', 0, 'hochzeit', 1, null), ('st-einundsechzig', 'sticker', 'episch', 0, 'hochzeit', 1, null),
  ('de-champagnerrose', 'design', 'episch', 0, 'hochzeit', 1, null), ('sp-hochzeitsmochi', 'spruch', 'episch', 0, 'hochzeit', 1, null),
  ('ze-amorzeiger', 'zeiger', 'episch', 0, 'hochzeit', 1, null), ('fr-torbentorte', 'freund', 'episch', 0, 'hochzeit', 1, null),
  ('ti-buffetscheidet', 'titel', 'episch', 0, 'hochzeit', 1, null), ('st-diamantenehochzeit', 'sticker', 'legendaer', 0, 'hochzeit', 1, null),
  ('st-derantrag', 'sticker', 'legendaer', 0, 'hochzeit', 1, null), ('me-bacheinzug', 'melodie', 'legendaer', 0, 'hochzeit', 1, null),
  ('ti-ueberalleingeladen', 'titel', 'legendaer', 0, 'hochzeit', 1, null), ('st-zweizahnbuersten', 'sticker', 'mythisch', 0, 'hochzeit', 1, null),
  ('ef-rosenblaetter', 'effekt', 'mythisch', 0, 'hochzeit', 1, null), ('st-rutschstange', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null),
  ('st-schlauchsalat', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null), ('st-stiefelhose', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null),
  ('st-drehleiter', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null), ('st-verbranntepizza', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null),
  ('st-papierkorbbrand', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null), ('st-fehlalarm', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null),
  ('st-hydrant', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null), ('st-batterieschwach', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null),
  ('st-grillunfall', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null), ('st-loescheimer', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null),
  ('st-feuerwehrfest', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null), ('st-jugendfeuerwehr', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null),
  ('st-kohlewurst', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null), ('st-wespennest', 'sticker', 'gewoehnlich', 0, 'feuerwache', 1, null),
  ('ti-flammendeplaedoyers', 'titel', 'gewoehnlich', 0, 'feuerwache', 1, null), ('ti-durstloescher', 'titel', 'gewoehnlich', 0, 'feuerwache', 1, null),
  ('ti-stangenrutscher', 'titel', 'gewoehnlich', 0, 'feuerwache', 1, null), ('kl-wassermarsch', 'klick', 'gewoehnlich', 0, 'feuerwache', 1, null),
  ('st-sprungtuch', 'sticker', 'ungewoehnlich', 0, 'feuerwache', 1, null), ('st-leiterblick', 'sticker', 'ungewoehnlich', 0, 'feuerwache', 1, null),
  ('st-oelspur', 'sticker', 'ungewoehnlich', 0, 'feuerwache', 1, null), ('st-feuerwehrhund', 'sticker', 'ungewoehnlich', 0, 'feuerwache', 1, null),
  ('st-vollerkeller', 'sticker', 'ungewoehnlich', 0, 'feuerwache', 1, null), ('st-atemschutz', 'sticker', 'ungewoehnlich', 0, 'feuerwache', 1, null),
  ('st-notruf112', 'sticker', 'ungewoehnlich', 0, 'feuerwache', 1, null), ('st-brandschutztuer', 'sticker', 'ungewoehnlich', 0, 'feuerwache', 1, null),
  ('st-kopfimgelaender', 'sticker', 'ungewoehnlich', 0, 'feuerwache', 1, null), ('st-loeschzug', 'sticker', 'ungewoehnlich', 0, 'feuerwache', 1, null),
  ('st-sandsaecke', 'sticker', 'ungewoehnlich', 0, 'feuerwache', 1, null), ('fe-dalmatiner', 'fell', 'ungewoehnlich', 0, 'feuerwache', 1, null),
  ('mu-loeschtrupp', 'muster', 'ungewoehnlich', 0, 'feuerwache', 1, null), ('ef-loeschwasser', 'effekt', 'ungewoehnlich', 0, 'feuerwache', 1, null),
  ('kl-feuerglocke', 'klick', 'ungewoehnlich', 0, 'feuerwache', 1, null), ('ti-brenntkontrolliert', 'titel', 'ungewoehnlich', 0, 'feuerwache', 1, null),
  ('ti-leiterhalter', 'titel', 'ungewoehnlich', 0, 'feuerwache', 1, null), ('st-goldhelm', 'sticker', 'selten', 0, 'feuerwache', 1, null),
  ('st-pferdespritze', 'sticker', 'selten', 0, 'feuerwache', 1, null), ('st-loeschdrache', 'sticker', 'selten', 0, 'feuerwache', 1, null),
  ('st-geretteterteddy', 'sticker', 'selten', 0, 'feuerwache', 1, null), ('st-brandmauer', 'sticker', 'selten', 0, 'feuerwache', 1, null),
  ('st-dankebild', 'sticker', 'selten', 0, 'feuerwache', 1, null), ('st-wacheneintopf', 'sticker', 'selten', 0, 'feuerwache', 1, null),
  ('st-neuntemalgerettet', 'sticker', 'selten', 0, 'feuerwache', 1, null), ('hu-feuerwehrhelm', 'hut', 'selten', 0, 'feuerwache', 1, null),
  ('ha-loeschschlauch', 'hals', 'selten', 0, 'feuerwache', 1, null), ('ti-crohrleitung', 'titel', 'selten', 0, 'feuerwache', 1, null),
  ('st-allewohlauf', 'sticker', 'episch', 0, 'feuerwache', 1, null), ('st-gefallenerstern', 'sticker', 'episch', 0, 'feuerwache', 1, null),
  ('st-feuerundwasser', 'sticker', 'episch', 0, 'feuerwache', 1, null), ('st-ruhigenacht', 'sticker', 'episch', 0, 'feuerwache', 1, null),
  ('de-feuerwehrrot', 'design', 'episch', 0, 'feuerwache', 1, null), ('sp-loeschmochi', 'spruch', 'episch', 0, 'feuerwache', 1, null),
  ('ze-strahlrohr', 'zeiger', 'episch', 0, 'feuerwache', 1, null), ('fr-heidrun', 'freund', 'episch', 0, 'feuerwache', 1, null),
  ('ti-feuerfest', 'titel', 'episch', 0, 'feuerwache', 1, null), ('st-gluehbirne1901', 'sticker', 'legendaer', 0, 'feuerwache', 1, null),
  ('st-gruennachbrand', 'sticker', 'legendaer', 0, 'feuerwache', 1, null), ('me-londonsburning', 'melodie', 'legendaer', 0, 'feuerwache', 1, null),
  ('ti-feuerundflamme', 'titel', 'legendaer', 0, 'feuerwache', 1, null), ('st-phoenixwache', 'sticker', 'mythisch', 0, 'feuerwache', 1, null),
  ('fe-glut', 'fell', 'mythisch', 0, 'feuerwache', 1, null), ('st-pixelhaustier', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null),
  ('st-gebranntecd', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null), ('st-cdspieler', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null),
  ('st-bauchtasche', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null), ('st-telefonkarte', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null),
  ('st-festnetzbesetzt', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null), ('st-schlaghose', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null),
  ('st-klebetattoo', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null), ('st-halfpipe', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null),
  ('st-plateauschuhe', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null), ('st-poesiealbum', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null),
  ('st-unterderdecke', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null), ('st-doppeltessammelbild', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null),
  ('st-blauerlidschatten', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null), ('st-haargel', 'sticker', 'gewoehnlich', 0, 'neunziger', 1, null),
  ('ti-neunzigerkind', 'titel', 'gewoehnlich', 0, 'neunziger', 1, null), ('ti-telefonmitkabel', 'titel', 'gewoehnlich', 0, 'neunziger', 1, null),
  ('ti-vollkrass', 'titel', 'gewoehnlich', 0, 'neunziger', 1, null), ('kl-kassetteeinlegen', 'klick', 'gewoehnlich', 0, 'neunziger', 1, null),
  ('st-bandsalat', 'sticker', 'ungewoehnlich', 0, 'neunziger', 1, null), ('st-internetodertelefon', 'sticker', 'ungewoehnlich', 0, 'neunziger', 1, null),
  ('st-hundertsechzig', 'sticker', 'ungewoehnlich', 0, 'neunziger', 1, null), ('st-inlineskates', 'sticker', 'ungewoehnlich', 0, 'neunziger', 1, null),
  ('st-technoumzug', 'sticker', 'ungewoehnlich', 0, 'neunziger', 1, null), ('st-radiomitschnitt', 'sticker', 'ungewoehnlich', 0, 'neunziger', 1, null),
  ('st-kellerlan', 'sticker', 'ungewoehnlich', 0, 'neunziger', 1, null), ('st-boygroup', 'sticker', 'ungewoehnlich', 0, 'neunziger', 1, null),
  ('st-computerraum', 'sticker', 'ungewoehnlich', 0, 'neunziger', 1, null), ('st-jahr2000', 'sticker', 'ungewoehnlich', 0, 'neunziger', 1, null),
  ('st-videoabend', 'sticker', 'ungewoehnlich', 0, 'neunziger', 1, null), ('fe-batik', 'fell', 'ungewoehnlich', 0, 'neunziger', 1, null),
  ('mu-trainingsanzug', 'muster', 'ungewoehnlich', 0, 'neunziger', 1, null), ('hi-emoticons', 'himmel', 'ungewoehnlich', 0, 'neunziger', 1, null),
  ('kl-neuesms', 'klick', 'ungewoehnlich', 0, 'neunziger', 1, null), ('ti-sprungschutz', 'titel', 'ungewoehnlich', 0, 'neunziger', 1, null),
  ('ti-legauf', 'titel', 'ungewoehnlich', 0, 'neunziger', 1, null), ('st-lavalampe', 'sticker', 'selten', 0, 'neunziger', 1, null),
  ('st-sprechendespluesch', 'sticker', 'selten', 0, 'neunziger', 1, null), ('st-duftsticker', 'sticker', 'selten', 0, 'neunziger', 1, null),
  ('st-familienrechner', 'sticker', 'selten', 0, 'neunziger', 1, null), ('st-leuchtsterne', 'sticker', 'selten', 0, 'neunziger', 1, null),
  ('st-schnapparmband', 'sticker', 'selten', 0, 'neunziger', 1, null), ('st-einwegkamera', 'sticker', 'selten', 0, 'neunziger', 1, null),
  ('st-letzterpfennig', 'sticker', 'selten', 0, 'neunziger', 1, null), ('hu-schmetterlingsspangen', 'hut', 'selten', 0, 'neunziger', 1, null),
  ('ha-tattookette', 'hals', 'selten', 0, 'neunziger', 1, null), ('ti-frueherlauter', 'titel', 'selten', 0, 'neunziger', 1, null),
  ('st-perfektermix', 'sticker', 'episch', 0, 'neunziger', 1, null), ('st-laengstersommer', 'sticker', 'episch', 0, 'neunziger', 1, null),
  ('st-geheimerhandschlag', 'sticker', 'episch', 0, 'neunziger', 1, null), ('st-zettelchen', 'sticker', 'episch', 0, 'neunziger', 1, null),
  ('de-ballonseide', 'design', 'episch', 0, 'neunziger', 1, null), ('sp-retromochi', 'spruch', 'episch', 0, 'neunziger', 1, null),
  ('ze-joystick', 'zeiger', 'episch', 0, 'neunziger', 1, null), ('fr-karlakassette', 'freund', 'episch', 0, 'neunziger', 1, null),
  ('ti-mixtapemeister', 'titel', 'episch', 0, 'neunziger', 1, null), ('st-verlorenesreferat', 'sticker', 'legendaer', 0, 'neunziger', 1, null),
  ('st-haustier30', 'sticker', 'legendaer', 0, 'neunziger', 1, null), ('me-eurodance', 'melodie', 'legendaer', 0, 'neunziger', 1, null),
  ('ti-zeitkapsel', 'titel', 'legendaer', 0, 'neunziger', 1, null), ('st-zurueckspultaste', 'sticker', 'mythisch', 0, 'neunziger', 1, null),
  ('ef-formen1993', 'effekt', 'mythisch', 0, 'neunziger', 1, null), ('st-nurdiespitzen', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null),
  ('st-klatschheft', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null), ('st-foehnstufedrei', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null),
  ('st-nackenbecken', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null), ('st-spiegelhinten', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null),
  ('st-haareaufdemboden', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null), ('st-blaueswasser', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null),
  ('st-lockenstab', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null),
  ('st-selbstgeschnittenerpony', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null),
  ('st-haarspray', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null), ('st-schneideumhang', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null),
  ('st-salonkaffee', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null), ('st-folienkopf', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null),
  ('st-autostuhl', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null), ('st-haarimauge', 'sticker', 'gewoehnlich', 0, 'friseursalon', 1, null),
  ('ti-frisurmitwillen', 'titel', 'gewoehnlich', 0, 'friseursalon', 1, null), ('ti-soaufgestanden', 'titel', 'gewoehnlich', 0, 'friseursalon', 1, null),
  ('ti-haarspalter', 'titel', 'gewoehnlich', 0, 'friseursalon', 1, null), ('kl-schnippschnapp', 'klick', 'gewoehnlich', 0, 'friseursalon', 1, null),
  ('st-waschbeckensmalltalk', 'sticker', 'ungewoehnlich', 0, 'friseursalon', 1, null),
  ('st-typberatung', 'sticker', 'ungewoehnlich', 0, 'friseursalon', 1, null), ('st-uebungskopf', 'sticker', 'ungewoehnlich', 0, 'friseursalon', 1, null),
  ('st-bartmillimeter', 'sticker', 'ungewoehnlich', 0, 'friseursalon', 1, null),
  ('st-trockenhaube', 'sticker', 'ungewoehnlich', 0, 'friseursalon', 1, null), ('st-gruenstich', 'sticker', 'ungewoehnlich', 0, 'friseursalon', 1, null),
  ('st-vokuhila', 'sticker', 'ungewoehnlich', 0, 'friseursalon', 1, null), ('st-glatze', 'sticker', 'ungewoehnlich', 0, 'friseursalon', 1, null),
  ('st-hundesalon', 'sticker', 'ungewoehnlich', 0, 'friseursalon', 1, null),
  ('st-terminverwechselt', 'sticker', 'ungewoehnlich', 0, 'friseursalon', 1, null),
  ('st-letzteshaargummi', 'sticker', 'ungewoehnlich', 0, 'friseursalon', 1, null), ('fe-straehnchen', 'fell', 'ungewoehnlich', 0, 'friseursalon', 1, null),
  ('mu-friseurbedarf', 'muster', 'ungewoehnlich', 0, 'friseursalon', 1, null),
  ('ef-haarspraywolke', 'effekt', 'ungewoehnlich', 0, 'friseursalon', 1, null), ('kl-foehnen', 'klick', 'ungewoehnlich', 0, 'friseursalon', 1, null),
  ('ti-frisursitzt', 'titel', 'ungewoehnlich', 0, 'friseursalon', 1, null), ('ti-ponyreue', 'titel', 'ungewoehnlich', 0, 'friseursalon', 1, null),
  ('st-barbershopquartett', 'sticker', 'selten', 0, 'friseursalon', 1, null), ('st-goldeneschere', 'sticker', 'selten', 0, 'friseursalon', 1, null),
  ('st-turmfrisur1780', 'sticker', 'selten', 0, 'friseursalon', 1, null), ('st-drehsaeule', 'sticker', 'selten', 0, 'friseursalon', 1, null),
  ('st-regenbogenhaare', 'sticker', 'selten', 0, 'friseursalon', 1, null), ('st-dieeinelocke', 'sticker', 'selten', 0, 'friseursalon', 1, null),
  ('st-superzopf', 'sticker', 'selten', 0, 'friseursalon', 1, null), ('st-bartweltmeister', 'sticker', 'selten', 0, 'friseursalon', 1, null),
  ('hu-hochsteckfrisur', 'hut', 'selten', 0, 'friseursalon', 1, null), ('ha-friseurumhang', 'hals', 'selten', 0, 'friseursalon', 1, null),
  ('ti-spitzenmaessig', 'titel', 'selten', 0, 'friseursalon', 1, null), ('st-perfekterschnitt', 'sticker', 'episch', 0, 'friseursalon', 1, null),
  ('st-wieaufdemfoto', 'sticker', 'episch', 0, 'friseursalon', 1, null), ('st-kopfmassage', 'sticker', 'episch', 0, 'friseursalon', 1, null),
  ('st-mochisersterschnitt', 'sticker', 'episch', 0, 'friseursalon', 1, null), ('de-friseursaeule', 'design', 'episch', 0, 'friseursalon', 1, null),
  ('sp-friseurmochi', 'spruch', 'episch', 0, 'friseursalon', 1, null), ('ze-scherenzeiger', 'zeiger', 'episch', 0, 'friseursalon', 1, null),
  ('fr-fredfoehn', 'freund', 'episch', 0, 'friseursalon', 1, null), ('ti-haarscharf', 'titel', 'episch', 0, 'friseursalon', 1, null),
  ('st-offenersalon', 'sticker', 'legendaer', 0, 'friseursalon', 1, null), ('st-locke1799', 'sticker', 'legendaer', 0, 'friseursalon', 1, null),
  ('me-shaveandahaircut', 'melodie', 'legendaer', 0, 'friseursalon', 1, null), ('ti-haarpracht', 'titel', 'legendaer', 0, 'friseursalon', 1, null),
  ('st-jedeshaarsass', 'sticker', 'mythisch', 0, 'friseursalon', 1, null), ('fe-seidenglanz', 'fell', 'mythisch', 0, 'friseursalon', 1, null),
  ('st-sauerteiggerda', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null), ('st-mehlwolke', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null),
  ('st-nudelholz', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null), ('st-halbdrei', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null),
  ('st-laugenbrezel', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null), ('st-brotkanten', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null),
  ('st-schokohoernchen', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null), ('st-broetchentuete', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null),
  ('st-backhandschuh', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null), ('st-streuselkuchen', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null),
  ('st-rosinenbroetchen', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null), ('st-hefewuerfel', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null),
  ('st-brotvongestern', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null), ('st-stammspatz', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null),
  ('st-geschnittenodernicht', 'sticker', 'gewoehnlich', 0, 'backstube', 1, null), ('ti-kleinebroetchen', 'titel', 'gewoehnlich', 0, 'backstube', 1, null),
  ('ti-mehlimgesicht', 'titel', 'gewoehnlich', 0, 'backstube', 1, null), ('ti-kantenjaeger', 'titel', 'gewoehnlich', 0, 'backstube', 1, null),
  ('kl-kruste', 'klick', 'gewoehnlich', 0, 'backstube', 1, null), ('st-teigruhe', 'sticker', 'ungewoehnlich', 0, 'backstube', 1, null),
  ('st-riesenbrezel', 'sticker', 'ungewoehnlich', 0, 'backstube', 1, null), ('st-plunderstueck', 'sticker', 'ungewoehnlich', 0, 'backstube', 1, null),
  ('st-zuckergussunfall', 'sticker', 'ungewoehnlich', 0, 'backstube', 1, null), ('st-mohnschnecke', 'sticker', 'ungewoehnlich', 0, 'backstube', 1, null),
  ('st-baeckerdutzend', 'sticker', 'ungewoehnlich', 0, 'backstube', 1, null), ('st-krapfenstreit', 'sticker', 'ungewoehnlich', 0, 'backstube', 1, null),
  ('st-holzofen', 'sticker', 'ungewoehnlich', 0, 'backstube', 1, null), ('st-mehlsack', 'sticker', 'ungewoehnlich', 0, 'backstube', 1, null),
  ('st-brotduft', 'sticker', 'ungewoehnlich', 0, 'backstube', 1, null), ('st-teigschaber', 'sticker', 'ungewoehnlich', 0, 'backstube', 1, null),
  ('fe-bauernbrot', 'fell', 'ungewoehnlich', 0, 'backstube', 1, null), ('mu-backwaren', 'muster', 'ungewoehnlich', 0, 'backstube', 1, null),
  ('ef-mehlstaub', 'effekt', 'ungewoehnlich', 0, 'backstube', 1, null), ('kl-teigklatschen', 'klick', 'ungewoehnlich', 0, 'backstube', 1, null),
  ('ti-halbdreiaufsteher', 'titel', 'ungewoehnlich', 0, 'backstube', 1, null), ('ti-sauerteigeltern', 'titel', 'ungewoehnlich', 0, 'backstube', 1, null),
  ('st-goldenebrezel', 'sticker', 'selten', 0, 'backstube', 1, null), ('st-zimtigesgeheimnis', 'sticker', 'selten', 0, 'backstube', 1, null),
  ('st-letztesbroetchen', 'sticker', 'selten', 0, 'backstube', 1, null), ('st-brotmitgesicht', 'sticker', 'selten', 0, 'backstube', 1, null),
  ('st-backmischung', 'sticker', 'selten', 0, 'backstube', 1, null), ('st-hefezopf', 'sticker', 'selten', 0, 'backstube', 1, null),
  ('st-lichtumdrei', 'sticker', 'selten', 0, 'backstube', 1, null), ('st-brotpruefung', 'sticker', 'selten', 0, 'backstube', 1, null),
  ('hu-brezelhut', 'hut', 'selten', 0, 'backstube', 1, null), ('ha-broetchenkette', 'hals', 'selten', 0, 'backstube', 1, null),
  ('ti-ofenfrisch', 'titel', 'selten', 0, 'backstube', 1, null), ('st-warmesbrot', 'sticker', 'episch', 0, 'backstube', 1, null),
  ('st-perfektekruste', 'sticker', 'episch', 0, 'backstube', 1, null), ('st-gerdawird100', 'sticker', 'episch', 0, 'backstube', 1, null),
  ('st-geteiltesbrot', 'sticker', 'episch', 0, 'backstube', 1, null), ('de-goldbraun', 'design', 'episch', 0, 'backstube', 1, null),
  ('sp-baeckermochi', 'spruch', 'episch', 0, 'backstube', 1, null), ('ze-brezelzeiger', 'zeiger', 'episch', 0, 'backstube', 1, null),
  ('fr-gerda', 'freund', 'episch', 0, 'backstube', 1, null), ('ti-broetchenverdiener', 'titel', 'episch', 0, 'backstube', 1, null),
  ('st-brot79', 'sticker', 'legendaer', 0, 'backstube', 1, null), ('st-dreizehntesbroetchen', 'sticker', 'legendaer', 0, 'backstube', 1, null),
  ('me-hotcrossbuns', 'melodie', 'legendaer', 0, 'backstube', 1, null), ('ti-stadtwecker', 'titel', 'legendaer', 0, 'backstube', 1, null),
  ('st-ersterduft', 'sticker', 'mythisch', 0, 'backstube', 1, null), ('hi-himmelsbaeckerei', 'himmel', 'mythisch', 0, 'backstube', 1, null),
  ('st-fischbroetchen', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null), ('st-containerstapel', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null),
  ('st-nebelhorn', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null), ('st-gelberegenjacke', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null),
  ('st-poller', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null), ('st-hafenrundfahrt', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null),
  ('st-ebbe', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null), ('st-hafenbeckenrad', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null),
  ('st-fischmarkt', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null), ('st-krabbenkutter', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null),
  ('st-seemannsgarn', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null), ('st-tidenkalender', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null),
  ('st-dickestau', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null), ('st-krabbenpulen', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null),
  ('st-kaimauerkaffee', 'sticker', 'gewoehnlich', 0, 'hafen', 1, null), ('ti-landgang', 'titel', 'gewoehnlich', 0, 'hafen', 1, null),
  ('ti-moewenopfer', 'titel', 'gewoehnlich', 0, 'hafen', 1, null), ('ti-nordischkuehl', 'titel', 'gewoehnlich', 0, 'hafen', 1, null),
  ('kl-nebelhorn', 'klick', 'gewoehnlich', 0, 'hafen', 1, null), ('st-speicherhaeuser', 'sticker', 'ungewoehnlich', 0, 'hafen', 1, null),
  ('st-hafenkran', 'sticker', 'ungewoehnlich', 0, 'hafen', 1, null), ('st-hafenkneipe', 'sticker', 'ungewoehnlich', 0, 'hafen', 1, null),
  ('st-leuchtturmtreppe', 'sticker', 'ungewoehnlich', 0, 'hafen', 1, null), ('st-schlepper', 'sticker', 'ungewoehnlich', 0, 'hafen', 1, null),
  ('st-werft', 'sticker', 'ungewoehnlich', 0, 'hafen', 1, null), ('st-klabautermann', 'sticker', 'ungewoehnlich', 0, 'hafen', 1, null),
  ('st-hafenseehund', 'sticker', 'ungewoehnlich', 0, 'hafen', 1, null), ('st-zollfund', 'sticker', 'ungewoehnlich', 0, 'hafen', 1, null),
  ('st-matjes', 'sticker', 'ungewoehnlich', 0, 'hafen', 1, null), ('st-kaimaler', 'sticker', 'ungewoehnlich', 0, 'hafen', 1, null),
  ('fe-regenjacke', 'fell', 'ungewoehnlich', 0, 'hafen', 1, null), ('mu-hafenmotive', 'muster', 'ungewoehnlich', 0, 'hafen', 1, null),
  ('hi-moewenschwarm', 'himmel', 'ungewoehnlich', 0, 'hafen', 1, null), ('kl-moewengeschrei', 'klick', 'ungewoehnlich', 0, 'hafen', 1, null),
  ('ti-moinreicht', 'titel', 'ungewoehnlich', 0, 'hafen', 1, null), ('ti-kaimauerschweiger', 'titel', 'ungewoehnlich', 0, 'hafen', 1, null),
  ('st-hafengeburtstag', 'sticker', 'selten', 0, 'hafen', 1, null), ('st-flaschenpostantwort', 'sticker', 'selten', 0, 'hafen', 1, null),
  ('st-goldeneranker', 'sticker', 'selten', 0, 'hafen', 1, null), ('st-lotse', 'sticker', 'selten', 0, 'hafen', 1, null),
  ('st-trockendockmeerjungfrau', 'sticker', 'selten', 0, 'hafen', 1, null), ('st-containergarten', 'sticker', 'selten', 0, 'hafen', 1, null),
  ('st-falschabgebogenerwal', 'sticker', 'selten', 0, 'hafen', 1, null), ('st-wetterbart', 'sticker', 'selten', 0, 'hafen', 1, null),
  ('hu-suedwester', 'hut', 'selten', 0, 'hafen', 1, null), ('ha-rettungsringhals', 'hals', 'selten', 0, 'hafen', 1, null),
  ('ti-leuchtturmwaerter', 'titel', 'selten', 0, 'hafen', 1, null), ('st-heimathafen', 'sticker', 'episch', 0, 'hafen', 1, null),
  ('st-schiffstaufe', 'sticker', 'episch', 0, 'hafen', 1, null), ('st-lichtimnebel', 'sticker', 'episch', 0, 'hafen', 1, null),
  ('st-vollesegel', 'sticker', 'episch', 0, 'hafen', 1, null), ('de-nordsee', 'design', 'episch', 0, 'hafen', 1, null),
  ('sp-hafenmochi', 'spruch', 'episch', 0, 'hafen', 1, null), ('ze-leuchtturmzeiger', 'zeiger', 'episch', 0, 'hafen', 1, null),
  ('fr-bjoernboje', 'freund', 'episch', 0, 'hafen', 1, null), ('ti-sturmerprobt', 'titel', 'episch', 0, 'hafen', 1, null),
  ('st-weltumseglung', 'sticker', 'legendaer', 0, 'hafen', 1, null), ('st-wirklichsogross', 'sticker', 'legendaer', 0, 'hafen', 1, null),
  ('me-veermaster', 'melodie', 'legendaer', 0, 'hafen', 1, null), ('ti-hafenlegende', 'titel', 'legendaer', 0, 'hafen', 1, null),
  ('st-antwortlicht', 'sticker', 'mythisch', 0, 'hafen', 1, null), ('ef-meeresleuchten', 'effekt', 'mythisch', 0, 'hafen', 1, null),
  ('st-stich214', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null), ('st-liane', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null),
  ('st-bruellaffe', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null), ('st-blattschneiderameise', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null),
  ('st-papageienfeder', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null), ('st-regenwaldwetter', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null),
  ('st-dickicht', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null), ('st-tukan', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null),
  ('st-riesenblatt', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null), ('st-getarnteraupe', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null),
  ('st-kolibri', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null), ('st-wildebanane', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null),
  ('st-rotaugenfrosch', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null), ('st-augenimdunkeln', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null),
  ('st-kakaofrucht', 'sticker', 'gewoehnlich', 0, 'regenwald', 1, null), ('ti-dickichtfinder', 'titel', 'gewoehnlich', 0, 'regenwald', 1, null),
  ('ti-bruellaffe', 'titel', 'gewoehnlich', 0, 'regenwald', 1, null), ('ti-mueckenbuffet', 'titel', 'gewoehnlich', 0, 'regenwald', 1, null),
  ('kl-dschungelruf', 'klick', 'gewoehnlich', 0, 'regenwald', 1, null), ('st-faultierendspurt', 'sticker', 'ungewoehnlich', 0, 'regenwald', 1, null),
  ('st-pfeilgiftfrosch', 'sticker', 'ungewoehnlich', 0, 'regenwald', 1, null),
  ('st-halbschlafjaguar', 'sticker', 'ungewoehnlich', 0, 'regenwald', 1, null), ('st-baumhaus', 'sticker', 'ungewoehnlich', 0, 'regenwald', 1, null),
  ('st-anakonda', 'sticker', 'ungewoehnlich', 0, 'regenwald', 1, null), ('st-forschungslager', 'sticker', 'ungewoehnlich', 0, 'regenwald', 1, null),
  ('st-nichtgefunden', 'sticker', 'ungewoehnlich', 0, 'regenwald', 1, null), ('st-orchidee', 'sticker', 'ungewoehnlich', 0, 'regenwald', 1, null),
  ('st-haengebruecke', 'sticker', 'ungewoehnlich', 0, 'regenwald', 1, null), ('st-hutraeuberbande', 'sticker', 'ungewoehnlich', 0, 'regenwald', 1, null),
  ('st-froschkonzert', 'sticker', 'ungewoehnlich', 0, 'regenwald', 1, null), ('fe-pfeilgift', 'fell', 'ungewoehnlich', 0, 'regenwald', 1, null),
  ('mu-blaetterdach', 'muster', 'ungewoehnlich', 0, 'regenwald', 1, null), ('ef-blauefalter', 'effekt', 'ungewoehnlich', 0, 'regenwald', 1, null),
  ('kl-regentrommeln', 'klick', 'ungewoehnlich', 0, 'regenwald', 1, null), ('ti-fristenliane', 'titel', 'ungewoehnlich', 0, 'regenwald', 1, null),
  ('ti-faultiertempo', 'titel', 'ungewoehnlich', 0, 'regenwald', 1, null), ('st-dschungeltempel', 'sticker', 'selten', 0, 'regenwald', 1, null),
  ('st-himmelsfalter', 'sticker', 'selten', 0, 'regenwald', 1, null), ('st-rosaflussdelfin', 'sticker', 'selten', 0, 'regenwald', 1, null),
  ('st-baumriese', 'sticker', 'selten', 0, 'regenwald', 1, null), ('st-unbekannteart', 'sticker', 'selten', 0, 'regenwald', 1, null),
  ('st-paradiesvogel', 'sticker', 'selten', 0, 'regenwald', 1, null), ('st-wasserfalldusche', 'sticker', 'selten', 0, 'regenwald', 1, null),
  ('st-loeffelkaefer', 'sticker', 'selten', 0, 'regenwald', 1, null), ('hu-tukanhut', 'hut', 'selten', 0, 'regenwald', 1, null),
  ('ha-lianenkette', 'hals', 'selten', 0, 'regenwald', 1, null), ('ti-artenschutz', 'titel', 'selten', 0, 'regenwald', 1, null),
  ('st-jaguarschnurren', 'sticker', 'episch', 0, 'regenwald', 1, null), ('st-sonnenstrahl', 'sticker', 'episch', 0, 'regenwald', 1, null),
  ('st-hutrueckgabe', 'sticker', 'episch', 0, 'regenwald', 1, null), ('st-gruenelunge', 'sticker', 'episch', 0, 'regenwald', 1, null),
  ('de-orchideenwald', 'design', 'episch', 0, 'regenwald', 1, null), ('sp-forschermochi', 'spruch', 'episch', 0, 'regenwald', 1, null),
  ('ze-tukanzeiger', 'zeiger', 'episch', 0, 'regenwald', 1, null), ('fr-tonitukan', 'freund', 'episch', 0, 'regenwald', 1, null),
  ('ti-wipfelstuermer', 'titel', 'episch', 0, 'regenwald', 1, null), ('st-stadtunterblaettern', 'sticker', 'legendaer', 0, 'regenwald', 1, null),
  ('st-tausendjaehrigerbaum', 'sticker', 'legendaer', 0, 'regenwald', 1, null), ('me-cucaracha', 'melodie', 'legendaer', 0, 'regenwald', 1, null),
  ('ti-artenentdecker', 'titel', 'legendaer', 0, 'regenwald', 1, null), ('st-herzdeswaldes', 'sticker', 'mythisch', 0, 'regenwald', 1, null),
  ('fe-papagei', 'fell', 'mythisch', 0, 'regenwald', 1, null), ('st-gebrauchtezeit', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null),
  ('st-gestern', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null), ('st-grossvaterparadox', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null),
  ('st-herr1890', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null), ('st-tinteundfeder', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null),
  ('st-roemerstrasse', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null), ('st-ohnebesteck', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null),
  ('st-zukunftsauto', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null), ('st-telegrammgestern', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null),
  ('st-paradoxerkeks', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null), ('st-perueckenpuder', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null),
  ('st-dampfwagen', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null), ('st-mondlandung', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null),
  ('st-vierzehnzeiger', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null), ('st-gladiatorselfie', 'sticker', 'gewoehnlich', 0, 'zeitreise', 1, null),
  ('ti-ausderzukunft', 'titel', 'gewoehnlich', 0, 'zeitreise', 1, null), ('ti-falschesjahrhundert', 'titel', 'gewoehnlich', 0, 'zeitreise', 1, null),
  ('ti-trotzdemzuspaet', 'titel', 'gewoehnlich', 0, 'zeitreise', 1, null), ('kl-zeitsprung', 'klick', 'gewoehnlich', 0, 'zeitreise', 1, null),
  ('st-steinzeitbuero', 'sticker', 'ungewoehnlich', 0, 'zeitreise', 1, null), ('st-neueweltentdeckt', 'sticker', 'ungewoehnlich', 0, 'zeitreise', 1, null),
  ('st-buchdruck', 'sticker', 'ungewoehnlich', 0, 'zeitreise', 1, null), ('st-zeitpolizei', 'sticker', 'ungewoehnlich', 0, 'zeitreise', 1, null),
  ('st-dunaechstewoche', 'sticker', 'ungewoehnlich', 0, 'zeitreise', 1, null), ('st-mammuttaxi', 'sticker', 'ungewoehnlich', 0, 'zeitreise', 1, null),
  ('st-ersterballonflug', 'sticker', 'ungewoehnlich', 0, 'zeitreise', 1, null), ('st-zweitestelefon', 'sticker', 'ungewoehnlich', 0, 'zeitreise', 1, null),
  ('st-goldenezwanziger', 'sticker', 'ungewoehnlich', 0, 'zeitreise', 1, null), ('st-butler2200', 'sticker', 'ungewoehnlich', 0, 'zeitreise', 1, null),
  ('st-vasemithandy', 'sticker', 'ungewoehnlich', 0, 'zeitreise', 1, null), ('fe-sepia', 'fell', 'ungewoehnlich', 0, 'zeitreise', 1, null),
  ('mu-uhrwerk', 'muster', 'ungewoehnlich', 0, 'zeitreise', 1, null), ('hi-fliegendeuhren', 'himmel', 'ungewoehnlich', 0, 'zeitreise', 1, null),
  ('kl-ticktack', 'klick', 'ungewoehnlich', 0, 'zeitreise', 1, null), ('ti-gesternfertig', 'titel', 'ungewoehnlich', 0, 'zeitreise', 1, null),
  ('ti-zeitloselegant', 'titel', 'ungewoehnlich', 0, 'zeitreise', 1, null), ('st-hubschrauber1489', 'sticker', 'selten', 0, 'zeitreise', 1, null),
  ('st-museum2500', 'sticker', 'selten', 0, 'zeitreise', 1, null), ('st-mochihandschrift', 'sticker', 'selten', 0, 'zeitreise', 1, null),
  ('st-zeitkapsel1969', 'sticker', 'selten', 0, 'zeitreise', 1, null), ('st-luxuszug', 'sticker', 'selten', 0, 'zeitreise', 1, null),
  ('st-erstesfoto', 'sticker', 'selten', 0, 'zeitreise', 1, null), ('st-partyfuerzeitreisende', 'sticker', 'selten', 0, 'zeitreise', 1, null),
  ('st-sonnenuhrnacht', 'sticker', 'selten', 0, 'zeitreise', 1, null), ('hu-zahnradzylinder', 'hut', 'selten', 0, 'zeitreise', 1, null),
  ('ha-sanduhrkette', 'hals', 'selten', 0, 'zeitreise', 1, null), ('ti-derzeitvoraus', 'titel', 'selten', 0, 'zeitreise', 1, null),
  ('st-geretteterdienstag', 'sticker', 'episch', 0, 'zeitreise', 1, null), ('st-urkeks', 'sticker', 'episch', 0, 'zeitreise', 1, null),
  ('st-omamitacht', 'sticker', 'episch', 0, 'zeitreise', 1, null), ('st-sommertag1904', 'sticker', 'episch', 0, 'zeitreise', 1, null),
  ('de-messingundsamt', 'design', 'episch', 0, 'zeitreise', 1, null), ('sp-zeitmochi', 'spruch', 'episch', 0, 'zeitreise', 1, null),
  ('ze-uhrzeiger', 'zeiger', 'episch', 0, 'zeitreise', 1, null), ('fr-waltraudwecker', 'freund', 'episch', 0, 'zeitreise', 1, null),
  ('ti-jahrhundertreiseleitung', 'titel', 'episch', 0, 'zeitreise', 1, null), ('st-urknallloge', 'sticker', 'legendaer', 0, 'zeitreise', 1, null),
  ('st-wiederholungstag', 'sticker', 'legendaer', 0, 'zeitreise', 1, null), ('me-avignon', 'melodie', 'legendaer', 0, 'zeitreise', 1, null),
  ('ti-zeitzeuge', 'titel', 'legendaer', 0, 'zeitreise', 1, null), ('st-angehaltenerzeitpunkt', 'sticker', 'mythisch', 0, 'zeitreise', 1, null),
  ('ef-zeitsplitter', 'effekt', 'mythisch', 0, 'zeitreise', 1, null), ('st-spaghettiknaeuel', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null),
  ('st-parmesanregen', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null), ('st-kerzenflasche', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null),
  ('st-brotvorher', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null), ('st-pizzaananas', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null),
  ('st-knoblauchbrot', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null), ('st-pizzarand', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null),
  ('st-abwaschkarte', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null), ('st-teigimflug', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null),
  ('st-zusammenodergetrennt', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null), ('st-einzelneolive', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null),
  ('st-stehespresso', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null), ('st-serviettenschwan', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null),
  ('st-geheimekarte', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null), ('st-aufshaus', 'sticker', 'gewoehnlich', 0, 'trattoria', 1, null),
  ('ti-aldente', 'titel', 'gewoehnlich', 0, 'trattoria', 1, null), ('ti-nochtiramisu', 'titel', 'gewoehnlich', 0, 'trattoria', 1, null),
  ('ti-reserviertaufmochi', 'titel', 'gewoehnlich', 0, 'trattoria', 1, null), ('kl-pfeffermuehle', 'klick', 'gewoehnlich', 0, 'trattoria', 1, null),
  ('st-pfeffermeter', 'sticker', 'ungewoehnlich', 0, 'trattoria', 1, null), ('st-tiramisu', 'sticker', 'ungewoehnlich', 0, 'trattoria', 1, null),
  ('st-carbonara', 'sticker', 'ungewoehnlich', 0, 'trattoria', 1, null), ('st-steinofen', 'sticker', 'ungewoehnlich', 0, 'trattoria', 1, null),
  ('st-nonnasblick', 'sticker', 'ungewoehnlich', 0, 'trattoria', 1, null),
  ('st-geburtstagsstaendchen', 'sticker', 'ungewoehnlich', 0, 'trattoria', 1, null),
  ('st-zwanzigsorteneis', 'sticker', 'ungewoehnlich', 0, 'trattoria', 1, null),
  ('st-spaghettibrechen', 'sticker', 'ungewoehnlich', 0, 'trattoria', 1, null), ('st-handbewegung', 'sticker', 'ungewoehnlich', 0, 'trattoria', 1, null),
  ('st-ohnenotizblock', 'sticker', 'ungewoehnlich', 0, 'trattoria', 1, null), ('st-weinprobe', 'sticker', 'ungewoehnlich', 0, 'trattoria', 1, null),
  ('fe-margherita', 'fell', 'ungewoehnlich', 0, 'trattoria', 1, null), ('mu-pastaformen', 'muster', 'ungewoehnlich', 0, 'trattoria', 1, null),
  ('ef-basilikum', 'effekt', 'ungewoehnlich', 0, 'trattoria', 1, null), ('kl-salute', 'klick', 'ungewoehnlich', 0, 'trattoria', 1, null),
  ('ti-kleckertnie', 'titel', 'ungewoehnlich', 0, 'trattoria', 1, null), ('ti-ohneloeffel', 'titel', 'ungewoehnlich', 0, 'trattoria', 1, null),
  ('st-nonnasrezept', 'sticker', 'selten', 0, 'trattoria', 1, null), ('st-pizzaherz', 'sticker', 'selten', 0, 'trattoria', 1, null),
  ('st-eckplatz', 'sticker', 'selten', 0, 'trattoria', 1, null), ('st-goldenenudel', 'sticker', 'selten', 0, 'trattoria', 1, null),
  ('st-wandfoto', 'sticker', 'selten', 0, 'trattoria', 1, null), ('st-nudelmaschine', 'sticker', 'selten', 0, 'trattoria', 1, null),
  ('st-letzterloeffel', 'sticker', 'selten', 0, 'trattoria', 1, null), ('st-dolcewagen', 'sticker', 'selten', 0, 'trattoria', 1, null),
  ('hu-pizzakopf', 'hut', 'selten', 0, 'trattoria', 1, null), ('ha-karoserviette', 'hals', 'selten', 0, 'trattoria', 1, null),
  ('ti-nudelfamilie', 'titel', 'selten', 0, 'trattoria', 1, null), ('st-perfektersugo', 'sticker', 'episch', 0, 'trattoria', 1, null),
  ('st-terrassenabend', 'sticker', 'episch', 0, 'trattoria', 1, null), ('st-langetafel', 'sticker', 'episch', 0, 'trattoria', 1, null),
  ('st-pizzaamvulkan', 'sticker', 'episch', 0, 'trattoria', 1, null), ('de-tomatebasilikum', 'design', 'episch', 0, 'trattoria', 1, null),
  ('sp-kellnermochi', 'spruch', 'episch', 0, 'trattoria', 1, null), ('ze-spaghettizeiger', 'zeiger', 'episch', 0, 'trattoria', 1, null),
  ('fr-ravioli', 'freund', 'episch', 0, 'trattoria', 1, null), ('ti-maestrogabel', 'titel', 'episch', 0, 'trattoria', 1, null),
  ('st-einenudelzweienden', 'sticker', 'legendaer', 0, 'trattoria', 1, null), ('st-pizzakoenigin', 'sticker', 'legendaer', 0, 'trattoria', 1, null),
  ('me-ladonna', 'melodie', 'legendaer', 0, 'trattoria', 1, null), ('ti-familientisch', 'titel', 'legendaer', 0, 'trattoria', 1, null),
  ('st-nonnaumarmung', 'sticker', 'mythisch', 0, 'trattoria', 1, null), ('hi-piazzaabend', 'himmel', 'mythisch', 0, 'trattoria', 1, null),
  ('st-rotelaterne', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null), ('st-suppeschluerfen', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-winkekatze', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null), ('st-reisdreieck', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-staebchenversuch', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-getraenkeautomat', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-durchsichtigerschirm', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-schuheaus', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null), ('st-matcha', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-zwoelfsekunden', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null), ('st-haiku', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-karpfenfahne', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null), ('st-wasabi', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-vonhinten', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null), ('st-papierfrosch', 'sticker', 'gewoehnlich', 0, 'kirschbluete', 1, null),
  ('ti-verbeugung', 'titel', 'gewoehnlich', 0, 'kirschbluete', 1, null), ('ti-inneremitte', 'titel', 'gewoehnlich', 0, 'kirschbluete', 1, null),
  ('ti-bahnhofsstempel', 'titel', 'gewoehnlich', 0, 'kirschbluete', 1, null), ('kl-windspiel', 'klick', 'gewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-rotestor', 'sticker', 'ungewoehnlich', 0, 'kirschbluete', 1, null), ('st-koi', 'sticker', 'ungewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-steingarten', 'sticker', 'ungewoehnlich', 0, 'kirschbluete', 1, null), ('st-hamstersumo', 'sticker', 'ungewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-schneeaffenbad', 'sticker', 'ungewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-wunschtafel', 'sticker', 'ungewoehnlich', 0, 'kirschbluete', 1, null), ('st-grossetrommel', 'sticker', 'ungewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-bluetenkanal', 'sticker', 'ungewoehnlich', 0, 'kirschbluete', 1, null), ('st-zugschlaefer', 'sticker', 'ungewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-stempelheft', 'sticker', 'ungewoehnlich', 0, 'kirschbluete', 1, null), ('st-regenbahnhof', 'sticker', 'ungewoehnlich', 0, 'kirschbluete', 1, null),
  ('fe-koi', 'fell', 'ungewoehnlich', 0, 'kirschbluete', 1, null), ('mu-bluetenviertel', 'muster', 'ungewoehnlich', 0, 'kirschbluete', 1, null),
  ('hi-papierkraniche', 'himmel', 'ungewoehnlich', 0, 'kirschbluete', 1, null), ('kl-taiko', 'klick', 'ungewoehnlich', 0, 'kirschbluete', 1, null),
  ('ti-staebchenmeister', 'titel', 'ungewoehnlich', 0, 'kirschbluete', 1, null), ('ti-bluetenwache', 'titel', 'ungewoehnlich', 0, 'kirschbluete', 1, null),
  ('st-goldnaht', 'sticker', 'selten', 0, 'kirschbluete', 1, null), ('st-schreinfuchs', 'sticker', 'selten', 0, 'kirschbluete', 1, null),
  ('st-tausendkraniche', 'sticker', 'selten', 0, 'kirschbluete', 1, null), ('st-ninjakatze', 'sticker', 'selten', 0, 'kirschbluete', 1, null),
  ('st-gluehwuermchenbach', 'sticker', 'selten', 0, 'kirschbluete', 1, null), ('st-erstebluete', 'sticker', 'selten', 0, 'kirschbluete', 1, null),
  ('st-teezeremonie', 'sticker', 'selten', 0, 'kirschbluete', 1, null), ('st-vierzigstesjahr', 'sticker', 'selten', 0, 'kirschbluete', 1, null),
  ('hu-winkekatzenhut', 'hut', 'selten', 0, 'kirschbluete', 1, null), ('ha-karpfenschal', 'hals', 'selten', 0, 'kirschbluete', 1, null),
  ('ti-ruhtinsich', 'titel', 'selten', 0, 'kirschbluete', 1, null), ('st-bluetenregen', 'sticker', 'episch', 0, 'kirschbluete', 1, null),
  ('st-mondimteich', 'sticker', 'episch', 0, 'kirschbluete', 1, null), ('st-mitternachtsramen', 'sticker', 'episch', 0, 'kirschbluete', 1, null),
  ('st-steingartenkatze', 'sticker', 'episch', 0, 'kirschbluete', 1, null), ('de-zinnober', 'design', 'episch', 0, 'kirschbluete', 1, null),
  ('sp-zenmochi', 'spruch', 'episch', 0, 'kirschbluete', 1, null), ('ze-bluetenzeiger', 'zeiger', 'episch', 0, 'kirschbluete', 1, null),
  ('fr-daruma', 'freund', 'episch', 0, 'kirschbluete', 1, null), ('ti-achtmalauf', 'titel', 'episch', 0, 'kirschbluete', 1, null),
  ('st-bahnhofshund', 'sticker', 'legendaer', 0, 'kirschbluete', 1, null), ('st-tausendtore', 'sticker', 'legendaer', 0, 'kirschbluete', 1, null),
  ('me-kirschbluetenlied', 'melodie', 'legendaer', 0, 'kirschbluete', 1, null), ('ti-sechzehnterstein', 'titel', 'legendaer', 0, 'kirschbluete', 1, null),
  ('st-bleibendebluete', 'sticker', 'mythisch', 0, 'kirschbluete', 1, null), ('ef-tuschestriche', 'effekt', 'mythisch', 0, 'kirschbluete', 1, null),
  ('st-beckenrandsprung', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null), ('st-arschbombe', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null),
  ('st-vordusche', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null), ('st-spindschluessel', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null),
  ('st-chloraugen', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null), ('st-handtuchumacht', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null),
  ('st-vergessenestelle', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null), ('st-wespeneis', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null),
  ('st-warmestelle', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null), ('st-schwimmnudel', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null),
  ('st-bademeisterpfiff', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null), ('st-schrumpelfinger', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null),
  ('st-ballimgebuesch', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null), ('st-blauezunge', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null),
  ('st-muenzentauchen', 'sticker', 'gewoehnlich', 0, 'freibad', 1, null), ('ti-bahnengedanken', 'titel', 'gewoehnlich', 0, 'freibad', 1, null),
  ('ti-nurbiszumknie', 'titel', 'gewoehnlich', 0, 'freibad', 1, null), ('ti-liegenreservierung', 'titel', 'gewoehnlich', 0, 'freibad', 1, null),
  ('kl-platsch', 'klick', 'gewoehnlich', 0, 'freibad', 1, null), ('st-aufdemfuenfer', 'sticker', 'ungewoehnlich', 0, 'freibad', 1, null),
  ('st-leiterrueckzug', 'sticker', 'ungewoehnlich', 0, 'freibad', 1, null), ('st-querschwimmer', 'sticker', 'ungewoehnlich', 0, 'freibad', 1, null),
  ('st-beckenplausch', 'sticker', 'ungewoehnlich', 0, 'freibad', 1, null), ('st-wellenbad', 'sticker', 'ungewoehnlich', 0, 'freibad', 1, null),
  ('st-rutschenstau', 'sticker', 'ungewoehnlich', 0, 'freibad', 1, null), ('st-verlorenebadehose', 'sticker', 'ungewoehnlich', 0, 'freibad', 1, null),
  ('st-wasserimohr', 'sticker', 'ungewoehnlich', 0, 'freibad', 1, null), ('st-gewitterpause', 'sticker', 'ungewoehnlich', 0, 'freibad', 1, null),
  ('st-krebsrot', 'sticker', 'ungewoehnlich', 0, 'freibad', 1, null), ('st-kioskgeld', 'sticker', 'ungewoehnlich', 0, 'freibad', 1, null),
  ('fe-beckenblau', 'fell', 'ungewoehnlich', 0, 'freibad', 1, null), ('mu-badetag', 'muster', 'ungewoehnlich', 0, 'freibad', 1, null),
  ('hi-wasserbaelle', 'himmel', 'ungewoehnlich', 0, 'freibad', 1, null), ('kl-chlorblubbern', 'klick', 'ungewoehnlich', 0, 'freibad', 1, null),
  ('ti-duscheumgeher', 'titel', 'ungewoehnlich', 0, 'freibad', 1, null), ('ti-pommesbarfuss', 'titel', 'ungewoehnlich', 0, 'freibad', 1, null),
  ('st-schattenliege', 'sticker', 'selten', 0, 'freibad', 1, null), ('st-ersterfreibadtag', 'sticker', 'selten', 0, 'freibad', 1, null),
  ('st-nachtschwimmen', 'sticker', 'selten', 0, 'freibad', 1, null), ('st-ohnespritzer', 'sticker', 'selten', 0, 'freibad', 1, null),
  ('st-entenimsportbecken', 'sticker', 'selten', 0, 'freibad', 1, null), ('st-gerettetehummel', 'sticker', 'selten', 0, 'freibad', 1, null),
  ('st-riesenflamingo', 'sticker', 'selten', 0, 'freibad', 1, null), ('st-goldenesseepferd', 'sticker', 'selten', 0, 'freibad', 1, null),
  ('hu-sonnenschirm', 'hut', 'selten', 0, 'freibad', 1, null), ('ha-flamingoring', 'hals', 'selten', 0, 'freibad', 1, null),
  ('ti-bronzeabzeichen', 'titel', 'selten', 0, 'freibad', 1, null), ('st-letztersaisonabend', 'sticker', 'episch', 0, 'freibad', 1, null),
  ('st-treibenlassen', 'sticker', 'episch', 0, 'freibad', 1, null), ('st-vomzehner', 'sticker', 'episch', 0, 'freibad', 1, null),
  ('st-omaskopfsprung', 'sticker', 'episch', 0, 'freibad', 1, null), ('de-sprungbecken', 'design', 'episch', 0, 'freibad', 1, null),
  ('sp-bademeistermochi', 'spruch', 'episch', 0, 'freibad', 1, null), ('ze-flipflop', 'zeiger', 'episch', 0, 'freibad', 1, null),
  ('fr-walliwasserball', 'freund', 'episch', 0, 'freibad', 1, null), ('ti-beckenrandchef', 'titel', 'episch', 0, 'freibad', 1, null),
  ('st-jahrhundertsommer', 'sticker', 'legendaer', 0, 'freibad', 1, null), ('st-spiegelglatt', 'sticker', 'legendaer', 0, 'freibad', 1, null),
  ('me-beckenrandboogie', 'melodie', 'legendaer', 0, 'freibad', 1, null), ('ti-zehnerlegende', 'titel', 'legendaer', 0, 'freibad', 1, null),
  ('st-ewigersommer', 'sticker', 'mythisch', 0, 'freibad', 1, null), ('ef-wasserglitzern', 'effekt', 'mythisch', 0, 'freibad', 1, null),
  ('st-huster', 'sticker', 'gewoehnlich', 0, 'theater', 1, null), ('st-bonbonpapier', 'sticker', 'gewoehnlich', 0, 'theater', 1, null),
  ('st-garderobenmarke', 'sticker', 'gewoehnlich', 0, 'theater', 1, null), ('st-opernglas', 'sticker', 'gewoehnlich', 0, 'theater', 1, null),
  ('st-texthaenger', 'sticker', 'gewoehnlich', 0, 'theater', 1, null), ('st-papphaehnchen', 'sticker', 'gewoehnlich', 0, 'theater', 1, null),
  ('st-pausensekt', 'sticker', 'gewoehnlich', 0, 'theater', 1, null), ('st-programmheft', 'sticker', 'gewoehnlich', 0, 'theater', 1, null),
  ('st-reihezwoelf', 'sticker', 'gewoehnlich', 0, 'theater', 1, null), ('st-scheinwerfer', 'sticker', 'gewoehnlich', 0, 'theater', 1, null),
  ('st-peruecke', 'sticker', 'gewoehnlich', 0, 'theater', 1, null), ('st-buehnennebel', 'sticker', 'gewoehnlich', 0, 'theater', 1, null),
  ('st-sterbeszene', 'sticker', 'gewoehnlich', 0, 'theater', 1, null), ('st-applausordnung', 'sticker', 'gewoehnlich', 0, 'theater', 1, null),
  ('st-freikarte', 'sticker', 'gewoehnlich', 0, 'theater', 1, null), ('ti-statistrolle', 'titel', 'gewoehnlich', 0, 'theater', 1, null),
  ('ti-zufruehklatscher', 'titel', 'gewoehnlich', 0, 'theater', 1, null), ('ti-kenntalletexte', 'titel', 'gewoehnlich', 0, 'theater', 1, null),
  ('kl-letztesklingeln', 'klick', 'gewoehnlich', 0, 'theater', 1, null), ('st-souffleuse', 'sticker', 'ungewoehnlich', 0, 'theater', 1, null),
  ('st-falltuer', 'sticker', 'ungewoehnlich', 0, 'theater', 1, null), ('st-lampenfieber', 'sticker', 'ungewoehnlich', 0, 'theater', 1, null),
  ('st-toitoitoi', 'sticker', 'ungewoehnlich', 0, 'theater', 1, null), ('st-hinterderbuehne', 'sticker', 'ungewoehnlich', 0, 'theater', 1, null),
  ('st-zweitbesetzung', 'sticker', 'ungewoehnlich', 0, 'theater', 1, null), ('st-buehnentraenen', 'sticker', 'ungewoehnlich', 0, 'theater', 1, null),
  ('st-loge', 'sticker', 'ungewoehnlich', 0, 'theater', 1, null), ('st-hohesc', 'sticker', 'ungewoehnlich', 0, 'theater', 1, null),
  ('st-drehbuehne', 'sticker', 'ungewoehnlich', 0, 'theater', 1, null), ('st-kritik', 'sticker', 'ungewoehnlich', 0, 'theater', 1, null),
  ('fe-samtvorhang', 'fell', 'ungewoehnlich', 0, 'theater', 1, null), ('mu-vorhangauf', 'muster', 'ungewoehnlich', 0, 'theater', 1, null),
  ('ef-rosenwurf', 'effekt', 'ungewoehnlich', 0, 'theater', 1, null), ('kl-vorhangzug', 'klick', 'ungewoehnlich', 0, 'theater', 1, null),
  ('ti-nebenrolle', 'titel', 'ungewoehnlich', 0, 'theater', 1, null), ('ti-ewigezweite', 'titel', 'ungewoehnlich', 0, 'theater', 1, null),
  ('st-phantomloge', 'sticker', 'selten', 0, 'theater', 1, null), ('st-schaedelmonolog', 'sticker', 'selten', 0, 'theater', 1, null),
  ('st-rollebaum', 'sticker', 'selten', 0, 'theater', 1, null), ('st-elfvorhaenge', 'sticker', 'selten', 0, 'theater', 1, null),
  ('st-holzduell', 'sticker', 'selten', 0, 'theater', 1, null), ('st-schnuerbodenwolke', 'sticker', 'selten', 0, 'theater', 1, null),
  ('st-sterbenderschwan', 'sticker', 'selten', 0, 'theater', 1, null), ('st-goldenemaske', 'sticker', 'selten', 0, 'theater', 1, null),
  ('hu-kleinebuehne', 'hut', 'selten', 0, 'theater', 1, null), ('ha-publikumsrosen', 'hals', 'selten', 0, 'theater', 1, null),
  ('ti-buehnenreif', 'titel', 'selten', 0, 'theater', 1, null), ('st-sekundevorher', 'sticker', 'episch', 0, 'theater', 1, null),
  ('st-premierenabend', 'sticker', 'episch', 0, 'theater', 1, null), ('st-ohnefaeden', 'sticker', 'episch', 0, 'theater', 1, null),
  ('st-geisterlicht', 'sticker', 'episch', 0, 'theater', 1, null), ('de-premierenrot', 'design', 'episch', 0, 'theater', 1, null),
  ('sp-souffleurmochi', 'spruch', 'episch', 0, 'theater', 1, null), ('ze-rampenlichtzeiger', 'zeiger', 'episch', 0, 'theater', 1, null),
  ('fr-theatermaus', 'freund', 'episch', 0, 'theater', 1, null), ('ti-starreihe17', 'titel', 'episch', 0, 'theater', 1, null),
  ('st-ersterapplaus', 'sticker', 'legendaer', 0, 'theater', 1, null), ('st-wechselndesende', 'sticker', 'legendaer', 0, 'theater', 1, null),
  ('me-allaturca', 'melodie', 'legendaer', 0, 'theater', 1, null), ('ti-kammerschauspiel', 'titel', 'legendaer', 0, 'theater', 1, null),
  ('st-zugabe', 'sticker', 'mythisch', 0, 'theater', 1, null), ('fe-logengold', 'fell', 'mythisch', 0, 'theater', 1, null),
  ('st-fisch', 'sticker', 'gewoehnlich', 0, 'meer', 1, null), ('st-krabbe', 'sticker', 'gewoehnlich', 0, 'meer', 1, null),
  ('st-muschel', 'sticker', 'gewoehnlich', 0, 'meer', 1, null), ('st-garnele', 'sticker', 'gewoehnlich', 0, 'meer', 1, null),
  ('st-welle', 'sticker', 'gewoehnlich', 0, 'meer', 1, null), ('st-anker', 'sticker', 'gewoehnlich', 0, 'meer', 1, null),
  ('st-schildkroete', 'sticker', 'gewoehnlich', 0, 'meer', 1, null), ('st-tropenfisch', 'sticker', 'gewoehnlich', 0, 'meer', 1, null),
  ('st-boje', 'sticker', 'gewoehnlich', 0, 'meer', 1, null), ('kl-blubb', 'klick', 'gewoehnlich', 0, 'meer', 1, null),
  ('ti-seepferdchen', 'titel', 'gewoehnlich', 0, 'meer', 1, null), ('ti-landratte', 'titel', 'gewoehnlich', 0, 'meer', 1, null),
  ('st-kugelfisch', 'sticker', 'ungewoehnlich', 0, 'meer', 1, null), ('st-robbe', 'sticker', 'ungewoehnlich', 0, 'meer', 1, null),
  ('st-segelboot', 'sticker', 'ungewoehnlich', 0, 'meer', 1, null), ('st-tintenfisch', 'sticker', 'ungewoehnlich', 0, 'meer', 1, null),
  ('st-perle', 'sticker', 'ungewoehnlich', 0, 'meer', 1, null), ('st-leuchtturm', 'sticker', 'ungewoehnlich', 0, 'meer', 1, null),
  ('fe-koralle', 'fell', 'ungewoehnlich', 0, 'meer', 1, null), ('ef-fischschwarm', 'effekt', 'ungewoehnlich', 0, 'meer', 1, null),
  ('hi-luftblasen', 'himmel', 'ungewoehnlich', 0, 'meer', 1, null), ('kl-sonar', 'klick', 'ungewoehnlich', 0, 'meer', 1, null),
  ('ti-matrose', 'titel', 'ungewoehnlich', 0, 'meer', 1, null), ('st-wal', 'sticker', 'selten', 0, 'meer', 1, null),
  ('st-delfin', 'sticker', 'selten', 0, 'meer', 1, null), ('st-oktopus', 'sticker', 'selten', 0, 'meer', 1, null),
  ('ef-blasen', 'effekt', 'selten', 0, 'meer', 1, null), ('hu-taucherbrille', 'hut', 'selten', 0, 'meer', 1, null),
  ('mu-wellen', 'muster', 'selten', 0, 'meer', 1, null), ('me-seemann', 'melodie', 'selten', 0, 'meer', 1, null),
  ('ti-seebaer', 'titel', 'selten', 0, 'meer', 1, null), ('st-hai', 'sticker', 'episch', 0, 'meer', 1, null),
  ('st-flaschenpost', 'sticker', 'episch', 0, 'meer', 1, null), ('de-ozean', 'design', 'episch', 0, 'meer', 1, null),
  ('de-korallenriff', 'design', 'episch', 0, 'meer', 1, null), ('ha-perlenkette', 'hals', 'episch', 0, 'meer', 1, null),
  ('ze-anker', 'zeiger', 'episch', 0, 'meer', 1, null), ('sp-pirat', 'spruch', 'episch', 0, 'meer', 1, null),
  ('st-narwal', 'sticker', 'legendaer', 0, 'meer', 1, null), ('hu-kapitaen', 'hut', 'legendaer', 0, 'meer', 1, null),
  ('de-atlantis', 'design', 'legendaer', 0, 'meer', 1, null), ('hi-quallen', 'himmel', 'legendaer', 0, 'meer', 1, null),
  ('ti-admiral', 'titel', 'legendaer', 0, 'meer', 1, null), ('st-kraken', 'sticker', 'mythisch', 0, 'meer', 1, null),
  ('fe-tiefsee', 'fell', 'mythisch', 0, 'meer', 1, null), ('st-klammer', 'sticker', 'gewoehnlich', 0, 'buero', 1, null),
  ('st-haftnotiz', 'sticker', 'gewoehnlich', 0, 'buero', 1, null), ('st-ordner', 'sticker', 'gewoehnlich', 0, 'buero', 1, null),
  ('st-kugelschreiber', 'sticker', 'gewoehnlich', 0, 'buero', 1, null), ('st-reisszwecke', 'sticker', 'gewoehnlich', 0, 'buero', 1, null),
  ('st-lineal', 'sticker', 'gewoehnlich', 0, 'buero', 1, null), ('st-schere', 'sticker', 'gewoehnlich', 0, 'buero', 1, null),
  ('st-kalender', 'sticker', 'gewoehnlich', 0, 'buero', 1, null), ('st-telefon', 'sticker', 'gewoehnlich', 0, 'buero', 1, null),
  ('st-papierkorb', 'sticker', 'gewoehnlich', 0, 'buero', 1, null), ('st-umschlag', 'sticker', 'gewoehnlich', 0, 'buero', 1, null),
  ('ti-mittagspause', 'titel', 'gewoehnlich', 0, 'buero', 1, null), ('ti-ablage', 'titel', 'gewoehnlich', 0, 'buero', 1, null),
  ('ti-krawatte', 'titel', 'gewoehnlich', 0, 'buero', 1, null), ('kl-kuli', 'klick', 'gewoehnlich', 0, 'buero', 1, null),
  ('kl-tippex', 'klick', 'gewoehnlich', 0, 'buero', 1, null), ('st-taschenrechner', 'sticker', 'ungewoehnlich', 0, 'buero', 1, null),
  ('st-drucker', 'sticker', 'ungewoehnlich', 0, 'buero', 1, null), ('st-zimmerpflanze', 'sticker', 'ungewoehnlich', 0, 'buero', 1, null),
  ('st-bildschirm', 'sticker', 'ungewoehnlich', 0, 'buero', 1, null), ('st-megafon', 'sticker', 'ungewoehnlich', 0, 'buero', 1, null),
  ('st-lampe', 'sticker', 'ungewoehnlich', 0, 'buero', 1, null), ('fe-haftnotiz', 'fell', 'ungewoehnlich', 0, 'buero', 1, null),
  ('hi-papierflieger', 'himmel', 'ungewoehnlich', 0, 'buero', 1, null), ('ef-klammern', 'effekt', 'ungewoehnlich', 0, 'buero', 1, null),
  ('ti-antworten', 'titel', 'ungewoehnlich', 0, 'buero', 1, null), ('ti-kaffeekueche', 'titel', 'ungewoehnlich', 0, 'buero', 1, null),
  ('mu-karopapier', 'muster', 'ungewoehnlich', 0, 'buero', 1, null), ('st-stempel', 'sticker', 'selten', 0, 'buero', 1, null),
  ('st-safe', 'sticker', 'selten', 0, 'buero', 1, null), ('st-geldautomat', 'sticker', 'selten', 0, 'buero', 1, null),
  ('hu-brille', 'hut', 'selten', 0, 'buero', 1, null), ('hu-bleistift', 'hut', 'selten', 0, 'buero', 1, null),
  ('de-aktengrau', 'design', 'selten', 0, 'buero', 1, null), ('sp-buerokrat', 'spruch', 'selten', 0, 'buero', 1, null),
  ('kl-stempel', 'klick', 'selten', 0, 'buero', 1, null), ('ti-ueberstunde', 'titel', 'selten', 0, 'buero', 1, null),
  ('st-rohrpost', 'sticker', 'episch', 0, 'buero', 1, null), ('st-goldfueller', 'sticker', 'episch', 0, 'buero', 1, null),
  ('ha-ausweis', 'hals', 'episch', 0, 'buero', 1, null), ('me-pause', 'melodie', 'episch', 0, 'buero', 1, null),
  ('ze-textmarker', 'zeiger', 'episch', 0, 'buero', 1, null), ('mu-klammern', 'muster', 'episch', 0, 'buero', 1, null),
  ('st-eckbuero', 'sticker', 'legendaer', 0, 'buero', 1, null), ('hu-ordnerturm', 'hut', 'legendaer', 0, 'buero', 1, null),
  ('hi-konfettiakten', 'himmel', 'legendaer', 0, 'buero', 1, null), ('ti-ceo', 'titel', 'legendaer', 0, 'buero', 1, null),
  ('st-leererschreibtisch', 'sticker', 'mythisch', 0, 'buero', 1, null), ('de-feierabend', 'design', 'mythisch', 0, 'buero', 1, null),
  ('st-paragraf', 'sticker', 'gewoehnlich', 0, 'gericht', 1, null), ('st-protokoll', 'sticker', 'gewoehnlich', 0, 'gericht', 1, null),
  ('st-pult', 'sticker', 'gewoehnlich', 0, 'gericht', 1, null), ('st-glas', 'sticker', 'gewoehnlich', 0, 'gericht', 1, null),
  ('st-zeugin', 'sticker', 'gewoehnlich', 0, 'gericht', 1, null), ('st-kreide', 'sticker', 'gewoehnlich', 0, 'gericht', 1, null),
  ('st-indiz', 'sticker', 'gewoehnlich', 0, 'gericht', 1, null), ('st-klingel', 'sticker', 'gewoehnlich', 0, 'gericht', 1, null),
  ('st-fragezeichen', 'sticker', 'gewoehnlich', 0, 'gericht', 1, null), ('st-siegelwachs', 'sticker', 'gewoehnlich', 0, 'gericht', 1, null),
  ('ti-beisitzer', 'titel', 'gewoehnlich', 0, 'gericht', 1, null), ('ti-schoeffe', 'titel', 'gewoehnlich', 0, 'gericht', 1, null),
  ('ti-zuhoerer', 'titel', 'gewoehnlich', 0, 'gericht', 1, null), ('kl-raeuspern', 'klick', 'gewoehnlich', 0, 'gericht', 1, null),
  ('st-paragraph', 'sticker', 'ungewoehnlich', 0, 'gericht', 1, null), ('st-hammer', 'sticker', 'ungewoehnlich', 0, 'gericht', 1, null),
  ('st-waage', 'sticker', 'ungewoehnlich', 0, 'gericht', 1, null), ('st-fingerabdruck', 'sticker', 'ungewoehnlich', 0, 'gericht', 1, null),
  ('st-handschellen', 'sticker', 'ungewoehnlich', 0, 'gericht', 1, null), ('st-schloss', 'sticker', 'ungewoehnlich', 0, 'gericht', 1, null),
  ('st-buch', 'sticker', 'ungewoehnlich', 0, 'gericht', 1, null), ('fe-paragraf', 'fell', 'ungewoehnlich', 0, 'gericht', 1, null),
  ('kl-hammer', 'klick', 'ungewoehnlich', 0, 'gericht', 1, null), ('ef-paragrafen', 'effekt', 'ungewoehnlich', 0, 'gericht', 1, null),
  ('ti-einspruch', 'titel', 'ungewoehnlich', 0, 'gericht', 1, null), ('ti-klageweib', 'titel', 'ungewoehnlich', 0, 'gericht', 1, null),
  ('st-richterin', 'sticker', 'selten', 0, 'gericht', 1, null), ('st-perser', 'sticker', 'selten', 0, 'gericht', 1, null),
  ('st-lupe', 'sticker', 'selten', 0, 'gericht', 1, null), ('hu-peruecke', 'hut', 'selten', 0, 'gericht', 1, null),
  ('mu-paragrafen', 'muster', 'selten', 0, 'gericht', 1, null), ('me-trauermarsch', 'melodie', 'selten', 0, 'gericht', 1, null),
  ('ti-kronzeuge', 'titel', 'selten', 0, 'gericht', 1, null), ('ti-freispruch', 'titel', 'selten', 0, 'gericht', 1, null),
  ('hi-federn', 'himmel', 'selten', 0, 'gericht', 1, null), ('st-justitia', 'sticker', 'episch', 0, 'gericht', 1, null),
  ('st-urteil', 'sticker', 'episch', 0, 'gericht', 1, null), ('de-mahagoni', 'design', 'episch', 0, 'gericht', 1, null),
  ('de-richterrobe', 'design', 'episch', 0, 'gericht', 1, null), ('ha-jabot', 'hals', 'episch', 0, 'gericht', 1, null),
  ('ze-hammer', 'zeiger', 'episch', 0, 'gericht', 1, null), ('sp-anwalt', 'spruch', 'episch', 0, 'gericht', 1, null),
  ('st-grundgesetz', 'sticker', 'legendaer', 0, 'gericht', 1, null), ('kl-freispruch', 'klick', 'legendaer', 0, 'gericht', 1, null),
  ('fe-richterrobe', 'fell', 'legendaer', 0, 'gericht', 1, null), ('ti-verfassung', 'titel', 'legendaer', 0, 'gericht', 1, null),
  ('ti-kanzler', 'titel', 'legendaer', 0, 'gericht', 1, null), ('hu-justitia', 'hut', 'mythisch', 0, 'gericht', 1, null),
  ('ti-bverfg', 'titel', 'mythisch', 0, 'gericht', 1, null), ('st-teddy', 'sticker', 'gewoehnlich', 0, 'spielzimmer', 1, null),
  ('st-wuerfel', 'sticker', 'gewoehnlich', 0, 'spielzimmer', 1, null), ('st-puzzle', 'sticker', 'gewoehnlich', 0, 'spielzimmer', 1, null),
  ('st-jojo', 'sticker', 'gewoehnlich', 0, 'spielzimmer', 1, null), ('st-drachenschnur', 'sticker', 'gewoehnlich', 0, 'spielzimmer', 1, null),
  ('st-murmel', 'sticker', 'gewoehnlich', 0, 'spielzimmer', 1, null), ('st-kreisel', 'sticker', 'gewoehnlich', 0, 'spielzimmer', 1, null),
  ('st-buntstift', 'sticker', 'gewoehnlich', 0, 'spielzimmer', 1, null), ('st-schaukel', 'sticker', 'gewoehnlich', 0, 'spielzimmer', 1, null),
  ('ti-spielkind', 'titel', 'gewoehnlich', 0, 'spielzimmer', 1, null), ('ti-verliert', 'titel', 'gewoehnlich', 0, 'spielzimmer', 1, null),
  ('kl-wuerfeln', 'klick', 'gewoehnlich', 0, 'spielzimmer', 1, null), ('st-ballon', 'sticker', 'ungewoehnlich', 0, 'spielzimmer', 1, null),
  ('st-wasserpistole', 'sticker', 'ungewoehnlich', 0, 'spielzimmer', 1, null), ('st-zauberwuerfel', 'sticker', 'ungewoehnlich', 0, 'spielzimmer', 1, null),
  ('st-bauklotz', 'sticker', 'ungewoehnlich', 0, 'spielzimmer', 1, null), ('st-springseil', 'sticker', 'ungewoehnlich', 0, 'spielzimmer', 1, null),
  ('st-kasperl', 'sticker', 'ungewoehnlich', 0, 'spielzimmer', 1, null), ('fe-teddy', 'fell', 'ungewoehnlich', 0, 'spielzimmer', 1, null),
  ('ef-bausteine', 'effekt', 'ungewoehnlich', 0, 'spielzimmer', 1, null), ('mu-klecks', 'muster', 'ungewoehnlich', 0, 'spielzimmer', 1, null),
  ('ti-mitspielen', 'titel', 'ungewoehnlich', 0, 'spielzimmer', 1, null), ('st-joystick', 'sticker', 'selten', 0, 'spielzimmer', 1, null),
  ('st-plueschhase', 'sticker', 'selten', 0, 'spielzimmer', 1, null), ('st-schachspiel', 'sticker', 'selten', 0, 'spielzimmer', 1, null),
  ('kl-gummiente', 'klick', 'selten', 0, 'spielzimmer', 1, null), ('kl-retro', 'klick', 'selten', 0, 'spielzimmer', 1, null),
  ('hu-propeller', 'hut', 'selten', 0, 'spielzimmer', 1, null), ('sp-robo', 'spruch', 'selten', 0, 'spielzimmer', 1, null),
  ('ti-highscore', 'titel', 'selten', 0, 'spielzimmer', 1, null), ('hi-ballons', 'himmel', 'selten', 0, 'spielzimmer', 1, null),
  ('st-plueschdrache', 'sticker', 'episch', 0, 'spielzimmer', 1, null), ('st-schatzkiste', 'sticker', 'episch', 0, 'spielzimmer', 1, null),
  ('me-spieluhr', 'melodie', 'episch', 0, 'spielzimmer', 1, null), ('de-bauklotz', 'design', 'episch', 0, 'spielzimmer', 1, null),
  ('ze-zauberhand', 'zeiger', 'episch', 0, 'spielzimmer', 1, null), ('ha-gloeckchenband', 'hals', 'episch', 0, 'spielzimmer', 1, null),
  ('de-gameboy', 'design', 'legendaer', 0, 'spielzimmer', 1, null), ('st-goldkassette', 'sticker', 'legendaer', 0, 'spielzimmer', 1, null),
  ('hu-spielkoenig', 'hut', 'legendaer', 0, 'spielzimmer', 1, null), ('ti-endgegner', 'titel', 'legendaer', 0, 'spielzimmer', 1, null),
  ('st-karussell', 'sticker', 'mythisch', 0, 'spielzimmer', 1, null), ('fe-pixel', 'fell', 'mythisch', 0, 'spielzimmer', 1, null),
  ('st-mond', 'sticker', 'gewoehnlich', 0, 'weltall', 1, null), ('st-sternchen', 'sticker', 'gewoehnlich', 0, 'weltall', 1, null),
  ('st-erde', 'sticker', 'gewoehnlich', 0, 'weltall', 1, null), ('st-antenne', 'sticker', 'gewoehnlich', 0, 'weltall', 1, null),
  ('st-teleskop', 'sticker', 'gewoehnlich', 0, 'weltall', 1, null), ('st-astrokeks', 'sticker', 'gewoehnlich', 0, 'weltall', 1, null),
  ('st-satellit', 'sticker', 'gewoehnlich', 0, 'weltall', 1, null), ('st-mondstein', 'sticker', 'gewoehnlich', 0, 'weltall', 1, null),
  ('ti-raumfahrer', 'titel', 'gewoehnlich', 0, 'weltall', 1, null), ('ti-sterngucker', 'titel', 'gewoehnlich', 0, 'weltall', 1, null),
  ('kl-bodenstation', 'klick', 'gewoehnlich', 0, 'weltall', 1, null), ('hi-sternchen', 'himmel', 'gewoehnlich', 0, 'weltall', 1, null),
  ('st-rakete', 'sticker', 'ungewoehnlich', 0, 'weltall', 1, null), ('st-alien', 'sticker', 'ungewoehnlich', 0, 'weltall', 1, null),
  ('st-sternschnuppe', 'sticker', 'ungewoehnlich', 0, 'weltall', 1, null), ('st-komet', 'sticker', 'ungewoehnlich', 0, 'weltall', 1, null),
  ('st-sonne', 'sticker', 'ungewoehnlich', 0, 'weltall', 1, null), ('fe-neumond', 'fell', 'ungewoehnlich', 0, 'weltall', 1, null),
  ('ef-sternenstaub', 'effekt', 'ungewoehnlich', 0, 'weltall', 1, null), ('ze-rakete', 'zeiger', 'ungewoehnlich', 0, 'weltall', 1, null),
  ('ti-mondsuechtig', 'titel', 'ungewoehnlich', 0, 'weltall', 1, null), ('st-planet', 'sticker', 'selten', 0, 'weltall', 1, null),
  ('st-raumstation', 'sticker', 'selten', 0, 'weltall', 1, null), ('st-astronautin', 'sticker', 'selten', 0, 'weltall', 1, null),
  ('hu-alienantennen', 'hut', 'selten', 0, 'weltall', 1, null), ('mu-sternkarte', 'muster', 'selten', 0, 'weltall', 1, null),
  ('de-mars', 'design', 'selten', 0, 'weltall', 1, null), ('kl-ufo', 'klick', 'selten', 0, 'weltall', 1, null),
  ('ti-schwerelos', 'titel', 'selten', 0, 'weltall', 1, null), ('de-polarlicht', 'design', 'episch', 0, 'weltall', 1, null),
  ('fe-mondstein', 'fell', 'episch', 0, 'weltall', 1, null), ('st-schwarzesloch', 'sticker', 'episch', 0, 'weltall', 1, null),
  ('st-sonnenfinsternis', 'sticker', 'episch', 0, 'weltall', 1, null), ('hi-planeten', 'himmel', 'episch', 0, 'weltall', 1, null),
  ('me-sphaeren', 'melodie', 'episch', 0, 'weltall', 1, null), ('sp-alien', 'spruch', 'episch', 0, 'weltall', 1, null),
  ('de-galaxie', 'design', 'legendaer', 0, 'weltall', 1, null), ('st-milchstrasse', 'sticker', 'legendaer', 0, 'weltall', 1, null),
  ('hu-raumhelm', 'hut', 'legendaer', 0, 'weltall', 1, null), ('ti-intergalaktisch', 'titel', 'legendaer', 0, 'weltall', 1, null),
  ('st-urknall', 'sticker', 'mythisch', 0, 'weltall', 1, null), ('fe-galaxie', 'fell', 'mythisch', 0, 'weltall', 1, null),
  ('hi-bigbang', 'himmel', 'mythisch', 0, 'weltall', 1, null), ('st-zauberstab', 'sticker', 'gewoehnlich', 0, 'zauberwald', 1, null),
  ('st-hexenbesen', 'sticker', 'gewoehnlich', 0, 'zauberwald', 1, null), ('st-trank', 'sticker', 'gewoehnlich', 0, 'zauberwald', 1, null),
  ('st-kerze', 'sticker', 'gewoehnlich', 0, 'zauberwald', 1, null), ('st-feder', 'sticker', 'gewoehnlich', 0, 'zauberwald', 1, null),
  ('st-runenstein', 'sticker', 'gewoehnlich', 0, 'zauberwald', 1, null), ('st-froschkoenig', 'sticker', 'gewoehnlich', 0, 'zauberwald', 1, null),
  ('st-zauberbuch', 'sticker', 'gewoehnlich', 0, 'zauberwald', 1, null), ('st-laterne', 'sticker', 'gewoehnlich', 0, 'zauberwald', 1, null),
  ('ti-lehrling', 'titel', 'gewoehnlich', 0, 'zauberwald', 1, null), ('ti-waldschrat', 'titel', 'gewoehnlich', 0, 'zauberwald', 1, null),
  ('kl-plopp', 'klick', 'gewoehnlich', 0, 'zauberwald', 1, null), ('st-fee', 'sticker', 'ungewoehnlich', 0, 'zauberwald', 1, null),
  ('st-zwerg', 'sticker', 'ungewoehnlich', 0, 'zauberwald', 1, null), ('st-traumfaenger', 'sticker', 'ungewoehnlich', 0, 'zauberwald', 1, null),
  ('st-einmachglas', 'sticker', 'ungewoehnlich', 0, 'zauberwald', 1, null), ('st-mistel', 'sticker', 'ungewoehnlich', 0, 'zauberwald', 1, null),
  ('ef-herzen', 'effekt', 'ungewoehnlich', 0, 'zauberwald', 1, null), ('ef-runen', 'effekt', 'ungewoehnlich', 0, 'zauberwald', 1, null),
  ('fe-moos', 'fell', 'ungewoehnlich', 0, 'zauberwald', 1, null), ('ze-zauberstab', 'zeiger', 'ungewoehnlich', 0, 'zauberwald', 1, null),
  ('ti-simsala', 'titel', 'ungewoehnlich', 0, 'zauberwald', 1, null), ('st-hexe', 'sticker', 'selten', 0, 'zauberwald', 1, null),
  ('st-pilzkreis', 'sticker', 'selten', 0, 'zauberwald', 1, null), ('st-spiegelei', 'sticker', 'selten', 0, 'zauberwald', 1, null),
  ('ef-irrlichter', 'effekt', 'selten', 0, 'zauberwald', 1, null), ('hi-feenstaub', 'himmel', 'selten', 0, 'zauberwald', 1, null),
  ('mu-pilze', 'muster', 'selten', 0, 'zauberwald', 1, null), ('de-hexenkueche', 'design', 'selten', 0, 'zauberwald', 1, null),
  ('me-hexentanz', 'melodie', 'selten', 0, 'zauberwald', 1, null), ('ti-orakel', 'titel', 'selten', 0, 'zauberwald', 1, null),
  ('st-drache', 'sticker', 'episch', 0, 'zauberwald', 1, null), ('st-kristall', 'sticker', 'episch', 0, 'zauberwald', 1, null),
  ('hu-zauberhut', 'hut', 'episch', 0, 'zauberwald', 1, null), ('hu-geweih', 'hut', 'episch', 0, 'zauberwald', 1, null),
  ('fe-geist', 'fell', 'episch', 0, 'zauberwald', 1, null), ('ha-amulett', 'hals', 'episch', 0, 'zauberwald', 1, null),
  ('ti-profi', 'titel', 'episch', 0, 'zauberwald', 1, null), ('sp-orakel', 'spruch', 'episch', 0, 'zauberwald', 1, null),
  ('st-phoenixfeder', 'sticker', 'legendaer', 0, 'zauberwald', 1, null), ('hi-seelen', 'himmel', 'legendaer', 0, 'zauberwald', 1, null),
  ('kl-portal', 'klick', 'legendaer', 0, 'zauberwald', 1, null), ('ti-erzmagier', 'titel', 'legendaer', 0, 'zauberwald', 1, null),
  ('hu-heiligenschein', 'hut', 'mythisch', 0, 'zauberwald', 1, null), ('fr-glitzerhuf', 'freund', 'mythisch', 0, 'zauberwald', 1, null),
  ('st-weltenbaum', 'sticker', 'mythisch', 0, 'zauberwald', 1, null), ('st-note', 'sticker', 'gewoehnlich', 0, 'musikzimmer', 1, null),
  ('st-trommel', 'sticker', 'gewoehnlich', 0, 'musikzimmer', 1, null), ('st-mikrofon', 'sticker', 'gewoehnlich', 0, 'musikzimmer', 1, null),
  ('st-tamburin', 'sticker', 'gewoehnlich', 0, 'musikzimmer', 1, null), ('st-radio', 'sticker', 'gewoehnlich', 0, 'musikzimmer', 1, null),
  ('st-ohrwurm', 'sticker', 'gewoehnlich', 0, 'musikzimmer', 1, null), ('st-kopfhoerer', 'sticker', 'gewoehnlich', 0, 'musikzimmer', 1, null),
  ('st-triangel', 'sticker', 'gewoehnlich', 0, 'musikzimmer', 1, null), ('ti-unterdusche', 'titel', 'gewoehnlich', 0, 'musikzimmer', 1, null),
  ('ti-taktgefuehl', 'titel', 'gewoehnlich', 0, 'musikzimmer', 1, null), ('kl-schnipsen', 'klick', 'gewoehnlich', 0, 'musikzimmer', 1, null),
  ('me-entchen', 'melodie', 'gewoehnlich', 0, 'musikzimmer', 1, null), ('st-gitarre', 'sticker', 'ungewoehnlich', 0, 'musikzimmer', 1, null),
  ('st-trompete', 'sticker', 'ungewoehnlich', 0, 'musikzimmer', 1, null), ('st-saxofon', 'sticker', 'ungewoehnlich', 0, 'musikzimmer', 1, null),
  ('st-akkordeon', 'sticker', 'ungewoehnlich', 0, 'musikzimmer', 1, null), ('st-banjo', 'sticker', 'ungewoehnlich', 0, 'musikzimmer', 1, null),
  ('kl-gloeckchen', 'klick', 'ungewoehnlich', 0, 'musikzimmer', 1, null), ('kl-xylophon', 'klick', 'ungewoehnlich', 0, 'musikzimmer', 1, null),
  ('fe-noten', 'fell', 'ungewoehnlich', 0, 'musikzimmer', 1, null), ('ef-noten', 'effekt', 'ungewoehnlich', 0, 'musikzimmer', 1, null),
  ('me-bruederchen', 'melodie', 'ungewoehnlich', 0, 'musikzimmer', 1, null), ('ti-falsch', 'titel', 'ungewoehnlich', 0, 'musikzimmer', 1, null),
  ('st-fluegel', 'sticker', 'selten', 0, 'musikzimmer', 1, null), ('st-opernmochi', 'sticker', 'selten', 0, 'musikzimmer', 1, null),
  ('st-jukebox', 'sticker', 'selten', 0, 'musikzimmer', 1, null), ('kl-bass', 'klick', 'selten', 0, 'musikzimmer', 1, null),
  ('kl-kuhglocke', 'klick', 'selten', 0, 'musikzimmer', 1, null), ('hi-noten', 'himmel', 'selten', 0, 'musikzimmer', 1, null),
  ('mu-klaviatur', 'muster', 'selten', 0, 'musikzimmer', 1, null), ('me-elise', 'melodie', 'selten', 0, 'musikzimmer', 1, null),
  ('ti-erstegeige', 'titel', 'selten', 0, 'musikzimmer', 1, null), ('kl-harfe', 'klick', 'episch', 0, 'musikzimmer', 1, null),
  ('kl-laser', 'klick', 'episch', 0, 'musikzimmer', 1, null), ('hu-kopfhoerer', 'hut', 'episch', 0, 'musikzimmer', 1, null),
  ('st-stradivari', 'sticker', 'episch', 0, 'musikzimmer', 1, null), ('st-plattenspieler', 'sticker', 'episch', 0, 'musikzimmer', 1, null),
  ('de-jazzclub', 'design', 'episch', 0, 'musikzimmer', 1, null), ('de-disco', 'design', 'episch', 0, 'musikzimmer', 1, null),
  ('me-mondschein', 'melodie', 'episch', 0, 'musikzimmer', 1, null), ('ze-taktstock', 'zeiger', 'episch', 0, 'musikzimmer', 1, null),
  ('kl-orchester', 'klick', 'legendaer', 0, 'musikzimmer', 1, null), ('st-goldeneplatte', 'sticker', 'legendaer', 0, 'musikzimmer', 1, null),
  ('ha-mikro', 'hals', 'legendaer', 0, 'musikzimmer', 1, null), ('me-ode', 'melodie', 'legendaer', 0, 'musikzimmer', 1, null),
  ('ti-dirigent', 'titel', 'legendaer', 0, 'musikzimmer', 1, null), ('st-stille', 'sticker', 'mythisch', 0, 'musikzimmer', 1, null),
  ('me-vivaldi', 'melodie', 'mythisch', 0, 'musikzimmer', 1, null), ('st-muenze', 'sticker', 'gewoehnlich', 0, 'schatzkammer', 1, null),
  ('st-sparschwein', 'sticker', 'gewoehnlich', 0, 'schatzkammer', 1, null), ('st-kassenbon', 'sticker', 'gewoehnlich', 0, 'schatzkammer', 1, null),
  ('st-geldbeutel', 'sticker', 'gewoehnlich', 0, 'schatzkammer', 1, null), ('st-schluesselbund', 'sticker', 'gewoehnlich', 0, 'schatzkammer', 1, null),
  ('st-glasperle', 'sticker', 'gewoehnlich', 0, 'schatzkammer', 1, null), ('st-ehrenurkunde', 'sticker', 'gewoehnlich', 0, 'schatzkammer', 1, null),
  ('ti-kleingeld', 'titel', 'gewoehnlich', 0, 'schatzkammer', 1, null), ('ti-sparfuchs', 'titel', 'gewoehnlich', 0, 'schatzkammer', 1, null),
  ('kl-muenzwurf', 'klick', 'gewoehnlich', 0, 'schatzkammer', 1, null), ('st-ring', 'sticker', 'ungewoehnlich', 0, 'schatzkammer', 1, null),
  ('st-medaille', 'sticker', 'ungewoehnlich', 0, 'schatzkammer', 1, null), ('st-geldkoffer', 'sticker', 'ungewoehnlich', 0, 'schatzkammer', 1, null),
  ('st-zylinder', 'sticker', 'ungewoehnlich', 0, 'schatzkammer', 1, null), ('ef-muenzkonfetti', 'effekt', 'ungewoehnlich', 0, 'schatzkammer', 1, null),
  ('hi-geldscheine', 'himmel', 'ungewoehnlich', 0, 'schatzkammer', 1, null), ('fe-kupfer', 'fell', 'ungewoehnlich', 0, 'schatzkammer', 1, null),
  ('ti-trinkgeld', 'titel', 'ungewoehnlich', 0, 'schatzkammer', 1, null), ('ti-boxfan', 'titel', 'selten', 0, 'schatzkammer', 1, null),
  ('st-rubin', 'sticker', 'selten', 0, 'schatzkammer', 1, null), ('st-goldbarren', 'sticker', 'selten', 0, 'schatzkammer', 1, null),
  ('st-perlenschatz', 'sticker', 'selten', 0, 'schatzkammer', 1, null), ('mu-juwelen', 'muster', 'selten', 0, 'schatzkammer', 1, null),
  ('kl-tresor', 'klick', 'selten', 0, 'schatzkammer', 1, null), ('ze-edelstein', 'zeiger', 'selten', 0, 'schatzkammer', 1, null),
  ('sp-adel', 'spruch', 'selten', 0, 'schatzkammer', 1, null), ('st-zepter', 'sticker', 'episch', 0, 'schatzkammer', 1, null),
  ('st-schatztruhe', 'sticker', 'episch', 0, 'schatzkammer', 1, null), ('ha-goldkette', 'hals', 'episch', 0, 'schatzkammer', 1, null),
  ('de-rubin', 'design', 'episch', 0, 'schatzkammer', 1, null), ('de-smaragd', 'design', 'episch', 0, 'schatzkammer', 1, null),
  ('hi-edelsteine', 'himmel', 'episch', 0, 'schatzkammer', 1, null), ('st-krone', 'sticker', 'legendaer', 0, 'schatzkammer', 1, null),
  ('st-pokal', 'sticker', 'legendaer', 0, 'schatzkammer', 1, null), ('ef-muenzen', 'effekt', 'legendaer', 0, 'schatzkammer', 1, null),
  ('de-gold', 'design', 'legendaer', 0, 'schatzkammer', 1, null), ('hu-krone', 'hut', 'legendaer', 0, 'schatzkammer', 1, null),
  ('hu-zylinder', 'hut', 'legendaer', 0, 'schatzkammer', 1, null), ('fe-gold', 'fell', 'legendaer', 0, 'schatzkammer', 1, null),
  ('ti-baron', 'titel', 'legendaer', 0, 'schatzkammer', 1, null), ('ti-legende', 'titel', 'mythisch', 0, 'schatzkammer', 1, null),
  ('st-steindereisen', 'sticker', 'mythisch', 0, 'schatzkammer', 1, null), ('ze-zepter', 'zeiger', 'mythisch', 0, 'schatzkammer', 1, null),
  ('st-wolke', 'sticker', 'gewoehnlich', 0, 'wetter', 1, null), ('st-regenschirm', 'sticker', 'gewoehnlich', 0, 'wetter', 1, null),
  ('st-tropfen', 'sticker', 'gewoehnlich', 0, 'wetter', 1, null), ('st-wind', 'sticker', 'gewoehnlich', 0, 'wetter', 1, null),
  ('st-schneeflocke', 'sticker', 'gewoehnlich', 0, 'wetter', 1, null), ('st-gummistiefel', 'sticker', 'gewoehnlich', 0, 'wetter', 1, null),
  ('st-thermometer', 'sticker', 'gewoehnlich', 0, 'wetter', 1, null), ('st-handschuh', 'sticker', 'gewoehnlich', 0, 'wetter', 1, null),
  ('ti-schirm', 'titel', 'gewoehnlich', 0, 'wetter', 1, null), ('ti-wetterfest', 'titel', 'gewoehnlich', 0, 'wetter', 1, null),
  ('kl-tropfen', 'klick', 'gewoehnlich', 0, 'wetter', 1, null), ('hi-schaefchen', 'himmel', 'gewoehnlich', 0, 'wetter', 1, null),
  ('st-gewitter', 'sticker', 'ungewoehnlich', 0, 'wetter', 1, null), ('st-schneekerl', 'sticker', 'ungewoehnlich', 0, 'wetter', 1, null),
  ('st-regenbogenstueck', 'sticker', 'ungewoehnlich', 0, 'wetter', 1, null), ('st-sonnenbrille', 'sticker', 'ungewoehnlich', 0, 'wetter', 1, null),
  ('st-tornado', 'sticker', 'ungewoehnlich', 0, 'wetter', 1, null), ('fe-wolke', 'fell', 'ungewoehnlich', 0, 'wetter', 1, null),
  ('hi-regen', 'himmel', 'ungewoehnlich', 0, 'wetter', 1, null), ('kl-donner', 'klick', 'ungewoehnlich', 0, 'wetter', 1, null),
  ('ti-wetterfrosch', 'titel', 'ungewoehnlich', 0, 'wetter', 1, null), ('ef-schnee', 'effekt', 'selten', 0, 'wetter', 1, null),
  ('fr-frosti', 'freund', 'selten', 0, 'wetter', 1, null), ('st-eiskristall', 'sticker', 'selten', 0, 'wetter', 1, null),
  ('st-fata', 'sticker', 'selten', 0, 'wetter', 1, null), ('hu-regenwolke', 'hut', 'selten', 0, 'wetter', 1, null),
  ('de-nieselregen', 'design', 'selten', 0, 'wetter', 1, null), ('mu-schneeflocken', 'muster', 'selten', 0, 'wetter', 1, null),
  ('ti-schoenwetter', 'titel', 'selten', 0, 'wetter', 1, null), ('de-vaporwave', 'design', 'episch', 0, 'wetter', 1, null),
  ('de-gewitterfront', 'design', 'episch', 0, 'wetter', 1, null), ('st-blitzglas', 'sticker', 'episch', 0, 'wetter', 1, null),
  ('st-vulkan', 'sticker', 'episch', 0, 'wetter', 1, null), ('ha-winterschal', 'hals', 'episch', 0, 'wetter', 1, null),
  ('sp-wetter', 'spruch', 'episch', 0, 'wetter', 1, null), ('hi-blitze', 'himmel', 'legendaer', 0, 'wetter', 1, null),
  ('st-perfekterschnee', 'sticker', 'legendaer', 0, 'wetter', 1, null), ('fe-blitz', 'fell', 'legendaer', 0, 'wetter', 1, null),
  ('ti-sturm', 'titel', 'legendaer', 0, 'wetter', 1, null), ('de-regenbogen', 'design', 'mythisch', 0, 'wetter', 1, null),
  ('fe-regenbogen', 'fell', 'mythisch', 0, 'wetter', 1, null), ('ef-regenbogen', 'effekt', 'mythisch', 0, 'wetter', 1, null),
  ('st-luftschlange', 'sticker', 'gewoehnlich', 0, 'festsaal', 1, null), ('st-einladung', 'sticker', 'gewoehnlich', 0, 'festsaal', 1, null),
  ('st-glaeser', 'sticker', 'gewoehnlich', 0, 'festsaal', 1, null), ('st-partytroete', 'sticker', 'gewoehnlich', 0, 'festsaal', 1, null),
  ('st-schleife', 'sticker', 'gewoehnlich', 0, 'festsaal', 1, null), ('st-limo', 'sticker', 'gewoehnlich', 0, 'festsaal', 1, null),
  ('st-wunderkerze', 'sticker', 'gewoehnlich', 0, 'festsaal', 1, null), ('ti-partylaune', 'titel', 'gewoehnlich', 0, 'festsaal', 1, null),
  ('ti-buffet', 'titel', 'gewoehnlich', 0, 'festsaal', 1, null), ('kl-troete', 'klick', 'gewoehnlich', 0, 'festsaal', 1, null),
  ('ef-konfetti', 'effekt', 'gewoehnlich', 0, 'festsaal', 1, null), ('st-geschenk', 'sticker', 'ungewoehnlich', 0, 'festsaal', 1, null),
  ('st-tanzen', 'sticker', 'ungewoehnlich', 0, 'festsaal', 1, null), ('st-blumenstrauss', 'sticker', 'ungewoehnlich', 0, 'festsaal', 1, null),
  ('st-pinata', 'sticker', 'ungewoehnlich', 0, 'festsaal', 1, null), ('fe-konfetti', 'fell', 'ungewoehnlich', 0, 'festsaal', 1, null),
  ('hi-konfettiregen', 'himmel', 'ungewoehnlich', 0, 'festsaal', 1, null), ('mu-wimpelkette', 'muster', 'ungewoehnlich', 0, 'festsaal', 1, null),
  ('ti-tanzbaer', 'titel', 'ungewoehnlich', 0, 'festsaal', 1, null), ('st-champagnerturm', 'sticker', 'selten', 0, 'festsaal', 1, null),
  ('st-maskenball', 'sticker', 'selten', 0, 'festsaal', 1, null), ('hu-partyhuetchen', 'hut', 'selten', 0, 'festsaal', 1, null),
  ('me-walzer', 'melodie', 'selten', 0, 'festsaal', 1, null), ('de-wunderkerze', 'design', 'selten', 0, 'festsaal', 1, null),
  ('ze-wunderkerze', 'zeiger', 'selten', 0, 'festsaal', 1, null), ('ti-letztegast', 'titel', 'selten', 0, 'festsaal', 1, null),
  ('ef-feuerwerk', 'effekt', 'episch', 0, 'festsaal', 1, null), ('st-feuerwerk', 'sticker', 'episch', 0, 'festsaal', 1, null),
  ('st-eistorte', 'sticker', 'episch', 0, 'festsaal', 1, null), ('ha-lametta', 'hals', 'episch', 0, 'festsaal', 1, null),
  ('kl-korken', 'klick', 'episch', 0, 'festsaal', 1, null), ('sp-party', 'spruch', 'episch', 0, 'festsaal', 1, null),
  ('st-roterteppich', 'sticker', 'legendaer', 0, 'festsaal', 1, null), ('hi-laternen', 'himmel', 'legendaer', 0, 'festsaal', 1, null),
  ('hu-feuerwerkshut', 'hut', 'legendaer', 0, 'festsaal', 1, null), ('ti-seele', 'titel', 'legendaer', 0, 'festsaal', 1, null),
  ('st-mitternachtstanz', 'sticker', 'mythisch', 0, 'festsaal', 1, null), ('kl-applaus', 'klick', 'mythisch', 0, 'festsaal', 1, null),
  ('st-parkplatz', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null), ('st-einfahrt', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null),
  ('st-verboten', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null), ('st-rauchfrei', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null),
  ('st-handyverbot', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null), ('st-muellmann', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null),
  ('st-trinkwasser', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null), ('st-radverbot', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null),
  ('st-stoppschild', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null), ('st-ampel', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null),
  ('st-haltestelle', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null), ('st-ausrufezeichen', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null),
  ('st-dalang', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null), ('st-zweitetuer', 'sticker', 'gewoehnlich', 0, 'schilder', 1, null),
  ('ti-falschparker', 'titel', 'gewoehnlich', 0, 'schilder', 1, null), ('ti-rotgaenger', 'titel', 'gewoehnlich', 0, 'schilder', 1, null),
  ('ti-umleitung', 'titel', 'gewoehnlich', 0, 'schilder', 1, null), ('kl-ampelpiep', 'klick', 'gewoehnlich', 0, 'schilder', 1, null),
  ('st-schulkinder', 'sticker', 'ungewoehnlich', 0, 'schilder', 1, null), ('st-warndreieck', 'sticker', 'ungewoehnlich', 0, 'schilder', 1, null),
  ('st-notausgang', 'sticker', 'ungewoehnlich', 0, 'schilder', 1, null), ('st-fahrstuhl', 'sticker', 'ungewoehnlich', 0, 'schilder', 1, null),
  ('st-zoll', 'sticker', 'ungewoehnlich', 0, 'schilder', 1, null), ('st-ballast', 'sticker', 'ungewoehnlich', 0, 'schilder', 1, null),
  ('st-barrierefrei', 'sticker', 'ungewoehnlich', 0, 'schilder', 1, null), ('st-recycling', 'sticker', 'ungewoehnlich', 0, 'schilder', 1, null),
  ('st-draussen', 'sticker', 'ungewoehnlich', 0, 'schilder', 1, null), ('st-geblitzt', 'sticker', 'ungewoehnlich', 0, 'schilder', 1, null),
  ('mu-absperrband', 'muster', 'ungewoehnlich', 0, 'schilder', 1, null), ('fe-warnweste', 'fell', 'ungewoehnlich', 0, 'schilder', 1, null),
  ('ti-vorfahrt', 'titel', 'ungewoehnlich', 0, 'schilder', 1, null), ('ti-schilderleser', 'titel', 'ungewoehnlich', 0, 'schilder', 1, null),
  ('st-ubahn', 'sticker', 'selten', 0, 'schilder', 1, null), ('st-auskunft', 'sticker', 'selten', 0, 'schilder', 1, null),
  ('st-keindurchgang', 'sticker', 'selten', 0, 'schilder', 1, null), ('st-wickelraum', 'sticker', 'selten', 0, 'schilder', 1, null),
  ('st-ab18', 'sticker', 'selten', 0, 'schilder', 1, null), ('st-ruhe', 'sticker', 'selten', 0, 'schilder', 1, null),
  ('st-nichtberuehren', 'sticker', 'selten', 0, 'schilder', 1, null), ('st-vollesperrung', 'sticker', 'selten', 0, 'schilder', 1, null),
  ('ef-pfeile', 'effekt', 'selten', 0, 'schilder', 1, null), ('hi-schilderregen', 'himmel', 'selten', 0, 'schilder', 1, null),
  ('ze-einbahn', 'zeiger', 'selten', 0, 'schilder', 1, null), ('hu-pylone', 'hut', 'selten', 0, 'schilder', 1, null),
  ('kl-hupe', 'klick', 'selten', 0, 'schilder', 1, null), ('ti-stvo', 'titel', 'selten', 0, 'schilder', 1, null),
  ('st-kreisverkehr', 'sticker', 'episch', 0, 'schilder', 1, null), ('st-dauerbaustelle', 'sticker', 'episch', 0, 'schilder', 1, null),
  ('st-zebrastreifen', 'sticker', 'episch', 0, 'schilder', 1, null), ('st-endeverbote', 'sticker', 'episch', 0, 'schilder', 1, null),
  ('de-autobahn', 'design', 'episch', 0, 'schilder', 1, null), ('de-baulicht', 'design', 'episch', 0, 'schilder', 1, null),
  ('ha-warnweste', 'hals', 'episch', 0, 'schilder', 1, null), ('ti-baustelle', 'titel', 'episch', 0, 'schilder', 1, null),
  ('st-ortsschild', 'sticker', 'legendaer', 0, 'schilder', 1, null), ('st-schatzschild', 'sticker', 'legendaer', 0, 'schilder', 1, null),
  ('sp-navi', 'spruch', 'legendaer', 0, 'schilder', 1, null), ('ti-schilderminister', 'titel', 'legendaer', 0, 'schilder', 1, null),
  ('st-gruenewelle', 'sticker', 'mythisch', 0, 'schilder', 1, null), ('hu-ampel', 'hut', 'mythisch', 0, 'schilder', 1, null),
  ('st-dienstwagen', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null), ('st-taxi', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null),
  ('st-stadtbus', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null), ('st-eroller', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null),
  ('st-fahrrad', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null), ('st-moped', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null),
  ('st-sattelschlepper', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null), ('st-regionalbahn', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null),
  ('st-strassenbahn', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null), ('st-skateboard', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null),
  ('st-einkaufswagen', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null), ('st-zapfsaeule', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null),
  ('st-gelaendewagen', 'sticker', 'gewoehnlich', 0, 'fuhrpark', 1, null), ('ti-mitfahrer', 'titel', 'gewoehnlich', 0, 'fuhrpark', 1, null),
  ('ti-schulterblick', 'titel', 'gewoehnlich', 0, 'fuhrpark', 1, null), ('ti-parkluecke', 'titel', 'gewoehnlich', 0, 'fuhrpark', 1, null),
  ('kl-anlasser', 'klick', 'gewoehnlich', 0, 'fuhrpark', 1, null), ('st-streifenwagen', 'sticker', 'ungewoehnlich', 0, 'fuhrpark', 1, null),
  ('st-krankenwagen', 'sticker', 'ungewoehnlich', 0, 'fuhrpark', 1, null), ('st-feuerwehr', 'sticker', 'ungewoehnlich', 0, 'fuhrpark', 1, null),
  ('st-motorboot', 'sticker', 'ungewoehnlich', 0, 'fuhrpark', 1, null), ('st-autofaehre', 'sticker', 'ungewoehnlich', 0, 'fuhrpark', 1, null),
  ('st-seilbahn', 'sticker', 'ungewoehnlich', 0, 'fuhrpark', 1, null), ('st-schlitten', 'sticker', 'ungewoehnlich', 0, 'fuhrpark', 1, null),
  ('st-kanu', 'sticker', 'ungewoehnlich', 0, 'fuhrpark', 1, null), ('st-bulli', 'sticker', 'ungewoehnlich', 0, 'fuhrpark', 1, null),
  ('fe-polizei', 'fell', 'ungewoehnlich', 0, 'fuhrpark', 1, null), ('ef-auspuff', 'effekt', 'ungewoehnlich', 0, 'fuhrpark', 1, null),
  ('hi-stosszeit', 'himmel', 'ungewoehnlich', 0, 'fuhrpark', 1, null), ('kl-quietschreifen', 'klick', 'ungewoehnlich', 0, 'fuhrpark', 1, null),
  ('ti-linkespur', 'titel', 'ungewoehnlich', 0, 'fuhrpark', 1, null), ('ti-radfahrer', 'titel', 'ungewoehnlich', 0, 'fuhrpark', 1, null),
  ('st-rennwagen', 'sticker', 'selten', 0, 'fuhrpark', 1, null), ('st-motorrad', 'sticker', 'selten', 0, 'fuhrpark', 1, null),
  ('st-kaffeeflug', 'sticker', 'selten', 0, 'fuhrpark', 1, null), ('st-kreuzfahrt', 'sticker', 'selten', 0, 'fuhrpark', 1, null),
  ('st-dampflok', 'sticker', 'selten', 0, 'fuhrpark', 1, null), ('st-ballonkorb', 'sticker', 'selten', 0, 'fuhrpark', 1, null),
  ('st-limousine', 'sticker', 'selten', 0, 'fuhrpark', 1, null), ('st-abschlepper', 'sticker', 'selten', 0, 'fuhrpark', 1, null),
  ('hu-motorradhelm', 'hut', 'selten', 0, 'fuhrpark', 1, null), ('ze-sportwagen', 'zeiger', 'selten', 0, 'fuhrpark', 1, null),
  ('ti-beifahrer', 'titel', 'selten', 0, 'fuhrpark', 1, null), ('st-privatjet', 'sticker', 'episch', 0, 'fuhrpark', 1, null),
  ('st-schnellzug', 'sticker', 'episch', 0, 'fuhrpark', 1, null), ('st-monstertruck', 'sticker', 'episch', 0, 'fuhrpark', 1, null),
  ('st-gondel', 'sticker', 'episch', 0, 'fuhrpark', 1, null), ('de-zielflagge', 'design', 'episch', 0, 'fuhrpark', 1, null),
  ('fe-karbon', 'fell', 'episch', 0, 'fuhrpark', 1, null), ('sp-fahrlehrer', 'spruch', 'episch', 0, 'fuhrpark', 1, null),
  ('kl-martinshorn', 'klick', 'episch', 0, 'fuhrpark', 1, null), ('ti-chauffeur', 'titel', 'episch', 0, 'fuhrpark', 1, null),
  ('st-kutsche', 'sticker', 'legendaer', 0, 'fuhrpark', 1, null), ('st-schwimmauto', 'sticker', 'legendaer', 0, 'fuhrpark', 1, null),
  ('hu-blaulicht', 'hut', 'legendaer', 0, 'fuhrpark', 1, null), ('ti-einparker', 'titel', 'legendaer', 0, 'fuhrpark', 1, null),
  ('st-flugauto', 'sticker', 'mythisch', 0, 'fuhrpark', 1, null), ('ef-nitro', 'effekt', 'mythisch', 0, 'fuhrpark', 1, null),
  ('st-tomate', 'sticker', 'gewoehnlich', 0, 'markt', 1, null), ('st-gurke', 'sticker', 'gewoehnlich', 0, 'markt', 1, null),
  ('st-kartoffel', 'sticker', 'gewoehnlich', 0, 'markt', 1, null), ('st-brokkoli', 'sticker', 'gewoehnlich', 0, 'markt', 1, null),
  ('st-salat', 'sticker', 'gewoehnlich', 0, 'markt', 1, null), ('st-knoblauch', 'sticker', 'gewoehnlich', 0, 'markt', 1, null),
  ('st-banane', 'sticker', 'gewoehnlich', 0, 'markt', 1, null), ('st-gruenerapfel', 'sticker', 'gewoehnlich', 0, 'markt', 1, null),
  ('st-birne', 'sticker', 'gewoehnlich', 0, 'markt', 1, null), ('st-zitrone', 'sticker', 'gewoehnlich', 0, 'markt', 1, null),
  ('st-mandarine', 'sticker', 'gewoehnlich', 0, 'markt', 1, null), ('st-trauben', 'sticker', 'gewoehnlich', 0, 'markt', 1, null),
  ('st-paprika', 'sticker', 'gewoehnlich', 0, 'markt', 1, null), ('st-erdnuss', 'sticker', 'gewoehnlich', 0, 'markt', 1, null),
  ('st-kastanie', 'sticker', 'gewoehnlich', 0, 'markt', 1, null), ('ti-feilscher', 'titel', 'gewoehnlich', 0, 'markt', 1, null),
  ('ti-beutel', 'titel', 'gewoehnlich', 0, 'markt', 1, null), ('ti-probierer', 'titel', 'gewoehnlich', 0, 'markt', 1, null),
  ('kl-knack', 'klick', 'gewoehnlich', 0, 'markt', 1, null), ('st-kiwi', 'sticker', 'ungewoehnlich', 0, 'markt', 1, null),
  ('st-melone', 'sticker', 'ungewoehnlich', 0, 'markt', 1, null), ('st-ananas', 'sticker', 'ungewoehnlich', 0, 'markt', 1, null),
  ('st-kirschen', 'sticker', 'ungewoehnlich', 0, 'markt', 1, null), ('st-heidelbeeren', 'sticker', 'ungewoehnlich', 0, 'markt', 1, null),
  ('st-kokosnuss', 'sticker', 'ungewoehnlich', 0, 'markt', 1, null), ('st-kaese', 'sticker', 'ungewoehnlich', 0, 'markt', 1, null),
  ('st-baguette', 'sticker', 'ungewoehnlich', 0, 'markt', 1, null), ('st-olive', 'sticker', 'ungewoehnlich', 0, 'markt', 1, null),
  ('st-mango', 'sticker', 'ungewoehnlich', 0, 'markt', 1, null), ('st-avocado', 'sticker', 'ungewoehnlich', 0, 'markt', 1, null),
  ('fe-melone', 'fell', 'ungewoehnlich', 0, 'markt', 1, null), ('mu-kirschen', 'muster', 'ungewoehnlich', 0, 'markt', 1, null),
  ('hi-obstregen', 'himmel', 'ungewoehnlich', 0, 'markt', 1, null), ('kl-scanner', 'klick', 'ungewoehnlich', 0, 'markt', 1, null),
  ('ti-stammkunde', 'titel', 'ungewoehnlich', 0, 'markt', 1, null), ('ti-reifetest', 'titel', 'ungewoehnlich', 0, 'markt', 1, null),
  ('st-croissant', 'sticker', 'selten', 0, 'markt', 1, null), ('st-trueffelschwein', 'sticker', 'selten', 0, 'markt', 1, null),
  ('st-undercover', 'sticker', 'selten', 0, 'markt', 1, null), ('st-tomatenprozess', 'sticker', 'selten', 0, 'markt', 1, null),
  ('st-zwiebelverhoer', 'sticker', 'selten', 0, 'markt', 1, null), ('st-extrascharf', 'sticker', 'selten', 0, 'markt', 1, null),
  ('st-wurmdrin', 'sticker', 'selten', 0, 'markt', 1, null), ('ef-beeren', 'effekt', 'selten', 0, 'markt', 1, null),
  ('hu-ananas', 'hut', 'selten', 0, 'markt', 1, null), ('ha-knoblauchkette', 'hals', 'selten', 0, 'markt', 1, null),
  ('ti-traubensaft', 'titel', 'selten', 0, 'markt', 1, null), ('st-bananenkunst', 'sticker', 'episch', 0, 'markt', 1, null),
  ('st-kartoffelkoenig', 'sticker', 'episch', 0, 'markt', 1, null), ('st-kaesewohnung', 'sticker', 'episch', 0, 'markt', 1, null),
  ('st-baumelmelone', 'sticker', 'episch', 0, 'markt', 1, null), ('de-zitronenlimo', 'design', 'episch', 0, 'markt', 1, null),
  ('de-waldbeere', 'design', 'episch', 0, 'markt', 1, null), ('ze-banane', 'zeiger', 'episch', 0, 'markt', 1, null),
  ('sp-marktschreier', 'spruch', 'episch', 0, 'markt', 1, null), ('ti-verkaufstalent', 'titel', 'episch', 0, 'markt', 1, null),
  ('st-preisgurke', 'sticker', 'legendaer', 0, 'markt', 1, null), ('st-kaisermelone', 'sticker', 'legendaer', 0, 'markt', 1, null),
  ('hu-obstkorb', 'hut', 'legendaer', 0, 'markt', 1, null), ('ti-suedfruechte', 'titel', 'legendaer', 0, 'markt', 1, null),
  ('st-ersterapfel', 'sticker', 'mythisch', 0, 'markt', 1, null), ('fe-drachenfrucht', 'fell', 'mythisch', 0, 'markt', 1, null),
  ('st-widder', 'sticker', 'gewoehnlich', 0, 'horoskop', 1, null), ('st-stier', 'sticker', 'gewoehnlich', 0, 'horoskop', 1, null),
  ('st-zwillinge', 'sticker', 'gewoehnlich', 0, 'horoskop', 1, null), ('st-krebs', 'sticker', 'gewoehnlich', 0, 'horoskop', 1, null),
  ('st-loewin', 'sticker', 'gewoehnlich', 0, 'horoskop', 1, null), ('st-jungfrau', 'sticker', 'gewoehnlich', 0, 'horoskop', 1, null),
  ('st-glueckszahl', 'sticker', 'gewoehnlich', 0, 'horoskop', 1, null), ('st-kaffeesatz', 'sticker', 'gewoehnlich', 0, 'horoskop', 1, null),
  ('st-zunehmend', 'sticker', 'gewoehnlich', 0, 'horoskop', 1, null), ('st-abnehmend', 'sticker', 'gewoehnlich', 0, 'horoskop', 1, null),
  ('st-sternzeitung', 'sticker', 'gewoehnlich', 0, 'horoskop', 1, null), ('ti-aszendent', 'titel', 'gewoehnlich', 0, 'horoskop', 1, null),
  ('ti-unglaeubig', 'titel', 'gewoehnlich', 0, 'horoskop', 1, null), ('ti-karma', 'titel', 'gewoehnlich', 0, 'horoskop', 1, null),
  ('kl-schicksal', 'klick', 'gewoehnlich', 0, 'horoskop', 1, null), ('st-waagezeichen', 'sticker', 'ungewoehnlich', 0, 'horoskop', 1, null),
  ('st-skorpion', 'sticker', 'ungewoehnlich', 0, 'horoskop', 1, null), ('st-schuetze', 'sticker', 'ungewoehnlich', 0, 'horoskop', 1, null),
  ('st-steinbock', 'sticker', 'ungewoehnlich', 0, 'horoskop', 1, null), ('st-wassermann', 'sticker', 'ungewoehnlich', 0, 'horoskop', 1, null),
  ('st-fische', 'sticker', 'ungewoehnlich', 0, 'horoskop', 1, null), ('st-handlinie', 'sticker', 'ungewoehnlich', 0, 'horoskop', 1, null),
  ('st-zauberacht', 'sticker', 'ungewoehnlich', 0, 'horoskop', 1, null), ('mu-mondphasen', 'muster', 'ungewoehnlich', 0, 'horoskop', 1, null),
  ('fe-sternbild', 'fell', 'ungewoehnlich', 0, 'horoskop', 1, null), ('ti-merkur', 'titel', 'ungewoehnlich', 0, 'horoskop', 1, null),
  ('ti-bauchgefuehl', 'titel', 'ungewoehnlich', 0, 'horoskop', 1, null), ('st-schlangentraeger', 'sticker', 'selten', 0, 'horoskop', 1, null),
  ('st-tarot', 'sticker', 'selten', 0, 'horoskop', 1, null), ('st-universum', 'sticker', 'selten', 0, 'horoskop', 1, null),
  ('st-glueckstag', 'sticker', 'selten', 0, 'horoskop', 1, null), ('st-neumond', 'sticker', 'selten', 0, 'horoskop', 1, null),
  ('ef-sternzeichen', 'effekt', 'selten', 0, 'horoskop', 1, null), ('hu-mondreif', 'hut', 'selten', 0, 'horoskop', 1, null),
  ('hi-tierkreis', 'himmel', 'selten', 0, 'horoskop', 1, null), ('ze-kristallkugel', 'zeiger', 'selten', 0, 'horoskop', 1, null),
  ('ti-orakelspruch', 'titel', 'selten', 0, 'horoskop', 1, null), ('st-ruecklaeufig', 'sticker', 'episch', 0, 'horoskop', 1, null),
  ('st-mondgesicht', 'sticker', 'episch', 0, 'horoskop', 1, null), ('st-glueckspilz', 'sticker', 'episch', 0, 'horoskop', 1, null),
  ('de-kristallkugel', 'design', 'episch', 0, 'horoskop', 1, null), ('de-silbermond', 'design', 'episch', 0, 'horoskop', 1, null),
  ('sp-horoskop', 'spruch', 'episch', 0, 'horoskop', 1, null), ('ha-mondkette', 'hals', 'episch', 0, 'horoskop', 1, null),
  ('ti-sternendeuter', 'titel', 'episch', 0, 'horoskop', 1, null), ('st-sternurkunde', 'sticker', 'legendaer', 0, 'horoskop', 1, null),
  ('me-funkelstern', 'melodie', 'legendaer', 0, 'horoskop', 1, null), ('ti-bevorzugt', 'titel', 'legendaer', 0, 'horoskop', 1, null),
  ('st-grossermochi', 'sticker', 'mythisch', 0, 'horoskop', 1, null), ('ef-sternbildspur', 'effekt', 'mythisch', 0, 'horoskop', 1, null),
  ('st-pflaster', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null), ('st-spritze', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null),
  ('st-tablette', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null), ('st-zahn', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null),
  ('st-knochen', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null), ('st-ruecksicht', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null),
  ('st-fieber', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null), ('st-beule', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null),
  ('st-niesen', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null), ('st-zahnbuerste', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null),
  ('st-seife', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null), ('st-handcreme', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null),
  ('st-wartestuhl', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null), ('st-ganzohr', 'sticker', 'gewoehnlich', 0, 'praxis', 1, null),
  ('ti-pflasterdabei', 'titel', 'gewoehnlich', 0, 'praxis', 1, null), ('ti-gegoogelt', 'titel', 'gewoehnlich', 0, 'praxis', 1, null),
  ('ti-wartezimmer', 'titel', 'gewoehnlich', 0, 'praxis', 1, null), ('kl-herzmonitor', 'klick', 'gewoehnlich', 0, 'praxis', 1, null),
  ('st-stethoskop', 'sticker', 'ungewoehnlich', 0, 'praxis', 1, null), ('st-mikrobe', 'sticker', 'ungewoehnlich', 0, 'praxis', 1, null),
  ('st-blutprobe', 'sticker', 'ungewoehnlich', 0, 'praxis', 1, null), ('st-krankenhaus', 'sticker', 'ungewoehnlich', 0, 'praxis', 1, null),
  ('st-durchatmen', 'sticker', 'ungewoehnlich', 0, 'praxis', 1, null), ('st-sehtest', 'sticker', 'ungewoehnlich', 0, 'praxis', 1, null),
  ('st-beinprothese', 'sticker', 'ungewoehnlich', 0, 'praxis', 1, null), ('st-hoergeraet', 'sticker', 'ungewoehnlich', 0, 'praxis', 1, null),
  ('st-nervenkostuem', 'sticker', 'ungewoehnlich', 0, 'praxis', 1, null), ('st-kur', 'sticker', 'ungewoehnlich', 0, 'praxis', 1, null),
  ('fe-pflaster', 'fell', 'ungewoehnlich', 0, 'praxis', 1, null), ('mu-pflaster', 'muster', 'ungewoehnlich', 0, 'praxis', 1, null),
  ('ef-pillen', 'effekt', 'ungewoehnlich', 0, 'praxis', 1, null), ('kl-hatschi', 'klick', 'ungewoehnlich', 0, 'praxis', 1, null),
  ('ti-attest', 'titel', 'ungewoehnlich', 0, 'praxis', 1, null), ('ti-sportbefreit', 'titel', 'ungewoehnlich', 0, 'praxis', 1, null),
  ('st-roentgen', 'sticker', 'selten', 0, 'praxis', 1, null), ('st-dna', 'sticker', 'selten', 0, 'praxis', 1, null),
  ('st-petrischale', 'sticker', 'selten', 0, 'praxis', 1, null), ('st-rechtesherz', 'sticker', 'selten', 0, 'praxis', 1, null),
  ('st-pflegekraft', 'sticker', 'selten', 0, 'praxis', 1, null), ('st-teddyklinik', 'sticker', 'selten', 0, 'praxis', 1, null),
  ('st-notfalltee', 'sticker', 'selten', 0, 'praxis', 1, null), ('hu-verband', 'hut', 'selten', 0, 'praxis', 1, null),
  ('ha-stethoskop', 'hals', 'selten', 0, 'praxis', 1, null), ('ze-spritze', 'zeiger', 'selten', 0, 'praxis', 1, null),
  ('hi-bazillen', 'himmel', 'selten', 0, 'praxis', 1, null), ('ti-chefarzt', 'titel', 'selten', 0, 'praxis', 1, null),
  ('st-placebo', 'sticker', 'episch', 0, 'praxis', 1, null), ('st-leicheimkeller', 'sticker', 'episch', 0, 'praxis', 1, null),
  ('st-bionikarm', 'sticker', 'episch', 0, 'praxis', 1, null), ('de-apotheke', 'design', 'episch', 0, 'praxis', 1, null),
  ('sp-doktor', 'spruch', 'episch', 0, 'praxis', 1, null), ('ti-wunder', 'titel', 'episch', 0, 'praxis', 1, null),
  ('st-hippokrates', 'sticker', 'legendaer', 0, 'praxis', 1, null), ('hu-stirnspiegel', 'hut', 'legendaer', 0, 'praxis', 1, null),
  ('ti-unkaputtbar', 'titel', 'legendaer', 0, 'praxis', 1, null), ('st-jungbrunnen', 'sticker', 'mythisch', 0, 'praxis', 1, null),
  ('fe-mumie', 'fell', 'mythisch', 0, 'praxis', 1, null), ('st-basketball', 'sticker', 'gewoehnlich', 0, 'sport', 1, null),
  ('st-tennisball', 'sticker', 'gewoehnlich', 0, 'sport', 1, null), ('st-volleyball', 'sticker', 'gewoehnlich', 0, 'sport', 1, null),
  ('st-tischtennis', 'sticker', 'gewoehnlich', 0, 'sport', 1, null), ('st-federball', 'sticker', 'gewoehnlich', 0, 'sport', 1, null),
  ('st-baseball', 'sticker', 'gewoehnlich', 0, 'sport', 1, null), ('st-football', 'sticker', 'gewoehnlich', 0, 'sport', 1, null),
  ('st-laufschuh', 'sticker', 'gewoehnlich', 0, 'sport', 1, null), ('st-altestrikot', 'sticker', 'gewoehnlich', 0, 'sport', 1, null),
  ('st-sporthose', 'sticker', 'gewoehnlich', 0, 'sport', 1, null), ('st-ski', 'sticker', 'gewoehnlich', 0, 'sport', 1, null),
  ('st-purzelbaum', 'sticker', 'gewoehnlich', 0, 'sport', 1, null), ('st-stoppuhr', 'sticker', 'gewoehnlich', 0, 'sport', 1, null),
  ('st-bowling', 'sticker', 'gewoehnlich', 0, 'sport', 1, null), ('st-frisbee', 'sticker', 'gewoehnlich', 0, 'sport', 1, null),
  ('ti-ersatzbank', 'titel', 'gewoehnlich', 0, 'sport', 1, null), ('ti-zuschauer', 'titel', 'gewoehnlich', 0, 'sport', 1, null),
  ('ti-muskelkater', 'titel', 'gewoehnlich', 0, 'sport', 1, null), ('kl-pingpong', 'klick', 'gewoehnlich', 0, 'sport', 1, null),
  ('st-boxhandschuh', 'sticker', 'ungewoehnlich', 0, 'sport', 1, null), ('st-weissergurt', 'sticker', 'ungewoehnlich', 0, 'sport', 1, null),
  ('st-loch19', 'sticker', 'ungewoehnlich', 0, 'sport', 1, null), ('st-angel', 'sticker', 'ungewoehnlich', 0, 'sport', 1, null),
  ('st-rollschuh', 'sticker', 'ungewoehnlich', 0, 'sport', 1, null), ('st-schlittschuh', 'sticker', 'ungewoehnlich', 0, 'sport', 1, null),
  ('st-hantelbank', 'sticker', 'ungewoehnlich', 0, 'sport', 1, null), ('st-kletterwand', 'sticker', 'ungewoehnlich', 0, 'sport', 1, null),
  ('st-pferderennen', 'sticker', 'ungewoehnlich', 0, 'sport', 1, null), ('st-silbermedaille', 'sticker', 'ungewoehnlich', 0, 'sport', 1, null),
  ('st-surfbrett', 'sticker', 'ungewoehnlich', 0, 'sport', 1, null), ('fe-fussball', 'fell', 'ungewoehnlich', 0, 'sport', 1, null),
  ('mu-baelle', 'muster', 'ungewoehnlich', 0, 'sport', 1, null), ('hi-baelleregen', 'himmel', 'ungewoehnlich', 0, 'sport', 1, null),
  ('kl-trillerpfeife', 'klick', 'ungewoehnlich', 0, 'sport', 1, null), ('ti-dritte', 'titel', 'ungewoehnlich', 0, 'sport', 1, null),
  ('ti-aufwaermen', 'titel', 'ungewoehnlich', 0, 'sport', 1, null), ('st-eishockey', 'sticker', 'selten', 0, 'sport', 1, null),
  ('st-fechtduell', 'sticker', 'selten', 0, 'sport', 1, null), ('st-curling', 'sticker', 'selten', 0, 'sport', 1, null),
  ('st-pfeilbogen', 'sticker', 'selten', 0, 'sport', 1, null), ('st-volltreffer', 'sticker', 'selten', 0, 'sport', 1, null),
  ('st-wasserball', 'sticker', 'selten', 0, 'sport', 1, null), ('st-marathonschnecke', 'sticker', 'selten', 0, 'sport', 1, null),
  ('st-gelbekarte', 'sticker', 'selten', 0, 'sport', 1, null), ('st-videobeweis', 'sticker', 'selten', 0, 'sport', 1, null),
  ('hu-schweissband', 'hut', 'selten', 0, 'sport', 1, null), ('hu-basecap', 'hut', 'selten', 0, 'sport', 1, null),
  ('ha-goldmedaille', 'hals', 'selten', 0, 'sport', 1, null), ('ef-medaillen', 'effekt', 'selten', 0, 'sport', 1, null),
  ('ti-eigentor', 'titel', 'selten', 0, 'sport', 1, null), ('st-mitarbeitergespraech', 'sticker', 'episch', 0, 'sport', 1, null),
  ('st-elfmeter', 'sticker', 'episch', 0, 'sport', 1, null), ('st-hasenrekord', 'sticker', 'episch', 0, 'sport', 1, null),
  ('de-flutlicht', 'design', 'episch', 0, 'sport', 1, null), ('de-aerobic', 'design', 'episch', 0, 'sport', 1, null),
  ('ze-dart', 'zeiger', 'episch', 0, 'sport', 1, null), ('sp-trainer', 'spruch', 'episch', 0, 'sport', 1, null),
  ('ti-sportabzeichen', 'titel', 'episch', 0, 'sport', 1, null), ('st-ironmochi', 'sticker', 'legendaer', 0, 'sport', 1, null),
  ('hu-fackel', 'hut', 'legendaer', 0, 'sport', 1, null), ('me-cancan', 'melodie', 'legendaer', 0, 'sport', 1, null),
  ('ti-sitzgold', 'titel', 'legendaer', 0, 'sport', 1, null), ('st-wanderpokal', 'sticker', 'mythisch', 0, 'sport', 1, null),
  ('hi-meisterfeier', 'himmel', 'mythisch', 0, 'sport', 1, null), ('st-schnecke', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null),
  ('st-ameisenstrasse', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null), ('st-grillenzirpen', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null),
  ('st-spinne', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null), ('st-kaefer', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null),
  ('st-kakerlake', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null), ('st-stubenfliege', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null),
  ('st-regenwurm', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null), ('st-eidechse', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null),
  ('st-schlange', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null), ('st-muecke', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null),
  ('st-tausendfuessler', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null), ('st-krokodil', 'sticker', 'gewoehnlich', 0, 'krabbel', 1, null),
  ('ti-schneckenpost', 'titel', 'gewoehnlich', 0, 'krabbel', 1, null), ('ti-raupenphase', 'titel', 'gewoehnlich', 0, 'krabbel', 1, null),
  ('ti-bienchen', 'titel', 'gewoehnlich', 0, 'krabbel', 1, null), ('kl-summen', 'klick', 'gewoehnlich', 0, 'krabbel', 1, null),
  ('st-skorpiontier', 'sticker', 'ungewoehnlich', 0, 'krabbel', 1, null), ('st-chamaeleon', 'sticker', 'ungewoehnlich', 0, 'krabbel', 1, null),
  ('st-obdachschnecke', 'sticker', 'ungewoehnlich', 0, 'krabbel', 1, null), ('st-bienenkoenigin', 'sticker', 'ungewoehnlich', 0, 'krabbel', 1, null),
  ('st-vorhernachher', 'sticker', 'ungewoehnlich', 0, 'krabbel', 1, null), ('st-froschmittag', 'sticker', 'ungewoehnlich', 0, 'krabbel', 1, null),
  ('st-turboschildkroete', 'sticker', 'ungewoehnlich', 0, 'krabbel', 1, null), ('st-webdesignerin', 'sticker', 'ungewoehnlich', 0, 'krabbel', 1, null),
  ('st-wespe', 'sticker', 'ungewoehnlich', 0, 'krabbel', 1, null), ('fe-hummel', 'fell', 'ungewoehnlich', 0, 'krabbel', 1, null),
  ('mu-bienenwaben', 'muster', 'ungewoehnlich', 0, 'krabbel', 1, null), ('hi-schmetterlinge', 'himmel', 'ungewoehnlich', 0, 'krabbel', 1, null),
  ('kl-quak', 'klick', 'ungewoehnlich', 0, 'krabbel', 1, null), ('ti-spinnenretter', 'titel', 'ungewoehnlich', 0, 'krabbel', 1, null),
  ('ti-traglast', 'titel', 'ungewoehnlich', 0, 'krabbel', 1, null), ('st-gottesanbeterin', 'sticker', 'selten', 0, 'krabbel', 1, null),
  ('st-glueckskaefer', 'sticker', 'selten', 0, 'krabbel', 1, null), ('st-skarabaeus', 'sticker', 'selten', 0, 'krabbel', 1, null),
  ('st-beschwoerung', 'sticker', 'selten', 0, 'krabbel', 1, null), ('st-drachenpraktikant', 'sticker', 'selten', 0, 'krabbel', 1, null),
  ('st-froschwetter', 'sticker', 'selten', 0, 'krabbel', 1, null), ('ef-ameisen', 'effekt', 'selten', 0, 'krabbel', 1, null),
  ('hu-fuehler', 'hut', 'selten', 0, 'krabbel', 1, null), ('hu-schneckenhaus', 'hut', 'selten', 0, 'krabbel', 1, null),
  ('ze-schnecke', 'zeiger', 'selten', 0, 'krabbel', 1, null), ('ti-netzwerker', 'titel', 'selten', 0, 'krabbel', 1, null),
  ('st-schmetterlingseffekt', 'sticker', 'episch', 0, 'krabbel', 1, null), ('st-spinnenkanzlei', 'sticker', 'episch', 0, 'krabbel', 1, null),
  ('st-keinhut', 'sticker', 'episch', 0, 'krabbel', 1, null), ('de-honigwabe', 'design', 'episch', 0, 'krabbel', 1, null),
  ('ha-bienenschal', 'hals', 'episch', 0, 'krabbel', 1, null), ('sp-schnecke', 'spruch', 'episch', 0, 'krabbel', 1, null),
  ('ti-geschluepft', 'titel', 'episch', 0, 'krabbel', 1, null), ('st-goldkaefer', 'sticker', 'legendaer', 0, 'krabbel', 1, null),
  ('me-hummelflug', 'melodie', 'legendaer', 0, 'krabbel', 1, null), ('ti-bienenstock', 'titel', 'legendaer', 0, 'krabbel', 1, null),
  ('st-midgardschlange', 'sticker', 'mythisch', 0, 'krabbel', 1, null), ('fe-schmetterling', 'fell', 'mythisch', 0, 'krabbel', 1, null),
  ('st-grinsen', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null), ('st-lachtraenen', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null),
  ('st-schweissperle', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null), ('st-zwinkern', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null),
  ('st-herzaugen', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null), ('st-hmm', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null),
  ('st-augenrollen', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null), ('st-muede', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null),
  ('st-drama', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null), ('st-rotvorwut', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null),
  ('st-kuesschen', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null), ('st-zungeraus', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null),
  ('st-keinkommentar', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null), ('st-allesbestens', 'sticker', 'gewoehnlich', 0, 'gefuehle', 1, null),
  ('ti-malsomalso', 'titel', 'gewoehnlich', 0, 'gefuehle', 1, null), ('ti-gutelaune', 'titel', 'gewoehnlich', 0, 'gefuehle', 1, null),
  ('ti-sarkasmus', 'titel', 'gewoehnlich', 0, 'gefuehle', 1, null), ('kl-kichern', 'klick', 'gewoehnlich', 0, 'gefuehle', 1, null),
  ('st-kopfexplosion', 'sticker', 'ungewoehnlich', 0, 'gefuehle', 1, null), ('st-mundzu', 'sticker', 'ungewoehnlich', 0, 'gefuehle', 1, null),
  ('st-ganzgenau', 'sticker', 'ungewoehnlich', 0, 'gefuehle', 1, null), ('st-umarmung', 'sticker', 'ungewoehnlich', 0, 'gefuehle', 1, null),
  ('st-gaehnen', 'sticker', 'ungewoehnlich', 0, 'gefuehle', 1, null), ('st-langenase', 'sticker', 'ungewoehnlich', 0, 'gefuehle', 1, null),
  ('st-bittebitte', 'sticker', 'ungewoehnlich', 0, 'gefuehle', 1, null), ('st-teampulli', 'sticker', 'ungewoehnlich', 0, 'gefuehle', 1, null),
  ('st-teamventilator', 'sticker', 'ungewoehnlich', 0, 'gefuehle', 1, null), ('st-handstirn', 'sticker', 'ungewoehnlich', 0, 'gefuehle', 1, null),
  ('st-schulterzucken', 'sticker', 'ungewoehnlich', 0, 'gefuehle', 1, null), ('fe-erroetet', 'fell', 'ungewoehnlich', 0, 'gefuehle', 1, null),
  ('mu-gesichter', 'muster', 'ungewoehnlich', 0, 'gefuehle', 1, null), ('ef-smileys', 'effekt', 'ungewoehnlich', 0, 'gefuehle', 1, null),
  ('hi-gedanken', 'himmel', 'ungewoehnlich', 0, 'gefuehle', 1, null), ('kl-seufzer', 'klick', 'ungewoehnlich', 0, 'gefuehle', 1, null),
  ('ti-tierfilm', 'titel', 'ungewoehnlich', 0, 'gefuehle', 1, null), ('ti-pokerface', 'titel', 'ungewoehnlich', 0, 'gefuehle', 1, null),
  ('st-selbstreflexion', 'sticker', 'selten', 0, 'gefuehle', 1, null), ('st-dritterkaffee', 'sticker', 'selten', 0, 'gefuehle', 1, null),
  ('st-unschuldslamm', 'sticker', 'selten', 0, 'gefuehle', 1, null), ('st-schelm', 'sticker', 'selten', 0, 'gefuehle', 1, null),
  ('st-schwindelig', 'sticker', 'selten', 0, 'gefuehle', 1, null), ('st-kostennote', 'sticker', 'selten', 0, 'gefuehle', 1, null),
  ('st-cowboy', 'sticker', 'selten', 0, 'gefuehle', 1, null), ('st-unauffaellig', 'sticker', 'selten', 0, 'gefuehle', 1, null),
  ('hu-tarnbrille', 'hut', 'selten', 0, 'gefuehle', 1, null), ('ze-zeigefinger', 'zeiger', 'selten', 0, 'gefuehle', 1, null),
  ('ti-zweitesfruehstueck', 'titel', 'selten', 0, 'gefuehle', 1, null), ('st-achterbahn', 'sticker', 'episch', 0, 'gefuehle', 1, null),
  ('st-innereruhe', 'sticker', 'episch', 0, 'gefuehle', 1, null), ('st-bauchschmetterlinge', 'sticker', 'episch', 0, 'gefuehle', 1, null),
  ('de-rosarot', 'design', 'episch', 0, 'gefuehle', 1, null), ('de-entspannt', 'design', 'episch', 0, 'gefuehle', 1, null),
  ('sp-drama', 'spruch', 'episch', 0, 'gefuehle', 1, null), ('ti-gefuehlvoll', 'titel', 'episch', 0, 'gefuehle', 1, null),
  ('st-begeisterung', 'sticker', 'legendaer', 0, 'gefuehle', 1, null), ('ha-medaillon', 'hals', 'legendaer', 0, 'gefuehle', 1, null),
  ('ti-sonnenschein', 'titel', 'legendaer', 0, 'gefuehle', 1, null), ('st-nirwana', 'sticker', 'mythisch', 0, 'gefuehle', 1, null),
  ('ef-zuneigung', 'effekt', 'mythisch', 0, 'gefuehle', 1, null), ('st-koffer', 'sticker', 'gewoehnlich', 0, 'reise', 1, null),
  ('st-flugzeug', 'sticker', 'gewoehnlich', 0, 'reise', 1, null), ('st-rucksack', 'sticker', 'gewoehnlich', 0, 'reise', 1, null),
  ('st-strandschirm', 'sticker', 'gewoehnlich', 0, 'reise', 1, null), ('st-fotoapparat', 'sticker', 'gewoehnlich', 0, 'reise', 1, null),
  ('st-ansichtskarte', 'sticker', 'gewoehnlich', 0, 'reise', 1, null), ('st-hotel', 'sticker', 'gewoehnlich', 0, 'reise', 1, null),
  ('st-bikini', 'sticker', 'gewoehnlich', 0, 'reise', 1, null), ('st-schirmchen', 'sticker', 'gewoehnlich', 0, 'reise', 1, null),
  ('st-palme', 'sticker', 'gewoehnlich', 0, 'reise', 1, null), ('st-gepaeckband', 'sticker', 'gewoehnlich', 0, 'reise', 1, null),
  ('st-passkontrolle', 'sticker', 'gewoehnlich', 0, 'reise', 1, null), ('st-abflug', 'sticker', 'gewoehnlich', 0, 'reise', 1, null),
  ('st-ankunft', 'sticker', 'gewoehnlich', 0, 'reise', 1, null), ('ti-handgepaeck', 'titel', 'gewoehnlich', 0, 'reise', 1, null),
  ('ti-fensterplatz', 'titel', 'gewoehnlich', 0, 'reise', 1, null), ('ti-fernweh', 'titel', 'gewoehnlich', 0, 'reise', 1, null),
  ('kl-rollkoffer', 'klick', 'gewoehnlich', 0, 'reise', 1, null), ('st-kamel', 'sticker', 'ungewoehnlich', 0, 'reise', 1, null),
  ('st-trampeltier', 'sticker', 'ungewoehnlich', 0, 'reise', 1, null), ('st-inselchen', 'sticker', 'ungewoehnlich', 0, 'reise', 1, null),
  ('st-reserviert', 'sticker', 'ungewoehnlich', 0, 'reise', 1, null), ('st-jetlag', 'sticker', 'ungewoehnlich', 0, 'reise', 1, null),
  ('st-zipfelberg', 'sticker', 'ungewoehnlich', 0, 'reise', 1, null), ('st-vieledaecher', 'sticker', 'ungewoehnlich', 0, 'reise', 1, null),
  ('st-reisepass', 'sticker', 'ungewoehnlich', 0, 'reise', 1, null), ('st-sprachfuehrer', 'sticker', 'ungewoehnlich', 0, 'reise', 1, null),
  ('st-minibar', 'sticker', 'ungewoehnlich', 0, 'reise', 1, null), ('st-schneekugel', 'sticker', 'ungewoehnlich', 0, 'reise', 1, null),
  ('fe-sandstrand', 'fell', 'ungewoehnlich', 0, 'reise', 1, null), ('mu-passstempel', 'muster', 'ungewoehnlich', 0, 'reise', 1, null),
  ('hi-luftverkehr', 'himmel', 'ungewoehnlich', 0, 'reise', 1, null), ('kl-flughafengong', 'klick', 'ungewoehnlich', 0, 'reise', 1, null),
  ('ti-fruehda', 'titel', 'ungewoehnlich', 0, 'reise', 1, null), ('ti-allinclusive', 'titel', 'ungewoehnlich', 0, 'reise', 1, null),
  ('st-zeitzonen', 'sticker', 'selten', 0, 'reise', 1, null), ('st-katalogstrand', 'sticker', 'selten', 0, 'reise', 1, null),
  ('st-weitgereist', 'sticker', 'selten', 0, 'reise', 1, null), ('st-schnorchel', 'sticker', 'selten', 0, 'reise', 1, null),
  ('st-schieferturm', 'sticker', 'selten', 0, 'reise', 1, null), ('st-roadtrip', 'sticker', 'selten', 0, 'reise', 1, null),
  ('st-reisegruppe', 'sticker', 'selten', 0, 'reise', 1, null), ('st-igluhotel', 'sticker', 'selten', 0, 'reise', 1, null),
  ('hu-tropenhelm', 'hut', 'selten', 0, 'reise', 1, null), ('ha-kamera', 'hals', 'selten', 0, 'reise', 1, null),
  ('ti-upgrade', 'titel', 'selten', 0, 'reise', 1, null), ('st-karawane', 'sticker', 'episch', 0, 'reise', 1, null),
  ('st-arena', 'sticker', 'episch', 0, 'reise', 1, null), ('st-superzug', 'sticker', 'episch', 0, 'reise', 1, null),
  ('st-weltreise', 'sticker', 'episch', 0, 'reise', 1, null), ('de-karibik', 'design', 'episch', 0, 'reise', 1, null),
  ('sp-reiseleiter', 'spruch', 'episch', 0, 'reise', 1, null), ('ze-bordkarte', 'zeiger', 'episch', 0, 'reise', 1, null),
  ('ti-weltenbummler', 'titel', 'episch', 0, 'reise', 1, null), ('st-ersteklasse', 'sticker', 'legendaer', 0, 'reise', 1, null),
  ('st-letzterurlaubstag', 'sticker', 'legendaer', 0, 'reise', 1, null), ('hu-sombrero', 'hut', 'legendaer', 0, 'reise', 1, null),
  ('ti-buffetbotschaft', 'titel', 'legendaer', 0, 'reise', 1, null), ('st-eldorado', 'sticker', 'mythisch', 0, 'reise', 1, null),
  ('fe-weltkugel', 'fell', 'mythisch', 0, 'reise', 1, null), ('st-schraubenschluessel', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null),
  ('st-schraube', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null), ('st-schraubendreher', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null),
  ('st-saege', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null), ('st-eimer', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null),
  ('st-holzscheit', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null), ('st-taschenlampe', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null),
  ('st-stecker', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null), ('st-feuerloescher', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null),
  ('st-wasserhahn', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null), ('st-klodeckel', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null),
  ('st-dusche', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null), ('st-fenster', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null),
  ('st-bauhelfer', 'sticker', 'gewoehnlich', 0, 'werkstatt', 1, null), ('ti-linkehaende', 'titel', 'gewoehnlich', 0, 'werkstatt', 1, null),
  ('ti-passtschon', 'titel', 'gewoehnlich', 0, 'werkstatt', 1, null), ('ti-provisorium', 'titel', 'gewoehnlich', 0, 'werkstatt', 1, null),
  ('kl-akkuschrauber', 'klick', 'gewoehnlich', 0, 'werkstatt', 1, null), ('st-axt', 'sticker', 'ungewoehnlich', 0, 'werkstatt', 1, null),
  ('st-werkzeugkreuz', 'sticker', 'ungewoehnlich', 0, 'werkstatt', 1, null), ('st-badewanne', 'sticker', 'ungewoehnlich', 0, 'werkstatt', 1, null),
  ('st-haken', 'sticker', 'ungewoehnlich', 0, 'werkstatt', 1, null), ('st-schutzhelm', 'sticker', 'ungewoehnlich', 0, 'werkstatt', 1, null),
  ('st-farbrolle', 'sticker', 'ungewoehnlich', 0, 'werkstatt', 1, null), ('st-kleiderschrankteile', 'sticker', 'ungewoehnlich', 0, 'werkstatt', 1, null),
  ('st-uebrigeschraube', 'sticker', 'ungewoehnlich', 0, 'werkstatt', 1, null), ('st-heimlichloch', 'sticker', 'ungewoehnlich', 0, 'werkstatt', 1, null),
  ('st-laerm', 'sticker', 'ungewoehnlich', 0, 'werkstatt', 1, null), ('st-rohrbruch', 'sticker', 'ungewoehnlich', 0, 'werkstatt', 1, null),
  ('fe-beton', 'fell', 'ungewoehnlich', 0, 'werkstatt', 1, null), ('mu-schrauben', 'muster', 'ungewoehnlich', 0, 'werkstatt', 1, null),
  ('ef-saegespaene', 'effekt', 'ungewoehnlich', 0, 'werkstatt', 1, null), ('kl-bohrmaschine', 'klick', 'ungewoehnlich', 0, 'werkstatt', 1, null),
  ('ti-youtube', 'titel', 'ungewoehnlich', 0, 'werkstatt', 1, null), ('ti-baumarkt', 'titel', 'ungewoehnlich', 0, 'werkstatt', 1, null),
  ('st-bruchbude', 'sticker', 'selten', 0, 'werkstatt', 1, null), ('st-schubkarre', 'sticker', 'selten', 0, 'werkstatt', 1, null),
  ('st-elektriker', 'sticker', 'selten', 0, 'werkstatt', 1, null), ('st-zollstock', 'sticker', 'selten', 0, 'werkstatt', 1, null),
  ('st-wackeltisch', 'sticker', 'selten', 0, 'werkstatt', 1, null), ('st-betonmischer', 'sticker', 'selten', 0, 'werkstatt', 1, null),
  ('st-klebeband', 'sticker', 'selten', 0, 'werkstatt', 1, null), ('hu-bauhelm', 'hut', 'selten', 0, 'werkstatt', 1, null),
  ('ha-werkzeuggurt', 'hals', 'selten', 0, 'werkstatt', 1, null), ('ti-statik', 'titel', 'selten', 0, 'werkstatt', 1, null),
  ('st-luftschloss', 'sticker', 'episch', 0, 'werkstatt', 1, null), ('st-richtfest', 'sticker', 'episch', 0, 'werkstatt', 1, null),
  ('st-geheimtuer', 'sticker', 'episch', 0, 'werkstatt', 1, null), ('de-blaumann', 'design', 'episch', 0, 'werkstatt', 1, null),
  ('de-saegemehl', 'design', 'episch', 0, 'werkstatt', 1, null), ('sp-handwerker', 'spruch', 'episch', 0, 'werkstatt', 1, null),
  ('ze-bohrer', 'zeiger', 'episch', 0, 'werkstatt', 1, null), ('ti-meisterbrief', 'titel', 'episch', 0, 'werkstatt', 1, null),
  ('st-passenderdeckel', 'sticker', 'legendaer', 0, 'werkstatt', 1, null), ('hu-farbeimer', 'hut', 'legendaer', 0, 'werkstatt', 1, null),
  ('ti-allesrepariert', 'titel', 'legendaer', 0, 'werkstatt', 1, null), ('st-zehnerschluessel', 'sticker', 'mythisch', 0, 'werkstatt', 1, null),
  ('ef-funkenflug', 'effekt', 'mythisch', 0, 'werkstatt', 1, null), ('st-tshirt', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null),
  ('st-hemd', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null), ('st-jeans', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null),
  ('st-kleid', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null), ('st-bluse', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null),
  ('st-halbschuh', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null), ('st-pumps', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null),
  ('st-sandale', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null), ('st-ballerina', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null),
  ('st-handtasche', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null), ('st-brillengestell', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null),
  ('st-muetze', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null), ('st-sicherheitsnadel', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null),
  ('st-umhaengetasche', 'sticker', 'gewoehnlich', 0, 'schrank', 1, null), ('ti-nichtsanzuziehen', 'titel', 'gewoehnlich', 0, 'schrank', 1, null),
  ('ti-buegelt', 'titel', 'gewoehnlich', 0, 'schrank', 1, null), ('ti-casualfriday', 'titel', 'gewoehnlich', 0, 'schrank', 1, null),
  ('kl-reissverschluss', 'klick', 'gewoehnlich', 0, 'schrank', 1, null), ('st-kimono', 'sticker', 'ungewoehnlich', 0, 'schrank', 1, null),
  ('st-badeanzug', 'sticker', 'ungewoehnlich', 0, 'schrank', 1, null), ('st-spitzenschuh', 'sticker', 'ungewoehnlich', 0, 'schrank', 1, null),
  ('st-wollknaeuel', 'sticker', 'ungewoehnlich', 0, 'schrank', 1, null), ('st-garnrolle', 'sticker', 'ungewoehnlich', 0, 'schrank', 1, null),
  ('st-naehnadel', 'sticker', 'ungewoehnlich', 0, 'schrank', 1, null), ('st-cowboystiefel', 'sticker', 'ungewoehnlich', 0, 'schrank', 1, null),
  ('st-mottenpulli', 'sticker', 'ungewoehnlich', 0, 'schrank', 1, null), ('st-einzelsocke', 'sticker', 'ungewoehnlich', 0, 'schrank', 1, null),
  ('st-sonntagsanzug', 'sticker', 'ungewoehnlich', 0, 'schrank', 1, null), ('st-modebrille', 'sticker', 'ungewoehnlich', 0, 'schrank', 1, null),
  ('fe-jeans', 'fell', 'ungewoehnlich', 0, 'schrank', 1, null), ('mu-knoepfe', 'muster', 'ungewoehnlich', 0, 'schrank', 1, null),
  ('ef-knopfregen', 'effekt', 'ungewoehnlich', 0, 'schrank', 1, null), ('kl-absaetze', 'klick', 'ungewoehnlich', 0, 'schrank', 1, null),
  ('ti-schnaeppchen', 'titel', 'ungewoehnlich', 0, 'schrank', 1, null), ('ti-farbberatung', 'titel', 'ungewoehnlich', 0, 'schrank', 1, null),
  ('st-sari', 'sticker', 'selten', 0, 'schrank', 1, null), ('st-laborkittel', 'sticker', 'selten', 0, 'schrank', 1, null),
  ('st-kuscheljacke', 'sticker', 'selten', 0, 'schrank', 1, null), ('st-wanderstiefel', 'sticker', 'selten', 0, 'schrank', 1, null),
  ('st-schrankmonster', 'sticker', 'selten', 0, 'schrank', 1, null), ('st-lippenstift', 'sticker', 'selten', 0, 'schrank', 1, null),
  ('st-perlenohrring', 'sticker', 'selten', 0, 'schrank', 1, null), ('st-schleier', 'sticker', 'selten', 0, 'schrank', 1, null),
  ('hu-baskenmuetze', 'hut', 'selten', 0, 'schrank', 1, null), ('hu-lockenwickler', 'hut', 'selten', 0, 'schrank', 1, null),
  ('ha-massband', 'hals', 'selten', 0, 'schrank', 1, null), ('ti-stilikone', 'titel', 'selten', 0, 'schrank', 1, null),
  ('st-zauberschuh', 'sticker', 'episch', 0, 'schrank', 1, null), ('st-superhemd', 'sticker', 'episch', 0, 'schrank', 1, null),
  ('st-umkleide', 'sticker', 'episch', 0, 'schrank', 1, null), ('de-denim', 'design', 'episch', 0, 'schrank', 1, null),
  ('de-laufsteg', 'design', 'episch', 0, 'schrank', 1, null), ('sp-modezar', 'spruch', 'episch', 0, 'schrank', 1, null),
  ('ha-fliegeseide', 'hals', 'episch', 0, 'schrank', 1, null), ('ti-roterteppich', 'titel', 'episch', 0, 'schrank', 1, null),
  ('st-neuekleider', 'sticker', 'legendaer', 0, 'schrank', 1, null), ('st-siebenmeilen', 'sticker', 'legendaer', 0, 'schrank', 1, null),
  ('hu-cowboyhut', 'hut', 'legendaer', 0, 'schrank', 1, null), ('ti-hautecouture', 'titel', 'legendaer', 0, 'schrank', 1, null),
  ('st-tarnkappe', 'sticker', 'mythisch', 0, 'schrank', 1, null), ('fe-pailletten', 'fell', 'mythisch', 0, 'schrank', 1, null),
  ('st-langhals', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null), ('st-steinbrocken', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null),
  ('st-keule', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null), ('st-blattfarn', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null),
  ('st-urfisch', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null), ('st-trilobit', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null),
  ('st-pfeilspitze', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null), ('st-fusspur', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null),
  ('st-riesenlibelle', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null), ('st-wurzelwerk', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null),
  ('st-hoehlenbewohner', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null), ('st-steinsuppe', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null),
  ('st-faultierriese', 'sticker', 'gewoehnlich', 0, 'urzeit', 1, null), ('ti-ausgestorben', 'titel', 'gewoehnlich', 0, 'urzeit', 1, null),
  ('ti-steinzeitdiaet', 'titel', 'gewoehnlich', 0, 'urzeit', 1, null), ('ti-jaeger', 'titel', 'gewoehnlich', 0, 'urzeit', 1, null),
  ('kl-steinschlag', 'klick', 'gewoehnlich', 0, 'urzeit', 1, null), ('st-trex', 'sticker', 'ungewoehnlich', 0, 'urzeit', 1, null),
  ('st-mammut', 'sticker', 'ungewoehnlich', 0, 'urzeit', 1, null), ('st-dodo', 'sticker', 'ungewoehnlich', 0, 'urzeit', 1, null),
  ('st-bison', 'sticker', 'ungewoehnlich', 0, 'urzeit', 1, null), ('st-ohrpilz', 'sticker', 'ungewoehnlich', 0, 'urzeit', 1, null),
  ('st-schachtelhalm', 'sticker', 'ungewoehnlich', 0, 'urzeit', 1, null), ('st-feuerstein', 'sticker', 'ungewoehnlich', 0, 'urzeit', 1, null),
  ('st-saebelzahn', 'sticker', 'ungewoehnlich', 0, 'urzeit', 1, null), ('st-dinobaby', 'sticker', 'ungewoehnlich', 0, 'urzeit', 1, null),
  ('st-donnervogel', 'sticker', 'ungewoehnlich', 0, 'urzeit', 1, null), ('fe-dino', 'fell', 'ungewoehnlich', 0, 'urzeit', 1, null),
  ('fe-mammut', 'fell', 'ungewoehnlich', 0, 'urzeit', 1, null), ('mu-dinospuren', 'muster', 'ungewoehnlich', 0, 'urzeit', 1, null),
  ('hi-flugsaurier', 'himmel', 'ungewoehnlich', 0, 'urzeit', 1, null), ('kl-urschrei', 'klick', 'ungewoehnlich', 0, 'urzeit', 1, null),
  ('ti-fossil', 'titel', 'ungewoehnlich', 0, 'urzeit', 1, null), ('ti-hoehle', 'titel', 'ungewoehnlich', 0, 'urzeit', 1, null),
  ('st-eiszeit', 'sticker', 'selten', 0, 'urzeit', 1, null), ('st-feuer', 'sticker', 'selten', 0, 'urzeit', 1, null),
  ('st-meteorit', 'sticker', 'selten', 0, 'urzeit', 1, null), ('st-tuerstopper', 'sticker', 'selten', 0, 'urzeit', 1, null),
  ('st-teergrube', 'sticker', 'selten', 0, 'urzeit', 1, null), ('st-steinzeithandy', 'sticker', 'selten', 0, 'urzeit', 1, null),
  ('st-urkroete', 'sticker', 'selten', 0, 'urzeit', 1, null), ('hu-haarknochen', 'hut', 'selten', 0, 'urzeit', 1, null),
  ('ha-zahnkette', 'hals', 'selten', 0, 'urzeit', 1, null), ('ti-evolution', 'titel', 'selten', 0, 'urzeit', 1, null),
  ('st-salatsaurier', 'sticker', 'episch', 0, 'urzeit', 1, null), ('st-dinoschiedsrichter', 'sticker', 'episch', 0, 'urzeit', 1, null),
  ('st-ersterad', 'sticker', 'episch', 0, 'urzeit', 1, null), ('de-jura', 'design', 'episch', 0, 'urzeit', 1, null),
  ('de-lava', 'design', 'episch', 0, 'urzeit', 1, null), ('sp-hoehlenmochi', 'spruch', 'episch', 0, 'urzeit', 1, null),
  ('ze-dinokralle', 'zeiger', 'episch', 0, 'urzeit', 1, null), ('ti-dinosaurier', 'titel', 'episch', 0, 'urzeit', 1, null),
  ('st-ursuppenrezept', 'sticker', 'legendaer', 0, 'urzeit', 1, null), ('hu-dinokapuze', 'hut', 'legendaer', 0, 'urzeit', 1, null),
  ('me-trommeltanz', 'melodie', 'legendaer', 0, 'urzeit', 1, null), ('ti-uralt', 'titel', 'legendaer', 0, 'urzeit', 1, null),
  ('st-erstemoehre', 'sticker', 'mythisch', 0, 'urzeit', 1, null), ('hu-vulkanhut', 'hut', 'mythisch', 0, 'urzeit', 1, null),
  ('st-tomatenaugen', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null), ('st-katzeimsack', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null),
  ('st-hundbegraben', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null), ('st-nagelkopf', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null),
  ('st-inbutter', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null), ('st-kalterkaffee', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null),
  ('st-haarinsuppe', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null), ('st-aufgebundenerbaer', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null),
  ('st-blauesauge', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null), ('st-fadenverloren', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null),
  ('st-porzellanladen', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null), ('st-kuhvomeis', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null),
  ('st-loeffelweise', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null), ('st-zweifliegen', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null),
  ('st-groschen', 'sticker', 'gewoehnlich', 0, 'sprichwort', 1, null), ('ti-kirchdorf', 'titel', 'gewoehnlich', 0, 'sprichwort', 1, null),
  ('ti-eisbrecher', 'titel', 'gewoehnlich', 0, 'sprichwort', 1, null), ('ti-durchdieblume', 'titel', 'gewoehnlich', 0, 'sprichwort', 1, null),
  ('kl-groschenfall', 'klick', 'gewoehnlich', 0, 'sprichwort', 1, null), ('st-froschimhals', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null),
  ('st-eulennachathen', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null),
  ('st-bockalsgaertner', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null),
  ('st-krokodilstraenen', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null), ('st-perlensaeue', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null),
  ('st-affentheater', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null), ('st-insgras', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null),
  ('st-wurst', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null), ('st-rosinen', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null),
  ('st-schweinpfeift', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null), ('st-haseimpfeffer', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null),
  ('st-pferdetritt', 'sticker', 'ungewoehnlich', 0, 'sprichwort', 1, null), ('fe-gruenohr', 'fell', 'ungewoehnlich', 0, 'sprichwort', 1, null),
  ('mu-buchstabensalat', 'muster', 'ungewoehnlich', 0, 'sprichwort', 1, null), ('ef-fettnapf', 'effekt', 'ungewoehnlich', 0, 'sprichwort', 1, null),
  ('kl-zaehneknirschen', 'klick', 'ungewoehnlich', 0, 'sprichwort', 1, null), ('ti-bishals', 'titel', 'ungewoehnlich', 0, 'sprichwort', 1, null),
  ('ti-handimfeuer', 'titel', 'ungewoehnlich', 0, 'sprichwort', 1, null), ('st-namehase', 'sticker', 'selten', 0, 'sprichwort', 1, null),
  ('st-goldwaage', 'sticker', 'selten', 0, 'sprichwort', 1, null), ('st-daumen', 'sticker', 'selten', 0, 'sprichwort', 1, null),
  ('st-teufeldetail', 'sticker', 'selten', 0, 'sprichwort', 1, null), ('st-honigbart', 'sticker', 'selten', 0, 'sprichwort', 1, null),
  ('st-nervensaege', 'sticker', 'selten', 0, 'sprichwort', 1, null), ('st-rotestuch', 'sticker', 'selten', 0, 'sprichwort', 1, null),
  ('st-eisbergspitze', 'sticker', 'selten', 0, 'sprichwort', 1, null), ('st-sparflamme', 'sticker', 'selten', 0, 'sprichwort', 1, null),
  ('hu-brett', 'hut', 'selten', 0, 'sprichwort', 1, null), ('ha-weisseweste', 'hals', 'selten', 0, 'sprichwort', 1, null),
  ('ti-lunteriechen', 'titel', 'selten', 0, 'sprichwort', 1, null), ('st-elefantimraum', 'sticker', 'episch', 0, 'sprichwort', 1, null),
  ('st-amtsschimmel', 'sticker', 'episch', 0, 'sprichwort', 1, null), ('st-salomonisch', 'sticker', 'episch', 0, 'sprichwort', 1, null),
  ('st-schwarzesschaf', 'sticker', 'episch', 0, 'sprichwort', 1, null), ('de-roterfaden', 'design', 'episch', 0, 'sprichwort', 1, null),
  ('sp-phrasen', 'spruch', 'episch', 0, 'sprichwort', 1, null), ('ze-zuenglein', 'zeiger', 'episch', 0, 'sprichwort', 1, null),
  ('ti-handundfuss', 'titel', 'episch', 0, 'sprichwort', 1, null), ('st-kaisersbart', 'sticker', 'legendaer', 0, 'sprichwort', 1, null),
  ('st-steinanstoss', 'sticker', 'legendaer', 0, 'sprichwort', 1, null), ('hu-tassenschrank', 'hut', 'legendaer', 0, 'sprichwort', 1, null),
  ('ti-faustdick', 'titel', 'legendaer', 0, 'sprichwort', 1, null), ('st-goldenebruecke', 'sticker', 'mythisch', 0, 'sprichwort', 1, null),
  ('hi-katzenhunde', 'himmel', 'mythisch', 0, 'sprichwort', 1, null), ('st-laptop', 'sticker', 'gewoehnlich', 0, 'technik', 1, null),
  ('st-computermaus', 'sticker', 'gewoehnlich', 0, 'technik', 1, null), ('st-tastatur', 'sticker', 'gewoehnlich', 0, 'technik', 1, null),
  ('st-handy', 'sticker', 'gewoehnlich', 0, 'technik', 1, null), ('st-vollerakku', 'sticker', 'gewoehnlich', 0, 'technik', 1, null),
  ('st-empfang', 'sticker', 'gewoehnlich', 0, 'technik', 1, null), ('st-email', 'sticker', 'gewoehnlich', 0, 'technik', 1, null),
  ('st-vibrationsalarm', 'sticker', 'gewoehnlich', 0, 'technik', 1, null), ('st-faxgeraet', 'sticker', 'gewoehnlich', 0, 'technik', 1, null),
  ('st-passwortweg', 'sticker', 'gewoehnlich', 0, 'technik', 1, null), ('st-lautsprecher', 'sticker', 'gewoehnlich', 0, 'technik', 1, null),
  ('st-stummgeschaltet', 'sticker', 'gewoehnlich', 0, 'technik', 1, null), ('st-neuladen', 'sticker', 'gewoehnlich', 0, 'technik', 1, null),
  ('st-ordnerneu', 'sticker', 'gewoehnlich', 0, 'technik', 1, null), ('ti-ausundein', 'titel', 'gewoehnlich', 0, 'technik', 1, null),
  ('ti-familienit', 'titel', 'gewoehnlich', 0, 'technik', 1, null), ('ti-updatespaeter', 'titel', 'gewoehnlich', 0, 'technik', 1, null),
  ('kl-mechanik', 'klick', 'gewoehnlich', 0, 'technik', 1, null), ('st-leererakku', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null),
  ('st-cookiehinweis', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null), ('st-kabelkiste', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null),
  ('st-wlanpasswort', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null), ('st-keinroboter', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null),
  ('st-kleinerhelfer', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null), ('st-updatelaeuft', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null),
  ('st-gruppenchat', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null), ('st-spamprinz', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null),
  ('st-videokonferenz', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null), ('st-datenwolke', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null),
  ('st-sicherheitsfrage', 'sticker', 'ungewoehnlich', 0, 'technik', 1, null), ('fe-platine', 'fell', 'ungewoehnlich', 0, 'technik', 1, null),
  ('mu-leiterbahnen', 'muster', 'ungewoehnlich', 0, 'technik', 1, null), ('hi-datenregen', 'himmel', 'ungewoehnlich', 0, 'technik', 1, null),
  ('kl-geraeterkannt', 'klick', 'ungewoehnlich', 0, 'technik', 1, null), ('ti-vieletabs', 'titel', 'ungewoehnlich', 0, 'technik', 1, null),
  ('ti-dunkelmodus', 'titel', 'ungewoehnlich', 0, 'technik', 1, null), ('st-computervirus', 'sticker', 'selten', 0, 'technik', 1, null),
  ('st-serverraum', 'sticker', 'selten', 0, 'technik', 1, null), ('st-router', 'sticker', 'selten', 0, 'technik', 1, null),
  ('st-sprachassistent', 'sticker', 'selten', 0, 'technik', 1, null), ('st-firewall', 'sticker', 'selten', 0, 'technik', 1, null),
  ('st-verschluesselt', 'sticker', 'selten', 0, 'technik', 1, null), ('st-blauerbildschirm', 'sticker', 'selten', 0, 'technik', 1, null),
  ('st-drohne', 'sticker', 'selten', 0, 'technik', 1, null), ('hu-vrbrille', 'hut', 'selten', 0, 'technik', 1, null),
  ('ha-usbband', 'hals', 'selten', 0, 'technik', 1, null), ('ti-support', 'titel', 'selten', 0, 'technik', 1, null),
  ('st-kuenstlicheintelligenz', 'sticker', 'episch', 0, 'technik', 1, null), ('st-quantencomputer', 'sticker', 'episch', 0, 'technik', 1, null),
  ('st-homepage97', 'sticker', 'episch', 0, 'technik', 1, null), ('st-roehrenbildschirm', 'sticker', 'episch', 0, 'technik', 1, null),
  ('de-terminal', 'design', 'episch', 0, 'technik', 1, null), ('de-pixelpastell', 'design', 'episch', 0, 'technik', 1, null),
  ('sp-itmochi', 'spruch', 'episch', 0, 'technik', 1, null), ('ze-pixelpfeil', 'zeiger', 'episch', 0, 'technik', 1, null),
  ('ti-adminrechte', 'titel', 'episch', 0, 'technik', 1, null), ('st-strgz', 'sticker', 'legendaer', 0, 'technik', 1, null),
  ('st-passwortzettel', 'sticker', 'legendaer', 0, 'technik', 1, null), ('hu-satellitenschuessel', 'hut', 'legendaer', 0, 'technik', 1, null),
  ('me-hochfahren', 'melodie', 'legendaer', 0, 'technik', 1, null), ('ti-bugjaeger', 'titel', 'legendaer', 0, 'technik', 1, null),
  ('st-internetkarton', 'sticker', 'mythisch', 0, 'technik', 1, null), ('fe-hologramm', 'fell', 'mythisch', 0, 'technik', 1, null),
  ('st-observation', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null), ('st-gucklochzeitung', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null),
  ('st-stecknadel', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null), ('st-schatten', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null),
  ('st-ueberwachungsfilm', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null), ('st-alibi', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null),
  ('st-notizbuch', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null), ('st-schluesselloch', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null),
  ('st-zivilfahrzeug', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null), ('st-anonymerbrief', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null),
  ('st-kruemelspur', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null), ('st-ketchupfleck', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null),
  ('st-magnet', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null), ('st-codewort', 'sticker', 'gewoehnlich', 0, 'detektei', 1, null),
  ('ti-inzivil', 'titel', 'gewoehnlich', 0, 'detektei', 1, null), ('ti-spuernase', 'titel', 'gewoehnlich', 0, 'detektei', 1, null),
  ('ti-seitedrei', 'titel', 'gewoehnlich', 0, 'detektei', 1, null), ('kl-spurensicherung', 'klick', 'gewoehnlich', 0, 'detektei', 1, null),
  ('st-nichtderbutler', 'sticker', 'ungewoehnlich', 0, 'detektei', 1, null), ('st-dergaertner', 'sticker', 'ungewoehnlich', 0, 'detektei', 1, null),
  ('st-falscherbart', 'sticker', 'ungewoehnlich', 0, 'detektei', 1, null), ('st-geheimtinte', 'sticker', 'ungewoehnlich', 0, 'detektei', 1, null),
  ('st-wanze', 'sticker', 'ungewoehnlich', 0, 'detektei', 1, null), ('st-spuerhund', 'sticker', 'ungewoehnlich', 0, 'detektei', 1, null),
  ('st-geheimcode', 'sticker', 'ungewoehnlich', 0, 'detektei', 1, null), ('st-absperrung', 'sticker', 'ungewoehnlich', 0, 'detektei', 1, null),
  ('st-verhoerlampe', 'sticker', 'ungewoehnlich', 0, 'detektei', 1, null), ('st-phantombild', 'sticker', 'ungewoehnlich', 0, 'detektei', 1, null),
  ('st-informantin', 'sticker', 'ungewoehnlich', 0, 'detektei', 1, null), ('fe-trenchcoat', 'fell', 'ungewoehnlich', 0, 'detektei', 1, null),
  ('mu-fingerabdruecke', 'muster', 'ungewoehnlich', 0, 'detektei', 1, null), ('ef-offenefragen', 'effekt', 'ungewoehnlich', 0, 'detektei', 1, null),
  ('kl-spannung', 'klick', 'ungewoehnlich', 0, 'detektei', 1, null), ('ti-parkplatzwache', 'titel', 'ungewoehnlich', 0, 'detektei', 1, null),
  ('ti-kaltespur', 'titel', 'ungewoehnlich', 0, 'detektei', 1, null), ('st-koffertausch', 'sticker', 'selten', 0, 'detektei', 1, null),
  ('st-tonband', 'sticker', 'selten', 0, 'detektei', 1, null), ('st-manmithut', 'sticker', 'selten', 0, 'detektei', 1, null),
  ('st-lockente', 'sticker', 'selten', 0, 'detektei', 1, null), ('st-rotefaeden', 'sticker', 'selten', 0, 'detektei', 1, null),
  ('st-doppelagentin', 'sticker', 'selten', 0, 'detektei', 1, null), ('st-kerzenleuchter', 'sticker', 'selten', 0, 'detektei', 1, null),
  ('st-verfolgungstaxi', 'sticker', 'selten', 0, 'detektei', 1, null), ('hu-detektivmuetze', 'hut', 'selten', 0, 'detektei', 1, null),
  ('ha-trenchkragen', 'hals', 'selten', 0, 'detektei', 1, null), ('ti-kombiniere', 'titel', 'selten', 0, 'detektei', 1, null),
  ('st-grosserunbekannter', 'sticker', 'episch', 0, 'detektei', 1, null), ('st-lockererziegel', 'sticker', 'episch', 0, 'detektei', 1, null),
  ('st-nachtexpress', 'sticker', 'episch', 0, 'detektei', 1, null), ('st-dreiaffen', 'sticker', 'episch', 0, 'detektei', 1, null),
  ('de-filmnoir', 'design', 'episch', 0, 'detektei', 1, null), ('de-sepia', 'design', 'episch', 0, 'detektei', 1, null),
  ('sp-detektiv', 'spruch', 'episch', 0, 'detektei', 1, null), ('ze-lupenzeiger', 'zeiger', 'episch', 0, 'detektei', 1, null),
  ('ti-trenchcoattraeger', 'titel', 'episch', 0, 'detektei', 1, null), ('st-perfektesalibi', 'sticker', 'legendaer', 0, 'detektei', 1, null),
  ('st-diamantimkuchen', 'sticker', 'legendaer', 0, 'detektei', 1, null), ('hu-fedora', 'hut', 'legendaer', 0, 'detektei', 1, null),
  ('me-schleichmusik', 'melodie', 'legendaer', 0, 'detektei', 1, null), ('ti-unbestechlich', 'titel', 'legendaer', 0, 'detektei', 1, null),
  ('st-fallnummereins', 'sticker', 'mythisch', 0, 'detektei', 1, null), ('fe-phantom', 'fell', 'mythisch', 0, 'detektei', 1, null),
  ('st-schwerter', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null), ('st-ritterschild', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null),
  ('st-burg', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null), ('st-drachenei', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null),
  ('st-oger', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null), ('st-langnase', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null),
  ('st-burggespenst', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null), ('st-maerchenprinz', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null),
  ('st-prinzessin', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null), ('st-nixe', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null),
  ('st-vampir', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null), ('st-zombie', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null),
  ('st-zauberbohne', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null), ('st-wunschbrunnen', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null),
  ('st-riesenfuss', 'sticker', 'gewoehnlich', 0, 'sagen', 1, null), ('ti-froschkuss', 'titel', 'gewoehnlich', 0, 'sagen', 1, null),
  ('ti-tiefschlaf', 'titel', 'gewoehnlich', 0, 'sagen', 1, null), ('ti-schlossmiete', 'titel', 'gewoehnlich', 0, 'sagen', 1, null),
  ('kl-schwertklang', 'klick', 'gewoehnlich', 0, 'sagen', 1, null), ('st-flaschengeist', 'sticker', 'ungewoehnlich', 0, 'sagen', 1, null),
  ('st-dreizack', 'sticker', 'ungewoehnlich', 0, 'sagen', 1, null), ('st-bueroeinhorn', 'sticker', 'ungewoehnlich', 0, 'sagen', 1, null),
  ('st-zwergenhacke', 'sticker', 'ungewoehnlich', 0, 'sagen', 1, null), ('st-giftapfel', 'sticker', 'ungewoehnlich', 0, 'sagen', 1, null),
  ('st-lebkuchenhaus', 'sticker', 'ungewoehnlich', 0, 'sagen', 1, null), ('st-rapunzel', 'sticker', 'ungewoehnlich', 0, 'sagen', 1, null),
  ('st-grossmutterkorb', 'sticker', 'ungewoehnlich', 0, 'sagen', 1, null), ('st-wolfimnachthemd', 'sticker', 'ungewoehnlich', 0, 'sagen', 1, null),
  ('st-goldesel', 'sticker', 'ungewoehnlich', 0, 'sagen', 1, null), ('st-brueckentroll', 'sticker', 'ungewoehnlich', 0, 'sagen', 1, null),
  ('fe-drachenhaut', 'fell', 'ungewoehnlich', 0, 'sagen', 1, null), ('mu-burgmauer', 'muster', 'ungewoehnlich', 0, 'sagen', 1, null),
  ('hi-drachenflug', 'himmel', 'ungewoehnlich', 0, 'sagen', 1, null), ('kl-drachenfauchen', 'klick', 'ungewoehnlich', 0, 'sagen', 1, null),
  ('ti-kaffeeritter', 'titel', 'ungewoehnlich', 0, 'sagen', 1, null), ('ti-wunschfrei', 'titel', 'ungewoehnlich', 0, 'sagen', 1, null),
  ('st-spieglein', 'sticker', 'selten', 0, 'sagen', 1, null), ('st-schlafdrache', 'sticker', 'selten', 0, 'sagen', 1, null),
  ('st-hydra', 'sticker', 'selten', 0, 'sagen', 1, null), ('st-medusa', 'sticker', 'selten', 0, 'sagen', 1, null),
  ('st-yetispur', 'sticker', 'selten', 0, 'sagen', 1, null), ('st-seeungeheuer', 'sticker', 'selten', 0, 'sagen', 1, null),
  ('st-siebenberge', 'sticker', 'selten', 0, 'sagen', 1, null), ('st-heinzelmaennchen', 'sticker', 'selten', 0, 'sagen', 1, null),
  ('hu-drachenhoerner', 'hut', 'selten', 0, 'sagen', 1, null), ('ha-kettenhemd', 'hals', 'selten', 0, 'sagen', 1, null),
  ('ti-lindwurm', 'titel', 'selten', 0, 'sagen', 1, null), ('st-tafelrunde', 'sticker', 'episch', 0, 'sagen', 1, null),
  ('st-schatzimrhein', 'sticker', 'episch', 0, 'sagen', 1, null), ('st-drachenvergleich', 'sticker', 'episch', 0, 'sagen', 1, null),
  ('st-greif', 'sticker', 'episch', 0, 'sagen', 1, null), ('de-drachenglut', 'design', 'episch', 0, 'sagen', 1, null),
  ('de-maerchenbuch', 'design', 'episch', 0, 'sagen', 1, null), ('sp-rittermochi', 'spruch', 'episch', 0, 'sagen', 1, null),
  ('ze-drachenzeiger', 'zeiger', 'episch', 0, 'sagen', 1, null), ('ti-drachenfluesterer', 'titel', 'episch', 0, 'sagen', 1, null),
  ('st-goldenesvlies', 'sticker', 'legendaer', 0, 'sagen', 1, null), ('st-drachenhort', 'sticker', 'legendaer', 0, 'sagen', 1, null),
  ('hu-burgfraeulein', 'hut', 'legendaer', 0, 'sagen', 1, null), ('me-walkueren', 'melodie', 'legendaer', 0, 'sagen', 1, null),
  ('ti-sagenhaft', 'titel', 'legendaer', 0, 'sagen', 1, null), ('st-weltenschildkroete', 'sticker', 'mythisch', 0, 'sagen', 1, null),
  ('fe-jadedrache', 'fell', 'mythisch', 0, 'sagen', 1, null), ('st-wartenummer', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null),
  ('st-formular', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null), ('st-anderkette', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null),
  ('st-passbild', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null), ('st-amtsgummibaum', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null),
  ('st-stempelkarussell', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null), ('st-gleichzurueck', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null),
  ('st-quietschstuhl', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null), ('st-dreifach', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null),
  ('st-ablagep', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null), ('st-dienstweg', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null),
  ('st-falschhier', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null), ('st-freitag1559', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null),
  ('st-aktenwagen', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null), ('st-abreisskalender', 'sticker', 'gewoehnlich', 0, 'amtsstube', 1, null),
  ('ti-nummergezogen', 'titel', 'gewoehnlich', 0, 'amtsstube', 1, null), ('ti-kuliverleih', 'titel', 'gewoehnlich', 0, 'amtsstube', 1, null),
  ('ti-gleichdran', 'titel', 'gewoehnlich', 0, 'amtsstube', 1, null), ('kl-ordnerhebel', 'klick', 'gewoehnlich', 0, 'amtsstube', 1, null),
  ('st-passierschein', 'sticker', 'ungewoehnlich', 0, 'amtsstube', 1, null), ('st-behoerdenkatze', 'sticker', 'ungewoehnlich', 0, 'amtsstube', 1, null),
  ('st-widerspruch', 'sticker', 'ungewoehnlich', 0, 'amtsstube', 1, null), ('st-schnellhefter', 'sticker', 'ungewoehnlich', 0, 'amtsstube', 1, null),
  ('st-hausmitteilung', 'sticker', 'ungewoehnlich', 0, 'amtsstube', 1, null), ('st-amtsdeutsch', 'sticker', 'ungewoehnlich', 0, 'amtsstube', 1, null),
  ('st-lebensbescheinigung', 'sticker', 'ungewoehnlich', 0, 'amtsstube', 1, null),
  ('st-sprechzeiten', 'sticker', 'ungewoehnlich', 0, 'amtsstube', 1, null), ('st-paternoster', 'sticker', 'ungewoehnlich', 0, 'amtsstube', 1, null),
  ('st-stuhlreihe', 'sticker', 'ungewoehnlich', 0, 'amtsstube', 1, null), ('st-zustaendigkeit', 'sticker', 'ungewoehnlich', 0, 'amtsstube', 1, null),
  ('fe-umlaufmappe', 'fell', 'ungewoehnlich', 0, 'amtsstube', 1, null), ('mu-wartenummern', 'muster', 'ungewoehnlich', 0, 'amtsstube', 1, null),
  ('ef-abgehakt', 'effekt', 'ungewoehnlich', 0, 'amtsstube', 1, null), ('kl-naechstenummer', 'klick', 'ungewoehnlich', 0, 'amtsstube', 1, null),
  ('ti-nichtzustaendig', 'titel', 'ungewoehnlich', 0, 'amtsstube', 1, null), ('ti-zimmervier', 'titel', 'ungewoehnlich', 0, 'amtsstube', 1, null),
  ('st-kopiekopie', 'sticker', 'selten', 0, 'amtsstube', 1, null), ('st-buerokratiemonster', 'sticker', 'selten', 0, 'amtsstube', 1, null),
  ('st-dienstkaktus', 'sticker', 'selten', 0, 'amtsstube', 1, null), ('st-warteschlangetier', 'sticker', 'selten', 0, 'amtsstube', 1, null),
  ('st-dienstsiegel', 'sticker', 'selten', 0, 'amtsstube', 1, null), ('st-hausordnung', 'sticker', 'selten', 0, 'amtsstube', 1, null),
  ('st-fristenfee', 'sticker', 'selten', 0, 'amtsstube', 1, null), ('st-rundstempel', 'sticker', 'selten', 0, 'amtsstube', 1, null),
  ('hu-nummernspender', 'hut', 'selten', 0, 'amtsstube', 1, null), ('ha-lesebrille', 'hals', 'selten', 0, 'amtsstube', 1, null),
  ('ti-aktenzeichen', 'titel', 'selten', 0, 'amtsstube', 1, null), ('st-formularfee', 'sticker', 'episch', 0, 'amtsstube', 1, null),
  ('st-endloserflur', 'sticker', 'episch', 0, 'amtsstube', 1, null), ('st-stempelduell', 'sticker', 'episch', 0, 'amtsstube', 1, null),
  ('st-nummereins', 'sticker', 'episch', 0, 'amtsstube', 1, null), ('de-durchschlag', 'design', 'episch', 0, 'amtsstube', 1, null),
  ('sp-schalterdrei', 'spruch', 'episch', 0, 'amtsstube', 1, null), ('ze-stempelzeiger', 'zeiger', 'episch', 0, 'amtsstube', 1, null),
  ('fr-warteschlange', 'freund', 'episch', 0, 'amtsstube', 1, null), ('ti-unkuendbar', 'titel', 'episch', 0, 'amtsstube', 1, null),
  ('st-alleschalter', 'sticker', 'legendaer', 0, 'amtsstube', 1, null), ('st-soforterledigt', 'sticker', 'legendaer', 0, 'amtsstube', 1, null),
  ('me-gedankenfrei', 'melodie', 'legendaer', 0, 'amtsstube', 1, null), ('ti-amtsadel', 'titel', 'legendaer', 0, 'amtsstube', 1, null),
  ('st-ohneantrag', 'sticker', 'mythisch', 0, 'amtsstube', 1, null), ('hi-formularflug', 'himmel', 'mythisch', 0, 'amtsstube', 1, null),
  ('st-treckerfahren', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null), ('st-heuballen', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null),
  ('st-milchkanne', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null), ('st-eivonheute', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null),
  ('st-stiefelimacker', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null), ('st-misthaufen', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null),
  ('st-vogelscheuche', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null), ('st-stallschwalbe', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null),
  ('st-futtereimer', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null), ('st-hofladen', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null),
  ('st-apfelkorb', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null), ('st-kuhglotzen', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null),
  ('st-dorfteich', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null), ('st-zaunpfahl', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null),
  ('st-ackergaul', 'sticker', 'gewoehnlich', 0, 'bauernhof', 1, null), ('ti-vordemhahn', 'titel', 'gewoehnlich', 0, 'bauernhof', 1, null),
  ('ti-ackerdemiker', 'titel', 'gewoehnlich', 0, 'bauernhof', 1, null), ('ti-heuschnupfen', 'titel', 'gewoehnlich', 0, 'bauernhof', 1, null),
  ('kl-eimer', 'klick', 'gewoehnlich', 0, 'bauernhof', 1, null), ('st-melkschemel', 'sticker', 'ungewoehnlich', 0, 'bauernhof', 1, null),
  ('st-schlammbad', 'sticker', 'ungewoehnlich', 0, 'bauernhof', 1, null), ('st-huehnerleiter', 'sticker', 'ungewoehnlich', 0, 'bauernhof', 1, null),
  ('st-schafherde', 'sticker', 'ungewoehnlich', 0, 'bauernhof', 1, null), ('st-hofhund', 'sticker', 'ungewoehnlich', 0, 'bauernhof', 1, null),
  ('st-stallkatze', 'sticker', 'ungewoehnlich', 0, 'bauernhof', 1, null), ('st-maislabyrinth', 'sticker', 'ungewoehnlich', 0, 'bauernhof', 1, null),
  ('st-kornkreis', 'sticker', 'ungewoehnlich', 0, 'bauernhof', 1, null), ('st-eselsbruecke', 'sticker', 'ungewoehnlich', 0, 'bauernhof', 1, null),
  ('st-treckerparade', 'sticker', 'ungewoehnlich', 0, 'bauernhof', 1, null), ('fe-ferkel', 'fell', 'ungewoehnlich', 0, 'bauernhof', 1, null),
  ('mu-bauernstube', 'muster', 'ungewoehnlich', 0, 'bauernhof', 1, null), ('hi-huehnerflug', 'himmel', 'ungewoehnlich', 0, 'bauernhof', 1, null),
  ('kl-muuh', 'klick', 'ungewoehnlich', 0, 'bauernhof', 1, null), ('ti-dorfgespraech', 'titel', 'ungewoehnlich', 0, 'bauernhof', 1, null),
  ('ti-kuhfluestern', 'titel', 'ungewoehnlich', 0, 'bauernhof', 1, null), ('st-erntekrone', 'sticker', 'selten', 0, 'bauernhof', 1, null),
  ('st-preiskuh', 'sticker', 'selten', 0, 'bauernhof', 1, null), ('st-maehdrescher', 'sticker', 'selten', 0, 'bauernhof', 1, null),
  ('st-hahnenurteil', 'sticker', 'selten', 0, 'bauernhof', 1, null), ('st-sauwohl', 'sticker', 'selten', 0, 'bauernhof', 1, null),
  ('st-schmusekalb', 'sticker', 'selten', 0, 'bauernhof', 1, null), ('st-feldpost', 'sticker', 'selten', 0, 'bauernhof', 1, null),
  ('st-stadtmensch', 'sticker', 'selten', 0, 'bauernhof', 1, null), ('hu-hahnenkamm', 'hut', 'selten', 0, 'bauernhof', 1, null),
  ('ha-bauerntuch', 'hals', 'selten', 0, 'bauernhof', 1, null), ('ti-landei', 'titel', 'selten', 0, 'bauernhof', 1, null),
  ('st-kuhaufdach', 'sticker', 'episch', 0, 'bauernhof', 1, null), ('st-nachtpfluegen', 'sticker', 'episch', 0, 'bauernhof', 1, null),
  ('st-frischgeschoren', 'sticker', 'episch', 0, 'bauernhof', 1, null), ('st-misswahl', 'sticker', 'episch', 0, 'bauernhof', 1, null),
  ('de-erntezeit', 'design', 'episch', 0, 'bauernhof', 1, null), ('sp-bauernregeln', 'spruch', 'episch', 0, 'bauernhof', 1, null),
  ('ze-huehnerzeiger', 'zeiger', 'episch', 0, 'bauernhof', 1, null), ('fr-preisberta', 'freund', 'episch', 0, 'bauernhof', 1, null),
  ('ti-feldherr', 'titel', 'episch', 0, 'bauernhof', 1, null), ('st-wollmilchsau', 'sticker', 'legendaer', 0, 'bauernhof', 1, null),
  ('st-heuhaufen', 'sticker', 'legendaer', 0, 'bauernhof', 1, null), ('me-macdonald', 'melodie', 'legendaer', 0, 'bauernhof', 1, null),
  ('ti-dreikaesehoch', 'titel', 'legendaer', 0, 'bauernhof', 1, null), ('st-ufokuh', 'sticker', 'mythisch', 0, 'bauernhof', 1, null),
  ('ef-federvieh', 'effekt', 'mythisch', 0, 'bauernhof', 1, null), ('st-briefmarke', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null),
  ('st-briefkasten', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null), ('st-paketband', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null),
  ('st-postleitzahl', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null), ('st-riesenkarton', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null),
  ('st-nichtangetroffen', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null), ('st-beimnachbarn', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null),
  ('st-keinewerbung', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null), ('st-urlaubskarte', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null),
  ('st-hundundpost', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null), ('st-paketwaage', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null),
  ('st-sendungsverfolgung', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null), ('st-luftpolster', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null),
  ('st-einschreiben', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null), ('st-paketschnur', 'sticker', 'gewoehnlich', 0, 'postamt', 1, null),
  ('ti-paketannahme', 'titel', 'gewoehnlich', 0, 'postamt', 1, null), ('ti-warzuhause', 'titel', 'gewoehnlich', 0, 'postamt', 1, null),
  ('ti-frankiert', 'titel', 'gewoehnlich', 0, 'postamt', 1, null), ('kl-briefschlitz', 'klick', 'gewoehnlich', 0, 'postamt', 1, null),
  ('st-posthorn', 'sticker', 'ungewoehnlich', 0, 'postamt', 1, null), ('st-taubenstreik', 'sticker', 'ungewoehnlich', 0, 'postamt', 1, null),
  ('st-briefboot', 'sticker', 'ungewoehnlich', 0, 'postamt', 1, null), ('st-kettenbrief', 'sticker', 'ungewoehnlich', 0, 'postamt', 1, null),
  ('st-unbekanntverzogen', 'sticker', 'ungewoehnlich', 0, 'postamt', 1, null), ('st-briefoeffner', 'sticker', 'ungewoehnlich', 0, 'postamt', 1, null),
  ('st-fehldruck', 'sticker', 'ungewoehnlich', 0, 'postamt', 1, null), ('st-postfacheins', 'sticker', 'ungewoehnlich', 0, 'postamt', 1, null),
  ('st-paketturm', 'sticker', 'ungewoehnlich', 0, 'postamt', 1, null), ('st-displayunterschrift', 'sticker', 'ungewoehnlich', 0, 'postamt', 1, null),
  ('st-portoerhoehung', 'sticker', 'ungewoehnlich', 0, 'postamt', 1, null), ('fe-luftpost', 'fell', 'ungewoehnlich', 0, 'postamt', 1, null),
  ('mu-briefmarken', 'muster', 'ungewoehnlich', 0, 'postamt', 1, null), ('hi-taubenschwarm', 'himmel', 'ungewoehnlich', 0, 'postamt', 1, null),
  ('kl-klebeband', 'klick', 'ungewoehnlich', 0, 'postamt', 1, null), ('ti-briefgeheimnis', 'titel', 'ungewoehnlich', 0, 'postamt', 1, null),
  ('ti-zollfrei', 'titel', 'ungewoehnlich', 0, 'postamt', 1, null), ('st-blauemarke', 'sticker', 'selten', 0, 'postamt', 1, null),
  ('st-zustellung', 'sticker', 'selten', 0, 'postamt', 1, null), ('st-weihnachtspost', 'sticker', 'selten', 0, 'postamt', 1, null),
  ('st-zerbrechlich', 'sticker', 'selten', 0, 'postamt', 1, null), ('st-postkutsche', 'sticker', 'selten', 0, 'postamt', 1, null),
  ('st-leererbrief', 'sticker', 'selten', 0, 'postamt', 1, null), ('st-lieferdrohne', 'sticker', 'selten', 0, 'postamt', 1, null),
  ('st-schwarzesbrett', 'sticker', 'selten', 0, 'postamt', 1, null), ('hu-postmuetze', 'hut', 'selten', 0, 'postamt', 1, null),
  ('ha-posttasche', 'hals', 'selten', 0, 'postamt', 1, null), ('ti-perexpress', 'titel', 'selten', 0, 'postamt', 1, null),
  ('st-paketfee', 'sticker', 'episch', 0, 'postamt', 1, null), ('st-briefanmich', 'sticker', 'episch', 0, 'postamt', 1, null),
  ('st-einmalumdiewelt', 'sticker', 'episch', 0, 'postamt', 1, null), ('st-nachtpost', 'sticker', 'episch', 0, 'postamt', 1, null),
  ('de-airmail', 'design', 'episch', 0, 'postamt', 1, null), ('sp-postmochi', 'spruch', 'episch', 0, 'postamt', 1, null),
  ('ze-taubenzeiger', 'zeiger', 'episch', 0, 'postamt', 1, null), ('fr-eilbrief', 'freund', 'episch', 0, 'postamt', 1, null),
  ('ti-persoenlich', 'titel', 'episch', 0, 'postamt', 1, null), ('st-ungeoeffnet', 'sticker', 'legendaer', 0, 'postamt', 1, null),
  ('st-erstemarke', 'sticker', 'legendaer', 0, 'postamt', 1, null), ('me-posthornruf', 'melodie', 'legendaer', 0, 'postamt', 1, null),
  ('ti-unzustellbar', 'titel', 'legendaer', 0, 'postamt', 1, null), ('st-zukunftsbrief', 'sticker', 'mythisch', 0, 'postamt', 1, null),
  ('ef-eilzustellung', 'effekt', 'mythisch', 0, 'postamt', 1, null), ('st-hausnetz', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-knarrdiele', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null), ('st-flackerkerze', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-hausfledermaus', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null), ('st-spannbettlaken', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-leereruestung', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null), ('st-ahnenportraet', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-uhrdreizehn', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null), ('st-kellertuer', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-nebelschwade', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null), ('st-kaltehand', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-tippfehlerstein', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null), ('st-rasselbund', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-schaukelstuhl', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null), ('st-lampenangst', 'sticker', 'gewoehnlich', 0, 'geisterhaus', 1, null),
  ('ti-sagtbuh', 'titel', 'gewoehnlich', 0, 'geisterhaus', 1, null), ('ti-nichtkeller', 'titel', 'gewoehnlich', 0, 'geisterhaus', 1, null),
  ('ti-kernarbeitszeit', 'titel', 'gewoehnlich', 0, 'geisterhaus', 1, null), ('kl-knarrtuer', 'klick', 'gewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-spuelgeist', 'sticker', 'ungewoehnlich', 0, 'geisterhaus', 1, null), ('st-weissedame', 'sticker', 'ungewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-vampirzahnarzt', 'sticker', 'ungewoehnlich', 0, 'geisterhaus', 1, null), ('st-putzgeist', 'sticker', 'ungewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-ohnespiegelbild', 'sticker', 'ungewoehnlich', 0, 'geisterhaus', 1, null), ('st-geheimgang', 'sticker', 'ungewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-schlummersarg', 'sticker', 'ungewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-schrankskelett', 'sticker', 'ungewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-werwolffriseur', 'sticker', 'ungewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-kettenrasseln', 'sticker', 'ungewoehnlich', 0, 'geisterhaus', 1, null), ('st-gaestebuch', 'sticker', 'ungewoehnlich', 0, 'geisterhaus', 1, null),
  ('fe-spukschloss', 'fell', 'ungewoehnlich', 0, 'geisterhaus', 1, null), ('mu-fledertapete', 'muster', 'ungewoehnlich', 0, 'geisterhaus', 1, null),
  ('ef-kalterhauch', 'effekt', 'ungewoehnlich', 0, 'geisterhaus', 1, null), ('kl-geisterheulen', 'klick', 'ungewoehnlich', 0, 'geisterhaus', 1, null),
  ('ti-spuktnachvertrag', 'titel', 'ungewoehnlich', 0, 'geisterhaus', 1, null), ('ti-durchschaubar', 'titel', 'ungewoehnlich', 0, 'geisterhaus', 1, null),
  ('st-kopfloserreiter', 'sticker', 'selten', 0, 'geisterhaus', 1, null), ('st-geisterkutsche', 'sticker', 'selten', 0, 'geisterhaus', 1, null),
  ('st-teufelspakt', 'sticker', 'selten', 0, 'geisterhaus', 1, null), ('st-geisterbrett', 'sticker', 'selten', 0, 'geisterhaus', 1, null),
  ('st-mitternachtssnack', 'sticker', 'selten', 0, 'geisterhaus', 1, null), ('st-nachmieter', 'sticker', 'selten', 0, 'geisterhaus', 1, null),
  ('st-gespensterhochzeit', 'sticker', 'selten', 0, 'geisterhaus', 1, null), ('st-schreckschraube', 'sticker', 'selten', 0, 'geisterhaus', 1, null),
  ('hu-fledermaushut', 'hut', 'selten', 0, 'geisterhaus', 1, null), ('ha-vampirkragen', 'hals', 'selten', 0, 'geisterhaus', 1, null),
  ('ti-grufti', 'titel', 'selten', 0, 'geisterhaus', 1, null), ('st-spukdirektor', 'sticker', 'episch', 0, 'geisterhaus', 1, null),
  ('st-geisterstunde', 'sticker', 'episch', 0, 'geisterhaus', 1, null), ('st-untermbett', 'sticker', 'episch', 0, 'geisterhaus', 1, null),
  ('st-geisterorgel', 'sticker', 'episch', 0, 'geisterhaus', 1, null), ('de-spukschloss', 'design', 'episch', 0, 'geisterhaus', 1, null),
  ('sp-gespenst', 'spruch', 'episch', 0, 'geisterhaus', 1, null), ('ze-geisterzeiger', 'zeiger', 'episch', 0, 'geisterhaus', 1, null),
  ('fr-bettlaken', 'freund', 'episch', 0, 'geisterhaus', 1, null), ('ti-schreckgespenst', 'titel', 'episch', 0, 'geisterhaus', 1, null),
  ('st-schlossgespenst', 'sticker', 'legendaer', 0, 'geisterhaus', 1, null), ('st-zimmerdreizehn', 'sticker', 'legendaer', 0, 'geisterhaus', 1, null),
  ('hu-kerzenleuchter', 'hut', 'legendaer', 0, 'geisterhaus', 1, null), ('ti-rechtlichuntot', 'titel', 'legendaer', 0, 'geisterhaus', 1, null),
  ('st-dashausselbst', 'sticker', 'mythisch', 0, 'geisterhaus', 1, null), ('fe-ektoplasma', 'fell', 'mythisch', 0, 'geisterhaus', 1, null),
  ('st-zirkuszelt', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null), ('st-riesenrad', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-rempler', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null), ('st-mandeln', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-paradiesapfel', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null), ('st-spiegelkabinett', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-dosenwerfen', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null), ('st-entenangeln', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-wattebart', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null), ('st-entflogen', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-haudenlukas', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null), ('st-jongleur', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-popcornhalb', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null), ('st-zirkuspudel', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-drehorgel', 'sticker', 'gewoehnlich', 0, 'jahrmarkt', 1, null), ('ti-karussellbremse', 'titel', 'gewoehnlich', 0, 'jahrmarkt', 1, null),
  ('ti-zuckerfinger', 'titel', 'gewoehnlich', 0, 'jahrmarkt', 1, null), ('ti-nochmal', 'titel', 'gewoehnlich', 0, 'jahrmarkt', 1, null),
  ('kl-tusch', 'klick', 'gewoehnlich', 0, 'jahrmarkt', 1, null), ('st-feuerspucker', 'sticker', 'ungewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-seiltaenzer', 'sticker', 'ungewoehnlich', 0, 'jahrmarkt', 1, null), ('st-loewenmaul', 'sticker', 'ungewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-kanonenmensch', 'sticker', 'ungewoehnlich', 0, 'jahrmarkt', 1, null), ('st-clownauto', 'sticker', 'ungewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-messerwerfer', 'sticker', 'ungewoehnlich', 0, 'jahrmarkt', 1, null), ('st-zersaegt', 'sticker', 'ungewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-geisterbahn', 'sticker', 'ungewoehnlich', 0, 'jahrmarkt', 1, null), ('st-seifenkunst', 'sticker', 'ungewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-flohzirkus', 'sticker', 'ungewoehnlich', 0, 'jahrmarkt', 1, null), ('st-kettenkarussell', 'sticker', 'ungewoehnlich', 0, 'jahrmarkt', 1, null),
  ('fe-zuckerwatte', 'fell', 'ungewoehnlich', 0, 'jahrmarkt', 1, null), ('mu-zirkusrauten', 'muster', 'ungewoehnlich', 0, 'jahrmarkt', 1, null),
  ('hi-jonglierhimmel', 'himmel', 'ungewoehnlich', 0, 'jahrmarkt', 1, null), ('kl-trommelwirbel', 'klick', 'ungewoehnlich', 0, 'jahrmarkt', 1, null),
  ('ti-nichtmeinzirkus', 'titel', 'ungewoehnlich', 0, 'jahrmarkt', 1, null), ('ti-einmenschzirkus', 'titel', 'ungewoehnlich', 0, 'jahrmarkt', 1, null),
  ('st-huthase', 'sticker', 'selten', 0, 'jahrmarkt', 1, null), ('st-traurigerclown', 'sticker', 'selten', 0, 'jahrmarkt', 1, null),
  ('st-trapez', 'sticker', 'selten', 0, 'jahrmarkt', 1, null), ('st-staerkster', 'sticker', 'selten', 0, 'jahrmarkt', 1, null),
  ('st-manegenpony', 'sticker', 'selten', 0, 'jahrmarkt', 1, null), ('st-direktorium', 'sticker', 'selten', 0, 'jahrmarkt', 1, null),
  ('st-aktenrobbe', 'sticker', 'selten', 0, 'jahrmarkt', 1, null), ('st-einrad', 'sticker', 'selten', 0, 'jahrmarkt', 1, null),
  ('hu-zirkuszelt', 'hut', 'selten', 0, 'jahrmarkt', 1, null), ('ha-clownskragen', 'hals', 'selten', 0, 'jahrmarkt', 1, null),
  ('ti-hochseil', 'titel', 'selten', 0, 'jahrmarkt', 1, null), ('st-elefantenparade', 'sticker', 'episch', 0, 'jahrmarkt', 1, null),
  ('st-ausbrecherpferd', 'sticker', 'episch', 0, 'jahrmarkt', 1, null), ('st-letztekarte', 'sticker', 'episch', 0, 'jahrmarkt', 1, null),
  ('st-mondschaukel', 'sticker', 'episch', 0, 'jahrmarkt', 1, null), ('de-manege', 'design', 'episch', 0, 'jahrmarkt', 1, null),
  ('sp-zirkusmochi', 'spruch', 'episch', 0, 'jahrmarkt', 1, null), ('ze-ballonzeiger', 'zeiger', 'episch', 0, 'jahrmarkt', 1, null),
  ('fr-floh', 'freund', 'episch', 0, 'jahrmarkt', 1, null), ('ti-manegenliebling', 'titel', 'episch', 0, 'jahrmarkt', 1, null),
  ('st-unsichtbarerzirkus', 'sticker', 'legendaer', 0, 'jahrmarkt', 1, null), ('st-dauerkarte', 'sticker', 'legendaer', 0, 'jahrmarkt', 1, null),
  ('me-zirkusmarsch', 'melodie', 'legendaer', 0, 'jahrmarkt', 1, null), ('ti-zirkusdirektion', 'titel', 'legendaer', 0, 'jahrmarkt', 1, null),
  ('st-salto', 'sticker', 'mythisch', 0, 'jahrmarkt', 1, null), ('ef-schlussnummer', 'effekt', 'mythisch', 0, 'jahrmarkt', 1, null),
  ('st-zelt', 'sticker', 'gewoehnlich', 0, 'camping', 1, null), ('st-hering', 'sticker', 'gewoehnlich', 0, 'camping', 1, null),
  ('st-luftmatratze', 'sticker', 'gewoehnlich', 0, 'camping', 1, null), ('st-mueckenstich', 'sticker', 'gewoehnlich', 0, 'camping', 1, null),
  ('st-gaskocher', 'sticker', 'gewoehnlich', 0, 'camping', 1, null), ('st-duschmarke', 'sticker', 'gewoehnlich', 0, 'camping', 1, null),
  ('st-klappstuhl', 'sticker', 'gewoehnlich', 0, 'camping', 1, null), ('st-blechbecher', 'sticker', 'gewoehnlich', 0, 'camping', 1, null),
  ('st-ohnenetz', 'sticker', 'gewoehnlich', 0, 'camping', 1, null), ('st-stirnlampe', 'sticker', 'gewoehnlich', 0, 'camping', 1, null),
  ('st-schlafsack', 'sticker', 'gewoehnlich', 0, 'camping', 1, null), ('st-gespann', 'sticker', 'gewoehnlich', 0, 'camping', 1, null),
  ('st-vorzelt', 'sticker', 'gewoehnlich', 0, 'camping', 1, null), ('st-zeltregen', 'sticker', 'gewoehnlich', 0, 'camping', 1, null),
  ('st-spuelschuessel', 'sticker', 'gewoehnlich', 0, 'camping', 1, null), ('ti-dreiminuten', 'titel', 'gewoehnlich', 0, 'camping', 1, null),
  ('ti-heringszaehler', 'titel', 'gewoehnlich', 0, 'camping', 1, null), ('ti-mittagsruhe', 'titel', 'gewoehnlich', 0, 'camping', 1, null),
  ('kl-mueckenklatsch', 'klick', 'gewoehnlich', 0, 'camping', 1, null), ('st-rauchrichtung', 'sticker', 'ungewoehnlich', 0, 'camping', 1, null),
  ('st-stockbrot', 'sticker', 'ungewoehnlich', 0, 'camping', 1, null), ('st-vorratswaschbaer', 'sticker', 'ungewoehnlich', 0, 'camping', 1, null),
  ('st-zeltschnarchen', 'sticker', 'ungewoehnlich', 0, 'camping', 1, null), ('st-falscheherum', 'sticker', 'ungewoehnlich', 0, 'camping', 1, null),
  ('st-moskitonetz', 'sticker', 'ungewoehnlich', 0, 'camping', 1, null), ('st-kuehlbox', 'sticker', 'ungewoehnlich', 0, 'camping', 1, null),
  ('st-seeblick', 'sticker', 'ungewoehnlich', 0, 'camping', 1, null), ('st-kabeltrommel', 'sticker', 'ungewoehnlich', 0, 'camping', 1, null),
  ('st-wurfzelt', 'sticker', 'ungewoehnlich', 0, 'camping', 1, null), ('st-ameisenmaut', 'sticker', 'ungewoehnlich', 0, 'camping', 1, null),
  ('fe-schlafsack', 'fell', 'ungewoehnlich', 0, 'camping', 1, null), ('mu-tannenwald', 'muster', 'ungewoehnlich', 0, 'camping', 1, null),
  ('hi-waldrand', 'himmel', 'ungewoehnlich', 0, 'camping', 1, null), ('kl-feuerknistern', 'klick', 'ungewoehnlich', 0, 'camping', 1, null),
  ('ti-glamping', 'titel', 'ungewoehnlich', 0, 'camping', 1, null), ('ti-pfadfinder', 'titel', 'ungewoehnlich', 0, 'camping', 1, null),
  ('st-baerenbesuch', 'sticker', 'selten', 0, 'camping', 1, null), ('st-fuenfuhrfrueh', 'sticker', 'selten', 0, 'camping', 1, null),
  ('st-haengematte', 'sticker', 'selten', 0, 'camping', 1, null), ('st-taschenmesser', 'sticker', 'selten', 0, 'camping', 1, null),
  ('st-glutkartoffel', 'sticker', 'selten', 0, 'camping', 1, null), ('st-kanukreis', 'sticker', 'selten', 0, 'camping', 1, null),
  ('st-gezaehltesterne', 'sticker', 'selten', 0, 'camping', 1, null), ('st-nusshoernchen', 'sticker', 'selten', 0, 'camping', 1, null),
  ('hu-zelthut', 'hut', 'selten', 0, 'camping', 1, null), ('ha-fernglas', 'hals', 'selten', 0, 'camping', 1, null),
  ('ti-einsmitnatur', 'titel', 'selten', 0, 'camping', 1, null), ('st-fuchsamfeuer', 'sticker', 'episch', 0, 'camping', 1, null),
  ('st-polarcamp', 'sticker', 'episch', 0, 'camping', 1, null), ('st-stellplatzeins', 'sticker', 'episch', 0, 'camping', 1, null),
  ('st-geistergeschichte', 'sticker', 'episch', 0, 'camping', 1, null), ('de-lagerfeuer', 'design', 'episch', 0, 'camping', 1, null),
  ('sp-campermochi', 'spruch', 'episch', 0, 'camping', 1, null), ('ze-stockbrotzeiger', 'zeiger', 'episch', 0, 'camping', 1, null),
  ('fr-zeltzenzi', 'freund', 'episch', 0, 'camping', 1, null), ('ti-feuerhueter', 'titel', 'episch', 0, 'camping', 1, null),
  ('st-stellplatztraum', 'sticker', 'legendaer', 0, 'camping', 1, null), ('st-nurdeinstern', 'sticker', 'legendaer', 0, 'camping', 1, null),
  ('me-ruderboot', 'melodie', 'legendaer', 0, 'camping', 1, null), ('ti-dauercamper', 'titel', 'legendaer', 0, 'camping', 1, null),
  ('st-ohnewecker', 'sticker', 'mythisch', 0, 'camping', 1, null), ('hu-lagerfeuer', 'hut', 'mythisch', 0, 'camping', 1, null),
  ('st-psst', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null), ('st-eselsohr', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null),
  ('st-ueberzogen', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null), ('st-leseausweis', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null),
  ('st-seitezwoelf', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null), ('st-ungelesen', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null),
  ('st-leselampe', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null), ('st-klappentext', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null),
  ('st-zettelkasten', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null), ('st-hoerbuch', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null),
  ('st-bibstaub', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null), ('st-letzteseite', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null),
  ('st-taschenbuch', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null), ('st-randnotiz', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null),
  ('st-sachbuch', 'sticker', 'gewoehnlich', 0, 'bibliothek', 1, null), ('ti-leseratte', 'titel', 'gewoehnlich', 0, 'bibliothek', 1, null),
  ('ti-nureineseite', 'titel', 'gewoehnlich', 0, 'bibliothek', 1, null), ('ti-querleser', 'titel', 'gewoehnlich', 0, 'bibliothek', 1, null),
  ('kl-umblaettern', 'klick', 'gewoehnlich', 0, 'bibliothek', 1, null), ('st-verbotenesregal', 'sticker', 'ungewoehnlich', 0, 'bibliothek', 1, null),
  ('st-regalleiter', 'sticker', 'ungewoehnlich', 0, 'bibliothek', 1, null), ('st-krimi', 'sticker', 'ungewoehnlich', 0, 'bibliothek', 1, null),
  ('st-kochbuch', 'sticker', 'ungewoehnlich', 0, 'bibliothek', 1, null), ('st-gelbesheft', 'sticker', 'ungewoehnlich', 0, 'bibliothek', 1, null),
  ('st-bandsieben', 'sticker', 'ungewoehnlich', 0, 'bibliothek', 1, null), ('st-fuenfakte', 'sticker', 'ungewoehnlich', 0, 'bibliothek', 1, null),
  ('st-kitschroman', 'sticker', 'ungewoehnlich', 0, 'bibliothek', 1, null), ('st-bibkatze', 'sticker', 'ungewoehnlich', 0, 'bibliothek', 1, null),
  ('st-bestseller', 'sticker', 'ungewoehnlich', 0, 'bibliothek', 1, null), ('st-gedichtband', 'sticker', 'ungewoehnlich', 0, 'bibliothek', 1, null),
  ('fe-lesesocken', 'fell', 'ungewoehnlich', 0, 'bibliothek', 1, null), ('mu-buecherregal', 'muster', 'ungewoehnlich', 0, 'bibliothek', 1, null),
  ('ef-buchstabenstaub', 'effekt', 'ungewoehnlich', 0, 'bibliothek', 1, null), ('kl-zischen', 'klick', 'ungewoehnlich', 0, 'bibliothek', 1, null),
  ('ti-eselsohrfeind', 'titel', 'ungewoehnlich', 0, 'bibliothek', 1, null), ('ti-bisdrei', 'titel', 'ungewoehnlich', 0, 'bibliothek', 1, null),
  ('st-erstausgabe', 'sticker', 'selten', 0, 'bibliothek', 1, null), ('st-zurueckleser', 'sticker', 'selten', 0, 'bibliothek', 1, null),
  ('st-bandacht', 'sticker', 'selten', 0, 'bibliothek', 1, null), ('st-ghostwriter', 'sticker', 'selten', 0, 'bibliothek', 1, null),
  ('st-fussnote', 'sticker', 'selten', 0, 'bibliothek', 1, null), ('st-papyrus', 'sticker', 'selten', 0, 'bibliothek', 1, null),
  ('st-fuerherbert', 'sticker', 'selten', 0, 'bibliothek', 1, null), ('st-wendung', 'sticker', 'selten', 0, 'bibliothek', 1, null),
  ('hu-buchdach', 'hut', 'selten', 0, 'bibliothek', 1, null), ('ha-lesedecke', 'hals', 'selten', 0, 'bibliothek', 1, null),
  ('ti-lebendeslexikon', 'titel', 'selten', 0, 'bibliothek', 1, null), ('st-geheimabteilung', 'sticker', 'episch', 0, 'bibliothek', 1, null),
  ('st-buecherhort', 'sticker', 'episch', 0, 'bibliothek', 1, null), ('st-ungeschrieben', 'sticker', 'episch', 0, 'bibliothek', 1, null),
  ('st-selbstschreiber', 'sticker', 'episch', 0, 'bibliothek', 1, null), ('de-leseecke', 'design', 'episch', 0, 'bibliothek', 1, null),
  ('sp-bibmochi', 'spruch', 'episch', 0, 'bibliothek', 1, null), ('ze-lesezeiger', 'zeiger', 'episch', 0, 'bibliothek', 1, null),
  ('fr-lexi', 'freund', 'episch', 0, 'bibliothek', 1, null), ('ti-geheimhueter', 'titel', 'episch', 0, 'bibliothek', 1, null),
  ('st-alexandria', 'sticker', 'legendaer', 0, 'bibliothek', 1, null), ('st-inselbuch', 'sticker', 'legendaer', 0, 'bibliothek', 1, null),
  ('me-menuett', 'melodie', 'legendaer', 0, 'bibliothek', 1, null), ('ti-hauptfigur', 'titel', 'legendaer', 0, 'bibliothek', 1, null),
  ('st-unendlichebib', 'sticker', 'mythisch', 0, 'bibliothek', 1, null), ('hi-fliegendebuecher', 'himmel', 'mythisch', 0, 'bibliothek', 1, null),
  ('st-totenkopfflagge', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null), ('st-augenklappe', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null),
  ('st-holzbein', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null), ('st-hakenhand', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null),
  ('st-ohnenorden', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null), ('st-fernrohr', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null),
  ('st-bordkanone', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null), ('st-zwieback', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null),
  ('st-ausguck', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null), ('st-ankerdrin', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null),
  ('st-zitronenkiste', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null), ('st-traubensaft', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null),
  ('st-deckschrubben', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null), ('st-seemannsknoten', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null),
  ('st-diebmoewe', 'sticker', 'gewoehnlich', 0, 'piraten', 1, null), ('ti-leichtmatrose', 'titel', 'gewoehnlich', 0, 'piraten', 1, null),
  ('ti-seeblickratte', 'titel', 'gewoehnlich', 0, 'piraten', 1, null), ('ti-hafenseekrank', 'titel', 'gewoehnlich', 0, 'piraten', 1, null),
  ('kl-schiffsglocke', 'klick', 'gewoehnlich', 0, 'piraten', 1, null), ('st-plauderpapagei', 'sticker', 'ungewoehnlich', 0, 'piraten', 1, null),
  ('st-vierzigx', 'sticker', 'ungewoehnlich', 0, 'piraten', 1, null), ('st-planke', 'sticker', 'ungewoehnlich', 0, 'piraten', 1, null),
  ('st-buddelschiff', 'sticker', 'ungewoehnlich', 0, 'piraten', 1, null), ('st-meuterei', 'sticker', 'ungewoehnlich', 0, 'piraten', 1, null),
  ('st-krakenarm', 'sticker', 'ungewoehnlich', 0, 'piraten', 1, null), ('st-flaute', 'sticker', 'ungewoehnlich', 0, 'piraten', 1, null),
  ('st-kaperbrief', 'sticker', 'ungewoehnlich', 0, 'piraten', 1, null), ('st-goldzahn', 'sticker', 'ungewoehnlich', 0, 'piraten', 1, null),
  ('st-kombuese', 'sticker', 'ungewoehnlich', 0, 'piraten', 1, null), ('st-sirenengesang', 'sticker', 'ungewoehnlich', 0, 'piraten', 1, null),
  ('fe-matrose', 'fell', 'ungewoehnlich', 0, 'piraten', 1, null), ('mu-anker', 'muster', 'ungewoehnlich', 0, 'piraten', 1, null),
  ('hi-steifebrise', 'himmel', 'ungewoehnlich', 0, 'piraten', 1, null), ('kl-kanonenschuss', 'klick', 'ungewoehnlich', 0, 'piraten', 1, null),
  ('ti-smutje', 'titel', 'ungewoehnlich', 0, 'piraten', 1, null), ('ti-mastkorb', 'titel', 'ungewoehnlich', 0, 'piraten', 1, null),
  ('st-leeretruhe', 'sticker', 'selten', 0, 'piraten', 1, null), ('st-geisterschiff', 'sticker', 'selten', 0, 'piraten', 1, null),
  ('st-kartenungeheuer', 'sticker', 'selten', 0, 'piraten', 1, null), ('st-inderfalte', 'sticker', 'selten', 0, 'piraten', 1, null),
  ('st-schiffskatze', 'sticker', 'selten', 0, 'piraten', 1, null), ('st-ruderstreik', 'sticker', 'selten', 0, 'piraten', 1, null),
  ('st-dublone', 'sticker', 'selten', 0, 'piraten', 1, null), ('st-kaptnbart', 'sticker', 'selten', 0, 'piraten', 1, null),
  ('hu-piratentuch', 'hut', 'selten', 0, 'piraten', 1, null), ('ha-schulterpapagei', 'hals', 'selten', 0, 'piraten', 1, null),
  ('ti-freibeuter', 'titel', 'selten', 0, 'piraten', 1, null), ('st-krakenformular', 'sticker', 'episch', 0, 'piraten', 1, null),
  ('st-flaggschiff', 'sticker', 'episch', 0, 'piraten', 1, null), ('st-siebenmeere', 'sticker', 'episch', 0, 'piraten', 1, null),
  ('st-waffenruhe', 'sticker', 'episch', 0, 'piraten', 1, null), ('de-freibeuternacht', 'design', 'episch', 0, 'piraten', 1, null),
  ('sp-papageimochi', 'spruch', 'episch', 0, 'piraten', 1, null), ('ze-hakenzeiger', 'zeiger', 'episch', 0, 'piraten', 1, null),
  ('fr-moewegesine', 'freund', 'episch', 0, 'piraten', 1, null), ('ti-weltpfuetzen', 'titel', 'episch', 0, 'piraten', 1, null),
  ('st-versunkenerschatz', 'sticker', 'legendaer', 0, 'piraten', 1, null), ('st-hollaender', 'sticker', 'legendaer', 0, 'piraten', 1, null),
  ('me-mybonnie', 'melodie', 'legendaer', 0, 'piraten', 1, null), ('ti-badewannenadmiral', 'titel', 'legendaer', 0, 'piraten', 1, null),
  ('st-piratenkrone', 'sticker', 'mythisch', 0, 'piraten', 1, null), ('hu-piratenschiff', 'hut', 'mythisch', 0, 'piraten', 1, null),
  ('st-fruehhahn', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[5,8]}'),
  ('st-kaffeedieb', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[8,11]}'),
  ('st-mittagsschlaf', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[12,14]}'),
  ('st-kuchenbande', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[15,17]}'),
  ('st-feierabend', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[17,20],"tage":[1,2,3,4,5]}'),
  ('st-kuehlschranklicht', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[22,2]}'),
  ('st-mitternacht', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[0,1]}'),
  ('st-nachtschwaermer', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[22,5]}'),
  ('st-kuckuck', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"min":[0,6]}'),
  ('st-schnapszahl', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[11,12],"min":[11,21]}'),
  ('st-fuenfvorzwoelf', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[11,12],"min":[50,60]}'),
  ('st-montag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[1]}'), ('st-dienstag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[2]}'),
  ('st-bergfest', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[3]}'), ('st-donnerstag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[4]}'),
  ('st-freitag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[5],"std":[13,24]}'),
  ('st-samstag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[6]}'), ('st-sonntag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7]}'),
  ('st-miethai', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tag":[1,2,3]}'),
  ('st-monatsmitte', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tag":[14,15,16]}'),
  ('st-einunddreissig', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tag":[31]}'),
  ('st-werwolf', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mond":true}'),
  ('st-fr13', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[5],"tag":[13]}'),
  ('st-fruehling', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[3,4,5]}'),
  ('st-sommerloch', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[6,7,8]}'),
  ('st-herbstigel', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[9,10,11]}'),
  ('st-schneemann', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12,1,2]}'),
  ('st-valentin', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"02-12","bis":"02-16"}'),
  ('st-osterhase', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"03-20","bis":"04-25"}'),
  ('st-aprilscherz', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"04-01","bis":"04-01"}'),
  ('st-nikolaus', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-05","bis":"12-07"}'),
  ('st-weihnachtself', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-18","bis":"12-26"}'),
  ('st-silvester', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-30","bis":"01-02"}'),
  ('st-kuerbis', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"10-20","bis":"11-02"}'),
  ('st-paketbote', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[9,17],"tage":[1,2,3,4,5,6]}'),
  ('st-knoellchen', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[8,19],"tage":[1,2,3,4,5,6]}'),
  ('st-morgenzeitung', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[5,11]}'),
  ('st-nachmittagstief', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[13,16]}'),
  ('st-eichhorn', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[7,18]}'),
  ('st-abendrot', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[18,22]}'),
  ('st-primetime', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[20,21],"min":[10,25]}'),
  ('st-fuchsnacht', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[21,6]}'),
  ('st-rasenmaeher', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[6],"std":[7,13]}'),
  ('st-putzfee', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[5,8],"tage":[1,2,3,4,5]}'),
  ('st-wichtel', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12]}'),
  ('st-spargel', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"04-15","bis":"06-24"}'),
  ('st-freibad', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[6,7,8],"std":[10,20]}'),
  ('hu-schlafmuetze', 'hut', 'fluechtig', 0, 'fahndung', 1, '{"std":[21,6]}'), ('hu-elfenohren', 'hut', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12]}'),
  ('hu-hasenohren', 'hut', 'fluechtig', 0, 'fahndung', 1, '{"mon":[3,4]}'), ('kl-hahnenschrei', 'klick', 'fluechtig', 0, 'fahndung', 1, '{"std":[5,9]}'),
  ('kl-feierabendgong', 'klick', 'fluechtig', 0, 'fahndung', 1, '{"std":[16,19]}'),
  ('kl-grille', 'klick', 'fluechtig', 0, 'fahndung', 1, '{"std":[20,4]}'),
  ('hi-gluehwuermchen', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[5,6,7,8,9],"std":[20,5]}'),
  ('hi-sternschnuppen', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"von":"08-08","bis":"08-18"}'),
  ('hi-schneesturm', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12,1,2]}'),
  ('hi-herbstlaub', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[9,10,11]}'),
  ('ef-morgentau', 'effekt', 'fluechtig', 0, 'fahndung', 1, '{"std":[5,9]}'),
  ('de-mitternacht', 'design', 'fluechtig', 0, 'fahndung', 1, '{"std":[22,4]}'),
  ('de-morgenrot', 'design', 'fluechtig', 0, 'fahndung', 1, '{"std":[4,9]}'), ('de-abendrot', 'design', 'fluechtig', 0, 'fahndung', 1, '{"std":[17,22]}'),
  ('de-butterblume', 'design', 'fluechtig', 0, 'fahndung', 1, '{"std":[11,15]}'),
  ('de-weihnachten', 'design', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-01","bis":"12-31"}'),
  ('ti-morgenmuffel', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"std":[6,10]}'),
  ('ti-wochenende', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"tage":[6,7]}'), ('ti-nachteule', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"std":[1,5]}'),
  ('ti-kantine', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"std":[11,13]}'),
  ('ti-puenktlich', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"std":[16,19],"tage":[1,2,3,4,5]}'),
  ('ti-bruecke', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"tage":[4,5]}'), ('me-stillenacht', 'melodie', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12]}'),
  ('me-jinglebells', 'melodie', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12]}'), ('st-krug', 'sticker', 'relikt', 0, 'asservaten', 5, null),
  ('st-tontafel', 'sticker', 'relikt', 0, 'asservaten', 6, null), ('st-dinoei', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-pharao', 'sticker', 'relikt', 0, 'asservaten', 5, null), ('st-schatzkarte', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-spiegel', 'sticker', 'relikt', 0, 'asservaten', 7, null), ('st-schwert', 'sticker', 'relikt', 0, 'asservaten', 3, null),
  ('st-maske', 'sticker', 'relikt', 0, 'asservaten', 3, null), ('st-amphore', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-zahnrad', 'sticker', 'relikt', 0, 'asservaten', 5, null), ('st-pergament', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-mosaik', 'sticker', 'relikt', 0, 'asservaten', 6, null), ('st-schallplatte', 'sticker', 'relikt', 0, 'asservaten', 3, null),
  ('st-teetasse', 'sticker', 'relikt', 0, 'asservaten', 4, null), ('st-kompass', 'sticker', 'relikt', 0, 'asservaten', 3, null),
  ('hu-pharao', 'hut', 'relikt', 0, 'asservaten', 5, null), ('hu-wikinger', 'hut', 'relikt', 0, 'asservaten', 4, null),
  ('hu-roemer', 'hut', 'relikt', 0, 'asservaten', 3, null), ('fe-terrakotta', 'fell', 'relikt', 0, 'asservaten', 5, null),
  ('fe-kintsugi', 'fell', 'relikt', 0, 'asservaten', 6, null), ('de-pergament', 'design', 'relikt', 0, 'asservaten', 4, null),
  ('de-buntglas', 'design', 'relikt', 0, 'asservaten', 7, null), ('mu-hieroglyphen', 'muster', 'relikt', 0, 'asservaten', 4, null),
  ('ha-siegelring', 'hals', 'relikt', 0, 'asservaten', 3, null), ('ti-archaeologe', 'titel', 'relikt', 0, 'asservaten', 3, null),
  ('ti-restaurator', 'titel', 'relikt', 0, 'asservaten', 4, null), ('me-toccata', 'melodie', 'relikt', 0, 'asservaten', 4, null),
  ('ti-passwort', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-capslock', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-excel', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-antwortalle', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-mikro', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-socken', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-kuehlschrank', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-frist', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-witz', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('de-senf', 'design', 'verflucht', 0, 'giftschrank', 1, null),
  ('de-textmarker', 'design', 'verflucht', 0, 'giftschrank', 1, null), ('de-linoleum', 'design', 'verflucht', 0, 'giftschrank', 1, null),
  ('mu-raufaser', 'muster', 'verflucht', 0, 'giftschrank', 1, null), ('mu-omassofa', 'muster', 'verflucht', 0, 'giftschrank', 1, null),
  ('hi-fliegen', 'himmel', 'verflucht', 0, 'giftschrank', 1, null), ('hi-socken', 'himmel', 'verflucht', 0, 'giftschrank', 1, null),
  ('hi-mahnungen', 'himmel', 'verflucht', 0, 'giftschrank', 1, null), ('ze-fettfinger', 'zeiger', 'verflucht', 0, 'giftschrank', 1, null),
  ('ze-klebefalle', 'zeiger', 'verflucht', 0, 'giftschrank', 1, null), ('ef-kruemel', 'effekt', 'verflucht', 0, 'giftschrank', 1, null),
  ('ef-schweiss', 'effekt', 'verflucht', 0, 'giftschrank', 1, null), ('fe-ungewaschen', 'fell', 'verflucht', 0, 'giftschrank', 1, null),
  ('fe-schimmel', 'fell', 'verflucht', 0, 'giftschrank', 1, null), ('fe-rasiert', 'fell', 'verflucht', 0, 'giftschrank', 1, null),
  ('hu-aluhut', 'hut', 'verflucht', 0, 'giftschrank', 1, null), ('hu-nudelsieb', 'hut', 'verflucht', 0, 'giftschrank', 1, null),
  ('hu-socke', 'hut', 'verflucht', 0, 'giftschrank', 1, null), ('hu-klobuerste', 'hut', 'verflucht', 0, 'giftschrank', 1, null),
  ('ha-sossenkrawatte', 'hals', 'verflucht', 0, 'giftschrank', 1, null), ('ha-halskrause', 'hals', 'verflucht', 0, 'giftschrank', 1, null),
  ('sp-noergel', 'spruch', 'verflucht', 0, 'giftschrank', 1, null), ('sp-besserwisser', 'spruch', 'verflucht', 0, 'giftschrank', 1, null),
  ('kl-pupskissen', 'klick', 'verflucht', 0, 'giftschrank', 1, null), ('kl-tafel', 'klick', 'verflucht', 0, 'giftschrank', 1, null),
  ('kl-wecker', 'klick', 'verflucht', 0, 'giftschrank', 1, null), ('me-warteschleife', 'melodie', 'verflucht', 0, 'giftschrank', 1, null),
  ('me-blockfloete', 'melodie', 'verflucht', 0, 'giftschrank', 1, null), ('be-fristian', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-klausel', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-eulenstein', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-aktula', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-siegfried', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-pilzbert', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-flammbert', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-troepfchen', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-schnuppe', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-kakturo', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-querula', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-donpfau', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-justus', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-axel', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-herrfrack', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-tosti', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-robert', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-donnerlotte', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-moritz', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-stachlinde', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-quentin', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-aschi', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-einhoernchen', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-alois', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-luna', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-frostbert', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-knolle', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-bibi', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('st-eiskaffee', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-briefwal', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-schweinehund', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-katerfruehstueck', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-gluecksschwein', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-brieftaube', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-postweg', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-henneei', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-flacheerde', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-kuhhandel', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-einigung', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-druckerpresse', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-muscheltelefon', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-adventskalender', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-buchstabensuppe', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('ha-wollschal', 'hals', 'gebraut', 0, 'teebuch', 1, null), ('hu-teekanne', 'hut', 'gebraut', 0, 'teebuch', 1, null),
  ('hu-zeitung', 'hut', 'gebraut', 0, 'teebuch', 1, null), ('fe-earlgrey', 'fell', 'gebraut', 0, 'teebuch', 1, null),
  ('fe-klebrig', 'fell', 'gebraut', 0, 'teebuch', 1, null), ('de-stummfilm', 'design', 'gebraut', 0, 'teebuch', 1, null),
  ('de-earlgrey', 'design', 'gebraut', 0, 'teebuch', 1, null), ('mu-teetassen', 'muster', 'gebraut', 0, 'teebuch', 1, null),
  ('ef-popcorn', 'effekt', 'gebraut', 0, 'teebuch', 1, null), ('ef-knall', 'effekt', 'gebraut', 0, 'teebuch', 1, null),
  ('kl-mausklick', 'klick', 'gebraut', 0, 'teebuch', 1, null), ('kl-kikeriki', 'klick', 'gebraut', 0, 'teebuch', 1, null),
  ('me-hochzeit', 'melodie', 'gebraut', 0, 'teebuch', 1, null), ('ti-nachtschicht', 'titel', 'gebraut', 0, 'teebuch', 1, null),
  ('ti-kreuzverhoer', 'titel', 'gebraut', 0, 'teebuch', 1, null), ('ti-ausgewogen', 'titel', 'gebraut', 0, 'teebuch', 1, null),
  ('sp-nigel', 'spruch', 'gebraut', 0, 'teebuch', 1, null), ('st-teamfoto', 'sticker', 'kanzlei', 0, 'gemeinschaft', 8, null),
  ('st-kaffeekasse', 'sticker', 'kanzlei', 0, 'gemeinschaft', 10, null), ('st-wimpel', 'sticker', 'kanzlei', 0, 'gemeinschaft', 12, null),
  ('st-betriebsausflug', 'sticker', 'kanzlei', 0, 'gemeinschaft', 14, null), ('st-kicker', 'sticker', 'kanzlei', 0, 'gemeinschaft', 16, null),
  ('st-weihnachtsfeier', 'sticker', 'kanzlei', 0, 'gemeinschaft', 20, null), ('me-hymne', 'melodie', 'kanzlei', 0, 'gemeinschaft', 12, null),
  ('ha-kanzleischal', 'hals', 'kanzlei', 0, 'gemeinschaft', 15, null), ('hi-heissluftballons', 'himmel', 'kanzlei', 0, 'gemeinschaft', 14, null),
  ('mu-wappen', 'muster', 'kanzlei', 0, 'gemeinschaft', 18, null), ('de-kanzleifarben', 'design', 'kanzlei', 0, 'gemeinschaft', 20, null),
  ('fe-trikot', 'fell', 'kanzlei', 0, 'gemeinschaft', 16, null), ('hu-partyhut', 'hut', 'kanzlei', 0, 'gemeinschaft', 12, null),
  ('ef-highfive', 'effekt', 'kanzlei', 0, 'gemeinschaft', 10, null), ('ti-teamgeist', 'titel', 'kanzlei', 0, 'gemeinschaft', 8, null),
  ('ti-gemeinsam', 'titel', 'kanzlei', 0, 'gemeinschaft', 10, null), ('st-schluessel', 'sticker', 'unikat', 0, 'vitrine', 1, null),
  ('st-erstesmoehrchen', 'sticker', 'unikat', 0, 'vitrine', 1, null), ('st-goldenekeks', 'sticker', 'unikat', 0, 'vitrine', 1, null),
  ('st-diamant', 'sticker', 'unikat', 0, 'vitrine', 1, null), ('st-gruendungsakte', 'sticker', 'unikat', 0, 'vitrine', 1, null),
  ('st-nigelslaecheln', 'sticker', 'unikat', 0, 'vitrine', 1, null), ('st-ufo', 'sticker', 'unikat', 0, 'vitrine', 1, null),
  ('hu-kaiserkrone', 'hut', 'unikat', 0, 'vitrine', 1, null), ('hu-planetenhut', 'hut', 'unikat', 0, 'vitrine', 1, null),
  ('de-nordlicht', 'design', 'unikat', 0, 'vitrine', 1, null), ('de-sakura', 'design', 'unikat', 0, 'vitrine', 1, null),
  ('de-obsidian', 'design', 'unikat', 0, 'vitrine', 1, null), ('fe-diamant', 'fell', 'unikat', 0, 'vitrine', 1, null),
  ('fe-phoenix', 'fell', 'unikat', 0, 'vitrine', 1, null), ('hi-polarstern', 'himmel', 'unikat', 0, 'vitrine', 1, null),
  ('ze-excalibur', 'zeiger', 'unikat', 0, 'vitrine', 1, null), ('ef-supernova', 'effekt', 'unikat', 0, 'vitrine', 1, null),
  ('kl-glockenturm', 'klick', 'unikat', 0, 'vitrine', 1, null), ('ha-orden', 'hals', 'unikat', 0, 'vitrine', 1, null),
  ('ti-dereinzige', 'titel', 'unikat', 0, 'vitrine', 1, null), ('ti-legendevon', 'titel', 'unikat', 0, 'vitrine', 1, null),
  ('ti-goldenestimme', 'titel', 'unikat', 0, 'vitrine', 1, null), ('me-kanon', 'melodie', 'unikat', 0, 'vitrine', 1, null),
  ('st-akademisch', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"min":[0,15]}'),
  ('st-dreiviertel', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"min":[45,60]}'),
  ('st-fehler1604', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[16,17],"min":[4,24]}'),
  ('st-leet', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[13,14],"min":[37,57]}'),
  ('st-dreiuhrgedanke', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[2,4]}'),
  ('st-ersterbus', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[4,6]}'),
  ('st-letzterzug', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[23,1]}'),
  ('st-muelltag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[6,8],"tage":[1,2,3,4,5]}'),
  ('st-brotzeit', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[9,11]}'),
  ('st-fuenfuhrtee', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[17,18]}'),
  ('st-sandmann', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[18,20]}'),
  ('st-schlafwandler', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[1,5]}'),
  ('st-couchgespenst', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[19,23]}'),
  ('st-montagsmuffin', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[1],"std":[7,12]}'),
  ('st-mittwochsfrosch', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[3]}'),
  ('st-freitagsfisch', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[5],"std":[11,14]}'),
  ('st-sonntagsfahrer', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7],"std":[10,18]}'),
  ('st-ausschlafen', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[6,7],"std":[6,12]}'),
  ('st-sonntagsbroetchen', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7],"std":[7,11]}'),
  ('st-gehaltstag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tag":[27,28]}'),
  ('st-leiter13', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[5],"tag":[13]}'),
  ('st-mondkuh', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mond":true}'), ('st-mondheuler', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mond":true}'),
  ('st-schalttag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"02-27","bis":"03-01"}'),
  ('st-geklautestunde', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7],"von":"03-25","bis":"03-31"}'),
  ('st-geschenktestunde', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7],"von":"10-25","bis":"10-31"}'),
  ('st-dreikoenige', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"01-05","bis":"01-07"}'),
  ('st-vorsatz', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"01-01","bis":"01-10"}'),
  ('st-jogginghose', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"01-20","bis":"01-22"}'),
  ('st-pitag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"03-13","bis":"03-15"}'),
  ('st-tagderarbeit', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"04-30","bis":"05-01"}'),
  ('st-muttertag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7],"von":"05-08","bis":"05-14"}'),
  ('st-eisheilige', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"05-11","bis":"05-15"}'),
  ('st-handtuch', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"05-24","bis":"05-26"}'),
  ('st-laengstertag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"06-20","bis":"06-22"}'),
  ('st-siebenschlaefer', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"06-26","bis":"06-28"}'),
  ('st-katzentag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"08-07","bis":"08-09"}'),
  ('st-klopapier', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"08-25","bis":"08-27"}'),
  ('st-kaffeetag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"09-30","bis":"10-02"}'),
  ('st-hundetag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"10-09","bis":"10-11"}'),
  ('st-elfterelfter', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"11-10","bis":"11-12"}'),
  ('st-halbermantel', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"11-08","bis":"11-13"}'),
  ('st-blackfriday', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[5],"von":"11-23","bis":"11-29"}'),
  ('st-adventskranz', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7],"von":"11-27","bis":"12-24"}'),
  ('st-laengstenacht', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-20","bis":"12-23"}'),
  ('st-raclette', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-24","bis":"01-01"}'),
  ('st-zwischenjahren', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-27","bis":"12-30"}'),
  ('st-neujahrsweg', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"01-01","bis":"01-02"}'),
  ('st-baumnoch', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"01-07","bis":"02-28"}'),
  ('st-pollen', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[3,4,5],"std":[6,20]}'),
  ('st-osterei', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[5,6,7,8]}'),
  ('st-erdbeerfeld', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[5,6,7],"std":[8,20]}'),
  ('st-grillduft', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[5,6,7,8,9],"tage":[5,6,7],"std":[16,22]}'),
  ('st-hitzefrei', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[6,7,8],"std":[12,18]}'),
  ('st-steuer', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[7]}'),
  ('st-lebkuchenspaet', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"08-25","bis":"09-20"}'),
  ('st-federweisser', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[9,10]}'),
  ('st-kastanienmann', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[9,10]}'),
  ('st-nebel', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[11],"std":[5,12]}'),
  ('st-eiskratzer', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12,1,2],"std":[5,10]}'),
  ('hu-lichterkranz', 'hut', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-10","bis":"12-24"}'),
  ('hu-narrenkappe', 'hut', 'fluechtig', 0, 'fahndung', 1, '{"von":"11-11","bis":"02-28"}'),
  ('hu-badekappe', 'hut', 'fluechtig', 0, 'fahndung', 1, '{"mon":[6,7,8]}'),
  ('ha-schwimmfluegel', 'hals', 'fluechtig', 0, 'fahndung', 1, '{"mon":[6,7,8]}'),
  ('ha-laternenstab', 'hals', 'fluechtig', 0, 'fahndung', 1, '{"von":"11-01","bis":"11-15"}'),
  ('fe-mondschein', 'fell', 'fluechtig', 0, 'fahndung', 1, '{"mond":true}'), ('fe-schneehase', 'fell', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12,1,2]}'),
  ('fe-lebkuchen', 'fell', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12]}'),
  ('fe-bemaltesei', 'fell', 'fluechtig', 0, 'fahndung', 1, '{"von":"03-20","bis":"04-25"}'),
  ('fe-herbstlaub', 'fell', 'fluechtig', 0, 'fahndung', 1, '{"mon":[9,10,11]}'),
  ('fe-nachtleucht', 'fell', 'fluechtig', 0, 'fahndung', 1, '{"std":[22,6]}'),
  ('ti-viertelnach', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"min":[0,15]}'),
  ('ti-winterschlaf', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12,1,2]}'),
  ('ti-fruehjahr', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[3,4,5]}'), ('ti-vollmond', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"mond":true}'),
  ('ti-montagnicht', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"tage":[1]}'),
  ('ti-sonntagsarbeit', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7]}'),
  ('ti-dreiuhrnachts', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"std":[2,5]}'),
  ('ti-weihnachtsfan', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[9,10,11]}'),
  ('ti-sommerzeit', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[6,7,8]}'), ('de-vollmond', 'design', 'fluechtig', 0, 'fahndung', 1, '{"mond":true}'),
  ('de-halloween', 'design', 'fluechtig', 0, 'fahndung', 1, '{"von":"10-20","bis":"11-02"}'),
  ('de-fruehlingsgruen', 'design', 'fluechtig', 0, 'fahndung', 1, '{"mon":[3,4,5]}'),
  ('de-winterblau', 'design', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12,1,2]}'),
  ('de-blauestunde', 'design', 'fluechtig', 0, 'fahndung', 1, '{"std":[17,21]}'),
  ('de-spaetsommer', 'design', 'fluechtig', 0, 'fahndung', 1, '{"mon":[8,9]}'),
  ('hi-pollenflug', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[3,4,5]}'),
  ('hi-drachensteigen', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[9,10,11]}'),
  ('hi-fledermaeuse', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"std":[20,6]}'),
  ('hi-ostereierregen', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"von":"03-20","bis":"04-25"}'),
  ('hi-liebespost', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"von":"02-10","bis":"02-16"}'),
  ('hi-silvesterhimmel', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-30","bis":"01-02"}'),
  ('ef-mondstaub', 'effekt', 'fluechtig', 0, 'fahndung', 1, '{"mond":true}'),
  ('ef-schneebaelle', 'effekt', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12,1,2]}'),
  ('ef-kamelle', 'effekt', 'fluechtig', 0, 'fahndung', 1, '{"von":"11-11","bis":"02-28"}'),
  ('kl-kuckucksuhr', 'klick', 'fluechtig', 0, 'fahndung', 1, '{"min":[0,15]}'),
  ('kl-schlittenglocken', 'klick', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12]}'),
  ('kl-rakete', 'klick', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-30","bis":"01-02"}'),
  ('kl-rueckwaerts', 'klick', 'fluechtig', 0, 'fahndung', 1, '{"std":[5,9]}'),
  ('me-laterne', 'melodie', 'fluechtig', 0, 'fahndung', 1, '{"von":"11-01","bis":"11-15"}'),
  ('me-tannenbaum', 'melodie', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12]}'),
  ('me-neujahrslied', 'melodie', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-30","bis":"01-02"}'),
  ('me-allevoegel', 'melodie', 'fluechtig', 0, 'fahndung', 1, '{"mon":[3,4,5]}'),
  ('me-gutnacht', 'melodie', 'fluechtig', 0, 'fahndung', 1, '{"std":[21,3]}'),
  ('sp-halbschlaf', 'spruch', 'fluechtig', 0, 'fahndung', 1, '{"std":[22,7]}'),
  ('sp-weihnachtsmochi', 'spruch', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12]}'),
  ('sp-urlauber', 'spruch', 'fluechtig', 0, 'fahndung', 1, '{"mon":[7,8]}'),
  ('mu-weihnachtspulli', 'muster', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12]}'),
  ('mu-spinnweben', 'muster', 'fluechtig', 0, 'fahndung', 1, '{"von":"10-15","bis":"11-05"}'),
  ('ze-eiszapfen', 'zeiger', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12,1,2]}'),
  ('ze-laternenzeiger', 'zeiger', 'fluechtig', 0, 'fahndung', 1, '{"std":[18,6]}'), ('st-rad', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-hoehlenmalerei', 'sticker', 'relikt', 0, 'asservaten', 6, null), ('st-einkaufszettel', 'sticker', 'relikt', 0, 'asservaten', 5, null),
  ('st-gral', 'sticker', 'relikt', 0, 'asservaten', 7, null), ('st-trojapferd', 'sticker', 'relikt', 0, 'asservaten', 6, null),
  ('st-steinkreis', 'sticker', 'relikt', 0, 'asservaten', 5, null), ('st-osterinsel', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-diskette', 'sticker', 'relikt', 0, 'asservaten', 3, null), ('st-kassette', 'sticker', 'relikt', 0, 'asservaten', 3, null),
  ('st-waehlscheibe', 'sticker', 'relikt', 0, 'asservaten', 4, null), ('st-dinoknochen', 'sticker', 'relikt', 0, 'asservaten', 5, null),
  ('st-gluehbirne', 'sticker', 'relikt', 0, 'asservaten', 4, null), ('st-ikarus', 'sticker', 'relikt', 0, 'asservaten', 6, null),
  ('st-sanduhr', 'sticker', 'relikt', 0, 'asservaten', 5, null), ('st-praktikantmumie', 'sticker', 'relikt', 0, 'asservaten', 6, null),
  ('st-ammonit', 'sticker', 'relikt', 0, 'asservaten', 3, null), ('st-bernstein', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-orakelknochen', 'sticker', 'relikt', 0, 'asservaten', 4, null), ('st-wunderlampe', 'sticker', 'relikt', 0, 'asservaten', 5, null),
  ('st-galeere', 'sticker', 'relikt', 0, 'asservaten', 6, null), ('st-schuldschein', 'sticker', 'relikt', 0, 'asservaten', 5, null),
  ('st-ritterhandschuh', 'sticker', 'relikt', 0, 'asservaten', 3, null), ('st-alterschluessel', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-zeitungsente', 'sticker', 'relikt', 0, 'asservaten', 4, null), ('st-polaroid', 'sticker', 'relikt', 0, 'asservaten', 5, null),
  ('hu-ritterhelm', 'hut', 'relikt', 0, 'asservaten', 5, null), ('hu-allonge', 'hut', 'relikt', 0, 'asservaten', 4, null),
  ('hu-dreispitz', 'hut', 'relikt', 0, 'asservaten', 3, null), ('hu-inka', 'hut', 'relikt', 0, 'asservaten', 6, null),
  ('ha-duttenkragen', 'hals', 'relikt', 0, 'asservaten', 4, null), ('ha-donnerkeil', 'hals', 'relikt', 0, 'asservaten', 3, null),
  ('fe-marmor', 'fell', 'relikt', 0, 'asservaten', 5, null), ('fe-fossil', 'fell', 'relikt', 0, 'asservaten', 6, null),
  ('fe-lochkarte', 'fell', 'relikt', 0, 'asservaten', 4, null), ('fe-schachbrett', 'fell', 'relikt', 0, 'asservaten', 5, null),
  ('de-patina', 'design', 'relikt', 0, 'asservaten', 4, null), ('de-kupferstich', 'design', 'relikt', 0, 'asservaten', 5, null),
  ('de-blaupause', 'design', 'relikt', 0, 'asservaten', 4, null), ('mu-maeander', 'muster', 'relikt', 0, 'asservaten', 4, null),
  ('mu-hoehle', 'muster', 'relikt', 0, 'asservaten', 5, null), ('ze-faustkeil', 'zeiger', 'relikt', 0, 'asservaten', 3, null),
  ('ze-federkiel', 'zeiger', 'relikt', 0, 'asservaten', 4, null), ('hi-asche', 'himmel', 'relikt', 0, 'asservaten', 5, null),
  ('kl-meissel', 'klick', 'relikt', 0, 'asservaten', 3, null), ('kl-waehlscheibenklang', 'klick', 'relikt', 0, 'asservaten', 4, null),
  ('ti-postkarte', 'titel', 'relikt', 0, 'asservaten', 3, null), ('ti-urgestein', 'titel', 'relikt', 0, 'asservaten', 4, null),
  ('ti-fruehergut', 'titel', 'relikt', 0, 'asservaten', 3, null), ('me-greensleeves', 'melodie', 'relikt', 0, 'asservaten', 4, null),
  ('me-tarantella', 'melodie', 'relikt', 0, 'asservaten', 5, null), ('ti-ziehen', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-winkt', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-ihnenauch', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-desktop', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-ausdrucken', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-ungelesen', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-flugzeugklatscher', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-comicsans', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-sprachnachricht', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-reissverschluss', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-namevergessen', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-milchvorher', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-lautkauer', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-mama', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-ladekabel', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('de-fliesen', 'design', 'verflucht', 0, 'giftschrank', 1, null), ('de-krankenhausflur', 'design', 'verflucht', 0, 'giftschrank', 1, null),
  ('de-neonkotze', 'design', 'verflucht', 0, 'giftschrank', 1, null), ('de-leberwurst', 'design', 'verflucht', 0, 'giftschrank', 1, null),
  ('mu-bussitz', 'muster', 'verflucht', 0, 'giftschrank', 1, null), ('mu-kaffeeringe', 'muster', 'verflucht', 0, 'giftschrank', 1, null),
  ('mu-popups', 'muster', 'verflucht', 0, 'giftschrank', 1, null), ('hi-haare', 'himmel', 'verflucht', 0, 'giftschrank', 1, null),
  ('hi-ladekreise', 'himmel', 'verflucht', 0, 'giftschrank', 1, null), ('hi-meldungen', 'himmel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ze-wurstfinger', 'zeiger', 'verflucht', 0, 'giftschrank', 1, null), ('ze-wackelkontakt', 'zeiger', 'verflucht', 0, 'giftschrank', 1, null),
  ('ze-tropfnase', 'zeiger', 'verflucht', 0, 'giftschrank', 1, null), ('ef-schuppen', 'effekt', 'verflucht', 0, 'giftschrank', 1, null),
  ('ef-locherkonfetti', 'effekt', 'verflucht', 0, 'giftschrank', 1, null), ('ef-stink', 'effekt', 'verflucht', 0, 'giftschrank', 1, null),
  ('fe-sonnenbrand', 'fell', 'verflucht', 0, 'giftschrank', 1, null), ('fe-rosawaesche', 'fell', 'verflucht', 0, 'giftschrank', 1, null),
  ('fe-sternchenfehler', 'fell', 'verflucht', 0, 'giftschrank', 1, null), ('fe-halbfertig', 'fell', 'verflucht', 0, 'giftschrank', 1, null),
  ('fe-dauerwelle', 'fell', 'verflucht', 0, 'giftschrank', 1, null), ('hu-unterhose', 'hut', 'verflucht', 0, 'giftschrank', 1, null),
  ('hu-klorolle', 'hut', 'verflucht', 0, 'giftschrank', 1, null), ('hu-toupet', 'hut', 'verflucht', 0, 'giftschrank', 1, null),
  ('hu-fischkopf', 'hut', 'verflucht', 0, 'giftschrank', 1, null), ('hu-waschkappe', 'hut', 'verflucht', 0, 'giftschrank', 1, null),
  ('ha-neuschild', 'hals', 'verflucht', 0, 'giftschrank', 1, null), ('ha-laetzchen', 'hals', 'verflucht', 0, 'giftschrank', 1, null),
  ('ha-kabelsalat', 'hals', 'verflucht', 0, 'giftschrank', 1, null), ('sp-influencer', 'spruch', 'verflucht', 0, 'giftschrank', 1, null),
  ('sp-coach', 'spruch', 'verflucht', 0, 'giftschrank', 1, null), ('sp-passiv', 'spruch', 'verflucht', 0, 'giftschrank', 1, null),
  ('kl-zahnarzt', 'klick', 'verflucht', 0, 'giftschrank', 1, null), ('kl-muecke', 'klick', 'verflucht', 0, 'giftschrank', 1, null),
  ('kl-rauchmelder', 'klick', 'verflucht', 0, 'giftschrank', 1, null), ('kl-vibration', 'klick', 'verflucht', 0, 'giftschrank', 1, null),
  ('kl-schmatzen', 'klick', 'verflucht', 0, 'giftschrank', 1, null), ('kl-fehlerton', 'klick', 'verflucht', 0, 'giftschrank', 1, null),
  ('me-einwahl', 'melodie', 'verflucht', 0, 'giftschrank', 1, null), ('me-autoalarm', 'melodie', 'verflucht', 0, 'giftschrank', 1, null),
  ('me-flohwalzer', 'melodie', 'verflucht', 0, 'giftschrank', 1, null), ('be-protokollgans', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-waldemar', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-bruno', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-gustav', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-cumula', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-kuerbert', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-erdmute', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-norbert', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-mausi', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-willibald', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-pamela', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-schnueffel', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-rosalinde', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-fridolin', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-djpanda', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-siegbert', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-oktavia', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-schorsch', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-haifried', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-zita', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-leopold', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-kaiuwe', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-elke', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-carlo', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-gerlinde', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-marsha', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-roestbert', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-avokado', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-eiko', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-kugelbert', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-tyrex', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-schnabeltier', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-sockrates', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-wackelpeter', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-manfred', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-schaf37', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-paragei', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-lorenz', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-kevin', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-stelzbein', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-bernd', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-kieselotte', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-fledderich', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-paulchen', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-melusine', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-tauberich', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-zitronella', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('st-gruppenkuscheln', 'sticker', 'kanzlei', 0, 'gemeinschaft', 9, null), ('st-kaffeemaschine', 'sticker', 'kanzlei', 0, 'gemeinschaft', 18, null),
  ('st-dachterrasse', 'sticker', 'kanzlei', 0, 'gemeinschaft', 15, null), ('st-schnitzeljagd', 'sticker', 'kanzlei', 0, 'gemeinschaft', 13, null),
  ('hu-teamkrone', 'hut', 'kanzlei', 0, 'gemeinschaft', 16, null), ('kl-ola', 'klick', 'kanzlei', 0, 'gemeinschaft', 11, null),
  ('sp-teammochi', 'spruch', 'kanzlei', 0, 'gemeinschaft', 14, null), ('ze-staffelstab', 'zeiger', 'kanzlei', 0, 'gemeinschaft', 10, null),
  ('ti-kuchenrunde', 'titel', 'kanzlei', 0, 'gemeinschaft', 9, null), ('ti-wirsind', 'titel', 'kanzlei', 0, 'gemeinschaft', 12, null),
  ('st-aktenull', 'sticker', 'unikat', 0, 'vitrine', 1, null), ('st-nigelsseufzer', 'sticker', 'unikat', 0, 'vitrine', 1, null),
  ('st-letzterparkplatz', 'sticker', 'unikat', 0, 'vitrine', 1, null), ('st-zeitmaschine', 'sticker', 'unikat', 0, 'vitrine', 1, null),
  ('st-gelbertacker', 'sticker', 'unikat', 0, 'vitrine', 1, null), ('st-antwort42', 'sticker', 'unikat', 0, 'vitrine', 1, null),
  ('hu-sternenkrone', 'hut', 'unikat', 0, 'vitrine', 1, null), ('fe-opal', 'fell', 'unikat', 0, 'vitrine', 1, null),
  ('fe-schattenhase', 'fell', 'unikat', 0, 'vitrine', 1, null), ('de-rosegold', 'design', 'unikat', 0, 'vitrine', 1, null),
  ('de-tiefseeglut', 'design', 'unikat', 0, 'vitrine', 1, null), ('hi-wuensche', 'himmel', 'unikat', 0, 'vitrine', 1, null),
  ('ha-mondsteincollier', 'hals', 'unikat', 0, 'vitrine', 1, null), ('sp-zenmeister', 'spruch', 'unikat', 0, 'vitrine', 1, null),
  ('kl-kristallklang', 'klick', 'unikat', 0, 'vitrine', 1, null), ('ti-seltenerfund', 'titel', 'unikat', 0, 'vitrine', 1, null),
  ('ti-hasenkaiser', 'titel', 'unikat', 0, 'vitrine', 1, null), ('ti-mondbesitzer', 'titel', 'unikat', 0, 'vitrine', 1, null),
  ('ze-goldmoehre', 'zeiger', 'unikat', 0, 'vitrine', 1, null), ('me-mondlied', 'melodie', 'unikat', 0, 'vitrine', 1, null),
  ('fr-gummibert', 'freund', 'episch', 0, 'naschwerk', 1, null), ('fr-pfannkuchen', 'freund', 'episch', 0, 'kueche', 1, null),
  ('fr-gartenzwerg', 'freund', 'episch', 0, 'garten', 1, null), ('fr-erdmaennchen', 'freund', 'legendaer', 0, 'tiere', 1, null),
  ('fr-krabbe', 'freund', 'episch', 0, 'meer', 1, null), ('fr-haftnotiz', 'freund', 'episch', 0, 'buero', 1, null),
  ('fr-gerichtsvollzieher', 'freund', 'legendaer', 0, 'gericht', 1, null), ('fr-knopfauge', 'freund', 'episch', 0, 'spielzimmer', 1, null),
  ('fr-zorp', 'freund', 'legendaer', 0, 'weltall', 1, null), ('fr-moosmutzel', 'freund', 'episch', 0, 'zauberwald', 1, null),
  ('fr-ohrwurm', 'freund', 'episch', 0, 'musikzimmer', 1, null), ('fr-klimperschwein', 'freund', 'legendaer', 0, 'schatzkammer', 1, null),
  ('fr-schneemann', 'freund', 'episch', 0, 'wetter', 1, null), ('fr-luftballon', 'freund', 'episch', 0, 'festsaal', 1, null),
  ('fr-pylone', 'freund', 'episch', 0, 'schilder', 1, null), ('fr-kaefer', 'freund', 'legendaer', 0, 'fuhrpark', 1, null),
  ('fr-tomate', 'freund', 'episch', 0, 'markt', 1, null), ('fr-merkur', 'freund', 'legendaer', 0, 'horoskop', 1, null),
  ('fr-bazille', 'freund', 'episch', 0, 'praxis', 1, null), ('fr-swinegel', 'freund', 'legendaer', 0, 'sport', 1, null),
  ('fr-raupe', 'freund', 'episch', 0, 'krabbel', 1, null), ('fr-gassischwein', 'freund', 'episch', 0, 'gefuehle', 1, null),
  ('fr-rollkoffer', 'freund', 'episch', 0, 'reise', 1, null), ('fr-duebel', 'freund', 'episch', 0, 'werkstatt', 1, null),
  ('fr-wollmaus', 'freund', 'episch', 0, 'schrank', 1, null), ('fr-mammut', 'freund', 'legendaer', 0, 'urzeit', 1, null),
  ('fr-leberwurst', 'freund', 'legendaer', 0, 'sprichwort', 1, null), ('fr-bug', 'freund', 'episch', 0, 'technik', 1, null),
  ('fr-dackel', 'freund', 'episch', 0, 'detektei', 1, null), ('fr-drachenkind', 'freund', 'mythisch', 0, 'sagen', 1, null),
  ('st-zitronenfalter', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-loewenzahn', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-katzenauge', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-huehnerauge', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-erdnussbutter', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-katzenmusik', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-heisserhund', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-gemueseorchester', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-pluenderung', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-goldtopf', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-frischgespenst', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-bestochenerzeuge', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-schnellverfahren', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-antikeurkunde', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-bananenrepublik', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-gemischtegefuehle', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-motivation', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-anrufbeantworter', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-poltergeist', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-kraehhahn', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-baerenhunger', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-pilzmitfliege', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-zebrajob', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-papiertiger', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-rollmops', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-drahtesel', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-angsthase', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-pechvogel', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-frechdachs', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-spassvogel', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-streithammel', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-leseratte', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-wolkenkratzer', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-muskelkater', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-milchschaum', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-toasthawaii', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-kartoffelsalat', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-baumkuchen', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-kalterhund', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-armeritter', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-falscherhase', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-strammermax', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-halverhahn', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-himmelunderde', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-bienenstich', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-kabelsalat2', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-dampfplauderer', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-seifenoper', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('hu-blitzableiter', 'hut', 'gebraut', 0, 'teebuch', 1, null), ('hu-eierwaermer', 'hut', 'gebraut', 0, 'teebuch', 1, null),
  ('hu-vogelnest', 'hut', 'gebraut', 0, 'teebuch', 1, null), ('hu-goldfischglas', 'hut', 'gebraut', 0, 'teebuch', 1, null),
  ('ha-klammerkette', 'hals', 'gebraut', 0, 'teebuch', 1, null), ('ha-fahrradkette', 'hals', 'gebraut', 0, 'teebuch', 1, null),
  ('fe-zebra', 'fell', 'gebraut', 0, 'teebuch', 1, null), ('fe-marmorkuchen', 'fell', 'gebraut', 0, 'teebuch', 1, null),
  ('fe-tintenklecks', 'fell', 'gebraut', 0, 'teebuch', 1, null), ('de-kerzenlicht', 'design', 'gebraut', 0, 'teebuch', 1, null),
  ('de-caprese', 'design', 'gebraut', 0, 'teebuch', 1, null), ('mu-fischgraet', 'muster', 'gebraut', 0, 'teebuch', 1, null),
  ('mu-hahnentritt', 'muster', 'gebraut', 0, 'teebuch', 1, null), ('mu-notenblatt', 'muster', 'gebraut', 0, 'teebuch', 1, null),
  ('ef-feuereis', 'effekt', 'gebraut', 0, 'teebuch', 1, null), ('ef-schaumparty', 'effekt', 'gebraut', 0, 'teebuch', 1, null),
  ('hi-untertassen', 'himmel', 'gebraut', 0, 'teebuch', 1, null), ('kl-hufgetrappel', 'klick', 'gebraut', 0, 'teebuch', 1, null),
  ('kl-schluerfen', 'klick', 'gebraut', 0, 'teebuch', 1, null), ('kl-kaugummi', 'klick', 'gebraut', 0, 'teebuch', 1, null),
  ('me-wilhelmtell', 'melodie', 'gebraut', 0, 'teebuch', 1, null), ('me-schwanensee', 'melodie', 'gebraut', 0, 'teebuch', 1, null),
  ('me-morgenstimmung', 'melodie', 'gebraut', 0, 'teebuch', 1, null), ('ze-kompassnadel', 'zeiger', 'gebraut', 0, 'teebuch', 1, null),
  ('ze-eistuete', 'zeiger', 'gebraut', 0, 'teebuch', 1, null), ('sp-presse', 'spruch', 'gebraut', 0, 'teebuch', 1, null),
  ('sp-dichter', 'spruch', 'gebraut', 0, 'teebuch', 1, null), ('ti-schattenparker', 'titel', 'gebraut', 0, 'teebuch', 1, null),
  ('ti-warmduscher', 'titel', 'gebraut', 0, 'teebuch', 1, null), ('ti-hochstapler', 'titel', 'gebraut', 0, 'teebuch', 1, null),
  ('ti-heisseluft', 'titel', 'gebraut', 0, 'teebuch', 1, null), ('ti-traumtaenzer', 'titel', 'gebraut', 0, 'teebuch', 1, null),
  ('ti-erbsenzaehler', 'titel', 'gebraut', 0, 'teebuch', 1, null), ('ti-turnbeutel', 'titel', 'gebraut', 0, 'teebuch', 1, null),
  ('ti-kaffeeklatsch', 'titel', 'gebraut', 0, 'teebuch', 1, null), ('fr-frankenhase', 'freund', 'gebraut', 0, 'teebuch', 1, null),
  ('st-fensterblick', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-garderobenhaken', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-hausbaum', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-launensmiley', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-mondkalender', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-verkleidung', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-kantinenplan', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-getraenk', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-wetterbericht', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-standuhr', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-fahrdienst', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-innerestier', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-handzeichen', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-herzfarbe', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-affenbande', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-katzenlaune', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-buerolaerm', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-schneemannjahr', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-hausbriefkasten', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-tagesfrage', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-jahreszeitenteller', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-buehnenmaske', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ti-wochentitel', 'titel', 'wandelbar', 0, 'verwandlung', 1, null), ('ti-tagestitel', 'titel', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ti-jahrestitel', 'titel', 'wandelbar', 0, 'verwandlung', 1, null), ('ti-mondtitel', 'titel', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ti-statusmeldung', 'titel', 'wandelbar', 0, 'verwandlung', 1, null), ('ti-dienstplan', 'titel', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ti-elementartitel', 'titel', 'wandelbar', 0, 'verwandlung', 1, null), ('fe-chamaeleon', 'fell', 'wandelbar', 0, 'verwandlung', 1, null),
  ('fe-vierjahreszeiten', 'fell', 'wandelbar', 0, 'verwandlung', 1, null), ('fe-himmelszelt', 'fell', 'wandelbar', 0, 'verwandlung', 1, null),
  ('fe-wermochi', 'fell', 'wandelbar', 0, 'verwandlung', 1, null), ('fe-wechselwaesche', 'fell', 'wandelbar', 0, 'verwandlung', 1, null),
  ('fe-stimmungsfell', 'fell', 'wandelbar', 0, 'verwandlung', 1, null), ('de-tageslauf', 'design', 'wandelbar', 0, 'verwandlung', 1, null),
  ('de-wochenfarben', 'design', 'wandelbar', 0, 'verwandlung', 1, null), ('de-vivaldi', 'design', 'wandelbar', 0, 'verwandlung', 1, null),
  ('de-gezeiten', 'design', 'wandelbar', 0, 'verwandlung', 1, null), ('de-malerlehrling', 'design', 'wandelbar', 0, 'verwandlung', 1, null),
  ('hu-jedeswetter', 'hut', 'wandelbar', 0, 'verwandlung', 1, null), ('hu-uhrzeithut', 'hut', 'wandelbar', 0, 'verwandlung', 1, null),
  ('hu-hutderwoche', 'hut', 'wandelbar', 0, 'verwandlung', 1, null), ('ha-wochenkrawatte', 'hals', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ha-saisonkragen', 'hals', 'wandelbar', 0, 'verwandlung', 1, null), ('hi-vierhimmel', 'himmel', 'wandelbar', 0, 'verwandlung', 1, null),
  ('hi-echterhimmel', 'himmel', 'wandelbar', 0, 'verwandlung', 1, null), ('hi-wochenhimmel', 'himmel', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ef-saisonfunken', 'effekt', 'wandelbar', 0, 'verwandlung', 1, null), ('ef-wochenfunken', 'effekt', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ef-stundenfunken', 'effekt', 'wandelbar', 0, 'verwandlung', 1, null), ('ze-ampelzeiger', 'zeiger', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ze-bedarfszeiger', 'zeiger', 'wandelbar', 0, 'verwandlung', 1, null), ('ze-saisonzeiger', 'zeiger', 'wandelbar', 0, 'verwandlung', 1, null),
  ('mu-tapetenwechsel', 'muster', 'wandelbar', 0, 'verwandlung', 1, null), ('mu-fensterbank', 'muster', 'wandelbar', 0, 'verwandlung', 1, null),
  ('sp-wochenmochi', 'spruch', 'wandelbar', 0, 'verwandlung', 1, null), ('sp-uhrzeitmochi', 'spruch', 'wandelbar', 0, 'verwandlung', 1, null),
  ('kl-tonleiter', 'klick', 'wandelbar', 0, 'verwandlung', 1, null), ('kl-ueberraschungsklick', 'klick', 'wandelbar', 0, 'verwandlung', 1, null),
  ('kl-tageszeitklick', 'klick', 'wandelbar', 0, 'verwandlung', 1, null), ('me-uhrzeitlied', 'melodie', 'wandelbar', 0, 'verwandlung', 1, null),
  ('me-wochenlied', 'melodie', 'wandelbar', 0, 'verwandlung', 1, null), ('st-goldlocher', 'sticker', 'wander', 0, 'pokale', 1, null),
  ('st-wanderkaktus', 'sticker', 'wander', 0, 'pokale', 1, null), ('st-wanderschuh', 'sticker', 'wander', 0, 'pokale', 1, null),
  ('st-keksteller', 'sticker', 'wander', 0, 'pokale', 1, null), ('st-fernbedienung', 'sticker', 'wander', 0, 'pokale', 1, null),
  ('st-fensterplatz', 'sticker', 'wander', 0, 'pokale', 1, null), ('st-chefsessel', 'sticker', 'wander', 0, 'pokale', 1, null),
  ('st-vordertuer', 'sticker', 'wander', 0, 'pokale', 1, null), ('st-heilertasse', 'sticker', 'wander', 0, 'pokale', 1, null),
  ('st-naschschluessel', 'sticker', 'wander', 0, 'pokale', 1, null), ('st-letzteswort', 'sticker', 'wander', 0, 'pokale', 1, null),
  ('st-heizung', 'sticker', 'wander', 0, 'pokale', 1, null), ('ti-platzhirsch', 'titel', 'wander', 0, 'pokale', 1, null),
  ('ti-augenblick', 'titel', 'wander', 0, 'pokale', 1, null), ('ti-rollstuhlrennen', 'titel', 'wander', 0, 'pokale', 1, null),
  ('ti-hierstehich', 'titel', 'wander', 0, 'pokale', 1, null), ('hu-wanderkrone', 'hut', 'wander', 0, 'pokale', 1, null),
  ('ha-siegerschaerpe', 'hals', 'wander', 0, 'pokale', 1, null), ('fe-goldhase', 'fell', 'wander', 0, 'pokale', 1, null),
  ('de-siegertreppchen', 'design', 'wander', 0, 'pokale', 1, null), ('hi-siegesparade', 'himmel', 'wander', 0, 'pokale', 1, null),
  ('ef-ruhm', 'effekt', 'wander', 0, 'pokale', 1, null), ('kl-siegersprung', 'klick', 'wander', 0, 'pokale', 1, null),
  ('st-freundschaftsband', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-gutscheinheft', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-selbstgebacken', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-mixtape', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-urlaubsmuschel', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-gepressterklee', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-guterstift', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-handbrief', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-omasocken', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-ableger', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-halberkeks', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-krimskrams', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-kleineskarussell', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-festeumarmung', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-ehrlicherapplaus', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-grosseslob', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-einestunde', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-letztesstueck', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-ohneanlass', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-gerahmt', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-singfisch', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-duftkerze', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-tausendteile', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-topflappen', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-glueckscent', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-lieblingsmurmel', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-ballonamhandgelenk', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-pausenbrot', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-nachbarpaket', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-wunschzettel', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-schachtelpuppe', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-schutzengel', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-gluecksauge', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-geheimrezept', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-windspiel', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-freundebuch', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-gutenachtkuss', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-wichtelbecher', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-restkonfetti', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-ladekabel', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('ti-reichbeschenkt', 'titel', 'geschenk', 0, 'gabentisch', 1, null), ('ti-kuehlschrankliebling', 'titel', 'geschenk', 0, 'gabentisch', 1, null),
  ('ti-ohnedich', 'titel', 'geschenk', 0, 'gabentisch', 1, null), ('ti-heimlichefans', 'titel', 'geschenk', 0, 'gabentisch', 1, null),
  ('ti-womitverdient', 'titel', 'geschenk', 0, 'gabentisch', 1, null), ('ti-mochiempfiehlt', 'titel', 'geschenk', 0, 'gabentisch', 1, null),
  ('ti-groesstesstueck', 'titel', 'geschenk', 0, 'gabentisch', 1, null), ('ti-guterdraht', 'titel', 'geschenk', 0, 'gabentisch', 1, null),
  ('hu-schleife', 'hut', 'geschenk', 0, 'gabentisch', 1, null), ('hu-papierkrone', 'hut', 'geschenk', 0, 'gabentisch', 1, null),
  ('ha-lebkuchenherz', 'hals', 'geschenk', 0, 'gabentisch', 1, null), ('ha-halbesherz', 'hals', 'geschenk', 0, 'gabentisch', 1, null),
  ('fe-geschenkpapier', 'fell', 'geschenk', 0, 'gabentisch', 1, null), ('fe-patchworkdecke', 'fell', 'geschenk', 0, 'gabentisch', 1, null),
  ('de-gabentisch', 'design', 'geschenk', 0, 'gabentisch', 1, null), ('de-freundschaft', 'design', 'geschenk', 0, 'gabentisch', 1, null),
  ('mu-geschenkbaender', 'muster', 'geschenk', 0, 'gabentisch', 1, null), ('hi-paketregen', 'himmel', 'geschenk', 0, 'gabentisch', 1, null),
  ('ef-auspacken', 'effekt', 'geschenk', 0, 'gabentisch', 1, null), ('ef-luftkuesse', 'effekt', 'geschenk', 0, 'gabentisch', 1, null),
  ('kl-geschenkrascheln', 'klick', 'geschenk', 0, 'gabentisch', 1, null), ('kl-luftkuss', 'klick', 'geschenk', 0, 'gabentisch', 1, null),
  ('me-geburtstag', 'melodie', 'geschenk', 0, 'gabentisch', 1, null), ('ze-schleifenzeiger', 'zeiger', 'geschenk', 0, 'gabentisch', 1, null),
  ('fr-paulchenpaket', 'freund', 'geschenk', 0, 'gabentisch', 1, null), ('sp-komplimente', 'spruch', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-siebennachsieben', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[7,8],"min":[5,10]}'),
  ('st-highnoon', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[12,13],"min":[0,10]}'),
  ('st-fuenfuhrfuenfundfuenfzig', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[5,6],"min":[50,60]}'),
  ('st-viernullen', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[0,1],"min":[0,5]}'),
  ('st-abendnachrichten', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[20,21],"min":[0,15]}'),
  ('st-fruehschwimmer', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[6,8]}'),
  ('st-zweitesfruehstueck', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[9,11]}'),
  ('st-siesta', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[13,15]}'),
  ('st-feierabendstau', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[16,19],"tage":[1,2,3,4,5]}'),
  ('st-sonntagskrimi', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7],"std":[20,22]}'),
  ('st-erstervogel', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"std":[4,5]}'),
  ('st-dienstagsyoga', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[2],"std":[17,20]}'),
  ('st-halbzeitwoche', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[3],"std":[12,13]}'),
  ('st-kleinerfreitag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[4],"std":[17,24]}'),
  ('st-samstagsbad', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[6],"std":[18,22]}'),
  ('st-autowaesche', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[6],"std":[10,16]}'),
  ('st-sonntagsspaziergang', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7],"std":[14,17]}'),
  ('st-monatsabschluss', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tag":[30,31]}'),
  ('st-schnapszahltag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tag":[11,22]}'),
  ('st-gluecksieben', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tag":[7,17,27]}'),
  ('st-primzahltag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tag":[2,3,5,7,11,13,17,19,23,29,31]}'),
  ('st-januarbrokkoli', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[1]}'),
  ('st-faschingsclown', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[2]}'),
  ('st-fruehjahrsputz', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[3]}'),
  ('st-aprilwetter', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[4]}'), ('st-maikaefer', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[5]}'),
  ('st-johannisfeuer', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"06-21","bis":"06-25"}'),
  ('st-freibadpommes', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[7]}'),
  ('st-wunschnacht', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"08-10","bis":"08-14"}'),
  ('st-erstklaessler', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[9]}'),
  ('st-dritteroktober', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"10-03","bis":"10-03"}'),
  ('st-kuerbissuppe', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[10]}'),
  ('st-novembergrau', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[11]}'),
  ('st-laternenumzug', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"11-08","bis":"11-12"}'),
  ('st-plaetzchenduft', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12]}'),
  ('st-marktpunsch', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"11-25","bis":"12-23"}'),
  ('st-heiligabend', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-24","bis":"12-24"}'),
  ('st-weltnudeltag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"10-25","bis":"10-25"}'),
  ('st-weltlachtag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7],"tag":[1,2,3,4,5,6,7],"mon":[5]}'),
  ('st-admintag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[5],"tag":[25,26,27,28,29,30,31],"mon":[7]}'),
  ('st-butterbrottag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"tage":[5],"tag":[24,25,26,27,28,29,30],"mon":[9]}'),
  ('st-welttagbuch', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"04-23","bis":"04-23"}'),
  ('st-weltknuddeltag', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"von":"01-21","bis":"01-21"}'),
  ('st-letzteminute', 'sticker', 'fluechtig', 0, 'fahndung', 1, '{"min":[58,60]}'),
  ('ti-erstermensch', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"std":[5,8]}'), ('ti-lichtaus', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"std":[20,24]}'),
  ('ti-reiffuerdieinsel', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[7,8]}'),
  ('ti-gutevorsaetze', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[1]}'), ('ti-naerrisch', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[2]}'),
  ('ti-fruehblueher', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[3,4]}'),
  ('ti-nudelnmitnichts', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"tag":[28,29,30,31]}'),
  ('ti-keingeschenk', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"von":"12-10","bis":"12-24"}'),
  ('ti-freitagsgesicht', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"tage":[5]}'),
  ('ti-sonntagabendblues', 'titel', 'fluechtig', 0, 'fahndung', 1, '{"tage":[7],"std":[17,24]}'),
  ('hu-schnitzkuerbis', 'hut', 'fluechtig', 0, 'fahndung', 1, '{"von":"10-20","bis":"11-02"}'),
  ('hu-cocktailschirm', 'hut', 'fluechtig', 0, 'fahndung', 1, '{"mon":[6,7,8]}'),
  ('ha-skibrille', 'hals', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12,1,2]}'), ('ha-osterglocken', 'hals', 'fluechtig', 0, 'fahndung', 1, '{"mon":[3,4]}'),
  ('fe-kuerbis', 'fell', 'fluechtig', 0, 'fahndung', 1, '{"mon":[10,11]}'),
  ('fe-sommersprossen', 'fell', 'fluechtig', 0, 'fahndung', 1, '{"mon":[6,7,8]}'),
  ('de-mittsommernacht', 'design', 'fluechtig', 0, 'fahndung', 1, '{"von":"06-18","bis":"06-26"}'),
  ('de-novembernebel', 'design', 'fluechtig', 0, 'fahndung', 1, '{"mon":[11]}'),
  ('hi-kastanienregen', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[9,10]}'),
  ('hi-schwalbenflug', 'himmel', 'fluechtig', 0, 'fahndung', 1, '{"mon":[5,6,7,8]}'),
  ('ef-mitternachtsfunken', 'effekt', 'fluechtig', 0, 'fahndung', 1, '{"std":[23,3]}'),
  ('kl-eiswuerfel', 'klick', 'fluechtig', 0, 'fahndung', 1, '{"mon":[6,7,8]}'),
  ('kl-laubrascheln', 'klick', 'fluechtig', 0, 'fahndung', 1, '{"mon":[9,10,11]}'),
  ('me-ihrkinderlein', 'melodie', 'fluechtig', 0, 'fahndung', 1, '{"mon":[12]}'),
  ('sp-osterhasenvertretung', 'spruch', 'fluechtig', 0, 'fahndung', 1, '{"von":"03-20","bis":"04-25"}'),
  ('sp-gruselmochi', 'spruch', 'fluechtig', 0, 'fahndung', 1, '{"von":"10-20","bis":"11-02"}'),
  ('ze-feierabendpfeil', 'zeiger', 'fluechtig', 0, 'fahndung', 1, '{"std":[16,20],"tage":[1,2,3,4,5]}'),
  ('st-himmelsscheibe', 'sticker', 'relikt', 0, 'asservaten', 6, null), ('st-roemerknoellchen', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-wikingerschiff', 'sticker', 'relikt', 0, 'asservaten', 7, null), ('st-knochenfloete', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-grammophon', 'sticker', 'relikt', 0, 'asservaten', 6, null), ('st-schreibmaschine', 'sticker', 'relikt', 0, 'asservaten', 6, null),
  ('st-morsetaste', 'sticker', 'relikt', 0, 'asservaten', 4, null), ('st-erstesselfie', 'sticker', 'relikt', 0, 'asservaten', 5, null),
  ('st-bleilettern', 'sticker', 'relikt', 0, 'asservaten', 5, null), ('st-grossvatersuhr', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-mondcheckliste', 'sticker', 'relikt', 0, 'asservaten', 5, null), ('st-pustemodul', 'sticker', 'relikt', 0, 'asservaten', 3, null),
  ('st-klapphandy', 'sticker', 'relikt', 0, 'asservaten', 3, null), ('st-videothekausweis', 'sticker', 'relikt', 0, 'asservaten', 3, null),
  ('st-atlantisziegel', 'sticker', 'relikt', 0, 'asservaten', 5, null), ('st-mammutzahn', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-sphinxnase', 'sticker', 'relikt', 0, 'asservaten', 3, null), ('st-venusarme', 'sticker', 'relikt', 0, 'asservaten', 2, null),
  ('st-indienkarte', 'sticker', 'relikt', 0, 'asservaten', 4, null), ('st-ersterdruckfehler', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-schnabelmaske', 'sticker', 'relikt', 0, 'asservaten', 5, null), ('st-monalisabrauen', 'sticker', 'relikt', 0, 'asservaten', 3, null),
  ('st-bostontee', 'sticker', 'relikt', 0, 'asservaten', 5, null), ('st-mauerstueck', 'sticker', 'relikt', 0, 'asservaten', 3, null),
  ('st-urordner', 'sticker', 'relikt', 0, 'asservaten', 6, null), ('st-bumerang', 'sticker', 'relikt', 0, 'asservaten', 3, null),
  ('st-seidenstrassenrechnung', 'sticker', 'relikt', 0, 'asservaten', 5, null), ('st-ritterzeugnis', 'sticker', 'relikt', 0, 'asservaten', 4, null),
  ('st-azteken', 'sticker', 'relikt', 0, 'asservaten', 6, null), ('st-ersterkeks', 'sticker', 'relikt', 0, 'asservaten', 5, null),
  ('ti-telefonnummern', 'titel', 'relikt', 0, 'asservaten', 3, null), ('ti-zurueckspuler', 'titel', 'relikt', 0, 'asservaten', 3, null),
  ('hu-melone', 'hut', 'relikt', 0, 'asservaten', 3, null), ('hu-grammophon', 'hut', 'relikt', 0, 'asservaten', 5, null),
  ('ha-taschenuhrkette', 'hals', 'relikt', 0, 'asservaten', 4, null), ('fe-bernstein', 'fell', 'relikt', 0, 'asservaten', 5, null),
  ('de-testbild', 'design', 'relikt', 0, 'asservaten', 3, null), ('mu-keilschrift', 'muster', 'relikt', 0, 'asservaten', 4, null),
  ('kl-schreibmaschine', 'klick', 'relikt', 0, 'asservaten', 3, null), ('kl-morsen', 'klick', 'relikt', 0, 'asservaten', 3, null),
  ('me-scarborough', 'melodie', 'relikt', 0, 'asservaten', 4, null), ('ti-urlaubsfotos', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-hupt', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-aufzugknopf', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-zahnpastatube', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-nurganzkurz', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-klorollefalsch', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-letzterschluck', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-zweiparkplaetze', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-aufdiespuelmaschine', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-nurdaumen', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('ti-ladenneun', 'titel', 'verflucht', 0, 'giftschrank', 1, null),
  ('ti-podcast', 'titel', 'verflucht', 0, 'giftschrank', 1, null), ('de-blinkebanner', 'design', 'verflucht', 0, 'giftschrank', 1, null),
  ('de-kaugummisohle', 'design', 'verflucht', 0, 'giftschrank', 1, null), ('de-strumpfhosenbeige', 'design', 'verflucht', 0, 'giftschrank', 1, null),
  ('mu-bilderraetsel', 'muster', 'verflucht', 0, 'giftschrank', 1, null), ('mu-fettflecken', 'muster', 'verflucht', 0, 'giftschrank', 1, null),
  ('hi-mueckenschwarm', 'himmel', 'verflucht', 0, 'giftschrank', 1, null), ('ze-vorwurfsfinger', 'zeiger', 'verflucht', 0, 'giftschrank', 1, null),
  ('ze-angekaut', 'zeiger', 'verflucht', 0, 'giftschrank', 1, null), ('ef-staubwolke', 'effekt', 'verflucht', 0, 'giftschrank', 1, null),
  ('fe-kaffeefleck', 'fell', 'verflucht', 0, 'giftschrank', 1, null), ('fe-filzstift', 'fell', 'verflucht', 0, 'giftschrank', 1, null),
  ('fe-ungebuegelt', 'fell', 'verflucht', 0, 'giftschrank', 1, null), ('hu-wischmopp', 'hut', 'verflucht', 0, 'giftschrank', 1, null),
  ('hu-taubenbesuch', 'hut', 'verflucht', 0, 'giftschrank', 1, null), ('ha-preisschild', 'hals', 'verflucht', 0, 'giftschrank', 1, null),
  ('ha-nackenhoernchen', 'hals', 'verflucht', 0, 'giftschrank', 1, null), ('sp-einsternmochi', 'spruch', 'verflucht', 0, 'giftschrank', 1, null),
  ('sp-werbemochi', 'spruch', 'verflucht', 0, 'giftschrank', 1, null), ('kl-styropor', 'klick', 'verflucht', 0, 'giftschrank', 1, null),
  ('kl-nasehoch', 'klick', 'verflucht', 0, 'giftschrank', 1, null), ('kl-einparkpiepser', 'klick', 'verflucht', 0, 'giftschrank', 1, null),
  ('me-klingelton', 'melodie', 'verflucht', 0, 'giftschrank', 1, null), ('be-hamstibald', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-krokelius', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-ottilie', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-walburga', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-ernestine', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-fiete', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-babette', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-mampfred', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-einhard', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-spinnhilde', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-karlakugelblitz', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-lamperta', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-briefmarkus', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-toni', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-rita', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-gretel', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-stellaseestern', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-kartonja', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-schneebert', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-basil', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-nessi', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-mopsfidel', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-kurt', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-kalle', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-ruppert', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-elfriede', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-goldie', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-kanari', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-kuekenkarl', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-walter', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-egon', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('be-bodo', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null), ('be-kolja', 'begleiter', 'lebendig', 0, 'brutkasten', 1, null),
  ('st-feuerzangenbowle', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-glueckskeks', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-schnapsidee', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-buecherwurm', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-eisbaer', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-wasserschaden', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-bananensplit', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-grillmeister', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-leuchtobst', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-zitteraal', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-frostbeule', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-katzenwaesche', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-teufelsei', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-katzenrettung', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-mammutaufgabe', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-nervenkitzel', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-sternekueche', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-windbeutel', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-nussknacker', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-drachenboot', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-murmeltier', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-tagpfauenauge', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-apfelstrudel', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-fliegenderteppich', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-kassenschlager', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-mondfisch', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('st-schaefchenwolke', 'sticker', 'gebraut', 0, 'teebuch', 1, null), ('st-perlhuhn', 'sticker', 'gebraut', 0, 'teebuch', 1, null),
  ('ti-pflanzenredner', 'titel', 'gebraut', 0, 'teebuch', 1, null), ('ti-stehschlaefer', 'titel', 'gebraut', 0, 'teebuch', 1, null),
  ('ti-druckerfluesterer', 'titel', 'gebraut', 0, 'teebuch', 1, null), ('fe-tiramisu', 'fell', 'gebraut', 0, 'teebuch', 1, null),
  ('kl-sektkorken', 'klick', 'gebraut', 0, 'teebuch', 1, null), ('de-lachsdill', 'design', 'gebraut', 0, 'teebuch', 1, null),
  ('st-kaffeekanne', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-unterwegskarte', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-platznebenan', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-fruehstueckwoche', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-nachbarshund', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-kontostand', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-tagesheldin', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-sportdestages', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-tageshoroskop', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-wachtier', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-meinschatten', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-eisdiele', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-heizungsstreit', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null), ('st-gassirunde', 'sticker', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ti-mochisurteil', 'titel', 'wandelbar', 0, 'verwandlung', 1, null), ('ti-mondform', 'titel', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ti-gruesst', 'titel', 'wandelbar', 0, 'verwandlung', 1, null), ('fe-wochenendfell', 'fell', 'wandelbar', 0, 'verwandlung', 1, null),
  ('de-ampelfarben', 'design', 'wandelbar', 0, 'verwandlung', 1, null), ('hu-blumentopfhut', 'hut', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ha-stimmungsschild', 'hals', 'wandelbar', 0, 'verwandlung', 1, null), ('hi-mondhimmel', 'himmel', 'wandelbar', 0, 'verwandlung', 1, null),
  ('ef-tagesfunken', 'effekt', 'wandelbar', 0, 'verwandlung', 1, null), ('ze-mondzeiger', 'zeiger', 'wandelbar', 0, 'verwandlung', 1, null),
  ('kl-jahreszeitenklick', 'klick', 'wandelbar', 0, 'verwandlung', 1, null), ('sp-mondmochi', 'spruch', 'wandelbar', 0, 'verwandlung', 1, null),
  ('st-buchmitwidmung', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-marmelade', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-strandstein', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-kinderbild', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-letzterriegel', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-samentuetchen', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-schirmfuerzwei', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-klebezettelkompliment', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-restkuchen', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-kranich', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-hundefoto', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-schokoschluessel', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-mutmachstein', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-suppevorbei', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-kaktusschleife', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-mitternachtsanruf', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-flurlaecheln', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-warmerplatz', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('st-ohrstoepsel', 'sticker', 'geschenk', 0, 'gabentisch', 1, null), ('st-geschmuggelt', 'sticker', 'geschenk', 0, 'gabentisch', 1, null),
  ('ti-montaggeschenkt', 'titel', 'geschenk', 0, 'gabentisch', 1, null), ('ti-allegruessen', 'titel', 'geschenk', 0, 'gabentisch', 1, null),
  ('hu-blumenkranz', 'hut', 'geschenk', 0, 'gabentisch', 1, null), ('ha-faedelkette', 'hals', 'geschenk', 0, 'gabentisch', 1, null),
  ('fe-kuscheldecke', 'fell', 'geschenk', 0, 'gabentisch', 1, null), ('ef-herzballons', 'effekt', 'geschenk', 0, 'gabentisch', 1, null)
), orden (id, typ, s, wert, thema, teile, zeit, aufgabe) as (values
  ('st-auspacker', 'sticker', 'orden', 0, 'ordenskissen', 25, null, 'boxen'),
  ('st-hundertschaft', 'sticker', 'orden', 0, 'ordenskissen', 100, null, 'boxen'),
  ('st-schachtelorden', 'sticker', 'orden', 0, 'ordenskissen', 300, null, 'boxen'),
  ('st-tausendschoen', 'sticker', 'orden', 0, 'ordenskissen', 1000, null, 'boxen'),
  ('st-boxenolymp', 'sticker', 'orden', 0, 'ordenskissen', 2500, null, 'boxen'),
  ('st-ersterlohn', 'sticker', 'orden', 0, 'ordenskissen', 2000, null, 'verdient'),
  ('st-eselorden', 'sticker', 'orden', 0, 'ordenskissen', 25000, null, 'verdient'),
  ('st-finanzamt', 'sticker', 'orden', 0, 'ordenskissen', 120000, null, 'verdient'),
  ('st-konjunktur', 'sticker', 'orden', 0, 'ordenskissen', 10000, null, 'ausgegeben'),
  ('st-geldbeutelloch', 'sticker', 'orden', 0, 'ordenskissen', 60000, null, 'ausgegeben'),
  ('st-verschwendung', 'sticker', 'orden', 0, 'ordenskissen', 250000, null, 'ausgegeben'),
  ('st-notgroschen', 'sticker', 'orden', 0, 'ordenskissen', 3000, null, 'glitzer'),
  ('st-hortorden', 'sticker', 'orden', 0, 'ordenskissen', 15000, null, 'glitzer'),
  ('st-teelehrling', 'sticker', 'orden', 0, 'ordenskissen', 10, null, 'aufguesse'),
  ('st-kesselkreuz', 'sticker', 'orden', 0, 'ordenskissen', 60, null, 'aufguesse'),
  ('st-teeologe', 'sticker', 'orden', 0, 'ordenskissen', 200, null, 'aufguesse'),
  ('st-maurerkelle', 'sticker', 'orden', 0, 'ordenskissen', 10, null, 'bausteine'),
  ('st-richtkrone', 'sticker', 'orden', 0, 'ordenskissen', 75, null, 'bausteine'),
  ('st-tapferkeit', 'sticker', 'orden', 0, 'ordenskissen', 200, null, 'schmerzensgeld'),
  ('st-maertyrer', 'sticker', 'orden', 0, 'ordenskissen', 2000, null, 'schmerzensgeld'),
  ('st-geberherz', 'sticker', 'orden', 0, 'ordenskissen', 5, null, 'verschenkt'),
  ('st-weihnachtsmann', 'sticker', 'orden', 0, 'ordenskissen', 25, null, 'verschenkt'),
  ('st-heiligsprechung', 'sticker', 'orden', 0, 'ordenskissen', 75, null, 'verschenkt'),
  ('st-allerliebling', 'sticker', 'orden', 0, 'ordenskissen', 5, null, 'bekommen'),
  ('st-raubritter', 'sticker', 'orden', 0, 'ordenskissen', 3, null, 'pokale'), ('st-pokalabo', 'sticker', 'orden', 0, 'ordenskissen', 15, null, 'pokale'),
  ('st-flohmarkt', 'sticker', 'orden', 0, 'ordenskissen', 25, null, 'getauscht'),
  ('st-umweltengel', 'sticker', 'orden', 0, 'ordenskissen', 150, null, 'getauscht'),
  ('st-sammelsurium', 'sticker', 'orden', 0, 'ordenskissen', 50, null, 'stuecke'),
  ('st-setzkasten', 'sticker', 'orden', 0, 'ordenskissen', 200, null, 'stuecke'),
  ('st-archivrat', 'sticker', 'orden', 0, 'ordenskissen', 500, null, 'stuecke'),
  ('st-museumsreif', 'sticker', 'orden', 0, 'ordenskissen', 1000, null, 'stuecke'),
  ('st-fastalles', 'sticker', 'orden', 0, 'ordenskissen', 1800, null, 'stuecke'),
  ('st-glanzlicht', 'sticker', 'orden', 0, 'ordenskissen', 5, null, 'schillernd'),
  ('st-diskoorden', 'sticker', 'orden', 0, 'ordenskissen', 30, null, 'schillernd'),
  ('st-pflegeeltern', 'sticker', 'orden', 0, 'ordenskissen', 3, null, 'praechtig'),
  ('st-tierpark', 'sticker', 'orden', 0, 'ordenskissen', 25, null, 'praechtig'),
  ('st-vollesalbum', 'sticker', 'orden', 0, 'ordenskissen', 1, null, 'alben'), ('st-albenregal', 'sticker', 'orden', 0, 'ordenskissen', 8, null, 'alben'),
  ('st-lueckenlos', 'sticker', 'orden', 0, 'ordenskissen', 25, null, 'alben'),
  ('st-etappensieg', 'sticker', 'orden', 0, 'ordenskissen', 10, null, 'stufen'),
  ('st-treppenorden', 'sticker', 'orden', 0, 'ordenskissen', 60, null, 'stufen'),
  ('st-ohnefehltag', 'sticker', 'orden', 0, 'ordenskissen', 7, null, 'serie'),
  ('st-monatskarte', 'sticker', 'orden', 0, 'ordenskissen', 30, null, 'serie'),
  ('st-hunderttage', 'sticker', 'orden', 0, 'ordenskissen', 100, null, 'serie'),
  ('st-treueseele', 'sticker', 'orden', 0, 'ordenskissen', 365, null, 'serie'),
  ('st-mochisvertrauen', 'sticker', 'orden', 0, 'ordenskissen', 10, null, 'sticker'),
  ('st-mochisgrosskreuz', 'sticker', 'orden', 0, 'ordenskissen', 30, null, 'sticker'),
  ('st-uhrkette', 'sticker', 'orden', 0, 'ordenskissen', 15, null, 'grad:fluechtig'),
  ('st-nachtwache', 'sticker', 'orden', 0, 'ordenskissen', 80, null, 'grad:fluechtig'),
  ('st-scherbenglueck', 'sticker', 'orden', 0, 'ordenskissen', 5, null, 'grad:relikt'),
  ('st-ehrennadel', 'sticker', 'orden', 0, 'ordenskissen', 30, null, 'grad:relikt'),
  ('st-fluchbrecher', 'sticker', 'orden', 0, 'ordenskissen', 10, null, 'grad:verflucht'),
  ('st-immun', 'sticker', 'orden', 0, 'ordenskissen', 50, null, 'grad:verflucht'),
  ('st-ersternte', 'sticker', 'orden', 0, 'ordenskissen', 10, null, 'grad:gebraut'),
  ('st-teegeheimnis', 'sticker', 'orden', 0, 'ordenskissen', 60, null, 'grad:gebraut'),
  ('st-kunstsammlung', 'sticker', 'orden', 0, 'ordenskissen', 3, null, 'grad:unikat'),
  ('st-verwandlungskunst', 'sticker', 'orden', 0, 'ordenskissen', 20, null, 'grad:wandelbar'),
  ('st-goetterliebling', 'sticker', 'orden', 0, 'ordenskissen', 5, null, 'grad:mythisch'),
  ('st-stammplatz', 'sticker', 'orden', 0, 'ordenskissen', 30, null, 'grad:mythisch'),
  ('st-legendenschmied', 'sticker', 'orden', 0, 'ordenskissen', 40, null, 'grad:legendaer'),
  ('ti-hutmacher', 'titel', 'orden', 0, 'ordenskissen', 25, null, 'typ:hut'),
  ('ti-kleiderschrank', 'titel', 'orden', 0, 'ordenskissen', 25, null, 'typ:fell'),
  ('ti-juwelier', 'titel', 'orden', 0, 'ordenskissen', 15, null, 'typ:hals'), ('ti-djrecht', 'titel', 'orden', 0, 'ordenskissen', 15, null, 'typ:melodie'),
  ('ti-bunterhase', 'titel', 'orden', 0, 'ordenskissen', 10, null, 'typ:freund'),
  ('ti-zoowaerter', 'titel', 'orden', 0, 'ordenskissen', 25, null, 'typ:begleiter'),
  ('ti-professor', 'titel', 'orden', 0, 'ordenskissen', 60, null, 'typ:titel'),
  ('ti-neustreicher', 'titel', 'orden', 0, 'ordenskissen', 25, null, 'typ:design'),
  ('ti-tapezierer', 'titel', 'orden', 0, 'ordenskissen', 15, null, 'typ:muster'),
  ('ti-himmelstuermer', 'titel', 'orden', 0, 'ordenskissen', 20, null, 'typ:himmel'),
  ('ti-pyrotechnik', 'titel', 'orden', 0, 'ordenskissen', 20, null, 'typ:effekt'),
  ('ti-mausdompteur', 'titel', 'orden', 0, 'ordenskissen', 15, null, 'typ:zeiger'),
  ('ti-mauskonzert', 'titel', 'orden', 0, 'ordenskissen', 30, null, 'typ:klick'),
  ('ti-haesisch', 'titel', 'orden', 0, 'ordenskissen', 12, null, 'typ:spruch'),
  ('hu-generalsmuetze', 'hut', 'orden', 0, 'ordenskissen', 600, null, 'boxen'), ('hu-doktorhut', 'hut', 'orden', 0, 'ordenskissen', 400, null, 'stuecke'),
  ('hu-schuetzenkoenig', 'hut', 'orden', 0, 'ordenskissen', 12, null, 'alben'),
  ('ha-ordenskette', 'hals', 'orden', 0, 'ordenskissen', 100, null, 'stufen'), ('ha-schaerpe', 'hals', 'orden', 0, 'ordenskissen', 30, null, 'bausteine'),
  ('fe-paradeuniform', 'fell', 'orden', 0, 'ordenskissen', 60, null, 'serie'), ('fe-bronze', 'fell', 'orden', 0, 'ordenskissen', 200, null, 'boxen'),
  ('fe-silber', 'fell', 'orden', 0, 'ordenskissen', 700, null, 'stuecke'), ('de-ordenssaal', 'design', 'orden', 0, 'ordenskissen', 15, null, 'alben'),
  ('de-ehrenrunde', 'design', 'orden', 0, 'ordenskissen', 45, null, 'serie'), ('me-pomp', 'melodie', 'orden', 0, 'ordenskissen', 1500, null, 'boxen'),
  ('kl-salut', 'klick', 'orden', 0, 'ordenskissen', 60000, null, 'verdient'),
  ('ef-ordensregen', 'effekt', 'orden', 0, 'ordenskissen', 60, null, 'schillernd'),
  ('hi-ehrenspalier', 'himmel', 'orden', 0, 'ordenskissen', 40, null, 'stufen'),
  ('ze-ordensspange', 'zeiger', 'orden', 0, 'ordenskissen', 60, null, 'getauscht'),
  ('sp-laudatio', 'spruch', 'orden', 0, 'ordenskissen', 80, null, 'stufen'),
  ('st-kartondrache', 'sticker', 'orden', 0, 'ordenskissen', 5000, null, 'boxen'),
  ('st-zehntausender', 'sticker', 'orden', 0, 'ordenskissen', 10000, null, 'verdient'),
  ('st-kauflaune', 'sticker', 'orden', 0, 'ordenskissen', 100000, null, 'ausgegeben'),
  ('st-glitzerspeicher', 'sticker', 'orden', 0, 'ordenskissen', 8000, null, 'glitzer'),
  ('st-braumeister', 'sticker', 'orden', 0, 'ordenskissen', 400, null, 'aufguesse'),
  ('st-dombauhuette', 'sticker', 'orden', 0, 'ordenskissen', 150, null, 'bausteine'),
  ('st-leidgeprueft', 'sticker', 'orden', 0, 'ordenskissen', 1000, null, 'schmerzensgeld'),
  ('st-elfenleitung', 'sticker', 'orden', 0, 'ordenskissen', 150, null, 'verschenkt'),
  ('st-vielbeschenkt', 'sticker', 'orden', 0, 'ordenskissen', 15, null, 'bekommen'),
  ('st-pokalkoffer', 'sticker', 'orden', 0, 'ordenskissen', 30, null, 'pokale'),
  ('st-tauschboerse', 'sticker', 'orden', 0, 'ordenskissen', 300, null, 'getauscht'),
  ('st-raritaetenkabinett', 'sticker', 'orden', 0, 'ordenskissen', 1300, null, 'stuecke'),
  ('st-dreitausend', 'sticker', 'orden', 0, 'ordenskissen', 3000, null, 'stuecke'),
  ('st-regenbogenorden', 'sticker', 'orden', 0, 'ordenskissen', 100, null, 'schillernd'),
  ('st-fellzirkus', 'sticker', 'orden', 0, 'ordenskissen', 15, null, 'praechtig'),
  ('st-albenbaronie', 'sticker', 'orden', 0, 'ordenskissen', 30, null, 'alben'),
  ('st-stufengipfel', 'sticker', 'orden', 0, 'ordenskissen', 150, null, 'stufen'),
  ('st-zweiwochen', 'sticker', 'orden', 0, 'ordenskissen', 14, null, 'serie'),
  ('st-tierarche', 'sticker', 'orden', 0, 'ordenskissen', 40, null, 'grad:lebendig'),
  ('st-reichgedeckt', 'sticker', 'orden', 0, 'ordenskissen', 10, null, 'grad:geschenk'),
  ('st-sammelritter', 'sticker', 'orden', 0, 'ordenskissen', 2200, null, 'stuecke'),
  ('st-titelverzeichnis', 'sticker', 'orden', 0, 'ordenskissen', 150, null, 'typ:titel')
), neu as (
  select *, '' as aufgabe from stuecke union all select * from orden
), weg as (
  delete from public.kawaii_belohnungen x where not exists (select 1 from neu n where n.id = x.id)
)
insert into public.kawaii_belohnungen (id, typ, s, wert, thema, teile, zeit, aufgabe)
  select id, typ, s, wert, thema, teile, zeit::jsonb, aufgabe from neu
on conflict (id) do update set typ = excluded.typ, s = excluded.s, wert = excluded.wert, thema = excluded.thema, teile = excluded.teile, zeit = excluded.zeit, aufgabe = excluded.aufgabe;

-- Boxen: Kennung, Preis (Tauschkiste: Doppelte), Chancen je Grad in Prozent, Chance auf „schillernd“, eigene Regel, Arten je Wochentag
insert into public.kawaii_boxen (id, preis, chancen, schiller, regel, typen) values
  ('holz', 100, '{"gewoehnlich":56,"ungewoehnlich":25,"selten":9,"episch":2.5,"legendaer":0.45,"mythisch":0.05,"verflucht":3,"fluechtig":2,"relikt":2}', 1.5, '', null),
  ('bonbon', 250, '{"gewoehnlich":30,"ungewoehnlich":31,"selten":19,"episch":7.2,"legendaer":2.2,"mythisch":0.3,"verflucht":2.3,"fluechtig":3,"relikt":3,"lebendig":2}', 2, '', null),
  ('sterne', 600, '{"selten":50,"episch":27,"legendaer":8.5,"mythisch":1.5,"fluechtig":5,"relikt":4,"lebendig":4}', 3, '', null),
  ('mythos', 1500, '{"episch":62,"legendaer":25,"mythisch":5,"relikt":3,"lebendig":3,"kanzlei":1.5,"unikat":0.5}', 4, '', null),
  ('kosmos', 6000, '{"legendaer":63,"mythisch":30,"unikat":7}', 6, '', null),
  ('fahndung', 300, '{"fluechtig":60,"selten":25,"episch":11,"legendaer":3.4,"mythisch":0.6}', 2, '', null),
  ('asservat', 350, '{"relikt":72,"selten":14,"episch":10,"legendaer":3.5,"mythisch":0.5}', 2, '', null),
  ('pandora', 300, '{"verflucht":50,"selten":28,"episch":17,"legendaer":4.3,"mythisch":0.7}', 2, '', null),
  ('nest', 450, '{"lebendig":45,"selten":29,"episch":19,"legendaer":6,"mythisch":1}', 3, '', null),
  ('tresor', 400, '{"kanzlei":55,"selten":24,"episch":15,"legendaer":5,"mythisch":1}', 2, '', null),
  ('verwandlung', 420, '{"wandelbar":55,"selten":24,"episch":15,"legendaer":5,"mythisch":1}', 3, '', null),
  ('pokal', 600, '{"wander":40,"selten":31,"episch":21,"legendaer":6.8,"mythisch":1.2}', 3, '', null),
  ('paeckchen', 280, '{"geschenk":75,"selten":16,"episch":7,"legendaer":1.8,"mythisch":0.2}', 2, '', null),
  ('prisma', 900, '{"selten":45,"episch":40,"legendaer":13,"mythisch":2}', 33, '', null),
  ('wunder', 700, '{"gewoehnlich":24.6,"ungewoehnlich":21.7,"selten":15,"episch":12.1,"legendaer":5.9,"mythisch":2.9,"fluechtig":5.1,"relikt":2.4,"verflucht":2.6,"lebendig":2.2,"kanzlei":0.5,"unikat":0.9,"wandelbar":1.8,"wander":0.5,"geschenk":1.8}', 3, 'gleich', null),
  ('thema', 500, '{"gewoehnlich":22,"ungewoehnlich":26,"selten":26,"episch":17,"legendaer":7.5,"mythisch":1.5}', 2, 'thema', null),
  ('tag', 650, '{"selten":56,"episch":32,"legendaer":10,"mythisch":2}', 3, 'tag', '[["titel"],["klick","melodie"],["fell","hut","hals"],["design","muster"],["himmel","effekt","zeiger"],["freund","spruch"],["sticker"]]'::jsonb),
  ('luecke', 1100, '{"gewoehnlich":18,"ungewoehnlich":24,"selten":30,"episch":19,"legendaer":7.5,"mythisch":1.5}', 3, 'neu', null),
  ('tausch', 5, '{"gewoehnlich":20,"ungewoehnlich":30,"selten":30,"episch":15,"legendaer":4.3,"mythisch":0.7}', 3, 'tausch', null),
  ('wahl', 800, '{"ungewoehnlich":20,"selten":43,"episch":25,"fluechtig":4,"legendaer":6.5,"mythisch":1.5}', 3, 'wahl', null),
  ('kapsel', 500, '{"selten":35,"episch":40,"legendaer":12,"mythisch":1,"relikt":6,"lebendig":6}', 5, 'kapsel', null)
on conflict (id) do update set preis = excluded.preis, chancen = excluded.chancen, schiller = excluded.schiller, regel = excluded.regel, typen = excluded.typen;
delete from public.kawaii_boxen where id not in ('holz', 'bonbon', 'sterne', 'mythos', 'kosmos', 'fahndung', 'asservat', 'pandora', 'nest', 'tresor', 'verwandlung', 'pokal', 'paeckchen', 'prisma', 'wunder', 'thema', 'tag', 'luecke', 'tausch', 'wahl', 'kapsel');

-- Kanzleischätze: Kennung, Reihenfolge, Ziel (der gemeinsame Fortschritt bleibt beim erneuten Ausführen erhalten)
insert into public.kawaii_kanzleischatz (id, sort, ziel) values
  ('st-teamfoto', 1, 8), ('st-kaffeekasse', 2, 10), ('st-wimpel', 3, 12), ('st-betriebsausflug', 4, 14), ('st-kicker', 5, 16),
  ('st-weihnachtsfeier', 6, 20), ('me-hymne', 7, 12), ('ha-kanzleischal', 8, 15), ('hi-heissluftballons', 9, 14), ('mu-wappen', 10, 18),
  ('de-kanzleifarben', 11, 20), ('fe-trikot', 12, 16), ('hu-partyhut', 13, 12), ('ef-highfive', 14, 10), ('ti-teamgeist', 15, 8), ('ti-gemeinsam', 16, 10),
  ('st-gruppenkuscheln', 17, 9), ('st-kaffeemaschine', 18, 18), ('st-dachterrasse', 19, 15), ('st-schnitzeljagd', 20, 13), ('hu-teamkrone', 21, 16),
  ('kl-ola', 22, 11), ('sp-teammochi', 23, 14), ('ze-staffelstab', 24, 10), ('ti-kuchenrunde', 25, 9), ('ti-wirsind', 26, 12)
on conflict (id) do update set sort = excluded.sort, ziel = excluded.ziel;
delete from public.kawaii_kanzleischatz where id not in (select id from public.kawaii_belohnungen where s = 'kanzlei');

-- Rezepte für Nigels Teekessel (kodiert, damit man sich beim Lesen nichts verdirbt)
delete from public.kawaii_rezepte;
insert into public.kawaii_rezepte (a, b, ergebnis)
  select x->>0, x->>1, x->>2 from jsonb_array_elements(convert_from(decode('
    W1sic3Qta2FmZmVlIiwic3Qtc29mdGVpcyIsInN0LWVpc2thZmZlZSJdLFsic3QtdW1zY2hsYWciLCJzdC13YWwiLCJzdC1icmllZndhbCJdLFsic3QtaHVuZCIsInN0LXNjaHdlaW4i
    LCJzdC1zY2h3ZWluZWh1bmQiXSxbInN0LWVpIiwic3Qta2F0emUiLCJzdC1rYXRlcmZydWVoc3R1ZWNrIl0sWyJzdC1rbGVlIiwic3Qtc2Nod2VpbiIsInN0LWdsdWVja3NzY2h3ZWlu
    Il0sWyJzdC10YXViZSIsInN0LXVtc2NobGFnIiwic3QtYnJpZWZ0YXViZSJdLFsic3Qtc2NoaWxka3JvZXRlIiwic3QtdW1zY2hsYWciLCJzdC1wb3N0d2VnIl0sWyJzdC1laSIsInN0
    LWh1aG4iLCJzdC1oZW5uZWVpIl0sWyJzdC1waXp6YSIsInN0LXBsYW5ldCIsInN0LWZsYWNoZWVyZGUiXSxbInN0LWt1aCIsInN0LXdhYWdlIiwic3Qta3VoaGFuZGVsIl0sWyJzdC1m
    dWNocyIsInN0LWh1aG4iLCJzdC1laW5pZ3VuZyJdLFsic3QtZHJ1Y2tlciIsInN0LWhhbW1lciIsInN0LWRydWNrZXJwcmVzc2UiXSxbInN0LW11c2NoZWwiLCJzdC10ZWxlZm9uIiwi
    c3QtbXVzY2hlbHRlbGVmb24iXSxbInN0LWthbGVuZGVyIiwic3Qtc2Nob2tvbGFkZSIsInN0LWFkdmVudHNrYWxlbmRlciJdLFsic3QtcGFyYWdyYXBoIiwic3QtcmFtZW4iLCJzdC1i
    dWNoc3RhYmVuc3VwcGUiXSxbInN0LXNjaGFmIiwic3Qtc2NoZXJlIiwiaGEtd29sbHNjaGFsIl0sWyJzdC1iaWVuZSIsInN0LXRlZSIsImh1LXRlZWthbm5lIl0sWyJzdC1oYWZ0bm90
    aXoiLCJzdC1saW5lYWwiLCJodS16ZWl0dW5nIl0sWyJzdC1rdWgiLCJzdC10ZWUiLCJmZS1lYXJsZ3JleSJdLFsic3QtZmluZ2VyYWJkcnVjayIsInN0LWhvbmlnIiwiZmUta2xlYnJp
    ZyJdLFsic3QtZHJ1Y2tlciIsInN0LXBhbmRhIiwiZGUtc3R1bW1maWxtIl0sWyJzdC1yb3NlIiwic3QtdGVlIiwiZGUtZWFybGdyZXkiXSxbInN0LW1hcmllbmthZWZlciIsInN0LXRl
    ZSIsIm11LXRlZXRhc3NlbiJdLFsic3QtY2hpbGkiLCJzdC1tYWlza29sYmVuIiwiZWYtcG9wY29ybiJdLFsic3Qta3VnZWxmaXNjaCIsInN0LXJlaXNzendlY2tlIiwiZWYta25hbGwi
    XSxbInN0LWJpbGRzY2hpcm0iLCJzdC1tYXVzIiwia2wtbWF1c2tsaWNrIl0sWyJzdC1odWhuIiwic3Qta2FmZmVlIiwia2wta2lrZXJpa2kiXSxbInN0LWhhbmRzY2hlbGxlbiIsInN0
    LXJvc2UiLCJtZS1ob2NoemVpdCJdLFsic3QtZXVsZSIsInN0LWthZmZlZSIsInRpLW5hY2h0c2NoaWNodCJdLFsic3QtZnJhZ2V6ZWljaGVuIiwic3QtemV1Z2luIiwidGkta3JldXp2
    ZXJob2VyIl0sWyJzdC1rZWtzIiwic3Qtd2FhZ2UiLCJ0aS1hdXNnZXdvZ2VuIl0sWyJzdC1rbGluZ2VsIiwic3QtdGVlIiwic3AtbmlnZWwiXSxbInN0LWthZmZlZSIsInN0LW1hcmll
    bmthZWZlciIsIm11LXRlZXRhc3NlbiJdLFsic3Qtc2NobWV0dGVybGluZyIsInN0LXppdHJvbmUiLCJzdC16aXRyb25lbmZhbHRlciJdLFsic3QtbG9ld2luIiwic3QtemFobiIsInN0
    LWxvZXdlbnphaG4iXSxbInN0LWZhaHJyYWQiLCJzdC1rYXR6ZSIsInN0LWthdHplbmF1Z2UiXSxbInN0LWh1aG4iLCJzdC1zZWh0ZXN0Iiwic3QtaHVlaG5lcmF1Z2UiXSxbInN0LWVy
    ZG51c3MiLCJzdC1pbmJ1dHRlciIsInN0LWVyZG51c3NidXR0ZXIiXSxbInN0LWthdHplIiwic3QtdHJvbXBldGUiLCJzdC1rYXR6ZW5tdXNpayJdLFsic3QtaHVuZCIsInN0LXd1cnN0
    Iiwic3QtaGVpc3Nlcmh1bmQiXSxbInN0LW1vZWhyZSIsInN0LXRyb21wZXRlIiwic3QtZ2VtdWVzZW9yY2hlc3RlciJdLFsic3QtaGFtbWVyIiwic3Qtc2Nod2VpbiIsInN0LXBsdWVu
    ZGVydW5nIl0sWyJzdC1tdWVuemUiLCJzdC1yZWdlbmJvZ2Vuc3R1ZWNrIiwic3QtZ29sZHRvcGYiXSxbInN0LWJ1cmdnZXNwZW5zdCIsInN0LXNlaWZlIiwic3QtZnJpc2NoZ2VzcGVu
    c3QiXSxbInN0LWh1bmQiLCJzdC1rbm9jaGVuIiwic3QtYmVzdG9jaGVuZXJ6ZXVnZSJdLFsic3QtcmFrZXRlIiwic3Qtc2NobmVja2UiLCJzdC1zY2huZWxsdmVyZmFocmVuIl0sWyJz
    dC1wYXJhZ3JhZiIsInN0LXRlZSIsInN0LWFudGlrZXVya3VuZGUiXSxbInN0LWJhbmFuZSIsInN0LXBhc3Nrb250cm9sbGUiLCJzdC1iYW5hbmVucmVwdWJsaWsiXSxbInN0LWNoaWxp
    Iiwic3Qtc29mdGVpcyIsInN0LWdlbWlzY2h0ZWdlZnVlaGxlIl0sWyJzdC1hbmdlbCIsInN0LW1vZWhyZSIsInN0LW1vdGl2YXRpb24iXSxbInN0LXJhZGlvIiwic3QtdGVsZWZvbiIs
    InN0LWFucnVmYmVhbnR3b3J0ZXIiXSxbInN0LWJ1cmdnZXNwZW5zdCIsInN0LWdld2l0dGVyIiwic3QtcG9sdGVyZ2Vpc3QiXSxbInN0LWh1aG4iLCJzdC10cm9wZmVuIiwic3Qta3Jh
    ZWhoYWhuIl0sWyJzdC1idXJnZXIiLCJzdC10ZWRkeSIsInN0LWJhZXJlbmh1bmdlciJdLFsic3QtcGlseiIsInN0LXN0dWJlbmZsaWVnZSIsInN0LXBpbHptaXRmbGllZ2UiXSxbInN0
    LXBmZXJkIiwic3Qtc2NodWxraW5kZXIiLCJzdC16ZWJyYWpvYiJdLFsic3Qta2F0emUiLCJzdC1vcmRuZXIiLCJzdC1wYXBpZXJ0aWdlciJdLFsic3QtZmlzY2giLCJzdC1odW5kIiwi
    c3Qtcm9sbG1vcHMiXSxbInN0LWZhaHJyYWQiLCJzdC1wZmVyZCIsInN0LWRyYWh0ZXNlbCJdLFsic3QtYnVyZ2dlc3BlbnN0Iiwic3QtcGx1ZXNjaGhhc2UiLCJzdC1hbmdzdGhhc2Ui
    XSxbInN0LWJldWxlIiwic3QtdGF1YmUiLCJzdC1wZWNodm9nZWwiXSxbInN0LW90dGVyIiwic3Qtc2NoZWxtIiwic3QtZnJlY2hkYWNocyJdLFsic3Qtc2VsYnN0cmVmbGV4aW9uIiwi
    c3QtdGF1YmUiLCJzdC1zcGFzc3ZvZ2VsIl0sWyJzdC1mZWNodGR1ZWxsIiwic3Qtc2NoYWYiLCJzdC1zdHJlaXRoYW1tZWwiXSxbInN0LWJ1Y2giLCJzdC1tYXVzIiwic3QtbGVzZXJh
    dHRlIl0sWyJzdC1pZ2VsIiwic3Qtd29sa2UiLCJzdC13b2xrZW5rcmF0emVyIl0sWyJzdC1oYW50ZWxiYW5rIiwic3Qta2F0emUiLCJzdC1tdXNrZWxrYXRlciJdLFsic3Qta2FmZmVl
    Iiwic3QtdGFyb3QiLCJzdC1taWxjaHNjaGF1bSJdLFsic3QtYW5hbmFzIiwic3QtdG9hc3QiLCJzdC10b2FzdGhhd2FpaSJdLFsic3Qta2FydG9mZmVsIiwic3Qtc2FsYXQiLCJzdC1r
    YXJ0b2ZmZWxzYWxhdCJdLFsic3QtYm9uc2FpIiwic3QtdG9ydGVuc3R1ZWNrIiwic3QtYmF1bWt1Y2hlbiJdLFsic3QtaHVuZCIsInN0LXNjaG5lZWZsb2NrZSIsInN0LWthbHRlcmh1
    bmQiXSxbInN0LXJpdHRlcnNjaGlsZCIsInN0LXRvYXN0Iiwic3QtYXJtZXJpdHRlciJdLFsic3Qta2V1bGUiLCJzdC1wbHVlc2NoaGFzZSIsInN0LWZhbHNjaGVyaGFzZSJdLFsic3Qt
    ZWkiLCJzdC1oYW50ZWxiYW5rIiwic3Qtc3RyYW1tZXJtYXgiXSxbInN0LWh1aG4iLCJzdC1rYWVzZSIsInN0LWhhbHZlcmhhaG4iXSxbInN0LWdydWVuZXJhcGZlbCIsInN0LWthcnRv
    ZmZlbCIsInN0LWhpbW1lbHVuZGVyZGUiXSxbInN0LWJpZW5lIiwic3QtdG9ydGVuc3R1ZWNrIiwic3QtYmllbmVuc3RpY2giXSxbInN0LXNhbGF0Iiwic3Qtc3RlY2tlciIsInN0LWth
    YmVsc2FsYXQyIl0sWyJzdC1kYW1wZmxvayIsInN0LXB1bHQiLCJzdC1kYW1wZnBsYXVkZXJlciJdLFsic3Qtb3Blcm5tb2NoaSIsInN0LXNlaWZlIiwic3Qtc2VpZmVub3BlciJdLFsi
    c3QtZHJhY2hlbnNjaG51ciIsInN0LWdld2l0dGVyIiwiaHUtYmxpdHphYmxlaXRlciJdLFsic3QtZWkiLCJzdC13b2xsa25hZXVlbCIsImh1LWVpZXJ3YWVybWVyIl0sWyJzdC1ob2x6
    c2NoZWl0Iiwic3QtdGF1YmUiLCJodS12b2dlbG5lc3QiXSxbInN0LWZpc2NoIiwic3QtZ2xhcyIsImh1LWdvbGRmaXNjaGdsYXMiXSxbInN0LWtsYW1tZXIiLCJzdC1yaW5nIiwiaGEt
    a2xhbW1lcmtldHRlIl0sWyJzdC1mYWhycmFkIiwic3QtcmluZyIsImhhLWZhaHJyYWRrZXR0ZSJdLFsic3QtcGFuZGEiLCJzdC1wZmVyZCIsImZlLXplYnJhIl0sWyJzdC1laSIsInN0
    LXNjaG9rb2xhZGUiLCJmZS1tYXJtb3JrdWNoZW4iXSxbInN0LWt1Z2Vsc2NocmVpYmVyIiwic3QtdGludGVuZmlzY2giLCJmZS10aW50ZW5rbGVja3MiXSxbInN0LW1vbmQiLCJzdC1z
    aWVnZWx3YWNocyIsImRlLWtlcnplbmxpY2h0Il0sWyJzdC1rYWVzZSIsInN0LXRvbWF0ZSIsImRlLWNhcHJlc2UiXSxbInN0LWZpc2NoIiwic3QtaGVtZCIsIm11LWZpc2NoZ3JhZXQi
    XSxbInN0LWZ1c3NwdXIiLCJzdC1odWhuIiwibXUtaGFobmVudHJpdHQiXSxbInN0LW5vdGUiLCJzdC1wcm90b2tvbGwiLCJtdS1ub3RlbmJsYXR0Il0sWyJzdC1jaGlsaSIsInN0LXNj
    aG5lZWZsb2NrZSIsImVmLWZldWVyZWlzIl0sWyJzdC1zZWlmZSIsInN0LXdpbmQiLCJlZi1zY2hhdW1wYXJ0eSJdLFsic3QtYWxpZW4iLCJzdC1rYWZmZWUiLCJoaS11bnRlcnRhc3Nl
    biJdLFsic3Qta29rb3NudXNzIiwic3QtcGZlcmQiLCJrbC1odWZnZXRyYXBwZWwiXSxbInN0LWxhdXRzcHJlY2hlciIsInN0LXN1cHBlIiwia2wtc2NobHVlcmZlbiJdLFsic3QtYmFs
    bG9uIiwic3QtYm9uYm9uIiwia2wta2F1Z3VtbWkiXSxbInN0LWdydWVuZXJhcGZlbCIsInN0LXBmZWlsYm9nZW4iLCJtZS13aWxoZWxtdGVsbCJdLFsic3Qtc3BpdHplbnNjaHVoIiwi
    c3Qtd2VsbGUiLCJtZS1zY2h3YW5lbnNlZSJdLFsic3Qtc29ubmUiLCJzdC16aXBmZWxiZXJnIiwibWUtbW9yZ2Vuc3RpbW11bmciXSxbInN0LW1hZ25ldCIsInN0LW5hZWhuYWRlbCIs
    InplLWtvbXBhc3NuYWRlbCJdLFsic3Qtc29mdGVpcyIsInN0LXdhZmZlbCIsInplLWVpc3R1ZXRlIl0sWyJzdC1rZWlua29tbWVudGFyIiwic3QtbWlrcm9mb24iLCJzcC1wcmVzc2Ui
    XSxbInN0LXByb3Rva29sbCIsInN0LXJvc2UiLCJzcC1kaWNodGVyIl0sWyJzdC1kaWVuc3R3YWdlbiIsInN0LXNjaGF0dGVuIiwidGktc2NoYXR0ZW5wYXJrZXIiXSxbInN0LWR1c2No
    ZSIsInN0LXRoZXJtb21ldGVyIiwidGktd2FybWR1c2NoZXIiXSxbInN0LWZhaHJzdHVobCIsInN0LW9yZG5lciIsInRpLWhvY2hzdGFwbGVyIl0sWyJzdC1iYWxsb24iLCJzdC1tZWdh
    Zm9uIiwidGktaGVpc3NlbHVmdCJdLFsic3QtbXVlZGUiLCJzdC10YW56ZW4iLCJ0aS10cmF1bXRhZW56ZXIiXSxbInN0LWtpcnNjaGVuIiwic3QtdGFzY2hlbnJlY2huZXIiLCJ0aS1l
    cmJzZW56YWVobGVyIl0sWyJzdC1ydWNrc2FjayIsInN0LXNwb3J0aG9zZSIsInRpLXR1cm5iZXV0ZWwiXSxbInN0LWdydXBwZW5jaGF0Iiwic3Qta2FmZmVlIiwidGkta2FmZmVla2xh
    dHNjaCJdLFsic3QtZ2V3aXR0ZXIiLCJzdC1wbHVlc2NoaGFzZSIsImZyLWZyYW5rZW5oYXNlIl0sWyJzdC1mZXVlciIsInN0LW1hbmRhcmluZSIsInN0LWZldWVyemFuZ2VuYm93bGUi
    XSxbInN0LWtla3MiLCJzdC1rbGVlNCIsInN0LWdsdWVja3NrZWtzIl0sWyJzdC1nbGFzIiwic3QtbGFtcGUiLCJzdC1zY2huYXBzaWRlZSJdLFsic3QtYnVjaCIsInN0LXJhdXBlIiwi
    c3QtYnVlY2hlcnd1cm0iXSxbInN0LXNjaG5lZWZsb2NrZSIsInN0LXRlZGR5Iiwic3QtZWlzYmFlciJdLFsic3Qtb3JkbmVyIiwic3QtdHJvcGZlbiIsInN0LXdhc3NlcnNjaGFkZW4i
    XSxbInN0LWJhbmFuZSIsInN0LWVpc2JlY2hlciIsInN0LWJhbmFuZW5zcGxpdCJdLFsic3QtcGx1ZXNjaGRyYWNoZSIsInN0LXd1cnN0Iiwic3QtZ3JpbGxtZWlzdGVyIl0sWyJzdC1m
    aXNjaCIsInN0LXN0ZWNrZXIiLCJzdC16aXR0ZXJhYWwiXSxbInN0LWJldWxlIiwic3Qtc2NobmVlZmxvY2tlIiwic3QtZnJvc3RiZXVsZSJdLFsic3Qta2F0emUiLCJzdC1zZWlmZSIs
    InN0LWthdHplbndhZXNjaGUiXSxbInN0LWVpIiwic3Qtc2NoZWxtIiwic3QtdGV1ZmVsc2VpIl0sWyJzdC1mZXVlcndlaHIiLCJzdC1rYXR6ZSIsInN0LWthdHplbnJldHR1bmciXSxb
    InN0LWZvcm11bGFyIiwic3QtbWFtbXV0Iiwic3QtbWFtbXV0YXVmZ2FiZSJdLFsic3QtZmVkZXIiLCJzdC1uZXJ2ZW5rb3N0dWVtIiwic3QtbmVydmVua2l0emVsIl0sWyJzdC1zdGVy
    bmNoZW4iLCJzdC1zdXBwZSIsInN0LXN0ZXJuZWt1ZWNoZSJdLFsic3QtZ2VsZGJldXRlbCIsInN0LXdpbmQiLCJzdC13aW5kYmV1dGVsIl0sWyJzdC1lcmRudXNzIiwic3QtaGFtbWVy
    Iiwic3QtbnVzc2tuYWNrZXIiXSxbInN0LWthbnUiLCJzdC1wbHVlc2NoZHJhY2hlIiwic3QtZHJhY2hlbmJvb3QiXSxbInN0LWVpY2hob2VybmNoZW4iLCJzdC1tdXJtZWwiLCJzdC1t
    dXJtZWx0aWVyIl0sWyJzdC1wZmF1Iiwic3Qtc2VodGVzdCIsInN0LXRhZ3BmYXVlbmF1Z2UiXSxbInN0LWdydWVuZXJhcGZlbCIsInN0LWtyZWlzZWwiLCJzdC1hcGZlbHN0cnVkZWwi
    XSxbInN0LXdvbGxrbmFldWVsIiwic3QtemF1YmVyc3RhYiIsInN0LWZsaWVnZW5kZXJ0ZXBwaWNoIl0sWyJzdC1rYXNzZW5ib24iLCJzdC10cm9tbWVsIiwic3Qta2Fzc2Vuc2NobGFn
    ZXIiXSxbInN0LWZpc2NoIiwic3QtbW9uZCIsInN0LW1vbmRmaXNjaCJdLFsic3Qtc2NoYWYiLCJzdC13b2xrZSIsInN0LXNjaGFlZmNoZW53b2xrZSJdLFsic3QtaHVobiIsInN0LXBl
    cmxlIiwic3QtcGVybGh1aG4iXSxbInN0LXB1bHQiLCJzdC16aW1tZXJwZmxhbnplIiwidGktcGZsYW56ZW5yZWRuZXIiXSxbInN0LWhhbHRlc3RlbGxlIiwic3QtbXVlZGUiLCJ0aS1z
    dGVoc2NobGFlZmVyIl0sWyJzdC1kcnVja2VyIiwic3QtZ2Fuem9ociIsInRpLWRydWNrZXJmbHVlc3RlcmVyIl0sWyJzdC1rYWZmZWUiLCJzdC1wdWRkaW5nIiwiZmUtdGlyYW1pc3Ui
    XSxbInN0LWJhbGxvbiIsInN0LWdsYWVzZXIiLCJrbC1zZWt0a29ya2VuIl0sWyJzdC1maXNjaCIsInN0LWd1cmtlIiwiZGUtbGFjaHNkaWxsIl0sWyJzdC1iaXJuZSIsInN0LWxhbXBl
    Iiwic3QtbGV1Y2h0b2JzdCJdXQ==', 'base64'), 'UTF8')::jsonb) x;
-- <<< KATALOG

-- ---------- Hilfsfunktionen (nur intern) ----------
-- Rang für „bester Fund“ (Sondergrade liegen neben der Leiter)
create or replace function public.kawaii_rang(p_s text) returns integer language sql immutable set search_path = ''
as $$ select case p_s when 'gewoehnlich' then 1 when 'ungewoehnlich' then 2 when 'selten' then 3 when 'verflucht' then 3 when 'geschenk' then 3
  when 'fluechtig' then 4 when 'relikt' then 4 when 'lebendig' then 4 when 'kanzlei' then 4 when 'wandelbar' then 4 when 'episch' then 4
  when 'gebraut' then 5 when 'legendaer' then 5 when 'wander' then 5 when 'orden' then 5 when 'mythisch' then 6 when 'unikat' then 7 else 0 end $$;

-- Glitzer zurück für Doppelte
create or replace function public.kawaii_rueck(p_s text) returns integer language sql immutable set search_path = ''
as $$ select case p_s when 'gewoehnlich' then 10 when 'ungewoehnlich' then 25 when 'selten' then 60 when 'verflucht' then 66
  when 'geschenk' then 90 when 'wandelbar' then 130 when 'fluechtig' then 100 when 'relikt' then 120 when 'lebendig' then 150 when 'episch' then 150
  when 'legendaer' then 500 when 'mythisch' then 2000 else 0 end $$;

-- Zählt als großer Fund (setzt die Glücksgarantie zurück)
create or replace function public.kawaii_gross(p_s text) returns boolean language sql immutable set search_path = ''
as $$ select p_s in ('legendaer', 'mythisch', 'unikat') $$;

-- Ist ein Flüchtiger gerade unterwegs? Alle Angaben müssen zutreffen (deutsche Zeit):
--   std [von, bis) · min [von, bis) · tage [1=Mo … 7=So] · tag [Tag im Monat] · mon [Monate] · von/bis „MM-TT“ · mond (Vollmond)
create or replace function public.kawaii_unterwegs(z jsonb, t timestamp default (now() at time zone 'Europe/Berlin')) returns boolean
language plpgsql stable set search_path = ''
as $$
declare
  h integer := extract(hour from t); m integer := extract(minute from t);
  md text := to_char(t, 'MM-DD'); v integer; b integer; phase double precision;
begin
  if z is null then return true; end if;
  if z ? 'std' then
    v := (z->'std'->>0)::int; b := (z->'std'->>1)::int;
    if v < b then
      if h < v or h >= b then return false; end if;
    elsif h < v and h >= b then return false;
    end if;
  end if;
  if z ? 'min' and (m < (z->'min'->>0)::int or m >= (z->'min'->>1)::int) then return false; end if;
  if z ? 'tage' and not (z->'tage' @> to_jsonb(extract(isodow from t)::int)) then return false; end if;
  if z ? 'tag' and not (z->'tag' @> to_jsonb(extract(day from t)::int)) then return false; end if;
  if z ? 'mon' and not (z->'mon' @> to_jsonb(extract(month from t)::int)) then return false; end if;
  if z ? 'von' then
    if (z->>'von') collate "C" <= (z->>'bis') collate "C" then
      if md collate "C" < (z->>'von') collate "C" or md collate "C" > (z->>'bis') collate "C" then return false; end if;
    elsif md collate "C" < (z->>'von') collate "C" and md collate "C" > (z->>'bis') collate "C" then return false;
    end if;
  end if;
  if z ? 'mond' then
    phase := extract(epoch from (t - timestamp '2000-01-06 19:14')) / 86400.0 / 29.530588853;
    phase := (phase - floor(phase)) * 29.530588853;
    if phase < 13.3 or phase > 16.3 then return false; end if;
  end if;
  return true;
end $$;

-- Einen Grad auswürfeln
drop function if exists public.kawaii_wuerfeln(text);
create or replace function public.kawaii_wuerfeln(p_chancen jsonb) returns text
language plpgsql volatile set search_path = ''
as $$
declare k text; w numeric; rest numeric; letzte text;
begin
  select random()::numeric * sum(e.value::numeric) into rest from jsonb_each_text(p_chancen) e;
  for k, w in select e.key, e.value::numeric from jsonb_each_text(p_chancen) e loop
    if w > 0 then
      letzte := k;
      rest := rest - w;
      if rest <= 0 then return k; end if;
    end if;
  end loop;
  return letzte;
end $$;

-- Wie viel Prozent eines Albums hat jemand? Unikate, Kanzleischätze, Wanderpokale und Glitzer zählen nicht mit.
create or replace function public.kawaii_album_stand(p_besitz jsonb, p_thema text) returns numeric
language sql stable security definer set search_path = ''
as $$
  select case when count(*) = 0 then 0 else 100.0 * count(*) filter (where p_besitz ? x.id) / count(*) end
    from public.kawaii_belohnungen x where x.thema = p_thema and x.typ <> 'glitzer' and x.s not in ('unikat', 'kanzlei', 'wander')
$$;

-- Zähler für die Orden: { "boxen": 77, "grad:relikt": 4, "typ:hut": 9, … }. Nur hier gerechnet, die Website zeigt damit den Fortschritt.
create or replace function public.kawaii_zaehler(r public.kawaii_schatz) returns jsonb
language sql stable security definer set search_path = ''
as $$
  with hat as (select b.typ, b.s from jsonb_object_keys(r.besitz) k join public.kawaii_belohnungen b on b.id = k where b.typ <> 'glitzer')
  select coalesce((select jsonb_object_agg('grad:' || x.s, x.n) from (select h.s, count(*) n from hat h group by h.s) x), '{}'::jsonb)
      || coalesce((select jsonb_object_agg('typ:' || x.typ, x.n) from (select h.typ, count(*) n from hat h group by h.typ) x), '{}'::jsonb)
      || (select jsonb_object_agg(v.k, coalesce((r.stats->>v.k)::bigint, 0)) from unnest(array['boxen', 'verdient', 'ausgegeben', 'aufguesse',
           'bausteine', 'schmerzensgeld', 'verschenkt', 'bekommen', 'pokale', 'getauscht']) v(k))
      || jsonb_build_object(
           'stuecke', (select count(*) from hat),
           'schillernd', (select count(*) from jsonb_object_keys(r.schillernd)),
           'praechtig', (select count(*) from jsonb_each_text(r.wachstum) e where e.value::int >= 100),
           'alben', (select count(*) from jsonb_each_text(r.alben) e where e.value = '4'),
           'stufen', (select coalesce(sum(e.value::int), 0) from jsonb_each_text(r.alben) e),
           'serie', greatest(coalesce(r.bonus_serie, 0), coalesce((r.stats->>'serie')::int, 0)),
           'sticker', jsonb_array_length(r.sticker),
           'glitzer', r.glitzer)
$$;

-- Zustand für die Website (regeln = 36: die Website zeigt die neuen Boxen erst, wenn der Server sie kennt)
create or replace function public.kawaii_json(r public.kawaii_schatz) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  h date := public.kawaii_heute();
  mitglied boolean := public.ist_mitglied();
  gemeinsam jsonb; schatz jsonb; unikate jsonb; pokale jsonb; meine jsonb; angelegt jsonb; post jsonb;
begin
  select coalesce(jsonb_object_agg(k.id, 1) filter (where k.fertig is not null), '{}'::jsonb),
         coalesce(jsonb_object_agg(k.id, jsonb_build_object('stand', k.stand, 'ziel', k.ziel, 'fertig', k.fertig, 'sort', k.sort,
           'ich', coalesce((select b.anzahl from public.kawaii_kanzlei_beitraege b where b.id = k.id and b.user_id = r.user_id), 0),
           'helfer', case when mitglied then coalesce((select jsonb_agg(jsonb_build_object('user', b.user_id, 'anzahl', b.anzahl) order by b.anzahl desc)
             from public.kawaii_kanzlei_beitraege b where b.id = k.id), '[]'::jsonb) else '[]'::jsonb end)), '{}'::jsonb)
    into gemeinsam, schatz from public.kawaii_kanzleischatz k;
  select coalesce(jsonb_object_agg(u.id, jsonb_build_object('ich', u.user_id = r.user_id, 'seit', u.seit,
           'user', case when mitglied then u.user_id end)), '{}'::jsonb)
    into unikate from public.kawaii_unikate u;
  select coalesce(jsonb_object_agg(p.id, jsonb_build_object('ich', p.user_id = r.user_id, 'seit', p.seit, 'wechsel', p.wechsel,
           'user', case when mitglied then p.user_id end)), '{}'::jsonb),
         coalesce(jsonb_object_agg(p.id, 1) filter (where p.user_id = r.user_id), '{}'::jsonb)
    into pokale, meine from public.kawaii_pokale p;
  -- Ein Pokal, der weitergezogen ist, ist auch nicht mehr angelegt
  select coalesce(jsonb_object_agg(e.key, case when x.s = 'wander' and not (meine ? x.id) then '' else e.value end), '{}'::jsonb)
    into angelegt from jsonb_each_text(r.aus) e left join public.kawaii_belohnungen x on x.id = e.value;
  -- Absender: Mitglieder sehen alle Namen, alle anderen nur, dass etwas da ist
  select coalesce(jsonb_agg(jsonb_build_object('nr', x.nr, 'art', x.art, 'id', x.id, 'gruss', x.gruss, 'glitzer', x.glitzer, 'am', x.am,
           'nigel', x.von is null, 'von', case when mitglied then x.von end) order by x.nr), '[]'::jsonb)
    into post from (select * from public.kawaii_post p where p.an = r.user_id and p.geoeffnet is null order by p.nr limit 50) x;
  return jsonb_build_object(
    'regeln', 36,
    'glitzer', r.glitzer, 'besitz', r.besitz || gemeinsam || meine, 'aus', angelegt, 'gutscheine', r.gutscheine, 'stats', r.stats,
    'mitleid', r.mitleid, 'willkommen', r.willkommen, 'sticker', r.sticker, 'import_erlaubt', r.import_erlaubt,
    'bonus_offen', r.bonus_tag is distinct from h,
    'bonus_serie', r.bonus_serie,
    'bonus_naechster', case when r.bonus_tag = h - 1 then (r.bonus_serie % 7) + 1 when r.bonus_tag = h then ((r.bonus_serie) % 7) + 1 else 1 end,
    'passiv_heute', case when r.passiv_tag = h then r.passiv_summe else 0 end,
    'scherben', r.scherben, 'schillernd', r.schillernd, 'wachstum', r.wachstum, 'rezepte', r.rezepte, 'alben', r.alben,
    'aus_seit', r.aus_seit, 'wahl', r.wahl, 'kapsel', r.kapsel,
    'kanzlei', schatz, 'unikate', unikate, 'pokale', pokale, 'geschenke', r.geschenke, 'post', post,
    'zaehler', public.kawaii_zaehler(r));
end $$;

create or replace function public.kawaii_speichern(r public.kawaii_schatz) returns void
language sql security definer set search_path = ''
as $$
  update public.kawaii_schatz set glitzer = least(100000000, greatest(0, r.glitzer)), besitz = r.besitz, aus = r.aus, gutscheine = r.gutscheine,
    stats = r.stats, sticker = r.sticker, zuletzt = r.zuletzt, mitleid = r.mitleid, willkommen = r.willkommen,
    bonus_tag = r.bonus_tag, bonus_serie = r.bonus_serie, rad_tag = r.rad_tag, passiv_tag = r.passiv_tag,
    passiv_summe = r.passiv_summe, scherben = r.scherben, schillernd = r.schillernd, wachstum = r.wachstum,
    rezepte = r.rezepte, alben = r.alben, aus_seit = r.aus_seit, wahl = r.wahl, kapsel = r.kapsel,
    geschenke = r.geschenke, aktualisiert = now()
  where user_id = r.user_id;
$$;

-- Welche Stücke können für diesen Account gerade aus einer Box kommen?
create or replace function public.kawaii_zu_haben(x public.kawaii_belohnungen, p_user uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select case x.s
    when 'gebraut' then false
    when 'orden' then false
    when 'fluechtig' then public.kawaii_unterwegs(x.zeit)
    when 'wander' then not exists (select 1 from public.kawaii_pokale p where p.id = x.id and p.user_id = p_user)
    when 'unikat' then not exists (select 1 from public.kawaii_unikate u where u.id = x.id)
      and (select count(*) from public.kawaii_unikate u where u.user_id = p_user) < 3
    -- immer nur drei Gemeinschafts-Projekte gleichzeitig, damit sie auch fertig werden
    when 'kanzlei' then x.id in (select k.id from public.kawaii_kanzleischatz k where k.fertig is null order by k.sort, k.id limit 3)
    else true end
$$;

-- Ein Stück eines Grads ziehen. Gibt es gerade keins (alle Unikate vergeben, Kanzleischatz voll …), rückt ein fester Ersatz nach.
-- p_nicht: Kennungen, die nicht kommen dürfen (Liste oder Objekt) · p_typen: nur diese Arten · p_neu: nur, was noch fehlt (kein Glitzer)
drop function if exists public.kawaii_ziehen(public.kawaii_schatz, text, text, jsonb);
create or replace function public.kawaii_ziehen(r public.kawaii_schatz, p_s text, p_thema text default null, p_nicht jsonb default '[]'::jsonb,
  p_typen text[] default null, p_neu boolean default false)
returns public.kawaii_belohnungen
language plpgsql volatile security definer set search_path = ''
as $$
declare b public.kawaii_belohnungen; grad text := p_s;
begin
  for i in 1..8 loop
    select x.* into b from public.kawaii_belohnungen x
     where x.s = grad and (p_thema is null or x.thema = p_thema) and not (p_nicht ? x.id)
       and (p_typen is null or x.typ = any (p_typen))
       and not (p_neu and (x.typ = 'glitzer' or r.besitz ? x.id))
       and (grad not in ('gebraut', 'orden', 'fluechtig', 'wander', 'unikat', 'kanzlei') or public.kawaii_zu_haben(x, r.user_id))
     order by -ln(1 - random()) / (
       (case when x.typ = 'sticker' then 0.7 else 1 end) *
       (case when x.typ = 'glitzer' then 1
             when r.scherben ? x.id then 5          -- angefangene Relikte zuerst
             when r.besitz ? x.id then 0.6          -- Neues etwas wahrscheinlicher als Doppeltes
             else 1 end))
     limit 1;
    if b.id is not null then return b; end if;
    grad := case grad when 'unikat' then 'mythisch' when 'kanzlei' then 'episch' when 'relikt' then 'episch' when 'lebendig' then 'episch'
      when 'wander' then 'episch' when 'wandelbar' then 'episch' when 'geschenk' then 'selten'
      when 'mythisch' then 'legendaer' when 'legendaer' then 'episch' when 'episch' then 'selten'
      when 'fluechtig' then 'selten' when 'verflucht' then 'selten' when 'selten' then 'ungewoehnlich' else 'gewoehnlich' end;
  end loop;
  -- „Nur, was noch fehlt“: unterhalb ist alles da, also das nächste fehlende Stück weiter oben
  if p_neu then
    select x.* into b from public.kawaii_belohnungen x
     where x.s in ('gewoehnlich', 'ungewoehnlich', 'selten', 'episch', 'legendaer', 'mythisch') and x.typ <> 'glitzer' and not (r.besitz ? x.id)
     order by public.kawaii_rang(x.s), random() limit 1;
    if b.id is not null then return b; end if;
  end if;
  if p_typen is not null then
    select x.* into b from public.kawaii_belohnungen x
     where x.typ = any (p_typen) and x.s not in ('gebraut', 'orden')
       and (x.s not in ('fluechtig', 'wander', 'unikat', 'kanzlei') or public.kawaii_zu_haben(x, r.user_id))
     order by random() limit 1;
    if b.id is not null then return b; end if;
  end if;
  -- sollte nie passieren: irgendetwas ohne Themenfilter
  select x.* into b from public.kawaii_belohnungen x where x.s = 'gewoehnlich' order by random() limit 1;
  return b;
end $$;

-- Einzelstücke und Pokale ausgeschiedener Mitglieder kommen zurück in die Boxen
create or replace function public.kawaii_unikate_freigeben() returns void
language plpgsql security definer set search_path = ''
as $$
declare u record;
begin
  for u in select k.id, k.user_id from public.kawaii_unikate k join public.profiles p on p.user_id = k.user_id where p.status = 'Ausgeschieden' loop
    update public.kawaii_schatz s set besitz = s.besitz - u.id,
      aus = (select coalesce(jsonb_object_agg(e.key, case when e.value = to_jsonb(u.id) then '""'::jsonb else e.value end), '{}'::jsonb) from jsonb_each(s.aus) e)
      where s.user_id = u.user_id;
    delete from public.kawaii_unikate where id = u.id;
  end loop;
  delete from public.kawaii_pokale k using public.profiles p where p.user_id = k.user_id and p.status = 'Ausgeschieden';
end $$;

-- Ein Fund: würfeln (oder festes Stück p_id), gutschreiben, zählen. Die Zeile des Accounts ist schon gesperrt.
drop function if exists public.kawaii_fund(uuid, jsonb, text, numeric, text);
create or replace function public.kawaii_fund(p_user uuid, p_chancen jsonb, p_thema text default null, p_schiller numeric default 1.5, p_id text default null,
  p_typen text[] default null, p_neu boolean default false)
returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz; b public.kawaii_belohnungen; k public.kawaii_kanzleischatz;
  sel text; neu boolean := false; rueck integer := 0; geld integer := 0; schiller boolean := false;
  art text := ''; stand integer; ziel integer; vorher uuid;
begin
  select * into r from public.kawaii_schatz where user_id = p_user for update;
  if p_id is not null then
    select * into b from public.kawaii_belohnungen where id = p_id;
  end if;
  if b.id is null then
    sel := public.kawaii_wuerfeln(p_chancen);
    if r.mitleid >= 39 and not public.kawaii_gross(sel) then
      sel := case when random() < 0.9 then 'legendaer' else 'mythisch' end;
    end if;
    if sel in ('unikat', 'wander') then perform public.kawaii_unikate_freigeben(); end if;
    b := public.kawaii_ziehen(r, sel, p_thema, '[]'::jsonb, p_typen, p_neu);
  end if;

  -- Einzelstück: wer zuerst kommt … (falls es gerade jemand anderes gezogen hat, gibt es etwas Mythisches)
  if b.s = 'unikat' then
    insert into public.kawaii_unikate (id, user_id) values (b.id, p_user) on conflict (id) do nothing;
    if found then art := 'unikat'; else b := public.kawaii_ziehen(r, 'mythisch', p_thema); end if;
  end if;

  -- Wanderpokal: zieht um. Wer ihn hergeben muss, bekommt einen Trostpreis per Post.
  if b.s = 'wander' then
    perform pg_advisory_xact_lock(hashtext('kawaii_pokale'));
    select p.user_id into vorher from public.kawaii_pokale p where p.id = b.id;
    insert into public.kawaii_pokale as p (id, user_id) values (b.id, p_user)
      on conflict (id) do update set user_id = excluded.user_id, seit = now(), wechsel = p.wechsel + 1;
    if vorher is not null and vorher <> p_user then
      insert into public.kawaii_post (an, art, id, von, glitzer) values (vorher, 'trost', b.id, p_user, 100);
    end if;
  end if;

  r.mitleid := case when public.kawaii_gross(b.s) then 0 else least(39, r.mitleid + 1) end;

  -- Alles Lebendige wächst mit jeder Box um 1, der ausgerüstete Begleiter um 3
  select coalesce(jsonb_object_agg(e.key, least(100, e.value::int + case when r.aus->>'begleiter' = e.key then 3 else 1 end)), '{}'::jsonb)
    into r.wachstum from jsonb_each_text(r.wachstum) e;

  if b.typ = 'glitzer' then
    neu := true; geld := b.wert;
  elsif b.s = 'wander' then
    neu := true; art := case when vorher is null then 'pokal' else 'erobert' end;
    r.stats := public.kawaii_stat(r.stats, 'pokale', 1);
  elsif b.s = 'geschenk' then
    art := 'geschenk';  -- nie für einen selbst: wartet auf kawaii_verschenken
    r.geschenke := r.geschenke || jsonb_build_object(b.id, coalesce((r.geschenke->>b.id)::int, 0) + 1);
  elsif b.s = 'relikt' and not (r.besitz ? b.id) then
    ziel := greatest(1, b.teile);
    stand := coalesce((r.scherben->>b.id)::int, 0) + 1;
    if stand >= ziel then
      art := 'ganz'; neu := true; stand := ziel;
      r.scherben := r.scherben - b.id;
      r.besitz := r.besitz || jsonb_build_object(b.id, 1);
    else
      art := 'scherbe';
      r.scherben := r.scherben || jsonb_build_object(b.id, stand);
    end if;
  elsif b.s = 'kanzlei' then
    update public.kawaii_kanzleischatz x set stand = x.stand + 1, fertig = case when x.stand + 1 >= x.ziel then now() end
      where x.id = b.id and x.fertig is null returning * into k;
    geld := 40;  -- kleines Dankeschön für alle, die mithelfen
    if k.id is not null then
      insert into public.kawaii_kanzlei_beitraege (id, user_id, anzahl) values (b.id, p_user, 1)
        on conflict (id, user_id) do update set anzahl = public.kawaii_kanzlei_beitraege.anzahl + 1;
      stand := k.stand; ziel := k.ziel; art := case when k.fertig is null then 'baustein' else 'vollendet' end;
      neu := k.fertig is not null;
    else
      art := 'baustein';
      select x.stand, x.ziel into stand, ziel from public.kawaii_kanzleischatz x where x.id = b.id;
    end if;
    r.stats := public.kawaii_stat(r.stats, 'bausteine', 1);
  elsif b.s = 'lebendig' and r.besitz ? b.id and coalesce((r.wachstum->>b.id)::int, 100) < 100 then
    art := 'futter'; stand := least(100, (r.wachstum->>b.id)::int + 15); ziel := 100;
    r.wachstum := r.wachstum || jsonb_build_object(b.id, stand);
    r.besitz := r.besitz || jsonb_build_object(b.id, coalesce((r.besitz->>b.id)::int, 1) + 1);
  elsif r.besitz ? b.id then
    r.besitz := r.besitz || jsonb_build_object(b.id, coalesce((r.besitz->>b.id)::int, 1) + 1);
    rueck := public.kawaii_rueck(b.s);
  else
    neu := true;
    r.besitz := r.besitz || jsonb_build_object(b.id, 1);
    if b.s = 'lebendig' then art := 'ei'; stand := 0; ziel := 100; r.wachstum := r.wachstum || jsonb_build_object(b.id, 0); end if;
  end if;

  -- Schillernd: Glanz auf ein Stück, das man (jetzt) besitzt
  if b.typ <> 'glitzer' and b.s not in ('unikat', 'kanzlei', 'wander', 'geschenk') and r.besitz ? b.id and not (r.schillernd ? b.id)
     and random() * 100 < p_schiller then
    schiller := true;
    r.schillernd := r.schillernd || jsonb_build_object(b.id, true);
    r.stats := public.kawaii_stat(r.stats, 'schillernd', 1);
  end if;

  if geld > 0 then
    r.glitzer := least(100000000, r.glitzer + geld);
    r.stats := public.kawaii_stat(r.stats, 'verdient', geld);
  end if;
  if rueck > 0 then r.glitzer := least(100000000, r.glitzer + rueck); end if;
  if b.s in ('legendaer', 'mythisch', 'unikat') then r.stats := public.kawaii_stat(r.stats, b.s, 1); end if;
  r.stats := public.kawaii_stat(r.stats, 'boxen', 1);
  if b.typ <> 'glitzer' and (r.besitz ? b.id or b.s = 'wander') and public.kawaii_rang(b.s) >
     coalesce((select public.kawaii_rang(x.s) from public.kawaii_belohnungen x where x.id = r.stats->>'bester'), 0) then
    r.stats := jsonb_set(r.stats, '{bester}', to_jsonb(b.id));
  end if;
  perform public.kawaii_speichern(r);
  return jsonb_build_object('id', b.id, 'neu', neu, 'rueck', rueck, 'glitzer', geld, 'schillernd', schiller,
    'art', art, 'stand', stand, 'ziel', ziel, 'vorher', case when vorher is not null and public.ist_mitglied() then vorher end);
end $$;

-- ---------- Öffentliche Funktionen ----------
-- Box öffnen (p_thema nur für die Themenkiste)
drop function if exists public.kawaii_box(text, integer, boolean);
create or replace function public.kawaii_box(p_box text, p_anzahl integer, p_gratis boolean default false, p_thema text default null) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  x public.kawaii_boxen; preis integer; gut integer; b public.kawaii_belohnungen;
  erg jsonb := '[]'::jsonb; ids jsonb := '[]'::jsonb; fest text; arten text[]; d record; weg integer; offen integer;
begin
  select * into x from public.kawaii_boxen where id = p_box;
  if x.id is null then raise exception 'Unbekannte Box.'; end if;
  if x.regel = 'kapsel' then raise exception 'Die Zeitkapsel wird vergraben, nicht geöffnet.'; end if;
  if p_anzahl is null or p_anzahl not in (1, 5) then raise exception 'Ungültige Anzahl.'; end if;
  if x.regel = 'wahl' then
    p_anzahl := 1;
    if r.wahl is not null then raise exception 'Du hast noch eine Wahl offen – such dir erst ein Stück aus.'; end if;
  end if;
  if x.regel = 'thema' then
    if not exists (select 1 from public.kawaii_belohnungen where thema = p_thema and p_thema <> '' and s = 'gewoehnlich') then
      raise exception 'Bitte erst ein Album auswählen.';
    end if;
  else p_thema := null;
  end if;
  -- Kiste des Tages: jeden Wochentag andere Arten
  if x.regel = 'tag' then
    select array_agg(e.v) into arten from jsonb_array_elements_text(x.typen->(extract(isodow from public.kawaii_heute())::int - 1)) e(v);
  end if;
  -- Lückenfüller und Tauschkiste liefern nur Fehlendes – fehlt nichts, bleiben sie zu
  if x.regel in ('neu', 'tausch') then
    select count(*) into offen from public.kawaii_belohnungen b2 where b2.typ <> 'glitzer'
       and b2.s in ('gewoehnlich', 'ungewoehnlich', 'selten', 'episch', 'legendaer', 'mythisch') and not (r.besitz ? b2.id);
    if offen = 0 then raise exception 'Dir fehlt nichts mehr – diese Kiste hat nichts Neues für dich.'; end if;
    if offen < p_anzahl then raise exception 'Dir fehlen nur noch % Stücke – öffne diese Kiste einzeln.', offen; end if;
  end if;

  if x.regel = 'tausch' then
    -- Bezahlt wird mit Doppelten: das Gewöhnlichste zuerst, von jedem Stück bleibt immer eins übrig
    preis := case when p_anzahl = 5 then round(x.preis * 5 * 0.9) else x.preis end;
    select coalesce(sum(e.value::int - 1), 0) into gut from jsonb_each_text(r.besitz) e where e.value::int > 1;
    if gut < preis then raise exception 'Dafür brauchst du % Doppelte – du hast %.', preis, gut; end if;
    offen := preis;
    for d in select e.key as id, e.value::int as n from jsonb_each_text(r.besitz) e left join public.kawaii_belohnungen b2 on b2.id = e.key
              where e.value::int > 1 order by public.kawaii_rang(b2.s), e.value::int desc, e.key loop
      weg := least(d.n - 1, offen);
      r.besitz := r.besitz || jsonb_build_object(d.id, d.n - weg);
      offen := offen - weg;
      exit when offen = 0;
    end loop;
    r.stats := public.kawaii_stat(r.stats, 'getauscht', preis);
  elsif p_gratis then
    p_anzahl := 1;
    gut := coalesce((r.gutscheine->>p_box)::int, 0);
    if gut < 1 then raise exception 'Kein Gutschein für diese Box.'; end if;
    r.gutscheine := jsonb_set(r.gutscheine, array[p_box], to_jsonb(gut - 1));
  else
    preis := case when p_anzahl = 5 then round(x.preis * 5 * 0.9) else x.preis end;
    if r.glitzer < preis then raise exception 'Nicht genug Glitzer.'; end if;
    r.glitzer := r.glitzer - preis;
    r.stats := public.kawaii_stat(r.stats, 'ausgegeben', preis);
  end if;

  if x.regel = 'wahl' then
    for i in 1..3 loop
      b := public.kawaii_ziehen(r, case when i = 1 and r.mitleid >= 39 then 'legendaer' else public.kawaii_wuerfeln(x.chancen) end, null, ids);
      ids := ids || to_jsonb(b.id);
    end loop;
    r.wahl := ids;
    perform public.kawaii_speichern(r);
    return jsonb_build_object('zustand', public.kawaii_json(r), 'wahl', ids, 'ergebnisse', '[]'::jsonb);
  end if;

  perform public.kawaii_speichern(r);
  for i in 1..p_anzahl loop
    fest := null;
    -- Wundertüte: jedes Stück im Katalog ist gleich wahrscheinlich (die Glücksgarantie gilt trotzdem)
    if x.regel = 'gleich' and (select s.mitleid from public.kawaii_schatz s where s.user_id = r.user_id) < 39 then
      select c.id into fest from public.kawaii_belohnungen c
       where c.s not in ('gebraut', 'orden')
         and (c.s not in ('fluechtig', 'wander', 'unikat', 'kanzlei') or public.kawaii_zu_haben(c, r.user_id))
       order by random() limit 1;
    end if;
    erg := erg || public.kawaii_fund(r.user_id, x.chancen, p_thema, x.schiller, fest, arten, x.regel in ('neu', 'tausch'));
  end loop;
  return jsonb_build_object('zustand', public.kawaii_json(public.kawaii_zeile()), 'ergebnisse', erg);
end $$;

-- Qual der Wahl: eins der drei Stücke behalten
create or replace function public.kawaii_waehlen(p_id text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare r public.kawaii_schatz := public.kawaii_zeile(); erg jsonb;
begin
  if r.wahl is null or not (r.wahl ? p_id) then raise exception 'Dieses Stück steht nicht zur Wahl.'; end if;
  update public.kawaii_schatz set wahl = null where user_id = r.user_id;
  erg := public.kawaii_fund(r.user_id, '{"selten":1}'::jsonb, null,
    (select x.schiller from public.kawaii_boxen x where x.id = 'wahl'), p_id);
  return jsonb_build_object('zustand', public.kawaii_json(public.kawaii_zeile()), 'ergebnisse', jsonb_build_array(erg));
end $$;

-- Zeitkapsel: vergraben, warten, ausgraben. Ab 1 Tag 1 Fund, ab 3 Tagen 3, ab 7 Tagen 5 (einer Legendär), ab 14 Tagen 7 (einer Mythisch)
create or replace function public.kawaii_kapsel() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  x public.kawaii_boxen; tage numeric; n integer; erg jsonb := '[]'::jsonb;
begin
  select * into x from public.kawaii_boxen where id = 'kapsel';
  if r.kapsel is null then
    if r.glitzer < x.preis then raise exception 'Nicht genug Glitzer.'; end if;
    r.glitzer := r.glitzer - x.preis;
    r.stats := public.kawaii_stat(r.stats, 'ausgegeben', x.preis);
    r.kapsel := now();
    perform public.kawaii_speichern(r);
    return jsonb_build_object('zustand', public.kawaii_json(r), 'vergraben', true, 'ergebnisse', '[]'::jsonb);
  end if;
  tage := extract(epoch from now() - r.kapsel) / 86400.0;
  if tage < 1 then raise exception 'Die Zeitkapsel braucht mindestens einen Tag.'; end if;
  n := case when tage >= 14 then 7 when tage >= 7 then 5 when tage >= 3 then 3 else 1 end;
  update public.kawaii_schatz set kapsel = null where user_id = r.user_id;
  for i in 1..n loop
    erg := erg || public.kawaii_fund(r.user_id, case when i = 1 and tage >= 14 then '{"mythisch":1}'::jsonb
      when i = 1 and tage >= 7 then '{"legendaer":1}'::jsonb else x.chancen end, null, x.schiller);
  end loop;
  return jsonb_build_object('zustand', public.kawaii_json(public.kawaii_zeile()), 'ergebnisse', erg, 'tage', floor(tage));
end $$;

-- Nigels Teekessel: zwei Sticker aufbrühen (25 ✦ Tee). Die Sticker bleiben erhalten.
-- waerme: 0 kalt (keine der beiden ist Zutat eines noch unbekannten Rezepts), 1 lauwarm (eine), 2 warm (beide, aber nicht zusammen)
-- Hat jemand ein Stück gerade? Eigenes, fertiger Kanzleischatz oder ein Wanderpokal, der bei dieser Person steht
create or replace function public.kawaii_hat(r public.kawaii_schatz, p_id text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select r.besitz ? p_id
      or exists (select 1 from public.kawaii_kanzleischatz k where k.id = p_id and k.fertig is not null)
      or exists (select 1 from public.kawaii_pokale p where p.id = p_id and p.user_id = r.user_id);
$$;

create or replace function public.kawaii_brauen(p_a text, p_b text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  va text := least(p_a collate "C", p_b collate "C"); vb text := greatest(p_a collate "C", p_b collate "C");
  id_neu text; waerme integer; schiller boolean := false;
begin
  if p_a is null or p_b is null or p_a = p_b then raise exception 'Nigel braucht zwei verschiedene Zutaten.'; end if;
  if not (public.kawaii_hat(r, p_a) and public.kawaii_hat(r, p_b))
     or (select count(*) from public.kawaii_belohnungen x where x.id in (p_a, p_b) and x.typ = 'sticker') <> 2 then
    raise exception 'Zutaten sind Sticker, die du schon besitzt.';
  end if;
  select z.ergebnis into id_neu from public.kawaii_rezepte z where z.a = va and z.b = vb;
  if id_neu is not null and r.besitz ? id_neu then
    return jsonb_build_object('zustand', public.kawaii_json(r), 'id', id_neu, 'bekannt', true);
  end if;
  if r.glitzer < 25 then raise exception 'Der Tee kostet 25 Glitzer.'; end if;
  r.glitzer := r.glitzer - 25;
  r.stats := public.kawaii_stat(public.kawaii_stat(r.stats, 'ausgegeben', 25), 'aufguesse', 1);
  if id_neu is not null then
    r.besitz := r.besitz || jsonb_build_object(id_neu, 1);
    r.rezepte := r.rezepte || jsonb_build_object(id_neu, jsonb_build_array(p_a, p_b));
    r.stats := public.kawaii_stat(r.stats, 'gebraut', 1);
    if random() * 100 < 5 then
      schiller := true;
      r.schillernd := r.schillernd || jsonb_build_object(id_neu, true);
      r.stats := public.kawaii_stat(r.stats, 'schillernd', 1);
    end if;
    perform public.kawaii_speichern(r);
    return jsonb_build_object('zustand', public.kawaii_json(r), 'id', id_neu, 'neu', true, 'schillernd', schiller);
  end if;
  select (exists (select 1 from public.kawaii_rezepte z where p_a in (z.a, z.b) and not (r.besitz ? z.ergebnis)))::int
       + (exists (select 1 from public.kawaii_rezepte z where p_b in (z.a, z.b) and not (r.besitz ? z.ergebnis)))::int into waerme;
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r), 'waerme', waerme);
end $$;

-- Album: Belohnungen für 25, 50, 75 und 100 % (alle noch nicht abgeholten Stufen auf einmal)
create or replace function public.kawaii_album(p_thema text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  prozent numeric; alt integer; stufe integer; geld integer := 0; gut text;
begin
  prozent := public.kawaii_album_stand(r.besitz, p_thema);
  alt := coalesce((r.alben->>p_thema)::int, 0);
  stufe := floor(prozent / 25);
  if stufe <= alt then raise exception 'Für dieses Album gibt es gerade nichts abzuholen.'; end if;
  for i in (alt + 1)..stufe loop geld := geld + (array[100, 250, 500, 1500])[i]; end loop;
  if stufe = 4 then
    gut := 'kosmos';
    r.gutscheine := jsonb_set(r.gutscheine, array[gut], to_jsonb(coalesce((r.gutscheine->>gut)::int, 0) + 1));
  end if;
  r.alben := r.alben || jsonb_build_object(p_thema, stufe);
  r.glitzer := r.glitzer + geld;
  r.stats := public.kawaii_stat(r.stats, 'verdient', geld);
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r), 'glitzer', geld, 'stufe', stufe, 'gutschein', gut);
end $$;

-- Tagesbonus: dazu Schmerzensgeld für Verfluchtes, das man mindestens seit gestern trägt (30 ✦ je Stück, höchstens 5),
-- und Preisgeld für Wanderpokale, die gerade bei einem stehen (40 ✦ je Pokal, höchstens 5)
create or replace function public.kawaii_tagesbonus() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  h date := public.kawaii_heute();
  tag integer; betrag integer; gut text; schmerz integer; preisgeld integer;
begin
  if r.bonus_tag = h then raise exception 'Der Tagesbonus wurde heute schon abgeholt.'; end if;
  r.bonus_serie := case when r.bonus_tag = h - 1 then r.bonus_serie + 1 else 1 end;
  r.bonus_tag := h;
  tag := ((r.bonus_serie - 1) % 7) + 1;
  betrag := (array[50, 80, 120, 160, 220, 300, 500])[tag];
  select least(5, count(*)) * 30 into schmerz from jsonb_each_text(r.aus) e join public.kawaii_belohnungen x on x.id = e.value
    where x.s = 'verflucht' and coalesce((r.aus_seit->>e.key)::date, h) < h;
  select least(5, count(*)) * 40 into preisgeld from public.kawaii_pokale p where p.user_id = r.user_id;
  r.glitzer := r.glitzer + betrag + schmerz + preisgeld;
  r.stats := public.kawaii_stat(r.stats, 'verdient', betrag + schmerz + preisgeld);
  r.stats := jsonb_set(r.stats, '{serie}', to_jsonb(greatest(r.bonus_serie, coalesce((r.stats->>'serie')::int, 0))));
  if schmerz > 0 then r.stats := public.kawaii_stat(r.stats, 'schmerzensgeld', schmerz); end if;
  if tag = 7 then
    -- jede Woche eine andere Box
    gut := (array['bonbon', 'fahndung', 'asservat', 'nest', 'paeckchen', 'pandora', 'tresor', 'verwandlung', 'prisma', 'pokal'])[((r.bonus_serie / 7 - 1) % 10) + 1];
    r.gutscheine := jsonb_set(r.gutscheine, array[gut], to_jsonb(coalesce((r.gutscheine->>gut)::int, 0) + 1));
  end if;
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r), 'tag', tag, 'serie', r.bonus_serie, 'glitzer', betrag,
    'schmerzensgeld', schmerz, 'preisgeld', preisgeld, 'gutschein', gut);
end $$;

-- Orden abholen: Der Server zählt nach, ob die Aufgabe erfüllt ist
create or replace function public.kawaii_orden(p_id text default null) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare r public.kawaii_schatz := public.kawaii_zeile(); z jsonb := public.kawaii_zaehler(r); b public.kawaii_belohnungen; ids jsonb;
begin
  if p_id is null then -- alles auf einmal, was gerade geschafft ist
    select jsonb_agg(x.id order by x.teile, x.id) into ids from public.kawaii_belohnungen x
     where x.s = 'orden' and not (r.besitz ? x.id) and coalesce((z->>x.aufgabe)::bigint, 0) >= x.teile;
    if ids is null then raise exception 'Gerade ist kein Orden zu verleihen.'; end if;
  else
    select * into b from public.kawaii_belohnungen where id = p_id and s = 'orden';
    if b.id is null then raise exception 'Diesen Orden gibt es nicht.'; end if;
    if r.besitz ? p_id then raise exception 'Diesen Orden hast du schon.'; end if;
    if coalesce((z->>b.aufgabe)::bigint, 0) < b.teile then raise exception 'Die Aufgabe ist noch nicht erfüllt.'; end if;
    ids := jsonb_build_array(p_id);
  end if;
  r.besitz := r.besitz || (select jsonb_object_agg(e.v, 1) from jsonb_array_elements_text(ids) e(v));
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r), 'ids', ids);
end $$;

-- Wem fehlt ein Geschenk noch? Nur Mitglieder sehen die Liste der Kanzlei.
create or replace function public.kawaii_empfaenger(p_id text) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.ist_mitglied() then coalesce(jsonb_agg(jsonb_build_object('user', p.user_id,
      'hat', coalesce(s.besitz ? p_id, false) or exists (select 1 from public.kawaii_post x where x.an = p.user_id and x.id = p_id and x.geoeffnet is null))), '[]'::jsonb)
    else '[]'::jsonb end
  from public.profiles p left join public.kawaii_schatz s on s.user_id = p.user_id
  where p.user_id <> auth.uid() and coalesce(p.status, 'Aktiv') <> 'Ausgeschieden'
$$;

-- Ein gefundenes Geschenk weitergeben (p_an = null: Nigel sucht jemanden aus, am liebsten wen, dem es noch fehlt).
-- 60 ✦ Dankeschön; nach jedem dritten Geschenk revanchiert sich Nigel mit einem Päckchen.
create or replace function public.kawaii_verschenken(p_id text, p_an uuid default null, p_gruss integer default 0) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  n integer := coalesce((r.geschenke->>p_id)::int, 0); an uuid; mitglied boolean := public.ist_mitglied(); zurueck text; anzahl integer;
begin
  if n < 1 then raise exception 'Dieses Geschenk hast du nicht (mehr).'; end if;
  if p_an is not null then
    if not mitglied or p_an = r.user_id or not exists (select 1 from public.profiles p where p.user_id = p_an and coalesce(p.status, 'Aktiv') <> 'Ausgeschieden') then
      raise exception 'Dieser Person kannst du nichts schenken.';
    end if;
    an := p_an;
  else
    select p.user_id into an from public.profiles p left join public.kawaii_schatz s on s.user_id = p.user_id
     where p.user_id <> r.user_id and coalesce(p.status, 'Aktiv') <> 'Ausgeschieden'
     order by s.user_id is null, coalesce(s.besitz ? p_id, false), random() limit 1;
  end if;
  r.geschenke := case when n = 1 then r.geschenke - p_id else r.geschenke || jsonb_build_object(p_id, n - 1) end;
  r.glitzer := r.glitzer + 60;
  r.stats := public.kawaii_stat(public.kawaii_stat(r.stats, 'verdient', 60), 'verschenkt', 1);
  if an is not null then
    insert into public.kawaii_post (an, art, id, von, gruss) values (an, 'geschenk', p_id, r.user_id, greatest(0, least(30, coalesce(p_gruss, 0))));
  end if;
  anzahl := (r.stats->>'verschenkt')::int;
  if anzahl % 3 = 0 then
    select x.id into zurueck from public.kawaii_belohnungen x where x.s = 'geschenk'
     order by r.besitz ? x.id, exists (select 1 from public.kawaii_post o where o.an = r.user_id and o.id = x.id and o.geoeffnet is null), random() limit 1;
    insert into public.kawaii_post (an, art, id, von, gruss) values (r.user_id, 'geschenk', zurueck, null, 0);
  end if;
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r), 'an', case when mitglied then an end, 'niemand', an is null, 'nigel', zurueck is not null);
end $$;

-- Post öffnen: ein Geschenk (kommt in die Sammlung, 5 % schillern) oder ein Trostpreis (Glitzer)
create or replace function public.kawaii_post_oeffnen(p_nr bigint) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  p public.kawaii_post; neu boolean := false; rueck integer := 0; schiller boolean := false;
begin
  update public.kawaii_post x set geoeffnet = now() where x.nr = p_nr and x.an = r.user_id and x.geoeffnet is null returning * into p;
  if p.nr is null then raise exception 'Diese Post ist schon geöffnet.'; end if;
  if p.art = 'trost' then
    r.glitzer := r.glitzer + p.glitzer;
    r.stats := public.kawaii_stat(r.stats, 'verdient', p.glitzer);
  elsif exists (select 1 from public.kawaii_belohnungen x where x.id = p.id) then
    neu := not (r.besitz ? p.id);
    r.besitz := r.besitz || jsonb_build_object(p.id, coalesce((r.besitz->>p.id)::int, 0) + 1);
    r.stats := public.kawaii_stat(r.stats, 'bekommen', 1);
    if not neu then rueck := public.kawaii_rueck('geschenk'); r.glitzer := r.glitzer + rueck; end if;
    if not (r.schillernd ? p.id) and random() * 100 < 5 then
      schiller := true;
      r.schillernd := r.schillernd || jsonb_build_object(p.id, true);
      r.stats := public.kawaii_stat(r.stats, 'schillernd', 1);
    end if;
  end if;
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r), 'ergebnisse', jsonb_build_array(jsonb_build_object('id', p.id, 'neu', neu, 'rueck', rueck,
    'glitzer', case when p.art = 'trost' then p.glitzer else 0 end, 'schillernd', schiller, 'art', case when p.art = 'trost' then 'trost' else 'bekommen' end,
    'von', case when public.ist_mitglied() then p.von end, 'nigel', p.von is null, 'gruss', p.gruss)));
end $$;

-- Ausrüsten: nur, was man besitzt (oder was die Kanzlei gemeinsam vollendet hat, oder ein Pokal, der gerade da steht)
create or replace function public.kawaii_ausruesten(p_typ text, p_id text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare r public.kawaii_schatz := public.kawaii_zeile();
begin
  if p_typ not in ('design', 'muster', 'himmel', 'zeiger', 'fell', 'hut', 'hals', 'begleiter', 'spruch', 'effekt', 'klick', 'melodie', 'titel') then
    raise exception 'Ungültiger Typ.';
  end if;
  if coalesce(p_id, '') <> '' then
    if not exists (select 1 from public.kawaii_belohnungen x where x.id = p_id and x.typ = p_typ) or not public.kawaii_hat(r, p_id) then
      raise exception 'Das besitzt du (noch) nicht.';
    end if;
  end if;
  if coalesce(r.aus->>p_typ, '') <> coalesce(p_id, '') then
    r.aus := r.aus || jsonb_build_object(p_typ, coalesce(p_id, ''));
    r.aus_seit := r.aus_seit || jsonb_build_object(p_typ, public.kawaii_heute());
  end if;
  perform public.kawaii_speichern(r);
  return jsonb_build_object('zustand', public.kawaii_json(r));
end $$;

-- Nebenbei verdienen (wie Update 32, dazu neue Sticker im Stickeralbum und alle Box-Freunde)
create or replace function public.kawaii_verdienen(p_art text, p_detail text default '') returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  r public.kawaii_schatz := public.kawaii_zeile();
  h date := public.kawaii_heute();
  betrag integer; abstand interval; letzte timestamptz;
  sticker_ok text[] := array['hallo','kuscheln','nomnom','pssst','karussell','schwindelig','bff','hohoho','nachteule','piepi','tofu','enten','schnecki','flausch','glueck','herzjaeger','herzkoenig','zauberwort','gerufen','parade','geheimcode','logo','konfetti','kaching','flink','erstebox','boxsammler','mythfund','jackpot','glueckstag','sammler',
    'steckbrief','scherben','autsch','schluepf','teestunde','teemeister','teamgeist','einzelstueck','funkel','geduld','qualwahl','albumvoll',
    'wichtel','pokalheld','verwandelt','ordentlich','tauschrausch'];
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
    if p_art = 'freund_selten' and not exists (select 1 from jsonb_object_keys((public.kawaii_json(r))->'besitz') k where k like 'fr-%') then betrag := 0; end if;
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

-- ---------- Rechte ----------
do $$
declare f text;
begin
  foreach f in array array['kawaii_zustand()', 'kawaii_willkommen()', 'kawaii_tagesbonus()', 'kawaii_verdienen(text, text)',
    'kawaii_box(text, integer, boolean, text)', 'kawaii_waehlen(text)', 'kawaii_kapsel()', 'kawaii_brauen(text, text)',
    'kawaii_album(text)', 'kawaii_ausruesten(text, text)', 'kawaii_orden(text)', 'kawaii_empfaenger(text)',
    'kawaii_verschenken(text, uuid, integer)', 'kawaii_post_oeffnen(bigint)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['kawaii_json(public.kawaii_schatz)', 'kawaii_speichern(public.kawaii_schatz)', 'kawaii_wuerfeln(jsonb)',
    'kawaii_rang(text)', 'kawaii_rueck(text)', 'kawaii_gross(text)', 'kawaii_unterwegs(jsonb, timestamp)', 'kawaii_album_stand(jsonb, text)',
    'kawaii_zu_haben(public.kawaii_belohnungen, uuid)', 'kawaii_ziehen(public.kawaii_schatz, text, text, jsonb, text[], boolean)', 'kawaii_unikate_freigeben()',
    'kawaii_zaehler(public.kawaii_schatz)', 'kawaii_hat(public.kawaii_schatz, text)', 'kawaii_fund(uuid, jsonb, text, numeric, text, text[], boolean)'] loop
    execute format('revoke execute on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;
