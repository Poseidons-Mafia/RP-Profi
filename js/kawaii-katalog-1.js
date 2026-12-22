// =============================================================
//  Wiwang Law – Glücksboxen-Katalog, Teil 1
//  Naschwerk · Nigels Küche · Zaubergarten · Streichelzoo
//  Schreibweise: [kennung, emoji, name, text, extra] – siehe js/kawaii-katalog.js
//  extra: design {farben, flair, nacht} · muster {k, m} · himmel {zeichen, farben, gang} · zeiger {farben, emoji}
//         effekt {zeichen, farben, extra} · fell {farben, innen, muster, mf} · hut/hals {svg} · spruch {sprueche}
//         klick {klang} · melodie {noten, tempo, welle}
// =============================================================

stuecke("glitzer", "", "gewoehnlich", [["50", "✦", "Handvoll Glitzer", "", { wert: 50 }], ["35", "🪙", "Kleingeld aus der Sofaritze", "", { wert: 35 }]]);
stuecke("glitzer", "", "ungewoehnlich", [["120", "👛", "Glitzerbeutel", "", { wert: 120 }], ["150", "🧾", "Steuererstattung", "", { wert: 150 }]]);
stuecke("glitzer", "", "selten", [["300", "💰", "Glitzerschatz", "", { wert: 300 }], ["333", "🎰", "Schnapszahl", "", { wert: 333 }]]);
stuecke("glitzer", "", "episch", [["700", "💎", "Glitzertruhe", "", { wert: 700 }], ["800", "💼", "Aktenkoffer voller Glitzer", "", { wert: 800 }]]);
stuecke("glitzer", "", "legendaer", [["2000", "🏔️", "Glitzerberg", "", { wert: 2000 }], ["2500", "🏦", "Bankirrtum zu deinen Gunsten", "", { wert: 2500 }]]);
stuecke("glitzer", "", "mythisch", [["10000", "🌠", "Glitzer-Jackpot", "", { wert: 10000 }]]);

