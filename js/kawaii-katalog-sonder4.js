// =============================================================
//  Wiwang Law – Glücksboxen-Katalog, Sondergrade II
//  Verwandlungskoffer (wandelbar) · Pokalschrank (Wanderpokale) ·
//  Gabentisch (Geschenke) · Ordenskissen (Orden)
//
//  Wandelbares hat statt einer Gestalt mehrere:
//    { wandel: "tageszeit", formen: [{ emoji, text, farben … }, …] }
//  wandel (js/kawaii-katalog.js, WANDEL): tageszeit (morgens, mittags,
//  abends, nachts) · wochentag (Montag zuerst) · jahreszeit (Frühling
//  zuerst) · mond (Neumond zuerst) · stunde und tag (beliebig viele
//  Gestalten der Reihe nach). Was eine Gestalt nicht angibt, gilt vom
//  Grundstück. Wanderpokale: Regeln siehe kawaii_pokale in der Datenbank.
// =============================================================

// ---------- Wandelbar: ein Fund, viele Gestalten ----------
album({ id: "verwandlung", name: "Verwandlungskoffer", emoji: "🎭", grad: "wandelbar", text: "Gestern war hier noch etwas ganz anderes drin. Ehrenwort." }, {
  wandelbar: {
    sticker: [
      ["fensterblick", "🌅", "Blick aus dem Bürofenster", "Zeigt immer, was draußen gerade los ist.", { wandel: "tageszeit", formen: [
        { emoji: "🌅", text: "Sonnenaufgang. Du bist also auch schon da." }, { emoji: "🏙️", text: "Draußen leben Menschen. Angeblich." },
        { emoji: "🌉", text: "Alle fahren heim. Alle anderen." }, { emoji: "🌃", text: "Die Putzkraft grüßt dich inzwischen mit Vornamen." }] }],
      ["garderobenhaken", "🌂", "Der Garderobenhaken", "Hier hängt immer das Falsche für das Wetter.", { wandel: "jahreszeit", formen: [
        { emoji: "🌂", text: "Regenschirm. Draußen: Sonne." }, { emoji: "👒", text: "Sonnenhut. Draußen: Hagel." },
        { emoji: "🧣", text: "Schal. Im Zug vergessen, im Fundbüro gerettet." }, { emoji: "🧦", text: "Nur eine Socke. Die andere friert woanders." }] }],
      ["hausbaum", "🌳", "Der Baum vor dem Fenster", "Arbeitet nicht hier, ist aber jeden Tag da.", { wandel: "jahreszeit", formen: [
        { mit: "🌸", text: "Blüht. Halb Finanzbuchhaltung niest." }, { mit: "🐦", text: "Voll belegt. Die Nachbarn oben singen ab vier." },
        { mit: "🍂", text: "Lässt alles fallen. Vorbildlich." }, { mit: "❄️", text: "Kahl, aber mit Haltung." }] }],
      ["launensmiley", "😊", "Der Launensmiley", "Wechselt stündlich die Stimmung. Wie wir alle.", { wandel: "stunde", formen: [
        { emoji: "😊", text: "Gerade: bester Dinge." }, { emoji: "😋", text: "Gerade: hungrig." }, { emoji: "😏", text: "Gerade: weiß etwas, das du nicht weißt." }, { emoji: "😑", text: "Gerade: in einer Besprechung." },
        { emoji: "😕", text: "Gerade: hat die Mail gelesen." }, { emoji: "😤", text: "Gerade: hat die Mail beantwortet." }, { emoji: "😯", text: "Gerade: an alle geantwortet." }, { emoji: "😝", text: "Gerade: Rechner heruntergefahren." }] }],
      ["mondkalender", "🌑", "Der Mondkalender", "Geht genauer als die Wanduhr im Flur.", { mit: "📅", wandel: "mond", formen: [
        { emoji: "🌑", mit: "📅", text: "Neumond. Man sieht: nichts." }, { emoji: "🌓", mit: undefined, text: "Nimmt zu. Wer nicht." }, { emoji: "🌕", mit: undefined, text: "Vollmond. Heute keine Vertragsverhandlungen." }, { emoji: "🌗", mit: undefined, text: "Nimmt ab. Beneidenswert." }] }],
      ["verkleidung", "👮", "Meister*in der Verkleidung", "Jeden Tag ein neues Gesicht. Dieselben Schuhe.", { wandel: "wochentag", formen: [
        { emoji: "👮", text: "Heute im Dienst: „Bitte weitergehen, hier gibt es nichts zu sehen.“" }, { emoji: "🕵️", text: "Heute unauffällig. Zu unauffällig." }, { emoji: "🧙", text: "Heute mit Bart. Der ist aus Watte." }, { emoji: "💂", text: "Heute ohne jede Regung. Seit neun Uhr." },
        { emoji: "🦸", text: "Heute mit Umhang. Er klemmt in der Tür." }, { emoji: "🧜", text: "Heute sitzend. Aus Gründen." }, { emoji: "👵", text: "Heute als Oma. Es gibt Kuchen." }] }],
      ["kantinenplan", "🍝", "Der Kantinenplan", "Das Einzige, was hier alle gelesen haben.", { wandel: "wochentag", formen: [
        { emoji: "🍝", text: "Montag: Nudeln mit roter Soße." }, { emoji: "🥟", text: "Dienstag: Teigtaschen, Füllung geheim." }, { emoji: "🌯", text: "Mittwoch: Reste, eingerollt." }, { emoji: "🍛", text: "Donnerstag: Curry. Scharf laut Zettel." },
        { emoji: "🍤", text: "Freitag: Fisch. Wie immer. Seit immer." }, { emoji: "🥙", text: "Samstag: Kantine zu, Imbiss auf." }, { emoji: "🥩", text: "Sonntag: Braten bei Oma." }] }],
      ["getraenk", "🧃", "Das Getränk zur Uhrzeit", "Immer passend. Fast immer vernünftig.", { wandel: "tageszeit", formen: [
        { emoji: "🧃", text: "Morgens: Vitamine, mit Strohhalm." }, { emoji: "🧉", text: "Mittags: etwas gegen das Suppenkoma." }, { emoji: "🍺", text: "Abends: das Feierabendbier. Gern alkoholfrei." }, { emoji: "🍶", text: "Nachts: ein Schlaftrunk. Warm und winzig." }] }],
      ["wetterbericht", "🌤️", "Die Wettervorhersage", "Jeden Tag eine andere. Trifft trotzdem nie zu.", { wandel: "tag", formen: [
        { emoji: "🌤️", text: "Heiter. Also bitte Schirm mitnehmen." }, { emoji: "🌥️", text: "Wechselhaft, vor allem die Vorhersage." }, { emoji: "🌦️", text: "Vereinzelt Schauer, und zwar über dir." }, { emoji: "🌧️", text: "Dauerregen. Endlich Verlass." },
        { emoji: "🌩️", text: "Gewitter, passend zur Teamsitzung." }, { emoji: "🌨️", text: "Schnee. Die Bahn ist überrascht." }, { emoji: "🌫️", text: "Nebel. Die Aussichten sind unklar." }] }],
      ["standuhr", "🕐", "Die Uhr, die wirklich geht", "Zeigt die richtige Stunde. Minuten sind Ansichtssache.", { wandel: "stunde", formen: [
        { emoji: "🕛", mit: "⏰" }, ...["🕐", "🕑", "🕒", "🕓", "🕔", "🕕", "🕖", "🕗", "🕘", "🕙"].map((emoji) => ({ emoji })), { emoji: "🕚", mit: "⏰" }] }],
      ["fahrdienst", "🚇", "Der Weg zur Arbeit", "Jeden Tag ein neuer Plan. Immer dieselbe Verspätung.", { wandel: "wochentag", formen: [
        { emoji: "🚇", text: "Montag: U-Bahn. Alle schweigen." }, { emoji: "🚊", text: "Dienstag: Straßenbahn. Einer telefoniert." }, { emoji: "🚖", text: "Mittwoch: Taxi. Es gab Gründe." }, { emoji: "🛺", text: "Donnerstag: Rikscha. Frag nicht." },
        { emoji: "🚁", text: "Freitag: standesgemäß." }, { emoji: "🚠", text: "Samstag: nur zum Spaß." }, { emoji: "🛏️", text: "Sonntag: gar nicht." }] }],
      ["innerestier", "🐘", "Das Tier in mir", "Kommt jeden Tag als jemand anderes heraus.", { wandel: "wochentag", formen: [
        { emoji: "🐘", text: "Montags schwerfällig, aber mit gutem Gedächtnis." }, { emoji: "🐂", text: "Dienstags stur." }, { emoji: "🐎", text: "Mittwochs läuft es." }, { emoji: "🐒", text: "Donnerstags albern." },
        { emoji: "🐆", text: "Freitags sehr schnell weg." }, { emoji: "🐗", text: "Samstags wild und ungekämmt." }, { emoji: "🐈", text: "Sonntags ausschließlich auf der Fensterbank." }] }],
      ["handzeichen", "✊", "Das Handzeichen", "Sagt jede Stunde etwas anderes. Wird jede Stunde missverstanden.", { wandel: "stunde", formen: ["✊", "✋", "✌️", "👈", "👉", "👌", "👍", "👎", "🤙", "🤞", "🤘", "🤏"].map((emoji) => ({ emoji })) }],
      ["herzfarbe", "❤️", "Herz mit Wechselfarbe", "Trägt jeden Tag etwas anderes. Meint immer dich.", { wandel: "wochentag", formen: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🤍"].map((emoji) => ({ emoji })) }],
      ["affenbande", "🙈", "Die Affenbande", "Vier Affen, ein Schichtplan.", { wandel: "tageszeit", formen: [
        { emoji: "🙈", text: "Frühschicht: nichts sehen (Augen noch zu)." }, { emoji: "🙉", text: "Mittelschicht: nichts hören (Großraumbüro)." }, { emoji: "🙊", text: "Spätschicht: nichts sagen (steht im Vertrag)." }, { emoji: "🐵", text: "Nachtschicht: hat alles gesehen." }] }],
      ["katzenlaune", "😸", "Katzenlaune", "Wechselt stündlich. Ohne Begründung, ohne Widerspruchsrecht.", { wandel: "stunde", formen: ["😸", "😹", "😺", "😻", "😼", "😽", "😾", "😿"].map((emoji) => ({ emoji })) }],
      ["buerolaerm", "🔈", "Die Bürolautstärke", "Amtlich gemessen, menschlich ertragen.", { wandel: "tageszeit", formen: [
        { emoji: "🔈", text: "Morgens: man hört die Kaffeemaschine denken." }, { emoji: "📢", text: "Mittags: jemand erzählt vom Urlaub." }, { emoji: "🔉", text: "Abends: nur noch die Lüftung." }, { emoji: "🔕", text: "Nachts: Ruhe. Verdächtige Ruhe." }] }],
      ["schneemannjahr", "⛄", "Schneemann mit Jahreskarte", "Bleibt das ganze Jahr. Irgendwie.", { mit: "🌷", wandel: "jahreszeit", formen: [
        { mit: "🌷", text: "Wird etwas dünner, sagt er. Steht ihm gut." }, { emoji: "💦", mit: undefined, text: "Ist gerade nicht da. Bitte nicht wischen!" }, { emoji: "🥕", mit: "🍂", text: "Nur die Nase hat überlebt. Sie wartet." }, { mit: "❄️", text: "Hochsaison! Autogramme nur im Freien." }] }],
      ["hausbriefkasten", "📭", "Der Briefkasten", "Kennt genau zwei Zustände: leer und Rechnung.", { wandel: "tageszeit", formen: [
        { emoji: "📭", text: "Morgens leer. Kurze Hoffnung." }, { emoji: "📫", text: "Mittags voll. Es sind Prospekte." }, { emoji: "📪", text: "Abends zu. Auch er hat Feierabend." }, { emoji: "📪", mit: "🦉", text: "Nachts wohnt hier jemand." }] }],
      ["tagesfrage", "❔", "Die Frage des Tages", "Jeden Tag eine andere. Antworten gibt es nicht.", { wandel: "tag", formen: [
        { emoji: "❔", text: "Wer hat eigentlich den Schlüssel?" }, { emoji: "🤷", mit: "☕", text: "Ist noch Kaffee da?" }, { emoji: "🔌", mit: "🤷", text: "Hast du es schon aus- und eingeschaltet?" }, { emoji: "🖨️", mit: "🤷", text: "Warum blinkt der?" }, { emoji: "📂", mit: "🤷", text: "Und wo ist die Anlage 3?" }, { emoji: "🐰", mit: "❔", text: "Ist das Mochi oder ein Kissen?" }] }],
      ["jahreszeitenteller", "🍓", "Der Obstteller im Flur", "Kostenlos. Deshalb meistens leer.", { mit: "🍽️", wandel: "jahreszeit", formen: [
        { emoji: "🍓", mit: "🍽️", text: "Erdbeeren! Halten neun Sekunden." }, { emoji: "🍑", mit: undefined, text: "Pfirsiche. Alle kleben jetzt." }, { emoji: "🍠", mit: undefined, text: "Irgendetwas aus der Erde. Niemand greift zu." }, { emoji: "🍊", mit: "🧦", text: "Mandarinen. Danach riecht jede Akte so." }] }],
      ["buehnenmaske", "🎬", "Heute auf dem Spielplan", "Das Leben schreibt die besten Stücke. Und die schlechtesten.", { mit: "🎭", wandel: "tag", formen: [
        { emoji: "😹", mit: "🎭", text: "Heute: Komödie. Hauptrolle: der Drucker." }, { emoji: "😿", mit: "🎭", text: "Heute: Tragödie. Der Kuchen ist alle." }, { emoji: "👻", mit: "🎭", text: "Heute: Gruselstück. „Die Steuerprüfung“." }, { emoji: "💘", mit: "🎭", text: "Heute: Romanze. Zwei Akten finden zueinander." }, { emoji: "🔪", mit: "🎭", text: "Heute: Krimi. Wer hat das letzte Stück genommen?" }] }],
    ],
    titel: [
      ["wochentitel", "📅", "Montags nicht ansprechbar", "Dein Titel wechselt jeden Tag.", { wandel: "wochentag", formen: ["Montags nicht ansprechbar", "Dienstags halbwegs anwesend", "Mittwochs übern Berg", "Donnerstags gefühlt schon freitags", "Freitags gedanklich weg", "Samstags unrasiert und Spaß dabei", "Sonntags im Bademantel"].map((name) => ({ name })) }],
      ["tagestitel", "🌗", "Noch nicht ganz wach", "Dein Titel wechselt mit der Tageszeit.", { wandel: "tageszeit", formen: ["Noch nicht ganz wach", "Im Suppenkoma", "Schon auf dem Sprung", "Sollte längst schlafen"].map((name) => ({ name })) }],
      ["jahrestitel", "🍃", "Hat Frühlingsgefühle", "Dein Titel wechselt mit den Jahreszeiten.", { wandel: "jahreszeit", formen: ["Hat Frühlingsgefühle", "Hat hitzefrei", "Trägt jetzt wieder Strickjacke", "Ist eingeschneit"].map((name) => ({ name })) }],
      ["mondtitel", "🌙", "Heute kaum zu sehen", "Dein Titel wechselt mit dem Mond.", { wandel: "mond", formen: ["Heute kaum zu sehen", "Schwer im Kommen", "Voll da", "Lässt langsam nach"].map((name) => ({ name })) }],
      ["statusmeldung", "💬", "Kurz Kaffee holen", "Deine Statusmeldung. Jede Stunde aktuell, nie wahr.", { wandel: "stunde", formen: ["Kurz Kaffee holen", "In einer Besprechung", "Gleich wieder da", "Am Telefon", "Sucht die Akte", "Sucht die Brille", "Steht in der Tür und redet", "Wieder da (kurz)"].map((name) => ({ name })) }],
      ["dienstplan", "📋", "Heute zuständig für: Kekse", "Jeden Tag eine neue Zuständigkeit. Beschwerden an Mochi.", { wandel: "tag", formen: ["Kekse", "alles", "nichts", "gute Laune", "den Drucker", "die Topfpflanzen", "das letzte Wort", "Unruhe", "das Wetter", "Mochi"].map((x) => ({ name: `Heute zuständig für: ${x}` })) }],
      ["elementartitel", "🌈", "Heute ganz in Rosa", "Jeden Tag eine Farbe. Kleidung optional passend.", { wandel: "tag", formen: ["Heute ganz in Rosa", "Heute eher grün hinter den Ohren", "Macht heute blau", "Sieht heute rot", "Kommt heute auf keinen grünen Zweig", "Heute schwarz auf weiß", "Heute goldrichtig"].map((name) => ({ name })) }],
    ],
    fell: [
      ["chamaeleon", "🦎", "Chamäleon-Mochi", "Jeden Tag eine andere Farbe. Versteckt sich trotzdem schlecht.", { farben: ["#ffd0d8", "#e58a9c"], muster: "schuppen", mf: "#ffb3c1", wandel: "wochentag", formen: [
        { farben: ["#ffd0d8", "#e58a9c"], mf: "#ffb3c1" }, { farben: ["#ffe0bd", "#dfa05e"], mf: "#ffca94" }, { farben: ["#fff2b3", "#d9b63a"], mf: "#ffe37d" }, { farben: ["#d3f2bd", "#86b85f"], mf: "#b4e396" },
        { farben: ["#bfeee6", "#5fb3a6"], mf: "#96dccf" }, { farben: ["#cfe0ff", "#7f9fdc"], mf: "#adc8fb" }, { farben: ["#e6d3ff", "#a583d9"], mf: "#d0b4f7" }] }],
      ["vierjahreszeiten", "🍃", "Vier-Jahreszeiten-Mochi", "Haart viermal im Jahr. In vier Farben.", { farben: ["#ffeaf3", "#eba3c0"], wandel: "jahreszeit", formen: [
        { farben: ["#ffeaf3", "#eba3c0"], muster: "blumen", mf: "#ff9ec6" }, { farben: ["#fff3b8", "#dcb23c"], muster: "punkte", mf: "#ffd35c" }, { farben: ["#ffe0c2", "#c98448"], muster: "laub", mf: "#e08a3c" }, { farben: ["#eaf5ff", "#9dbfe0"], muster: "schnee", mf: "#b5d6f2" }] }],
      ["himmelszelt", "🌌", "Himmelszelt-Mochi", "Trägt den Himmel von draußen. Ohne Waschanleitung.", { farben: ["#ffe1d1", "#e8a084"], wandel: "tageszeit", formen: [
        { farben: ["#ffe1d1", "#e8a084"], muster: "verlauf", mf: "#ffb8c9" }, { farben: ["#d6eeff", "#86b8dc"], muster: "wellen", mf: "#ffffff" }, { farben: ["#ffcfa3", "#d9824a"], muster: "verlauf", mf: "#c98bd6" }, { farben: ["#8d9be0", "#5563a8"], muster: "sterne", mf: "#fff0a8" }] }],
      ["wermochi", "🐺", "Wermochi", "Ganz harmlos. Drei Wochen im Monat.", { farben: ["#fff7ef", "#d9bfa3"], wandel: "mond", formen: [
        { farben: ["#fff7ef", "#d9bfa3"], muster: "bauch", mf: "#ffffff" }, { farben: ["#ecd9c2", "#b5926c"], muster: "ruecken", mf: "#d6b590" }, { farben: ["#b99a7c", "#7f6248"], muster: "strick", mf: "#9c7c5d" }, { farben: ["#e3cbb0", "#a98a68"], muster: "flecken", mf: "#cbac88" }] }],
      ["wechselwaesche", "🧺", "Frisch-gewaschen-Mochi", "Jeden Tag ein anderes Muster. Die Waschmaschine läuft durch.", { farben: ["#fff0f6", "#e6a3c2"], wandel: "tag", formen: [
        { farben: ["#fff0f6", "#e6a3c2"], muster: "punkte", mf: "#ff9ec6" }, { farben: ["#eef6ff", "#94b6dc"], muster: "streifen", mf: "#a9cdf2" }, { farben: ["#fff8dd", "#d6b85c"], muster: "karo", mf: "#ffdd7a" }, { farben: ["#f1ecff", "#a995dc"], muster: "sterne", mf: "#bda8f2" }, { farben: ["#ecfaf1", "#86c4a0"], muster: "herzen", mf: "#8fd9ae" }, { farben: ["#fff1e6", "#dca37c"], muster: "ringel", mf: "#ffbf96" }] }],
      ["stimmungsfell", "💍", "Stimmungsring-Mochi", "Die Farbe verrät, wie es ihr geht. Mochi bestreitet das.", { farben: ["#cdeeff", "#79b2d1"], muster: "glasur", mf: "#a9ddf7", wandel: "stunde", formen: [
        { farben: ["#cdeeff", "#79b2d1"], mf: "#a9ddf7" }, { farben: ["#ffd9ec", "#dd8fb5"], mf: "#ffb9da" }, { farben: ["#d9f5d0", "#8cbf7a"], mf: "#b9e8aa" }, { farben: ["#ffe9c4", "#dcae5f"], mf: "#ffd48c" }, { farben: ["#e7dbff", "#a48fd6"], mf: "#cdbaf7" }] }],
    ],
    design: [
      ["tageslauf", "🌇", "Im Lauf des Tages", "Morgenrot, Mittagsblau, Abendgold, Mitternacht. Immer das richtige Licht.", { farben: ["#ff9a8b", "#ffc46b"], wandel: "tageszeit", formen: [
        { farben: ["#ff9a8b", "#ffc46b"], flair: "verlauf" }, { farben: ["#4aa8e0", "#ffd24d"] , flair: "wellen" }, { farben: ["#e8743b", "#a8559c"], flair: "verlauf" }, { farben: ["#6f7df0", "#c9a2ff"], flair: "sterne", nacht: true }] }],
      ["wochenfarben", "📆", "Sieben Tage, sieben Farben", "Wer am Montag Rot sieht, liegt genau richtig.", { farben: ["#e2566f", "#ffb0a3"], wandel: "wochentag", formen: [
        { farben: ["#e2566f", "#ffb0a3"] }, { farben: ["#ef8a3c", "#ffd08a"], flair: "punkte" }, { farben: ["#d9a514", "#fff0a3"], flair: "karo" }, { farben: ["#3fa66b", "#bdeccb"], flair: "wellen" }, { farben: ["#2f8fce", "#a9e2ff"], flair: "streifen" }, { farben: ["#5a63d8", "#c3c8ff"], flair: "glanz" }, { farben: ["#a34fc4", "#f1b8ff"], flair: "verlauf" }] }],
      ["vivaldi", "🎻", "Vivaldi", "Vier Jahreszeiten, ein Komponist, keine Pause.", { farben: ["#ef7fae", "#8fce7a"], wandel: "jahreszeit", formen: [
        { farben: ["#ef7fae", "#8fce7a"], flair: "punkte" }, { farben: ["#2a9fd6", "#ffd23f"], flair: "wellen" }, { farben: ["#c9632c", "#e8b04a"], flair: "papier" }, { farben: ["#5b8fc4", "#cfe6f7"], flair: "sterne" }] }],
      ["gezeiten", "🌊", "Ebbe und Flut", "Richtet sich nach dem Mond. Die Nordsee macht es genauso.", { farben: ["#3d6f9e", "#8fb8c9"], wandel: "mond", formen: [
        { farben: ["#5d79c9", "#7fa3b8"], flair: "nebel", nacht: true }, { farben: ["#2f86b0", "#a6dbe0"], flair: "wellen" }, { farben: ["#1f77c9", "#dff2ff"], flair: "glanz" }, { farben: ["#b0885a", "#7fc4cf"], flair: "wellen" }] }],
      ["malerlehrling", "🎨", "Der Malerlehrling", "Streicht jeden Tag neu. Fragt nie vorher.", { farben: ["#d2527f", "#7fd1c4"], wandel: "tag", formen: [
        { farben: ["#d2527f", "#7fd1c4"], flair: "streifen" }, { farben: ["#3f7fbf", "#ffb38a"], flair: "punkte" }, { farben: ["#7a8f2a", "#ffd9e6"], flair: "karo" }, { farben: ["#8a4fc9", "#ffe27a"], flair: "sterne" }, { farben: ["#c2573a", "#9fd6f2"], flair: "wellen" }, { farben: ["#2c8f7c", "#ffc2a1"], flair: "verlauf" }, { farben: ["#b5479b", "#b9e769"], flair: "glanz" }, { farben: ["#4a66c9", "#f7a8c4"], flair: "papier" }] }],
    ],
    hut: [
      ["jedeswetter", "🧢", "Mütze für jedes Wetter", "Hat immer das Richtige auf. Mochi kann nichts dafür.", { wandel: "jahreszeit", formen: [
        { emoji: "🌷", svg: '<path d="M30 50q30-16 60 0" fill="none" stroke="#6fbf73" stroke-width="6" stroke-linecap="round"/><g fill="#ff9ec6"><circle cx="34" cy="42.7" r="3.4"/><circle cx="38.1" cy="45.7" r="3.4"/><circle cx="36.6" cy="50.5" r="3.4"/><circle cx="31.4" cy="50.5" r="3.4"/><circle cx="29.9" cy="45.7" r="3.4"/></g><circle cx="34" cy="47" r="2.5" fill="#fff3b0"/><g fill="#ffd36b"><circle cx="47" cy="36.7" r="3.4"/><circle cx="51.1" cy="39.7" r="3.4"/><circle cx="49.6" cy="44.5" r="3.4"/><circle cx="44.4" cy="44.5" r="3.4"/><circle cx="42.9" cy="39.7" r="3.4"/></g><circle cx="47" cy="41" r="2.5" fill="#ff8cc6"/><g fill="#ffffff"><circle cx="60" cy="34" r="3.8"/><circle cx="64.7" cy="37.5" r="3.8"/><circle cx="62.9" cy="43" r="3.8"/><circle cx="57.1" cy="43" r="3.8"/><circle cx="55.3" cy="37.5" r="3.8"/></g><circle cx="60" cy="39" r="2.9" fill="#fff3b0"/><g fill="#c9a7ff"><circle cx="73" cy="36.7" r="3.4"/><circle cx="77.1" cy="39.7" r="3.4"/><circle cx="75.6" cy="44.5" r="3.4"/><circle cx="70.4" cy="44.5" r="3.4"/><circle cx="68.9" cy="39.7" r="3.4"/></g><circle cx="73" cy="41" r="2.5" fill="#fff3b0"/><g fill="#ff9ec6"><circle cx="86" cy="42.7" r="3.4"/><circle cx="90.1" cy="45.7" r="3.4"/><circle cx="88.6" cy="50.5" r="3.4"/><circle cx="83.4" cy="50.5" r="3.4"/><circle cx="81.9" cy="45.7" r="3.4"/></g><circle cx="86" cy="47" r="2.5" fill="#fff3b0"/>' },
        { emoji: "👒", svg: '<ellipse cx="60" cy="49" rx="40" ry="8" fill="#ffe08a" stroke="#d9a53a" stroke-width="2"/><path d="M40 48q0-26 20-26t20 26z" fill="#ffe8a8" stroke="#d9a53a" stroke-width="2"/><path d="M40 44q20 7 40 0" stroke="#ff7f9f" stroke-width="5" fill="none"/>' },
        { emoji: "🍁", svg: '<path d="M34 50q4-22 26-24 22 2 26 24z" fill="#d98a4c" stroke="#9c5a26" stroke-width="2"/><path d="M34 50q26-8 52 0" stroke="#7a4420" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M74 24l3 7 7-1-4 6 6 5-8 1-1 8-5-6-7 4 2-8-7-3 7-3-1-7 6 4z" fill="#e0523f" stroke="#a5301f" stroke-width="1.4"/>' },
        { emoji: "❄️", svg: '<path d="M34 48q0-28 26-28t26 28z" fill="#7fb4e8" stroke="#4b7fb5" stroke-width="2"/><path d="M42 40l4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5" fill="none" stroke="#fff" stroke-width="2.4"/><rect x="30" y="44" width="60" height="10" rx="5" fill="#fff" stroke="#b9d0e6" stroke-width="1.6"/><circle cx="60" cy="17" r="7.5" fill="#fff" stroke="#b9d0e6" stroke-width="1.6"/>' }] }],
      ["uhrzeithut", "🎩", "Hut nach Uhrzeit", "Morgens Kaffee, abends Kragen, nachts Zipfel.", { wandel: "tageszeit", formen: [
        { emoji: "☕", svg: '<path d="M42 48V24h34v24z" fill="#fff" stroke="#c9b8a8" stroke-width="2"/><path d="M76 29q12-1 12 7t-12 8" fill="none" stroke="#c9b8a8" stroke-width="4"/><path d="M44 27h30v5H44z" fill="#8a5a3a"/><ellipse cx="59" cy="50" rx="25" ry="4" fill="#fff" stroke="#c9b8a8" stroke-width="2"/><path d="M52 18q-4-4 0-8M61 18q-4-5 0-10M70 18q-4-4 0-8" fill="none" stroke="#c9b8a8" stroke-width="2.4" stroke-linecap="round"/>' },
        { emoji: "🧢", svg: '<path d="M36 49q0-25 24-25t24 25z" fill="#5fb3e8" stroke="#3a7fae" stroke-width="2"/><path d="M34 49q-14 1-18 7 18 3 40-3z" fill="#3f8fc4" stroke="#3a7fae" stroke-width="1.8"/><circle cx="60" cy="24" r="3" fill="#ffd36b"/><path d="M60 25v23" stroke="#3a7fae" stroke-width="1.4"/>' },
        { emoji: "🎩", svg: '<ellipse cx="60" cy="49" rx="32" ry="6" fill="#4a4258" stroke="#2c2636" stroke-width="1.6"/><path d="M42 48V18q18-6 36 0v30z" fill="#5a5069" stroke="#2c2636" stroke-width="1.6"/><path d="M42 40q18 6 36 0v7q-18 6-36 0z" fill="#e0456f"/>' },
        { emoji: "🌙", svg: '<path d="M34 50Q40 20 66 18q26 0 32 26-10-10-20-6l6 12z" fill="#7b88dc" stroke="#4b58a8" stroke-width="2" stroke-linejoin="round"/><rect x="31" y="44" width="56" height="10" rx="5" fill="#fff" stroke="#c3caf0" stroke-width="1.6"/><circle cx="98" cy="47" r="6" fill="#fff" stroke="#c3caf0" stroke-width="1.6"/><path d="M52 30L53.5 32.5L56 34L53.5 35.5L52 38L50.5 35.5L48 34L50.5 32.5Z" fill="#ffe680"/><path d="M68 24.6L69.3 26.7L71.4 28L69.3 29.3L68 31.4L66.7 29.3L64.6 28L66.7 26.7Z" fill="#ffe680"/>' }] }],
      ["hutderwoche", "👒", "Hut der Woche", "Sieben Stück, alle im selben Karton. Der Karton ist schwer.", { wandel: "wochentag", formen: [["#8f97a8", "#5f6778", "#c9ced9"], ["#e0687f", "#a83f56", "#ffd0d8"], ["#5fae7a", "#3a7f55", "#d5f2dc"], ["#5b8fd9", "#38629e", "#d6e6ff"], ["#ffb53d", "#c27f12", "#fff0c9"], ["#b06fd9", "#7d47a1", "#f0dcff"], ["#ffffff", "#c9b0bd", "#ff9ec6"]].map(([f, r, band]) => ({
        svg: `<ellipse cx="60" cy="49" rx="36" ry="7" fill="${f}" stroke="${r}" stroke-width="2"/><path d="M41 48q-1-24 19-25 20 1 19 25z" fill="${f}" stroke="${r}" stroke-width="2"/><path d="M41 42q19 7 38 0v6q-19 7-38 0z" fill="${band}" stroke="${r}" stroke-width="1"/><path d="M80 44q9-14 3-24-9 8-6 23z" fill="${band}" stroke="${r}" stroke-width="1.4"/>` })) }],
    ],
    hals: [
      ["wochenkrawatte", "👔", "Krawatte für jeden Tag", "Montag streng, Freitag Ananas.", { wandel: "wochentag", formen: [
        ["#5f6778", ""], ["#3f6fb5", '<path d="M54 106l12-4M53 113l14-5" stroke="#fff" stroke-width="2.4"/>'], ["#c2425a", '<g fill="#fff"><circle cx="58" cy="105" r="1.6"/><circle cx="62" cy="110" r="1.6"/><circle cx="59" cy="115" r="1.4"/></g>'], ["#3f8f5f", '<path d="M56 103l8 8M64 103l-8 8" stroke="#d5f2dc" stroke-width="2"/>'],
        ["#ffb53d", '<ellipse cx="60" cy="110" rx="3.6" ry="5" fill="#ffe066" stroke="#c27f12"/><path d="M57 105q3-5 6 0" fill="none" stroke="#3f8f5f" stroke-width="2.4"/>'], ["#8a5fd6", '<path d="M60 104L61.5 106.5L64 108L61.5 109.5L60 112L58.5 109.5L56 108L58.5 106.5Z" fill="#ffe680"/>'], ["#ff8cc6", '<g fill="#ffffff"><circle cx="60" cy="106.3" r="2.1"/><circle cx="62.6" cy="108.2" r="2.1"/><circle cx="61.6" cy="111.2" r="2.1"/><circle cx="58.4" cy="111.2" r="2.1"/><circle cx="57.4" cy="108.2" r="2.1"/></g><circle cx="60" cy="109" r="1.6" fill="#fff3b0"/>']].map(([f, zier]) => ({ svg: `<path d="M53 94h14l-4 7h-6z" fill="${f}" stroke="rgba(0,0,0,.25)" stroke-width="1.4"/><path d="M57 101h6l6 14-9 6-9-6z" fill="${f}" stroke="rgba(0,0,0,.25)" stroke-width="1.4"/>${zier}` })) }],
      ["saisonkragen", "🧣", "Kragen der Saison", "Blüten, Muscheln, Laub oder Wolle. Mochi friert nie.", { wandel: "jahreszeit", formen: [
        { emoji: "🌸", svg: '<path d="M28 96q32 20 64 0" fill="none" stroke="#6fbf73" stroke-width="4"/><g fill="#ff9ec6"><circle cx="32" cy="94.3" r="2.9"/><circle cx="35.5" cy="96.9" r="2.9"/><circle cx="34.2" cy="101" r="2.9"/><circle cx="29.8" cy="101" r="2.9"/><circle cx="28.5" cy="96.9" r="2.9"/></g><circle cx="32" cy="98" r="2.2" fill="#fff3b0"/><g fill="#ffffff"><circle cx="46" cy="100.3" r="2.9"/><circle cx="49.5" cy="102.9" r="2.9"/><circle cx="48.2" cy="107" r="2.9"/><circle cx="43.8" cy="107" r="2.9"/><circle cx="42.5" cy="102.9" r="2.9"/></g><circle cx="46" cy="104" r="2.2" fill="#fff3b0"/><g fill="#ffd36b"><circle cx="60" cy="102.9" r="3.2"/><circle cx="63.9" cy="105.7" r="3.2"/><circle cx="62.4" cy="110.3" r="3.2"/><circle cx="57.6" cy="110.3" r="3.2"/><circle cx="56.1" cy="105.7" r="3.2"/></g><circle cx="60" cy="107" r="2.4" fill="#ff8cc6"/><g fill="#ffffff"><circle cx="74" cy="100.3" r="2.9"/><circle cx="77.5" cy="102.9" r="2.9"/><circle cx="76.2" cy="107" r="2.9"/><circle cx="71.8" cy="107" r="2.9"/><circle cx="70.5" cy="102.9" r="2.9"/></g><circle cx="74" cy="104" r="2.2" fill="#fff3b0"/><g fill="#ff9ec6"><circle cx="88" cy="94.3" r="2.9"/><circle cx="91.5" cy="96.9" r="2.9"/><circle cx="90.2" cy="101" r="2.9"/><circle cx="85.8" cy="101" r="2.9"/><circle cx="84.5" cy="96.9" r="2.9"/></g><circle cx="88" cy="98" r="2.2" fill="#fff3b0"/>' },
        { emoji: "🐚", svg: '<path d="M28 95q32 22 64 0" fill="none" stroke="#c9a878" stroke-width="3"/><g stroke="#c98f6b" stroke-width="1.4"><path d="M33 97q-6 8 2 11 7-2 5-10z" fill="#ffd9c2"/><path d="M55 104q-6 10 5 13 11-3 5-13z" fill="#ffb8a3"/><path d="M80 97q-2 8 5 10 8-3 2-11z" fill="#ffd9c2"/></g><circle cx="47" cy="104" r="3.4" fill="#fff" stroke="#c9d6e0"/><circle cx="73" cy="104" r="3.4" fill="#fff" stroke="#c9d6e0"/>' },
        { emoji: "🍂", svg: '<path d="M28 95q32 22 64 0" fill="none" stroke="#8a5a2b" stroke-width="3.4"/><g stroke="#8a4a1c" stroke-width="1.2"><path d="M32 96q-8 6-3 14 9-3 7-13z" fill="#e0792f"/><path d="M46 102q-7 7-1 14 8-4 6-13z" fill="#e8b53a"/><path d="M60 105q-6 8 0 14 7-5 4-14z" fill="#c9432f"/><path d="M75 102q-3 9 4 13 6-6 0-14z" fill="#e8b53a"/><path d="M88 96q-2 9 5 12 5-7-1-13z" fill="#e0792f"/></g>' },
        { emoji: "🧣", svg: '<path d="M26 92q34 20 68 0l2 9q-36 20-72 0z" fill="#e0455f" stroke="#a82c44" stroke-width="1.8"/><path d="M70 101l10 18-11 3-7-19z" fill="#e0455f" stroke="#a82c44" stroke-width="1.8"/><path d="M36 97l3 9M50 102l1 9M66 103l-1 8M82 98l-3 8M66 110l8-3" stroke="#fff" stroke-width="2.4"/>' }] }],
    ],
    himmel: [
      ["vierhimmel", "🍁", "Vier-Jahreszeiten-Himmel", "Blüten, Sonne, Laub, Schnee. Ohne Fegen.", { farben: ["#ff9ec6"], zeichen: ["🌸"], gang: "fallen", wandel: "jahreszeit", formen: [
        { zeichen: ["🌸", "🌷", "🌼", "🐝"], farben: ["#ff9ec6", "#8fce7a"], gang: "fallen" }, { zeichen: ["☀️", "🍦", "🐬", "⛱️"], farben: ["#ffc93d", "#4aa8e0"], gang: "steigen" }, { zeichen: ["🍁", "🍂", "🌰", "🍄"], farben: ["#d9743a", "#c9432f"], gang: "fallen" }, { zeichen: ["❄️", "❅", "❆", "⛄"], farben: ["#8fbce6", "#b9d6f0"], gang: "fallen" }] }],
      ["echterhimmel", "🌤️", "Der echte Himmel", "Zeigt drinnen, was draußen wäre, wenn du mal rausgingst.", { farben: ["#ffb38a"], zeichen: ["🐦"], gang: "ziehen", wandel: "tageszeit", formen: [
        { zeichen: ["🐦", "☁️", "🌅"], farben: ["#ffb38a", "#ffd9b8"], gang: "ziehen" }, { zeichen: ["☁️", "🕊️", "✈️", "☁️"], farben: ["#8fc4e8", "#c9e4f7"], gang: "ziehen" }, { zeichen: ["🦇", "🏮", "✦", "🎐"], farben: ["#e8743b", "#a8559c"], gang: "steigen" }, { zeichen: ["★", "✦", "🌙", "⋆", "✧"], farben: ["#ffd36b", "#a9b4ff"], gang: "funkeln" }] }],
      ["wochenhimmel", "🎏", "Himmel der Woche", "Montags Kaffee, freitags Konfetti.", { farben: ["#a9744f"], zeichen: ["☕"], gang: "fallen", wandel: "wochentag", formen: [
        { zeichen: ["☕", "💤", "☕"], farben: ["#a9744f"], gang: "fallen" }, { zeichen: ["📎", "✏️", "📌"], farben: ["#7f8fa8", "#5b8fd9"], gang: "fallen" }, { zeichen: ["⛰️", "🐐", "🌤️"], farben: ["#7fae6b"], gang: "ziehen" }, { zeichen: ["⚡", "🔔", "✦"], farben: ["#ffc93d", "#5b6fd9"], gang: "funkeln" },
        { zeichen: ["🎉", "🎊", "🎈", "🥳"], farben: ["#ff6fb0", "#ffc93d", "#5fc48f"], gang: "steigen" }, { zeichen: ["🛒", "🧽", "🛋️", "🍕"], farben: ["#5fb3a6"], gang: "steigen" }, { zeichen: ["🥐", "📰", "☁️", "🛏️"], farben: ["#e0a85f", "#c9b8e8"], gang: "ziehen" }] }],
    ],
    effekt: [
      ["saisonfunken", "🌷", "Funken der Saison", "Jeder Klick passt zum Kalender.", { farben: ["#ff9ec6"], zeichen: ["🌸"], extra: 3, wandel: "jahreszeit", formen: [
        { zeichen: ["🌸", "🌱", "✿"], farben: ["#ff9ec6", "#8fce7a"] }, { zeichen: ["🍓", "☀️", "🍋"], farben: ["#ff6b6b", "#ffd23f"] }, { zeichen: ["🍁", "🌰", "🍄"], farben: ["#d9743a", "#a8522c"] }, { zeichen: ["❄️", "❅", "✦"], farben: ["#8fbce6", "#dfefff"] }] }],
      ["wochenfunken", "🗓️", "Funken der Woche", "Montags müde, freitags völlig drüber.", { farben: ["#a39cb0"], zeichen: ["💤"], extra: 3, wandel: "wochentag", formen: [
        { zeichen: ["💤", "☕"], farben: ["#a39cb0", "#a9744f"] }, { zeichen: ["📎", "✦"], farben: ["#5b8fd9"] }, { zeichen: ["⛰️", "🚩"], farben: ["#7fae6b"] }, { zeichen: ["⚡", "✧"], farben: ["#ffc93d"] }, { zeichen: ["🎉", "🎊", "🥳"], farben: ["#ff6fb0", "#ffc93d", "#5fc48f"] }, { zeichen: ["🍕", "🎮", "🛋️"], farben: ["#e8743b", "#5a63d8"] }, { zeichen: ["🥐", "☁️", "♡"], farben: ["#e0a85f", "#f7a8c4"] }] }],
      ["stundenfunken", "⏳", "Funken der Stunde", "Alle sechzig Minuten etwas Neues. Wie bei Oma.", { farben: ["#ff6fb0"], zeichen: ["♥"], extra: 4, wandel: "stunde", formen: [
        { zeichen: ["♥", "♡", "💕"], farben: ["#ff6fb0", "#ff9ad5"] }, { zeichen: ["★", "✦", "☆"], farben: ["#ffc93d", "#ffe680"] }, { zeichen: ["♪", "♫", "♬"], farben: ["#7f6be8", "#b69cff"] }, { zeichen: ["🫧", "○", "◦"], farben: ["#6fc4e8", "#b8e6f7"] }, { zeichen: ["🍀", "🌿", "☘"], farben: ["#5fae6b", "#a6d98a"] }, { zeichen: ["§", "⚖️", "¶"], farben: ["#8a6fd6", "#c98f3a"] }] }],
    ],
    zeiger: [
      ["ampelzeiger", "🚦", "Ampel-Zeiger", "Springt jede Stunde um. Bei Rot bitte nur schauen.", { farben: ["#e5484d", "#ffffff"], wandel: "stunde", formen: [{ farben: ["#e5484d", "#ffffff"], text: "Gerade Rot. Klicken auf eigene Gefahr." }, { farben: ["#ffc23d", "#6b4a00"], text: "Gerade Gelb. Beeilen oder bremsen, beides falsch." }, { farben: ["#3fae5f", "#ffffff"], text: "Gerade Grün. Freie Fahrt für freie Mäuse!" }] }],
      ["bedarfszeiger", "☕", "Der Bedarfszeiger", "Zeigt, was du gerade brauchst.", { farben: ["#8a5a3a", "#fff3e0"], wandel: "tageszeit", formen: [{ emoji: "☕", farben: ["#8a5a3a", "#fff3e0"], text: "Kaffee." }, { emoji: "🥪", farben: ["#e0a53a", "#fff8e0"], text: "Ein belegtes Brot." }, { emoji: "🛋️", farben: ["#5fae8a", "#ffffff"], text: "Ein Sofa." }, { emoji: "💤", farben: ["#6f7de0", "#ffffff"], text: "Schlaf. Dringend." }] }],
      ["saisonzeiger", "🍃", "Jahreszeiten-Zeiger", "Blüht, schwitzt, raschelt und friert.", { farben: ["#ff8cb8", "#ffffff"], wandel: "jahreszeit", formen: [{ emoji: "🌷", farben: ["#ff8cb8", "#ffffff"] }, { emoji: "🌞", farben: ["#ffc93d", "#c25e00"] }, { emoji: "🍁", farben: ["#d9632f", "#ffffff"] }, { emoji: "❄️", farben: ["#7fb8ea", "#ffffff"] }] }],
    ],
    muster: [
      ["tapetenwechsel", "🖼️", "Tapetenwechsel", "Den hast du gebraucht. Ab jetzt jeden Tag.", { k: 40, m: '<circle cx="10" cy="10" r="5" fill="A"/><circle cx="30" cy="30" r="5" fill="B"/>', wandel: "tag", formen: [
        { k: 40, m: '<circle cx="10" cy="10" r="5" fill="A"/><circle cx="30" cy="30" r="5" fill="B"/>' },
        { k: 32, m: '<path d="M0 4h32" stroke="A" stroke-width="5"/><path d="M0 20h32" stroke="B" stroke-width="5"/>' },
        { k: 36, m: '<path d="M0 12l9-8 9 8 9-8 9 8" fill="none" stroke="A" stroke-width="4"/><path d="M0 30l9-8 9 8 9-8 9 8" fill="none" stroke="B" stroke-width="4"/>' },
        { k: 40, m: '<rect width="20" height="20" fill="A" opacity=".55"/><rect x="20" y="20" width="20" height="20" fill="B" opacity=".55"/>' },
        { k: 44, m: '<path d="M22 4l4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1z" fill="A"/><circle cx="4" cy="40" r="3" fill="B"/><circle cx="40" cy="40" r="3" fill="B"/>' },
        { k: 48, m: '<path d="M0 12q12-10 24 0t24 0M0 36q12-10 24 0t24 0" fill="none" stroke="A" stroke-width="4"/><path d="M0 24q12-10 24 0t24 0" fill="none" stroke="B" stroke-width="3"/>' }] }],
      ["fensterbank", "🪟", "Fensterbank", "Was gerade blüht, reift, fällt oder klirrt.", { k: 56, m: '<circle cx="14" cy="14" r="6" fill="A"/>', wandel: "jahreszeit", formen: [
        { k: 56, m: '<g fill="A"><circle cx="14" cy="8" r="5"/><circle cx="20" cy="14" r="5"/><circle cx="14" cy="20" r="5"/><circle cx="8" cy="14" r="5"/></g><circle cx="14" cy="14" r="3.4" fill="B"/><g fill="B"><circle cx="42" cy="36" r="4"/><circle cx="47" cy="41" r="4"/><circle cx="42" cy="46" r="4"/><circle cx="37" cy="41" r="4"/></g><circle cx="42" cy="41" r="2.6" fill="A"/>' },
        { k: 56, m: '<ellipse cx="15" cy="15" rx="9" ry="7" fill="A" transform="rotate(-25 15 15)"/><path d="M22 9q5-5 9-2-2 5-9 2z" fill="B"/><circle cx="42" cy="41" r="8" fill="none" stroke="B" stroke-width="3"/><path d="M42 33v16M34 41h16" stroke="B" stroke-width="2"/>' },
        { k: 56, m: '<path d="M14 26q-9-9 0-22 9 13 0 22z" fill="A"/><path d="M14 30V8" stroke="B" stroke-width="1.8"/><path d="M42 54q-11-7-4-22 13 9 4 22z" fill="B"/><path d="M42 56l-3-20" stroke="A" stroke-width="1.8"/>' },
        { k: 56, m: '<path d="M14 4v20M5 9l18 10M23 9L5 19" stroke="A" stroke-width="2.6" stroke-linecap="round"/><path d="M42 32v18M34 36l16 10M50 36L34 46" stroke="B" stroke-width="2.4" stroke-linecap="round"/><circle cx="42" cy="12" r="2.4" fill="B"/><circle cx="14" cy="42" r="2.4" fill="A"/>' }] }],
    ],
    spruch: [
      ["wochenmochi", "📅", "Mochi hat Wochentage", "Jeden Tag eine andere Verfassung.", { wandel: "wochentag", formen: [
        { sprueche: ["Montag. Ich sage nichts weiter.", "Wer hat den Montag erfunden? Name, Anschrift?", "Heute zählt Anwesenheit als Leistung.", "Kaffee. Dann Akten. Dann wieder Kaffee.", "Ich bin wach. Meine Ohren noch nicht.", "Montags gilt Kuscheln als Notwehr.", "Wir schaffen das. Morgen.", "Noch vier Tage. Ich zähle mit."] },
        { sprueche: ["Dienstag! Der Montag mit Übung.", "Heute wird was weggeschafft. Eine Möhre zum Beispiel.", "Dienstags bin ich tatkräftig. Bis elf.", "Läuft! Also … geht. Also … sitzt.", "Niemand schreibt Lieder über den Dienstag. Schade!", "Heute ist ein guter Tag für Ablage.", "Schon zwei Tage geschafft. Fast.", "Wir sind im Rhythmus! Ich hoppel links."] },
        { sprueche: ["Bergfest! Ich hab ein Fähnchen dabei.", "Mittwoch. Ab jetzt rollt es bergab.", "Oben angekommen! Aussicht: Akten.", "Halbzeit! Orangenstückchen?", "Von hier oben sieht man schon den Freitag!", "Ich jodel gleich.", "Mitte der Woche, Mitte des Kekses.", "Kurz durchatmen. Schöne Bergluft hier."] },
        { sprueche: ["Donnerstag ist der kleine Freitag.", "Ich rieche schon Wochenende.", "Noch ein Mal schlafen!", "Heute doppelt so viel Vorfreude.", "Donnerwetter, schon Donnerstag!", "Morgen um die Zeit sind wir fast weg.", "Wir haben die Kurve gekriegt.", "Durchhalten! Mit Schleifchen."] },
        { sprueche: ["FREITAG! Ich wiederhole: FREITAG!", "Ab eins macht jede*r seins.", "Wer jetzt noch eine Mail schreibt, meint es ernst.", "Konfetti liegt bereit.", "Ich hab die Ohren schon im Wochenende.", "Heute sagen wir zu nichts mehr Nein.", "Letzte Akte, dann Möhrchen!", "Tanz! Tanz! Tanz!"] },
        { sprueche: ["Samstag und du bist hier? Respekt. Und Sorge.", "Heute darf die Schleife schief sitzen.", "Wir könnten auch gar nichts machen.", "Ich trag heute Freizeitfell.", "Wochenende! Die Akten sind auch müde.", "Erst einkaufen, dann einschlafen.", "Samstags gilt: Frühstück bis drei.", "Leise. Das Büro schläft."] },
        { sprueche: ["Sonntag. Alles in Zeitlupe.", "Heute ist Flauschpflicht.", "Bitte flüstern, die Paragrafen ruhen.", "Ich hab Croissantkrümel im Fell.", "Kein Stress. Steht so in der Hausordnung.", "Sonntags arbeitet hier nur die Heizung.", "Noch mal umdrehen?", "Morgen ist … ach, sag es nicht."] }] }],
      ["uhrzeitmochi", "🕰️", "Mochi nach Uhrzeit", "Von Morgenmuffel bis Mondsüchtig in 24 Stunden.", { wandel: "tageszeit", formen: [
        { sprueche: ["Guten Mor… *gähn* …gen.", "Erst strecken. Dann denken.", "Hast du schon gefrühstückt? Ich zweimal.", "Die Sonne ist auch schon im Büro.", "Wir fangen ganz langsam an, ja?", "Morgenstund hat Möhr’ im Mund.", "Ich hab das Bett gemacht. Mit mir drin.", "Frisch gebürstet und bereit!"] },
        { sprueche: ["Mittag! Was gibt’s? Was gibt’s? Was gibt’s?", "Mein Magen hat Einspruch eingelegt.", "Nach dem Essen soll man ruhn. Sagt das Gesetz. Bestimmt.", "Volle Fahrt! Halber Akku.", "Einmal um den Block hoppeln?", "Trinken nicht vergessen!", "Hochkonzentriert. Auf den Nachtisch.", "Zwischen zwölf und zwei bin ich nicht rechtsfähig."] },
        { sprueche: ["Der Tag legt schon die Füße hoch.", "Was du heute nicht schaffst, wohnt morgen auch noch hier.", "Schau, das Licht wird golden!", "Feierabend ist, wenn die Schleife ab ist.", "Hast du heute schon etwas Schönes gemacht?", "Ich zähl die Lichter gegenüber. Drei sind noch wach.", "Noch eins, dann Schluss. Ehrlich.", "Gute Arbeit heute. Doch, wirklich."] },
        { sprueche: ["Pssst. Die Buchstaben schlafen schon.", "Nachts sind alle Akten grau.", "Ich leuchte dir. Mit den Augen.", "Der Mond hat auch noch Licht an.", "Wer jetzt noch arbeitet, bekommt eine Decke von mir.", "Uhu. Das war ich.", "Um diese Zeit reden die Topfpflanzen.", "Ab ins Bett. Ich halte hier die Stellung."] }] }],
    ],
    klick: [
      ["tonleiter", "🎹", "Die Wochen-Tonleiter", "Montag ganz unten, Sonntag ganz oben.", { wandel: "wochentag", formen: [262, 294, 330, 349, 392, 440, 494].map((f) => ({ klang: [["t", f, f, 0, 0.22, 0.5], ["s", f * 2, f * 2, 0.02, 0.16, 0.16]] })) }],
      ["ueberraschungsklick", "🎁", "Überraschungsklick", "Klingt jede Stunde anders. Mochi erschrickt jede Stunde neu.", { wandel: "stunde", formen: [
        { klang: [["s", 900, 1500, 0, 0.08, 0.4]] }, { klang: [["t", 220, 110, 0, 0.18, 0.5]] }, { klang: [["q", 520, 520, 0, 0.06, 0.4], ["q", 780, 780, 0.08, 0.08, 0.4]] }, { klang: [["r", 1200, 400, 0, 0.12, 0.35], ["t", 300, 500, 0.06, 0.1, 0.35]] }, { klang: [["t", 660, 990, 0, 0.1, 0.4], ["t", 990, 660, 0.1, 0.12, 0.35]] }, { klang: [["s", 1760, 1760, 0, 0.3, 0.3], ["s", 2637, 2637, 0.03, 0.24, 0.12]] }] }],
      ["tageszeitklick", "🐓", "Klick zur Uhrzeit", "Morgens Vogel, mittags Teller, abends Grille, nachts Eule.", { wandel: "tageszeit", formen: [
        { klang: [["s", 2200, 3000, 0, 0.07, 0.35], ["s", 2600, 3400, 0.1, 0.08, 0.3]] }, { klang: [["t", 1900, 1850, 0, 0.14, 0.3], ["s", 3100, 3050, 0.01, 0.2, 0.18]] }, { klang: [["s", 4200, 4200, 0, 0.05, 0.22], ["s", 4200, 4200, 0.07, 0.05, 0.22], ["s", 4200, 4200, 0.14, 0.05, 0.22]] }, { klang: [["s", 420, 380, 0, 0.16, 0.45], ["s", 400, 340, 0.22, 0.26, 0.45]] }] }],
    ],
    melodie: [
      ["uhrzeitlied", "🕰️", "Das Lied zur Uhrzeit", "Morgens ruft der Kuckuck, nachts rudert ein Boot.", { wandel: "tageszeit", formen: [
        { welle: "s", tempo: 168, noten: "G4 E4:2 G4 E4:2 D4 C4 D4 C4:3 | D4 D4 E4 F4:2 D4 E4 E4 F4 G4:2 E4 | G4 E4:2 G4 E4:2 F4 E4 D4 C4:3" }, { welle: "t", tempo: 208, noten: "C4 D4 E4 F4 G4 G4 G4 G4 | A4 F4 C5 A4 G4:4" },
        { welle: "t", tempo: 200, noten: "C4 E4 F4 G4:4 | C4 E4 F4 G4:4 | C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4" }, { welle: "s", tempo: 150, noten: "C4:1.5 C4:1.5 C4 D4:.5 E4:1.5 | E4 D4:.5 E4 F4:.5 G4:3 | G4 F4:.5 E4 D4:.5 C4:3" }] }],
      ["wochenlied", "🎵", "Sieben Lieder für sieben Tage", "Montags zieht man in die weite Welt hinein.", { wandel: "wochentag", formen: [
        { welle: "t", tempo: 200, noten: "G4 E4 E4:2 F4 D4 D4:2 | C4 D4 E4 F4 G4 G4 G4:2" }, { welle: "t", tempo: 200, noten: "G4:2 F4:2 E4:4 | D4 E4 F4 D4 C4:4" }, { welle: "t", tempo: 200, noten: "G4:1.5 A4:.5 G4 F4 E4 F4 G4:2 | D4 E4 F4:2 E4 F4 G4:2" }, { welle: "s", tempo: 200, noten: "E4 D4 C4 D4 E4 E4 E4:2 | D4 D4 D4:2 E4 G4 G4:2" },
        { welle: "t", tempo: 230, noten: "C5 C5 D5 E5 C5 E5 D5 G4 | C5 C5 D5 E5 C5:2 B4:2" }, { welle: "t", tempo: 200, noten: "C5 C5 C5 G4 A4 A4 G4:2 | E5 E5 D5 D5 C5:4" }, { welle: "s", tempo: 120, noten: "G4 C5:2 E5:.5 C5:.5 E5:2 D5 C5:2 | A4 G4:3" }] }],
    ],
  },
});

// ---------- Wanderpokale: gibt es nur ein Mal, und wer ihn findet, nimmt ihn mit ----------
album({ id: "pokale", name: "Pokalschrank", emoji: "🏆", grad: "wander", text: "Bitte nicht zu sehr ans Herz hängen. Der nächste Name steht schon halb drauf." }, {
  wander: {
    sticker: [
      ["goldlocher", "🏆", "Der Goldene Locher", "Wer ihn hat, sieht durch. Durch zwei Löcher.", "📎"],
      ["wanderkaktus", "🌵", "Der Wanderkaktus", "Niemand will ihn gießen. Alle wollen ihn haben.", "🥾"],
      ["wanderschuh", "🥾", "Der Wanderschuh", "Steht nie lange in einer Ecke. Riecht auch so.", "🏆"],
      ["keksteller", "🍪", "Die Kanzlei-Keksdose", "Leer. Aber dieser Duft!", "🏆"],
      ["fernbedienung", "📺", "Die Fernbedienung", "Wer sie hat, bestimmt. Wer nicht, meckert.", "🏆"],
      ["fensterplatz", "🪟", "Der Platz am Fenster", "Morgens belegt, mittags umkämpft, abends vergessen.", "🏆"],
      ["chefsessel", "🪑", "Der Chefsessel", "Dreht sich. Quietscht. Verleiht Autorität.", "👑 kopf"],
      ["vordertuer", "🅿️", "Der Parkplatz direkt vor der Tür", "Weggefahren, Platz vergangen.", "🏆"],
      ["heilertasse", "☕", "Die Tasse mit dem heilen Henkel", "Die anderen zwölf kippeln.", "🏆"],
      ["naschschluessel", "🔑", "Schlüssel zum Süßigkeitenschrank", "Große Macht. Große Verantwortung. Große Hose.", "🍬"],
      ["letzteswort", "💬", "Das letzte Wort", "Du hast es. Noch.", "🏆"],
      ["heizung", "🌡️", "Herrschaft über das Thermostat", "19 Grad sind genug. 23 Grad sind genug. Je nachdem.", "👑 kopf"],
    ],
    titel: [
      ["platzhirsch", "🦌", "Platzhirsch auf Abruf", "Bis jemand mit größerem Geweih kommt."],
      ["augenblick", "📸", "Mitarbeiter*in des Augenblicks", "Der Monat war zu lang."],
      ["rollstuhlrennen", "🪑", "Amtierende*r Meister*in im Bürostuhlrennen", "Strecke: Kopierer bis Teeküche."],
      ["hierstehich", "🥇", "Steht gerade ganz oben", "Bitte winken, es geht schnell vorbei."],
    ],
    hut: [["wanderkrone", "👑", "Die Wanderkrone", "Hat eigene Schuhe. Das hätte dich warnen sollen.", { svg: '<path d="M34 46L38 22 49 34 60 16 71 34 82 22 86 46z" fill="#ffd64d" stroke="#c98f00" stroke-width="2.2" stroke-linejoin="round"/><rect x="33" y="42" width="54" height="8" rx="3" fill="#ffc21f" stroke="#c98f00" stroke-width="1.8"/><circle cx="60" cy="33" r="4" fill="#e0455f"/><circle cx="45" cy="37" r="2.8" fill="#4d9dff"/><circle cx="75" cy="37" r="2.8" fill="#4d9dff"/><path d="M45 50v6h-7M75 50v6h7" fill="none" stroke="#7a4a1c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' }]],
    hals: [["siegerschaerpe", "🎗️", "Siegerschärpe", "Vorne steht dein Name. Hinten stehen die von vorher.", { svg: '<path d="M19 88Q44 107 82 103l1 9Q42 117 16 97z" fill="#e0455f" stroke="#a82c44" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 93q24 17 58 15" fill="none" stroke="#ffd36b" stroke-width="2.4" stroke-dasharray="5 3"/><circle cx="81" cy="107" r="8" fill="#ffd64d" stroke="#c98f00" stroke-width="1.8"/><path d="M81 102L82.9 105.1L86 107L82.9 108.9L81 112L79.1 108.9L76 107L79.1 105.1Z" fill="#ffffff"/>' }]],
    fell: [["goldhase", "🐰", "Der Goldene Hase", "Kein Schokoladenhase. Bitte nicht auswickeln.", { farben: ["#ffe08a", "#c9942b"], muster: "glasur", mf: "#fff3c4", innen: "#ffc94d" }]],
    design: [["siegertreppchen", "🥇", "Siegertreppchen", "Gold, Samt und ein bisschen Gedränge auf Stufe eins.", { farben: ["#b8862b", "#a3264f"], flair: "glanz" }]],
    himmel: [["siegesparade", "🎊", "Siegesparade", "Alles jubelt. Heute für dich, morgen für wen auch immer.", { zeichen: ["🏆", "🎊", "★", "🎉", "♕"], farben: ["#d9a514", "#e0455f", "#5b8fd9"], gang: "fallen" }]],
    effekt: [["ruhm", "🌟", "Fünf Minuten Ruhm", "Blitzlicht bei jedem Klick. Gehört leider nicht dir.", { zeichen: ["🏆", "📸", "★", "✦"], farben: ["#ffd23f", "#ffffff", "#e0455f"], extra: 5 }]],
    klick: [["siegersprung", "🥇", "Siegersprung", "Klingt nach Stufe eins.", { klang: [["t", 523, 523, 0, 0.09, 0.4], ["t", 659, 659, 0.09, 0.09, 0.4], ["t", 784, 784, 0.18, 0.09, 0.4], ["t", 1047, 1047, 0.27, 0.32, 0.42]] }]],
  },
});

// ---------- Geschenke: darf man nicht behalten, nur verschenken ----------
album({ id: "gabentisch", name: "Gabentisch", emoji: "🎁", grad: "geschenk", text: "Alles hier hat dir jemand gegeben. Sogar die Socken." }, {
  geschenk: {
    sticker: [
      ["freundschaftsband", "🧶", "Freundschaftsband", "Selbst geknüpft. Hält länger als jeder Vertrag.", "💞"],
      ["gutscheinheft", "🎟️", "Gutscheinheft", "Einlösbar für: ein Mal Abwaschen. Gültig bis gestern."],
      ["selbstgebacken", "🥧", "Selbst Gebackenes", "Innen roh, außen Kohle, in der Mitte Liebe."],
      ["mixtape", "📼", "Mixtape", "Seite A: Gefühle. Seite B: Walgesang.", "💝"],
      ["urlaubsmuschel", "🐚", "Muschel mit Meeresrauschen", "Eigentlich hörst du nur dein eigenes Ohr. Trotzdem schön.", "🎀"],
      ["gepressterklee", "🍀", "Gepresstes Kleeblatt", "Vierblättrig. Aus dem Strafgesetzbuch, Seite 212.", "📖"],
      ["guterstift", "🖊️", "Der gute Stift", "Der eine, der wirklich schreibt. Wer den hergibt, meint es ernst.", "🎀"],
      ["handbrief", "💌", "Handgeschriebener Brief", "Mit Klecks, Streichung und echtem Gefühl.", "🖋️"],
      ["omasocken", "🧦", "Socken von Oma", "Kratzen vor Liebe.", "👵"],
      ["ableger", "🪴", "Ableger", "Ein Kind der Topfpflanze aus dem dritten Stock.", "🎀"],
      ["halberkeks", "🍪", "Ein halber Keks", "Halb gegessen ist auch gegeben.", "💞"],
      ["krimskrams", "🛍️", "Tüte voll Krimskrams", "Da ist bestimmt etwas Brauchbares dabei. Bestimmt."],
      ["kleineskarussell", "🎠", "Kleines Karussell", "Dreht sich, klimpert, macht Erwachsene still.", "🎁"],
      ["festeumarmung", "🫂", "Eine feste Umarmung", "Einmal drücken, hält den ganzen Tag."],
      ["ehrlicherapplaus", "👏", "Ehrlicher Applaus", "Nur für dich. Im Stehen. Mit Akte unterm Arm."],
      ["grosseslob", "💯", "Ein großes Lob", "Ganz ohne „aber“ dahinter. Sehr selten."],
      ["einestunde", "⌛", "Eine Stunde Zeit", "Das Teuerste, was es hier gibt."],
      ["letztesstueck", "🍰", "Das letzte Stück Kuchen", "Freiwillig abgegeben. Es gibt noch Wunder.", "💝"],
      ["ohneanlass", "💐", "Blumen ohne Anlass", "Verdächtig. Aber schön.", "🎀"],
      ["gerahmt", "🖼️", "Gerahmtes Foto", "Ihr zwei. Alle blinzeln."],
      ["singfisch", "🐟", "Singender Wandfisch", "Zum dritten Mal weiterverschenkt. Er singt noch.", "🎵"],
      ["duftkerze", "🕯️", "Duftkerze „Frische Akte“", "Riecht nach Papier und Verantwortung.", "🎀"],
      ["tausendteile", "🧩", "Puzzle, 1000 Teile", "999, wenn man ehrlich ist.", "🎁"],
      ["topflappen", "🧤", "Gehäkelter Topflappen", "Ist auch ein Untersetzer. Und eine Mütze für Mochi.", "💝"],
      ["glueckscent", "🪙", "Der Glückscent", "Auf der Straße gefunden, von Herzen weitergegeben.", "🍀"],
      ["lieblingsmurmel", "🔵", "Die Lieblingsmurmel", "Dafür wurde früher eine ganze Pause lang gekämpft.", "🎀"],
      ["ballonamhandgelenk", "🎈", "Luftballon am Handgelenk", "Damit er nicht wegfliegt. Oder du nicht verloren gehst.", "💞"],
      ["pausenbrot", "🥪", "Das bessere Pausenbrot", "Tauschen? Nein. Ich schenk’s dir.", "💝"],
      ["nachbarpaket", "📦", "Paket vom Nachbarn", "Vor drei Wochen angenommen, heute feierlich übergeben."],
      ["wunschzettel", "📜", "Erfüllter Wunschzettel", "Punkt 1: Haken. Punkt 2: Haken. Pony: vertagt.", "🎁"],
      ["schachtelpuppe", "🪆", "Schachtelpuppe", "Ein Geschenk im Geschenk im Geschenk im Geschenk."],
      ["schutzengel", "👼", "Schutzengel für die Handtasche", "Arbeitet nachts und an Feiertagen."],
      ["gluecksauge", "🧿", "Glücksauge", "Passt auf dich auf. Blinzelt nie."],
      ["geheimrezept", "📝", "Omas Geheimrezept", "„Von allem so viel, wie es braucht.“", "🥣"],
      ["windspiel", "🎐", "Windspiel", "Für alle, die zu wenig Geräusche haben."],
      ["freundebuch", "📒", "Freundebuch", "Lieblingsessen: Möhre. Lieblingsfach: Pause.", "💞"],
      ["gutenachtkuss", "💋", "Gutenachtkuss", "Auf die Stirn. Zählt wie zwei Stunden Schlaf."],
      ["wichtelbecher", "🥤", "Becher mit fremdem Vornamen", "Deiner war aus. „Jürgen“ ist aber auch schön.", "🎁"],
      ["restkonfetti", "🎊", "Ein Umschlag voller Konfetti", "Öffnest du ihn im Büro, findest du es noch in Jahren.", "💌"],
      ["ladekabel", "🔌", "Das passende Ladekabel", "Und zwar für genau dein Gerät. Das ist Liebe.", "💞"],
    ],
    titel: [
      ["reichbeschenkt", "🎁", "Wurde reich beschenkt"],
      ["kuehlschrankliebling", "💛", "Lieblingsmensch laut Kühlschrankzettel"],
      ["ohnedich", "🙏", "Ohne dich liefe hier nichts"],
      ["heimlichefans", "💞", "Hat hier heimliche Fans"],
      ["womitverdient", "🥹", "Womit hab ich das verdient?"],
      ["mochiempfiehlt", "🐰", "Von Mochi persönlich empfohlen"],
      ["groesstesstueck", "🍰", "Bekommt immer das größte Stück"],
      ["guterdraht", "📞", "Hat einen guten Draht nach oben"],
    ],
    hut: [
      ["schleife", "🎀", "Geschenkschleife", "Bitte nicht aufziehen. Mochi ist noch drin.", { svg: '<g stroke="#b8325a" stroke-width="2" stroke-linejoin="round"><path d="M58 40Q34 14 26 30q-4 14 32 14z" fill="#ff6f9c"/><path d="M62 40Q86 14 94 30q4 14-32 14z" fill="#ff6f9c"/><path d="M56 44q-10 8-20 8l4 7q14-2 20-12z" fill="#ff8fb3"/><path d="M64 44q10 8 20 8l-4 7q-14-2-20-12z" fill="#ff8fb3"/><rect x="53" y="35" width="14" height="13" rx="5" fill="#ff8fb3"/></g><path d="M34 27q8 3 16 11M86 27q-8 3-16 11" fill="none" stroke="#ffd0e0" stroke-width="2.4" stroke-linecap="round"/>' }],
      ["papierkrone", "👑", "Krone aus Geschenkpapier", "Hoheit für einen Tag. Reißt bei Regen.", { svg: '<path d="M32 50V24l9 10 9-14 10 14 10-14 9 14 9-10v26z" fill="#9fd8f0" stroke="#4f8fae" stroke-width="2" stroke-linejoin="round"/><g fill="#ff8cc6"><circle cx="41" cy="42" r="3"/><circle cx="60" cy="42" r="3"/><circle cx="79" cy="42" r="3"/></g><path d="M48 48l5-9M67 48l5-9" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M78 47h9" stroke="#e8f6fd" stroke-width="5"/>' }],
    ],
    hals: [
      ["lebkuchenherz", "💗", "Lebkuchenherz vom Jahrmarkt", "In Zuckerguss steht „Hasi“. Es ist drei Jahre alt.", { svg: '<path d="M32 90q12 16 28 14 16 2 28-14" fill="none" stroke="#e0455f" stroke-width="3.4"/><path d="M60 119q-19-10-15-18 7-7 15 1 8-8 15-1 4 8-15 18z" fill="#a8683a" stroke="#6f4020" stroke-width="1.6"/><path d="M60 115.5q-15-8-12-13 5-5 12 2 7-7 12-2 3 5-12 13z" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray="3 1.6"/><path d="M53 107q2-3 3 0t3 0 3 0 3 0 2-1" fill="none" stroke="#ffd0e0" stroke-width="2" stroke-linecap="round"/>' }],
      ["halbesherz", "💞", "Halbes Freundschaftsherz", "Die andere Hälfte trägt jemand anderes.", { svg: '<path d="M30 90q14 18 30 15 16 3 30-15" fill="none" stroke="#c9ced9" stroke-width="2.4" stroke-dasharray="4 2"/><path d="M61 103q-9-8-15-1-3 8 14 17l3-5-4-3 4-3z" fill="#ff8fb3" stroke="#c94f7c" stroke-width="1.8" stroke-linejoin="round"/><path d="M50 104q2-2 4-1" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' }],
    ],
    fell: [
      ["geschenkpapier", "🎁", "Geschenkpapier-Mochi", "Raschelt beim Hoppeln. Klebestreifen inklusive.", { farben: ["#e0f0ff", "#7fa8d9"], muster: "herzen", mf: "#ff8fb3" }],
      ["patchworkdecke", "🧵", "Flickendecken-Mochi", "Jede und jeder hat ein Stück beigetragen.", { farben: ["#ffe6d0", "#d99a6c"], muster: "patchwork", mf: "#ff9e9e", innen: "#ffc2ae" }],
    ],
    design: [
      ["gabentisch", "🎄", "Gabentisch", "Goldene Schleife auf Dunkelrot. Bitte nicht schütteln.", { farben: ["#b3263e", "#e8b84a"], flair: "sterne" }],
      ["freundschaft", "💞", "Freundschaftsband", "Drei Farben, tausend Knoten, ein Handgelenk.", { farben: ["#e0608f", "#5fb8c9"], flair: "streifen" }],
    ],
    muster: [
      ["geschenkbaender", "🎀", "Geschenkbänder", "Kreuz und quer und mit Doppelknoten.", { k: 60, m: '<path d="M15 0v60M0 15h60" stroke="A" stroke-width="4"/><path d="M45 0v60M0 45h60" stroke="B" stroke-width="2"/><g fill="A"><ellipse cx="8" cy="10" rx="6" ry="3.6" transform="rotate(35 8 10)"/><ellipse cx="22" cy="10" rx="6" ry="3.6" transform="rotate(-35 22 10)"/><circle cx="15" cy="15" r="3.4"/></g>' }],
    ],
    himmel: [["paketregen", "📦", "Paketregen", "Alles für dich. Bitte einmal unterschreiben.", { zeichen: ["📦", "🎁", "💌", "🎀"], farben: ["#c98f5a", "#e0608f"], gang: "fallen" }]],
    effekt: [
      ["auspacken", "🎁", "Auspackfieber", "Papier fliegt, Schleifen fliegen, Manieren auch.", { zeichen: ["🎁", "🎀", "✦"], farben: ["#e0608f", "#e8b84a"], extra: 3 }],
      ["luftkuesse", "😘", "Luftküsse", "Kommen garantiert an.", { zeichen: ["😘", "💋", "♥"], farben: ["#ff6f9c", "#ffb3cc"] }],
    ],
    klick: [
      ["geschenkrascheln", "🎁", "Geschenkpapier-Rascheln", "Das schönste Geräusch im Dezember.", { klang: [["r", 5200, 3400, 0, 0.09, 0.4], ["r", 6400, 4200, 0.08, 0.12, 0.35], ["r", 4800, 7200, 0.18, 0.14, 0.3]] }],
      ["luftkuss", "💋", "Luftkuss", "Mwah!", { klang: [["s", 700, 1900, 0, 0.09, 0.4], ["r", 3000, 1500, 0.07, 0.05, 0.25]] }],
    ],
    melodie: [["geburtstag", "🎂", "Zum Geburtstag viel Glück", "Einer singt zu hoch. Es ist immer dieselbe Person.", { welle: "t", tempo: 200, noten: "G4:.5 G4:.5 A4 G4 C5 B4:2 | G4:.5 G4:.5 A4 G4 D5 C5:2 | G4:.5 G4:.5 G5 E5 C5 B4 A4:2 | F5:.5 F5:.5 E5 C5 D5 C5:2" }]],
    zeiger: [["schleifenzeiger", "🎀", "Schleifen-Zeiger", "Macht aus jedem Klick eine Kleinigkeit.", { farben: ["#ff6f9c", "#ffffff"], emoji: "🎀" }]],
    freund: [["paulchenpaket", "📦", "Paulchen Paket", "Wurde nie abgeholt. Hat sich selbst zugestellt.", { tier: { form: "wuerfel", f: ["#e6bd88", "#a8763f", "#f8e4c2", "#ff6f9c"], mund: "froh", augen: "gross", extra: "schleife" }, gang: "huepfen", breite: 62, dauer: 18, ton: "wackel", sagt: ["Bitte hier unterschreiben!", "Oben ist oben. Meistens.", "Ich bin der Inhalt.", "Nicht werfen! … Na gut, ein Mal."] }]],
    spruch: [["komplimente", "💐", "Mochi macht Komplimente", "Rot werden erlaubt.", { sprueche: ["Du klickst heute besonders schön.", "Dein Schreibtisch hat Glück mit dir.", "Wenn du lachst, wackeln meine Ohren.", "Ich hab allen erzählt, wie toll du bist. Dem Drucker auch.", "Du bist die beste Seite im ganzen Ordner.", "Mit dir würde ich jede Akte lesen. Fast jede.", "Du riechst nach guten Ideen.", "Ohne dich wäre hier nur Büro.", "Du darfst meine Möhre halten. Das darf sonst niemand.", "Bleib genau so. Oder steh kurz auf und streck dich. Dann bleib so."] }]],
  },
});

// ---------- Orden: nicht zu finden, nur zu verdienen (aufgabe: was zählt, teile: wie viel davon) ----------
const orden = (liste) => liste.map(([id, emoji, name, text, aufgabe, teile]) => [id, emoji, name, text, { mit: "🎖️", aufgabe, teile }]);
album({ id: "ordenskissen", name: "Ordenskissen", emoji: "🎖️", grad: "orden", text: "Dunkelblauer Samt, viel Platz und die Hoffnung auf mehr." }, {
  orden: {
    sticker: orden([
      ["auspacker", "📦", "Orden der Aufgerissenen Pappe", "Für besondere Verdienste um das Altpapier.", "boxen", 25],
      ["hundertschaft", "💯", "Die Hundertschaft", "Hundert Deckel, hundert Mal „Oh!“.", "boxen", 100],
      ["schachtelorden", "🗃️", "Großer Schachtelorden", "Die Müllabfuhr kennt dich inzwischen beim Vornamen.", "boxen", 300],
      ["tausendschoen", "🌼", "Das Tausendschön", "Tausend Funde. Nigel hat mitgezählt. Er wollte nicht.", "boxen", 1000],
      ["boxenolymp", "🏛️", "Einzug in den Boxen-Olymp", "Dort oben gibt es keine Kartonmesser.", "boxen", 2500],
      ["ersterlohn", "💶", "Der erste eigene Lohn", "Wird sofort ausgegeben. So gehört sich das.", "verdient", 2000],
      ["eselorden", "🐴", "Goldesel ehrenhalber", "Frag nicht, wie das funktioniert.", "verdient", 25000],
      ["finanzamt", "🧾", "Das Interesse des Finanzamts", "Man hat da noch eine Frage.", "verdient", 120000],
      ["konjunktur", "📈", "Der Konjunkturorden", "Für die Ankurbelung der Wirtschaft im Alleingang.", "ausgegeben", 10000],
      ["geldbeutelloch", "🕳️", "Loch im Geldbeutel, vergoldet", "Alles, was reinfällt, ist weg. Der Orden bleibt.", "ausgegeben", 60000],
      ["verschwendung", "💸", "Großkreuz der Verschwendung", "Am Hofe von Versailles hätte man genickt.", "ausgegeben", 250000],
      ["notgroschen", "🐖", "Der Notgroschen", "Gespart, ohne schwach zu werden.", "glitzer", 3000],
      ["hortorden", "🐉", "Der Drachenhort", "Du liegst drauf und zischst, wenn jemand guckt.", "glitzer", 15000],
      ["teelehrling", "🍵", "Teelehrling", "Hat Wasser heiß gemacht. Mehrfach.", "aufguesse", 10],
      ["kesselkreuz", "🫖", "Das Kesselverdienstkreuz", "Verliehen für Hartnäckigkeit gegenüber lauwarmen Ergebnissen.", "aufguesse", 60],
      ["teeologe", "🍃", "Doktorwürde der Teeologie", "Liest im Satz. Meistens steht da „nochmal“.", "aufguesse", 200],
      ["maurerkelle", "🧱", "Die Maurerkelle am Band", "Stein auf Stein für alle.", "bausteine", 10],
      ["richtkrone", "🏗️", "Die Richtkrone", "Ohne dich stünde hier nur ein Bauzaun.", "bausteine", 75],
      ["tapferkeit", "🩹", "Das Tapferkeitspflaster", "Du hast es angezogen. Vor Leuten.", "schmerzensgeld", 200],
      ["maertyrer", "🤕", "Märtyrer*in der schlechten Mode", "Gelitten, kassiert, wieder angezogen.", "schmerzensgeld", 2000],
      ["geberherz", "💝", "Das Goldene Geberherz", "Geben ist seliger als doppelt haben.", "verschenkt", 5],
      ["weihnachtsmann", "🎅", "Weihnachtsmann im Nebenerwerb", "Der Schlitten ist ein Bürostuhl.", "verschenkt", 25],
      ["heiligsprechung", "🕊️", "Die Heiligsprechung", "Beantragt. Das Wunder war der verschenkte letzte Keks.", "verschenkt", 75],
      ["allerliebling", "🥰", "Allgemeiner Liebling", "Sag nicht, das wäre dir unangenehm.", "bekommen", 5],
      ["raubritter", "⚔️", "Das Raubritterkreuz", "„Den nehm ich mit.“", "pokale", 3],
      ["pokalabo", "🏆", "Pokal-Abonnement", "Kommt monatlich. Geht wöchentlich.", "pokale", 15],
      ["flohmarkt", "🧸", "Der Flohmarktorden", "Fünf alte gegen ein neues. Handschlag drauf.", "getauscht", 25],
      ["umweltengel", "♻️", "Umweltengel der Doppelten", "Bei dir kommt nichts weg. Es kommt nur wieder.", "getauscht", 150],
      ["sammelsurium", "🧺", "Das Sammelsurium", "Jetzt heißt es offiziell Sammlung.", "stuecke", 50],
      ["setzkasten", "🗄️", "Der volle Setzkasten", "Beim Staubwischen verflucht, bei Besuch bewundert.", "stuecke", 200],
      ["archivrat", "🗝️", "Geheime Archivratswürde", "Weiß, wo alles liegt. Sagt es nicht.", "stuecke", 500],
      ["museumsreif", "🖼️", "Museumsreif", "Eintritt: eine Möhre. Führungen nach Absprache.", "stuecke", 1000],
      ["fastalles", "🌍", "Besitzt fast alles", "Es fehlt nur noch der Platz.", "stuecke", 1800],
      ["glanzlicht", "✨", "Das Glanzlicht", "Schillert. Und zwar mehrfach.", "schillernd", 5],
      ["diskoorden", "💿", "Die Diskobeauftragung", "Wer dich anschaut, braucht eine Sonnenbrille.", "schillernd", 30],
      ["pflegeeltern", "🥚", "Der Pflegeelternorden", "Drei Eier, drei Charaktere, null Schlaf.", "praechtig", 3],
      ["tierpark", "🦁", "Direktion des Tierparks", "Alle prächtig. Alle hungrig.", "praechtig", 25],
      ["vollesalbum", "📔", "Das erste volle Album", "Zugeklappt, aufgeklappt, geseufzt, zugeklappt.", "alben", 1],
      ["albenregal", "📚", "Das Albenregal", "Biegt sich schon ein wenig durch.", "alben", 8],
      ["lueckenlos", "🧩", "Orden der Lückenlosen", "Du siehst eine leere Stelle und kannst nicht schlafen.", "alben", 25],
      ["etappensieg", "🚩", "Der Etappensieg", "Zehnmal Beute abgeholt. Kurz trinken. Weiter.", "stufen", 10],
      ["treppenorden", "🪜", "Der Treppenorden", "Stufe für Stufe, Album für Album.", "stufen", 60],
      ["ohnefehltag", "📅", "Eine Woche ohne Fehltag", "Sieben Tage am Stück. Auch sonntags. Alles gut bei dir?", "serie", 7],
      ["monatskarte", "🗓️", "Die Monatskarte", "Dreißig Tage. Dein Stuhl hat jetzt deine Form.", "serie", 30],
      ["hunderttage", "🔥", "Hundert Tage im Amt", "Erste Bilanz: Es glitzert überall.", "serie", 100],
      ["treueseele", "🎂", "Die treue Seele", "Ein ganzes Jahr. Mochi hat einen Kuchen gebacken und gegessen.", "serie", 365],
      ["mochisvertrauen", "🐰", "Mochis Vertrauen", "Muss man sich erhoppeln.", "sticker", 10],
      ["mochisgrosskreuz", "🥕", "Mochis Großkreuz mit Möhre", "Höher geht es nur auf einer Leiter.", "sticker", 30],
      ["uhrkette", "⏰", "Orden der goldenen Uhrkette", "Immer zur richtigen Zeit am richtigen Fund.", "grad:fluechtig", 15],
      ["nachtwache", "🦉", "Großmeister*in der Nachtwache", "Kennt drei Uhr dreiunddreißig persönlich.", "grad:fluechtig", 80],
      ["scherbenglueck", "🏺", "Scherbenglück", "Bringen Glück. Man muss sie nur alle finden.", "grad:relikt", 5],
      ["ehrennadel", "🤠", "Archäologische Ehrennadel", "Es gehört in ein Museum! Oder in dein Regal.", "grad:relikt", 30],
      ["fluchbrecher", "💀", "Der Fluchbrecher-Orden", "Der Fluch hat aufgegeben. Nicht du.", "grad:verflucht", 10],
      ["immun", "🧪", "Immun gegen alles", "Der Giftschrank hat jetzt Angst vor dir.", "grad:verflucht", 50],
      ["ersternte", "🌿", "Die erste Teeernte", "Zehn Rezepte, neun davon trinkbar.", "grad:gebraut", 10],
      ["teegeheimnis", "🔐", "Hütet Nigels Geheimnisse", "Und die der Sekretärin. Und die vom Hausmeister.", "grad:gebraut", 60],
      ["kunstsammlung", "💎", "Die private Kunstsammlung", "Drei Unikate. Versichert, bewacht, abgestaubt.", "grad:unikat", 3],
      ["verwandlungskunst", "🎭", "Diplom in Verwandlungskunst", "Heute hier, morgen anders.", "grad:wandelbar", 20],
      ["goetterliebling", "⚡", "Günstling der Götter", "Fünfmal mythisch. Zeus fragt schon nach dir.", "grad:mythisch", 5],
      ["stammplatz", "🔱", "Stammplatz im Olymp", "Dritte Wolke links. Mit Lehne.", "grad:mythisch", 30],
      ["legendenschmied", "🦄", "Die Legendenschmiede", "Vierzig Legenden, und jede behauptet, die beste zu sein.", "grad:legendaer", 40],
    ]),
    titel: [
      ["hutmacher", "🎩", "Hutmacher*in Ihrer Hoppelheit", "", { aufgabe: "typ:hut", teile: 25 }],
      ["kleiderschrank", "🧥", "Hat für jede Gelegenheit ein Fell", "", { aufgabe: "typ:fell", teile: 25 }],
      ["juwelier", "📿", "Hofjuwelier*in", "", { aufgabe: "typ:hals", teile: 15 }],
      ["djrecht", "🎧", "DJ der Rechtsabteilung", "", { aufgabe: "typ:melodie", teile: 15 }],
      ["bunterhase", "🐇", "Bekannt wie ein bunter Hase", "", { aufgabe: "typ:freund", teile: 10 }],
      ["zoowaerter", "🦒", "Dienstälteste*r Zoowärter*in", "", { aufgabe: "typ:begleiter", teile: 25 }],
      ["professor", "🎓", "Prof. Dr. h. c. mult. der Titelkunde", "", { aufgabe: "typ:titel", teile: 60 }],
      ["neustreicher", "🖌️", "Streicht jede Woche einmal neu", "", { aufgabe: "typ:design", teile: 25 }],
      ["tapezierer", "🧻", "Tapeziert auch den Fußboden", "", { aufgabe: "typ:muster", teile: 15 }],
      ["himmelstuermer", "🪂", "Himmelsstürmer*in", "", { aufgabe: "typ:himmel", teile: 20 }],
      ["pyrotechnik", "🎇", "Pyrotechniker*in mit Klickschein", "", { aufgabe: "typ:effekt", teile: 20 }],
      ["mausdompteur", "🐭", "Mausdompteur*in", "", { aufgabe: "typ:zeiger", teile: 15 }],
      ["mauskonzert", "🖱️", "Gibt Konzerte mit der Maus", "", { aufgabe: "typ:klick", teile: 30 }],
      ["haesisch", "💬", "Spricht fließend Häsisch", "", { aufgabe: "typ:spruch", teile: 12 }],
    ],
    hut: [
      ["generalsmuetze", "🎖️", "Generalsmütze", "Kommandiert hier nur das Teewasser.", { aufgabe: "boxen", teile: 600, svg: '<path d="M30 42q6-22 30-22t30 22l-6 6H36z" fill="#4f6fa3" stroke="#2c4066" stroke-width="2" stroke-linejoin="round"/><path d="M35 43h50v8H35z" fill="#ffd36b" stroke="#b98a1f" stroke-width="1.6"/><path d="M36 51q24 5 48 0-2 9-24 9t-24-9z" fill="#2f3542" stroke="#1b1f29" stroke-width="1.6"/><path d="M60 25L62.7 29.3L67 32L62.7 34.7L60 39L57.3 34.7L53 32L57.3 29.3Z" fill="#ffd36b"/><path d="M42 55q8 3 16 3" fill="none" stroke="#8a93a8" stroke-width="1.8" stroke-linecap="round"/>' }],
      ["doktorhut", "🎓", "Doktorhut", "Titel der Arbeit: „Möhren und ihre Folgen“.", { aufgabe: "stuecke", teile: 400, svg: '<path d="M41 36v14q19 8 38 0V36z" fill="#5a5078" stroke="#352d4d" stroke-width="1.8"/><path d="M60 16L98 31 60 45 22 31z" fill="#6f6394" stroke="#352d4d" stroke-width="2" stroke-linejoin="round"/><path d="M60 31l27 5v14" fill="none" stroke="#ffd36b" stroke-width="2.6"/><path d="M84 49h6l2 10h-10z" fill="#ffd36b" stroke="#b98a1f" stroke-width="1"/>' }],
      ["schuetzenkoenig", "🪶", "Hut mit Gamsbart", "Jedes Jahr kommt ein Abzeichen dazu.", { aufgabe: "alben", teile: 12, svg: '<ellipse cx="60" cy="49" rx="36" ry="7" fill="#5f8f55" stroke="#39603a" stroke-width="2"/><path d="M42 47q0-22 10-26l8 6 8-6q10 4 10 26z" fill="#6fa363" stroke="#39603a" stroke-width="2" stroke-linejoin="round"/><path d="M42 41q18 6 36 0v5q-18 6-36 0z" fill="#8a5a2b"/><path d="M80 42q6-18 14-26 2 14-6 28z" fill="#e6d3b0" stroke="#a88f5f" stroke-width="1.6"/><g stroke="#8a6a10" stroke-width=".8"><circle cx="50" cy="43" r="3.4" fill="#ffd36b"/><circle cx="60" cy="45" r="3.4" fill="#e6ebf2"/><circle cx="70" cy="43" r="3.4" fill="#e0a06b"/></g>' }],
    ],
    hals: [
      ["ordenskette", "🏅", "Brust voller Orden", "Klimpert bei jedem Schritt. Anschleichen ist vorbei.", { aufgabe: "stufen", teile: 100, svg: '<path d="M28 93q32 18 64 0" fill="none" stroke="#3f5f8f" stroke-width="7"/><g stroke-width="1.6"><path d="M39 100l3 8 4-7z" fill="#e0455f"/><circle cx="43" cy="112" r="5.4" fill="#ffd64d" stroke="#b98a1f"/><path d="M57 103l3 8 3-8z" fill="#5fb38a"/><circle cx="60" cy="115" r="5.4" fill="#e6ebf2" stroke="#8f9bb0"/><path d="M74 101l4 7 3-8z" fill="#8a6fd6"/><circle cx="77" cy="112" r="5.4" fill="#e8ab78" stroke="#a5683a"/></g><path d="M43 109L44.1 110.9L46 112L44.1 113.1L43 115L41.9 113.1L40 112L41.9 110.9Z" fill="#fff6d0"/><path d="M60 112L61.1 113.9L63 115L61.1 116.1L60 118L58.9 116.1L57 115L58.9 113.9Z" fill="#ffffff"/><path d="M77 109L78.1 110.9L80 112L78.1 113.1L77 115L75.9 113.1L74 112L75.9 110.9Z" fill="#fff0e0"/>' }],
      ["schaerpe", "🎗️", "Schärpe des Hauses", "Quer über den Bauch. Steht dir. Steht allen.", { aufgabe: "bausteine", teile: 30, svg: '<path d="M19 88Q44 107 82 103l1 9Q42 117 16 97z" fill="#5b7fd9" stroke="#34508f" stroke-width="1.8" stroke-linejoin="round"/><path d="M19 91.5q24 17 60 14.5M18 95q24 17 60 15" fill="none" stroke="#ffd36b" stroke-width="1.6"/><path d="M75 109l-3 9 6-2 3 4 3-11z" fill="#ffd36b" stroke="#b98a1f" stroke-width="1.2"/><circle cx="80" cy="106" r="6.4" fill="#ffd64d" stroke="#b98a1f" stroke-width="1.6"/><path d="M80 102v8M76 106h8" stroke="#fff6d0" stroke-width="2"/>' }],
    ],
    fell: [
      ["paradeuniform", "🎺", "Paradeuniform-Mochi", "Frisch gebügelt. Knöpfe einzeln poliert.", { aufgabe: "serie", teile: 60, farben: ["#c9dbf7", "#5f7fb8"], muster: "streifen", mf: "#ffd36b" }],
      ["bronze", "🥉", "Bronze-Mochi", "Als Denkmal gedacht, dann doch lebendig geworden.", { aufgabe: "boxen", teile: 200, farben: ["#e8b98a", "#96602f"], muster: "glasur", mf: "#f5d5b0", innen: "#d99a63" }],
      ["silber", "🥈", "Silber-Mochi", "Läuft an, wenn man sie nicht krault.", { aufgabe: "stuecke", teile: 700, farben: ["#e6ebf3", "#8f9bb3"], muster: "glasur", mf: "#ffffff", innen: "#c3cddd" }],
    ],
    design: [
      ["ordenssaal", "🏛️", "Ordenssaal", "Samt, Gold und eine Rede, die nicht endet.", { aufgabe: "alben", teile: 15, farben: ["#2f4a8f", "#e0b13f"], flair: "glanz" }],
      ["ehrenrunde", "🥇", "Ehrenrunde", "Rot wie der Teppich, weiß wie die Handschuhe.", { aufgabe: "serie", teile: 45, farben: ["#c23b4f", "#8fa3c4"], flair: "karo" }],
    ],
    melodie: [["pomp", "🎺", "Pomp und Umstände", "Edward Elgar. Bitte langsam schreiten, auch zur Teeküche.", { aufgabe: "boxen", teile: 1500, welle: "t", tempo: 200, noten: "C5:2 B4 C5 D5:2 A4:4 G4:4 | F4:2 E4 F4 G4:2 D4:6" }]],
    klick: [["salut", "🎇", "Salutschuss", "Bei jedem Klick stehen drei Leute stramm.", { aufgabe: "verdient", teile: 60000, klang: [["r", 900, 80, 0, 0.3, 0.5], ["s", 120, 45, 0, 0.32, 0.5], ["r", 3200, 1200, 0.12, 0.35, 0.14]] }]],
    effekt: [["ordensregen", "🎖️", "Ordensregen", "Nur Blech, aber es kommt von Herzen.", { aufgabe: "schillernd", teile: 60, zeichen: ["🎖️", "🏅", "★"], farben: ["#e0b13f", "#5b7fd9", "#e0455f"], extra: 4 }]],
    himmel: [["ehrenspalier", "🎏", "Ehrenspalier", "Fahnen, Fanfaren und ein Konfettibeauftragter.", { aufgabe: "stufen", teile: 40, zeichen: ["🎺", "🎏", "★", "⚑"], farben: ["#2f4a8f", "#e0b13f", "#c23b4f"], gang: "steigen" }]],
    zeiger: [["ordensspange", "🎖️", "Ordensspangen-Zeiger", "Zeigt mit Würde.", { aufgabe: "getauscht", teile: 60, farben: ["#2f4a8f", "#ffd64d"], emoji: "🎖️" }]],
    spruch: [["laudatio", "🎤", "Mochi hält eine Laudatio", "Auf dich. Seit zwanzig Minuten.", { aufgabe: "stufen", teile: 80, sprueche: ["Sehr geehrte Anwesende, liebe Möhren!", "Wir ehren heute einen Menschen, der geklickt hat, als andere schliefen.", "Ich fasse mich kurz. Punkt 1 von 48.", "Schon als Kind konnte diese Person hervorragend Deckel öffnen.", "Bitte einen Applaus! … Danke. Noch einen!", "Wo war ich? Ach ja: großartig!", "Ohne diese Leistung wäre das Regal jetzt leer.", "Mir kommen die Tränen. Und Hunger kommt auch.", "Den Orden bitte nicht essen. Ich hab’s versucht.", "Zum Schluss ein Zitat von mir: Hopp."] }]],
  },
});
