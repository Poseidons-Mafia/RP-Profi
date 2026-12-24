// Sprengfässer: Treffer kostet keinen Schuss, die Explosion schleudert vom Fass weg. Allein der Abstand bestimmt, wie stark:
// Im inneren Ring gibt es den ganzen Wurf, dahinter fällt er steil ab, am äußeren Ring ist fast nichts mehr übrig.
// Wohin es geht, bestimmt der eigene Platz: Das Fass hinter einem wirft nach vorn, links neben einem nach rechts.
// Ein Fass zündet alle in seiner Nähe, die Kette läuft so schnell weiter, wie man fliegt.
import { Math } from '../math.js';
import { CFG } from '../player.js';
import { clock } from '../spawn.js';

export const BOOM = {
  near: 5, far: 15, rest: 0.06, flat: 0.6, // innerer und äußerer Ring, so viel bleibt ganz außen; Höhe zählt weniger als der Abstand am Boden
  side: 22, ahead: 5, behind: 17,         // Wurf zur Seite, nach vorn immer, dazu mit dem Fass im Rücken
  up: 10.5, over: 5, keep: 0.35, hand: 4, // nach oben, dazu direkt darüber; Anteil vom eigenen Steigen; halber Rückstoß der Hand, wenn das Fass zu weit weg ist
  top: 34,                                // so schnell macht ein Volltreffer, das verfliegt wie an der Schleuderwand (p.extra)
  link: 10.5, early: 0.14, late: 0.6,     // so weit springt der Funke, Zeit bis zum nächsten Knall mindestens und höchstens
  next: 0.3, nextUp: 10.5, nextSide: 3,   // weitere Fässer der Kette: Anteil nach vorn, Steigen, zur Seite
  touch: 0.45,                            // angerempelt geht es auch hoch, aber nur mit halber Kraft
  ease: 1.1, easeFar: 0.035,              // Zugabe zur Trefferfläche, dazu etwas je Meter
};
export const R = 1, H = 2.7;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// list: { s, x, y (Boden unter dem Fass) } steht; freiwillig: post: true = auf einem Schlot, hang: ±1 = hängt am Kran, der auf dieser Seite steht,
// roll: [Weg zur Seite, Sekunden hin und her] = liegt und rollt quer. row: n mit line: u => [s, x, y] legt eine Kette auf Schlote
// raffinerie: false = nur die Fässer, ohne Hafen, Rohre, dunklen Belag und Worte in der Luft. So passen sie in jedes Viertel
export function faesser(course, list, { raffinerie = true } = {}) {
  const all = [];
  const put = o => all.push({ ...o, ...course.place(o.s, o.x), id: all.length, mid: o.y + (o.roll ? R : H / 2) });
  for (const d of list) {
    if (!d.row) { put(d); continue; }
    for (let i = 0; i < d.row; i++) { const [s, x, y] = d.line(i / (d.row - 1)); put({ s, x, y, post: true, row: true }); }
  }
  // Mitte des Fasses, wenn die Uhr t zeigt
  const at = (b, t) => ({ x: b.roll ? b.x + b.roll[0] * Math.sin(t * 2 * Math.PI / b.roll[1]) : b.x, y: b.mid, z: b.z });
  const front = p => ({ x: -Math.sin(p.yaw), z: -Math.cos(p.yaw) });
  // Lage der Figur zum Fass: Abstand d, Stärke k 0..1
  const reach = (p, c) => {
    const dx = p.pos.x - c.x, dy = p.pos.y + 0.9 - c.y, dz = p.pos.z - c.z, d = Math.hypot(dx, dz, dy * BOOM.flat);
    const u = clamp((BOOM.far - d) / (BOOM.far - BOOM.near), 0, 1);
    return { dx, dy, dz, d, k: BOOM.rest + (1 - BOOM.rest) * u * u };
  };
  // Tempo nach dem Knall. n: wievieltes Fass der Kette, damp: Anteil der Kraft, d: Richtung des Schusses
  const blast = (p, b, n = 0, damp = 1, d) => {
    const f = front(p), v = p.vel, q = reach(p, at(b, clock(p))), k = q.k * damp, l = Math.hypot(q.dx, q.dy, q.dz) || 1;
    const along = (q.dx * f.x + q.dz * f.z) / l, sx = q.dx / l - f.x * along, sz = q.dz / l - f.z * along, flat = Math.hypot(sx, sz), over = Math.max(0, q.dy / l);
    // Was seitlich auf das Fass zu treibt, zählt nicht: So wirft es immer gleich weit hinüber
    const into = flat > 0.05 && !n ? Math.max(0, -(v.x * sx + v.z * sz) / flat) / flat * k : 0;
    // Nach hinten wirft es nie, wer noch davor steht, bekommt nur den kleinen Schub nach vorn
    const a = (BOOM.ahead + BOOM.behind * Math.max(0, along)) * k * (n ? BOOM.next : 1), side = (n ? BOOM.nextSide : BOOM.side) * k + into;
    const out = { x: v.x + f.x * a + sx * side, y: 0, z: v.z + f.z * a + sz * side };
    if (d) {
      const h = BOOM.hand * (1 - q.k), g = Math.max(0, d.x * f.x + d.z * f.z);   // nach vorn geschossen bremst nicht
      out.x -= (d.x - f.x * g) * h; out.z -= (d.z - f.z * g) * h;
    }
    const s = Math.hypot(out.x, out.z), cap = Math.max(p.speed, CFG.topSpeed + (BOOM.top - CFG.topSpeed) * k);
    if (s > cap) {
      // Über der Grenze geht zuerst Seitwärts verloren, nie das eigene Tempo nach vorn
      const go = out.x * f.x + out.z * f.z, ox = out.x - f.x * go, oz = out.z - f.z * go, o = Math.hypot(ox, oz) || 1;
      const to = Math.min(cap, Math.max(go * cap / s, Math.min(go, p.speed))), rest = Math.sqrt(Math.max(0, cap * cap - to * to)) / o;
      out.x = f.x * to + ox * rest; out.z = f.z * to + oz * rest;
    }
    const lift = (BOOM.up + BOOM.over * over) * k + (d ? BOOM.hand * (1 - q.k) : 0);
    out.y = n ? Math.max(v.y, BOOM.nextUp * k) : Math.max(v.y, Math.max(v.y, 0) * BOOM.keep + lift);
    return { vel: out, k: q.k };
  };
  const fast = p => { p.extra = Math.max(p.extra, p.speed - CFG.maxSpeed, 0); };
  // Fass geht hoch und legt Feuer an alle in der Nähe
  const burn = (p, b, k, n) => {
    const m = p.mech.faesser, t = clock(p), c = at(b, t), near = [];
    m.boom[b.id] = p.time; m.n = n;
    m.wait = m.wait.filter(id => id !== b.id);
    p.emit('boom', { id: b.id, n, k, ...c });
    for (const o of all) {
      if (m.boom[o.id] !== undefined) continue;
      const q = at(o, t), d = Math.hypot(q.x - c.x, q.y - c.y, q.z - c.z);
      if (d < BOOM.link) near.push([o.id, d]);
    }
    for (const [id, d] of near) { m.boom[id] = p.time + clamp(d / Math.max(12, p.speed), BOOM.early, BOOM.late); m.wait.push(id); }
    m.wait.sort((a, c) => m.boom[a] - m.boom[c] || a - c);
  };
  const live = (m, b) => m.boom[b.id] === undefined;

  let marked = -1;   // nur fürs Bild und die Vorschau: Fass, auf das gerade gezielt wird
  const show = [];   // nur fürs Bild: was seit dem letzten Bild passiert ist
  return {
    all, at, reach,
    // boom: Fass -> Zeitpunkt, an dem es hochgeht; wait: was davon noch kommt
    reset(p) { p.mech.faesser = { boom: {}, wait: [], n: 0 }; },
    target(p, o, d, max) {
      const m = p.mech.faesser, now = clock(p);
      let best = null, miss = Infinity;
      for (const b of all) {
        if (!live(m, b)) continue;
        const c = at(b, now), cx = c.x - o.x, cy = c.y - o.y, cz = c.z - o.z, t = cx * d.x + cy * d.y + cz * d.z, r = b.roll ? 1.1 : 1.3;
        if (t < 0 || t > max + r + 1) continue;
        const off = Math.sqrt(Math.max(0, cx * cx + cy * cy + cz * cz - t * t));
        if (off > r + BOOM.ease + t * BOOM.easeFar) continue;
        const hit = Math.max(0.1, t - Math.sqrt(Math.max(0, r * r - off * off))), q = Math.max(0, off - r) * 10 + hit;
        if (hit < max + 1 && q < miss) { miss = q; best = { t: hit, b }; }
      }
      marked = best ? best.b.id : -1;
      return best && { t: best.t, box: { kind: 'pad', fass: best.b.id }, n: { x: 0, y: 1, z: 0 }, vel: blast(p, best.b, 0, 1, d).vel };
    },
    shot(p, s) {
      const id = s.hit?.box.fass;
      if (id === undefined) return;
      fast(p);
      burn(p, all[id], reach(p, at(all[id], clock(p))).k, 0);
    },
    after(p) {
      const m = p.mech.faesser, c = p.pos, v = p.vel;
      const hurl = (b, n, damp) => {
        const { vel, k } = blast(p, b, n, damp);
        burn(p, b, k, n);
        if (k * damp < 0.12 || p.path || !p.stand()) return;
        // Aus dem Stand reißt nur ein naher Knall mit
        if (p.state !== 'air') { if (k < 0.5) return; if (p.wallN && p.state === 'wallrun') { p.lockN = p.wallN.curve ?? p.wallN; p.lockT = 0.25; } p.set('air'); p.coyote = 0; }
        Object.assign(v, vel); p.jumping = false; fast(p);
      };
      while (m.wait.length && m.boom[m.wait[0]] <= p.time) hurl(all[m.wait[0]], m.n + 1, 1);
      if (p.path) return;
      const now = clock(p);
      for (const b of all) {
        if (Math.abs(b.z - c.z) > 2 || !live(m, b)) continue;
        const q = at(b, now), h = b.roll ? R : H / 2;
        if (Math.hypot(q.x - c.x, q.z - c.z) < R + CFG.radius && c.y < q.y + h && c.y + p.h > q.y - h) hurl(b, 0, BOOM.touch);
      }
    },
    // Vorschau: dieselbe Physik ohne Lenken, samt Kette und dem Tempo, das langsam verfliegt
    flight(p, v0, from, max) {
      const DT = 1 / 60, q = p.clone(), pts = [];
      Object.assign(q.pos, from); Object.assign(q.vel, v0);
      if (q.path) q.path = null;
      q.stand(); q.state = 'air'; q.coyote = q.buf = q.fireBuf = q.carry = q.lateJump = 0; q.jumping = false; q.extra = Math.max(0, q.speed - CFG.maxSpeed);
      if (marked >= 0 && live(q.mech.faesser, all[marked])) burn(q, all[marked], 1, 0);
      pts.push({ ...q.pos });
      let land = false;
      while ((pts.length - 1) * DT < max) {
        const s = q.speed, y = q.vel.y;
        q.step(DT, { x: 0, z: 0, jump: false, hold: true, slide: false, fire: false, aim: { x: 0, z: 0 } });
        pts.push({ ...q.pos });
        if (q.grounded) { land = true; break; }
        if (y <= 0 && s > 3 && q.speed < s * 0.6) break;   // gegen eine Wand geflogen
      }
      for (const m of p.parts) m.pose?.(p, 0);
      const n = pts.length - 1;
      return { t: n * DT, land, at: t => {
        const i = clamp(Math.floor(t / DT), 0, n - 1), a = pts[i], b = pts[i + 1], u = t / DT - i;
        return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u };
      } };
    },
    on(e, d, fx) {
      if (e !== 'boom') return;
      show.push(d);
      const full = d.k > 0.98, n = d.n;
      // Knall: harter Anriss, tiefer Schlag, kurzes Grollen. In der Kette klettert der Ton
      fx.hiss(2600, 0.05, 0.6); fx.sweep(170 + n * 14, 34, n ? 0.26 : 0.42, n ? 0.4 : 0.62, 'sine'); fx.hiss(n ? 420 : 300, n ? 0.22 : 0.38, n ? 0.55 : 0.95);
      if (full && !n) { fx.tone(523, 0.03, 0.3, 0.13); fx.tone(784, 0.08, 0.32, 0.13); fx.tone(1047, 0.13, 0.42, 0.12); }
      if (n) fx.tone(330 * 2 ** ([0, 3, 7, 10, 12, 15, 19, 22, 24][Math.min(n, 8)] / 12), 0.02, 0.2, 0.1);
      fx.shake(0.12 + 0.3 * d.k); fx.punch((n ? 3 : 10) * d.k);
    },
    build: art => picture(art, { all, at, reach, show, raffinerie, mark: () => marked, clear: () => { marked = -1; } }),
  };
}

