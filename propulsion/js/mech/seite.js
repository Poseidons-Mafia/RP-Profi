// Schwerkraftwechsel: Violette Felder ziehen die Figur zur linken Wand, zur rechten oder zurück auf den Boden. Das Tempo
// nach vorn bleibt. An der Wand rennt man mit den Füßen auf ihr, geschossen wird aber immer nach Welt-unten.
// Die Physik kennt weiter nur unten = -y: Der Raum der Figur dreht sich um die Längsachse (tilt.js), ihre Boxen liegen je
// Lage gedreht bereit. Beim Wechsel bleibt die Körpermitte in der Welt, wo sie war. Links und rechts drücken heißt darum
// ganz von selbst: zur Wand hin nach oben laufen, von ihr weg nach unten.
import { Math } from '../math.js';
import { CFG } from '../player.js';
import { toWorld, toOwn, dirWorld, dirOwn } from '../tilt.js';

export const SIDE = {
  push: 5,          // so schnell geht es mindestens los, hinüber zur neuen Seite
  drift: 8,         // so viel vom Steigen oder Fallen bleibt höchstens als Lauf an der Wand hinauf oder hinab
  hop: 5,           // Schuss aus dem Lauf an der Wand löst die Füße: Nur in der Luft trägt der Rückstoß hinauf
  catch: 0.5,       // ab diesem Anteil zur Wand hin fängt ein Schuss den Fall ganz ab, wie am Boden
  up: 12,           // so schnell trägt ein Schuss höchstens die Wand hinauf
  aside: 2.6,       // so weit rückt die Kamera zur Mitte der Schlucht
  ahead: 1.15,      // so viele Sekunden vor dem Feld zeigt sich der Landering
  ease: 0.25,       // Flugvorschau: in dieser Zeit wandert die Linie zu den neuen Füßen
};
const STEPS = 150, HALF = CFG.height / 2, DEEP = 12;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// w: Abstand der Wände von der Mitte, y: Höhe der Wandmitte. fields: { s, to, x, w, y0, y1 }: to = -1 zur linken Wand,
// 1 zur rechten, 0 nach unten. Ohne w gilt das Feld überall in der Schlucht, niemand kann daran vorbei.
// Ein Feld dreht nur, wer noch nicht dorthin gezogen wird: Nichts schaltet doppelt
export function seite({ add, boxes }, w, y, fields) {
  const at = k => ({ k, w, y }), sets = {};
  const turned = (b, k) => {
    const a = toOwn(at(k), b.min), c = toOwn(at(k), b.max), min = { x: Math.min(a.x, c.x), y: Math.min(a.y, c.y), z: b.min.z }, max = { x: Math.max(a.x, c.x), y: Math.max(a.y, c.y), z: b.max.z };
    return { ...b, face: b.face && dirOwn(at(k), b.face), min, max, x: (min.x + max.x) / 2, w: max.x - min.x };
  };
  const set = k => (k ? sets[k] ??= boxes.map(b => turned(b, k)) : boxes);
  // Laufbahn an der Wand k von Höhe lo bis hi, deep: so weit liegt sie hinter der Wandebene. Gezeichnet wird sie hier.
  // top zählt für die Absturzgrenze, darum in der Höhe, die sie im Raum der Figur hat
  const tracks = [];
  const track = (k, lo, hi, s0, s1, deep = 0, kind = 'roof', d = DEEP) => {
    const b = Object.assign(add(kind, k * (w + deep + d / 2), hi, s0, s1, d, hi - lo), { hidden: true, wall: k, lo, hi, top: -deep });
    tracks.push(b); return b;
  };
  const glow = (k, lo, hi, s0, s1, deep = 0) => track(k, lo, hi, s0, s1, deep, 'pad', 0.6);

  // Feld, das zwischen Strecke a und b durchquert wird; q: Füße im Raum der Figur
  const cross = (a, b, q, k) => {
    const c = toWorld(at(k), { x: q.x, y: q.y + HALF, z: q.z });
    return fields.find(f => a < f.s && b >= f.s && f.to !== k && (!f.w || (Math.abs(c.x - f.x) < f.w / 2 + CFG.radius && c.y > f.y0 - HALF && c.y < f.y1 + HALF)));
  };
  // Ort und Tempo nach dem Wechsel von k nach to
  const feet = (q, k, to) => { const o = toOwn(at(to), toWorld(at(k), { x: q.x, y: q.y + HALF, z: q.z })); o.y -= HALF; return o; };
  const tempo = (v, k, to) => { const o = dirOwn(at(to), dirWorld(at(k), v)); o.x = clamp(o.x, -SIDE.drift, SIDE.drift); o.y = Math.min(o.y, -SIDE.push); return o; };

  // Weg ohne Lenken, auch durch Felder hindurch. ground: läuft bis zum Feld auf dem Boden
  const pos = (c, t) => { const d = t - c.t; return { x: c.q.x + c.v.x * d, y: c.q.y + c.v.y * d - c.g * d * d / 2, z: c.q.z + c.v.z * d }; };
  const way = (p, v, q, max, ground = false) => {
    const all = p.boxes, parts = [{ t: 0, q: { x: q.x, y: q.y + 0.02, z: q.z }, v: { x: v.x, y: ground ? 0 : v.y, z: v.z }, g: ground ? 0 : p.g, k: p.mech.side.k }];
    let now = parts[0], end = max, box = null;
    const hit = t => { const c = pos(now, t); return p.hit(c.x, c.y, c.z, CFG.height); };
    for (let i = 1; i <= STEPS; i++) {
      const a = max * (i - 1) / STEPS, b = max * i / STEPS, there = pos(now, b), f = cross(-pos(now, a).z, -there.z, there, now.k);
      p.boxes = set(now.k);
      if (f) {
        const t = Math.max(now.t, now.t + (-f.s - now.q.z) / now.v.z), vel = { ...now.v, y: now.v.y - now.g * (t - now.t) };
        parts.push(now = { t, q: feet(pos(now, t), now.k, f.to), v: tempo(vel, now.k, f.to), g: CFG.gravity, k: f.to });
        continue;
      }
      if (now.g && hit(b)) {
        let lo = Math.max(now.t, a), hi = b;
        for (let k = 0; k < 7; k++) { const c = (lo + hi) / 2; if (hit(c)) hi = c; else lo = c; }
        const c = pos(now, lo), n = pos(now, hi);
        // Seitlich angestoßen, etwa die Füße neben einer Kante: geht ohne Drift weiter
        if (now.v.x && !p.hit(c.x, n.y, n.z, CFG.height)) { parts.push(now = { ...now, t: lo, q: c, v: { x: 0, y: now.v.y - now.g * (lo - now.t), z: now.v.z } }); continue; }
        box = hit(hi); end = lo; break;
      }
    }
    p.boxes = all;
    const q1 = pos(now, end);
    return { parts, t: end, k: now.k, end: q1, land: !!box && now.v.y < now.g * (end - now.t) && Math.abs(q1.y - box.max.y) < 0.3 };
  };

  return {
    fields, tracks, track, glow, way, w, y,
    // s: Strecke im letzten Schritt, soft: noch in der Luft seit dem Wechsel.
    // Wer hinter einem Feld an der Wand beginnt (Vorschaubild), hängt gleich dort
    reset(p) {
      const s = -p.pos.z, to = fields.findLast(f => !f.w && f.s < s)?.to ?? 0, k = to && to * p.pos.x > w - 1 ? to : 0;
      p.boxes = set(k); Object.assign(p.pos, toOwn(at(k), p.pos));
      p.mech.side = { k, w, y, s, soft: false };
    },
    aim: (p, d) => dirOwn(p.mech.side, d),
    // An der Wand gilt dieselbe Regel wie am Boden, nur geteilt: Was zur Wand hin geht, fängt den Fall ab und stößt ab,
    // was nach Welt-unten geht, trägt die Wand hinauf und lässt den Flug sonst in Ruhe
    recoil(p, out, d, power) {
      const { k } = p.mech.side;
      if (!k) return;
      const c = clamp(-d.y / SIDE.catch, 0, 1), v = p.vel.y, was = Math.abs(p.vel.z), top = Math.max(CFG.topSpeed, was), now = Math.abs(out.z);
      out.y = (v > 0 ? v * (1 - 0.6 * c) : v * (1 - c)) - d.y * power;
      if (p.grounded && d.y < 0.2) out.y = Math.max(out.y, SIDE.hop);
      // Das Höchsttempo gilt in der Welt waagerecht, hier also nach vorn: Hinauf zu schießen nimmt davon nichts weg
      if (now > top) out.z *= Math.min(Math.max(CFG.maxSpeed, top), top + (now - top) * CFG.overPush) / now;
      const rest = Math.sqrt(Math.max(0, CFG.maxSpeed * CFG.maxSpeed - out.z * out.z));   // darüber nähme das harte Limit vom Tempo nach vorn
      out.x = k * clamp(k * out.x, -rest, Math.min(rest, Math.max(SIDE.up, k * p.vel.x)));
      return true;
    },
    after(p) {
      const m = p.mech.side, v = p.vel;
      if (m.soft && p.grounded) {
        // Der Wechsel selbst kostet kein Tempo, auch ohne Abrollen
        if (p.stun > 0.11) { v.x /= CFG.hardKeep; v.z /= CFG.hardKeep; p.stun = 0; }
        m.soft = false;
      }
      if (p.path) return;   // erst fertig über die Kante
      const s = -p.pos.z, k = m.k, f = cross(m.s, s, p.pos, k);
      m.s = s;
      if (!f) return;
      p.stand(); p.h = CFG.height;
      Object.assign(p.pos, feet(p.pos, k, f.to)); Object.assign(v, tempo(v, k, f.to));
      m.k = f.to; m.soft = true; p.boxes = set(f.to);
      p.state = 'air'; p.t = 0; p.wallN = p.lockN = p.block = null;
      p.coyote = p.carry = p.carryT = p.lateJump = 0; p.jumping = false;
      p.emit('side', {
        k: f.to, lay: (k - f.to) * Math.PI / 2,
        feet: q => feet(q, k, f.to), point: q => toOwn(at(f.to), toWorld(at(k), q)), dir: d => dirOwn(at(f.to), dirWorld(at(k), d)),
      });
    },
    flight(p, v, von, max) {
      const r = way(p, v, von, max), here = p.mech.side;
      const own = (c, t) => toOwn(here, toWorld(at(c.k), pos(c, t)));
      return {
        t: r.t, land: r.land, turned: r.k !== here.k,
        at(t) {
          const i = Math.max(0, r.parts.findLastIndex(c => t >= c.t)), c = r.parts[i], q = own(c, t);
          if (!i || r.parts[i - 1].k === c.k || t - c.t >= SIDE.ease) return q;
          // Beim Wechsel tauschen die Füße die Seite, die Linie gleitet hinüber
          const a = own(r.parts[i - 1], c.t), b = own(c, c.t), u = 1 - (t - c.t) / SIDE.ease;
          return { x: q.x + (a.x - b.x) * u, y: q.y + (a.y - b.y) * u, z: q.z };
        },
      };
    },
    aside: p => -p.mech.side.k * SIDE.aside,
    on(e, d, fx) {
      if (e !== 'side') return;
      fx.sweep(d.k ? 190 : 700, d.k ? 700 : 190, 0.32, 0.2, 'sine');
      fx.tone(d.k ? 392 : 784, 0, 0.3, 0.1); fx.tone(d.k ? 784 : 392, 0.09, 0.4, 0.1);
      fx.punch(9);
    },
    build: art => picture(art, { w, y, fields, tracks, way, at }),
  };
}

