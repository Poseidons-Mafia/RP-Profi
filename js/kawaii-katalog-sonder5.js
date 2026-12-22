// =============================================================
//  Wiwang Law – Glücksboxen-Katalog, Sondergrade III
//  Nachschub für Fahndungsliste (flüchtig), Asservatenkammer (Relikte)
//  und Giftschrank (verflucht)
//  Schreibweise der Einträge: siehe js/kawaii-katalog-sonder.js
// =============================================================

// ---------- Flüchtig ----------
album({ id: "fahndung" }, {
  fluechtig: {
    sticker: [
      ["siebennachsieben", "🍀", "Sieben nach sieben", "Zwei Siebenen. Eine für jeden Strumpf.", { mit: "🕖", zeit: { std: [7, 8], min: [5, 10] } }],
      ["highnoon", "🤠", "Zwölf Uhr mittags", "Zwei Hungrige. Eine Mikrowelle. Stille.", { mit: "🌵", zeit: { std: [12, 13], min: [0, 10] } }],
      ["fuenfuhrfuenfundfuenfzig", "🖐️", "5:55 Uhr", "Fünf Minuten vor dem Wecker wach. Natürlich.", { mit: "⏰", zeit: { std: [5, 6], min: [50, 60] } }],
      ["viernullen", "🥚", "00:00 Uhr", "Vier Nullen. Alles auf Anfang.", { mit: "🕛", zeit: { std: [0, 1], min: [0, 5] } }],
      ["abendnachrichten", "📡", "Die Abendnachrichten", "Guten Abend, meine Damen und Herren und Hasen.", { mit: "🕗", zeit: { std: [20, 21], min: [0, 15] } }],
      ["fruehschwimmer", "🏊", "Frühschwimmer*in", "Um sechs. Freiwillig. Bitte melden.", { mit: "🌅", zeit: { std: [6, 8] } }],
      ["zweitesfruehstueck", "🥯", "Zweites Frühstück", "Das erste war nur zur Probe.", { mit: "2️⃣", zeit: { std: [9, 11] } }],
      ["siesta", "🛌", "Siesta", "Anderswo wäre das Arbeitszeit.", { mit: "☀️", zeit: { std: [13, 15] } }],
      ["feierabendstau", "🚥", "Feierabendstau", "Alle wollen heim. Alle gleichzeitig. Alle links.", { mit: "😤", zeit: { std: [16, 19], tage: [1, 2, 3, 4, 5] } }],
      ["sonntagskrimi", "🕵️", "Sonntagskrimi", "Der Gärtner hat diesmal ein Alibi.", { mit: "📺", zeit: { tage: [7], std: [20, 22] } }],
      ["erstervogel", "🐦", "Der allererste Vogel", "Singt. Um vier. Warum?", { mit: "🎵", zeit: { std: [4, 5] } }],
      ["dienstagsyoga", "🧘", "Dienstagsyoga", "Übung drei: herabschauender Hase.", { mit: "🐰", zeit: { tage: [2], std: [17, 20] } }],
      ["halbzeitwoche", "🍊", "Halbzeit der Woche", "Orangenstücke an der Seitenlinie. Trikottausch in der Küche.", { mit: "⏸️", zeit: { tage: [3], std: [12, 13] } }],
      ["kleinerfreitag", "🐟", "Der kleine Freitag", "Donnerstagabend. Noch nicht ganz ausgewachsen.", { mit: "🤏", zeit: { tage: [4], std: [17, 24] } }],
      ["samstagsbad", "🛁", "Samstagabend in der Wanne", "Einmal die Woche, ob nötig oder nicht.", { mit: "🦆", zeit: { tage: [6], std: [18, 22] } }],
      ["autowaesche", "🚗", "Autowäsche am Samstag", "Danach regnet es. Immer.", { mit: "🧽", zeit: { tage: [6], std: [10, 16] } }],
      ["sonntagsspaziergang", "🚶", "Sonntagsspaziergang", "Mit der ganzen Familie. Unter Protest.", { mit: "🌳", zeit: { tage: [7], std: [14, 17] } }],
      ["monatsabschluss", "📊", "Monatsabschluss", "Die Zahlen stimmen. Fast. Eine nicht.", { mit: "🔥", zeit: { tag: [30, 31] } }],
      ["schnapszahltag", "👯", "Schnapszahltag", "Nur am 11. und am 22. Doppelt hält besser.", { mit: "🗓️", zeit: { tag: [11, 22] } }],
      ["gluecksieben", "7️⃣", "Die Glückssieben", "Dreimal im Monat. Glück zum Eintragen in den Kalender.", { mit: "🍀", zeit: { tag: [7, 17, 27] } }],
      ["primzahltag", "🧮", "Primzahltag", "Nur durch sich selbst teilbar. Wie manche in Zimmer 3.", { mit: "👑", zeit: { tag: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31] } }],
      ["januarbrokkoli", "🥦", "Der Januar-Brokkoli", "Weiß genau, dass er im Februar wieder allein ist.", { mit: "💪", zeit: { mon: [1] } }],
      ["faschingsclown", "🤡", "Faschingsclown", "Lustig. Laut Kalender.", { mit: "🎈", zeit: { mon: [2] } }],
      ["fruehjahrsputz", "🪣", "Frühjahrsputz", "Unter dem Sofa: ein zweites Sofa.", { mit: "🌷", zeit: { mon: [3] } }],
      ["aprilwetter", "🌦️", "Aprilwetter", "Sonne, Hagel, Regenbogen. Und das vor zehn.", { mit: "🤪", zeit: { mon: [4] } }],
      ["maikaefer", "🐞", "Maikäfer auf Durchreise", "Kommt alle vier Jahre. Parkt schlecht.", { mit: "🌿", zeit: { mon: [5] } }],
      ["johannisfeuer", "🔥", "Johannisfeuer", "Drüberspringen auf eigene Gefahr.", { mit: "🌿", zeit: { von: "06-21", bis: "06-25" } }],
      ["freibadpommes", "🍟", "Pommes vom Beckenrand", "Mit Chlor und Sand. Drei Sterne.", { mit: "🏊", zeit: { mon: [7] } }],
      ["wunschnacht", "🌠", "Nacht der tausend Wünsche", "Bitte einzeln, leise und mit Decke.", { mit: "🤞", zeit: { von: "08-10", bis: "08-14" } }],
      ["erstklaessler", "🏫", "Der allererste Schultag", "Die Tüte ist größer als das Kind.", { mit: "🍭", zeit: { mon: [9] } }],
      ["dritteroktober", "🥨", "Der dritte Oktober", "Einmal im Jahr sind sich alle einig: frei.", { mit: "🎆", zeit: { von: "10-03", bis: "10-03" } }],
      ["kuerbissuppe", "🥣", "Kürbissuppe", "Zum vierten Mal diese Woche.", { mit: "🎃", zeit: { mon: [10] } }],
      ["novembergrau", "😶", "Novembergrau", "Vierzig Töne. Alle grau.", { mit: "🌫️", zeit: { mon: [11] } }],
      ["laternenumzug", "🏮", "Laternenumzug", "Rabimmel, rabammel, rabumm. Dreimal um den Block.", { mit: "🧒", zeit: { von: "11-08", bis: "11-12" } }],
      ["plaetzchenduft", "🍪", "Plätzchenduft", "Von drei Blechen hat eins überlebt.", { mit: "🎄", zeit: { mon: [12] } }],
      ["marktpunsch", "☕", "Punsch auf dem Weihnachtsmarkt", "Die Tasse kostet Pfand. Und das Gefühl in den Fingern.", { mit: "🎄", zeit: { von: "11-25", bis: "12-23" } }],
      ["heiligabend", "🎄", "Heiligabend, 18 Uhr", "Kartoffelsalat mit Würstchen. Keine Fragen.", { mit: "🥔", zeit: { von: "12-24", bis: "12-24" } }],
      ["weltnudeltag", "🍝", "Weltnudeltag", "Der 25. Oktober. Wirklich wahr. Guten Appetit.", { mit: "🌍", zeit: { von: "10-25", bis: "10-25" } }],
      ["weltlachtag", "😂", "Weltlachtag", "Erster Sonntag im Mai. Kein Witz.", { mit: "🌍", zeit: { tage: [7], tag: [1, 2, 3, 4, 5, 6, 7], mon: [5] } }],
      ["admintag", "🖥️", "Tag der Systemadministration", "Letzter Freitag im Juli. Sag einfach mal danke.", { mit: "🎂", zeit: { tage: [5], tag: [25, 26, 27, 28, 29, 30, 31], mon: [7] } }],
      ["butterbrottag", "🧈", "Tag des Butterbrots", "Letzter Freitag im September. Gehört zur Allgemeinbildung.", { mit: "🍞", zeit: { tage: [5], tag: [24, 25, 26, 27, 28, 29, 30], mon: [9] } }],
      ["welttagbuch", "📖", "Welttag des Buches", "23. April. Kapitel eins, los geht’s.", { mit: "🌹", zeit: { von: "04-23", bis: "04-23" } }],
      ["weltknuddeltag", "🤗", "Weltknuddeltag", "21. Januar. Bitte vorher fragen.", { mit: "🗓️", zeit: { von: "01-21", bis: "01-21" } }],
      ["letzteminute", "🏃", "Die allerletzte Minute", "Keuch. Gerade noch so.", { mit: "⏰", zeit: { min: [58, 60] } }],
    ],
    titel: [
      ["erstermensch", "🌅", "Erster Mensch im Büro", "Hat die Kaffeemaschine geweckt.", { zeit: { std: [5, 8] } }],
      ["lichtaus", "💡", "Macht hier abends das Licht aus", "", { zeit: { std: [20, 24] } }],
      ["reiffuerdieinsel", "🏝️", "Reif für die Insel", "", { zeit: { mon: [7, 8] } }],
      ["gutevorsaetze", "💪", "Hat gute Vorsätze (noch)", "", { zeit: { mon: [1] } }],
      ["naerrisch", "🎭", "Närrische Hoheit", "", { zeit: { mon: [2] } }],
      ["fruehblueher", "🌷", "Gehört zu den Frühblühern", "", { zeit: { mon: [3, 4] } }],
      ["nudelnmitnichts", "🍝", "Isst seit Montag Nudeln mit nichts", "Bis zum Ersten sind es nur noch drei Tage.", { zeit: { tag: [28, 29, 30, 31] } }],
      ["keingeschenk", "🎁", "Hat noch kein einziges Geschenk", "Ruhig bleiben. Socken gehen immer.", { zeit: { von: "12-10", bis: "12-24" } }],
      ["freitagsgesicht", "😄", "Trägt heute das Freitagsgesicht", "", { zeit: { tage: [5] } }],
      ["sonntagabendblues", "🎷", "Hat den Sonntagabend-Blues", "", { zeit: { tage: [7], std: [17, 24] } }],
    ],
    hut: [
      ["schnitzkuerbis", "🎃", "Geschnitzter Kürbis", "Drinnen flackert ein Teelicht. Oder eine Idee.", { zeit: { von: "10-20", bis: "11-02" }, svg: '<path d="M57 15q-2-9 6-13l5 3q-6 3-5 10z" fill="#7ccf6a" stroke="#3f7d36" stroke-width="1.6" stroke-linejoin="round"/><path d="M60 14q-35-4-35 20 0 17 15 20 20-4 40 0 15-3 15-20 0-24-35-20z" fill="#ff9f45" stroke="#b8561c" stroke-width="1.8" stroke-linejoin="round"/><path d="M45 16q-11 18-3 37M75 16q11 18 3 37M60 14v8" fill="none" stroke="#e07a28" stroke-width="2" stroke-linecap="round"/><g fill="#fff0a0" stroke="#8a3a10" stroke-width="1.4" stroke-linejoin="round"><path d="M43 33l6-8 6 8zM65 33l6-8 6 8z"/><path d="M41 38q19 9 38 0l-4 8-5-2-3 4-4-3-3 3-3-3-4 3-3-4-5 2z"/></g>' }],
      ["cocktailschirm", "🍹", "Cocktailschirmchen", "Schützt vor Sonne, Regen und Ernsthaftigkeit.", { zeit: { mon: [6, 7, 8] }, svg: '<path d="M60 10v44" stroke="#c98a4c" stroke-width="3.4" stroke-linecap="round"/><path d="M60 9Q27 12 20 39q7-4 13 0 6-5 13-1 7-4 14 0 7-4 14 0 7-4 13 1 6-4 13 0Q93 12 60 9z" fill="#ffd23d" stroke="#c9508c" stroke-width="1.8" stroke-linejoin="round"/><path d="M60 9Q41 14 33 39q6-5 13-1Q48 18 60 9zM60 9q14 9 14 29 7-4 13 1Q79 14 60 9zM60 9q-3 14 0 29" fill="#ff8cc6" stroke="#c9508c" stroke-width="1.4" stroke-linejoin="round"/><circle cx="60" cy="7" r="4.6" fill="#ef4b5f" stroke="#9c2438" stroke-width="1.5"/><path d="M61 3q3-2 6-1" fill="none" stroke="#4f9a3f" stroke-width="1.8" stroke-linecap="round"/>' }],
    ],
    hals: [
      ["skibrille", "🥽", "Skibrille um den Hals", "Auf der Piste gesehen worden: einmal.", { zeit: { mon: [12, 1, 2] }, svg: '<path d="M17 89q43 25 86 0" fill="none" stroke="#2f5f9f" stroke-width="8.6" stroke-linecap="round"/><path d="M17 89q43 25 86 0" fill="none" stroke="#6fa8ff" stroke-width="5.4" stroke-linecap="round" stroke-dasharray="9 5"/><path d="M39 96h42q6 0 6 8 0 12-11 12-8 0-11-5-2-3-5-3t-5 3q-3 5-11 5-11 0-11-12 0-8 6-8z" fill="#ff9a5c" stroke="#3b4258" stroke-width="2.2" stroke-linejoin="round"/><path d="M41 100h38q4 0 4 5 0 7-7 7-6 0-8-4-3-4-8-4t-8 4q-2 4-8 4-7 0-7-7 0-5 4-5z" fill="#ffc98f"/><path d="M42 107l6-6M47 109l7-7M71 106l5-5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' }],
      ["osterglocken", "🌼", "Osterglocken-Kranz", "Läuten nicht. Ausprobiert.", { zeit: { mon: [3, 4] }, svg: '<path d="M18 90q42 27 84 0" fill="none" stroke="#5fae5a" stroke-width="4.6" stroke-linecap="round"/><g fill="#8fd97a" stroke="#4f9a3f" stroke-width="1.2" stroke-linejoin="round"><path d="M27 97q-8 3-9 11 9-1 9-11zM45 105q-6 5-4 12 7-4 4-12zM75 105q6 5 4 12-7-4-4-12zM93 97q8 3 9 11-9-1-9-11z"/></g><g fill="#ffe066"><circle cx="24" cy="89.3" r="2.9"/><circle cx="27.5" cy="91.9" r="2.9"/><circle cx="26.2" cy="96" r="2.9"/><circle cx="21.8" cy="96" r="2.9"/><circle cx="20.5" cy="91.9" r="2.9"/></g><circle cx="24" cy="93" r="2.2" fill="#ff9a3c"/><g fill="#ffe066"><circle cx="41" cy="97" r="3.1"/><circle cx="44.8" cy="99.8" r="3.1"/><circle cx="43.3" cy="104.2" r="3.1"/><circle cx="38.7" cy="104.2" r="3.1"/><circle cx="37.2" cy="99.8" r="3.1"/></g><circle cx="41" cy="101" r="2.3" fill="#ff9a3c"/><g fill="#ffe066"><circle cx="60" cy="100.7" r="3.4"/><circle cx="64.1" cy="103.7" r="3.4"/><circle cx="62.6" cy="108.5" r="3.4"/><circle cx="57.4" cy="108.5" r="3.4"/><circle cx="55.9" cy="103.7" r="3.4"/></g><circle cx="60" cy="105" r="2.5" fill="#ff9a3c"/><g fill="#ffe066"><circle cx="79" cy="97" r="3.1"/><circle cx="82.8" cy="99.8" r="3.1"/><circle cx="81.3" cy="104.2" r="3.1"/><circle cx="76.7" cy="104.2" r="3.1"/><circle cx="75.2" cy="99.8" r="3.1"/></g><circle cx="79" cy="101" r="2.3" fill="#ff9a3c"/><g fill="#ffe066"><circle cx="96" cy="89.3" r="2.9"/><circle cx="99.5" cy="91.9" r="2.9"/><circle cx="98.2" cy="96" r="2.9"/><circle cx="93.8" cy="96" r="2.9"/><circle cx="92.5" cy="91.9" r="2.9"/></g><circle cx="96" cy="93" r="2.2" fill="#ff9a3c"/>' }],
    ],
    fell: [
      ["kuerbis", "🎃", "Kürbis-Mochi", "Innen hohl? Frechheit.", { zeit: { mon: [10, 11] }, farben: ["#ffc88f", "#c96a1f"], innen: "#ffe3c0", muster: "streifen", mf: "#f79a45" }],
      ["sommersprossen", "☀️", "Sommersprossen-Mochi", "Jede einzelne vom letzten Freibadbesuch.", { zeit: { mon: [6, 7, 8] }, farben: ["#ffe9d6", "#dba27a"], innen: "#ffc9b0", muster: "punkte", mf: "#e0a878" }],
    ],
    design: [
      ["mittsommernacht", "🌿", "Mittsommernacht", "Es wird einfach nicht dunkel. Niemand beschwert sich.", { zeit: { von: "06-18", bis: "06-26" }, farben: ["#f0a85a", "#7f9cf0"], flair: "sterne", nacht: true }],
      ["novembernebel", "🌫️", "Novembernebel", "Man sieht die eigene Akte vor Augen nicht.", { zeit: { mon: [11] }, farben: ["#7f8aa3", "#b9a58f"], flair: "nebel" }],
    ],
    himmel: [
      ["kastanienregen", "🌰", "Kastanienregen", "Unter Bäumen gilt jetzt Helmpflicht.", { zeit: { mon: [9, 10] }, zeichen: ["🌰", "🍂", "🍃", "🌰"], farben: ["#c98a4c"], gang: "fallen" }],
      ["schwalbenflug", "🌾", "Schwalbenflug", "Fliegen sie tief, regnet es. Fliegen sie hoch, auch.", { zeit: { mon: [5, 6, 7, 8] }, zeichen: ["🐦", "☁️", "🐦", "🌾"], farben: ["#8fc4e8"], gang: "ziehen" }],
    ],
    effekt: [["mitternachtsfunken", "🕛", "Mitternachtsfunken", "Funkelt nur, wenn vernünftige Leute schlafen.", { zeit: { std: [23, 3] }, zeichen: ["🕛", "✨", "🌙", "✦"], farben: ["#9fb4ff", "#ffe58a"], extra: 4 }]],
    klick: [
      ["eiswuerfel", "🧊", "Klirrende Eiswürfel", "Das Geräusch von 32 Grad im Schatten.", { zeit: { mon: [6, 7, 8] }, klang: [["s", 2750, 2700, 0, 0.1, 0.3], ["s", 3420, 3380, 0.06, 0.09, 0.22], ["s", 2980, 2920, 0.17, 0.1, 0.26], ["s", 3700, 3640, 0.22, 0.12, 0.18]] }],
      ["laubrascheln", "🍂", "Rascheln im Laub", "Ein Igel. Oder dein Schlüssel.", { zeit: { mon: [9, 10, 11] }, klang: [["r", 2600, 1400, 0, 0.09, 0.4], ["r", 3400, 1800, 0.08, 0.1, 0.34], ["r", 2200, 1200, 0.2, 0.12, 0.36], ["r", 3000, 1500, 0.33, 0.12, 0.26]] }],
    ],
    melodie: [["ihrkinderlein", "🎄", "Ihr Kinderlein, kommet", "Zweite Strophe: Alle summen.", { zeit: { mon: [12] }, noten: "G4 | G4:2 E4 G4 | G4:2 E4 G4 | F4:2 D4 F4 | E4:3 G4 | G4:2 E4 G4 | G4:2 E4 G4 | F4:2 D4 F4 | E4:3", tempo: 300, welle: "s" }]],
    spruch: [
      ["osterhasenvertretung", "🐣", "Mochi vertritt den Osterhasen", "Krankheitsbedingt. Die Eier sind noch nicht alle.", { zeit: { von: "03-20", bis: "04-25" }, sprueche: ["Ich bin nur die Vertretung. Wo ist das Lager?", "Warm? Kalt? Ganz kalt. Ach, das sag ich nicht.", "Dreihundert Eier! Mit DIESEN Pfoten!", "Ich hab eins so gut versteckt, dass ich es selbst suche.", "Nein, Hasen legen keine Eier. Ja, ich hab nachgelesen.", "Das blaue ist aus Versehen gegessen worden. Von mir.", "Wer hat das Ei in den Drucker gelegt? Ich? Ich.", "Schokolade zählt als Bezahlung. Vorkasse.", "Such! Such! … Ich meine: Viel Freude beim Suchen.", "Nächstes Jahr macht das wieder der Kollege."] }],
      ["gruselmochi", "🎃", "Grusel-Mochi", "Süßes oder Aktennotiz!", { zeit: { von: "10-20", bis: "11-02" }, sprueche: ["Buh! … Erschreckt? Ein bisschen? Bitte?", "Süßes oder Saures oder Schriftsatz!", "Unter deinem Schreibtisch wohnt jemand. Ich. Hallo.", "Huhuuu! Ich bin der Geist der offenen Posten!", "Ich hab mich verkleidet. Als Hase mit Schleife.", "Hörst du das Knarren? Das ist der Bürostuhl. Oder?", "Meine Kürbislaterne schaut mich komisch an.", "Es war einmal eine Frist … und sie war schon ABGELAUFEN!", "Drei Bonbons, und ich verrate dem Vampir nichts.", "Heute Nacht gehen alle Akten von allein nach Hause."] }],
    ],
    zeiger: [["feierabendpfeil", "🏃", "Feierabendpfeil", "Zeigt ausschließlich zum Ausgang.", { zeit: { std: [16, 20], tage: [1, 2, 3, 4, 5] }, farben: ["#ffd9a8", "#d1571c"], emoji: "🏃" }]],
  },
});

