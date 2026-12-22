// =============================================================
//  Wiwang Law – Glücksboxen-Katalog, Teil 3
//  Spielzimmer · Weltall · Zauberwald · Musikzimmer · Schatzkammer · Wetterküche · Festsaal
//  Schreibweise: siehe js/kawaii-katalog-1.js
// =============================================================

album({ id: "spielzimmer", name: "Spielzimmer", emoji: "🧸", text: "Aufräumen ist vertagt." }, {
  gewoehnlich: {
    sticker: [
      ["teddy", "🧸", "Teddy", "Hört zu, urteilt nicht, verrät nichts."],
      ["wuerfel", "🎲", "Würfel", "Trifft Entscheidungen schneller als jeder Ausschuss."],
      ["puzzle", "🧩", "Puzzleteil", "Das letzte. Es lag die ganze Zeit unterm Sofa."],
      ["jojo", "🪀", "Jo-Jo", "Wie die Aktenlage: rauf, runter, rauf, runter."],
      ["drachenschnur", "🪁", "Lenkdrachen", "Hängt jetzt im Baum. Der Baum klagt."],
      ["murmel", "🔵", "Glasmurmel", "Rollt immer unter den einen Schrank."],
      ["kreisel", "🌀", "Kreisel", "Dreht sich im Kreis. Wie das Verfahren."],
      ["buntstift", "🖍️", "Wachsmaler", "Malt grundsätzlich über den Rand."],
      ["schaukel", "🛝", "Rutsche", "Der schnellste Weg vom Chefbüro in die Küche."],
    ],
    titel: [["spielkind", "🪀", "Ewiges Spielkind"], ["verliert", "🎲", "Kann nicht verlieren"]],
    klick: [["wuerfeln", "🎲", "Würfelbecher", "Klacker klacker … schon wieder eine Eins.", { klang: [["r", 1900, 1300, 0, 0.03, 0.4], ["t", 620, 540, 0, 0.03, 0.25], ["r", 1700, 1200, 0.05, 0.03, 0.35], ["t", 560, 500, 0.05, 0.03, 0.2], ["r", 1500, 1000, 0.09, 0.03, 0.25]] }]],
  },
  ungewoehnlich: {
    sticker: [
      ["ballon", "🎈", "Ballon", "Hat abgehoben. Bitte nicht persönlich nehmen."],
      ["wasserpistole", "🔫", "Wasserpistole", "Als Beweismittel nur bedingt geeignet."],
      ["zauberwuerfel", "🧊", "Zauberwürfel", "Eine Seite fertig. Reicht doch."],
      ["bauklotz", "🧱", "Bauklotz", "Gefunden mit dem nackten Fuß. Nachts um drei."],
      ["springseil", "🪢", "Springseil", "Verknotet sich schneller als ein Vertragsentwurf."],
      ["kasperl", "🃏", "Kasperle", "Seid ihr alle daaa? Der Zeuge fehlt noch."],
    ],
    fell: [["teddy", "🧸", "Teddy-Mochi", "Gestopft mit 100 Prozent Zuneigung.", { farben: ["#d9a878", "#9c6b3f"], innen: "#f0cfa6", muster: "bauch", mf: "#f3dcbc" }]],
    effekt: [["bausteine", "🧱", "Klötzchenregen", "Bitte Hausschuhe tragen.", { zeichen: ["■", "▲", "●", "◆"], farben: ["#ff5c5c", "#ffd36b", "#3d86ff", "#3ddc97"] }]],
    muster: [["klecks", "🖍️", "Wachsmalwand", "Künstler*in: Mochi, 3 Jahre.", { k: 100, m: '<g fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 34q8-18 16 0t16-2" stroke="A"/><path d="M66 20a11 11 0 1 0 3 1M62 30h1M72 30h1M62 36q5 4 10 0" stroke="B"/><path d="M20 70l12-12 12 12v18H20z" stroke="B"/><path d="M70 84q4-20 8 0M66 72q8 6 16 0" stroke="A"/></g>' }]],
    titel: [["mitspielen", "🙋", "Darf ich mitspielen?"]],
  },
  selten: {
    sticker: [["joystick", "🕹️", "Joystick", "Der linke Kontakt klemmt seit 1986."], ["plueschhase", "🐰", "Mochi-Plüsch", "Offizielles Fanprodukt. Quietscht beim Drücken."], ["schachspiel", "♟️", "Schachbauer", "Träumt davon, einmal Dame zu sein."]],
    klick: [["gummiente", "🐤", "Gummiente", ""], ["retro", "👾", "Retro-Piep", ""]],
    hut: [["propeller", "🚁", "Propellermütze", "Hebt gleich ab. Gleich. Warte.", { svg: '<path d="M34 53q0-25 26-25t26 25z" fill="#ff5c5c" stroke="#c43a3a" stroke-width="1.6"/><path d="M43 53q0-22 17-25 17 3 17 25z" fill="#ffd36b"/><path d="M53 53q0-20 7-25 7 5 7 25z" fill="#5a9bff"/><path d="M30 50q30-9 60 0v5q-30-8-60 0z" fill="#3ddc97" stroke="#2a9c69" stroke-width="1.4"/><path d="M60 28v-9" stroke="#8a93a8" stroke-width="3"/><path d="M60 18Q40 8 36 17q8 8 24 1zM60 18q20 8 24-1-8-8-24 1z" fill="#ff9f43" stroke="#d97b1a" stroke-width="1.4"/><circle cx="60" cy="18" r="3.4" fill="#ffd36b" stroke="#c99a1c"/>' }]],
    spruch: [["robo", "🤖", "Roboter-Mochi", "PIEP. FLAUSCH-MODUL GELADEN.", { sprueche: ["PIEP. BENUTZER ERKANNT: SEHR LIEB.", "FLAUSCHGRAD: 98,7 PROZENT.", "WARNUNG: MÖHRCHENSTAND NIEDRIG.", "BERECHNE URTEIL … ERGEBNIS: NIEDLICH.", "UPDATE VERFÜGBAR. INSTALLIERE OHREN 2.0.", "FEHLER 418: ICH BIN EINE TEEKANNE.", "BITTE NICHT KITZELN. SENSOREN EMPFINDLICH.", "GEFÜHL.EXE FUNKTIONIERT EINWANDFREI.", "ICH BIN KEIN ROBOTER. ICH KANN ALLE AMPELN ANKLICKEN.", "BEEP BOOP. DAS HEISST: ICH MAG DICH."] }]],
    titel: [["highscore", "🕹️", "Highscore-Jäger*in"]],
    himmel: [["ballons", "🎈", "Luftballons", "99 Stück, ungefähr.", { zeichen: ["🎈", "○", "🎈", "•"], farben: ["#ff8cc6", "#9cc7ff", "#ffd36b"], gang: "steigen" }]],
  },
  episch: {
    sticker: [["plueschdrache", "🐲", "Kuscheldrache", "Feuerfest genäht, schmusefest geprüft."], ["schatzkiste", "🎁", "Das eine Geschenk", "Kein Etikett. Es tickt nicht. Hoffentlich."]],
    melodie: [["spieluhr", "🎠", "Spieluhr", "Wird jede Sekunde ein kleines bisschen langsamer.", { noten: "E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 | C4:0.7 E4:0.7 A4:0.7 B4:2 | E4:0.7 G#4:0.7 B4:0.7 C5:2", tempo: 300, welle: "s" }]],
    design: [["bauklotz", "🧱", "Bauklötze", "Rot, gelb und sehr laut beim Umfallen.", { farben: ["#ff7a6b", "#ffc53d"], flair: "karo" }]],
    zeiger: [["zauberhand", "🫳", "Greifarm", "Lässt den Teddy kurz vorm Ziel immer fallen.", { emoji: "🕹️", farben: ["#ff5c7a", "#fff"] }]],
    hals: [["gloeckchenband", "🔔", "Glöckchenband", "Ab jetzt hört man Mochi kommen. Meistens zu spät.", { svg: '<path d="M27 97q33 22 66 0l1 6q-34 23-68 0z" fill="#ff5c7a" stroke="#c93a56" stroke-width="1.4"/><circle cx="60" cy="112" r="7.5" fill="#ffd36b" stroke="#c99a1c" stroke-width="1.6"/><path d="M53.5 111h13" stroke="#c99a1c" stroke-width="1.6"/><circle cx="60" cy="115" r="1.8" fill="#6b4e00"/><path d="M60 117v2.6" stroke="#6b4e00" stroke-width="1.4"/><circle cx="57.5" cy="108.5" r="1.4" fill="#fff" opacity=".8"/>' }]],
  },
  legendaer: {
    design: [["gameboy", "🎮", "8-Bit", "", { farben: ["#9bbc0f", "#306230"], alt: true }]],
    sticker: [["goldkassette", "📼", "Die goldene Kassette", "Einmal pusten, dann geht sie wieder."]],
    hut: [["spielkoenig", "🎲", "Würfelkrone", "Wer eine Sechs würfelt, regiert bis zum nächsten Zug.", { svg: '<path d="M35 52l-3-20 13 9 15-15 15 15 13-9-3 20q-25-8-50 0z" fill="#ff8cc6" stroke="#d6458f" stroke-width="1.7" stroke-linejoin="round"/><g stroke="#d6458f" stroke-width="1.4" fill="#fff"><rect x="26" y="22" width="12" height="12" rx="3" transform="rotate(-14 32 28)"/><rect x="82" y="22" width="12" height="12" rx="3" transform="rotate(14 88 28)"/><rect x="52" y="10" width="16" height="16" rx="4"/></g><g fill="#3a2540"><circle cx="32" cy="28" r="1.7"/><circle cx="86" cy="26.5" r="1.4"/><circle cx="90" cy="30" r="1.4"/><circle cx="56.5" cy="14.5" r="1.5"/><circle cx="63.5" cy="14.5" r="1.5"/><circle cx="56.5" cy="21.5" r="1.5"/><circle cx="63.5" cy="21.5" r="1.5"/><circle cx="60" cy="18" r="1.5"/></g>' }]],
    titel: [["endgegner", "👹", "Endgegner*in"]],
  },
  mythisch: {
    sticker: [["karussell", "🎠", "Das Traumkarussell", "Hält nur an, wenn man es nicht möchte."]],
    fell: [["pixel", "👾", "Pixel-Mochi", "Auflösung: 16 mal 16. Niedlichkeit: unbegrenzt.", { farben: ["#ffe3f1", "#c44a8f"], innen: "#9cc7ff", muster: "pixel", mf: "#ff6fb0" }]],
  },
});

