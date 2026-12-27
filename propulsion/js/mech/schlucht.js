// Flipper-Schlucht, nur Bild und Klang: Um jede Leuchtfläche steht ein Neonbogen über der Bahn, ein Lichtlauf zieht
// zum Ziel. Ein Treffer blitzt auf und klingelt, jeder weitere ohne Landung einen Ton höher. An der Physik ändert sich nichts.
import { Math } from '../math.js';
const NEON = 0xff5cc4, SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

// plates: Leuchtflächen aus plate(). Zwei mit gleichem s0 teilen sich einen Bogen. Nur für gerade Strecken, Welt z = -s
export function schlucht(plates) {
  const hits = [];
  let chain = 0;
  return {
    plates,
    reset() { chain = 0; },
    on(e, d, fx) {
      if (e === 'land' || e === 'roll' || e === 'go') chain = 0;
      if (e !== 'shot' || !d?.pad || !d.hit?.box.side) return;
      fx.tone(523 * 2 ** (SCALE[Math.min(chain++, SCALE.length - 1)] / 12), 0.02, 0.35, 0.11);
      hits.push(d.hit.box);
    },
    build({ THREE, stage, own, unit }) {
      hits.length = 0;
      const put = (m, x, y, z, w, h, d) => { const o = new THREE.Mesh(unit, m); o.position.set(x, y, z); o.scale.set(w, h, d); stage.add(o); return o; };
      const neon = new THREE.Color(NEON), white = new THREE.Color(0xffffff);
      const arches = [...new Set(plates.map(b => b.s0))].map((s0, i) => {
        const of = plates.filter(b => b.s0 === s0), b = of[0], m = own(new THREE.MeshBasicMaterial({ color: NEON }));
        const z = -(b.s0 + b.s1) / 2, r = Math.abs(b.x) + 1, top = b.max.y + 3, low = b.min.y, t = 0.28;
        for (const k of [-1, 1]) put(m, k * r, (top + low) / 2, z, t, top - low, t);
        put(m, 0, top, z, r * 2 + t, t, t);
        return { m, of, i, flash: 0 };
      });
      const flashes = new Map(plates.map(b => {
        const m = own(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
        const o = put(m, b.x - b.side * 0.35, (b.min.y + b.max.y) / 2, -(b.s0 + b.s1) / 2, 0.02, b.max.y - b.min.y, b.s1 - b.s0);
        o.visible = false;
        return [b, o];
      }));
      return (dt, now) => {
        for (const b of hits.splice(0)) { flashes.get(b).material.opacity = 0.75; arches.find(a => a.of.includes(b)).flash = 1; }
        for (const o of flashes.values()) { o.material.opacity = Math.max(0, o.material.opacity - dt * 2.4); o.visible = o.material.opacity > 0; }
        for (const a of arches) {
          a.flash = Math.max(0, a.flash - dt * 1.6);
          const run = Math.max(0, Math.cos(now * 3 - a.i * 0.9)) ** 6;   // Lichtlauf Richtung Ziel
          a.m.color.copy(neon).multiplyScalar(0.45 + 0.55 * run).lerp(white, a.flash);
        }
      };
    },
  };
}
