// Ballons: abschießen gibt eine Druckwelle, die kräftig vom Ballon weg und nach vorn schiebt und keinen Schuss kostet.
// Hängt der Ballon unter einem, geht es nach oben, hängt er links, fliegt man nach rechts und umgekehrt.
// Drei Formen: Heißluftballon (seine Hülle federt außerdem, wenn man darauf landet), Bündel aus Festballons
// (platzen nacheinander, jeder schiebt nach) und Girlande (das Platzen läuft mit und trägt sie entlang, auch quer hinüber).
import { Math } from '../math.js';
import { CFG } from '../player.js';

export const POP = {
  up: 16.5, hot: 19, keep: 0.35,          // Schub nach oben: Festballon, Heißluftballon; Anteil vom eigenen Steigen
  ahead: 3.5, behind: 5, side: 14, flat: 0.45, // nach vorn immer, mehr mit dem Ballon im Rücken; seitlich weg davon, dafür weniger hoch
  next: 1.6, nextAhead: 0.7, nextSide: 0.9, gap: 0.09, top: 23, // Kette im Bündel: je Ballon, Abstand in Sekunden, mehr Steigen gibt es nicht
  ride: 6.5, rideAhead: 0.5, rideTurn: 3.2, // Girlande trägt so hoch über sich und dreht den Flug auf ihren Verlauf
  ease: 1.1, easeFar: 0.03,               // Zugabe zur Trefferfläche, dazu etwas je Meter
  touch: 7,                               // Festballon nur gestreift: platzt allein, kleiner Hüpfer
  bounce: 12.5, bounceTo: 13,             // Federn nach oben, vorwärts mindestens etwa dieses Tempo
};
const COLORS = [0xffc21f, 0xff4fa3, 0x8a4be0, 0x7bd634, 0xff8a1f];
const PAIRS = [[0xffc21f, 0xe83e96], [0x8a4be0, 0xffa62b], [0x6cc72f, 0xfff0a8], [0xff7fb8, 0x6a3bc4], [0xff8a1f, 0xfff0a8]];
const BOB = 0.35;

