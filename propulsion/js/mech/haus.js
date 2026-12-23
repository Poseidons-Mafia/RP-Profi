// Häuser quer im Weg: Von einer Seite ragen sie weit in die Schlucht, vorbei geht es nur an der freien Seite.
// Nur Grafik, die Kollision macht die Box. Pfeile auf der Vorderseite zeigen zur Lücke.
// Liste je { x0, x1, top, s0, s1, h, to }, to: 1 = Lücke rechts, -1 = links, 0 = Brücke, nur darunter ist frei
export const haus = list => ({
  haus: list,
  build({ THREE, mats, solid, own, stage }) {
    const red = own(new THREE.MeshBasicMaterial({ color: 0xee4b36, side: 2 }));
    const shape = new THREE.Shape([[-1, 1.5], [0, 1.5], [1, 0], [0, -1.5], [-1, -1.5], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
    const arrow = own(new THREE.ShapeGeometry(shape));
    for (const { x0, x1, top, s0, s1, h, to } of list) {
      const w = x1 - x0, d = s1 - s0, x = (x0 + x1) / 2, z = -(s0 + s1) / 2, edge = to > 0 ? x1 : x0;
      solid(mats.roof, x, top - h / 2, z, w, h, d);
      solid(mats.trim, x, top - 0.25, z, w + 0.24, 0.5, d + 0.24);
      if (!to) {
        // Rote Unterkante, Pfeile nach unten
        solid(mats.move, x, top - h + 0.5, z + d / 2, w, 1, 0.16, false);
        for (const side of [-1, 0, 1]) for (const k of [0, 1, 2]) {
          const o = new THREE.Mesh(arrow, red);
          o.rotation.z = -Math.PI / 2; o.scale.setScalar(1.6);
          o.position.set(x + side * w * 0.3, top - h + 4.5 + k * 2.7, z + d / 2 + 0.1);
          stage.add(o);
        }
        continue;
      }
      // Rote Ecke an der Lücke
      solid(mats.move, edge - to * 0.45, top - h / 2, z + d / 2, 1, h, 0.16, false);
      for (let y = top - 5; y > top - h + 4; y -= 9) for (const k of [0, 1, 2]) {
        const o = new THREE.Mesh(arrow, red);
        o.position.set(edge - to * (2.6 + k * 1.7), y, z + d / 2 + 0.1); o.scale.x = to;
        stage.add(o);
      }
    }
  },
});
