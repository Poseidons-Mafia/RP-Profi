# Wiwang Law – Aktensystem

Gemeinsames Aktensystem für die RP-Kanzlei Wiwang Law.
Anmeldung mit **Discord**; jede Person kann **mehrere RP-Charaktere** haben und über das Logo zwischen ihnen wechseln.
Nur HTML, CSS und JavaScript, ohne Build-Schritt. Die Daten liegen in einer kostenlosen
**Supabase**-Datenbank: Jedes Kanzlei-Mitglied meldet sich an, alle sehen dieselben Daten,
und Änderungen erscheinen bei allen sofort.

## Was das System kann

- **Anmeldung mit Discord & mehrere Charaktere:** Wer auf dem Wiwang-Discord-Server ist, registriert sich mit Discord
  und legt seinen RP-Charakter an; ein Admin gibt die Registrierung frei (**Team → Konten**). Danach meldet man sich
  mit Discord an und landet direkt im zuletzt gespielten Charakter. Weitere Charaktere lassen sich beantragen (ebenfalls mit
  Freigabe) und per Klick aufs **Logo** wechseln. Jeder Charakter hat eigenen Rang, eigene Rechte, Aufgaben,
  Benachrichtigungen und Nigel-Chats – man sieht immer nur, was der aktive Charakter sehen darf. Optional ein eigenes
  Passwort für die Anmeldung ohne Discord – festlegen lässt es sich aus Sicherheitsgründen nur direkt nach einer frischen
  Anmeldung mit Discord (Update 34); Charaktere eines Discord-Kontos bekommen nie ein eigenes Passwort. Bestehende Mitglieder übernehmen ihren Charakter einmalig mit den alten
  Zugangsdaten. Admin-Rechte gelten für die Person (alle ihre Charaktere). Der Admin sieht unter **Team → Konten** alle
  Discord-Konten mit ihren Charakteren, gibt frei, lehnt ab, sperrt und ernennt Admins.
- **Mandantenportal:** Auch **Mandanten** registrieren sich mit Discord („Ich bin Mandant“ – ohne Pflicht, auf dem
  Discord-Server zu sein). Wer Mandanten bearbeiten darf, gibt den Zugang unter **Portale → Mandantenportal** frei und
  ordnet ihn dabei einem Eintrag der Kartei zu (gleichnamige Einträge werden vorgeschlagen). Der Mandant sieht danach
  ausschließlich sein eigenes Portal:
  - **seine Akten** (als Mandant oder weil er für eine Akte freigeschaltet wurde – Mitmandant, Vertreter, Firma …;
    in der Akte unter **Beteiligte → Mandantenportal**) mit Status, Ansprechpartner, Haft, Tatvorwürfen samt Strafrahmen
    und Ergebnis,
  - **Termine** der Akte (ohne interne Fristen und Wiedervorlagen),
  - **Mitteilungen und Dokumente**, die die Kanzlei im Verlauf bzw. bei den Beweisen ausdrücklich
    **„für Mandant sichtbar“** macht (Häkchen beim Eintragen oder das Auge am Eintrag),
  - **seine Rechnungen** (Ansicht im Briefkopf, Drucken/PDF) und seine Kontaktdaten (Telefon/Adresse selbst änderbar),
  - **Termine** auf einer eigenen Seite, nach Tagen sortiert, mit **Kalender-Export** (📅 je Termin oder alle als `.ics`
    – fürs Handy, Outlook, Google Kalender; 30 Minuten vorher Erinnerung),
  - **Dokumente** aller Akten auf einen Blick (durchsuchbar) und je Akte eine **Fortschrittsanzeige**
    (Eingegangen → In Bearbeitung → Abgeschlossen mit Ergebnis).

  **Aufbau des Portals:** Leiste mit Übersicht, Meine Akten, Termine, Dokumente, Rechnungen und Hilfe & Anliegen
  (auf dem Handy unten: Übersicht, Akten, Termine, Hilfe und „Mehr“ mit allem Übrigen, Meine Daten, Charakter wechseln,
  Abmelden). Die **Übersicht** zeigt oben Haft und Notruf/Rückruf/Neue Angelegenheit, dann vier Kennzahlen
  (laufende Akten, nächster Termin, offener Betrag, Anliegen in Arbeit), links **Aktuelles** (zu erledigen: Rechnungen
  bezahlen, Akten bewerten · neue Mitteilungen · Stand der Anliegen), rechts Akten und Termine. Eine **Akte** hat Reiter:
  Überblick (Fortschritt, „auf einen Blick“, Daten, Tatvorwürfe), Nachrichten (wie ein Chat, neueste unten), Termine,
  Dokumente – Neues seit dem letzten Besuch ist am Reiter markiert.

  Neu in Update 20 – der Mandant kann selbst aktiv werden (Seite **Hilfe & Anliegen** und Schnellknöpfe auf der Übersicht):
  - **🚨 Notruf** („Ich wurde festgenommen“, mit Aufenthaltsort): alarmiert sofort alle, die Akten bearbeiten dürfen –
    Glocke plus roter Hinweis ganz oben auf „Heute“, bis jemand den Notruf übernimmt. Dazu eine kurze Info
    „Festgenommen? Das sollten Sie wissen“.
  - **Rückruf / Gespräch** (optional zu einer Akte): geht an die/den Zuständige/n, sonst an die Mandantenpflege.
  - **Neue Angelegenheit** (Mandat anfragen): geht an alle, die Mandanten bearbeiten dürfen; dort mit „Akte anlegen“.
  - Die Kanzlei bearbeitet Anliegen unter **Portale → Mandantenportal** (Übernehmen, Antworten, Erledigt); der Mandant
    sieht den Stand und die Antwort und wird benachrichtigt.
  - **„Ich habe bezahlt“** an offenen Rechnungen: wer Rechnungen bearbeiten darf, wird benachrichtigt; in der Rechnungsliste
    steht „Zahlung gemeldet“. Wird die Rechnung als bezahlt markiert, erfährt der Mandant das.
  - **Bewertung** abgeschlossener Akten (1–5 Sterne + Kommentar). Die/der Zuständige wird benachrichtigt; alle
    Bewertungen mit Durchschnitt stehen unter **Portale → Mandantenportal**.

  Interne Notizen, Sachverhalt, Aufgaben, Historie, Beteiligte und alles andere sieht er nie – ein Mandanten-Charakter hat
  kein Profil und keine Rechte; die Datenbank gibt ihm nur über `portal_daten()` genau diese Auswahl heraus. Er kann der
  Kanzlei zu jeder Akte **schreiben** (steht im Verlauf als „Nachricht vom Mandanten“, die/der Zuständige wird benachrichtigt)
  und wird selbst benachrichtigt, wenn etwas für ihn freigegeben wird, ein Termin dazukommt, eine Rechnung kommt oder sich
  Status bzw. Ergebnis der Akte ändern. Mitarbeiter können zusätzlich einen Mandanten-Charakter haben und über das Logo wechseln.
- **Portal der Staatsanwaltschaft (Update 22):** Die StA meldet sich auf derselben Website mit **E-Mail und Passwort** an –
  **ein gemeinsamer Zugang** für alle Staatsanwälte – und landet in ihrem eigenen Portal. Wer schreibt, gibt dort seinen
  Namen an (bleibt im Browser gespeichert); er steht an jeder Nachricht, jedem Vorschlag und jeder Anfrage.
  - **Freigabe je Akte:** In der Akte Reiter **„Staatsanwaltschaft“ → „Für die StA freigeben“** (mit eigener Bezeichnung für die
    StA, z. B. ohne interne Zusätze). Die StA sieht dann nur: Aktenzeichen, Bezeichnung, Status, Mandant (Beschuldigte/r), Haft,
    Tatvorwürfe mit Strafrahmen, Ergebnis, zuständige/n Anwalt/Anwältin mit Telefon und Termine der Arten Verhandlung, Haftprüfung,
    Vernehmung und **„Termin mit StA“** (neue Terminart; der Mandant sieht sie im Mandantenportal nicht). Verlauf, Sachverhalt,
    Beteiligte, Beweise, Aufgaben, Rechnungen und Mandantendaten sieht sie **nie** – das StA-Konto hat kein Profil und keine Rechte,
    die Datenbank gibt ihm nur über `sta_daten()` genau diese Auswahl heraus.
  - **Nachrichten** je Akte wie ein Chat (gelesen/zugestellt). Ungelesene Nachrichten der StA sind Handlungsbedarf, bis jemand
    antwortet oder „Als erledigt markieren“ klickt.
  - **Verhandlungsstand (Deal):** Vorschläge mit Haft, Geldstrafe und Bedingungen; die Gegenseite nimmt an, lehnt ab oder macht
    einen Gegenvorschlag (ersetzt den offenen). Die Einigung steht für beide Seiten sichtbar in der Akte.
  - **Unterlagen:** einzeln freigeben (aus den Beweisen – auch per Behörden-Symbol am Beweismittel – oder als Link/Text), auf Wunsch
    **befristet**, jederzeit **zurückziehen**. Die StA sieht Bezeichnung und Beschreibung, Link und Text erst beim Öffnen; **jedes
    Öffnen wird mit Zeit und Namen protokolliert** (beim ersten Öffnen kommt eine Benachrichtigung). Die StA kann selbst Unterlagen
    übermitteln (z. B. die Ermittlungsakte); „In Beweise übernehmen“ legt daraus ein Beweismittel an.
  - **Anfragen der StA:** Termin anfragen (mit Wunschtermin und Ort) oder Kontakt/Rückruf, mit oder ohne Akte. Die Kanzlei
    übernimmt, antwortet, lehnt ab oder **bestätigt den Termin** (legt „Termin mit StA“ im Kalender bzw. in der Akte an).
  - **Überblick für beide Seiten:** Die StA hat eine Übersicht mit „Handlungsbedarf“ je Akte (neue Nachrichten, Vorschläge, die auf
    sie warten, neue Unterlagen, Termine heute/morgen), Kennzahlen, Akten (Filter Handlungsbedarf/Laufend/Alle), Termine mit
    `.ics`-Export und Anfragen. Die Kanzlei findet die Arbeit mit der StA unter **Portale → Staatsanwaltschaft** (früher „StA-Portal“
    bzw. „Zugänge → Staatsanwaltschaft“, alte Links leiten um; Zähler am Reiter = Akten, in denen die StA wartet, plus offene
    Anfragen ohne Akte) mit Handlungsbedarf, Anfragen, allen freigegebenen Akten und dem Zugang; auf „Heute“ steht unter
    „Braucht dich“ ein Hinweis, solange etwas offen ist. Benachrichtigungen (Glocke) gehen an die/den Zuständige/n der Akte, sonst an alle mit
    „Staatsanwaltschaft bearbeiten“. Freigaben, Unterlagen und Vorschläge stehen in der Historie der Akte.
  - **Rechte:** neuer Bereich **Staatsanwaltschaft** (Lesen/Bearbeiten) unter Team → Ränge & Rechte. Beim ersten
    Ausführen von Update 22 bekommt ihn jeder Rang, der Akten lesen bzw. bearbeiten darf. Den **Zugang der StA** (anlegen,
    neues Passwort, sperren, löschen) verwaltet, wer „Personal bearbeiten“ darf: Menü **Portale → Staatsanwaltschaft**.
    Sperren wirkt sofort. Hinweis: Wer das gemeinsame Passwort kennt, kommt hinein – bei Bedarf einfach ein neues setzen.
  - **Nigel im StA-Portal (Update 23):** abgespecktes iFruit-Handy unten rechts. Nigel beantwortet dort nur Fragen zu den
    freigegebenen Akten – mit genau den Daten, die die StA im Portal sieht (`sta_daten()` mit dem Login der StA), ohne Gesetze,
    Werkzeuge, Arbeitsbereich oder Übernahme in die Akte. Die KI ist die **kostenlose Gemini-API** (Secret `GEMINI_API_KEY`),
    nicht OpenRouter und nicht das Kanzlei-Budget. Limit: **100 beantwortete Fragen pro Tag** (deutsche Zeit) je StA-Zugang;
    es wird nicht angezeigt – ist es erreicht, bittet Nigel höflich, es morgen erneut zu versuchen.
- **Portale:** Menüpunkt **Portale** in der Gruppe Kanzlei (früher „Zugänge“) – alles, was über das Mandantenportal und das
  Portal der Staatsanwaltschaft hereinkommt, und wer dort Zugang hat. **Übersicht** mit je einer Karte (Kennzahlen) für
  Mandantenportal und Staatsanwaltschaft, „Wartet auf Freigabe“ (Portal-Anträge der Mandanten) und **„Alle Zugänge“** (Mandanten und
  Staatsanwaltschaft in einer Tabelle mit Suche und Filter Mandanten/Staatsanwaltschaft/Gesperrt, mit „Verwalten“). Reiter
  **Mandantenportal** (Anliegen und Notrufe, Portal-Anträge, Bewertungen, Portal-Zugänge – früher teils unter Mandanten) und
  **Staatsanwaltschaft** (Arbeit mit der StA und gemeinsamer StA-Zugang). Jeder Reiter nur mit dem passenden Recht; die Zahl am
  Reiter zeigt, was auf eine Handlung wartet. Die Konten der Kanzlei-Mitglieder stehen unter **Team → Konten**; Nachrichten,
  Unterlagen und Verhandlungsstand der StA bleiben in der Akte. Alte Links (`#/zugaenge/…`, `#/mandanten/portal`, `#/sta`) leiten um.
- **Heute** (Startseite, früher „Übersicht“) mit zwei Reitern:
  - **Mein Tag:** ganz oben ein offener **Notruf** eines Mandanten (rot, mit „Notruf übernehmen“), darunter **„Braucht dich“** –
    alles, was auf eine Handlung wartet, nach *Jetzt*, *Heute* und *Diese Woche* geordnet (Anliegen, StA-Nachrichten,
    überfällige Fristen und Aufgaben, Freigaben, Rechnungen, eigene Aufgaben der Woche, **liegen gebliebene Akten** mit
    „Wiedervorlage“) – umschaltbar zwischen *Für mich* und *Ganzes Team*. Rechts die **Lage** in vier Kacheln, der
    **Tagesablauf** als Zeitleiste mit Jetzt-Linie und **Akten im Blick** (Haft, dringend). Darunter **Pinnwand** und **Team heute**.
  - **Kanzlei & Statistik:** letzte Aktivitäten im Team, Erfolgsquote, Umsatz, Akten nach Rechtsgebiet (in dessen Farbe) und Team.
  Dazu eine **Suche über alles** (Taste `/`) – Akten, Mandanten, Kollegen, Verlauf, Termine, Aufgaben, Rechnungen, Gesetze. Die Seite zeigt nur, was der Rang lesen darf. Jeder Reiter hat eine eigene Adresse (`#/` = Mein Tag, `#/heute/kanzlei`).
- **Benachrichtigungen** (Glocke oben rechts, Taste `B`): wenn dir jemand eine Akte, Aufgabe oder einen Termin
  gibt, einen Termin verschiebt, deine Aufgabe erledigt, in deiner Akte etwas einträgt, dich mit **@Name**
  erwähnt oder etwas an die Pinnwand hängt. Live, mit Meldung und auf Wunsch als Desktop-Hinweis, wenn der
  Tab im Hintergrund ist. Die Datenbank schreibt sie selbst und nur an Mitglieder, die den Bereich lesen dürfen.
