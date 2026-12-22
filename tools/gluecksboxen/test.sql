-- Glücksboxen Update 36: alle Regeln (nur lokal, siehe test.sh)
\set ON_ERROR_STOP 1
\set A '''aaaaaaaa-0000-0000-0000-000000000001'''
\set B '''aaaaaaaa-0000-0000-0000-000000000002'''
create or replace function t.reich(p uuid, n bigint) returns void language sql security definer as $$ update public.kawaii_schatz set glitzer = n where user_id = p $$;
create or replace function t.fund(p uuid, p_id text, p_schiller numeric default 0) returns jsonb language sql security definer as $$ select public.kawaii_fund(p, '{"selten":1}', null, p_schiller, p_id) $$;
create or replace function t.zeile(p uuid) returns public.kawaii_schatz language sql security definer as $$ select * from public.kawaii_schatz where user_id = p $$;
create or replace function t.setz(p uuid, sql text) returns void language plpgsql security definer as $$ begin execute 'update public.kawaii_schatz set ' || sql || ' where user_id = ' || quote_literal(p); end $$;
create or replace function t.rezept(n int) returns text[] language sql security definer as $$ select array[a, b, ergebnis] from public.kawaii_rezepte order by a collate "C", b collate "C" offset n limit 1 $$;
grant execute on all functions in schema t to authenticated, anon;

-- ---------- Bestand ----------
select t.ok(glitzer = 4321 and besitz = '{"st-erdbeere": 3, "de-ozean": 1, "hu-krone": 2}' and aus->>'hut' = 'hu-krone' and gutscheine->>'holz' = '2' and stats->>'boxen' = '77' and mitleid = 12, 'Spielstand von vorher unverändert') from t.zeile(:A);
select t.ok((select wert from public.kawaii_belohnungen where id = 'g-10000') = 10000 and not exists (select 1 from public.kawaii_belohnungen where typ = 'glitzer' and wert = 0), 'Glitzer-Gewinne haben wieder einen Wert');
select t.ok(not exists (select 1 from public.kawaii_boxen x, jsonb_object_keys(x.chancen) k where not exists (select 1 from public.kawaii_belohnungen b where b.s = k)), 'Jeder Grad in jeder Box hat Stücke');

set role authenticated;
select t.als(:A);
select t.ok((public.kawaii_zustand())->>'regeln' = '36', 'Zustand nennt Regeln 36');
select t.fehler('select * from public.kawaii_rezepte', 'permission denied');
select t.fehler('update public.kawaii_schatz set glitzer = 1', 'permission denied');
select t.fehler('insert into public.kawaii_unikate values (''st-diamant'', auth.uid())', 'permission denied');
select t.fehler('update public.kawaii_kanzleischatz set stand = 99', 'permission denied');
select t.fehler('select public.kawaii_fund(auth.uid(), ''{"mythisch":1}'')', 'permission denied');
select t.fehler('select public.kawaii_ziehen(null, ''mythisch'')', 'permission denied');
select t.ok((select count(*) > 0 from public.kawaii_boxen), 'Boxen und Chancen sind für alle lesbar');
set role anon; select t.fehler('select public.kawaii_box(''holz'', 1)', 'permission denied'); set role authenticated;

