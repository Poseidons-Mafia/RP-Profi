// Geist: zeichnet den Lauf ab der Lichtschranke auf und lässt den schnellsten als durchsichtige Figur mitlaufen.
import * as THREE from '../lib/three.module.min.js';
import { Runner } from './runner.js';
import { Player } from './player.js';
import { smooth } from './ease.js';
import { toWorld, dirOwn } from './tilt.js';

const STEP = 1 / 120, EVERY = 2, DT = STEP * EVERY;   // jeder zweite Physikschritt, also 60 Bilder je Sekunde
const MAX = 180;                                      // längere Läufe nicht aufzeichnen, der Speicher im Browser ist knapp
const STATES = ['ground', 'air', 'slide', 'roll', 'vault', 'wallrun', 'rail', 'ramp'];
const N = 11;   // Zahlen je Bild: x y z, Steigen, yaw, Beintempo, Zustand, Wandseite, Ziel x z, Merker
const GROUNDED = 1, STUN = 2, SHOT = 4, GLIDE = 8;
const LEFT = 16, RIGHT = 32, HALF = 64;   // Schwerkraft zur Wand; HALF: gewechselt schon im Schritt zwischen zwei Bildern

export class Recorder {
  constructor() { this.reset(); }
  reset() { this.n = 0; this.half = this.was = 0; this.shot = false; this.data = []; }
  // Einmal je Physikschritt, sobald die Uhr läuft; aim: Zielscheibe in Weltrichtung
  step(p, side, aim) {
    const k = p.mech?.side?.k ?? 0;
    if (this.n++ % EVERY || this.n * STEP > MAX) { this.half = k; return; }
    const r = Math.round, { pos, vel } = p;
    this.data.push(r(pos.x * 1000), r(pos.y * 1000), r(pos.z * 1000), r(vel.y * 100), r(p.yaw * 1000), r(p.pace * 100),
      Math.max(0, STATES.indexOf(p.state)), side, r(aim.x * 100), r(aim.z * 100),
      (p.grounded ? GROUNDED : 0) | (p.stun > 0 ? STUN : 0) | (this.shot ? SHOT : 0) | (p.mech?.glide ? GLIDE : 0)
      | (k < 0 ? LEFT : k > 0 ? RIGHT : 0) | (k !== this.was && this.half === k ? HALF : 0));
    this.shot = false; this.was = k;
  }
  // Fertiger Lauf oder null, wenn er zu lang war
  run(time) { return time > MAX || !this.data.length ? null : { time, data: this.data }; }
}

export const valid = r => r?.time > 0 && Array.isArray(r.data) && r.data.length >= N && r.data.length % N === 0 && r.data.every(Number.isFinite);

// Stand des Laufs zur Zeit t der Uhr. Nach dem letzten Bild fliegt die Figur geradeaus weiter in den Ring
export function sample({ data }, t) {
  const last = data.length / N - 1, u = Math.max(0, t / STEP - 1) / EVERY;   // das erste Bild entsteht nach einem Schritt
  const i = Math.min(Math.floor(u), Math.max(0, last - 1)), j = Math.min(i + 1, last), f = u - i, g = Math.min(1, f);
  const v = (k, w = f) => data[i * N + k] + (data[j * N + k] - data[i * N + k]) * w;
  // Dreht die Schwerkraft, springt der Ort in einen anderen Raum: bis dahin und danach nicht mischen, die Höhe läuft mit ihrem Tempo weiter
  const flag = k => data[k * N + 10], swap = (flag(i) ^ flag(j)) & (LEFT | RIGHT), over = g >= (flag(j) & HALF ? 0.49 : 0.99);
  const own = swap && over ? j : i, x = swap ? data[own * N] / 1000 : v(0) / 1000;
  const y = swap ? data[own * N + 1] / 1000 + data[own * N + 3] / 100 * DT * (own === i ? f : f - 1) : v(1) / 1000;
  const now = g < 1 ? i : j, at = k => data[now * N + k];
  let since = now;   // Beginn des Zustands, die Animation von Rolle und Sprung hängt daran
  while (since > 0 && data[(since - 1) * N + 6] === at(6)) since--;
  const turn = (data[j * N + 4] - data[i * N + 4]) / 1000;
  return {
    i: now, pos: { x, y, z: v(2) / 1000 }, vel: { y: v(3, g) / 100 },
    yaw: data[i * N + 4] / 1000 + Math.atan2(Math.sin(turn), Math.cos(turn)) * g, pace: v(5, g) / 100,
    state: STATES[at(6)] ?? 'ground', t: (u - since) * DT, side: at(7), aim: { x: v(8, g) / 100, z: v(9, g) / 100 },
    grounded: !!(at(10) & GROUNDED), stun: at(10) & STUN ? 1 : 0, cells: 0, mech: { glide: !!(at(10) & GLIDE) },
    k: flag(own) & LEFT ? -1 : flag(own) & RIGHT ? 1 : 0,
  };
}
const shotBetween = ({ data }, a, b) => { for (let i = a + 1; i <= b; i++) if (data[i * N + 10] & SHOT) return true; return false; };

