// Low-Poly-Figur aus einfachen Formen, vollständig per Code animiert.
import * as THREE from '../lib/three.module.min.js';
import { CFG } from './player.js';
import { spring, smooth } from './ease.js';

const mat = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const M = { jacket: mat(0xffc22e), pants: mat(0x27375c), skin: mat(0xb9764f), hair: mat(0x2a1d1c), shoe: mat(0xffffff), red: mat(0xee4b36) };

function part(parent, geo, m, x, y, z) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z); o.castShadow = true;
  parent.add(o);
  return o;
}
function joint(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z); parent.add(g);
  return g;
}
// Cyborg-Teile: dunkles Metall, helle Kappen, leuchtende Energie
const STEEL = mat(0x3a4656), PLATE = mat(0xe9eef0);
export const GLOW = 0x35f0ff;
const glow = () => new THREE.MeshBasicMaterial({ color: GLOW });
const DOWN = new THREE.Vector3(0, -1, 0), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), vA = new THREE.Vector3(), vB = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

// Sich verjüngendes Glied, Drehpunkt oben
const limb = (r1, r2, len) => new THREE.CylinderGeometry(r1, r2, len, 6).translate(0, -len / 2, 0);

// Werte einer Pose; Winkel im Bogenmaß, positiv = nach vorn
const REST = { y: 0.92, lean: 0, roll: 0, twist: 0, head: 0, tL: 0, tR: 0, kL: 0, kR: 0, aL: 0, aR: 0, eL: 0.2, eR: 0.2, oL: 0.1, oR: 0.1, side: 0, wide: 0, tilt: 0 };   // side: Körper quer zur Laufrichtung, wide: Beine gegrätscht, tilt: ganze Figur nach vorn gekippt, um die Füße

const mix = (a, b, w) => { const o = {}; for (const k in a) o[k] = a[k] + (b[k] - a[k]) * w; return o; };

export class Runner {
  constructor() {
    this.root = new THREE.Group();
    const body = this.body = joint(this.root, 0, REST.y, 0);
    part(body, new THREE.CylinderGeometry(0.17, 0.15, 0.2, 7), M.pants, 0, 0, 0);
    const torso = this.torso = joint(body, 0, 0.06, 0);
    const chest = part(torso, new THREE.CylinderGeometry(0.23, 0.16, 0.5, 7).translate(0, 0.27, 0), M.jacket, 0, 0, 0);
    chest.scale.z = 0.72;
    part(torso, new THREE.BoxGeometry(0.25, 0.32, 0.12), M.red, 0, 0.3, 0.19);
    const head = this.head = joint(torso, 0, 0.56, 0);
    part(head, new THREE.CylinderGeometry(0.06, 0.07, 0.1, 6), M.skin, 0, 0.02, 0);
    part(head, new THREE.IcosahedronGeometry(0.145, 1), M.skin, 0, 0.18, -0.01);
    part(head, new THREE.IcosahedronGeometry(0.155, 1), M.hair, 0, 0.225, 0.035);
    part(head, new THREE.IcosahedronGeometry(0.07, 0), M.hair, 0, 0.27, 0.19);
    for (const [k, s] of [['L', -1], ['R', 1]]) {
      const arm = this['a' + k] = joint(torso, 0.25 * s, 0.46, 0);
      if (k === 'L') {
      part(arm, limb(0.068, 0.055, 0.29), M.jacket, 0, 0, 0);
      const el = this['e' + k] = joint(arm, 0, -0.28, 0);
      part(el, limb(0.052, 0.04, 0.25), M.skin, 0, 0, 0);
      part(el, new THREE.IcosahedronGeometry(0.055, 0), M.skin, 0, -0.28, 0);
      } else this.buildHand(arm);
      const leg = this['t' + k] = joint(body, 0.095 * s, -0.05, 0);
      part(leg, limb(0.098, 0.07, 0.42), M.pants, 0, 0, 0);
      const kn = this['k' + k] = joint(leg, 0, -0.41, 0);
      part(kn, limb(0.07, 0.045, 0.4), M.pants, 0, 0, 0);
      const ft = this['f' + k] = joint(kn, 0, -0.39, 0);
      part(ft, new THREE.BoxGeometry(0.1, 0.09, 0.27), M.shoe, 0, -0.02, -0.06);
    }
    this.pose = { ...REST }; this.poseV = {};
    this.turn = { yaw: 0 }; this.turnV = { yaw: 0 };
    this.soft = { dip: 0, step: 0, jolt: 0 }; this.softV = {};   // Landung abfedern, Stufen und Rückstoß glätten
    this.reset(0);
    this.phase = 0; this.time = 0;
    this.kick = 0; this.aimMix = 1; this.mixV = {};
    this.follow = { x: 0, z: 0, vx: 0, vz: 0 };   // Oberkörper federt dem Arm nach
  }