-- ---------- Boxen ----------
select t.fehler('select public.kawaii_box(''quatsch'', 1)', 'Unbekannte Box');
select t.fehler('select public.kawaii_box(''holz'', 3)', 'Ungültige Anzahl');
select t.fehler('select public.kawaii_box(''kosmos'', 1)', 'Nicht genug Glitzer');
select t.fehler('select public.kawaii_box(''thema'', 1)', 'Album auswählen');
select t.fehler('select public.kawaii_box(''thema'', 1, false, ''vitrine'')', 'Album auswählen');
select t.fehler('select public.kawaii_box(''kapsel'', 1)', 'vergraben');
select t.fehler('select public.kawaii_box(''sterne'', 1, true)', 'Kein Gutschein');
select t.ok(jsonb_array_length(public.kawaii_box('holz', 1, true)->'ergebnisse') = 1 and (t.zeile(auth.uid())).gutscheine->>'holz' = '1', 'Gutschein eingelöst');
select t.reich(auth.uid(), 10000000);
-- alter Aufruf ohne p_thema (Website vor dem Update) klappt weiter
select t.ok(jsonb_array_length(public.kawaii_box(p_box => 'mythos', p_anzahl => 5, p_gratis => false)->'ergebnisse') = 5, 'Fünferpack, alter Aufruf mit drei Angaben');
select t.ok((t.zeile(auth.uid())).stats->>'ausgegeben' = '6750', 'Fünferpack kostet 10 % weniger');
do $$
declare d jsonb; e jsonb; x record; n int; falsch int := 0; g text;
begin
  for x in select * from public.kawaii_boxen where regel in ('', 'gleich', 'thema') order by id loop
    for i in 1..25 loop
      perform t.reich(auth.uid(), 10000000);
      d := public.kawaii_box(x.id, 5, false, case when x.regel = 'thema' then 'kueche' end);
      for e in select * from jsonb_array_elements(d->'ergebnisse') loop
        select s into g from public.kawaii_belohnungen where id = e->>'id';
        if g is null or g = 'gebraut' then raise exception 'FEHLGESCHLAGEN: % liefert %', x.id, e; end if;
        if x.regel = 'thema' and (select thema from public.kawaii_belohnungen where id = e->>'id') <> 'kueche' then raise exception 'FEHLGESCHLAGEN: Themenkiste liefert %', e; end if;
        if x.id = 'kosmos' and g not in ('legendaer', 'mythisch', 'unikat') then falsch := falsch + 1; end if;
        if x.id = 'mythos' and g in ('gewoehnlich', 'ungewoehnlich', 'selten') then falsch := falsch + 1; end if;
        if x.id = 'sterne' and g in ('gewoehnlich', 'ungewoehnlich', 'verflucht') then falsch := falsch + 1; end if;
      end loop;
    end loop;
  end loop;
  if falsch > 0 then raise exception 'FEHLGESCHLAGEN: % Funde unter der Garantie', falsch; end if;
  raise notice 'ok  1500 Funde aus allen Boxen: Garantien, Themenkiste, nie Gebrautes';
end $$;

-- ---------- Glücksgarantie ----------
do $$ declare e jsonb; begin
  perform t.setz(auth.uid(), 'mitleid = 39, glitzer = 100000');
  e := public.kawaii_box('holz', 1)->'ergebnisse'->0;
  if (select s from public.kawaii_belohnungen where id = e->>'id') not in ('legendaer', 'mythisch') or (t.zeile(auth.uid())).mitleid <> 0 then raise exception 'FEHLGESCHLAGEN: Glücksgarantie %', e; end if;
  raise notice 'ok  Glücksgarantie nach 40 Boxen, danach wieder bei 0';
end $$;

-- ---------- Glitzer, Doppelte ----------
select t.als(:B);
select public.kawaii_zustand() \g /dev/null
select t.setz(auth.uid(), 'glitzer = 0, willkommen = true');
select t.ok((t.fund(auth.uid(), 'g-2000'))->>'glitzer' = '2000' and (t.zeile(auth.uid())).glitzer = 2000, 'Glitzerberg zahlt 2000 aus');
select t.ok((t.fund(auth.uid(), 'st-kaffee'))->>'neu' = 'true', 'Erster Fund ist neu');
select t.ok((t.fund(auth.uid(), 'st-kaffee'))->>'rueck' = '25' and (t.zeile(auth.uid())).besitz->>'st-kaffee' = '2' and (t.zeile(auth.uid())).glitzer = 2025, 'Doppelter gibt Glitzer zurück');

-- ---------- Schillernd ----------
select t.ok((t.fund(auth.uid(), 'st-kaffee', 100))->>'schillernd' = 'true' and (t.zeile(auth.uid())).schillernd ? 'st-kaffee', 'Auch ein Doppelter kann schillern');
select t.ok((t.fund(auth.uid(), 'st-kaffee', 100))->>'schillernd' = 'false', 'Schillert nur einmal');

