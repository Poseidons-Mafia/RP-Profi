-- Szenario-Test für supabase-update-22.sql (Portal der Staatsanwaltschaft)
-- Läuft nach 30-portal-anliegen.sql in derselben Test-Datenbank – nur lokal, siehe run.sh
\set ON_ERROR_STOP 1
\set QUIET 1
reset role;
select set_config('request.jwt.claims', '{}', false);

-- Ausgangslage: ein Rang ohne StA-Recht (nach Update 22 angelegt), ein Beweismittel, ein Mandantengespräch
insert into public.raenge (name, berechtigungen, sortierung) values ('Ohne StA', '["akten_schreiben", "termine_schreiben"]', 99);
select t.legacy('cccccccc-0000-0000-0000-00000000000c', 'ohne@wiwang.de', 'pw-ohne-sta', 'Otto Ohne', 'Ohne StA');
insert into public.beweise (id, akte_id, titel, link) values
  ('ffffffff-0000-0000-0000-000000000001', 'eeeeeeee-0000-0000-0000-00000000000a', 'Dashcam', 'https://example.com/dash.png'),
  ('ffffffff-0000-0000-0000-000000000002', 'eeeeeeee-0000-0000-0000-00000000000b', 'Fremdes Foto', null);
insert into public.termine (akte_id, titel, art, beginn) values
  ('eeeeeeee-0000-0000-0000-00000000000a', 'Gespräch mit Tony', 'Mandantengespräch', now() + interval '1 day');
update public.akten set status = 'Offen', ergebnis = null where id = 'eeeeeeee-0000-0000-0000-00000000000a';
delete from public.benachrichtigungen;
create temp table m1 as select user_id from public.charaktere where name = 'Tony Montana' and art = 'mandant';
grant select on m1 to authenticated;
set role authenticated;

\echo '--- Rechte nach Update 22'
select t.als('bbbbbbbb-0000-0000-0000-000000000002');
select t.ok(public.hat_recht('sta_schreiben') and public.hat_recht('sta_lesen'), 'Partner darf StA bearbeiten (vom Akten-Recht übernommen)');
select t.als('cccccccc-0000-0000-0000-00000000000c');
select t.ok(not public.hat_recht('sta_lesen'), 'Rang ohne StA-Recht');
select t.fehler($$select public.sta_akte_freigeben('eeeeeeee-0000-0000-0000-00000000000a', true)$$, 'Keine Berechtigung');
select t.fehler($$select public.sta_zugang_anlegen('sta@lossantos.gov', 'gemeinsam-123')$$, 'Keine Berechtigung');
select t.fehler($$select public.sta_zugaenge()$$, 'Keine Berechtigung');

\echo '--- Zugang anlegen (Personal bearbeiten)'
select t.als('aaaaaaaa-0000-0000-0000-000000000001');
select t.fehler($$select public.sta_zugang_anlegen('sta@lossantos.gov', 'kurz')$$, 'mindestens 8');
select t.fehler($$select public.sta_zugang_anlegen('keine-mail', 'gemeinsam-123')$$, 'Ungültige');
create temp table sz as select public.sta_zugang_anlegen(' StA@LosSantos.gov ', 'gemeinsam-123', 'Staatsanwaltschaft Los Santos') as uid;
select t.fehler($$select public.sta_zugang_anlegen('sta@lossantos.gov', 'gemeinsam-123')$$, 'gibt es schon');
select t.ok(public.sta_zugaenge()->0->>'email' = 'sta@lossantos.gov', 'Übersicht mit E-Mail (kleingeschrieben)');
select t.ok(t.pw_ok((select uid from sz), 'gemeinsam-123'), 'Passwort gesetzt');
select t.fehler($$select public.sta_zugang_aendern('bbbbbbbb-0000-0000-0000-000000000002', 'passwort', 'uebernahme-1')$$, 'StA-Zugang nicht gefunden');
select t.als('bbbbbbbb-0000-0000-0000-000000000002');
select t.ok(public.sta_zugaenge()->0->>'email' is null and public.sta_zugaenge()->0->>'name' = 'Staatsanwaltschaft Los Santos', 'Ohne Personal-Recht: Name ja, E-Mail nein');
select t.fehler($$select public.sta_zugang_aendern((select uid from sz), 'passwort', 'uebernahme-1')$$, 'Keine Berechtigung');
reset role;
select t.ok(not exists (select 1 from public.profiles p join sz on sz.uid = p.user_id), 'StA-Konto hat kein Profil');
grant select on sz to authenticated;
set role authenticated;