// ---------- Relikte ----------
album({ id: "asservaten" }, {
  relikt: {
    sticker: [
      ["himmelsscheibe", "🌌", "Himmelsscheibe", "Der erste Bildschirmhintergrund der Welt.", { mit: "🥏", teile: 6 }],
      ["roemerknoellchen", "🏛️", "Römischer Strafzettel", "Streitwagen im Halteverbot. XII Sesterzen.", { mit: "🧾", teile: 4 }],
      ["wikingerschiff", "🛶", "Wikingerschiff", "Leicht gebraucht, ein Vorbesitzer, minimal angezündet.", { mit: "🛡️", teile: 7 }],
      ["knochenfloete", "🎶", "Flöte aus Knochen", "Vierzigtausend Jahre alt. Der Ton auch.", { mit: "🦴", teile: 4 }],
      ["grammophon", "🎺", "Grammophon", "Lauter ging nur mit mehr Trichter.", { mit: "💿", teile: 6 }],
      ["schreibmaschine", "⌨️", "Schreibmaschine", "Tastatur und Drucker in einem. Die Zukunft von gestern.", { mit: "📜", teile: 6 }],
      ["morsetaste", "📡", "Morsetaste", "Kurz, kurz, lang. Heißt: Mittagessen.", { mit: "➖", teile: 4 }],
      ["erstesselfie", "📷", "Das erste Selfie", "Bitte lächeln! Und jetzt zwölf Minuten so bleiben.", { mit: "🎩", teile: 5 }],
      ["bleilettern", "🔤", "Kasten voller Bleilettern", "Das ß fehlt. Deshalb: „Grosse Strasse gesperrt“.", { mit: "🧱", teile: 5 }],
      ["grossvatersuhr", "⏲️", "Großvaters Taschenuhr", "Geht falsch. Aber mit Würde.", { mit: "🎩", teile: 4 }],
      ["mondcheckliste", "🚀", "Checkliste vom Mondflug", "Punkt 38: Aussteigen nicht vergessen.", { mit: "📋", teile: 5 }],
      ["pustemodul", "👾", "Spielmodul zum Reinpusten", "Pusten hat nie geholfen. Alle haben gepustet.", { mit: "🌬️", teile: 3 }],
      ["klapphandy", "📱", "Klapphandy", "Nie wieder war Auflegen so befriedigend.", { mit: "🦴", teile: 3 }],
      ["videothekausweis", "🎫", "Videothekausweis", "Ein Film noch offen. 9.214 Tage Verzug.", { mit: "📼", teile: 3 }],
      ["atlantisziegel", "🧱", "Ziegel aus Atlantis", "Immer noch feucht.", { mit: "🌊", teile: 5 }],
      ["mammutzahn", "🦣", "Backenzahn eines Mammuts", "Kariesfrei. Limo kam erst später.", { mit: "🦷", teile: 4 }],
      ["sphinxnase", "👃", "Die Nase der Sphinx", "Lag all die Jahre im Fundbüro.", { mit: "🦁", teile: 3 }],
      ["venusarme", "💪", "Die Arme der Venus", "Beide! Sie hielt die ganze Zeit ein Brötchen.", { mit: "🗿", teile: 2 }],
      ["indienkarte", "🗺️", "Seekarte mit Ziel „Indien“", "Knapp daneben.", { mit: "🤷", teile: 4 }],
      ["ersterdruckfehler", "📖", "Der erste Druckfehlre", "Gutenberg schwieg drei Tage.", { mit: "❌", teile: 4 }],
      ["schnabelmaske", "🐦", "Pestarztmaske", "Mindestabstand: eine Nasenlänge. Eine sehr lange.", { mit: "🩺", teile: 5 }],
      ["monalisabrauen", "🖼️", "Augenbrauen der Mona Lisa", "Nie gemalt? Doch. Nur verlegt.", { mit: "🤨", teile: 3 }],
      ["bostontee", "📦", "Teekiste aus Boston, 1773", "Nigel möchte nicht darüber sprechen.", { mit: "🫖", teile: 5 }],
      ["mauerstueck", "🧱", "Ein Stück der Mauer", "Heute zum Glück nur noch ein Briefbeschwerer.", { mit: "🎨", teile: 3 }],
      ["urordner", "🗂️", "Der erste Aktenordner", "Enthält nur das Trennblatt.", { mit: "🦖", teile: 6 }],
      ["bumerang", "🪃", "Bumerang", "Kam 1887 zurück. Seitdem zufrieden.", { teile: 3 }],
      ["seidenstrassenrechnung", "🐪", "Spesenabrechnung der Seidenstraße", "2.000 Kilometer Kamel, 400 Datteln, ein Missverständnis.", { mit: "🧾", teile: 5 }],
      ["ritterzeugnis", "📜", "Arbeitszeugnis eines Ritters", "„Er bemühte sich stets, den Drachen zu treffen.“", { mit: "⚔️", teile: 4 }],
      ["azteken", "🌽", "Kalender mit Weltuntergang", "Endet 2012. Danach war kein Platz mehr auf dem Stein.", { mit: "🗓️", teile: 6 }],
      ["ersterkeks", "🍪", "Fossiler Keks", "Aus der Jungsteinzeit. Noch knusprig.", { mit: "🦴", teile: 5 }],
    ],
    titel: [
      ["telefonnummern", "☎️", "Kennt Telefonnummern auswendig", "Drei Stück. Eine davon ist die Zeitansage.", { teile: 3 }],
      ["zurueckspuler", "📼", "Spult vor der Rückgabe zurück", "Mit dem Bleistift, wenn es sein muss.", { teile: 3 }],
    ],
    hut: [
      ["melone", "🎩", "Melone", "Der Hut. Nicht das Obst. Das wurde geklärt.", { teile: 3, svg: '<path d="M33 49q-2-29 27-29t27 29z" fill="#6a5a78" stroke="#2f2740" stroke-width="2" stroke-linejoin="round"/><path d="M42 36q3-10 13-12" fill="none" stroke="#a596b8" stroke-width="3.4" stroke-linecap="round"/><path d="M32 41q28 8 56 0l1 8H31z" fill="#c2425a" stroke="#2f2740" stroke-width="1.6" stroke-linejoin="round"/><path d="M19 45q-1 9 12 10 29 4 58 0 13-1 12-10-5 5-12 5-29 3-58 0-7 0-12-5z" fill="#5a4b68" stroke="#2f2740" stroke-width="1.9" stroke-linejoin="round"/>' }],
      ["grammophon", "🎺", "Grammophontrichter", "Spielt nur ein Lied. Rauscht dafür zwei.", { teile: 5, svg: '<path d="M34 42h44l3 12H31z" fill="#b5783f" stroke="#6b3f1c" stroke-width="1.8" stroke-linejoin="round"/><path d="M37 48h38" stroke="#dba36a" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="54" cy="41" rx="21" ry="4.6" fill="#4a4258" stroke="#241f33" stroke-width="1.5"/><ellipse cx="54" cy="41" rx="6" ry="1.6" fill="#ff8cc6"/><path d="M50 39q-3-9 4-13l5 3q-6 3-4 10z" fill="#e0b13f" stroke="#96700f" stroke-width="1.5" stroke-linejoin="round"/><path d="M52 27q-2-3 1-5Q68 20 79 4q14 8 17 24-18-3-39 2-4 0-5-3z" fill="#ffd23d" stroke="#96700f" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="88" cy="16" rx="6" ry="14.5" transform="rotate(-35 88 16)" fill="#e8a91c" stroke="#96700f" stroke-width="1.7"/><path d="M60 25q12-4 19-13" fill="none" stroke="#fff3b8" stroke-width="2.6" stroke-linecap="round"/>' }],
    ],
    hals: [["taschenuhrkette", "⏲️", "Taschenuhr an der Kette", "Tickt nur, wenn jemand zuhört.", { teile: 4, svg: '<path d="M22 91q12 13 31 15" fill="none" stroke="#96700f" stroke-width="4" stroke-linecap="round"/><path d="M22 91q12 13 31 15" fill="none" stroke="#ffd23d" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="3.6 2.8"/><path d="M98 91q-12 13-31 15" fill="none" stroke="#96700f" stroke-width="4" stroke-linecap="round"/><path d="M98 91q-12 13-31 15" fill="none" stroke="#ffd23d" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="3.6 2.8"/><path d="M57 98h6v-3q-3-2-6 0z" fill="#ffd23d" stroke="#96700f" stroke-width="1.3"/><circle cx="60" cy="107.5" r="10" fill="#ffd23d" stroke="#96700f" stroke-width="1.8"/><circle cx="60" cy="107.5" r="7.2" fill="#fffdf2" stroke="#c99a1c" stroke-width="1"/><path d="M60 103.5v4l3 1.8" fill="none" stroke="#3b3346" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><g fill="#3b3346"><circle cx="60" cy="101.7" r=".7"/><circle cx="65.8" cy="107.5" r=".7"/><circle cx="60" cy="113.3" r=".7"/><circle cx="54.2" cy="107.5" r=".7"/></g>' }]],
    fell: [["bernstein", "🟠", "Bernstein-Mochi", "In der Mitte sitzt eine sehr alte Mücke. Sie wartet.", { teile: 5, farben: ["#ffd99a", "#c9781c"], innen: "#fff0cc", muster: "glasur", mf: "#ffb347" }]],
    design: [["testbild", "📺", "Testbild", "Sendeschluss. Gute Nacht, liebe Zuschauerinnen und Zuschauer.", { teile: 3, farben: ["#2a9fb5", "#f0c419"], flair: "streifen" }]],
    muster: [["keilschrift", "🪨", "Keilschrift", "Übersetzt: „Brot. Bier. Beschwerde über Brot und Bier.“", { teile: 4, k: 112, h: 92, m: '<path d="M0 8h112M0 54h112" stroke="B" stroke-width="2.4" stroke-opacity=".7"/><g fill="A"><path d="M8 18h11l-5.5 6zM12.5 22h2v20h-2zM24 18h11l-5.5 6zM28.5 22h2v20h-2zM42 22v11l6-5.5zM46 26.5h20v2H46zM42 35v11l6-5.5zM46 39.5h20v2H46zM74 18h11l-5.5 6zM78.5 22h2v20h-2zM92 18v10l5.5-5zM96 22h12v2H96zM92 32v10l5.5-5zM96 36h12v2H96z"/></g><g fill="B"><path d="M8 64v11l6-5.5zM12 68.5h20v2H12zM8 77v11l6-5.5zM12 81.5h20v2H12zM40 62h11l-5.5 6zM44.5 66h2v20h-2zM56 62h11l-5.5 6zM60.5 66h2v20h-2zM74 64v10l5.5-5zM78 68h12v2H78zM74 77v10l5.5-5zM78 81h12v2H78zM97 62h11l-5.5 6zM101.5 66h2v20h-2z"/></g>' }]],
    klick: [
      ["schreibmaschine", "⌨️", "Zeilenende", "Tacktacktack – pling!", { teile: 3, klang: [["r", 3400, 1700, 0, 0.03, 0.55], ["t", 1700, 1300, 0, 0.03, 0.26], ["r", 2900, 1400, 0.1, 0.03, 0.45], ["t", 1500, 1200, 0.1, 0.03, 0.22], ["r", 3500, 1700, 0.2, 0.03, 0.55], ["s", 2093, 2090, 0.34, 0.5, 0.3]] }],
      ["morsen", "📡", "Morsezeichen", "Dit-dit-dit-daaah. Klingt wichtig.", { teile: 3, klang: [["s", 720, 720, 0, 0.06, 0.34], ["s", 720, 720, 0.12, 0.06, 0.34], ["s", 720, 720, 0.24, 0.06, 0.34], ["s", 720, 720, 0.36, 0.22, 0.34]] }],
    ],
    melodie: [["scarborough", "🌿", "Scarborough Fair", "Petersilie, Salbei, Rosmarin und Thymian. Ein Einkaufszettel.", { teile: 4, noten: "D4:2 D4 | A4:2 A4 | E4:1.5 F4:0.5 E4 | D4:3 | A4 C5 | D5:2 C5 | A4 B4 G4 | A4:3", tempo: 290, welle: "t" }]],
  },
});