// list: { hot: true, s, x, top, r } | { bunch: true, s, x, y } | { row: n, s, x, y, gap, x1, y1 }, der Reihe nach.
// line: u => [s, x, y] legt die Girlande frei, u von 0 bis 1. mast: ±1 = hängt an einem Mast auf dieser Seite
// houses: Boxen, die als Häuser mit Fenstern gezeichnet werden
export function balloons(course, list, houses = []) {
  const all = [], knots = [];
  const put = (o, s, x, y, r, group) => { const p = course.place(s, x); all.push({ id: all.length, x: p.x, y, z: p.z, r, s, group, ...o }); };
  list.forEach((d, g) => {
    if (d.hot) return put({ hot: true, pair: PAIRS[g % PAIRS.length] }, d.s, d.x, d.top - d.r, d.r, g);
    if (d.row) {
      for (let i = 0; i < d.row; i++) {
        const u = i / (d.row - 1);
        if (d.line) { const [s, x, y] = d.line(u); put({ row: true, line: true, color: COLORS[i % COLORS.length] }, s, x, y, 1.25, g); continue; }
        const wave = Math.sin(u * Math.PI * 4) * 0.5;
        put({ row: true, color: COLORS[i % COLORS.length] }, d.s + i * d.gap, d.x + ((d.x1 ?? d.x) - d.x) * u, d.y + ((d.y1 ?? d.y) - d.y) * u + wave, 1.25, g);
      }
      return;
    }
    knots.push({ ...course.place(d.s, d.x), y: d.y - 4.2, group: g });
    put({ color: COLORS[g % 5], knot: knots.length - 1 }, d.s, d.x, d.y + 1.1, 1.15, g);
    for (let i = 0; i < 6; i++) put({ color: COLORS[(g + 1 + i) % 5], knot: knots.length - 1 }, d.s + Math.cos(i * Math.PI / 3) * 1.75, d.x + Math.sin(i * Math.PI / 3) * 1.75, d.y + (i % 2 ? 0.35 : -0.35), 1.05, g);
  });
  const y = (b, t) => b.y + Math.sin(t * 0.9 + b.group * 1.7) * BOB;
  // Nach vorn heißt: wohin die Figur gerade fliegt. Sie wird nie langsamer
  const front = p => ({ x: -Math.sin(p.yaw), z: -Math.cos(p.yaw) });
  const push = (v, was, x, z, over = 0) => {
    const s = Math.hypot(x, z), base = Math.max(CFG.topSpeed, was);
    const k = s > base ? Math.min(CFG.maxSpeed, base + (s - base) * over) / s : 1;
    v.x = x * k; v.z = z * k;
  };
  const blast = (p, b) => {
    const f = front(p), v = p.vel, dx = p.pos.x - b.x, dy = p.pos.y + 0.9 - y(b, p.time), dz = p.pos.z - b.z, l = Math.hypot(dx, dy, dz) || 1;
    const along = (dx * f.x + dz * f.z) / l, sx = dx / l - f.x * along, sz = dz / l - f.z * along;
    // Was seitlich auf den Ballon zu treibt, zählt nicht: So wirft er immer gleich weit hinüber
    const flat = Math.hypot(sx, sz) || 1e-9, into = Math.max(0, -(v.x * sx + v.z * sz) / flat) / flat, side = POP.side + into;
    const lift = (b.hot ? POP.hot : POP.up) * (1 - POP.flat * flat);
    const a = (POP.ahead + POP.behind * Math.max(0, along)) * (1 - flat), out = { x: 0, y: Math.min(POP.top, Math.max(v.y, 0) * POP.keep + lift), z: 0 };
    push(out, p.speed, v.x + f.x * a + sx * side, v.z + f.z * a + sz * side, CFG.overPush * (1 - flat));
    return out;
  };

  let marked = -1;   // nur fürs Bild: Ballon, auf den gerade gezielt wird
  const show = [];   // nur fürs Bild: was seit dem letzten Bild passiert ist
  return {
    all,
    // pop: Ballon -> Zeitpunkt, an dem er platzt; wait: was davon noch kommt
    reset(p) { p.mech.balloons = { pop: {}, wait: [], n: 0, soft: -1 }; },
    target(p, o, d, max) {
      const { pop } = p.mech.balloons;
      let best = null, miss = Infinity;
      for (const b of all) {
        if (pop[b.id] !== undefined) continue;
        const cx = b.x - o.x, cy = y(b, p.time) - o.y, cz = b.z - o.z, t = cx * d.x + cy * d.y + cz * d.z;
        if (t < 0 || t > max + b.r) continue;
        const off = Math.sqrt(Math.max(0, cx * cx + cy * cy + cz * cz - t * t));
        if (off > b.r + POP.ease + t * POP.easeFar) continue;
        const at = Math.max(0.1, t - Math.sqrt(Math.max(0, b.r * b.r - off * off)));
        // Der am besten getroffene zählt, bei zwei glatten Treffern der nähere
        const q = Math.max(0, off - b.r) * 10 + at;
        if (at < max && q < miss) { miss = q; best = { t: at, b }; }
      }
      marked = best ? best.b.id : -1;
      return best && { t: best.t, box: { kind: 'pad', balloon: best.b.id }, n: { x: -d.x, y: -d.y, z: -d.z }, vel: blast(p, best.b) };
    },
    shot(p, s) {
      const id = s.hit?.box.balloon, m = p.mech.balloons;
      if (id === undefined) return;
      const b = all[id];
      m.pop[id] = p.time; m.n = 0;
      p.emit('pop', { id, n: 0 });
      if (b.hot) return;
      const f = front(p), left = all.filter(c => c.group === b.group && m.pop[c.id] === undefined);
      const far = c => Math.hypot(c.x - b.x, c.y - b.y, c.z - b.z);
      const next = b.row ? left.filter(c => (c.x - b.x) * f.x + (c.z - b.z) * f.z > 0) : left;
      next.sort((c, e) => far(c) - far(e) || c.id - e.id);
      // Die Girlande platzt so schnell, wie man fliegt, und ein Stück voraus, damit man es sieht
      next.forEach((c, i) => { m.pop[c.id] = p.time + (b.row ? Math.max(POP.gap * (i + 1), far(c) / Math.max(12, p.speed * 1.03) - 0.35) : POP.gap * (i + 1)); m.wait.push(c.id); });
    },
    after(p, dt) {
      const m = p.mech.balloons, v = p.vel, c = p.pos;
      while (m.wait.length && m.pop[m.wait[0]] <= p.time) {
        const b = all[m.wait.shift()], f = front(p), dx = c.x - b.x, dz = c.z - b.z;
        m.n++; p.emit('pop', { id: b.id, n: m.n });
        if (p.state !== 'air') continue;   // wer schon wieder steht, bleibt stehen
        if (b.row) {
          if (Math.hypot(dx, dz) > 16) continue;
          const want = Math.max(2, Math.min(10, (b.y + POP.ride - c.y) * 2.2));
          v.y = Math.max(v.y, want); push(v, p.speed, v.x + f.x * POP.rideAhead, v.z + f.z * POP.rideAhead);
        } else {
          // Von der Seite schiebt die Kette zur Seite, von unten nach oben
          const l = Math.hypot(dx, c.y + 0.9 - b.y, dz) || 1, along = (dx * f.x + dz * f.z) / l, sx = dx / l - f.x * along, sz = dz / l - f.z * along;
          const under = 1 - Math.hypot(sx, sz);
          v.y = Math.min(POP.top, v.y + POP.next * under);
          push(v, p.speed, v.x + f.x * POP.nextAhead * under + sx * POP.nextSide, v.z + f.z * POP.nextAhead * under + sz * POP.nextSide);
        }
      }
      if (p.state !== 'air') return;
      // Entlang der Girlande: Der Flug dreht sich zum übernächsten Ballon, der gleich platzt
      const to = all[m.wait[1] ?? m.wait[0]];
      if (to?.line) {
        const dx = to.x - c.x, dz = to.z - c.z, l = Math.hypot(dx, dz);
        if (l > 1 && l < 30) p.turn(dx / l, dz / l, POP.rideTurn * dt);
      }
      // Weiche Hülle: oben federt sie, an der Seite trägt sie einen hinauf
      for (const b of all) {
        if (m.pop[b.id] !== undefined || Math.abs(c.x - b.x) > b.r + 1 || Math.abs(c.z - b.z) > b.r + 1) continue;
        const by = y(b, p.time);
        if (!b.hot) {
          if (Math.hypot(c.x - b.x, c.y + p.h / 2 - by, c.z - b.z) > b.r + 0.8) continue;
          m.pop[b.id] = p.time; v.y = Math.max(v.y, POP.touch); p.emit('pop', { id: b.id, n: ++m.n });
          continue;
        }
        const dx = c.x - b.x, dy = c.y + CFG.radius - by, dz = c.z - b.z, l = Math.hypot(dx, dy, dz), deep = b.r + CFG.radius - l;
        if (deep <= 0 || deep > 1.5 || dy < -0.3 * l) continue;
        const to = { x: b.x + dx / l * (l + deep), y: c.y + dy / l * deep, z: b.z + dz / l * (l + deep) };
        if (!p.hit(to.x, to.y, to.z)) Object.assign(c, to);
        if (v.y >= POP.bounce) continue;
        v.y = POP.bounce; p.jumping = false;
        const s = p.speed, f = front(p), more = Math.max(0, Math.min(2.5, POP.bounceTo - s));
        v.x += f.x * more; v.z += f.z * more;
        if (p.time - m.soft > 0.3) p.emit('boing', { id: b.id });
        m.soft = p.time;
        if (p.cells < CFG.cells) { p.cells = CFG.cells; p.emit('reload'); }   // zählt wie Boden
      }
    },
    on(e, d, fx) {
      if (e === 'pop') {
        const hot = all[d.id].hot;
        show.push(d);
        fx.hiss(hot ? 700 : 2100, hot ? 0.3 : 0.09, hot ? 0.8 : 0.5);
        fx.tone(392 * 2 ** ([0, 4, 7, 12, 16, 19, 24][d.n % 7] / 12), 0.02, 0.22, 0.12);   // die Kette klettert einen Dreiklang hinauf
        if (hot) { fx.sweep(240, 45, 0.45, 0.4, 'sine'); fx.shake(0.32); fx.punch(8); }
        else if (!d.n) fx.punch(4);
      }
      if (e === 'boing') { show.push(d); fx.sweep(150, 330, 0.24, 0.32, 'sine'); }
    },
    build: art => picture(art, { list, houses, all, knots, y, show, mark: () => marked, clear: () => { marked = -1; } }),
  };
}

