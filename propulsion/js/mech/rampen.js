// Schanzen zum Rutschen: schmale Bahnen mit Höhenprofil, steil bergab, unten eine Lippe, die nach oben abwirft.
// In der Mitte läuft die Spur (Falllinie), sie darf sich winden; zu den Rändern steigt die Bahn an und führt zurück.
// Wer in der Spur bleibt, wird am schnellsten. Springen oder Schießen löst ab, an der Lippe trägt beides am weitesten.
// Nur für Strecken ohne Kurven (Welt z = -s). Die Physik ist hier, die Boxen darunter (soft) geben nur Auskunft.
import { Math } from '../math.js';
import { CFG } from '../player.js';
import { smooth } from '../ease.js';

export const RAMP = {
  under: 1.3, side: 0.5, up: 1.5,        // so tief unter der Fläche und so weit daneben fängt sie noch; wer schneller steigt, fliegt vorbei
  tuck: 0.8, stand: 0.45,               // Anteil der Schwerkraft, der bergab zu Tempo wird: gerutscht und aufrecht
  line: 1.3, edge: 0.45,                 // halbe Breite der Spur mit vollem Zug; Rest davon am Rand
  top: 31, fastTop: 38, calm: 6,         // Höchsttempo auf orangen und schwarzen Bahnen; so weit davor lässt der Zug nach
  min: 13, push: 15,                     // Mindesttempo und wie schnell es erreicht ist
  turn: 5, tuckTurn: 2.2, brake: 11, wall: 7,     // Lenken aufrecht und gerutscht, Bremsen beim Zurückziehen; wie weich der Schneewall fängt
  hop: 8.5, carry: 0.67,                 // Absprung: fester Teil und Anteil des Steigens an der Stelle
  late: 0.12, zone: 4.5, clean: 0.2,     // so lange nach der Kante zählt die Leertaste noch; Länge der Absprungzone
  slow: 20, high: 28, glide: 0.4,        // im Flug lenkt man ab dem ersten Tempo schwächer, ab dem zweiten nur noch mit diesem Anteil: Dann zählen die Schüsse
  off: 0.12, snap: 16, bad: 0.35, good: 0.45,        // Sperre nach dem Lösen; wie zügig die Figur auf die Fläche rückt; so viel vom Aufprall kostet flach Tempo und wird im Steilen welches
};
const N = 160;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Eine Bahn: s0..s1, x0 = Mitte oben, x1 = Mitte an der Lippe, y = Höhe oben, w = Breite, steep = stärkstes Gefälle, lip = Steigung an der Kante,
// rise = so viel höher liegen die Ränder, fast = schwarze Bahn (steiler, schneller, andere Farbe), entry = Gefälle ganz oben im Verhältnis zu steep
export function bahn({ s0, s1, x0, x1 = x0, y, w = 11, steep = 0.55, lip = 0.3, rise = 1.5, entry = 0.45, fast = false }) {
  const l = s1 - s0, half = w / 2;
  const slope = t => -steep * (entry + (1 - entry) * smooth(0, 0.25, t)) * (1 - smooth(0.6, 0.84, t)) + lip * smooth(0.76, 0.97, t);
  const ys = [y];
  for (let i = 0; i < N; i++) ys.push(ys[i] + slope((i + 0.5) / N) * l / N);
  const mid = s => {   // Höhe der Spur und ihr Gefälle
    const u = clamp((s - s0) / l, 0, 1) * N, i = Math.min(N - 1, Math.floor(u));
    return [ys[i] + (ys[i + 1] - ys[i]) * (u - i), slope(clamp(u / N, 0, 1))];
  };
  const line = s => {
    const t = clamp((s - s0) / l, 0, 1);
    return [x0 + (x1 - x0) * t * t * (3 - 2 * t), (x1 - x0) * 6 * t * (1 - t) / l];
  };
  return {
    s0, s1, half, w, fast, top: fast ? RAMP.fastTop : RAMP.top, x0, x1, y0: y, y1: ys[N], low: Math.min(...ys), slope, mid, line,
    // Lage bei s, x: Höhe y, Abstand u von der Spur, Neigung quer (gx) und längs (gs), Richtung der Spur (dx)
    at(s, x) {
      const [c, dx] = line(s), [h, m] = mid(s), u = x - c, k = rise / (half * half);
      return { y: h + k * u * u, u, gx: 2 * k * u, gs: m - 2 * k * u * dx, dx, m };
    },
  };
}

