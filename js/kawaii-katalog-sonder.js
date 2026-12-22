// =============================================================
//  Wiwang Law – Glücksboxen-Katalog, Sondergrade
//  Fahndungsliste (flüchtig) · Asservatenkammer (Relikte) · Giftschrank
//  (verflucht) · Brutkasten (lebendig) · Nigels Teebuch (gebraut) ·
//  Gemeinschaftswerk (Kanzleischatz) · Vitrine (Unikate)
//  zeit: Zeitfenster (istUnterwegs in js/kawaii-katalog.js) · teile: Scherben
//  bzw. Ziel des gemeinsamen Topfs · tier: Baukasten in js/kawaii-garderobe.js
//  tipp: Rätsel zum Rezept. Die Rezepte selbst kennt nur die Datenbank.
// =============================================================

// ---------- Flüchtig: nur zu bestimmten Zeiten unterwegs ----------
album({ id: "fahndung", name: "Fahndungsliste", emoji: "🚨", grad: "fluechtig", text: "Gesucht! Zuletzt gesehen: genau dann, wenn du nicht hingeschaut hast." }, {
  fluechtig: {
    sticker: [
      ["fruehhahn", "🐓", "Der frühe Gockel", "Gesucht wegen Ruhestörung vor Sonnenaufgang.", { zeit: { std: [5, 8] } }],
      ["kaffeedieb", "🥷", "Der Kaffeedieb", "Die Kanne ist leer. Schon wieder.", { mit: "☕", zeit: { std: [8, 11] } }],
      ["mittagsschlaf", "😴", "Mittagsschläfer*in", "Unter dem Schreibtisch, mit Aktenordner als Kissen.", { zeit: { std: [12, 14] } }],
      ["kuchenbande", "🦝", "Die Kuchenbande", "Schlägt immer zur Kaffeezeit zu.", { mit: "🍰", zeit: { std: [15, 17] } }],
      ["feierabend", "🌇", "Feierabendflüchtling", "War um 16:59 Uhr schon an der Tür.", { zeit: { std: [17, 20], tage: [1, 2, 3, 4, 5] } }],
      ["kuehlschranklicht", "🍗", "Kühlschrank-Phantom", "Nur sein Schatten im Licht der Tür.", { zeit: { std: [22, 2] } }],
      ["mitternacht", "🕛", "Die Geisterstunde", "Zwölf Schläge, ein Schrei, kein Protokoll.", { zeit: { std: [0, 1] } }],
      ["nachtschwaermer", "🦇", "Nachtschwärmer", "Hängt gern mal rum.", { zeit: { std: [22, 5] } }],
      ["kuckuck", "🐦", "Kuckuck aus der Uhr", "Taucht auf, ruft seinen Namen, verschwindet.", { zeit: { min: [0, 6] } }],
      ["schnapszahl", "🕚", "11:11 Uhr", "Schnell, wünsch dir was!", { zeit: { std: [11, 12], min: [11, 21] } }],
      ["fuenfvorzwoelf", "🕦", "Fünf vor zwölf", "Für alle, die Fristen als Nervenkitzel verstehen.", { zeit: { std: [11, 12], min: [50, 60] } }],
      ["montag", "🥱", "Das Montagsmonster", "Frisst gute Laune zum Frühstück.", { mit: "📅", zeit: { tage: [1] } }],
      ["dienstag", "🦡", "Dienstagsdachs", "Gräbt sich durch die Woche.", { zeit: { tage: [2] } }],
      ["bergfest", "🐐", "Bergfestziege", "Steht mittwochs ganz oben und meckert ins Tal.", { zeit: { tage: [3] } }],
      ["donnerstag", "⚡", "Donnerstagsdonner", "Kracht einmal, dann ist fast Wochenende.", { mit: "📅", zeit: { tage: [4] } }],
      ["freitag", "🪂", "Freitags-Springer*in", "Ab eins macht jede*r seins.", { zeit: { tage: [5], std: [13, 24] } }],
      ["samstag", "🛒", "Samstagseinkauf", "Drei Minuten vor Ladenschluss, mit vollem Wagen.", { zeit: { tage: [6] } }],
      ["sonntag", "🛋️", "Sonntagssofa", "Wer sich draufsetzt, gilt bis Montag als vermisst.", { zeit: { tage: [7] } }],
      ["miethai", "🦈", "Der Miethai", "Taucht pünktlich zum Monatsersten auf.", { mit: "🏠", zeit: { tag: [1, 2, 3] } }],
      ["monatsmitte", "🐶", "Monatsmitte-Mops", "Sein Konto ist so leer wie sein Blick.", { mit: "💸", zeit: { tag: [14, 15, 16] } }],
      ["einunddreissig", "🗓️", "Der Einunddreißigste", "Lässt manche Monate einfach aus.", { zeit: { tag: [31] } }],
      ["werwolf", "🐺", "Werwolf (Teilzeit)", "Arbeitet nur bei Vollmond, dafür mit vollem Einsatz.", { mit: "🌕", wo: "oben", zeit: { mond: true } }],
      ["fr13", "🐈‍⬛", "Schwarze Katze", "Von links nach rechts. Freitag, der 13. Zufall?", { emoji: "🙀", zeit: { tage: [5], tag: [13] } }],
      ["fruehling", "🐣", "Frühlingsküken", "Piepst nur, wenn die Krokusse zuhören.", { zeit: { mon: [3, 4, 5] } }],
      ["sommerloch", "🕳️", "Das Sommerloch", "Hier verschwinden jedes Jahr sämtliche Neuigkeiten.", { mit: "☀️", wo: "oben", zeit: { mon: [6, 7, 8] } }],
      ["herbstigel", "🦔", "Laubhaufen mit Augen", "Bitte nicht wegpusten.", { mit: "🍂", wo: "kopf", zeit: { mon: [9, 10, 11] } }],
      ["schneemann", "⛄", "Schneemann auf der Flucht", "Setzt sich im März nach Norden ab.", { zeit: { mon: [12, 1, 2] } }],
      ["valentin", "💘", "Amor mit Zielwasser", "Zwei Zeug*innen, drei Treffer, null Reue.", { zeit: { von: "02-12", bis: "02-16" } }],
      ["osterhase", "🐇", "Der echte Osterhase", "Mochi behauptet, ihn zu kennen.", { zeit: { von: "03-20", bis: "04-25" } }],
      ["aprilscherz", "🃏", "Aprilscherz", "Dieser Sticker existiert gar nicht. April, April!", { mit: "🐟", zeit: { von: "04-01", bis: "04-01" } }],
      ["nikolaus", "🥾", "Nikolausstiefel", "Einer geputzt, einer nicht. Man probiert es halt.", { zeit: { von: "12-05", bis: "12-07" } }],
      ["weihnachtself", "🧝", "Weihnachtself im Akkord", "Verteilt Geschenke, Beschwerden bitte an den Nordpol.", { zeit: { von: "12-18", bis: "12-26" } }],
      ["silvester", "🧨", "Silvesterkracher", "Drei, zwei, eins … Einspruch!", { zeit: { von: "12-30", bis: "01-02" } }],
      ["kuerbis", "🎃", "Kürbiskopf", "Hohl, aber mit Ausstrahlung.", { zeit: { von: "10-20", bis: "11-02" } }],
      ["paketbote", "🚚", "Der Paketbote", "War da. Niemand hat die Klingel gehört. Angeblich.", { zeit: { std: [9, 17], tage: [1, 2, 3, 4, 5, 6] } }],
      ["knoellchen", "🅿️", "Das Knöllchen", "Zwei Minuten! Es waren nur ZWEI MINUTEN!", { mit: "💸", zeit: { std: [8, 19], tage: [1, 2, 3, 4, 5, 6] } }],
      ["morgenzeitung", "🗞️", "Morgenzeitung", "Wird immer vom Nachbarhund zuerst gelesen.", { zeit: { std: [5, 11] } }],
      ["nachmittagstief", "🫠", "Das Nachmittagstief", "Zwischen Mittagessen und Feierabend liegt ein Tal.", { zeit: { std: [13, 16] } }],
      ["eichhorn", "🐿️", "Balkondieb", "Hat die Meisenknödel. Und das Vogelhaus.", { mit: "🥜", zeit: { std: [7, 18] } }],
      ["abendrot", "🌆", "Abendrot", "Dauert elf Minuten. Fünf davon suchst du die Kamera.", { zeit: { std: [18, 22] } }],
      ["primetime", "📺", "20:15 Uhr", "Für die einen Krimi, für die anderen Fortbildung.", { zeit: { std: [20, 21], min: [10, 25] } }],
      ["fuchsnacht", "🦊", "Der Mülltonnenfuchs", "Trennt den Abfall sorgfältig. Auf der ganzen Straße.", { mit: "🗑️", zeit: { std: [21, 6] } }],
      ["rasenmaeher", "🚜", "Rasenmäher von nebenan", "Samstag, sieben Uhr früh. Mit Laubbläser-Zugabe.", { zeit: { tage: [6], std: [7, 13] } }],
      ["putzfee", "🧽", "Die Putzfee", "Niemand hat sie je gesehen, aber es riecht nach Zitrone.", { zeit: { std: [5, 8], tage: [1, 2, 3, 4, 5] } }],
      ["wichtel", "🎅", "Der Wichtel aus Zimmer 4", "Schenkt jedes Jahr dieselbe Tasse.", { zeit: { mon: [12] } }],
      ["spargel", "🥬", "Spargelzeit", "Endet am 24. Juni. Darüber wird nicht verhandelt.", { zeit: { von: "04-15", bis: "06-24" } }],
      ["freibad", "🩴", "Freibadpommes", "Schmecken nur mit nassen Haaren.", { zeit: { mon: [6, 7, 8], std: [10, 20] } }],
    ],
    hut: [
      ["schlafmuetze", "😴", "Schlafmütze", "Nur nachts erhältlich. Wie passend.", { zeit: { std: [21, 6] }, svg: '<path d="M36 51q0-26 26-28 24 0 38 30 3 10-3 16-2-16-19-22z" fill="#8fb4ff" stroke="#5a7fd6" stroke-width="1.6" stroke-linejoin="round"/><path d="M50 27q14 4 27 22M62 23q18 6 30 30" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><rect x="33" y="46" width="54" height="10" rx="5" fill="#fff" stroke="#c9d6f5" stroke-width="1.5"/><circle cx="97" cy="72" r="6.5" fill="#fff" stroke="#c9d6f5" stroke-width="1.5"/>' }],
      ["elfenohren", "🧝", "Elfenmütze", "Mit Glöckchen. Schleichen unmöglich.", { zeit: { mon: [12] }, svg: '<path d="M38 50Q40 24 62 18 84 16 96 34 84 30 80 38l3 12z" fill="#3fb56c" stroke="#2a8a4d" stroke-width="1.6" stroke-linejoin="round"/><path d="M34 48l7 9 8-8 7 9 8-9 8 9 7-9 8 8 3-9q-28-9-56 0z" fill="#ff5c7a" stroke="#d63a58" stroke-width="1.4" stroke-linejoin="round"/><circle cx="96" cy="36" r="5.5" fill="#ffd36b" stroke="#c99a1c" stroke-width="1.5"/><path d="M96 38v3" stroke="#8a6500" stroke-width="1.6"/><g fill="#ffd36b"><circle cx="41" cy="58" r="2.4"/><circle cx="56" cy="59" r="2.4"/><circle cx="72" cy="59" r="2.4"/></g>' }],
      ["hasenohren", "🐰", "Osterkörbchen", "Bitte einzeln suchen, nicht in einem Rutsch.", { zeit: { mon: [3, 4] }, svg: '<path d="M38 44h44l-5 11H43z" fill="#d9a56a" stroke="#a8743c" stroke-width="1.6"/><path d="M40 48h40M42 52h36" stroke="#a8743c" stroke-width="1.3"/><path d="M42 44q18-40 36 0" fill="none" stroke="#a8743c" stroke-width="3"/><g stroke="#fff" stroke-width="1.2"><ellipse cx="49" cy="39" rx="5.5" ry="7" fill="#ff9acb"/><ellipse cx="60" cy="37" rx="5.5" ry="7.5" fill="#9cc7ff"/><ellipse cx="71" cy="39" rx="5.5" ry="7" fill="#ffd36b"/></g><path d="M45 39h8M56 36h8M67 39h8" stroke="#fff" stroke-width="1.5"/>' }],
    ],
    klick: [
      ["hahnenschrei", "🐓", "Hahnenschrei", "Kikeriki! Es ist fünf Uhr irgendwas.", { zeit: { std: [5, 9] }, klang: [["t", 620, 900, 0, 0.09, 0.35], ["t", 900, 880, 0.09, 0.07, 0.3], ["t", 880, 1240, 0.17, 0.1, 0.36], ["t", 1240, 700, 0.27, 0.3, 0.32, 24, 12]] }],
      ["feierabendgong", "🔔", "Feierabendgong", "Dong. Stift fallen lassen.", { zeit: { std: [16, 19] }, klang: [["s", 330, 328, 0, 0.5, 0.5], ["s", 660, 657, 0, 0.32, 0.16], ["t", 165, 164, 0, 0.45, 0.3]] }],
      ["grille", "🦗", "Zirpende Grille", "Hört man nur, wenn sonst niemand etwas sagt.", { zeit: { std: [20, 4] }, klang: [["s", 4300, 4300, 0, 0.05, 0.12], ["s", 4300, 4300, 0.07, 0.05, 0.14], ["s", 4300, 4300, 0.14, 0.07, 0.12]] }],
    ],
    himmel: [
      ["gluehwuermchen", "✨", "Glühwürmchen", "Nur in warmen Nächten zu fangen.", { zeit: { mon: [5, 6, 7, 8, 9], std: [20, 5] }, zeichen: ["●", "•", "✦"], farben: ["#eaff7a", "#ffe066", "#c8f560"], gang: "funkeln" }],
      ["sternschnuppen", "☄️", "Perseiden", "Im August fällt mehr als nur die Aufmerksamkeit.", { zeit: { von: "08-08", bis: "08-18" }, zeichen: ["☄️", "✦", "⋆", "✧"], farben: ["#fff3b0", "#9cc7ff"], gang: "fallen" }],
      ["schneesturm", "❄️", "Schneesturm", "Rausgehen nur mit richterlicher Anordnung.", { zeit: { mon: [12, 1, 2] }, zeichen: ["❄", "❅", "❆", "•"], farben: ["#bfe3ff", "#e6f4ff", "#9cc7ff"], gang: "fallen" }],
      ["herbstlaub", "🍂", "Herbstlaub", "Mit Kehrwochen-Pflicht.", { zeit: { mon: [9, 10, 11] }, zeichen: ["🍂", "🍁", "🍃"], farben: ["#e8853f"], gang: "fallen" }],
    ],
    effekt: [["morgentau", "🌅", "Morgentau", "Glitzert nur vor neun.", { zeit: { std: [5, 9] }, zeichen: ["•", "◦", "✧", "💧"], farben: ["#bfe9ff", "#ffe6f4", "#fff3b0"] }]],
    design: [
      ["mitternacht", "🕛", "Mitternachtsblau", "Wird mit jeder Stunde dunkler. Gefühlt.", { zeit: { std: [22, 4] }, farben: ["#7f9bff", "#ffd36b"], nacht: true, flair: "sterne" }],
      ["morgenrot", "🌅", "Morgenrot", "Für alle, die um fünf schon grüßen.", { zeit: { std: [4, 9] }, farben: ["#ff9a76", "#ffc861"], flair: "verlauf" }],
      ["abendrot", "🌇", "Letztes Tageslicht", "Der Himmel macht Überstunden.", { zeit: { std: [17, 22] }, farben: ["#ff9466", "#c58cff"], flair: "verlauf" }],
      ["butterblume", "🌼", "Mittagssonne", "Nur echt mit zugekniffenen Augen.", { zeit: { std: [11, 15] }, farben: ["#ffcb3d", "#7cc4ff"], flair: "glanz" }],
      ["weihnachten", "🎄", "Weihnachtsakte", "Tannengrün mit Kerzenschein.", { zeit: { von: "12-01", bis: "12-31" }, farben: ["#5fbf7f", "#ff6b6b"], flair: "karo" }],
    ],
    titel: [["morgenmuffel", "🥱", "Morgenmuffel", "Bitte nicht vor zehn ansprechen.", { zeit: { std: [6, 10] } }], ["wochenende", "🏖️", "Schon im Wochenende", "Die Abwesenheitsnotiz läuft.", { zeit: { tage: [6, 7] } }], ["nachteule", "🌙", "Schläft, wenn alle arbeiten", "", { zeit: { std: [1, 5] } }],
      ["kantine", "🍽️", "Zuerst in der Kantine", "", { zeit: { std: [11, 13] } }], ["puenktlich", "🚪", "Macht pünktlich Feierabend", "", { zeit: { std: [16, 19], tage: [1, 2, 3, 4, 5] } }], ["bruecke", "🌉", "Nimmt den Brückentag", "", { zeit: { tage: [4, 5] } }]],
    melodie: [["stillenacht", "🎄", "Stille Nacht", "Bitte leise weiterklicken.", { zeit: { mon: [12] }, noten: "G4:1.5 A4:0.5 G4 E4:3 | G4:1.5 A4:0.5 G4 E4:3 | D5:2 D5 B4:3 | C5:2 C5 G4:3", tempo: 190, welle: "s" }], ["jinglebells", "🔔", "Jingle Bells", "Klingelt den ganzen Dezember. Den GANZEN.", { zeit: { mon: [12] }, noten: "E5 E5 E5:2 E5 E5 E5:2 | E5 G5 C5:1.5 D5:0.5 E5:3 | F5 F5 F5:1.5 F5:0.5 F5 E5 E5 | G5 G5 F5 D5 C5:3", tempo: 330, welle: "t" }]],
  },
});

