// Grafik der Baustelle: Rohbaudecken mit offenen Stockwerken, Gerüste, Kräne und ihre Lasten.
// Alles aus Quadern, je Material ein Zug; nur Kranarme, Katzen, Seile und Lasten bewegen sich.
import { Math } from '../math.js';
import { clock } from '../spawn.js';

const C = { yellow: 0xffb81c, amber: 0xd98e00, dark: 0x2b3138, slab: 0xd3d1cb, panel: 0xc8c6c0, joint: 0xaaa7a0, floor: 0xb0ada6, core: 0x4a4f55, brick: 0xc98262, wood: 0xdcab6b, pipe: 0x9aa7ae,
  red: 0xee4b36, white: 0xffffff, rust: 0xa94c2a, rustDark: 0x7e3620, ballast: 0xa8a39a, glass: 0x9fd0dc };
const PAINT = [0xe8642a, 0x3c9a5f, 0xb93a4e, 0xefe6d2];   // Container; Blau bleibt den Planen
const DEEP = -48, STOREY = 3.6, HOOK = 8.5, JIB = 21;       // so tief reichen Bauten und Masten, Höhe eines Stockwerks, Haken und Ausleger über der Last

export function draw({ THREE, stage, own, unit }, { cranes, loads, decks = [], lid, planes = [] }) {
  const paint = own(new THREE.MeshLambertMaterial({ color: 0xffffff })), glow = own(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const V = (x, y, z) => new THREE.Vector3(x, y, z), tint = new THREE.Color(), AHEAD = V(0, 0, -1);
  // Sammelt Quader und zeichnet sie in einem Zug
  const batch = () => {
    const list = [], q = new THREE.Quaternion(), M = new THREE.Matrix4();
    return {
      box(x, y, z, w, h, d, color) { list.push([M.clone().makeScale(w, h, d).setPosition(x, y, z), color]); },
      // Stab von a nach b
      rod(a, b, r, color) {
        const d = b.clone().sub(a), l = d.length();
        list.push([M.clone().compose(a.clone().add(b).multiplyScalar(0.5), q.setFromUnitVectors(AHEAD, d.divideScalar(l)), V(r, r, l)), color]);
      },
      add(parent = stage, { mat = paint, shade = true } = {}) {
        const im = new THREE.InstancedMesh(unit, mat, list.length);
        list.forEach(([m, color], i) => { im.setMatrixAt(i, m); im.setColorAt(i, tint.setHex(color)); });
        im.castShadow = im.receiveShadow = shade; im.frustumCulled = false;
        parent.add(im);
        return im;
      },
    };
  };
  const fest = batch(), fein = batch(), licht = batch();   // fein: dünne Teile ohne Schatten

  // --- Rohbau
  const top = (b, y) => {
    const z = -(b.s0 + b.s1) / 2, l = b.s1 - b.s0;
    fein.box(b.x, y + 0.004, z, b.w - 0.7, 0.012, l - 0.7, C.slab);
    // Schalplatten: Fugen und jede zweite Platte etwas dunkler
    const m = Math.round((b.w - 0.7) / 3), n = Math.round((l - 0.7) / 2.4), pw = (b.w - 0.7) / m, pl = (l - 0.7) / n;
    for (let i = 0; i < m; i++) for (let j = i % 2; j < n; j += 2) fein.box(b.x + ((i + 0.5) / m - 0.5) * (b.w - 0.7), y + 0.008, -(b.s0 + 0.35 + (j + 0.5) * pl), pw - 0.06, 0.012, pl - 0.06, C.panel);
    fein.box(b.x, y + 0.012, -b.s1 + 0.2, b.w, 0.02, 0.4, C.red);   // rote Absprungkante wie überall
  };
  // Gerüst neben der Kante x, steht nach side hin ab
  const scaffold = (x, side, s0, s1, y1, far = 1.5) => {
    const n = Math.max(1, Math.round((s1 - s0) / 4)), a = x + side * 0.25, b = x + side * far;
    for (let i = 0; i <= n; i++) { const z = -(s0 + (s1 - s0) * i / n); for (const q of [a, b]) fein.box(q, (y1 + DEEP) / 2, z, 0.11, y1 - DEEP, 0.11, C.pipe); }
    for (let k = 0, y = y1 - 0.6; k < 7; k++, y -= STOREY) {
      fest.box((a + b) / 2, y, -(s0 + s1) / 2, Math.abs(b - a), 0.1, s1 - s0, C.wood);
      if (k) for (const h of [0.55, 1.1]) fein.box(b, y + h, -(s0 + s1) / 2, 0.07, 0.07, s1 - s0, h > 1 ? C.red : C.white);
      for (let i = k % 2; i < n; i += 2) fein.rod(V(b, y - STOREY, -(s0 + (s1 - s0) * i / n)), V(b, y, -(s0 + (s1 - s0) * (i + 1) / n)), 0.08, C.pipe);
    }
  };
  decks.forEach((b, i) => {
    const y = b.max.y, l = b.s1 - b.s0, z = -(b.s0 + b.s1) / 2, tall = y - DEEP, side = Math.sign(b.x);
    fest.box(b.x, y - 0.22, z, b.w, 0.44, l, C.slab); top(b, y);
    fest.box(b.x, y - 0.5 - tall / 2, z, b.w - 2.6, tall, l - 2.6, C.core);
    for (let k = 1; k < 9; k++) fest.box(b.x, y - k * STOREY - 0.17, z, b.w - 0.12, 0.34, l - 0.12, C.floor);
    const n = Math.round(l / 5), m = b.w > 13 ? 3 : 2, col = (x, s) => fest.box(x, y - 0.4 - tall / 2, -s, 0.5, tall, 0.5, C.joint);
    for (let j = 0; j <= n; j++) for (const k of [-1, 1]) col(b.x + k * (b.w / 2 - 0.4), b.s0 + 0.4 + (l - 0.8) * j / n);
    for (let j = 1; j < m; j++) for (const s of [b.s0 + 0.4, b.s1 - 0.4]) col(b.x + (j / m - 0.5) * (b.w - 0.8), s);
    // Hier und da ist schon gemauert
    for (let k = 1; k < 7; k++) for (let j = 0; j < n; j++) if ((i * 5 + k * 3 + j * 7) % 4 === 0) {
      const h = (k + j) % 3 ? 3.26 : 1.4, u = (i + k + j) % 2 ? 1 : -1;
      fest.box(b.x + u * (b.w / 2 - 0.45), y - (k + 1) * STOREY + h / 2, -(b.s0 + 0.4 + (l - 0.8) * (j + 0.5) / n), 0.3, h, (l - 0.8) / n, C.brick);
    }
    for (let j = 0; j < m; j++) if ((i + j) % 2) fest.box(b.x + ((j + 0.5) / m - 0.5) * (b.w - 0.8), y - STOREY * 2 + 1.63, -b.s0 - 0.45, (b.w - 0.8) / m, 3.26, 0.3, C.brick);
    if (side && b.w < 14) {
      scaffold(b.x + side * b.w / 2, side, b.s0 + 1, b.s1 - 1, y - 0.7);
      // Bewehrung ragt an der Außenkante aus dem Beton
      for (let s = b.s0 + 0.6; s < b.s1 - 0.5; s += 0.9) fein.box(b.x + side * (b.w / 2 - 0.12), y + 0.3, -s, 0.05, 0.62, 0.05, C.rust);
    }
  });
  // Hochhaus: Decke über dem offenen Stockwerk, Stützen nur an der Außenseite
  if (lid) {
    const y = lid.max.y, side = Math.sign(lid.x), x = lid.x + side * (lid.w / 2 - 0.35), under = decks.find(d => d.s1 > lid.s0 && d.s0 < lid.s1).max.y, z = -(lid.s0 + lid.s1) / 2, l = lid.s1 - lid.s0;
    fest.box(lid.x, (lid.min.y + y) / 2, z, lid.w, y - lid.min.y, l, C.slab); top(lid, y);
    for (const k of [0.25, 0.75]) fein.box(lid.x, lid.min.y + 0.12, z, lid.w + 0.08, 0.16, l + 0.08, C.yellow);
    for (let i = 0; i <= 4; i++) fest.box(x, (under + lid.min.y) / 2, -(lid.s0 + 0.4 + (l - 0.8) * i / 4), 0.6, lid.min.y - under, 0.6, C.joint);
    for (const [s0, s1] of [[0, 1], [2, 3]]) fest.box(x, under + 0.7, -(lid.s0 + 0.4 + (l - 0.8) * (s0 + s1) / 8), 0.3, 1.4, (l - 0.8) / 4, C.brick);
    scaffold(lid.x + side * lid.w / 2, side, lid.s0 + 1, lid.s1 - 1, y - 0.5);
  }
  // Planen hängen am Gerüst, oben ein Bohlendach
  for (const b of planes) {
    const x = b.x + b.side * 0.3;
    scaffold(x, b.side, b.s0, b.s1, b.max.y, 2);
    const r = b.x - b.side * 0.7;
    fest.box(r, b.max.y + 0.2, -(b.s0 + b.s1) / 2, 3.4, 0.3, b.s1 - b.s0 + 0.8, C.wood);
    for (let s = b.s0 + 1; s < b.s1; s += 2) fein.box(r, b.max.y + 0.36, -s, 3.4, 0.02, 0.06, C.amber);
    fest.box(r - b.side * 1.72, b.max.y + 0.2, -(b.s0 + b.s1) / 2, 0.06, 0.32, b.s1 - b.s0 + 0.8, C.yellow);
  }

  // --- Kräne
  // Gitterträger von a nach b mit Querschnitt w x h, u und v = Richtungen des Querschnitts
  const truss = (to, a, b, u, v, w, h, step, thick = 0.2, color = C.yellow) => {
    const d = b.clone().sub(a), l = d.length(), n = Math.max(1, Math.round(l / step)), at = (i, p, q) => a.clone().addScaledVector(d, i / n).addScaledVector(u, p * w / 2).addScaledVector(v, q * h / 2);
    const E = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const [p, q] of E) to.rod(at(0, p, q), at(n, p, q), thick, color);
    for (let i = 0; i < n; i++) E.forEach((e, k) => { const f = E[(k + 1) % 4], [g, o] = (i + k) % 2 ? [e, f] : [f, e]; to.rod(at(i, ...g), at(i + 1, ...o), thick * 0.55, color); });
  };
  const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
  const mast = (x, s, y1, w = 2) => truss(fest, V(x, DEEP, -s), V(x, y1, -s), X, Z, w, w, 2.6, 0.26);
  const moving = [];
  const lamp = (x, y, z) => licht.box(x, y, z, 0.45, 0.45, 0.45, 0xff4a3a);
  const cableMat = own(new THREE.MeshBasicMaterial({ color: 0x2b3138 }));

  cranes.forEach((c, ci) => {
    const mine = loads.filter(l => l.crane === ci), high = c.top + JIB;
    // Katze mit Seil: hält sich über ihrer Last
    const trolley = (l, y) => {
      const g = new THREE.Group(), b = batch();
      b.box(0, 0.35, 0, 1.5, 0.5, 1.9, C.dark); b.box(0, 0.05, 0, 0.9, 0.3, 1.1, C.amber); b.add(g);
      stage.add(g);
      const rope = [-0.22, 0.22].map(() => { const o = new THREE.Mesh(unit, cableMat); o.frustumCulled = false; stage.add(o); return o; });
      return ([x, s, h]) => {
        g.position.set(x, y, -s);
        rope.forEach((o, i) => { const len = y - h - HOOK; o.position.set(x + (i ? 0.22 : -0.22), h + HOOK + len / 2, -s); o.scale.set(0.07, len, 0.07); });
      };
    };
    if (c.way === 'schwenk' || c.way === 'karussell' || c.way === 'hub') {
      // Turmdrehkran: Der Arm zeigt immer auf seine Last
      const [mx, ms] = c.mast ?? [c.x, c.s], y = high + (c.way === 'hub' ? c.up : 0), arm = new THREE.Group(), b = batch(), n = c.n ?? 1, r = (c.r ?? Math.hypot(c.x - mx, c.s - ms) + 3) + 4;
      mast(mx, ms, y - 0.8, 2.2);
      arm.position.set(mx, y, -ms); stage.add(arm);
      b.box(0, -0.5, 0, 2.9, 0.7, 2.9, C.dark);
      b.box(1.9, 0.6, -1, 1.5, 2, 1.9, C.yellow); b.box(1.9, 0.75, -1.98, 1.3, 1.1, 0.06, C.glass); b.box(2.66, 0.75, -1.1, 0.06, 1.1, 1.3, C.glass);
      truss(b, V(0, 0, 0), V(0, 7, 0), X, Z, 1.5, 1.5, 1.8, 0.2);
      for (let k = 0; k < n; k++) {
        const a = -k * Math.PI * 2 / n, dir = V(0, 0, -1).applyAxisAngle(Y, a), u = V(1, 0, 0).applyAxisAngle(Y, a);
        truss(b, dir.clone().multiplyScalar(1), dir.clone().multiplyScalar(r).setY(0.3), u, Y, 1.3, 1.3, 1.9, 0.19);
        for (const f of [0.5, 0.92]) b.rod(V(0, 7, 0), dir.clone().multiplyScalar(r * f).setY(0.8), 0.1, C.dark);
        b.box(dir.x * r, 0.3, dir.z * r, 1.5, 1.5, 0.5, C.red);
      }
      if (n === 1) {
        truss(b, V(0, 0, 1), V(0, 0.2, 9.5), X, Y, 1.5, 1, 1.9, 0.19); b.rod(V(0, 7, 0), V(0, 0.8, 9), 0.1, C.dark);
        for (const z of [6.4, 7.7, 9]) b.box(0, -0.9, z, 2.2, 2.6, 1.1, C.ballast);
      }
      b.add(arm); lamp(mx, y + 7.3, -ms);
      const cat = mine.map(l => trolley(l, y - 1.1));
      moving.push(at => { const q = at(mine[0]); arm.rotation.y = -Math.atan2(q[0] - mx, q[1] - ms); mine.forEach((l, i) => cat[i](at(l))); });
    } else if (c.way === 'bahn') {
      // Zwei Fahrbahnen längs, von Portalen getragen; jede Last hat ihre eigene Brücke
      const y = high + 5, x0 = c.x - 2.5, x1 = c.x + c.dx + 2.5;
      for (const x of [x0, x1]) truss(fest, V(x, y, -c.s0 + 8), V(x, y, -c.s1 - 8), X, Y, 1, 1.6, 2.4, 0.2);
      for (const s of [c.s0 - 7, (c.s0 + c.s1) / 2 - 4, c.s1 + 7]) {
        for (const x of [-24, 24]) { mast(x, s, y + 2.4); lamp(x, y + 3.4, -s); }
        truss(fest, V(-25, y + 1.7, -s), V(25, y + 1.7, -s), Z, Y, 1.5, 1.7, 2.6, 0.22);
        fein.box(0, y + 1.7, -s + 0.85, 9, 1.2, 0.08, C.dark);
        for (let i = -3; i <= 3; i++) fein.box(i * 1.25, y + 1.7, -s + 0.9, 0.6, 1.2, 0.06, C.yellow);
      }
      const cat = mine.map((l, k) => {
        const g = new THREE.Group(), b = batch();
        b.box((x0 + x1) / 2, 0, 0, x1 - x0 + 2, 0.7, 0.9, C.amber);
        for (const x of [x0, x1]) b.box(x, 0.35, 0, 1.2, 0.5, 2.6, C.dark);
        b.add(g); stage.add(g);
        const move = trolley(l, y - 1.9);
        return q => { g.position.set(0, y - 1.2, -q[1]); move(q); };
      });
      moving.push(at => mine.forEach((l, i) => cat[i](at(l))));
    } else {
      // Portalkran quer über die Strecke
      const y = high;
      for (const x of [-24, 24]) { mast(x, c.s, y + 1.2); lamp(x, y + 2.2, -c.s); }
      truss(fest, V(-25, y + 0.4, -c.s), V(25, y + 0.4, -c.s), Z, Y, 1.6, 1.8, 2.4, 0.24);
      const cat = trolley(mine[0], y - 1);
      moving.push(at => cat(at(mine[0])));
    }
  });

  // --- Lasten. Alle tragen oben denselben gelb-schwarzen Rand: Hier darf man landen
  const rope = own(new THREE.MeshBasicMaterial({ color: C.dark })), faint = own(new THREE.MeshBasicMaterial({ color: C.dark, transparent: true, opacity: 0.22, depthWrite: false }));
  const wires = [], carry = loads.map((l, i) => {
    const g = new THREE.Group(), b = batch(), wire = batch(), { w, l: len, h } = l;
    if (l.kind === 'container') {
      const color = PAINT[i % PAINT.length], dark = tint.setHex(color).multiplyScalar(0.72).getHex(), n = w > 6 ? 2 : 1, wide = w > 6;
      b.box(0, -h / 2, 0, w - 0.12, h - 0.1, len - 0.12, color);
      for (let z = -len / 2 + 0.6; z < len / 2 - 0.3; z += 0.62) for (const k of [-1, 1]) b.box(k * (w / 2 - 0.03), -h / 2, z, 0.08, h - 0.6, 0.28, dark);
      for (let x = -w / 2 + 0.6; x < w / 2 - 0.3; x += 0.62) b.box(x, -h / 2, -len / 2 + 0.03, 0.28, h - 0.6, 0.08, dark);
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(x * (w / 2 - 0.13), -h / 2, z * (len / 2 - 0.13), 0.28, h, 0.28, dark);
      // Türen mit Riegeln auf der Seite, die man beim Anlauf sieht
      for (const x of [-0.3, -0.12, 0.12, 0.3]) b.box(x * w, -h / 2, len / 2 - 0.02, 0.09, h - 0.5, 0.1, C.white);
      b.box(0, -h / 2, len / 2 - 0.03, 0.06, h - 0.3, 0.08, C.dark);
      b.box(0, 0.002, 0, w - 0.9, 0.012, len - 0.9, dark);
    } else {
      // Bündel aus I-Trägern
      for (let k = 0; k < 4; k++) {
        const x = ((k + 0.5) / 4 - 0.5) * w;
        b.box(x, -0.1, 0, w / 4 - 0.07, 0.2, len, C.rust); b.box(x, -h + 0.1, 0, w / 4 - 0.07, 0.2, len, C.rust); b.box(x, -h / 2, 0, 0.2, h - 0.3, len - 0.02, C.rustDark);
      }
      b.box(0, -0.16, 0, w - 0.1, 0.1, len - 0.1, C.rustDark);
      for (const z of [-0.3, 0.3]) b.box(0, -h / 2, z * len, w + 0.06, h + 0.04, 0.3, C.dark);
    }
    const nx = Math.round(w / 0.9), nz = Math.round(len / 0.9);
    for (let k = 0; k < nx; k++) for (const e of [-1, 1]) b.box(((k + 0.5) / nx - 0.5) * w, -0.06, e * (len / 2 - 0.2), w / nx, 0.17, 0.44, k % 2 ? C.yellow : C.dark);
    for (let k = 0; k < nz; k++) for (const e of [-1, 1]) b.box(e * (w / 2 - 0.2), -0.06, ((k + 0.5) / nz - 0.5) * len, 0.44, 0.165, len / nz, k % 2 ? C.dark : C.yellow);
    for (const x of [-1, 1]) for (const z of [-1, 1]) wire.rod(V(x * (w / 2 - 0.2), 0, z * (len / 2 - 0.3)), V(0, HOOK - 0.4, 0), 0.05, C.white);
    b.box(0, HOOK - 0.2, 0, 0.7, 0.9, 0.45, C.yellow); b.box(0, HOOK - 0.2, 0, 0.72, 0.2, 0.47, C.dark);
    b.add(g); wires.push(wire.add(g, { mat: rope, shade: false }));
    stage.add(g);
    return g;
  });
  fest.add(); fein.add(stage, { shade: false }); licht.add(stage, { mat: glow, shade: false });

  // --- Bahn der Lasten: Strichlinie über den ganzen Weg, Pfeile laufen voraus und zeigen, wo die Last gleich ist
  const line = batch(), dash = own(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false }));
  cranes.forEach((c, ci) => {
    const l = loads.find(l => l.crane === ci), half = c.way === 'schwenk' || c.way === 'quer' || c.way === 'hub', n = 200, pts = [];
    let left = 0;
    for (let i = 0; i <= n; i++) {
      const [x, s, y] = l.at(c.at + c.T * (half ? 0.25 + i / n / 2 : i / n)), p = V(x, y - 0.25, -s), q = pts.at(-1);
      if (q && (left -= p.distanceTo(q.p)) <= 0) { line.rod(q.p, q.p.clone().lerp(p, 1.1 / Math.max(p.distanceTo(q.p), 0.01)), 0.18, C.amber); left = 2.4; }
      pts.push({ p });
    }
  });
  line.add(stage, { mat: dash, shade: false });
  const shape = new THREE.Shape([[-1, -1.3], [0, 0.4], [1, -1.3], [1, -0.4], [0, 1.4], [-1, -0.4]].map(([x, y]) => new THREE.Vector2(x, y)));
  const arrow = own(new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2)), LOOK = [0, 0.75, 1, 1.25];
  const arrows = LOOK.map((_, k) => {
    const im = new THREE.InstancedMesh(arrow, own(new THREE.MeshBasicMaterial({ color: k ? 0xff9d00 : C.white, side: 2, transparent: true, opacity: 1 - k * 0.12, depthWrite: false })), loads.length);
    im.frustumCulled = false; stage.add(im);
    return im;
  });
  const M = new THREE.Matrix4(), turn = new THREE.Quaternion(), pos = V(0, 0, 0), size = V(1, 1, 1);
  return (dt, now, p) => {
    const t = Math.max(0, clock(p, Math.min(p.drawn ?? p.time, p.time)));
    for (const f of moving) f(l => l.at(t));
    loads.forEach((l, i) => {
      const [x, s, y] = l.at(t);
      carry[i].position.set(x, y, -s);
      // Neben der Figur werden die Seile durchscheinend, sonst hängen sie der Kamera vor der Nase
      wires[i].material = Math.abs(p.pos.x - x) < l.w / 2 + 4 && s + p.pos.z < l.l / 2 + 5 && s + p.pos.z > -l.l / 2 - 14 ? faint : rope;
      arrows.forEach((im, k) => {
        const a = l.at(t + LOOK[k]), b = l.at(t + LOOK[k] + 0.02), dx = b[0] - a[0], ds = b[1] - a[1], v = Math.hypot(dx, ds) / 0.02;
        const out = k && Math.abs(a[0] - x) < l.w / 2 + 1 && Math.abs(a[1] - s) < l.l / 2 + 1;   // noch über der Last selbst
        size.setScalar(out ? 0 : Math.min(1.5, v / 6) * (k ? 0.8 : 1.15));
        im.setMatrixAt(i, M.compose(pos.set(a[0], a[2] + 0.06, -a[1]), turn.setFromAxisAngle(Y, Math.atan2(-dx, ds)), size));
      });
    });
    for (const im of arrows) im.instanceMatrix.needsUpdate = true;
  };
}
