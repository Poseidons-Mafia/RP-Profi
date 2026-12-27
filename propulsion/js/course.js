// Verlauf einer Strecke: Geraden und Kurven hintereinander. s läuft über Kurven hinweg weiter,
// x bleibt seitlich in Laufrichtung (rechts positiv). Ohne Kurve gilt wie immer: Welt z = -s.
// Blickrichtung yaw: vorn = (-sin, -cos), rechts = (cos, -sin); eine Rechtskurve verkleinert yaw.
import { Math } from './math.js';

const SIN = [0, 1, 0, -1];                    // Vierteldrehungen exakt, damit Dächer achsparallel bleiben
const axes = q => { const i = ((q % 4) + 4) % 4, sin = SIN[i], cos = SIN[(i + 1) % 4]; return { f: { x: -sin, z: -cos }, r: { x: cos, z: -sin } }; };
const axesAt = yaw => ({ f: { x: -Math.sin(yaw), z: -Math.cos(yaw) }, r: { x: Math.cos(yaw), z: -Math.sin(yaw) } });
const wrap = (a, mid) => a - Math.round((a - mid) / (2 * Math.PI)) * 2 * Math.PI;
const sq = v => v * v;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Course {
  constructor(boxes = []) {
    this.boxes = boxes;
    this.parts = [{ s0: 0, s1: Infinity, x: 0, z: 0, q: 0 }];
  }

  part(s) { return this.parts.find(p => s < p.s1) ?? this.parts.at(-1); }

  // Ort auf der Strecke -> Welt
  place(s, x = 0) {
    const p = this.part(s), l = s - p.s0;
    if (!p.arc) {
      const { f, r } = axes(p.q);
      return { x: p.x + f.x * l + r.x * x, z: p.z + f.z * l + r.z * x, yaw: p.q * Math.PI / 2 };
    }
    const { cx, cz, r, dir } = p.arc, yaw = p.q * Math.PI / 2 - dir * l / r, k = -dir * r + x;
    return { x: cx + Math.cos(yaw) * k, z: cz - Math.sin(yaw) * k, yaw };
  }

  // Welt -> Ort auf der Strecke: der nächste Punkt der Mittellinie zählt.
  // near: letztes Ergebnis; dann kommen nur Nachbarabschnitte infrage, auch wenn die Strecke sich kreuzt
  locate(pos, near) {
    let best = null;
    this.parts.forEach((p, i) => {
      if (near && Math.abs(i - near.i) > 1) return;
      let s, x, over = 0;
      if (p.arc) {
        const { cx, cz, r, dir, angle } = p.arc, dx = pos.x - cx, dz = pos.z - cz, y0 = p.q * Math.PI / 2;
        const a = dir * (y0 - wrap(Math.atan2(dir * dz, -dir * dx), y0 - dir * angle / 2)), c = clamp(a, 0, angle);
        s = p.s0 + c * r; x = dir * (r - Math.hypot(dx, dz));
        over = Math.abs(a - c) * r;
      } else {
        const { f, r } = axes(p.q), dx = pos.x - p.x, dz = pos.z - p.z, l = dx * f.x + dz * f.z, c = clamp(l, i ? 0 : -Infinity, p.s1 - p.s0);
        s = p.s0 + c; x = dx * r.x + dz * r.z; over = Math.abs(l - c);
      }
      const d = Math.hypot(x, over);
      if (!best || d < best.d - 1e-9) best = { s, x, d, i };
    });
    best.yaw = this.place(best.s).yaw;
    return best;
  }

  // Blickrichtung bei s, über ein Stück Strecke gemittelt: Die Kamera dreht weich in die Kurve hinein und
  // wieder heraus und hängt dabei nur vom Ort ab. Sie schaut etwas voraus
  heading(s, back = 2, ahead = 6) {
    if (this.parts.length === 1) return 0;
    const n = 16;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += this.place(s - back + (back + ahead) * (i + 0.5) / n).yaw;
    return sum / n;
  }

  // Box im Abschnitt bei s0; x = Mitte, top = Oberkante
  box(kind, x, top, s0, s1, w, h) {
    const p = this.part(s0);
    if (p.arc) throw new Error(`Box bei s ${s0} liegt in einer Kurve`);
    const { f, r } = axes(p.q), at = (s, side) => ({ x: p.x + f.x * (s - p.s0) + r.x * side, z: p.z + f.z * (s - p.s0) + r.z * side });
    const a = at(s0, x - w / 2), b = at(s1, x + w / 2);
    const o = {
      kind,
      min: { x: Math.min(a.x, b.x), y: top - h, z: Math.min(a.z, b.z) },
      max: { x: Math.max(a.x, b.x), y: top, z: Math.max(a.z, b.z) },
    };
    this.boxes.push(o);
    return o;
  }

  // Kurve ab s mit Wand an der Außenseite; liefert s am Kurvenende, dort geht es geradeaus in der neuen Richtung weiter.
  // dir: 1 rechts, -1 links; r: Radius der Mittellinie; x: Abstand der Wand von ihr; angle: 90, 180 oder 270;
  // lead, tail: gerades Stück Wand davor und danach; glow: Leuchtflächen auf der Innenseite, je [u0, u1, y0, y1], u ab Bogenbeginn
  curve({ s, dir = 1, r = 16, x = 3, top, h, angle = 90, lead = 6, tail = 4, depth = 0.6, glow = [] }) {
    const p = this.part(s), turns = angle / 90;
    if (p.arc || p.s1 !== Infinity || s < p.s0) throw new Error('Kurven der Reihe nach anlegen');
    if (!Number.isInteger(turns) || turns < 1 || turns > 3) throw new Error('Kurven nur in Vierteldrehungen');
    const e = this.place(s), a0 = axes(p.q), rad = angle * Math.PI / 180, s1 = s + r * rad, q1 = p.q - dir * turns, a1 = axes(q1);
    const cx = e.x + a0.r.x * dir * r, cz = e.z + a0.r.z * dir * r;
    p.s1 = s;
    this.parts.push({ s0: s, s1, q: p.q, arc: { cx, cz, r, dir, angle: rad } });
    this.parts.push({ s0: s1, s1: Infinity, x: cx - a1.r.x * dir * r, z: cz - a1.r.z * dir * r, q: q1 });
    const c = { cx, cz, r: r + x, dir, angle: rad, yaw: p.q * Math.PI / 2, a0, a1, lead, tail, depth, glow };
    const b = { kind: 'curve', curve: c, ...bounds(c, top, h) };
    this.boxes.push(b);
    return s1;
  }

  // Schleuderwand neben der geraden Strecke: beginnt bei s parallel zu ihr im Abstand x, dreht um turn Grad nach innen
  // und wirft einen dort hinüber. Die Strecke selbst bleibt gerade, die Kamera dreht also nicht.
  // side: -1 links, 1 rechts; lead: gerades Stück davor; glow wie bei curve(), nur zählt [u0, u1] in Anteilen des Bogens
  sling({ s, side, x, r = 26, turn = 50, top, h, lead = 4, depth = 0.6, glow = [[0.62, 1]] }) {
    const p = this.part(s), dir = -side, angle = turn * Math.PI / 180, len = r * angle;
    if (p.arc) throw new Error(`Schleuderwand bei s ${s} liegt in einer Kurve`);
    const e = this.place(s, side * x), a0 = axesAt(e.yaw);
    const c = {
      cx: e.x + a0.r.x * dir * r, cz: e.z + a0.r.z * dir * r, r, dir, angle, yaw: e.yaw, a0, a1: axesAt(e.yaw - dir * angle), lead, tail: 0, depth,
      glow: glow.map(([u0, u1]) => [u0 * len, u1 * len - 0.2, top - h + 0.3, top - 0.8]),
    };
    // at(s): Abstand der Innenfläche von der Mitte
    const at = q => side * (x - r + Math.sqrt(r * r - sq(Math.max(0, Math.min(q, s + r * Math.sin(angle)) - s))));
    const b = { kind: 'curve', curve: c, sling: side, s0: s - lead, s1: s + r * Math.sin(angle), at, ...bounds(c, top, h) };
    this.boxes.push(b);
    return b;
  }
}