const STRONG = 0.62, OUT = 0.35;   // Deckkraft, Sekunden zum Verblassen im Ziel
export class Ghost {
  constructor(scene) {
    this.figure = new Runner();
    this.run = null; this.i = -1;
    this.skin = new THREE.MeshLambertMaterial({ color: 0x6a4dff, emissive: 0x4a30d8, flatShading: true, transparent: true, depthWrite: false, fog: false });
    // Heller Rand, damit er sich vor hellen Dächern und vor dem Nachthimmel abhebt
    this.skin.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
        float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0);
        outgoingLight = mix(outgoingLight, vec3(0.85, 0.85, 1.0), rim * 0.8);
        diffuseColor.a *= 1.0 + rim * 0.5;
        #include <opaque_fragment>`);
    };
    // Erst nur die Tiefe zeichnen, sonst schimmern die Körperteile durcheinander durch
    const depth = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });
    const parts = [];
    this.figure.root.traverse(o => { if (o.isMesh) parts.push(o); });
    for (const o of parts) {
      o.material = this.skin; o.castShadow = false; o.renderOrder = 7;
      const d = new THREE.Mesh(o.geometry, depth);
      d.renderOrder = 6; o.add(d);
    }
    this.figure.root.visible = false;
    this.actor = new THREE.Group(); this.actor.add(this.figure.root); scene.add(this.actor);   // liegt an der Wand quer
  }
  // Neuer Versuch oder neues Level; run: aufgezeichneter Lauf oder null
  reset(run) { this.run = run; this.i = -1; this.k = 0; this.figure.root.visible = false; }
  // t: Stand der Uhr, me: Figur des Spielers in der Welt, eye: Kamera, side: Lage der Wände (tilt.js). Vor der Lichtschranke bleibt der Geist unsichtbar
  update(dt, t, me, eye, side) {
    const { run, figure } = this, root = figure.root;
    if (!run || t <= 0 || t > run.time + OUT) { root.visible = false; return; }
    const q = sample(run, t), { pos } = q;
    if (this.i < 0) { figure.reset(q.yaw); figure.phase = 0; } else if (shotBetween(run, this.i, q.i)) figure.fire();
    this.i = q.i;
    if (q.k !== this.k) { figure.lay = (this.k - q.k) * Math.PI / 2; this.k = q.k; }
    this.actor.position.set(0, 0, 0); this.actor.rotation.z = 0;   // die Figur rechnet in ihrem Raum, gedreht wird erst fürs Bild
    const lie = side && { ...side, k: q.k }, d = dirOwn(lie, Player.aimDir(q.aim.x, q.aim.z)), c = toWorld(lie, pos);
    figure.update(dt, q, pos, q.side, { x: pos.x + d.x * 6, y: pos.y + 1.3 + d.y * 6, z: pos.z + d.z * 6 });
    // Dicht an der eigenen Figur oder vor der Kamera verblassen, damit er nie die Sicht nimmt
    const near = o => Math.hypot(c.x - o.x, c.y - o.y, c.z - o.z);
    this.skin.opacity = STRONG * smooth(0.6, 3, near(me)) * smooth(2, 4.5, near(eye)) * Math.min(1, 1 - (t - run.time) / OUT);
    if (q.k) { this.actor.position.copy(toWorld(lie, { x: 0, y: 0, z: 0 })); this.actor.rotation.z = q.k * Math.PI / 2; }
    root.visible = this.skin.opacity > 0.01;
  }
}
