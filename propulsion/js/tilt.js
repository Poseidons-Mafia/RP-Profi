// Raum der Figur bei gedrehter Schwerkraft (js/mech/seite.js). Die Physik kennt nur unten = -y. Zieht es die Figur zur Wand,
// rechnet sie in einem um die Längsachse gedrehten Raum weiter. m = p.mech.side: k = -1 linke, 1 rechte Wand, 0 aufrecht,
// w = Abstand der Wände von der Mitte, y = Höhe der Wandmitte. Oben ist an der Wand von ihr weg, rechts im Raum
// der Figur ist an der linken Wand in der Welt unten, an der rechten oben. z bleibt immer gleich.
export const toWorld = (m, q) => (m?.k ? { x: m.k * (m.w - q.y), y: m.y + m.k * q.x, z: q.z } : { x: q.x, y: q.y, z: q.z });
export const toOwn = (m, q) => (m?.k ? { x: m.k * (q.y - m.y), y: m.w - m.k * q.x, z: q.z } : { x: q.x, y: q.y, z: q.z });
// dasselbe für Richtungen
export const dirWorld = (m, d) => (m?.k ? { x: -m.k * d.y, y: m.k * d.x, z: d.z } : { x: d.x, y: d.y, z: d.z });
export const dirOwn = (m, d) => (m?.k ? { x: m.k * d.y, y: -m.k * d.x, z: d.z } : { x: d.x, y: d.y, z: d.z });