// ---------- Verflucht ----------
album({ id: "giftschrank" }, {
  verflucht: {
    titel: [
      ["urlaubsfotos", "📸", "Zeigt ungefragt Urlaubsfotos", "Alle 1.400."],
      ["hupt", "🚗", "Hupt, sobald es grün wird"],
      ["aufzugknopf", "🛗", "Drückt den Aufzugknopf dreimal", "Damit er weiß, dass es eilig ist."],
      ["zahnpastatube", "🧴", "Drückt die Zahnpasta in der Mitte"],
      ["nurganzkurz", "⏱️", "„Hast du kurz?“ (45 Minuten)"],
      ["klorollefalsch", "🧻", "Hängt die Klorolle falsch herum auf", "Beide Seiten fühlen sich angesprochen."],
      ["letzterschluck", "☕", "Lässt genau einen Schluck in der Kanne"],
      ["zweiparkplaetze", "🅿️", "Parkt auf zwei Plätzen"],
      ["aufdiespuelmaschine", "🍽️", "Stellt alles AUF die Spülmaschine", "Hinein wäre zu persönlich."],
      ["nurdaumen", "👍", "Antwortet nur mit Daumen hoch"],
      ["ladenneun", "🔋", "Geht mit 9 % Akku aus dem Haus"],
      ["podcast", "🎙️", "Erzählt gleich vom eigenen Podcast"],
    ],
    design: [
      ["blinkebanner", "🚧", "Homepage von 1999", "Beste Ansicht: gar nicht.", { farben: ["#d9bd00", "#d01fbf"], flair: "neon" }],
      ["kaugummisohle", "👞", "Kaugummi unter der Sohle", "Zieht Fäden. Und Blicke.", { farben: ["#d9819f", "#8f877c"], flair: "punkte" }],
      ["strumpfhosenbeige", "🧦", "Strumpfhosenbeige", "Zwickt schon beim Hinsehen.", { farben: ["#c49a78", "#a8927f"], flair: "glanz" }],
    ],
    muster: [
      ["bilderraetsel", "🚦", "Bitte alle Ampeln anklicken", "Zählt der Mast dazu? Niemand weiß es.", { k: 120, m: '<g fill="none" stroke="A" stroke-width="3" stroke-linejoin="round"><path d="M6 6h32v32H6zM44 6h32v32H44zM82 6h32v32H82zM6 44h32v32H6zM44 44h32v32H44zM82 44h32v32H82zM6 82h32v32H6zM44 82h32v32H44zM82 82h32v32H82z"/></g><g fill="B"><path d="M54 11h12v22H54z" fill-opacity=".35"/><circle cx="60" cy="16" r="2.6"/><circle cx="60" cy="22.5" r="2.6"/><circle cx="60" cy="29" r="2.6"/><path d="M16 49h12v22H16z" fill-opacity=".35"/><circle cx="22" cy="54" r="2.6"/><circle cx="22" cy="60.5" r="2.6"/><circle cx="22" cy="67" r="2.6"/></g><g fill="none" stroke="B" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M88 60l7 7 13-15M88 98l7 7 13-15"/><path d="M12 30l8-10 6 7 5-5 4 4M51 70q9-22 18 0M54 63h12M12 106h20M16 106V94h12v12M50 100h20M54 100l3-9h6l3 9M56 105v0M64 105v0M88 30h20M92 30V18l6-5 6 5v12" stroke-width="2.6"/></g>' }],
      ["fettflecken", "🍕", "Fettflecken", "War mal eine Speisekarte. Oder ein Vertrag.", { k: 110, m: '<g fill="A"><path d="M20 14q14-8 24 3 8 12-3 20-14 8-24-1-8-13 3-22z" fill-opacity=".5"/><circle cx="58" cy="22" r="4" fill-opacity=".5"/><circle cx="14" cy="50" r="5" fill-opacity=".4"/><path d="M70 82q8-6 16 0 6 8-1 14-9 5-15-1-6-7 0-13z" fill-opacity=".45"/></g><g fill="B"><path d="M72 32q14-6 22 6 5 12-7 18-14 4-20-7-4-11 5-17z" fill-opacity=".45"/><path d="M26 74q12-7 21 2 7 11-2 18-13 6-21-2-7-10 2-18z" fill-opacity=".4"/><circle cx="60" cy="68" r="4.6" fill-opacity=".5"/><circle cx="100" cy="72" r="3.4" fill-opacity=".5"/></g>' }],
    ],
    himmel: [["mueckenschwarm", "🦟", "Mückenschwarm", "Alle wollen nur zu dir. Schön, gefragt zu sein.", { zeichen: ["🦟", "•", "🦟", "‧"], farben: ["#8a8290"], gang: "funkeln" }]],
    zeiger: [
      ["vorwurfsfinger", "👉", "Vorwurfsvoller Zeigefinger", "Du. Ja, du. Du weißt genau, warum.", { farben: ["#ffd9b8", "#a85a3a"], emoji: "👉" }],
      ["angekaut", "✏️", "Angekauter Bleistift", "Gehört jemand anderem. War auch jemand anderes.", { farben: ["#ffe08a", "#8a5a2e"], emoji: "✏️" }],
    ],
    effekt: [["staubwolke", "💨", "Staubwolke", "Hier war zuletzt 2009 jemand mit einem Lappen.", { zeichen: ["💨", "•", "◦", "‧"], farben: ["#c9bfae", "#a89c8a"] }]],
    fell: [
      ["kaffeefleck", "☕", "Kaffeefleck-Mochi", "Direkt vor dem wichtigen Termin. Immer.", { farben: ["#fff9f2", "#c4a78a"], innen: "#ffd9d0", muster: "flecken", mf: "#bd9068" }],
      ["filzstift", "🖍️", "Filzstift-Mochi", "Kleinkind. Filzstift. Vierzig Sekunden unbeobachtet.", { farben: ["#ffffff", "#a9a3c9"], innen: "#ffd0e0", muster: "wirbel", mf: "#6fa0f0" }],
      ["ungebuegelt", "👕", "Ungebügelter Mochi", "Knitterlook. Behauptet Mochi.", { farben: ["#f4f0e8", "#ac9f8c"], innen: "#f0d3c8", muster: "wellen", mf: "#d9cfbf" }],
    ],
    hut: [
      ["wischmopp", "🧹", "Wischmopp", "Riecht nach Linoleum und Schuldgefühlen.", { svg: '<path d="M60 22V1" stroke="#c98a4c" stroke-width="5" stroke-linecap="round"/><path d="M60 22V1" stroke="#e8b880" stroke-width="2" stroke-linecap="round"/><path d="M48 17h24l3 9H45z" fill="#5fa3e0" stroke="#2f6aa8" stroke-width="1.7" stroke-linejoin="round"/><g fill="none" stroke="#a8a294" stroke-width="7.4" stroke-linecap="round"><path d="M49 26Q30 30 27 55M54 26Q42 36 40 57M60 26q-2 14-3 28M66 26q12 10 14 31M71 26q19 4 22 29"/></g><g fill="none" stroke="#f4f1e8" stroke-width="5" stroke-linecap="round"><path d="M49 26Q30 30 27 55M54 26Q42 36 40 57M60 26q-2 14-3 28M66 26q12 10 14 31M71 26q19 4 22 29"/></g><g fill="none" stroke="#d6d0c0" stroke-width="1.2" stroke-linecap="round"><path d="M44 30q-11 7-13 20M52 31q-7 8-8 20M60 30q-1 9-2 18M67 31q8 8 10 20M76 30q10 7 12 20"/></g>' }],
      ["taubenbesuch", "🐦", "Taube mit Folgen", "Soll Glück bringen. Sagt die Taube.", { svg: '<path d="M40 45q-2 7 3 8 2 8 5 8t4-8q3-1 4 2 1 5 4 5t4-6q3-1 5 1 2 6 4 6t3-8q5-1 3-8-20-9-39 0z" fill="#fff" stroke="#b9b3c4" stroke-width="1.5" stroke-linejoin="round"/><path d="M45 47q-3-9 0-14 7-12 21-9 5-10 13-6 8 4 4 13-3 6-3 10-4 9-18 9-12 1-17-3z" fill="#a9b7cc" stroke="#5f6c86" stroke-width="1.8" stroke-linejoin="round"/><path d="M45 36L27 33l6 7-4 4 16 3z" fill="#8796b0" stroke="#5f6c86" stroke-width="1.7" stroke-linejoin="round"/><path d="M50 36q10-7 21-1-4 11-14 11-7-2-7-10z" fill="#c9d3e2" stroke="#5f6c86" stroke-width="1.5" stroke-linejoin="round"/><path d="M84 22l8 3-8 3z" fill="#ffb53d" stroke="#b5781c" stroke-width="1.2" stroke-linejoin="round"/><circle cx="78" cy="22" r="2.7" fill="#ff8a3c"/><circle cx="78.4" cy="22" r="1.3" fill="#2d2148"/><path d="M68 29q5 5 12 3" fill="none" stroke="#6fc4a8" stroke-width="2.6" stroke-linecap="round"/>' }],
    ],
    hals: [
      ["preisschild", "🏷️", "Vergessenes Preisschild", "Jetzt wissen alle, dass es reduziert war.", { svg: '<path d="M73 95q7 0 9 7" fill="none" stroke="#8a97ad" stroke-width="1.8" stroke-linecap="round"/><path d="M78 101l7-4 14 5 5 14-22 1.5z" fill="#fff" stroke="#8a97ad" stroke-width="1.8" stroke-linejoin="round"/><circle cx="84.5" cy="102" r="1.9" fill="#8a97ad"/><g font-family="sans-serif" font-weight="800"><text x="92.5" y="114" font-size="7.4" text-anchor="middle" fill="#e0455f">-70%</text></g><path d="M22 92q38 20 76 0" fill="none" stroke="#e0b8cc" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"/>' }],
      ["nackenhoernchen", "✈️", "Nackenhörnchen", "Seit dem Flug vor drei Wochen. Niemand sagt etwas.", { svg: '<path d="M17 87q-9 10-1 21 14 10 44 10t44-10q8-11-1-21-6-4-9 2 1 8-8 11-10 3-26 3t-26-3q-9-3-8-11-3-6-9-2z" fill="#9fb0d9" stroke="#56678f" stroke-width="1.9" stroke-linejoin="round"/><path d="M18 95q0 7 6 10 14 6 36 6t36-6q6-3 6-10" fill="none" stroke="#c9d5f2" stroke-width="2.8" stroke-linecap="round"/><path d="M52 112.5h16" stroke="#56678f" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="3 2.4"/><path d="M97 113l5 4" stroke="#e0455f" stroke-width="3" stroke-linecap="round"/>' }],
    ],
    spruch: [
      ["einsternmochi", "⭐", "Ein-Stern-Mochi", "Bewertet alles. Schlecht.", { sprueche: ["Ein Stern. Der Stern war auch nicht gut.", "Montag. Eins von fünf Möhrchen. Kam zu früh.", "Akte zu dick. Handlung vorhersehbar. Nicht empfohlen.", "Kaffee: heiß. Hatte ich so nicht erwartet. Ein Stern.", "Wetter ganz okay, Personal unfreundlich (Wolke).", "Habe gelächelt. Kam nicht zurück. Ein Stern.", "Lieferung pünktlich. Verdächtig. Ein Stern.", "Der Stuhl dreht sich. Mir wurde schlecht. Trotzdem ein Stern.", "Dein Klick: solide, aber ohne Seele.", "Würde ich wiederkommen? Muss ich ja."] }],
      ["werbemochi", "📺", "Mochi macht Werbepause", "Bitte bleiben Sie dran. Bitte.", { sprueche: ["Gleich geht’s weiter! Nach DIESEN Möhrchen!", "Nur heute: zwei Ohren zum Preis von zwei!", "Kennen Sie das auch? Nein? Schade. Weiter im Text.", "Jetzt NEU: Akten. Mit noch mehr Papier!", "Neun von zehn Hasen sind Mochi.", "Rufen Sie jetzt an! Die Nummer hab ich vergessen.", "Zu Risiken und Nebenwirkungen fragen Sie den Butler.", "Mochi. Weil Flausch nicht warten kann.", "Dieses Angebot endet nie. Greifen Sie trotzdem hastig zu!", "Sie sehen: nichts. Aber in 4K."] }],
    ],
    klick: [
      ["styropor", "📦", "Quietschendes Styropor", "Gänsehaut aus dem Karton.", { klang: [["t", 1900, 2700, 0, 0.12, 0.2, 60, 90], ["r", 5200, 6800, 0, 0.12, 0.2], ["t", 2600, 1800, 0.15, 0.13, 0.2, 60, 90], ["r", 6400, 4800, 0.15, 0.13, 0.18]] }],
      ["nasehoch", "🤧", "Nase hochziehen", "Es gibt Taschentücher. Es gibt sie wirklich.", { klang: [["r", 700, 2100, 0, 0.26, 0.5], ["r", 1500, 2900, 0.24, 0.1, 0.34], ["q", 150, 210, 0.05, 0.2, 0.12]] }],
      ["einparkpiepser", "🚗", "Einparkpiepser", "Piep. Piep. Piep-piep-piiiiieeep.", { klang: [["q", 980, 980, 0, 0.05, 0.2], ["q", 980, 980, 0.18, 0.05, 0.2], ["q", 980, 980, 0.32, 0.05, 0.2], ["q", 980, 980, 0.42, 0.05, 0.2], ["q", 980, 980, 0.5, 0.42, 0.2]] }],
    ],
    melodie: [["klingelton", "📱", "Klingelton von 2004", "Für 4,99 im Abo. Es läuft noch.", { noten: "C6:0.5 C6:0.5 G5:0.5 C6:0.5 E6 C6 | B5:0.5 B5:0.5 G5:0.5 B5:0.5 D6 B5 | A5:0.5 A5:0.5 F5:0.5 A5:0.5 C6 A5 | G5:0.5 A5:0.5 B5:0.5 D6:0.5 C6:2", tempo: 340, welle: "q" }]],
  },
});

