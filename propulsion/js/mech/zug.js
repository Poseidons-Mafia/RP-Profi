// Hochbahn: Züge, auf deren Dächern man läuft und mitgetragen wird. Beim Absprung bleibt ihr Tempo erhalten.
// Jede Linie kommt unter einem Gebäude hervor und verschwindet unter dem nächsten. Dazwischen folgt Wagen auf
// Wagen ohne Lücke, für die Physik ist sie deshalb eine lange Box, deren Dach sich bewegt: Niemand muss warten
// oder kommt zu spät. Nur eine Linie mit Auslöser hat eine Spitze, die nach vorn wächst.
// Nur für gerade Strecken (Welt z = -s). Anfang und Ende brauchen je ein Gebäude von mindestens 19 m Länge.
import { CFG } from '../player.js';

export const CAR = 16, PITCH = 16.5, TALL = 3.4;   // Wagenlänge, Abstand von Wagen zu Wagen, Höhe
const AD = 5, HOUSE = 19.5;                         // Tiefe eines Werbezugs, Länge der Häuser an seinen Enden
const INSIDE = 2;                                   // so tief wartet die Spitze im Gebäude

// lines, je Linie: x, top, s0, s1, w = 8, v = Tempo.
//   at: Strecke, ab der die Spitze losfährt; fehlt es, rollt der Zug schon immer
//   across: fährt quer, x0..x1 statt x und w; v positiv = nach rechts
//   over: Brücke hoch über der Strecke, nur zum Ansehen
//   tunnel: endet in einem Tunnel; 1 = Pfeile zeigen nach rechts zum Nachbargleis, -1 = nach links
//   ad: Werbezug neben der Strecke, seine Flanke ist eine einzige Leuchtfläche. -1 = fährt links und schiebt nach
//       rechts, 1 = umgekehrt; x = Vorderseite, h = Höhe. Die Häuser an beiden Enden bringt er selbst mit
// signals: Signalbrücken [s, x, top], unter denen man auf dem Zugdach durchrutscht
export function zuege({ add, beam }, lines, signals = []) {
  lines = lines.map(l => {
    if (l.ad) {
      // Steht für die Physik still wie eine Leuchtfläche: Beim Schuss zählt nur, dass man die Flanke trifft
      const x = l.x + l.ad * AD / 2, box = Object.assign(add('pad', x, l.top, l.s0, l.s1, AD, l.h), { side: l.ad, n: { x: -l.ad, z: 0 }, hidden: true });
      const houses = [l.s0 - HOUSE, l.s1].map(s => Object.assign(add('prop', x + l.ad * 0.5, l.top + 1.5, s, s + HOUSE, AD + 2, 60), { hidden: true }));
      return { ...l, x, box, houses, V: { x: 0, z: 0 }, len: l.s1 - l.s0, wide: AD, d: 1 };
    }
    const { x0, x1 } = l, w = l.across ? x1 - x0 : l.w ?? 8, x = l.across ? (x0 + x1) / 2 : l.x, d = Math.sign(l.v);
    const box = add(l.over ? 'prop' : 'roof', x, l.top, l.s0 - (l.at ? INSIDE + 1 : 0), l.s1, w, TALL);
    box.hidden = true;
    return { ...l, box, V: l.across ? { x: l.v, z: 0 } : { x: 0, z: -l.v }, len: l.across ? x1 - x0 : l.s1 - l.s0, wide: l.across ? l.s1 - l.s0 : w, d };
  });
  for (const [s, x, top] of signals) beam(x, top, s, 9, 1.15, 1.7);

  const lineOf = b => lines.findIndex(l => l.box === b);
  // Zurückgelegter Weg der Spitze einer Linie mit Auslöser
  const run = (p, i, t) => { const t0 = p.mech.zug?.t0[i]; return t0 == null ? 0 : Math.max(0, t - t0) * lines[i].v; };
  const pose = (p, dt = 0) => lines.forEach((l, i) => {
    if (!l.at) return;
    const b = l.box;
    b.s1 = Math.min(l.s1, l.s0 - INSIDE + run(p, i, p.time + dt)); b.min.z = -b.s1;
  });

  return {
    lines, signals, pose,
    reset(p) { p.mech.zug = { on: -1, rel: false, t0: lines.map(() => null) }; p.mech.belt = null; pose(p); },
    before(p, dt, inp) {
      const m = p.mech.zug, s = -p.pos.z, l = lines[m.on];
      lines.forEach((q, i) => {
        if (!q.at || m.t0[i] !== null || s < q.at) return;
        // Wer mitten im Level startet (Tests), findet den Zug schon unterwegs
        m.t0[i] = p.time - (s - q.at) / 20;
        p.emit('horn');
      });
      pose(p);
      m.rel = false;
      if (!l) return;
      // Der Zug nimmt die Figur mit. Steht ihr etwas im Weg, rutscht er unter ihr durch
      const a = l.across ? 'x' : 'z', to = p.pos[a] + l.V[a] * dt;
      p.slideAxis(a, l.V[a] * dt);
      if (Math.abs(p.pos[a] - to) > 1e-6) return;
      // Laufen, Rutschen und Bremsen gelten auf dem Dach, Schüsse in der Welt
      if (inp.fire || p.fireBuf > 0) return;
      m.rel = true;
      p.vel.x -= l.V.x; p.vel.z -= l.V.z;
    },
    after(p, dt) {
      const m = p.mech.zug, v = p.vel, was = m.on;
      if (m.rel) {
        const l = lines[was];
        v.x += l.V.x; v.z += l.V.z; m.rel = false;
        const k = p.speed / CFG.maxSpeed;
        if (k > 1) { v.x /= k; v.z /= k; }
      }
      m.on = p.grounded ? lineOf(p.hitBox(p.pos.x, p.pos.y - 0.05, p.pos.z)) : -1;
      p.mech.belt = m.on < 0 ? null : { ...lines[m.on].V };
      if (m.on >= 0 && was < 0) p.emit('train');
      // Wandlauf an der Seite eines Zugs: Auch sie nimmt mit
      if (p.state === 'wallrun' && !p.wallN.curve) {
        const l = lines[lineOf(p.wallAt(p.wallN, 0.35))], a = l?.across ? 'x' : 'z';
        if (l && !p.wallN[a] && v[a] * l.d < Math.abs(l.v) + CFG.run) v[a] = Math.max(-CFG.maxSpeed, Math.min(CFG.maxSpeed, v[a] + l.d * 30 * dt));
      }
    },
    on(e, d, fx) {
      if (e === 'train') { fx.tone(98, 0, 0.16, 0.2); fx.tone(196, 0.07, 0.12, 0.1); }
      if (e === 'horn') { for (const f of [311, 370, 466]) { fx.tone(f, 0, 0.35, 0.09); fx.tone(f, 0.42, 0.9, 0.11); } }
    },
    build: kit => draw(kit, lines, signals, run),
  };
}

