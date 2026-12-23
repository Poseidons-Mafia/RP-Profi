// Zielring an den Füßen: zeigt in der Luft von oben, wohin der Arm zielt.
// Vor und zurück sieht man am Arm selbst kaum, weil die Kamera fast in seiner Richtung schaut.
import * as THREE from '../lib/three.module.min.js';

const R = 0.95;
export function buildDial(scene) {
  const root = new THREE.Group(), parts = [];
  const add = (geo, color, strength, front) => {
    const m = new THREE.Mesh(geo.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, depthTest: !front, fog: false, side: THREE.DoubleSide }));
    m.renderOrder = front ? 9 : 8;
    root.add(m); parts.push({ m, strength });
    return m;
  };
  add(new THREE.RingGeometry(R - 0.018, R + 0.018, 56), 0xffffff, 0.6);
  const dot = add(new THREE.CircleGeometry(0.1, 20), 0x35f0ff, 1, true);
  scene.add(root);
  let k = 0;
  // x, z: Armhaltung in Weltrichtung (Betrag 1 = voll ausgestreckt)
  return (show, p, x, z, dt) => {
    k += ((show ? 1 : 0) - k) * (1 - Math.exp(-dt * 14));
    root.visible = k > 0.02;
    root.position.set(p.x, p.y, p.z);
    dot.position.set(x * R, 0, z * R);
    for (const { m, strength } of parts) m.material.opacity = strength * k;
  };
}