// add: Baustein aus level(). Je Stück Bahn entsteht eine unsichtbare Box ohne Kollision (soft), nach der sich Absturzgrenze und Stadt richten
export function rampen(list, add) {
  const all = list.map(bahn);
  if (add) for (const r of all) {
    const n = Math.max(1, Math.round((r.s1 - r.s0) / 10)), l = (r.s1 - r.s0) / n;
    for (let i = 0; i < n; i++) {
      const a = r.s0 + i * l;
      Object.assign(add('ramp', r.line(a + l / 2)[0], Math.min(r.mid(a)[0], r.mid(a + l / 2)[0], r.mid(a + l)[0]), a, a + l, r.w, 1), { soft: true, floor: true, hidden: true });
    }
  }
  const holds = (r, s, x, room = 0) => s >= r.s0 && s <= r.s1 && Math.abs(x - r.line(s)[0]) <= r.half + room;

  // Bahn, auf der die Figur gerade aufsetzt
  const near = (p, m) => {
    const s = -p.pos.z, v = p.vel;
    if (v.z > 1) return null;
    for (const [i, r] of all.entries()) {
      if ((i === m.last && m.off > 0) || !holds(r, s, p.pos.x, RAMP.side) || s > r.s1 - 0.3) continue;
      const a = r.at(s, p.pos.x), oy = p.pos.y - a.y, rel = v.y - (a.gx * v.x - a.gs * v.z);
      if (oy > 0.04 || oy < -RAMP.under || rel > RAMP.up) continue;
      return { i, a, oy, rel };
    }
    return null;
  };

  // Aufsetzen: Der Fall senkrecht zur Fläche verpufft, der Rest wird bergab zu Tempo. Nur flaches Aufschlagen kostet etwas
  const settle = (p, { i, a, oy, rel }) => {
    const r = all[i], m = p.mech.rampen, v = p.vel, was = p.speed, air = p.state === 'air', n2 = 1 + a.gx * a.gx + a.gs * a.gs, q = Math.min(0, rel) / n2;
    let x = v.x + q * a.gx, z = v.z - q * a.gs;
    const now = Math.hypot(x, z), to = Math.min(was + (now - was) * (now < was ? RAMP.bad : RAMP.good), Math.max(was, r.top)), k = to / Math.max(now, 1e-6);
    if (now > 0.5) { v.x = x * k; v.z = z * k; }
    Object.assign(m, { i, oy, vy: Math.max(rel, -14) * 0.5, late: 0, tick: 0 });
    p.stand(); p.set('ramp'); p.jumping = false; p.coyote = p.lateJump = p.carry = p.carryT = 0; p.block = null; p.noPull = null;
    if (air) p.emit('rampe', { gain: to - was, hit: -rel, i });
  };

  const leave = (p, m) => { m.last = m.i; m.off = RAMP.off; m.i = -1; p.set('air'); p.jumping = false; p.coyote = p.lateJump = 0; p.extra = Math.max(0, p.speed - CFG.maxSpeed); };
  const fly = (p, dt, inp) => { p.move(dt, { ...inp, jump: false, fire: false }); return true; };   // derselbe Tastendruck zählt nicht noch einmal
  // Bei hohem Tempo dreht Lenken den Flug nur wenig: Der Wunsch rückt näher an die Flugrichtung
  const glide = (p, inp) => {
    const l = Math.hypot(inp.x, inp.z), v = p.vel, a = l > 0.1 ? Math.atan2(v.x * inp.z - v.z * inp.x, v.x * inp.x + v.z * inp.z) : 0;
    if (!a || Math.abs(a) > Math.PI / 2) return inp;
    const k = Math.asin(Math.sin(a) * (1 - (1 - RAMP.glide) * smooth(RAMP.slow, RAMP.high, p.speed))) - a, c = Math.cos(k), n = Math.sin(k);
    return { ...inp, x: inp.x * c - inp.z * n, z: inp.x * n + inp.z * c };
  };
  const hop = (p, m, up) => {
    p.vel.y = up > 0 ? RAMP.hop + RAMP.carry * up : RAMP.hop; p.buf = 0; m.late = 0;
    p.emit('jump');
  };

  return {
    ramps: all,
    reset(p) { p.mech.rampen = { i: -1, last: -1, off: 0, oy: 0, vy: 0, up: 0, late: 0, tick: 0, tuck: false, line: false }; },

    drive(p, dt, inp) {
      const m = p.mech.rampen, v = p.vel;
      m.off -= dt;
      if (m.i < 0) {
        // Knapp zu spät an der Kante gedrückt zählt noch
        if (m.late > 0 && p.state === 'air') {
          m.late -= dt;
          if (inp.jump) { inp = { ...inp, jump: false }; hop(p, m, m.up); p.emit('lippe', { up: v.y, v: p.speed, clean: true }); }
        }
        if (p.path || p.state === 'wallrun') return false;
        const k = near(p, m);
        if (!k) return p.state === 'air' && p.speed > RAMP.slow ? (p.move(dt, glide(p, inp)), true) : false;
        settle(p, k);
      }
      const r = all[m.i];
      p.t += dt; p.gap -= dt; p.stun -= dt; p.airLock -= dt; p.lockT -= dt;
      if (inp.jump) p.buf = CFG.buffer; else p.buf -= dt;
      if (inp.fire) p.fireBuf = 0.2; else p.fireBuf -= dt;
      if (p.cells < CFG.cells && p.gap <= 0) { p.cells = CFG.cells; p.emit('reload'); }
      let s = -p.pos.z, a = r.at(s, p.pos.x);
      const edge = r.s1 - s < RAMP.zone;
      if (p.fireBuf > 0 && p.gap <= 0) {
        const up = v.y;
        p.shoot(inp.aim);
        if (p.state === 'air') { leave(p, m); v.y = off(v.y, up); if (edge) p.emit('lippe', { up: v.y, v: p.speed, clean: true }); return fly(p, dt, inp); }
      }
      if (p.buf > 0) {
        const up = v.y;
        leave(p, m); hop(p, m, up); p.jumping = !edge;
        if (edge) p.emit('lippe', { up: v.y, v: p.speed, clean: true });
        return fly(p, dt, inp);
      }

      // Lenken: Vorn heißt der Spur entlang, so trägt sie einen auch durch ihre Bögen
      m.tuck = !!inp.slide;
      const l = Math.hypot(inp.x, inp.z);
      let sp = Math.max(p.speed, 1e-6);
      if (l > 0.1) {
        const w = -Math.atan(a.dx), c = Math.cos(w), n = Math.sin(w), ux = (inp.x * c + inp.z * n) / l, uz = (inp.z * c - inp.x * n) / l;
        if (v.x * ux + v.z * uz > -0.2 * sp) p.turn(ux, uz, (m.tuck ? RAMP.tuckTurn : RAMP.turn) * dt);
        else { const k = Math.max(RAMP.min * 0.6, sp - RAMP.brake * dt) / sp; if (k < 1) { v.x *= k; v.z *= k; } }
      }
      // Hangabtrieb: längs nach Haltung und Abstand zur Spur, quer zieht es immer zur Mitte. Bergauf kostet nichts
      const n2 = 1 + a.gx * a.gx + a.gs * a.gs, d = Math.abs(a.u);
      m.line = d < RAMP.line;
      const pull = (m.tuck ? RAMP.tuck : RAMP.stand) * (1 - (1 - RAMP.edge) * smooth(RAMP.line, r.half, d)) * clamp((r.top - p.speed) / RAMP.calm, 0, 1);
      let fwd = CFG.gravity * Math.max(0, -a.m) / n2 * pull;
      if (-v.z < RAMP.min) fwd = Math.max(fwd, RAMP.push);
      sp = p.speed;
      v.x -= CFG.gravity * a.gx / n2 * dt;
      if (sp > 1) { const k = sp / Math.max(p.speed, 1e-6); v.x *= k; v.z *= k; }   // das Pendeln dreht nur den Schwung
      v.z -= fwd * dt;
      // Schneewall am Rand: Er lenkt weich um, niemand rutscht aus Versehen seitlich hinunter
      const [mid, dx] = r.line(s), u = p.pos.x - mid, rim = r.half - 0.35, out = (v.x + v.z * dx) * Math.sign(u), room = Math.max(0, rim - Math.abs(u)) * RAMP.wall;
      if (out > room) {
        const was = p.speed;
        v.x -= Math.sign(u) * (out - room);
        const k = was / Math.max(p.speed, 1e-6); v.x *= k; v.z *= k;
      }
      s -= v.z * dt; p.pos.x += v.x * dt;
      if (Math.abs(u) > rim) p.pos.x -= Math.sign(u) * Math.min(Math.abs(u) - rim, 6 * dt);
      a = r.at(s, p.pos.x);
      // Weich auf die Fläche rücken
      const j = m.vy + RAMP.snap * m.oy, e = Math.exp(-RAMP.snap * dt);
      m.oy = (m.oy + j * dt) * e; m.vy = (m.vy - RAMP.snap * j * dt) * e;
      p.pos.z = -s; p.pos.y = a.y + m.oy;
      v.y = a.gx * v.x - a.gs * v.z;
      if (p.speed > 0.6) p.yaw = Math.atan2(-v.x, -v.z);
      m.tick += p.speed * dt;
      if (m.tick > 6) { m.tick -= 6; p.emit('rampentakt', { v: p.speed, line: m.line, tuck: m.tuck }); }
      if (s >= r.s1) {
        m.up = v.y; leave(p, m); m.late = RAMP.late;
        p.emit('lippe', { up: v.y, v: p.speed, clean: false });
      }
      return true;
    },

    // Schuss auf die Fläche. Schrittweise heran: Die Fläche ist nirgends steiler als L, also nie zu weit
    target(p, o, d, max) {
      const L = 1.1, flat = Math.hypot(d.x, d.z), speed = flat * L - d.y;
      if (speed <= 0) return null;
      let best = null;
      for (const r of all) {
        const s = -o.z;
        if (s - d.z * max < r.s0 || s > r.s1 || o.y + d.y * max > Math.max(r.y0, r.y1) + 2) continue;
        let t = d.z < 0 && s < r.s0 ? (r.s0 - s) / -d.z : 0;
        for (let i = 0; i < 40 && t < (best?.t ?? max); i++) {
          const x = o.x + d.x * t, q = s - d.z * t, f = o.y + d.y * t - r.at(q, x).y;
          if (q > r.s1 + 1e-6 || q < r.s0 - 1e-6) break;
          if (f < -0.05) break;   // von unten
          if (f < 0.01) {
            if (!holds(r, q, x)) break;
            const a = r.at(q, x), k = Math.hypot(a.gx, 1, a.gs);
            best = { t, box: { kind: 'ramp' }, n: { x: -a.gx / k, y: 1 / k, z: a.gs / k } };
            break;
          }
          t += Math.max(0.005, f / speed);
        }
      }
      return best;
    },

    // Vorschau: Wurf ohne Lenken bis zur ersten Fläche oder Box. Tempo über maxSpeed verfliegt darin wie im Flug
    flight(p, v, o, max) {
      const h = Math.hypot(v.x, v.z), over = Math.max(0, h - CFG.maxSpeed), y0 = v.y, m = p.mech.rampen, vy = m.i >= 0 ? off(y0, p.vel.y) : y0;
      const way = t => (over ? (CFG.maxSpeed * t + over * (1 - Math.exp(-CFG.slingDrain * t)) / CFG.slingDrain) / h : t);
      const at = t => { const w = way(t), q = Math.max(0, t - (vy + CFG.maxFall) / CFG.gravity); return { x: o.x + v.x * w, y: o.y + 0.02 + vy * t - CFG.gravity * (t * t - q * q) / 2, z: o.z + v.z * w }; };
      const pose = t => { for (const m of p.parts) m.pose?.(p, t); };   // bewegte Lasten fahren in der Vorschau mit
      const on = t => {
        const q = at(t), s = -q.z;
        pose(t);
        for (const [i, r] of all.entries()) {
          if (i === m.i && t < RAMP.off || !holds(r, s, q.x, RAMP.side)) continue;
          const a = r.at(s, q.x);
          if (q.y < a.y && q.y > a.y - RAMP.under && vy - CFG.gravity * t < a.gx * v.x - a.gs * v.z + RAMP.up) return at(t).y;   // auch knapp unter der Kante fängt die Bahn noch
        }
        const b = p.hitBox(q.x, q.y, q.z);
        return b ? b.max.y : null;
      };
      for (let i = 1, n = Math.ceil(max * 50); i <= n; i++) {
        if (on(max * i / n) === null) continue;
        let a = max * (i - 1) / n, b = max * i / n;
        for (let k = 0; k < 7; k++) { const c = (a + b) / 2; if (on(c) !== null) b = c; else a = c; }
        const land = vy < CFG.gravity * a + 4 && Math.abs(at(a).y - on(b)) < 0.5;
        pose(0);
        return { at, t: a, land };
      }
      pose(0);
      return { at, t: max, land: false };
    },

    on(e, d, fx) { sounds(e, d, fx); },
    build: o => draw(o, all),
  };
}
// Ein Schuss auf der steigenden Lippe hebt immer ab, statt gleich wieder in sie hineinzudrücken
const off = (vy, up) => (up > 0 ? Math.max(vy, up + 3) : vy);

