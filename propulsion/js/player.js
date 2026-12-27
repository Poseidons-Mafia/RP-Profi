// Bewegungsphysik ohne Grafik, damit sie sich auch in Node testen lässt.
import { Math } from './math.js';
import { contact, glowAt, rayCurve } from './course.js';

export const CFG = {
  radius: 0.35, height: 1.75, crouch: 0.85,
  gravity: 22, maxFall: 30,
  run: 9, accel: 26, accelTop: 9, brake: 60, back: 50, airAccel: 16, airBack: 32, airTurn: 1.8,
  turn: 8, lapse: 0.18, glance: 0.75, nudge: 0.3, carryTime: 0.6, // Tempo behalten: lenken, Taste kurz los, Wand streifen, Ecke
  jump: 8.5, coyote: 0.12, buffer: 0.16, step: 0.3,
  vaultMax: 1.35, lip: 0.6, // so hoch geht es vom Boden drüber, so knapp darf eine Kante im Flug verfehlt sein
  wallTime: 1.4, wallGravity: 5, wallSpeed: 9, wallReach: 0.22, wallOut: 5.5, wallUp: 7.6,
  curveHold: 4, curveGlance: 0.35, // gekurvte Wand: so zügig pendelt sich die Höhe ein, ab diesem Winkel trägt sie das ganze Tempo mit
  curvePull: 5, curveDraw: 7, // so nah zieht sie im Flug heran, so schnell höchstens
  // Schleuderwand: Nur sie macht schneller als maxSpeed. gain: so zügig nähert sich das Tempo slingSpeed,
  // drain: so schnell verfliegt danach, was über maxSpeed liegt, fling: so hoch wirft ihr Ende ab
  slingSpeed: 34, slingGain: 0.7, slingDrain: 0.15, fling: 6,
  slideBoost: 1.8, slideMax: 11.5, slideFriction: 1, slideAccel: 2.5, crawl: 3,
  hardFall: 15, hardKeep: 0.92, overrun: 0.2,
  // Cyborg-Hand
  shot: 16.8, shotTilt: 1.26, shotNear: 6, nearBoost: 0.35, padBoost: 1.55, shotRange: 34,
  cells: 3, reload: 3, shotGap: 0.14, // reload: Sekunden, bis ein Schuss nachgeladen ist
  topSpeed: 21, overPush: 0.35, maxSpeed: 26, // über topSpeed wirkt der Schub nur noch zu diesem Anteil, bei maxSpeed ist Schluss
  shotKeep: 0.4, // so viel vom Steigen bleibt beim Schuss erhalten
  shotJump: 0.15, // so lange nach einem Schuss vom Boden zählt die Leertaste noch als Absprung
  // Ablauf und Bild, für js/main.js: Tempo des ganzen Spiels, Sekunden Zeitlupe je Flug und ihr Tempo, Kameraabstand, Blickwinkel im Stand
  time: 1, focus: 1.1, slow: 0.25, camDist: 1, camFov: 60,
};
const NORMALS = [{ x: 1, z: 0 }, { x: -1, z: 0 }, { x: 0, z: 1 }, { x: 0, z: -1 }];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sq = v => v * v, cube = v => v * v * v;
const ease = t => t * t * (3 - 2 * t);

export class Player {
  // parts: besondere Mechaniken des Levels, siehe js/mech/README.md
  constructor(boxes, onEvent = () => {}, parts = []) {
    this.boxes = boxes; this.parts = parts;
    this.emit = onEvent;
    this.old = false;      // true: Regeln bis zum 2026-12-27, für Läufe von damals (run.js): Blau wirkt immer, auch leer, mehrfach und von hinten
    this.pos = { x: 0, y: 0, z: 0 };
    this.vel = { x: 0, y: 0, z: 0 };
    this.reset(0, 0, 0);
  }

  // Kopie zum Vorausrechnen, ohne Ereignisse
  clone() {
    const q = Object.assign(new Player(this.boxes, undefined, this.parts), this);
    q.pos = { ...this.pos }; q.vel = { ...this.vel }; q.mech = structuredClone(this.mech); q.emit = () => {};
    return q;
  }

  reset(x, y, z) {
    this.time = 0;         // Sekunden seit dem Start, für bewegte Teile
    this.g = CFG.gravity;
    this.grip = 1;         // Halt am Boden: 1 = Dach, darunter glatter; wirkt auf Lenken, Anlaufen und Bremsen
    this.sway = 1;         // dasselbe für das Lenken in der Luft
    this.mech = { blau: {} };   // Zustand der Mechaniken, nur einfache Werte; blau: verbrauchte Leuchtflächen
    Object.assign(this.pos, { x, y, z });
    Object.assign(this.vel, { x: 0, y: 0, z: 0 });
    this.state = 'ground';
    this.h = CFG.height;
    this.yaw = 0;
    this.t = 0;            // Zeit im aktuellen Zustand
    this.coyote = this.buf = this.stun = this.airLock = 0;
    this.idle = 0;         // wie lange keine Richtung gedrückt ist
    this.carry = this.carryT = 0; // Tempo vor dem Aufprall, über der Kante gibt es das zurück
    this.block = null;     // { a, sgn, top }: Wand, an der es verloren ging
    this.lockN = null; this.lockT = 0;
    this.wallN = null; this.path = null;
    this.extra = 0;        // Tempo über maxSpeed, das eine Schleuderwand gegeben hat
    this.noPull = null;    // gekurvte Wand, die man gerade verlassen hat, zieht bis zur nächsten Berührung nicht wieder an
    this.cells = CFG.cells; this.charge = 0; this.gap = 0;   // charge: so lange lädt der nächste Schuss schon
    this.fireBuf = 0; this.lateJump = 0;
    this.jumping = false;
    for (const m of this.parts) m.reset?.(this);
  }

