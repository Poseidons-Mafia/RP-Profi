// =============================================================
//  Wiwang Law – Glücksboxen-Katalog, Teil 2
//  Tiefsee · Büroalltag · Hoher Senat
//  Schreibweise: siehe js/kawaii-katalog-1.js
// =============================================================

album({ id: "meer", name: "Tiefsee", emoji: "🌊", text: "Unter der Oberfläche liegt meistens noch eine Akte." }, {
  gewoehnlich: {
    sticker: [
      ["fisch", "🐟", "Kleiner Fisch", "Die Großen lässt man laufen."],
      ["krabbe", "🦀", "Krabbe", "Kommt im Verfahren nur seitwärts voran."],
      ["muschel", "🐚", "Muschel", "Man hört das Rauschen. Oder die Lüftung."],
      ["garnele", "🦐", "Garnele", "Klein, krumm und trotzdem bei jedem Empfang dabei."],
      ["welle", "🌊", "Welle", "Hat noch nie jemanden um Erlaubnis gefragt."],
      ["anker", "⚓", "Anker", "Hält, was er verspricht."],
      ["schildkroete", "🐢", "Schildkröte", "Hat ihr Büro immer dabei."],
      ["tropenfisch", "🐠", "Tropenfisch", "Zu bunt für die Kleiderordnung."],
      ["boje", "🛟", "Rettungsring", "Für alle, die in Arbeit schwimmen."],
    ],
    klick: [["blubb", "🫧", "Blubberblasen", "Blubb."]],
    titel: [["seepferdchen", "🏊", "Seepferdchen-Inhaber*in", "Abzeichen vorhanden, Badekappe auch."], ["landratte", "🐀", "Landratte"]],
  },
  ungewoehnlich: {
    sticker: [
      ["kugelfisch", "🐡", "Kugelfisch", "Bläst sich bei Kritik sofort auf."],
      ["robbe", "🦭", "Robbe", "Applaudiert jedem Urteil."],
      ["segelboot", "⛵", "Segelboot", "Woher der Wind weht, steht in Anlage 3."],
      ["tintenfisch", "🦑", "Tintenfisch", "Unterschreibt mit eigener Tinte."],
      ["perle", "🦪", "Auster mit Perle", "Schweigt, bis man den richtigen Hebel findet."],
      ["leuchtturm", "🗼", "Leuchtturm", "Hat den Durchblick, aber immer nur kurz."],
    ],
    fell: [["koralle", "🪸", "Korallen-Mochi", "Wächst zwei Zentimeter im Jahr.", { farben: ["#ffd3cc", "#ff8f7f"], muster: "punkte", mf: "#ff7f6e" }]],
    effekt: [["fischschwarm", "🐟", "Fischschwarm", "Alle in eine Richtung. Bitte nicht erschrecken.", { zeichen: ["🐟", "🐠", "°", "◦"], farben: ["#5ec8f2", "#7be0d6"] }]],
    himmel: [["luftblasen", "🫧", "Luftblasen", "Du befindest dich jetzt 20 Meter unter dem Meeresspiegel.", { zeichen: ["○", "◯", "°", "◦", "○"], farben: ["#8fd3ff", "#b8ecff", "#7be0d6"], gang: "steigen" }]],
    klick: [["sonar", "📡", "Sonar", "Ping … da ist doch was.", { klang: [["s", 1500, 1480, 0, 0.35, 0.3], ["s", 1500, 1480, 0.22, 0.3, 0.09]] }]],
    titel: [["matrose", "⚓", "Matros*in auf Probe"]],
  },
  selten: {
    sticker: [["wal", "🐳", "Wal", "Der größte Mandant der Kanzlei."], ["delfin", "🐬", "Delfin", "Schlauer als das Verfahren."], ["oktopus", "🐙", "Oktopus", "Acht Arme, trotzdem kein Termin frei."]],
    effekt: [["blasen", "🫧", "Seifenblasen", "", { zeichen: ["○", "◦", "°", "○"], farben: ["#7cc4ff", "#a8e6ff", "#c3a6ff"] }]],
    hut: [["taucherbrille", "🤿", "Taucherbrille", "Beschlägt nur, wenn Mochi lacht.", { svg: '<path d="M18 74q8-8 14-8M102 74q-8-8-14-8" fill="none" stroke="#1f6f9f" stroke-width="5" stroke-linecap="round"/><rect x="31" y="65" width="58" height="25" rx="12" fill="rgba(155,225,255,.45)" stroke="#2f9fd0" stroke-width="4"/><path d="M60 66v6M57 90q3-5 6 0" fill="none" stroke="#2f9fd0" stroke-width="3"/><path d="M38 72q4-3 9-3" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M89 78h10q5 0 5-5V34" fill="none" stroke="#ff9f43" stroke-width="5" stroke-linecap="round"/><path d="M104 40v-8" stroke="#fff" stroke-width="5"/>' }]],
    muster: [["wellen", "🌊", "Wellengang", "Bitte an der Reling festhalten.", { k: 80, h: 40, m: '<g fill="none" stroke-width="2.6" stroke-linecap="round"><path d="M0 12q10-10 20 0t20 0 20 0 20 0" stroke="A"/><path d="M-10 32q10-10 20 0t20 0 20 0 20 0 20 0" stroke="B"/></g>' }]],
    melodie: [["seemann", "🏴‍☠️", "Drunken Sailor", "Shanty für lange Montage. Jeder Klick eine Strophe weiter.", { noten: "A4 A4:0.5 A4:0.5 A4 A4:0.5 A4:0.5 A4 D4 F4 A4 | G4 G4:0.5 G4:0.5 G4 G4:0.5 G4:0.5 G4 C4 E4 G4 | A4 A4:0.5 A4:0.5 A4 A4:0.5 A4:0.5 A4 B4 C5 D5 | C5 A4 G4 E4 D4:2 D4:2", tempo: 330, welle: "t" }]],
    titel: [["seebaer", "🧔", "Seebär*in"]],
  },
  episch: {
    sticker: [["hai", "🦈", "Hai", "Nein, kein Kollege. Ein echter."], ["flaschenpost", "🍾", "Flaschenpost", "Zustellung: 1912. Frist: abgelaufen."]],
    design: [["ozean", "🌊", "Ozean", "", { farben: ["#5ec8f2", "#7be0d6"], alt: true }], ["korallenriff", "🪸", "Korallenriff", "Bunt, lebendig und unter Naturschutz.", { farben: ["#ff8f7f", "#39c2c9"], flair: "wellen" }]],
    hals: [["perlenkette", "🦪", "Perlenkette", "Echt. Mochi hat jede Auster einzeln gefragt.", { svg: '<g fill="#fff" stroke="#d9cfe6" stroke-width="1.3"><circle cx="24" cy="99" r="3.8"/><circle cx="31.5" cy="103.5" r="4"/><circle cx="40" cy="107" r="4.2"/><circle cx="50" cy="109.5" r="4.4"/><circle cx="60" cy="110.5" r="5.2"/><circle cx="70" cy="109.5" r="4.4"/><circle cx="80" cy="107" r="4.2"/><circle cx="88.5" cy="103.5" r="4"/><circle cx="96" cy="99" r="3.8"/></g><g fill="#ffe9f5"><circle cx="58.5" cy="109" r="1.5"/><circle cx="49" cy="108.3" r="1.2"/><circle cx="69" cy="108.3" r="1.2"/></g>' }]],
    zeiger: [["anker", "⚓", "Anker-Zeiger", "Bleibt, wo du ihn hinsetzt.", { farben: ["#2f6fc2", "#fff"], emoji: "⚓" }]],
    spruch: [["pirat", "🏴‍☠️", "Piraten-Mochi", "Arrr. Mit Hasenohren.", { sprueche: ["Arrr! Wer hat die Möhrchen geplündert?!", "Klar Schiff auf dem Schreibtisch, ihr Landratten!", "X markiert die Unterschrift! ❌", "Alle Akten an Deck!", "Ich hab nur ein Auge auf dich. Das andere ist unter der Klappe.", "Fristen sind wie Flut: Sie kommen. Arrr.", "Der Schatz? Liegt in den Glücksboxen, Kapitän! ✦", "Kielholen! … Äh, ich meine: Kaffeeholen!", "Setzt die Segel, wir fahren zur Verhandlung! ⛵", "Meuterei nur mit schriftlicher Begründung."] }]],
  },
  legendaer: {
    sticker: [["narwal", "🐋", "Narwal", "Das Einhorn unter den Aktenzeichen."]],
    hut: [["kapitaen", "🧑‍✈️", "Kapitänsmütze", "Ab jetzt entscheidet Mochi, wann das Schiff ablegt.", { svg: '<path d="M34 42q-3-16 26-17 29 1 26 17-8 6-26 6t-26-6z" fill="#fff" stroke="#c9d3e0" stroke-width="1.8"/><path d="M36 40q24 9 48 0v9q-24 8-48 0z" fill="#26395c"/><path d="M36 46q24 8 48 0" fill="none" stroke="#ffd36b" stroke-width="2.2"/><path d="M38 49q22 11 44 0l3 5q-25 11-50 0z" fill="#18253d"/><g stroke="#ffd36b" stroke-width="2" fill="none" stroke-linecap="round"><path d="M60 29v11M55.5 36q0 5 4.5 5t4.5-5M57 32h6"/></g><circle cx="60" cy="28" r="1.8" fill="none" stroke="#ffd36b" stroke-width="1.5"/>' }]],
    design: [["atlantis", "🔱", "Atlantis", "Versunken, aber mit WLAN.", { farben: ["#43e0c8", "#5a8cff"], flair: "nebel", nacht: true }]],
    himmel: [["quallen", "🎐", "Quallentanz", "Leuchten im Dunkeln und haben keine Eile.", { zeichen: ["🎐", "✺", "❉", "◌"], farben: ["#9be8ff", "#d9b8ff", "#7ff0d0"], gang: "steigen" }]],
    titel: [["admiral", "🎖️", "Admiral*in der Aktenflotte"]],
  },
  mythisch: {
    sticker: [["kraken", "🦑", "Der Kraken", "Verschlingt ganze Aktenschränke.", { mit: "🗄️" }]],
    fell: [["tiefsee", "🌌", "Tiefsee-Mochi", "Da unten hat noch nie jemand das Licht angemacht.", { farben: ["#2b4a7a", "#5ec8f2"], innen: "#7fd6ff", muster: "galaxie", mf: "#43e0c8" }]],
  },
});