-- ---------- Relikt ----------
do $$ declare e jsonb; z int; begin
  select teile into z from public.kawaii_belohnungen where id = 'st-krug';
  for i in 1..z - 1 loop
    e := t.fund(auth.uid(), 'st-krug', 100);
    if e->>'art' <> 'scherbe' or (e->>'stand')::int <> i or (e->>'ziel')::int <> z or e->>'neu' <> 'false' or e->>'schillernd' <> 'false' then raise exception 'FEHLGESCHLAGEN: Scherbe % %', i, e; end if;
    if (t.zeile(auth.uid())).besitz ? 'st-krug' then raise exception 'FEHLGESCHLAGEN: Relikt zu früh ganz'; end if;
  end loop;
  e := t.fund(auth.uid(), 'st-krug');
  if e->>'art' <> 'ganz' or e->>'neu' <> 'true' or not (t.zeile(auth.uid())).besitz ? 'st-krug' or (t.zeile(auth.uid())).scherben ? 'st-krug' then raise exception 'FEHLGESCHLAGEN: Relikt ganz %', e; end if;
  e := t.fund(auth.uid(), 'st-krug');
  if e->>'rueck' <> '120' then raise exception 'FEHLGESCHLAGEN: Relikt doppelt %', e; end if;
  raise notice 'ok  Relikt: % Scherben, dann ganz, danach 120 zurück', z;
end $$;

-- ---------- Lebendig ----------
do $$ declare e jsonb; r public.kawaii_schatz; begin
  e := t.fund(auth.uid(), 'be-klausel');
  if e->>'art' <> 'ei' then raise exception 'FEHLGESCHLAGEN: Ei %', e; end if;
  perform t.fund(auth.uid(), 'st-kaffee'); r := t.zeile(auth.uid());
  if r.wachstum->>'be-klausel' <> '1' then raise exception 'FEHLGESCHLAGEN: Wachstum %', r.wachstum; end if;
  perform public.kawaii_ausruesten('begleiter', 'be-klausel');
  perform t.fund(auth.uid(), 'st-kaffee'); r := t.zeile(auth.uid());
  if r.wachstum->>'be-klausel' <> '4' then raise exception 'FEHLGESCHLAGEN: Begleiter wächst dreifach %', r.wachstum; end if;
  e := t.fund(auth.uid(), 'be-klausel'); -- 4 + 3 (Box) + 15 (Futter)
  if e->>'art' <> 'futter' or e->>'stand' <> '22' then raise exception 'FEHLGESCHLAGEN: Futter %', e; end if;
  perform t.setz(auth.uid(), $q$wachstum = '{"be-klausel": 99}'$q$);
  perform t.fund(auth.uid(), 'st-kaffee'); r := t.zeile(auth.uid());
  if r.wachstum->>'be-klausel' <> '100' then raise exception 'FEHLGESCHLAGEN: höchstens 100'; end if;
  e := t.fund(auth.uid(), 'be-klausel');
  if e->>'rueck' <> '150' then raise exception 'FEHLGESCHLAGEN: ausgewachsen gibt Glitzer %', e; end if;
  raise notice 'ok  Lebendig: Ei, Wachstum 1/3, Futter +15, höchstens 100, dann Glitzer';
end $$;

-- ---------- Verflucht ----------
select t.setz(auth.uid(), $q$besitz = besitz || '{"ti-passwort":1,"de-senf":1,"hu-aluhut":1,"fe-ungewaschen":1,"kl-pupskissen":1,"me-warteschleife":1}', bonus_tag = null, bonus_serie = 0, glitzer = 0$q$);
select public.kawaii_ausruesten('titel', 'ti-passwort'), public.kawaii_ausruesten('design', 'de-senf') \g /dev/null
select t.ok((public.kawaii_tagesbonus())->>'schmerzensgeld' = '0', 'Heute erst angezogen: noch kein Schmerzensgeld');
select t.fehler('select public.kawaii_tagesbonus()', 'heute schon');
select t.setz(auth.uid(), 'bonus_tag = public.kawaii_heute() - 1, aus_seit = jsonb_build_object(''titel'', public.kawaii_heute() - 1, ''design'', public.kawaii_heute() - 5), glitzer = 0');
select t.ok(d->>'schmerzensgeld' = '60' and d->>'glitzer' = '80' and (d->'zustand'->>'glitzer')::int = 140, 'Zwei verfluchte Teile seit gestern: 60 Schmerzensgeld') from (select public.kawaii_tagesbonus() d) x;
do $$ begin
  perform public.kawaii_ausruesten('hut', 'hu-aluhut'), public.kawaii_ausruesten('fell', 'fe-ungewaschen'), public.kawaii_ausruesten('klick', 'kl-pupskissen'), public.kawaii_ausruesten('melodie', 'me-warteschleife');
  perform t.setz(auth.uid(), $q$bonus_tag = public.kawaii_heute() - 1, aus_seit = (select jsonb_object_agg(k, public.kawaii_heute() - 2) from unnest(array['titel','design','hut','fell','klick','melodie']) k)$q$);