// Hülle eines Heißluftballons mit Radius 1: oben Kugel, unten zur Öffnung hin schmal, Bahnen in zwei Farben
function envelope(THREE, [a, b]) {
  const GORES = 12, SUB = 2, pos = [], col = [], idx = [], line = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16, k = Math.PI * 0.5 - u * Math.PI * 0.72;
    line.push([Math.max(0.001, Math.cos(k)), Math.sin(k)]);
  }
  line.push([0.44, -1.06], [0.28, -1.28]);
  const ca = new THREE.Color(a), cb = new THREE.Color(b), hem = new THREE.Color(a).multiplyScalar(0.7);
  for (let g = 0; g < GORES; g++) for (let j = 0; j < SUB; j++) for (let i = 0; i < line.length - 1; i++) {
    const n = pos.length / 3, w0 = (g + j / SUB) * Math.PI * 2 / GORES, w1 = (g + (j + 1) / SUB) * Math.PI * 2 / GORES;
    // Ein Band um den Bauch mit vertauschten Farben macht die Form auch von Weitem lesbar
    const band = i >= 7 && i <= 9, c = i >= line.length - 2 ? hem : (g % 2 === 0) !== band ? ca : cb;
    for (const [w, q] of [[w0, i], [w0, i + 1], [w1, i + 1], [w1, i]]) {
      pos.push(line[q][0] * Math.sin(w), line[q][1], line[q][0] * Math.cos(w)); col.push(c.r, c.g, c.b);
    }
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  // Runde Schattierung trotz einzelner Farbflächen
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((v, i) => i % 3 === 1 ? v * 0.9 : v), 3));
  geo.normalizeNormals();
  return geo;
}