album({ id: "weltall", name: "Weltall", emoji: "🚀", text: "Zuständig ist hier oben niemand. Herrlich." }, {
  gewoehnlich: {
    sticker: [
      ["mond", "🌙", "Halbmond", "Die andere Hälfte ist in Teilzeit."],
      ["sternchen", "⭐", "Sternchen", "Verweist auf die Fußnote ganz unten."],
      ["erde", "🌍", "Erde", "Größtenteils harmlos."],
      ["antenne", "📡", "Antenne", "Empfängt drei Sender und ein Rätsel."],
      ["teleskop", "🔭", "Teleskop", "Sieht weiter als jede Dienstanweisung."],
      ["astrokeks", "🍘", "Raumfahrtkeks", "Krümelt nicht. Schmeckt auch nicht."],
      ["satellit", "🛰️", "Satellit", "Hat dich beim Naschen gesehen."],
      ["mondstein", "🪨", "Mondgestein", "Ein Stein. Aber vom MOND.", { mit: "🌙", wo: "oben" }],
    ],
    titel: [["raumfahrer", "🧑‍🚀", "Raumfahrer*in im Homeoffice"], ["sterngucker", "🌠", "Sterngucker*in"]],
    klick: [["bodenstation", "📻", "Bodenstation", "Krrt. Verstanden. Ende.", { klang: [["r", 2400, 2200, 0, 0.05, 0.25], ["q", 1000, 1000, 0.05, 0.07, 0.35]] }]],
    himmel: [["sternchen", "✨", "Sternchenhimmel", "Kostenlos, seit 13 Milliarden Jahren.", { zeichen: ["✦", "✧", "⋆", "·"], farben: ["#ffd36b", "#c3a6ff", "#9cc7ff"], gang: "funkeln" }]],
  },
  ungewoehnlich: {
    sticker: [
      ["rakete", "🚀", "Rakete", "Startet immer pünktlich. Anders als das Meeting."],
      ["alien", "👽", "Besuch von oben", "Fragt nach unserem Anführer. Wir zeigen auf Nigel."],
      ["sternschnuppe", "🌠", "Sternschnuppe", "Wunsch registriert, Bearbeitungszeit sechs Wochen."],
      ["komet", "☄️", "Komet", "Kommt alle 76 Jahre zur Nachkontrolle."],
      ["sonne", "🌞", "Sonne", "Lächelt, solange niemand die Rollläden erfindet."],
    ],
    fell: [["neumond", "🌑", "Neumond-Mochi", "Eine Hälfte hell, die andere in Verhandlung.", { farben: ["#eef0ff", "#8e96c9"], muster: "mondgesicht", mf: "#8e96c9" }]],
    effekt: [["sternenstaub", "✨", "Sternenstaub", "Vom Ärmel geschüttelt.", { zeichen: ["✦", "·", "✧", "⋆"], farben: ["#fff3b0", "#c3a6ff", "#9be8ff"] }]],
    zeiger: [["rakete", "🚀", "Raketen-Zeiger", "Drei, zwei, eins, Klick.", { farben: ["#ff5c7a", "#fff"], emoji: "🚀" }]],
    titel: [["mondsuechtig", "🌕", "Leicht mondsüchtig"]],
  },
  selten: {
    sticker: [["planet", "🪐", "Planet", "Trägt seinen Ring links. Ist also noch zu haben."], ["raumstation", "🛸", "Fliegende Untertasse", "Parkt im absoluten Halteverbot.", { mit: "🅿️" }], ["astronautin", "👩‍🚀", "Astronautin", "Überstunden: 4.000 Umrundungen."]],
    hut: [["alienantennen", "👽", "Außerirdische Fühler", "Empfängt das Kantinenmenü vom Mars.", { svg: '<path d="M48 48Q44 24 30 17M72 48q4-24 18-31" fill="none" stroke="#7ed957" stroke-width="4" stroke-linecap="round"/><circle cx="29" cy="15" r="7.5" fill="#c8ff8a" stroke="#5fae3a" stroke-width="1.8"/><circle cx="91" cy="15" r="7.5" fill="#c8ff8a" stroke="#5fae3a" stroke-width="1.8"/><circle cx="26.5" cy="12.5" r="2.2" fill="#fff"/><circle cx="88.5" cy="12.5" r="2.2" fill="#fff"/><path d="M38 51q22-10 44 0l-1 4q-21-8-42 0z" fill="#7ed957" stroke="#5fae3a" stroke-width="1.4"/>' }]],
    muster: [["sternkarte", "🗺️", "Sternkarte", "Mit eingezeichnetem Weg zur Kaffeeküche.", { k: 140, m: '<g fill="none" stroke="B" stroke-width="1.4" stroke-dasharray="4 4"><path d="M18 30l34-14 28 26 38-10M52 16l-8 48M24 104l30 12 26-28 40 14"/></g><g fill="A"><circle cx="18" cy="30" r="4"/><circle cx="52" cy="16" r="5"/><circle cx="80" cy="42" r="3.6"/><circle cx="118" cy="32" r="5"/><circle cx="44" cy="64" r="3.6"/><circle cx="24" cy="104" r="4.5"/><circle cx="54" cy="116" r="3.6"/><circle cx="80" cy="88" r="5"/><circle cx="120" cy="102" r="4"/></g>' }]],
    design: [["mars", "🔴", "Marsstaub", "Rot, trocken und noch ohne Bauamt.", { farben: ["#f08a5c", "#e0b089"], flair: "punkte" }]],
    klick: [["ufo", "🛸", "UFO-Landung", "Wiu wiu wiu.", { klang: [["s", 420, 980, 0, 0.2, 0.35, 60, 22]] }]],
    titel: [["schwerelos", "🎈", "Heute schwerelos"]],
  },
  episch: {
    design: [["polarlicht", "🌌", "Tiefer Weltraum", "Hier hört dich niemand tippen.", { farben: ["#8ea2ff", "#ff9ecb"], nacht: true, flair: "sterne" }]],
    fell: [["mondstein", "🌙", "Mondstein-Mochi", "", { farben: ["#dcd9ea", "#9d98b8"], innen: "#e9c6e0", alt: true }]],
    sticker: [["schwarzesloch", "🕳️", "Schwarzes Loch", "Hier landen alle Kugelschreiber.", { mit: "🖊️" }], ["sonnenfinsternis", "🌑", "Sonnenfinsternis", "Acht Minuten Pause, astronomisch genehmigt."]],
    himmel: [["planeten", "🪐", "Planetenparade", "Stehen Schlange für ein Autogramm.", { zeichen: ["🪐", "🌕", "✦", "🌍", "⋆"], farben: ["#c3a6ff"], gang: "ziehen" }]],
    melodie: [["sphaeren", "🌌", "Sphärenklang", "So klingt Stille, wenn man sie lange genug anhört.", { noten: "C5:2 G5:2 D6:4 | A4:2 E5:2 B5:4 | F4:2 C5:2 G5:4 | G4:2 D5:2 A5:2 C6:3", tempo: 200, welle: "s" }]],
    spruch: [["alien", "👽", "Außerirdischer Mochi", "Kommt in Frieden. Und wegen der Möhrchen.", { sprueche: ["Grüße, Erdling! Bring mich zu deinem Möhrchen.", "Bei uns haben die Akten Beine.", "Interessant. Ihr benutzt noch Papier?", "Auf meinem Planeten bin ich ein Riese.", "Ich habe euer Wetter studiert. Warum?", "Euer Kaffee beschleunigt eure Gliedmaßen. Notiert.", "Nehmt mich mit zu eurem Verhandlungsführer!", "Mein Raumschiff steht im Halteverbot.", "Wir haben eure Signale empfangen. Es waren Katzenvideos.", "*beamt sich drei Millimeter nach links*"] }]],
  },
  legendaer: {
    design: [["galaxie", "🌌", "Galaxie", "", { farben: ["#b79cff", "#6ee7ff"], alt: true, nacht: true }]],
    sticker: [["milchstrasse", "🌌", "Milchstraße", "Ohne Stau, aber mit Schlaglöchern."]],
    hut: [["raumhelm", "🧑‍🚀", "Raumhelm", "Atmet Möhrchenaroma.", { svg: '<ellipse cx="60" cy="78" rx="51" ry="42" fill="rgba(190,230,255,.28)" stroke="#e6ecf5" stroke-width="6"/><ellipse cx="60" cy="78" rx="51" ry="42" fill="none" stroke="#9fb0c8" stroke-width="1.6"/><path d="M24 62q8-18 26-22" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".9"/><path d="M22 58l4-3" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="4" y="72" width="9" height="18" rx="4" fill="#ff5c7a" stroke="#c93a56"/><rect x="107" y="72" width="9" height="18" rx="4" fill="#ff5c7a" stroke="#c93a56"/><path d="M111 72V52" stroke="#9fb0c8" stroke-width="2.5"/><circle cx="111" cy="50" r="3.5" fill="#ffd36b" stroke="#c99a1c"/>' }]],
    titel: [["intergalaktisch", "🛸", "Intergalaktische Rechtsberatung"]],
  },
  mythisch: {
    sticker: [["urknall", "💥", "Der Urknall", "Laut Nachbarn: Ruhestörung."]],
    fell: [["galaxie", "🌌", "Galaxie-Mochi", "Trägt eine ganze Milchstraße im Pelz.", { farben: ["#5b4a9c", "#b79cff"], innen: "#ff9ed2", muster: "galaxie", mf: "#ff71ce" }]],
    himmel: [["bigbang", "🌠", "Kosmisches Feuerwerk", "Findet zum Glück lautlos statt.", { zeichen: ["★", "✦", "✺", "✧", "❂"], farben: ["#ffd36b", "#ff8cc6", "#9be8ff", "#c3a6ff", "#7ee0c3"], gang: "funkeln" }]],
  },
});