album({ id: "naschwerk", name: "Naschwerk", emoji: "🍰", text: "Alles, was klebt, knuspert oder schmilzt." }, {
  gewoehnlich: {
    sticker: [
      ["erdbeere", "🍓", "Erdbeere", "Botanisch eine Nuss. Klagt seit Jahren auf Anerkennung als Beere."],
      ["dango", "🍡", "Dango", "Drei Freunde am Spieß. Unzertrennlich."],
      ["cupcake", "🧁", "Cupcake", "Klein, süß und zu 40 Prozent Haube."],
      ["bonbon", "🍬", "Bonbon", "Knistert verräterisch in jeder Verhandlung."],
      ["keks", "🍪", "Keks", "Dieser Keks verfolgt dich nicht. Anders als die auf Websites."],
      ["lolli", "🍭", "Lolli", "Hypnotisiert Zeugen zuverlässig."],
      ["pudding", "🍮", "Pudding", "Wackelt bei Fangfragen."],
      ["popcorn", "🍿", "Popcorn", "Für Verhandlungen mit Publikum."],
      ["honig", "🍯", "Honigtopf", "Beweisstück A im Fall Bär gegen Bienenstock."],
      ["marshmallow", "☁️", "Marshmallow", "Verträgt keine Kritik und kein Lagerfeuer.", { mit: "🔥" }],
    ],
    titel: [["glueckskeks", "🥠", "Glückskeks"], ["naschkatze", "😋", "Naschkatze", "Hat alles probiert, streitet alles ab."]],
    klick: [["knusper", "🍪", "Knuspern", "Klingt nach Keks im Homeoffice.", { klang: [["r", 3200, 1400, 0, 0.05, 0.4], ["r", 2600, 1200, 0.05, 0.05, 0.3]] }]],
  },
  ungewoehnlich: {
    sticker: [
      ["donut", "🍩", "Donut", "Das Loch ist der kalorienfreie Teil."],
      ["softeis", "🍦", "Softeis", "Lebenserwartung im August: vier Minuten."],
      ["waffel", "🧇", "Waffel", "Jedes Kästchen ein eigenes Sirup-Grundstück."],
      ["pfannkuchen", "🥞", "Pfannkuchenstapel", "Höher als der Aktenstapel. Knapp."],
      ["tortenstueck", "🍰", "Tortenstück", "Das letzte. Der Streit darum wird gerade verhandelt."],
      ["schokolade", "🍫", "Schokolade", "Ersetzt nachweislich jede Mittagspause."],
    ],
    fell: [["schoko", "🍫", "Schoko-Mochi", "Schmilzt bei Komplimenten.", { farben: ["#e8c4a8", "#c79a7a"], innen: "#f7b8c8", alt: true }]],
    titel: [["kruemel", "🍪", "Krümelbeauftragte*r"]],
    effekt: [["streusel", "🍭", "Zuckerstreusel", "Kleben überall. Wirklich überall.", { zeichen: ["•", "▪", "●", "▪"], farben: ["#ff6fb0", "#ffd36b", "#7ee0c3", "#9cc7ff", "#b69cff"] }]],
    himmel: [["bonbonregen", "🍬", "Bonbonregen", "Regenschirm umdrehen und sammeln.", { zeichen: ["🍬", "🍭", "✦", "🍬"], farben: ["#ff8cc6"], gang: "fallen" }]],
  },
  selten: {
    sticker: [
      ["geburtstagstorte", "🎂", "Geburtstagstorte", "Irgendwer hat immer Geburtstag. Notfalls die Büropflanze."],
      ["eisbecher", "🍨", "Eisbecher", "Drei Kugeln, keine Reue."],
      ["mondkuchen", "🥮", "Mondkuchen", "Einmal im Jahr perfekt. Den Rest des Jahres auch."],
    ],
    design: [["pfirsich", "🍑", "Pfirsich", "", { farben: ["#ffb38a", "#ff8fa3"], alt: true }], ["karamell", "🍮", "Karamell", "Warm, golden und ein bisschen klebrig.", { farben: ["#e8a455", "#ffd9a0"], flair: "glanz" }]],
    hut: [["cupcake", "🧁", "Cupcake-Hut", "Bitte nicht anlecken.", { svg: '<path d="M42 52l5-13h26l5 13z" fill="#ffb38a" stroke="#d98a5f" stroke-width="1.5"/><path d="M50 40l-2 11M57 40l-1 11M64 40l1 11M70 40l2 11" stroke="#d98a5f" stroke-width="1.4"/><path d="M41 40q-3-9 7-11 0-9 10-9 3-7 8-1 8 1 8 9 9 2 5 12z" fill="#ffd6ea" stroke="#ff9acb" stroke-width="1.6"/><circle cx="61" cy="15" r="5" fill="#ff4f6d" stroke="#fff" stroke-width="1.2"/><path d="M61 10q2-6 7-6" fill="none" stroke="#5cbf6a" stroke-width="1.8" stroke-linecap="round"/><g stroke-width="2.4" stroke-linecap="round"><path d="M50 32l2 2" stroke="#9cc7ff"/><path d="M60 27l3 1" stroke="#ffd36b"/><path d="M69 33l-2 2" stroke="#7ee0c3"/></g>' }]],
    muster: [["streusel", "🍩", "Streuselglasur", "Sieht aus wie ein Donut von ganz nah.", { k: 90, m: '<g stroke-width="5" stroke-linecap="round" fill="none"><path d="M14 18l9 5" stroke="A"/><path d="M52 12l-3 9" stroke="B"/><path d="M74 34l9 2" stroke="A"/><path d="M30 46l2 9" stroke="B"/><path d="M60 58l8-5" stroke="A"/><path d="M12 72l8-4" stroke="B"/><path d="M44 78l9 3" stroke="A"/><path d="M80 74l-3 8" stroke="B"/></g>' }]],
    titel: [["zuckerschock", "🍭", "Zuckerschock auf zwei Beinen"]],
    melodie: [["eiswagen", "🍦", "Eiswagen", "Alle rennen los. Auch die Richterin.", { noten: "A4 C5:2 D5 E5:1.5 F5:0.5 E5 D5:2", tempo: 340, welle: "t" }]],
  },
  episch: {
    sticker: [["zuckerwatte", "🍥", "Zuckerwatte-Wirbel", "Hält zwei Bissen oder einen Windstoß lang."], ["bubbletea", "🧋", "Bubble Tea", "Mit extra Perlen und extra Strohhalm-Drama."]],
    design: [["erdbeermilch", "🍓", "Erdbeermilch", "", { farben: ["#ff9ab5", "#ffd0a8"], alt: true }], ["zuckerwatte", "🍭", "Zuckerwatte", "Rosa-blaue Streifen wie auf dem Rummel.", { farben: ["#ff9fd0", "#8fd3ff"], flair: "streifen" }]],
    hals: [["bonbonkette", "🍬", "Bonbonkette", "Zum Knabbern in langen Sitzungen.", { svg: '<path d="M26 100q34 24 68 0" fill="none" stroke="#fff" stroke-width="2"/><g stroke="#fff" stroke-width="1.2"><circle cx="32" cy="104" r="4.4" fill="#ff8cc6"/><circle cx="41" cy="108.5" r="4.4" fill="#ffd36b"/><circle cx="50.5" cy="111" r="4.4" fill="#7ee0c3"/><circle cx="60" cy="112" r="4.6" fill="#ff6fb0"/><circle cx="69.5" cy="111" r="4.4" fill="#9cc7ff"/><circle cx="79" cy="108.5" r="4.4" fill="#b69cff"/><circle cx="88" cy="104" r="4.4" fill="#ffb38a"/></g>' }]],
    zeiger: [["zuckerstange", "🍭", "Lolli-Zeiger", "Klebt nicht. Versprochen.", { farben: ["#ff6fb0", "#fff"], emoji: "🍭" }]],
  },
  legendaer: {
    sticker: [["hochzeitstorte", "🎂", "Siebenstöckige Torte", "Statik geprüft, Genehmigung liegt vor.", { mit: "💍", wo: "kopf" }]],
    hut: [["torte", "🎂", "Tortenkrone", "Mit echten Kerzen. Bitte nicht nicken.", { svg: '<rect x="36" y="40" width="48" height="12" rx="4" fill="#fff" stroke="#ff9acb" stroke-width="1.6"/><path d="M36 44q4 5 8 0t8 0 8 0 8 0 8 0 8 0" fill="none" stroke="#ff8cc6" stroke-width="3"/><rect x="43" y="28" width="34" height="13" rx="4" fill="#ffe3f1" stroke="#ff9acb" stroke-width="1.6"/><path d="M43 32q4 4 8.5 0t8.5 0 8.5 0 8.5 0" fill="none" stroke="#b69cff" stroke-width="2.6"/><g stroke="#fff" stroke-width=".8"><rect x="49" y="16" width="4" height="12" fill="#9cc7ff"/><rect x="58" y="13" width="4" height="15" fill="#ffd36b"/><rect x="67" y="16" width="4" height="12" fill="#7ee0c3"/></g><g fill="#ff9f43"><path d="M51 8q4 4 0 7-4-3 0-7z"/><path d="M60 5q4 4 0 7-4-3 0-7z"/><path d="M69 8q4 4 0 7-4-3 0-7z"/></g>' }]],
    himmel: [["konditorei", "🧁", "Schwebende Konditorei", "Schwerkraft ist auch nur eine Empfehlung.", { zeichen: ["🧁", "🍰", "🍩", "🍪", "🍓", "✦"], farben: ["#ff8cc6"], gang: "steigen" }]],
    titel: [["zuckerbaron", "🍰", "Zuckerbaron*in"]],
  },
  mythisch: {
    design: [["schlaraffenland", "🍰", "Schlaraffenland", "Hier wächst der Kuchen an den Wänden.", { farben: ["#ff7eb6", "#ffc861"], flair: "verlauf" }]],
    fell: [["einhorneis", "🍨", "Einhorneis-Mochi", "Schmeckt nach Vanille und Magie.", { farben: ["#ffe6f4", "#ff9ed2"], innen: "#b9f0e2", muster: "streusel", mf: "#9b6bff" }]],
  },
});

