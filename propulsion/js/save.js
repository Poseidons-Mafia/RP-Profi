// Schlüssel, unter denen Zeiten und Läufe gespeichert sind, im Browser und in der Rangliste.
// Sie behalten den alten Namen Dachlauf, sonst wären gespeicherte Zeiten weg.
export const VERSION = 'v11';   // zählt hoch, wenn sich alle Strecken oder die Physik ändern: Dann zählt keine alte Zeit mehr
export const SAVE = `dachlauf-best-${VERSION}`;   // { Schlüssel: Sekunden }
// Ist nur ein Level umgebaut, bekommt es ein neues rev. Seine alte Zeit und sein alter Geist zählen dann nicht mehr
export const keyOf = l => l.rev ? `${l.id}-${l.rev}` : l.id;
export const replayKey = l => `${SAVE}-replay-${keyOf(l)}`;   // Eingaben des schnellsten Laufs in diesem Browser
export const boardKey = l => `${VERSION}/${keyOf(l)}`;   // Name des Levels in der weltweiten Rangliste