// ---------- Lebendig ----------
album({ id: "brutkasten" }, {
  lebendig: {
    begleiter: [
      ["hamstibald", "🐹", "Hamstibald", "Hortet Büroklammern, Kekse und Fristen.", { tier: { form: "rund", f: ["#ffdcae", "#c98d4f", "#fff6e6", "#f0a8a0"], ohren: "baer", muster: "flecken", mund: "zahn" }, ton: "nomnom", sagt: ["Das ist mein Vorrat. Für schlechte Zeiten. Und für gleich.", "Backen voll. Kann nicht reden. *mampf*", "Drei Büroklammern im linken Ohr. Für den Notfall.", "Hamsterrad? Nein danke, ich laufe hier schon im Kreis."] }],
      ["krokelius", "🐊", "Krokelius Kroko", "Weint auf Kommando. Vor Gericht Gold wert.", { tier: { form: "breit", f: ["#8fcf6a", "#4f8a3a", "#e6f5c9", "#ffe08a"], ohren: "keine", schwanz: "drache", muster: "schuppen", mund: "zahn", augen: "froh" }, ton: "bruell", sagt: ["Ich weine gleich. Moment. Drei, zwei …", "Zahnarzt? Ich habe 68 Stück. Such dir einen aus.", "Ich lächle nicht. Das ist mein Gesicht.", "Aus mir wird keine Handtasche. Punkt."] }],
      ["ottilie", "🦦", "Ottilie Otter", "Hält beim Schlafen Händchen. Mit der Akte.", { tier: { form: "birne", f: ["#b98a63", "#7f5737", "#f2dcc2", "#5f8fb0"], ohren: "baer", schwanz: "biber", mund: "w" }, ton: "quietschen", sagt: ["Halt mal kurz meinen Stein. Danke. Das ist meiner.", "Ich treibe so dahin. Beruflich.", "Rücken, Bauch, Muschel. Mein Tag.", "Händchen halten? Damit keiner wegtreibt."] }],
      ["walburga", "🐳", "Walburga Wal", "Passt in kein Aquarium. Ins Büro auch nur quer.", { tier: { form: "breit", f: ["#8fb7e8", "#4f7cb5", "#e8f2ff", "#bfe2ff"], ohren: "keine", schwanz: "fisch", fluegel: "flosse", mund: "froh", augen: "froh" }, ton: "blubb", sagt: ["*prustet* Entschuldige, jetzt ist der Boden nass.", "Nur ein kleines Häppchen. Vier Tonnen.", "Mein Lied hört man 2.000 Kilometer weit. Deine Nachbarn auch.", "Wasserdicht? Ich bin wasserdicht."] }],
      ["ernestine", "🐜", "Ernestine Emse", "Arbeitet auch in der Pause. In deiner.", { tier: { form: "birne", f: ["#b5624a", "#7a3a28", "#e8b09c", "#ffd36b"], ohren: "antenne", mund: "w", extra: "koffer" }, ton: "pop", sagt: ["Ich trage das Fünfzigfache. Gib mir den Ordner.", "Die Königin hat die Fristverlängerung abgelehnt.", "Kolonne, Marsch! Oh. Ich bin allein.", "Zucker? Wo? WO?"] }],
      ["fiete", "🐦", "Fiete Möwe", "Moin. Dein Fischbrötchen ist jetzt weg.", { tier: { form: "birne", f: ["#ffffff", "#a8b6c9", "#f7fbff", "#8fa4bd"], ohren: "keine", fluegel: "vogel", mund: "schnabel", fuss: "#ffb035" }, ton: "gack", sagt: ["Moin.", "Fischbrötchen? War das deins? Jetzt nicht mehr.", "Ich klaue nicht. Ich teile. Von dir zu mir.", "Ebbe kommt. Ebbe geht. Ich bleibe."] }],
      ["babette", "🐏", "Babette Widder", "Mit dem Kopf durch die Wand. Die Wand war informiert.", { tier: { form: "rund", f: ["#fff4e3", "#c9a77c", "#ffe2cc", "#b5876b"], ohren: "hoerner", schwanz: "stummel", mund: "w" }, ton: "maeh", sagt: ["Stur? Ich bin KONSEQUENT.", "Rums. Tür auf.", "Rückwärts gehe ich nur, um Anlauf zu nehmen.", "Ich diskutiere nicht. Ich stoße an."] }],
      ["mampfred", "🦛", "Mampfred Nilpferd", "Passt durch jede Tür. Einmal.", { tier: { form: "breit", f: ["#c3b5d9", "#8877a8", "#f0e8fa", "#ff9fb5"], ohren: "baer", mund: "breit", augen: "froh" }, ton: "plumps", sagt: ["Gähn. Keine Panik, das sieht nur so aus.", "Ich bin zierlich. Für ein Nilpferd.", "Unter Wasser bin ich erstaunlich flink.", "Salat? Als Vorspeise vor dem Salat, gern."] }],
      ["einhard", "🦄", "Einhard von Horn", "Das letzte seiner Art. Es gibt drei davon.", { tier: { form: "hoch", f: ["#fff5ff", "#c9a8d9", "#ffffff", "#ffb3e0"], ohren: "horn", schwanz: "pferd", mund: "froh", augen: "froh" }, ton: "magie", sagt: ["Ja, echt. Nein, nicht anfassen.", "Ich glitzere nicht. Ich reflektiere.", "Wer an mich glaubt, bekommt zehn Prozent.", "Regenbogen? Der war vor mir da."] }],
      ["spinnhilde", "🕷️", "Spinnhilde", "Hat ein Netzwerk. Wörtlich.", { tier: { form: "rund", f: ["#a99be0", "#5f4f9e", "#e2dafc", "#ff9fd0"], ohren: "keine", mund: "zahn", augen: "gross", extra: "tentakel" }, ton: "kichern", sagt: ["Ich bin überall vernetzt.", "Acht Beine und trotzdem keine Zeit für Yoga.", "Ecken putzen? Da wohne ich.", "Fliege mal her! … Hihi. Fliege."] }],
      ["karlakugelblitz", "⚡", "Karla Kugelblitz", "Meistens schon wieder weg.", { tier: { form: "rund", f: ["#fff0a0", "#d9b62a", "#fffbe0", "#ffb52e"], ohren: "stacheln", mund: "zahn", augen: "gross" }, ton: "zauber", sagt: ["Zzzt! War ich schnell? Zu schnell. Nochmal: Zzzt!", "Bitte nicht anfassen. Ehrlich nicht.", "Ich bin in 0,2 Sekunden da. Und dann wieder weg.", "Energiekrise? Nicht mit mir!"] }],
      ["lamperta", "💡", "Lamperta Licht", "Ihr geht ständig eins auf.", { tier: { form: "tropfen", f: ["#fff4b8", "#d9b44a", "#fffdf0", "#c9c2b5"], ohren: "keine", mund: "froh", augen: "froh", extra: "schein" }, ton: "plink", sagt: ["Ping! Eine Idee!", "Im Dunkeln sehe ich euch alle. Sehr gut sogar.", "Energiesparmodus. Zzz … Ping!", "Ich war’s nicht. Ich war aus."] }],
      ["briefmarkus", "✉️", "Briefmarkus", "Ausreichend frankiert. Meistens unterwegs.", { tier: { form: "wuerfel", f: ["#fffaf0", "#c9a98f", "#ffffff", "#e0455f"], ohren: "keine", mund: "froh", extra: "schleife" }, ton: "pop", sagt: ["Rückseite bitte nicht ablecken. Das macht man nicht mehr.", "Ich war schon in 40 Ländern. Keins gesehen.", "Einwurf! Einwurf! Und zack: beim Nachbarn.", "Eilsendung! Also langsam."] }],
      ["toni", "🐟", "Toni Thunfisch", "Dose? Ein Missverständnis.", { tier: { form: "breit", f: ["#8fa9c9", "#4f6c95", "#e8eef7", "#ffd97a"], ohren: "flosse", schwanz: "fisch", mund: "w" }, ton: "blubb", sagt: ["Ich schwimme. Beruflich.", "Mein Gedächtnis hält genau … worum ging es?", "Eigener Saft? Nein danke. Meerwasser.", "Offiziell bin ich im Homeoffice."] }],
      ["rita", "🪶", "Rabe Rita", "Sammelt alles, was glänzt. Auch Beweise.", { tier: { form: "birne", f: ["#a5a1c9", "#5f5a87", "#cfcbe8", "#6f6a9c"], ohren: "feder", fluegel: "vogel", mund: "schnabel", fuss: "#5f5a87" }, ton: "gack", sagt: ["Kra! Das ist meine Büroklammer. Ab jetzt.", "Glänzt das? Dann war es schon immer meins.", "Ich weiß, was du letzten Dienstag weggeworfen hast.", "Nimmermehr! Also: morgen wieder."] }],
      ["gretel", "🦗", "Grille Gretel", "Zirpt nur, wenn niemand redet.", { tier: { form: "birne", f: ["#b9dd7a", "#6f9a3a", "#eaf6cc", "#d98ab0"], ohren: "antenne", mund: "o", augen: "gross" }, ton: "piep", sagt: ["Zirp. … War das jetzt unpassend?", "Schweigen ist Gold. Ich werde pro Zirpen bezahlt.", "Im Sommer bin ich laut. Im Winter auch. Nur leiser.", "Psst! Ich konzentriere mich auf das Zirpen."] }],
      ["stellaseestern", "⭐", "Stella Seestern", "Fünf Arme und keine Hand frei.", { tier: { form: "stern", f: ["#ffb08a", "#d9764a", "#ffe0cc", "#fff0e0"], ohren: "keine", muster: "punkte", mund: "froh" }, ton: "blubb", sagt: ["Ich umarme alles. Auch Steine. Besonders Steine.", "Arm weg? Wächst nach. Praktisch bei Verträgen.", "Ich bewege mich. Du siehst es nur nicht.", "Ein Stern für dich: ich."] }],
      ["kartonja", "📦", "Kartonja", "Leer. Bitte trotzdem nicht wegwerfen.", { tier: { form: "wuerfel", f: ["#e6c39a", "#a87c4c", "#f5e4cc", "#ff9fb8"], ohren: "keine", mund: "o", extra: "schleife" }, ton: "plumps", sagt: ["In mir ist Platz. Für eine Katze. Es ist immer eine Katze.", "Nicht zerschneiden! Ich bin eine Burg!", "Auf mir steht „Oben“. Ich lese das jeden Tag.", "Umzug? Ich komme mit. Ich BIN der Umzug."] }],
      ["schneebert", "⛄", "Schneebert Kugel", "Schmilzt vor Rührung. Also bitte keine Gefühle.", { tier: { form: "birne", f: ["#ffffff", "#a9c4dc", "#f2f9ff", "#ff9a4a"], ohren: "keine", mund: "froh", extra: "schal", fuss: "#dbe9f5" }, ton: "plumps", sagt: ["Nicht umarmen! … Na gut. Kurz.", "Mochi schaut meine Nase immer so an.", "Heizung aus! Ich meine das ernst.", "Im Sommer bin ich in Kur. Im Gefrierfach."] }],
      ["basil", "🐍", "Basil Basilisk", "Tötet mit Blicken. Trägt deshalb Brille.", { tier: { form: "hoch", f: ["#a5d98a", "#5f8f45", "#eef8d8", "#e86a5f"], ohren: "kamm", schwanz: "drache", mund: "zahn", extra: "brille" }, ton: "hm", sagt: ["Schau mich nicht an! … War nur Spaß. Oder?", "Die Brille ist getönt. Für deine Sicherheit.", "Ich starre nicht. Ich lese dich.", "Versteinert? Du bist nur müde. Trink was."] }],
      ["nessi", "🦕", "Nessi Loch", "Nur unscharf zu fotografieren.", { tier: { form: "breit", f: ["#8fd0c2", "#4f8f82", "#e0f5ef", "#ffd6a0"], ohren: "keine", schwanz: "drache", fluegel: "flosse", muster: "punkte", mund: "froh" }, ton: "blubb", sagt: ["Nicht bewegen! Foto! … Unscharf. Schade.", "Ich bin scheu. Folg mir trotzdem.", "Drei Höcker? Das bin ich. Dreimal.", "Schottland ist schön. Nass, aber schön."] }],
      ["mopsfidel", "🐶", "Mopsfidel", "Schnarcht in Dur.", { tier: { form: "rund", f: ["#f2d9b8", "#b08a5f", "#fff3e0", "#8a6a4a"], ohren: "schlapp", muster: "maske", mund: "w", augen: "gross" }, ton: "grunz", sagt: ["Grunz. Ich meine: Guten Tag.", "Treppen? Nein. Aufzug.", "Ich bin nicht dick. Ich bin kompakt.", "Zzz … Was? Ich habe alles gehört. Zzz …"] }],
      ["kurt", "🦘", "Känguru Kurt", "Mit Beutel. Voller Quittungen.", { tier: { form: "birne", f: ["#e8b892", "#a8744a", "#fbe6d3", "#7fb2d9"], ohren: "hase", schwanz: "stummel", mund: "w", extra: "krawatte" }, ton: "boing", sagt: ["Boing! Akte abgegeben. Boing!", "Im Beutel? Quittungen. Und ein Keks. Meiner.", "Ich springe für dich ein. Wörtlich.", "Rückwärts kann ich nicht. Genau wie Fristen."] }],
      ["kalle", "🐸", "Kalle Quappe", "Noch in Ausbildung zum Frosch.", { tier: { form: "tropfen", f: ["#8fb5a5", "#52736a", "#e3efe9", "#9fd97a"], ohren: "keine", schwanz: "fisch", mund: "froh" }, ton: "blubb", sagt: ["Blubb! Drittes Lehrjahr!", "Beine kommen bald. Steht so im Vertrag.", "Wenn ich groß bin, werde ich Prinz. Oder Frosch. Reihenfolge offen.", "Kein Quak. Noch nicht. Blubb."] }],
      ["ruppert", "🐛", "Raupe Ruppert", "Wird mal ein Schmetterling. Nach der Mittagspause.", { tier: { form: "breit", f: ["#b9e07a", "#74a040", "#f0fad6", "#ff9fc4"], ohren: "antenne", muster: "ringel", mund: "w" }, ton: "nomnom", sagt: ["Nur noch ein Blatt. Und noch eins. Und …", "Morgen fliege ich. Übermorgen spätestens.", "Kokon? Ich nenne es Homeoffice.", "Ich wachse über mich hinaus. Dauert noch."] }],
      ["elfriede", "🧾", "Elster Elfriede", "Nimmt alles, was glänzt. Und jeden Beleg.", { tier: { form: "birne", f: ["#fdfdff", "#5b6285", "#e8ecf6", "#7fa8d9"], ohren: "feder", fluegel: "vogel", mund: "schnabel", extra: "brille", fuss: "#5b6285" }, ton: "gack", sagt: ["Haben Sie Belege? Haben Sie GLÄNZENDE Belege?", "Abgabefrist: immer. Auch jetzt gerade.", "Alles elektronisch. Nur der Silberlöffel ist echt.", "Das setze ich ab. Das auch. Dich auch."] }],
      ["goldie", "🐠", "Goldie Fisch", "Vergisst alles. Auch deine Fehler.", { tier: { form: "rund", f: ["#ffb35a", "#d97a24", "#ffe6c0", "#ffd97a"], ohren: "flosse", schwanz: "fisch", mund: "froh", augen: "gross" }, ton: "blubb", sagt: ["Hallo! Kennen wir uns?", "Schönes Glas hier. Bist du neu? Ich auch. Vermutlich.", "Drei Sekunden sind genug für … Hallo! Kennen wir uns?", "Verrechnet? Weiß ich schon nicht mehr."] }],
      ["kanari", "🐤", "Kanari Vogel", "Singt gegen Kost und Logis.", { tier: { form: "birne", f: ["#f4f59a", "#b5ad34", "#fdfde0", "#8fcf5a"], ohren: "feder", fluegel: "vogel", mund: "schnabel", extra: "kopfhoerer", fuss: "#ffb035" }, ton: "piep", sagt: ["Tirili! Das macht dann ein Körnchen.", "Ich singe auch Fristen. Auf Wunsch in Moll.", "Fenster zu! Ich bin Hausmusik.", "Ein Ton war falsch. Den singe ich jetzt den ganzen Tag."] }],
      ["kuekenkarl", "🐣", "Küken Karl", "Weiß nichts. Fragt alles.", { tier: { form: "rund", f: ["#fff3a0", "#d9b945", "#fffce0", "#ffb52e"], ohren: "feder", fluegel: "vogel", mund: "schnabel", fuss: "#ffb035" }, ton: "piep", sagt: ["Warum?", "Und warum das?", "Ich bin seit gestern hier. Was ist ein Paragraf?", "Piep? Piep. PIEP!"] }],
      ["walter", "🦭", "Walross Walter", "Zwei Zähne, eine Meinung.", { tier: { form: "breit", f: ["#c2a48d", "#826550", "#efe0d3", "#f0a8a0"], ohren: "keine", fluegel: "flosse", mund: "breit", extra: "bart+zaehne" }, ton: "bruell", sagt: ["Harumpf. Ich sagte: HARUMPF.", "Schnurrbart gekämmt, Akte gelesen, Nickerchen. Erfolgreicher Tag.", "Platz da. Die Scholle ist voll.", "Früher war mehr Eis."] }],
      ["egon", "🐴", "Esel Egon", "Trägt alles. Erträgt fast alles.", { tier: { form: "birne", f: ["#c9c6d2", "#7f7b90", "#eeedf3", "#d9a98a"], ohren: "hase", schwanz: "pferd", mund: "w" }, ton: "grunz", sagt: ["Ich gehe nicht. Ich gehe NICHT. … Ist da hinten Möhre?", "Störrisch? Ich überlege nur sehr gründlich.", "Drei Ordner? Vier. Fünf. Nein. Fünf ist Schluss.", "I-A. Das heißt: Einverstanden. Meistens."] }],
      ["bodo", "🐃", "Büffel Bodo", "Bockt. Aber höflich.", { tier: { form: "breit", f: ["#b5957c", "#6a4f3c", "#dcc6b4", "#f0d9a0"], ohren: "hoerner", schwanz: "stummel", mund: "breit" }, ton: "muh", sagt: ["Muh. Mit Nachdruck.", "Wiesenbreit ist eine Maßeinheit. Meine.", "Ich lege mich hier hin. Umleitung ist ausgeschildert.", "Kein Streit. Nur ein bisschen Kopf an Kopf."] }],
      ["kolja", "🐦", "Kolibri Kolja", "80 Flügelschläge pro Sekunde. Puls: ähnlich.", { tier: { form: "birne", f: ["#8fe0d0", "#3f9a8a", "#e8fff5", "#ff7fb0"], ohren: "puschel", fluegel: "fee", mund: "schnabel", fuss: "#3f9a8a" }, ton: "summ", sagt: ["Ssssst! Nektar? Ssssst!", "Ich bin gerade nur kurz hier und schon w—", "Pause? Kenne ich nicht. Kennt mich nicht.", "Ich kann rückwärts fliegen! Ssssst. Siehst du."] }],
    ],
  },
});

