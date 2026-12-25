import * as THREE from 'three';
import { light, metal } from './common';

export default function watch({ root, world, v }) {
  const steel = metal(v.case, v.roughness);
  const dark = metal(v.dial, 0.5);
  const accent = metal(v.accent, 0.2);
  const assembly = new THREE.Group();
  assembly.rotation.y = 0.75;
  root.add(assembly);

  // Each layer slides along Z as the watch is taken apart.
  const layer = (offset) => {
    const g = new THREE.Group();
    g.userData.offset = offset;
    assembly.add(g);
    return g;
  };
  const mesh = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const disc = (parent, r, h, mat, z = 0) =>
    mesh(parent, new THREE.CylinderGeometry(r, r, h, 72), mat, 0, 0, z).rotateX(Math.PI / 2);

  const bezel = layer(2.6);
  mesh(bezel, new THREE.TorusGeometry(1.42, 0.14, 24, 100), steel, 0, 0, 0.3);
  const face = layer(1.2);
  disc(face, 1.35, 0.06, dark, 0.18);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    mesh(face, new THREE.BoxGeometry(0.05, 0.22, 0.04), accent, Math.sin(a) * 1.13, Math.cos(a) * 1.13, 0.23).rotation.z = -a;
  }
  const hands = [[0.65, 0.09], [0.98, 0.06], [1.1, 0.02]].map(([len, w], i) => {
    const pivot = new THREE.Group();
    pivot.position.z = 0.27 + i * 0.025;
    mesh(pivot, new THREE.BoxGeometry(w, len, 0.02), i === 2 ? accent : steel, 0, len / 2 - 0.08, 0);
    face.add(pivot);
    return pivot;
  });
  const movement = layer(0);
  disc(movement, 1.2, 0.16, accent);
  const gears = [[-0.45, 0.35, 0.45], [0.4, -0.3, 0.55], [0.45, 0.55, 0.25]].map(([x, y, r]) => {
    const g = mesh(movement, new THREE.TorusGeometry(r, 0.07, 4, Math.round(r * 40)), steel, x, y, 0.11);
    return g;
  });
  const body = layer(-1.4);
  mesh(body, new THREE.TorusGeometry(1.45, 0.26, 24, 100), steel);
  disc(body, 1.45, 0.1, dark, -0.24);
  mesh(body, new THREE.CylinderGeometry(0.19, 0.19, 0.34, 24), steel, 1.83, 0, 0).rotation.z = Math.PI / 2;
  // Bracelet: links curving away behind the case
  [1, -1].forEach((side) => {
    for (let i = 0; i < 9; i++) {
      const a = 0.25 + i * 0.27;
      const y = side * (1.55 + Math.sin(a - 0.25) * 1.5);
      const z = (Math.cos(a - 0.25) - 1) * 1.5;
      [-0.42, 0, 0.42].forEach((x) => {
        mesh(body, new THREE.BoxGeometry(0.38, 0.34, 0.14), steel, x, y, z).rotation.x = -side * (a - 0.25);
      });
    }
  });
  light(world, '#ffffff', 2.5, 4, 3, 5);
  light(world, v.accent, 3, -5, 2, -3);

  return {
    update(t) {
      assembly.children.forEach((g) => { g.position.z = g.userData.offset * v.explode; });
      assembly.rotation.y = 0.75 + Math.sin(t * 0.3) * 0.25;
      hands.forEach((h, i) => { h.rotation.z = -[t / 40, t / 6, t * 1.5][i] - [-1, 1.1, 2.6][i]; });
      gears.forEach((g, i) => { g.rotation.z = t * (i % 2 ? -0.8 : 1); });
    },
  };
}