// --- Gekurvte Wand. u: Weg entlang der Innenfläche (0 = Beginn des Bogens), d: Abstand davor, negativ = in der Wand

export const curveLength = c => c.lead + c.r * c.angle + c.tail;

export function onCurve(c, u, d = 0) {
  const arc = c.r * c.angle, k = -c.dir * (c.r - d);
  if (u < 0 || u > arc) {
    const { f, r } = u < 0 ? c.a0 : c.a1, l = u < 0 ? u : u - arc;
    return { x: c.cx + r.x * k + f.x * l, z: c.cz + r.z * k + f.z * l };
  }
  const yaw = c.yaw - c.dir * u / c.r;
  return { x: c.cx + Math.cos(yaw) * k, z: c.cz - Math.sin(yaw) * k };
}

// Lage zur Wand: d, u, n (zeigt von der Innenfläche weg) und t (Laufrichtung an ihr entlang); null neben den Enden.
// ext denkt sich die Wand an beiden Enden um so viel verlängert
export function contact(c, x, z, ext = 0) {
  const dx = x - c.cx, dz = z - c.cz;
  for (const [a, end] of [[c.a0, 0], [c.a1, 1]]) {
    const l = dx * a.f.x + dz * a.f.z, side = (dx * a.r.x + dz * a.r.z) * c.dir;
    if (side >= 0 || (end ? l < 0 : l > 0)) continue;
    if (end ? l > c.tail + ext : l < -c.lead - ext) return null;
    return { d: c.r + side, u: end ? c.r * c.angle + l : l, n: { x: a.r.x * c.dir, z: a.r.z * c.dir }, t: a.f };
  }
  const rho = Math.hypot(dx, dz) || 1e-9, yaw = wrap(Math.atan2(c.dir * dz, -c.dir * dx), c.yaw - c.dir * c.angle / 2), a = c.dir * (c.yaw - yaw);
  if (a < 0 || a > c.angle) return null;
  return { d: c.r - rho, u: a * c.r, n: { x: -dx / rho, z: -dz / rho }, t: { x: -Math.sin(yaw), z: -Math.cos(yaw) } };
}