album({ id: "zauberwald", name: "Zauberwald", emoji: "🔮", text: "Die Bäume haben Ohren. Und eine Rechtsabteilung." }, {
  gewoehnlich: {
    sticker: [
      ["zauberstab", "🪄", "Zauberstab", "Funktioniert nur bei gutem Zureden."],
      ["hexenbesen", "🧹", "Hexenbesen", "TÜV bis 1693."],
      ["trank", "🧪", "Zaubertrank", "Wirkung: ungewiss. Geschmack: Brokkoli."],
      ["kerze", "🕯️", "Flackernde Kerze", "Geht immer genau an der spannenden Stelle aus.", { mit: "💨", wo: "oben" }],
      ["feder", "🪶", "Greifenfeder", "Oder Taube. Der Gutachter ist unsicher."],
      ["runenstein", "🪨", "Runenstein", "Darauf steht „Bitte wenden“.", { mit: "✨", wo: "vorn" }],
      ["froschkoenig", "🐸", "Froschkönig", "Wartet auf den Kuss oder den Bus.", { mit: "👑", wo: "kopf" }],
      ["zauberbuch", "📗", "Zauberbuch", "Kapitel 3: „Widerspruch in Reimen“."],
      ["laterne", "🏮", "Irrlicht-Laterne", "Führt zuverlässig in die falsche Richtung."],
    ],
    titel: [["lehrling", "🪄", "Zauberlehrling"], ["waldschrat", "🌲", "Waldschrat"]],
    klick: [["plopp", "🧪", "Trankplopp", "Bitte nicht schütteln.", { klang: [["s", 190, 760, 0, 0.07, 0.5], ["s", 520, 1500, 0.09, 0.05, 0.2]] }]],
  },
  ungewoehnlich: {
    sticker: [
      ["fee", "🧚", "Zahnfee", "Zahlt bar, stellt aber keine Quittung aus."],
      ["zwerg", "🧙‍♂️", "Alter vom Berg", "Verrät den Weg nur gegen drei Rätsel."],
      ["traumfaenger", "🕸️", "Traumfänger", "Hängt voll mit unerledigten Aufgaben."],
      ["einmachglas", "🫙", "Eingemachter Mondschein", "Kühl lagern, im Dunkeln genießen."],
      ["mistel", "🌿", "Mistelzweig", "Darunter bitte einvernehmlich handeln."],
    ],
    effekt: [["herzen", "💕", "Herzchenregen", "", { zeichen: ["♥", "♡", "💕"], farben: ["#ff6fb0", "#ff8cc6", "#ffb3d1"] }], ["runen", "ᚱ", "Runenfunken", "Nordische Rechtsordnung, 9. Jahrhundert.", { emoji: "🪨", zeichen: ["ᚠ", "ᚱ", "ᛟ", "ᛉ"], farben: ["#7ee0c3", "#9cc7ff", "#c3a6ff"] }]],
    fell: [["moos", "🌿", "Moos-Mochi", "Setzt nur auf der Nordseite an.", { farben: ["#d6e8b8", "#7fa35a"], innen: "#f2d9b8", muster: "flecken", mf: "#a3c97a" }]],
    zeiger: [["zauberstab", "🪄", "Zauberstab-Zeiger", "Simsalaklick!", { farben: ["#5b3d8f", "#ffd36b"], emoji: "✨" }]],
    titel: [["simsala", "✨", "Simsalabimsky"]],
  },
  selten: {
    sticker: [["hexe", "🧙‍♀️", "Hexe im Homeoffice", "Der Besen steht im Flur."], ["pilzkreis", "🍄", "Feenring", "Bitte nicht betreten. Mietvertrag läuft.", { mit: "🧚" }], ["spiegelei", "🪞", "Zauberspiegel", "„Wer ist der Schönste im ganzen Land?“ – „Mochi.“"]],
    effekt: [["irrlichter", "🏮", "Irrlichter", "Folge ihnen auf eigene Haftung.", { zeichen: ["●", "◌", "•", "✧"], farben: ["#b8ff9c", "#7ff0d0", "#fff3a0"] }]],
    himmel: [["feenstaub", "🧚", "Feenstaub", "Auf Fensterbänken bitte feucht abwischen.", { zeichen: ["✦", "·", "✧", "✿", "·"], farben: ["#ffb3d1", "#c3a6ff", "#fff3b0", "#b8ff9c"], gang: "steigen" }]],
    muster: [["pilze", "🍄", "Pilzwiese", "Essbar: einer. Welcher, bleibt spannend.", { k: 110, m: '<g><path d="M12 40q2-22 20-22t20 22z" fill="A"/><rect x="26" y="40" width="12" height="14" rx="5" fill="B"/><circle cx="25" cy="31" r="3" fill="#fff"/><circle cx="38" cy="33" r="3.6" fill="#fff"/><path d="M64 88q2-16 15-16t15 16z" fill="B"/><rect x="74" y="88" width="10" height="11" rx="4" fill="A"/><circle cx="74" cy="82" r="2.4" fill="#fff"/><circle cx="84" cy="83" r="2.6" fill="#fff"/></g>' }]],
    design: [["hexenkueche", "🧪", "Hexenküche", "Giftgrün mit einem Hauch Aubergine.", { farben: ["#8fd66b", "#b48af0"], nacht: true, flair: "nebel" }]],
    melodie: [["hexentanz", "🎃", "In der Halle des Bergkönigs", "Wird mit jedem Klick unheimlicher.", { noten: "A3 B3 C4 D4 E4 C4 E4:2 | D#4 B3 D#4:2 D4 Bb3 D4:2 | A3 B3 C4 D4 E4 C4 E4 A4 | G4 E4 C4 E4 G4:3", tempo: 380, welle: "t" }]],
    titel: [["orakel", "🔮", "Orakel mit Sprechzeiten"]],
  },
  episch: {
    sticker: [["drache", "🐉", "Drache", "Bewacht einen Hort aus Büroklammern."], ["kristall", "🔮", "Kristallkugel", "Zeigt morgen. Leider unscharf."]],
    hut: [["zauberhut", "🧙", "Zauberhut", "", { alt: true }], ["geweih", "🦌", "Waldgeweih", "Mit Moos, Blüten und einem sehr kleinen Vogel.", { svg: '<g fill="none" stroke="#a8743c" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M48 50Q40 34 24 30M34 34l-3-14M25 30l-13-4M80 30Q64 36 72 50M86 32l3-14M95 28l13-3M80 30l15-2"/></g><g fill="#7fb85a" stroke="#5f8f3a" stroke-width=".8"><path d="M28 21q-6-6 0-10 5 5 0 10zM14 26q-8 1-9-6 7-1 9 6zM92 18q-2-8 5-10 2 7-5 10z"/></g><circle cx="42" cy="42" r="4" fill="#ffb3d1" stroke="#fff"/><circle cx="42" cy="42" r="1.5" fill="#ffd36b"/><circle cx="77" cy="40" r="4" fill="#ffb3d1" stroke="#fff"/><circle cx="77" cy="40" r="1.5" fill="#ffd36b"/><path d="M96 24q-1-7 6-7 5 0 5 5 4 0 5-2 0 8-8 8-5 0-8-4z" fill="#5ec8f2" stroke="#2f8fbf" stroke-width="1.2"/><circle cx="102" cy="21" r="1" fill="#1c1917"/><path d="M96 22l-4 1 4 1.5z" fill="#ffb703"/>' }]],
    fell: [["geist", "👻", "Geister-Mochi", "", { farben: ["#f6f2ff", "#c4aeff"], alt: true }]],
    hals: [["amulett", "🧿", "Amulett", "Schützt vor bösen Blicken und Rückfragen.", { svg: '<path d="M32 97Q46 111 60 111T88 97" fill="none" stroke="#c99a1c" stroke-width="2.6"/><circle cx="60" cy="112" r="8.5" fill="#2f6fc2" stroke="#1f4a8a" stroke-width="1.6"/><circle cx="60" cy="112" r="5.5" fill="#fff"/><circle cx="60" cy="112" r="3.6" fill="#5ec8f2"/><circle cx="60" cy="112" r="1.7" fill="#1c1917"/>' }]],
    titel: [["profi", "🎀", "Kawaii-Profi"]],
    spruch: [["orakel", "🔮", "Orakel-Mochi", "Sieht alles voraus. Meistens Kekse.", { sprueche: ["Ich sehe … ich sehe … einen Keks in deiner Zukunft.", "Die Sterne sagen: vertagen.", "Wer den Knopf klickt, der hat geklickt. So steht es geschrieben.", "Eine große Reise steht bevor. Zum Drucker.", "Hüte dich vor Montagen!", "Die Karten zeigen den Turm. Aus Akten.", "Deine Glückszahl ist § 7.", "Frag später noch mal. Mein Nebel ist gerade aus.", "Ein Fremder mit weißen Handschuhen bringt dir Tee.", "Alles wird gut. Quelle: Bauchgefühl."] }]],
  },
  legendaer: {
    sticker: [["phoenixfeder", "🔥", "Phönixfeder", "Bitte nicht neben Akten lagern."]],
    himmel: [["seelen", "👻", "Kleine Gespenster", "Suchen nur den Lichtschalter.", { zeichen: ["👻", "✧", "👻", "·"], farben: ["#c4aeff", "#e6dcff"], gang: "ziehen" }]],
    klick: [["portal", "🌀", "Portal öffnet sich", "Wuuuosch. Bitte zurücktreten.", { klang: [["s", 180, 1400, 0, 0.26, 0.35, 40, 12], ["r", 500, 4200, 0.02, 0.24, 0.3], ["t", 1568, 1568, 0.22, 0.2, 0.2]] }]],
    titel: [["erzmagier", "🧙", "Erzmagier*in der Fußnoten"]],
  },
  mythisch: {
    hut: [["heiligenschein", "😇", "Heiligenschein", "", { alt: true }]],
    freund: [["glitzerhuf", "🦄", "Einhorn Glitzerhuf", "Galoppiert ab und zu durchs Bild."]],
    sticker: [["weltenbaum", "🌳", "Der Weltenbaum", "Neun Welten, eine Hausordnung."]],
  },
});

