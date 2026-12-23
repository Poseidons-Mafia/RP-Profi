// Einsturz: Dächer aus Platten, die kurz nach der ersten Berührung wegbrechen. Risse wachsen vom Fuß aus und zeigen die Restzeit.
// Dazu Türme, die als Brücke nach vorn oder quer fallen, und Brocken, die ein Loch ins Dach schlagen. Beides löst die Figur aus,
// so früh, dass es bei jedem Tempo liegt, bevor sie dort ist: Niemand wartet. Hinten läuft eine Einsturzfront her, langsamer als jeder Schuss.
// Nur für gerade Strecken (Welt z = -s). Alles folgt aus p.mech.einsturz und p.time, auch das Bild: Ein Neustart räumt von selbst auf.
import { Math } from '../math.js';
import { CFG } from '../player.js';
import { clock } from '../spawn.js';

export const HOLD = 0.95, MUERBE = 0.14;        // Sekunden ab der Berührung: feste Platte, mürbe Platte
export const FALL = 1.6, LEAD = CFG.maxSpeed * FALL + 4;   // so lange fällt ein Turm, so weit vorher muss er losbrechen
export const FRONT = { v: 11, back: 30 };       // Einsturzfront: Tempo und Rückstand an der Lichtschranke
const DICK = 1, GONE = -1000;                   // Plattendicke; so weit unten liegen Boxen, die es gerade nicht gibt
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// felder: { x, top, s0, s1, w, cols, len, muerbe, leer, haus }
//   cols × Reihen aus Platten. muerbe(c, r), leer(c, r): welche Platten gleich nachgeben oder fehlen; haus: Oberkante der Hauswände darunter, false = keine
// stuerze: { s0, x, top, len, w, quer, a, a1, sink, fenster }: steht bei s0 und fällt nach vorn; quer: 1 = nach rechts, -1 = nach links ab x
//   a: bleibt so schräg liegen (Bogenmaß), sinkt nach der ersten Berührung mit sink je Sekunde bis a1
// brocken: { s, x, r, feld }: fällt vom Himmel und schlägt alle Platten des Felds in Reichweite weg
// haeuser: { x, w, s0, s1, top }: stehen fest im Weg, vorbei geht es daneben
// kulisse: { s, x, w, h, d, to }: Hochhaus daneben, kippt nach to (0 = nach vorn, ±1 = zur Seite), wenn man näher kommt. Nur Bild
export function einsturz({ add }, { felder, stuerze = [], brocken = [], haeuser = [], kulisse = [] }) {
  const platten = [], decks = [];
  const platte = (q, dick) => {
    const box = Object.assign(add('roof', q.x, q.top, q.s0, q.s1, q.w, dick), { hidden: true, platte: platten.length });
    platten.push({ ...q, id: platten.length, box, dick });
  };
  felder.forEach((f, i) => {
    Object.assign(f, { w: f.w ?? 15, cols: f.cols ?? 3 });
    const rows = Math.max(1, Math.round((f.s1 - f.s0) / (f.len ?? 7))), l = (f.s1 - f.s0) / rows, b = f.w / f.cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < f.cols; c++) {
      if (f.leer?.(c, r)) continue;
      platte({ feld: i, turm: -1, x: f.x - f.w / 2 + b * (c + 0.5), w: b, top: f.top, s0: f.s0 + r * l, s1: f.s0 + (r + 1) * l, muerbe: !!f.muerbe?.(c, r) }, DICK);
    }
    decks.push(f);
  });
  stuerze.forEach((t, i) => {
    Object.assign(t, { w: t.w ?? 4.6, a: t.a ?? 0 });
    t.dick = t.dick ?? t.w; t.at = t.s0 - LEAD;
    const n = Math.round(t.len / (t.a ? 3 : 6)), l = t.len / n;   // schräg: kurze Stücke, siehe hoch()
    for (let k = 0; k < n; k++) {
      const q = { feld: -1, turm: i, u: k * l, l, muerbe: false };
      platte(t.quer ? { ...q, x: t.x + t.quer * (k + 0.5) * l, w: l, top: t.top, s0: t.s0, s1: t.s0 + t.w }
        : { ...q, x: t.x, w: t.w, top: t.top + Math.tan(t.a) * (k + 0.5) * l, s0: t.s0 + k * l, s1: t.s0 + (k + 1) * l }, t.dick);
    }
    decks.push(t.quer ? { turm: t, quer: t.quer, x: t.x + t.quer * t.len / 2, w: t.len, top: t.top, s0: t.s0, s1: t.s0 + t.w } : { turm: t, x: t.x, w: t.w, top: t.top, s0: t.s0, s1: t.s0 + t.len });
  });
  brocken.forEach(b => {
    b.at = b.s - b.r - LEAD;
    b.top = felder[b.feld].top;
    b.trifft = platten.filter(q => q.feld === b.feld && Math.hypot((q.s0 + q.s1) / 2 - b.s, q.x - b.x) < b.r).map(q => q.id);
    for (const id of b.trifft) platten[id].unter = b;
  });
  kulisse.forEach(k => { k.at = k.s - 75; k.y ??= -30; });
  for (const h of haeuser) add('prop', h.x, h.top, h.s0, h.s1, h.w, 60).hidden = true;
  // Alles, was die Figur im Vorbeikommen auslöst, der Reihe nach
  const ausloeser = [...stuerze, ...brocken, ...kulisse];
  ausloeser.forEach((q, i) => { q.nr = i; });

  // Wann bricht die Platte? Berührt oder beschossen, vom Brocken getroffen, oder die Front ist da
  const bruch = (p, q) => {
    const m = p.mech.einsturz, b = q.unter && m.los[q.unter.nr], c = clock(p);
    const front = c > 0 ? p.time - c + (q.s1 + FRONT.back) / FRONT.v : Infinity;
    return Math.min(m.ab[q.id] ?? Infinity, b == null ? Infinity : b + FALL, front);
  };
  const liegt = (m, t, time) => time >= (m.los[t.nr] ?? Infinity) + FALL;
  const neigung = (m, t, time) => { const c = m.sinkt[t.nr]; return c == null || !t.sink ? t.a : Math.max(t.a1, t.a - t.sink * Math.max(0, time - c)); };
  // Höhe eines schrägen Turms. Jedes Stück ist eine flache Box: Unter der Figur stimmt sie genau, davor und dahinter schließt
  // das Nachbarstück ohne Stufe an
  const hoch = (m, q, s, time) => { const t = stuerze[q.turm]; return t.a ? t.top + Math.tan(neigung(m, t, time)) * (clamp(s, q.s0, q.s1) - t.s0) : q.top; };

  const pose = (p, dt = 0) => {
    const m = p.mech.einsturz, time = p.time + dt, s = -p.pos.z;
    if (!m) return;
    for (const q of platten) {
      const da = (q.turm < 0 || liegt(m, stuerze[q.turm], time)) && time < bruch(p, q);
      const y = da ? q.turm < 0 ? q.top : hoch(m, q, s, time) : GONE;
      q.box.max.y = y; q.box.min.y = y - q.dick;
    }
  };
  const unter = p => {
    const { x, y, z } = p.pos, s = -z;
    const q = platten.find(q => s >= q.s0 && s <= q.s1 && Math.abs(x - q.x) <= q.w / 2 && Math.abs(q.box.max.y - y) < 0.2);
    return q ? q.id : p.hitBox(x, y - 0.05, z)?.platte ?? -1;
  };

  return {
    platten, decks, felder, stuerze, brocken, kulisse, bruch, pose,
    // ab: Platte -> Zeitpunkt des Bruchs; tritt: Platte -> [Zeit, x, s] der Berührung; los: Auslöser -> Zeitpunkt; sinkt: Turm -> erste Berührung
    reset(p) { p.mech.einsturz = { ab: {}, tritt: {}, los: {}, sinkt: {}, on: -1 }; pose(p); },
    before(p, dt) {
      const m = p.mech.einsturz, s = -p.pos.z;
      for (const q of ausloeser) {
        // Wer mitten im Level startet (Tests), findet es schon gefallen
        if (m.los[q.nr] == null && s >= q.at) { m.los[q.nr] = p.time - (s - q.at) / 20; p.emit('kippt', q); }
        const t = m.los[q.nr] + FALL;
        if (p.time >= t && p.time - dt < t) p.emit('schlag', q);
      }
      if (m.on >= 0 && p.time >= bruch(p, platten[m.on]) && p.time - dt < bruch(p, platten[m.on])) p.emit('bricht');
      pose(p);
      // Auf dem schrägen Turm geht es mit hinunter und ohne Kante aufs nächste Stück hinauf
      const t = stuerze[platten[m.on]?.turm], r = CFG.radius;
      if (!t?.a || !p.grounded) return;
      p.pos.y += (Math.tan(neigung(m, t, p.time)) - Math.tan(neigung(m, t, p.time - dt))) * (s - t.s0);
      for (const { box: b } of platten) if (b.s1 > s - r && b.s0 < s + r && b.max.y > p.pos.y && b.max.y < p.pos.y + CFG.step && Math.abs(p.pos.x - b.x) < b.w / 2 + r) p.pos.y = b.max.y;
    },
    after(p) {
      const m = p.mech.einsturz;
      m.on = p.grounded ? unter(p) : p.state === 'wallrun' && !p.wallN.curve ? p.wallAt(p.wallN, 0.35)?.platte ?? -1 : -1;
      if (m.on < 0 || m.tritt[m.on]) return;
      const q = platten[m.on];
      m.tritt[m.on] = [p.time, p.pos.x, -p.pos.z];
      m.ab[m.on] = Math.min(m.ab[m.on] ?? Infinity, p.time + (q.muerbe ? MUERBE : HOLD));
      if (q.turm >= 0) m.sinkt[stuerze[q.turm].nr] ??= p.time;
      p.emit('riss', q);
    },
    // Ein Schuss auf eine mürbe Platte lässt sie sofort brechen
    shot(p, s) {
      const m = p.mech.einsturz, q = platten[s.hit?.box.platte];
      if (!q?.muerbe || m.ab[q.id] <= p.time) return;
      m.ab[q.id] = p.time; m.tritt[q.id] ??= [p.time, s.point.x, -s.point.z];
      p.emit('bricht');
    },
    on(e, d, fx) {
      if (e === 'riss') { fx.hiss(2600, 0.05, 0.14); fx.hiss(d.muerbe ? 420 : 900, 0.12, 0.12); }
      if (e === 'bricht') { fx.hiss(170, 0.4, 0.5); fx.tone(62, 0, 0.3, 0.2); fx.puff(6); }
      if (e === 'kippt' && d.to === undefined) { fx.sweep(110, 48, 1.3, 0.05); fx.tone(73, 0.2, 1, 0.08); }
      if (e === 'schlag') {
        const k = d.to === undefined ? 1 : 0.4;   // Kulisse nur leise
        fx.sweep(130, 26, 0.7, 0.4 * k, 'sine'); fx.hiss(130, 0.4, 0.9 * k); fx.hiss(700, 0.35, 0.25 * k);
        if (k === 1) fx.shake(0.28);
      }
    },
    build: kit => draw(kit, { platten, felder, stuerze, brocken, haeuser, kulisse, bruch, neigung }),
  };
}