\echo '--- StA: ohne Freigabe sieht sie nichts'
select t.als((select uid from sz));
select t.ok(public.mein_konto()->>'art' = 'sta' and public.mein_konto()->'sta'->>'name' = 'Staatsanwaltschaft Los Santos', 'mein_konto: Art sta');
select t.ok(jsonb_array_length(public.sta_daten()->'akten') = 0, 'noch keine Akten');
select t.ok(not public.hat_recht('akten_lesen') and not public.ist_mitglied() and not public.is_admin(), 'StA hat keine Rechte');
do $$
declare r record; n bigint; summe bigint := 0;
begin
  for r in select tablename from pg_tables where schemaname = 'public' and tablename <> 'benachrichtigungen' loop
    begin
      execute format('select count(*) from public.%I', r.tablename) into n;
      if n > 0 then raise notice 'sichtbar: % (%)', r.tablename, n; end if;
      summe := summe + n;
    exception when insufficient_privilege then null;
    end;
  end loop;
  perform t.ok(summe = 0, 'StA liest keine einzige Tabelle direkt');
end $$;
select t.fehler($$select public.portal_daten()$$, 'Kein freigeschalteter');
select t.fehler($$select public.charakter_beantragen('Staatsanwalt Bob')$$, 'Discord');
select t.fehler($$select public.sta_nachricht_senden('eeeeeeee-0000-0000-0000-00000000000a', 'Hallo')$$, 'nicht gefunden');
select t.fehler($$select public.sta_akte_freigeben('eeeeeeee-0000-0000-0000-00000000000a', true)$$, 'Keine Berechtigung');
select t.fehler($$select public.sta_zugang_aendern((select uid from sz), 'passwort', 'uebernahme-1')$$, 'Keine Berechtigung');
select t.fehler($$select public.sta_unterlage_freigeben('eeeeeeee-0000-0000-0000-00000000000a', 'x', 'Dokument', null, 'y')$$, 'Keine Berechtigung');

\echo '--- Kanzlei gibt eine Akte frei, schreibt und legt Unterlagen vor'
select t.als('bbbbbbbb-0000-0000-0000-000000000002');
select public.sta_akte_freigeben('eeeeeeee-0000-0000-0000-00000000000a', true, 'Betrugsverfahren Montana');
select t.ok((select count(*) from public.sta_akten) = 1, 'Akte freigegeben');
select public.sta_akte_freigeben('eeeeeeee-0000-0000-0000-00000000000a', true, 'Betrugsverfahren Montana');
select t.ok((select count(*) from public.sta_akten) = 1, 'doppelt freigeben ändert nichts');
select t.ok(public.sta_nachricht_senden('eeeeeeee-0000-0000-0000-00000000000a', 'Guten Tag, wir vertreten Herrn Montana.') is not null, 'Kanzlei schreibt');
select t.fehler($$select public.sta_nachricht_senden('eeeeeeee-0000-0000-0000-00000000000b', 'x')$$, 'nicht für die Staatsanwaltschaft freigegeben');
select t.fehler($$select public.sta_unterlage_freigeben('eeeeeeee-0000-0000-0000-00000000000a', 'X', 'Dokument', 'ftp://x')$$, 'http');
select t.fehler($$select public.sta_unterlage_freigeben('eeeeeeee-0000-0000-0000-00000000000a', 'X', 'Dokument', null, 'Text', null, now() - interval '1 hour')$$, 'Zukunft');
select t.fehler($$select public.sta_unterlage_freigeben('eeeeeeee-0000-0000-0000-00000000000a', 'X', 'Foto', 'https://x.de', null, null, null, 'ffffffff-0000-0000-0000-000000000002')$$, 'nicht gefunden');
select t.fehler($$select public.sta_unterlage_freigeben('eeeeeeee-0000-0000-0000-00000000000a', ' ', 'Foto', 'https://x.de')$$, 'Bezeichnung');
create temp table u_video as select public.sta_unterlage_freigeben('eeeeeeee-0000-0000-0000-00000000000a', 'Entlastungsvideo', 'Video',
  'https://example.com/geheim-video.mp4', null, 'Zeigt den Tatort', now() + interval '2 days', 'ffffffff-0000-0000-0000-000000000001') as id;