  // Nach einem Neustart nichts aus dem letzten Lauf nachschwingen lassen
  reset(yaw) {
    this.turn.yaw = yaw; this.turnV.yaw = 0;
    Object.assign(this.soft, { dip: 0, step: 0, jolt: 0 }); this.softV = {};
    this.lastY = null; this.wasGround = true; this.fall = 0;
    this.state = 'ground'; this.st = 0; this.spin = 0;
    this.lay = 0;   // Schwerkraft gedreht: So weit liegt der Körper noch in der alten Lage
  }

  // Übergroßer Unterarm mit drei Energiezellen und gespreizter Hand
  buildHand(arm) {
    arm.scale.setScalar(1.2);
    part(arm, new THREE.IcosahedronGeometry(0.115, 0), PLATE, 0, 0, 0);
    part(arm, limb(0.055, 0.05, 0.26), STEEL, 0, 0, 0);
    const el = this.eR = joint(arm, 0, -0.26, 0);
    const fore = this.fore = joint(el, 0, 0, 0);
    part(fore, new THREE.CylinderGeometry(0.085, 0.13, 0.34, 6).translate(0, -0.17, 0), STEEL, 0, 0, 0);
    part(fore, new THREE.CylinderGeometry(0.115, 0.145, 0.1, 6), PLATE, 0, -0.31, 0);
    this.cellMats = [0, 1, 2].map(i => {
      const m = glow();
      const c = part(fore, new THREE.TorusGeometry(0.108 + i * 0.012, 0.018, 4, 6), m, 0, -0.06 - i * 0.075, 0);
      c.rotation.x = Math.PI / 2; c.castShadow = false;
      return m;
    });
    const hand = joint(fore, 0, -0.38, 0);
    part(hand, new THREE.CylinderGeometry(0.1, 0.115, 0.08, 6), STEEL, 0, 0, 0);
    this.palm = part(hand, new THREE.CylinderGeometry(0.066, 0.066, 0.03, 10), glow(), 0, -0.05, 0);
    this.palm.castShadow = false;
    this.fingers = [0, 1, 2, 3, 4].map(i => {
      const a = i / 5 * Math.PI * 2, g = joint(hand, Math.cos(a) * 0.1, -0.02, Math.sin(a) * 0.1);
      g.rotation.y = -a;
      const f = joint(g, 0, 0, 0);
      part(f, new THREE.BoxGeometry(0.045, 0.15, 0.05).translate(0, -0.075, 0), PLATE, 0, 0, 0);
      return f;
    });
    this.muzzle = joint(hand, 0, -0.1, 0);
  }

  fire() { this.kick = 1; }
  sputter() { this.kick = Math.max(this.kick, 0.35); }

