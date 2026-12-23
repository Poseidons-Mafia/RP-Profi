// Katapulte: Wer den Wurfteller berührt, spannt ihn und fliegt einen Augenblick später los, ohne Warten und ohne Taste.
// Es wirft wie ein riesiger Schuss, also weg vom Arm. Es zählt, wohin der Arm im Augenblick des Abwurfs zeigt:
// senkrecht nach unten = steil und kurz, flach nach hinten = flach und weit, links hinten = nach rechts vorn. Nie rückwärts.
// Ein Schuss rund um den Abwurf legt seinen vollen Schub obendrauf. Nur für Strecken ohne Kurven (Welt z = -s).
import { Math } from '../math.js';
import { CFG, Player } from '../player.js';
import { curve } from './sprungtuch.js';

export const KATA = {
  time: 0.22, ride: 0.55, sink: 0.42,     // so lange spannt es, so viel vom Schwung fährt die Figur dabei weiter, so tief sinkt sie ein
  high: 0.8, catch: 1.5, rim: 0.4,        // Höhe des Tellers über dem Dach; so tief darunter und so knapp daneben fängt sein Rand
  slow: 9.5, slowKeep: 0.12, upSteep: 16, // Arm nach unten: Tempo = slow + slowKeep * Ankunftstempo, dazu so hoch
  fast: 20, fastKeep: 0.3, upFlat: 12.5,  // Arm flach
  before: 0.1, after: 0.1,                // Zeitfenster für den Schuss
  weak: 0.35, top: 34, upMax: 21,         // zu früher Schuss wirkt nur zu diesem Anteil; mehr Tempo und Höhe gibt es nicht
};
// So tief ist der Teller t Sekunden nach der Berührung eingesunken
const sink = t => -KATA.sink * Math.sin(Math.PI * Math.min(1, t / KATA.time));
export const PINK = 0xff2475;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;

// Zielscheibe -> Wurf: seitlich höchstens 45 Grad, side und fwd ergeben zusammen 1, k: 0 = steil, 1 = flach.
// Wer nach vorn zielt, wird steil geworfen statt rückwärts
export function aimThrow(aim) {
  const fwd = Math.max(aim.z, Math.abs(aim.x)), l = Math.hypot(aim.x, fwd);
  return l < 1e-6 ? { side: 0, fwd: 1, k: 0 } : { side: -aim.x / l, fwd: fwd / l, k: Math.min(1, l) };
}
// Tempo beim Abwurf, s = Ankunftstempo
export function throwVel(aim, s) {
  const { side, fwd, k } = aimThrow(aim), v = mix(KATA.slow + KATA.slowKeep * s, KATA.fast + KATA.fastKeep * s, k);
  return { x: side * v, y: mix(KATA.upSteep, KATA.upFlat, k), z: -fwd * v };
}
// Der Schuss im Abwurf legt seinen Schub obendrauf, part: Anteil
export function addShot(v, aim, part = 1) {
  const { side, fwd, k } = aimThrow(aim), d = Player.aimDir(0, k), push = CFG.shot * part;
  const x = v.x + side * d.z * push, z = v.z - fwd * d.z * push, s = Math.hypot(x, z), q = Math.min(1, Math.max(KATA.top, Math.hypot(v.x, v.z)) / s);
  return { x: x * q, y: Math.min(v.y - d.y * push, Math.max(v.y, KATA.upMax)), z: z * q };
}