end $$;
select t.ok((public.kawaii_tagesbonus())->>'schmerzensgeld' = '150', 'Höchstens fünf Teile zählen');
select public.kawaii_ausruesten('titel', '') \g /dev/null
select t.ok(coalesce((t.zeile(auth.uid())).aus->>'titel', '') = '', 'Ablegen klappt');
select t.fehler('select public.kawaii_ausruesten(''titel'', ''ti-legende'')', 'besitzt du');
select t.fehler('select public.kawaii_ausruesten(''sticker'', ''st-kaffee'')', 'Ungültiger Typ');
select t.fehler('select public.kawaii_ausruesten(''titel'', ''st-kaffee'')', 'besitzt du');
-- Wochenbonus: jede Woche eine andere Box
do $$ declare d jsonb; g text[] := '{}'; begin
  for w in 1..7 loop
    perform t.setz(auth.uid(), format('bonus_tag = public.kawaii_heute() - 1, bonus_serie = %s', w * 7 - 1));
    d := public.kawaii_tagesbonus();
    if d->>'tag' <> '7' then raise exception 'FEHLGESCHLAGEN: Tag 7 %', d; end if;
    g := g || (d->>'gutschein');
  end loop;
  if (select count(distinct x) from unnest(g) x) <> 7 or exists (select 1 from unnest(g) x where x not in (select id from public.kawaii_boxen)) then raise exception 'FEHLGESCHLAGEN: Gutscheine %', g; end if;
  raise notice 'ok  Wochenbonus: %', array_to_string(g, ', ');
end $$;

-- ---------- Gebraut ----------
do $$ declare z text[] := t.rezept(0); y text[] := t.rezept(1); d jsonb; begin
  perform t.setz(auth.uid(), $q$besitz = besitz || '{"st-keks":1}', glitzer = 1000$q$);
  begin perform public.kawaii_brauen(z[1], z[2]); raise exception 'FEHLGESCHLAGEN: ohne Zutaten'; exception when others then if sqlerrm not like 'Zutaten sind Sticker%' then raise; end if; end;
  perform t.setz(auth.uid(), format('besitz = besitz || %L', jsonb_build_object(z[1], 1, z[2], 1, y[1], 1, y[2], 1)));
  begin perform public.kawaii_brauen(z[1], z[1]); raise exception 'FEHLGESCHLAGEN: gleiche Zutaten'; exception when others then if sqlerrm not like '%zwei verschiedene%' then raise; end if; end;
  begin perform public.kawaii_brauen('st-kaffee', 'de-senf'); raise exception 'FEHLGESCHLAGEN: Design als Zutat'; exception when others then if sqlerrm not like 'Zutaten sind Sticker%' then raise; end if; end;
  d := public.kawaii_brauen(z[2], z[1]); -- Reihenfolge egal
  if d->>'neu' <> 'true' or d->>'id' <> z[3] or not (t.zeile(auth.uid())).besitz ? z[3] or (d->'zustand'->>'glitzer')::int <> 975 or not (d->'zustand'->'rezepte') ? z[3] then raise exception 'FEHLGESCHLAGEN: Brauen %', d; end if;
  d := public.kawaii_brauen(z[1], z[2]);
  if d->>'bekannt' <> 'true' or (d->'zustand'->>'glitzer')::int <> 975 then raise exception 'FEHLGESCHLAGEN: Bekanntes Rezept kostet nichts %', d; end if;
  perform t.setz(auth.uid(), 'glitzer = 10');
  begin perform public.kawaii_brauen(y[1], y[2]); raise exception 'FEHLGESCHLAGEN: ohne Glitzer'; exception when others then if sqlerrm not like '%25 Glitzer%' then raise; end if; end;
  raise notice 'ok  Teekessel: Zutaten, Reihenfolge, Kosten, bekanntes Rezept';
