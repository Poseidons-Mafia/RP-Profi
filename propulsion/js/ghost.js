// Geist: lässt einen aufgezeichneten Lauf (trail.js) als durchsichtige Figur mitlaufen.
import * as THREE from '../lib/three.module.min.js';
import { Runner } from './runner.js';
import { Player } from './player.js';
import { smooth } from './ease.js';
import { sample, shotBetween } from './trail.js';
import { toWorld, dirOwn } from './tilt.js';

const STRONG = 0.62, OUT = 0.35;   // Deckkraft, Sekunden zum Verblassen im Ziel
export class Ghost {
  // color: Farbe der Figur, glow: ihr eigenes Leuchten
  constructor(scene, color = 0x6a4dff, glow = 0x4a30d8) {
    this.figure = new Runner();
    this.run = null; this.i = -1;
    this.skin = new THREE.MeshLambertMaterial({ color, emissive: glow, flatShading: true, transparent: true, depthWrite: false, fog: false });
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
