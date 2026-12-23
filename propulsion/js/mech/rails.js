// Schienen zum Gleiten. Wer nah genug herankommt, rastet ein und gleitet ohne Reibung bis ans Ende.
// Springen oder Schießen löst ab, am Ende fliegt man mit vollem Schwung weiter. Nur für Strecken ohne Kurven (Welt z = -s).
// list: Schienen als Punkte [s, x, y] in Laufrichtung, y = Oberkante; dazwischen eine glatte Linie.
// carts: Lorenzüge [Nummer der Schiene, s0, s1], die darauf stehen. Wer nicht ausweicht, wird zur Mitte hin darüber geschleudert.
// ramps: Nummern der Schienen, die heil in einer Schanze enden, alle anderen sind am Ende abgerissen
import { Math } from '../math.js';
import { CFG } from '../player.js';
import { spring } from '../ease.js';

export const RAIL = {
  side: 1.9, mouth: 2.8, mouthLen: 9,   // Fangbreite, am Anfang der Schiene breiter
  over: 0.6, under: 1.3,                // so hoch über und so tief unter der Oberkante greift sie
  min: 13, push: 14, gain: 0.8, fall: 7, // Mindesttempo und wie schnell es erreicht ist; Zuwachs je Sekunde, bergab mehr
  hop: 6.2, snap: 15,                   // seitlicher Absprung zur Nachbarschiene; wie zügig die Figur auf die Schiene rückt
  off: 0.35,                            // so lange greift die eben verlassene Schiene nicht
  cart: { h: 2.3, w: 2.2, up: 10, side: 5, keep: 0.85, off: 0.9 }, // Lore: Maße; Wurf nach oben und zur Seite, Rest vom Tempo, danach greift ihre Schiene nicht
};
export const GOLD = 0xffc400;

// Punkte -> Funktion: Ort und Steigung an der Stelle s
export function rail(pts) {
  const n = pts.length, m = [1, 2].map(k => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    return (b[k] - a[k]) / (b[0] - a[0]);
  }));
  const curve = (k, i, l, t) => {
    const a = pts[i][k], b = pts[i + 1][k], ma = m[k - 1][i] * l, mb = m[k - 1][i + 1] * l, t2 = t * t, t3 = t2 * t;
    return [a * (2 * t3 - 3 * t2 + 1) + ma * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + mb * (t3 - t2),
      ((a - b) * (6 * t2 - 6 * t) + ma * (3 * t2 - 4 * t + 1) + mb * (3 * t2 - 2 * t)) / l];
  };
  return {
    s0: pts[0][0], s1: pts[n - 1][0],
    at(s) {
      let i = 0;
      while (i < n - 2 && s > pts[i + 1][0]) i++;
      const l = pts[i + 1][0] - pts[i][0], t = Math.max(0, Math.min(1, (s - pts[i][0]) / l));
      const [x, dx] = curve(1, i, l, t), [y, dy] = curve(2, i, l, t);
      return { x, y, dx, dy };
    },
  };
}

