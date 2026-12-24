// Baustelle: Lasten an Kränen, auf denen man landet und mitgetragen wird. Ihre Bahn hängt nur vom Takt ab
// der Lichtschranke ab. Wer von einer Last abspringt, die in seine Richtung fährt, wird geschleudert.
// Keine Last ist Pflicht: Neben ihnen gibt es immer einen festen Weg. Die Kisten bleiben achsparallel.
// Nur für gerade Strecken (Welt z = -s).
import { Math } from '../math.js';
import { CFG } from '../player.js';
import { clock } from '../spawn.js';
import { draw } from './baustelle-bild.js';

export const FLING = 0.5, TOP = CFG.slingSpeed;   // so viel vom Tempo der Last gibt der Absprung obendrauf, so schnell höchstens
const LIFT = 0.5;                                  // so knapp darf man die Oberkante verfehlen
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = k => k * k * (3 - 2 * k);
export const LOADS = { container: { w: 5, l: 13, h: 2.7 }, traeger: { w: 5, l: 14, h: 1.1 } };

// Bahnen. t: Sekunden vor oder nach at, k: Nummer der Last. Bei t = 0 ist die Last in der Mitte ihrer Fahrt nach vorn (quer: nach dir, hub: hinauf)
const WAYS = {
  // Turmkran x, s mit Ausleger r pendelt um amp nach beiden Seiten; der Bogen liegt zur Strecke hin
  schwenk: c => t => { const a = Math.sign(c.x) * (c.amp * Math.sin(TAU * t / c.T) - Math.PI / 2); return [c.x + c.r * Math.sin(a), c.s + c.r * Math.cos(a), c.top]; },
  // dreht immer weiter, mehrere Lasten gleichmäßig verteilt
  karussell: c => (t, k) => { const a = Math.sign(c.x) * (TAU * (t / c.T + k / c.n) - Math.PI / 2); return [c.x + c.r * Math.sin(a), c.s + c.r * Math.cos(a), c.top]; },
  // Laufkatzen: unten nach vorn, hoch oben und um dx versetzt zurück
  bahn: c => (t, k) => {
    const a = TAU * (t / c.T + k / c.n), b = soft(Math.max(0, -Math.cos(a)));
    return [c.x + c.dx * b * b, (c.s0 + c.s1) / 2 + (c.s1 - c.s0) / 2 * Math.sin(a), c.top + c.up * b];
  },
  quer: c => t => [c.x + c.dir * c.amp * Math.sin(TAU * t / c.T), c.s, c.top],
  hub: c => t => { const k = Math.sin(TAU * t / c.T); return [c.x, c.s + c.vor * k, c.top + c.up * (0.5 + 0.5 * k)]; },   // schräg nach vorn hinauf
};

