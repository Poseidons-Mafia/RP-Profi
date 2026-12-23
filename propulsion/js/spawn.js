// Start jedes Levels: eine schwebende Plattform mit Lichtschranke an der Vorderkante.
// Bis man die Schranke durchquert, steht die Uhr und die Hand bleibt gesperrt.
import { Math } from './math.js';
export const SPAWN = { s0: -9, s1: 0, at: -5.5, w: 7, up: 1.2 };   // Länge, Startpunkt, Breite, Höhe über dem ersten Dach
export const GATE = -0.35;   // Strecke der Lichtschranke; gilt über die ganze Breite, auch neben der Plattform

export const started = p => !!p.mech.spawn?.open;
// Sekunden seit der Lichtschranke, davor 0. Bewegte Teile richten sich danach, dann ist jeder Lauf gleich
export const clock = (p, t = p.time) => (started(p) ? t - p.mech.spawn.at : 0);

// top: Oberkante der Plattform. Die Strecke ist hier immer gerade, also Welt z = -s
export function spawn(top) {
  return {
    reset(p) { p.mech.spawn = { open: false, at: 0 }; },
    before(p, dt) {
      const m = p.mech.spawn;
      if (m.open) return;
      if (-p.pos.z >= GATE) { m.open = true; m.at = p.time; p.emit('go'); return; }
      p.gap = 2 * dt;   // sperrt den Schuss; ein Klick kurz vor der Schranke geht gleich dahinter los
    },
    on(e, d, fx) {
      if (e !== 'go') return;
      fx.tone(660, 0, 0.12, 0.16); fx.tone(1320, 0.07, 0.35, 0.16); fx.sweep(180, 900, 0.22, 0.06);
      fx.punch(5);
    },
    build: o => draw(o, top),
  };
}

const RED = 0xff3b2f, GREEN = 0x3dff8a;