function sounds(e, d, fx) {
  if (e === 'rampe') {
    const k = Math.min(1, d.hit / 18);
    fx.hiss(700, 0.22, 0.12 + 0.22 * k); fx.sweep(150 + 60 * k, 70, 0.18, 0.12 + 0.12 * k, 'sine'); fx.puff(6 + 8 * k);
    if (d.gain > 1.5) { fx.sweep(320, 760, 0.24, 0.05, 'triangle'); fx.punch(Math.min(8, d.gain * 1.5)); }   // Fallschwung wird Tempo
  }
  // Kufen auf dem Schnee: heller mit dem Tempo, in der Spur klingt ein Ton mit
  if (e === 'rampentakt') { fx.hiss(900 + d.v * 60, 0.13, d.tuck ? 0.09 : 0.05); if (d.line) fx.tone(180 + d.v * 13, 0, 0.12, 0.04); }
  if (e === 'lippe') {
    fx.sweep(260, d.clean ? 1250 : 720, 0.26, 0.07, 'triangle');
    if (d.clean) { fx.tone(1047, 0.02, 0.22, 0.08); fx.tone(1568, 0.08, 0.32, 0.07); fx.punch(9); } else fx.punch(4);
  }
}

// --- Grafik: lackierte Bahn mit Winkelstreifen. Sie liegen nach Höhe verteilt, je steiler, desto dichter
export const PAINT = {
  easy: { flat: 0xffa14a, steep: 0xe8480c, mark: 0xfff4e2 },
  fast: { flat: 0x5a4a58, steep: 0x1d1622, mark: 0xff7a1f },
};
const STRIPE = 1.15;   // Höhe zwischen zwei Streifen

