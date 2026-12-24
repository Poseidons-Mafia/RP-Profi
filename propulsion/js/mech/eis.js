// Vereiste Dächer. Regeln:
//   Tempo: Eis bremst nie, die Füße lenken kaum. Aus dem Stand greifen sie noch, man läuft also immer an.
//   Schuss auf dem Eis: Flach gezielt schiebt er mit voller Kraft und man bleibt unten, steil gezielt hebt er ab wie sonst.
//   Trockene Stellen sind normales Dach: Halt zum Umlenken, dafür verfliegt etwas Tempo.
//   Blitzeis, die dunkelvioletten blanken Bahnen, macht schneller, auch über das Höchsttempo hinaus. Der Überschuss verfliegt langsam.
//   Banden lenken um und kosten nichts. Von hinten liegt Schnee an, der wirft einen darüber.
//   Pfosten schieben zur Seite und kosten ein wenig. Nichts davon stoppt jemanden.
// Nur für gerade Strecken (Welt z = -s).
import { Math } from '../math.js';
import { CFG } from '../player.js';

const SLICK = 0.015, START = 0.6;     // Halt in voller Fahrt und aus dem Stand
const AIR = 0.47;                     // auch wer abspringt, behält seine Richtung: In der Luft lenken die Füße weniger als sonst
const SKATE = 12, PUSH = 5;           // bis zu diesem Tempo stoßen sich die Füße auf dem Eis ab
const EDGE = 0.5, FLAT = Math.sin(EDGE * CFG.shotTilt);   // Arm weniger weit ausgestreckt als EDGE: Sprung, weiter: nur Schub. Dazwischen gibt es nichts
const BLITZ = { top: 34, gain: 0.7 }; // Blitzeis: so schnell höchstens, so zügig dorthin
const HEAP = 2.2;                     // so breit liegt der Schnee hinter einer Bande
export const TALL = 1.25;             // Höhe der Banden, ein Sprung kommt gerade hinüber
const HALF = 0.3;                     // halbe Dicke der Banden
const BOUNCE = 0.35, OFF = [2.5, 7];  // so viel vom Tempo gegen die Bande kommt zurück, mindestens und höchstens
const POST = { keep: 0.88, side: 6, slip: 14 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ice: Dächer [x0, x1, s0, s1, top], dürfen aneinanderstoßen, sich aber nicht überlappen
// dry: trockene Stellen [x0, x1, s0, s1]
// banden: [x0, s0, x1, s1], beliebig schräg; posts: Hindernisse [x, s, Radius, 'mann' | 'kristall' | 'schlot']
// blitz: Bahnen aus Blitzeis [x0, x1, s0, s1]; eine Bande mit fünfter Zahl 1 oder -1 hat Schnee auf der Seite mit größerem oder kleinerem x
export function eis({ roof }, { ice, dry = [], banden = [], posts = [], blitz = [] }) {
  const roofs = ice.map(([x0, x1, s0, s1, top]) => Object.assign(roof((x0 + x1) / 2, top, s0, s1, x1 - x0), { hidden: true, ice: true, x0, x1 }));
  const topAt = (x, s) => roofs.find(b => x >= b.x0 - 0.5 && x <= b.x1 + 0.5 && s >= b.s0 - 0.5 && s <= b.s1 + 0.5)?.max.y ?? 0;
  const area = ([x0, x1, s0, s1]) => ({ x0, x1, s0, s1, top: topAt((x0 + x1) / 2, (s0 + s1) / 2) });
  dry = dry.map(area); blitz = blitz.map(area);
  // Eine Bande ist eine Strecke mit runden Enden, ein Pfosten nur ein Punkt
  const walls = [
    ...banden.map(([x0, s0, x1, s1, heap = 0]) => ({ x0, s0, x1, s1, heap, r: HALF, h: TALL })),
    ...posts.map(([x, s, r, kind]) => ({ x0: x, s0: s, x1: x, s1: s, r, h: 2.3, kind })),
  ].map((w, i) => ({ ...w, i, top: topAt(w.x0, w.s0), len: Math.hypot(w.x1 - w.x0, w.s1 - w.s0) }));
  // Wo zwei Banden aneinanderstoßen, ist kein Ende, sondern ein Knick
  const joint = (w, x, s) => walls.some(o => o !== w && o.len && ((o.x0 === x && o.s0 === s) || (o.x1 === x && o.s1 === s)));
  for (const w of walls) { w.j0 = joint(w, w.x0, w.s0); w.j1 = joint(w, w.x1, w.s1); }

  const wet = (b, x, s) => !!b?.ice && !dry.some(d => d.top === b.max.y && x > d.x0 && x < d.x1 && s > d.s0 && s < d.s1);
  const fast = (x, y, s) => blitz.some(d => Math.abs(d.top - y) < 0.05 && x > d.x0 && x < d.x1 && s > d.s0 && s < d.s1);
  // Abstand zur Bande w: d, Richtung n von ihr weg (x, s) und ob man an einem runden Ende ist
  const near = (w, x, s) => {
    const dx = w.x1 - w.x0, ds = w.s1 - w.s0, u = w.len ? ((x - w.x0) * dx + (s - w.s0) * ds) / (w.len * w.len) : 0, c = clamp(u, 0, 1);
    const nx = x - w.x0 - dx * c, ns = s - w.s0 - ds * c, d = Math.hypot(nx, ns) || 1e-6;
    return { d, u, nx: nx / d, ns: ns / d, end: !w.len || (u < 0 && !w.j0) || (u > 1 && !w.j1) };
  };
  const touch = (x, y, s) => {
    let best = null;
    for (const w of walls) {
      const R = w.r + CFG.radius;
      if (s < Math.min(w.s0, w.s1) - R || s > Math.max(w.s0, w.s1) + R || y > w.top + w.h || y < w.top - 1.2) continue;
      const k = near(w, x, s);
      if (k.d < Math.min(R, best?.d ?? 9)) best = { w, R, ...k };
    }
    return best;
  };

  // Schnee hinter der Bande: Wer von dort kommt, wird knapp darüber geworfen und behält sein Tempo
  const heave = p => {
    const v = p.vel, x = p.pos.x, s = -p.pos.z;
    if (!p.grounded || p.speed < 3) return;
    for (const w of walls) {
      if (!w.heap || Math.abs(p.pos.y - w.top) > 0.05) continue;
      const k = near(w, x, s), into = -(v.x * k.nx - v.z * k.ns), gap = k.d - w.r - CFG.radius;
      if (k.u < 0 || k.u > 1 || k.nx * w.heap < 0 || into <= 0.5 || gap > Math.min(HEAP, into * 0.16)) continue;
      const t = Math.max(0.08, gap / into);
      v.y = Math.max(7, TALL / t + p.g * t / 2 + 0.6);
      p.stand(); p.state = 'air'; p.t = 0; p.coyote = 0; p.jumping = false;
      p.emit('wechte');
      return;
    }
  };

  let spray = null;   // letzter Schub, nur für das Bild
  const collide = (p, dt) => {
    const m = p.mech.eis, v = p.vel, k = touch(p.pos.x + v.x * dt, p.pos.y, -p.pos.z - v.z * dt);
    if (!k || p.path) return;
    const s = p.speed, fresh = m.at !== k.w.i || p.time - m.hit > 0.3, into = -(v.x * k.nx - v.z * k.ns);
    if (into <= 0) return;
    m.at = k.w.i; m.hit = p.time;
    if (k.end) {
      // Pfosten oder Ende einer Bande: zur näheren Seite daran vorbeischieben, die Fahrt geht weiter
      const side = Math.sign(k.nx) || 1;
      p.slideAxis('x', side * POST.slip * dt + k.nx * Math.max(0, k.R - k.d));
      const to = s * (fresh ? POST.keep : 1);
      v.x = side * clamp(v.x * side, Math.min(POST.side, to * 0.4), to); v.z = Math.sign(v.z || -1) * Math.sqrt(to * to - v.x * v.x);
    } else {
      const out = clamp(into * BOUNCE, Math.min(OFF[0], s), OFF[1]), tx = -k.ns, ts = k.nx;
      const along = v.x * tx - v.z * ts, dir = Math.abs(along) > 0.05 * s ? Math.sign(along) : Math.sign(ts) || 1;
      const to = Math.sqrt(Math.max(0, s * s - out * out)) * dir;   // das Tempo bleibt ganz
      v.x = tx * to + k.nx * out; v.z = -(ts * to + k.ns * out);
    }
    if (fresh) p.emit('bande', { post: k.end, into });
  };

  return {
    roofs, dry, blitz, walls, touch,
    onIce: p => p.mech.eis.on,
    reset(p) { p.mech.eis = { on: false, fast: false, at: -1, hit: -9, ax: 0, az: 0 }; p.mech.belt = null; p.mech.glide = false; },
    before(p, dt, inp) {
      const m = p.mech.eis, v = p.vel, s = p.speed;
      p.sway = AIR;
      if (m.on && p.grounded) {
        const l = Math.hypot(inp.x, inp.z);
        p.grip = START + (SLICK - START) * smooth(4, 10, s);
        if (l < 0.1 && s > 4) p.grip = 0;   // losgelassen gleitet man einfach weiter
        else if (l > 0.1 && s < SKATE && (v.x * inp.x + v.z * inp.z) >= 0) { v.x += inp.x / l * PUSH * dt; v.z += inp.z / l * PUSH * dt; }
      }
      if (inp.aim) { m.ax = inp.aim.x; m.az = inp.aim.z; }  // nur für die Anzeige am Boden
      heave(p); collide(p, dt);
    },
    // Rückstoß auf dem Eis: Flach geht die ganze Kraft in den Schub, steil bleibt es ein gewöhnlicher Sprungschuss
    recoil(p, out, d, power) {
      if (!p.mech.eis.on || !p.grounded) return;
      const h = Math.hypot(d.x, d.z);
      if (h < FLAT) return;
      const more = power * (1 - h) / h;
      out.x -= d.x * more; out.z -= d.z * more; out.y = 0;
    },
    shot(p, s) {
      if (!p.mech.eis.on) return;
      if (s.vel.y > 0) return p.emit('hub');
      if (p.state === 'air') p.state = 'ground';   // flacher Schuss: die Füße bleiben auf dem Eis
      p.emit('schub', s.d);
    },
    after(p, dt) {
      const m = p.mech.eis, was = m.on;
      m.on = p.grounded && wet(p.hitBox(p.pos.x, p.pos.y - 0.05, p.pos.z), p.pos.x, -p.pos.z);
      if (m.on && !was) {
        if (p.stun > 0.119) { p.vel.x /= CFG.hardKeep; p.vel.z /= CFG.hardKeep; }   // auch eine harte Landung kostet hier nichts
        p.emit('eis');
      }
      const quick = m.on && fast(p.pos.x, p.pos.y, -p.pos.z), v = p.speed;
      if (quick && v > 6 && v < BLITZ.top) {
        const k = (v + (BLITZ.top - v) * BLITZ.gain * dt) / v;
        p.vel.x *= k; p.vel.z *= k; p.extra = Math.max(0, p.speed - CFG.maxSpeed);
      }
      if (quick && !m.fast) p.emit('blitz');
      m.fast = quick;
      // Wer schnell gleitet, läuft nicht: Die Beine stehen wie auf einem Band
      const k = m.on ? smooth(6, 10, p.speed) : 0;
      p.mech.glide = k > 0.5;
      if (m.on || was) p.mech.belt = k ? { x: p.vel.x * k, z: p.vel.z * k } : null;   // sonst gehört das Band einer anderen Mechanik
    },
    // Der Laser endet an Banden und Pfosten, ein Schuss dagegen schiebt kräftig weg
    target(p, o, d, max) {
      let best = null;
      const at = (t, w, n) => {
        const y = o.y + d.y * t;
        if (t > 0.05 && t < (best?.t ?? max) && y < w.top + w.h && y > w.top) best = { t, box: { kind: 'bande' }, n };
      };
      for (const w of walls) {
        const ox = o.x - w.x0, os = -o.z - w.s0, ds = -d.z;
        if (w.len) {
          const ex = (w.x1 - w.x0) / w.len, es = (w.s1 - w.s0) / w.len, side = Math.sign(ox * es - os * ex) || 1, v = d.x * es - ds * ex;
          const t = (side * w.r - (ox * es - os * ex)) / v, u = (ox + d.x * t) * ex + (os + ds * t) * es;
          if (v * side < -1e-6 && u > 0 && u < w.len) at(t, w, { x: es * side, y: 0, z: ex * side });
        } else {
          const a = d.x * d.x + ds * ds, b = ox * d.x + os * ds, D = b * b - a * (ox * ox + os * os - w.r * w.r);
          if (a > 1e-6 && D > 0) { const t = (-b - Math.sqrt(D)) / a; at(t, w, { x: (ox + d.x * t) / w.r, y: 0, z: -(os + ds * t) / w.r }); }
        }
      }
      return best;
    },
    // Vorschau wie sonst, nur endet sie an Banden und Pfosten
    flight(p, v, from, max) {
      const f = Object.create(p, { parts: { value: p.parts.filter(m => m !== this) } }).flight(v, from, max);   // Rampen und Lasten rechnen mit
      for (let t = 0; t < f.t; t += 1 / 60) { const q = f.at(t); if (touch(q.x, q.y, -q.z)) return { at: f.at, t: Math.max(t, 0.02), land: false }; }
      return f;
    },
    on(e, d, fx) {
      if (e === 'eis') { fx.hiss(3200, 0.22, 0.13); fx.tone(1900, 0, 0.12, 0.03); }
      // Schub kratzt über das Eis und wirft Schnee, der Sprungschuss klingt nach oben
      if (e === 'schub') { fx.hiss(3000, 0.2, 0.3); spray = d; }
      if (e === 'hub') fx.sweep(260, 820, 0.16, 0.09, 'triangle');
      if (e === 'blitz') { fx.sweep(420, 1500, 0.4, 0.05, 'sine'); fx.punch(6); }
      if (e === 'wechte') { fx.hiss(600, 0.25, 0.4); fx.puff(14); }
      if (e === 'bande') { const k = Math.min(1, 0.35 + d.into / 14); fx.tone(d.post ? 120 : 165, 0, 0.16, 0.28 * k); fx.hiss(700, 0.12, 0.35 * k); fx.shake(0.12 * k); fx.puff(6); }
    },
    build: kit => draw(kit, { roofs, dry, blitz, walls, shots: () => { const d = spray; spray = null; return d; } }),
  };
}

// --- Grafik

const SNOW = 0xffffff, RED = 0xe23b32, BRICK = 0xa8553f, YELLOW = 0xffc22e;

// Kachelbare Textur: v(x, y) mit x, y in 0..1 liefert [r, g, b]
function tile(THREE, own, n, v) {
  const data = new Uint8Array(n * n * 4);
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const c = v(x / n, y / n); data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255; }
  const t = own(new THREE.DataTexture(data, n, n));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  return t;
}
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const mod = (a, n) => ((a % n) + n) % n;
function noise(x, y, n) {   // weiches Rauschen, wiederholt sich nach 1
  x *= n; y *= n;
  const i = Math.floor(x), j = Math.floor(y), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j), h = (a, b) => hash(mod(a, n), mod(b, n));
  return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g;
}
// Abstand zur nächsten Kante im Mosaik, dazu ein Zufallswert dieser Kante
function crack(x, y, n) {
  x *= n; y *= n;
  let a = 9, b = 9, ia = 0, ib = 0;
  const i = Math.floor(x), j = Math.floor(y);
  for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) {
    const u = mod(i + q, n), w = mod(j + r, n), d = Math.hypot(i + q + hash(u, w) - x, j + r + hash(w + 7, u) - y), id = u * 31 + w;
    if (d < a) { b = a; ib = ia; a = d; ia = id; } else if (d < b) { b = d; ib = id; }
  }
  return [(b - a) / n, hash(ia + ib, ia * ib)];
}