create temp table u_text as select public.sta_unterlage_freigeben('eeeeeeee-0000-0000-0000-00000000000a', 'Schriftsatz Einlassung', 'Schriftsatz',
  null, 'Sehr geehrte Damen und Herren, GEHEIMER WORTLAUT', null, null) as id;
create temp table u_alt as select public.sta_unterlage_freigeben('eeeeeeee-0000-0000-0000-00000000000a', 'Abgelaufenes Dokument', 'Dokument',
  null, 'alter Text', null, now() + interval '1 day') as id;
grant select on u_video, u_text, u_alt to authenticated;
reset role;
update public.sta_unterlagen set gueltig_bis = now() - interval '1 minute' where id = (select id from u_alt);
set role authenticated;

\echo '--- StA sieht genau die Auswahl'
select t.als((select uid from sz));
create temp table sd as select public.sta_daten() as d;
select t.ok(jsonb_array_length((select d from sd)->'akten') = 1, 'eine Akte');
select t.ok((select d from sd)->'akten'->0->>'title' = 'Betrugsverfahren Montana', 'Bezeichnung für die StA');
select t.ok((select d from sd)->'akten'->0->>'mandant' = 'Tony Montana', 'Beschuldigter sichtbar');
select t.ok((select d from sd)->'akten'->0->>'zustaendig' = 'Niklas Palermo', 'Verteidiger sichtbar');
select t.ok((select string_agg(x->>'art', ',') from jsonb_array_elements((select d from sd)->'akten'->0->'termine') x) = 'Verhandlung', 'nur Verhandlung, keine Frist/WV/Mandantengespräch');
select t.ok(jsonb_array_length((select d from sd)->'akten'->0->'vorwuerfe') = 1, 'Tatvorwürfe sichtbar');
select t.ok(jsonb_array_length((select d from sd)->'akten'->0->'nachrichten') = 1, 'Nachricht der Kanzlei');
select t.ok((select string_agg(x->>'titel', ',' order by x->>'titel') from jsonb_array_elements((select d from sd)->'akten'->0->'unterlagen') x)
            = 'Entlastungsvideo,Schriftsatz Einlassung', 'zwei Unterlagen, abgelaufene fehlt');
select t.ok((select d from sd)::text not like '%geheim-video%' and (select d from sd)::text not like '%GEHEIMER WORTLAUT%', 'Inhalt erst beim Öffnen');
select t.ok((select d from sd)::text not like '%INTERNE STRATEGIE%' and (select d from sd)::text not like '%Interne Notiz%'
            and (select d from sd)::text not like '%Geheime Aufgabe%' and (select d from sd)::text not like '%zahlt bar%'
            and (select d from sd)::text not like '%Fremde Akte%' and (select d from sd)::text not like '%Hallo Herr Montana%'
            and (select d from sd)::text not like '%Gespräch mit Tony%', 'nichts Internes');
select t.ok((select count(*) from public.benachrichtigungen where text like 'Die Kanzlei hat Ihnen die Akte % freigegeben%') = 1, 'StA: Freigabe gemeldet (einmal)');
select t.ok((select count(*) from public.benachrichtigungen where text like 'Neue Nachricht von Niklas Palermo%' and link like '#/akte/%/nachrichten') = 1, 'StA: Nachricht gemeldet');
select t.ok((select count(*) from public.benachrichtigungen where text like 'Neue Unterlage%') = 3, 'StA: Unterlagen gemeldet');