album({ id: "buero", name: "Büroalltag", emoji: "🗂️", text: "Montag bis Freitag, 9 bis irgendwann." }, {
  gewoehnlich: {
    sticker: [
      ["klammer", "📎", "Büroklammer-chan", "Sieht so aus, als wolltest du einen Brief schreiben."],
      ["haftnotiz", "🗒️", "Haftnotiz", "Klebt seit März. Bedeutung unbekannt."],
      ["ordner", "📁", "Aktenordner", "Beschriftet mit „Verschiedenes 2“."],
      ["kugelschreiber", "🖊️", "Kugelschreiber", "Dein letzter. Die anderen hat Nigel."],
      ["reisszwecke", "📌", "Reißzwecke", "Immer auf den Punkt."],
      ["lineal", "📏", "Lineal", "Verträgt keine krummen Sachen."],
      ["schere", "✂️", "Schere", "Kürzt jeden Vertrag."],
      ["kalender", "📅", "Kalenderblatt", "Heute ist auch noch Zeit. Theoretisch."],
      ["telefon", "☎️", "Telefon", "Klingelt grundsätzlich um 12:01 Uhr."],
      ["papierkorb", "🗑️", "Papierkorb", "Die ehrlichste Ablage im Haus."],
      ["umschlag", "✉️", "Briefumschlag", "Fensterseite nach vorn. Immer."],
    ],
    titel: [["mittagspause", "🥪", "In der Mittagspause"], ["ablage", "🗄️", "Ablage P"], ["krawatte", "👔", "Krawatte sitzt"]],
    klick: [["kuli", "🖊️", "Kulikicken", "Klick-klack. Klick-klack. Klick-klack.", { klang: [["r", 4200, 3000, 0, 0.025, 0.4], ["t", 2100, 1700, 0, 0.03, 0.2], ["r", 3600, 2600, 0.07, 0.025, 0.3]] }], ["tippex", "⌨️", "Schreibmaschine", "Ohne Löschtaste. Nur Mut.", { klang: [["r", 2600, 1500, 0, 0.04, 0.5], ["t", 420, 260, 0, 0.04, 0.3]] }]],
  },
  ungewoehnlich: {
    sticker: [
      ["taschenrechner", "🧮", "Abakus", "Stürzt nie ab. Höchstens vom Tisch."],
      ["drucker", "🖨️", "Drucker", "Papierstau in Fach 2. Er hat kein Fach 2."],
      ["zimmerpflanze", "🪴", "Büropflanze", "Lebt von Neonlicht und Restkaffee.", { mit: "💼" }],
      ["bildschirm", "🖥️", "Bildschirm", "87 offene Tabs. Alle wichtig."],
      ["megafon", "📣", "Megafon", "Für Kolleg*innen mit Kopfhörern."],
      ["lampe", "💡", "Geistesblitz", "Kommt immer unter der Dusche, nie im Meeting."],
    ],
    fell: [["haftnotiz", "🗒️", "Haftnotiz-Mochi", "Bitte nicht vergessen: Mochi knuddeln!", { farben: ["#fff2a0", "#e6c94a"], innen: "#ffd98a" }]],
    himmel: [["papierflieger", "✈️", "Papierflieger", "Alle aus Entwurf 14 gefaltet.", { zeichen: ["✈", "➶", "✈", "➴"], farben: ["#9cb4d8", "#c9d3e6", "#ffb3d1"], gang: "ziehen" }]],
    effekt: [["klammern", "📎", "Klammerregen", "Findest du noch in drei Jahren unterm Schrank.", { zeichen: ["📎", "⌇", "⊃", "∪"], farben: ["#9aa8c0", "#c0cbe0", "#ff8cc6"] }]],
    titel: [["antworten", "📧", "Antwortet allen"], ["kaffeekueche", "☕", "Hüter*in der Kaffeeküche"]],
    muster: [["karopapier", "📐", "Karopapier", "Fünf Millimeter. Alles andere ist Anarchie.", { k: 24, m: '<path d="M0 .5h24M.5 0v24" stroke="A" stroke-width="1.2" fill="none"/>' }]],
  },
  selten: {
    sticker: [["stempel", "🔖", "Eingangsstempel", "Ohne ihn hat es das Dokument nie gegeben."], ["safe", "🗄️", "Aktenschrank", "Unterste Schublade klemmt. Dort liegt die Wahrheit."], ["geldautomat", "🏧", "Geldautomat im Foyer", "Für alle, die nach dem Blick auf die Rechnung „kurz rausgehen“ müssen."]],
    hut: [["brille", "🤓", "Streber-Brille", "", { alt: true }], ["bleistift", "✏️", "Bleistift hinterm Ohr", "Gesucht wurde er überall. Überall!", { svg: '<g transform="rotate(24 86 50)"><rect x="58" y="46" width="46" height="8" fill="#ffc53d" stroke="#d9971a" stroke-width="1.3"/><path d="M58 50h46" stroke="#e8a92a" stroke-width="1.5"/><path d="M58 46l-11 4 11 4z" fill="#ffe6c4" stroke="#d9971a" stroke-width="1.2" stroke-linejoin="round"/><path d="M51 48.5l-4 1.5 4 1.5z" fill="#3a3340"/><rect x="104" y="46" width="4" height="8" fill="#c0c8d4"/><rect x="108" y="46" width="7" height="8" rx="2" fill="#ff8cc6"/></g>' }]],
    design: [["aktengrau", "🗄️", "Aktengrau Deluxe", "Grau ist das neue Rosa. Behauptet die Verwaltung.", { farben: ["#8fa3bf", "#c4b5a0"], flair: "papier" }]],
    spruch: [["buerokrat", "🏢", "Amtsstuben-Mochi", "Bitte ziehen Sie eine Nummer.", { sprueche: ["Bitte ziehen Sie eine Nummer. Es ist die 417.", "Dafür bin ich nicht zuständig. Zimmer 3b.", "Haben Sie das Formular auch in dreifacher Ausfertigung?", "Mittagspause von 11 bis 15 Uhr.", "Das haben wir schon immer so gemacht.", "Ohne Stempel kein Möhrchen.", "Ihr Anliegen ist mir wichtig. Bitte warten.", "Vorgang liegt vor. Liegt. Und liegt.", "Der zuständige Hase ist heute im Urlaub.", "Genehmigt! *stempelt sich auf die Pfote*"] }]],
    klick: [["stempel", "🔖", "Stempelkissen", "BUMM. Genehmigt.", { klang: [["r", 700, 260, 0, 0.09, 0.7], ["t", 190, 90, 0, 0.12, 0.6], ["r", 2200, 1500, 0.1, 0.04, 0.15]] }]],
    titel: [["ueberstunde", "🌙", "Königin*König der Überstunden"]],
  },
  episch: {
    sticker: [["rohrpost", "📮", "Rohrpost", "Wuuusch. Zugestellt in Lichtgeschwindigkeit."], ["goldfueller", "🖋️", "Goldener Füller", "Damit wird nur unterschrieben, was zählt."]],
    hals: [["ausweis", "🪪", "Hausausweis", "Foto von 2009. Sieht noch genauso flauschig aus.", { svg: '<path d="M30 97Q44 112 57 112M90 97Q76 112 63 112" fill="none" stroke="#3d86ff" stroke-width="3.5" stroke-linecap="round"/><rect x="49" y="104" width="22" height="16" rx="2.5" fill="#fff" stroke="#3d86ff" stroke-width="1.6"/><rect x="51.5" y="107" width="7" height="9" rx="1.5" fill="#ffd6ea"/><path d="M53 107l-.6-3.2M57 107l.6-3.2" stroke="#ff9acb" stroke-width="1.8" stroke-linecap="round"/><path d="M61 108.5h7.5M61 112h7.5M61 115.5h5" stroke="#9aa8c0" stroke-width="1.5"/>' }]],
    melodie: [["pause", "🛎️", "Pausengong", "Bitte verlassen Sie zügig den Schreibtisch.", { noten: "E5:2 C5:2 D5:2 G4:3 | G4:2 D5:2 E5:2 C5:3", tempo: 260, welle: "t" }]],
    zeiger: [["textmarker", "🖍️", "Textmarker", "Alles ist wichtig. Alles!", { farben: ["#d9f047", "#5a6b00"], emoji: "🖍️" }]],
    muster: [["klammern", "📎", "Klammerteppich", "1.204 Stück, alle einzeln ausgerichtet.", { k: 96, m: '<g fill="none" stroke-width="2.6" stroke-linecap="round"><path d="M20 38V20a6 6 0 0 1 12 0v22a9 9 0 0 1-18 0V22" stroke="A" transform="rotate(20 24 30)"/><path d="M66 82V64a6 6 0 0 1 12 0v22a9 9 0 0 1-18 0V66" stroke="B" transform="rotate(-24 70 74)"/></g>' }]],
  },
  legendaer: {
    sticker: [["eckbuero", "🏢", "Eckbüro", "Zwei Fenster. ZWEI!"]],
    hut: [["ordnerturm", "📚", "Aktenturm", "Balancieren zählt als Berufserfahrung.", { svg: '<rect x="34" y="42" width="52" height="9" rx="2" fill="#ff8cc6" stroke="#d6458f" stroke-width="1.4"/><rect x="38" y="33" width="46" height="9" rx="2" fill="#9cc7ff" stroke="#4f86d9" stroke-width="1.4"/><rect x="35" y="24" width="48" height="9" rx="2" fill="#ffd36b" stroke="#d9a21a" stroke-width="1.4"/><rect x="41" y="15" width="40" height="9" rx="2" fill="#7ee0c3" stroke="#2fa884" stroke-width="1.4"/><rect x="38" y="6" width="42" height="9" rx="2" fill="#c3a6ff" stroke="#8a66e0" stroke-width="1.4"/><g fill="#fff"><rect x="40" y="44" width="10" height="5" rx="1"/><rect x="44" y="35" width="10" height="5" rx="1"/><rect x="41" y="26" width="10" height="5" rx="1"/><rect x="47" y="17" width="10" height="5" rx="1"/><rect x="44" y="8" width="10" height="5" rx="1"/></g>' }]],
    himmel: [["konfettiakten", "📄", "Aktenregen", "Bitte nach Eingang sortieren.", { zeichen: ["📄", "📃", "📑", "✉️", "§"], farben: ["#b0a4c4"], gang: "fallen" }]],
    titel: [["ceo", "💼", "Chef*in der Chefetage"]],
  },
  mythisch: {
    sticker: [["leererschreibtisch", "🧘", "Der leere Schreibtisch", "Ein Mythos. Niemand hat ihn je gesehen."]],
    design: [["feierabend", "🌇", "Ewiger Feierabend", "Die Sonne geht unter und niemand ruft mehr an.", { farben: ["#ff8f6b", "#8f7bff"], flair: "verlauf", nacht: true }]],
  },
});