  // Zielscheibe (Radius 0..1) -> Schussrichtung: Mitte = senkrecht nach unten
  static aimDir(ax, az) {
    const l = Math.hypot(ax, az), a = Math.min(1, l) * CFG.shotTilt;
    const k = l > 1e-6 ? Math.sin(a) / l : 0;
    return { x: ax * k, y: -Math.cos(a), z: az * k };
  }

  ray(o, d, max) {
    let best = null;
    for (const b of this.boxes) {
      if (b.soft) continue;
      if (b.curve) { best = rayCurve(b, o, d, best ? best.t : max) ?? best; continue; }
      let t0 = 0, t1 = best ? best.t : max, axis = null;
      for (const k of ['x', 'y', 'z']) {
        if (Math.abs(d[k]) < 1e-8) { if (o[k] < b.min[k] || o[k] > b.max[k]) { t0 = 1; t1 = 0; break; } continue; }
        const p = (b.min[k] - o[k]) / d[k], q = (b.max[k] - o[k]) / d[k];
        if (Math.min(p, q) > t0) { t0 = Math.min(p, q); axis = k; }
        t1 = Math.min(t1, Math.max(p, q));
        if (t0 > t1) break;
      }
      if (t0 <= t1 && axis) {
        const n = { x: 0, y: 0, z: 0 };
        n[axis] = -Math.sign(d[axis]);
        best = { t: t0, box: b, n };
      }
    }
    return best;
  }

  // Was würde ein Schuss jetzt bewirken? Dient dem Schuss selbst und der Vorschau.
  // p, h: gezeichnete Position und Größe für die Vorschau, sonst der Stand der Physik
  trace(aim, p = this.pos, h = this.h) {
    const v = this.vel;
    let d = Player.aimDir(aim.x, aim.z);
    for (const m of this.parts) d = m.aim?.(this, d) ?? d;   // Welt -> Raum der Figur, falls eine Mechanik sie dreht
    // Ausgangspunkt ist die rechte Schulter, damit Arm, Laser und Treffer auf einer Linie liegen
    const o = { x: p.x + Math.cos(this.yaw) * 0.24, y: p.y + h * 0.75, z: p.z - Math.sin(this.yaw) * 0.24 };
    let hit = this.ray(o, d, CFG.shotRange);
    for (const m of this.parts) hit = m.target?.(this, o, d, hit?.t ?? CFG.shotRange) ?? hit;
    const l = hit ? hit.t : 9, point = { x: o.x + d.x * l, y: o.y + d.y * l, z: o.z + d.z * l };
    const blue = hit ? this.blue(hit, point) : null, pad = blue !== null && (this.old || !!hit.vel || (this.cells >= 1 && !this.mech.blau[blue]));
    const near = hit ? Math.max(0, 1 - hit.t / CFG.shotNear) : 0;
    const power = CFG.shot * (pad ? CFG.padBoost : 1 + CFG.nearBoost * near);
    const out = { x: v.x - d.x * power, y: Math.max(v.y, 0) * CFG.shotKeep - d.y * power, z: v.z - d.z * power };
    let own = false;
    for (const m of this.parts) own = m.recoil?.(this, out, d, power) || own;   // eine Mechanik darf den Rückstoß umlenken, true: Höchsttempo selbst geregelt
    const s = own ? 0 : Math.hypot(out.x, out.z);
    // Auch bei hohem Tempo soll ein Schuss noch spürbar schieben
    const base = Math.max(CFG.topSpeed, Math.hypot(v.x, v.z));
    if (s > base) { const k = Math.min(Math.max(CFG.maxSpeed, base), base + (s - base) * CFG.overPush) / s; out.x *= k; out.z *= k; }
    return { o, d, hit, point, pad, blue, power, vel: hit?.vel ?? out };
  }

  // Nummer der blauen Fläche, die ein Treffer erwischt, sonst null. Nur ihre leuchtende Seite zählt.
  // Ballons und Fässer (mit eigenem vel) sind auch kostenlose Ziele, verschwinden aber von selbst
  blue({ box: b, n, vel }, point) {
    if (b.curve) { const i = glowAt(b.curve, point); return i < 0 ? null : `${b.blau}.${i}`; }
    if (b.kind !== 'pad') return null;
    const f = b.face;
    return vel || this.old || (f ? n.x * f.x + n.y * f.y + n.z * f.z > 0.5 : n.y > 0.5) ? `${b.blau}` : null;
  }