end $$;
reset role;
do $$ declare u uuid := 'cccccccc-0000-0000-0000-000000000012'; d jsonb; a text; b text; n text[]; k0 text; k1 text; begin
  -- alle Zutaten besitzen, dann jedes Rezept brauen
  update public.kawaii_schatz set glitzer = 100000, besitz = (select jsonb_object_agg(id, 1) from public.kawaii_belohnungen where typ = 'sticker' and s <> 'gebraut') where user_id = u;
  perform t.als(u);
  select x.id into k0 from public.kawaii_belohnungen x where x.typ = 'sticker' and x.s <> 'gebraut' and not exists (select 1 from public.kawaii_rezepte r where x.id in (r.a, r.b)) order by id limit 1;
  select x.id into k1 from public.kawaii_belohnungen x where x.typ = 'sticker' and x.s <> 'gebraut' and x.id <> k0 and not exists (select 1 from public.kawaii_rezepte r where x.id in (r.a, r.b)) order by id limit 1;
  if (public.kawaii_brauen(k0, k1))->>'waerme' <> '0' then raise exception 'FEHLGESCHLAGEN: kalt'; end if;
  if (public.kawaii_brauen(k0, 'st-kaffee'))->>'waerme' <> '1' then raise exception 'FEHLGESCHLAGEN: lauwarm'; end if;
  if (public.kawaii_brauen('st-wal', 'st-kaffee'))->>'waerme' <> '2' then raise exception 'FEHLGESCHLAGEN: warm'; end if;
  for a, b in select r.a, r.b from public.kawaii_rezepte r loop perform public.kawaii_brauen(a, b); end loop;
  if exists (select 1 from public.kawaii_belohnungen x where x.s = 'gebraut' and not (select besitz ? x.id from public.kawaii_schatz where user_id = u)) then raise exception 'FEHLGESCHLAGEN: nicht alles braubar'; end if;
  if (public.kawaii_brauen('st-wal', 'st-kaffee'))->>'waerme' <> '0' then raise exception 'FEHLGESCHLAGEN: alles gebraut, also kalt'; end if;
  raise notice 'ok  Teekessel: kalt, lauwarm, warm – und alle Rezepte lassen sich brauen';
end $$;

-- ---------- Kanzleischatz ----------
do $$ declare e jsonb; ziel int; u uuid; i int := 0; begin
  select k.ziel into ziel from public.kawaii_kanzleischatz k where id = 'st-teamfoto';
  update public.kawaii_kanzleischatz set stand = 0, fertig = null where id = 'st-teamfoto'; delete from public.kawaii_kanzlei_beitraege where id = 'st-teamfoto';
  while i < ziel loop
    i := i + 1; u := case when i % 2 = 0 then 'aaaaaaaa-0000-0000-0000-000000000001'::uuid else 'aaaaaaaa-0000-0000-0000-000000000002'::uuid end;
    e := public.kawaii_fund(u, '{"kanzlei":1}', null, 0, 'st-teamfoto');
    if e->>'glitzer' <> '40' or (e->>'stand')::int <> i or e->>'art' <> (case when i = ziel then 'vollendet' else 'baustein' end) then raise exception 'FEHLGESCHLAGEN: Baustein % %', i, e; end if;
  end loop;
  if (select besitz ? 'st-teamfoto' from public.kawaii_schatz where user_id = u) then raise exception 'FEHLGESCHLAGEN: gehört niemandem allein'; end if;
  perform t.als('cccccccc-0000-0000-0000-000000000003');
  if not ((public.kawaii_zustand())->'besitz' ? 'st-teamfoto') then raise exception 'FEHLGESCHLAGEN: Unbeteiligte haben es auch'; end if;
  if jsonb_array_length((public.kawaii_zustand())->'kanzlei'->'st-teamfoto'->'helfer') <> 2 then raise exception 'FEHLGESCHLAGEN: Helferliste'; end if;
  if (select count(*) from public.kawaii_belohnungen b where b.s = 'kanzlei' and public.kawaii_zu_haben(b, auth.uid())) <> 3 then raise exception 'FEHLGESCHLAGEN: immer drei Projekte'; end if;
  raise notice 'ok  Kanzleischatz: gemeinsam gefüllt, dann haben ihn alle; immer drei Projekte offen';
end $$;
set role authenticated;
select t.ok((public.kawaii_ausruesten('effekt', '')) is not null, 'Ausrüsten ohne Auswahl');
select t.fehler('select public.kawaii_ausruesten(''titel'', ''ti-teamgeist'')', 'besitzt du');
reset role;
update public.kawaii_kanzleischatz set fertig = now(), stand = ziel where id = 'ti-teamgeist';
set role authenticated;
select t.ok((public.kawaii_ausruesten('titel', 'ti-teamgeist'))->'zustand'->'aus'->>'titel' = 'ti-teamgeist', 'Fertigen Kanzleischatz darf jede*r tragen');
reset role;
update public.kawaii_kanzleischatz set fertig = null, stand = 0 where id = 'ti-teamgeist';