\echo '--- StA: Unterlagen öffnen (protokolliert)'
select t.ok(public.sta_unterlage_abrufen((select id from u_video), 'StA Müller')->>'link' = 'https://example.com/geheim-video.mp4', 'Link beim Öffnen');
select t.ok(public.sta_unterlage_abrufen((select id from u_video), 'StA Weber') is not null, 'zweites Öffnen');
select t.ok(public.sta_unterlage_abrufen((select id from u_text))->>'inhalt' like '%GEHEIMER WORTLAUT%', 'Text beim Öffnen');
select t.fehler($$select public.sta_unterlage_abrufen((select id from u_alt))$$, 'abgelaufen');
select t.ok((public.sta_daten()->'akten'->0->'unterlagen'->0->>'abgerufen')::boolean or (public.sta_daten()->'akten'->0->'unterlagen'->1->>'abgerufen')::boolean, 'als geöffnet markiert');

\echo '--- StA: schreiben, Vorschlag, Anfrage, Unterlage übermitteln'
select t.ok(public.sta_gelesen('eeeeeeee-0000-0000-0000-00000000000a') = 1, 'Nachricht der Kanzlei gelesen');
select t.ok(public.sta_nachricht_senden('eeeeeeee-0000-0000-0000-00000000000a', 'Wir prüfen ein Angebot.', '  StA   Müller ') is not null, 'StA schreibt');
select t.ok(public.sta_daten()->'akten'->0->'nachrichten'->1->>'verfasser' = 'StA Müller', 'Name bereinigt');
select t.ok(public.sta_nachricht_senden('eeeeeeee-0000-0000-0000-00000000000a', 'Ohne Namen.') is not null, 'ohne Namen');
select t.ok(public.sta_daten()->'akten'->0->'nachrichten'->2->>'verfasser' = 'Staatsanwaltschaft Los Santos', 'ohne Namen: Behörde');
select t.fehler($$select public.sta_nachricht_senden('eeeeeeee-0000-0000-0000-00000000000a', '   ')$$, 'Nachricht eingeben');
create temp table v1 as select public.sta_vorschlag_senden('eeeeeeee-0000-0000-0000-00000000000a', 20, 5000, 'Geständnis gegen 20 HE und 5.000 $', 'StA Müller') as id;
grant select on v1 to authenticated;
select t.fehler($$select public.sta_vorschlag_beantworten((select id from v1), 'angenommen')$$, 'Gegenseite');
select t.fehler($$select public.sta_vorschlag_senden('eeeeeeee-0000-0000-0000-00000000000a', -1, null, 'Negativ')$$, 'negativ');
select t.fehler($$select public.sta_anfrage_senden('quatsch', null, 'x y')$$, 'Unbekannte Art');
select t.fehler($$select public.sta_anfrage_senden('termin', 'eeeeeeee-0000-0000-0000-00000000000b', 'Termin bitte')$$, 'nicht gefunden');
create temp table q1 as select public.sta_anfrage_senden('termin', 'eeeeeeee-0000-0000-0000-00000000000a', 'Gespräch über eine Einigung',
  now() + interval '2 days', 'Mission Row', 'StA Müller') as id;
create temp table q2 as select public.sta_anfrage_senden('kontakt', null, 'Neue Sache gegen einen Ihrer Mandanten – bitte melden', null, null, 'StA Weber') as id;
grant select on q1, q2 to authenticated;
create temp table us as select public.sta_unterlage_uebermitteln('eeeeeeee-0000-0000-0000-00000000000a', 'Ermittlungsakte', 'Dokument',
  'https://lspd.example/akte-1', 'Bericht LSPD', 'StA Müller') as id;
