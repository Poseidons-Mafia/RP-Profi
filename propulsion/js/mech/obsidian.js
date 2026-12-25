// Häuserzeilen aus Obsidian: schwarze Blöcke quer über das ganze Viertel, zu hoch zum Überfliegen. Hindurch geht es nur
// durch die Gassen, ihre Kanten leuchten. Die Blöcke sind gewöhnliche Hauswände, an denen man laufen kann.
// Nur für gerade Strecken (Welt z = -s).
const HALF = 60;   // so weit reichen sie nach links und rechts
const SHADES = [0x1d1826, 0x292234, 0x15111c, 0x322a40];

// list: Zeilen [s0, s1, [Mitten der Gassen von links nach rechts]], w: Breite der Gassen, glow: Farbe der Kanten
// gassen: dieselben Gassen einzeln, daran findet der Autopilot hindurch
export function zeilen({ roof }, list, { w, glow }) {
  const blocks = list.flatMap(([s0, s1, gaps]) => {
    const edges = [-HALF, ...gaps.flatMap(x => [x - w / 2, x + w / 2]), HALF];
    return gaps.concat(0).map((_, i) => {
      const x0 = edges[i * 2], x1 = edges[i * 2 + 1];
      return Object.assign(roof((x0 + x1) / 2, 40 + (i * 5 + s0) % 7, s0, s1, x1 - x0), { hidden: true, hoch: true });
    });
  });
  return {
    gassen: list.flatMap(([s0, s1, gaps]) => gaps.map(x => ({ x, s0, s1, w }))),
    build({ THREE, solid, own }) {
      const skin = SHADES.map(color => own(new THREE.MeshLambertMaterial({ color }))), light = own(new THREE.MeshBasicMaterial({ color: glow }));
      blocks.forEach((b, n) => {
        const top = b.max.y, h = top - b.min.y, d = b.s1 - b.s0, z = -(b.s0 + b.s1) / 2;
        solid(skin[0], b.x, top - h / 2, z, b.w, h, d);
        // Bruchflächen: flache Platten in anderen Tönen auf Vorder- und Rückseite
        const m = Math.max(1, Math.round(b.w / 3.5)), pw = b.w / m;
        for (let i = 0; i < m; i++) for (let k = 0; k < 4; k++) {
          const tall = 9 + (i * 7 + k * 5 + n * 3) % 8;
          solid(skin[1 + (i + k * 2 + n) % 3], b.min.x + (i + 0.5) * pw, top - 5 - k * 14 - (i * 5 + n) % 6, z, pw, tall, d + 0.06, false);
        }
        // Leuchtende Kanten nur an den Gassen
        for (const [x, side] of [[b.min.x, -1], [b.max.x, 1]]) if (Math.abs(x) < HALF) for (const front of [z + d / 2, z - d / 2]) solid(light, x - side * 0.17, top - h / 2, front, 0.36, h, 0.2, false);
      });
    },
  };
}