// --- Grafik: alles aus dem Zustand gerechnet, nichts läuft nebenher

const TON = { ziegel: 0xc9764f, turm: 0xa8543c, haus: 0xd9a27e, beton: 0xb8a99a, dunkel: 0x4a3d3a, hell: 0xf3e2cc, staub: 0xe2c9ae, eisen: 0x6d4a3c };
const hash = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

function draw({ THREE, stage, own, unit, mats, solid }, { platten, felder, stuerze, brocken, haeuser, kulisse, bruch, neigung }) {
  const M = new THREE.Matrix4(), N = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Color();
  const NULL = new THREE.Matrix4().makeScale(0, 0, 0), ONE = new THREE.Vector3(1, 1, 1);
  const viele = (geo, mat, n, schatten = true) => {
    const im = new THREE.InstancedMesh(geo, mat, Math.max(1, n));
    im.frustumCulled = false; im.castShadow = im.receiveShadow = schatten;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < im.count; i++) im.setMatrixAt(i, NULL);
    stage.add(im);
    return im;
  };
  const matt = color => own(new THREE.MeshLambertMaterial({ color }));

  // Platten: Der Shader zeichnet Fugen und Risse. lage: Mitte und Größe, riss: Fortschritt 0..1, Fuß (x, z, von der Mitte aus), 1 = mürbe, -1 = Turm
  const mat = own(new THREE.MeshLambertMaterial({ color: 0xffffff }));
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 lage; attribute vec4 riss; varying vec4 vLage; varying vec4 vRiss; varying vec3 vP; varying vec3 vN0;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLage = lage; vRiss = riss; vP = position; vN0 = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec4 vLage; varying vec4 vRiss; varying vec3 vP; varying vec3 vN0; vec3 glut = vec3(0.0);
        vec2 zufall(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
        // Abstand zur nächsten Zellgrenze: Risse laufen als Netz über die Platte
        float netz(vec2 p) {
          vec2 n = floor(p), f = fract(p), mr, mg; float md = 8.0;
          for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), r = g + zufall(n + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
          md = 8.0;
          for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(float(i), float(j)), r = g + zufall(n + g) - f; if (dot(mr - r, mr - r) > 0.00001) md = min(md, dot(0.5 * (mr + r), normalize(r - mr))); }
          return md;
        }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += glut;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vN0.y > 0.5) {
          vec2 l = vP.xz * vLage.zw, w = vLage.xy + l;
          float far = length(vViewPosition), soft = 0.012 + far * 0.0012;
          // Rand heller, damit man jede Platte als Stück erkennt; innen matte Ziegelreihen
          vec2 e = vLage.zw * 0.5 - abs(l); float rand = min(e.x, e.y);
          diffuseColor.rgb *= 0.95 + 0.05 * step(0.5, fract(w.y * 0.5)) + 0.05 * (zufall(floor(w * 2.0)).x - 0.5);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.90, 0.74, 0.58), smoothstep(0.20, 0.16, rand) * 0.8);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.22, 0.13, 0.10), smoothstep(0.05, 0.03, rand));
          float k = vRiss.x, m = max(vRiss.w, 0.0), d = netz(w * 0.62 + 7.0);
          // Haarrisse sind immer da, sie reißen vom Fuß aus auf
          diffuseColor.rgb *= 1.0 - 0.28 * smoothstep(0.02 + soft, 0.0, d);
          float r = distance(l, vRiss.yz), front = k * 13.0, zone = max(m * 0.75, smoothstep(front, front - 2.0, r) * step(0.001, k));
          float breit = (0.025 + 0.13 * k * k + 0.05 * m) * zone, linie = smoothstep(breit + soft, breit, d) * step(0.01, zone);
          float hof = smoothstep(breit + 0.24, breit, d) * zone;
          diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.45 * k * zone - 0.35 * m), vec3(0.12, 0.04, 0.02), linie);
          glut = mix(vec3(1.0, 0.42, 0.06), vec3(1.0, 0.86, 0.42), max(k, m * 0.5)) * linie + vec3(1.0, 0.36, 0.06) * hof * (0.18 + 0.4 * max(k, m * 0.6));
        } else diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.52, 0.46), step(vP.y, 0.28) * step(-0.5, vRiss.w) * 0.75);`);
  };
  const quader = own(new THREE.BoxGeometry(1, 1, 1)), boden = viele(quader, mat, platten.length);
  const lage = new Float32Array(platten.length * 4), riss = new THREE.InstancedBufferAttribute(new Float32Array(platten.length * 4), 4);
  riss.setUsage(THREE.DynamicDrawUsage);
  platten.forEach((q, i) => {
    lage.set([q.x, -(q.s0 + q.s1) / 2, q.box.max.x - q.box.min.x, q.box.max.z - q.box.min.z], i * 4);
    boden.setColorAt(i, C.setHex(q.turm < 0 ? TON.ziegel : stuerze[q.turm].fenster ? TON.haus : TON.turm));
  });
  quader.setAttribute('lage', new THREE.InstancedBufferAttribute(lage, 4)); quader.setAttribute('riss', riss);

  // Was fest an einer Platte hängt: Bänder am Schornstein, Fenster am Hochhaus, Bewehrungseisen. [Platte, x, y, z, w, h, d, Farbe], von der Mitte der Oberseite aus
  const deko = [];
  for (const q of platten) {
    const t = stuerze[q.turm], [w, l] = [q.w, q.s1 - q.s0];
    if (!t) {
      // Stummel aus Eisen an den Seiten des Dachs
      if (!platten.some(o => o.feld === q.feld && o.s0 === q.s0 && o.x > q.x)) for (let i = 0; i < 3; i++) deko.push([q.id, w / 2 + 0.2, -0.45, (i - 1) * l * 0.3, 0.5 + hash(q.id + i) * 0.5, 0.07, 0.07, TON.eisen]);
      if (!platten.some(o => o.feld === q.feld && o.s0 === q.s0 && o.x < q.x)) for (let i = 0; i < 3; i++) deko.push([q.id, -w / 2 - 0.2, -0.45, (i - 1) * l * 0.3, 0.5 + hash(q.id + i + 9) * 0.5, 0.07, 0.07, TON.eisen]);
    } else if (t.fenster) {
      // Das Hochhaus liegt auf dem Rücken: Man rennt über seine Fassade
      const n = Math.max(2, Math.round(w / 3));
      for (let i = 0; i < n; i++) deko.push([q.id, ((i + 0.5) / n - 0.5) * w, 0.004, 0, w / n * 0.6, 0.03, l * 0.5, hash(q.id * 7 + i) > 0.7 ? 0xffd48a : 0x5d7f8c]);
      for (const k of [-1, 1]) deko.push([q.id, k * (w / 2 + 0.03), -q.dick / 2, 0, 0.1, q.dick * 0.55, l * 0.5, 0x5d7f8c], [q.id, k * (w / 2), 0, 0, 0.3, 0.14, l, TON.hell]);
    } else {
      const quer = !!t.quer, k = Math.round(q.u / q.l);
      if (k % 2) deko.push([q.id, 0, -q.dick / 2, 0, quer ? w * 0.4 : w + 0.12, q.dick + 0.1, quer ? l + 0.12 : l * 0.4, TON.hell]);
      if (q.u + q.l > t.len - 0.1) deko.push([q.id, quer ? t.quer * (q.w / 2 - 0.5) : 0, -q.dick / 2, quer ? 0 : -(l / 2 - 0.5), quer ? 1 : w + 0.5, q.dick + 0.26, quer ? l + 0.5 : 1, TON.dunkel]);
    }
  }
  const zier = viele(unit, matt(0xffffff), deko.length);
  deko.forEach((d, i) => zier.setColorAt(i, C.setHex(d[7])));

  // Rohbau unter den Dächern: hohle Hauswände, oben ausgefranst, dazu Stützen zwischen zwei Stockwerken
  for (const f of felder) {
    if (f.haus === false) continue;
    const y = f.haus ?? f.top - DICK, l = f.s1 - f.s0, z = -(f.s0 + f.s1) / 2, H = 45;
    for (const k of [-1, 1]) {
      solid(mats.roof, f.x + k * (f.w / 2 - 0.35), y - H / 2, z, 0.5, H, l - 0.3);
      solid(mats.roof, f.x, y - H / 2, z + k * (l / 2 - 0.4), f.w - 0.7, H, 0.5);
    }
    if (y < f.top - DICK - 0.5) for (const k of [-1, 1]) for (const s of [f.s0 + 0.6, z * -1, f.s1 - 0.6]) solid(mats.deck, f.x + k * (f.w / 2 - 0.5), (y + f.top - DICK) / 2, -s, 0.7, f.top - DICK - y, 0.7);
  }
  // Sockel, auf denen die Türme stehen, und das Haus, auf das ihre Spitze schlägt
  for (const t of stuerze) {
    const y = t.top - t.dick * Math.cos(t.a), z = t.quer ? -(t.s0 + t.w / 2) : -(t.s0 - t.dick / 2), x = t.quer ? t.x - t.quer * t.dick / 2 : t.x;
    solid(mats.roof, x, y - 25, z, t.quer ? t.dick + 1 : t.w + 1, 50, t.quer ? t.w + 1 : t.dick + 1);
    solid(mats.deck, x, y - 0.2, z, t.quer ? t.dick + 1.5 : t.w + 1.5, 0.4, t.quer ? t.w + 1.5 : t.dick + 1.5);
    const e = t.len - 3, ey = y + Math.sin(t.a1 ?? t.a) * e - 0.05;
    solid(mats.roof, t.quer ? t.x + t.quer * e : t.x, ey - 25, t.quer ? -(t.s0 + t.w / 2) : -(t.s0 + e), t.quer ? 5 : t.w - 0.6, 50, t.quer ? t.w - 0.6 : 5);
  }

  // Häuser, die noch stehen: Dachrand, obenauf ausgebrochene Mauerreste
  for (const h of haeuser) {
    const l = h.s1 - h.s0, z = -(h.s0 + h.s1) / 2;
    solid(mats.roof, h.x, h.top - 30, z, h.w, 60, l);
    solid(mats.trim, h.x, h.top - 0.3, z, h.w + 0.24, 0.5, l + 0.24);
    for (let i = 0; i < 5; i++) { const b = h.w / 5, k = 0.6 + hash(h.s0 + i) * 2.4; solid(mats.deck, h.x - h.w / 2 + b * (i + 0.5), h.top + k / 2, z + l / 2 - 0.3, b, k, 0.5); }
  }

  // Umfallen: erst zittern, dann immer schneller, beim Aufschlag ein kurzes Nachfedern. Liefert die Neigung, π/2 = steht noch
  const kippe = (t, ende) => {
    if (!(t > 0)) return Math.PI / 2;
    const u = t / FALL;
    if (u < 1) return Math.PI / 2 - (Math.PI / 2 - ende) * u ** 2.8 + (u < 0.35 ? Math.sin(t * 60) * 0.004 : 0);
    const n = t - FALL;
    return ende + Math.abs(Math.sin(n * 14)) * 0.012 * Math.exp(-n * 7);
  };
  // Lage eines Stücks vom Turm: Drehpunkt ist die untere Kante, zu der er fällt
  const D = new THREE.Vector3(), AX = new THREE.Vector3();
  const lageTurm = (t, winkel, u, runter, out) => {
    if (t.quer) { D.set(t.quer, 0, 0); AX.set(0, 0, 1); Q.setFromAxisAngle(AX, t.quer * winkel); } else { D.set(0, 0, -1); AX.set(1, 0, 0); Q.setFromAxisAngle(AX, winkel); }
    const c = Math.cos(winkel), s = Math.sin(winkel), hoch = t.dick - runter;
    out.set(t.x, t.top - t.dick * Math.cos(t.a), -t.s0 - t.dick * Math.sin(t.a));
    if (t.quer) out.set(t.x, t.top - t.dick, -(t.s0 + t.w / 2));
    out.addScaledVector(D, c * u - s * hoch); out.y += s * u + c * hoch;
    return out;
  };

  // Trümmer: Jede gebrochene Platte zerfällt in Stücke, vom Fuß aus der Reihe nach
  const TX = 3, TZ = 3, MAX = 44, LEBEN = 1.9, schutt = viele(own(new THREE.DodecahedronGeometry(0.72, 0)), matt(0xffffff), MAX * TX * TZ);
  for (let i = 0; i < schutt.count; i++) schutt.setColorAt(i, C.setHex([TON.ziegel, TON.beton, TON.turm][i % 3]).multiplyScalar(0.85 + hash(i) * 0.3));
  // Staub: wenige weiche Wolken unter der Bruchkante und neben den Türmen, nie vor der Kamera
  const wolke = own(new THREE.MeshLambertMaterial({ color: TON.staub, transparent: true, opacity: 0.55, flatShading: true, emissive: TON.staub, emissiveIntensity: 0.25 }));
  const WOLKEN = 90, staub = viele(own(new THREE.IcosahedronGeometry(1, 1)), wolke, WOLKEN, false);

  // Brocken: Stück Mauer, das ein Loch schlägt; darüber zeigt ein Schatten auf dem Dach, wo
  const fels = viele(own(new THREE.DodecahedronGeometry(1, 0)), matt(TON.beton), brocken.length);
  const warn = own(new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.85, depthWrite: false }));
  const ringe = brocken.map(b => { const o = new THREE.Mesh(own(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2)), warn); o.position.set(b.x, b.top + 0.05, -b.s); stage.add(o); return o; });

  // Kulisse: Hochhäuser mit Fenstern, die neben der Strecke umfallen, und Kräne mit Abrissbirnen
  const wand = matt(0xffffff), glas = matt(0xffffff), kf = [];
  kulisse.forEach(k => {
    for (let y = 3; y < k.h - 2; y += 3.6) for (const [n, b, seite] of [[Math.floor(k.w / 3), k.w, 0], [Math.floor(k.d / 3), k.d, 1]]) for (let i = 0; i < n; i++) for (const r of seite ? [-1, 1] : [1])
      kf.push([k, seite ? r * k.w / 2 : ((i + 0.5) / n - 0.5) * b, y, seite ? ((i + 0.5) / n - 0.5) * b : k.d / 2, seite ? 0.16 : 1.5, 1.9, seite ? 1.5 : 0.16]);
  });
  const bau = viele(unit, wand, kulisse.length * 2), scheiben = viele(unit, glas, kf.length, false);
  kulisse.forEach((k, i) => { bau.setColorAt(i * 2, C.setHex([0xd8b092, 0xc99a86, 0xb9a392][i % 3])); bau.setColorAt(i * 2 + 1, C.setHex(TON.hell)); });
  kf.forEach((f, i) => scheiben.setColorAt(i, C.setHex(hash(i) > 0.82 ? 0xffd48a : 0x6f8a90)));
  const basis = kulisse.map(() => new THREE.Matrix4());

  const ort = platten.map(() => new THREE.Matrix4());
  return (dt, time, p) => {
    const m = p.mech.einsturz;
    if (!m) return;
    const t = Math.min(p.drawn ?? p.time, p.time), here = -p.pos.z, los = q => t - (m.los[q.nr] ?? Infinity);
    let ns = 0, nw = 0;
    const puste = (x, y, z, r) => { if (nw < WOLKEN && r > 0.02) staub.setMatrixAt(nw++, N.makeScale(r, r * 0.7, r).setPosition(x, y, z)); };
    const winkel = stuerze.map(q => kippe(los(q), neigung(m, q, t)));
    platten.forEach((q, i) => {
      const weg = t - bruch(p, q), tritt = m.tritt[q.id], T = stuerze[q.turm], l = q.s1 - q.s0;
      // Ohne Berührung (Brocken, Front) reißt sie im letzten Augenblick von der Mitte aus auf
      const k = clamp(tritt ? (t - tritt[0]) / Math.max(0.05, m.ab[q.id] - tritt[0]) : 1 + weg / 0.9, 0, 1);
      riss.setXYZW(i, k, tritt ? tritt[1] - q.x : 0, tritt ? (q.s0 + q.s1) / 2 - tritt[2] : 0, T ? -1 : q.muerbe ? 1 : 0);
      const M4 = ort[i];
      if (weg >= 0) {
        M4.copy(NULL); boden.setMatrixAt(i, NULL);
        if (weg > LEBEN || ns >= MAX * TX * TZ || q.s1 < here - 40) return;
        // Stücke fallen mit derselben Schwere wie die Figur
        for (let a = 0; a < TX; a++) for (let b = 0; b < TZ; b++) {
          const h = i * 9 + a * 3 + b, ox = ((a + 0.5) / TX - 0.5) * q.w, oz = ((b + 0.5) / TZ - 0.5) * l, n = weg - hash(h) * 0.1, f = Math.max(0, n);
          const gr = Math.min(q.w / TX, l / TZ) * (0.62 + hash(h + 3) * 0.3) * Math.min(1, (LEBEN - weg) * 2.5);
          A.set(q.x + ox * (1 + f * 0.25), q.top - 0.5 + (0.8 * hash(h + 1) - 0.2) * f * 3 - 11 * f * f, -(q.s0 + q.s1) / 2 + oz * (1 + f * 0.25));
          Q.setFromEuler(E.set(f * (hash(h + 5) - 0.5) * 9, h, f * (hash(h + 6) - 0.5) * 9));
          schutt.setMatrixAt(ns++, N.compose(A, Q, B.set(gr, gr * 0.62, gr)));
        }
        if (weg < 0.9) puste(q.x, q.top - 2.5 - weg * 6, -(q.s0 + q.s1) / 2, 2.6 * Math.sin(Math.PI * weg / 0.9));
        return;
      }
      if (T) {
        lageTurm(T, winkel[q.turm], q.u + q.l / 2, q.dick / 2, A);
        M4.compose(A, Q, ONE);
      } else M4.makeTranslation(q.x, q.top - q.dick / 2, -(q.s0 + q.s1) / 2);
      // Sie bebt und sackt, je näher der Bruch
      if (k > 0) { const z = k * k; N.makeRotationFromEuler(E.set(Math.sin(t * 71 + i) * 0.006 * z, 0, Math.sin(t * 83 + i * 2) * 0.008 * z)); M4.multiply(N); M4.elements[13] -= 0.13 * z - Math.sin(t * 97 + i) * 0.02 * z; }
      boden.setMatrixAt(i, N.copy(M4).scale(B.set(T?.quer ? q.l : q.w, q.dick, T?.quer ? T.w : l)));
    });
    deko.forEach(([i, x, y, z, w, h, d], j) => {
      const q = platten[i];
      zier.setMatrixAt(j, ort[i].elements[0] === 0 && ort[i].elements[1] === 0 ? NULL : N.makeScale(w, h, d).setPosition(x, q.dick / 2 + y, z).premultiply(ort[i]));
    });
    // Aufschlag der Türme: Staub quillt auf beiden Seiten hervor, die Lauffläche bleibt frei
    for (const q of stuerze) {
      const u = (los(q) - FALL) / 1.5;
      if (u > 0 && u < 1) for (let i = 0; i < 7; i++) for (const k of [-1, 1]) {
        const a = q.len * (i + 0.2 + 0.6 * hash(i * 3 + k)) / 7, r = (1.4 + hash(i) * 1.2) * Math.sin(Math.PI * Math.min(1, u ** 0.6)), o = k * (q.w / 2 + 1 + u * (2.5 + 2 * hash(i + k)));
        puste(q.quer ? q.x + q.quer * a : q.x + o, q.top - q.dick * 0.8 - u, q.quer ? -(q.s0 + q.w / 2) + o : -(q.s0 + a), r);
      }
    }
    brocken.forEach((b, i) => {
      const n = los(b), u = n / FALL, da = u > 0 && u < 1;
      ringe[i].visible = da; if (da) ringe[i].scale.setScalar(b.r * (1.35 - 0.35 * u));
      Q.setFromEuler(E.set(n * 2, 1, n * 3)); A.set(b.x, b.top + b.r * 0.6 + 58 * (1 - u * u), -b.s);
      fels.setMatrixAt(i, da ? N.compose(A, Q, B.setScalar(b.r * 0.72)) : NULL);
      const v = (n - FALL) / 0.9;
      if (v > 0 && v < 1) for (let j = 0; j < 6; j++) { const a = j * 1.05; puste(b.x + Math.cos(a) * b.r * (0.7 + v * 0.5), b.top - 2.5 - v * 2, -b.s + Math.sin(a) * b.r * (0.7 + v * 0.5), 1.9 * Math.sin(Math.PI * v)); }
    });
    kulisse.forEach((k, i) => {
      // Sackt erst ein Stück in sich zusammen, dann kippt es und verschwindet hinter den Dächern
      const n = Math.max(0, los(k)), u = clamp((n - 0.3) / 3.2, 0, 1), sack = Math.min(9, n * n * 1.6), w = u ** 2.2 * 1.45;
      E.set(k.to ? 0 : -w, 0, k.to ? -k.to * w : 0); Q.setFromEuler(E);
      basis[i].compose(A.set(k.x, k.y - sack - (u >= 1 ? (n - 3.5) * 8 : 0), -k.s), Q, ONE);
      const weg = n > 9;
      bau.setMatrixAt(i * 2, weg ? NULL : N.makeScale(k.w, k.h, k.d).setPosition(0, k.h / 2, 0).premultiply(basis[i]));
      bau.setMatrixAt(i * 2 + 1, weg ? NULL : N.makeScale(k.w + 0.6, 0.8, k.d + 0.6).setPosition(0, k.h - 0.3, 0).premultiply(basis[i]));
      if (n > 0 && n < 3.5) for (let j = 0; j < 4; j++) { const v = clamp(n * 0.8 - j * 0.12, 0, 1); puste(k.x + (j - 1.5) * k.w * 0.35, Math.max(k.y, -6) + 2 + j % 2 * 2 + v * 2, -k.s + k.d * 0.6, (3 + j % 2 * 1.5) * Math.sin(Math.PI * clamp(n / 3.5, 0, 1)) * v); }
    });
    kf.forEach(([k, x, y, z, w, h, d], i) => { const j = kulisse.indexOf(k); scheiben.setMatrixAt(i, los(k) > 9 ? NULL : N.makeScale(w, h, d).setPosition(x, y, z).premultiply(basis[j])); });
    schutt.count = ns; staub.count = nw;
    staub.visible = nw > 0; schutt.visible = ns > 0;
    for (const im of [boden, zier, schutt, staub, fels, bau, scheiben]) im.instanceMatrix.needsUpdate = true;
    riss.needsUpdate = true;
  };
}