// ---------- Relikte: kommen in Scherben ----------
album({ id: "asservaten", name: "Asservatenkammer", emoji: "🏺", grad: "relikt", text: "Alles sorgfältig beschriftet. Leider auch sorgfältig zerbrochen." }, {
  relikt: {
    sticker: [
      ["krug", "🏺", "Der zerbrochene Krug", "Wer war es? Der Dorfrichter schweigt.", { teile: 5 }],
      ["tontafel", "🪨", "Tontafel des ersten Paragraphen", "„Du sollst nicht am Möhrchen des anderen knabbern.“", { mit: "🥕", wo: "vorn", teile: 6 }],
      ["dinoei", "🦕", "Versteinertes Ei", "65 Millionen Jahre über der Frist.", { teile: 4 }],
      ["pharao", "⚱️", "Urne des Pharao Fristnichtum", "Fluch inklusive, Garantie abgelaufen.", { teile: 5 }],
      ["schatzkarte", "🗺️", "Zerrissene Schatzkarte", "Das X ist auf dem fehlenden Stück.", { teile: 4 }],
      ["spiegel", "🪞", "Sieben Jahre Pech", "Einmal zusammengesetzt, zählt es rückwirkend nicht.", { mit: "🐈‍⬛", teile: 7 }],
      ["schwert", "🗡️", "Exkalibur, Brieföffner", "Steckte 800 Jahre in einem Aktenstapel.", { teile: 3 }],
      ["maske", "🎭", "Theatermaske", "Zwei Gesichter, eine Aussage.", { mit: "🏺", teile: 3 }],
      ["amphore", "🏺", "Amphore mit letztem Keks", "Archäologisch unberührt. Erstaunlich.", { mit: "🍪", wo: "vorn", teile: 4, emoji: "🍪" }],
      ["zahnrad", "⚙️", "Uhrwerk der Gerechtigkeit", "Mahlt langsam. Jetzt weißt du, warum.", { teile: 5 }],
      ["pergament", "📜", "Magna Cartoffel", "Verbriefte Rechte für Beilagen.", { mit: "🥔", teile: 4 }],
      ["mosaik", "🏛️", "Römisches Mosaik", "Zeigt eindeutig einen Hasen in Toga.", { mit: "🐰", wo: "vorn", teile: 6 }],
      ["schallplatte", "💿", "Gesprungene Schallplatte", "… gesprungene Schallplatte … gesprungene Schallplatte …", { mit: "⚡", wo: "vorn", teile: 3 }],
      ["teetasse", "🍵", "Nigels Lieblingstasse", "Niemand spricht über den Vorfall.", { teile: 4 }],
      ["kompass", "🧭", "Moralischer Kompass", "Zeigt wieder nach Norden. Meistens.", { teile: 3 }],
    ],
    hut: [
      ["pharao", "👑", "Kopfschmuck des Pharao", "Aus fünf Scherben und sehr viel Kleber.", { teile: 5, svg: '<path d="M28 80Q26 24 60 23t32 57l-10-3q2-26-22-27t-22 27z" fill="#ffd36b" stroke="#c99a1c" stroke-width="1.8" stroke-linejoin="round"/><g stroke="#2f6fc2" stroke-width="4" fill="none"><path d="M31 66l9 1M30 56l12 3M33 45l12 6M41 34l9 9M53 27l3 11M67 27l-3 11M79 34l-9 9M87 45l-12 6M90 56l-12 3M89 66l-9 1"/></g><path d="M41 49q19-9 38 0l-1 5q-18-8-36 0z" fill="#ffc53d" stroke="#c99a1c" stroke-width="1.4"/><path d="M60 48q-7-5-4-13 1-5 4-6 3 1 4 6 3 8-4 13z" fill="#5cbf6a" stroke="#2f8a45" stroke-width="1.4"/><circle cx="58.3" cy="34" r="1" fill="#1c1917"/><circle cx="61.7" cy="34" r="1" fill="#1c1917"/>' }],
      ["wikinger", "⚔️", "Wikingerhelm", "Historisch falsch, aber Hörner müssen sein.", { teile: 4, svg: '<path d="M34 36Q18 34 16 14q12 2 20 14zM86 36q16-2 18-22-12 2-20 14z" fill="#fff6e0" stroke="#c9b58a" stroke-width="1.8" stroke-linejoin="round"/><path d="M32 52q0-30 28-30t28 30z" fill="#aab4c4" stroke="#6d7789" stroke-width="1.8"/><path d="M60 22v30" stroke="#6d7789" stroke-width="4"/><path d="M30 48q30-9 60 0v7q-30-9-60 0z" fill="#c9a25a" stroke="#8f6f2f" stroke-width="1.5"/><g fill="#fff3cf"><circle cx="38" cy="50" r="1.8"/><circle cx="49" cy="47.5" r="1.8"/><circle cx="71" cy="47.5" r="1.8"/><circle cx="82" cy="50" r="1.8"/></g>' }],
      ["roemer", "🏛️", "Lorbeerkranz", "Ruht sich nicht darauf aus. Trägt ihn nur.", { teile: 3, svg: '<g fill="#8fbf4a" stroke="#5f8f2a" stroke-width="1.2" stroke-linejoin="round"><path d="M31 60q-10-3-10-12 9 1 10 12zM33 52q-8-7-5-15 8 5 5 15zM39 46q-5-9 0-15 6 7 0 15zM48 42q-2-10 5-14 3 9-5 14z"/><path d="M89 60q10-3 10-12-9 1-10 12zM87 52q8-7 5-15-8 5-5 15zM81 46q5-9 0-15-6 7 0 15zM72 42q2-10-5-14-3 9 5 14z"/></g><path d="M31 60Q34 42 58 40M89 60Q86 42 62 40" fill="none" stroke="#5f8f2a" stroke-width="2"/><circle cx="60" cy="40" r="3" fill="#ffd36b" stroke="#c99a1c"/>' }],
    ],
    fell: [["terrakotta", "🏺", "Terrakotta-Mochi", "Einer von achttausend. Der einzige mit Schleife.", { teile: 5, farben: ["#e8b08a", "#b8734a"], innen: "#d98f66", muster: "naehte", mf: "#8f5230" }], ["kintsugi", "🏮", "Kintsugi-Mochi", "Mit Gold geklebt und schöner als vorher.", { teile: 6, farben: ["#f7f4ee", "#d9b04a"], innen: "#f0d9a0", muster: "blitze", mf: "#e0b040" }]],
    design: [["pergament", "📜", "Altes Pergament", "Bitte nur mit Baumwollhandschuhen klicken.", { teile: 4, farben: ["#d9b06a", "#b58a5a"], flair: "papier" }], ["buntglas", "⛪", "Buntglasfenster", "Jede Scherbe eine andere Farbe.", { teile: 7, farben: ["#6f8dff", "#ff7a9c"], flair: "karo", nacht: true }]],
    muster: [["hieroglyphen", "𓂀", "Hieroglyphen", "Übersetzt: „Bitte Rückseite beachten.“", { emoji: "🔺", teile: 4, k: 110, m: '<g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 30q12-14 26 0-12 12-26 0zM27 25v10M30 36l-4 12M36 34q8 4 10 10" stroke="A"/><path d="M74 14v28M66 20h16M74 14q-8-8 0-12 8 4 0 12" stroke="B"/><path d="M12 78q7-8 14 0t14 0 14 0" stroke="B"/><path d="M12 88q7-8 14 0t14 0 14 0" stroke="B"/><path d="M80 68l16 26H64z" stroke="A"/></g>' }]],
    hals: [["siegelring", "💍", "Siegelkette", "Damit wurden schon Kriege beendet. Und einer angefangen.", { teile: 3, svg: '<path d="M28 98q32 20 64 0" fill="none" stroke="#c99a1c" stroke-width="3" stroke-dasharray="4 2.4"/><circle cx="60" cy="111" r="8" fill="#e0455f" stroke="#a82a42" stroke-width="1.6"/><text x="60" y="115.5" font-size="12" font-weight="800" font-family="serif" text-anchor="middle" fill="#fff">§</text>' }]],
    titel: [["archaeologe", "🏺", "Hobbyarchäolog*in", "Kniet seit Stunden im Aktenstaub.", { teile: 3 }], ["restaurator", "🧩", "Meister*in des Sekundenklebers", "", { teile: 4 }]],
    melodie: [["toccata", "🎹", "Toccata", "Orgel in vier Teilen gefunden.", { teile: 4, noten: "A5:0.4 G5:0.4 A5:3 | G5:0.4 F5:0.4 E5:0.4 D5:0.4 C#5:1.4 D5:3 | A4:0.4 G4:0.4 A4:2.4 E4 F4 C#4 D4:3", tempo: 220, welle: "z" }]],
  },
});