album({ id: "kueche", name: "Nigels Küche", emoji: "🍜", text: "Warmes, Deftiges und sehr viel Tee." }, {
  gewoehnlich: {
    sticker: [
      ["onigiri", "🍙", "Onigiri", "Dreieckig, praktisch, gut."],
      ["tee", "🫖", "Teekanne", "Nigels Antwort auf jede Lebenslage."],
      ["toast", "🍞", "Toastbrot", "Landet immer auf der Butterseite. Auch rechtlich."],
      ["ei", "🍳", "Spiegelei", "Sieht dich an."],
      ["pommes", "🍟", "Pommes", "Es fehlen drei. Der Verdacht fällt auf Tofu."],
      ["reis", "🍚", "Schale Reis", "Ein Korn für jede offene Frist."],
      ["suppe", "🍲", "Eintopf", "Alles, was im Kühlschrank Bewährung hatte."],
      ["salz", "🧂", "Salzstreuer", "Für Aussagen, die man mit Vorsicht genießen sollte."],
      ["maiskolben", "🌽", "Maiskolben", "Steht Rede und Antwort. Kolbenweise."],
      ["sandwich", "🥪", "Pausenbrot", "Stand drei Tage im Kühlschrank. Name war drauf."],
    ],
    titel: [["teetrinker", "🍵", "Teetrinker*in"], ["resteesser", "🥡", "Reste-Verwerter*in"]],
    klick: [["loeffel", "🥄", "Löffelklirren", "Einmal umrühren bitte.", { klang: [["t", 3100, 2900, 0, 0.12, 0.25], ["t", 4200, 4100, 0.01, 0.08, 0.1]] }]],
  },
  ungewoehnlich: {
    sticker: [
      ["ramen", "🍜", "Ramen", "Schlürfen gilt als Einverständnis."],
      ["sushi", "🍣", "Sushi", "Fährt im Kreis, bis es jemand mitnimmt."],
      ["pizza", "🍕", "Pizzastück", "Kalt am Morgen: gesetzlich anerkanntes Frühstück."],
      ["burger", "🍔", "Burger", "Hält besser zusammen als manche Alibis."],
      ["kaffee", "☕", "Kaffee", "Der wahre Seniorpartner."],
      ["breze", "🥨", "Breze", "Verdreht wie die letzte Zeugenaussage."],
    ],
    fell: [["toast", "🍞", "Toast-Mochi", "Außen knusprig, innen weich.", { farben: ["#ffe9c4", "#d9a05b"], innen: "#ffd18a" }]],
    titel: [["kaffee", "☕", "Läuft nur mit Kaffee"]],
    himmel: [["dampf", "♨️", "Teedampf", "Beschlägt garantiert keine Brille.", { zeichen: ["~", "≈", "∿", "☕"], farben: ["#c9a27a", "#e6d3b8", "#a8c98f"], gang: "steigen" }]],
    effekt: [["reiskoerner", "🍚", "Reisregen", "Wie auf einer Hochzeit, nur jeden Klick.", { zeichen: ["❜", "'", "❛", "•"], farben: ["#fff7e0", "#f2dfb5", "#ffd36b"] }]],
  },
  selten: {
    sticker: [
      ["bento", "🍱", "Bento", "Jedes Fach mit eigener Zuständigkeit."],
      ["fondue", "🫕", "Fondue", "Wer sein Brot verliert, verliert den Prozess."],
      ["chili", "🌶️", "Chili", "Mildernde Umstände: keine."],
    ],
    hut: [["kochmuetze", "👨‍🍳", "Kochmütze", "Heute gibt es Möhrchen an Möhrchen.", { svg: '<path d="M43 51V36q-12-2-9-13 4-9 14-5 4-10 13-8 9-3 13 7 11-2 12 8 0 9-9 11v15z" fill="#fff" stroke="#d9d0e0" stroke-width="1.8" stroke-linejoin="round"/><path d="M43 44h34" stroke="#d9d0e0" stroke-width="1.6"/><path d="M52 34v7M60 32v9M68 34v7" stroke="#ece6f0" stroke-width="2" stroke-linecap="round"/>' }]],
    design: [["sojasauce", "🍣", "Sushi-Bar", "Lachsrosa auf Algendunkel.", { farben: ["#ff9478", "#5fb58c"], flair: "wellen" }]],
    muster: [["reiskorn", "🍚", "Reiskörner", "2.418 Stück. Nigel hat gezählt.", { k: 80, m: '<g fill="A"><ellipse cx="16" cy="18" rx="3" ry="7" transform="rotate(30 16 18)"/><ellipse cx="54" cy="58" rx="3" ry="7" transform="rotate(-20 54 58)"/><ellipse cx="70" cy="22" rx="3" ry="7" transform="rotate(70 70 22)"/></g><g fill="B"><ellipse cx="40" cy="30" rx="3" ry="7" transform="rotate(-50 40 30)"/><ellipse cx="20" cy="64" rx="3" ry="7" transform="rotate(80 20 64)"/></g>' }]],
    melodie: [["teekessel", "🫖", "Der Kessel pfeift", "Vier Töne bis zum perfekten Darjeeling.", { noten: "G5:0.5 A5:0.5 B5:0.5 D6:2.5", tempo: 240, welle: "s" }]],
    spruch: [["koch", "👨‍🍳", "Chefkoch-Mochi", "Hat Meinungen zu Knoblauch.", { sprueche: ["Ein Hauch mehr Salz und diese Akte ist perfekt! 🧂", "Wer hat hier ohne mein Wissen Ketchup genommen?!", "Mise en place! Erst sortieren, dann kochen, dann klagen.", "Das köchelt noch. Bitte zehn Minuten Geduld.", "Zu viele Köche verderben den Schriftsatz.", "Heute im Angebot: Fristenauflauf 🥘", "Umrühren! Immer schön umrühren!", "Dieser Fall ist noch nicht gar.", "Mochi empfiehlt: Möhrchen, dazu Möhrchen 🥕", "Chef! … Ach nein, ich bin ja der Chef."] }]],
  },
  episch: {
    sticker: [["paella", "🥘", "Familienpfanne", "Reicht für zwölf oder für eine lange Nacht."], ["hummer", "🦞", "Hummer", "Vertritt sich selbst. Mit harten Bandagen."]],
    design: [["matcha", "🍵", "Matcha Latte", "", { farben: ["#a8d672", "#e6d27a"], alt: true }], ["kupferkessel", "🫕", "Kupferkessel", "Poliert, bis Nigel sich darin sieht.", { farben: ["#e28a5a", "#f4c27a"], flair: "glanz" }]],
    klick: [["fritteuse", "🍟", "Brutzeln", "Alles klingt besser mit heißem Fett.", { klang: [["r", 5200, 3600, 0, 0.22, 0.3], ["r", 2400, 4200, 0.04, 0.12, 0.2]] }]],
    zeiger: [["staebchen", "🥢", "Stäbchen-Zeiger", "Trifft jedes Reiskorn.", { farben: ["#c0563b", "#fff3dc"], emoji: "🥢" }]],
  },
  legendaer: {
    sticker: [["samowar", "🫖", "Goldener Samowar", "Kocht seit 1887 ununterbrochen.", { mit: "👑", wo: "kopf" }]],
    hals: [["geschirrtuch", "🧻", "Nigels Geschirrtuch", "Frisch gestärkt, über der Schulter, immer bereit.", { svg: '<path d="M28 98q32 16 64 0l-4 10q-28 13-56 0z" fill="#fff" stroke="#c9bfd6" stroke-width="1.6"/><path d="M34 104q26 11 52 0" fill="none" stroke="#e0455f" stroke-width="2"/><path d="M74 103l12-3 2 17-13 2z" fill="#fff" stroke="#c9bfd6" stroke-width="1.6"/><path d="M76 107l11-2M77 112l11-2" stroke="#e0455f" stroke-width="1.8"/>' }]],
    titel: [["teezeremonie", "🍵", "Großmeister*in der Teezeremonie"]],
    himmel: [["foodtruck", "🍕", "Pizza-Himmel", "Lieferung unter 30 Minuten oder sie fällt nochmal.", { zeichen: ["🍕", "🍔", "🍟", "🌮", "🍜"], farben: ["#ff9f43"], gang: "fallen" }]],
  },
  mythisch: {
    sticker: [["ursuppe", "🍲", "Die Ursuppe", "Aus ihr ging alles hervor. Auch das BGB.", { mit: "🦠", wo: "vorn" }]],
    effekt: [["funkentee", "🫖", "Funkelnder Aufguss", "Bitte bei exakt 80 Grad klicken.", { zeichen: ["✦", "☕", "🍃", "✧", "❋"], farben: ["#a8d672", "#ffd36b", "#e8c27a", "#7fbf6a"], extra: 5 }]],
  },
});