// cranes: { way, T = Dauer einer Runde, at = Takt, top, last = 'container' | 'traeger', … } siehe WAYS; n = Zahl der Lasten
// scenery: feste Teile, nur für die Grafik (siehe baustelle-bild.js)
export function kraene({ add }, cranes, scenery = {}) {
  const loads = cranes.flatMap((c, crane) => Array.from({ length: c.n ?? 1 }, (_, k) => {
    const size = { ...LOADS[c.last], ...c.size }, way = WAYS[c.way](c), at = t => way(t - c.at, k);
    const [x, s, top] = at(0), box = add('last', x, top, s - size.l / 2, s + size.l / 2, size.w, size.h);
    return Object.assign(box, { hidden: true, see: true }) && { ...size, kind: c.last, crane, k, at, box };
  }));
  // Tempo der Last zur Zeit t
  const speed = (i, t) => { const e = 1e-3, a = loads[i].at(t - e), b = loads[i].at(t + e); return { x: (b[0] - a[0]) / 2 / e, y: (b[2] - a[2]) / 2 / e, z: (a[1] - b[1]) / 2 / e }; };
  const put = ({ box: b, w, l, h }, [x, s, top]) => {
    b.x = x; b.s0 = s - l / 2; b.s1 = s + l / 2; b.top = top;
    b.min.x = x - w / 2; b.max.x = x + w / 2; b.min.y = top - h; b.max.y = top; b.min.z = -b.s1; b.max.z = -b.s0;
  };
  // ghost: Last, die gerade durch die Figur hindurchfährt, weil sie sie sonst einklemmen würde
  const pose = (p, dt = 0) => {
    const t = Math.max(0, clock(p, p.time + dt)), g = p.mech.kran?.ghost ?? -1;
    loads.forEach((l, i) => { const a = l.at(t); if (i === g) a[2] -= 500; put(l, a); });
  };
  const loadOf = b => (b?.kind === 'last' ? loads.findIndex(l => l.box === b) : -1);
  const under = (p, q = p.pos) => loadOf(p.hitBox(q.x, q.y - 0.05, q.z));
  const inside = (p, b, r = CFG.radius) => p.pos.x + r > b.min.x + 1e-4 && p.pos.x - r < b.max.x - 1e-4 && p.pos.z + r > b.min.z + 1e-4 && p.pos.z - r < b.max.z - 1e-4 &&
    p.pos.y + p.h > b.min.y + 1e-4 && p.pos.y < b.max.y - 1e-4;

  // Eine Last hat die Figur angefahren: knapp unter der Kante hinauf, sonst zur nächsten Seite weg und mit ihr mit
  const push = (p, i, t) => {
    const b = loads[i].box, q = p.pos, r = CFG.radius, was = { ...q };
    if (b.max.y - q.y < LIFT && !p.hit(q.x, b.max.y, q.z)) { q.y = b.max.y; return; }
    const ways = [['x', b.min.x - r, -1], ['x', b.max.x + r, 1], ['z', b.min.z - r, -1], ['z', b.max.z + r, 1], ['y', b.min.y - p.h, -1]];
    const [a, to, n] = ways.reduce((m, w) => (Math.abs(w[1] - q[w[0]]) < Math.abs(m[1] - q[m[0]]) ? w : m));
    q[a] = to;
    if (p.hit(q.x, q.y, q.z)) { Object.assign(q, was); p.mech.kran.ghost = i; pose(p); return; }   // kein Platz: lieber hindurch als einklemmen
    const V = speed(i, t)[a];
    if (p.vel[a] * n < V * n) p.vel[a] = V;
  };

  return {
    loads, cranes, pose, speed,
    // on: Last unter den Füßen, hang: Wand oder Kante einer Last, an der man gerade ist, ride/free: zuletzt verlassene Last und wie lange schon
    reset(p) { p.mech.kran = { on: -1, hang: -1, ride: -1, free: 9, flung: -1, ghost: -1, rel: false }; p.mech.belt = null; pose(p); },
    before(p, dt, inp) {
      const m = p.mech.kran, t = clock(p), i = m.on >= 0 ? m.on : m.hang, q = p.pos;
      if (m.ghost >= 0) { const g = m.ghost; m.ghost = -1; pose(p); if (inside(p, loads[g].box)) { m.ghost = g; pose(p); } } else pose(p);
      m.rel = false;
      if (i >= 0 && i !== m.ghost) {
        // Mitnehmen: genau der Weg der Last in diesem Schritt
        const a = loads[i].at(Math.max(0, t - dt)), b = loads[i].at(t), d = { x: b[0] - a[0], y: b[2] - a[2], z: a[1] - b[1] };
        if (p.path) {
          const on = o => ({ x: o.x + d.x, y: o.y + d.y, z: o.z + d.z });   // neues Objekt: Kopien der Figur teilen sich path
          p.path = { ...p.path, from: on(p.path.from), to: on(p.path.to) }; Object.assign(q, on(q));
        }
        else {
          // Steht oben etwas im Weg, fährt die Last ohne die Figur weiter
          if (m.on >= 0) { if (p.hit(q.x, b[2], q.z)) m.on = -1; else q.y = b[2]; } else q.y += d.y;
          p.slideAxis('x', d.x); p.slideAxis('z', d.z);
        }
      }
      if (!p.path) loads.forEach((l, k) => { if (k !== m.ghost && inside(p, l.box)) push(p, k, t); });
      // Laufen, Rutschen und Bremsen gelten auf der Last, Schüsse in der Welt
      if (m.on < 0 || p.path || inp.fire || p.fireBuf > 0) return;
      const V = p.mech.belt ?? speed(m.on, t);   // Tempo der Last vom Schritt davor: So bleibt stehen, wer steht
      m.rel = true;
      p.vel.x -= V.x; p.vel.z -= V.z;
      p.extra = Math.max(0, p.speed - CFG.maxSpeed);   // gegen die Fahrtrichtung gelandet: kostet kein Tempo
    },
    after(p, dt) {
      const m = p.mech.kran, v = p.vel, t = clock(p), was = m.on;
      if (m.rel) { const V = speed(was, t); v.x += V.x; v.z += V.z; m.rel = false; }
      m.on = p.grounded ? under(p) : -1;
      m.hang = p.path ? (m.hang >= 0 ? m.hang : under(p, p.path.to)) : p.state === 'wallrun' && !p.wallN.curve ? loadOf(p.wallAt(p.wallN, 0.35)) : -1;
      if (m.on >= 0) {
        if (was < 0) p.emit('last', m.on);
        if (m.flung !== m.on) m.flung = -1;   // jede Last schleudert je Besuch nur einmal
        m.ride = m.on; m.free = 0;
      } else if (p.grounded || p.path) { m.ride = m.flung = -1; m.free = 9; } else m.free += dt;
      if (m.ride >= 0 && m.on < 0 && m.flung < 0 && m.free < CFG.coyote + 2 * dt && v.y > 1) {
        // Absprung: Die Last wirft in ihre Richtung, aber nie gegen den eigenen Schwung
        const V = speed(m.ride, t), k = V.x * v.x + V.z * v.z > 0 ? FLING : 0;
        v.x += V.x * k; v.z += V.z * k; v.y += Math.max(0, V.y);
        m.flung = m.ride;
        const power = Math.hypot(V.x, V.z) * k + Math.max(0, V.y);
        if (power > 2) p.emit('schwung', power);
      }
      const s = p.speed;
      if (s > TOP) { v.x *= TOP / s; v.z *= TOP / s; }
      if (m.ride >= 0) p.extra = Math.max(p.extra, p.speed - CFG.maxSpeed);   // verfliegt wie an der Schleuderwand
      if (m.on >= 0) { const V = speed(m.on, t); p.mech.belt = { x: V.x, z: V.z }; }
      else if (was >= 0) p.mech.belt = null;   // sonst gehört das Band einer anderen Mechanik
    },
    on(e, d, fx) {
      if (e === 'last') { fx.tone(147, 0, 0.3, 0.2); fx.tone(392, 0.01, 0.22, 0.07); fx.tone(620, 0.02, 0.12, 0.05); fx.hiss(420, 0.12, 0.3); }
      if (e === 'schwung') { const k = clamp(d / 8, 0.4, 1); fx.sweep(200, 520 + 500 * k, 0.28, 0.07 * k, 'triangle'); fx.tone(523, 0.05, 0.2, 0.08 * k); fx.tone(784, 0.1, 0.25, 0.08 * k); fx.punch(8 * k); fx.puff(6); }
    },
    build: kit => draw(kit, { cranes, loads, ...scenery }),
  };
}