- **@-Erwähnungen im Verlauf:** `@` tippen, Kollegen aus der Liste wählen – sie werden benachrichtigt.
- **Wer ist online?** Avatare oben in der Kopfzeile; in einer Akte steht, wer sie gerade auch geöffnet hat
  (damit niemand gleichzeitig dasselbe ändert).
- **Pinnwand** (auf „Heute“): Ankündigungen und Dienstanweisungen für alle, anheften, als „Wichtig“ markieren, mit Ablaufdatum
  und **Lesebestätigung** („3 von 5 bestätigt“, wer fehlt noch). Angeheftete und noch zu bestätigende Beiträge stehen
  immer oben, ältere lassen sich aufklappen, abgelaufene liegen im Archiv. Daneben **Team heute**: wer ist online, wer im
  Urlaub, wie viele Akten, Aufgaben (überfällige) und Termine jede/r heute hat.
- **Abläufe (Checklisten):** Vorlagen wie „Strafverteidigung“, „Haftprüfung“, „Zivilklage“, „Mandat abschließen“.
  In der Akte „Ablauf starten“ (oder direkt beim Anlegen) legt alle Aufgaben mit Fälligkeit und Termine
  (z. B. Wiedervorlage, Frist) auf einmal an; einzelne Schritte lassen sich abwählen. Fortschritt
  („3/7 Aufgaben“) steht in der Aktenliste. Vorlagen pflegt, wer die Kanzlei-Einstellungen bearbeiten darf.
- **Akte aus Material (Nigel baut die Akte):** In der Aktenliste **„Akte aus Material“** (auch über die Suche `/`), in einer
  Akte **⋯ → „Material nachtragen“**. Man fügt beliebig viele Stücke ein – das **ganze Discord-Ticket** der Staatsanwaltschaft,
  die **Polizeiakte**, eigene Notizen – oder lädt eine `.txt`-Datei bzw. das **HTML-Transkript** eines Ticket-Bots.
  - Der Browser räumt Discord-Text vorher auf: Nachrichtenköpfe („Name [TAG], — 10/21/26, 12:38 AM“, auch deutsch und
    „Heute um …“), Bot-Nachrichten („APP“), Server-Tags, Embed-Fußzeilen, „Image“ und Discord-IDs werden zu
    `[2026-10-21 00:38] Name:` + Text. Angezeigt wird, wie viele Nachrichten und Personen erkannt wurden (bis 120 000 Zeichen).
  - Nigel (Modus „Akte aufbauen“ der Edge Function `ki-assistent`, Antwort als JSON) macht daraus Stammdaten (Titel, Mandant je nach
    gewählter Seite – Verteidigung, Geschädigte/r oder Staatsanwaltschaft –, Gegenpartei, Aktenzeichen wie die DOC-Nummer, Haft),
    ein **Fall-Briefing** als Sachverhalt, **Verlaufseinträge mit dem Datum aus dem Ticket**, Beteiligte (Dienstnummern in der Notiz),
    **Tatvorwürfe passend zum Strafkatalog**, Beweise (jeder Link im Material), Termine, Aufgaben und offene Fragen.
  - Alles erscheint als **Vorschau mit Häkchen** und ist bearbeitbar; gespeichert wird erst mit „Akte anlegen“ bzw. „In die Akte
    übernehmen“ – mit den Rechten des Mitglieds. Beim Nachtragen schlägt Nigel nur Neues vor (Vorhandenes ist abgewählt).
    Der aufgeräumte Originaltext wird auf Wunsch als Beweismittel „Chatverlauf“ abgelegt (in der Akte aufklappbar).
  - **Polizei-Sammelakten** (mehrere Beschuldigte, Formular mit „1.0 Auflistung der Beschuldigten“ …): Im Feld **„Unser Mandant“**
    sagt man vorab, wen die Kanzlei vertritt; Nigel übernimmt dann nur dessen Tatvorwürfe (auch „Trifft nur auf … zu“), legt die
    übrigen als Mitbeschuldigte an und macht aus beschlagnahmten Gegenständen und Fahrzeugen je Person ein Beweismittel. Ohne
    Angabe bleibt der Mandant leer und lässt sich in der Vorschau aus den erkannten Beschuldigten wählen.
  - Scheitert beim Speichern ein Teil, merkt sich die Vorschau, was schon gespeichert ist – ein zweiter Klick legt nichts doppelt an.
  - Braucht die Rechte **Akten bearbeiten** und **Nigel verwenden**; die Kosten laufen über das KI-Budget.
    **Nach dieser Änderung die Edge Function `ki-assistent` neu bereitstellen** (keine SQL-Änderung nötig).
- **Arbeit übergeben:** Bei Urlaub, Krankheit oder Ausscheiden gehen aktive Akten, offene Aufgaben und Termine
  in einem Schritt an eine Vertretung – mit Vermerk im Verlauf jeder Akte und einer Benachrichtigung.
  Wird ein Mitglied auf „Urlaub“/„Krank“ gesetzt, bietet das System die Übergabe direkt an.
- **Akten:** Verzeichnis mit Filtern als Chips (Meine, Laufend, In Haft, Dringend, Liegen geblieben, Geschlossen, Alle – mit Anzahl),
  Suche, Rechtsgebiet und Sortierung. Jede Akte trägt die **Farbe ihres Rechtsgebiets** (Rücken in Listen, Reiter und Oberkante
  des Aktendeckels, Rand im Kalender). Ab 1280 px Breite steht die **Aktenliste links neben der geöffneten Akte** (Taste `[`
  oder „Liste“ blendet sie aus, der Browser merkt sich das); schmaler öffnet der Akten-Wechsler eine Schublade.
  Im Kopf der Akte: Aktenzeichen (Klick kopiert), Status als **Schritte Offen → In Bearbeitung → Geschlossen** (anklickbar),
  Haft, Priorität, Checkliste und wer die Akte gerade auch offen hat. Reiter:
  - **Überblick** (Standard): links der Aktenspiegel (Mandant, Gegenpartei, Mandatsart, Priorität, Zuständige/r,
    Aktenzeichen von Polizei/StA/Gericht, Haft, Ergebnis), offene Aufgaben und nächste Termine; rechts der
    **Verhandlungsstand mit der StA** (Vorschlag annehmen, ablehnen, Gegenvorschlag), der Sachverhalt und die
    **Tatvorwürfe mit Strafrechner** – die Spanne der möglichen Haft als **Skala**, auf der ein Vorschlag der StA eingezeichnet ist
  - **Verlauf:** Einträge nach Art (Telefonat, Gericht, Polizei …), als „wichtig“ markierbar; ab sechs Einträgen mit
    **Suchfeld** und Filter **„Nur wichtige“**
  - **Beteiligte:** Zeugen, Beamte, Richter, Staatsanwaltschaft, Gegenseite
  - **Beweise:** Links zu Screenshots und Clips, mit Bildvorschau
  - **Termine, Aufgaben, Rechnungen** zur Akte
  - **Historie:** automatisches Änderungsprotokoll (wer hat wann was geändert)
- **Interessenkonflikt-Prüfung:** Warnung, wenn die Gegenseite anderswo euer Mandant ist oder umgekehrt.
- **Mandantenkartei:** Kontaktdaten, Markierungen (Stammkunde, VIP, zahlt schlecht …), alle Akten,
  frühere Ergebnisse, offene Rechnungen. Die Kartei sortiert jeden Mandanten automatisch in eine **Phase**:
  **Aktiv** (laufende Akte, auch als Mitmandant; offene Rechnung; offenes Portal-Anliegen oder wartender Antrag; neu angelegt
  in den letzten 14 Tagen), **Ruhend** (nichts Offenes, aber in den letzten 30 Tagen etwas passiert – Stammkunden und VIPs
  bleiben immer hier) und **Ehemalig** (über 30 Tage nichts passiert oder „Mandat beenden“ im Dossier, das die Markierung
  „Kein Mandat mehr“ setzt; eine neue laufende Akte holt ihn automatisch zurück nach „Aktiv“). Dazu kombinierbare Merkmale
  (Wartet auf uns, Offene Rechnung, In Haft, Im Portal, VIP/Stammkunde, Vorsicht, Ohne Kontakt – nur die, die im Reiter
  jemanden treffen), Sortierung (zuletzt aktiv, Name, offener Betrag, meiste Akten, neu) mit Zwischenüberschriften und bei der
  Suche ein Hinweis auf Treffer in anderen Reitern. Reiter und Sortierung merkt sich der Browser.
- **Kalender & Aufgaben:** drei Ansichten – **Woche** (Standard am Computer: Stundenraster ab 16 Uhr, frühere Termine erweitern
  es automatisch; oben eine eigene Spur für **Fristen und Wiedervorlagen**; Jetzt-Linie; Klick in eine freie Stunde legt dort einen
  Termin an), **Liste** (Standard am Handy, nach Tagen) und **Monat**. Links eine Monatsübersicht zum Springen (Punkte = Fristen),
  „Nur meine Termine“, **Terminarten zum Ein- und Ausblenden** und die Aufgaben. Die gewählte Ansicht bleibt gespeichert.
  Fristen-Warnung, Export in den Handy-Kalender (`.ics`, mit denselben Filtern wie auf dem Bildschirm). In der Woche steht
  die **Kalenderwoche (KW)**. Beim Anlegen/Bearbeiten eines Termins erscheint ein **Hinweis auf Überschneidungen** (wer zur
  selben Stunde schon verplant ist – Fristen/Wiedervorlagen zählen nicht; speichern geht trotzdem). Im Bearbeiten-Dialog legt
  **„+ Kopie eine Woche später anlegen“** denselben Termin sieben Tage später an (für wiederkehrende Besprechungen).
  „Heute“ und der Kalender zeichnen sich zu jeder vollen Minute neu (Jetzt-Linie, Countdowns) – nie, während jemand tippt
  oder ein Dialog offen ist. Mit `←`/`→` blättert man Woche bzw. Monat, `T` springt zu heute.
  **Erinnerung:** 15 Minuten vor einem Termin, für den man verantwortlich ist, erscheint eine Meldung mit „Öffnen“ (im
  Hintergrund-Tab als Desktop-Hinweis, wenn erlaubt) – nicht für Fristen und Wiedervorlagen, einmal je Termin und Uhrzeit.
  Abgehakte Termine und Aufgaben lassen sich in der Meldung **rückgängig** machen.
- **Finanzen** (ein Menüpunkt für Rechnungen und Buchhaltung): oben die Wahl des Bereichs (**Rechnungen** | **Buchhaltung**),
  darunter nur dessen Kennzahlen (offene/überfällige Rechnungen und Zahlungseingang bzw. Bank & Kasse, Gewinn und
  Buchungen im Jahr), Reiter und „+“-Knopf – jeder Bereich nur mit dem passenden Leserecht:
  - **Rechnungen** im Stil der Kanzlei-Vorlage mit Zahlungsstatus und Zahlungserinnerung, dazu der **Gebührenkatalog**
    (lesen mit „Rechnungen lesen“, pflegen mit „Kanzlei-Einstellungen bearbeiten“).
  - **Buchhaltung** (doppelte Buchführung): Bilanz und GuV, Grundbuch mit unveränderbaren Buchungen
    (Korrektur nur per Storno), Hauptbuch mit T-Konten, Summen- und Saldenliste, Kontenplan.
    Rechnungen und Zahlungseingänge werden automatisch gebucht.
