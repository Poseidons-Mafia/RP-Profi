// Sprungtücher: waagerechte Tücher werfen die Figur wieder hoch, schräge an der Seite lenken sie um die Ecke.
// Wandtücher hängen längs an der Seite und federn quer hinüber. Nie kostet eine Berührung Tempo nach vorn. Alles gelb-violett Gestreifte federt.
import { Math } from '../math.js';
import { CFG } from '../player.js';

export const TUCH = {
  sink: 0.19,                              // so lange gibt das Tuch nach
  base: 3.5, keep: 0.86, min: 11, max: 19.5, // Absprung = base + keep * Fallgeschwindigkeit
  flatUp: 7.5, flatBase: 2, flatKeep: 0.3, flatTop: 22, // mit Umschalt: flach, dafür schneller
  ahead: 0.85,                             // so weit dreht das Tuch den Schwung nach vorn, das Tempo bleibt
  rim: 0.5, catch: 1.4,                    // so knapp daneben oder darunter fängt der Rand noch
  flipMin: 16, flipMax: 24, flipLow: 5, flipHigh: 20, lock: 0.5,
  flipTime: 1.7,                           // länger dauert der Flug zum Ziel nicht, weite Würfe sind dafür schneller
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const bounce = fall => clamp(TUCH.base + TUCH.keep * fall, TUCH.min, TUCH.max);
// Weicher Verlauf von (a, Steigung va) nach (b, Steigung vb) in der Zeit T; liefert Wert und Steigung
export function curve(a, va, b, vb, T, t) {
  const u = Math.min(1, t / T), u2 = u * u, u3 = u2 * u;
  return [
    a * (2 * u3 - 3 * u2 + 1) + T * va * (u3 - 2 * u2 + u) + b * (3 * u2 - 2 * u3) + T * vb * (u3 - u2),
    (a - b) * (6 * u2 - 6 * u) / T + va * (3 * u2 - 4 * u + 1) + vb * (3 * u2 - 2 * u),
  ];
}

export function sprungtuch({ add, boxes, course }) {
  const cloths = [], flips = [], awnings = [];
  let solid = null;   // alles außer den Tüchern
  const free = () => solid ??= boxes.filter(b => b.kind !== 'tuch');

  function start(p, c, e, d) {
    p.stand(); p.set('air'); p.t = 0;
    p.jumping = false; p.coyote = p.lateJump = p.carry = 0; p.block = null; p.noPull = null;
    p.mech.tuch = { c, last: { flip: !!c.flip, i: c.i } };
    if (p.cells < CFG.cells) { p.cells = CFG.cells; p.emit('reload'); }
    p.emit(e, d);
  }

  // Drehung, die den Schwung der Strecke entlang richtet: So kommt man immer gleich aus dem Tuch, egal wie quer man traf
  function ahead(p) {
    const { x, z } = p.vel, { yaw } = course.locate(p.pos), a = Math.atan2(-x, -z) - yaw, off = Math.atan2(Math.sin(a), Math.cos(a));
    return p.speed > 1 && Math.abs(off) < 1.9 ? -off * TUCH.ahead : 0;
  }

  function landOn(p, dt, inp) {
    const { pos, vel: v } = p, m = TUCH.rim, near = 0.2 + p.speed * dt;
    for (const [i, b] of cloths.entries()) {
      const top = b.max.y, over = pos.x > b.min.x - m && pos.x < b.max.x + m && pos.z > b.min.z - m && pos.z < b.max.z + m;
      const down = over && v.y <= p.g * dt && pos.y > top - 0.1 && pos.y + (v.y - p.g * dt) * dt <= top + 0.035;
      // Kante knapp verfehlt: Der Rand fängt einen auf, statt im Weg zu stehen
      const edge = !down && !p.grounded && pos.y <= top - 0.02 && pos.y > top - TUCH.catch &&
        pos.x + v.x * dt > b.min.x - CFG.radius - near && pos.x + v.x * dt < b.max.x + CFG.radius + near &&
        pos.z + v.z * dt > b.min.z - CFG.radius - near && pos.z + v.z * dt < b.max.z + CFG.radius + near;
      if (!down && !edge) continue;
      const fall = Math.max(0, -v.y), flat = !!inp.slide;
      start(p, { i, t: 0, T: TUCH.sink, y: pos.y, v: v.y, fall, flat, up: flat ? TUCH.flatUp : bounce(fall), turn: ahead(p) }, 'tuch', { fall, flat });
      return;
    }
  }

  function hitFlip(p, dt) {
    const { pos, vel: v } = p;
    for (const [i, f] of flips.entries()) {
      const dx = pos.x - f.x, dz = pos.z - f.z, d = dx * f.n.x + dz * f.n.z, into = v.x * f.n.x + v.z * f.n.z;
      if (into >= 0 || d < -1 || d + into * dt > CFG.radius || Math.abs(dx * f.t.x + dz * f.t.z) > f.half + 0.5 || pos.y > f.y1 + 1 || pos.y + 1.5 < f.y0) continue;
      // Immer genau auf den Zielpunkt zu: So ist der Abprall vorhersehbar, egal wo und wie schnell man trifft
      const s = Math.max(p.speed, 1e-6), far = Math.hypot(f.to.x - pos.x, f.to.z - pos.z) / TUCH.flipTime;
      const to = Math.max(s, clamp(s, Math.max(TUCH.flipMin, Math.min(far, TUCH.flipMax)), TUCH.flipMax)), q = 0.3 * TUCH.sink, end = { ...pos };
      let x, z, l, up;
      for (let k = 0; k < 4; k++) {   // end: wo das Tuch einen loslässt, hängt selbst von der Richtung ab
        x = f.to.x - end.x; z = f.to.z - end.z; l = Math.hypot(x, z);
        const T = l / to;
        up = clamp((f.to.y - end.y) / T + CFG.gravity * T / 2, TUCH.flipLow, TUCH.flipHigh);
        end.x = pos.x + (v.x + x / l * to) * q; end.y = pos.y + (v.y + up) * q; end.z = pos.z + (v.z + z / l * to) * q;
      }
      const a0 = Math.atan2(v.x, v.z), da = Math.atan2(x / l, z / l) - a0;
      start(p, { flip: true, i, t: 0, T: TUCH.sink, x: pos.x, y: pos.y, z: pos.z, end, vx: v.x, v: v.y, vz: v.z, ox: x / l * to, oz: z / l * to, up,
        a0, da: Math.atan2(Math.sin(da), Math.cos(da)), s, to }, 'flip', { speed: to });
      return;
    }
  }

  return {
    cloths, flips, sprungtuch: true,
    // flat: mit Pfeilen statt Ringen bemalt, hier lohnt der flache Satz
    tuch(x, top, s0, s1, w = 14, flat = false) {
      const b = add('tuch', x, top, s0, s1, w, 0.3);
      b.hidden = true; b.flat = flat; cloths.push(b);
      return b;
    },
    // Ecke mit schrägem Tuch statt Wand. s: Beginn der Biegung, dort hängt das Tuch, y: Mitte seiner Höhe;
    // to(s1): Zielpunkt { s, x, y } in Abhängigkeit vom Ende der Biegung. Liefert dieses Ende
    corner({ s, dir, y, r = 5, half = 9, h = 15, to }) {
      const s1 = course.curve({ s, dir, r, top: 0, h: 1, lead: 0.1, tail: 0.1 });
      boxes.pop();   // die Biegung ohne ihre Wand
      const c = course.place(s - 1), goal = to(s1), e = course.place(goal.s, goal.x ?? 0);
      const l = Math.hypot(e.x - c.x, e.z - c.z), ox = (e.x - c.x) / l, oz = (e.z - c.z) / l;
      const nx = ox + Math.sin(c.yaw), nz = oz + Math.cos(c.yaw), k = Math.hypot(nx, nz), n = { x: nx / k, z: nz / k };
      const t = { x: -n.z, z: n.x }, side = Math.sign(t.x * ox + t.z * oz);
      flips.push({ x: c.x, z: c.z, n, t: { x: t.x * side, z: t.z * side }, half, y0: y - h / 2, y1: y + h / 2, to: { x: e.x, y: goal.y, z: e.z } });
      return s1;
    },
    // Wandtuch längs der Strecke. x: Vorderseite, hängt links bei x < 0; y: Mitte seiner Höhe; to: Zielpunkt { s, x, y };
    // tilt: so weit ist es dem Ankommenden zugedreht, damit man die Fläche schon von weitem sieht
    wand({ x, y, s0, s1, h = 11, tilt = 0.3, to }) {
      const c = course.place((s0 + s1) / 2, x), e = course.place(to.s, to.x), side = Math.sign(x), yaw = c.yaw + side * tilt, cos = Math.cos(yaw), sin = Math.sin(yaw);
      flips.push({ x: c.x, z: c.z, n: { x: -side * cos, z: side * sin }, t: { x: -sin, z: -cos }, half: (s1 - s0) / 2, y0: y - h / 2, y1: y + h / 2,
        to: { x: e.x, y: to.y, z: e.z }, wall: { s0, s1, x } });
      return flips.at(-1);
    },
    // Gestreiftes Vordach mit Masten über einer Leuchtfläche, nur Bild
    markise(plate) { awnings.push(plate); return plate; },
    reset(p) { p.mech.tuch = { c: null, last: null }; },
    before(p, dt, inp) {
      if (p.mech.tuch.c || p.path) return;
      hitFlip(p, dt);
      if (!p.mech.tuch.c) landOn(p, dt, inp);
    },
    // Im Tuch: einsinken und herausgeschleudert werden, die Fahrt nach vorn geht dabei weiter
    drive(p, dt, inp) {
      const c = p.mech.tuch.c;
      if (!c) return false;
      const { pos, vel: v } = p;
      p.t += dt; p.gap -= dt; p.stun -= dt; p.lockT -= dt; p.airLock -= dt;
      if (inp.fire) p.fireBuf = TUCH.sink + 0.1; else p.fireBuf -= dt;   // Klick im Tuch zählt beim Absprung
      if (inp.slide && !c.flat && !c.flip) Object.assign(c, { flat: true, y: pos.y, v: v.y, t: 0, T: 0.1, up: TUCH.flatUp });
      c.t += dt;
      const done = c.t >= c.T - 1e-9;
      if (c.flip) {
        const u = Math.min(1, c.t / c.T), a = c.a0 + c.da * u * u * (3 - 2 * u), s = c.s + (c.to - c.s) * u;
        pos.x = curve(c.x, c.vx, c.end.x, c.ox, c.T, c.t)[0];
        pos.z = curve(c.z, c.vz, c.end.z, c.oz, c.T, c.t)[0];
        [pos.y, v.y] = curve(c.y, c.v, c.end.y, c.up, c.T, c.t);
        v.x = Math.sin(a) * s; v.z = Math.cos(a) * s;
        if (done) p.airLock = TUCH.lock;   // bis die Kamera herum ist, lenkt die alte Richtung nicht zurück
      } else {
        const all = p.boxes, w = c.turn * Math.min(dt, TUCH.sink) / TUCH.sink, cos = Math.cos(w), sin = Math.sin(w), x = v.x;
        v.x = x * cos + v.z * sin; v.z = v.z * cos - x * sin;
        p.boxes = free();
        p.slideAxis('x', v.x * dt); p.slideAxis('z', v.z * dt);
        p.boxes = all;
        [pos.y, v.y] = curve(c.y, c.v, cloths[c.i].max.y, c.up, c.T, c.t);
        const s = p.speed;
        if (done && c.flat && s > 2) { const k = Math.max(s, Math.min(TUCH.flatTop, s + TUCH.flatBase + TUCH.flatKeep * c.fall)) / s; v.x *= k; v.z *= k; }
      }
      if (done) p.mech.tuch.c = null;
      if (p.speed > 0.6) p.yaw = Math.atan2(-v.x, -v.z);
      return true;
    },
    on(e, d, fx) {
      if (e === 'tuch') {
        const k = Math.min(1, d.fall / 24);
        fx.sweep(d.flat ? 190 : 95, d.flat ? 620 : 230 + 190 * k, d.flat ? 0.24 : 0.38, 0.34, 'sine');
        fx.tone(d.flat ? 330 : 165 + 60 * k, 0.06, 0.3, 0.12);
        fx.hiss(d.flat ? 900 : 260, 0.12, 0.22);
        fx.puff(d.flat ? 5 : 9); fx.punch(d.flat ? 7 : 3);
      }
      if (e === 'flip') { fx.sweep(170, 700, 0.26, 0.32, 'sine'); fx.tone(523, 0.05, 0.22, 0.12); fx.tone(784, 0.11, 0.3, 0.12); fx.hiss(500, 0.12, 0.25); fx.punch(5); }
    },
    build: o => draw(o, cloths, flips, awnings),
  };
}

// --- Grafik
const VIOLET = '#7a2fd0', PLUM = '#a04be8', YELLOW = '#ffd21f';
function paint(kind, w, h) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), W = c.width = 512, H = c.height = Math.min(1024, Math.round(512 * h / w)), m = W / w;
  const n = Math.max(6, Math.round(w / 2) * 2);
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? PLUM : VIOLET; g.fillRect(i * W / n, 0, W / n + 1, H); }
  g.strokeStyle = g.fillStyle = YELLOW; g.lineWidth = 1.1 * m; g.strokeRect(0, 0, W, H);
  g.lineWidth = 0.75 * m;
  if (kind === 'ring') for (const r of [1.3, 3, 4.7]) { g.beginPath(); g.arc(W / 2, H / 2, r * m, 0, 7); g.stroke(); }
  else if (kind === 'plain') return c;
  // Pfeile: auf dem Boden nach vorn (oben im Bild), am schrägen Tuch zur Seite (rechts im Bild)
  else {
    g.lineWidth = 1.3 * m; g.lineJoin = 'miter';
    const side = kind === 'side', L = side ? W : H, a = 2.4 * m, count = Math.max(2, Math.round(L / m / 5));
    for (let i = 0; i < count; i++) {
      const q = L * (i + 0.5) / count;
      g.beginPath();
      if (side) { g.moveTo(q - a / 2, H / 2 - a * 1.3); g.lineTo(q + a / 2, H / 2); g.lineTo(q - a / 2, H / 2 + a * 1.3); }
      else { g.moveTo(W / 2 - a * 1.3, q + a / 2); g.lineTo(W / 2, q - a / 2); g.lineTo(W / 2 + a * 1.3, q + a / 2); }
      g.stroke();
    }
  }
  return c;
}