// ---------- Gebraut (Rezepte: tools/gluecksboxen/rezepte.b64) ----------
album({ id: "teebuch" }, {
  gebraut: {
    sticker: [
      ["feuerzangenbowle", "🍷", "Feuerzangenbowle", "Der Zucker brennt. Das soll so.", { mit: "🔥", tipp: "Ein Winterobst trifft auf die älteste Erfindung der Menschheit." }],
      ["glueckskeks", "🥠", "Glückskeks", "Auf dem Zettel steht: „Sie finden gleich einen Zettel.“", { tipp: "Ein Gebäck bekommt Vierblättriges und eine sehr vage Botschaft." }],
      ["schnapsidee", "🥃", "Die Schnapsidee", "Um Mitternacht genial. Um acht immer noch da.", { mit: "💡", tipp: "Einem geht ein Licht auf. Leider im Glas." }],
      ["buecherwurm", "🐛", "Bücherwurm", "Frisst sich durch jedes Kapitel. Das Ende fehlt.", { mit: "📖", tipp: "Etwas Grünes mit vielen Füßen lernt lesen." }],
      ["eisbaer", "🧸", "Eisbär", "Kuscheltier mit Betriebstemperatur minus zwanzig.", { mit: "❄️", tipp: "Ein Kuscheltier wird in die Arktis versetzt." }],
      ["wasserschaden", "📁", "Wasserschaden im Archiv", "Die Akten schwimmen. Eine rudert.", { mit: "💧", tipp: "Es tropft. Ausgerechnet ins Archiv." }],
      ["bananensplit", "🍨", "Bananensplit", "Einvernehmliche Trennung. Beide bekommen Sahne.", { mit: "🍌", tipp: "Eine gelbe Frucht lässt sich scheiden und wird kalt serviert." }],
      ["grillmeister", "🐲", "Grillmeister", "Ein Feuerstoß, zwölf Würstchen, keine Beschwerden.", { mit: "🌭", tipp: "Ein weiches Ungeheuer findet am Rost seine Berufung." }],
      ["leuchtobst", "🍐", "Die Glüh-Birne", "Leuchtet. Schmeckt aber nach Birne.", { mit: "💡", tipp: "Obst, dem ein Licht aufgeht." }],
      ["zitteraal", "🐟", "Zitteraal", "Überträgt Daten kabellos. Schmerzhaft.", { mit: "⚡", tipp: "Ein Schwimmer geht ans Stromnetz." }],
      ["frostbeule", "🤕", "Frostbeule", "Friert schon beim Wort „Kühlschrank“.", { mit: "❄️", tipp: "Eine Blessur wird eiskalt erwischt." }],
      ["katzenwaesche", "🐱", "Katzenwäsche", "Ein Tropfen, eine Pfote, fertig.", { mit: "🧼", tipp: "Samtpfote trifft etwas, das sie hasst." }],
      ["teufelsei", "🥚", "Teufelsei", "Gefüllt, scharf und leicht beleidigt.", { mit: "😈", tipp: "Aus dem Huhn kommt etwas mit Hörnern." }],
      ["katzenrettung", "🚒", "Die Katze vom Baum", "Wollte nie runter. Wollte nur gebeten werden.", { mit: "🐱", tipp: "Großes rotes Auto, kleines Publikum, viel Miauen." }],
      ["mammutaufgabe", "🦣", "Mammutaufgabe", "Einen Bissen nach dem anderen. Seit Dienstag.", { mit: "📋", tipp: "Etwas Ausgestorbenes landet auf dem Schreibtisch und will ausgefüllt werden." }],
      ["nervenkitzel", "🧠", "Nervenkitzel", "Kitzelt genau dort, wo man denkt.", { mit: "🪶", tipp: "Etwas Federleichtes trifft auf etwas, das leicht reißt." }],
      ["sternekueche", "🍲", "Sterneküche", "Ein Klecks, drei Blütenblätter, 38 Euro.", { mit: "⭐", tipp: "Ein Himmelskörper fällt in den Topf." }],
      ["windbeutel", "👛", "Windbeutel", "Viel Luft, wenig Inhalt. Trotzdem köstlich.", { mit: "💨", tipp: "Das Portemonnaie im Sturm. Schmeckt überraschend nach Sahne." }],
      ["nussknacker", "🥜", "Nussknacker", "Zerlegt harte Fälle und weiche Nüsse.", { mit: "🔨", tipp: "Sehr kleines Problem, viel zu großes Werkzeug." }],
      ["drachenboot", "🐲", "Drachenboot", "Alle rudern. Einer faucht den Takt.", { mit: "🛶", tipp: "Ein weiches Ungeheuer paddelt mit." }],
      ["murmeltier", "🐿️", "Murmeltier", "Hat sechs Monate Urlaub im Jahr. Vorbildlich.", { mit: "🔵", tipp: "Ein rundes Spielzeug und ein Nagetier gehen zusammen in den Winterschlaf." }],
      ["tagpfauenauge", "🦋", "Tagpfauenauge", "Du schaust es an. Es schaut zurück.", { mit: "👁️", tipp: "Eine Schönheit besteht den Sehtest und flattert davon." }],
      ["apfelstrudel", "🍏", "Apfelstrudel", "Zieht alles in seine Mitte. Vor allem Gabeln.", { mit: "🌀", tipp: "Grünes Obst gerät in einen Strudel." }],
      ["fliegenderteppich", "🧶", "Fliegender Teppich", "Landet immer genau auf den Krümeln.", { mit: "🪄", tipp: "Erst gestrickt, dann verzaubert, dann abgehoben." }],
      ["kassenschlager", "🧾", "Kassenschlager", "Geht ins Ohr. Und an den Geldbeutel.", { mit: "🥁", tipp: "Der Einkaufszettel gibt jetzt den Takt vor." }],
      ["mondfisch", "🐟", "Mondfisch", "Groß, rund und angeblich von da oben.", { mit: "🌙", tipp: "Ein Schwimmer knipst nachts das Licht an." }],
      ["schaefchenwolke", "🐑", "Schäfchenwolke", "Zählt sich beim Einschlafen selbst.", { mit: "☁️", tipp: "Etwas Wolliges darf endlich nach oben." }],
      ["perlhuhn", "🐔", "Perlhuhn", "Legt Wert auf Schmuck. Und gelegentlich ein Ei.", { mit: "🦪", tipp: "Federvieh geht zum Juwelier." }],
    ],
    titel: [
      ["pflanzenredner", "🪴", "Hält der Topfpflanze Vorträge", "", { tipp: "Grün, geduldig und direkt vor dem Rednerpult." }],
      ["stehschlaefer", "🚏", "Schläft im Stehen an der Haltestelle", "", { tipp: "Jemand gähnt und wartet. Und wartet. Und schnarcht." }],
      ["druckerfluesterer", "🖨️", "Druckerflüster*in", "", { tipp: "Man müsste dem blinkenden Kasten nur mal richtig zuhören." }],
    ],
    fell: [["tiramisu", "☕", "Tiramisu-Mochi", "Wach und süß zugleich. Kommt selten vor.", { tipp: "Der Muntermacher legt sich auf etwas Cremiges.", farben: ["#fff3dc", "#b58a63"], innen: "#ffd9b8", muster: "ruecken", mf: "#b07a4f" }]],
    klick: [["sektkorken", "🍾", "Sektkorken", "Plopp! Achtung, Auge.", { tipp: "Es wird angestoßen, und etwas Rundes fliegt davon.", klang: [["r", 900, 300, 0, 0.05, 0.5], ["t", 420, 170, 0, 0.09, 0.5], ["r", 3200, 5200, 0.1, 0.35, 0.16]] }]],
    design: [["lachsdill", "🐟", "Lachs mit Dill", "Irgendwo liegt noch ein Zitronenschnitz.", { tipp: "Der Schwimmer legt sich zu etwas Krummem und Grünem.", farben: ["#d96a4f", "#7fae5a"], flair: "streifen" }]],
  },
});