album({ id: "garten", name: "Zaubergarten", emoji: "🌷", text: "Hier wächst einem höchstens die Arbeit über den Kopf." }, {
  gewoehnlich: {
    sticker: [
      ["tulpe", "🌷", "Tulpe", "War einmal mehr wert als ein Haus. Trauert dem nach."],
      ["gaensebluemchen", "🌼", "Gänseblümchen", "Er liebt mich, er klagt gegen mich, er liebt mich …"],
      ["kaktus", "🌵", "Kaktus", "Umarmung nur nach schriftlicher Einwilligung."],
      ["setzling", "🌱", "Setzling", "Will später mal ein Mammutbaum werden."],
      ["klee", "☘️", "Kleeblatt", "Drei Blätter. Das vierte ist in Revision."],
      ["pilz", "🍄", "Fliegenpilz", "Sieht gut aus. Mehr bitte nicht."],
      ["marienkaefer", "🐞", "Marienkäfer", "Trägt seine Punkte mit Stolz. Keine davon in Flensburg."],
      ["blatt", "🍃", "Laubblatt", "Fällt nicht weit vom Fall."],
      ["zwiebel", "🧅", "Zwiebel", "Bringt jeden Zeugen zum Weinen."],
      ["moehre", "🥕", "Möhrchen", "Mochis Währung, Hobby und Weltanschauung."],
    ],
    titel: [["giesskanne", "🪴", "Pflanzenflüsterer*in"], ["unkraut", "🌿", "Unkraut vergeht nicht"]],
    klick: [["tropf", "💧", "Gießkanne", "Plitsch. Das war Blatt Nummer vier.", { klang: [["s", 1400, 700, 0, 0.06, 0.4], ["s", 1900, 1000, 0.07, 0.05, 0.2]] }]],
  },
  ungewoehnlich: {
    sticker: [
      ["sonnenblume", "🌻", "Sonnenblume", "Dreht sich immer zur guten Nachricht."],
      ["rose", "🌹", "Rose", "Schön, aber mit Widerspruchsrecht."],
      ["schmetterling", "🦋", "Schmetterling", "Legte erfolgreich Berufung gegen die Raupe ein."],
      ["biene", "🐝", "Biene", "Überstunden: ja. Betriebsrat: nein."],
      ["ahorn", "🍁", "Ahornblatt", "Der Herbst hat unterschrieben."],
      ["raupe", "🐛", "Raupe", "Noch in der Probezeit."],
    ],
    fell: [["wiese", "🌱", "Wiesen-Mochi", "Riecht nach frisch gemäht.", { farben: ["#e3f5cf", "#9ccc6f"], muster: "blumen", mf: "#ffffff" }]],
    himmel: [["pusteblume", "🌬️", "Pusteblume", "Jeder Samen ein Wunsch. Bitte nur einer pro Person.", { zeichen: ["✻", "❉", "✽", "·"], farben: ["#d8e6c0", "#ffffff", "#c9d8a8"], gang: "ziehen" }]],
    titel: [["pusteblume", "🌬️", "Pusteblumenpuster*in"]],
  },
  selten: {
    sticker: [["bonsai", "🪴", "Bonsai", "Wurde mit viel Geduld klein gehalten."], ["klee4", "🍀", "Vierblättriges Kleeblatt", "Das Glück ist hiermit amtlich."], ["bambus", "🎍", "Bambus", "Beugt sich, bricht nie, unterschreibt ungern."]],
    design: [["minze", "🌿", "Bonbon Minze", "", { farben: ["#5fd3b0", "#7cc4ff"], alt: true }], ["lavendel", "💜", "Lavendelwolke", "", { farben: ["#c3a6ff", "#9fb4ff"], alt: true }], ["sonnenblume", "🌻", "Sonnenblumenfeld", "Gute Laune in Gelb und Blattgrün.", { farben: ["#ffc93d", "#8cbf4a"] }]],
    hut: [["bluemchen", "🌼", "Blümchen", "", { alt: true }], ["strohhut", "👒", "Strohhut", "Schützt vor Sonne und schlechten Vergleichen.", { svg: '<ellipse cx="60" cy="49" rx="38" ry="8" fill="#f7dd9a" stroke="#d9b25a" stroke-width="1.8"/><path d="M41 48q0-24 19-24t19 24q-19 6-38 0z" fill="#fbe7b2" stroke="#d9b25a" stroke-width="1.8"/><path d="M41 45q19 7 38 0v5q-19 6-38 0z" fill="#ff8cc6"/><path d="M46 33l28 4M44 39l30 3M52 27l18 4" stroke="#e8c877" stroke-width="1.2"/><circle cx="76" cy="46" r="4" fill="#fff" stroke="#ff8cc6"/><circle cx="76" cy="46" r="1.6" fill="#ffd36b"/>' }]],
    fell: [["minze", "🍃", "Minz-Mochi", "", { farben: ["#d4f5ea", "#8fd9bf"], alt: true }], ["lavendel", "💜", "Lavendel-Mochi", "", { farben: ["#e8dcff", "#b69cff"], alt: true }]],
    muster: [["blaetter", "🌿", "Blätterranken", "Wächst nachts heimlich weiter.", { k: 110, m: '<g fill="A"><path d="M20 30q12-16 26-6-12 16-26 6z"/><path d="M70 84q14-14 26-2-14 14-26 2z"/></g><g fill="B"><path d="M84 24q-4-16 8-22 8 14-8 22z"/><path d="M30 92q-6-16 6-24 10 14-6 24z"/></g><path d="M20 30q30 10 44 34t20 40" fill="none" stroke="B" stroke-width="1.6"/>' }]],
    melodie: [["fruehling", "🐦", "Vogelkonzert", "Amsel, Drossel, Fink und Mandant.", { noten: "E6:0.4 G6:0.4 E6:0.4 C6:0.8 D6:0.4 F6:0.4 D6:1", tempo: 210, welle: "s" }]],
  },
  episch: {
    sticker: [["lotus", "🪷", "Lotusblüte", "Bleibt sauber, egal wie trüb der Fall ist."], ["kirschbaum", "🌸", "Kirschblütenzweig", "Zwei Wochen Ruhm im Jahr, dafür richtig."]],
    effekt: [["blueten", "🌸", "Kirschblüten", "", { zeichen: ["✿", "❀", "🌸"], farben: ["#ffb3d1", "#ff8cc6", "#fff0f6"] }]],
    design: [["dschungel", "🌴", "Dschungel", "Irgendwo ruft ein Papagei Einspruch.", { farben: ["#4fbf7a", "#d4e157"], flair: "wellen" }]],
    hals: [["blumenkette", "🌺", "Blumenkette", "Aloha, Hohes Gericht.", { svg: '<path d="M24 98q36 28 72 0" fill="none" stroke="#5cbf6a" stroke-width="3"/><g stroke="#fff" stroke-width="1"><circle cx="28" cy="101" r="5" fill="#ff8cc6"/><circle cx="38" cy="107" r="5" fill="#ffd36b"/><circle cx="49" cy="111" r="5" fill="#ff5c7a"/><circle cx="60" cy="112" r="5.4" fill="#fff"/><circle cx="71" cy="111" r="5" fill="#b69cff"/><circle cx="82" cy="107" r="5" fill="#ff9f43"/><circle cx="92" cy="101" r="5" fill="#ff8cc6"/></g><g fill="#fff3b0"><circle cx="28" cy="101" r="1.7"/><circle cx="38" cy="107" r="1.7"/><circle cx="49" cy="111" r="1.7"/><circle cx="60" cy="112" r="2" fill="#ffd36b"/><circle cx="71" cy="111" r="1.7"/><circle cx="82" cy="107" r="1.7"/><circle cx="92" cy="101" r="1.7"/></g>' }]],
    zeiger: [["gaertner", "🌱", "Grüner Daumen", "Alles, was du anklickst, gedeiht.", { farben: ["#5cbf6a", "#fff"], emoji: "🌱" }]],
  },
  legendaer: {
    sticker: [["goldapfel", "🍎", "Goldener Apfel", "Der Auslöser eines berühmten Schönheitsprozesses."]],
    hut: [["blumentopf", "🪴", "Blumentopf", "Samt Bewohnerin. Mittwochs gießen.", { svg: '<path d="M44 51l-4-15h40l-4 15z" fill="#d9774a" stroke="#b35a30" stroke-width="1.6"/><rect x="38" y="32" width="44" height="7" rx="2.5" fill="#e88a5c" stroke="#b35a30" stroke-width="1.6"/><path d="M60 32V18" stroke="#4fa35a" stroke-width="3" stroke-linecap="round"/><path d="M60 26q-12 0-13-9 11 0 13 9zM60 23q12-1 12-10-11 1-12 10z" fill="#6cc777" stroke="#4fa35a" stroke-width="1.2"/><g fill="#ff8cc6" stroke="#fff" stroke-width="1"><circle cx="60" cy="8" r="4"/><circle cx="66" cy="12" r="4"/><circle cx="64" cy="18" r="4"/><circle cx="56" cy="18" r="4"/><circle cx="54" cy="12" r="4"/></g><circle cx="60" cy="13.5" r="3.4" fill="#ffd36b"/>' }]],
    himmel: [["bluetenregen", "🌺", "Blütenregen", "Fegen muss es am Ende doch Nigel.", { zeichen: ["🌸", "🌺", "🌼", "❀", "✿"], farben: ["#ff8cc6", "#ffd36b", "#c3a6ff"], gang: "fallen" }]],
    titel: [["gartenarchitekt", "🌳", "Hofgärtner*in Ihrer Majestät"]],
  },
  mythisch: {
    design: [["elfenwald", "🧚", "Elfenwald", "Nachts leuchten hier die Farne.", { farben: ["#7dffb8", "#c79bff"], flair: "sterne", nacht: true }]],
    fell: [["bluetenmochi", "🌸", "Blüten-Mochi", "Jeden Morgen frisch aufgeblüht.", { farben: ["#fff0f6", "#ffb3d1"], muster: "blumen", mf: "#ff8cc6" }]],
  },
});