function draw({ THREE, stage, mats, own, unit, level }, cloths, flips, awnings) {
  const yellow = own(new THREE.MeshLambertMaterial({ color: YELLOW, emissive: 0x4a3600 }));
  const mast = own(new THREE.CylinderGeometry(0.16, 0.2, 1, 8).translate(0, -0.5, 0)), ball = own(new THREE.IcosahedronGeometry(0.34, 1));
  const mesh = (g, m, parent, x, y, z, sx, sy, sz) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z); o.scale.set(sx, sy ?? sx, sz ?? sx); o.castShadow = true; parent.add(o);
    return o;
  };
  const nets = [];
  // a, b: halbe Maße; die Fläche liegt in der Ebene (rechts, oben) der Gruppe, gewölbt wird entlang ihrer Normalen
  const net = (kind, w, h, group, flatten) => {
    const tex = own(new THREE.CanvasTexture(paint(kind, w, h)));
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mat = own(new THREE.MeshLambertMaterial({ map: tex, side: 2, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.14, vertexColors: true }));
    const nx = Math.round(w), ny = Math.round(h), geo = own(new THREE.PlaneGeometry(w, h, nx, ny)), o = new THREE.Mesh(geo, mat);
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
    if (flatten) o.rotation.x = -Math.PI / 2;
    o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
    group.add(o);
    const n = { o, mat, geo, w, h, base: Float32Array.from(geo.attributes.position.array), a: 0, v: 0, x: 0, y: 0, still: true };
    nets.push(n);
    return n;
  };
  const shape = n => {
    const pos = n.geo.attributes.position, col = n.geo.attributes.color, tent = (q, h, half) => q < h ? (q + half) / (h + half) : (half - q) / (half - h);
    const hx = clamp(n.x, -n.w / 2 + 0.6, n.w / 2 - 0.6), hy = clamp(n.y, -n.h / 2 + 0.6, n.h / 2 - 0.6);
    for (let i = 0; i < pos.count; i++) {
      const x = n.base[i * 3], y = n.base[i * 3 + 1], e = tent(x, hx, n.w / 2) * tent(y, hy, n.h / 2), d = (x - hx) ** 2 + (y - hy) ** 2;
      const k = n.a * (0.5 * e + 0.5 * Math.min(1, e * 3) * Math.exp(-d / 9)), c = 1 - 0.6 * Math.min(1, Math.abs(k));
      pos.setZ(i, k); col.setXYZ(i, c, c, c);   // die Delle liegt im Schatten, sonst sieht man sie von oben kaum
    }
    pos.needsUpdate = col.needsUpdate = true; n.geo.computeVertexNormals();
  };

  for (const b of cloths) {
    const g = new THREE.Group(), at = level.course.place((b.s0 + b.s1) / 2, b.x), w = b.w, l = b.s1 - b.s0, y = b.max.y;
    g.position.set(at.x, y, at.z); g.rotation.y = at.yaw; stage.add(g);
    b.net = net(b.flat ? 'front' : 'ring', w, l, g, true);
    for (const s of [-1, 1]) {
      mesh(unit, yellow, g, s * w / 2, -0.04, 0, 0.26, 0.2, l + 0.26);
      mesh(unit, yellow, g, 0, -0.04, s * l / 2, w, 0.2, 0.26);
      // Masten bis hinab in die Straße, damit das Tuch sichtbar gespannt ist
      for (const k of [-1, 1]) { mesh(mast, mats.steel, g, s * (w / 2 + 0.3), 0.7, k * (l / 2 - 0.2), 1, y + 60, 1); mesh(ball, yellow, g, s * (w / 2 + 0.3), 0.85, k * (l / 2 - 0.2), 1); }
    }
  }
  // Tafeln hängen zwischen zwei Masten statt frei in der Luft
  for (const b of level.boxes) if (b.see) for (const s of [-1, 1]) {
    const at = level.course.place((b.s0 + b.s1) / 2, b.x + s * (b.w / 2 + 0.2));
    mesh(mast, mats.steel, stage, at.x, b.max.y + 0.4, at.z, 1.2, b.max.y + 60, 1.2);
  }
  // Markisen: schräges Vordach von der Fläche zur Gasse hin, dahinter zwei Masten
  for (const b of awnings) {
    const g = new THREE.Group(), at = level.course.place((b.s0 + b.s1) / 2, b.x), l = b.s1 - b.s0, y = b.max.y, out = 2.4;
    g.position.set(at.x, 0, at.z); g.rotation.y = at.yaw; stage.add(g);
    const tex = own(new THREE.CanvasTexture(paint('plain', l + 1, out)));
    tex.colorSpace = THREE.SRGBColorSpace;
    const roof = new THREE.Mesh(own(new THREE.PlaneGeometry(l + 1, out)), own(new THREE.MeshLambertMaterial({ map: tex, side: 2, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.14 })));
    const tilt = new THREE.Group(); tilt.rotation.set(0, b.side * -Math.PI / 2, 0); roof.rotation.x = -Math.PI / 2 + 0.45;
    tilt.position.set(-b.side * out * 0.42, y + 0.75, 0); tilt.add(roof); g.add(tilt); roof.castShadow = true;
    for (const k of [-1, 1]) { mesh(mast, mats.steel, g, b.side * 0.45, y + 1.5, k * (l / 2 - 0.3), 1.2, y + 60, 1.2); mesh(ball, yellow, g, b.side * 0.45, y + 1.6, k * (l / 2 - 0.3), 1.1); }
  }
  for (const f of flips) {
    const g = new THREE.Group(), w = f.half * 2, h = f.y1 - f.y0;
    g.position.set(f.x, (f.y0 + f.y1) / 2, f.z); g.rotation.y = Math.atan2(-f.t.z, f.t.x); stage.add(g);
    f.net = net('side', w, h, g, false);
    f.out = Math.sign(Math.sin(g.rotation.y) * f.n.x + Math.cos(g.rotation.y) * f.n.z);   // zeigt die lokale z-Achse zur Vorderseite?
    for (const s of [-1, 1]) {
      mesh(unit, yellow, g, 0, s * h / 2, 0, w, 0.26, 0.26);
      mesh(mast, mats.steel, g, s * (w / 2 + 0.15), h / 2 + 0.8, 0, 1.3, f.y1 + 60, 1.3);
      mesh(ball, yellow, g, s * (w / 2 + 0.15), h / 2 + 1, 0, 1.4);
    }
    // Nach dem Abprall steht die Kamera hinter dem Tuch: Dann wird es durchsichtig
    f.net.mat.transparent = true;
    f.net.o.onBeforeRender = (r, s, cam) => { f.behind = (cam.position.x - f.x) * f.n.x + (cam.position.z - f.z) * f.n.z < 1.2; };
  }
  return (dt, time, p) => {
    const c = p.mech.tuch?.c, hit = c && (c.flip ? flips[c.i] : cloths[c.i])?.net;
    if (c && !c.flip) {
      const b = cloths[c.i], at = level.course.place((b.s0 + b.s1) / 2, b.x), dx = p.pos.x - at.x, dz = p.pos.z - at.z, k = Math.cos(at.yaw), s = Math.sin(at.yaw);
      Object.assign(hit, { x: dx * k - dz * s, y: -(dx * s + dz * k), a: Math.min(0, p.pos.y - b.max.y), v: c.up * 0.8 });
    } else if (c) {
      const f = flips[c.i], dx = p.pos.x - f.x, dz = p.pos.z - f.z;
      Object.assign(hit, { x: dx * f.t.x + dz * f.t.z, y: p.pos.y + 0.9 - (f.y0 + f.y1) / 2, a: f.out * (Math.min(0.35, dx * f.n.x + dz * f.n.z) - 0.35), v: f.out * 14 });
    }
    for (const n of nets) {
      if (n !== hit) {
        if (n.still) continue;
        // Nachschwingen
        for (let t = Math.min(dt, 0.1); t > 0; t -= 0.01) { const q = Math.min(t, 0.01); n.v -= (n.a * 270 + n.v * 4) * q; n.a += n.v * q; }
        if (Math.abs(n.a) + Math.abs(n.v) * 0.04 < 0.01) { n.a = n.v = 0; n.still = true; }
      } else n.still = false;
      shape(n);
    }
    for (const { net: n, behind } of flips) n.mat.opacity += ((behind ? 0.16 : 1) - n.mat.opacity) * (1 - Math.exp(-dt * 16));
  };
}