  // Flugbahn der Füße ab p mit Tempo v, ohne Lenken: Dauer bis zum ersten Hindernis.
  // land: kommt auf einer Oberkante auf (sonst Wand oder offenes Ende)
  flight(v, p = this.pos, max = 3) {
    for (const m of this.parts) if (m.flight) return m.flight(this, v, p, max);
    // Was über maxSpeed liegt, verfliegt unterwegs: way = Weg nach t Sekunden, geteilt durch das Tempo am Anfang
    const s = Math.hypot(v.x, v.z), over = s - CFG.maxSpeed, k = CFG.slingDrain;
    const way = t => over > 0 ? (CFG.maxSpeed * t + over * (1 - Math.exp(-k * t)) / k) / s : t;
    const at = t => ({ x: p.x + v.x * way(t), y: p.y + 0.02 + v.y * t - this.g * t * t / 2, z: p.z + v.z * way(t) });
    const pose = t => { for (const m of this.parts) m.pose?.(this, t); };   // bewegte Boxen fahren in der Vorschau mit
    const blocked = t => { const q = at(t); pose(t); return this.hit(q.x, q.y, q.z); };
    const n = 90;
    for (let i = 1; i <= n; i++) {
      if (!blocked(max * i / n)) continue;
      let a = max * (i - 1) / n, b = max * i / n;
      for (let k = 0; k < 7; k++) { const m = (a + b) / 2; if (blocked(m)) b = m; else a = m; }
      const box = blocked(b);
      pose(0);
      return { at, t: a, land: v.y < this.g * a && Math.abs(at(a).y - box.max.y) < 0.3 };
    }
    pose(0);
    return { at, t: max, land: false };
  }

  shoot(aim) {
    this.fireBuf = 0;
    const s = this.trace(aim), v = this.vel;
    // Eine blaue Fläche kostet nichts, wirkt aber nur einmal je Versuch und nur mit mindestens einem Schuss im Vorrat (trace)
    if (this.cells < 1 && !s.pad) { this.emit('dry'); return; }
    this.gap = CFG.shotGap;
    if (!s.pad) this.cells--; else if (!s.hit.vel) this.mech.blau[s.blue] = 1;
    v.x = s.vel.x; v.z = s.vel.z;
    // Unter einem Hindernis wirkt nur der Schub nach vorn
    if (this.stand()) {
      v.y = s.vel.y;
      if (this.state === 'wallrun') { this.lockN = this.wallN.curve ?? this.wallN; this.lockT = 0.25; }
      // Klick knapp vor der Leertaste oder gleichzeitig: Der Sprung geht nicht verloren
      this.lateJump = this.grounded || (this.state === 'air' && this.coyote > 0) ? CFG.shotJump : 0;
      this.state = 'air'; this.t = 0;
      this.coyote = 0; this.jumping = false;
    }
    this.emit('shot', s);
    for (const m of this.parts) m.shot?.(this, s);
  }

  get speed() { return Math.hypot(this.vel.x, this.vel.z); }
  // Tempo über dem Boden unter den Füßen: Auf fahrendem Grund (mech.belt) laufen die Beine nicht schneller
  get pace() { const b = this.mech.belt; return b ? Math.hypot(this.vel.x - b.x, this.vel.z - b.z) : this.speed; }
  // Tempo für Bild und Ton: bricht beim Überspringen nicht ein
  get drive() { return this.path ? this.path.exit.v : this.speed; }

  set(state) { if (this.state !== state) { this.state = state; this.t = 0; } }

  hit(x, y, z, h = this.h) { return this.hitBox(x, y, z, h) ?? this.hitCurve(x, y, z, h)?.box ?? null; }

  hitBox(x, y, z, h = this.h) {
    const r = CFG.radius, e = 1e-4;
    for (const b of this.boxes) {
      if (b.curve || b.soft) continue;   // soft: nur Auskunft, siehe level.js
      if (x + r > b.min.x + e && x - r < b.max.x - e &&
          z + r > b.min.z + e && z - r < b.max.z - e &&
          y + h > b.min.y + e && y < b.max.y - e) return b;
    }
    return null;
  }

  // Gekurvte Wand, die näher als reach vor der Figur liegt, mit Lage und Richtung an dieser Stelle
  hitCurve(x, y, z, h = this.h, reach = 0) {
    const r = CFG.radius, e = 1e-4;
    for (const b of this.boxes) {
      if (!b.curve || y + h <= b.min.y + e || y >= b.max.y - e ||
          x + r + reach < b.min.x || x - r - reach > b.max.x || z + r + reach < b.min.z || z - r - reach > b.max.z) continue;
      const k = contact(b.curve, x, z);
      if (k && k.d < r + reach - e && k.d > -b.curve.depth - r + e) return { box: b, ...k };
    }
    return null;
  }