grant select on us to authenticated;
select t.fehler($$select public.sta_unterlage_uebermitteln('eeeeeeee-0000-0000-0000-00000000000a', 'X', 'Dokument', 'javascript:alert(1)')$$, 'http');
select t.ok(jsonb_array_length(public.sta_daten()->'anfragen') = 2, 'StA sieht ihre Anfragen');
select t.fehler($$insert into public.sta_nachrichten (akte_id, von_sta, text) values ('eeeeeeee-0000-0000-0000-00000000000a', false, 'gefälscht')$$, 'row-level security');
select t.fehler($$select public.sta_anfrage_bearbeiten((select id from q1), 'erledigt')$$, 'Keine Berechtigung');
select t.fehler($$select public.sta_unterlage_aendern((select id from u_video), 'widerrufen')$$, 'Keine Berechtigung');

\echo '--- Kanzlei: sieht alles und antwortet'
select t.als('bbbbbbbb-0000-0000-0000-000000000002');
select t.ok((select count(*) from public.benachrichtigungen where art = 'sta' and text like 'StA Müller (StA) hat in % geschrieben%' and link like '#/akten/%/sta') = 1, 'Zuständiger: Nachricht der StA');
select t.ok((select count(*) from public.benachrichtigungen where art = 'sta' and text like '%„Entlastungsvideo“%geöffnet') = 1, 'Zuständiger: erstes Öffnen gemeldet (nur einmal)');
select t.ok((select count(*) from public.benachrichtigungen where art = 'sta' and text like '%Vorschlag: 20 HE · $5000%') = 1, 'Zuständiger: Vorschlag mit Zahlen');
select t.ok((select count(*) from public.benachrichtigungen where art = 'sta' and text like '%bittet um einen Termin%Wunsch:%') = 1, 'Terminanfrage gemeldet');
select t.ok((select count(*) from public.benachrichtigungen where art = 'sta' and text like '%bittet um Kontakt%') = 1, 'Kontaktanfrage ohne Akte an alle mit StA-Recht');
select t.ok((select count(*) from public.benachrichtigungen where art = 'sta' and text like '%Unterlage übermittelt%') = 1, 'Unterlage der StA gemeldet');
select t.ok((select count(*) from public.sta_nachrichten) = 3 and (select count(*) from public.sta_abrufe) = 3, 'Kanzlei liest Nachrichten und Abrufe');
select t.ok((select string_agg(verfasser, ',' order by zeit) from public.sta_abrufe) = 'StA Müller,StA Weber,Staatsanwaltschaft Los Santos', 'wer wann geöffnet hat');
select t.ok(public.sta_gelesen('eeeeeeee-0000-0000-0000-00000000000a') = 2, 'Kanzlei liest die StA-Nachrichten');
create temp table v2 as select public.sta_vorschlag_senden('eeeeeeee-0000-0000-0000-00000000000a', 10, null, 'Gegenvorschlag: 10 HE, Geständnis') as id;
grant select on v2 to authenticated;
select t.ok((select status from public.sta_vorschlaege where id = (select id from v1)) = 'ersetzt', 'Gegenvorschlag ersetzt den offenen');
select t.fehler($$select public.sta_vorschlag_beantworten((select id from v1), 'angenommen')$$, 'schon entschieden');
select t.fehler($$select public.sta_vorschlag_beantworten((select id from v2), 'quatsch')$$, 'Unbekannte Antwort');
-- Terminanfrage bestätigen: legt „Termin mit StA“ an
select public.sta_anfrage_bearbeiten((select id from q1), 'erledigt', 'Passt, bis Montag.', now() + interval '2 days', 'Kanzlei Wiwang');
select t.ok((select count(*) from public.termine where art = 'Termin mit StA' and akte_id = 'eeeeeeee-0000-0000-0000-00000000000a') = 1, 'Termin im Kalender');
select public.sta_anfrage_bearbeiten((select id from q2), 'angenommen');
select t.ok((select bearbeiter from public.sta_anfragen where id = (select id from q2)) = 'bbbbbbbb-0000-0000-0000-000000000002', 'übernommen');
select t.fehler($$select public.sta_anfrage_bearbeiten((select id from q2), 'weg')$$, 'Unbekannter Status');
-- Widerrufen, Befristen, StA-Unterlage übernehmen
select public.sta_unterlage_aendern((select id from u_text), 'widerrufen');
select t.fehler($$select public.sta_unterlage_aendern((select id from u_video), 'befristen', now() - interval '1 day')$$, 'Zukunft');
select public.sta_unterlage_aendern((select id from u_video), 'befristen', null);
select t.ok((select gueltig_bis from public.sta_unterlagen where id = (select id from u_video)) is null, 'jetzt unbefristet');
select t.fehler($$select public.sta_unterlage_aendern((select id from us), 'widerrufen')$$, 'nur die StA');
insert into public.beweise (id, akte_id, titel, link) values ('ffffffff-0000-0000-0000-000000000003', 'eeeeeeee-0000-0000-0000-00000000000a', 'Ermittlungsakte', 'https://lspd.example/akte-1');
select public.sta_unterlage_aendern((select id from us), 'uebernommen', null, 'ffffffff-0000-0000-0000-000000000003');
select t.ok((select beweis_id from public.sta_unterlagen where id = (select id from us)) = 'ffffffff-0000-0000-0000-000000000003', 'in Beweise übernommen');
update public.akten set status = 'In Bearbeitung' where id = 'eeeeeeee-0000-0000-0000-00000000000a';
select t.ok((select count(*) from public.protokoll where tabelle like 'sta\_%') >= 3, 'Historie: Freigabe, Unterlagen, Vorschläge');
-- Ohne StA-Recht: nichts lesbar
select t.als('cccccccc-0000-0000-0000-00000000000c');
select t.ok((select count(*) from public.sta_nachrichten) = 0 and (select count(*) from public.sta_akten) = 0
            and (select count(*) from public.protokoll where tabelle like 'sta\_%') = 0, 'Rang ohne StA-Recht liest nichts');