album({ id: "musikzimmer", name: "Musikzimmer", emoji: "🎻", text: "Ruhezeiten: nie." }, {
  gewoehnlich: {
    sticker: [
      ["note", "🎵", "Achtelnote", "Hat es immer eilig."],
      ["trommel", "🥁", "Trommel", "Die Nachbarn kennen sie bereits."],
      ["mikrofon", "🎤", "Mikrofon", "Eins, zwei, Protest, eins, zwei."],
      ["tamburin", "🪘", "Bongo", "Klopf zurück, sie antwortet."],
      ["radio", "📻", "Küchenradio", "Spielt seit 1994 dieselben fünf Lieder."],
      ["ohrwurm", "👂", "Ohrwurm", "Na na na. Bitte sehr.", "🪱"],
      ["kopfhoerer", "🎧", "Kopfhörer", "Bedeutet: „Ich höre dich nicht.“ Auch ohne Musik."],
      ["triangel", "🔺", "Triangel", "Ein Einsatz pro Sinfonie. Den verpasst man."],
    ],
    titel: [["unterdusche", "🚿", "Singt unter der Dusche"], ["taktgefuehl", "🥁", "Hat Taktgefühl"]],
    klick: [["schnipsen", "🫰", "Schnipsen", "Lässig.", { emoji: "👌", klang: [["r", 3400, 1900, 0, 0.03, 0.6], ["t", 1250, 900, 0, 0.03, 0.3]] }]],
    melodie: [["entchen", "🦆", "Alle meine Entchen", "Jeder fängt mal klein an.", { noten: "C5 D5 E5 F5 G5:2 G5:2 | A5 A5 A5 A5 G5:3 | F5 F5 F5 F5 E5:2 E5:2 | D5 D5 D5 D5 C5:3", tempo: 280, welle: "t" }]],
  },
  ungewoehnlich: {
    sticker: [
      ["gitarre", "🎸", "E-Gitarre", "Braucht eine Genehmigung ab 85 Dezibel."],
      ["trompete", "🎺", "Trompete", "Verkündet Urteile mit Nachdruck."],
      ["saxofon", "🎷", "Saxofon", "Klingt nach Regen, Mantelkragen und einem alten Fall."],
      ["akkordeon", "🪗", "Akkordeon", "Atmet schwer, spielt leicht."],
      ["banjo", "🪕", "Banjo", "Kann nicht traurig klingen. Hat es versucht."],
    ],
    klick: [["gloeckchen", "🔔", "Glöckchen", ""], ["xylophon", "🎶", "Xylophon", ""]],
    fell: [["noten", "🎼", "Notenblatt-Mochi", "Spielt man von links nach rechts.", { farben: ["#fffdf5", "#b9b2c4"], muster: "noten", mf: "#5a4a6b" }]],
    effekt: [["noten", "🎵", "Notenwirbel", "Bitte in C-Dur klicken.", { zeichen: ["♪", "♫", "♩", "♬"], farben: ["#ff6fb0", "#7b5cf0", "#3d9dff", "#3ddc97"] }]],
    melodie: [["bruederchen", "👯", "Bruder Jakob", "Der Wecker für Leute mit Geschwistern.", { noten: "C5 D5 E5 C5 | C5 D5 E5 C5 | E5 F5 G5:2 | G5:0.7 A5:0.3 G5:0.7 F5:0.3 E5 C5 | C5 G4 C5:2", tempo: 260, welle: "t" }]],
    titel: [["falsch", "🎤", "Singt falsch, aber laut"]],
  },
  selten: {
    sticker: [["fluegel", "🎹", "Konzertflügel", "Wurde durchs Fenster geliefert. Durch das geschlossene."], ["opernmochi", "🎭", "Große Oper", "Drei Stunden Drama, dann stirbt jemand sehr langsam."], ["jukebox", "🪩", "Discokugel", "Dreht sich um sich selbst und alle finden es toll."]],
    klick: [["bass", "🎸", "Bassdrop", "Wub.", { klang: [["s", 130, 46, 0, 0.2, 1, 12, 30], ["t", 260, 92, 0, 0.12, 0.4]] }], ["kuhglocke", "🐮", "Mehr Kuhglocke", "Es kann nie genug Kuhglocke geben.", { klang: [["q", 587, 580, 0, 0.12, 0.5], ["q", 845, 840, 0, 0.1, 0.4]] }]],
    himmel: [["noten", "🎶", "Schwebende Noten", "Die Partitur hat sich gelöst.", { zeichen: ["♪", "♫", "𝄞", "♩", "♬"], farben: ["#ff8cc6", "#b69cff", "#9cc7ff", "#7ee0c3"], gang: "steigen" }]],
    muster: [["klaviatur", "🎹", "Klaviatur", "Bitte mit sauberen Pfoten.", { k: 112, h: 56, m: '<g><rect x="0" y="0" width="112" height="2" fill="B"/><rect x="0" y="50" width="112" height="2" fill="B"/><path d="M0 0v50M16 0v50M32 0v50M48 0v50M64 0v50M80 0v50M96 0v50" stroke="A" stroke-width="1.6"/><g fill="A"><rect x="11" y="0" width="10" height="30" rx="2"/><rect x="27" y="0" width="10" height="30" rx="2"/><rect x="59" y="0" width="10" height="30" rx="2"/><rect x="75" y="0" width="10" height="30" rx="2"/><rect x="91" y="0" width="10" height="30" rx="2"/></g></g>' }]],
    melodie: [["elise", "🎹", "Für Elise", "Elise ist gerade nicht da. Kann ich etwas ausrichten?", { noten: "E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1.5 | C4:0.5 E4:0.5 A4:0.5 B4:1.5 | E4:0.5 G#4:0.5 B4:0.5 C5:1.5 | E4:0.5 E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:2", tempo: 170, welle: "t" }]],
    titel: [["erstegeige", "🎻", "Spielt die erste Geige"]],
  },
  episch: {
    klick: [["harfe", "👼", "Engelsharfe", ""], ["laser", "🔫", "Laser pew pew", ""]],
    hut: [["kopfhoerer", "🎧", "Kopfhörer", "", { alt: true }]],
    sticker: [["stradivari", "🎻", "Verstimmte Stradivari", "Ihr fehlt nur etwas Zuspruch."], ["plattenspieler", "💽", "Seltene Pressung", "Nur drei Kratzer, alle signiert."]],
    design: [["jazzclub", "🎷", "Jazzclub um Mitternacht", "Blauer Rauch, warmes Licht, niemand schaut auf die Uhr.", { farben: ["#6fa8ff", "#ffb35c"], nacht: true, flair: "glanz" }], ["disco", "🪩", "Discokugel", "Funkelt, bis die Nachbarn klopfen.", { farben: ["#ff6fd8", "#ffd84f"], nacht: true, flair: "punkte" }]],
    melodie: [["mondschein", "🌙", "Kleine Nachtmusik", "Aber bitte leise, das Protokoll schläft.", { noten: "G5:1.5 D5:0.5 G5:1.5 D5:0.5 | G5:0.7 D5:0.7 G5:0.7 B5:0.7 D6:2 | C6:1.5 A5:0.5 C6:1.5 A5:0.5 | C6:0.7 A5:0.7 F#5:0.7 A5:0.7 D5:2", tempo: 300, welle: "t" }]],
    zeiger: [["taktstock", "🎼", "Taktstock", "Links die Geigen, rechts die Klagen.", { farben: ["#3a3340", "#fff"], emoji: "🎵" }]],
  },
  legendaer: {
    klick: [["orchester", "🎻", "Orchester", ""]],
    sticker: [["goldeneplatte", "💿", "Goldene Schallplatte", "Für 500.000 verkaufte Ausreden."]],
    hals: [["mikro", "🎤", "Rockstar-Kette", "Mit Mini-Mikro. Es ist an. Es ist IMMER an.", { svg: '<path d="M30 97q30 20 60 0" fill="none" stroke="#8a93a8" stroke-width="4.5" stroke-dasharray="6 2.5" stroke-linecap="round"/><g transform="rotate(18 60 112)"><rect x="57" y="110" width="6" height="11" rx="2" fill="#34302b"/><circle cx="60" cy="107" r="5.5" fill="#c9d3e0" stroke="#5a6478" stroke-width="1.5"/><path d="M55.5 105h9M55 108.5h10M58 102v9M62 102v9" stroke="#5a6478" stroke-width=".9"/></g>' }]],
    melodie: [["ode", "🎆", "Ode an die Freude", "Alle Menschen werden Mandant*innen.", { noten: "E5 E5 F5 G5 G5 F5 E5 D5 | C5 C5 D5 E5 E5:1.5 D5:0.5 D5:2 | E5 E5 F5 G5 G5 F5 E5 D5 | C5 C5 D5 E5 D5:1.5 C5:0.5 C5:2", tempo: 260, welle: "z" }]],
    titel: [["dirigent", "🎼", "Dirigiert das Aktenorchester"]],
  },
  mythisch: {
    sticker: [["stille", "🤫", "Vollkommene Stille", "Wurde einmal im Großraumbüro gemessen. 1998."]],
    melodie: [["vivaldi", "🌷", "Vivaldis Frühling", "Klingt nach offenen Fenstern.", { noten: "C5 E5 E5 E5 D5:0.5 C5:0.5 G5:3 | G5:0.5 F5:0.5 E5 E5 E5 D5:0.5 C5:0.5 G5:3 | G5:0.5 F5:0.5 E5 F5:0.5 G5:0.5 F5 E5 D5:2", tempo: 300, welle: "z" }]],
  },
});