album({ id: "gericht", name: "Hoher Senat", emoji: "⚖️", text: "Erheben Sie sich. Setzen Sie sich. Und wieder hoch." }, {
  gewoehnlich: {
    sticker: [
      ["paragraf", "📃", "Kleiner Paragraf", "Absatz 1 Satz 1. Mehr traut er sich nicht."],
      ["protokoll", "📝", "Protokoll", "„Allgemeines Gemurmel im Saal.“"],
      ["pult", "🗣️", "Rednerpult", "Zu hoch, zu niedrig, nie richtig."],
      ["glas", "🥛", "Glas Wasser", "Steht da für dramatische Pausen."],
      ["zeugin", "🙋", "Zeug*in", "Hat alles gesehen. Außer dem Entscheidenden."],
      ["kreide", "✏️", "Tatortkreide", "Bitte nicht nachspielen."],
      ["indiz", "🔎", "Winziges Indiz", "Ein Haar. Es war das von Tofu."],
      ["klingel", "🛎️", "Tischglocke", "Ruhe im Saal, bitte!"],
      ["fragezeichen", "❓", "Rückfrage", "„Können Sie die Frage wiederholen?“"],
      ["siegelwachs", "🕯️", "Siegelwachs", "Tropft immer auf die falsche Akte."],
    ],
    titel: [["beisitzer", "🪑", "Beisitzer*in"], ["schoeffe", "👀", "Schöff*in mit Meinung"], ["zuhoerer", "🍿", "Reihe 3, Platz 7"]],
    klick: [["raeuspern", "🗣️", "Räuspern", "Ähem. Hohes Gericht?", { klang: [["r", 700, 480, 0, 0.09, 0.45], ["z", 150, 120, 0, 0.09, 0.4], ["r", 760, 460, 0.13, 0.12, 0.5], ["z", 165, 115, 0.13, 0.12, 0.4]] }]],
  },
  ungewoehnlich: {
    sticker: [
      ["paragraph", "📜", "§-chan", "Der niedlichste Paragraph im ganzen Gesetzbuch."],
      ["hammer", "🔨", "Richterhammer", "In Deutschland unüblich. Klopft trotzdem gern."],
      ["waage", "⚖️", "Waage", "Wiegt gerade Kekse gegen Möhrchen."],
      ["fingerabdruck", "👆", "Fingerabdruck", "Einmalig. Genau wie du."],
      ["handschellen", "⛓️", "Handschellen", "Schlüssel ist bestimmt irgendwo."],
      ["schloss", "🔐", "Schweigepflicht", "Kein Kommentar."],
      ["buch", "📖", "Gesetzbuch", "Hauptfigur stirbt nicht, wird aber ständig geändert."],
    ],
    fell: [["paragraf", "📜", "Paragrafen-Mochi", "Von Kopf bis Pfote verbindlich.", { farben: ["#fff8e8", "#d9c28a"], muster: "paragrafen", mf: "#a8844a" }]],
    klick: [["hammer", "🔨", "Hammerschlag", "Ruhe! Im! Saal!", { klang: [["t", 260, 120, 0, 0.1, 0.8], ["r", 1300, 600, 0, 0.05, 0.6], ["t", 200, 100, 0.12, 0.08, 0.25]] }]],
    effekt: [["paragrafen", "§", "Paragrafensalat", "Mit Dressing nach § 433.", { zeichen: ["§", "§", "¶", "§"], farben: ["#a8844a", "#ff8cc6", "#7046d6", "#2f6fc2"] }]],
    titel: [["einspruch", "✋", "Einspruch, Euer Ehren!"], ["klageweib", "📢", "Klagt auf hohem Niveau"]],
  },
  selten: {
    sticker: [["richterin", "🧑‍⚖️", "Richter-Mochi", "Urteilt streng, aber kuschelig."], ["perser", "🚪", "Tür zum Beratungszimmer", "Dahinter: Kekse und Uneinigkeit."], ["lupe", "🔍", "Detektivlupe", "Vergrößert Kleingedrucktes auf erträglich."]],
    hut: [["peruecke", "👨‍⚖️", "Barrister-Perücke", "Kratzt. Verleiht aber ungeheure Würde.", { svg: '<g fill="#f6f1e6" stroke="#cfc3ab" stroke-width="1.5"><path d="M30 56q-3-27 30-28 33 1 30 28-6 4-9-1-20-12-42 0-4 5-9 1z"/><g><circle cx="27" cy="60" r="6"/><circle cx="25" cy="71" r="6"/><circle cx="26" cy="82" r="6"/><circle cx="93" cy="60" r="6"/><circle cx="95" cy="71" r="6"/><circle cx="94" cy="82" r="6"/></g></g><g fill="none" stroke="#cfc3ab" stroke-width="1.5" stroke-linecap="round"><path d="M42 41a4 4 0 1 1 5 4M56 35a4 4 0 1 1 5 4M71 40a4 4 0 1 1 5 4M50 48a3.5 3.5 0 1 1 5 3M64 47a3.5 3.5 0 1 1 5 3"/></g>' }]],
    muster: [["paragrafen", "📜", "Paragrafentapete", "Zum Auswendiglernen beim Tagträumen.", { k: 90, m: '<g font-family="serif" font-weight="800" text-anchor="middle"><text x="24" y="36" font-size="30" fill="A" transform="rotate(-12 24 28)">§</text><text x="68" y="80" font-size="30" fill="B" transform="rotate(14 68 70)">§</text></g>' }]],
    melodie: [["trauermarsch", "🎹", "Trauermarsch", "Für verlorene Fälle und leere Keksdosen.", { noten: "C4:2 C4:1.5 C4:0.5 C4:2 | Eb4:1.5 D4:0.5 D4:1.5 C4:0.5 C4:1.5 B3:0.5 C4:3", tempo: 200, welle: "t" }]],
    titel: [["kronzeuge", "👑", "Kronzeug*in"], ["freispruch", "🕊️", "Freigesprochen (diesmal)"]],
    himmel: [["federn", "🪶", "Federleicht", "Von sehr gebildeten Gänsen.", { zeichen: ["🪶", "⸙", "❧"], farben: ["#d9c28a", "#f0e3c4", "#c9a7ff"], gang: "fallen" }]],
  },
  episch: {
    sticker: [["justitia", "🗽", "Justitia", "Sieht nichts, weiß aber alles."], ["urteil", "📋", "Das Urteil", "Im Namen des Volkes und der Hasen."]],
    design: [["mahagoni", "🪵", "Mahagoni", "Riecht nach altem Leder und teuren Stundensätzen.", { farben: ["#d98a6a", "#c9a25a"], flair: "glanz" }], ["richterrobe", "⚖️", "Richterrobe", "Samtschwarz mit rotem Saum.", { farben: ["#e8687f", "#b9a0d9"], nacht: true, flair: "punkte" }]],
    hals: [["jabot", "🎀", "Weißes Jabot", "Gestärkt, gefaltet und sehr, sehr förmlich.", { svg: '<path d="M46 98h28l-4 5H50z" fill="#fff" stroke="#cfc6d6" stroke-width="1.4"/><path d="M52 103q-7 7-3 16l5-2 3 4 3-4 3 4 3-4 5 2q4-9-3-16z" fill="#fff" stroke="#cfc6d6" stroke-width="1.4" stroke-linejoin="round"/><path d="M56 104l-1 11M60 104v12M64 104l1 11" stroke="#e3dcea" stroke-width="1.4"/>' }]],
    zeiger: [["hammer", "🔨", "Hammer-Zeiger", "Jeder Klick ein Urteil.", { farben: ["#a8703f", "#fff3dc"], emoji: "🔨" }]],
    spruch: [["anwalt", "💼", "Star-Anwalt-Mochi", "Rechnet in Möhrchen ab, je angefangene Viertelstunde.", { sprueche: ["Einspruch! Das war suggestiv! ✋", "Mein Mandant isst grundsätzlich keine Kekse.", "Ich habe keine weiteren Fragen, Euer Ehren.", "Das steht so nicht im Protokoll!", "Objektiv betrachtet bin ich sehr flauschig.", "Wir plädieren auf niedlich.", "Beweisstück C: ein angebissenes Möhrchen.", "Dazu verweise ich auf Anlage M wie Mochi.", "Ich beantrage eine Pause. Und Kuchen.", "Hohes Gericht, sehen Sie sich diese Ohren an!"] }]],
  },
  legendaer: {
    sticker: [["grundgesetz", "📕", "Erstausgabe", "Mit Eselsohr an der schönsten Stelle."]],
    klick: [["freispruch", "🎺", "Freispruch!", "Und der ganze Saal springt auf.", { klang: [["t", 523, 523, 0, 0.09, 0.35], ["t", 659, 659, 0.07, 0.09, 0.35], ["t", 784, 784, 0.14, 0.24, 0.4], ["r", 1800, 3200, 0.14, 0.3, 0.12]] }]],
    fell: [["richterrobe", "⚖️", "Roben-Mochi", "Schwarz macht schlank. Behauptet Mochi.", { farben: ["#5a5268", "#37314a"], innen: "#e8687f", muster: "bauch", mf: "#f2ecf6" }]],
    titel: [["verfassung", "📕", "In bester Verfassung"], ["kanzler", "⚖️", "Oberste Instanz"]],
  },
  mythisch: {
    hut: [["justitia", "⚖️", "Justitias Augenbinde", "Mochi schummelt und guckt drunter durch.", { svg: '<path d="M14 72q46-14 92 0v12q-46-12-92 0z" fill="#fff" stroke="#d9c28a" stroke-width="1.8"/><path d="M18 77q42-11 84 0" fill="none" stroke="#f0e3c4" stroke-width="2"/><path d="M104 74q10-4 12 4-6 1-11 4 7 3 6 11-9-3-10-13z" fill="#fff" stroke="#d9c28a" stroke-width="1.6" stroke-linejoin="round"/><path d="M36 22h48M60 12v32" stroke="#e0b000" stroke-width="3" stroke-linecap="round"/><path d="M28 34l8-12 8 12zM76 34l8-12 8 12z" fill="none" stroke="#e0b000" stroke-width="1.8" stroke-linejoin="round"/><path d="M26 34h20q-2 7-10 7t-10-7zM74 34h20q-2 7-10 7t-10-7z" fill="#ffd36b" stroke="#e0b000" stroke-width="1.4"/><circle cx="60" cy="11" r="4" fill="#ffd36b" stroke="#e0b000" stroke-width="1.5"/><path d="M50 48q10-6 20 0z" fill="#ffd36b" stroke="#e0b000" stroke-width="1.5"/>' }]],
    titel: [["bverfg", "🏛️", "Letzte Instanz vor den Göttern"]],
  },
});