  // Aus gekurvten Wänden herausschieben; wer schräg auftrifft, wird mitgenommen statt gebremst
  slideCurve() {
    const p = this.pos, v = this.vel, k = this.hitCurve(p.x, p.y, p.z);
    if (!k || (this.grounded && k.box.max.y - p.y <= CFG.step)) return;
    const inner = k.d > -k.box.curve.depth / 2, off = (inner ? CFG.radius : -k.box.curve.depth - CFG.radius) - k.d;
    p.x += k.n.x * off; p.z += k.n.z * off;
    if (this.state === 'wallrun' || (v.x * k.n.x + v.z * k.n.z) * (inner ? 1 : -1) >= 0) return;
    const s = this.speed, along = v.x * k.t.x + v.z * k.t.z, a = Math.abs(along);
    const to = Math.sign(along) * (a + (s - a) * clamp(a / s / CFG.curveGlance, 0, 1));
    v.x = k.t.x * to; v.z = k.t.z * to;
  }

  slideAxis(a, d) {
    if (!d) return;
    const p = this.pos;
    p[a] += d;
    for (let i = 0; i < 4; i++) {
      const b = a === 'y' ? this.hit(p.x, p.y, p.z) : this.hitBox(p.x, p.y, p.z);
      if (!b) return;
      if (a === 'y') {
        p.y = d > 0 ? b.min.y - this.h : b.max.y;
      } else {
        const up = b.max.y - p.y;
        if (this.grounded && up <= CFG.step && !this.hit(p.x, b.max.y, p.z)) { p.y = b.max.y; return; }
        p[a] = d > 0 ? b.min[a] - CFG.radius : b.max[a] + CFG.radius;
      }
      if (a !== 'y') {
        if (this.nudge(a, b)) return;
        this.deflect(a, b);
      }
      this.vel[a] = 0;
    }
  }

  // Nur mit der Schulter an einer Ecke: in wenigen Schritten daran vorbeischieben, Tempo bleibt
  nudge(a, b) {
    const p = this.pos, v = this.vel, c = a === 'x' ? 'z' : 'x', r = CFG.radius;
    if (Math.abs(v[a]) < 4 || Math.abs(v[c]) > Math.abs(v[a])) return false;
    const lo = p[c] + r - b.min[c], hi = b.max[c] - p[c] + r, m = Math.min(lo, hi), to = { ...p };
    if (m > CFG.nudge) return false;
    const sgn = lo < hi ? -1 : 1;
    to[c] += sgn * (m + 1e-3);
    if (this.hit(to.x, p.y, to.z) || this.hit(a === 'x' ? p.x + Math.sign(v.x) * r : to.x, p.y, a === 'z' ? p.z + Math.sign(v.z) * r : to.z)) return false;
    p[c] += sgn * Math.min(m + 1e-3, 0.08);
    if (v[c] * sgn < 0) v[c] = 0;
    return true;
  }

  // Aufprall auf Achse a: flach gestreift lenkt die Wand um, frontal merkt sich die Figur das Tempo
  deflect(a, b) {
    if (this.state === 'wallrun') return;
    const v = this.vel, c = a === 'x' ? 'z' : 'x', s = this.speed, along = Math.abs(v[c]);
    if (s < 1e-6) return;
    const k = clamp((along / s - CFG.glance + 0.25) / 0.25, 0, 1);
    v[c] = Math.sign(v[c]) * (along + (s - along) * k);
    if (k < 1 && s > Math.max(4, this.carry)) {
      this.carry = s; this.carryT = CFG.carryTime;
      this.block = { a, sgn: Math.sign(v[a]), top: b.max.y };
    }
  }

  // Wer sich vor einer Wand hochschießt, behält seinen Schwung und fliegt über der Kante damit weiter
  regain(ux, uz) {
    const p = this.pos, v = this.vel, b = this.block;
    if (!b || this.carry <= 0 || (b.a === 'x' ? ux : uz) * b.sgn < 0.4) return;
    if (p.y < b.top) { if (v.y > 0) this.carryT = CFG.carryTime; return; }
    const c = b.a === 'x' ? 'z' : 'x';
    v[b.a] = b.sgn * Math.max(Math.abs(v[b.a]), Math.sqrt(Math.max(0, this.carry * this.carry - v[c] * v[c])));
    this.carry = this.carryT = 0; this.block = null;
  }

  get grounded() { return this.state === 'ground' || this.state === 'slide' || this.state === 'roll'; }

  // Kontakt mit Boden oder Wand, auch beim Drüberspringen
  get touching() { return this.state !== 'air'; }

  // Wand in Richtung -n innerhalb der Reichweite
  wallAt(n, reach) {
    const p = this.pos;
    return this.hitBox(p.x - n.x * reach, p.y + 0.35, p.z - n.z * reach, 1.0);
  }

  startPath(to, peak, dur, exit) {
    this.path = { from: { ...this.pos }, to, peak, dur, exit };
    this.vel.x = this.vel.y = this.vel.z = 0;
    this.carry = this.carryT = 0;
    this.set('vault');
    this.emit('vault');
  }