export function katapulte({ add }) {
  const all = [];

  function begin(p, i, b) {
    const { pos, vel: v } = p, s = p.speed, r = CFG.radius;
    p.stand(); p.set('ground'); p.t = 0;
    p.jumping = false; p.buf = p.coyote = p.lateJump = p.carry = p.airLock = 0; p.block = null; p.noPull = null;
    const m = p.mech.kata;
    m.i = i; m.fly = false; m.at = -9;
    m.c = { t: 0, s, x: pos.x, y: pos.y, z: pos.z, vx: v.x, vz: v.z, shot: 0,
      // Dort lässt es los: in Fahrtrichtung etwas weiter, seitlich bleibt man auf dem Teller
      ex: clamp(pos.x + v.x * 0.05, b.min.x + r, b.max.x - r), ez: Math.min(pos.z + Math.min(0, v.z) * KATA.time * KATA.ride, b.max.z - r) };
    if (p.cells < CFG.cells) { p.cells = CFG.cells; p.emit('reload'); }
    p.emit('spannen', { fall: -v.y });
  }

  return {
    katapulte: all,
    // Maschine auf dem Dach mit Oberkante base, Teller von s bis s + l
    katapult(x, base, s, w = 6, l = 6) {
      const b = Object.assign(add('katapult', x, base + KATA.high, s, s + l, w, KATA.high), { hidden: true, floor: true, base });
      all.push(b);
      return b;
    },
    // c: läuft gerade ein Wurf an, i: Nummer des letzten Katapults, at: Zeitpunkt des Abwurfs, fly: fliegt noch die Wurfbahn, hit: Zeitpunkt des letzten Volltreffers
    reset(p) { p.mech.kata = { c: null, i: -1, at: -9, fly: false, hit: -9, aim: { x: 0, z: 0 } }; },

    before(p, dt, inp) {
      const m = p.mech.kata, { pos, vel: v } = p;
      if (inp.aim) { m.aim.x = inp.aim.x; m.aim.z = inp.aim.z; }
      if (m.c || p.path) return;
      const near = CFG.radius + (p.grounded ? 0.3 + p.speed * 0.1 : p.speed * dt);   // zu Fuß früh genug, bevor die Figur über die Kante klettert
      for (const [i, b] of all.entries()) {
        const top = b.max.y, x = pos.x + v.x * dt, z = pos.z + v.z * dt;
        if (x < b.min.x - KATA.rim || x > b.max.x + KATA.rim || z < b.min.z - KATA.rim || z > b.max.z + near) continue;
        // von oben, zu Fuß, oder die Kante knapp verfehlt: Der Rand nimmt einen mit, statt im Weg zu stehen
        const down = v.y <= p.g * dt && pos.y > top - 0.1 && pos.y + (v.y - p.g * dt) * dt <= top + 0.03;
        const edge = pos.y <= top - 0.02 && pos.y > top - KATA.catch && (p.grounded || v.y < 9);
        if (down || edge) { begin(p, i, b); return; }
      }
    },

    drive(p, dt, inp) {
      const m = p.mech.kata, c = m.c, { pos, vel: v } = p;
      if (!c) {
        // Auf der Wurfbahn heißt geradeaus: der Richtung nach, in die es geworfen hat. Sonst zöge die Taste nach vorn jeden schrägen Wurf gerade
        if (p.state !== 'air' || p.path) m.fly = false;
        if (!m.fly || inp.z >= 0 || Math.abs(inp.x) > 0.35 * -inp.z) return false;
        const l = Math.hypot(inp.x, inp.z) / p.speed;
        p.move(dt, { ...inp, x: v.x * l, z: v.z * l });
        return true;
      }
      p.t += dt; p.gap -= dt; p.lockT -= dt; p.airLock -= dt; p.stun = 0.1;   // stun: in die Knie
      c.t += dt;
      if (inp.fire && !c.shot) c.shot = c.t < KATA.time - KATA.before ? KATA.weak : 1;
      const top = all[m.i].max.y, T = KATA.time;
      pos.x = curve(c.x, c.vx, c.ex, 0, T, c.t)[0];
      pos.z = curve(c.z, c.vz, c.ez, c.vz * 0.4, T, c.t)[0];
      pos.y = top + 0.02 + sink(c.t) + (c.y - top - 0.02) * Math.max(0, 1 - c.t / 0.1) * Math.max(0, 1 - c.t / 0.1);   // von unten zügig hinauf, dann mit dem Teller
      if (c.t < T - 1e-9) return true;
      // Abwurf
      Object.assign(pos, { x: c.ex, y: top + 0.02, z: c.ez });
      Object.assign(v, throwVel(m.aim, c.s));
      p.extra = Math.max(0, p.speed - CFG.maxSpeed);
      p.set('air'); p.t = 0; p.stun = 0; p.gap = 0;
      p.yaw = Math.atan2(-v.x, -v.z);
      m.c = null; m.at = p.time; m.fly = true;
      p.emit('wurf', { v: p.speed });
      if (c.shot) { m.part = c.shot; p.shoot(m.aim); }
      m.part = 1;
      return true;
    },

    // Im Zeitfenster wirkt der Schuss anders. Beim Spannen zeigt die Vorschau schon den Wurf
    target(p, o, d, max) {
      const m = p.mech.kata, c = m.c;
      if (!c && p.time - m.at > KATA.after) return;
      const k = Math.acos(Math.min(1, -d.y)) / CFG.shotTilt, l = Math.hypot(d.x, d.z) || 1, aim = { x: d.x / l * k, z: d.z / l * k };
      const vel = c ? throwVel(aim, c.s) : addShot(p.vel, aim, m.part);
      const t = d.y < -0.05 ? (all[m.i].max.y - o.y) / d.y : 9;
      return { t: clamp(t, 0.3, Math.min(max, 9)), box: { kind: 'wurf' }, n: { x: 0, y: 1, z: 0 }, vel };
    },
    shot(p, s) {
      const m = p.mech.kata;
      if (s.hit?.box.kind !== 'wurf') { m.fly = false; return; }
      const full = m.part === 1;
      m.at = -9; m.fly = true;
      p.extra = Math.max(0, p.speed - CFG.maxSpeed);
      if (full) m.hit = p.time;
      p.emit(full ? 'volltreffer' : 'zufrueh', { v: p.speed });
    },

    on(e, d, fx) {
      // Ratsche beim Spannen, Schlag und Schwirren beim Abwurf, heller Klang beim Volltreffer
      if (e === 'spannen') { for (const i of [0, 1, 2, 3]) fx.tone(210 + i * 55, i * 0.05, 0.05, 0.13); fx.hiss(240, 0.14, 0.4); fx.puff(6); }
      if (e === 'wurf') { fx.sweep(70, 340, 0.2, 0.4, 'sine'); fx.sweep(420, 130, 0.35, 0.05, 'triangle'); fx.hiss(420, 0.18, 0.5); fx.puff(10); fx.punch(9); fx.shake(0.14); }
      if (e === 'volltreffer') { for (const [f, t] of [[784, 0], [1175, 0.04], [1568, 0.08], [2349, 0.12]]) fx.tone(f, t, 0.55, 0.13); fx.punch(9); fx.shake(0.24); }
      if (e === 'zufrueh') fx.tone(330, 0, 0.14, 0.12);
    },
    build: o => draw(o, all),
  };
}