-- ---------- Unikate ----------
do $$ declare e jsonb; u uuid := 'cccccccc-0000-0000-0000-000000000004'; n text; begin
  delete from public.kawaii_unikate; update public.kawaii_schatz set besitz = '{}' where user_id = u;
  for n in select id from public.kawaii_belohnungen where s = 'unikat' order by id desc limit 3 loop
    e := public.kawaii_fund(u, '{"unikat":1}', null, 100, n);
    if e->>'art' <> 'unikat' or e->>'schillernd' <> 'false' then raise exception 'FEHLGESCHLAGEN: Unikat %', e; end if;
  end loop;
  for i in 1..15 loop e := public.kawaii_fund(u, '{"unikat":1}');
    if (select s from public.kawaii_belohnungen where id = e->>'id') <> 'mythisch' then raise exception 'FEHLGESCHLAGEN: höchstens drei Unikate, dann Mythisch: %', e; end if; end loop;
  e := public.kawaii_fund('cccccccc-0000-0000-0000-000000000005', '{"unikat":1}', null, 0, n);
  if (select count(*) from public.kawaii_unikate where id = n) <> 1 then raise exception 'FEHLGESCHLAGEN: doppelt vergeben'; end if;
  -- ausgeschiedenes Mitglied gibt zurück
  perform set_config('request.jwt.claims', '', false);
  update public.kawaii_schatz set aus = jsonb_build_object('titel', n) where user_id = u;
  update public.profiles set status = 'Ausgeschieden' where user_id = u;
  perform public.kawaii_unikate_freigeben();
  if exists (select 1 from public.kawaii_unikate where user_id = u) or exists (select 1 from public.kawaii_schatz s, public.kawaii_belohnungen b where s.user_id = u and b.s = 'unikat' and s.besitz ? b.id) or (select aus->>'titel' from public.kawaii_schatz where user_id = u) <> '' then raise exception 'FEHLGESCHLAGEN: Rückgabe'; end if;
  update public.profiles set status = 'Aktiv' where user_id = u;
  delete from public.kawaii_unikate;
  raise notice 'ok  Unikat: einmalig, höchstens drei je Account, kommt bei Ausscheiden zurück';
end $$;

-- ---------- Qual der Wahl ----------
set role authenticated;
select t.als('cccccccc-0000-0000-0000-000000000006');
do $$ declare d jsonb; w jsonb; begin
  d := public.kawaii_box('wahl', 5); w := d->'wahl';
  if jsonb_array_length(w) <> 3 or (select count(distinct x) from jsonb_array_elements_text(w) x) <> 3 or (d->'zustand'->>'glitzer')::int <> 999200 then raise exception 'FEHLGESCHLAGEN: Wahl %', d; end if;
  begin perform public.kawaii_box('wahl', 1); raise exception 'FEHLGESCHLAGEN: zweite Wahl'; exception when others then if sqlerrm not like '%noch eine Wahl offen%' then raise; end if; end;
  begin perform public.kawaii_waehlen('ti-legende'); raise exception 'FEHLGESCHLAGEN: fremdes Stück'; exception when others then if sqlerrm not like '%nicht zur Wahl%' then raise; end if; end;
  d := public.kawaii_waehlen(w->>1);
  if d->'ergebnisse'->0->>'id' <> w->>1 or jsonb_typeof(d->'zustand'->'wahl') <> 'null' then raise exception 'FEHLGESCHLAGEN: gewählt %', d; end if;
  begin perform public.kawaii_waehlen(w->>0); raise exception 'FEHLGESCHLAGEN: zweimal wählen'; exception when others then if sqlerrm not like '%nicht zur Wahl%' then raise; end if; end;
  raise notice 'ok  Qual der Wahl: drei verschiedene, eins behalten, kein zweites';
end $$;