  // Niedriges Hindernis voraus: drüber oder obendrauf, immer in Laufrichtung und mit vollem Tempo.
  // Aus der Luft zählt nur eine knapp verfehlte Kante, an höheren Wänden hilft allein der Rückstoß
  tryLedge(wx, wz, air) {
    const p = this.pos, r = CFG.radius, sp = Math.max(this.speed, this.carry);
    const reach = 0.15 + sp * (air ? 0.012 : 0.09), max = air ? CFG.lip : CFG.vaultMax;
    for (const n of NORMALS) {
      const into = -(wx * n.x + wz * n.z);
      if (into < 0.6) continue;
      // in Schritten tasten, sonst springt der Fühler bei Tempo über dünne Hindernisse
      let b = null;
      for (let q = Math.min(0.6, reach); !b; q = Math.min(q + 0.6, reach)) {
        b = this.hitBox(p.x - n.x * q, p.y + 0.05, p.z - n.z * q, 0.6);
        if (q >= reach) break;
      }
      if (!b) continue;
      const up = b.max.y - p.y;
      if (up <= (air ? 0.02 : CFG.step) || up > max) continue;
      const a = n.x ? 'x' : 'z', c = n.x ? 'z' : 'x', sgn = -(n.x || n.z);
      const near = sgn > 0 ? b.min[a] : b.max[a], far = sgn > 0 ? b.max[a] : b.min[a], deep = Math.abs(far - near);
      const top = b.max.y, side = (n.x ? wz : wx) / into;
      // schräg weiter, wenn dort Platz ist, sonst geradeaus
      for (const k of side ? [side, 0] : [0]) {
        const at = q => ({ ...p, [a]: q, [c]: p[c] + k * Math.abs(q - p[a]) });
        const l = Math.hypot(1, k), exit = { x: (n.x ? sgn : k) / l, z: (n.x ? k : sgn) / l, v: Math.max(sp, 7) };
        const go = (to, peak) => {
          const dist = Math.hypot(to.x - p.x, to.z - p.z);
          this.startPath(to, peak, clamp(dist / Math.max(sp, 6), 0.06, 0.42), exit);
          return true;
        };
        if (sp > 3 && deep <= 1.3) {
          const to = at(far + sgn * (r + 0.15)), over = at((near + far) / 2);
          if (!this.hit(to.x, to.y, to.z, CFG.height) && !this.hit(over.x, top, over.z, 1)) return go(to, top + 0.12);
        }
        const to = at(near + sgn * Math.min(r + 0.1 + (air ? 0 : sp * 0.04), Math.max(deep - r, deep / 2)));
        to.y = top;
        if (k && (to[c] < b.min[c] - r / 2 || to[c] > b.max[c] + r / 2)) continue;
        if (!this.hit(to.x, to.y, to.z, CFG.height)) return go(to, null);
      }
    }
    return false;
  }

  tryWall(wx, wz) {
    const v = this.vel;
    for (const n of NORMALS) {
      if (this.lockT > 0 && this.lockN === n) continue;
      const b = this.wallAt(n, CFG.wallReach);
      if (!b) continue;
      const into = -(wx * n.x + wz * n.z);
      const tx = n.x ? 0 : 1, tz = n.x ? 1 : 0;
      const along = v.x * tx + v.z * tz, dir = Math.sign(along);
      if (Math.abs(along) > 4.5 && (wx * tx + wz * tz) * dir > 0.35 && into > -0.3 &&
          v.y > -11 && v.y < 6 && b.max.y - this.pos.y > 1.2) {
        this.wallN = n;
        this.deflect(n.x ? 'x' : 'z', b);
        v.y = clamp(v.y * 0.6, 0.8, 3.2);
        this.set('wallrun'); this.emit('wallrun');
        return true;
      }
    }
    return this.tryCurve(wx, wz);
  }

  curveAt(reach) { const p = this.pos; return this.hitCurve(p.x, p.y + 0.35, p.z, 1, reach); }

  // Wer neben der gekurvten Wand fliegt und nicht wegsteuert, wird sanft herangezogen. Dreht den Schwung nur.
  // Eine Schleuderwand zieht erst, wenn man zu ihr hin steuert: An ihr vorbei soll niemand hängen bleiben
  pullCurve(dt, ux, uz) {
    const v = this.vel, s = this.speed, k = this.curveAt(CFG.curvePull);
    if (!k || k.d < CFG.radius || k.box === this.noPull || s < 4.5 || this.airLock > 0) return;
    const along = v.x * k.t.x + v.z * k.t.z, dir = Math.sign(along);
    if (Math.abs(along) < s * 0.6 || (ux * k.t.x + uz * k.t.z) * dir < 0.3 || ux * k.n.x + uz * k.n.z > (k.box.sling ? -0.2 : 0.45)) return;
    const want = Math.min(CFG.curveDraw, s * 0.5), into = -(v.x * k.n.x + v.z * k.n.z);
    if (into >= want) return;
    const to = Math.min(want, into + 45 * dt), l = Math.sqrt(Math.max(0, s * s - to * to)) * dir;
    v.x = k.t.x * l - k.n.x * to; v.z = k.t.z * l - k.n.z * to;
  }