function draw({ THREE, stage, own, unit, mats, solid, level }, { roofs, dry, blitz, walls, shots }) {
  const city = stage.children.filter(o => o.isInstancedMesh);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), C = new THREE.Color(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const lambert = o => own(new THREE.MeshLambertMaterial(o)), paint = lambert({ color: 0xffffff });
  // Viele gleiche Formen [x, y, z, sx, sy, sz, Farbe, Drehung] in einem Zug
  const batch = (geo, mat, list, shade = true) => {
    if (!list.length) return null;
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach(([x, y, z, w, h, d, color = SNOW, turn = 0], i) => {
      im.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(UP, turn), S.set(w, h, d)));
      im.setColorAt(i, C.setHex(color));
    });
    im.castShadow = shade; im.receiveShadow = true; im.frustumCulled = false;
    stage.add(im);
    return im;
  };
  // Flache Rechtecke auf den Dächern, Textur in Weltmaß
  const sheet = (list, up, size, mat) => {
    const pos = [], uv = [], idx = [];
    for (const [x0, x1, s0, s1, top] of list) {
      const i = pos.length / 3;
      for (const [x, s] of [[x0, s0], [x1, s0], [x1, s1], [x0, s1]]) { pos.push(x, top + up, -s); uv.push(x / size, s / size); }
      idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    const g = own(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const o = new THREE.Mesh(g, mat);
    o.receiveShadow = true; o.frustumCulled = false; stage.add(o);
    return g;
  };

  // Eis: weißlich mit Rissen und Reif, spiegelt den Himmel und die tiefe Sonne
  const map = tile(THREE, own, 384, (x, y) => {
    const wx = x + 0.02 * (noise(x, y, 9) - 0.5), wy = y + 0.02 * (noise(y, x, 9) - 0.5), [d, id] = crack(wx, wy, 5), [e, ie] = crack(wx + 0.37, wy + 0.61, 11);
    const frost = noise(x, y, 6) * 0.6 + noise(x, y, 24) * 0.4;
    let k = 0.35 * smooth(0.45, 0.8, frost);
    if (id > 0.3) k = Math.max(k, 1 - smooth(0.0015, 0.007, d));
    if (ie > 0.72) k = Math.max(k, 0.65 * (1 - smooth(0.001, 0.004, e)));
    return [[176, 246], [205, 251], [228, 255]].map(([a, b]) => a + (b - a) * k);
  });
  const sky = level.sky, sun = { value: new THREE.Vector3(...sky.sun).normalize() };
  const ice = lambert({ map });
  ice.onBeforeCompile = sh => {
    sh.uniforms.sunDir = sun; sh.uniforms.air = { value: new THREE.Color(sky.rim) }; sh.uniforms.high = { value: new THREE.Color(sky.mid) }; sh.uniforms.gleam = { value: new THREE.Color(sky.light[0]) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIce;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvIce = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vIce; uniform vec3 sunDir, air, high, gleam;')
      .replace('#include <opaque_fragment>', `
        vec3 look = normalize(vIce - cameraPosition), back = vec3(look.x, -look.y, look.z);
        float wave = 0.035 * sin(vIce.x * 1.7 + sin(vIce.z * 0.6) * 2.0);
        float f = 0.12 + 0.7 * pow(1.0 - clamp(back.y, 0.0, 1.0), 4.0);
        outgoingLight = mix(outgoingLight, mix(air, high, smoothstep(0.05, 0.5, back.y)) * 1.05, f);
        float s = max(dot(normalize(back + vec3(wave, 0.0, 0.0)), sunDir), 0.0);
        outgoingLight += gleam * (0.55 * pow(s, 260.0) + 0.16 * pow(s, 18.0));
        #include <opaque_fragment>`);
  };
  sheet(roofs.map(b => [b.x0, b.x1, b.s0, b.s1, b.max.y]), 0.012, 9, ice);
  for (const b of roofs) {
    const h = b.max.y - b.min.y;
    solid(mats.roof, b.x, (b.max.y + b.min.y) / 2, -(b.s0 + b.s1) / 2, b.w, h, b.s1 - b.s0);
  }

  // Ränder: Schneewulst ringsum, nur die Absprungkante hinten bleibt frei und rot. Wo Dächer aneinanderstoßen, ist kein Rand
  const inside = (x, s, top) => roofs.some(b => Math.abs(b.max.y - top) < 0.01 && x > b.x0 && x < b.x1 && s > b.s0 && s < b.s1);
  const lumps = [], ledge = [], red = [], cones = [];
  let seed = 11;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const b of roofs) {
    const top = b.max.y, thin = b.w < 6, big = thin ? 0.3 : 0.62, step = thin ? 0.8 : 1.15;
    const edge = (ax, as, bx, bs, nx, ns) => {
      const len = Math.hypot(bx - ax, bs - as), n = Math.round(len / step), turn = nx ? 0 : Math.PI / 2;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, x = ax + (bx - ax) * u, s = as + (bs - as) * u;
        if (inside(x + nx * 0.3, s + ns * 0.3, top)) continue;
        ledge.push([x + nx * 0.06, top - 0.2, -s - ns * 0.06, 0.16, 0.42, len / n + 0.01, SNOW, turn]);
        if (ns > 0) red.push([x, top + 0.02, -s + 0.2, len / n, 0.02, 0.4, RED]);
        else {
          const r = big * (0.8 + rnd() * 0.45);
          lumps.push([x - nx * r * 0.25, top - 0.02, -s + ns * r * 0.25, r * 1.1, r * (0.5 + rnd() * 0.22), step * 0.78, SNOW, turn]);
        }
        if (ns < 0 || rnd() < 0.3) for (let j = 0; j < 2; j++) cones.push([x + nx * 0.1 + (ns ? rnd() - 0.5 : 0), top - 0.35, -s - ns * 0.1 + (nx ? rnd() - 0.5 : 0), 0.09, 0.4 + rnd() * 1.3, 0.09, 0xe4f3ff]);
      }
    };
    edge(b.x0, b.s0, b.x0, b.s1, -1, 0); edge(b.x1, b.s0, b.x1, b.s1, 1, 0); edge(b.x0, b.s0, b.x1, b.s0, 0, -1); edge(b.x0, b.s1, b.x1, b.s1, 0, 1);
  }
  const ball = own(new THREE.IcosahedronGeometry(1, 1)), snow = lambert({ color: 0xffffff, emissive: 0x2a3444 });
  batch(ball, snow, lumps, false); batch(unit, paint, ledge, false); batch(unit, paint, red, false);
  batch(own(new THREE.ConeGeometry(1, 1, 5, 1, true).rotateX(Math.PI).translate(0, -0.5, 0)), paint, cones, false);

  // Trockene Stellen: Kies, dunkel und warm, damit man sie auf dem hellen Eis sofort sieht
  const gravel = tile(THREE, own, 192, (x, y) => { const [d, id] = crack(x, y, 22), k = smooth(0, 0.014, d) * (0.62 + 0.38 * id); return [40 + 118 * k, 32 + 88 * k, 28 + 62 * k]; });
  sheet(dry.map(d => [d.x0, d.x1, d.s0, d.s1, d.top]), 0.024, 5, lambert({ map: gravel }));
  const stones = [], drift = [];
  for (const d of dry) {
    for (let i = 0; i < (d.x1 - d.x0) * (d.s1 - d.s0) * 0.5; i++) { const r = 0.05 + rnd() * 0.09; stones.push([d.x0 + rnd() * (d.x1 - d.x0), d.top + 0.03, -d.s0 - rnd() * (d.s1 - d.s0), r, r * 0.6, r, [0x9c7a5c, 0x6d5645, 0xb59a7d][i % 3], rnd() * 3]); }
    for (const s of [d.s0, d.s1]) for (let x = d.x0 + 0.4; x < d.x1; x += 0.9) drift.push([x, d.top - 0.02, -s, 0.7, 0.1, 0.3 + rnd() * 0.25]);
  }
  batch(ball, paint, stones, false); batch(ball, snow, drift, false);

  // Banden wie beim Eishockey: weiß, unten gelb, oben roter Handlauf, Pfeile zeigen, wohin sie lenken
  const bars = [], marks = [], caps = [];
  for (const w of walls) {
    if (!w.len) continue;
    const dx = w.x1 - w.x0, ds = w.s1 - w.s0, a = Math.atan2(-dx, ds), x = (w.x0 + w.x1) / 2, z = -(w.s0 + w.s1) / 2, y = w.top;
    bars.push([x, y + TALL / 2, z, 0.44, TALL, w.len, 0xf6f9fc, a], [x, y + 0.16, z, 0.52, 0.3, w.len, YELLOW, a], [x, y + TALL, z, 0.6, 0.16, w.len, RED, a]);
    for (let i = 0; i <= Math.round(w.len / 3); i++) { const u = i / Math.round(w.len / 3); bars.push([w.x0 + dx * u, y + TALL / 2, -w.s0 - ds * u, 0.5, TALL - 0.1, 0.1, 0xb9c6d4, a]); }
    for (const [px, ps] of [[w.x0, w.s0], [w.x1, w.s1]]) caps.push([px, y + TALL / 2 + 0.06, -ps, 0.4, TALL + 0.16, 0.4, RED]);
    if (Math.abs(dx) > 2) for (let i = 0; i < Math.round(w.len / 3); i++) {
      const u = (i + 0.5) / Math.round(w.len / 3);
      for (const k of [-1, 1]) marks.push({ x: w.x0 + dx * u, y: y + 0.72, z: -w.s0 - ds * u, a, k });
    }
  }
  batch(unit, paint, bars); batch(own(new THREE.CylinderGeometry(1, 1, 1, 12)), paint, caps);
  if (marks.length) {
    const v = []; for (const s of [-1, 1]) for (const [q, r] of [[-0.05, 0], [0.55, 0], [-0.6, 1], [-0.6, 1], [0.55, 0], [0, 1]]) v.push(0, r * s * 0.36, -q * 1.1);
    const g = own(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const im = new THREE.InstancedMesh(g, own(new THREE.MeshBasicMaterial({ color: RED, side: 2 })), marks.length);
    marks.forEach((m, i) => im.setMatrixAt(i, M.makeRotationY(m.a).setPosition(m.x + Math.cos(m.a) * m.k * 0.235, m.y, m.z - Math.sin(m.a) * m.k * 0.235)));
    im.frustumCulled = false; stage.add(im);
  }

  // Blitzeis: tief violett und blank, mit Rissen; schmale Winkel laufen in Fahrtrichtung mit
  const time = { value: 0 }, deep = tile(THREE, own, 256, (x, y) => {
    const [d, id] = crack(x, y, 6), k = id > 0.35 ? 0.6 * (1 - smooth(0.001, 0.008, d)) : 0, c = 0.25 * noise(x, y, 5);
    return [[38, 170], [24, 150], [92, 235]].map(([p, q]) => p + (q - p) * Math.max(k, c * 0.5));
  }), black = lambert({ map: deep });
  black.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { t: time, sunDir: sun, air: { value: new THREE.Color(sky.mid) }, gleam: { value: new THREE.Color(sky.light[0]) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIce; varying float vAcross; attribute float across;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvIce = (modelMatrix * vec4(transformed, 1.0)).xyz; vAcross = across;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vIce; varying float vAcross; uniform vec3 sunDir, air, gleam; uniform float t;')
      .replace('#include <opaque_fragment>', `
        vec3 look = normalize(vIce - cameraPosition), back = vec3(look.x, -look.y, look.z);
        outgoingLight = mix(outgoingLight, air, 0.06 + 0.5 * pow(1.0 - clamp(back.y, 0.0, 1.0), 5.0));
        float u = fract((vIce.z - abs(vAcross) * 1.6) / 7.0 + t * 1.6), w = fwidth(vIce.z) / 7.0;
        outgoingLight = mix(outgoingLight, vec3(0.80, 0.62, 1.0), 0.85 * smoothstep(0.0, w + 0.01, u) * (1.0 - smoothstep(0.09, 0.1 + w, u)) * (1.0 - smoothstep(0.62, 0.68, abs(vAcross))));
        outgoingLight += gleam * 0.35 * pow(max(dot(back, sunDir), 0.0), 160.0);
        #include <opaque_fragment>`);
  };
  if (blitz.length) {
    const g = sheet(blitz.map(d => [d.x0, d.x1, d.s0, d.s1, d.top]), 0.02, 6, black);
    g.setAttribute('across', new THREE.Float32BufferAttribute(blitz.flatMap(() => [-1, 1, 1, -1]), 1));
  }
  // Heller Rand, damit die Bahn auch in der Ferne vom Dach absticht
  batch(unit, paint, blitz.flatMap(d => [d.x0, d.x1].map(x => [x, d.top + 0.02, -(d.s0 + d.s1) / 2, 0.14, 0.03, d.s1 - d.s0, 0xc9a8ff])), false);

  // Schnee hinter den Banden der Bobbahn: eine Schräge bis zum Handlauf
  const heaps = walls.filter(w => w.heap);
  if (heaps.length) {
    const v = [];
    for (const w of heaps) {
      const l = Math.hypot(w.x1 - w.x0, w.s1 - w.s0), nx = Math.abs(w.s1 - w.s0) / l * w.heap, ns = -(w.x1 - w.x0) / l * Math.sign(w.s1 - w.s0) * w.heap;
      const n = Math.round(l / 1.4), at = (i, k, up) => [w.x0 + (w.x1 - w.x0) * i / n + nx * k, w.top + up, -(w.s0 + (w.s1 - w.s0) * i / n + ns * k)];
      const foot = i => HEAP * (0.9 + 0.2 * hash(i, w.i)), hill = i => TALL * (0.62 + 0.14 * hash(w.i, i));
      for (let i = 0; i < n; i++) for (const q of [[at(i, 0.2, TALL), at(i + 1, 0.2, TALL), at(i + 1, 0.8, hill(i + 1)), at(i, 0.8, hill(i))], [at(i, 0.8, hill(i)), at(i + 1, 0.8, hill(i + 1)), at(i + 1, foot(i + 1), 0.03), at(i, foot(i), 0.03)]])
        for (const j of w.heap > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) v.push(...q[j]);
    }
    const g = own(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
    const o = new THREE.Mesh(g, lambert({ color: 0xffffff, emissive: 0x2a3444, side: 2 })); o.receiveShadow = true; o.frustumCulled = false; stage.add(o);
  }

  // Die Stadt trägt Schnee: auf jedem Haus eine weiße Haube
  const hoods = [];
  for (const im of city) for (let i = 0; i < im.count; i++) {
    im.getMatrixAt(i, M); M.decompose(P, Q, S);
    hoods.push([P.x, P.y + S.y / 2 + 0.25, P.z, S.x + 0.5, 0.7, S.z + 0.5]);
  }
  batch(unit, snow, hoods, false);

  // Hindernisse: Schneemann, Eiskristall, Schornstein, alle mit Schneehaufen am Fuß
  const balls = [], shards = [], tubes = [], bits = [];
  walls.filter(w => !w.len).forEach((w, n) => {
    const x = w.x0, z = -w.s0, y = w.top, r = w.r;
    balls.push([x, y - 0.05, z, r * 1.25, 0.3, r * 1.25]);
    if (w.kind === 'mann') {
      balls.push([x, y + r * 0.75, z, r, r * 0.92, r], [x, y + r * 1.95, z, r * 0.7, r * 0.66, r * 0.7], [x, y + r * 2.8, z, r * 0.48, r * 0.48, r * 0.48]);
      tubes.push([x, y + r * 2.4, z, r * 0.56, r * 0.2, r * 0.56, RED], [x, y + r * 3.18, z, r * 0.6, 0.07, r * 0.6, 0x27303c], [x, y + r * 3.5, z, r * 0.38, r * 0.6, r * 0.38, 0x27303c], [x, y + r * 3.3, z, r * 0.4, r * 0.14, r * 0.4, RED]);
      for (const k of [-1, 1]) bits.push([x + k * r * 0.18, y + r * 2.92, z + r * 0.43, 0.09, 0.09, 0.09, 0x1c222b], [x + k * r * 0.95, y + r * 2.15, z, r * 0.8, 0.08, 0.08, 0x5d4030, k * 0.3]);
      for (const q of [1.55, 1.95, 2.3]) bits.push([x, y + r * q, z + r * (q < 1.7 ? 0.66 : 0.68), 0.12, 0.12, 0.1, 0x1c222b]);
      bits.push([x, y + r * 2.78, z + r * 0.62, 0.1, 0.1, r * 0.45, 0xff8a1f]);
    } else if (w.kind === 'schlot') {
      tubes.push([x, y + 1, z, r * 0.94, 2, r * 0.94, BRICK], [x, y + 1.98, z, r * 1.06, 0.3, r * 1.06, 0x7f3d2e], [x, y + 0.6, z, r * 0.96, 0.08, r * 0.96, 0xd9b6a4], [x, y + 1.25, z, r * 0.96, 0.08, r * 0.96, 0xd9b6a4]);
      balls.push([x, y + 2.13, z, r, 0.26, r]);
    } else for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + n, q = i ? r * 0.55 : 0, h = i ? 0.9 + hash(i, n) * 0.9 : 2.5;
      shards.push({ x: x + Math.cos(a) * q, y, z: z + Math.sin(a) * q, h, r: r * (i ? 0.4 : 0.55), tx: Math.sin(a) * (i ? 0.35 : 0.05), tz: -Math.cos(a) * (i ? 0.35 : 0.05) });
    }
  });
  batch(ball, snow, balls); batch(own(new THREE.CylinderGeometry(1, 1, 1, 10)), paint, tubes); batch(unit, paint, bits);
  if (shards.length) {
    const g = own(new THREE.CylinderGeometry(0.75, 1, 0.8, 6).translate(0, 0.4, 0)), tip = own(new THREE.ConeGeometry(0.75, 0.2, 6).translate(0, 0.9, 0));
    const m = lambert({ color: 0xb4c8f0, emissive: 0x2b3566, flatShading: true, transparent: true, opacity: 0.9 });
    for (const geo of [g, tip]) {
      const im = new THREE.InstancedMesh(geo, m, shards.length), e = new THREE.Euler();
      shards.forEach((q, i) => im.setMatrixAt(i, M.compose(P.set(q.x, q.y, q.z), Q.setFromEuler(e.set(q.tx, 0, q.tz)), S.set(q.r, q.h, q.r))));
      im.castShadow = true; im.frustumCulled = false; stage.add(im);
    }
  }

  // Schmale Stege: Fähnchen auf beiden Seiten, am Anfang große, damit man die Abzweigung früh sieht
  const poles = [], flags = [];
  for (const b of roofs) if (b.w < 6) for (let s = b.s0 + 0.5, i = 0; s < b.s1; s += 9, i++) for (const k of [-1, 1]) {
    const x = b.x + k * (b.w / 2 + 0.25), h = i ? 1.5 : 4.2, y = b.max.y, f = i ? 0.6 : 1.5;
    poles.push([x, y + h / 2 - 0.4, -s, 0.1, h + 0.8, 0.1, i % 2 ? 0xffffff : RED]);
    flags.push([x + k * f / 2, y + h - f * 0.35, -s, f, f * 0.66, 0.04, i % 2 ? YELLOW : RED]);
  }
  batch(unit, paint, poles); batch(unit, paint, flags);

  // Gleitspuren hinter beiden Füßen, werden schmaler und verschwinden
  const TRACK = 110, LIFE = 1.4, line = own(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5));
  const track = new THREE.InstancedMesh(line, own(new THREE.MeshBasicMaterial({ color: 0x6f93bd, transparent: true, opacity: 0.8, depthWrite: false })), TRACK * 2);
  track.frustumCulled = false; stage.add(track);
  const cuts = Array.from({ length: TRACK }, () => ({ t: 9, x: 0, y: 0, z: 0, len: 0, a: 0 })), last = { on: false, x: 0, z: 0 };
  let ti = 0;

  // Zielring an den Füßen, solange man auf dem Eis steht: Punkt im gelben Feld heißt Sprung, außerhalb Schub
  const R = 0.95, ring = new THREE.Group(), flat = (geo, color, opacity, y) => {
    const o = new THREE.Mesh(own(geo.rotateX(-Math.PI / 2)), own(new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, side: 2, fog: false })));
    o.position.y = y; o.renderOrder = 7 + y; ring.add(o); return o;
  };
  const bound = flat(new THREE.RingGeometry(R - 0.025, R + 0.025, 56), 0x1d3a66, 0.75, 0.04);
  const hop = flat(new THREE.CircleGeometry(R * EDGE, 40), YELLOW, 0.3, 0.045);
  flat(new THREE.RingGeometry(R * EDGE - 0.02, R * EDGE + 0.02, 40), 0xb06a00, 0.9, 0.05);
  const rim = flat(new THREE.CircleGeometry(0.135, 20), 0x14303b, 1, 0.055), dot = flat(new THREE.CircleGeometry(0.1, 20), 0x35f0ff, 1, 0.06);
  stage.add(ring);

  // Schub wirft einen flachen Fächer aus Schnee in Schussrichtung
  const CHIPS = 36, chips = Array.from({ length: CHIPS }, () => ({ t: 9, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 })), chip = new THREE.InstancedMesh(ball, snow, CHIPS);
  chip.frustumCulled = false; stage.add(chip);
  let ci = 0;

  // Leiser Schneefall rund um die Figur
  const FLAKES = 420, fp = new Float32Array(FLAKES * 3); for (let i = 0; i < fp.length; i++) fp[i] = rnd();
  const fg = own(new THREE.BufferGeometry()); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const fm = own(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { mid: { value: new THREE.Vector3() }, t: { value: 0 } },
    vertexShader: `uniform vec3 mid; uniform float t; varying float a; void main(){
      vec3 box = vec3(46., 26., 60.), q = position * box; q.y -= t * (1.6 + position.x); q.x += sin(t * .7 + position.z * 40.) * .8;
      vec3 c = mid + vec3(0., 4., -18.); q = c + mod(q - c, box) - box * .5;
      vec4 v = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(70. / -v.z, 1.5, 6.); a = smoothstep(3., 8., -v.z) * .75; }`,
    fragmentShader: 'varying float a; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(1., 1., 1., a * smoothstep(.5, .2, d)); }',
  }));
  const flakes = new THREE.Points(fg, fm); flakes.frustumCulled = false; stage.add(flakes);

  return (dt, now, p) => {
    time.value = now % 600;
    const e = p.mech.eis, shot = shots();
    ring.visible = !!e?.on && !p.path;
    if (ring.visible) {
      const inside = Math.hypot(e.ax, e.az) < EDGE;
      ring.position.set(p.pos.x, p.pos.y, p.pos.z); hop.material.opacity = inside ? 0.85 : 0.22; bound.material.color.setHex(e.fast ? 0xffffff : 0x1d3a66);
      for (const o of [rim, dot]) { o.position.x = e.ax * R; o.position.z = e.az * R; }
    }
    if (shot) for (let i = 0; i < 12; i++) {
      const a = Math.atan2(shot.z, shot.x) + (Math.random() - 0.5) * 0.9, q = 4 + Math.random() * 7;
      Object.assign(chips[ci++ % CHIPS], { t: 0, x: p.pos.x, y: p.pos.y + 0.1, z: p.pos.z, vx: Math.cos(a) * q + p.vel.x * 0.5, vy: 1 + Math.random() * 2.2, vz: Math.sin(a) * q + p.vel.z * 0.5 });
    }
    chips.forEach((c, i) => {
      c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.vy -= 9 * dt;
      const r = 0.13 * Math.max(0, 1 - c.t / 0.5);
      chip.setMatrixAt(i, M.compose(P.set(c.x, c.y, c.z), Q.identity(), S.set(r, r, r)));
    });
    chip.instanceMatrix.needsUpdate = true;
    fm.uniforms.t.value = now % 600; fm.uniforms.mid.value.set(p.pos.x, p.pos.y, p.pos.z);
    const { x, y, z } = p.pos, on = p.mech.eis?.on && p.speed > 2, d = Math.hypot(x - last.x, z - last.z);
    if (on && last.on && d < 4) {
      if (d > 0.25) { Object.assign(cuts[ti++ % TRACK], { t: 0, x: last.x, y: y + 0.03, z: last.z, len: d, a: Math.atan2(last.x - x, last.z - z) }); last.x = x; last.z = z; }
    } else { last.x = x; last.z = z; }
    if (d >= 4) for (const c of cuts) c.t = 9;   // Neustart
    last.on = on;
    cuts.forEach((c, i) => {
      c.t += dt;
      const w = 0.075 * Math.max(0, 1 - c.t / LIFE), r = 0.15;
      for (const k of [0, 1]) {
        const o = (k * 2 - 1) * r;
        track.setMatrixAt(i * 2 + k, M.compose(P.set(c.x + Math.cos(c.a) * o, c.y, c.z - Math.sin(c.a) * o), Q.setFromAxisAngle(UP, c.a), S.set(w, 1, w ? c.len + 0.03 : 0)));
      }
    });
    track.instanceMatrix.needsUpdate = true;
  };
}