const RED = 0xe3170f, YELLOW = 0xffc414, HOT = 0xffd23c;

function picture({ THREE, stage, own, unit, mats, solid, level, GLOW }, { all, at, reach, show, mark, clear, raffinerie }) {
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Color(), B2 = new THREE.Color(), E = new THREE.Euler(), N = all.length;
  const lam = (color, o) => own(new THREE.MeshLambertMaterial({ color, ...o })), glow = (color, o) => own(new THREE.MeshBasicMaterial({ color, fog: false, ...o }));
  const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1, cast = false) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = cast; stage.add(o); return o; };
  // Feste Kulisse gesammelt: ein Draw Call je Form und Material, angelegt in flush()
  const piles = new Map();
  const set = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1, cast = false, rx = 0, ry = 0, rz = 0) => {
    const key = geo.uuid + m.uuid + cast; if (!piles.has(key)) piles.set(key, { geo, m, cast, list: [] });
    piles.get(key).list.push(new THREE.Matrix4().compose(A.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), B.set(sx, sy, sz)));
  };
  const flush = () => { for (const { geo, m, cast, list } of piles.values()) { const o = many(geo, m, list.length, false); list.forEach((q, i) => o.setMatrixAt(i, q)); o.castShadow = cast; o.receiveShadow = true; } };
  const many = (geo, m, n, moving = true) => {
    const o = new THREE.InstancedMesh(geo, m, Math.max(1, n));
    o.frustumCulled = false; if (moving) o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    M4.makeScale(0, 0, 0); for (let i = 0; i < Math.max(1, n); i++) o.setMatrixAt(i, M4);
    stage.add(o); return o;
  };
  const paper = (w, h, paint) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'));
    const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const fume = own(new THREE.SphereGeometry(1, 14, 10));

  // --- Das Fass: signalrot, zwei Wülste, Warnband schwarz-gelb, darauf das Feuerzeichen
  const label = paper(1024, 512, g => {
    g.fillStyle = '#e3170f'; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#a80f0c'; for (const y of [0, 492]) g.fillRect(0, y, 1024, 20);
    g.fillStyle = '#ffc414'; g.fillRect(0, 150, 1024, 212);
    g.fillStyle = '#17130f';
    for (let x = -64; x < 1088; x += 128) for (const [y, h] of [[150, 46], [316, 46]]) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + 46, y); g.lineTo(x + 110, y); g.lineTo(x + 64, y + h); g.fill(); }
    for (let x = 128; x < 1024; x += 256) {
      g.fillStyle = '#17130f'; g.beginPath(); g.moveTo(x, 336); g.bezierCurveTo(x - 86, 330, x - 52, 262, x - 20, 236); g.bezierCurveTo(x - 24, 214, x - 6, 194, x + 10, 176); g.bezierCurveTo(x + 4, 220, x + 74, 250, x + 46, 306); g.quadraticCurveTo(x + 34, 332, x, 336); g.fill();
      g.fillStyle = '#e3170f'; g.beginPath(); g.moveTo(x, 330); g.bezierCurveTo(x - 38, 326, x - 20, 290, x + 2, 262); g.bezierCurveTo(x + 8, 290, x + 36, 300, x, 330); g.fill();
    }
  });
  const hull = [[0, -1.35], [0.86, -1.35], [0.98, -1.3], [1.03, -1.24], [1.03, -1.18], [0.96, -1.12], [0.96, -0.68], [1.05, -0.62], [1.05, -0.55], [0.96, -0.49], [0.96, 0.49], [1.05, 0.55], [1.05, 0.62], [0.96, 0.68], [0.96, 1.12], [1.03, 1.18], [1.03, 1.24], [0.98, 1.3], [0.86, 1.3], [0.84, 1.24], [0, 1.24]];
  const drum = own(new THREE.LatheGeometry(hull.map(([x, y]) => new THREE.Vector2(x, y)), 28)), pos = drum.attributes.position, uv = drum.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, Math.hypot(pos.getX(i), pos.getZ(i)) < 0.9 ? 0.99 : (pos.getY(i) + 1.35) / 2.7);
  const drums = many(drum, own(new THREE.MeshPhongMaterial({ map: label, emissive: 0xffffff, emissiveMap: label, emissiveIntensity: 0.3, shininess: 60, specular: 0x553322 })), N);
  drums.castShadow = true;
  // Blaues Licht auf dem Deckel und zwei blaue Reifen: hier kostet der Schuss nichts
  const lamp = many(own(new THREE.CylinderGeometry(0.5, 0.6, 0.16, 20).translate(0, 1.3, 0)), glow(GLOW), N);
  const hoop = own(new THREE.TorusGeometry(1.04, 0.05, 6, 32).rotateX(Math.PI / 2));
  const hoops = many(hoop, glow(GLOW), N * 2);

  // --- Wirkkreis: innen gefüllt = Volltreffer, außen gestrichelt = Ende der Reichweite. Steht man richtig, leuchtet er auf
  const zone = own(new THREE.CanvasTexture(document.createElement('canvas'))), cv = zone.image, g2 = (cv.width = cv.height = 512, cv.getContext('2d'));
  zone.colorSpace = THREE.SRGBColorSpace;
  const core = g2.createRadialGradient(256, 256, 40, 256, 256, 250);
  core.addColorStop(0, 'rgba(255,255,255,.16)'); core.addColorStop(0.72, 'rgba(255,255,255,.26)'); core.addColorStop(0.9, 'rgba(255,255,255,.5)'); core.addColorStop(0.9, 'rgba(255,255,255,1)'); core.addColorStop(1, 'rgba(255,255,255,1)');
  g2.fillStyle = core; g2.beginPath(); g2.arc(256, 256, 254, 0, 7); g2.fill();
  const flat = { transparent: true, depthWrite: false, side: 2 };
  const inner = many(own(new THREE.CircleGeometry(BOOM.near, 56).rotateX(-Math.PI / 2)), glow(0xffffff, { map: zone, ...flat }), N);
  const dash = [], dashAt = [];
  for (let i = 0; i < 36; i++) for (const [r, w] of [[11.6, 0]]) {
    const n = dash.length / 3, a = i / 36 * Math.PI * 2, b = a + 0.105;
    for (const [q, d] of [[a, r], [b, r], [b, r + 0.26], [a, r + 0.26]]) dash.push(Math.cos(q) * d, w, Math.sin(q) * d);
    dashAt.push(n, n + 2, n + 1, n, n + 3, n + 2);
  }
  const rim = own(new THREE.BufferGeometry()); rim.setAttribute('position', new THREE.Float32BufferAttribute(dash, 3)); rim.setIndex(dashAt);
  const outer = many(rim, glow(0xffffff, { opacity: 0.6, ...flat }), N);
  for (let i = 0; i < N; i++) { inner.setColorAt(i, C.setHex(HOT)); outer.setColorAt(i, C.setHex(HOT)); }
  inner.renderOrder = outer.renderOrder = 1;

  // --- Wo die Fässer stehen: Schlote mit Teller, Kräne mit Kette
  const crane = lam(0xe8a11c), red = lam(RED), dark = lam(0x2c2a33), posts = all.filter(b => b.post), LINK = own(new THREE.TorusGeometry(0.2, 0.06, 6, 10).scale(0.8, 1.35, 1));
  const shaft = many(own(new THREE.CylinderGeometry(0.62, 0.95, 60, 16).translate(0, -30.3, 0)), lam(0x8d7f86), posts.length, false), band = many(own(new THREE.CylinderGeometry(0.68, 0.7, 1.6, 16)), lam(0xf3e4d8), posts.length * 3, false), dish = many(own(new THREE.CylinderGeometry(1.5, 0.7, 0.5, 20).translate(0, -0.25, 0)), dark, posts.length, false);
  posts.forEach((b, i) => {
    const y = b.mid - H / 2;
    M4.makeTranslation(b.x, y, b.z); shaft.setMatrixAt(i, M4); dish.setMatrixAt(i, M4);
    for (let j = 0; j < 3; j++) band.setMatrixAt(i * 3 + j, M4.makeTranslation(b.x, y - 2.2 - j * 3.4, b.z));
  });
  for (const b of all) if (b.hang) {
    const y = b.mid + H / 2, x = b.x + b.hang * 5, up = 5.2;
    // Mast aus vier Holmen mit Streben, Ausleger, Laufkatze, Kette
    for (const i of [-1, 1]) for (const j of [-1, 1]) set(unit, crane, x + i * 0.75, y + up - 34, b.z + j * 0.75, 0.24, 70, 0.24, true);
    for (let k = 0; k < 12; k++) for (const j of [-1, 1]) {
      const tilt = (k % 2 ? 1 : -1) * 0.75;
      set(unit, crane, x, y + up - 1.5 - k * 3, b.z + j * 0.75, 2.1, 0.16, 0.16, false, 0, 0, tilt);
      set(unit, crane, x + j * 0.75, y + up - 1.5 - k * 3, b.z, 0.16, 0.16, 2.1, false, tilt);
    }
    set(unit, crane, x - b.hang * 2, y + up + 1, b.z, 9.6, 0.5, 0.9, true); set(unit, dark, x + b.hang * 3.4, y + up + 0.4, b.z, 1.8, 2, 1.5, true);
    set(unit, red, x, y + up + 1.9, b.z, 1.9, 1.3, 1.7, true);
    set(unit, dark, b.x, y + up + 0.6, b.z, 1.1, 0.5, 1.1);
    for (let k = 0; k < 10; k++) set(LINK, dark, b.x, y + up + 0.2 - k * 0.44, b.z, 1, 1, 1, false, 0, k % 2 * Math.PI / 2);
  }
  // Rinne für das rollende Fass
  for (const b of all) if (b.roll) { const w = b.roll[0] * 2 + 2.6; for (const j of [-1, 1]) solid(dark, b.x, b.mid - R + 0.05, b.z + j * 1.5, w, 0.1, 0.2, false); for (const i of [-1, 1]) solid(crane, b.x + i * w / 2, b.mid - R + 0.25, b.z, 0.3, 0.5, 3.2); }

  // --- Raffinerie neben der Strecke, nur Kulisse: Tanks, Kugeln, Rohre an den Dachkanten, Fackeln
  const flames = [];
  if (raffinerie) {
  const roofs = level.boxes.filter(b => b.kind === 'roof'), pipes = [lam(0xd8703c), lam(0x6f8f96), lam(0xe3c9a4)], tin = lam(0xcdb6ac), rust = lam(0x9b4f3c);
  const tank = own(new THREE.CylinderGeometry(1, 1, 1, 32)), lid = own(new THREE.SphereGeometry(1, 28, 8, 0, Math.PI * 2, 0, Math.PI / 2)), tube = own(new THREE.CylinderGeometry(1, 1, 1, 10)), lie = own(new THREE.CylinderGeometry(1, 1, 1, 10).rotateX(Math.PI / 2)), cross = own(new THREE.CylinderGeometry(1, 1, 1, 10).rotateZ(Math.PI / 2)), knee = own(new THREE.SphereGeometry(1, 10, 8));
  for (const b of roofs) {
    const z0 = b.max.z, z1 = b.min.z, y = b.max.y;
    for (const side of [-1, 1]) {
      const x = side < 0 ? b.min.x - 0.5 : b.max.x + 0.5;
      for (let i = 0; i < 2; i++) set(lie, pipes[(i + (side > 0)) % 3], x + side * i * 0.1, y - 1.3 - i * 0.95, (z0 + z1) / 2, 0.36, 0.36, z0 - z1 - 1.5 - i);
      for (let z = z0 - 3; z > z1; z -= 6) set(unit, dark, x, y - 1.8, z, 0.95, 2.2, 0.3);
    }
    // Vorn laufen Rohre hinunter
    for (let i = 0; i < 4; i++) { const x = b.min.x + 1.4 + i * 0.95; set(tube, pipes[i % 3], x, y - 21.4 - i * 0.6, z0 + 0.45, 0.34, 40, 0.34); set(knee, pipes[i % 3], x, y - 1.4 - i * 0.6, z0 + 0.45, 0.4, 0.4, 0.4); }
    set(cross, pipes[1], (b.min.x + b.max.x) / 2 + 2, y - 2.6, z0 + 0.45, b.max.x - b.min.x - 6, 0.4, 0.4);
  }
  // seitlicher Rand der Strecke bei s: so weit reichen Dächer und Fässer dort
  const edge = (s, side) => Math.max(8, ...[...roofs, ...all.map(b => ({ s0: b.s, s1: b.s, min: { x: b.x }, max: { x: b.x } }))].filter(b => b.s1 > s - 24 && b.s0 < s + 24).map(b => side * (side > 0 ? b.max.x : b.min.x)));
  // Dunkler Belag aus Platten mit hellen Randstreifen: Darauf stechen Fass und Ringe hervor
  const slab = lam(0x5b5263), seam = lam(0x473f50), line = lam(0xe9d9c2);
  for (const b of roofs) {
    const w = b.max.x - b.min.x, z0 = b.max.z - 0.5, z1 = b.min.z + 0.5, x = (b.min.x + b.max.x) / 2, y = b.max.y + 0.012, z = (z0 + z1) / 2;
    set(unit, slab, x, y, z, w - 0.9, 0.012, z0 - z1);
    for (let q = z0 - 4; q > z1 + 1; q -= 4) set(unit, seam, x, y + 0.005, q, w - 0.9, 0.012, 0.09);
    for (let q = b.min.x + 4; q < b.max.x - 2; q += 4) set(unit, seam, q, y + 0.005, z, 0.09, 0.012, z0 - z1);
    for (const i of [-1, 1]) set(unit, line, x + i * (w / 2 - 1), y + 0.006, z, 0.22, 0.012, z0 - z1);
  }
  // Hafenwasser tief unter der Strecke
  add(own(new THREE.PlaneGeometry(700, level.goal.s + 600).rotateX(-Math.PI / 2)), glow(0x5e3a52, { fog: true }), 0, -30, -level.goal.s / 2);
  for (let i = 0, s = 24; s < level.goal.s + 70; i++, s += 31) for (const side of [-1, 1]) {
    const k = (i * 2 + (side > 0) + (i >> 1)) % 4, x = side * (edge(s, side) + 13), z = -s - (side > 0 ? 13 : 0), y = -5 + (i % 3) * 1.4;
    if (k < 2) {
      set(tank, k ? tin : rust, x, y - 20, z, 7, 40, 7); set(lid, k ? tin : rust, x, y, z, 7, 1.5, 7); set(tank, mats.trim, x, y - 0.5, z, 7.1, 0.5, 7.1); set(tank, k ? pipes[0] : pipes[2], x, y - 6, z, 7.08, 2.4, 7.08);
    } else if (k === 2) {
      set(fume, tin, x, y - 4, z, 6.4, 6.4, 6.4); set(cross, crane, x, y - 4, z, 6.6, 0.4, 0.4);
      for (let j = 0; j < 6; j++) set(tube, dark, x + Math.cos(j * 1.047) * 5.8, y - 24, z + Math.sin(j * 1.047) * 5.8, 0.3, 40, 0.3);
    } else {
      const top = 25 + (i % 3) * 5, fx = x + side * 9;
      set(tube, dark, fx, top - 35, z, 0.7, 70, 0.7); for (let j = 0; j < 4; j++) set(tube, j % 2 ? mats.trim : red, fx, top - 1.6 - j * 3, z, 0.78, 3, 0.78);
      flames.push([fx, top, z, i]);
    }
  }
  }
  flush();
  const lick = own(new THREE.SphereGeometry(1, 10, 10)), lp = lick.attributes.position;
  for (let i = 0; i < lp.count; i++) { const y = lp.getY(i); if (y > 0) { const k = 1 - y * 0.75; lp.setX(i, lp.getX(i) * k); lp.setZ(i, lp.getZ(i) * k); } lp.setY(i, y > 0 ? y * 2.6 : y * 0.7); }
  const torch = many(lick, glow(0xff7a1a, { transparent: true, opacity: 0.85 }), flames.length), heart = many(lick, glow(0xffe27a), flames.length);

  // --- Explosion: Feuerbälle und Rauch als weiche Kugeln, direkt vor der Kamera durchsichtig, damit nichts die Sicht verdeckt
  const MAX = 150, puffs = [...Array(MAX)].map(() => ({ life: 0 })), soft = own(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'attribute vec4 tint; varying vec4 c; varying vec3 n, e; void main(){ c = tint; vec4 m = modelViewMatrix * instanceMatrix * vec4(position, 1.); n = normalMatrix * normal; e = m.xyz; gl_Position = projectionMatrix * m; }',
    fragmentShader: `varying vec4 c; varying vec3 n, e; void main(){
      float k = abs(dot(normalize(n), normalize(e)));
      gl_FragColor = vec4(c.rgb * (.75 + .45 * k), c.a * smoothstep(.0, .75, k) * smoothstep(2.5, 8., length(e)));
      #include <colorspace_fragment>
    }`,
  }));
  const ballGeo = own(new THREE.SphereGeometry(1, 14, 10)), tint = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); ballGeo.setAttribute('tint', tint);
  const balls = many(ballGeo, soft, MAX); balls.renderOrder = 4;
  const BITS = 120, bits = [...Array(BITS)].map(() => ({ life: 0 })), scrap = many(own(new THREE.BoxGeometry(0.55, 0.08, 0.38)), glow(0xffffff, { side: 2 }), BITS);
  for (let i = 0; i < BITS; i++) scrap.setColorAt(i, C.setHex([RED, RED, YELLOW, 0x201a18][i % 4]));
  // Druckwelle: flacher Ring bis zum Ende der Reichweite, dazu bei Volltreffern ein goldener um die Figur
  const wave = own(new THREE.RingGeometry(0.86, 1, 56).rotateX(-Math.PI / 2));
  const waves = [...Array(8)].map(() => { const o = add(wave, glow(0xfff2c4, { transparent: true, depthWrite: false, side: 2 }), 0, 0, 0); o.visible = false; o.renderOrder = 3; return { o, t: 9, r: 1 }; });
  const halo = add(own(new THREE.SphereGeometry(1, 20, 14)), glow(0xfffbe0, { transparent: true, opacity: 0.75, side: THREE.BackSide, depthWrite: false }), 0, 0, 0); halo.visible = false;
  // Feuerschein auf dem Boden, so sieht man den Knall auch, wenn das Fass schon hinter der Kamera liegt
  const shine = paper(256, 256, g => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, '#ffdf9a'); q.addColorStop(0.35, '#e86a1c'); q.addColorStop(1, '#000000'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
  const lights = [0, 1, 2].map(() => { const o = add(own(new THREE.PlaneGeometry(34, 34).rotateX(-Math.PI / 2)), glow(0xffffff, { map: shine, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0, 0); o.visible = false; return { o, t: 9 }; });
  // Das Urteil über den Abstand schwebt kurz über der Figur
  const word = (text, color) => paper(1024, 200, g => { g.font = '900 italic 128px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#2a0f14'; g.strokeText(text, 512, 104); g.fillStyle = color; g.fillText(text, 512, 104); });
  const words = [word('VOLLTREFFER', '#ffd23c'), word('GUTER SCHUB', '#ffffff'), word('ZU WEIT WEG', '#ffb59a')];
  const say = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: words[0], transparent: true, depthTest: false, depthWrite: false, fog: false }))); say.visible = false; say.renderOrder = 6; stage.add(say);
  // Blauer Ring um das Fass, das als Nächstes kommt
  const ringMat = glow(GLOW, { transparent: true, depthWrite: false }), ring = add(own(new THREE.TorusGeometry(1, 0.045, 8, 48)), ringMat, 0, 0, 0); ring.visible = false;

  let bi = 0, pi = 0, wi = 0, li = 0, sayT = 9;
  const puff = o => Object.assign(puffs[pi++ % MAX], { age: 0, ...o });
  const explode = (d, v) => {
    const n = d.n ? 5 : 9, big = d.n ? 0.8 : 1;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.28 + Math.random(), r = 0.6 + Math.random() * 1.2, sp = 5 + Math.random() * 5;
      puff({ fire: true, life: 0.34 + Math.random() * 0.18, x: d.x + Math.cos(a) * r, y: d.y + Math.random() * 1.2, z: d.z + Math.sin(a) * r, vx: Math.cos(a) * sp + v.x * 0.5, vy: 2 + Math.random() * 5, vz: Math.sin(a) * sp + v.z * 0.7, r: (1.2 + Math.random() * 0.8) * big });
    }
    puff({ fire: true, flash: true, life: 0.16, x: d.x, y: d.y, z: d.z, vx: 0, vy: 0, vz: 0, r: 3.4 * big });
    for (let i = 0; i < (d.n ? 2 : 4); i++) { const a = Math.random() * 6.28; puff({ life: 0.9 + Math.random() * 0.5, x: d.x + Math.cos(a), y: d.y + 1, z: d.z + Math.sin(a), vx: Math.cos(a) * 2.4, vy: 5 + Math.random() * 3, vz: Math.sin(a) * 2.4, r: 1.1 * big }); }
    for (let i = 0; i < (d.n ? 9 : 18); i++) {
      const a = Math.random() * 6.28, sp = 5 + Math.random() * 11;
      Object.assign(bits[bi++ % BITS], { life: 0.9 + Math.random() * 0.5, x: d.x, y: d.y, z: d.z, vx: Math.cos(a) * sp + v.x * 0.5, vy: 6 + Math.random() * 10, vz: Math.sin(a) * sp + v.z * 0.5, r: Math.random() * 6, w: 6 + Math.random() * 12 });
    }
    const w = waves[wi++ % 8]; w.t = 0; w.r = BOOM.far * 0.8; w.o.position.set(d.x, d.y - 0.9, d.z); w.o.material.color.setHex(0xfff2c4); w.stay = false;
    const l = lights[li++ % 3]; l.t = 0; l.o.position.set(d.x, d.y - H / 2 + 0.1, d.z);
    if (d.n) return;
    say.material.map = words[d.k > 0.98 ? 0 : d.k > 0.4 ? 1 : 2]; sayT = 0;
    if (d.k > 0.98) { const q = waves[wi++ % 8]; q.t = 0; q.r = 3.6; q.o.material.color.setHex(HOT); q.stay = true; }
  };

  return (dt, time, p) => {
    const m = p.mech.faesser, now = p.drawn ?? p.time, lag = p.time - now, t = p.mech.spawn?.open ? Math.max(0, now - p.mech.spawn.at) : 0;
    if (!m) return;
    const px = p.pos.x - p.vel.x * lag, py = p.pos.y - p.vel.y * lag, pz = p.pos.z - p.vel.z * lag;
    for (const d of show.splice(0)) if (m.boom[d.id] !== undefined) explode(d, p.vel);   // nach einem Neustart steht das Fass wieder
    let next = null;
    all.forEach((b, i) => {
      const boom = m.boom[b.id], gone = boom <= p.time, c = at(b, t), lit = boom !== undefined && !gone, k = gone ? 0 : lit ? 1 + 0.08 * Math.sin(time * 60) : 1;
      if (b.roll) Q.setFromEuler(E.set(0, Math.PI / 2, 0)).premultiply(new THREE.Quaternion().setFromAxisAngle(B.set(1, 0, 0), Math.PI / 2)).premultiply(new THREE.Quaternion().setFromAxisAngle(B.set(0, 0, 1), -(c.x - b.x) / R));
      else Q.setFromAxisAngle(B.set(0, 1, 0), i * 1.3);
      M4.compose(A.set(c.x, c.y, c.z), Q, B.set(k, k, k)); drums.setMatrixAt(i, M4); lamp.setMatrixAt(i, M4);
      for (const j of [0, 1]) hoops.setMatrixAt(i * 2 + j, M4.compose(A.set(0, j ? 0.85 : -0.85, 0).applyQuaternion(Q).add(B.set(c.x, c.y, c.z)), Q, B.set(k, k, k)));
      // Kreise nur in der Nähe zeigen, sonst liegt die ganze Strecke voll davon
      const ds = pz - c.z, q = reach(p, c), hot = q.d < BOOM.near && !b.row, show1 = gone || ds > 95 || ds < -20 ? 0 : 1, y = b.mid - (b.roll ? R : H / 2) + 0.06, s1 = show1 * (b.row ? 0.55 : 1), pulse = hot ? 1.04 + 0.04 * Math.sin(time * 30) : 1;
      inner.setMatrixAt(i, M4.makeScale(s1 * pulse, 1, s1 * pulse).setPosition(c.x, y, c.z)); inner.setColorAt(i, C.setHex(hot ? 0xffffff : lit ? 0xff5a1a : HOT));
      outer.setMatrixAt(i, M4.makeScale(b.row ? 0 : show1, 1, b.row ? 0 : show1).setPosition(c.x, y, c.z));
      if (!gone && !lit && !b.row && ds > -1 && ds < 70 && (!next || ds < next.ds)) next = { ds, c };
    });
    for (const o of [drums, lamp, hoops, inner, outer]) o.instanceMatrix.needsUpdate = true;
    inner.instanceColor.needsUpdate = true;
    ring.visible = !!next;
    if (next) { const k = 0.5 + 0.5 * Math.sin(time * 5); ring.position.set(next.c.x, next.c.y, next.c.z); ring.scale.setScalar(2.1 + k * 0.25); ringMat.opacity = 0.65 + 0.35 * k; }
    const id = mark(); clear();   // kommt mit der nächsten Vorschau wieder
    halo.visible = id >= 0 && m.boom[id] === undefined;
    if (halo.visible) { const c = at(all[id], t); halo.position.set(c.x, c.y, c.z); halo.scale.setScalar(1.75 + Math.sin(time * 14) * 0.06); }

    flames.forEach(([x, y, z, i], j) => {
      const a = 1 + 0.18 * Math.sin(time * 11 + i * 2) + 0.1 * Math.sin(time * 23 + i);
      torch.setMatrixAt(j, M4.makeScale(1.5, 1.6 * a, 1.5).setPosition(x, y + 1, z)); heart.setMatrixAt(j, M4.makeScale(0.8, 0.9 * a, 0.8).setPosition(x, y + 0.7, z));
    });
    torch.instanceMatrix.needsUpdate = heart.instanceMatrix.needsUpdate = true;
    puffs.forEach((q, i) => {
      if (!(q.life > 0) && !q.on) return;
      q.age += dt; const u = q.age / q.life, drag = Math.exp(-dt * 3);
      q.on = u < 1;
      if (!q.on) { q.life = 0; balls.setMatrixAt(i, M4.makeScale(0, 0, 0)); return; }
      q.vx *= drag; q.vz *= drag; q.vy *= Math.exp(-dt * 1.2); q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      const r = q.r * (q.fire ? 0.6 + 1.1 * Math.sqrt(u) : 0.8 + 1.6 * u);
      balls.setMatrixAt(i, M4.makeScale(r, r, r).setPosition(q.x, q.y, q.z));
      if (q.flash) tint.setXYZW(i, 1.6, 1.4, 0.9, 1 - u);
      else if (q.fire) { C.setHex(0xfff0a0).lerp(B2.setHex(0xff7a10), Math.min(1, u * 2)).lerp(B2.setHex(0x9c1c08), Math.max(0, u * 2 - 1)); tint.setXYZW(i, C.r * 1.3, C.g * 1.3, C.b * 1.3, (1 - u * u) * 0.62); }
      else tint.setXYZW(i, 0.09, 0.05, 0.07, 0.22 * (1 - u) * Math.min(1, u * 6));
    });
    balls.instanceMatrix.needsUpdate = tint.needsUpdate = true;
    bits.forEach((q, i) => {
      if (!(q.life > 0)) return;
      q.life -= dt; q.vy -= 20 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += q.w * dt;
      const k = Math.max(0, Math.min(1, q.life * 3));
      scrap.setMatrixAt(i, M4.compose(A.set(q.x, q.y, q.z), Q.setFromEuler(E.set(q.r, q.r * 0.6, q.w)), B.set(k, k, k)));
    });
    scrap.instanceMatrix.needsUpdate = true;
    for (const w of waves) {
      w.t += dt;
      const u = w.t / (w.stay ? 0.4 : 0.45); w.o.visible = u < 1;
      if (u >= 1) continue;
      if (w.stay) w.o.position.set(px, py + 0.2, pz);
      w.o.scale.setScalar(w.r * (1 - (1 - u) ** 3) + 0.3); w.o.material.opacity = (1 - u) * 0.85;
    }
    for (const l of lights) { l.t += dt; l.o.visible = l.t < 0.4; l.o.material.opacity = 1 - l.t / 0.4; }
    sayT += dt;
    say.visible = raffinerie && sayT < 0.75;
    if (say.visible) { const u = Math.min(1, sayT / 0.09), k = 0.7 + 0.3 * u; say.position.set(px, py + 4.1 + sayT * 0.5, pz); say.scale.set(4.6 * k, 0.9 * k, 1); say.material.opacity = Math.min(1, (0.75 - sayT) * 5); }
  };
}