- **Gesetze:** alle Gesetzbücher eures Servers (StGB, StVO, Waffengesetz …) im Wortlaut, auf der Übersicht als
  **Kacheln** mit farbigem Buchrücken – ein Gesetzbuch je Kachel. Darin die Paragraphen nach Abschnitten mit Inhaltsverzeichnis, Suche
  (auch über alle Gesetze), Link je Paragraph und „KI fragen“. Gesetzestext lässt sich per **Massenimport** einfach
  einfügen (jede Zeile mit `§ …`/`Art. …` beginnt einen Paragraphen, „Erster Abschnitt …“/„# …“ setzt den Abschnitt).
  Bereits eingepflegt: **Verf** (Verfassung des Staates San Andreas), **StGB**, **StPO**, **BGB**, **ZPO** (Zivilprozessordnung), **LPolG**
  (Landespolizeigesetz), **StVO**, **WaffG**, **BtMG**, **GewO** und **LuftVO** (Luftverkehrsordnung). Die Texte liegen im
  Ordner [`gesetze/`](gesetze); `python3 tools/gesetze-sql.py` erzeugt daraus [`supabase-gesetze.sql`](supabase-gesetze.sql),
  die die Gesetzbücher anlegt bzw. ihre Paragraphen vollständig ersetzt (beliebig oft ausführbar).
- **Strafkatalog & Strafrechner:** alle Straftaten des StGB sowie die Bußgelder der StVO (Geschwindigkeitsstufen, allgemeine
  Ordnungswidrigkeiten) und der GewO – je Delikt mit **Mindest- und Höchstmaß** für Haft und Geldstrafe, Art (Verbrechen, Vergehen,
  Ordnungswidrigkeit) und Kennzeichen („Haft oder Geldstrafe“, „nach oben offen“, „bis 180 HE gesamt“). Beim Zusammenrechnen
  (Strafkatalog und Tab *Tatvorwürfe* der Akte, ebenso im Aktenblatt und im Mandantenportal) entsteht die **Spanne der möglichen
  Bestrafung** nach diesen Regeln:
  - *Spanne* („15 bis 30 HE“): Mindest- und Höchstmaß werden je Delikt (× Anzahl) addiert.
  - *Nur Höchstmaß* („bis zu 20 HE“): Als Mindestmaß gilt 1 Hafteinheit bzw. die kleinste Geldstrafe.
  - *Nur Mindestmaß* („nicht unter 45 HE“, z. B. Mord): nach oben offen – es gibt kein Höchstmaß.
  - *Gesamtstrafe* (§ 3 StGB): ab zwei Straftaten ist die Haft auf 120 HE begrenzt, bei Taten gegen Leben, körperliche
    Unversehrtheit oder die verfassungsmäßige Ordnung (und Terror) auf 180 HE – ohne diese Begrenzung wäre die Haft bei
    „nicht unter …“ unbegrenzt (steht als Hinweis dabei). Geldstrafen werden addiert; Ordnungswidrigkeiten zählen nicht zur Gesamtstrafe.
  - *Haft oder Geldstrafe*: Alternativen – die Geldstrafe ersetzt die Haft, beide Spannen stehen nebeneinander.
  Massenimport aus Google Sheets/Excel (Spalten: Paragraph; Delikt; Kategorie; Geldstrafe bis; Haft bis; Bemerkung; Haft ab;
  Geldstrafe ab; Art; Erhöhte Gesamtstrafe – die letzten vier optional).
- **Dokumente** (Akte → „Dokument erzeugen“), nach Gruppen sortiert; oben stehen bis zu drei Vorschläge, die gerade zur
  Akte passen (z. B. Haftprüfung, wenn der Mandant in Haft ist):
  - Mandat & Mandant: Mandatsvertrag, Vollmacht, Sachstandsbericht an Mandanten, Mandatsniederlegung
  - Strafverfahren: Verteidigeranzeige & Akteneinsicht, Antrag auf Haftprüfung (§ 44 StPO), Antrag auf Einstellung
    (§§ 53–56 StPO), Beweisantrag, Berufung (§ 65 StPO, mit Fristhinweis), Antrag auf Entschädigung (§ 84 StPO)
  - Polizei & Beschwerden: Dienstaufsichtsbeschwerde (Verstöße zum Ankreuzen, mit Paragraphen aus StPO und LPolG)
  - Zivilrecht: Zahlungsaufforderung, Schadenersatzklage · Sonstiges: freier Schriftsatz; dazu das Aktenblatt
  Viele Vorlagen fragen vorher kurz ein paar Angaben ab (Ankreuzen statt Schreiben) und formulieren daraus den Text.
  Empfänger nach den Gesetzen des Servers (Office of the San Andreas Attorney General, District Court, Court of Appeals).
  Im Dokumentfenster: offene gelbe Lücken zählen und der Reihe nach anspringen (anklicken und lostippen ersetzt sie),
  **Text kopieren** (für Discord oder ingame), **Drucken / PDF** mit Warnung bei offenen Lücken.
- **Team** (früher „Personal“), drei Reiter: **Mitglieder** (Rang, Status Aktiv/Urlaub/Krank/Ausgeschieden, Eintritt,
  Personalnummer; Klick öffnet die vertrauliche Personalakte mit Gehalt, Notizen, Vermerken wie Lob oder Abmahnung, Arbeit
  übergeben, Zugang sperren), **Ränge & Rechte** (Rechte-Matrix, gruppiert nach Fallarbeit, Finanzen, Recht & KI und
  Verwaltung – je Bereich gestuft **Lesen** → **Bearbeiten**, bei Akten zusätzlich → **Löschen**, bei Nigel **Sehen** →
  **Verwenden** → **Verwalten**; jede Stufe schließt die vorherigen ein; Rang „Sonstiges“ mit selbst gewähltem Namen) und
  **Konten** (nur Admin: Discord-Konten und Charaktere freigeben, sperren, Admins ernennen). Die Datenbank prüft jedes Recht selbst.
- **Einstellungen** (unten in der Menüleiste, Taste `G` `E`), vier Reiter: **Persönlich** (Mein Profil, Darstellung
  Hell/Dunkel/Wie das System, Desktop-Hinweise, Charakter wechseln, Abmelden, Tastenkürzel), **Kanzlei** (Kanzleidaten,
  Funktionen wie Gerichtssaal und Ermittlungswand, Komplettsicherung), **Abläufe** (Vorlagen) und **Nigel** (KI-Budget,
  Kanzlei-Vorgaben und -Vorlagen; Recht „Nigel verwalten“).
- **KI-Assistent „Nigel“** – ein britischer Butler und Jurist, der jeden mit „Sir“ anspricht (genau **ein** Modell über
  **OpenRouter**, derzeit DeepSeek V4.1 Flash, keine Ausweich-Modelle): beantwortet
  **Rechtsfragen** zu den Gesetzen des Servers (auch zu einer gewählten Akte: Rechtslage, Tatbestände,
  Strafrahmen) **und Fragen zu allen Inhalten der Website** und lehnt alles andere ab – außer Büroarbeit für die Kanzlei im Modus *Organisatorisch* (Arbeitsbereich). Dafür hat die KI **Werkzeuge**: `gesetze_finden` (Gesetzbücher finden)
  und `paragraphen_finden` (einzelne Paragraphen im Wortlaut per Stichwort/Nummer finden); den Strafkatalog kennt sie direkt.
  **Nigel kennt die ganze Website** – in allen Modi stehen ihm reine **Nachschlage-Werkzeuge** zur Verfügung (nur lesen, mit dem Login
  des Mitglieds: Er sieht nie mehr, als das Mitglied selbst sehen darf, und nur Werkzeuge zu Bereichen mit Leserecht werden angeboten):
  `akten_suchen`/`akte_lesen` (jetzt auch mit Verlauf, Beteiligten, Beweisen, Terminen, Aufgaben und Rechnungen der Akte),
  `mandanten_suchen` (Kartei samt Akten und offenen Rechnungen), `kalender_ansehen` (Termine und Aufgaben je Zeitraum, Person oder Akte),
  `rechnungen_suchen` (mit Summen, Fälligkeit und überfälligen) und `gebuehren_ansehen`, `buchhaltung_ansehen` (Konten, Salden, Gewinn, Buchungen),
  `pinnwand_lesen` (mit Lesebestätigungen und Archiv), `ablaeufe_lesen`, `team_ansehen` (Mitglieder, Ränge, Rechte, Arbeitslast),
  `personalakte_lesen` (nur eigene bzw. mit „Personal lesen“), `portal_ansehen` (Anliegen und Bewertungen), `protokoll_lesen`
  (Änderungsprotokoll), `leitfaden_lesen` (liest den Leitfaden „Abhandlung einer Straftat“ live von der Website) und `website_hilfe`
  (Anleitung: wo finde ich was, wie bedient man es). Beispiele: „Welche Rechnungen sind überfällig?“, „Was steht diese Woche bei mir an?“,
  „Wer fehlt noch bei der Lesebestätigung?“, „Wo lege ich einen Mandanten an?“, „Was gilt bei der vorläufigen Festnahme?“.
  Die Anleitung (`HANDBUCH`) steht in `supabase/functions/ki-assistent/index.ts` – bei neuen Seiten oder Funktionen dort ergänzen.
  **Nach dieser Änderung die Edge Function `ki-assistent` neu bereitstellen** (keine SQL-Änderung nötig).
  Die KI antwortet in **Markdown**, das im Browser mit Showdown in HTML umgewandelt (und mit DOMPurify bereinigt) wird.
  Antworten sind auf **4000 Zeichen** begrenzt – das interne Nachdenken (Reasoning) zählt nicht mit. Unter jeder Antwort
  stehen die nachgeschlagenen Paragraphen (anklickbar). Rechte je Rang in zwei Stufen (wie Lesen/Bearbeiten):
  **Nigel sehen** – das iFruit Duo lässt sich herausholen, zeigt aber nur einen Sperrbildschirm („Berechtigung fehlt“);
  der Arbeitsbereich ist als Vorschau offen (Modi, Beispiele, Reiter), alle Inhalte liegen zensiert unter Milchglas.
  **Nigel verwenden** – volle Nutzung wie bisher (schließt Sehen ein).
  **Anrede:** Im **Mein Profil** wählt jeder Herr, Frau oder Keine Anrede – Nigel sagt dann „Sir“, „Madam“ bzw. nichts –
  pro Charakter, und auch bei „Nigel sehen“.
  **KI-Budget:** US-Dollar pro Kalendermonat – Grundwert je Rang plus Abweichung je Mitglied (+/−), darüber ein
  **Kanzlei-Deckel** (Standard 10 $), alles unter **Einstellungen → Nigel** einstellbar (Recht **Nigel verwalten**).
  Die Dollar-Beträge sieht nur, wer Nigel verwalten darf; alle anderen sehen ihr Kontingent in Prozent.
  Die Übersicht zeigt, was im schlimmsten Fall ausgegeben wird („Wenn alle ausschöpfen“), den bisherigen Verbrauch mit
  Hochrechnung und was eine Anfrage im Schnitt kostet. Der Assistent ist ein faltbares Smartphone der fiktiven Marke „iFruit“, das zugeklappt
  unten rechts aus der Ecke schaut: antippen (oder Taste `K`) holt es heraus. Herausgeholt lässt es sich mit dem
  Klapp-Knopf (oder Doppelklick aufs Scharnier) auf- und zuklappen: zugeklappt ein kompakter Chat auf dem
  Außendisplay, aufgeklappt links Akte und Schnellaktionen, rechts der Chat. `Esc` steckt es wieder ein. Ist eine Akte geöffnet, nimmt es diese als Kontext.
  Die KI sieht nur, was das Mitglied selbst lesen darf. Antworten lassen sich in den Verlauf der Akte übernehmen.
- **Nigels Arbeitsbereich** (Menüpunkt „Nigel“, `#/nigel`) für komplexe juristische Arbeit – das Handy bleibt das schnelle
  Nachschlage-Werkzeug:
  - **Gespeicherte Chats** (links): Suche, Anheften, nach Datum gruppiert (mit Uhrzeit bzw. Tag rechts), umbenennen, als Markdown
    exportieren, löschen – Umbenennen, Anheften, Export und Löschen stehen im Menü **„⋯“** oben rechts im Chat. Jeder sieht nur seine eigenen Chats. Ein Handy-Chat lässt sich mit einem Klick übernehmen („Im Arbeitsbereich fortsetzen“).
  - **Arbeitsmodi:** *Rechtsfrage* (kurz, wie auf dem Handy), *Gutachten* (Gutachtenstil mit Strafrahmen), *Schriftsatz*
    (Anträge, Stellungnahmen, Schreiben – landet direkt im Entwurf) und *Fallanalyse* (Stärken, Risiken, Beweislage, Strategie,
    nächste Schritte, Fragen an den Mandanten). Lange Modi dürfen deutlich längere Antworten schreiben (bis 14 000 Zeichen).
    Gewählt wird der Modus unten im Eingabefeld (Auswahl mit kurzer Beschreibung, daneben Akten im Kontext und „Entwurf mitsenden“)
    oder bei einer neuen Aufgabe über die Karten. Modell und Verbrauch stehen leise unten rechts an jeder Antwort.
  - **Modus *Organisatorisch*:** Nigel erledigt Büroarbeit selbst – mit den Rechten des Mitglieds (was man von Hand nicht darf,
    darf Nigel auch nicht): **in den Verlauf einer Akte notieren**, **Termine** und **Aufgaben** anlegen (auch für Kollegen),
    anstehende Termine/Aufgaben ansehen, **an die Pinnwand hängen** und **Kollegen auf Discord Bescheid geben**. Beispiel:
    „Gib bitte Niklas Palermo Bescheid, dass ich mich um zehn Minuten verspäte“ → Nigel erwähnt sie im Kanal `#kanzlei-chat`
    mit @ und schreibt ihr im Butler-Ton, darunter klein „im Auftrag von …“. Zeitangaben wie „morgen um 15 Uhr“ rechnet er in
    der Ortszeit des Browsers um. Bei unklaren Namen, Akten oder Zeiten fragt er nach. Unter der Antwort steht, was erledigt
    wurde (mit Link). Alles, was Nigel anlegt, steht auf der Website unter **„Nigel · im Auftrag von …“** (mit seinem Bild) –
    im Akten-Verlauf, an der Pinnwand, bei Terminen, Aufgaben und Benachrichtigungen – und ist aus seiner Sicht geschrieben
    („Im Auftrag von Mr. Miller darf ich mitteilen …“). Als Ersteller bleibt der Auftraggeber gespeichert (Rechte, Protokoll). Grenzen: höchstens 8 Aktionen und 3 Discord-Nachrichten pro Auftrag, Empfänger nur aktive Mitglieder
    (ohne verknüpftes Discord findet Nigel sie über den Namen auf dem Server), keine @everyone-/Rollen-Pings. Einrichtung siehe **Nigel schreibt auf Discord**.
  - **Live-Arbeitsschritte:** Während Nigel arbeitet, sieht man, welche Paragraphen und Akten er gerade nachschlägt (mit Laufzeit
    und „Abbrechen“); unter jeder Antwort bleiben die Schritte aufklappbar.
  - **Kontext** (rechts): bis zu 5 Akten gleichzeitig, bis zu 20 angeheftete Paragraphen im Wortlaut und eigene Notizen zum Sachverhalt.
    Zusätzlich kann Nigel selbst **Akten der Kanzlei durchsuchen und lesen** (z. B. vergleichbare frühere Fälle) – nur mit Leserecht.
  - **Entwurf:** bearbeitbarer Schriftsatz je Chat (Markdown, Vorschau, [Platzhalter] gelb), Antworten „In Entwurf“ übernehmen,
    **von Nigel überarbeiten lassen** (Schnellbefehle wie „Formeller formulieren“ oder eigene Anweisung, mit Rückgängig),
    **mit Briefkopf drucken / als PDF**, kopieren, als `.md` laden oder in den Verlauf der Akte übernehmen.
  - **Aus Antworten handeln:** in den Akten-Verlauf übernehmen, Checklisten („- [ ]“) direkt als **Aufgaben** anlegen,
    Antwort neu erzeugen, frühere Frage ändern und neu stellen.
  - **Quellen:** alle nachgeschlagenen Paragraphen des Chats mit Wortlaut, zum Anheften oder Öffnen.
  - **Vorlagen:** Standard-, Kanzlei- und eigene Vorlagen (Auftrag + Modus). Kanzlei-Vorlagen pflegt, wer Nigel verwalten darf.
  - **Persönliche Einstellungen** (Zahnrad oben in der Arbeitsfläche; gelten auch fürs Handy): Antwortlänge, Gründlichkeit, Paragraphen-Wortlaut zitieren,
    Standardmodus, Senden mit Enter oder Strg+Enter, Kosten-Anzeige (Prozent/Dollar). Der Ton ist immer der Butler;
    die Anrede kommt aus „Mein Profil“ (Herr → Sir, Frau → Madam, Keine Anrede).
  - **Kanzlei-Vorgaben** (Recht „Nigel verwalten“, unter **Einstellungen → Nigel**): freigegebene Modi (auch *Organisatorisch*), Discord-Nachrichten an/aus und Kanal, höchste Gründlichkeit (Kostenbremse), Akten-Suche an/aus, **Hausregeln** für alle Antworten und
    **maximale Kosten pro Anfrage** (US-Dollar, gilt auch fürs Handy). Nigel rechnet vor jedem Schritt mit den Preisen des Modells:
    Wird es knapp, schlägt er weniger nach, denkt kürzer und begrenzt die Antwortlänge; reicht das Budget gar nicht, lehnt er ab,
    bevor Geld ausgegeben wird. Dieselbe Bremse greift, wenn das restliche Monatsbudget (eigenes oder das der Kanzlei) kleiner ist.
    Die tatsächlichen Kosten stehen an jeder Antwort, unter „Einstellungen“ (Monat) und für alle mit „Nigel verwalten“ je Mitglied unter Einstellungen → Nigel.
  - In jeder Akte führt „Mit Nigel bearbeiten“ direkt in eine neue Aufgabe mit dieser Akte als Kontext.
  - **Abschlussplädoyer mit Nigel:** In der Akte **⋯ → „Abschlussplädoyer mit Nigel“**; an Tagen mit einem Termin der Art
    „Verhandlung“ steht zusätzlich oben im Reiter **Verlauf** ein Hinweis mit Knopf, und neue Einträge sind dort auf die Art
    „Gericht“ vorbelegt (für Mitschriften während der Verhandlung). Im Fenster: Ziel (Nigel entscheidet nach Beweislage,
    Freispruch, Teilfreispruch, mildere Strafe, Einstellung), Dauer, eigene Strafvorstellung/Hilfsantrag, frische Notizen aus der
    Verhandlung (auf Wunsch als Verlaufseintrag „Gericht“ gespeichert) und Wünsche. Nigel arbeitet direkt aus der Akte heraus
    (kein Chat, kein eigener Modus im Arbeitsbereich; intern Modus `plaedoyer` der Edge Function, Freigabe wie „Schriftsatz“) und bekommt die **ganze Akte** – Sachverhalt, Haft, Mitmandanten, Tatvorwürfe, Beteiligte,
    Beweise (längere Beschreibungen), Termine und bis zu 600 Verlaufseinträge, immer die neuesten; die Einträge aus der Verhandlung
    haben Vorrang. Er wählt die Strategie nach Beweislage, baut das Plädoyer für den mündlichen Vortrag auf (Ziel vorweg, wenige
    tragende Argumente mit Belegen, Antwort auf die StA, Rügen für die Berufung, Haupt- und Hilfsantrag mit Zahl). Das Plädoyer
    wird als Eintrag im **Verlauf** gespeichert (Art „Gericht“, `typ = plaedoyer`, Hinweise/Modell/Kosten in `daten`) und öffnet sich als
    **Dokument** mit Briefkopf (im Text bearbeiten, „In der Akte speichern“, drucken / als PDF); darüber Modell, Verbrauch (wie an Nigels
    Chat-Antworten) und Nigels Hinweise (nicht gedruckt). Im Verlauf steht es als Karte mit „Öffnen“. Es läuft immer über das
    **zweite Modell** (`OPENROUTER_MODELL_2`, unabhängig von `OPENROUTER_MODELL_2_MODI`). Gespeicherte Plädoyers liest Nigel beim
    nächsten Plädoyer nicht mit, in anderen Modi nur gekürzt. Mit der Sicht „Staatsanwaltschaft“ entsteht
    der Schlussvortrag der Anklage.
- **Ermittlungswand (Update 25):** Korkwand je Akte im Vollbild (`#/wand/<akte>`), Einstieg über den Reiter **„Ermittlungswand“**
  der Akte (Vorschau der Wand mit Kennzahlen und Nigels Lagebild) oder **⋯ → „Ermittlungswand öffnen“**. An- und ausschalten unter
  **Einstellungen → Kanzlei → Funktionen** (`ermittlungswand` in den Kanzlei-Einstellungen, **Standard: an**).
  - **Ermittlungsraum:** Die Wand hängt in einem Detektivbüro bei Nacht (alles mit CSS/SVG gezeichnet, keine Bilddateien,
    `css/08-buero.css`): Damast-Tapete mit Flecken und Rissen, Kassetten-Vertäfelung, Tür mit Milchglas und gespiegelter Kanzlei-Schrift
    (Flurlicht, ab und zu geht ein Schatten vorbei), Garderobe mit Hut, Trenchcoat und Schal, Wanduhr mit echter Uhrzeit, Bilderleuchte über
    dem Brett, Fenster mit Mond, Wolken, Stadt in zwei Ebenen, flackerndem Neonschild, Regen, Tropfen und Jalousie, Heizkörper.
    Schreibtisch mit Bankerlampe (Lichtkegel), Aschenbecher mit qualmender Zigarette, Whisky, Bakelit-Telefon, Lederauflage mit Akten,
    Fotos und Lupe, Schreibmaschine, Beweiskarton und Aktenstapel. Licht: Mondstrahlen mit Staub, Jalousie-Streifen, Neonschein,
    Schatten eines Deckenventilators, Dunst, seltene Blitze, Filmkorn und Vignette. Am Brett ruhen die Animationen. Beim ersten Öffnen einer Akte je Sitzung steht man
    kurz im Büro, dann fährt die Ansicht an das Brett heran (Klick aufs Brett oder `Enter` sofort). **„Büro“** tritt zurück, **„Zur Akte“**
    fährt erst zurück. Die Bühne wird dafür nur per CSS verkleinert (`.im-raum .wand-buehne`), das Brett bleibt die lebendige Wand. Auf
    kleinen Bildschirmen (unter 900 × 560 px) und mit „Bewegung reduzieren“ entfallen Büro und Fahrt. Der Stapel sieht aus wie ein
    Beweiskarton, Nigels Befund wie sein Notizbuch; der Reiter in der Akte zeigt das Büro im Kleinen.
  - **Stapel** (links): alles aus der Akte – Mandant, Tatvorwürfe, Beteiligte, Beweise, Verlaufseinträge – mit Suche. Auf die Wand ziehen
    (Maus) oder mit **+** anpinnen; **„Alles anpinnen“** legt Mandant und Tatvorwürfe oben, Beteiligte links, Beweise rechts und die wichtigen
    bzw. acht neuesten Verlaufseinträge als Zeitleiste darunter. Jede Quelle hängt höchstens einmal an der Wand; die Karte zeigt immer den
    aktuellen Stand der Akte (fehlt die Quelle, den Stand beim Anpinnen).
  - **Karten:** Polaroids für Personen (Mandant als Polizeifoto mit Messlatte, Beweise mit Bild als Foto), Karteikarten für Ereignisse und
    Beweise, rote Anklagepunkte, Zettel in vier Farben (Doppelklick auf die Wand oder „Zettel“). Ziehen zum Verschieben, antippen für Details.
  - **Fäden:** an der Reißzwecke ziehen und auf einer anderen Karte loslassen (Touch: „Faden“, dann zwei Karten antippen). Beschriftung,
    Art **Verbindung** (roter Wollfaden) oder **Widerspruch** (Absperrband).
  - **Wand:** verschieben durch Ziehen auf freier Fläche, zoomen mit Strg + Mausrad, Trackpad oder zwei Fingern; `+`/`-`/`0`, `Entf`, `Esc`.
    Gemeinsam und live für alle, die die Wand offen haben (Avatare oben).
  - **Nigel untersucht die Wand** (rechts „Befund“, Recht „Nigel verwenden“ und „Akten bearbeiten“, nur auf Knopfdruck, optional mit Schwerpunkt):
    **Lagebild**, **Widersprüche** als Absperrband, **Verbindungen** als gestrichelte Vorschläge (annehmen/verwerfen), **offene Fragen** und
    **Ansatzpunkte** als Zettel („Behalten“, sonst beim nächsten Lauf ersetzt), **Stempel** (zweifelhaft, entlastend, belastend, unbelegt) und der
    rekonstruierte **Tathergang** (belegt / behauptet / strittig; antippen hebt die Karten hervor). Intern Modus `wand` der Edge Function
    (immer frei wie die Rechtsfrage, Gründlichkeit höchstens „medium“, nur Gesetze nachschlagen, Antwort als JSON); Befunde in `wand_analysen`.
- **Gerichtssaal-Modus (Update 24):** Vollbild für die Hauptverhandlung (`#/gerichtssaal/<akte>`). **An- und ausschalten** unter
  **Einstellungen → Kanzlei → Funktionen** (Recht „Kanzlei-Einstellungen bearbeiten“, gespeichert als `gerichtssaal` in den
  Kanzlei-Einstellungen; **Standard: aus**). Ausgeschaltet verschwinden alle Einstiege, der Saal zeigt „Gerichtssaal geschlossen“ und die
  Edge Function lehnt den Modus `verhandlung` ab. Starten über den Knopf
  **„Gerichtssaal-Modus“** im Hinweis „Heute Verhandlung“ (Reiter Verlauf) oder **⋯ → „Gerichtssaal-Modus starten“**; je Akte läuft
  höchstens eine Verhandlung. Solange sie läuft, steht an der Akte ein dunkler Hinweis **„Verhandlung läuft“** (Phase, Dauer, wer im
  Saal sitzt, „Gerichtssaal betreten“) und in der Aktenliste die Marke **„Im Saal“**. Der Saal hat:
  - **Kopf** mit Aktenzeichen, Parteien, Haft, **Live-Uhr** (Dauer gesamt und der aktuellen Phase), wer gerade im Saal ist, „Verhandlung beenden“.
  - **Phasen** nach der StPO des Servers: Eröffnung (§ 69 I) → Anklage (§ 69 II) → Einlassung (§ 69 III) → Beweisaufnahme (§§ 70, 71) →
    Plädoyers (§ 72 I) → Letztes Wort (§ 72 II) → Urteil (§ 74). Antippen oder „weiter“; jeder Wechsel steht im Protokoll.
  - **Sitzungsprotokoll** in der Mitte: freier Text, `Enter` notiert (`Umschalt+Enter` neue Zeile), Uhrzeit und Verfasser automatisch,
    nach Phasen gegliedert. **Gemeinsam und live:** alle im Saal sehen sofort, was die anderen notieren; Notizen lassen sich bearbeiten
    und löschen.
  - **Akte auf einen Blick** links: Mandant und Haft, Tatvorwürfe mit Strafrahmen, offener Deal-Vorschlag der StA, Sachverhalt, Beteiligte
    nach Rolle, Beweise (nur zum Nachsehen).
  - **Nigel liest mit** (rechts, Recht „Nigel verwenden“ und „Akten bearbeiten“): Nach einer Schreibpause (8 s, ab 4 neuen Notizen sofort,
    höchstens alle 30–35 s) liest er die neuen Notizen samt ganzer Akte und gibt 0–3 kurze Hinweise: **Einspruch** (z. B. Suggestivfrage,
    § 71 II StPO; dringende mit „Jetzt“), **Widerspruch** zur Akte oder zu früheren Aussagen, **Frage an Zeugen** (wörtlich formuliert,
    „Ins Protokoll“ übernimmt sie als gestellt), **Paragraph & Strafrahmen**. Dazu „Jetzt prüfen“ und ein Feld für eine **konkrete Frage**
    (Antwort als eigener Hinweis). Hinweise lassen sich als erledigt markieren (Erhoben, Vorgehalten, Gestellt), merken (★) oder verwerfen;
    Filter nach Art. „Automatisch“ an/aus und die **Kostenbremse** (höchstens 10–80 automatische Runden je Verhandlung, Standard 30) gelten
    für alle im Saal. Damit bei mehreren Anwesenden nicht jeder Browser Nigel fragt, holt sich immer nur einer die Sperre in der Datenbank
    (`verhandlung_nigel_sperre` / `verhandlung_nigel_fertig`); bezahlt wird aus dem Budget dessen, dessen Browser fragt. Intern Modus
    `verhandlung` der Edge Function (immer frei wie die Rechtsfrage, Gründlichkeit „low“, nur Gesetze nachschlagen, Antwort als JSON).
    In den Phasen Plädoyers und Letztes Wort bietet Nigel das **Abschlussplädoyer** an – mit der heutigen Mitschrift.
  - **Verhandlung beenden:** Ausgang (Urteil / vertagt), bei Urteil Ergebnis, Haft, Geldstrafe, Urteilsformel und auf Wunsch „Akte schließen“
    (landet im Aktenspiegel unter Ergebnis). Das **Sitzungsprotokoll** kommt als Eintrag in den Verlauf (Art „Gericht“, `typ = verhandlung`,
    mit gemerkten/umgesetzten Hinweisen von Nigel) und öffnet sich als Dokument (bearbeiten, drucken/PDF). Danach optional **Mandant
    informieren:** Nigel schlägt eine verständliche Nachricht vor (ohne Interna), man prüft sie und gibt sie ins Mandantenportal frei.
  - Auf dem **Tablet** Protokoll und Nigel nebeneinander (Akte über den Reiter unten), auf dem **Handy** Reiter Protokoll · Nigel · Akte;
    neue Hinweise melden sich dort als Zahl am Reiter. Wer Akten nur lesen darf, sieht alles live mit.
    Allgemein liest Nigel bei Akten jetzt die **neuesten** Verlaufseinträge (vorher die ältesten 200).
- **„Klassisches Design“ (Windows-Stil) – eingestellt:** Von Version 98 bis 102 gab es zusätzlich ein Design im Stil eines
  Windows-Kanzleiprogramms. Es wurde mit Version 103 vollständig entfernt und wird **bei künftigen Änderungen nicht mehr
  berücksichtigt**. Der letzte Stand liegt in der Git-Historie (Commit `dd9f637`, PRs #138–#142) und ließe sich bei Bedarf
  von dort zurückholen.
- **Design „Registratur“:** eine schmale **Lackschiene** links (Kanzleirot) mit allen Bereichen in drei Gruppen – *Arbeit*
  (Heute, Akten, Mandanten, Kalender), *Recht* (Gesetze, Strafkatalog, Nigel) und *Kanzlei* (Finanzen, Team, Portale);
  der aktive Bereich steckt wie ein **Registerreiter** im Aktenkarton. Unten **Einstellungen** und das **Ich-Menü** (Monogramm:
  Charakter wechseln, Mein Profil, Meine Personalakte, Einstellungen, Hell/Dunkel, Tastenkürzel, Abmelden).
- **Mühelos navigieren:** Jeder Reiter eines Bereichs hat eine eigene Adresse (Zurück-Knopf und Lesezeichen funktionieren).
  Oben links klickbare **Brotkrumen** (z. B. *Kanzlei / Portale / Staatsanwaltschaft*). Oben rechts **„+ Neu“** für alles
  Anlegbare – in einer Akte gleich mit Bezug zur Akte. Die **Suche** (`/` oder `Strg`+`K`) findet unter **„Gehe zu“** jede Seite
  und jeden Reiter (z. B. „ränge“, „budget“, „sta“) und zeigt ohne Eingabe die **zuletzt geöffneten** Akten, Mandanten und Seiten.
  Per Tastatur `G` und dann ein Buchstabe springt in einen Bereich (`G A` Akten, `G T` Team, `G P` Portale …).
  Der Leitfaden „Abhandlung einer Straftat“ steht als Kachel unter Gesetze und in der Suche.
  Auf dem Handy eine Lackleiste unten mit Heute, Akten, dem goldenen **„+ Neu“** (Akte, Akte aus Material, Termin, Aufgabe,
  Mandant, Rechnung) sowie Kalender und **„Mehr“**. Schrift durchgehend **Archivo** (Überschriften breit, Aktenzeichen schmal);
  Dokumente und Gesetzestexte in Newsreader. Farbregeln: **Rot nur für den Ernstfall** (Haft, Notruf, überfällig),
  **Gold für „jetzt / aktiv“**, Bernstein für „Achtung“, Farben der Rechtsgebiete für Akten. **Hell und Dunkel**
  (Mond/Sonne oben rechts) folgen der Systemeinstellung, bis man selbst wählt. Bereiche ohne Recht erscheinen nirgends.
  **Nigels Arbeitsbereich** hat ein eigenes Zimmer: die Chat-Liste in Nigels Anthrazit und Gold. Das Nigel-Handy
  (iFruit Duo, Taste `K`) bleibt überall wie gewohnt.
- **Animationen:** Im normalen Modus ruhig, schnell und seriös (nach Emil Kowalski): Seitenwechsel nur als kurze Blende
  (160 ms, ohne Staffelung), Reiterwechsel ohne Animation, Menüs wachsen in 150 ms aus ihrem Auslöser, Dialoge erscheinen in
  200 ms, Bottom Sheets gleiten wie eine Schublade, Knöpfe geben beim Drücken mit `scale(0.97)` nach; nur ease-out beim
  Erscheinen und ease-in-out beim Bewegen, kein Überschwingen, keine Dauerschleifen. Hell/Dunkel deckt sich kreisförmig auf
  (400 ms). Im **Kawaii-Modus** dagegen verspielt: gestaffeltes Einblenden, hochzählende Kennzahlen, Welle und Glanz auf
  Knöpfen, federnde Dialoge und Meldungen. Einblenden nur beim Wechsel der Adresse, nicht bei Live-Updates. Abschaltbar unter **Einstellungen → Darstellung → Animationen**; mit
  „Bewegung reduzieren“ am Gerät ohnehin aus (`css/09-animationen.css`, `js/animationen.js`).
- **Kawaii-Modus ♡:** Pastellfarben (hell und dunkel), runde Schriften (Nunito, Fredoka), Bonbon-Schiene, Herzchen-Muster,
  Schleifchen an Logo und Nigel, ✿ an Überschriften, Kaomoji in Meldungen, Herz-Mauszeiger, schwebende Herzchen, Herzchen beim
  Klicken, Funkelspur, Funken bei Meldungen und das Maskottchen **Mochi** (unten links, gibt bei Klick liebe Sprüche). Nigels
  Arbeitsbereich wird ebenfalls pastellig. **Süße Töne** (im Kawaii-Modus standardmäßig an, Lautstärke leise/mittel/laut, „Probehören“):
  Plopp, Glöckchen beim Seitenwechsel, Boing, Tasten-Ticks, Blubb bei Fenstern, Bling/Wah-wah bei Meldungen, Ding-Dong wenn Nigel
  fertig ist, Mochi quietscht und kichert – alles live erzeugt (`js/kawaii-toene.js`, keine Tondateien).
  **Mochi** (`js/kawaii-mochi.js`) folgt der Maus mit den Augen, lässt sich streicheln (schnurrt) und per Doppelklick füttern,
  schläft nach 3 Minuten Ruhe ein, niest, gähnt, freut sich über Erfolge und weint bei Fehlern, trägt Mützen nach Jahreszeit
  (Weihnachtsmütze, Partyhut, Hexenhut, Blumenkranz, Sonnenbrille) und sammelt Freundschaftsstufen. **Spielereien**
  (`js/kawaii-spiele.js`, `css/11-kawaii-spiele.css`): Freunde laufen vorbei (Küken Piepi, Katze Tofu, Familie Quak, Schnecki
  mit Akte, Wolke Flausch), Glücksherzen zum Fangen, Konfetti bei „angelegt“, Münzregen bei „bezahlt“, Geheimwörter in der Suche
  (kawaii, mochi, freunde, liebe, schnee, party, möhre, nigel, regenbogen), ↑↑↓↓←→←→ B A, Logo 7× anklicken, Maus schütteln,
  Schnee im Winter, Blüten im Frühling. **Stickeralbum** mit fast 50 Stickern unter Einstellungen → Darstellung; „Überraschungen“
  (Freunde und Glücksherzen) dort abschaltbar.
- **Glücksboxen ✦** (`#/boxen`, Menüpunkt „Boxen“ in der Gruppe „Spaß“ nur im Kawaii-Modus, über die Suche immer): Zeitvertreib
  **ohne echtes Geld**. Glitzer (✦) gibt es fürs Benutzen der Website (Tagesbonus mit 7-Tage-Serie, Glücksherzen, Sticker, Mochi,
  Freunde, Seitenwechsel, Anlegen, bezahlte Rechnungen, Nigel – nebenbei höchstens 400 ✦ am Tag). **21 Boxen:** fünf Klassiker
  (Holz bis Kosmos), neun Spezialkisten (je die beste Quelle für einen Sondergrad) und sieben mit eigenen Regeln: Wundertüte (jedes
  Stück gleich wahrscheinlich), Themenkiste (Album aussuchen), Kiste des Tages (jeden Wochentag eine andere Art), Lückenfüller (nur
  was noch fehlt), Tauschkiste (kostet Doppelte statt Glitzer), Qual der Wahl (eins von dreien), Zeitkapsel (vergraben und bis zu
  14 Tage warten). Glücksgarantie: spätestens der 40. Fund ist legendär. Keine Box zahlt im Schnitt mehr zurück, als sie kostet.
  **Grade:** Die Leiter Gewöhnlich → Mythisch sagt, *wie selten* etwas ist. Die Sondergrade sagen, *wie* man es bekommt, und haben je
  eine eigene Regel:
  - 🚨 **Flüchtig** (Zeit): nur zu bestimmten Uhrzeiten, Wochentagen, Jahreszeiten oder Mondphasen zu fangen.
  - 🏺 **Relikt** (Geduld): kommt in Scherben; Angefangenes taucht häufiger auf.
  - 💀 **Verflucht** (Opfer): peinlich, zahlt aber 30 ✦ Schmerzensgeld je getragenem Teil und Tag (höchstens 5).
  - 🥚 **Lebendig** (Wachstum): ein Ei, das mit jeder geöffneten Box wächst, schlüpft und neben Mochi sitzt.
  - 🫖 **Gebraut** (Wissen): in keiner Box, nur aus zwei Stickern in Nigels Teekessel (Hinweise: kalt, lauwarm, warm).
  - 🤝 **Kanzleischatz** (Teamarbeit): alle füllen denselben Topf, am Ende hat ihn die ganze Kanzlei.
  - 💎 **Unikat** (Einmaligkeit): gibt es genau ein Mal, höchstens drei je Account; beim Ausscheiden kommt es zurück in die Boxen.
  - 🎭 **Wandelbar** (Abwechslung): wechselt mit Uhrzeit, Wochentag, Jahreszeit, Mond … von allein die Gestalt, auch angelegt.
  - 🏆 **Wanderpokal** (Ruhm): gibt es einmal; wer ihn als Nächstes findet, nimmt ihn mit. Bringt 40 ✦ Preisgeld am Tag (höchstens 5
    Pokale), beim Verlust 100 ✦ Trostpreis.
  - 🎁 **Geschenk** (Großzügigkeit): darf man nicht behalten, nur verschenken (+60 ✦). Ins eigene Album kommt es nur von anderen –
    oder nach jedem dritten verschenkten von Nigel.
  - 🎖️ **Orden** (Ehrgeiz): in keiner Box, wird für eine erfüllte Aufgabe verliehen.
  - ✨ **Schillernd** (Überraschung): kein Grad, sondern ein Extra, das jedes Stück treffen kann und seine Wirkung verstärkt.

  Reiter: Boxen, **Sammlung** (Alben mit Belohnungen bei 25/50/75/100 %, Arten, Grade, Suche, Garderobe), **Teekessel**,
  **Orden** (Aufgaben mit Fortschritt), **Gemeinsam** (Post, Geschenke, Kanzleischatz, Wanderpokale und Unikat-Vitrine), **Grade** (Regeln mit eigenem Stand). Stücke: Sticker, Titel, Designs, Tapeten,
  Himmel, Mauszeiger, Glitzer-Effekte, Mochis Fell, Hüte, Schmuck und Launen, Begleiter, Klick-Klänge, Melodien und Freunde.
  Der Spielstand gehört zum **Account** und liegt nur in der Datenbank – gleich auf allen Geräten. **Es rechnet nur der Server**
  (Datenbankfunktionen `kawaii_*`): Er würfelt, prüft Guthaben, Besitz und Zeitfenster und begrenzt das Verdienen (feste Beträge,
  Mindestabstände, 400 ✦ am Tag). Der Browser darf keine der Tabellen schreiben. Mit dem Recht **„Glitzer (Glücksboxen)“**
  (Team → Ränge & Rechte) gibt es den Reiter **Konten**: Lesen = Glitzer, Boxen, Sammlung und letzte Aktivität aller Accounts
  ansehen; Bearbeiten = einzelnen Accounts oder allen Glitzer aufladen bzw. abziehen (mit Grund). Aufladungen liegen in
  `kawaii_glitzer_buchungen` und werden beim nächsten Besuch automatisch gutgeschrieben (mit Toast und Konfetti).

  Die langen Listen (`js/kawaii-katalog-*.js`) lädt beim Start nur, wer den Kawaii-Modus benutzt; alle anderen holen sie erst beim
  Einschalten oder beim Öffnen der Seite (`katalogHolen()` in `js/kawaii-katalog.js`).

  **Neue Stücke hinzufügen:** in einer Datei `js/kawaii-katalog-*.js` eintragen (neue Datei auch in `KATALOG_TEILE` in `index.html`), dann
  `node tools/gluecksboxen/katalog-sql.mjs` ausführen – das prüft alles (Kennungen, Zeichnungen, Kontraste, Klänge, Zeitfenster) und
  schreibt den Katalog ins SQL-Update, das danach eingespielt werden muss. Neue Rezepte: `node tools/gluecksboxen/rezepte.mjs`
  (die Liste ist verschleiert, damit man sich nicht aus Versehen spoilert). Regeln testen: `tools/gluecksboxen/test.sh` (nur gegen
  eine lokale Datenbank). Einschalten unter **Einstellungen → Darstellung**, im Ich-Menü, im „Mehr“-Menü (Handy), über das Herz oben
  rechts (auch in den Portalen) oder in der Suche („Kawaii“). Gilt je Browser; Dokument-Vorschau und Druck bleiben seriös
  (`css/10-kawaii.css`, `js/kawaii.js`).
- **Anmeldung:** eine Mappe mit drei Reitern – **Kanzlei** (Discord oder E-Mail und Passwort), **Mandant** (Discord; wer hier
  startet, sieht bei der Registrierung gleich „Ich bin Mandant“) und **Staatsanwaltschaft** (gemeinsamer Zugang mit E-Mail und
  Passwort). Der zuletzt gewählte Reiter bleibt gespeichert.
- **iPhone & iPad:** Alle Seiten passen sich an Handy und Tablet an (große Tippflächen, kein Hineinzoomen in Eingabefelder,
  Menüleiste unten in Daumennähe, Rücksicht auf Notch und Home-Leiste). Breite Tabellen (Mandanten, Rechnungen, Team,
  Strafkatalog, Akten beim Mandanten) werden am Handy zu Kartenlisten statt seitlich zu scrollen. Tipp: In Safari über **Teilen → „Zum Home-Bildschirm“**
  ablegen – dann startet das Aktensystem wie eine App ohne Browserleisten (einmalig neu anmelden).

## Update von einer älteren Version

In Supabase den **SQL Editor** öffnen, den kompletten Inhalt von
[`supabase-update-2.sql`](supabase-update-2.sql) einfügen und **Run** klicken, danach genauso
[`supabase-update-3.sql`](supabase-update-3.sql) (Buchhaltung) , [`supabase-update-4.sql`](supabase-update-4.sql) (Personal & Rechte), [`supabase-update-5.sql`](supabase-update-5.sql) (Lese-/Schreibrechte), [`supabase-update-6.sql`](supabase-update-6.sql) (KI-Assistent), [`supabase-update-7.sql`](supabase-update-7.sql) (Benachrichtigungen, Pinnwand, Abläufe, Übergabe) [`supabase-update-8.sql`](supabase-update-8.sql) (Gesetzestexte, KI-Werkzeuge, KI-Limits) [`supabase-update-9.sql`](supabase-update-9.sql) (Nigels Arbeitsbereich: Chats, Entwürfe, Vorlagen, persönliche Einstellungen, gewichtete Nutzung), [`supabase-update-10.sql`](supabase-update-10.sql) (Kosten je Anfrage) und [`supabase-update-11.sql`](supabase-update-11.sql) (Discord-Login & mehrere Charaktere – danach den Abschnitt **Discord-Login einrichten** befolgen) [`supabase-update-12.sql`](supabase-update-12.sql) (Mandantenportal) und [`supabase-update-13.sql`](supabase-update-13.sql) (KI-Budget in US-Dollar pro Monat statt Anfragen pro Tag – danach die Edge Function `ki-assistent` neu bereitstellen), [`supabase-update-14.sql`](supabase-update-14.sql) (Nigel „Sehen“ und „Verwenden“ je Rang – danach die Edge Function `ki-assistent` neu bereitstellen) [`supabase-update-15.sql`](supabase-update-15.sql) (Anrede im eigenen Profil, pro Charakter – danach die Edge Function `ki-assistent` neu bereitstellen) [`supabase-update-16.sql`](supabase-update-16.sql) (Akten ohne Mandant) und [`supabase-update-17.sql`](supabase-update-17.sql) (Gebührenkatalog gehört zu den Finanzen) und [`supabase-update-18.sql`](supabase-update-18.sql) (was Nigel im Modus „Organisatorisch“ anlegt, steht unter „Nigel · im Auftrag von …“ – danach die Edge Function `ki-assistent` neu bereitstellen) und [`supabase-update-19.sql`](supabase-update-19.sql) (Sicherheits-Härtung: Datenbank-Funktionen nur noch für Angemeldete) und [`supabase-update-20.sql`](supabase-update-20.sql) (Mandantenportal 2.0: Notruf, Anliegen, Zahlung melden, Bewertungen) und [`supabase-update-21.sql`](supabase-update-21.sql) (Strafkatalog überarbeitet: Mindest- und Höchstmaß, Bußgelder aus StVO und GewO, fehlende Absätze – danach die Edge Function `ki-assistent` neu bereitstellen) und [`supabase-update-22.sql`](supabase-update-22.sql) (Portal der Staatsanwaltschaft) und [`supabase-update-23.sql`](supabase-update-23.sql) (Nigel im StA-Portal – dazu das Secret `GEMINI_API_KEY` setzen) und [`supabase-update-24.sql`](supabase-update-24.sql) (Gerichtssaal-Modus – danach die Edge Function `ki-assistent` neu bereitstellen) und [`supabase-update-25.sql`](supabase-update-25.sql) (Ermittlungswand – danach die Edge Function `ki-assistent` neu bereitstellen) und [`supabase-update-26.sql`](supabase-update-26.sql) (private E-Mail-Adressen nicht mehr herausgeben) und [`supabase-update-27.sql`](supabase-update-27.sql) (Rechte-Stufe „Nigel verwalten“ – danach die Edge Function `ki-assistent` neu bereitstellen) und später [`supabase-update-34.sql`](supabase-update-34.sql) (Sicherheit: Discord-Konten nicht übernehmbar – danach die Edge Functions `discord-pruefung`, `ki-assistent` und `discord-nigel` neu bereitstellen) und [`supabase-update-35.sql`](supabase-update-35.sql) (Glücksrad und Spielautomat entfernt) und [`supabase-update-36.sql`](supabase-update-36.sql) (Glücksboxen: 17 neue Boxen, 11 neue Seltenheitsgrade, Teekessel, Orden, Wanderpokale, Geschenke, Kanzleischatz, Alben und der große Katalog), [`supabase-update-37.sql`](supabase-update-37.sql) (Glitzer aufladen repariert).
Nach Update 9 die Edge Function `ki-assistent` mit dem neuen Code **neu bereitstellen**. Bestehende Daten bleiben erhalten:
Mandanten werden in die Kartei übernommen, bestehende Rechnungen automatisch nachgebucht.

## Neueinrichtung (ca. 10 Minuten)

1. Auf <https://supabase.com> ein kostenloses Projekt anlegen (Region Frankfurt).
2. Im **SQL Editor** nacheinander ausführen:
   [`supabase.sql`](supabase.sql), [`supabase-nutzerverwaltung.sql`](supabase-nutzerverwaltung.sql),
   [`supabase-update-2.sql`](supabase-update-2.sql), [`supabase-update-3.sql`](supabase-update-3.sql), [`supabase-update-4.sql`](supabase-update-4.sql), [`supabase-update-5.sql`](supabase-update-5.sql), [`supabase-update-6.sql`](supabase-update-6.sql), [`supabase-update-7.sql`](supabase-update-7.sql), [`supabase-update-8.sql`](supabase-update-8.sql), [`supabase-update-9.sql`](supabase-update-9.sql), [`supabase-update-10.sql`](supabase-update-10.sql), [`supabase-update-11.sql`](supabase-update-11.sql), [`supabase-update-12.sql`](supabase-update-12.sql), [`supabase-update-13.sql`](supabase-update-13.sql), [`supabase-update-14.sql`](supabase-update-14.sql), [`supabase-update-15.sql`](supabase-update-15.sql), [`supabase-update-16.sql`](supabase-update-16.sql), [`supabase-update-17.sql`](supabase-update-17.sql), [`supabase-update-18.sql`](supabase-update-18.sql), [`supabase-update-19.sql`](supabase-update-19.sql), [`supabase-update-20.sql`](supabase-update-20.sql), [`supabase-update-21.sql`](supabase-update-21.sql), [`supabase-update-22.sql`](supabase-update-22.sql), [`supabase-update-23.sql`](supabase-update-23.sql), [`supabase-update-24.sql`](supabase-update-24.sql), [`supabase-update-25.sql`](supabase-update-25.sql).
3. Unter **Authentication → Sign In / Providers** den Schalter „Allow new users to sign up“ ausschalten
   (für den Discord-Login wird er später eingeschaltet – erst nachdem der Hook aus „Discord-Login einrichten“ aktiv ist).
4. Unter **Authentication → Users → Add user** den ersten Account anlegen (Haken bei „Auto Confirm User“).
   Dieser erste Account ist Admin. Weitere Mitglieder legt der Admin danach direkt im Aktensystem unter **Team** an.
5. **Project URL** und **anon/publishable Key** (Project Settings → API) in [`config.js`](config.js) eintragen.
   Den **service_role/secret Key niemals** eintragen.

## Discord-Login einrichten

1. **Discord-Anwendung:** <https://discord.com/developers/applications> → **New Application** (z. B. „Wiwang Law“) →
   **OAuth2** → unter **Redirects** eintragen: `https://<projekt>.supabase.co/auth/v1/callback`
   (bei uns `https://btpgnraeumxortphkpgz.supabase.co/auth/v1/callback`). **Client ID** und **Client Secret** kopieren.
2. **Supabase → Authentication → Sign In / Providers → Discord:** einschalten, Client ID und Client Secret eintragen.
3. **Supabase → Authentication → Hooks → „Before User Created“:** Postgres-Funktion `public.registrierung_pruefen` wählen.
   Damit kann sich niemand per E-Mail selbst registrieren – nur mit Discord.
4. Erst danach unter **Authentication → Sign In / Providers** „**Allow new users to sign up**“ einschalten
   (nötig, damit neue Discord-Konten angelegt werden).
5. **Authentication → URL Configuration:** Site URL `https://wiwang.de`, Redirect URLs `https://wiwang.de/**`.
6. **Edge Function** [`supabase/functions/discord-pruefung`](supabase/functions/discord-pruefung/index.ts) als
   `discord-pruefung` anlegen (**Verify JWT aus**). Sie prüft bei jeder Discord-Anmeldung, ob die Person auf dem
   Discord-Server ist (Server-ID im Code; abweichend per Secret `DISCORD_SERVER_ID`).

So funktioniert es: Eine **Person** meldet sich mit Discord an (eigenes Login-Konto ohne Profil – es sieht keine
Kanzleidaten). Jeder **Charakter** ist ein eigenes Konto mit Profil, Rang und Rechten, genau wie die bisherigen
Mitglieder. Beim Wechsel prüft die Datenbank (`charakter_zugang`), dass der Charakter zur Person gehört, freigegeben ist
und die Person auf dem Server ist, und gibt einen Einmal-Zugang aus, der direkt nach der Anmeldung wieder ungültig wird.
Die Server-Mitgliedschaft wird bei jeder Discord-Anmeldung neu geprüft; wer den Server verlässt, behält den Zugang bis
zur nächsten Discord-Anmeldung – oder bis ein Admin ihn sperrt. Mitglieder lassen sich weiterhin auch ohne Discord unter
**Team → Mitglied einstellen** anlegen.

Test (nur lokal, nie gegen die Live-Datenbank): `PGHOST=… ./tools/test-konten/run.sh` spielt alle SQL-Dateien in eine
lokale Postgres-Datenbank ein und prüft Registrierung, Freigabe, Wechsel, Übernahme, Sperren und Rechte – fürs
Mandantenportal, dass ein Mandant wirklich nur seine eigenen, freigegebenen Daten sieht, und fürs Portal der Staatsanwaltschaft,
dass das StA-Konto keine Tabelle direkt lesen kann und in `sta_daten()` nur Freigegebenes steht.

## Discord-Bot einrichten

Der Bot ist die Schnittstelle zwischen Discord-Server und Website. Es läuft **kein eigener Bot-Prozess**: Discord schickt
jeden Slash-Befehl an die Edge Function [`supabase/functions/discord-bot`](supabase/functions/discord-bot/index.ts),
die die Daten aus Supabase liest und antwortet. Die Antworten sieht nur die Person, die den Befehl nutzt.

| Befehl | Zeigt |
|---|---|
| `/ping` | ob der Bot erreichbar ist |
| `/konto` | eigenes Website-Konto und eigene Charaktere mit Status |
| `/termine` | eigene nächste Termine und offene Aufgaben (alle freigegebenen, aktiven Charaktere) |

Die Person wird über ihre Discord-ID erkannt, die beim Login mit Discord gespeichert wird. Wer sich noch nie auf der
Website mit Discord angemeldet hat, bekommt einen Hinweis darauf. Keine Datenbank-Änderung nötig.

1. **Discord-Anwendung** (dieselbe wie für den Login): <https://discord.com/developers/applications>
   - **General Information:** **Application ID** und **Public Key** kopieren.
   - **Bot:** **Reset Token** → **Bot-Token** kopieren (nur einmal sichtbar, geheim halten). Für „Wünsche an Nigel über Discord“ (siehe unten) zusätzlich **Message Content Intent** einschalten.
   - **OAuth2 → URL Generator:** Scopes `bot` und `applications.commands`, keine Bot-Rechte → Link öffnen und den Bot
     auf den Wiwang-Server einladen.
2. **Supabase → Edge Functions:** Funktion `discord-bot` mit dem Code aus
   [`supabase/functions/discord-bot/index.ts`](supabase/functions/discord-bot/index.ts) anlegen, **Verify JWT aus**
   (Discord schickt kein Supabase-Login, die Funktion prüft die Discord-Signatur).
   **Edge Functions → Secrets:** `DISCORD_PUBLIC_KEY` = Public Key aus Schritt 1.
3. **Discord → General Information → Interactions Endpoint URL:**
   `https://btpgnraeumxortphkpgz.supabase.co/functions/v1/discord-bot` eintragen und speichern. Discord prüft die
   Adresse sofort; klappt das Speichern, stimmen Funktion und Public Key.
4. **GitHub → Settings → Secrets and variables → Actions:** Secrets `DISCORD_APP_ID` (Application ID) und
   `DISCORD_BOT_TOKEN` (Bot-Token) anlegen. Dann **Actions → „Discord-Befehle anmelden“ → Run workflow**. Der Workflow
   meldet die Befehle aus [`tools/discord-bot/befehle.json`](tools/discord-bot/befehle.json) beim Server an; nach
   Änderungen an der Datei erneut ausführen.

Danach in Discord `/ping` eingeben. Bot-Token und Public Key gehören **nie** in `config.js` oder anderen Website-Code.

### Nigel schreibt auf Discord (Modus „Organisatorisch“)

Damit Nigel Kollegen auf Discord Bescheid geben kann:

1. **Supabase → Edge Functions → Secrets:** `DISCORD_BOT_TOKEN` = derselbe Bot-Token wie im GitHub-Secret.
   (Optional `DISCORD_SERVER_ID`, falls es nicht der Wiwang-Server ist.)
2. Die Edge Function **`ki-assistent` neu bereitstellen** (Code aus [`supabase/functions/ki-assistent`](supabase/functions/ki-assistent/index.ts)).
3. Der Bot muss im Kanal schreiben dürfen. **GitHub → Actions → „Discord-Server einrichten“ → ausfuehren** gibt der Rolle des Bots
   Lesen/Schreiben in den geschlossenen Kategorien (u. a. 🏛️ Kanzlei). Alternativ von Hand in den Kanal-Einstellungen.
4. Unter **Einstellungen → Nigel → Kanzlei-Vorgaben** lassen sich der Modus, Discord-Nachrichten und der Kanal (Standard
   `kanzlei-chat`) ein- und ausschalten bzw. ändern. Keine Datenbank-Änderung nötig.
5. Für Mitglieder **ohne verknüpftes Discord-Konto**: im [Discord Developer Portal](https://discord.com/developers/applications)
   → Anwendung → **Bot** → **Server Members Intent** einschalten. Dann darf der Bot die Mitgliederliste des Servers lesen und
   findet z. B. „[WL] Niklas Palermo“ auch mit Präfix im Spitznamen.

So läuft es: Nigel findet den Empfänger in der Mitgliederliste (Charaktername), sucht über Charakter → Person die Discord-ID
(gespeichert beim Login mit Discord) und schreibt in den Kanal eine normale Nachricht: Überschrift (Betreff), ein kleiner Butler-Brief (Anrede, Mitteilung mit dem Wichtigsten
fett, Schlussformel) und darunter klein „Nigel · Im Auftrag von …“. Die **@-Erwähnung ersetzt den Namen in der Anrede**
(„Sehr geehrter Mr. @Niklas Palermo,“) – so pingt sie, ohne dass über der Nachricht eine Extrazeile steht. (Erwähnungen in Discord-Karten
würden nicht benachrichtigen, deshalb gibt es keine Karte mehr.)
Erwähnt (gepingt) werden nur die genannten Empfänger. Darf der Bot im Kanal nicht schreiben, stellt er die Nachricht als
Direktnachricht zu; auf Wunsch („schreib ihr privat“) schickt er gleich eine Direktnachricht.

Hat jemand sein Discord-Konto **nicht verknüpft** (nie mit Discord auf der Website angemeldet), sucht Nigel die Person auf dem
Discord-Server: zuerst über das Feld **„Discord“ im Profil** (Benutzername wie `niklas.palermo` oder direkt die Discord-ID),
sonst über den Charakternamen im Server-Spitznamen, Anzeigenamen oder Benutzernamen. Angepingt wird nur bei **genau einem**
Treffer. Passen mehrere oder keiner, sagt Nigel das und bittet, im Profil den Discord-Namen bzw. die ID einzutragen.

### Nigel auf Discord anpingen

**Mitglieder:** Wer Nigel auf Discord erwähnt („@Nigel trag mir morgen 15 Uhr einen Termin ein“), bekommt dasselbe wie im
Modus „Organisatorisch“ der Website – mit dem eigenen Login (Mitarbeiter-Charakter, zuletzt aktiver), den eigenen Rechten,
dem eigenen **KI-Budget** und den Freigaben der Kanzlei. Nigel antwortet sofort mit „Einen Augenblick …“ und ersetzt das durch
das Ergebnis. Ohne Recht „Nigel verwenden“, ohne Budget oder ohne freigegebenes Discord-Konto mit Kanzlei-Charakter gibt es
eine höfliche Absage. Technik: `discord-nigel` ruft `ki-assistent` mit dem Zeitplan-Schlüssel und der Discord-ID auf.

**Admin:** Pingt der Admin Nigel, läuft es stattdessen über GitHub und das Claude-Abo (Code-Wünsche und Büro-Aufträge, siehe unten).

**Büro-Aufträge:** Per Ping erledigt Nigel auch alles, was er auf der Website im Modus „Organisatorisch“ kann – Discord-Nachrichten
(auch privat), Termine, Aufgaben, Akteneinträge, Pinnwand-Beiträge und Nachschlagen (z. B. „@Nigel schreib Robert Rauhut privat,
dass …“). Das läuft im selben Workflow über das **Claude-Abo** (nicht über das KI-Budget): Jeder Auftrag bekommt einen
Einmal-Schlüssel (3 Stunden gültig, nur der Hash in `discord_nigel_auftraege`), mit dem Claude Code über
[`tools/nigel/buero.mjs`](tools/nigel/buero.mjs) einzeln die Orga-Werkzeuge der Edge Function `ki-assistent` aufruft – mit den
Rechten des Mitarbeiter-Charakters des Admins, höchstens 8 Aktionen und 3 Discord-Nachrichten je Auftrag. Dabei entsteht kein
Pull Request. Voraussetzung: [`supabase-update-30.sql`](supabase-update-30.sql), beide Edge Functions neu bereitgestellt.

Der Admin antwortet auf eine Nachricht (z. B. einen Beitrag in #vorschlaege) und schreibt „@Nigel bitte so umsetzen, aber in
Gold“. Bei solchen Wünschen setzt Nigel ihn **im Code** um – so, als würde man Claude Code direkt beauftragen:

1. Nigel bestätigt sofort im Butler-Ton.
2. Die Edge Function [`supabase/functions/discord-nigel`](supabase/functions/discord-nigel/index.ts) schickt den Auftrag samt
   Discord-Verlauf an GitHub (Workflow **„Nigel-Auftrag“**). Dort arbeitet Claude Code den Wunsch ab; der Workflow öffnet einen
   **Pull Request** (mit Changelog). **Unbedenkliche Website-Änderungen** (Seiten, Styles, Bilder, Gesetzestexte – ohne neue
   fremde Adressen und ohne Eingriff in die Anmeldung) **mergt er sofort selbst** (ausdrücklicher Wunsch des Admins) – sie sind
   damit direkt live. **Alles andere** – Workflows, Werkzeuge unter `tools/` (auch der Discord-Server-Plan `server-einrichten.mjs`),
   Edge Functions, SQL, `CLAUDE.md`/`AGENTS.md`, `config.js`, `js/konto.js`/`js/data.js`/`js/util.js` – **wartet als Pull Request
   auf die Freigabe des Admins** in GitHub; Nigel sagt das in seiner Antwort und verlinkt den Pull Request.
3. Direkt nach dem automatischen Merge postet der Workflow die Changelog-Karte. Dann ersetzt Nigel seine Bestätigung durch das
   Ergebnis. Discord-Änderungen (Kanäle, Rollen) wendet nach der Freigabe der Workflow „Discord-Server einrichten“
   automatisch an.
4. Wird ein Nigel-Pull-Request von Hand gemergt, meldet Nigel das unter derselben Nachricht (Workflow „Nigel meldet Erledigung“).

**Sicherheit:** Claude Code liest dabei auch Discord-Nachrichten anderer Personen, die versuchen könnten, ihm Anweisungen
unterzuschieben. Deshalb sieht Claude Code den Discord-Bot-Token nicht (nur der letzte Schritt), darf keine Befehle mit frei
wählbaren Optionen ausführen, und alle Skripte, die mit Schlüsseln laufen, sowie der `.git`-Ordner werden **vor** Claude Code
gesichert und nur aus dieser Kopie benutzt. Nigels Nachrichten (Website-Orga-Modus, Discord-Pings, Büro-Aufträge) und die
Changelog-Karten enthalten **keine fremden Links** – erlaubt sind nur die Kanzlei-Website, Google Docs und Nachrichten auf dem
eigenen Discord-Server; alles andere wird zu „[Link entfernt]“. Direktnachrichten schickt Nigel nur an Discord-Konten, die bei
der Anmeldung auf der Website geprüft wurden (nicht an jemanden, der nur über einen Namen auf dem Server gefunden wurde).

Die Edge Function wird alle 20 Sekunden von einem Zeitplan der Datenbank aufgerufen (kein eigener Bot-Prozess) und liest nur
Kanäle mit neuen Nachrichten. Admin = `personen.ist_admin` (erkannt über die Discord-ID).

Einrichtung (einmalig):
1. **Discord Developer Portal → Anwendung → Bot → Message Content Intent** einschalten.
2. **GitHub → Settings → Developer settings → Fine-grained tokens:** Token nur für dieses Repository mit
   „Contents: Read and write“ → in **Supabase → Edge Functions → Secrets** als `GITHUB_NIGEL_TOKEN` speichern.
3. **GitHub → Repository → Settings → Secrets → Actions:** `CLAUDE_CODE_OAUTH_TOKEN` – nutzt das normale Claude-Abo
   (Pro/Max), kein Guthaben. Erzeugen am PC: Claude Code installieren (Windows PowerShell: `irm https://claude.ai/install.ps1 | iex`,
   Mac-Terminal: `curl -fsSL https://claude.ai/install.sh | bash`), dann `claude setup-token` ausführen und im Browser anmelden.
4. **GitHub → Settings → Actions → General:** „Allow GitHub Actions to create and approve pull requests“ einschalten.
5. Edge Function bereitstellen (`tools/deploy-discord-nigel.sh`, Verify JWT aus) und
   [`supabase-update-28.sql`](supabase-update-28.sql) ausführen (Tabellen, Schlüssel im Vault, Zeitplan).

Zum Testen ohne Discord: **Actions → „Nigel-Auftrag“ → Run workflow**. Abschalten: `select cron.unschedule('discord-nigel');`

### Kanal #vorschlaege

In der Kategorie 🏛️ KANZLEI (nur für Kanzlei-Mitglieder) gibt es den Kanal **#💡・vorschlaege** für Ideen und Wünsche zur
Website und zum Discord-Server. Angelegt wird er über **GitHub → Actions → „Discord-Server einrichten“ → ausfuehren**.

### Changelog auf Discord

Nach **jedem gemergten Pull Request** postet der Workflow [`changelog-discord.yml`](.github/workflows/changelog-discord.yml)
eine Karte in den Kanal **#changelog** – gedacht für Kanzlei-Mitglieder und Mandanten. Gepostet wird **nur** der Abschnitt
`## Changelog` aus der PR-Beschreibung (bis zur nächsten Überschrift oder `---`), in einfacher Sprache ohne Technik. Eine
fette erste Zeile (`**Neue Terminübersicht**`) wird zur Überschrift der Karte, sonst der PR-Titel. Eine Zeile `Art: Neues Feature`,
`Art: Größere Änderung`, `Art: Kleine Änderung` oder `Art: Bugfix` (🐞, schwarz) bestimmt Label, Symbol und Farbe der Karte (ohne Zeile: klein). Ohne diesen Abschnitt wird
nichts gepostet (reine Technik-Änderungen). Text korrigieren: PR-Beschreibung ändern, dann **Actions → „Changelog auf
Discord“ → Run workflow** mit der PR-Nummer – die bestehende Karte wird aktualisiert statt doppelt gepostet.
Zwei Karten zusammenführen: den gemeinsamen Text in den `## Changelog` des einen PR schreiben, den Abschnitt im anderen PR
entfernen und den Workflow für beide Nummern ausführen – eine Karte ohne Abschnitt wird gelöscht.
Einrichtung: Secret `DISCORD_BOT_TOKEN` und einmal **Discord-Server einrichten → ausfuehren** (legt `#changelog` an).

### Discord-Server einrichten lassen

Der Workflow **Discord-Server einrichten** legt Rollen, Kategorien und Kanäle an und hält sie in Ordnung (Skript
[`tools/discord-bot/server-einrichten.mjs`](tools/discord-bot/server-einrichten.mjs)). Kanäle werden **nie** gelöscht:
Was nicht mehr gebraucht wird, kommt in die Liste `ARCHIVIEREN` und wandert in die Kategorie **🗄️ ARCHIV**
(Kanzlei kann nachlesen, niemand schreibt). Kanäle und Kategorien werden am Namen ohne Emoji erkannt und auf den Namen
aus dem Plan umbenannt.

**Rollen** (von oben nach unten; die Bot-Rolle steht darüber):

| Rolle | Art | Zweck |
|---|---|---|
| Server-Admin | Technik | Administrator für 1–2 Personen. Das Recht „Administrator“ muss der Server-Inhaber **von Hand** anhaken (der Bot darf es nicht vergeben). |
| Chairman, Vice Chairman, Partner, Rechtsanwalt, Fraktionsverwaltung, Sonstiges | Rang | Nur Anzeige (Farbe, eigene Gruppe) – Ausnahme: Die Fraktionsverwaltung sieht zusätzlich die Leitung und schreibt in 📑・frakv. Heißen wie die Ränge der Website; ändern sie sich dort, die Liste `ROLLEN` nachziehen. |
| Leitung | Zugang | Von Hand für die Führung (z. B. Chairman, Vice Chairman, Partner). Darf moderieren (Nachrichten verwalten/anheften, Timeout, Spitznamen, Rollen zuweisen, @everyone, Events). |
| Kanzlei | Zugang | Von Hand für jedes Kanzlei-Mitglied. Darf einladen, Threads und Umfragen erstellen. |
| Mandant | Extern | Von Hand für Mandanten. Zugang zur Kategorie Mandanten. |

Die **Rechte** hängen an „Leitung“ und „Kanzlei“. **Rollen an Personen vergibt das Skript nie** – das macht die Leitung
von Hand auf Discord, getrennt von den Rängen und Rechten der Website: neues Mitglied = Rang-Rolle **+ „Kanzlei“**
(Führung zusätzlich „Leitung“), Mandant = nur „Mandant“, Austritt = alle diese Rollen entfernen. Solange noch niemand
„Kanzlei“ trägt, bleiben die Rechte der bestehenden Kategorien unverändert, damit sich niemand aussperrt.

**Kategorien und Kanäle:**

| Kategorie | Wer sieht / schreibt | Kanäle |
|---|---|---|
| 📌 START | alle lesen, Leitung schreibt | 👋・willkommen, 📜・regeln, 📣・ankuendigungen, 📖・gesetzesaenderungen (Kanzlei schreibt mit), 🆕・changelog (nur der Bot) |
| 🌐 PUBLIC | alle schreiben – auch ohne Rolle | ☕・smalltalk, 🔊・Lounge |
| 🤝 MANDANTEN | Mandanten + Kanzlei | 📋・mandanten-info (Mandanten lesen), 📨・kanzlei-kontakt (Mandanten schreiben der Kanzlei; andere Mandanten lesen mit) |
| 🏛️ KANZLEI | Kanzlei | 💬・kanzlei-chat, 📂・aktenbesprechung, 💡・vorschlaege, 🔊・Besprechungsraum |
| 👔 LEITUNG | Leitung; die Fraktionsverwaltung liest mit | 🔒・leitung, 👥・personal, 💰・finanzen, 📑・frakv (Fraktionsverwaltung schreibt mit) |
| 🗄️ ARCHIV | Kanzlei liest | termine-und-fristen, bot-befehle (die Antworten auf `/konto` und `/termine` sieht ohnehin nur, wer fragt – die Befehle gehen in jedem Kanal) |

**Rechte für alle (@everyone):** lesen, schreiben, Reaktionen, Dateien, Slash-Befehle, Sprachkanäle und **Spitzname ändern**
(Regel: Spitzname = RP-Charaktername, darüber findet Nigel Personen). Keine Einladungen, keine eigenen Threads, kein
@everyone. Gesetzt werden nur die Rechte der eigenen Rollen; Rechte für andere Rollen oder Personen bleiben. Rechte, die der
Bot selbst nicht hat, meldet das Protokoll unter „Von Hand setzen“.

Voraussetzung: Der Bot braucht die Rechte **Rollen verwalten, Kanäle verwalten, Server verwalten, Kanäle ansehen,
Nachrichten senden, Nachrichtenverlauf anzeigen** – und damit er sie an Leitung/Kanzlei weitergeben kann, auch deren Rechte
(Nachrichten verwalten, anheften, Threads verwalten, Mitglieder im Timeout, Spitznamen verwalten, Mitglieder verschieben/
stummschalten, @everyone erwähnen, Events, Einladungen, Threads, Umfragen, Sprachnachrichten). Im Discord-Portal unter
**OAuth2 → URL Generator** Scopes `bot` und `applications.commands` anhaken, die Rechte wählen und den Link öffnen.
In den Servereinstellungen die **Bot-Rolle ganz nach oben** ziehen (über alle Rollen oben).

Ablauf: **GitHub → Actions → „Discord-Server einrichten“ → Run workflow**. Erst **vorschau** (ändert nichts, zeigt den
Plan im Protokoll), dann **ausfuehren**. Läuft außerdem automatisch, sobald eine Änderung am Skript auf `main` landet.

## KI-Assistent einrichten

Die Edge Function [`supabase/functions/ki-assistent`](supabase/functions/ki-assistent/index.ts) wird in Supabase unter
**Edge Functions** als `ki-assistent` angelegt (**Verify JWT aus** – die Funktion prüft die Anmeldung selbst).
Es antwortet **genau ein Modell** über OpenRouter – ohne Ausweich-Modelle und ohne andere KI. Antwortet trotzdem ein
anderes Modell, wird die Antwort verworfen. Ist das Modell nicht erreichbar oder das Guthaben leer, bekommt das Mitglied
eine Fehlermeldung. **Secrets** (Supabase → Edge Functions → Secrets):

| Secret | Bedeutung |
|---|---|
| `OPENROUTER_API_KEY` | Pflicht: Schlüssel von <https://openrouter.ai> (**Keys → Create Key**, am besten mit Credit-Limit) |
| `OPENROUTER_MODELL` | Modell-ID von <https://openrouter.ai/models> (Filter „Tools“ – das Modell muss Werkzeuge können), z. B. `deepseek/deepseek-v4.1-flash-1017`. **Modell wechseln = nur dieses Secret ändern**, kein Code nötig. |
| `KI_KOSTEN_MAX` | optional: Höchstkosten pro Anfrage in US-Dollar (z. B. `0.05`), falls in Nigels Kanzlei-Vorgaben nichts eingestellt ist |
| `OPENROUTER_MODELL_2` | optional: Modell-ID eines **zweiten** Modells (gleiche Regeln wie oben: Filter „Tools“). Es arbeitet nur in den Arbeitsmodi aus `OPENROUTER_MODELL_2_MODI`; alle anderen Modi nutzen weiter `OPENROUTER_MODELL`. |
| `OPENROUTER_MODELL_2_MODI` | optional: Arbeitsmodi für das zweite Modell, mit Komma getrennt aus `frage`, `gutachten`, `schriftsatz`, `strategie`, `ueberarbeiten`, `orga` (z. B. `gutachten,schriftsatz`). Ohne Angabe bleibt das zweite Modell ungenutzt. |
| `KI_REASONING` | optional: `low`, `medium` oder `high` (Standard) – wie gründlich das Modell nachdenkt, solange das Mitglied in Nigels Einstellungen nichts anderes wählt (höchstens bis zur Kanzlei-Vorgabe) |
| `DISCORD_BOT_TOKEN` | optional: Bot-Token, damit Nigel im Modus *Organisatorisch* Discord-Nachrichten schreiben kann (siehe **Nigel schreibt auf Discord**) |
| `GEMINI_API_KEY` | nur für Nigel im **Portal der Staatsanwaltschaft**: kostenloser Schlüssel aus <https://aistudio.google.com/apikey> (ohne Abrechnung anlegen, dann bleibt er gratis) |
| `GEMINI_MODELL` | optional: Gemini-Modell für das StA-Portal (Standard `gemini-flash-latest`) |

Weitere Ränge schaltet der Admin unter **Team → Ränge & Rechte → Nigel (Sehen / Verwenden / Verwalten)** frei.
Wer **Nigel verwalten** darf (und der Admin), legt unter **Einstellungen → Nigel** das **KI-Budget pro Monat** fest: den **Kanzlei-Deckel** (Standard 10 $), je Rang einen Grundwert in US-Dollar (Standard 2,50 $)
und je Mitglied eine **Abweichung** (z. B. −1,00 oder +2,50; ein Budget von 0 sperrt die KI für dieses Mitglied). „Deckel gleichmäßig
verteilen“ teilt den Deckel auf alle Mitglieder mit KI-Recht auf. Gespeichert wird der Deckel in `einstellungen.ki_budget_monat`,
der Grundwert in `raenge.ki_budget_monat`, die Abweichung in `profiles.ki_budget_offset`. Unter **Gesetze** die Gesetzbücher anlegen
und die Paragraphen per Massenimport einfügen – nur was dort steht, kann die KI nachschlagen.

Hinweise: OpenRouter rechnet pro Token ab; die Preise je Modell stehen auf der Modellseite. Vom Budget abgezogen wird, was eine Frage
tatsächlich gekostet hat (inklusive aller Nachschlage-Schritte) – aufwendige Modi verbrauchen also automatisch mehr. Nigel prüft vor jeder
Anfrage das Restbudget und plant die Antwort so, dass es nicht überschritten wird. Laufen mehrere Anfragen genau gleichzeitig, kann der Deckel
um wenige Cent überschritten werden – als zweite Sicherung dem OpenRouter-Schlüssel ein eigenes Limit geben. Die Ausgaben stehen bei
OpenRouter unter **Activity**. Unter **OpenRouter → Settings → Privacy** Anbieter ausschließen, die mit Eingaben
trainieren. An den KI-Anbieter gehen die gewählten Akten,
der Strafkatalog, die nachgeschlagenen und angehefteten Paragraphen, Notizen und ggf. der Entwurf – im Modus *Organisatorisch*
stattdessen Namen, Ränge und Anrede der aktiven Mitglieder, die gewählten Akten (Aktenzeichen und Titel) und die gelesenen Termine.
Lange Aufträge sind auf rund 105 Sekunden Arbeitszeit begrenzt (danach antwortet Nigel mit dem, was er hat), weil
Edge Functions im kostenlosen Supabase-Tarif nach 150 Sekunden abbrechen.

## Google Docs einrichten

Dokumente aus den Akten (Vorlagen, Aktenblatt, Rechnungen, Plädoyers, Sitzungsprotokolle) und Nigels Entwürfe lassen sich
als **Google Doc** anlegen. Die Docs gehören dem Google-Konto der Kanzlei und liegen dort im Ordner **„Wiwang Law – Dokumente“**
(je Akte ein Unterordner mit dem Aktenzeichen). Freigegeben werden sie per Link (Standard: jeder mit dem Link darf bearbeiten,
einstellbar oben im Skript unter `LINK_RECHT`). Der Link landet im **Verlauf der Akte**.

Ablauf: Website → Edge Function `google-docs` (prüft Anmeldung und Recht) → **Google-Brücke** (ein Google-Skript im
Kanzlei-Konto, [`tools/google-bruecke/Code.gs`](tools/google-bruecke/Code.gs)) → Google Doc. Solange die Brücke nicht
eingerichtet ist, bleibt alles wie bisher (Drucken / PDF), die Knöpfe für Google Docs erscheinen dann gar nicht.

1. Im Google-Konto der Kanzlei <https://script.google.com> öffnen → **Neues Projekt**.
2. Den gesamten Inhalt von `tools/google-bruecke/Code.gs` in das Feld kopieren (vorhandenen Text ersetzen), speichern.
3. Oben die Funktion **`einrichten`** wählen → **Ausführen** → Zugriff erlauben. Im **Ausführungsprotokoll** steht das Passwort.
4. **Bereitstellen → Neue Bereitstellung → Web-App**: *Ausführen als* **Ich**, *Zugriff* **Jeder** → **Bereitstellen** → URL kopieren.
5. In Supabase unter **Edge Functions → Secrets** eintragen:

| Secret | Bedeutung |
|---|---|
| `GOOGLE_BRUECKE_URL` | die URL der Web-App aus Schritt 4 (endet auf `/exec`) |
| `GOOGLE_BRUECKE_PASSWORT` | das Passwort aus Schritt 3 |

Die Edge Function [`supabase/functions/google-docs`](supabase/functions/google-docs/index.ts) (**Verify JWT aus**) wird mit
`tools/deploy-google-docs.sh` bereitgestellt. Google erlaubt einem privaten Konto rund 250 neue Docs am Tag.
Wird der Code im Skript später geändert: **Bereitstellen → Bereitstellungen verwalten → Bearbeiten → Version: Neue Version**
(dann bleibt die URL gleich).

## Gut zu wissen

- Im kostenlosen Supabase-Tarif wird ein Projekt nach einer Woche ohne Nutzung pausiert.
  Im Supabase-Dashboard lässt es sich mit „Restore“ wieder starten, die Daten bleiben erhalten.
- Ab und zu unter **Einstellungen → Kanzlei → Daten sichern** eine Sicherung ziehen.
- Neue Versionen der Website lädt der Browser automatisch (siehe `update-check.js`).
  Bei Änderungen die Versionsnummer in `version.json`, `<meta name="app-version">` und
  bei den `?v=` in `index.html` erhöhen.
- Tastenkürzel: `/` oder `Strg`+`K` Suche und „Gehe zu“, `G` + Buchstabe Bereich wechseln (`G H` Heute, `G A` Akten, `G M` Mandanten, `G K` Kalender, `G G` Gesetze, `G S` Strafkatalog, `G N` Nigel, `G F` Finanzen, `G T` Team, `G P` Portale, `G E` Einstellungen), `N` neue Akte, `B` Benachrichtigungen, `K` KI-Assistent (im Arbeitsbereich: ins Eingabefeld), `Esc` Dialog bzw. KI-Assistent schließen,
  `?` zeigt die Übersicht aller Kürzel (auch für Akte, Kalender und Ermittlungswand). `Strg`+`Enter` in einem Textfeld
  speichert das Formular (z. B. Verlaufseintrag).
- Betragsfelder verstehen Kurzformen: `25k` = 25.000, `1,5 Mio` = 1.500.000. Die Suche findet `§249` auch als `§ 249`.
- Ein entfernter Tatvorwurf lässt sich in der Meldung **rückgängig** machen.
- **Nichts Ungespeichertes verlieren:** Wer ein geändertes Formular mit Esc, ✕ oder „Abbrechen“ schließt, wird gefragt;
  ebenso beim Abbrechen des Sachverhalts. Beim Schließen/Neuladen des Tabs fragt der Browser nach, solange ein Formular
  geändert oder ein Text angefangen ist (Verlaufseintrag, Sachverhalt, Nachricht, Gerichtssaal-Notiz, Aufgabe).
- **Ohne Internet:** Oben erscheint „Keine Internetverbindung“; kommt die Verbindung zurück, lädt die Seite alles frisch nach.
- „Bezahlt“ an einer Rechnung fragt kurz nach (Nummer und Betrag), weil es sofort bucht und den Mandanten benachrichtigt.
- Ab wann eine Akte als „liegen geblieben“ gilt (Standard 7 Tage), steht unter **Einstellungen → Kanzlei**.

## Sicherheit

- **Wer sieht was?** Ohne Anmeldung liefert die Datenbank nichts: Jede Tabelle hat Row Level Security,
  alle Regeln gelten nur für Angemeldete mit dem passenden Recht ihres Rangs. Neue Discord-Konten sehen
  erst nach der Freigabe etwas. Seit Update 19 sind auch die Datenbank-Funktionen ohne Login nicht aufrufbar.
- Der Schlüssel in `config.js` ist der öffentliche „publishable“ Key – er darf im Code stehen.
  Der `service_role`-/Secret-Key gehört **nie** ins Repository (nur in die Secrets der Edge Functions).
- **Neue Funktionen in SQL-Updates** brauchen kein eigenes `revoke` mehr (Update 19 hat die Standardrechte
  angepasst). Funktionen mit `security definer` müssen trotzdem selbst prüfen, wer angemeldet ist
  (`auth.uid()`, `hat_recht(…)`, `is_admin()`), und `set search_path = ''` haben.
- **Fremde Skripte** (supabase-js, Showdown, DOMPurify) werden in `index.html` mit Prüfsumme (`integrity`)
  geladen. Beim Wechsel auf eine neue Version die Prüfsumme neu berechnen, sonst lädt die Seite nicht:
  `curl -sL <URL> | openssl dgst -sha384 -binary | openssl base64 -A` und als `sha384-…` eintragen.
- Empfohlene Einstellungen außerhalb des Codes:
  - GitHub → **Settings → Branches**: Regel für `main` mit „Require a pull request before merging“
    (ohne Pflicht-Reviews, sonst kann man allein nicht mergen).
  - Supabase → **Authentication → Providers → Email**: Mindestlänge 8 Zeichen; „Prevent use of leaked
    passwords“ einschalten, falls der Tarif es anbietet (nur in bezahlten Tarifen).
  - Den Rang-Rechten `personal_schreiben` (Personal verwalten) nur vertrauten Rängen geben – wer es hat,
    kann Konten anlegen und Passwörter von Nicht-Admins setzen (seit Update 34 nicht mehr für Charaktere, die zu einem
    Discord-Konto gehören – die melden sich nur über Discord an).
- **Discord-Konten sind nicht übernehmbar (Update 34):**
  - Das Passwort eines Discord-Kontos lässt sich nur in dessen eigener Sitzung setzen, und nur höchstens eine Stunde nach
    einer Anmeldung mit Discord – nie aus einer Charakter-Sitzung heraus. Die private Discord-E-Mail sieht nur die Person selbst.
  - Supabase verknüpft eine Discord-Anmeldung automatisch mit einem vorhandenen Konto derselben bestätigten E-Mail. Damit
    niemand vorab ein Konto mit der E-Mail eines künftigen Mitglieds anlegen und so dessen Discord-Konto „erben“ kann, wird ein
    Discord-Konto nur für Logins geführt, die über Discord angelegt wurden (Trigger `personen_schutz`, Prüfung in der Edge
    Function `discord-pruefung`); Charaktere, Profile und StA-Zugänge mit angehängter Discord-Anmeldung verlieren alle Rechte.
  - Supabase → Authentication: Passwortänderung über die Schnittstelle nur mit aktuellem Passwort bzw. Bestätigung,
    keine Zwei-Faktor-Einrichtung (die Website nutzt beides nicht – so kann ein Fremder mit einer gestohlenen Sitzung
    weder das Passwort ändern noch einen zweiten Faktor unterschieben).
  - Nigel verschickt keine fremden Links und Direktnachrichten nur an geprüfte Discord-Konten; die Nigel-Automatik in GitHub
    gibt Claude Code keinen Zugriff auf den Discord-Bot-Token (siehe „Nigel auf Discord anpingen“).

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Grundgerüst (Kopfzeile, Schiene, Anmeldung, Dialoge) |
| `css/01-tokens.css` … `css/05-views.css` | Design „Registratur“: Farben und Schrift (Tokens), Grundstil, Gerüst (Schiene, Kopfzeile, Handy-Leiste), Bausteine, einzelne Seiten |
| `style.css` | ältere Grundregeln (unterste Ebene; die Dateien in `css/` gehen vor) |
| `js/util.js` | Hilfsfunktionen (sicheres HTML, Datum, Geld) |
| `js/data.js` | Laden, Live-Updates, Speichern |
| `js/forms.js` | Formulare und Dialoge |
| `js/app.js` | Anmeldung, Seitenwechsel, Tastenkürzel |
| `js/konto.js` | Discord-Anmeldung, Registrierung (Mitarbeiter oder Mandant), Charaktere beantragen/übernehmen, Charakter-Wechsel (Logo) |
| `js/portal.js` | Mandantenportal (was ein angemeldeter Mandant sieht: Akten, Termine, Dokumente, Nachrichten, Rechnungen, Anliegen/Notruf, Bewertung, Kontaktdaten) |
| `js/portal-verwaltung.js` | Mandantenportal aus Sicht der Kanzlei: Zugänge freigeben/zuordnen/sperren, Mitmandanten je Akte, „für Mandant sichtbar“, Anliegen/Notrufe bearbeiten, Bewertungen |
| `js/sta-portal.js` | Portal der Staatsanwaltschaft (was der StA-Zugang sieht: Übersicht mit Handlungsbedarf, Akten, Nachrichten, Verhandlungsstand, Unterlagen, Termine, Anfragen; Name der schreibenden Person) |
| `js/portale.js` | Portale: Übersicht (beide Portale, Freigaben, alle Fremdzugänge), Mandantenportal (Anliegen, Anträge, Bewertungen, Zugänge), Staatsanwaltschaft |
| `js/einstellungen.js` | Einstellungen: Persönlich, Kanzlei (Daten, Funktionen, Sicherung), Abläufe, Nigel |
| `js/shell.js` | App-Hülle: Ich-Menü, Brotkrumen, Suche mit „Gehe zu“ und „Zuletzt geöffnet“, „+ Neu“, Tastenkürzel `G` + Buchstabe |
| `js/sta-verwaltung.js` | Portal der Staatsanwaltschaft aus Sicht der Kanzlei: Reiter „Staatsanwaltschaft“ in der Akte, Portale → Staatsanwaltschaft (Arbeit und Zugang der StA) |
| `js/akten.js`, `js/mandanten.js`, `js/kalender.js`, `js/rechnungen.js`, `js/gesetzbuch.js`, `js/team.js`, `js/uebersicht.js` | die einzelnen Seiten |
| `js/gesetze.js` | Gesetze: Kachel-Übersicht, Gesetzbuch mit Paragraphen, Massenimport |
| `js/buchhaltung.js` | Buchhaltung: Grundbuch, Hauptbuch, Bilanz, GuV |
| `js/dokumente.js` | Vorlagen, Rechnung, Aktenblatt, Druck |
| `js/assistent.js` | KI-Assistent „Nigel“ (faltbares iFruit-Smartphone mit Chat, 3D-Faltanimation) |
| `js/nigel.js` | Nigels Arbeitsbereich: gespeicherte Chats, Modi, Kontext, Entwurf, Quellen, Vorlagen, Einstellungen |
| `assets/nigel.svg` | Avatar von Nigel (eigene Zeichnung) |
| `js/zusammenarbeit.js` | Wer ist online, Benachrichtigungen (Glocke), @-Erwähnungen |
| `js/pinnwand.js` | Pinnwand mit Lesebestätigung, „Team heute“ |
| `js/ablaeufe.js` | Abläufe (Checklisten), Wiedervorlage, Arbeit übergeben |
| `js/aufnahme.js` | Akte aus Material: Discord-Ticket/Polizeiakte einfügen, aufräumen, Nigel baut die Akte, Vorschau mit Häkchen |
| `supabase/functions/discord-pruefung/` | Edge Function: prüft nach der Discord-Anmeldung die Mitgliedschaft im Discord-Server |
| `tools/test-konten/` | lokaler Test für Update 11, 12, 20 und 22 (Nachbau der Supabase-Umgebung + Szenarien) |
| `supabase/functions/ki-assistent/` | Edge Function: Anmeldung, Rechte, KI-Budget, Arbeitsmodi, Kontext, Werkzeuge (Gesetze/Paragraphen/Akten finden), Anfrage an das eingestellte Modell (OpenRouter), Live-Fortschritt als Stream |
| `css/09-animationen.css`, `js/animationen.js` | Animationen (Seitenwechsel, Knöpfe, Meldungen, Kreis beim Design-Wechsel), Schalter „Animationen“ |
| `css/10-kawaii.css`, `js/kawaii.js`, `js/kawaii-toene.js` | Kawaii-Modus: Farben, Deko, Herzchen, Funkelspur, süße Töne (Web Audio) |
| `js/kawaii-mochi.js`, `js/kawaii-spiele.js`, `css/11-kawaii-spiele.css` | Maskottchen Mochi, Freunde, Glücksherzen, Geheimwörter, Stickeralbum |
| `js/kawaii-schatz.js`, `js/boxen.js`, `js/boxen-sonder.js`, `js/boxen-kisten.js`, `css/12-boxen.css`, `css/14-boxen-sonder.css` | Glücksboxen: Spielstand und Aufrufe, Boxen und Bühne, Sammlung/Teekessel/Gemeinsam/Grade, Zeichnungen der Kisten |
| `js/kawaii-katalog.js`, `js/kawaii-katalog-*.js` | Katalog der Glücksboxen: Grade, Boxen, Alben und alle Stücke |
| `js/kawaii-garderobe.js`, `js/kawaii-tapeten.js`, `js/kawaii-klangkiste.js`, `css/13-kawaii-designs.css` | Macht aus dem Katalog Bilder und Klänge: Mochis Fell, Hüte, Begleiter; Designs, Tapeten, Himmel, Mauszeiger; Klick-Klänge und Melodien |
| `tools/gluecksboxen/` | Katalog prüfen und ins SQL schreiben, Rezepte, Tests der Regeln, Zeitfenster und Wirtschaft (lokale Datenbank) |
| `assets/fonts/` | Archivo (Oberfläche), Newsreader (Dokumente und Gesetzestexte), JetBrains Mono, die Schreibschrift „Great Vibes“ für Unterschriften sowie Nunito und Fredoka für den Kawaii-Modus (alle SIL Open Font License) |