export function rails(list, { carts = [], ramps = [] } = {}) {
  const all = list.map(rail);
  carts = carts.map(([i, s0, s1]) => ({ i, s0, s1 }));
  const C = RAIL.cart, onCart = (i, s, room = 0) => carts.find(c => c.i === i && s > c.s0 - 0.4 - room && s < c.s1 + 0.4);

  // Schiene, die gerade zugreift, mit der Lage der Figur zu ihr
  const near = p => {
    const m = p.mech.rail, s = -p.pos.z, v = p.vel;
    if (v.z > -3) return null;   // nur in Laufrichtung
    let best = null;
    all.forEach((r, i) => {
      if (s < r.s0 || s > r.s1 - 0.5 || (i === m.last && m.off > 0) || onCart(i, s)) return;
      const a = r.at(s), ox = p.pos.x - a.x, oy = p.pos.y - a.y, wide = s < r.s0 + RAIL.mouthLen ? RAIL.mouth : RAIL.side;
      if (Math.abs(ox) > wide || oy > RAIL.over || oy < -RAIL.under) return;
      const vx = v.x + v.z * a.dx, vy = v.y + v.z * a.dy;   // Tempo gegenüber der Schiene
      if (vy > 2) return;   // steigt noch daran vorbei
      if (!best || Math.abs(ox) < Math.abs(best.ox)) best = { i, ox, oy, vx, vy, a };
    });
    return best;
  };

  const leave = (p, m) => { m.last = m.i; m.off = RAIL.off; m.i = -1; p.set('air'); p.jumping = false; };

  // Aufprall auf eine Lore: Die Figur bleibt nicht hängen, sie fliegt in hohem Bogen zur Mitte
  const crash = (p, i) => {
    const m = p.mech.rail, v = p.vel, x = all[i].at(-p.pos.z).x;
    m.i = i; leave(p, m); m.off = C.off;
    v.z *= C.keep; v.x = -Math.sign(x || 1) * C.side; v.y = C.up;
    p.emit('crash');
  };

  return {
    rails: all, carts,
    reset(p) { p.mech.rail = { i: -1, v: 0, ox: 0, oy: 0, vx: 0, vy: 0, last: -1, off: 0, tick: 0 }; },

    drive(p, dt, inp) {
      const m = p.mech.rail, v = p.vel;
      m.off -= dt;
      if (m.i < 0) {
        const s = -p.pos.z, c = p.state === 'air' && !(m.off > 0) && carts.find(c => {
          if (s < c.s0 - 0.3 || s > c.s1 + 0.3) return false;
          const a = all[c.i].at(s);
          return Math.abs(p.pos.x - a.x) < C.w / 2 + 0.3 && p.pos.y < a.y + C.h && p.pos.y + p.h > a.y;
        });
        if (c) { crash(p, c.i); return false; }
        if (p.path || p.state === 'wallrun') return false;
        const k = near(p);
        if (!k) return false;
        // Voller Schwung bleibt, auch wenn man schräg ankommt
        Object.assign(m, { i: k.i, ox: k.ox, oy: k.oy, vx: k.vx, vy: Math.max(k.vy, -14), v: Math.min(CFG.maxSpeed, p.speed), tick: 0 });
        p.stand(); p.set('rail');
        p.carry = p.carryT = 0; p.block = null; p.noPull = null; p.lateJump = 0;
        p.emit('rail', { v: m.v });
      }
      const r = all[m.i];
      p.t += dt; p.gap -= dt;
      if (inp.jump) p.buf = CFG.buffer; else p.buf -= dt;
      if (inp.fire) p.fireBuf = 0.2; else p.fireBuf -= dt;
      if (p.cells < CFG.cells && p.gap <= 0) { p.cells = CFG.cells; p.emit('reload'); }
      if (p.fireBuf > 0 && p.gap <= 0) {
        p.shoot(inp.aim);
        if (p.state === 'air') { leave(p, m); return false; }
      }
      if (p.buf > 0) {
        // Seitwärts gedrückt springt man zur Nachbarschiene
        p.buf = 0;
        const l = Math.max(1, Math.hypot(inp.x, inp.z)), was = p.speed;
        v.x += Math.max(-1, Math.min(1, inp.x / l * 1.6)) * RAIL.hop;
        const k = was / p.speed; v.x *= k; v.z *= k;   // dreht den Schwung, macht nicht schneller
        v.y = Math.max(0, v.y) * 0.6 + CFG.jump;
        leave(p, m); p.airLock = 0.3; p.jumping = true; p.emit('jump');
        return false;
      }
      let s = -p.pos.z, a = r.at(s);
      const slope = a.dy / Math.hypot(1, a.dy);
      m.v = Math.min(CFG.maxSpeed, m.v + (m.v < RAIL.min ? RAIL.push : RAIL.gain + RAIL.fall * Math.max(0, -slope)) * dt);
      const go = m.v / Math.hypot(1, a.dx);
      s += go * dt; m.tick += go * dt;
      spring(m, { get ox() { return m.vx; }, set ox(q) { m.vx = q; } }, 'ox', 0, RAIL.snap, dt);
      spring(m, { get oy() { return m.vy; }, set oy(q) { m.vy = q; } }, 'oy', 0, RAIL.snap, dt);
      a = r.at(s);
      Object.assign(p.pos, { x: a.x + m.ox, y: a.y + m.oy, z: -s });
      v.x = a.dx * go; v.y = a.dy * go; v.z = -go;
      p.yaw = Math.atan2(-v.x, -v.z);
      if (onCart(m.i, s)) { crash(p, m.i); return true; }
      if (m.tick > 5) { m.tick -= 5; p.emit('railtick', { v: m.v }); }
      if (s >= r.s1) {
        leave(p, m);
        // Knapp zu spät gedrückt zählt noch, außer die Schanze trägt ohnehin höher
        p.coyote = v.y < 4 ? CFG.coyote : 0;
        p.emit('railend', { up: v.y, v: m.v });
      }
      return true;
    },

    on(e, d, fx) {
      if (e === 'rail') { fx.tone(1568, 0, 0.12, 0.08); fx.tone(2349, 0.03, 0.2, 0.06); fx.sweep(300, 900, 0.12, 0.05, 'triangle'); }
      if (e === 'railtick') fx.tone(380 + d.v * 26, 0, 0.07, 0.045);   // Schienenstöße, höher mit dem Tempo
      if (e === 'crash') { fx.tone(110, 0, 0.25, 0.2); fx.tone(164, 0.02, 0.18, 0.12); fx.sweep(900, 200, 0.2, 0.08, 'triangle'); fx.shake(0.25); }
      if (e === 'railend') { fx.sweep(500, d.up > 6 ? 1500 : 900, 0.22, 0.07, 'triangle'); if (d.up > 6) fx.punch(10); }
    },

    build({ THREE, stage, mats, solid, own, level }) {
      const V = (r, s, dy = 0) => { const a = r.at(s); return new THREE.Vector3(a.x, a.y + dy, -s); };
      const gold = own(new THREE.MeshBasicMaterial({ color: GOLD, fog: false }));
      const halo = own(new THREE.MeshBasicMaterial({ color: 0xffa000, transparent: true, opacity: 0.2, depthWrite: false, fog: false }));
      const mark = own(new THREE.MeshBasicMaterial({ color: GOLD, side: 2 }));
      const M = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), t = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, -1), Y = new THREE.Vector3(0, 1, 0);
      const posts = [], ties = [], pulses = [];
      const cap = own(new THREE.SphereGeometry(0.2, 10, 8));
      // Pfeilspitze in der x-y-Ebene, zeigt nach oben
      const chev = own(new THREE.ShapeGeometry(new THREE.Shape([[-1.1, -0.5], [0, 0.45], [1.1, -0.5], [1.1, 0.05], [0, 1], [-1.1, 0.05]].map(p => new THREE.Vector2(...p)))));
      const arrow = (x, y, z, flat) => { const o = new THREE.Mesh(chev, mark); o.position.set(x, y, z); if (flat) o.rotation.x = -Math.PI / 2; stage.add(o); };
      const lamps = [], lamp = own(new THREE.MeshBasicMaterial({ color: 0xff3b20, fog: false }));
      for (const [j, r] of all.entries()) {
        const n = Math.ceil((r.s1 - r.s0) / 1.2), line = dy => new THREE.CatmullRomCurve3([...Array(n + 1)].map((_, i) => V(r, r.s0 + (r.s1 - r.s0) * i / n, dy)));
        const top = line(-0.1), low = line(-0.55);
        const add = (c, rad, m, shade, seg = n * 2) => { const o = new THREE.Mesh(own(new THREE.TubeGeometry(c, seg, rad, 7)), m); o.castShadow = shade; stage.add(o); };
        add(top, 0.11, gold, true); add(top, 0.27, halo, false); add(low, 0.07, mats.steel, false);
        // Abgerissenes Ende: Die Stränge hängen verbogen herab, zwei rote Lampen warnen von Weitem
        if (!ramps.includes(j)) {
          const e = r.at(r.s1), bend = (dy, x, l, d) => new THREE.CatmullRomCurve3([[0, 0], [0.4, 0.05], [0.8, 0.35], [1, 1]].map(([k, q]) => new THREE.Vector3(e.x + e.dx * l * k + x * q, e.y + dy - d * q, -(r.s1 + l * k))));
          add(bend(-0.1, 0.5, 1.7, 1.5), 0.11, gold, true, 10); add(bend(-0.55, -0.6, 1.1, 1.3), 0.07, mats.steel, false, 10);
          add(new THREE.LineCurve3(new THREE.Vector3(e.x - 1, e.y - 0.55, -r.s1 + 0.5), new THREE.Vector3(e.x + 1, e.y - 0.55, -r.s1 + 0.5)), 0.06, mats.steel, false, 1);
          for (const x of [-1, 1]) { const o = new THREE.Mesh(cap, lamp); o.position.set(e.x + x, e.y - 0.35, -r.s1 + 0.5); lamps.push(o); stage.add(o); }
        }
        for (const s of [r.s0, r.s1]) { const o = new THREE.Mesh(cap, gold); o.position.copy(V(r, s, -0.1)); stage.add(o); }
        for (let s = r.s0 + 1; s < r.s1; s += 2) ties.push(M.clone().makeScale(0.07, 0.45, 0.07).setPosition(V(r, s, -0.32)));
        // Pfeiler bis aufs Dach oder hinunter in die Stadt
        const c = Math.max(2, Math.round((r.s1 - r.s0) / 17));
        for (let i = 0; i < c; i++) {
          const s = r.s0 + 2 + (r.s1 - r.s0 - 4) * i / (c - 1), a = V(r, s, -0.55);
          const under = level.boxes.filter(b => a.x > b.min.x && a.x < b.max.x && a.z > b.min.z && a.z < b.max.z && b.max.y < a.y).map(b => b.max.y);
          const y = Math.max(-45, ...under);
          posts.push(M.clone().makeScale(0.2, a.y - y, 0.2).setPosition(a.x, (a.y + y) / 2, a.z));
        }
        for (let i = 0; i < Math.floor((r.s1 - r.s0) / 7); i++) pulses.push({ r, i });
        // Pfeile auf dem Dach führen zur Schiene; hängt sie hoch, zeigen sie hinauf
        const a = r.at(r.s0), b = level.boxes.find(b => b.kind === 'roof' && r.s0 > b.s0 && r.s0 < b.s1);
        if (b && a.y - b.max.y < 2) for (const d of [2.2, 4.4, 6.6]) arrow(a.x, b.max.y + 0.03, -(r.s0 - d), true);
        else if (b) for (const d of [0, 1.3, 2.6]) arrow(a.x, b.max.y + 0.9 + d, -(r.s0 + 1), false);
      }
      // Lorenzüge: Wagen an Wagen, voll mit Goldbrocken, hinten eine rot-weiße Tafel zur Warnung
      const tub = own(new THREE.MeshLambertMaterial({ color: 0x8a4b2c })), ore = own(new THREE.DodecahedronGeometry(0.55)), nugget = own(new THREE.MeshLambertMaterial({ color: GOLD, emissive: 0x6a4400 }));
      for (const c of carts) {
        const r = all[c.i], k = Math.round((c.s1 - c.s0) / 4), l = (c.s1 - c.s0) / k;
        for (let i = 0; i < k; i++) {
          const s = c.s0 + (i + 0.5) * l, a = r.at(s), z = -s;
          solid(mats.steel, a.x, a.y + 0.3, z, 1.3, 0.3, l);
          solid(tub, a.x, a.y + 1.1, z, C.w, 1.3, l - 0.5);
          solid(mats.trim, a.x, a.y + 1.72, z, C.w + 0.14, 0.14, l - 0.36);
          for (const [x, w, y] of [[-0.6, -1, 0], [0.55, -0.9, 0.05], [0, 0, 0.25], [-0.55, 1, 0.05], [0.6, 0.9, 0]]) {
            const o = new THREE.Mesh(ore, nugget); o.position.set(a.x + x, a.y + 1.8 + y, z + w); o.rotation.set(s + x, w, x); o.castShadow = true; stage.add(o);
          }
        }
        const a = r.at(c.s0);
        for (let i = 0; i < 5; i++) solid(i % 2 ? mats.trim : mats.move, a.x + (i - 2) * 0.44, a.y + 1.1, -c.s0 - 0.18, 0.44, 1.1, 0.1);
        for (const x of [-0.85, 0.85]) { const o = new THREE.Mesh(cap, lamp); o.position.set(a.x + x, a.y + 1.95, -c.s0 - 0.1); o.scale.setScalar(1.3); lamps.push(o); stage.add(o); }
      }
      const many = (list, m) => { const o = own(new THREE.InstancedMesh(box, m, list.length)); list.forEach((k, i) => o.setMatrixAt(i, k)); o.frustumCulled = false; stage.add(o); };
      const box = own(new THREE.BoxGeometry(1, 1, 1));
      many(ties, mats.steel); many(posts, mats.steel);
      // Lichter laufen in Fahrtrichtung über die Schiene
      const runs = new THREE.InstancedMesh(own(new THREE.CapsuleGeometry(0.15, 1.1, 3, 8).rotateX(Math.PI / 2)), own(new THREE.MeshBasicMaterial({ color: 0xfff6cf, fog: false })), pulses.length);
      runs.frustumCulled = false; stage.add(runs);
      // Funken an den Füßen
      const N = 70, pos = new Float32Array(N * 3).fill(-999), bits = [...Array(N)].map(() => ({ life: 0, x: 0, y: 0, z: 0 }));
      const g = own(new THREE.BufferGeometry());
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, own(new THREE.PointsMaterial({ color: 0xffe38a, size: 0.13, fog: false })));
      pts.frustumCulled = false; stage.add(pts);
      let next = 0, due = 0;
      return (dt, time, p) => {
        pulses.forEach(({ r, i }, j) => {
          const l = r.s1 - r.s0, k = Math.floor(l / 7), s = r.s0 + (time * 13 + i * l / k) % l, a = r.at(s);
          q.setFromUnitVectors(Z, t.set(a.dx, a.dy, -1).normalize());
          runs.setMatrixAt(j, M.compose(t.set(a.x, a.y - 0.1, -s), q, one));
        });
        runs.instanceMatrix.needsUpdate = true;
        for (const o of lamps) o.visible = time % 0.8 < 0.55;
        due = p.state === 'rail' ? due + dt * 110 : 0;
        for (; due > 1; due--) {
          const i = next++ % N, b = bits[i], w = Math.random() * 6.28;
          b.life = 0.25 + Math.random() * 0.3;
          // sprühen nach hinten und zur Seite weg, bleiben also hinter der Figur zurück
          b.x = p.vel.x * 0.55 + Math.cos(w) * 2.2; b.y = p.vel.y * 0.55 + 1 + Math.random() * 3; b.z = p.vel.z * 0.55 + Math.sin(w) * 2.2;
          pos.set([p.pos.x, p.pos.y + 0.04, p.pos.z + (Math.random() - 0.5) * 0.7], i * 3);
        }
        bits.forEach((b, i) => {
          if (b.life <= 0) return;
          b.life -= dt; b.y -= 14 * dt;
          if (b.life <= 0) { pos[i * 3 + 1] = -999; return; }
          pos[i * 3] += b.x * dt; pos[i * 3 + 1] += b.y * dt; pos[i * 3 + 2] += b.z * dt;
        });
        g.attributes.position.needsUpdate = true;
      };
    },
  };
}