// ---------- Wandelbar ----------
album({ id: "verwandlung" }, {
  wandelbar: {
    sticker: [
      ["kaffeekanne", "☕", "Füllstand der Kaffeekanne", "Wechselt jede Stunde. Kochen tut immer jemand anderes.", { mit: "🟢", wandel: "stunde", formen: [
        { mit: "🟢", text: "Voll! Wer war das? Danke, wer auch immer." }, { mit: "🟡", text: "Halb voll. Oder halb leer. Frag nicht." }, { mit: "🟠", text: "Ein letzter Schluck. Wer ihn nimmt, muss kochen." }, { mit: "🔴", text: "Leer. Niemand war es. Wie immer." }] }],
      ["unterwegskarte", "🗼", "Postkarte von unterwegs", "Jeden Tag von woanders. Immer dieselbe Handschrift.", { mit: "📮", wandel: "tag", formen: [
        { emoji: "🗼", text: "Paris: „Das Croissant war gut. Der Turm auch.“" }, { emoji: "🏔️", text: "Alpen: „Luft dünn, Käse dick.“" }, { emoji: "🗿", text: "Osterinsel: „Alle schauen weg. Niemand redet.“" }, { emoji: "🎡", text: "London: „Es regnet. Nigel ist glücklich.“" },
        { emoji: "🏜️", text: "Wüste: „Sand im Kaffee. Kaffee im Sand.“" }, { emoji: "🌋", text: "Vulkan: „Sehr warm hier. Liebe Grüße.“" }, { emoji: "🐧", text: "Südpol: „Hier trägt man Frack. Alle.“" }] }],
      ["platznebenan", "🪑", "Der Platz nebenan", "Jeden Tag sitzt da jemand anderes. Oder jemand, aber anders.", { mit: "💬", wandel: "wochentag", formen: [
        { mit: "🥱", text: "Montag: anwesend. Körperlich." }, { mit: "🎧", text: "Dienstag: hört Musik. Laut. Du hörst mit." }, { mit: "🗣️", text: "Mittwoch: telefoniert. Mit der ganzen Etage." }, { mit: "🤧", text: "Donnerstag: niest. Schon wieder. Gesundheit." },
        { mit: "🎈", text: "Freitag: hat Geburtstag. Es gibt Kuchen. Endlich." }, { mit: "🪴", text: "Samstag: nur eine Pflanze. Angenehme Gesellschaft." }, { mit: "🕸️", text: "Sonntag: niemand. Eine Spinne hält die Stellung." }] }],
      ["fruehstueckwoche", "🥣", "Frühstück der Woche", "Montags vernünftig, sonntags nicht.", { mit: "📅", wandel: "wochentag", formen: [
        { emoji: "🥣", text: "Montag: Müsli. Mit gutem Gewissen." }, { emoji: "🥐", text: "Dienstag: Croissant. Mit schlechtem Gewissen." }, { emoji: "🍳", text: "Mittwoch: Spiegelei. Schaut dich an." }, { emoji: "🥯", text: "Donnerstag: Bagel. Loch inklusive." },
        { emoji: "🥞", text: "Freitag: Pfannkuchen, weil Freitag ist." }, { emoji: "🥓", text: "Samstag: Speck. Bitte nicht petzen." }, { emoji: "🧇", text: "Sonntag: Waffeln. Mit allem." }] }],
      ["nachbarshund", "🐕", "Der Hund von nebenan", "Sonst ganz lieb. Außer an einem Tag im Monat.", { mit: "🌙", wandel: "mond", formen: [
        { mit: "💤", text: "Neumond: schläft. Der ganze Flur atmet auf." }, { mit: "👀", text: "Zunehmend: schaut schon so komisch nach oben." }, { emoji: "🐺", mit: "📢", text: "Vollmond: AUUUU! Alle Hunde der Stadt antworten." }, { mit: "🙈", text: "Abnehmend: schämt sich. Ein bisschen." }] }],
      ["kontostand", "💳", "Kontostand nach Mondphase", "Nimmt zu und ab. Vor allem ab.", { mit: "🌙", wandel: "mond", formen: [
        { emoji: "🕳️", mit: "🌑", text: "Neumond: Man sieht nichts. Stimmt auch so." }, { emoji: "🪙", mit: "🌓", text: "Zunehmend: Es tut sich was. Eine Münze." }, { emoji: "💰", mit: "🌕", text: "Vollmond: Voll! Für ungefähr eine Nacht." }, { emoji: "💸", mit: "🌗", text: "Abnehmend: Miete, Strom, Möhren. Weg." }] }],
      ["tagesheldin", "🦸", "Held*in des Tages", "Jeden Tag ist jemand anderes dran.", { mit: "🗓️", wandel: "tag", formen: [
        { emoji: "🧑‍🚒", text: "Heute: die Feuerwehr. Katze gerettet, Baum beleidigt." }, { emoji: "🧑‍🌾", text: "Heute: der Bauernhof. Ohne ihn kein Frühstück." }, { emoji: "🧑‍🏫", text: "Heute: die Schule. 28 Fragen pro Minute." }, { emoji: "🧑‍🍳", text: "Heute: die Küche. Die Suppe ist gerettet." },
        { emoji: "🧑‍🔧", text: "Heute: die Werkstatt. Es war nur eine Schraube." }, { emoji: "🧑‍⚕️", text: "Heute: Station 4. Drei Nachtschichten. Danke." }, { emoji: "🧑‍💻", text: "Heute: die IT. Hat aus- und wieder eingeschaltet." }] }],
      ["sportdestages", "🏸", "Sport des Tages", "Bewegung! Jeden Tag eine andere. Oder gar keine.", { mit: "📅", wandel: "tag", formen: [
        { emoji: "🏸", text: "Heute: Federball. Der Wind spielt mit." }, { emoji: "🎳", text: "Heute: Kegeln. Zwei sind stehen geblieben. Aus Trotz." }, { emoji: "🧗", text: "Heute: Klettern. Bis ins oberste Regal." }, { emoji: "🤸", text: "Heute: Purzelbäume. Zwischen den Akten." },
        { emoji: "🏓", text: "Heute: Tischtennis. Auf dem Konferenztisch." }, { emoji: "🧘", text: "Heute: Yoga. Eingeschlafen. Zählt trotzdem." }, { emoji: "🛋️", text: "Heute: Ruhetag. Leistungssport im Liegen." }] }],
      ["tageshoroskop", "🔮", "Horoskop für heute", "Trifft immer zu. Weil es alles behauptet.", { mit: "📰", wandel: "tag", formen: [
        { mit: "💶", text: "Heute: Geld. Vor allem Ausgaben." }, { mit: "❤️", text: "Heute: Liebe. Zum Beispiel zu Käse." }, { mit: "☔", text: "Heute: ein Regenschauer. Nimm es nicht persönlich." }, { mit: "📞", text: "Heute: ein Anruf. Kein wichtiger." },
        { mit: "🐈", text: "Heute: Eine Katze quert deinen Weg. Mit Absicht." }, { mit: "🍰", text: "Heute: Kuchen. Die Sterne sind sich einig." }, { mit: "🎁", text: "Heute: eine Überraschung. Mehr verraten wir nicht." }] }],
      ["wachtier", "🦉", "Das wachhabende Tier", "Bewacht heute den Kopierer.", { mit: "🖨️", wandel: "wochentag", formen: [
        { emoji: "🦉", text: "Montag: die Eule. Schläft beim Dienst." }, { emoji: "🐕", text: "Dienstag: der Hund. Bellt bei Papierstau." }, { emoji: "🐈", text: "Mittwoch: die Katze. Sitzt AUF dem Kopierer." }, { emoji: "🦆", text: "Donnerstag: die Ente. Niemand weiß, warum." },
        { emoji: "🐢", text: "Freitag: die Schildkröte. Kommt voraussichtlich Montag an." }, { emoji: "🦔", text: "Samstag: der Igel. Seitdem keine Beschwerden." }, { emoji: "🐇", text: "Sonntag: Mochis Cousine. Bezahlung: Möhren." }] }],
      ["meinschatten", "👤", "Mein Schatten", "Folgt dir. Außer nachts, da hat er frei.", { mit: "🌅", wandel: "tageszeit", formen: [
        { mit: "🌅", text: "Morgens: lang und schmal. Wie mein Vormittag." }, { mit: "☀️", text: "Mittags: ganz klein. Wie meine Motivation." }, { mit: "🌇", text: "Abends: lang. Er will auch nach Hause." }, { mit: "🌑", text: "Nachts: weg. Hat pünktlich Feierabend gemacht." }] }],
      ["eisdiele", "🍨", "Die Eisdiele an der Ecke", "Öffnet mit den Krokussen. Schließt unter Protest.", { mit: "🏪", wandel: "jahreszeit", formen: [
        { mit: "🌷", text: "Frühling: Drei Grad. Trotzdem Schlange." }, { mit: "☀️", text: "Sommer: Schlange bis zur Ampel. Alle nehmen Vanille." }, { mit: "🍂", text: "Herbst: Nur noch Pistazie. Vier Kugeln insgesamt." }, { mit: "🔒", text: "Winter: Zu bis März. Trotzdem steht jemand davor." }] }],
      ["heizungsstreit", "🌡️", "Der Heizungsstreit", "Jede Jahreszeit aufs Neue. Ohne Sieger.", { mit: "🥵", wandel: "jahreszeit", formen: [
        { mit: "🌸", text: "Frühling: An. Aus. An. Aus. Fenster auf. An." }, { mit: "😎", text: "Sommer: Aus. Einmal im Jahr sind sich alle einig." }, { mit: "🍁", text: "Herbst: „Erst ab Oktober!“ – „Mir ist KALT.“" }, { mit: "⛄", text: "Winter: Stufe fünf und das Fenster offen. Klassiker." }] }],
      ["gassirunde", "🦮", "Die Gassirunde", "Wechselt mit der Tageszeit. Der Hund bestimmt.", { mit: "🌅", wandel: "tageszeit", formen: [
        { mit: "🌅", text: "Morgens: Es zieht. Es ist früh. Es ist kalt." }, { mit: "☀️", text: "Mittags: Der Hund schläft. Du gehst trotzdem." }, { mit: "🌇", text: "Abends: die schönste Runde. Alle grüßen. Auch die Katze." }, { mit: "🌙", text: "Nachts: „Jetzt?“ – Jetzt." }] }],
    ],
    titel: [
      ["mochisurteil", "⚖️", "Hat heute recht", "Laut Mochi. Einspruch möglich bis Mitternacht.", { wandel: "tag", formen: ["Hat heute recht", "Hat heute fast recht", "Hat heute überhaupt nicht recht", "Hat heute recht und Kuchen", "Hat heute recht, aber niemand hört zu", "Muss heute nichts beweisen"].map((name) => ({ name })) }],
      ["mondform", "🌓", "Fängt gerade erst an", "Dein Titel wechselt mit dem Mond.", { wandel: "mond", formen: ["Fängt gerade erst an", "Kommt langsam in Fahrt", "Heute in Bestform", "Braucht dringend Urlaub"].map((name) => ({ name })) }],
      ["gruesst", "👋", "Sagt „Guten Morgen“", "Dein Titel grüßt passend zur Tageszeit.", { wandel: "tageszeit", formen: ["Sagt „Guten Morgen“", "Sagt „Mahlzeit!“", "Sagt „Schönen Feierabend!“", "Sagt gar nichts mehr"].map((name) => ({ name })) }],
    ],
    fell: [["wochenendfell", "🎉", "Wochenend-Mochi", "Montag bis Donnerstag dezent. Danach nicht mehr.", { farben: ["#e6e4ec", "#a9a5b8"], wandel: "wochentag", formen: [
      { farben: ["#e2e0e8", "#a5a1b4"] }, { farben: ["#e6e8ee", "#a6adbd"] }, { farben: ["#ece8e2", "#b3a998"] }, { farben: ["#eee6ea", "#b8a5ae"] },
      { farben: ["#fff0d6", "#dba55e"], muster: "punkte", mf: "#ffb347" }, { farben: ["#fff4fb", "#e59cc6"], muster: "regenbogen", mf: "#ff9ec6" }, { farben: ["#ffe6ee", "#e6a3b8"], muster: "herzen", mf: "#ff8fb0" }] }]],
    design: [["ampelfarben", "🚥", "Ampelfarben", "Jede Stunde umgeschaltet. Bei Rot bitte nur anschauen.", { farben: ["#d9433f", "#ffb3a8"], wandel: "stunde", formen: [
      { farben: ["#d9433f", "#ffb3a8"], text: "Gerade Rot. Bitte warten." }, { farben: ["#c98a00", "#ffe58a"], text: "Gerade Gelb. Jetzt schnell noch rüber." }, { farben: ["#2f9a55", "#b9ecc6"], text: "Gerade Grün. Freie Fahrt." }] }]],
    hut: [["blumentopfhut", "🪴", "Blumentopf auf dem Kopf", "Was gerade wächst, trägt Mochi oben.", { wandel: "jahreszeit", svg: '<path d="M44 30h32l-4 24H48z" fill="#d9825a" stroke="#9a4f2e" stroke-width="2" stroke-linejoin="round"/><path d="M40 23h40v8H40z" fill="#eb9a70" stroke="#9a4f2e" stroke-width="2" stroke-linejoin="round"/>', formen: [
      { emoji: "🌷", svg: '<path d="M60 24V12M60 20q-8 0-10-6 9-1 10 6M60 18q7-1 9-6-8-1-9 6" fill="none" stroke="#5fae5a" stroke-width="3" stroke-linecap="round"/><path d="M52 3l4 4 4-5 4 5 4-4q2 11-8 12-10-1-8-12z" fill="#ff7fb0" stroke="#b8406f" stroke-width="1.6" stroke-linejoin="round"/><path d="M44 30h32l-4 24H48z" fill="#d9825a" stroke="#9a4f2e" stroke-width="2" stroke-linejoin="round"/><path d="M40 23h40v8H40z" fill="#eb9a70" stroke="#9a4f2e" stroke-width="2" stroke-linejoin="round"/>' },
      { emoji: "🌻", svg: '<path d="M60 24V13M60 21q-8 1-10-5 9-1 10 5" fill="none" stroke="#5fae5a" stroke-width="3" stroke-linecap="round"/><g fill="#ffd23d" stroke="#d99a1c" stroke-width="1"><ellipse cx="60" cy="4" rx="2.6" ry="3.4"/><ellipse cx="60" cy="16" rx="2.6" ry="3.4"/><ellipse cx="54" cy="10" rx="3.4" ry="2.6"/><ellipse cx="66" cy="10" rx="3.4" ry="2.6"/><ellipse cx="55.7" cy="5.7" rx="2.6" ry="3.2" transform="rotate(-45 55.7 5.7)"/><ellipse cx="64.3" cy="5.7" rx="2.6" ry="3.2" transform="rotate(45 64.3 5.7)"/><ellipse cx="55.7" cy="14.3" rx="2.6" ry="3.2" transform="rotate(45 55.7 14.3)"/><ellipse cx="64.3" cy="14.3" rx="2.6" ry="3.2" transform="rotate(-45 64.3 14.3)"/></g><circle cx="60" cy="10" r="3.8" fill="#8a5a2e"/><path d="M44 30h32l-4 24H48z" fill="#d9825a" stroke="#9a4f2e" stroke-width="2" stroke-linejoin="round"/><path d="M40 23h40v8H40z" fill="#eb9a70" stroke="#9a4f2e" stroke-width="2" stroke-linejoin="round"/>' },
      { emoji: "🍁", svg: '<path d="M60 24V12M60 18l-7-5M60 16l6-6" fill="none" stroke="#8a5a2e" stroke-width="2.8" stroke-linecap="round"/><path d="M60 1q6 1 7 5 5 0 5 5 3 3-1 6-11 3-22 0-4-3-1-6 0-5 5-5 1-4 7-5z" fill="#f08a3c" stroke="#b8561c" stroke-width="1.7" stroke-linejoin="round"/><path d="M53 9l1 2M64 6l1 2M59 12l1 2" stroke="#ffd08a" stroke-width="1.6" stroke-linecap="round"/><path d="M38 33q3-3 5 0-1 3-5 0zM81 40q3-2 4 1-2 2-4-1z" fill="#f08a3c" stroke="#b8561c" stroke-width="1"/><path d="M44 30h32l-4 24H48z" fill="#d9825a" stroke="#9a4f2e" stroke-width="2" stroke-linejoin="round"/><path d="M40 23h40v8H40z" fill="#eb9a70" stroke="#9a4f2e" stroke-width="2" stroke-linejoin="round"/>' },
      { emoji: "❄️", svg: '<path d="M60 24V7M60 17l-8-6M60 13l8-6M54 12l-3 1M66 8l1-3" fill="none" stroke="#8a6a4a" stroke-width="2.6" stroke-linecap="round"/><path d="M44 30h32l-4 24H48z" fill="#d9825a" stroke="#9a4f2e" stroke-width="2" stroke-linejoin="round"/><path d="M40 24h40v7H40z" fill="#eb9a70" stroke="#9a4f2e" stroke-width="2" stroke-linejoin="round"/><path d="M39 25q3-5 8-4 3-3 8-2 4-3 9 0 5-1 7 2 6-1 10 4 1 4-3 4H42q-4 0-3-4z" fill="#fff" stroke="#a9c4dc" stroke-width="1.6" stroke-linejoin="round"/>' }] }]],
    hals: [["stimmungsschild", "📛", "Namensschild mit Stimmung", "Jeden Tag ehrlich.", { wandel: "wochentag", svg: '<path d="M34 96h52v19q0 3-3 3H37q-3 0-3-3z" fill="#fff" stroke="#3f6fb5" stroke-width="2"/>', formen: [["Müde", "#7f8fa8"], ["Fleißig", "#3f6fb5"], ["Halbzeit", "#5fae5a"], ["Fast frei", "#d99a1c"], ["FREI!", "#e0455f"], ["Weg", "#c9508c"], ["Zzz …", "#8a6fd0"]].map(([wort, farbe]) => ({
      svg: `<path d="M22 90q14 12 24 10M98 90q-14 12-24 10" fill="none" stroke="#a9a5b8" stroke-width="2.400" stroke-linecap="round"/><path d="M34 97h52v18q0 3-3 3H37q-3 0-3-3z" fill="#fff" stroke="${farbe}" stroke-width="2" stroke-linejoin="round"/><path d="M34 97h52v6H34z" fill="${farbe}"/><g font-family="sans-serif" font-weight="800" text-anchor="middle"><text x="60" y="101.700" font-size="4.600" fill="#fff">HEUTE BIN ICH</text><text x="60" y="114" font-size="9" fill="${farbe}">${wort}</text></g>` })) }]],
    himmel: [["mondhimmel", "🌕", "Mond, wie er gerade ist", "Zeigt drinnen, was draußen oben hängt.", { farben: ["#8f97c9"], zeichen: ["🌑"], gang: "ziehen", wandel: "mond", formen: [
      { zeichen: ["🌑", "✦", "·"], farben: ["#8f97c9", "#c3c8ec"] }, { zeichen: ["🌓", "⭐", "✧"], farben: ["#ffe58a", "#8f97c9"] }, { zeichen: ["🌕", "✨", "🦉"], farben: ["#ffe58a", "#fff3c0"] }, { zeichen: ["🌗", "✦", "☁️"], farben: ["#c3c8ec", "#8f97c9"] }] }]],
    effekt: [["tagesfunken", "🕰️", "Funken zur Uhrzeit", "Morgens Kaffee, nachts Sterne.", { farben: ["#a9744f"], zeichen: ["☕"], extra: 4, wandel: "tageszeit", formen: [
      { zeichen: ["☕", "✦", "🥐"], farben: ["#a9744f", "#ffd9a8"] }, { zeichen: ["🥪", "✦", "🥕"], farben: ["#7fae6b", "#ffb347"] }, { zeichen: ["🌇", "✧", "🍷"], farben: ["#ff8a5c", "#c98bd6"] }, { zeichen: ["🌙", "✨", "💤"], farben: ["#9fb4ff", "#ffe58a"] }] }]],
    zeiger: [["mondzeiger", "🌙", "Zeiger mit Mondphase", "Zeigt auch, wann man besser nicht vor die Tür geht.", { farben: ["#c3c8ec", "#5b6199"], emoji: "🌑", wandel: "mond", formen: [
      { emoji: "🌑", farben: ["#c3c8ec", "#5b6199"] }, { emoji: "🌓", farben: ["#ffe58a", "#5b6199"] }, { emoji: "🌕", farben: ["#fff3c0", "#c98a1c"], text: "Vollmond. Bitte keine Verträge unterschreiben." }, { emoji: "🌗", farben: ["#e0d59a", "#5b6199"] }] }]],
    klick: [["jahreszeitenklick", "🍦", "Klick der Jahreszeit", "Vogel, Eiswagen, Laub, Schlitten.", { wandel: "jahreszeit", klang: [["s", 2400, 3200, 0, 0.07, 0.32]], formen: [
      { klang: [["s", 2400, 3200, 0, 0.07, 0.32], ["s", 2900, 3700, 0.1, 0.08, 0.28], ["s", 2600, 3400, 0.22, 0.07, 0.26]] },
      { klang: [["s", 1319, 1319, 0, 0.26, 0.35], ["t", 1319, 1319, 0, 0.1, 0.12], ["s", 1047, 1047, 0.2, 0.34, 0.35]] },
      { klang: [["r", 2800, 1500, 0, 0.1, 0.42], ["r", 2200, 1200, 0.12, 0.11, 0.36], ["r", 3200, 1700, 0.25, 0.1, 0.3]] },
      { klang: [["s", 2637, 2637, 0, 0.14, 0.3], ["s", 3136, 3136, 0.12, 0.14, 0.28], ["s", 2637, 2637, 0.24, 0.14, 0.3], ["s", 3136, 3136, 0.36, 0.24, 0.26]] }] }]],
    spruch: [["mondmochi", "🌕", "Mochi und der Mond", "Ganz normal. An drei Vierteln des Monats.", { wandel: "mond", formen: [
      { sprueche: ["Der Mond ist weg. Ich habe ihn NICHT gegessen.", "Dunkel hier. Halt meine Pfote.", "Neumond ist nur ein Mond, der sich ausruht.", "Heute zählen wir Sterne. Der Mond stört nicht.", "Pssst. Man sieht mich kaum, oder? … Oder?", "Alles auf Anfang. Auch die Möhre.", "Schatten? Habe ich heute nicht.", "Im Dunkeln schmeckt Schokolade besser. Forschung.", "Wer hat das Licht ausgemacht?", "Neuer Mond, neues Glück, alte Akten."] },
      { sprueche: ["Er wird dicker! Der Mond. Nicht ich.", "Noch ein Stückchen, dann ist er rund.", "Es kribbelt schon in den Ohren.", "Ich wachse mit. Ein bisschen. In der Breite.", "Halb voll ist auch voll.", "Heute hopse ich drei Zentimeter höher.", "Spürst du das? Bald ist Vollmond. Oder Hunger.", "Der Mond übt noch.", "Sichel oder Sieb? Hauptsache rund.", "Ich hab schon mal geheult. Nur zur Probe."] },
      { sprueche: ["AUUUU! … Entschuldigung. War ich das?", "Vollmond! Meine Ohren stehen von allein.", "Wer schläft, verpasst das Heulen!", "Der Mond ist ein Käse. Ich hab’s getestet.", "Heute unterschreibe ich nichts. Und du auch nicht.", "Ich fühle mich pelziger als sonst.", "Hoppeln bis zum Morgen!", "Hat jemand Werhase gesagt? Ich doch nicht. AUU…", "Alles leuchtet. Auch die Akten. Auch ich.", "Drei Runden ums Haus. Mindestens."] },
      { sprueche: ["Er nimmt ab. Beneidenswert.", "Gestern war ich lauter. Heute müder.", "Das Heulen war … na ja. Peinlich.", "Der Mond geht. Ich bleibe. Mit Decke.", "Ruhig jetzt. Es wird wieder normal. Fast.", "Bis zum nächsten Vollmond sind es nur noch ein paar Möhren.", "Ich hab mich beim Nachbarshund entschuldigt.", "Heute ganz leise. Nur ein kleines Auu.", "Ich räum schon mal die Fellbüschel weg.", "Der Mond macht Feierabend. Ich mach mit."] }] }]],
  },
});

