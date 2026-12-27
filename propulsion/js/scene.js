// Himmel, Stadt und Parcours. Alles aus Boxen, Fenster kommen aus dem Shader.
import * as THREE from '../lib/three.module.min.js';
import { isFloor } from './level.js';
import { onCurve, curveLength, rayCurve } from './course.js';
import { RING, CATCH } from './goal.js';
import { GLOW } from './runner.js';
import { toWorld } from './tilt.js';

// Tageszeiten: low/rim/mid/top = Himmel vom Horizont bis oben, night 0..1 = beleuchtete Fenster und Sterne
const SKIES = {
  abend: { low: 0xffb370, rim: 0xfacc9e, mid: 0x5cadbf, top: 0x216b94, disc: 0xfff2c7, glow: 0x593310, sun: [-0.42, 0.2, -0.88], fog: 0xffd9b0,
    hemi: [0xbfe6ee, 0xe8a583, 2], light: [0xfff0d2, 2.6], cloud: 0xffefd9, city: [0xf1dcc0, 0xe8a987, 0x8fb9ba], night: 0 },
  morgen: { low: 0xffb9b0, rim: 0xffd8cf, mid: 0xa9b8e6, top: 0x5a78c4, disc: 0xffffff, glow: 0x4a2a30, sun: [0.5, 0.16, -0.85], fog: 0xf7cfd0,
    hemi: [0xdcd8ff, 0xe8a5a0, 2], light: [0xffe2d6, 2.4], cloud: 0xfff0f2, city: [0xf3dcdc, 0xd99aa4, 0x9aa9d4], night: 0 },
  mittag: { low: 0xe4f6fb, rim: 0xc9ecf7, mid: 0x5fb9e8, top: 0x1f74c4, disc: 0xffffff, glow: 0x2a2a20, sun: [-0.3, 0.55, -0.78], fog: 0xd3edf5,
    hemi: [0xd8f2ff, 0xd8c9a8, 2.2], light: [0xffffff, 2.8], cloud: 0xffffff, city: [0xf6efe0, 0xe9bd8c, 0x8cc3c9], night: 0 },
  nacht: { low: 0x5b4a8c, rim: 0x3d3a78, mid: 0x1a2150, top: 0x080c26, disc: 0xeef2ff, glow: 0x20204a, sun: [0.38, 0.34, -0.86], fog: 0x37346c,
    hemi: [0x8a9ae6, 0x5a4a86, 1.7], light: [0xb9c8ff, 1.7], cloud: 0x4a4a86, city: [0x6a6a9c, 0x5a4f80, 0x3f5a80], night: 1 },
  daemmerung: { low: 0xff7a5c, rim: 0xf08a86, mid: 0x7a5aa8, top: 0x2a2a68, disc: 0xffe0a8, glow: 0x6a2a18, sun: [-0.2, 0.12, -0.97], fog: 0xd98a92,
    hemi: [0xc9b2f0, 0xd9808a, 1.9], light: [0xffc9a0, 2.4], cloud: 0xffb0a0, city: [0xe0b4b8, 0xb87a96, 0x7a7ab0], night: 0.55 },
};
const night = { value: 0 };    // geteilt von allen Fassaden

