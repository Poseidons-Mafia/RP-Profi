// Kategorien der Levelauswahl, in Reihenfolge. Jedes Level nennt seine in js/levels/ mit cat.
// Speedrun: simples Konzept ohne Gimmick, das sich gut optimieren lässt. Jedes Gimmick hat eine eigene Kategorie.
// traits: Merkmale, die der Spieler in der Auswahl liest und an die sich jedes neue Level der Kategorie hält.
// Legacy: die Kategorien der ersten 17 Level, in der Auswahl zusammen unter "Legacy". Dazu kommen nur Level, die aus der Kampagne geflogen sind.
const legacy = [
  { id: 'speedrun', name: 'Speedrun', info: 'Simpel zu verstehen, endlos zu optimieren', traits: [
    'Kein Gimmick: nur Dächer, Wände und blaue Flächen',
    'Eine einfache Idee, sofort verstanden',
    'Leicht zu schaffen, schwer schnell zu schaffen',
    'Saubere Schüsse und direkte Linien sparen Zeit',
  ] },
  { id: 'kurven', name: 'Kurvenwände', info: 'Schwung aus der Wand oder direkt vorbei', traits: [
    'Der Blick geht immer geradeaus, die Kamera dreht nie',
    'Jede Wand macht dich schneller und wirft dich quer hinüber',
    'Keine Wand ist Pflicht: spät einsteigen, früh abspringen, auslassen',
    'Die blauen Enden geben beim Abflug Gratisschub',
  ] },
  { id: 'tuecher', name: 'Sprungtücher', info: 'Tücher federn dich hoch und zur Seite', traits: [
    'Tücher am Boden federn dich hoch, je tiefer der Fall, desto höher',
    'Wandtücher werfen dich quer zurück',
    'Tücher liegen versetzt: in der Luft hinüberschießen',
    'Im langen Flug laden deine Schüsse weiter auf',
  ] },
  { id: 'zuege', name: 'Züge', info: 'Über fahrende Dächer springen', traits: [
    'Zugdächer tragen dich mit, ihr Tempo bleibt beim Absprung',
    'Gleis wechseln, bevor der Tunnel kommt',
    'Züge fahren längs und quer zur Strecke',
    'Reklame und Werbezüge sind blaue Flächen',
  ] },
  { id: 'ballons', name: 'Ballons', info: 'Ihre Druckwelle wirft dich weiter', traits: [
    'Ballon treffen: Die Druckwelle wirft dich von ihm weg',
    'Links treffen heißt nach rechts fliegen',
    'Treffer kosten keinen Schuss',
    'Bündel und Girlanden schieben mehrmals nach',
  ] },
  { id: 'schienen', name: 'Schienen', info: 'Auf Gold gleiten, rechtzeitig wechseln', traits: [
    'Gleiten ohne Bremsen, bergab wirst du schneller',
    'Schienen reißen ab: rechtzeitig hinüber',
    'Loren versperren den Weg, Weichen lassen dir die Wahl',
    'Springen oder Schießen löst dich von der Schiene',
  ] },
  { id: 'wind', name: 'Wind', info: 'Ventilatoren heben und schieben dich', traits: [
    'Ventilatoren im Dach tragen dich nach oben',
    'Seitenwind: dagegenhalten oder tragen lassen',
    'Luftröhren schieben dich schnell voran',
    'Wind nimmt dir nie Tempo nach vorn',
  ] },
  { id: 'rampen', name: 'Rampen', info: 'Bergab Tempo sammeln, über die Lippe fliegen', traits: [
    'Schrägen machen beim Rutschen immer schneller',
    'Die weiße Spur ist die Falllinie: In ihr zieht es am stärksten',
    'Orange Bahnen sind breit und sicher, schwarze steiler und schneller',
    'Der Absprung an der Lippe entscheidet über die Weite',
    'Sanft in die nächste Schräge landen behält alles Tempo',
  ] },
  { id: 'eis', name: 'Eisdächer', info: 'Kaum Halt: Schüsse lenken, nicht die Füße', traits: [
    'Eis bremst nie, das Tempo bleibt',
    'Mit den Füßen lenkst du kaum, mit Schüssen sofort',
    'Vor der Kurve schießen, nicht in ihr',
    'Trockene Stellen geben kurz Halt',
    'Violettes Blitzeis macht dich noch schneller',
  ] },
  { id: 'katapulte', name: 'Katapulte', info: 'Zielen, abheben, weit fliegen', traits: [
    'Das Katapult wirft wie ein riesiger Schuss: weg von deinem Arm',
    'Kein Warten: Berühren spannt, einen Augenblick später fliegst du',
    'Schuss genau im Abwurf gibt extra Weite',
    'Mehrere Landeplätze: weit ist schneller, nah ist sicher',
  ] },
  { id: 'faesser', name: 'Sprengfässer', info: 'Der Abstand macht den Schub', traits: [
    'Fass treffen: Die Explosion schleudert dich von ihm weg',
    'Nah dran wirft weit, weit weg schubst nur',
    'Ein Fass zündet die Fässer daneben',
    'Treffer kosten keinen Schuss',
  ] },
  { id: 'einsturz', name: 'Einsturz', info: 'Hinter dir bricht alles weg', traits: [
    'Jedes Dach bricht kurz nach der Berührung weg',
    'Risse zeigen, wie lange es noch hält',
    'Trümmer reißen Lücken und öffnen neue Wege',
    'Stehen bleiben geht nicht, Tempo hält dich oben',
  ] },
  { id: 'baustelle', name: 'Baustelle', info: 'Kräne bewegen den Weg', traits: [
    'Kräne schwenken Träger und Container im festen Takt',
    'Bewegte Lasten tragen dich mit, ihr Tempo bleibt beim Absprung',
    'Der Takt beginnt an der Lichtschranke: jeder Lauf ist gleich',
    'Wer schneller ist, erwischt frühere Lasten und kürzere Wege',
  ] },
  { id: 'schwerkraft', name: 'Schwerkraftwechsel', info: 'An den Wänden weiterlaufen', traits: [
    'Violette Felder ziehen dich an die Wand links oder rechts oder zurück auf den Boden, das Tempo bleibt',
    'Geschossen wird immer nach unten: An der Wand trägt dich das hinauf',
    'Zur Wand hin lenken heißt nach oben laufen, von ihr weg nach unten',
    'Die Kamera dreht nie, und du siehst vorher, wo du aufkommst',
  ] },
];
// Neue Kategorien stehen vor Legacy, mit eigener id. folder: Name des Ordners, in dem eine Kategorie liegt
// Kampagne: richtige Strecken nach Schwierigkeit, eine Farbe je Stufe, je zwei Level. Keine Hinweistexte (hints: []), alles ist frei wählbar.
// Weiß, Grün, Blau, Rot, Schwarz; Mechaniken kommen nach und nach dazu, zuerst als kurzes, breites Stück in einer bekannten Strecke
const kampagne = [
  { id: 'weiss', name: 'Weiß', info: 'Schafft jeder, schnell sein ist die Kunst', traits: [
    'Nur Laufen, Springen und Schießen',
    'Breite Dächer verzeihen Fehler',
    'Wer Dächer auslässt, spart am meisten Zeit',
  ] },
  { id: 'gruen', name: 'Grün', info: 'Jetzt helfen die Wände mit', traits: [
    'Blaue Flächen werfen dich weiter und kosten keinen Schuss',
    'An roten Wänden kannst du entlanglaufen',
    'Links schießen heißt nach rechts fliegen',
    'Eine Schlucht je Level geht ganz ohne Dach',
  ] },
  { id: 'blau', name: 'Blau', info: 'Schneller Boden, weite Flüge', traits: [
    'Eis bremst nie, die Füße lenken dort kaum: früh quer schießen',
    'Rampen machen beim Rutschen immer schneller',
    'An der Lippe springen trägt am weitesten',
    'Blaue Flächen bringen dich über die Schlucht',
  ] },
  { id: 'rot', name: 'Rot', info: 'Kein vorgegebener Weg, erfinde deinen eigenen', traits: [
    'Ein offenes Viertel statt einer Strecke',
    'Jedes Dach und jede Hauswand lässt sich benutzen',
    'Dieselbe Stelle geht oben, unten, an der Wand oder quer',
    'Über die Schluchten helfen freie Wände',
  ] },
  { id: 'schwarz', name: 'Schwarz', info: 'Nichts verzeiht, alles ist erlaubt', traits: [
    'Ein offenes Viertel, enger und höher als bei Rot',
    'Kleinere Dächer, weitere Sprünge',
    'Alles aus der Kampagne kommt zusammen',
    'Schwung mitnehmen zählt mehr als sicher landen',
  ] },
  { id: 'obsidian', name: 'Obsidian', info: 'Schon das Ankommen ist die Herausforderung', traits: [
    'Schwarze Häuserzeilen stehen quer im Weg, nur enge Gassen führen hindurch',
    'Kein Blau: Jeder Schuss kommt aus deinem Vorrat',
    'Kaum Platz zum Landen, Wände helfen weiter',
    'Ankommen zählt, die Zeit kommt danach',
  ] },
];
export const categories = [
  ...kampagne.map(c => ({ ...c, folder: 'Kampagne' })),
  ...legacy.map(c => ({ ...c, folder: 'Legacy' })),
];
export const SLOTS = 4;   // so viele Plätze zeigt jede Kategorie außerhalb von Ordnern mindestens, leere als Platzhalter

export const inCategory = (levels, cat) => levels.filter(l => l.cat === cat.id);