// --- Grafik

const PAINT = { yellow: 0xffc20e, gold: 0xe09a00, dark: 0x2b323a, walk: 0x474f57, under: 0x1c2126, iron: 0x4d5a5c, stone: 0xa9b0a2 };

function draw({ THREE, stage, own, unit, mats, solid, spent }, lines, signals, run) {
  const paint = own(new THREE.MeshLambertMaterial({ color: 0xffffff })), glow = own(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const hole = own(new THREE.MeshBasicMaterial({ color: 0x0b0e12 }));
  const q = new THREE.Quaternion(), M = new THREE.Matrix4(), C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
  // Viele Quader [x, y, z, Breite, Höhe, Länge, Farbe, Drehung] in einem Zug zeichnen
  const batch = (parent, mat, list, shade = true) => {
    const im = new THREE.InstancedMesh(unit, mat, list.length);
    list.forEach(([x, y, z, w, h, d, color, turn = 0], i) => {
      im.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(UP, turn), new THREE.Vector3(w, h, d)));
      im.setColorAt(i, C.setHex(color));
    });
    im.castShadow = shade; im.receiveShadow = shade; im.frustumCulled = false;
    parent.add(im);
    return im;
  };

  // Ein Wagen, Spitze bei z = 0, fährt nach -z, Dachkante bei y = 0
  const car = w => {
    const body = [
      [0, -1.6, CAR / 2, w, 2.4, CAR, PAINT.yellow],
      [0, -0.2, CAR / 2, w, 0.4, CAR, PAINT.yellow],
      [0, -0.46, CAR / 2, w + 0.06, 0.12, CAR + 0.02, PAINT.gold],
      [0, -2.5, CAR / 2, w + 0.05, 0.22, CAR + 0.02, PAINT.dark],
      [0, -1.3, CAR / 2, w + 0.04, 1.15, CAR - 0.7, PAINT.dark],
      [0, 0.004, CAR / 2, w * 0.56, 0.012, CAR - 0.5, PAINT.walk],
      [0, -1.65, CAR + 0.25, w - 1, 2.9, 0.56, PAINT.under],               // Faltenbalg zum nächsten Wagen
      [0, -0.12, CAR + 0.25, w - 0.3, 0.16, 0.56, PAINT.dark],
      ...[2.6, CAR - 2.6].map(z => [0, -3.05, z, w - 1.4, 0.7, 2.8, PAINT.under]),
    ];
    // Pfeil in Fahrtrichtung
    for (const z of [3.6, 8, 12.4]) for (const k of [-1, 1]) body.push([k * 0.62, 0.012, z, 0.42, 0.02, 1.9, PAINT.yellow, k * Math.PI / 4]);
    // Lüfter, so flach, dass niemand daran hängen bleibt
    for (const z of [5.8, 10.2]) for (const k of [-1, 1]) body.push([k * w * 0.39, 0.02, z, w * 0.13, 0.05, 1.7, PAINT.gold]);
    const lit = [];
    for (const k of [-1, 1]) {
      for (let i = 0; i < 6; i++) lit.push([k * (w / 2 + 0.03), -1.25, 1.75 + i * 2.5, 0.03, 0.8, 1.9, i === 2 ? 0xffe9b8 : 0xffd98a]);
      for (let i = 0; i < 4; i++) lit.push([k * (w / 2 - 0.12), 0.02, 2 + i * 4, 0.12, 0.05, 0.9, 0xfff3cf]);   // Lichter säumen das Dach
    }
    return { body, lit };
  };

  // Ein Wagen des Werbezugs: Leuchtfläche mit hellem Rahmen über die ganze Höhe, dahinter ein dunkler Kasten
  const adCar = ({ ad, h }) => {
    const f = -ad * AD / 2, L = CAR + 0.3, at = (k, y, z, hh, d, c) => [f - ad * k, y, z, 0.08, hh, d, c];
    return {
      body: [[0, -h / 2, CAR / 2, AD - 0.1, h, CAR, PAINT.dark], [0, -0.1, CAR / 2, AD, 0.3, CAR, PAINT.yellow], [0, -h / 2, CAR + 0.25, AD - 0.8, h - 0.6, 0.56, PAINT.under]],
      lit: [at(0, -h / 2, CAR / 2, h - 0.2, CAR, 0x12b9cc), at(0.03, -0.35, CAR / 2, 0.16, L - 0.3, 0xd8fdff), at(0.03, 0.1 - h, CAR / 2, 0.16, L - 0.3, 0xd8fdff),
        ...[0.1, CAR - 0.1].map(z => at(0.03, -h / 2, z, h - 0.2, 0.16, 0xd8fdff))],
    };
  };
  const diamond = own(new THREE.RingGeometry(0.8, 0.98, 4, 1, Math.PI / 4).rotateY(Math.PI / 2)), pale = own(new THREE.MeshBasicMaterial({ color: 0xd8fdff, side: 2 }));

  const moving = lines.map((l, i) => {
    const g = new THREE.Group(), off = l.at ? INSIDE : 0.5, n = Math.ceil(l.len / PITCH) + 2, { body, lit } = l.ad ? adCar(l) : car(l.wide);
    const row = list => { const o = []; for (let k = 0; k < n; k++) for (const [x, y, z, ...r] of list) o.push([x, y, z - k * PITCH, ...r]); return o; };
    const im = batch(g, paint, row(body)), li = batch(g, glow, row(lit), false);
    let rings = null;
    if (l.ad) {
      for (const h of l.houses) solid(mats.roof, h.x, (h.min.y + h.max.y) / 2, -(h.s0 + h.s1) / 2, h.w, h.max.y - h.min.y, HOUSE);
      rings = new THREE.InstancedMesh(diamond, pale, n * 6);
      for (let k = 0; k < n * 6; k++) {
        const o = l.h * 0.42 * [0.35, 0.68, 1][k % 3], z = CAR * (k % 6 < 3 ? 0.25 : 0.75) - Math.floor(k / 6) * PITCH;
        rings.setMatrixAt(k, M.compose(new THREE.Vector3(-l.ad * (AD / 2 + 0.07), -l.h / 2, z), q.identity(), new THREE.Vector3(o, o, o)));
      }
      rings.frustumCulled = false; g.add(rings);
      spent(l.box.blau, [li, rings], own(new THREE.MeshBasicMaterial({ color: 0x4a4a4a, side: 2 })));
    }
    // Welt: Anfang der Linie, Blick in Fahrtrichtung
    const from = l.across ? { x: l.d > 0 ? l.x0 : l.x1, z: -(l.s0 + l.s1) / 2 } : { x: l.x, z: -l.s0 };
    g.rotation.y = l.across ? -l.d * Math.PI / 2 : 0;
    g.position.set(from.x, l.top, from.z);
    stage.add(g);
    viaduct(l, from);
    let nose = null;
    if (l.at) {
      nose = new THREE.Group();
      const w = l.wide;
      batch(nose, paint, [
        [0, -1.15, -0.03, w - 1.2, 1.25, 0.1, PAINT.dark], [0, -2.2, -0.12, w + 0.1, 0.5, 0.3, PAINT.gold], [0, -2.85, -0.2, w - 0.6, 0.8, 0.5, PAINT.under],
      ]);
      batch(nose, glow, [-1, 1].flatMap(k => [[k * (w / 2 - 0.9), -2.15, -0.3, 1, 0.42, 0.08, 0xffffff], [k * 0.9, -0.38, -0.05, 0.5, 0.2, 0.12, 0xffffff]]), false);
      // Lichtkegel auf dem Gleis
      const beam = own(new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.3, depthWrite: false, side: 2 }));
      const cone = own(new THREE.BufferGeometry());
      const v = []; for (const k of [-1, 1]) { const x = k * (w / 2 - 0.9); v.push(x - 0.4, -2.1, -0.3, x + 0.4, -2.1, -0.3, x, -3.1, -20, x - 0.4, -2.1, -0.3, x, -3.1, -20, x + k * 2, -3.1, -20); }
      cone.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      const c = new THREE.Mesh(cone, beam); c.frustumCulled = false; nose.add(c);
      stage.add(nose);
    }
    return (p, t) => {
      const way = l.at ? run(p, i, t) : t * Math.abs(l.v), shift = way % PITCH;
      g.children.forEach(o => { o.position.z = off - shift; });
      let count = Math.min(n, Math.ceil((l.len + off - shift) / PITCH) + 1);
      if (l.at) count = Math.min(count, Math.floor(way / PITCH) + 1);
      if (rings) rings.count = count * 6;
      im.count = count * body.length; li.count = count * lit.length;
      if (nose) {
        nose.position.set(l.x, l.top, -(l.s0 - off + way));
        nose.visible = way > 0 && l.s0 - off + way < l.s1 + 3;
      }
    };
  });

  // Träger, Pfeiler und Tunnelmünder. Alles in Fahrtrichtung gedacht
  function viaduct(l, from) {
    const g = new THREE.Group(), w = l.wide, tall = l.h ?? TALL, y = -tall, L = l.len, list = [];
    g.position.set(from.x, l.top, from.z); g.rotation.y = l.across ? -l.d * Math.PI / 2 : 0;
    list.push([0, y - 0.35, -L / 2, w - 0.6, 0.5, L, PAINT.under]);
    for (const k of [-1, 1]) {
      list.push([k * (w / 2 + 0.1), y + 0.32, -L / 2, 0.16, 0.12, L, PAINT.iron], [k * (w / 2 + 0.1), y - 0.75, -L / 2, 0.26, 1.3, L, PAINT.iron]);
      for (let z = 1.5; z < L; z += 3) list.push([k * (w / 2 + 0.16), y - 0.35, -z, 0.3, 1.5, 0.2, PAINT.dark]);
    }
    // Hoch über der Strecke tragen nur die Türme am Rand
    if (!l.over) for (let z = 9; z < L - 4; z += 20) {
      list.push([0, y - 1.7, -z, w + 0.6, 0.9, 1.7, PAINT.stone], [0, y - 21, -z, w * 0.42, 38, 1.5, PAINT.stone]);
    }
    batch(g, paint, list);
    const mouth = (z, side) => {
      batch(g, hole, [[0, y / 2 - 0.28, z + side * 0.02, w + 0.5, tall - 0.4, 0.06, 0xffffff]], false);
      batch(g, paint, [-1, 1].map(k => [k * (w / 2 + 0.45), y / 2 - 0.3, z + side * 0.1, 0.5, tall + 0.3, 0.5, PAINT.iron]));
      if (l.tunnel || l.across) batch(g, paint, [[0, 0.35, z + side * 0.1, w + 1.4, 0.45, 0.5, PAINT.iron]]);
    };
    mouth(0, -1); mouth(-L, 1);
    // Endet der Zug in einer Wand: Warntafel über dem Tunnel, Pfeile zeigen zum Nachbargleis
    if (l.tunnel) {
      batch(g, glow, Array.from({ length: 8 }, (_, i) => [(i - 3.5) * (w + 0.4) / 8, 1.5, -L + 0.12, (w + 0.4) / 8, 1.5, 0.2, i % 2 ? 0xffffff : 0xee4b36]), false);
      const sign = own(new THREE.ShapeGeometry(new THREE.Shape([[-1.5, -1.6], [0.1, 0], [-1.5, 1.6], [-0.2, 1.6], [1.4, 0], [-0.2, -1.6]].map(([x, y]) => new THREE.Vector2(x, y)))));
      const face = own(new THREE.MeshBasicMaterial({ color: PAINT.yellow, side: 2 }));
      batch(g, paint, [[0, 5.4, -L + 0.1, w, 4.6, 0.16, PAINT.dark]], false);
      for (const x of [-2.4, 0, 2.4]) { const o = new THREE.Mesh(sign, face); o.position.set(x, 5.4, -L + 0.22); o.scale.x = l.tunnel; g.add(o); }
    }
    stage.add(g);
    // Türme, in denen quer fahrende Züge verschwinden
    if (l.across) for (const [x, k] of [[l.x0, -1], [l.x1, 1]]) solid(mats.roof, x + k * 10, l.top + 6 - 25, from.z, 20, 56 - 6, w + 5);
  }

  // Masten der Signalbrücken mit Lichtern
  for (const [s, x, top] of signals) {
    batch(stage, paint, [-1, 1].flatMap(k => [[x + k * 4.9, top - 0.4, -s - 0.25, 0.35, 7.6, 0.5, PAINT.iron], [x + k * 4.9, top + 3.45, -s - 0.25, 0.7, 0.2, 0.8, PAINT.dark]]));
    batch(stage, glow, [-1, 1].flatMap(k => [[x + k * 4.9, top + 3.05, -s + 0.05, 0.3, 0.3, 0.2, 0xfff3cf]]), false);
  }
  return (dt, time, p) => { const t = Math.min(p.drawn ?? p.time, p.time); for (const f of moving) f(p, t); };
}