album({ id: "schatzkammer", name: "Schatzkammer", emoji: "👑", text: "Glänzt, klimpert und wird jährlich inventarisiert." }, {
  gewoehnlich: {
    sticker: [
      ["muenze", "🪙", "Glückspfennig", "Wer ihn findet, haftet nicht."],
      ["sparschwein", "🐷", "Sparschwein", "Hat eine Rechtsschutzversicherung gegen Hämmer.", { mit: "🪙", wo: "kopf" }],
      ["kassenbon", "🧾", "Kassenbon", "Umtausch nur mit ihm. Er ist verblasst."],
      ["geldbeutel", "👛", "Portemonnaie", "Voller Kundenkarten, leer an Geld."],
      ["schluesselbund", "🔑", "Schlüsselbund", "14 Schlüssel, zwei bekannte Schlösser."],
      ["glasperle", "📿", "Glasperlen", "Sehen von Weitem sehr teuer aus."],
      ["ehrenurkunde", "🎗️", "Teilnahmeurkunde", "Dabei sein war alles. Wirklich alles."],
    ],
    titel: [["kleingeld", "🪙", "Zahlt mit Kleingeld"], ["sparfuchs", "🦊", "Sparfuchs"]],
    klick: [["muenzwurf", "🪙", "Münzwurf", "Kopf: Freispruch. Zahl: Zahl.", { klang: [["t", 2100, 2100, 0, 0.05, 0.3], ["t", 2790, 2790, 0.045, 0.16, 0.32]] }]],
  },
  ungewoehnlich: {
    sticker: [
      ["ring", "💍", "Ring", "Einer, um sie zu knechten. Nein, falsches Verfahren."],
      ["medaille", "🏅", "Medaille", "Für besondere Verdienste um den Kaffeefilter."],
      ["geldkoffer", "💼", "Aktenkoffer", "Inhalt: ein belegtes Brot."],
      ["zylinder", "🎩", "Leerer Zylinder", "Der Hase ist schon raus. Er heißt Mochi."],
    ],
    effekt: [["muenzkonfetti", "🪙", "Centregen", "Bitte bücken lohnt sich.", { zeichen: ["●", "◉", "•"], farben: ["#d9905a", "#e8b06a", "#c97a45"] }]],
    himmel: [["geldscheine", "💶", "Geldregen", "Leider nur Spielgeld. Leider wirklich.", { zeichen: ["💶", "💵", "💶", "·"], farben: ["#7ee0c3"], gang: "fallen" }]],
    fell: [["kupfer", "🥉", "Kupfer-Mochi", "Bekommt mit den Jahren eine edle Patina.", { farben: ["#f0c3a0", "#b8734a"], innen: "#ffd9bf", muster: "ruecken", mf: "#dd9a6c" }]],
    titel: [["trinkgeld", "💶", "Gibt gutes Trinkgeld"]],
  },
  selten: {
    titel: [["boxfan", "📦", "Box-Fan"]],
    sticker: [["rubin", "♦️", "Rubin", "Rot vor Stolz."], ["goldbarren", "🧈", "Goldbarren", "Praktischer Türstopper.", { mit: "✨", wo: "oben" }], ["perlenschatz", "🦪", "Piratenbeute", "Fundbüro wurde informiert. Irgendwann.", { mit: "🏴‍☠️" }]],
    muster: [["juwelen", "💎", "Juwelentapete", "Einzeln eingeschlagen, notariell gezählt.", { k: 90, m: '<g stroke-linejoin="round"><path d="M12 20l8-9h16l8 9-16 19z" fill="A"/><path d="M12 20h32M20 11l8 9 8-9M28 20v19" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M54 64l6-7h13l6 7-12.5 15z" fill="B"/><path d="M54 64h25M60 57l6.5 7 6.5-7" fill="none" stroke="#fff" stroke-width="1.5"/></g>' }]],
    klick: [["tresor", "🔒", "Tresorschloss", "Klick … klick … klick … offen.", { klang: [["r", 1500, 900, 0, 0.025, 0.4], ["r", 1500, 900, 0.06, 0.025, 0.4], ["t", 150, 90, 0.12, 0.12, 0.7], ["r", 600, 300, 0.12, 0.08, 0.3]] }]],
    zeiger: [["edelstein", "💎", "Edelstein-Zeiger", "Lupenrein geklickt.", { farben: ["#5ec8f2", "#fff"], emoji: "💎" }]],
    spruch: [["adel", "🤴", "Königlicher Mochi", "Spricht von sich im Plural.", { sprueche: ["Wir sind amüsiert.", "Man reiche Uns ein Möhrchen!", "Wir haben geruht, heute aufzustehen.", "Verneigt euch! Tiefer. Danke, reicht.", "Das Volk möge Kekse essen.", "Unser Schloss hat WLAN in jedem Turm.", "Hofnarr! Wo ist der Hofnarr? … Ach, das bin auch ich.", "Hiermit ernennen Wir dich zu Unserem Lieblingsmenschen.", "Wir regieren von 9 bis 17 Uhr.", "Der Thron wackelt. Man rufe den Hausmeister!"] }]],
  },
  episch: {
    sticker: [["zepter", "⚜️", "Zepter", "Fernbedienung für Königreiche."], ["schatztruhe", "🧰", "Verschlossene Truhe", "Der Schlüssel liegt drin."]],
    hals: [["goldkette", "🥇", "Goldkette", "Schwerer als Mochi selbst.", { svg: '<path d="M26 96q34 26 68 0" fill="none" stroke="#c99a1c" stroke-width="7" stroke-linecap="round"/><path d="M26 96q34 26 68 0" fill="none" stroke="#ffe07a" stroke-width="4.5" stroke-dasharray="5 3" stroke-linecap="round"/><circle cx="60" cy="113" r="8.5" fill="#ffd36b" stroke="#c99a1c" stroke-width="1.8"/><text x="60" y="118" font-size="13" font-weight="800" font-family="sans-serif" text-anchor="middle" fill="#8a6500">M</text>' }]],
    design: [["rubin", "♦️", "Rubinrot", "Drei Farbtöne über „angemessen“.", { farben: ["#ff6b81", "#ffb86b"], flair: "glanz" }], ["smaragd", "💚", "Smaragd", "Edel wie das Billardzimmer der Seniorpartner.", { farben: ["#4fcf8f", "#e6c65c"], flair: "karo" }]],
    himmel: [["edelsteine", "💎", "Funkelnde Juwelen", "Bitte nicht einstecken.", { zeichen: ["◆", "💎", "✦", "◇"], farben: ["#5ec8f2", "#ff6b81", "#4fcf8f", "#c3a6ff"], gang: "funkeln" }]],
  },
  legendaer: {
    sticker: [["krone", "👑", "Krone", "Drückt ein bisschen über den Ohren."], ["pokal", "🏆", "Pokal", "Erster Platz im Zweitlesen."]],
    effekt: [["muenzen", "🪙", "Goldregen", "", { zeichen: ["🪙", "✦", "★"], farben: ["#ffd36b", "#ffb703", "#fff3b0"], extra: 3 }]],
    design: [["gold", "🥇", "Goldrausch", "", { farben: ["#ffd36b", "#ffb37a"], alt: true }]],
    hut: [["krone", "👑", "Krone", "", { alt: true }], ["zylinder", "🎩", "Nigels Zylinder", "Nur geliehen. Nigel zählt nach.", { alt: true }]],
    fell: [["gold", "✨", "Gold-Mochi", "", { farben: ["#ffe7a0", "#e0b000"], innen: "#ffc56b", alt: true }]],
    titel: [["baron", "🎩", "Box-Baron*in"]],
  },
  mythisch: {
    titel: [["legende", "🌟", "Legende von Wiwang"]],
    sticker: [["steindereisen", "🧪", "Stein der Weisen", "Verwandelt Blei in Papierkram.", { mit: "🪨" }]],
    zeiger: [["zepter", "👑", "Zepter-Zeiger", "Jeder Klick ein königlicher Erlass.", { farben: ["#ffd36b", "#7a4b00"], emoji: "👑" }]],
  },
});

