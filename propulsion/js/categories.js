// Kategorien der Levelauswahl, in Reihenfolge. Jedes Level nennt seine in js/levels/ mit cat.
// Speedrun: simples Konzept ohne Gimmick, das sich gut optimieren lässt. Jedes Gimmick hat eine eigene Kategorie.
// traits: Merkmale, die der Spieler in der Auswahl liest und an die sich jedes neue Level der Kategorie hält.
export const categories = [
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
    'Jedes Tuch lädt alle Schüsse',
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
];
export const SLOTS = 4;   // so viele Plätze zeigt jede Kategorie mindestens, leere als Platzhalter

export const inCategory = (levels, cat) => levels.filter(l => l.cat === cat.id);