function paint(THREE, own, time, { flat, steep, mark }) {
  const m = own(new THREE.MeshLambertMaterial({ side: 2 })), c = h => new THREE.Color(h);
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { time, flatC: { value: c(flat) }, steepC: { value: c(steep) }, markC: { value: c(mark) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bahn; varying vec4 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = bahn;');
    // bahn: Abstand zur Spur, Weg bis zur Lippe, Streifenzahl, Gefälle 0..1
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vB; uniform float time; uniform vec3 flatC, steepC, markC;').replace('#include <color_fragment>', `#include <color_fragment>
      float u = abs(vB.x), w = fwidth(vB.z), far = 1.0 - smoothstep(0.35, 0.9, w);
      float bar = smoothstep(0.32 + w, 0.32 - w, abs(fract(vB.z) - 0.5) * 2.0) * far + 0.32 * (1.0 - far);
      vec3 col = mix(flatC, steepC, vB.w);
      // Lichtlauf bergab
      float run = pow(max(0.0, cos((vB.z / 7.0 - time * 0.9) * 6.2832)), 8.0);
      col = mix(col, markC, bar * (0.62 + 0.38 * run) * smoothstep(0.75, 1.15, u) * (1.0 - smoothstep(3.0, 6.5, u) * 0.6));
      // Spur: festgefahrener Schnee mit zwei Rillen
      float t = 1.0 - smoothstep(0.85, 1.05, u);
      col = mix(col, mix(vec3(0.93, 0.97, 1.0), vec3(0.62, 0.74, 0.86), smoothstep(0.12, 0.04, abs(u - 0.42))), t);
      // Absprungzone: helle Querbalken, dann die rote Kante wie an jedem Dach
      float z = vB.y;
      col = mix(col, mix(vec3(1.0), vec3(0.93, 0.29, 0.21), step(0.5, fract(z / 1.5))), step(z, ${RAMP.zone.toFixed(1)}) * step(0.55, z));
      col = mix(col, vec3(0.8, 0.08, 0.05), step(z, 0.55));
      diffuseColor.rgb = col;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.16;');
  };
  return m;
}

function draw({ THREE, stage, mats, own, unit }, all) {
  const time = { value: 0 }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const skin = { easy: paint(THREE, own, time, PAINT.easy), fast: paint(THREE, own, time, PAINT.fast) };
  const belly = { easy: own(new THREE.MeshLambertMaterial({ color: 0xb8420f, emissive: 0x401400 })), fast: own(new THREE.MeshLambertMaterial({ color: 0x3a2a3c })) };
  const snow = own(new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x5a6a88, emissiveIntensity: 0.35 }));
  const flagC = { easy: own(new THREE.MeshBasicMaterial({ color: 0xff6a14, side: 2 })), fast: own(new THREE.MeshBasicMaterial({ color: 0x2a1c30, side: 2 })) };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V(0, 1, 0), D = V();
  const beams = [];
  const beam = (a, b, t) => { D.copy(b).sub(a); const l = D.length(); beams.push(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), Q.setFromUnitVectors(UP, D.normalize()), V(t, l, t))); };
  const flags = [];
  const pennant = own(new THREE.PlaneGeometry(1.5, 0.8, 4, 1).translate(0.75, 0, 0));
  for (const r of all) {
    const kind = r.fast ? 'fast' : 'easy', l = r.s1 - r.s0, ns = Math.ceil(l / 0.7), nu = 14, pos = [], info = [], idx = [], under = [];
    // Streifenzahl: gezählte Höhe entlang der Spur, auch die Lippe hinauf
    const run = [0];
    for (let i = 1; i <= 400; i++) run.push(run[i - 1] + Math.max(0.12, Math.abs(r.slope(i / 400))) * l / 400 / STRIPE);
    const count = s => { const q = clamp((s - r.s0) / l, 0, 1) * 400, i = Math.min(399, Math.floor(q)); return run[i] + (run[i + 1] - run[i]) * (q - i) + Math.max(0, s - r.s1) * 0.2; };
    for (let i = 0; i <= ns; i++) for (let j = 0; j <= nu; j++) {
      const s = r.s0 + l * i / ns, u = (j / nu * 2 - 1) * r.half, x = r.line(s)[0] + u, a = r.at(s, x);
      pos.push(x, a.y, -s); under.push(x, a.y - 0.45, -s);
      info.push(u, r.s1 - s, count(s + Math.abs(u) * 0.55), clamp(-a.m / 0.6, 0, 1));
      if (i < ns && j < nu) { const k = i * (nu + 1) + j; idx.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); }
    }
    const g = own(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('bahn', new THREE.Float32BufferAttribute(info, 4)); g.setIndex(idx); g.computeVertexNormals();
    const top = new THREE.Mesh(g, skin[kind]); top.receiveShadow = true; stage.add(top);
    const h = own(new THREE.BufferGeometry());
    h.setAttribute('position', new THREE.Float32BufferAttribute(under, 3)); h.setIndex(idx.map((_, i) => idx[i - i % 3 + 2 - i % 3])); h.computeVertexNormals();
    const low = new THREE.Mesh(h, belly[kind]); low.castShadow = true; stage.add(low);
    const P = (s, k, dy = 0) => { const x = r.line(s)[0] + k * r.half; return V(x, r.at(s, x).y + dy, -s); };
    // Schneewälle an den Rändern, vorn und oben Blenden
    for (const k of [-1, 1]) {
      const path = new THREE.CatmullRomCurve3([...Array(25)].map((_, i) => P(r.s0 + l * i / 24, k, -0.08)));
      const wall = new THREE.Mesh(own(new THREE.TubeGeometry(path, 48, 0.42, 7)), snow); wall.castShadow = wall.receiveShadow = true; stage.add(wall);
      for (const s of [r.s0, r.s1]) { const o = new THREE.Mesh(own(new THREE.SphereGeometry(0.42, 8, 6)), snow); o.position.copy(P(s, k, -0.08)); stage.add(o); }
      // Fahnen an der Lippe: Von Weitem sieht man, wo es abgeht
      const at = P(r.s1 - 0.3, k * 1.05), tip = at.clone().add(V(0, 3.4, 0));
      beam(at, tip, 0.1);
      const f = new THREE.Mesh(pennant, flagC[kind]); f.position.copy(tip).add(V(0, -0.45, 0)); f.rotation.y = 0.5; stage.add(f); flags.push(f);
    }
    for (const s of [r.s0, r.s1]) for (let j = 0; j < nu; j++) {
      const a = P(s, j / nu * 2 - 1, -0.22), b = P(s, (j + 1) / nu * 2 - 1, -0.22);
      D.copy(b).sub(a);
      const o = new THREE.Mesh(unit, s === r.s1 ? mats.move : mats.trim); o.position.copy(a).add(b).multiplyScalar(0.5); o.rotation.z = Math.atan2(D.y, D.x); o.scale.set(D.length() + 0.02, 0.5, 0.12); stage.add(o);
    }
    // Stahlgerüst bis hinab in die Stadt
    const n = Math.max(2, Math.round(l / 13));
    let last = null;
    for (let i = 0; i <= n; i++) {
      const s = r.s0 + 0.8 + (l - 1.6) * i / n, deep = r.mid(s)[0] - 0.62, a = P(s, -0.72).setY(deep), b = P(s, 0.72).setY(deep), a0 = a.clone().setY(-45), b0 = b.clone().setY(-45);
      beam(P(s, -0.72, -0.3), a0, 0.34); beam(P(s, 0.72, -0.3), b0, 0.34); beam(a, b, 0.26);
      const y = Math.min(a.y, b.y);
      for (let k = 0; k < 3; k++) { const hi = y - 0.6 - k * 9, lo = hi - 9, f = k % 2 ? 1 : -1; beam(V(f < 0 ? a.x : b.x, hi, a.z), V(f < 0 ? b.x : a.x, lo, a.z), 0.16); beam(V(a.x, lo, a.z), V(b.x, lo, a.z), 0.18); }
      if (last) for (const [q, w] of [[last[0], a], [last[1], b]]) beam(q.clone().setY(q.y - 7), w, 0.2);
      last = [a, b];
    }
  }
  const frame = own(new THREE.InstancedMesh(unit, mats.steel, beams.length));
  beams.forEach((m, i) => frame.setMatrixAt(i, m)); frame.frustumCulled = false; stage.add(frame);

  // Schneefall um die Kamera herum und Schneestaub hinter der Figur
  const points = (n, color, size, opacity) => {
    const a = new Float32Array(n * 3).fill(-999), g = own(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const o = new THREE.Points(g, own(new THREE.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false }))); o.frustumCulled = false; stage.add(o);
    return { a, g, n };
  };
  const fall = points(260, 0xffffff, 0.1, 0.75), spray = points(110, 0xffffff, 0.24, 0.85);
  const seeds = [...Array(fall.n)].map((_, i) => [(i * 0.618) % 1, (i * 0.7549) % 1, (i * 0.5698) % 1]), bits = [...Array(spray.n)].map(() => ({ life: 0, x: 0, y: 0, z: 0 }));
  const BOX = 44, wrap = (q, c) => c + ((((q - c) / BOX) % 1) + 1.5) % 1 * BOX - BOX / 2;
  let next = 0, due = 0;
  return (dt, now, p) => {
    time.value = now;
    flags.forEach((f, i) => { f.rotation.y = 0.5 + 0.22 * Math.sin(now * 5 + i); f.scale.x = 1 + 0.06 * Math.sin(now * 9 + i * 2); });
    seeds.forEach(([x, y, z], i) => fall.a.set([wrap(x * BOX + Math.sin(now + i) * 0.6, p.pos.x), wrap(y * BOX - now * 3.2, p.pos.y), wrap(z * BOX, p.pos.z - 14)], i * 3));
    fall.g.attributes.position.needsUpdate = true;
    const m = p.mech.rampen;
    due = p.state === 'ramp' ? due + dt * (m.tuck ? 130 : 60) * Math.min(1, p.speed / 20) : 0;
    for (; due > 1; due--) {
      const i = next++ % spray.n, b = bits[i], k = Math.random() - 0.5;
      b.life = 0.3 + Math.random() * 0.35;
      b.x = p.vel.x * 0.6 + k * 7; b.y = p.vel.y * 0.6 + 1.2 + Math.random() * 2.6; b.z = p.vel.z * 0.6;
      spray.a.set([p.pos.x + k * 0.5, p.pos.y + 0.08, p.pos.z + Math.random() * 0.6], i * 3);
    }
    bits.forEach((b, i) => {
      if (b.life <= 0) return;
      b.life -= dt; b.y -= 13 * dt;
      if (b.life <= 0) { spray.a[i * 3 + 1] = -999; return; }
      spray.a[i * 3] += b.x * dt; spray.a[i * 3 + 1] += b.y * dt; spray.a[i * 3 + 2] += b.z * dt;
    });
    spray.g.attributes.position.needsUpdate = true;
  };
}