// ---------- Verflucht: peinlich, aber gut bezahlt ----------
album({ id: "giftschrank", name: "Giftschrank", emoji: "💀", grad: "verflucht", text: "Bitte nicht öffnen. Bitte nicht anziehen. Na gut, gegen Bezahlung." }, {
  verflucht: {
    titel: [
      ["passwort", "🔑", "Passwort: passwort123"], ["capslock", "🔠", "FESTSTELLTASTE KLEMMT"], ["excel", "📊", "Rechnet Excel mit dem Taschenrechner nach"],
      ["antwortalle", "📧", "Hat an alle geantwortet"], ["mikro", "🎙️", "War nicht stummgeschaltet"], ["socken", "🧦", "Trägt Socken in Sandalen"],
      ["kuehlschrank", "🥡", "Der Joghurt war beschriftet"], ["frist", "⏰", "Dachte, die Frist wäre morgen"], ["witz", "🤡", "Erklärt den eigenen Witz"],
    ],
    design: [
      ["senf", "🌭", "Senf auf Kragen", "Eine Farbkombination, für die man Schmerzensgeld bekommt.", { farben: ["#c9b01a", "#a06a3a"], flair: "punkte" }],
      ["textmarker", "🖍️", "Textmarker-Unfall", "Sonnenbrille empfohlen.", { farben: ["#d4ff2a", "#ff4fd8"], flair: "neon" }],
      ["linoleum", "🧽", "Behördenflur 1974", "Riecht nach Bohnerwachs und Wartemarke.", { farben: ["#a9a06a", "#8fa08a"], flair: "karo" }],
    ],
    muster: [
      ["raufaser", "🧻", "Raufaser", "Dreimal überstrichen. Fühlt man bis hier.", { k: 60, m: '<g fill="A"><circle cx="8" cy="10" r="1.6"/><circle cx="24" cy="6" r="1.1"/><circle cx="40" cy="14" r="1.8"/><circle cx="54" cy="5" r="1.2"/><circle cx="15" cy="26" r="1.3"/><circle cx="33" cy="30" r="1.7"/><circle cx="50" cy="28" r="1.2"/><circle cx="6" cy="44" r="1.5"/><circle cx="22" cy="48" r="1.8"/><circle cx="42" cy="46" r="1.2"/><circle cx="56" cy="52" r="1.6"/></g><g fill="B"><circle cx="30" cy="18" r="1.2"/><circle cx="46" cy="38" r="1.5"/><circle cx="12" cy="36" r="1"/><circle cx="34" cy="56" r="1.4"/></g>' }],
      ["omassofa", "🛋️", "Omas Sofa", "Die Blumen verfolgen dich mit Blicken.", { k: 100, m: '<g stroke-width="2"><circle cx="30" cy="30" r="14" fill="A"/><circle cx="30" cy="30" r="5" fill="B"/><circle cx="78" cy="78" r="16" fill="B"/><circle cx="78" cy="78" r="6" fill="A"/><path d="M30 44q-4 20-20 24M78 62q4-18 16-22M44 30q16 2 22-12" fill="none" stroke="A" stroke-width="4"/><path d="M8 86q8-10 18-2-8 10-18 2zM66 16q8-12 20-4-8 12-20 4z" fill="B"/></g>' }],
    ],
    himmel: [
      ["fliegen", "🪰", "Fliegen", "Eine davon sitzt jetzt auf deinem Bildschirm. Nein, wirklich.", { emoji: "🦟", zeichen: ["🦟", "•", "🦟"], farben: ["#555555"], gang: "ziehen" }],
      ["socken", "🧦", "Verschollene Socken", "Alle einzeln. Alle links.", { zeichen: ["🧦", "🧦", "?"], farben: ["#b69cff"], gang: "steigen" }],
      ["mahnungen", "💸", "Mahnungen", "Letzte. Allerletzte. Wirklich letzte.", { zeichen: ["💸", "✉️", "!", "❗"], farben: ["#e0455f"], gang: "fallen" }],
    ],
    zeiger: [["fettfinger", "🍗", "Fettfinger", "Hinterlässt Spuren auf jedem Dokument.", { farben: ["#e6c37a", "#8a6420"], emoji: "🍗" }], ["klebefalle", "🪤", "Mausefalle", "Schnapp! Ach nein, das war der Einreichen-Knopf.", { farben: ["#b98a5a", "#fff"], emoji: "🪤" }]],
    effekt: [["kruemel", "🍞", "Tastaturkrümel", "Der Ursprung liegt etwa im Jahr 2016.", { zeichen: ["•", "‧", "▪", "❟"], farben: ["#b98a5a", "#8a6a3a", "#d9b98a"] }], ["schweiss", "💦", "Angstschweiß", "Du hast doch sicher nichts zu verbergen?", { zeichen: ["💦", "💧", "😰"], farben: ["#7cc4ff"] }]],
    fell: [
      ["ungewaschen", "🧦", "Ungewaschener Mochi", "Kochwäsche wurde beantragt.", { farben: ["#cfc3a4", "#8f8460"], innen: "#c9a08a", muster: "flecken", mf: "#a3946a" }],
      ["schimmel", "🧀", "Schimmelkäse-Mochi", "Reift seit Ostern.", { farben: ["#f2efd9", "#b9b88a"], innen: "#d6dcc0", muster: "flecken", mf: "#8fb3a0" }],
      ["rasiert", "🪒", "Verschnittener Mochi", "Der Friseur meinte, das trägt man jetzt so.", { farben: ["#ffd9d9", "#e0a3a3"], innen: "#ffb3c1", muster: "ringel", mf: "#ffffff" }],
    ],
    hut: [
      ["aluhut", "🛸", "Aluhut", "Schützt vor Strahlen, WLAN und Einladungen.", { svg: '<path d="M34 53q2-16 12-22 8-14 16-20 6 10 13 20 10 8 11 22-26-9-52 0z" fill="#d6dde8" stroke="#94a0b3" stroke-width="1.6" stroke-linejoin="round"/><path d="M46 31l8 18M62 11l-4 26M75 31l-9 16M52 24l12 8M44 42l14-4M68 38l12 8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M46 31l12 6M62 11l3 17" fill="none" stroke="#94a0b3" stroke-width="1"/>' }],
      ["nudelsieb", "🍝", "Nudelsieb", "Religiös anerkannt. In Teilen.", { svg: '<path d="M30 50q2-28 30-28t30 28z" fill="#cdd5e0" stroke="#7f8a9c" stroke-width="1.8"/><rect x="24" y="47" width="72" height="6.5" rx="3" fill="#aab4c4" stroke="#7f8a9c" stroke-width="1.4"/><path d="M24 50h-9M96 50h9" stroke="#7f8a9c" stroke-width="5" stroke-linecap="round"/><g fill="#6d7789">'+[[46,30],[60,27],[74,30],[40,38],[53,36],[67,36],[80,38],[46,44],[60,43],[74,44]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2"/>`).join("")+'</g><path d="M36 50q-4 10 2 16M42 51q2 7-1 12" fill="none" stroke="#f7dd8a" stroke-width="2.6" stroke-linecap="round"/>' }],
      ["socke", "🧦", "Socke", "Welche Seite der Socke außen ist, will niemand wissen.", { svg: '<path d="M44 53V18q0-5 5-5h16q5 0 5 5v17q14 0 20 6 5 8-2 13-24-9-44-1z" fill="#ff8f7f" stroke="#d6614f" stroke-width="1.8" stroke-linejoin="round"/><path d="M44 21h26M44 27h26" stroke="#fff" stroke-width="3"/><path d="M80 38q8 5 6 15" fill="none" stroke="#fff" stroke-width="3"/><circle cx="55" cy="40" r="3.4" fill="#5a4a55"/><path d="M52 37l-2-2M58 37l2-2M52 43l-2 2" stroke="#d6614f" stroke-width="1.2"/>' }],
      ["klobuerste", "🪠", "Pömpel", "Sitzt. Passt. Lässt sich nie mehr abnehmen.", { svg: '<rect x="57" y="-2" width="6" height="32" rx="3" fill="#d9a56a" stroke="#a8743c" stroke-width="1.4"/><path d="M34 50q2-22 26-22t26 22q-26-7-52 0z" fill="#e0554a" stroke="#a8342a" stroke-width="1.8"/><path d="M32 49q28-8 56 0v5q-28-8-56 0z" fill="#c23f35" stroke="#a8342a" stroke-width="1.4"/><path d="M43 41q4-7 11-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>' }],
    ],
    hals: [
      ["sossenkrawatte", "👔", "Krawatte mit Soßenfleck", "Es war Bratensoße. Und Kaffee. Und Ketchup.", { svg: '<path d="M55 97h10l-2.5 6 5 13-7.5 6-7.5-6 5-13z" fill="#5a7fd6" stroke="#3a559c" stroke-width="1.5" stroke-linejoin="round"/><path d="M36 95l24 5 24-5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><ellipse cx="61" cy="111" rx="3.6" ry="2.8" fill="#7a4a1e"/><circle cx="57.5" cy="116" r="1.6" fill="#e0455f"/><circle cx="62.5" cy="105.5" r="1.2" fill="#7a4a1e"/>' }],
      ["halskrause", "🐕", "Trichter vom Tierarzt", "„Nur zehn Tage“, haben sie gesagt.", { svg: '<path d="M22 60Q4 78 12 104q48 26 96 0 8-26-10-44 6 26-8 40-30 16-60 0-14-14-8-40z" fill="#dff3ff" fill-opacity=".72" stroke="#8fc3e0" stroke-width="2" stroke-linejoin="round"/><path d="M14 92q46 24 92 0" fill="none" stroke="#8fc3e0" stroke-width="1.5"/>' }],
    ],
    spruch: [
      ["noergel", "🙄", "Nörgel-Mochi", "Früher war mehr Möhrchen.", { sprueche: ["Früher waren die Möhrchen größer.", "Zieht's hier? Es zieht hier.", "Das hätte man auch in einer E-Mail schreiben können.", "Schon wieder ein Klick. Muss das sein?", "Ich will ja nichts sagen, aber … nein, ich sag nichts.", "Und wer räumt das wieder auf? Ich natürlich.", "Der Kaffee schmeckt nach Besprechung.", "Kann ich mit jemandem sprechen, der hier etwas zu sagen hat?", "Einmal mit Profis arbeiten.", "*seufzt sehr laut*"] }],
      ["besserwisser", "🧐", "Mochi weiß es besser", "Eigentlich heißt das ja anders.", { sprueche: ["Eigentlich heißt das ja „der“ Paragraf.", "Fun Fact, nach dem niemand gefragt hat:", "Das ist so nicht ganz korrekt.", "Technisch gesehen ist eine Erdbeere eine Nuss.", "Ich korrigiere dich nur ungern. Also: gern.", "Laut Wikipedia bin ich übrigens recht.", "Das wusste ich schon vor dir.", "Mit Verlaub: Das macht man heute anders.", "Darf ich da mal kurz einhaken?", "Ähm, Akkusativ."] }],
    ],
    klick: [
      ["pupskissen", "💨", "Pupskissen", "Mochi war es. Mochi war es IMMER.", { klang: [["z", 140, 70, 0, 0.24, 0.9, 26, 31], ["r", 420, 180, 0, 0.22, 0.25]] }],
      ["tafel", "🧑‍🏫", "Fingernägel auf der Tafel", "Gänsehaut ab Werk.", { klang: [["z", 2400, 3300, 0, 0.2, 0.3, 180, 44], ["s", 3700, 3100, 0.02, 0.18, 0.08]] }],
      ["wecker", "⏰", "Wecker um 5:30 Uhr", "Noch fünf Minuten. Bitte.", { klang: [["q", 1950, 1950, 0, 0.05, 0.5], ["q", 1950, 1950, 0.09, 0.05, 0.5], ["q", 1950, 1950, 0.18, 0.05, 0.5]] }],
    ],
    melodie: [
      ["warteschleife", "📞", "Warteschleife", "Ihr Anruf ist uns wichtig. Ihr Anruf ist uns wichtig.", { noten: "C5 E5 G5 E5 F5 D5 B4 G4 | C5 E5 G5 E5 F5 D5 B4 G4 | C5 E5 G5 E5 F5 D5 B4 G4", tempo: 300, welle: "q" }],
      ["blockfloete", "🎵", "Blockflöte, 3. Klasse", "Die Familie klatschte trotzdem.", { noten: "C5:0.5 D5:0.5 E5:0.5 F#5:0.6 G5:1.1 G#5:0.9 | A5:0.5 A#5:0.5 A5:0.6 A5:0.4 G5:1.4 | F#5:0.5 F5:0.5 F5:0.6 F#5:0.4 E5 D#5:1.2", tempo: 210, welle: "s" }],
    ],
  },
});

// ---------- Lebendig: Eier, die mitwachsen ----------
// f: [Haupt, Rand, Bauch, Akzent]
album({ id: "brutkasten", name: "Brutkasten", emoji: "🥚", grad: "lebendig", text: "Warm halten, viele Boxen öffnen und auf keinen Fall draufsetzen." }, {
  lebendig: {
    begleiter: [
      ["fristian", "🐲", "Fristian, der Fristendrache", "Speit Feuer, sobald eine Frist abläuft. Bisher trifft er nur den Kalender.", { tier: { form: "birne", f: ["#9be3a0", "#4f9f62", "#f0fbe0", "#ffb35c"], ohren: "hoerner", schwanz: "drache", fluegel: "drache", mund: "zahn", muster: "schuppen" }, ton: "gaehnen", sagt: ["Rooaar! (leise)", "Die Frist ist MORGEN!", "Ich hab den Toaster ersetzt 🔥", "Darf ich was anzünden? Nur ein bisschen?"] }],
      ["klausel", "🐱", "Klausel, die Kanzleikatze", "Steht im Kleingedruckten. Liegt auf dem Großgedruckten.", { tier: { form: "birne", f: ["#ffe0b8", "#d9a060", "#fff6ea", "#f2b46f"], ohren: "katze", schwanz: "katze", muster: "streifen" }, ton: "miau", sagt: ["Mrrau.", "Ich gelte ab Zustellung.", "Widerspruch zwecklos. Kraulen!", "*legt sich auf die Tastatur*"] }],
      ["eulenstein", "🦉", "Freiherr von Eulenstein", "Liest nachts Kommentare. Juristische, natürlich.", { tier: { form: "birne", f: ["#c9a37f", "#8a6446", "#f5e6d0", "#f2c66b"], ohren: "katze", fluegel: "vogel", mund: "schnabel", extra: "monokel", augen: "gross" }, ton: "wolke", sagt: ["Hu-hu. Randnummer 47.", "Herrschende Meinung: Es ist spät.", "Wer wacht, der klagt.", "Ich drehe den Kopf, nicht das Recht."] }],
      ["aktula", "👾", "Aktula, das Aktenfresserchen", "Mag am liebsten Doppelseitiges mit viel Durchschlag.", { tier: { form: "rund", f: ["#c8a6ff", "#8a5fd6", "#efe3ff", "#7ee0c3"], ohren: "hoerner", augen: "eins", mund: "zahn", muster: "punkte" }, ton: "nomnom", sagt: ["Nom. War das das Original?", "Schmeckt nach Recyclingpapier.", "Nachschlag! Anlage B, bitte.", "*rülpst einen Tacker*"] }],
      ["siegfried", "🦭", "Siegfried, der Siegelseehund", "Drückt jedem Dokument die Nase auf.", { tier: { form: "breit", f: ["#c3d3e6", "#7f97b5", "#f2f7fc", "#8fb4d9"], ohren: "keine", fluegel: "flosse", schwanz: "fisch", muster: "punkte" }, ton: "quak", sagt: ["Ork ork! Besiegelt!", "Kopie oder Original? Egal: *nasenstups*", "Gibt's Fisch für Beglaubigungen?", "Klatscht! Klatscht!"] }],
      ["pilzbert", "🍄", "Pilzbert", "Wächst am liebsten in feuchten Archivkellern.", { tier: { form: "hoch", f: ["#fff1dc", "#d9b98f", "#ffffff", "#ff6b6b"], ohren: "pilzhut" }, ton: "pop", sagt: ["Plopp.", "Bitte nicht in die Pfanne hauen.", "Ich bin kein Glückspilz, ich hab geübt.", "Hier unten ist es gemütlich."] }],
      ["flammbert", "🔥", "Flammbert", "Eine sehr kleine Flamme mit sehr großem Selbstbewusstsein.", { tier: { form: "tropfen", f: ["#ffb35c", "#e0692a", "#fff0b8", "#ff7a4a"], ohren: "flamme", mund: "froh" }, ton: "zauber", sagt: ["Bin ich heiß oder ist das die Heizung?", "Knister knister.", "Nicht pusten!!", "Ich brenne für diesen Fall."] }],
      ["troepfchen", "💧", "Tröpfchen", "Ist nah am Wasser gebaut. Besteht aus Wasser.", { tier: { form: "tropfen", f: ["#a6dcff", "#5aa3d9", "#e8f7ff", "#ffffff"], mund: "o", augen: "gross" }, ton: "pop", sagt: ["Plitsch.", "Ich weine nicht, ich bin so.", "Trink mich nicht!", "Heute zu 100 % Luftfeuchtigkeit."] }],
      ["schnuppe", "⭐", "Schnuppe", "Ist dem Himmel ausgebüxt und erfüllt Wünsche nur halbtags.", { tier: { form: "stern", f: ["#ffe58a", "#e0ac2a", "#fff8dc", "#ffd36b"], mund: "froh", fluegel: "keine" }, ton: "funkeln", sagt: ["Wünsch dir was! Kleiner. Noch kleiner.", "Ich bin mir selbst nicht schnuppe.", "Zzzisch!", "Blinke, blinke."] }],
      ["kakturo", "🌵", "Kakturo", "Will umarmt werden. Niemand traut sich.", { tier: { form: "hoch", f: ["#9ad48a", "#4f9a55", "#c8ecb8", "#5fae62"], muster: "streifen", extra: "blume", mund: "w" }, ton: "quietschen", sagt: ["Komm, drück mich! Nein? Na gut.", "Ich brauche nur einmal im Monat Wasser und Lob.", "Au. Das war ich selbst.", "Stachelig, aber herzlich."] }],
      ["querula", "🎐", "Querula Qualle", "Klagt gegen Strömung, Mond und Gezeiten.", { tier: { form: "geist", f: ["#e3c8ff", "#a583d9", "#f7edff", "#ff9fd0"], extra: "tentakel", muster: "sterne" }, ton: "wolke", sagt: ["Ich lege Widerspruch gegen die Ebbe ein!", "Blubb. Schriftsatz folgt.", "Ich habe kein Rückgrat. Buchstäblich.", "Lass dich treiben …"] }],
      ["donpfau", "🦚", "Don Pfau", "Betritt jeden Raum zweimal, falls es jemand verpasst hat.", { tier: { form: "birne", f: ["#6fc3d9", "#2f7f9f", "#d6f2f7", "#ffd36b"], ohren: "feder", schwanz: "pfau", mund: "schnabel" }, ton: "fanfare", sagt: ["Ja, ich. Schau ruhig.", "Applaus bitte erst am Ende. Oder jetzt.", "Meine gute Seite? Alle.", "Rad schlagen: kann ich."] }],
      ["justus", "🦊", "Justus Fuchs", "Hat jeden Fall schon gelöst, sagt aber nichts.", { tier: { form: "birne", f: ["#ffb072", "#d9702f", "#fff3e6", "#ffffff"], ohren: "katze", schwanz: "fuchs" }, ton: "kichern", sagt: ["Ich habe da so eine Vermutung …", "Schlau? Ich? *grinst*", "Die Trauben hängen zu hoch. Klage!", "Psst. Der Gärtner war's."] }],
      ["axel", "🦎", "Axel Axolotl", "Lächelt immer. Auch beim Bußgeldbescheid.", { tier: { form: "breit", f: ["#ffd0e0", "#e88fb0", "#fff0f6", "#ff8fb8"], ohren: "kiemen", schwanz: "fisch", mund: "breit" }, ton: "pop", sagt: ["Alles wird gut. Und wenn nicht, wächst es nach.", ":)", "Ich verliere nie die Fassung. Höchstens einen Arm.", "Wasser marsch!"] }],
      ["herrfrack", "🐧", "Herr Frack", "Kam im Anzug zur Welt und zieht ihn nicht mehr aus.", { tier: { form: "birne", f: ["#4a5270", "#2c3148", "#ffffff", "#ff9f43"], fluegel: "vogel", mund: "schnabel", extra: "fliege", fuss: "#ff9f43", augen: "froh" }, ton: "quak", sagt: ["Gestatten, Frack.", "Die Kleiderordnung ist eingehalten.", "Einen Fisch, gerührt.", "Man rutscht hier vorzüglich."] }],
      ["tosti", "🍞", "Tosti", "Frisch aus dem Toaster und schon auf dem Weg nach oben.", { tier: { form: "wuerfel", f: ["#ffe2ae", "#c98d4a", "#fff3d6", "#e8b878"], mund: "froh", muster: "herz" }, ton: "boing", sagt: ["Heiß hier! Ach, das bin ich.", "Ich bin nur auf einer Seite gebuttert.", "Krümel sind Kunst.", "Pling! Fertig!"] }],
      ["robert", "🤖", "ROB-3RT", "Berechnet Wahrscheinlichkeiten und Umarmungen.", { tier: { form: "wuerfel", f: ["#cfd9e6", "#7f8da3", "#eef4fa", "#5ec8f2"], ohren: "antenne", mund: "o", muster: "punkte" }, ton: "plink", sagt: ["BEEP. ZUNEIGUNG ERKANNT.", "FEHLER 404: MÖHRCHEN NICHT GEFUNDEN.", "ICH TRÄUME VON ELEKTRISCHEN HASEN.", "UPDATE IN 3 … 2 … 47 STUNDEN."] }],
      ["donnerlotte", "🐐", "Donnerlotte", "Gewitterziege. Meckert, dass es kracht.", { tier: { form: "birne", f: ["#dfe3f0", "#8b93b0", "#ffffff", "#ffd36b"], ohren: "schlapp+hoerner", muster: "keine", schwanz: "stummel", mund: "w" }, ton: "quak", sagt: ["Määäh! Mit Nachdruck!", "Ich habe eine Beschwerde. Und noch eine.", "Kracks! Bumm! Mäh!", "Wer hat hier das Kleingedruckte gefressen? Ich."] }],
      ["moritz", "🦥", "Moritz, der Vertagte", "Kommt gleich. Also morgen. Spätestens nächste Woche.", { tier: { form: "birne", f: ["#c9b69a", "#8f7a5c", "#f2e8d6", "#a08a68"], ohren: "keine", augen: "muede", extra: "schal" }, ton: "gaehnen", sagt: ["Mooo … ment …", "Ich habe … Fristverlängerung …", "Zzz … Einspruch … zzz", "Nur nicht … hetzen …"] }],
      ["stachlinde", "🦔", "Stachlinde", "Igelt sich bei Vergleichsgesprächen ein.", { tier: { form: "breit", f: ["#ffe9d1", "#b98f66", "#fff8ee", "#a87f5a"], ohren: "stacheln", mund: "w" }, ton: "quietschen", sagt: ["Abstand bitte!", "*schnuff schnuff*", "Ich bin pieksfein.", "Im Laubhaufen ist noch Platz."] }],
      ["quentin", "🐸", "Quentin Quak", "Hat einen Frosch im Hals. Sich selbst.", { tier: { form: "breit", f: ["#a8dc78", "#5f9f38", "#eef9d8", "#7fc04a"], mund: "breit", muster: "punkte", extra: "keine", augen: "gross" }, ton: "quak", sagt: ["Quak. Zu Protokoll.", "Küssen auf eigene Gefahr.", "Ich hüpfe gleich in Berufung.", "Fliege in der Suppe? Danke!"] }],
      ["aschi", "🐦‍🔥", "Aschi, der Phönix", "Stirbt dramatisch, steht wieder auf, fragt nach Kaffee.", { emoji: "🔥", tier: { form: "birne", f: ["#ff9f6b", "#d9502f", "#ffe9b0", "#ffd36b"], ohren: "flamme", fluegel: "drache", schwanz: "pfau", mund: "schnabel" }, ton: "zauber", sagt: ["Ich bin wieder da!", "Asche zu Asche, Akte zu Akte.", "War ich lange weg?", "Dritte Wiedergeburt diese Woche."] }],
      ["einhoernchen", "🐿️", "Einhörnchen", "Halb Einhorn, halb Eichhörnchen. Vergräbt Glitzer.", { tier: { form: "birne", f: ["#f2c39a", "#b87a4a", "#fff3e6", "#ff9fd0"], ohren: "katze+horn", schwanz: "fuchs", mund: "zahn" }, ton: "kichern", sagt: ["Wo hab ich den Glitzer vergraben?!", "Ein Horn, keine Nuss, trotzdem glücklich.", "Knabber knabber ✦", "Ich bin magisch. Und hungrig."] }],
      ["alois", "🐇", "Alois Wolpertinger", "Laut Gutachten existiert er nicht. Er hat Berufung eingelegt.", { tier: { form: "birne", f: ["#d9bfa0", "#94714c", "#f7ecdc", "#c99a66"], ohren: "hase+elch", fluegel: "engel", mund: "zahn", schwanz: "stummel" }, ton: "kichern", sagt: ["I bin fei echt!", "Des steht so in koam Buch.", "Hase, Hirsch, Huhn: alles drin.", "Servus, Hohes Gericht."] }],
      ["luna", "🌙", "Luna Mondkalb", "Nachts deutlich wacher als der Rest der Kanzlei.", { tier: { form: "rund", f: ["#8f9bd9", "#5560a3", "#dfe3fb", "#ffe58a"], ohren: "schlapp+hoerner", muster: "sterne", augen: "muede" }, ton: "wolke", sagt: ["Muuuhnd.", "Heute nehme ich zu. Morgen nehme ich ab.", "Psst, die Sterne schlafen schon.", "Ich wandle nur ein bisschen."] }],
      ["frostbert", "🧊", "Frostbert Yeti", "Es gibt nur ein verwackeltes Foto. Er blinzelt darauf.", { tier: { form: "hoch", f: ["#eaf5ff", "#9fc3e0", "#ffffff", "#bfe0f7"], ohren: "baer", mund: "zahn", extra: "schal" }, ton: "gaehnen", sagt: ["Brrr. Endlich Ruhe hier oben.", "Bitte keine Fotos!", "Ich bin nicht groß, das Foto war klein.", "Eis? Ist das mein Onkel?"] }],
      ["knolle", "🥔", "Knolle", "Eine Kartoffel. Mehr Beweise liegen nicht vor.", { tier: { form: "breit", f: ["#e6c48f", "#a8834e", "#f2dcb4", "#b8935c"], ohren: "blatt", muster: "punkte", mund: "breit" }, ton: "hm", sagt: ["…", "Kartoffel.", "Ich habe Augen. Viele.", "Stampf mich nicht."] }],
      ["bibi", "🐝", "Bibi Bernstein", "Summt die Tagesordnung vor.", { tier: { form: "rund", f: ["#ffd95a", "#b8860b", "#fff2b8", "#5a4632"], ohren: "antenne", fluegel: "fee", muster: "streifen", mund: "froh" }, ton: "schnurren", sagt: ["Bssss-chluss gefasst!", "Fleißig, fleißig.", "Honig ist auch nur Überstundenlohn.", "Nicht wedeln! Sachlich bleiben!"] }],
    ],
  },
});

// ---------- Gebraut: nur mit dem richtigen Rezept ----------
album({ id: "teebuch", name: "Nigels Teebuch", emoji: "🫖", grad: "gebraut", text: "Handgeschrieben, voller Flecken und an entscheidenden Stellen verwischt." }, {
  gebraut: {
    sticker: [
      ["eiskaffee", "🥤", "Eiskaffee", "Nigel nennt es eine Verirrung. Und trinkt noch einen.", { mit: "🍦", wo: "kopf", tipp: "Der wahre Seniorpartner trifft auf etwas, das im August nur vier Minuten lebt." }],
      ["briefwal", "🐋", "Briefwal", "Stimmt garantiert ab. Porto: hoch.", { mit: "✉️", tipp: "Der größte Mandant der Kanzlei, mit Fensterseite nach vorn." }],
      ["schweinehund", "🐷", "Innerer Schweinehund", "Endlich steht er draußen. Will aber wieder rein.", { mit: "🐕", tipp: "Einer hat Glück gehabt, der andere hat die Akte gefressen. Zusammen wohnen sie in dir." }],
      ["katerfruehstueck", "🥴", "Katerfrühstück", "Hering wäre klassischer gewesen.", { mit: "🍳", tipp: "Jemand hält deine Tastatur für ein Heizkissen und bekommt etwas, das zurückschaut." }],
      ["gluecksschwein", "🐖", "Glücksschwein", "Rosa, rund und statistisch belegt.", { tipp: "Es fehlt ein Blatt zum Glück, aber es grunzt." }],
      ["brieftaube", "📨", "Brieftaube", "Zustellung mit Rückschein und Federn.", { tipp: "Frieden bringt Post. Oder umgekehrt." }],
      ["postweg", "📬", "Der normale Postweg", "Bei Eingang ist der Absender bereits in Rente.", { tipp: "Der Umschlag reist auf dem Rücken eines Tiers, das sein Büro dabei hat." }],
      ["henneei", "🥚", "Die Antwort auf das Henne-Ei-Problem", "Nigel kennt sie jetzt. Er sagt sie nicht.", { tipp: "Was war zuerst da? Nimm einfach beide." }],
      ["flacheerde", "🍕", "Beweis der flachen Erde", "Mit extra Käse.", { mit: "🔭", tipp: "Ein Himmelskörper mit Ring, belegt und in acht Teile geschnitten." }],
      ["kuhhandel", "🤝", "Kuhhandel", "Zwei Milch gegen drei Gefallen.", { tipp: "Sie kaut noch auf dem Fall herum, während jemand ganz genau abwiegt." }],
      ["einigung", "🕊️", "Außergerichtliche Einigung", "Unterschrieben mit Pfote und Kralle.", { mit: "🤝", tipp: "Der Schlaue und die, die über die Straße ging, setzen sich an einen Tisch." }],
      ["druckerpresse", "🖨️", "Endgültig reparierter Drucker", "Er wird nie wieder Papierstau melden.", { mit: "🔨", tipp: "Es klemmt in Fach 2. Das klärt man mit einem gezielten Schlag." }],
      ["muscheltelefon", "🐚", "Muscheltelefon", "Tarif: Flut-Flat.", { mit: "📞", tipp: "Es rauscht in der Leitung, immer um 12:01 Uhr." }],
      ["adventskalender", "🗓️", "Adventskalender", "Alle 24 Türchen schon offen. Das war Mochi.", { mit: "🎄", tipp: "Jeden Tag ein Blatt weniger, dafür ein Stück Mittagspausenersatz." }],
      ["buchstabensuppe", "🥣", "Paragrafensuppe", "Bitte nicht zitieren, nur löffeln.", { tipp: "Der niedlichste aller Paragraphen badet, und es wird geschlürft." }],
    ],
    hals: [["wollschal", "🧣", "Selbstgestrickter Schal", "Vier Meter lang. Nigel hat sich verzählt.", { tipp: "Zählen, bis man einschläft, und dann das Werkzeug für Vertragskürzungen.", svg: '<path d="M22 94q38 24 76 0l2 9q-40 26-80 0z" fill="#7c5cff" stroke="#5a3fd6" stroke-width="1.6"/><path d="M30 99l3 9M42 104l2 9M54 107l1 9M66 107l-1 9M78 104l-2 9M90 99l-3 9" stroke="#ffd36b" stroke-width="3.4"/><path d="M76 106l15 1 3 15-14 2z" fill="#7c5cff" stroke="#5a3fd6" stroke-width="1.6"/><path d="M79 112l14-1.5M80 118l14-1.5" stroke="#ffd36b" stroke-width="3"/>' }]],
    hut: [
      ["teekanne", "🫖", "Teekanne", "Bitte nicht kippen: Inhalt 80 Grad.", { tipp: "Nigels Antwort auf alles, verfeinert von einem kleinen gelben Betriebsrat.", svg: '<path d="M38 36q-16-2-17 8 0 8 8 10l3-4q-5-1-5-6 1-4 10-3z" fill="#fff" stroke="#8fb4ff" stroke-width="1.6" stroke-linejoin="round"/><path d="M82 32q12-2 14-14l5 1q0 18-15 24z" fill="#fff" stroke="#8fb4ff" stroke-width="1.6" stroke-linejoin="round"/><path d="M36 50q-6-26 24-27 30 1 24 27-24 7-48 0z" fill="#fff" stroke="#8fb4ff" stroke-width="1.8"/><path d="M44 24q16-8 32 0-16 5-32 0z" fill="#e3edff" stroke="#8fb4ff" stroke-width="1.5"/><circle cx="60" cy="16" r="4" fill="#ffd36b" stroke="#c99a1c" stroke-width="1.3"/><g fill="#8fb4ff"><circle cx="60" cy="31.5" r="3"/><circle cx="66" cy="36" r="3"/><circle cx="63.5" cy="42.5" r="3"/><circle cx="56.5" cy="42.5" r="3"/><circle cx="54" cy="36" r="3"/></g><circle cx="60" cy="37.5" r="2.6" fill="#ffd36b"/><path d="M99 15q3-4 0-7M103 17q4-5 1-10" fill="none" stroke="#c9d6f5" stroke-width="1.8" stroke-linecap="round"/>' }],
      ["zeitung", "🗞️", "Papierhut", "Schlagzeile: „Mochi trägt Hut“.", { tipp: "Einer verträgt keine krummen Sachen, die andere klebt seit März. Falten!", svg: '<path d="M24 53L60 14l36 39q-36-10-72 0z" fill="#fff" stroke="#b9b2c4" stroke-width="1.8" stroke-linejoin="round"/><path d="M22 54q38-13 76 0l-3-9q-35-11-70 0z" fill="#f4f0f7" stroke="#b9b2c4" stroke-width="1.6" stroke-linejoin="round"/><path d="M60 14v26" stroke="#b9b2c4" stroke-width="1.4"/><g stroke="#8d8599" stroke-width="1.7" stroke-linecap="round"><path d="M50 30h7M46 35h11M64 30h6M64 35h10M34 48l10-2.5M50 44.5h20M76 45.5l10 2.5"/></g>' }],
    ],
    fell: [["earlgrey", "🍵", "Earl-Grey-Mochi", "Mit einem Schuss Milch.", { tipp: "Teestunde auf der Weide: Wer kaut denn da?", farben: ["#e6d3bd", "#a88a6c"], innen: "#f0c9b8", muster: "verlauf", mf: "#b8906a" }], ["klebrig", "🍯", "Honigmochi", "Zieht Fäden, Bienen und Aufmerksamkeit an.", { tipp: "Ein klebriger Beweis, einmalig wie du.", farben: ["#ffe08a", "#e0a01a"], innen: "#ffc56b", muster: "glasur", mf: "#ffb52e" }]],
    design: [["stummfilm", "🎬", "Stummfilm", "Schwarz, weiß und sehr viel Klaviermusik.", { tipp: "Er denkt nicht schwarz-weiß, aber er druckt so.", farben: ["#a3a3ad", "#d6d6de"], nacht: true, flair: "streifen" }], ["earlgrey", "🫖", "Fünf-Uhr-Tee", "Mit Spitzendeckchen und abgespreiztem Finger.", { tipp: "Die Teekanne bekommt Besuch von der Schönen mit dem Widerspruchsrecht.", farben: ["#c9a07a", "#e8a0b4"], flair: "karo" }]],
    muster: [["teetassen", "☕", "Teetassen", "Jede einzelne von Nigel poliert.", { tipp: "Das Heißgetränk und das Käferchen mit den Punkten, die nicht in Flensburg stehen.", k: 100, m: '<g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M16 26h24v8a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10zM40 29q8 0 8 5t-9 5M22 18q3-3 0-7M31 18q3-3 0-7" stroke="A"/><path d="M58 72h24v8a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10zM82 75q8 0 8 5t-9 5M64 64q3-3 0-7M73 64q3-3 0-7" stroke="B"/></g>' }]],
    effekt: [["popcorn", "🍿", "Popcorn-Explosion", "Deckel vergessen.", { tipp: "Er steht kolbenweise Rede und Antwort, bis jemand ohne mildernde Umstände dazukommt.", zeichen: ["🍿", "✿", "❀", "•"], farben: ["#fff3c4", "#ffd36b", "#ffe9a8"], extra: 7 }], ["knall", "💥", "Peng!", "Er hatte sich gerade aufgeblasen.", { tipp: "Jemand bläst sich auf. Etwas Kleines kommt auf den Punkt.", zeichen: ["💥", "✸", "✹", "!"], farben: ["#ff5c7a", "#ffd36b", "#ff9f43"], extra: 6 }]],
    klick: [["mausklick", "🖱️", "Echter Mausklick", "Piep-klick. Keine Maus kam zu Schaden.", { tipp: "Hat den Käse nie gesehen, aber 87 offene Tabs.", klang: [["r", 3800, 2600, 0, 0.02, 0.4], ["s", 2600, 3400, 0.03, 0.05, 0.25]] }], ["kikeriki", "🐓", "Doppelter Espresso", "Kikerikiii! Um 9, um 11 und um 15 Uhr.", { tipp: "Sie weiß nicht, warum sie über die Straße ging. Nach zwei Tassen vom Seniorpartner weiß sie es.", klang: [["t", 700, 980, 0, 0.08, 0.35], ["t", 980, 860, 0.08, 0.06, 0.3], ["t", 900, 1300, 0.14, 0.1, 0.38], ["t", 1300, 800, 0.24, 0.26, 0.34, 20, 14]] }]],
    melodie: [["hochzeit", "💒", "Treulich geführt", "Bis dass der Bundesgerichtshof euch scheidet.", { tipp: "Der Schlüssel ist bestimmt irgendwo. Dazu etwas Schönes mit Dornen. Ja, ich will!", noten: "G4 C5:1.5 C5:0.5 C5:2 | G4 D5:1.5 B4:0.5 C5:2 | G4 C5:1.5 F5:0.5 F5:1.5 E5:0.5 D5 | C5:1.5 B4:0.5 C5 D5:3", tempo: 200, welle: "t" }]],
    titel: [["nachtschicht", "🌙", "Nachtschicht mit Auszeichnung", "", { tipp: "Arbeitet nur nachts, dafür gründlich. Und trinkt schwarz." }], ["kreuzverhoer", "🔦", "Überlebte das Kreuzverhör", "", { tipp: "Hat alles gesehen und soll es bitte noch einmal wiederholen." }], ["ausgewogen", "🍪", "Ernährt sich ausgewogen", "", { tipp: "Links ein Keks, rechts ein Keks. Die Schale entscheidet." }]],
    spruch: [["nigel", "🎩", "Mochi spielt Nigel", "Mit weißem Handschuh und hochgezogener Augenbraue.", { tipp: "Der Haushalt eines Butlers: Tischglocke und Teekanne.", sprueche: ["Sehr wohl.", "Der Tee ist angerichtet. ☕", "Darf ich Ihnen die Akte abnehmen?", "Ich habe mir erlaubt, den Kalender zu bügeln.", "Wenn Sie erlauben: Das war brillant.", "Es hat geläutet. Es war die Frist.", "Ihre Pantoffeln, Ihr Schriftsatz, Ihr Möhrchen.", "Man flüstert, Sie hätten heute gewonnen.", "Ich werde das diskret behandeln.", "Haltung, bitte. Auch im Homeoffice."] }]],
  },
});

// ---------- Kanzleischatz: alle füllen denselben Topf ----------
album({ id: "gemeinschaft", name: "Gemeinschaftswerk", emoji: "🤝", grad: "kanzlei", text: "Allein geht schneller. Zusammen gibt es Kuchen." }, {
  kanzlei: {
    sticker: [
      ["teamfoto", "📸", "Das Teamfoto", "Eine*r blinzelt. Immer.", { teile: 8 }],
      ["kaffeekasse", "🫙", "Volle Kaffeekasse", "Zum ersten Mal seit der Gründung.", { mit: "🪙", emoji: "☕", teile: 10 }],
      ["wimpel", "🎏", "Kanzleiwimpel", "Weht über Empfang, Küche und Drucker.", { teile: 12 }],
      ["betriebsausflug", "🚌", "Betriebsausflug", "Alle da? Durchzählen! … Wo ist Mochi?", { teile: 14 }],
      ["kicker", "⚽", "Tischkicker im Pausenraum", "Seitdem dauern Besprechungen auffällig lange.", { teile: 16 }],
      ["weihnachtsfeier", "🥳", "Legendäre Weihnachtsfeier", "Was dort geschah, steht in keinem Protokoll.", { teile: 20 }],
    ],
    melodie: [["hymne", "🎶", "Kanzleihymne", "Bitte erheben Sie sich. Eine Pfote aufs Herz.", { teile: 12, noten: "E5 E5 F5 G5 G5 F5 E5 D5 | C5 C5 D5 E5 E5:1.5 D5:0.5 D5:2 | E5 E5 F5 G5 G5 F5 E5 D5 | C5 C5 D5 E5 D5:1.5 C5:0.5 C5:2", tempo: 300, welle: "t" }]],
    hals: [["kanzleischal", "🧣", "Fanschal „Wiwang Law“", "Für Auswärtsspiele am Amtsgericht.", { teile: 15, svg: '<path d="M22 95q38 23 76 0l1 9q-39 24-78 0z" fill="#d6458f" stroke="#a82a6b" stroke-width="1.5"/><path d="M22 99.5q38 24 77 0" fill="none" stroke="#ffd36b" stroke-width="2.6"/><path d="M30 104l-3 17 12 2 3-15z" fill="#d6458f" stroke="#a82a6b" stroke-width="1.5"/><path d="M28.5 113l12 2" stroke="#ffd36b" stroke-width="3"/><path d="M28 121l-1 4M31.5 121.5l-1 4M35 122l-1 4M38.5 122.5l-1 4" stroke="#ffd36b" stroke-width="1.5"/>' }]],
    himmel: [["heissluftballons", "🎈", "Ballonfahrt", "Einer für jede*n in der Kanzlei.", { teile: 14, zeichen: ["🎈", "🎈", "☁️", "🎈"], farben: ["#ff8cc6"], gang: "steigen" }]],
    muster: [["wappen", "🛡️", "Kanzleiwappen", "Hase, Waage, Möhrchen. Gemeinsam beschlossen, 7 zu 6.", { teile: 18, k: 120, m: '<g stroke-linejoin="round"><path d="M20 18h30v20q0 14-15 20-15-6-15-20z" fill="A"/><path d="M80 74h30v20q0 14-15 20-15-6-15-20z" fill="B"/><g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M35 26v22M27 31h16M27 31l-3 8h6zM43 31l-3 8h6z"/><path d="M90 96q-4-12 1-14 3 3 3 10M100 96q4-12-1-14-3 3-3 10M88 98q7 8 14 0"/></g></g>' }]],
    design: [["kanzleifarben", "🏛️", "Hausfarben", "In 41 Sitzungen gemeinsam ausgesucht.", { teile: 20, farben: ["#e8709f", "#7a8fe0"], flair: "streifen" }]],
    fell: [["trikot", "🎽", "Mannschafts-Mochi", "Rückennummer: §.", { teile: 16, farben: ["#fff", "#d6458f"], muster: "ringel", mf: "#ff9acb" }]],
    hut: [["partyhut", "🥳", "Firmenjubiläum", "Der Hut ist aus Pappe, die Freude echt.", { teile: 12, svg: '<path d="M44 52L60 8l16 44q-16-6-32 0z" fill="#7ee0c3" stroke="#2fa884" stroke-width="1.6" stroke-linejoin="round"/><path d="M55 22l9-3M51 33l16-5M47 44l23-6" stroke="#fff" stroke-width="3.4"/><circle cx="60" cy="8" r="6" fill="#ffd36b" stroke="#e0a800" stroke-width="1.4"/><g fill="#ff6fb0"><circle cx="58" cy="27" r="2"/><circle cx="66" cy="42" r="2"/><circle cx="53" cy="40" r="2"/></g>' }]],
    effekt: [["highfive", "🙌", "High Five", "Bitte nur in der Horizontalen.", { teile: 10, zeichen: ["🙌", "✋", "✦", "♥"], farben: ["#ffd36b", "#ff8cc6"], extra: 3 }]],
    titel: [["teamgeist", "🤝", "Teil des Dreamteams", "", { teile: 8 }], ["gemeinsam", "🧡", "Gemeinsam unausstehlich", "", { teile: 10 }]],
  },
});

// ---------- Unikate: genau ein Mal ----------
album({ id: "vitrine", name: "Vitrine", emoji: "💎", grad: "unikat", text: "Bitte nicht anfassen. Es sei denn, es ist deins." }, {
  unikat: {
    sticker: [
      ["schluessel", "🗝️", "Der Originalschlüssel", "Passt nur in ein Schloss. Niemand weiß, in welches."],
      ["erstesmoehrchen", "🥕", "Das erste Möhrchen", "Damit fing Mochis Karriere an.", { mit: "🥇" }],
      ["goldenekeks", "🥇", "Der goldene Keks", "Backzeit: sieben Jahre."],
      ["diamant", "💎", "Der Wiwang-Diamant", "Funkelt so hell, dass Nigel eine Sonnenbrille trägt."],
      ["gruendungsakte", "📔", "Die Gründungsakte", "Seite 1: „Wir brauchen einen Hasen.“"],
      ["nigelslaecheln", "🙂", "Nigels Lächeln", "Es dauerte 0,4 Sekunden. Es gibt nur dieses eine Bild."],
      ["ufo", "🛸", "Mandant 0", "Hat bar bezahlt. In unbekannter Währung.", { mit: "💼" }],
    ],
    hut: [
      ["kaiserkrone", "👑", "Krone der Kanzlei", "Es kann nur eine*n geben.", { svg: '<path d="M32 50q-6-24 28-27 34 3 28 27z" fill="#c2255c" stroke="#8f1743" stroke-width="1.6"/><path d="M32 50Q22 22 60 22t28 28M60 22v28" fill="none" stroke="#ffd36b" stroke-width="5"/><g fill="#fff"><circle cx="33" cy="36" r="2"/><circle cx="40" cy="28" r="2"/><circle cx="50" cy="23.5" r="2"/><circle cx="70" cy="23.5" r="2"/><circle cx="80" cy="28" r="2"/><circle cx="87" cy="36" r="2"/></g><rect x="30" y="44" width="60" height="11" rx="4" fill="#fff" stroke="#cfc6d6" stroke-width="1.4"/><g fill="#3a3340"><path d="M38 47l2 4-2 2-2-2zM50 46.5l2 4-2 2-2-2zM70 46.5l2 4-2 2-2-2zM82 47l2 4-2 2-2-2z"/></g><circle cx="60" cy="14" r="6" fill="#ffd36b" stroke="#c99a1c" stroke-width="1.5"/><path d="M60 0v9M56 4h8" stroke="#ffd36b" stroke-width="3.2" stroke-linecap="round"/><path d="M60 34l5 5-5 7-5-7z" fill="#5ec8f2" stroke="#fff" stroke-width="1.3"/>' }],
      ["planetenhut", "🪐", "Eigener Planet", "Mit Ring, zwei Monden und Atmosphäre.", { svg: '<circle cx="60" cy="25" r="18" fill="#ff9f6b" stroke="#d9702f" stroke-width="1.6"/><path d="M43 20q17 7 34-2M43 30q18 6 34-1" fill="none" stroke="#ffd0a8" stroke-width="4"/><ellipse cx="60" cy="26" rx="33" ry="8" fill="none" stroke="#ffd36b" stroke-width="4.5" transform="rotate(-14 60 26)"/><path d="M45 15a18 18 0 0 1 29-1l-26 7z" fill="#ff9f6b"/><circle cx="94" cy="8" r="4" fill="#cfd9e6" stroke="#8b93b0"/><circle cx="24" cy="44" r="3" fill="#9be8ff" stroke="#5aa3d9"/><circle cx="53" cy="17" r="2.4" fill="#fff" opacity=".6"/>' }],
    ],
    design: [
      ["nordlicht", "🌌", "Nordlicht", "Gesehen haben es viele. Besitzen darfst nur du es.", { farben: ["#5affc3", "#b07bff"], nacht: true, flair: "nebel" }],
      ["sakura", "🌸", "Kaiserlicher Kirschgarten", "Ein Garten, ein Tor, ein Schlüssel.", { farben: ["#ff9ebb", "#d9b36c"], flair: "wellen" }],
      ["obsidian", "🖤", "Obsidian", "Schwärzer als der Kaffee am Montag.", { farben: ["#e0c27a", "#9aa3b8"], nacht: true, flair: "glanz" }],
    ],
    fell: [["diamant", "💎", "Diamant-Mochi", "Härtegrad 10, Kuschelgrad 11.", { farben: ["#dff6ff", "#7fc9ef"], innen: "#ffd6f2", muster: "sterne", mf: "#ffffff" }], ["phoenix", "🔥", "Phönix-Mochi", "Einmalig. Dafür unendlich oft.", { farben: ["#ffb072", "#e0502f"], innen: "#ffe08a", muster: "verlauf", mf: "#ff4f6d" }]],
    himmel: [["polarstern", "🌠", "Dein eigenes Sternbild", "Amtlich eingetragen auf deinen Namen.", { zeichen: ["★", "✦", "⋆", "✧", "☆"], farben: ["#fff3b0", "#9be8ff", "#ffd6f2"], gang: "funkeln" }]],
    zeiger: [["excalibur", "🗡️", "Das Schwert aus dem Aktenstapel", "Nur du konntest es herausziehen.", { farben: ["#cfe8ff", "#5a6b9c"], emoji: "🗡️" }]],
    effekt: [["supernova", "💫", "Supernova", "Bitte nur mit Schutzbrille klicken.", { zeichen: ["✺", "✹", "★", "✦", "●"], farben: ["#fff3b0", "#ff9f43", "#ff3d9a", "#7b5cf0", "#5ec8f2"], extra: 12 }]],
    klick: [["glockenturm", "🔔", "Die große Glocke", "Hört man bis ins Nachbarbüro.", { klang: [["s", 392, 390, 0, 0.9, 0.4], ["s", 784, 782, 0, 0.6, 0.14], ["s", 1180, 1176, 0, 0.4, 0.08], ["t", 196, 195, 0, 0.8, 0.25]] }]],
    hals: [["orden", "🎖️", "Großes Verdienstkreuz mit Möhrchen", "Verliehen für außerordentliche Anwesenheit.", { svg: '<path d="M40 96l20 11 20-11 4 5-24 14-24-14z" fill="#e0455f" stroke="#a82a42" stroke-width="1.4"/><path d="M44 97l16 9 16-9" fill="none" stroke="#fff" stroke-width="2"/><path d="M60 105l3.5 6 7-1-3 6 5 5-7 1.5-1 6.5-4.5-4.5-4.5 4.5-1-6.5-7-1.5 5-5-3-6 7 1z" fill="#ffd36b" stroke="#c99a1c" stroke-width="1.4" stroke-linejoin="round"/><path d="M58 116l5-2-1 5z" fill="#ff9f43"/>' }]],
    titel: [["dereinzige", "☝️", "Es gibt nur mich"], ["legendevon", "🏛️", "Ehrenmitglied auf Lebenszeit"], ["goldenestimme", "🎤", "Die goldene Stimme des Gerichts"]],
    melodie: [["kanon", "🎻", "Kanon in D", "Handgestimmt, einmalig, für immer deins.", { noten: "F#5:2 E5:2 D5:2 C#5:2 | B4:2 A4:2 B4:2 C#5:2 | D5 F#5 A5 G5 F#5 D5 F#5 E5 | D5 B4 D5 A5 G5 B5 A5 G5", tempo: 210, welle: "t" }]],
  },
});