const VIOLET = 0x9b30ff, LILA = 0xe2b8ff;

function picture({ THREE, stage, mats, solid, own, unit, level, spent }, { w: W, y: Y, fields, tracks, way, at }) {
  const basic = (color, extra) => own(new THREE.MeshBasicMaterial({ color, fog: false, ...extra }));
  const put = (geo, m, x, y, z, w = 1, h = 1, d = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(w, h, d); stage.add(o); return o; };
  const violet = basic(VIOLET, { fog: true }), pale = basic(LILA), M4 = new THREE.Matrix4();

  // Laufbahnen: vorspringende Blöcke mit heller Fläche zur Schlucht, dahinter Hochhäuser, an denen sie hängen
  const wall = color => { const m = own(mats.roof.clone()); m.color.setHex(color); m.onBeforeCompile = mats.roof.onBeforeCompile; return m; };
  const body = wall(0x6f938c), tower = [wall(0x8fb0a4), wall(0x5d8583)], floor = own(new THREE.MeshLambertMaterial({ color: 0xc4e2d2, emissive: 0x3c5c50 }));
  const mark = own(new THREE.RingGeometry(0.8, 0.98, 4, 1, Math.PI / 4).rotateY(Math.PI / 2)), white = basic(0xd8fdff, { side: 2 }), dash = [];
  tracks.forEach(({ blau, kind, wall: k, lo, hi, s0, s1, top }, i) => {
    const x = k * (W - top), mid = (lo + hi) / 2, z = -(s0 + s1) / 2, h = hi - lo, d = s1 - s0;   // x: Fläche, auf der man läuft
    if (kind === 'pad') {
      solid(mats.steel, x + k * 0.35, mid, z, 0.5, h, d, false);
      const face = solid(mats.pad, x + k * 0.09, mid, z, 0.16, h - 0.3, d - 0.3, false);
      const marks = [0, 1, 2].map(j => { const o = put(mark, white, x - k * 0.03, mid, z); o.scale.setScalar(1 + j * 1.1); return o; });
      spent(blau, [face, ...marks]);
      solid(mats.steel, x + k * 9, mid, z, 17, 1, 1, false);
      return;
    }
    solid(body, x + k * DEEP / 2, mid, z, DEEP, h, d, false);
    solid(floor, x - k * 0.004, mid, z, 0.012, h - 0.8, d - 0.8, false);
    for (const e of [lo + 0.05, hi - 0.05]) solid(mats.trim, x + k * 0.25, e, z, 0.52, 0.3, d + 0.24, false);
    solid(mats.move, x - k * 0.01, mid, -s1 + 0.2, 0.02, h, 0.4, false);   // rote Absprungkante
    for (let s = s0 + 3; s < s1 - 2; s += 5) dash.push([x - k * 0.014, mid, -s]);
    const up = hi + 6 + (i * 7) % 13;
    solid(tower[i % 2], x + k * (DEEP + 6), (up - 60) / 2, z, 14, up + 60, Math.max(8, d - 5), false);
  });
  // Mittelstreifen zeigen die Laufrichtung und wie schnell die Wand vorbeizieht
  const dashes = new THREE.InstancedMesh(unit, mats.trim, dash.length);
  dash.forEach((c, i) => dashes.setMatrixAt(i, M4.makeScale(0.01, 0.28, 2.2).setPosition(...c)));
  dashes.frustumCulled = false; stage.add(dashes);

  // Felder: durchscheinender Schleier, Winkel laufen dorthin, wohin es einen gleich zieht
  const time = { value: 0 }, past = fields.map(() => ({ value: 0 })), plane = own(new THREE.PlaneGeometry(1, 1));
  fields.forEach((f, i) => {
    const wide = !f.w, w = f.w ?? W * 2 + 2, lo = f.y0 ?? Y - 9, hi = f.y1 ?? Y + 21, h = hi - lo, x = f.x ?? 0, y = (lo + hi) / 2, z = -f.s;
    const m = own(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: 2, uniforms: { time, past: past[i], size: { value: new THREE.Vector2(w, h) }, dir: { value: new THREE.Vector2(f.to, f.to ? 0 : -1) }, base: { value: wide ? 0.13 : 0.42 } },
      vertexShader: 'varying vec2 q; varying float far; uniform vec2 size; void main(){ q = position.xy * size; vec4 e = modelViewMatrix * vec4(position, 1.); far = -e.z; gl_Position = projectionMatrix * e; }',
      fragmentShader: `varying vec2 q; varying float far; uniform vec2 size, dir; uniform float time, past, base; void main(){
        float cell = 5.75, x = abs(fract(dot(q, vec2(dir.y, -dir.x)) / cell + .5) - .5) * cell, y = dot(q, dir);
        float c = fract((y + x * .8 - time * 7.) / 4.4), soft = clamp(far * .0025, .01, .12);
        float band = smoothstep(0., soft, c) * smoothstep(.34 + soft, .34, c) * smoothstep(2.35, 2.15, x);
        vec2 e = size * .5 - abs(q);
        float rim = smoothstep(1.4, 0., min(e.x, e.y));
        float a = (base + band * .5 + rim * .4) * (1. - past * .8);
        gl_FragColor = vec4(mix(vec3(.5,.1,1.), vec3(.88,.68,1.), band * .75), a * smoothstep(.4, 5., far) * mix(1., .3, smoothstep(45., 120., far))); }`,
    }));
    put(plane, m, x, y, z, w, h).renderOrder = 2;
    for (const k of [-1, 1]) {
      // An einer Laufbahn braucht der Schleier keinen Pfosten, der stünde nur vor der Figur
      if (!wide || !tracks.some(b => b.wall === k && b.s0 < f.s && b.s1 > f.s)) put(unit, violet, x + k * w / 2, y, z, 0.3, h + 0.3, 0.5);
      put(unit, violet, x, y + k * h / 2, z, w, 0.3, 0.5);
      if (!wide) { put(unit, pale, x + k * w / 2, y, z + 0.27, 0.1, h, 0.04); put(unit, pale, x, y + k * h / 2, z + 0.27, w, 0.1, 0.04); }
    }
    if (!wide) return;
    // Violette Linie auf allem, worüber man in das Feld läuft
    for (const b of level.boxes) if (b.kind === 'roof' && b.s0 < f.s && b.s1 > f.s) {
      if (b.wall) put(unit, violet, b.wall * (W - b.top - 0.02), (b.lo + b.hi) / 2, z, 0.05, b.hi - b.lo, 0.45);
      else put(unit, violet, b.x, b.max.y + 0.02, z, b.w, 0.05, 0.45);
    }
  });

  // Landering: kurz vor dem Feld und bis man auf der neuen Seite steht
  const ring = new THREE.Group(), glow = o => basic(VIOLET, { transparent: true, opacity: o, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const parts = [[1.55, 2.05, 0.95, VIOLET], [2.05, 2.2, 1, LILA], [0, 0.42, 1, LILA], [0, 1.55, 0.22, VIOLET]].map(([a, b, o, c]) => {
    const m = glow(o); m.color.setHex(c);
    ring.add(new THREE.Mesh(own(new THREE.RingGeometry(a, b, 48).rotateX(-Math.PI / 2)), m)); return { m, o };
  });
  const wave = new THREE.Mesh(own(new THREE.RingGeometry(0.93, 1, 48).rotateX(-Math.PI / 2)), glow(1)); ring.add(wave);
  ring.visible = false; stage.add(ring);
  let show = 0, side = 0;

  return (dt, now, p) => {
    const m = p.mech.side;
    time.value = now;
    if (!m) return;
    // Schon durchquert, aber die Kamera ist noch dahinter: verblassen, damit der Schleier die Figur nicht verdeckt
    fields.forEach((f, i) => { past[i].value += ((-p.pos.z > f.s ? 1 : 0) - past[i].value) * (1 - Math.exp(-dt * 25)); });
    const r = way(p, p.vel, p.pos, m.soft ? 2.2 : 2.6, p.grounded), on = r.land && (m.soft || r.parts.find(c => c.k !== m.k)?.t < SIDE.ahead);
    if (on) {
      const c = toWorld(at(r.k), { ...r.end, y: r.end.y + 0.05 });
      if (show < 0.02 || side !== r.k) ring.position.copy(c);
      side = r.k; ring.rotation.z = side * Math.PI / 2;
      ring.position.lerp(c, 1 - Math.exp(-dt * 22));
    }
    show += ((on ? 1 : 0) - show) * (1 - Math.exp(-dt * (on ? 16 : 35)));
    ring.visible = show > 0.02; ring.scale.setScalar(1 + (1 - show) * 0.8);
    for (const { m, o } of parts) m.opacity = o * show;
    const u = now * 1.6 % 1; wave.scale.setScalar(2.2 + (1 - u) * 2.4); wave.material.opacity = u * show;
  };
}