function facade(color) {
  const m = new THREE.MeshLambertMaterial({ color });
  m.onBeforeCompile = sh => {
    sh.uniforms.night = night;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 w4 = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          w4 = instanceMatrix * w4;
        #endif
        vW = (modelMatrix * w4).xyz; vN = normal;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vN; uniform float night; vec3 lamp = vec3(0.0);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += lamp;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (abs(vN.y) < 0.5) {
          vec2 q = vec2(abs(vN.x) > 0.5 ? vW.z : vW.x, vW.y) / vec2(2.6, 3.2);
          vec2 f = fract(q), id = floor(q);
          float r = fract(sin(dot(id, vec2(12.9, 78.2))) * 43758.5);
          float win = step(0.28, f.x) * step(f.x, 0.72) * step(0.3, f.y) * step(f.y, 0.78);
          float far = clamp(length(vW - cameraPosition) / 120.0, 0.0, 1.0);
          vec3 glass = mix(vec3(0.16, 0.30, 0.40), vec3(0.95, 0.62, 0.36), step(0.78 - 0.25 * night, r));
          lamp = vec3(1.0, 0.62, 0.28) * step(0.78 - 0.25 * night, r) * win * night * 0.85;
          diffuseColor.rgb = mix(diffuseColor.rgb, glass, win * (1.0 - 0.6 * far));
        }`);
  };
  return m;
}

// Gekurvte Wand: Streifen aus Querschnitten entlang der Wand. band: Ausschnitt [unten, oben, Abstand vor der Innenfläche, von, bis]
function curveWall(b, band) {
  const c = b.curve, len = curveLength(c), n = Math.ceil(len / 0.8), pos = [], idx = [];
  const [lo, hi, off, u0 = -c.lead, u1 = u0 + len] = band ?? [b.min.y, b.max.y, 0], back = band ? 0 : -c.depth;
  const quad = (...p) => { const i = pos.length / 3; pos.push(...p.flat()); idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  const at = (u, d, y) => { const p = onCurve(c, u, d); return [p.x, y, p.z]; };
  const face = (a, z, d, flip) => { const q = [at(a, d, lo), at(z, d, lo), at(z, d, hi), at(a, d, hi)]; quad(...((c.dir > 0) !== flip ? q : q.reverse())); };
  for (let i = 0; i < n; i++) {
    const a = u0 + (u1 - u0) * i / n, z = u0 + (u1 - u0) * (i + 1) / n;
    face(a, z, off, false);
    if (band) continue;
    face(a, z, back, true);
    const q = [at(a, 0, hi), at(z, 0, hi), at(z, back, hi), at(a, back, hi)];
    quad(...(c.dir > 0 ? q : q.reverse()));
  }
  if (!band) for (const [u, end] of [[-c.lead, false], [-c.lead + len, true]]) {
    const q = [at(u, 0, lo), at(u, 0, hi), at(u, back, hi), at(u, back, lo)];
    quad(...((c.dir > 0) !== end ? q : q.reverse()));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// Rautenmarken auf den Leuchtflächen gebogener Wände, dasselbe Zeichen wie auf geraden: drei ineinander, nebeneinander über die Länge
function curveMarks(b, [u0, u1, y0, y1]) {
  const c = b.curve, len = u1 - u0, h = y1 - y0, n = Math.max(1, Math.round(len / h)), r = Math.min(h, len / n) * 0.42, pos = [], idx = [], N = 5;
  const at = (u, y) => { const p = onCurve(c, u, 0.08); pos.push(p.x, y, p.z); };
  for (let i = 0; i < n; i++) for (const q of [0.35, 0.68, 1]) for (let k = 0; k < 4; k++) {
    // Eine Kante der Raute, unterteilt, damit sie der Biegung folgt
    const [ax, ay] = [[1, 0], [0, 1], [-1, 0], [0, -1]][k], [bx, by] = [[0, 1], [-1, 0], [0, -1], [1, 0]][k], u = u0 + len * (i + 0.5) / n, y = (y0 + y1) / 2;
    for (let j = 0; j <= N; j++) {
      const e = j / N, du = ax + (bx - ax) * e, dy = ay + (by - ay) * e, l = pos.length / 3;
      at(u + du * r * q, y + dy * r * q); at(u + du * r * q * 0.82, y + dy * r * q * 0.82);
      if (j < N) idx.push(...(c.dir > 0 ? [l, l + 2, l + 1, l + 1, l + 2, l + 3] : [l, l + 1, l + 2, l + 1, l + 3, l + 2]));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
}
// Pfeile auf der Innenfläche zeigen, wohin die Kurve führt
function curveArrows(b) {
  const c = b.curve, len = curveLength(c), n = Math.max(2, Math.round(len / 4)), h = Math.min(1.1, (b.max.y - b.min.y) / 5), y = (b.min.y + b.max.y) / 2, pos = [], idx = [];
  for (let i = 0; i < n; i++) {
    const u = -c.lead + len * (i + 0.5) / n;
    for (const s of [-1, 1]) {
      const k = pos.length / 3;
      for (const [du, dy] of [[-0.9, s * h], [-0.3, s * h], [0.6, 0], [0, 0]]) { const p = onCurve(c, u + du, 0.03); pos.push(p.x, y + dy, p.z); }
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
}

export function buildScene() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0, 45, 230);

  const tone = {};
  for (const k of ['low', 'rim', 'mid', 'top', 'disc', 'glow']) tone[k] = { value: new THREE.Color() };
  tone.sun = { value: new THREE.Vector3() }; tone.night = night;
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(400, 24, 12),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: tone,
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 low, rim, mid, top, disc, glow, sun; uniform float night; void main(){
        vec3 n = normalize(d); float h = n.y;
        vec3 c = mix(low, rim, smoothstep(-.1,.08,h));
        c = mix(c, mid, smoothstep(.04,.42,h));
        c = mix(c, top, smoothstep(.4,1.,h));
        vec3 q = n * 90., g = floor(q);
        float r = fract(sin(dot(g, vec3(12.9,78.2,37.7))) * 43758.5);
        c += night * step(.985, r) * smoothstep(.35,.1,length(fract(q) - .5)) * smoothstep(.05,.4,h);
        float s = dot(n, sun);
        c = mix(c, disc, smoothstep(.9955,.9965,s));
        c += glow * pow(max(s,0.), 14.);
        gl_FragColor = vec4(c,1.); }`,
    }));
  sky.renderOrder = -1;
  scene.add(sky);

  const hemi = new THREE.HemisphereLight();
  scene.add(hemi);
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 110 });
  sun.shadow.normalBias = 0.05; sun.shadow.bias = -0.0006;
  scene.add(sun, sun.target);

  // Parcours: alles, was zum Level gehört, liegt in stage und wird beim Wechsel ausgetauscht
  let stage = new THREE.Group();
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const mats = {
    roof: facade(0xf6ecdc),
    move: new THREE.MeshLambertMaterial({ color: 0xee4b36 }),
    prop: new THREE.MeshLambertMaterial({ color: 0x9fc3c4 }),
    trim: new THREE.MeshLambertMaterial({ color: 0xffffff }),
    deck: new THREE.MeshLambertMaterial({ color: 0xe9c9a4 }),
  };
  mats.steel = new THREE.MeshLambertMaterial({ color: 0x3a4656 });
  mats.pad = new THREE.MeshBasicMaterial({ color: 0x12b9cc });
  const padRing = new THREE.MeshBasicMaterial({ color: 0xd8fdff, transparent: true });
  const solid = (m, x, y, z, w, h, d, cast = true) => {
    const o = new THREE.Mesh(unit, m);
    o.position.set(x, y, z); o.scale.set(w, h, d);
    o.castShadow = cast; o.receiveShadow = true;
    o.matrixAutoUpdate = false; o.updateMatrix();
    stage.add(o);
    return o;
  };
  const padMark = new THREE.RingGeometry(0.8, 0.98, 4, 1, Math.PI / 4), arrow = new THREE.MeshBasicMaterial({ color: 0xffe3c2, side: 2 });
  let screens = [], bends = [], live = [], slings = [];   // slings: Schleuderwände, die vor der Kamera durchsichtig werden
  // Tafeln, unter denen man durchrutscht; Formen, die beim Levelwechsel weg müssen; bewegte Teile
  // Für Mechaniken: own merkt sich Geometrien und Materialien, die mit dem Level verschwinden
  const own = o => { bends.push(o); return o; };
  // Verbrauchte blaue Flächen sind grau. key: ihre Nummer in player.mech.blau, off: Material danach, sonst nach dem bisherigen gewählt
  const padOff = new THREE.MeshBasicMaterial({ color: 0x5d6770 }), ringOff = new THREE.MeshBasicMaterial({ color: 0x89939b, side: 2 });
  let blues = [];
  const spent = (key, meshes, off) => { blues.push({ key: `${key}`, used: false, list: meshes.map(o => [o, o.material, off ?? (o.material === mats.pad ? padOff : ringOff)]) }); };
  const buildCourse = boxes => { for (const b of boxes) {
    if (b.hidden) continue;   // zeichnet die Mechanik selbst
    if (b.curve) {
      const o = new THREE.Mesh(curveWall(b), mats.move);
      o.castShadow = o.receiveShadow = true;
      const patches = b.curve.glow.map(([u0, u1, y0, y1]) => [new THREE.Mesh(curveWall(b, [y0, y1, 0.04, u0, u1]), padRing), new THREE.Mesh(curveWall(b, [y0 + 0.15, y1 - 0.15, 0.06, u0 + 0.15, u1 - 0.15]), mats.pad), new THREE.Mesh(curveMarks(b, [u0, u1, y0, y1]), padRing)]);
      const parts = [...patches.flat(), o, new THREE.Mesh(curveWall(b, [b.max.y - 0.5, b.max.y, 0.02]), mats.trim), new THREE.Mesh(curveArrows(b), arrow)];
      bends.push(...parts.map(p => p.geometry)); stage.add(...parts);
      if (b.sling) {
        // Eigene Materialien, damit nur diese eine Wand verblasst. Zuerst gezeichnet, sonst verdeckt sie Laser und Effekte
        const mine = new Map();
        for (const p of parts) {
          if (!mine.has(p.material)) mine.set(p.material, Object.assign(p.material.clone(), { transparent: true }));
          p.material = mine.get(p.material); p.renderOrder = -0.5;
        }
        for (const m of [padOff, ringOff]) mine.set(m, Object.assign(m.clone(), { transparent: true }));
        patches.forEach((ms, i) => { spent(`${b.blau}.${i}`, ms.slice(0, 1), mine.get(ringOff)); spent(`${b.blau}.${i}`, ms.slice(1, 2), mine.get(padOff)); spent(`${b.blau}.${i}`, ms.slice(2), mine.get(ringOff)); });
        slings.push({ b, ms: [...mine.values()], fade: 1 });
      } else patches.forEach((ms, i) => spent(`${b.blau}.${i}`, ms));
      continue;
    }
    const w = b.max.x - b.min.x, h = b.max.y - b.min.y, d = b.max.z - b.min.z;
    const x = (b.min.x + b.max.x) / 2, y = (b.min.y + b.max.y) / 2, z = (b.min.z + b.max.z) / 2;
    if (b.side) {
      // Leuchtfläche an der Wand: gleiche Farbe und Zeichen wie die Platten am Boden, heller Rahmen steht etwas vor
      const alongX = !!Math.round(b.n.z), len = alongX ? w : d, turn = Math.atan2(b.n.x, b.n.z);
      const lit = [], box = (m, off, dy, l, hh, t) => solid(m, x + b.n.x * off, y + dy, z + b.n.z * off, alongX ? l : t, hh, alongX ? t : l, m === mats.steel);
      box(mats.steel, -0.04, 0, len, h, 0.32);
      lit.push(box(mats.pad, 0.15, 0, len - 0.3, h - 0.3, 0.1));
      for (const k of [-1, 1]) {
        lit.push(box(padRing, 0.2, k * (h / 2 - 0.08), len, 0.16, 0.28));
        const e = k * (len / 2 - 0.08);
        lit.push(solid(padRing, x + b.n.x * 0.2 + (alongX ? e : 0), y, z + b.n.z * 0.2 + (alongX ? 0 : e), alongX ? 0.16 : 0.28, h, alongX ? 0.28 : 0.16, false));
      }
      const n = Math.max(1, Math.round(len / h)), r = Math.min(h, len / n) * 0.42;
      for (let i = 0; i < n; i++) for (const q of [0.35, 0.68, 1]) {
        const o = new THREE.Mesh(padMark, padRing), e = len * ((i + 0.5) / n - 0.5);
        o.rotation.y = turn; o.scale.setScalar(r * q);
        o.position.set(x + b.n.x * 0.22 + (alongX ? e : 0), y, z + b.n.z * 0.22 + (alongX ? 0 : e));
        stage.add(o); lit.push(o);
      }
      spent(b.blau, lit);
      continue;
    }
    if (b.kind === 'pad') {
      // Verstärkerplatte: schwebt, leuchtet, pulsiert
      solid(mats.steel, x, y - 0.1, z, w, h - 0.2, d);
      const lit = [solid(mats.pad, x, b.max.y - 0.09, z, w - 0.3, 0.16, d - 0.3, false)];
      for (let i = 0; i < 3; i++) {
        const o = new THREE.Mesh(padMark, padRing);
        o.rotation.x = -Math.PI / 2; o.position.set(x, b.max.y + 0.03, z);
        o.scale.setScalar(1 + i * 1.1);
        stage.add(o); lit.push(o);
      }
      spent(b.blau, lit);
      continue;
    }
    if (b.kind === 'move' && h > 20) {
      solid(mats.roof, x, y, z, w, h, d);
      solid(mats.move, x, b.max.y - 0.2, z, w + 0.12, 0.42, d + 0.12);
      continue;
    }
    if (b.see) {
      const m = mats.move.clone();
      m.transparent = true; m.depthWrite = false;
      screens.push({ m, z });
      solid(m, x, y, z, w, h, d);
      continue;
    }
    solid(mats[b.kind], x, y, z, w, h, d);
    if (b.kind === 'roof') {
      solid(mats.deck, x, b.max.y + 0.004, z, w - 0.8, 0.012, d - 0.8, false);
      solid(mats.trim, x, b.max.y - 0.25, z, w + 0.24, 0.42, d + 0.24);
      // Rote Absprungkante
      solid(mats.move, x, b.max.y + 0.008, b.min.z + 0.2, w, 0.02, 0.4, false);
    }
    if (b.kind === 'prop') solid(mats.trim, x, b.max.y - 0.06, z, w + 0.12, 0.12, d + 0.12);
  } };

  // Stadt um die Strecke herum: ein einziger Draw Call je Fassadenfarbe
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const M4 = new THREE.Matrix4(), walls = [0, 1, 2].map(() => facade(0xffffff));
  const buildCity = ({ boxes, course, goal, clear }) => {
    seed = 7;
    const floors = boxes.filter(isFloor).map(b => ({ ...b, max: { ...b.max, y: b.top } })), towers = [[], [], []];
    // Neben Wänden und Leuchtflächen an der Seite soll kein Haus in die Bahn ragen
    for (const b of boxes) if (b.side || b.sling || (b.kind === 'move' && b.w < 1)) floors.push({ min: b.min, max: { ...b.max, y: floors.find(f => f.s1 > b.s0)?.max.y ?? floors.at(-1).max.y }, s1: -1 });
    // Auch Kurven und der Schlussflug bis hinter den Ring bleiben frei
    const last = floors.filter(b => b.s1 > 0).at(-1);
    for (let s = 0; s < goal.s + 14; s += 8) {
      if (s < last.s1 && !course.part(s).arc) continue;
      const p = course.place(s), y = floors.find(b => b.s1 > s)?.max.y ?? last.max.y;
      floors.push({ min: { x: p.x - 5, z: p.z - 5 }, max: { x: p.x + 5, y, z: p.z + 5 }, s1: -1 });
    }
    // clear: [x0, x1], seitliche Grenzen eines Streifens, der über die ganze Strecke frei bleibt (für bewegte Teile zwischen den Dächern)
    if (clear) floors.push({ min: { x: clear[0], z: -goal.s }, max: { x: clear[1], y: 0, z: 0 }, s1: -1 });
    const lo = k => Math.min(...floors.map(b => b.min[k])), hi = k => Math.max(...floors.map(b => b.max[k]));
    const DX = 17, DZ = 14, x0 = Math.floor((lo('x') - 125) / DX), x1 = Math.ceil((hi('x') + 125) / DX), z0 = Math.floor((lo('z') - 170) / DZ), z1 = Math.ceil((hi('z') + 90) / DZ);
    for (let gz = z1; gz >= z0; gz--) for (let gx = x0; gx <= x1; gx++) {
      const w = 10 + rnd() * 5, d = 9 + rnd() * 4, x = gx * DX + (rnd() - 0.5) * 2, z = gz * DZ, tint = Math.floor(rnd() * 3), a = rnd();
      // Abstand zur Strecke, daneben stehen nur niedrige Häuser; hoch gelegene Strecken heben die Stadt mit an
      let near = Infinity, base = Infinity;
      for (const b of floors) {
        const gap = Math.hypot(Math.max(b.min.x - x, 0, x - b.max.x), Math.max(b.min.z - z, 0, z - b.max.z));
        near = Math.min(near, gap);
        if (gap < 60) base = Math.min(base, b.max.y);
      }
      // auch in den Lücken zwischen den Dächern frei bleiben
      if (near < 15) continue;
      const lift = Math.max(0, (base < Infinity ? base : 0) - 12) * 0.7;
      const top = lift + (near < 26 ? -14 + a * 10 : -12 + a * (9 + Math.min(8, near / 17) * 4.5));
      towers[tint].push(M4.clone().makeScale(w, top + 55, d).setPosition(x, (top - 55) / 2, z));
    }
    towers.forEach((list, i) => {
      const im = new THREE.InstancedMesh(unit, walls[i], list.length);
      list.forEach((m, j) => im.setMatrixAt(j, m));
      im.frustumCulled = false;
      stage.add(im);
    });
  };

  // Wolken
  const cg = new THREE.IcosahedronGeometry(1, 1);
  const clouds = new THREE.InstancedMesh(cg, new THREE.MeshBasicMaterial({ fog: false, transparent: true, opacity: 0.85 }), 36);
  for (let i = 0; i < 12; i++) {
    const a = rnd() * Math.PI * 2, y = 75 + rnd() * 60, s = 9 + rnd() * 9;
    for (let j = 0; j < 3; j++) {
      M4.makeScale(s * (1.7 - j * 0.35), s * 0.3, s * 0.7).setPosition(Math.cos(a) * 270 + (j - 1) * s * 1.4, y + (j % 2) * 3, Math.sin(a) * 270);
      clouds.setMatrixAt(i * 3 + j, M4);
    }
  }
  clouds.frustumCulled = false;

  // Alles, was mit dem Spieler mitwandert
  const backdrop = new THREE.Group();
  scene.remove(sky);
  backdrop.add(sky, clouds);
  scene.add(backdrop);

  // Ziel: Ring aus rot-weißen Segmenten, schwebt in der Luft und leuchtet durch den Dunst
  const ring = new THREE.Group(), hoop = new THREE.Group();
  const RIM = 16, paint = [0xee4b36, 0xffffff].map(color => new THREE.MeshBasicMaterial({ color, fog: false }));
  for (let i = 0; i < RIM; i++) {
    const seg = new THREE.Mesh(new THREE.TorusGeometry(RING, 0.32, 10, 6, Math.PI * 2 / RIM), paint[i % 2]);
    seg.rotation.z = i * Math.PI * 2 / RIM;
    hoop.add(seg);
  }
  const film = new THREE.Mesh(new THREE.CircleGeometry(RING, 48), new THREE.MeshBasicMaterial({ color: 0xffc22e, transparent: true, opacity: 0.3, side: 2, depthWrite: false, fog: false }));
  // Wellen laufen zur Mitte: Der Ring zieht an
  const pulls = [0, 1, 2].map(() => new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: 2, depthWrite: false, fog: false })));
  // Sogfeld: Es zählt die ganze Ebene vor dem Ring, nicht nur seine Öffnung. Pfeile strömen darum von weit außen
  // in den Ring, ohne harten Rand. Wo die Figur ankommt, leuchtet das Feld auf
  const FIELD = 26, pull = { now: { value: 0 }, at: { value: new THREE.Vector2() }, near: { value: 0 }, flare: { value: 0 }, far: { value: 0 } };
  const field = new THREE.Mesh(new THREE.RingGeometry(RING, FIELD, 64, 12), new THREE.ShaderMaterial({
    uniforms: pull, transparent: true, depthWrite: false, side: 2,
    vertexShader: `varying vec2 q;
      void main() {
        q = position.xy;
        float k = (length(q) - ${RING.toFixed(1)}) / ${(FIELD - RING).toFixed(1)};   // Trichter: außen auf der Ebene, die auslöst, innen am Ring
        gl_Position = projectionMatrix * modelViewMatrix * vec4(q, ${CATCH.toFixed(1)} * sqrt(clamp(k, 0.0, 1.0)), 1.0);
      }`,
    fragmentShader: `varying vec2 q;
      uniform float now, near, flare, far;
      uniform vec2 at;
      void main() {
        float r = length(q), k = clamp((r - ${RING.toFixed(1)}) / ${(FIELD - RING).toFixed(1)}, 0.0, 1.0);
        float a = abs(fract(atan(q.y, q.x) / 6.28318 * 12.0) - 0.5) * 2.0;   // 0: Mitte des Pfeils, 1: Rand
        float f = fract(log(r) * 2.1 + now * 0.7 - a * 0.35), e = fwidth(log(r) * 2.1) + 0.02;
        float arrow = smoothstep(0.0, e, f) * (1.0 - smoothstep(0.3, 0.3 + e, f)) * (1.0 - smoothstep(0.62, 0.72, a));
        float hit = near * exp(-dot(q - at, q - at) / 30.0), edge = 1.0 - smoothstep(0.35, 1.0, k);
        float alpha = edge * (0.2 * (1.0 - k) + 0.1 + 0.6 * arrow + hit * (0.25 + 0.3 * arrow) + flare * 0.4);
        gl_FragColor = vec4(mix(vec3(1.0, 0.5, 0.02), vec3(1.0, 0.8, 0.25), clamp(arrow + hit * 0.3, 0.0, 1.0)), min(alpha, 0.9) * far);
        #include <colorspace_fragment>
      }`,
  }));
  ring.add(field, hoop, film, ...pulls);
  scene.add(ring);
  let burstT = 9;

  // Figur und alles, was zu ihr gehört: Ihre Physik kennt nur unten = -y. Zieht die Schwerkraft zur Wand (tilt.js),
  // wird diese Gruppe allein für das gezeichnete Bild gedreht
  const actor = new THREE.Group();
  scene.add(actor);
  // Licht von links oben. An der linken Wand kommt es von rechts oben, sonst läge die Figur im Dunkeln; dim blendet dabei um
  let bright = 1, sunX = -30, sunY = 36, dim = 1;

  // Staub
  const N = 40, dustPos = new Float32Array(N * 3).fill(-999), dust = [];
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const pts = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xfff3e0, size: 0.16, transparent: true, opacity: 0.8 }));
  pts.frustumCulled = false;
  actor.add(pts);
  for (let i = 0; i < N; i++) dust.push({ life: 0, x: 0, y: 0, z: 0 });
  let di = 0;

  // Schuss: Strahl, Druckwelle, Funken. Dazu Ziellaser und Flugrichtung
  const lit = (op, extra) => new THREE.MeshBasicMaterial({ color: GLOW, transparent: true, opacity: op, depthWrite: false, fog: false, ...extra });
  const rod = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true).translate(0, -0.5, 0);
  const waves = [0, 1, 2, 3].map(() => {
    const beam = new THREE.Mesh(rod, lit(1, { color: 0xeaffff }));
    const halo = new THREE.Mesh(rod, lit(0.5));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 28), lit(1, { side: 2 }));
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), lit(1, { color: 0xeaffff }));
    for (const o of [beam, halo, ring, ball]) { o.visible = false; o.frustumCulled = false; actor.add(o); }
    return { beam, halo, ring, ball, t: 9, big: 1, len: 1 };
  });
  let wi = 0;
  const laser = new THREE.Mesh(rod, lit(0.4)), mark = new THREE.Group();
  // Der Lichtfleck der Hand: drei Segmente, zusammen der ganze Vorrat
  const segs = [0, 1, 2].map(i => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.66, 1, 8, 1, Math.PI / 2 + i * Math.PI * 2 / 3 + 0.14, Math.PI * 2 / 3 - 0.28), lit(1, { side: 2 }));
    m.frustumCulled = false; mark.add(m);
    return m;
  });
  mark.add(new THREE.Mesh(new THREE.CircleGeometry(0.2, 8), lit(1, { side: 2, color: 0xffffff })));
  // Zielt die Hand auf eine Leuchtplatte, wird der Strahl kräftig blau. Der Schein liegt über der Figur,
  // damit man den Treffer auch sieht, wenn die Platte nicht im Bild ist
  const ON_PAD = 0x1546ff;
  const sheen = new THREE.Mesh(rod, lit(0.85, { color: ON_PAD, depthTest: false }));
  const core = new THREE.Mesh(rod, lit(1, { color: 0xd8fdff, depthTest: false }));
  sheen.renderOrder = 1; core.renderOrder = 2;
  for (const o of [laser, sheen, core]) o.frustumCulled = false;
  actor.add(laser, sheen, core, mark);
  // Nachgeladen: Ring breitet sich von den Füßen aus
  const refill = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 32).rotateX(-Math.PI / 2), lit(1, { side: 2 }));
  refill.frustumCulled = false; refill.visible = false; actor.add(refill);
  let refillT = 9;
  // Flugrichtung in der Zeitlupe: schlankes helles Band mit weichem Schatten, läuft am Ziel spitz zu
  const INK = 0x14303b, PATH = 40;
  const bands = [[INK, 0.45, 0.05], [0xffffff, 1, 0]].map(([color, strength, rim], order) => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(PATH * 6), col = new Float32Array(PATH * 8).fill(1), idx = [];
    for (let i = 1; i < PATH; i++) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setIndex(idx);
    const mesh = new THREE.Mesh(g, lit(1, { color, side: 2, vertexColors: true }));
    mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = order + 3; actor.add(mesh);
    return { mesh, pos, col, strength, rim };
  });
  // Landepunkt: heller Kreis auf dem Dach
  const spot = new THREE.Group(), spots = [[0, 0.95, INK, 0.3], [0.68, 0.86, 0xffffff, 1], [0, 0.3, 0xffffff, 1]].map(([r0, r1, color, strength], i) => {
    const o = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40).rotateX(-Math.PI / 2), lit(1, { color, side: 2 }));
    o.position.y = i * 0.01; o.renderOrder = i; o.frustumCulled = false; spot.add(o);
    return { o, strength };
  });
  spot.visible = false; actor.add(spot);
  const tan = new THREE.Vector3(), out = new THREE.Vector3();
  const sparkPos = new Float32Array(48 * 3).fill(-999), sparks = [...Array(48)].map(() => ({ life: 0, x: 0, y: 0, z: 0 }));
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sp = new THREE.Points(sg, new THREE.PointsMaterial({ color: GLOW, size: 0.17, fog: false }));
  sp.frustumCulled = false; actor.add(sp);
  let si = 0;
  // Lichtstreifen neben den Schultern, mit Abstand zum Ziellaser: Länge und Deckkraft kommen aus dem Tempo
  const TRAIL = 16, trails = [-1, 1].map(side => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(TRAIL * 6), col = new Float32Array(TRAIL * 8), idx = [];
    for (let i = 0; i < TRAIL; i++) {
      for (let j = 0; j < 2; j++) col.set([1, 1, 1, (1 - i / (TRAIL - 1)) ** 1.5], (i * 2 + j) * 4);
      if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 4));
    g.setIndex(idx);
    const mesh = new THREE.Mesh(g, lit(0, { side: 2, vertexColors: true }));
    mesh.frustumCulled = false; mesh.visible = false; actor.add(mesh);
    return { side, mesh, pos };
  });
  const past = [];             // letzte Orte der Figur mit Blickrichtung und Alter
  const DOWN = new THREE.Vector3(0, -1, 0), FRONT = new THREE.Vector3(0, 0, 1), va = new THREE.Vector3(), vb = new THREE.Vector3();
  const stretch = (o, from, dir, r, len) => { o.position.copy(from); o.quaternion.setFromUnitVectors(DOWN, dir); o.scale.set(r, len, r); };

  return {
    scene, actor,
    lie(m) {
      const o = toWorld(m, { x: 0, y: 0, z: 0 });
      actor.position.set(o.x, o.y, o.z); actor.rotation.z = m?.k ? m.k * Math.PI / 2 : 0;
    },
    // Die Figur wechselt den Raum: Was gerade fliegt, bleibt in der Welt am selben Ort
    tilt(point, dir) {
      for (const q of past) q.copy(point(q));
      for (const a of [dustPos, sparkPos]) for (let i = 0; i < a.length; i += 3) if (a[i + 1] > -900) { const q = point({ x: a[i], y: a[i + 1], z: a[i + 2] }); a.set([q.x, q.y, q.z], i); }
      for (const q of sparks) Object.assign(q, dir(q));
      for (const w of waves) w.t = 9;
    },
    // Level aufbauen, das alte samt Speicher auf der Grafikkarte freigeben
    load(level) {
      const { boxes, goal, course } = level;
      scene.remove(stage);
      stage.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
      for (const { m } of screens) m.dispose();
      for (const w of slings) for (const m of w.ms) m.dispose();
      for (const g of bends) g.dispose();
      stage = new THREE.Group(); screens = []; bends = []; slings = []; blues = [];
      buildCourse(boxes); buildCity(level);
      live = level.parts.map(m => m.build?.({ THREE, stage, mats, solid, own, unit, GLOW, level, spent })).filter(Boolean);
      scene.add(stage);
      const gate = course.place(goal.s, goal.x), c = SKIES[level.sky] ?? level.sky;
      ring.position.set(gate.x, goal.y, gate.z); ring.rotation.y = gate.yaw;
      // Der Himmel wird ohne Farbraum-Umrechnung gezeichnet
      for (const k of ['low', 'rim', 'mid', 'top', 'disc', 'glow']) tone[k].value.setHex(c[k], THREE.LinearSRGBColorSpace);
      tone.sun.value.set(...c.sun).normalize();
      night.value = c.night;
      scene.fog.color.setHex(c.fog);
      hemi.color.setHex(c.hemi[0]); hemi.groundColor.setHex(c.hemi[1]); hemi.intensity = c.hemi[2];
      sun.color.setHex(c.light[0]); sun.intensity = bright = c.light[1]; sunX = -30; sunY = 36; dim = 1;
      clouds.material.color.setHex(c.cloud);
      walls.forEach((m, i) => m.color.setHex(c.city[i]));
      past.length = 0;
    },
    // s: Ergebnis von Player.trace, from: Mündung
    shot(s, from) {
      const w = waves[wi++ % waves.length];
      w.t = 0; w.big = s.pad ? 1.9 : 1; vb.set(s.point.x, s.point.y, s.point.z);
      va.copy(vb).sub(from); w.len = Math.max(0.2, va.length()); va.normalize();
      stretch(w.beam, from, va, 0.07, w.len); stretch(w.halo, from, va, 0.2, w.len);
      w.ball.position.copy(from);
      if (!s.hit) vb.copy(from).addScaledVector(va, 0.5);
      if (s.hit) va.set(s.hit.n.x, s.hit.n.y, s.hit.n.z); else va.negate();
      w.ring.position.copy(vb).addScaledVector(va, 0.06);
      w.ring.quaternion.setFromUnitVectors(FRONT, va);
      for (let i = 0; i < (s.pad ? 16 : 10); i++) {
        const k = si++ % 48, q = sparks[k];
        q.life = 0.35 + Math.random() * 0.3;
        q.x = va.x * 5 + (Math.random() - 0.5) * 9; q.y = va.y * 5 + (Math.random() - 0.5) * 9; q.z = va.z * 5 + (Math.random() - 0.5) * 9;
        sparkPos.set([vb.x, vb.y, vb.z], k * 3);
      }
    },
    reload() { refillT = 0; },
    aim(show, s, from, held, cells) {
      mark.visible = show; laser.visible = show && !s.pad; sheen.visible = core.visible = show && s.pad;
      if (!show) return;
      vb.set(s.point.x, s.point.y, s.point.z);
      va.copy(vb).sub(from);
      const len = Math.max(0.05, va.length());
      va.normalize();
      stretch(laser, from, va, held ? 0.034 : 0.02, len);
      stretch(sheen, from, va, 0.075, len); stretch(core, from, va, 0.02, len);
      laser.material.color.setHex(cells ? GLOW : 0xee4b36);
      laser.material.opacity = held ? 0.75 : 0.5;
      if (s.hit) va.set(s.hit.n.x, s.hit.n.y, s.hit.n.z); else va.negate();
      mark.position.copy(vb).addScaledVector(va, 0.05);
      mark.quaternion.setFromUnitVectors(FRONT, va);
      mark.scale.setScalar((s.pad ? 0.8 : 0.34) + (s.hit ? s.hit.t : 9) * 0.014);
      segs.forEach((m, i) => { m.material.color.setHex(i < cells ? (s.pad ? ON_PAD : GLOW) : 0xee4b36); m.material.opacity = i < cells ? 1 : 0.45; });
    },
    // f: Ergebnis von Player.flight oder false, eye: Kamera, k: 0..1 Sichtbarkeit
    arc(f, eye, k) {
      for (const { mesh } of bands) mesh.visible = !!f;
      spot.visible = !!f && f.land && !f.turned;   // turned: landet unter anderer Schwerkraft, das zeigt die Mechanik
      if (!f) return;
      // Beginnt neben der Figur auf Brusthöhe und endet an den Füßen
      const at = (t, q) => { const p = f.at(t); return q.set(p.x, p.y + 1.1 * (1 - t / f.t) + 0.1, p.z); };
      const t0 = Math.min(0.05, f.t * 0.2);
      for (let i = 0; i < PATH; i++) {
        const u = i / (PATH - 1), t = t0 + (f.t - t0) * u;
        at(t, va); at(t + 0.01, tan).sub(va).normalize();
        out.copy(eye).sub(va);
        const d = out.length(); out.cross(tan).normalize();
        // Weit weg etwas breiter, damit das Ende lesbar bleibt; dicht vor der Kamera durchsichtig
        const w = (0.06 + d * 0.0045) * Math.min(1, (1 - u) * 5), fade = k * Math.min(1, i / 4) * Math.min(1, Math.max(0, d - 2.5));
        for (const { pos, col, strength, rim } of bands) {
          const x = w + rim;
          pos.set([va.x + out.x * x, va.y + out.y * x, va.z + out.z * x, va.x - out.x * x, va.y - out.y * x, va.z - out.z * x], i * 6);
          col[i * 8 + 3] = col[i * 8 + 7] = fade * strength;
        }
      }
      for (const { mesh } of bands) mesh.geometry.attributes.position.needsUpdate = mesh.geometry.attributes.color.needsUpdate = true;
      if (f.land) { const p = f.at(f.t); spot.position.set(p.x, p.y + 0.04, p.z); }
      for (const { o, strength } of spots) o.material.opacity = k * strength;
    },
    // k: 0..1; at: Mitte zwischen den Schultern, yaw: Laufrichtung
    trail(dt, at, yaw, k) {
      for (const q of past) q.t += dt;
      // Nach einem Neustart nicht quer durchs Bild ziehen
      if (past.length && past[0].distanceTo(at) > 3) past.length = 0;
      const now = new THREE.Vector3().copy(at);
      now.t = 0; now.yaw = yaw;
      past.unshift(now);
      while (past.length > 2 && past.at(-1).t > 0.3) past.pop();
      for (const { side, mesh, pos } of trails) {
        mesh.material.opacity += (k * 0.8 - mesh.material.opacity) * (1 - Math.exp(-dt * 6));
        mesh.visible = mesh.material.opacity > 0.02 && past.length > 2;
        if (!mesh.visible) continue;
        for (let i = 0, j = 0; i < TRAIL; i++) {
          const t = i / (TRAIL - 1) * (0.08 + 0.17 * k);
          while (j < past.length - 2 && past[j + 1].t < t) j++;
          const a = past[j], b = past[j + 1], f = Math.min(1, Math.max(0, (t - a.t) / Math.max(1e-4, b.t - a.t)));
          va.lerpVectors(a, b, f);
          const c = Math.cos(a.yaw) * side, s = -Math.sin(a.yaw) * side, w = 0.028 * (1 - i / TRAIL);
          pos.set([va.x + c * (0.42 - w), va.y, va.z + s * (0.42 - w), va.x + c * (0.42 + w), va.y, va.z + s * (0.42 + w)], i * 6);
        }
        mesh.geometry.attributes.position.needsUpdate = true;
      }
    },
    puff(p, n) {
      for (let i = 0; i < n; i++) {
        const k = di++ % N, d = dust[k], a = Math.random() * 6.28;
        d.life = 0.5; d.x = Math.cos(a) * 1.8; d.y = 1 + Math.random(); d.z = Math.sin(a) * 1.8;
        dustPos.set([p.x, p.y + 0.08, p.z], k * 3);
      }
    },
    burst(color = 0xffc22e) { burstT = 0; film.material.color.set(color); },
    // player: für Mechaniken, die sich mit der Figur ändern
    update(dt, time, p, cam, player) {
      for (const f of live) f(dt, time, player);
      // Tafel wird durchsichtig, solange sie zwischen Kamera und Figur steht oder gleich dorthin kommt
      // Steht eine Schleuderwand zwischen Kamera und Figur, sieht man hindurch
      for (const w of slings) {
        va.set(p.x, p.y + 1.2, p.z); vb.copy(cam).sub(va);
        const len = vb.length(), to = rayCurve(w.b, va, vb.divideScalar(len), len, 0.25) ? 0.16 : 1;
        w.fade += (to - w.fade) * (1 - Math.exp(-dt * 22));
        for (const m of w.ms) { m.opacity = w.fade; m.depthWrite = w.fade > 0.9; }
      }
      for (const { m, z } of screens) {
        const between = p.z - z < 3.5 && cam.z > z - 0.5;
        m.opacity += ((between ? 0.2 : 1) - m.opacity) * (1 - Math.exp(-dt * 12));
      }
      backdrop.position.set(p.x, 0, p.z);
      const k = player.mech.side?.k ?? 0, x = k < 0 ? 36 : k > 0 ? -36 : -30, y = k ? 30 : 36;
      dim += ((x === sunX ? 1 : 0) - dim) * (1 - Math.exp(-dt * 16));
      if (dim < 0.15 && x !== sunX) { sunX = x; sunY = y; }
      sun.target.position.set(p.x, p.y, p.z - 8);
      sun.position.set(p.x + sunX, p.y + sunY, p.z + 9);
      sun.intensity = bright * dim;
      hoop.rotation.z = time * 0.35;
      burstT += dt;
      const flare = Math.max(0, 1 - burstT / 0.6);
      film.material.opacity = 0.3 + flare * 0.6; hoop.scale.setScalar(1 + flare * 0.25);
      pull.now.value = time; pull.flare.value = flare;
      ring.worldToLocal(va.set(p.x, p.y + 0.9, p.z));
      pull.at.value.set(va.x, va.y); pull.near.value = Math.min(1, Math.max(0, 1 - (va.z - CATCH) / 45));
      pull.far.value = 1 - 0.4 * Math.min(1, Math.max(0, (va.z - 80) / 200));   // von Weitem ruhiger
      pulls.forEach((m, i) => { const u = (time * 0.6 + i / 3) % 1; m.scale.setScalar(RING * (1 - u)); m.material.opacity = Math.sin(u * Math.PI) * 0.8; });
      dust.forEach((d, i) => {
        if (d.life <= 0) return;
        d.life -= dt; d.y -= 4 * dt;
        if (d.life <= 0) { dustPos[i * 3 + 1] = -999; return; }
        dustPos[i * 3] += d.x * dt; dustPos[i * 3 + 1] += Math.max(d.y, 0) * dt; dustPos[i * 3 + 2] += d.z * dt;
      });
      dg.attributes.position.needsUpdate = true;
      for (const q of blues) if (q.used !== !!player.mech.blau[q.key]) { q.used = !q.used; for (const [o, on, off] of q.list) o.material = q.used ? off : on; }
      padRing.opacity = 0.65 + 0.35 * Math.sin(time * 5);
      refillT += dt;
      const r = 1 - refillT / 0.35;
      refill.visible = r > 0;
      if (r > 0) { refill.position.copy(player.mech.side?.k ? player.pos : p); refill.position.y += 0.06; refill.scale.setScalar(0.5 + (1 - r * r) * 1.1); refill.material.opacity = r; }
      for (const w of waves) {
        w.t += dt;
        const a = Math.max(0, 1 - w.t / 0.16), b = Math.max(0, 1 - w.t / 0.42);
        w.beam.visible = w.halo.visible = w.ball.visible = a > 0; w.ring.visible = b > 0;
        w.beam.scale.x = w.beam.scale.z = 0.07 * a * w.big; w.halo.scale.x = w.halo.scale.z = (0.12 + 0.2 * a) * w.big;
        w.halo.material.opacity = 0.5 * a; w.ball.scale.setScalar(0.32 * a * w.big);
        w.ring.scale.setScalar((0.4 + (1 - b * b) * 2.4) * w.big); w.ring.material.opacity = b;
      }
      sparks.forEach((q, i) => {
        if (q.life <= 0) return;
        q.life -= dt; q.y -= 14 * dt;
        if (q.life <= 0) { sparkPos[i * 3 + 1] = -999; return; }
        sparkPos[i * 3] += q.x * dt; sparkPos[i * 3 + 1] += q.y * dt; sparkPos[i * 3 + 2] += q.z * dt;
      });
      sg.attributes.position.needsUpdate = true;
    },
  };
}