select t.fehler($$select public.sta_gelesen('eeeeeeee-0000-0000-0000-00000000000a')$$, 'Keine Berechtigung');

\echo '--- StA: Ergebnis der Kanzlei-Schritte'
select t.als((select uid from sz));
select t.ok((select count(*) from public.benachrichtigungen where text like '%hat Ihren Termin bestätigt:%Kanzlei Wiwang%') = 1, 'StA: Termin bestätigt');
select t.ok((select count(*) from public.benachrichtigungen where text like 'Neuer Termin%Termin mit der Staatsanwaltschaft%') = 0, 'keine doppelte Termin-Meldung');
select t.ok((select count(*) from public.benachrichtigungen where text like '%ist jetzt „In Bearbeitung“') = 1, 'StA: Status der Akte');
select t.ok((select count(*) from public.benachrichtigungen where text like '%macht in % einen Vorschlag: 10 HE%') = 1, 'StA: Gegenvorschlag');
select t.ok((select string_agg(x->>'art', ',' order by x->>'art') from jsonb_array_elements(public.sta_daten()->'akten'->0->'termine') x) = 'Termin mit StA,Verhandlung', 'StA sieht den bestätigten Termin');
select t.ok((select x->>'termin_ort' from jsonb_array_elements(public.sta_daten()->'anfragen') x where x->>'art' = 'termin') = 'Kanzlei Wiwang', 'Anfrage: Termin bestätigt');
select t.ok(jsonb_array_length(public.sta_daten()->'akten'->0->'unterlagen') = 2, 'zurückgezogene Unterlage verschwunden (Video + eigene)');
select t.fehler($$select public.sta_unterlage_abrufen((select id from u_text))$$, 'zurückgezogen');
select t.ok((select (x->>'uebernommen')::boolean from jsonb_array_elements(public.sta_daten()->'akten'->0->'unterlagen') x where (x->>'von_sta')::boolean), 'StA sieht: übernommen');
select public.sta_vorschlag_beantworten((select id from v2), 'angenommen', 'Einverstanden', 'StA Müller');
select t.ok((select x->>'status' from jsonb_array_elements(public.sta_daten()->'akten'->0->'vorschlaege') x where (x->>'id')::uuid = (select id from v2)) = 'angenommen', 'Deal angenommen');