  target(p, side) {
    const o = { ...REST }, sp = p.pace, k = Math.min(1, sp / 9);
    const s = Math.sin(this.phase), c = Math.cos(this.phase);
    switch (p.state) {
      case 'slide':
        return { ...o, y: 0.3, lean: 0.75, tL: 1.5, tR: 1.1, kL: -0.15, kR: -1.5, aL: -0.9, aR: 0.9, eL: 0.3, eR: 0.6, oL: 0.6, oR: 0.3, head: -0.5 };
      case 'roll':
        return { ...o, y: 0.42, lean: -0.9, head: -0.7, tL: 2.1, tR: 2, kL: -2.2, kR: -2.2, aL: 1.5, aR: 1.5, eL: 1.4, eR: 1.4 };
      case 'vault':
        return { ...o, y: 0.8, lean: -0.75, roll: 0.35, tL: 1.4, tR: 0.7, kL: -1.4, kR: -1.2, aL: 0.4, aR: 1.1, eL: 0.2, eR: 0.1, oL: 0.9, oR: 0.1, head: 0.4 };
      case 'wallrun':
        return { ...this.run(o, s, c, 1), roll: side * 0.38, oL: side > 0 ? 0.2 : 1.1, oR: side > 0 ? 1.1 : 0.2 };
      case 'rail': {
        // Quer auf der Schiene, tief in den Knien, dem Gefälle nach geneigt
        const w = Math.sin(this.time * 9), down = Math.atan2(-p.vel.y, sp + 1);
        return { ...o, y: 0.66 + 0.012 * w, side: -1.15, wide: 0.5, lean: -0.42, twist: 0.5, roll: down * 0.7, head: 0.25, tL: 0.75, tR: 0.7, kL: -1.35, kR: -1.3, aL: 0.25 + 0.12 * w, aR: 0, eL: 0.35, oL: 1.35 + 0.1 * w, oR: 0.9 };
      }
      case 'ramp': {
        // Schanze: aufrecht quer wie auf einem Brett, gerutscht in tiefer Hocke; immer senkrecht zum Hang
        const w = Math.sin(this.time * 11), tilt = Math.atan2(-p.vel.y, sp + 1) * 0.85;
        if (p.mech?.rampen?.tuck ?? true) return { ...o, tilt, y: 0.52 + 0.01 * w, wide: 0.18, lean: -0.95, head: 0.75, tL: 1.75, tR: 1.45, kL: -2.05, kR: -2, aL: -0.9 + 0.05 * w, aR: 0, eL: 0.5, oL: 0.5, oR: 0.5 };
        return { ...o, tilt, y: 0.72 + 0.012 * w, side: -0.9, wide: 0.42, lean: -0.35, twist: 0.45, head: 0.2, tL: 0.65, tR: 0.6, kL: -1.15, kR: -1.1, aL: 0.25 + 0.12 * w, aR: 0, eL: 0.35, oL: 1.35 + 0.1 * w, oR: 0.9 };
      }
      case 'air': {
        // Von einer Stufe herunter einfach weiterlaufen
        if (this.st < 0.07 && p.vel.y <= 0) break;
        const w = Math.sin(this.time * 14);
        const up = { ...o, lean: -0.2, tL: 1.25, tR: -0.35, kL: -1.2, kR: -0.7, aL: -0.5, aR: 1.5, eL: 0.6, eR: 0.7, oL: 0.5, oR: 0.3 };
        const down = { ...o, lean: -0.15, tL: 0.75, tR: 0.15, kL: -0.6, kR: -0.8, aL: 0.6 + 0.2 * w, aR: 0.6 - 0.2 * w, eL: 0.4, eR: 0.4, oL: 1.1, oR: 1.1 };
        // Rund um den Scheitelpunkt überblenden
        return mix(down, up, smooth(-4, 4, p.vel.y));
      }
    }
    if (p.stun > 0) return { ...o, y: 0.55, lean: -0.8, tL: 1.4, tR: 1, kL: -2, kR: -1.8, aL: 0.8, aR: 0.8, eL: 0.4, eR: 0.4, head: 0.4 };
    if (p.mech?.glide) {
      // Auf Eis: leicht quer, tief in den Knien, der freie Arm hält die Balance
      const w = Math.sin(this.time * 3.4);
      return { ...o, y: 0.74 + 0.015 * w, side: -0.55, wide: 0.24, lean: -0.38, twist: 0.35, roll: 0.05 * w, head: 0.2, tL: 0.95, tR: 0.35, kL: -1.05, kR: -1.05, aL: -0.35 + 0.2 * w, eL: 0.3, oL: 1.15 + 0.12 * w, oR: 0.6 };
    }
    const b = Math.sin(this.time * 2.2);
    const idle = { ...o, y: 0.91 + 0.008 * b, lean: -0.04 + 0.02 * b, tL: 0.06, tR: -0.04, kL: -0.1, kR: -0.06, aL: 0.05 * b, aR: 0.05 * b, oL: 0.14, oR: 0.14 };
    return mix(idle, this.run(o, s, c, k), smooth(0.2, 1.8, sp));
  }