album({ id: "tiere", name: "Streichelzoo", emoji: "🐾", text: "Alle zahm. Fast alle." }, {
  gewoehnlich: {
    sticker: [
      ["huhn", "🐔", "Huhn", "Weiß bis heute nicht, warum es über die Straße ging."],
      ["schwein", "🐷", "Ferkel", "Schwein gehabt. Mehrfach."],
      ["maus", "🐭", "Maus", "Hat den Käse nie gesehen, Euer Ehren."],
      ["hund", "🐶", "Hundewelpe", "Hat die Akte wirklich gefressen."],
      ["katze", "🐱", "Katze", "Betrachtet deine Tastatur als Heizkissen."],
      ["kuh", "🐮", "Kuh", "Kaut auf dem Fall noch ein bisschen herum."],
      ["ameise", "🐜", "Ameise", "Trägt das Fünfzigfache. Vor allem Verantwortung."],
      ["taube", "🕊️", "Taube", "Bringt Frieden oder wenigstens Post."],
      ["schaf", "🐑", "Schaf", "Zähl mit. Aber bitte erst nach Feierabend."],
      ["igel", "🦔", "Igel", "Harte Schale, weicher Vergleichsvorschlag."],
    ],
    titel: [["dosenoeffner", "🐈", "Persönliche*r Dosenöffner*in"], ["streichelprofi", "🐾", "Streichelprofi"]],
    klick: [["mieps", "🐭", "Mieps", "So klein, dass der Kater ihn nicht hört.", { klang: [["s", 2400, 3200, 0, 0.05, 0.3], ["s", 3200, 2500, 0.05, 0.05, 0.2]] }]],
  },
  ungewoehnlich: {
    sticker: [
      ["panda", "🐼", "Panda", "Schwarz-weiß denkt hier nur das Fell."],
      ["fuchs", "🦊", "Fuchs", "Schlau genug, um einen Anwalt zu nehmen."],
      ["frosch", "🐸", "Frosch", "Nicht küssen. Er hat eine einstweilige Verfügung."],
      ["eule", "🦉", "Eule", "Arbeitet nur nachts, dafür gründlich."],
      ["koala", "🐨", "Koala", "22 Stunden Schlaf. Ein Vorbild."],
      ["eichhoernchen", "🐿️", "Eichhörnchen", "Hat 300 Nüsse vergraben und zwei wiedergefunden."],
      ["pferd", "🐴", "Pferd", "Kann den Amtsschimmel nicht leiden."],
    ],
    titel: [["hasenfreund", "🐰", "Hasenfreund*in"]],
    fell: [["kuh", "🐮", "Kuh-Mochi", "Sagt Muh, meint Mjam.", { farben: ["#ffffff", "#cfc6d6"], muster: "flecken", mf: "#4a4150" }]],
    effekt: [["pfoten", "🐾", "Pfotenabdrücke", "Der Täter lief quer durchs Büro.", { zeichen: ["🐾", "•", "🐾"], farben: ["#a88672", "#d1b09a"] }]],
  },
  selten: {
    sticker: [["faultier", "🦥", "Faultier", "Stellt den Antrag morgen. Oder nächste Woche."], ["flamingo", "🦩", "Flamingo", "Steht seit Stunden auf einem Bein und zu seiner Aussage."], ["otter", "🦦", "Otter", "Hält beim Schlafen Händchen. Beweis genug."]],
    fell: [["fuchs", "🦊", "Fuchs-Mochi", "Verdächtig hübsch.", { farben: ["#ffc08a", "#e8853f"], innen: "#fff1e2", muster: "maske", mf: "#fff6ec" }], ["tiger", "🐯", "Tiger-Mochi", "Brüllt sehr leise.", { farben: ["#ffd08a", "#e59a3a"], muster: "streifen", mf: "#7a4a1e" }]],
    hut: [["katzenohren", "🐱", "Katzenöhrchen", "Zusätzlich zu den Hasenohren. Hört jetzt alles.", { svg: '<path d="M32 56L30 32l18 14zM88 56l2-24-18 14z" fill="#4a4150" stroke="#2f2936" stroke-width="1.6" stroke-linejoin="round"/><path d="M35 50l-1-11 9 7zM85 50l1-11-9 7z" fill="#ff9acb"/><path d="M36 53q24-14 48 0" fill="none" stroke="#2f2936" stroke-width="3" stroke-linecap="round"/>' }]],
    design: [["flamingo", "🦩", "Flamingo", "Ein Bein, viel Haltung.", { farben: ["#ff8fa8", "#ffb8a0"], flair: "punkte" }]],
    muster: [["pfoten", "🐾", "Pfotenspur", "Führt eindeutig zum Kühlschrank.", { k: 100, m: '<g fill="A"><ellipse cx="26" cy="34" rx="8" ry="7"/><circle cx="16" cy="24" r="3.6"/><circle cx="23" cy="19" r="3.6"/><circle cx="31" cy="19" r="3.6"/><circle cx="37" cy="25" r="3.6"/></g><g fill="B" transform="rotate(24 72 72)"><ellipse cx="72" cy="78" rx="8" ry="7"/><circle cx="62" cy="68" r="3.6"/><circle cx="69" cy="63" r="3.6"/><circle cx="77" cy="63" r="3.6"/><circle cx="83" cy="69" r="3.6"/></g>' }]],
    spruch: [["katze", "🐈", "Mochi hält sich für eine Katze", "Bitte nicht aufklären.", { sprueche: ["Miau. Ich meine: Ich bin beschäftigt.", "Ich habe deinen Stift vom Tisch geschubst. Gern geschehen.", "Du darfst mich jetzt streicheln. Stopp. Genug.", "Diese Kiste gehört mir. Diese auch.", "Ich starre die Wand an. Da ist etwas. Glaub mir.", "3 Uhr nachts: Rennzeit!", "Mein Napf ist halb leer, also komplett leer.", "Ich sitze jetzt auf deiner Tastatur. ggggggggg", "*schnurrt juristisch einwandfrei*", "Wenn ich passe, sitze ich."] }]],
  },
  episch: {
    sticker: [["pfau", "🦚", "Pfau", "Plädiert vor allem optisch."], ["wolf", "🐺", "Wolf", "Im Schafspelz nur zu Faschingsveranstaltungen."]],
    fell: [["panda", "🐼", "Panda-Mochi", "Isst jetzt nur noch Bambus. Und Möhrchen.", { farben: ["#ffffff", "#bdb4c6"], innen: "#4a4150", muster: "panda", mf: "#4a4150" }]],
    hals: [["glocke", "🔔", "Halsband mit Glöckchen", "Anschleichen ist ab heute unmöglich.", { svg: '<path d="M26 98q34 22 68 0l-1 7q-33 21-66 0z" fill="#e0455f" stroke="#a82a42" stroke-width="1.4"/><circle cx="60" cy="112" r="6.6" fill="#ffd36b" stroke="#c99a1c" stroke-width="1.6"/><path d="M54 111h12" stroke="#c99a1c" stroke-width="1.4"/><circle cx="60" cy="114.6" r="1.5" fill="#8a6500"/><path d="M60 116v2" stroke="#8a6500" stroke-width="1.2"/>' }]],
    himmel: [["vogelzug", "🕊️", "Vogelzug", "Im Winter nach Süden, im Sommer ins Homeoffice.", { zeichen: ["🕊️", "🐦", "ᵛ", "˅"], farben: ["#8aa6c9", "#b9c9de"], gang: "ziehen" }]],
    zeiger: [["pfote", "🐾", "Samtpfote", "Klickt ohne Krallen.", { farben: ["#ffb38a", "#fff"], emoji: "🐾" }]],
  },
  legendaer: {
    sticker: [["loewe", "🦁", "Löwe", "König der Tiere, Fürsprecher der Mähnen."]],
    fell: [["leopard", "🐆", "Leoparden-Mochi", "Mode aus den Achtzigern, Zähne von heute.", { farben: ["#ffe2a8", "#d9a441"], muster: "rosetten", mf: "#7a5220" }]],
    design: [["safari", "🦓", "Safari", "Sandgelb mit Sonnenuntergang.", { farben: ["#e9a23b", "#c96f4a"], flair: "streifen" }]],
    titel: [["zoodirektor", "🦁", "Zoodirektor*in"]],
  },
  mythisch: {
    sticker: [["einhornfohlen", "🦄", "Einhornfohlen", "Das Horn kommt mit der Zulassung."]],
    effekt: [["glueckskatzen", "🐱", "Winkekatzen", "Winken dir Glück herbei. Unermüdlich.", { zeichen: ["🐱", "🐾", "★", "🪙", "♥"], farben: ["#ffd36b", "#ff8cc6", "#ff9f43"], extra: 5 }]],
  },
});