\echo '--- Mandant: sieht den Termin mit der StA nicht'
select t.als((select user_id from m1));
select t.ok(not exists (select 1 from jsonb_array_elements(public.portal_daten()->'akten') a, jsonb_array_elements(a->'termine') x
                         where x->>'art' = 'Termin mit StA'), 'Mandantenportal ohne StA-Termin');
select t.ok(not exists (select 1 from public.benachrichtigungen where text like '%Staatsanwaltschaft%'), 'Mandant nicht benachrichtigt');

\echo '--- Kanzlei: Annahme gemeldet, Freigabe beenden'
select t.als('bbbbbbbb-0000-0000-0000-000000000002');
select t.ok((select count(*) from public.benachrichtigungen where text like '%hat Ihren Vorschlag in % angenommen: „Einverstanden“') = 1, 'Zuständiger: Deal angenommen');
select public.sta_akte_freigeben('eeeeeeee-0000-0000-0000-00000000000a', false);
select t.als((select uid from sz));
select t.ok(jsonb_array_length(public.sta_daten()->'akten') = 0, 'Freigabe beendet: Akte weg');
select t.fehler($$select public.sta_unterlage_abrufen((select id from u_video))$$, 'nicht gefunden');
select t.fehler($$select public.sta_nachricht_senden('eeeeeeee-0000-0000-0000-00000000000a', 'noch da?')$$, 'nicht gefunden');
select t.ok((select x->>'akte_id' from jsonb_array_elements(public.sta_daten()->'anfragen') x where x->>'art' = 'termin') is null, 'Anfrage verweist nicht mehr auf die Akte');
select t.ok((select count(*) from public.benachrichtigungen where text like '%nicht mehr freigegeben%') = 1, 'StA: Ende der Freigabe gemeldet');

\echo '--- Sperren, Passwort, Löschen'
select t.als('aaaaaaaa-0000-0000-0000-000000000001');
select public.sta_zugang_aendern((select uid from sz), 'sperren');
select t.als((select uid from sz));
select t.fehler($$select public.sta_daten()$$, 'Kein Zugang');
select t.ok((public.mein_konto()->'sta'->>'aktiv')::boolean = false, 'mein_konto: gesperrt');
select t.als('aaaaaaaa-0000-0000-0000-000000000001');
select public.sta_zugang_aendern((select uid from sz), 'entsperren');
select public.sta_zugang_aendern((select uid from sz), 'passwort', 'neues-passwort-1');
select t.ok(t.pw_ok((select uid from sz), 'neues-passwort-1'), 'neues Passwort');
select t.fehler($$select public.sta_zugang_aendern((select uid from sz), 'passwort', 'kurz')$$, 'mindestens 8');
select public.sta_zugang_aendern((select uid from sz), 'name', 'StA Los Santos');
select t.als((select uid from sz));
select t.ok(public.sta_daten()->>'name' = 'StA Los Santos', 'entsperrt, neuer Name');
select t.ok(public.sta_besuch() is null, 'erster Besuch');
select t.ok(public.sta_besuch() is not null, 'Besuch gemerkt');
select t.als('aaaaaaaa-0000-0000-0000-000000000001');
select public.sta_zugang_aendern((select uid from sz), 'loeschen');
select t.ok(jsonb_array_length(public.sta_zugaenge()) = 0, 'Zugang gelöscht');
reset role;
select t.ok(not exists (select 1 from auth.users u join sz on sz.uid = u.id), 'Login-Konto gelöscht');
select t.ok((select count(*) from public.sta_nachrichten) = 3, 'Nachrichten bleiben erhalten');

\echo 'ALLE TESTS BESTANDEN'