  tryCurve(wx, wz) {
    const v = this.vel, k = this.curveAt(CFG.wallReach);
    if (!k || k.d < 0 || (this.lockT > 0 && this.lockN === k.box)) return false;
    const along = v.x * k.t.x + v.z * k.t.z, dir = Math.sign(along);
    if (Math.abs(along) < 4.5 || (wx * k.t.x + wz * k.t.z) * dir < 0.2 || v.y < -11 || v.y > 6 || k.box.max.y - this.pos.y < 1.2) return false;
    this.wallN = { ...k.n, curve: k.box }; this.noPull = k.box;
    v.y = clamp(v.y * 0.6, 0.8, 3.2);
    this.set('wallrun'); this.emit('wallrun');
    return true;
  }

  wallJump(n, tangentKeep) {
    const v = this.vel;
    v.x = v.x * tangentKeep + n.x * CFG.wallOut;
    v.z = v.z * tangentKeep + n.z * CFG.wallOut;
    v.y = CFG.wallUp; this.jumping = false;
    this.buf = 0; this.airLock = 0.3; this.carry = 0;
    this.lockN = n.curve ?? n; this.lockT = 0.45;
    this.set('air'); this.emit('walljump');
  }

  // inp: { x, z (Wunschrichtung in Weltkoordinaten), jump (gerade gedrückt), hold, slide,
  //        fire (gerade geschossen), aim: { x, z } Zielscheibe in Weltkoordinaten }
  step(dt, inp) {
    // Eine Regel fürs Nachladen: Alle reload Sekunden kommt ein Schuss dazu, egal wo man ist
    if (this.cells >= CFG.cells) this.charge = 0;
    else if ((this.charge += dt) >= CFG.reload) { this.charge -= CFG.reload; this.cells++; this.emit('reload'); }
    this.time += dt; this.g = CFG.gravity; this.grip = this.sway = 1;
    for (const m of this.parts) m.before?.(this, dt, inp);
    if (!this.parts.some(m => m.drive?.(this, dt, inp))) this.move(dt, inp);
    for (const m of this.parts) m.after?.(this, dt, inp);
  }

  move(dt, inp) {
    const p = this.pos, v = this.vel;
    this.t += dt;
    if (inp.jump) this.buf = CFG.buffer; else this.buf -= dt;
    this.airLock -= dt; this.stun -= dt;
    if ((this.carryT -= dt) <= 0) this.carry = 0; this.lockT -= dt;
    let wx = inp.x, wz = inp.z;
    const wl = Math.hypot(wx, wz);
    if (wl > 1) { wx /= wl; wz /= wl; }
    const moving = wl > 0.1;
    this.idle = moving ? 0 : this.idle + dt;
    const ux = moving ? inp.x / wl : 0, uz = moving ? inp.z / wl : 0;


    this.gap -= dt;
    if (inp.fire) this.fireBuf = 0.2; else this.fireBuf -= dt;

    if (this.path) return this.followPath();
    if (this.fireBuf > 0 && this.gap <= 0) this.shoot(inp.aim);

    if (this.grounded) this.stepGround(dt, inp, wx, wz, ux, uz, moving);
    else if (this.state === 'wallrun') this.stepWallrun(dt, ux, uz);
    else this.stepAir(dt, inp, ux, uz, moving);
    if (this.path) { this.t = dt; return this.followPath(); }
    const s = this.speed, over = s - CFG.maxSpeed;
    if (over > 0 && !(this.state === 'wallrun' && this.wallN.curve?.sling)) {
      // Schleudertempo verfliegt langsam, alles andere endet hart bei maxSpeed
      const to = CFG.maxSpeed + Math.min(over, this.extra) * (1 - CFG.slingDrain * dt);
      v.x *= to / s; v.z *= to / s;
    }
    this.extra = Math.max(0, this.speed - CFG.maxSpeed);

    const wasGround = this.grounded, fall = -v.y;
    this.slideAxis('x', v.x * dt);
    this.slideAxis('z', v.z * dt);
    this.slideCurve();
    this.slideAxis('y', v.y * dt);

    const floor = v.y <= 0 && this.hit(p.x, p.y - 0.03, p.z);
    if (floor && floor.max.y >= p.y - 0.031) p.y = Math.max(p.y - 0.03, floor.max.y);
    if (floor && !wasGround) this.land(fall, inp);
    else if (!floor && wasGround) { this.coyote = CFG.coyote; this.stand(); this.set('air'); }

    if (this.state === 'wallrun') this.yaw = Math.atan2(-v.x, -v.z);
    else if (this.speed > 0.6) this.yaw = Math.atan2(-v.x, -v.z);
  }

  stand() {
    if (this.h === CFG.height) return true;
    if (this.hit(this.pos.x, this.pos.y, this.pos.z, CFG.height)) return false;
    this.h = CFG.height;
    return true;
  }

  // Geschwindigkeitsvektor zur Wunschrichtung drehen, ohne Tempo zu verlieren
  turn(ux, uz, max) {
    const v = this.vel, s = this.speed;
    const ang = Math.atan2(v.x * uz - v.z * ux, v.x * ux + v.z * uz), a = clamp(ang, -max, max);
    const c = Math.cos(a), k = Math.sin(a), x = v.x;
    if (s > 0) { v.x = x * c - v.z * k; v.z = x * k + v.z * c; }
  }