-- ---------- Zeitkapsel ----------
do $$ declare d jsonb; w record; begin
  d := public.kawaii_kapsel();
  if d->>'vergraben' <> 'true' or d->'zustand'->>'kapsel' is null then raise exception 'FEHLGESCHLAGEN: vergraben %', d; end if;
  begin perform public.kawaii_kapsel(); raise exception 'FEHLGESCHLAGEN: zu früh'; exception when others then if sqlerrm not like '%mindestens einen Tag%' then raise; end if; end;
  for w in select * from (values (1.1, 1, ''), (3.1, 3, ''), (7.5, 5, 'legendaer'), (30, 7, 'mythisch')) v(tage, n, s) loop
    perform t.setz(auth.uid(), format('kapsel = now() - interval ''%s days'', mitleid = 0', w.tage));
    d := public.kawaii_kapsel();
    if jsonb_array_length(d->'ergebnisse') <> w.n or jsonb_typeof(d->'zustand'->'kapsel') <> 'null' then raise exception 'FEHLGESCHLAGEN: Kapsel nach % Tagen %', w.tage, d; end if;
    if w.s <> '' and (select s from public.kawaii_belohnungen where id = d->'ergebnisse'->0->>'id') <> w.s then raise exception 'FEHLGESCHLAGEN: Garantie nach % Tagen', w.tage; end if;
  end loop;
  raise notice 'ok  Zeitkapsel: 1/3/5/7 Funde, Legendär ab 7, Mythisch ab 14 Tagen';
end $$;

-- ---------- Alben ----------
reset role;
do $$ declare u uuid := 'cccccccc-0000-0000-0000-000000000007'; d jsonb; begin
  perform t.als(u);
  update public.kawaii_schatz set glitzer = 0, besitz = '{}' where user_id = u;
  begin perform public.kawaii_album('kueche'); raise exception 'FEHLGESCHLAGEN: leeres Album'; exception when others then if sqlerrm not like '%nichts abzuholen%' then raise; end if; end;
  update public.kawaii_schatz set besitz = (select jsonb_object_agg(id, 1) from (select id, row_number() over () n, count(*) over () c from public.kawaii_belohnungen where thema = 'kueche') x where n <= ceil(c * 0.5)) where user_id = u;
  d := public.kawaii_album('kueche');
  if d->>'glitzer' <> '350' or d->>'stufe' <> '2' then raise exception 'FEHLGESCHLAGEN: 50 %% %', d; end if;
  begin perform public.kawaii_album('kueche'); raise exception 'FEHLGESCHLAGEN: zweimal'; exception when others then if sqlerrm not like '%nichts abzuholen%' then raise; end if; end;
  update public.kawaii_schatz set besitz = (select jsonb_object_agg(id, 1) from public.kawaii_belohnungen where thema = 'kueche') where user_id = u;
  d := public.kawaii_album('kueche');
  if d->>'glitzer' <> '2000' or d->>'gutschein' <> 'kosmos' or d->'zustand'->'gutscheine'->>'kosmos' <> '1' then raise exception 'FEHLGESCHLAGEN: 100 %% %', d; end if;
  begin perform public.kawaii_album('vitrine'); raise exception 'FEHLGESCHLAGEN: Vitrine'; exception when others then if sqlerrm not like '%nichts abzuholen%' then raise; end if; end;
  raise notice 'ok  Alben: Stufen, nur einmal, Kosmos-Truhe bei 100 %%';
end $$;

-- ---------- Nebenbei verdienen ----------
set role authenticated;
select t.als('cccccccc-0000-0000-0000-000000000008');
select t.ok((public.kawaii_verdienen('sticker', 'teestunde'))->>'betrag' = '40' and (public.kawaii_verdienen('sticker', 'teestunde'))->>'betrag' = '0', 'Neuer Album-Sticker zahlt einmal 40');
select t.ok((public.kawaii_verdienen('sticker', 'gibtsnicht'))->>'betrag' = '0', 'Unbekannter Sticker zahlt nichts');
select t.fehler('select public.kawaii_verdienen(''quatsch'')', 'Unbekannte Art');
select t.ok((public.kawaii_verdienen('freund_selten'))->>'betrag' = '0', 'Seltener Freund nur, wenn man einen hat');
reset role;
-- ausgeschiedene und fremde Accounts sehen keine Namen
select set_config('request.jwt.claims', '', false);
select t.konto('dddddddd-0000-0000-0000-000000000001', 'Weg');
update public.profiles set status = 'Ausgeschieden' where user_id = 'dddddddd-0000-0000-0000-000000000001';
set role authenticated;
select t.als('dddddddd-0000-0000-0000-000000000001');
select t.ok(jsonb_array_length((public.kawaii_zustand())->'kanzlei'->'st-teamfoto'->'helfer') = 0, 'Ohne Mitgliedschaft keine Namen der Helfenden');
reset role;
\echo ALLE TESTS BESTANDEN