function draw({ THREE, stage, mats, solid, own, unit, GLOW }, top) {
  const { s0, s1, w } = SPAWN, half = w / 2, len = s1 - s0, mid = -(s0 + s1) / 2;
  const glow = (color, extra) => own(new THREE.MeshBasicMaterial({ color, fog: false, ...extra }));
  const soft = (color, extra) => glow(color, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: 2, ...extra });
  const mesh = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); stage.add(o); return o; };
  const bar = (m, x, y, z, sx, sy, sz) => { const o = mesh(unit, m, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const rim = glow(GLOW), state = glow(RED);   // state: Farbe der Schranke, rot = zu, grün = Uhr läuft

  // Platte mit Leuchtkante, darunter Rumpf und Triebwerke
  solid(mats.trim, 0, top - 0.15, mid, w, 0.3, len);
  solid(mats.steel, 0, top + 0.004, mid, w - 0.5, 0.012, len - 0.5, false);
  solid(mats.steel, 0, top - 0.55, mid, w - 1.4, 0.5, len - 1.4);
  for (const x of [-1, 1]) bar(rim, x * (half + 0.02), top - 0.15, mid, 0.06, 0.1, len);
  bar(rim, 0, top - 0.15, -s0 + 0.02, w, 0.1, 0.06);
  const nozzle = own(new THREE.CylinderGeometry(0.5, 0.7, 0.5, 14)), flame = own(new THREE.ConeGeometry(0.5, 1, 14, 1, true).rotateX(Math.PI).translate(0, -0.5, 0));
  const jet = soft(GLOW, { opacity: 0.5 }), jets = [];
  for (const x of [-1.9, 1.9]) for (const z of [mid - 2.7, mid + 2.7]) {
    mesh(nozzle, mats.steel, x, top - 1, z);
    jets.push(mesh(flame, jet, x, top - 1.25, z));
  }

  // Startfeld, dort erscheint die Figur
  const disc = own(new THREE.RingGeometry(0.95, 1.1, 40).rotateX(-Math.PI / 2));
  mesh(disc, rim, 0, top + 0.02, -SPAWN.at);
  // Pfeile laufen zur Schranke
  const shape = new THREE.Shape([[-1.1, 0], [0, 0.75], [1.1, 0], [1.1, -0.4], [0, 0.35], [-1.1, -0.4]].map(([x, y]) => new THREE.Vector2(x, y)));
  const chevron = own(new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2));
  const arrows = [0, 1, 2].map(i => { const m = glow(GLOW, { transparent: true, depthWrite: false }); mesh(chevron, m, 0, top + 0.022, -SPAWN.at - 1.9 - i * 1.05); return m; });

  // Lichtschranke: zwei Pfosten, dazwischen Strahlen und ein Schleier
  const z = -GATE, high = 2.9, inner = half - 0.35;
  for (const x of [-1, 1]) {
    solid(mats.steel, x * (half - 0.2), top + high / 2, z, 0.3, high, 0.42);
    solid(mats.trim, x * (half - 0.2), top + high + 0.06, z, 0.42, 0.14, 0.54);
    bar(state, x * (half - 0.37), top + high / 2, z, 0.05, high - 0.3, 0.14);
  }
  bar(state, 0, top + 0.02, z, inner * 2, 0.03, 0.12);
  const ray = soft(RED), halo = soft(RED, { opacity: 0.3 }), veil = soft(RED, { opacity: 0.1 });
  const rays = [0.45, 1, 1.55, 2.1, 2.65].map(y => [bar(ray, 0, top + y, z, inner * 2, 0.035, 0.035), bar(halo, 0, top + y, z, inner * 2, 0.13, 0.13)]);
  const sheet = mesh(own(new THREE.PlaneGeometry(1, 1)), veil, 0, top + high / 2, z); sheet.scale.set(inner * 2, high, 1);
  // Beim Durchqueren läuft eine Welle nach außen
  const wave = soft(GREEN), ring = mesh(own(new THREE.RingGeometry(0.93, 1, 48)), wave, 0, top + 1.2, z);

  // Lichtsäule, in der die Figur erscheint
  const beam = soft(GLOW), column = mesh(own(new THREE.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, 0.5, 0)), beam, 0, top, -SPAWN.at);

  return (dt, now, p) => {
    const m = p.mech.spawn, t = m?.open ? p.time - m.at : -1, open = t >= 0;
    for (const q of [state, ray, halo, veil]) q.color.setHex(open ? GREEN : RED);
    // Durchquert: Die Strahlen blitzen grün auf und reißen auseinander
    const k = open ? Math.max(0, 1 - t / 0.3) : 1;
    ray.opacity = k; halo.opacity = open ? k * 0.8 : 0.26 + 0.1 * Math.sin(now * 7); veil.opacity = open ? k * 0.35 : 0.09;
    sheet.visible = k > 0;
    rays.forEach(([a, b], i) => {
      a.visible = b.visible = k > 0;
      a.scale.y = a.scale.z = 0.035 + (open ? (1 - k) * 0.1 : 0);
      a.position.y = b.position.y = top + 0.45 + i * 0.55 + (open ? (i - 2) * (1 - k) * 0.5 : 0);
    });
    const r = open ? t / 0.55 : 1;
    ring.visible = r < 1; ring.scale.setScalar(0.6 + r * 6); wave.opacity = Math.max(0, 1 - r);
    arrows.forEach((q, i) => { q.opacity = open ? 0.2 : 0.18 + 0.82 * Math.max(0, Math.cos((now * 1.3 - i / 3) * Math.PI * 2)) ** 2; });
    jets.forEach((o, i) => o.scale.set(1, 1.5 + 0.25 * Math.sin(now * 23 + i * 2), 1));
    const u = p.time / 0.45;
    column.visible = u > 0 && u < 1;   // im Menü steht die Zeit
    column.scale.set(1.05 * (1 - u * u), 3 + u * 3, 1.05 * (1 - u * u)); beam.opacity = 0.75 * (1 - u);
  };
}