  stepGround(dt, inp, wx, wz, ux, uz, moving) {
    const v = this.vel, hold = this.grip;
    v.y = 0; this.noPull = null; this.lockT = this.lateJump = 0;

    if (this.state === 'ground' && inp.slide) {
      this.h = CFG.crouch;
      const s = Math.max(this.speed, Math.min(this.speed + CFG.slideBoost, CFG.slideMax)), k = this.speed > 4 ? s / this.speed : 1;
      v.x *= k; v.z *= k;
      this.set('slide'); this.emit('slide');
    } else if (this.state === 'slide' && !inp.slide) {
      if (this.stand()) this.set('ground');
    } else if (this.state === 'roll' && this.t > 0.45 && this.stand()) this.set('ground');

    // An der Wand zählt nur die Richtung an ihr entlang
    let gx = wx, gz = wz;
    for (const n of NORMALS) if (gx * n.x + gz * n.z < -0.05 && this.wallAt(n, 0.05)) { if (n.x) gx = 0; else gz = 0; }
    const gl = Math.hypot(gx, gz), wall = gx !== wx || gz !== wz;
    if (wall && gl > 0.05) { const k = Math.min(1, gl * 1.5) / gl; gx *= k; gz *= k; }
    const l = Math.hypot(gx, gz), dx = l > 0.05 ? gx / l : ux, dz = l > 0.05 ? gz / l : uz;
    const s = this.speed, forward = v.x * dx + v.z * dz;
    const steer = moving && s > 2 && forward > -0.2 * s;  // nach hinten ziehen bremst weiterhin

    if (this.state === 'slide' || this.state === 'roll') {
      if (steer) this.turn(dx, dz, CFG.turn * 0.5 * hold * dt);
      let ns = s;
      if (!steer) ns = Math.max(0, s - (moving ? 12 : 5) * hold * dt);
      else if (s > CFG.run) ns = this.state === 'slide' ? Math.max(CFG.run, s - CFG.slideFriction * hold * dt) : s;
      else ns = Math.min(CFG.run, s + CFG.slideAccel * dt);
      if (s > 0.01) { v.x *= ns / s; v.z *= ns / s; }
      if (moving && ns < CFG.crawl) { v.x = ux * CFG.crawl; v.z = uz * CFG.crawl; }
    } else if (steer) {
      this.turn(dx, dz, CFG.turn * hold * dt);
      // Schwung über Lauftempo baut sich nur langsam ab
      const want = l * Math.max(CFG.run, s - (s - CFG.run) * CFG.overrun * hold * dt);
      const ns = want > s ? Math.min(want, s + (s > 6 ? CFG.accelTop : CFG.accel) * hold * dt) : Math.max(want, s - CFG.accel * hold * dt);
      v.x *= ns / s; v.z *= ns / s;
    } else {
      // Kurz losgelassen bremst kaum, danach umso kräftiger
      const ex = gx * CFG.run - v.x, ez = gz * CFG.run - v.z, d = Math.hypot(ex, ez);
      const a = !moving ? CFG.brake * cube(clamp(this.idle / CFG.lapse, 0, 1)) : forward < 0 ? CFG.back : CFG.accel;
      const k = d > 1e-6 ? Math.min(1, a * hold * dt / d) : 0;
      v.x += ex * k; v.z += ez * k;
    }

    if (this.buf > 0 && this.stand()) {
      this.buf = 0; this.coyote = 0;
      v.y = CFG.jump; this.jumping = true;
      this.set('air'); this.emit('jump');
    } else if (moving && this.state === 'ground') this.tryLedge(ux, uz, false);
  }

  stepAir(dt, inp, ux, uz, moving) {
    const v = this.vel;
    this.coyote -= dt; this.lateJump -= dt;
    v.y = Math.max(v.y - this.g * dt * (v.y > 0 && !inp.hold && this.jumping ? 1.7 : 1), -CFG.maxFall);
    if (moving) {
      const s = this.speed, along = v.x * ux + v.z * uz, lock = this.airLock > 0;
      if (!lock && along > 0) this.turn(ux, uz, CFG.airTurn * this.sway * Math.sqrt(1 - sq(Math.min(1, along / s))) * dt);
      const add = along < CFG.run ? Math.min((along < 0 ? CFG.airBack : CFG.airAccel) * (lock ? 0.35 : 1) * this.sway * dt, CFG.run - along) : 0;
      v.x += ux * add; v.z += uz * add;
      // Lenken dreht den Schwung, macht aber nicht schneller
      const k = Math.max(s, CFG.run) / Math.max(this.speed, 1e-6);
      if (k < 1) { v.x *= k; v.z *= k; }
    }
    if (this.buf > 0) {
      if (this.lateJump > 0) {
        // gleiche Höhe wie erst springen, dann schießen
        this.buf = this.lateJump = 0; v.y += CFG.jump * 0.4; this.emit('jump');
        return;
      }
      if (this.coyote > 0) {
        this.buf = this.coyote = 0; v.y = CFG.jump; this.jumping = true; this.emit('jump');
        return;
      }
      for (const n of NORMALS) {
        if (this.lockT > 0 && this.lockN === n) continue;
        if (this.wallAt(n, 0.3)) {
          // Geschwindigkeit in die Wand hinein verwerfen, entlang der Wand behalten
          if (n.x) v.x = 0; else v.z = 0;
          return this.wallJump(n, 1);
        }
      }
      const k = this.curveAt(0.3);
      if (k && k.d > 0 && !(this.lockT > 0 && this.lockN === k.box)) {
        const along = v.x * k.t.x + v.z * k.t.z;
        v.x = k.t.x * along; v.z = k.t.z * along;
        return this.wallJump({ ...k.n, curve: k.box }, 1);
      }
    }
    if (moving) this.regain(ux, uz);
    if (moving && this.airLock <= 0 && this.tryLedge(ux, uz, true)) return;
    if (moving) this.pullCurve(dt, ux, uz);
    if (moving && this.t > 0.08) this.tryWall(ux, uz);
  }