  // Nur glatte Kurven, damit Knie und Hüfte an keiner Stelle des Schritts knicken
  run(o, s, c, k) {
    const lift = x => ((1 + x) / 2) ** 2;
    return {
      ...o, y: 0.9 + 0.05 * k * c * c, lean: -0.1 - 0.2 * k, twist: 0.18 * s * k, roll: 0.035 * s * k, head: 0.15 * k,
      tL: 0.15 + 0.95 * s * k, tR: 0.15 - 0.95 * s * k,
      kL: -0.2 - 1.45 * k * lift(c), kR: -0.2 - 1.45 * k * lift(-c),
      aL: -0.1 - 0.95 * s * k, aR: -0.1 + 0.95 * s * k, eL: 0.3 + (1.1 - 0.25 * s) * k, eR: 0.3 + (1.1 + 0.25 * s) * k,
    };
  }

  // aim: Zielpunkt in der Welt, hot: 0..1 beim gehaltenen Zielen
  update(dt, p, pos, side, aim, hot = 0) {
    this.time += dt;
    this.phase += p.pace * dt * (1.75 - 0.045 * p.pace);
    // Eigene Uhr je Zustand: läuft mit dem Bild statt in Physikschritten
    if (p.state !== this.state || Math.abs(this.st + dt - p.t) > 0.03) this.st = p.t; else this.st += dt;
    this.state = p.state;
    const t = this.target(p, side), q = this.pose, soft = this.soft;
    const w0 = p.state === 'ground' && p.pace > 2 ? 44 : 32;
    for (const k in t) spring(q, this.poseV, k, t[k], w0, dt);
    // Rolle: Drehung direkt setzen; wird sie unterbrochen, zügig zu Ende drehen statt zurückzuspringen
    if (p.state === 'roll') { const f = Math.min(1, this.st / 0.42); this.spin = Math.PI * 2 * f * (1.4 - 0.4 * f); }
    else if (this.spin > 0 && (this.spin += dt * 16) >= Math.PI * 2) this.spin = 0;

    this.lay *= Math.exp(-dt * 13);

    // Stufen hebt die Physik in einem Schritt, die Figur steigt weich hinterher
    const ground = p.grounded, dy = this.lastY === null ? 0 : pos.y - this.lastY;
    if (ground && this.wasGround && Math.abs(dy) < 0.5) soft.step -= dy;
    if (p.state === 'ground' && !this.wasGround) this.softV.dip = (this.softV.dip || 0) + Math.min(15, this.fall) * 0.4;
    this.fall = Math.max(0, -p.vel.y); this.lastY = pos.y; this.wasGround = ground;
    spring(soft, this.softV, 'step', 0, 26, dt);
    spring(soft, this.softV, 'dip', 0, 14, dt);
    spring(soft, this.softV, 'jolt', this.kick * this.kick * 0.35, 60, dt);
    const dip = soft.dip;

    this.root.position.set(pos.x, pos.y + soft.step, pos.z);
    const d = p.yaw - this.turn.yaw;
    spring(this.turn, this.turnV, 'yaw', this.turn.yaw + Math.atan2(Math.sin(d), Math.cos(d)), 30, dt);
    this.root.rotation.y = this.turn.yaw + q.side;
    // In Kurven legt sich die Figur hinein
    const bank = Math.max(-0.2, Math.min(0.2, this.turnV.yaw * 0.035));
    // tilt kippt in Laufrichtung, auch wenn die Figur quer steht
    const up = q.y - dip, over = up * Math.sin(q.tilt), c = Math.cos(q.side), n = Math.sin(q.side);
    this.body.position.set(n * over, up * Math.cos(q.tilt), -c * over);
    this.body.rotation.set(-this.spin - c * q.tilt, 0, q.roll + bank - n * q.tilt + this.lay);
    // Zielrichtung aus Sicht der Figur: Schulter und Brust drehen sich mit, der Kopf schaut hin
    const w = this.follow;
    let gx = 0, gz = 0;
    if (aim) {
      vA.set(aim.x - pos.x, aim.y - pos.y - 1.3, aim.z - pos.z).normalize().applyAxisAngle(UP, -this.root.rotation.y);
      gx = vA.x; gz = vA.z;
    }
    const h = Math.min(dt, 0.03);
    w.vx += ((gx - w.x) * 260 - w.vx * 22) * h; w.x += w.vx * h;
    w.vz += ((gz - w.z) * 260 - w.vz * 22) * h; w.z += w.vz * h;
    const body = this.aimMix;
    // Rückstoß läuft durch den ganzen Oberkörper
    const jolt = soft.jolt;
    this.torso.rotation.set(q.lean + (w.z * -0.16 + w.z * jolt) * body, q.twist - (w.x * 0.3 + w.z * 0.42) * body, (w.x * -0.24 + w.x * jolt) * body);
    this.head.rotation.set(q.head - 0.15 * body, (w.z * 0.3 - w.x * 0.35) * body, 0);
    for (const [k, s] of [['L', -1], ['R', 1]]) {
      const th = q['t' + k] + dip * 4.4, kn = q['k' + k] - dip * 8.8;
      this['t' + k].rotation.x = th; this['t' + k].rotation.z = q.wide * s;
      this['k' + k].rotation.x = kn;
      this['f' + k].rotation.x = 0.4 * Math.tanh(-(th + kn) * 1.5);   // Sohle möglichst flach halten
      this['a' + k].rotation.set(q['a' + k], 0, q['o' + k] * s);
      this['e' + k].rotation.x = q['e' + k];
    }

    // Die Hand zeigt immer dorthin, wohin geschossen wird; beim Drüberspringen stützt sie sich ab
    const free = p.state === 'roll' || p.state === 'vault' || !aim;
    spring(this, this.mixV, 'aimMix', free ? 0 : 1, 32, dt);
    if (aim) {
      this.torso.updateWorldMatrix(true, false);
      this.torso.getWorldQuaternion(qA).invert();
      qB.setFromUnitVectors(DOWN, vA.set(aim.x, aim.y, aim.z).sub(this.aR.getWorldPosition(vB)).normalize().applyQuaternion(qA));
      // Keine Glättung: der Arm steht in jedem Bild genau dort, wo die Maus ihn hinführt
      if (this.aimMix > 0.97) this.aR.quaternion.copy(qB); else this.aR.quaternion.slerp(qB, this.aimMix);
      this.eR.rotation.x *= 1 - this.aimMix;
    }
    this.kick = Math.max(0, this.kick - dt * 4.5);
    this.fore.position.y = this.kick * this.kick * 0.2;
    const open = 0.25 + hot * 0.45 + this.kick * 0.8;
    for (const f of this.fingers) f.rotation.z = open;
    this.palm.scale.setScalar(1 + hot * 0.35 + this.kick);
    this.cellMats.forEach((m, i) => m.color.setHex(i < p.cells * 3 / CFG.cells ? GLOW : 0x18242e));
  }
}