// ---------- Geschenke ----------
album({ id: "gabentisch" }, {
  geschenk: {
    sticker: [
      ["buchmitwidmung", "📖", "Ein Buch mit Widmung", "„Für dich. Seite 84 ist die beste.“ Stimmt.", "💌"],
      ["marmelade", "🍓", "Selbst gemachte Marmelade", "Etikett: „Erdbeere. Vermutlich.“ Haltbar bis: „gleich“.", "🎀"],
      ["strandstein", "🪨", "Ein Stein vom Strand", "Flach, rund und perfekt, um nichts damit zu tun.", "💞"],
      ["kinderbild", "🖍️", "Ein gemaltes Bild von dir", "Du bist die Person mit den elf Fingern.", "🖼️"],
      ["letzterriegel", "🍫", "Der letzte Schokoriegel", "Hat den Vormittag überlebt. Nur für dich.", "💝"],
      ["samentuetchen", "🌱", "Tütchen mit Blumensamen", "Aufschrift: „Überraschung“. Das ist eine Drohung.", "💌"],
      ["schirmfuerzwei", "☂️", "Ein Regenschirm für zwei", "Beide haben eine nasse Schulter. Es ist perfekt.", "💞"],
      ["klebezettelkompliment", "🗒️", "Kompliment auf einem Klebezettel", "„Du hast heute tolle Haare.“ Hängt seit 2022.", "💛"],
      ["restkuchen", "🥡", "Kuchen zum Mitnehmen", "„Nimm, sonst ess ich ihn allein.“ Danke für deinen Dienst.", "🍰"],
      ["kranich", "🕊️", "Gefalteter Kranich", "Einer von tausend. Die anderen 999 sind in Arbeit.", "📄"],
      ["hundefoto", "🐕", "Ein Foto vom Hund", "Kommentarlos geschickt. Der Tag ist gerettet.", "📷"],
      ["schokoschluessel", "🔑", "Schlüssel zur Schokoladenschublade", "Das größte Vertrauen, das es hier gibt.", "🍫"],
      ["mutmachstein", "🪨", "Bemalter Mutmachstein", "„Du schaffst das.“ Der Stein glaubt fest daran.", "💬"],
      ["suppevorbei", "🥣", "Suppe vor die Tür gestellt", "Einmal klingeln, dann wegrennen. So macht man das.", "🚪"],
      ["kaktusschleife", "🌵", "Kaktus mit Schleife", "Stachlig, aber herzlich. Wie die Karte dazu.", "🎀"],
      ["mitternachtsanruf", "📞", "Geburtstagsanruf um Mitternacht", "Als Allererste*r! Schöne Singstimme. Fast.", "🎂"],
      ["flurlaecheln", "🙂", "Ein Lächeln im Flur", "Kostet nichts, hält bis zur Mittagspause.", "💛"],
      ["warmerplatz", "🛋️", "Der warme Platz auf dem Sofa", "Jemand ist aufgestanden. Für dich. Unfassbar.", "💝"],
      ["ohrstoepsel", "👂", "Ohrstöpsel für den gemeinsamen Urlaub", "„Du schnarchst. Ich hab dich lieb. Beides stimmt.“", "💞"],
      ["geschmuggelt", "🧁", "Aus der Sitzung geschmuggelter Cupcake", "In einer Serviette, unter dem Jackett. Heldentat.", "🤫"],
    ],
    titel: [
      ["montaggeschenkt", "🎁", "Bekommt sogar Montage geschenkt"],
      ["allegruessen", "👋", "Wird im Flur immer zuerst gegrüßt"],
    ],
    hut: [["blumenkranz", "🌸", "Blumenkranz", "Geflochten von jemandem, der eigentlich arbeiten müsste.", { svg: '<path d="M30 49q30-17 60 0" fill="none" stroke="#5fae5a" stroke-width="6" stroke-linecap="round"/><path d="M30 49q30-17 60 0" fill="none" stroke="#8fd97a" stroke-width="2.4" stroke-linecap="round"/><g fill="#8fd97a" stroke="#4f9a3f" stroke-width="1.1" stroke-linejoin="round"><path d="M34 45q-7-1-9-7 8-1 9 7zM47 40q-6-3-6-9 7 1 6 9zM73 40q6-3 6-9-7 1-6 9zM86 45q7-1 9-7-8-1-9 7z"/></g><g fill="#ff9ec6"><circle cx="32" cy="44.5" r="2.7"/><circle cx="35.3" cy="46.9" r="2.7"/><circle cx="34" cy="50.8" r="2.7"/><circle cx="30" cy="50.8" r="2.7"/><circle cx="28.7" cy="46.9" r="2.7"/></g><circle cx="32" cy="48" r="2" fill="#ffd35c"/><g fill="#fff0a3"><circle cx="45" cy="37.3" r="2.9"/><circle cx="48.5" cy="39.9" r="2.9"/><circle cx="47.2" cy="44" r="2.9"/><circle cx="42.8" cy="44" r="2.9"/><circle cx="41.5" cy="39.9" r="2.9"/></g><circle cx="45" cy="41" r="2.2" fill="#ff9a3c"/><g fill="#ff7fb0"><circle cx="60" cy="33.8" r="3.3"/><circle cx="64" cy="36.7" r="3.3"/><circle cx="62.5" cy="41.4" r="3.3"/><circle cx="57.5" cy="41.4" r="3.3"/><circle cx="56" cy="36.7" r="3.3"/></g><circle cx="60" cy="38" r="2.4" fill="#ffe58a"/><g fill="#c9b6ff"><circle cx="75" cy="37.3" r="2.9"/><circle cx="78.5" cy="39.9" r="2.9"/><circle cx="77.2" cy="44" r="2.9"/><circle cx="72.8" cy="44" r="2.9"/><circle cx="71.5" cy="39.9" r="2.9"/></g><circle cx="75" cy="41" r="2.2" fill="#ffd35c"/><g fill="#ffb38a"><circle cx="88" cy="44.5" r="2.7"/><circle cx="91.3" cy="46.9" r="2.7"/><circle cx="90" cy="50.8" r="2.7"/><circle cx="86" cy="50.8" r="2.7"/><circle cx="84.7" cy="46.9" r="2.7"/></g><circle cx="88" cy="48" r="2" fill="#ffe58a"/>' }]],
    hals: [["faedelkette", "📿", "Selbst gefädelte Kette", "Drauf steht „MOCHI“. Das O ist ein Knopf.", { svg: '<path d="M18 90q42 27 84 0" fill="none" stroke="#c9a9c4" stroke-width="2"/><circle cx="22.2" cy="92.6" r="4.4" fill="#ff9ec6" stroke="#8a6a8a" stroke-width="1.2"/><circle cx="30.2" cy="96.7" r="4.4" fill="#8fd0ff" stroke="#8a6a8a" stroke-width="1.2"/><circle cx="89.8" cy="96.7" r="4.4" fill="#ffd35c" stroke="#8a6a8a" stroke-width="1.2"/><circle cx="97.8" cy="92.6" r="4.4" fill="#b9e8aa" stroke="#8a6a8a" stroke-width="1.2"/><path d="M34.4 96.5h9.2v9.2h-9.2z" fill="#fffaf5" stroke="#ff7fb0" stroke-width="1.8" stroke-linejoin="round"/><text x="39.0" y="103.9" font-size="8" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="#ff7fb0">M</text><circle cx="49.5" cy="103.7" r="5.4" fill="#fff3dc" stroke="#a8744a" stroke-width="1.4"/><g fill="#a8744a"><circle cx="47.9" cy="102.1" r=".9"/><circle cx="51.1" cy="102.1" r=".9"/><circle cx="47.9" cy="105.3" r=".9"/><circle cx="51.1" cy="105.3" r=".9"/></g><path d="M55.4 99.9h9.2v9.2h-9.2z" fill="#fffaf5" stroke="#7fc4f0" stroke-width="1.8" stroke-linejoin="round"/><text x="60.0" y="107.3" font-size="8" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="#7fc4f0">C</text><path d="M65.9 99.1h9.2v9.2h-9.2z" fill="#fffaf5" stroke="#8fd97a" stroke-width="1.8" stroke-linejoin="round"/><text x="70.5" y="106.5" font-size="8" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="#8fd97a">H</text><path d="M76.4 96.5h9.2v9.2h-9.2z" fill="#fffaf5" stroke="#c9a0f0" stroke-width="1.8" stroke-linejoin="round"/><text x="81.0" y="103.9" font-size="8" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="#c9a0f0">I</text>' }]],
    fell: [["kuscheldecke", "🧶", "Kuscheldecken-Mochi", "Gestrickt in drei Wintern. Zwei Maschen sind gefallen.", { farben: ["#ffe3d6", "#d9a088"], innen: "#ffc9b8", muster: "strick", mf: "#f2b59b" }]],
    effekt: [["herzballons", "🎈", "Herzluftballons", "Zwanzig Stück. Ohne Grund. Das ist der Grund.", { zeichen: ["🎈", "💗", "♥", "✿"], farben: ["#ff7fb0", "#ff5a6f", "#ffb0cf"], extra: 4 }]],
  },
});