// Hüllbox der gekurvten Wand
function bounds(c, top, h) {
  const min = { x: Infinity, y: top - h, z: Infinity }, max = { x: -Infinity, y: top, z: -Infinity };
  for (let u = 0; u <= 64; u++) for (const d of [0, -c.depth]) {
    const o = onCurve(c, -c.lead + (curveLength(c) * u) / 64, d);
    for (const k of ['x', 'z']) { min[k] = Math.min(min[k], o[k]); max[k] = Math.max(max[k], o[k]); }
  }
  return { min, max };
}

// Welche Leuchtfläche der gekurvten Wand trifft der Strahl (Ergebnis von rayCurve, Punkt p)? -1 = keine, auch nicht von hinten
export function glowAt(c, p) {
  if (!c.glow?.length) return -1;
  const k = contact(c, p.x, p.z);
  return k && k.d > -c.depth / 2 ? c.glow.findIndex(([u0, u1, y0, y1]) => k.u > u0 && k.u < u1 && p.y > y0 && p.y < y1) : -1;
}

// Strahl gegen die gekurvte Wand b; grow macht sie ringsum dicker (für die Kamera)
export function rayCurve(b, o, d, max, grow = 0) {
  const c = b.curve, lo = b.min.y - grow, hi = b.max.y + grow, ox = o.x - c.cx, oz = o.z - c.cz;
  let best = null;
  const test = (t, face) => {
    if (!(t > 1e-6 && t < (best ? best.t : max))) return;
    const y = o.y + d.y * t, k = contact(c, o.x + d.x * t, o.z + d.z * t);
    if (!k) return;
    if (face === null) {
      if (k.d < grow && k.d > -c.depth - grow) best = { t, box: b, n: { x: 0, y: -Math.sign(d.y), z: 0 } };
      return;
    }
    const into = d.x * k.n.x + d.z * k.n.z, sgn = face >= 0 ? 1 : -1;
    if (Math.abs(k.d - face) < 1e-3 && y > lo && y < hi && into * sgn < 0) best = { t, box: b, n: { x: k.n.x * sgn, y: 0, z: k.n.z * sgn } };
  };
  const A = d.x * d.x + d.z * d.z;
  for (const face of [grow, -c.depth - grow]) {
    if (A > 1e-12) {
      const B = ox * d.x + oz * d.z, D = B * B - A * (ox * ox + oz * oz - sq(c.r - face));
      if (D > 0) { test((-B - Math.sqrt(D)) / A, face); test((-B + Math.sqrt(D)) / A, face); }
    }
    for (const { r } of [c.a0, c.a1]) {
      const v = d.x * r.x + d.z * r.z;
      if (Math.abs(v) > 1e-9) test((-c.dir * (c.r - face) - (ox * r.x + oz * r.z)) / v, face);
    }
  }
  if (Math.abs(d.y) > 1e-9) for (const y of [lo, hi]) test((y - o.y) / d.y, null);
  return best;
}