  // An der gekurvten Wand: Tempo dreht mit, die Höhe pendelt sich ein, und sie trägt bis ans Ende
  stepCurve(dt, ux, uz) {
    const v = this.vel, box = this.wallN.curve, k = this.curveAt(0.35);
    if (!k || k.box !== box) {
      this.lockN = box; this.lockT = 0.6;
      if (box.sling && this.wallN.end) { v.y = CFG.fling; this.jumping = false; this.emit('fling'); }
      return this.set('air');
    }
    const dir = Math.sign(v.x * k.t.x + v.z * k.t.z) || 1, n = this.wallN = { ...k.n, curve: box, end: dir > 0 && k.u > box.curve.r * box.curve.angle - 1 };
    let s = this.speed;
    v.x = k.t.x * dir * s; v.z = k.t.z * dir * s;
    if (this.buf > 0) return this.wallJump(n, 1);
    if ((ux * k.t.x + uz * k.t.z) * dir < 0.1 || s < 3) { this.lockN = box; this.lockT = 0.6; return this.set('air'); }
    if (s < CFG.wallSpeed) { const q = (s + (CFG.wallSpeed - s) * Math.min(1, 5 * dt)) / s; v.x *= q; v.z *= q; }
    else if (box.sling) { const q = (s + (CFG.slingSpeed - s) * CFG.slingGain * dt) / s; v.x *= q; v.z *= q; }
    v.y *= Math.exp(-CFG.curveHold * dt);
  }

  stepWallrun(dt, ux, uz) {
    if (this.wallN.curve) return this.stepCurve(dt, ux, uz);
    const n = this.wallN, v = this.vel;
    const tx = n.x ? 0 : 1, tz = n.x ? 1 : 0;
    const along = v.x * tx + v.z * tz, dir = Math.sign(along) || 1;
    if (this.buf > 0) {
      v.x = tx * along; v.z = tz * along;
      return this.wallJump(n, 1);
    }
    if (this.t > CFG.wallTime || (ux * tx + uz * tz) * dir < 0.1 || Math.abs(along) < 3 || !this.wallAt(n, 0.35)) {
      this.lockN = n; this.lockT = 0.6;
      v.x = tx * along; v.z = tz * along;
      return this.set('air');
    }
    const s = Math.abs(along) + Math.max(0, CFG.wallSpeed - Math.abs(along)) * Math.min(1, 5 * dt);
    v.x = tx * dir * s - n.x * 2;
    v.z = tz * dir * s - n.z * 2;
    v.y -= CFG.wallGravity * dt;
  }

  land(fall, inp) {
    const v = this.vel;
    v.y = 0;
    if (fall > CFG.hardFall) {
      if (inp.slide) {
        // Abrollen belohnt mit etwas Schub
        const k = this.speed > 4 ? Math.max(1, Math.min(CFG.topSpeed, this.speed + CFG.slideBoost) / this.speed) : 1;
        v.x *= k; v.z *= k;
        this.h = CFG.crouch;
        this.set('roll'); this.emit('roll');
      } else {
        v.x *= CFG.hardKeep; v.z *= CFG.hardKeep; this.stun = 0.12; // stun nur noch für die Pose
        this.set('ground'); this.emit('hardland');
      }
    } else { this.set('ground'); this.emit('land'); }
  }

  followPath() {
    const { from, to, peak, dur, exit } = this.path, p = this.pos;
    const t = Math.min(1, this.t / dur);
    p.x = from.x + (to.x - from.x) * t;
    p.z = from.z + (to.z - from.z) * t;
    if (peak !== null) {
      // hoch und wieder runter; bleibt in der Mitte über der Kante
      p.y = from.y + (peak - from.y) * (1 - sq(sq(2 * t - 1)));
    } else {
      p.y = from.y + (to.y - from.y) * ease(Math.min(1, t / 0.7));
    }
    this.yaw = Math.atan2(-exit.x, -exit.z);
    if (t >= 1) {
      this.path = null;
      Object.assign(p, to);
      this.vel.x = exit.x * exit.v; this.vel.z = exit.z * exit.v; this.vel.y = 0;
      this.set(this.hit(p.x, p.y - 0.03, p.z) ? 'ground' : 'air');
    }
  }
}