album({ id: "wetter", name: "Wetterküche", emoji: "⛅", text: "Vorhersage: wechselhaft mit Aussicht auf Akten." }, {
  gewoehnlich: {
    sticker: [
      ["wolke", "☁️", "Wölkchen", "Sieht aus wie ein Hase. Oder wie ein Paragraf."],
      ["regenschirm", "☂️", "Regenschirm", "Bleibt zuverlässig im Bus liegen."],
      ["tropfen", "💧", "Regentropfen", "Einer von sehr, sehr vielen."],
      ["wind", "🌬️", "Windstoß", "Hat gerade 40 lose Blätter neu sortiert."],
      ["schneeflocke", "❄️", "Schneeflocke", "Ein Einzelfall. Wie alle anderen."],
      ["gummistiefel", "👢", "Gummistiefel", "Beide links. Trotzdem glücklich in Pfützen."],
      ["thermometer", "🌡️", "Thermometer", "Im Büro: 17 oder 31 Grad. Nie dazwischen."],
      ["handschuh", "🧤", "Handschuh", "Sucht seinen Partner. Seriös."],
    ],
    titel: [["schirm", "☂️", "Hat den Schirm vergessen"], ["wetterfest", "🌧️", "Wetterfest"]],
    klick: [["tropfen", "💧", "Tropfen", "Plitsch.", { klang: [["s", 900, 1900, 0, 0.05, 0.4], ["s", 1500, 2600, 0.06, 0.03, 0.12]] }]],
    himmel: [["schaefchen", "☁️", "Schäfchenwolken", "Zähl sie. Gute Nacht.", { zeichen: ["☁️", "☁", "☁️"], farben: ["#cfe3f7", "#e6eefc"], gang: "ziehen" }]],
  },
  ungewoehnlich: {
    sticker: [
      ["gewitter", "⛈️", "Gewitterwolke", "Grollt seit der letzten Besprechung."],
      ["schneekerl", "☃️", "Schneemann", "Fordert Klimaschutz. Aus Eigeninteresse."],
      ["regenbogenstueck", "🌈", "Stück Regenbogen", "Am anderen Ende steht ein Topf voller Akten."],
      ["sonnenbrille", "😎", "Sonnenbrille", "Macht jede Aussage 30 Prozent cooler."],
      ["tornado", "🌪️", "Wirbelsturm", "War im Archiv. Es ist jetzt ordentlicher."],
    ],
    fell: [["wolke", "☁️", "Wölkchen-Mochi", "Kann sich nicht entscheiden, ob es regnet.", { farben: ["#f4f8ff", "#a9c4e6"], muster: "tropfen", mf: "#a9d0f5" }]],
    himmel: [["regen", "🌧️", "Landregen", "Gemütlich, solange man drinnen sitzt.", { zeichen: ["💧", "|", "·", "|"], farben: ["#8fb8e6", "#b9d4f0"], gang: "fallen" }]],
    klick: [["donner", "⛈️", "Donnergrollen", "Eins … zwei … drei … Grrrrumm.", { klang: [["r", 240, 90, 0, 0.4, 0.9], ["z", 70, 42, 0.03, 0.34, 0.7, 10, 13]] }]],
    titel: [["wetterfrosch", "🐸", "Wetterfrosch vom Dienst"]],
  },
  selten: {
    effekt: [["schnee", "❄️", "Schneegestöber", "", { zeichen: ["❄", "❅", "❆"], farben: ["#9cc7ff", "#bfe3ff", "#c4aeff"] }]],
    freund: [["frosti", "🐧", "Frosti der Pinguin", "Watschelt ab und zu durchs Bild."]],
    sticker: [["eiskristall", "🧊", "Eiskristall", "Bitte nicht anfassen, nicht anhauchen, nicht anschauen.", { mit: "❄️", wo: "vorn" }], ["fata", "🏜️", "Fata Morgana", "Sah aus wie ein freier Freitag."]],
    hut: [["regenwolke", "🌧️", "Persönliche Regenwolke", "Folgt Mochi überallhin. Aus Zuneigung.", { svg: '<path d="M36 38q-13-1-11-12 3-9 14-6 4-13 19-12 13 0 17 10 13-4 17 7 1 12-12 13z" fill="#dfe8f5" stroke="#8fa8c9" stroke-width="1.8" stroke-linejoin="round"/><path d="M34 24q6-8 14-3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g stroke="#5ec8f2" stroke-width="3" stroke-linecap="round"><path d="M38 43l-2 6M50 43l-2 7M62 43l-2 6M74 43l-2 7M86 43l-2 6"/></g><circle cx="51" cy="27" r="1.8" fill="#4a5a78"/><circle cx="67" cy="27" r="1.8" fill="#4a5a78"/><path d="M56 32q3-2 6 0" fill="none" stroke="#4a5a78" stroke-width="1.6" stroke-linecap="round"/>' }]],
    design: [["nieselregen", "🌧️", "Nieselregen", "Der Hamburger unter den Designs.", { farben: ["#9db7d4", "#b9c0d6"], flair: "streifen" }]],
    muster: [["schneeflocken", "❄️", "Norwegerpulli", "Von Oma. Mit Rentier hintenrum.", { k: 80, m: '<g fill="none" stroke-linecap="round" stroke-width="2.4"><path d="M20 6v28M8 13l24 14M32 13L8 27" stroke="A"/><path d="M60 46v28M48 53l24 14M72 53L48 67" stroke="B"/></g><g fill="B"><rect x="54" y="12" width="5" height="5"/><rect x="61" y="12" width="5" height="5"/><rect x="57.5" y="18" width="5" height="5"/></g><g fill="A"><rect x="14" y="54" width="5" height="5"/><rect x="21" y="54" width="5" height="5"/><rect x="17.5" y="60" width="5" height="5"/></g>' }]],
    titel: [["schoenwetter", "🌤️", "Schönwetter-Jurist*in"]],
  },
  episch: {
    design: [["vaporwave", "🌴", "Vaporwave", "", { farben: ["#ff71ce", "#01cdfe"], alt: true, nacht: true }], ["gewitterfront", "⛈️", "Gewitterfront", "Dunkel, elektrisch, kurz vor der Entladung.", { farben: ["#8fa8ff", "#ffe45c"], nacht: true, flair: "neon" }]],
    sticker: [["blitzglas", "⚡", "Blitz im Glas", "Lädt jedes Handy. Genau einmal."], ["vulkan", "🌋", "Hausvulkan", "Steht im Mietvertrag unter „Fußbodenheizung“."]],
    hals: [["winterschal", "🧣", "Kuschelschal", "Riecht nach Zimt und Kaminfeuer.", { svg: '<path d="M22 94q38 24 76 0l2 9q-40 26-80 0z" fill="#ff5c7a" stroke="#c93a56" stroke-width="1.6"/><g stroke="#fff" stroke-width="3.4"><path d="M32 100l-2 8M46 106l-1 8M60 108v8M74 106l1 8M88 100l2 8"/></g><path d="M80 106l13-1 5 16-14 3z" fill="#ff5c7a" stroke="#c93a56" stroke-width="1.6"/><path d="M83 112l12-1.5" stroke="#fff" stroke-width="3"/>' }]],
    spruch: [["wetter", "📺", "Wetterfrosch-Mochi", "Quak. Heiter bis flauschig.", { sprueche: ["Heute heiter bis flauschig. ☀️", "Aus Richtung Küche zieht Kaffeeduft auf.", "Im Archiv örtlich Staub.", "Tief „Montag“ verlagert sich nach Dienstag.", "Gefühlte Temperatur: Kuscheldecke.", "Die Regenwahrscheinlichkeit beträgt vielleicht.", "Morgen Nebel in den Köpfen, ab Mittag Auflockerung.", "Sturmwarnung am Kopierer!", "Und nun zum Möhrchenwetter: ausgezeichnet.", "Zurück ins Studio! … Es gibt kein Studio."] }]],
  },
  legendaer: {
    himmel: [["blitze", "⚡", "Sommergewitter", "Aus sicherer Entfernung sehr romantisch.", { zeichen: ["⚡", "✦", "⚡", "·"], farben: ["#ffe45c", "#c3d0ff"], gang: "funkeln" }]],
    sticker: [["perfekterschnee", "🏔️", "Unberührter Neuschnee", "Nicht. Drauf. Treten."]],
    fell: [["blitz", "⚡", "Blitz-Mochi", "Beim Streicheln knistert es.", { farben: ["#fff6c9", "#e0b51a"], innen: "#ffe08a", muster: "blitze", mf: "#ffb703" }]],
    titel: [["sturm", "🌪️", "Sturm im Wasserglas"]],
  },
  mythisch: {
    design: [["regenbogen", "🌈", "Regenbogen", "", { farben: ["#ff8cc6", "#8b7cf6"], alt: true }]],
    fell: [["regenbogen", "🦄", "Regenbogen-Mochi", "", { farben: ["#ffd6ec", "#ff8cc6"], muster: "regenbogen", mf: "#ff8cc6", alt: true }]],
    effekt: [["regenbogen", "🌈", "Regenbogenspur", "", { zeichen: ["★", "♥", "✦", "●"], farben: ["#ff3d6e", "#ff9f43", "#ffd93d", "#3ddc97", "#3d9dff", "#a35cff"], extra: 4 }]],
  },
});

