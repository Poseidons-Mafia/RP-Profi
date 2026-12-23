// Wind: Luftsäulen über Ventilatoren (fan) tragen nach oben, Röhren aus Luft (tube) schieben nach vorn,
// Seitenwind aus Ventilatoren in Hauswänden (gust) drückt quer zur Strecke.
// Nur für gerade Strecken, Welt z = -s. Der Wind nimmt nie Vorwärtstempo weg.
import { Math } from '../math.js';
import { CFG } from '../player.js';

export const WIND = {
  lift: 20, grip: 7,        // Steigtempo in der Säule, so zügig stellt es sich ein (1/s)
  carry: 18, sweep: 12,     // bis zu diesem Tempo nimmt die Säule auch in Flugrichtung mit, so kräftig
  soft: 7,                  // auf den letzten Metern unter dem oberen Ende lässt der Wind nach
  speed: 24, push: 20,      // Tempo der Röhre und Beschleunigung dorthin
  hold: 6, centre: 1.6,     // Röhre: so zügig folgt die Figur dem Verlauf, so stark zieht die Mitte
  lean: 5,                  // seitliches Lenken in der Röhre in m/s
  slack: 2.5,               // so viel weiter außen lässt ein Wind erst wieder los
  flare: 2.5, mouth: 12,    // Trichter am Eingang: so viel weiter, auf dieser Länge
  side: 16, gust: 24,       // Seitenwind: Tempo, bis zu dem er mitnimmt, und Beschleunigung dorthin
};
const COLOR = 0xd4ff3a;
const sq = v => v * v;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// fans: { s, x, y (Boden), r, top }, tubes: { r, path: [[s, x, y], ...] } mit wachsendem s,
// gusts: { s0, s1, y0, y1, x (Hauswand), dir (1 bläst nach rechts), reach, box (Haus, zeichnet der Wind) },
// freiwillig side, gust wie in WIND, float: so viel Schwerkraft bleibt, damit man darin segelt
export function wind({ fans = [], tubes = [], gusts = [] }) {
  // Verlauf der Röhre bei s: Mitte, Steigung je Meter und Radius. Weiche Kurve durch alle Punkte
  const along = ({ path, r }, s) => {
    let i = 0;
    while (i < path.length - 2 && s > path[i + 1][0]) i++;
    const a = path[i], b = path[i + 1], l = b[0] - a[0], u = clamp((s - a[0]) / l, 0, 1);
    const slope = (j, k) => { const p = path[Math.max(0, j - 1)], q = path[Math.min(path.length - 1, j + 1)]; return (q[k] - p[k]) / (q[0] - p[0]); };
    const mix = k => {
      const m0 = slope(i, k) * l, m1 = slope(i + 1, k) * l, d = b[k] - a[k], c3 = m0 + m1 - 2 * d, c2 = 3 * d - 2 * m0 - m1;
      return [a[k] + u * (m0 + u * (c2 + u * c3)), (m0 + u * (2 * c2 + 3 * u * c3)) / l];
    };
    const [x, dx] = mix(1), [y, dy] = mix(2);
    return { x, y, dx, dy, r: r + WIND.flare * sq(Math.max(0, 1 - (s - path[0][0]) / WIND.mouth)) };
  };
  const zones = [
    ...fans.map(f => ({ ...f, kind: 'fan', float: 0, s0: f.s - f.r, s1: f.s + f.r })),
    ...tubes.map(t => ({ ...t, kind: 'tube', float: 0, s0: t.path[0][0], s1: t.path.at(-1)[0] })),
    ...gusts.map(g => ({ side: WIND.side, gust: WIND.gust, float: 1, ...g, kind: 'gust' })),
  ].sort((a, b) => a.s0 - b.s0);
  // In welchem Wind steckt ein Punkt (Füße)? Nummer in zones oder -1
  // was: Wind im letzten Schritt, er hält noch ein Stück über seinen Rand hinaus fest
  const inside = (q, was = -1) => zones.findIndex((w, i) => {
    const s = -q.z, more = i === was ? WIND.slack : 0;
    if (s < w.s0 || s > w.s1) return false;
    if (w.kind === 'fan') return q.y > w.y - 0.1 && q.y < w.top && Math.hypot(s - w.s, q.x - w.x) < w.r;
    if (w.kind === 'gust') { const d = (q.x - w.x) * w.dir; return d > 0 && d < w.reach && q.y > w.y0 && q.y < w.y1; }
    const c = along(w, s);
    return Math.hypot(q.x - c.x, q.y + 0.9 - c.y) < c.r + more;
  });
  // Schwerkraft im Wind: Säule und Röhre tragen ganz, Seitenwind nur zum Teil
  const weight = i => (i < 0 ? 1 : zones[i].float) * CFG.gravity;
  // Ein Zeitschritt Wind auf die Geschwindigkeit v, side: seitliches Lenken -1..1
  const blow = (i, q, v, dt, side = 0) => {
    const w = zones[i];
    if (w.kind === 'gust') { const f = v.x * w.dir; if (f < w.side) v.x = w.dir * Math.min(w.side, f + w.gust * dt); return; }
    if (w.kind === 'fan') {
      v.y += (WIND.lift * clamp((w.top - q.y) / WIND.soft, 0, 1) - v.y) * Math.min(1, WIND.grip * dt);
      const h = Math.hypot(v.x, v.z), k = h > 1 && h < WIND.carry ? Math.min(WIND.carry, h + WIND.sweep * dt) / h : 1;
      v.x *= k; v.z *= k;
      return;
    }
    const c = along(w, -q.z), before = Math.hypot(v.x, v.z), k = Math.min(1, WIND.hold * dt);
    const f = Math.max(-v.z, 0);
    v.x += (c.dx * f + (c.x - q.x) * WIND.centre + side * WIND.lean - v.x) * k;
    v.y += (c.dy * f + (c.y - 0.9 - q.y) * WIND.centre - v.y) * k;
    // Lenkt nur um, macht nicht langsamer, und schiebt bis zum Tempo des Windes
    const to = Math.max(before, Math.min(WIND.speed, before + WIND.push * dt));
    v.z = -Math.sqrt(Math.max(0, to * to - v.x * v.x));
  };

  return {
    zones, inside, along,
    reset(p) { p.mech.wind = -1; },
    before(p, dt, inp) {
      const was = p.mech.wind, i = p.path ? -1 : inside(p.pos, was);
      p.mech.wind = i;
      if (i < 0) return;
      if (i !== was) p.emit('wind', zones[i].kind);
      if (p.grounded) {
        // Am Boden: Der Ventilator hebt ab, sobald die Berührung nachgeladen hat. Röhren und Seitenwind greifen erst in der Luft
        if (zones[i].kind !== 'fan' || p.cells < CFG.cells || !p.stand()) return;
        p.set('air'); p.coyote = 0; p.jumping = false; p.vel.y = Math.max(p.vel.y, 5);
      }
      if (p.state !== 'air') return;
      p.g = weight(i);
      // Im Seitenwind greift das Lenken kaum, dagegen hilft nur der Rückstoß
      if (zones[i].kind === 'gust') p.airLock = Math.max(p.airLock, 2 * dt);
      blow(i, p.pos, p.vel, dt, inp.x);
    },
    // Vorschau der Flugbahn mit Wind, sonst wie Player.flight
    flight(p, v0, from, max) {
      const DT = 1 / 60, v = { ...v0 }, q = { x: from.x, y: from.y + 0.02, z: from.z }, pts = [{ ...q }];
      let land = false, i = p.mech.wind;
      while ((pts.length - 1) * DT < max) {
        const o = { ...q };
        i = inside(q, i);
        v.y -= weight(i) * DT;
        if (i >= 0) blow(i, q, v, DT);
        for (const k of ['x', 'y', 'z']) q[k] += v[k] * DT;
        const box = p.hit(q.x, q.y, q.z);
        if (box) {
          land = v.y < 0 && o.y > box.max.y - 0.3;
          if (land) { const u = clamp((o.y - box.max.y) / Math.max(1e-6, o.y - q.y), 0, 1); for (const k of ['x', 'z']) q[k] = o[k] + (q[k] - o[k]) * u; q.y = box.max.y; pts.push({ ...q }); }
          break;
        }
        pts.push({ ...q });
      }
      const n = pts.length - 1;
      const at = t => {
        const i = clamp(Math.floor(t / DT), 0, Math.max(0, n - 1)), a = pts[i], b = pts[Math.min(n, i + 1)], u = t / DT - i;
        return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u };
      };
      return { at, t: Math.max(DT, n * DT), land };
    },
    on(e, kind, fx) {
      if (e === 'wind') fx.sweep(...{ fan: [210, 420], tube: [300, 520], gust: [380, 240] }[kind], 0.2, 0.05, 'sine');
    },

    build({ THREE, stage, own, mats, solid }) {
      const time = { value: 0 }, color = { value: new THREE.Color(COLOR) };
      // Hülle: am Umriss kräftig, in der Mitte fast klar. Streifen ziehen in Windrichtung (uv.y in Metern)
      const skin = own(new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: 2, uniforms: { time, color, len: { value: 1 } },
        vertexShader: `varying vec2 q; varying vec3 n, e; attribute float ends; varying float a; void main(){
          q = uv; a = ends; vec4 m = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; e = m.xyz; gl_Position = projectionMatrix * m; }`,
        fragmentShader: `varying vec2 q; varying vec3 n, e; varying float a; uniform float time; uniform vec3 color;
          float h(float v){ return fract(sin(v * 91.7) * 4375.5); }
          void main(){
            float rim = 1. - abs(dot(normalize(n), normalize(e)));
            float s = 0.;
            for (int i = 0; i < 2; i++) {
              float c = q.x * (22. + float(i) * 13.), id = floor(c), r = h(id + float(i) * 40.);
              float f = fract((q.y - time * (17. + 9. * r)) / (16. + 10. * r) + r * 7.);
              s += smoothstep(.5, .1, abs(fract(c) - .5)) * smoothstep(.55, .95, f) * smoothstep(1., .97, f);
            }
            float near = smoothstep(5., 14., length(e));
            gl_FragColor = vec4(color, (.05 + .5 * pow(rim, 4.) + s * .5) * a * near);
            #include <colorspace_fragment>
          }`,
      }));
      const glow = own(new THREE.MeshBasicMaterial({ color: COLOR, fog: false }));
      const hoops = own(new THREE.MeshBasicMaterial({ color: COLOR, transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
      const dark = own(new THREE.MeshLambertMaterial({ color: 0x2b3a3a })), steel = own(new THREE.MeshLambertMaterial({ color: 0x8b9c94, side: 2 }));
      const dashes = own(new THREE.MeshBasicMaterial({ color: 0xf6ffd0, transparent: true, opacity: 0.8, depthWrite: false, fog: false }));
      const flat = own(new THREE.TorusGeometry(1, 0.012, 6, 56)), dash = own(new THREE.BoxGeometry(1, 1, 1));
      const add = (geo, mat, x, y, z, parent = stage) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
      const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), D = new THREE.Vector3();
      const live = [];

      // Schlauch aus Ringen: at(u) mit u in Metern liefert Mitte c, Achse d, Radius r und Deckkraft a
      const hose = (len, at) => {
        const RAD = 40, n = Math.ceil(len / 1.5), pos = [], nor = [], uv = [], ends = [], idx = [];
        for (let i = 0; i <= n; i++) {
          const u = len * i / n, { c, a, r, X, Y } = at(u);
          for (let j = 0; j <= RAD; j++) {
            const w = j / RAD * Math.PI * 2, cx = Math.cos(w), cy = Math.sin(w), o = k => X[k] * cx + Y[k] * cy;
            nor.push(o('x'), o('y'), o('z')); pos.push(c.x + o('x') * r, c.y + o('y') * r, c.z + o('z') * r);
            uv.push(j / RAD, u); ends.push(a);
            if (i && j) { const b = i * (RAD + 1) + j, t = b - RAD - 1; idx.push(t - 1, t, b, t - 1, b, b - 1); }
          }
        }
        const g = own(new THREE.BufferGeometry());
        for (const [k, v, m] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['ends', ends, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, m));
        g.setIndex(idx);
        const mesh = add(g, skin, 0, 0, 0);
        mesh.renderOrder = 2;
      };
      // Reifen und Striche wandern mit dem Wind durch den Schlauch
      const flow = (len, at, gap, speed) => {
        const n = Math.max(2, Math.round(len / gap)), m = Math.round(len * 0.9);
        const rings = new THREE.InstancedMesh(flat, hoops, n), lines = new THREE.InstancedMesh(dash, dashes, m);
        for (const o of [rings, lines]) { o.frustumCulled = false; o.renderOrder = 3; stage.add(o); }
        live.push(now => {
          for (let i = 0; i < n; i++) {
            const u = (now * speed + i * len / n) % len, { c, d, r, a } = at(u), k = r * (0.2 + 0.8 * Math.sqrt(a));
            Q.setFromUnitVectors(Z, D.set(d.x, d.y, d.z));
            rings.setMatrixAt(i, M.compose(P.set(c.x, c.y, c.z), Q, S.set(k, k, k * a)));
          }
          for (let i = 0; i < m; i++) {
            const h = Math.sin(i * 127.1) * 43758.5, z = h - Math.floor(h), v = speed * (0.8 + 0.5 * z);
            const u = (now * v + i * 7.3) % len, { c, d, r, a, X, Y } = at(u), w = i * 2.4 + now * 0.5, k = r * (0.45 + 0.5 * z), cx = Math.cos(w) * k, cy = Math.sin(w) * k;
            Q.setFromUnitVectors(Z, D.set(d.x, d.y, d.z));
            lines.setMatrixAt(i, M.compose(P.set(c.x + X.x * cx + Y.x * cy, c.y + X.y * cx + Y.y * cy, c.z + X.z * cx + Y.z * cy), Q, S.set(0.05, 0.05, 2.4 * a + 0.01)));
          }
          rings.instanceMatrix.needsUpdate = lines.instanceMatrix.needsUpdate = true;
        });
      };

      // Ventilator, bläst nach oben: Kragen, dunkler Schacht, Rotorblätter
      const turbine = (r, x, y, z) => {
        const g = new THREE.Group(), rotor = new THREE.Group();
        g.position.set(x, y, z); stage.add(g);
        add(own(new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2)), dark, 0, 0.03, 0, g);
        add(own(new THREE.TorusGeometry(r, 0.24, 8, 48).rotateX(Math.PI / 2)), dark, 0, 0.06, 0, g).receiveShadow = true;
        add(own(new THREE.TorusGeometry(r - 0.3, 0.09, 6, 48).rotateX(Math.PI / 2)), glow, 0, 0.16, 0, g);
        rotor.position.y = 0.2; g.add(rotor);
        const blade = own(new THREE.BoxGeometry(r * 0.8, 0.05, r * 0.34).rotateX(0.16).translate(r * 0.5, 0, 0)), tip = own(new THREE.BoxGeometry(r * 0.1, 0.06, r * 0.34).rotateX(0.16).translate(r * 0.86, 0, 0));
        for (let i = 0; i < 5; i++) for (const [geo, m] of [[blade, steel], [tip, glow]]) add(geo, m, 0, 0, 0, rotor).rotation.y = i * Math.PI * 0.4;
        add(own(new THREE.CylinderGeometry(r * 0.16, r * 0.2, 0.34, 20)), dark, 0, 0.26, 0, g);
        live.push(now => { rotor.rotation.y = now * 5; });
        return g;
      };
      for (const w of fans) {
        const len = w.top - w.y + 2, X = { x: 1, y: 0, z: 0 }, Y = { x: 0, y: 0, z: 1 }, d = { x: 0, y: 1, z: 0 };
        const at = u => ({ c: { x: w.x, y: w.y + u, z: -w.s }, d, X, Y, r: w.r, a: clamp((len - u) / 9, 0, 1) * clamp(u / 1.5, 0, 1) });
        hose(len, at); flow(len, at, 7, 13);
        turbine(w.r, w.x, w.y, -w.s);
      }
      // Seitenwind: Haus mit liegenden Ventilatoren, davor fliegen Streifen quer über die Schlucht
      for (const w of gusts) {
        const { min, max } = w.box, mid = k => (min[k] + max[k]) / 2, size = k => max[k] - min[k];
        solid(mats.roof, mid('x'), mid('y'), mid('z'), size('x'), size('y'), size('z'));
        solid(mats.trim, mid('x'), max.y - 0.25, mid('z'), size('x') + 0.24, 0.42, size('z') + 0.24);
        const len = w.s1 - w.s0, tall = w.y1 - w.y0, n = Math.max(1, Math.round(len / tall)), r = Math.min(len / n, tall) / 2 - 0.4;
        const d = { x: w.dir, y: 0, z: 0 }, X = { x: 0, y: 0, z: 1 }, Y = { x: 0, y: 1, z: 0 };
        for (let i = 0; i < n; i++) {
          const y = (w.y0 + w.y1) / 2, z = -w.s0 - len * (i + 0.5) / n;
          const at = u => ({ c: { x: w.x + w.dir * u, y, z }, d, X, Y, r, a: clamp((w.reach - u) / 9, 0, 1) * clamp(u / 1.5, 0, 1) });
          hose(w.reach, u => { const o = at(u); return { ...o, a: o.a * 0.65 }; }); flow(w.reach, at, 9, 26);
          turbine(r, w.x, y, z).rotation.z = -w.dir * Math.PI / 2;
        }
      }
      for (const t of tubes) {
        const s0 = t.path[0][0], len = t.path.at(-1)[0] - s0;
        const at = u => {
          const c = along(t, s0 + u), l = Math.hypot(c.dx, c.dy, 1), h = Math.hypot(1, c.dx);
          const d = { x: c.dx / l, y: c.dy / l, z: -1 / l }, X = { x: 1 / h, y: 0, z: c.dx / h };
          return { c: { x: c.x, y: c.y, z: -s0 - u }, d, X, Y: { x: X.y * d.z - X.z * d.y, y: X.z * d.x - X.x * d.z, z: X.x * d.y - X.y * d.x }, r: c.r, a: clamp((len - u) / 9, 0, 1) };
        };
        hose(len, at); flow(len, at, 8, 22);
        // Eingang: Turbinenring auf einem Mast
        const o = at(0), r = o.r + 0.35, mouth = new THREE.Group();
        mouth.position.set(o.c.x, o.c.y, o.c.z); stage.add(mouth);
        add(own(new THREE.CylinderGeometry(r + 0.45, r + 0.2, 1.6, 40, 1, true).rotateX(Math.PI / 2)), steel, 0, 0, 0, mouth);
        add(own(new THREE.TorusGeometry(r, 0.28, 8, 56)), glow, 0, 0, 0.8, mouth);
        add(own(new THREE.TorusGeometry(r + 0.1, 0.3, 8, 56)), dark, 0, 0, -0.8, mouth);
        add(own(new THREE.CylinderGeometry(0.7, 1.3, 70, 12)), dark, 0, -r - 35, 0, mouth);
      }
      return (dt, now) => { time.value = now % 1000; for (const f of live) f(now); };
    },
  };
}