// ---------- Orden ----------
const neueOrden = (liste) => liste.map(([id, emoji, name, text, aufgabe, teile]) => [id, emoji, name, text, { mit: "🎖️", aufgabe, teile }]);
album({ id: "ordenskissen" }, {
  orden: {
    sticker: neueOrden([
      ["kartondrache", "🐲", "Drache auf dem Kartonberg", "Fünftausend Deckel. Oben sitzt du. Es zieht.", "boxen", 5000],
      ["zehntausender", "🤑", "Die ersten Zehntausend", "Ab hier wird es angeblich leichter. (Wird es nicht.)", "verdient", 10000],
      ["kauflaune", "🛍️", "Großkreuz der Kauflaune", "Die Kasse hört deinen Schritt schon im Treppenhaus.", "ausgegeben", 100000],
      ["glitzerspeicher", "🪣", "Der Glitzerspeicher", "Voll bis zum Rand. Der Eimer knirscht.", "glitzer", 8000],
      ["braumeister", "🧉", "Großbraumeister*in der Kanzlei", "Der Kessel duzt dich inzwischen.", "aufguesse", 400],
      ["dombauhuette", "⛪", "Ehrennadel der Dombauhütte", "Nur 632 Jahre schneller fertig als in Köln.", "bausteine", 150],
      ["leidgeprueft", "🥲", "Leidgeprüft und belobigt", "Hat Linoleum getragen. In der Öffentlichkeit.", "schmerzensgeld", 1000],
      ["elfenleitung", "🧝", "Leitung der Weihnachtswerkstatt", "150 Geschenke. Die Elfen haben jetzt Urlaub.", "verschenkt", 150],
      ["vielbeschenkt", "🎀", "Vielbeschenkt und leicht verlegen", "„Das wäre doch nicht nötig gewesen.“ Doch. War es.", "bekommen", 15],
      ["pokalkoffer", "🧳", "Reisekoffer für Wanderpokale", "Dreißig Eroberungen. Der Koffer hat ein eigenes Zimmer.", "pokale", 30],
      ["tauschboerse", "🔁", "Börse für Doppelte", "Kurs heute: zwei Krümel für einen Krümel.", "getauscht", 300],
      ["raritaetenkabinett", "🔭", "Das Raritätenkabinett", "1.300 Stücke und ein Schild: „Bitte nicht füttern.“", "stuecke", 1300],
      ["dreitausend", "📜", "Kleine Bibliothek von Alexandria", "Dreitausend Stücke. Rauchen strengstens verboten.", "stuecke", 3000],
      ["regenbogenorden", "🌈", "Der Regenbogenorden", "Hundertmal geschillert. Sichtbar ab dem ersten Sonnenstrahl.", "schillernd", 100],
      ["fellzirkus", "🎪", "Direktion des Fellzirkus", "Fünfzehn prächtige Tiere. Alle sitzen. Niemand springt.", "praechtig", 15],
      ["albenbaronie", "📕", "Baronie der vollen Alben", "Dreißig Stück. Das Regal klagt wegen Überlastung.", "alben", 30],
      ["stufengipfel", "🏔️", "Der Stufengipfel", "150 Stufen. Oben gibt es Wasser und Applaus.", "stufen", 150],
      ["zweiwochen", "🧭", "Zwei Wochen auf Kurs", "Vierzehn Tage ohne Ausrede. Der Kompass ist stolz.", "serie", 14],
      ["tierarche", "🚢", "Die Arche der Begleiter", "Vierzig Tiere, alle trocken. Hamstibald steht zweimal auf der Liste.", "grad:lebendig", 40],
      ["reichgedeckt", "🎄", "Reich gedeckter Gabentisch", "Zehn geschenkte Stücke. Weihnachten war dieses Jahr früh.", "grad:geschenk", 10],
      ["sammelritter", "🎗️", "Großkreuz der Sammelritter*innen", "Vor lauter Fundstücken ist kein Stuhl mehr frei.", "stuecke", 2200],
      ["titelverzeichnis", "📇", "Das Titelverzeichnis", "150 Titel. Auf der Visitenkarte steht: „Siehe Anlage“.", "typ:titel", 150],
    ]),
  },
});