album({ id: "festsaal", name: "Festsaal", emoji: "🎉", text: "Anlass: egal. Kuchen: vorhanden." }, {
  gewoehnlich: {
    sticker: [
      ["luftschlange", "🎊", "Luftschlange", "Hängt noch von der letzten Feier. 2017."],
      ["einladung", "💌", "Einladung", "„Um Antwort wird gebeten.“ Niemand hat geantwortet."],
      ["glaeser", "🥂", "Anstoßen", "Auf uns! Und auf die Haftpflicht."],
      ["partytroete", "🎺", "Partytröte", "Rollt sich aus, trötet, rollt sich ein. Ein Leben.", { mit: "🎉" }],
      ["schleife", "🎀", "Geschenkschleife", "Kräuselt sich mit der Schere. Meistens."],
      ["limo", "🥤", "Limo mit Schirmchen", "Das Schirmchen wird aufgehoben. Für später."],
      ["wunderkerze", "🎇", "Wunderkerze", "90 Sekunden pures Staunen."],
    ],
    titel: [["partylaune", "🥳", "In Partylaune"], ["buffet", "🍽️", "Steht am Buffet"]],
    klick: [["troete", "📯", "Tröööt", "Muss sein.", { klang: [["z", 392, 440, 0, 0.16, 0.5, 14, 40], ["q", 392, 440, 0, 0.14, 0.25]] }]],
    effekt: [["konfetti", "🎊", "Konfetti", "Findet man noch beim Auszug.", { zeichen: ["▪", "●", "▲", "▬"], farben: ["#ff3d9a", "#ffd36b", "#3ddc97", "#3d9dff", "#a35cff"] }]],
  },
  ungewoehnlich: {
    sticker: [
      ["geschenk", "🎁", "Geschenk", "Es sind Socken. Es sind immer Socken.", { mit: "🧦" }],
      ["tanzen", "🕺", "Tanzfläche", "Niemand schaut. Alle schauen."],
      ["blumenstrauss", "💐", "Blumenstrauß", "Von der Tankstelle, aber mit Liebe."],
      ["pinata", "🪅", "Piñata", "Hat sich das anders vorgestellt."],
    ],
    fell: [["konfetti", "🎊", "Konfetti-Mochi", "War mittendrin, statt nur dabei.", { farben: ["#ffffff", "#ff9acb"], muster: "streusel", mf: "#ff3d9a" }]],
    himmel: [["konfettiregen", "🎊", "Konfettiregen", "Der Hausmeister weint leise.", { zeichen: ["▪", "●", "▲", "◆", "▬"], farben: ["#ff8cc6", "#ffd36b", "#7ee0c3", "#9cc7ff", "#c3a6ff"], gang: "fallen" }]],
    muster: [["wimpelkette", "🎏", "Wimpelkette", "Handgenäht in einer sehr langen Sitzung.", { k: 120, h: 70, m: '<path d="M0 12q30 16 60 0t60 0" fill="none" stroke="B" stroke-width="2.4"/><path d="M8 15l14 4-9 15zM36 19l15-3-5 17zM68 9l14-3-4 17zM96 3l14 5-10 14z" fill="A"/>' }]],
    titel: [["tanzbaer", "🕺", "Tanzbär*in"]],
  },
  selten: {
    sticker: [["champagnerturm", "🍾", "Sektpyramide", "Bitte ab jetzt nicht mehr atmen.", { mit: "🥂" }], ["maskenball", "🎭", "Maskenball", "Alle haben Nigel sofort erkannt.", { mit: "🎩", wo: "kopf" }]],
    hut: [["partyhuetchen", "🥳", "Partyhütchen", "Das Gummiband zwickt. Gehört dazu.", { svg: '<path d="M44 53L62 10l15 43q-16-7-33 0z" fill="#ff8cc6" stroke="#d6458f" stroke-width="1.7" stroke-linejoin="round"/><g fill="#fff"><circle cx="58" cy="30" r="2.6"/><circle cx="66" cy="40" r="2.6"/><circle cx="54" cy="44" r="2.6"/><circle cx="63" cy="22" r="2"/></g><g stroke="#ffd36b" stroke-width="3" stroke-linecap="round"><path d="M62 11l-7-7M62 11l1-10M62 11l8-6"/></g>' }]],
    melodie: [["walzer", "💃", "Donauwalzer", "Eins zwei drei, eins zwei drei, Verzeihung, Ihr Fuß.", { noten: "C5 C5 E5 G5 G5:2 G5 G5:2 E5 E5:2 | C5 C5 E5 G5 G5:2 G5 G5:2 F5 F5:2 | B4 B4 D5 A5 A5:2 A5 A5:2 F5 F5:2", tempo: 300, welle: "t" }]],
    design: [["wunderkerze", "🎇", "Silvesterabend", "Knistert leise an den Rändern.", { farben: ["#ffcf5c", "#8f9bff"], nacht: true, flair: "sterne" }]],
    zeiger: [["wunderkerze", "🎇", "Wunderkerzen-Zeiger", "Bitte vom Körper weghalten.", { farben: ["#ffd36b", "#5a3d00"], emoji: "🎇" }]],
    titel: [["letztegast", "🌅", "Geht immer als Letzte*r"]],
  },
  episch: {
    effekt: [["feuerwerk", "🎆", "Feuerwerk", "", { zeichen: ["✷", "✸", "✺", "✹", "✦"], farben: ["#ff3d9a", "#ffd36b", "#7ee0c3", "#6ec6ff", "#b69cff"], extra: 6 }]],
    sticker: [["feuerwerk", "🎆", "Großes Feuerwerk", "Der Hund ist unterm Bett. Das Bett auch."], ["eistorte", "🍨", "Eistorte mit Fontäne", "Das Licht geht aus, alle machen „Oooh“.", { mit: "🎆", wo: "kopf" }]],
    hals: [["lametta", "🎊", "Lametta-Boa", "Früher war mehr davon.", { svg: '<path d="M22 96q38 26 76 0" fill="none" stroke="#ff5cb8" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 2.6"/><path d="M22 96q38 26 76 0" fill="none" stroke="#ff9ad6" stroke-width="7" stroke-linecap="round" stroke-dasharray="1.5 3"/><path d="M92 98q8 8 4 20" fill="none" stroke="#ff5cb8" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 2.6"/>' }]],
    klick: [["korken", "🍾", "Korkenknall", "PLOPP! Sssschhhh …", { klang: [["s", 240, 900, 0, 0.06, 0.8], ["r", 900, 400, 0, 0.05, 0.5], ["r", 6400, 3600, 0.07, 0.32, 0.14]] }]],
    spruch: [["party", "🎉", "Party-Mochi", "Hat Konfetti in den Ohren.", { sprueche: ["PARTYYY! 🎉", "Wer hat Lust auf Polonaise?!", "Ich hab Konfetti an Stellen, die gibt es gar nicht.", "Noch ein Lied! Nur noch eins!", "Darf ich bitten? 💃", "Die Torte und ich, wir haben uns verabredet.", "Reise nach Jerusalem, und ich nehme deinen Stuhl.", "Psst … gleich kommt die Überraschung!", "Heute wird nur gefeiert. Akten morgen.", "Auf dich! 🥂"] }]],
  },
  legendaer: {
    sticker: [["roterteppich", "🎬", "Roter Teppich", "Nur echt mit Stolperfalte."]],
    himmel: [["laternen", "🏮", "Himmelslaternen", "Jede trägt einen Wunsch nach oben.", { zeichen: ["🏮", "✦", "🏮", "·"], farben: ["#ffb35c", "#ffd36b"], gang: "steigen" }]],
    hut: [["feuerwerkshut", "🎆", "Zylinder mit Feuerwerk", "Einmal nicken und es ist Neujahr.", { svg: '<g stroke-width="2.8" stroke-linecap="round" fill="none"><path d="M60 22V6M60 20L48 8M60 20l12-12M60 24L42 18M60 24l18-6" stroke="#ffd36b"/></g><g fill="#ff5cb8"><circle cx="60" cy="4" r="2.4"/><circle cx="41" cy="17" r="2.2"/><circle cx="79" cy="17" r="2.2"/></g><g fill="#5ec8f2"><circle cx="47" cy="7" r="2.2"/><circle cx="73" cy="7" r="2.2"/></g><rect x="42" y="25" width="36" height="25" rx="3" fill="#5b3fae" stroke="#3d2880" stroke-width="1.5"/><rect x="42" y="41" width="36" height="6" fill="#ffd36b"/><path d="M50 31l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5zM70 31l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5z" fill="#ffd36b"/><rect x="31" y="48" width="58" height="6.5" rx="3.2" fill="#4a3296" stroke="#3d2880" stroke-width="1.3"/>' }]],
    titel: [["seele", "🎉", "Die Seele jeder Feier"]],
  },
  mythisch: {
    sticker: [["mitternachtstanz", "💃", "Der letzte Tanz", "Die Band packt ein. Ihr tanzt weiter."]],
    klick: [["applaus", "👏", "Stehende Ovationen", "Für dich. Für diesen Klick.", { klang: [["r", 2100, 1500, 0, 0.07, 0.4], ["r", 1900, 1300, 0.05, 0.07, 0.4], ["r", 2300, 1600, 0.1, 0.08, 0.4], ["r", 2000, 1400, 0.16, 0.1, 0.35], ["r", 2200, 1200, 0.24, 0.16, 0.25], ["t", 1046, 1318, 0.05, 0.2, 0.1]] }]],
  },
});