function picture({ THREE, stage, own, unit, level, GLOW }, { list, houses, all, knots, y, show, mark, clear }) {
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
  const cloth = own(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0.05 }));
  const wicker = own(new THREE.MeshLambertMaterial({ color: 0x9a6236 })), rope = own(new THREE.MeshBasicMaterial({ color: 0x5c4632 }));
  const shapes = new Map(PAIRS.map(p => [p, own(envelope(THREE, p))]));
  const add = (parent, geo, m, x, py, z, sx, sy, sz, cast) => { const o = new THREE.Mesh(geo, m); o.position.set(x, py, z); o.scale.set(sx, sy, sz); o.castShadow = cast; parent.add(o); return o; };
  const hot = all.filter(b => b.hot).map(b => {
    const root = new THREE.Group(), skin = add(root, shapes.get(b.pair), cloth, 0, 0, 0, b.r, b.r, b.r, true);
    skin.rotation.y = b.id;
    const by = -b.r * 1.28 - 1.9;
    add(root, unit, wicker, 0, by, 0, 1.5, 1.1, 1.5, true);
    for (const i of [-1, 1]) for (const j of [-1, 1]) add(root, unit, rope, i * 0.72, by + 1.25, j * 0.72, 0.06, 1.7, 0.06, false);
    root.position.set(b.x, b.y, b.z); stage.add(root);
    return { b, root, skin, t: 9 };
  });

  // Festballons mit Schnur: zwei Draw Calls für alle
  const small = all.filter(b => !b.hot), n = Math.max(1, small.length);
  const drop = own(new THREE.SphereGeometry(1, 16, 12)), dp = drop.attributes.position;
  for (let i = 0; i < dp.count; i++) { const v = dp.getY(i); if (v < 0) { const k = 1 - 0.3 * v * v; dp.setX(i, dp.getX(i) * k); dp.setZ(i, dp.getZ(i) * k); dp.setY(i, v * 1.22); } }
  drop.computeVertexNormals();
  const shine = own(new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 90, specular: 0x666666, emissive: 0xffffff, emissiveIntensity: 0.04 }));
  const bulbs = new THREE.InstancedMesh(drop, shine, n), strings = new THREE.InstancedMesh(own(new THREE.CylinderGeometry(0.025, 0.025, 1, 4)), own(new THREE.MeshBasicMaterial({ color: 0xfff6e0 })), n);
  small.forEach((b, i) => bulbs.setColorAt(i, C.setHex(b.color)));
  bulbs.castShadow = true;
  for (const o of [bulbs, strings]) { o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); stage.add(o); }
  // Unten am Bündel hängt ein Geschenk, es fällt, sobald kein Ballon mehr trägt
  const gift = own(new THREE.MeshLambertMaterial({ color: 0x8a4be0 })), bow = own(new THREE.MeshLambertMaterial({ color: 0xffd84a }));
  const gifts = knots.map(k => { const g = new THREE.Group(); add(g, unit, gift, 0, -0.4, 0, 0.9, 0.8, 0.9, true); add(g, unit, bow, 0, -0.39, 0, 0.94, 0.84, 0.2, false); add(g, unit, bow, 0, -0.39, 0, 0.2, 0.84, 0.94, false); stage.add(g); return { k, g, last: small.filter(b => b.group === k.group).map(b => b.id) }; });

  // Masten mit Ausleger, an denen Ballons neben der Strecke hängen
  const pole = own(new THREE.MeshLambertMaterial({ color: 0xf4ead8 })), red = own(new THREE.MeshLambertMaterial({ color: 0xe8553d }));
  const mast = (s, x, top, side, arm) => {
    const p = level.course.place(s, x + side * arm), g = new THREE.Group();
    g.position.set(p.x, top, p.z); g.rotation.y = p.yaw; stage.add(g);
    add(g, unit, pole, 0, -30, 0, 0.45, 60, 0.45, true);
    add(g, unit, red, 0, 0.3, 0, 0.8, 0.6, 0.8, false);
    for (let i = 0; i < 4; i++) add(g, unit, red, 0, -2 - i * 3, 0, 0.5, 1.2, 0.5, false);
    if (arm > 1) add(g, unit, rope, -side * arm / 2, -0.6, 0, arm, 0.16, 0.16, false);
  };
  list.forEach((d, g) => {
    if (d.mast) mast(d.s, d.x, d.hot ? d.top - d.r * 2.6 : d.y - 4.6, d.mast, d.hot ? d.r * 0.2 + 1 : 3.4);
    if (d.line) for (const b of [all.find(c => c.group === g), all.findLast(c => c.group === g)]) { const w = level.course.locate(b); mast(w.s, w.x, b.y - 1.8, 1, 0); }
  });

  // Fenster an den Häusern, vor denen Bündel hängen: ringsum in gleichmäßigen Reihen, dazu ein Sims
  const spots = [];
  for (const { min, max } of houses) {
    const w = max.x - min.x, d = max.z - min.z, x = (min.x + max.x) / 2, z = (min.z + max.z) / 2;
    add(stage, unit, pole, x, max.y - 0.3, z, w + 0.4, 0.7, d + 0.4, true);
    for (let h = max.y - 2.6; h > max.y - 38; h -= 3.2) for (const u of [-0.33, 0, 0.33]) {
      for (const i of [-1, 1]) spots.push([x + i * w / 2, h, z + u * d, 0.1, 1.5]);
      spots.push([x + u * w, h, max.z, 1.5, 0.1]);
    }
  }
  if (spots.length) {
    const panes = new THREE.InstancedMesh(unit, own(new THREE.MeshLambertMaterial({ color: 0x5f8c94 })), spots.length);
    spots.forEach(([x, h, z, w, d], i) => panes.setMatrixAt(i, M4.makeScale(w, 1.8, d).setPosition(x, h, z)));
    panes.frustumCulled = false; stage.add(panes);
  }

  // Blauer Ring um den Ballon, der als nächstes dran ist
  const groups = list.map((d, g) => {
    const own = all.filter(b => b.group === g), b = own[0], w = level.course.locate(b);
    return { ids: own.map(c => c.id), b, s: w.s, yaw: w.yaw, y: d.bunch ? d.y : b.y, r: d.hot ? b.r + 0.9 : d.bunch ? 3.7 : 2.4 };
  });
  const ringMat = own(new THREE.MeshBasicMaterial({ color: GLOW, transparent: true, depthWrite: false, fog: false }));
  const ring = new THREE.Mesh(own(new THREE.TorusGeometry(1, 0.045, 8, 48)), ringMat);
  ring.visible = false; stage.add(ring);

  // Schein um den Ballon, auf den gezielt wird
  const halo = new THREE.Mesh(own(new THREE.SphereGeometry(1, 24, 16)), own(new THREE.MeshBasicMaterial({ color: 0xfffbe0, transparent: true, opacity: 0.8, side: THREE.BackSide, depthWrite: false, fog: false })));
  halo.visible = false; stage.add(halo);

  // Ferne Ballons rings um die Strecke, nur Kulisse
  let seed = 11;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  PAIRS.forEach((p, i) => {
    const far = new THREE.InstancedMesh(shapes.get(p), cloth, 9);
    for (let j = 0; j < 9; j++) {
      const side = (i + j) % 2 ? 1 : -1, c = level.course.place(-20 + (j + rnd()) * level.goal.s / 7, side * (48 + rnd() * 75)), r = 5 + rnd() * 4;
      far.setMatrixAt(j, M4.makeScale(r, r, r).setPosition(c.x, 16 + rnd() * 38, c.z));
    }
    far.frustumCulled = false; stage.add(far);
  });

  // Konfetti und Druckwellen
  const N = 420, bits = [...Array(N)].map(() => ({ life: 0 })), paper = new THREE.InstancedMesh(own(new THREE.PlaneGeometry(0.34, 0.5)), own(new THREE.MeshBasicMaterial({ side: 2 })), N);
  M4.makeScale(0, 0, 0);
  for (let i = 0; i < N; i++) { paper.setMatrixAt(i, M4); paper.setColorAt(i, C.setHex(COLORS[i % 5])); }
  paper.frustumCulled = false; stage.add(paper);
  const waves = [0, 1, 2, 3, 4].map(() => { const o = new THREE.Mesh(drop, own(new THREE.MeshBasicMaterial({ color: 0xfff3c0, transparent: true, side: 2, depthWrite: false, fog: false }))); o.visible = false; stage.add(o); return { o, t: 9, r: 1 }; });
  let bi = 0, wi = 0, glow = 0;
  const E = new THREE.Euler();

  return (dt, time, player) => {
    const m = player.mech.balloons, now = player.time;
    if (!m) return;
    const gone = id => m.pop[id] <= now;
    for (const d of show.splice(0)) {
      const b = all[d.id];
      if (d.n === undefined) { hot.find(h => h.b === b).t = 0; continue; }
      const count = b.hot ? 130 : d.n ? 18 : 36, v = player.vel;
      for (let i = 0; i < count; i++) {
        const k = bi++ % N, q = bits[k], a = Math.random() * 6.28, h = Math.random() * 2 - 1, w = Math.sqrt(1 - h * h), f = b.r * (0.5 + Math.random() * 0.5), sp = (b.hot ? 9 : 6) * (0.4 + Math.random());
        // fliegt ein Stück mit, sonst wäre es gleich aus dem Bild
        Object.assign(q, { life: 1.1 + Math.random() * 0.8, x: b.x + Math.cos(a) * w * f, y: y(b, now) + h * f, z: b.z + Math.sin(a) * w * f, vx: Math.cos(a) * w * sp + v.x * 0.55, vy: h * sp + 5, vz: Math.sin(a) * w * sp + v.z * 0.55, r: Math.random() * 6, w: 4 + Math.random() * 9 });
      }
      if (d.n < 1 || b.row) { const w = waves[wi++ % waves.length]; w.t = 0; w.r = b.r; w.o.position.set(b.x, y(b, now), b.z); }
    }
    for (const h of hot) {
      h.root.visible = !gone(h.b.id);
      h.t += dt;
      const k = Math.exp(-h.t * 4) * Math.cos(h.t * 16) * 0.16, r = h.b.r;   // wabbelt nach dem Federn
      h.root.position.y = y(h.b, now); h.skin.scale.set(r * (1 + k * 0.5), r * (1 - k), r * (1 + k * 0.5));
    }
    small.forEach((b, i) => {
      const by = y(b, now), k = gone(b.id) ? 0 : 1, r = b.r * k;
      bulbs.setMatrixAt(i, M4.makeScale(r, r, r).setPosition(b.x, by, b.z));
      const mate = b.line && small[i + 1]?.group === b.group && small[i + 1];
      if (mate) A.set(mate.x, y(mate, now) - 1.4, mate.z); else if (b.row) A.set(b.x, by - 3.2, b.z); else { const q = knots[b.knot]; A.set(q.x, q.y + by - b.y, q.z); }
      B.set(b.x, by - b.r * 1.1, b.z).sub(A);
      const l = B.length();
      Q.setFromUnitVectors(UP, B.normalize());
      A.addScaledVector(B, l / 2); B.set(k, l * k, k);
      strings.setMatrixAt(i, M4.compose(A, Q, B));
    });
    bulbs.instanceMatrix.needsUpdate = strings.instanceMatrix.needsUpdate = true;
    for (const { k, g, last } of gifts) {
      const t = last.every(gone) ? now - Math.max(...last.map(id => m.pop[id])) : 0;
      g.visible = t < 3; g.position.set(k.x, k.y + Math.sin(now * 0.9 + k.group * 1.7) * BOB - 11 * t * t, k.z); g.rotation.set(t * 2, 0, t * 3);
    }
    const here = level.course.locate(player.pos).s, next = groups.find(g => g.s > here - 1 && !g.ids.some(gone));
    ring.visible = !!next && next.s - here < 75;
    if (ring.visible) {
      const k = 0.5 + 0.5 * Math.sin(time * 5);
      ring.position.set(next.b.x, next.y + y(next.b, now) - next.b.y, next.b.z); ring.rotation.y = next.yaw;
      ring.scale.setScalar(next.r + k * 0.35); ringMat.opacity = 0.65 + 0.35 * k;
    }
    const id = mark(), b = all[id];
    clear();   // kommt mit der nächsten Vorschau wieder
    halo.visible = !!b && !gone(id);
    if (halo.visible) { glow += dt; halo.position.set(b.x, y(b, now), b.z); halo.scale.setScalar(b.r * (b.hot ? 1.04 : 1.12) + 0.08 + Math.sin(glow * 12) * 0.05); }
    bits.forEach((q, i) => {
      if (q.life <= 0) return;
      q.life -= dt;
      const drag = Math.exp(-dt * 1.6);
      q.vx *= drag; q.vz *= drag; q.vy = Math.max(q.vy - 14 * dt, -3.5);
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += q.w * dt;
      const k = Math.min(1, Math.max(0, q.life) * 3);
      Q.setFromEuler(E.set(q.r, q.r * 0.7, q.w)); A.set(q.x, q.y, q.z); B.set(k, k, k);
      paper.setMatrixAt(i, M4.compose(A, Q, B));
    });
    paper.instanceMatrix.needsUpdate = true;
    for (const w of waves) {
      w.t += dt;
      const k = 1 - w.t / 0.35;
      w.o.visible = k > 0;
      if (k > 0) { w.o.scale.setScalar(w.r * (1 + (1 - k * k) * 1.3)); w.o.material.opacity = k * 0.45; }
    }
  };
}