// --- Grafik
function draw({ THREE, stage, mats, solid, own, unit }, all) {
  const pink = own(new THREE.MeshLambertMaterial({ color: PINK, emissive: 0x5a0826 }));
  const dark = own(new THREE.MeshLambertMaterial({ color: 0x2b2733 })), iron = own(new THREE.MeshLambertMaterial({ color: 0x57525f }));
  const lamp = own(new THREE.MeshBasicMaterial({ color: 0xffd9e6, fog: false }));
  // Warnstreifen für die Kufen
  const cv = document.createElement('canvas'), g2 = cv.getContext('2d'); cv.width = cv.height = 64;
  g2.fillStyle = '#fff4f7'; g2.fillRect(0, 0, 64, 64); g2.fillStyle = '#2b2733';
  for (const x of [-64, 0, 64]) { g2.beginPath(); g2.moveTo(x, 64); g2.lineTo(x + 32, 64); g2.lineTo(x + 96, 0); g2.lineTo(x + 64, 0); g2.fill(); }
  const tex = own(new THREE.CanvasTexture(cv)); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 9); tex.colorSpace = THREE.SRGBColorSpace;
  const stripes = own(new THREE.MeshLambertMaterial({ map: tex }));

  const disc = own(new THREE.CylinderGeometry(3.1, 2.9, 0.22, 8).rotateY(Math.PI / 8)), rim = own(new THREE.CylinderGeometry(3.32, 3.32, 0.16, 8).rotateY(Math.PI / 8));
  const drum = own(new THREE.CylinderGeometry(1.7, 2.1, 0.5, 16)), axle = own(new THREE.CylinderGeometry(0.28, 0.28, 1, 10).rotateZ(Math.PI / 2)), ball = own(new THREE.IcosahedronGeometry(1, 1));
  const chev = own(new THREE.ShapeGeometry(new THREE.Shape([[-1.7, -0.9], [0, 0.6], [1.7, -0.9], [1.7, 0.1], [0, 1.6], [-1.7, 0.1]].map(q => new THREE.Vector2(...q)))).rotateX(-Math.PI / 2));
  class Helix extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const a = t * Math.PI * 2 * 5; return o.set(Math.cos(a) * 0.42, t, Math.sin(a) * 0.42); } }
  const coil = own(new THREE.TubeGeometry(new Helix(), 70, 0.085, 6));
  const mesh = (parent, g, m, x, y, z, sx = 1, sy = sx, sz = sx) => {
    const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };
  const group = (parent, x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); parent.add(o); return o; };

  const units = all.map(b => {
    const x = b.x, z = -(b.s0 + b.s1) / 2, y = b.base, w = b.w, l = b.s1 - b.s0;
    // Gestell: zwei Kufen mit Warnstreifen, Querträger und Lampen an den Ecken
    for (const s of [-1, 1]) {
      solid(dark, x + s * (w / 2 - 0.35), y + 0.16, z, 0.5, 0.32, l + 1.6);
      const side = mesh(stage, unit, stripes, x + s * (w / 2 - 0.35), y + 0.36, z, 0.42, 0.1, l + 1.4); side.castShadow = false;
      solid(iron, x, y + 0.14, z + s * (l / 2 - 0.2), w - 0.8, 0.24, 0.4);
      for (const q of [-1, 1]) mesh(stage, ball, lamp, x + s * (w / 2 - 0.35), y + 0.5, z + q * (l / 2 + 0.65), 0.17).castShadow = false;
    }
    // turn: dreht sich mit dem Ziel, arm: Wippe, deren vorderes Ende so steil steht wie der Wurf
    const turn = group(stage, x, y, z);
    mesh(turn, drum, iron, 0, 0.1, 0, 1, 0.4, 1);
    const arm = group(turn, 0, 0.62, 0), plate = group(turn, 0, KATA.high, 0);
    for (const s of [-1, 1]) {
      const boom = group(arm, s * 3.5, 0, 0);
      mesh(boom, unit, pink, 0, 0, -1.9, 0.42, 0.46, 6.6);      // vorn hinaus
      mesh(boom, unit, dark, 0, 0, 2.05, 0.28, 0.3, 1.9);        // hinten der Hebel mit Gegengewicht
      mesh(boom, unit, iron, 0, -0.03, 3.2, 0.72, 0.72, 0.8);
      mesh(boom, ball, lamp, 0, 0, -5.3, 0.3).castShadow = false;
    }
    mesh(turn, axle, iron, 0, 0.12, 0, 7.4, 0.6, 0.6);   // tief genug, dass der Teller darüber einsinkt
    const springs = [-1, 1].map(s => mesh(turn, coil, pink, s * 3.5, 0.05, 1.9, 1, 0.6, 1));
    mesh(plate, disc, dark, 0, -0.14, 0); mesh(plate, rim, pink, 0, -0.17, 0);
    const arrow = own(new THREE.MeshBasicMaterial({ color: PINK, fog: false })), a = [0, 1].map(i => { const o = mesh(plate, chev, arrow, 0, 0.012, 0.95 - i * 1.7, 0.8); o.castShadow = false; return o; });
    return { b, turn, arm, plate, springs, arrow, a, yaw: 0, tilt: 0.4, snap: 0, snapV: 0, dx: 0, dy: 0, dz: 0 };
  });

  // Landering: liegt auf dem Dach, nur solange man auf dem Teller steht
  const flat = (color, extra) => own(new THREE.MeshBasicMaterial({ color, transparent: true, side: 2, depthWrite: false, fog: false, ...extra }));
  const spot = group(stage, 0, 0, 0), ringMat = flat(PINK), white = flat(0xffffff);
  for (const [r0, r1, m, y] of [[1.75, 2.35, ringMat, 0], [1.5, 1.72, white, 0.01], [0, 0.55, white, 0.01]]) {
    const o = mesh(spot, own(new THREE.RingGeometry(r0, r1, 44).rotateX(-Math.PI / 2)), m, 0, y, 0);
    o.castShadow = o.receiveShadow = false; o.renderOrder = 2; o.frustumCulled = false;
  }
  // Volltreffer: Blitz und Ring laufen mit der Figur
  const flash = flat(0xffffff, { blending: THREE.AdditiveBlending }), glow = flat(PINK, { blending: THREE.AdditiveBlending });
  const rays = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = i % 2 ? 1 : 0.62; rays.push(c * 0.25 - s * 0.07, s * 0.25 + c * 0.07, 0, c * 0.25 + s * 0.07, s * 0.25 - c * 0.07, 0, c * e, s * e, 0); }
  const star = own(new THREE.BufferGeometry()); star.setAttribute('position', new THREE.Float32BufferAttribute(rays, 3));
  const boom = group(stage, 0, 0, 0), bolt = mesh(boom, star, flash, 0, 0, 0), wave = mesh(boom, own(new THREE.RingGeometry(0.86, 1, 44)), glow, 0, 0, 0);
  for (const o of [bolt, wave]) { o.castShadow = o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = 3; }

  return (dt, time, p) => {
    const m = p.mech.kata, c = m?.c, now = p.drawn ?? p.time, { side, fwd, k } = aimThrow(m?.aim ?? { x: 0, z: 0.6 });
    const to = Math.atan2(-side, fwd), tilt = mix(0.62, 0.2, k), q = Math.min(dt, 0.05);
    for (const [i, u] of units.entries()) {
      const on = !!c && m.i === i, t = on ? clamp(c.t - (p.time - now), 0, KATA.time) : 0;
      const gone = i === m?.i && !on;   // eben benutzt: bleibt stehen, wie es geworfen hat
      if (!gone) { u.yaw += (to - u.yaw) * (1 - Math.exp(-dt * 30)); u.tilt += (tilt - u.tilt) * (1 - Math.exp(-dt * 30)); }
      if (on) {
        u.snap = -0.55 * Math.sin(Math.min(1, t / KATA.time * 1.15) * Math.PI / 2); u.snapV = 26;
        // Wer zu Fuß kommt, den holt der Teller vorn an der Kante ab
        const ax = clamp(c.x, u.b.min.x + 0.6, u.b.max.x - 0.6), az = clamp(c.z, u.b.min.z + 0.6, u.b.max.z - 0.9), e = ax === c.x && az === c.z ? 1 : Math.min(1, t / 0.09);
        u.dx = (p.pos.x - ax) * e; u.dz = (p.pos.z - az) * e;
        u.dy = sink(t);
      } else {
        for (let h = q; h > 0; h -= 0.008) { const s = Math.min(h, 0.008); u.snapV -= (u.snap * 420 + u.snapV * 9) * s; u.snap += u.snapV * s; }
        const back = Math.exp(-dt * 7); u.dx *= back; u.dz *= back; u.dy *= Math.exp(-dt * 20);
      }
      u.turn.rotation.y = u.yaw;
      u.arm.rotation.x = Math.max(-0.12, u.tilt + u.snap * 0.7);
      // Der Teller fährt mit der Figur; turn ist gedreht, darum zurückrechnen
      const cos = Math.cos(u.yaw), sin = Math.sin(u.yaw);
      u.plate.position.set(u.dx * cos - u.dz * sin, KATA.high + u.dy + clamp(u.snap, 0, 0.5) * 0.7, u.dx * sin + u.dz * cos);
      for (const o of u.springs) o.scale.y = clamp(0.62 - Math.sin(u.arm.rotation.x) * 1.9, 0.22, 1.5);
      const next = !on && i > (m?.i ?? -1);
      u.arrow.color.setHex(on ? 0xffffff : PINK);
      u.a.forEach((o, j) => o.scale.setScalar(next ? 0.72 + 0.14 * Math.max(0, Math.cos(time * 7 - j * 1.6)) : 0.8));
    }
    spot.visible = false;
    if (c) {
      const at = all[m.i].max.y + 0.02, v = throwVel(m.aim, c.s), f = p.flight(c.shot ? addShot(v, m.aim, c.shot) : v, { x: c.ex, y: at, z: c.ez }, 4);
      if (f.land) { const e = f.at(f.t); spot.visible = true; spot.position.set(e.x, e.y + 0.05, e.z); spot.scale.setScalar(1.35 - 0.15 * c.t / KATA.time); }
    }
    const h = m ? now - m.hit : 9, a = 1 - h / 0.38;
    boom.visible = a > 0 && h > -0.02;
    if (boom.visible) {
      boom.position.set(p.pos.x, p.pos.y + 0.7, p.pos.z);
      bolt.scale.setScalar(1.6 + 3 * (1 - a)); bolt.rotation.z = 0.4 + h * 2; flash.opacity = a * a;
      wave.scale.setScalar(0.8 + 5 * (1 - a * a)); glow.opacity = a;
    }
  };
}
