import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { light, points, rng } from './common';

export default function earbuds({ root, world, v }) {
  const shell = new THREE.MeshPhysicalMaterial({
    color: v.shell, metalness: 0.7, roughness: v.roughness, clearcoat: 1,
  });
  const glow = new THREE.MeshBasicMaterial({ color: v.accent });
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  add(root, new RoundedBoxGeometry(3, 1.25, 1.4, 6, 0.55), shell, 0, -0.7, 0);
  add(root, new THREE.TorusGeometry(1, 0.025, 12, 80), glow, 0, -0.08, 0)
    .rotation.set(Math.PI / 2, 0, 0);
  root.children[1].scale.set(1.3, 0.52, 1);

  const lid = new THREE.Group();
  lid.position.set(0, 0.15, -0.65);
  add(lid, new RoundedBoxGeometry(3, 0.55, 1.4, 6, 0.27), shell, 0, 0.25, 0.65);
  add(lid, new THREE.CapsuleGeometry(0.06, 1.5, 6, 12), glow, 0, 0.0, 1.0).rotation.z = Math.PI / 2;
  root.add(lid);

  const buds = [-0.65, 0.65].map((x) => {
    const bud = new THREE.Group();
    add(bud, new THREE.SphereGeometry(0.4, 40, 32), shell).scale.set(1, 1.15, 0.8);
    add(bud, new THREE.CapsuleGeometry(0.15, 0.75, 8, 20), shell, 0, -0.55, 0);
    add(bud, new THREE.TorusGeometry(0.21, 0.025, 10, 40), glow, 0, 0, 0.33);
    bud.position.x = x;
    root.add(bud);
    return bud;
  });

  // Sound-wave rings behind the product
  for (let i = 1; i <= v.rings; i++) {
    const ring = add(world, new THREE.TorusGeometry(i * 1.15, 0.2, 16, 120),
      new THREE.MeshStandardMaterial({ color: v.accent, transparent: true, opacity: 0.11 / Math.sqrt(i), roughness: 0.7 }), 0, 0, -3);
    ring.userData.i = i;
  }
  const dust = points(600, 18, v.accent, 0.025, rng());
  world.add(dust);
  light(world, '#ffffff', 2, 3, 5, 6);
  light(world, v.accent, 3, -6, 1, -2);

  return {
    update(t) {
      lid.rotation.x = -v.lid;
      buds.forEach((b, i) => {
        b.position.y = 0.15 + v.lift + Math.sin(t * 1.4 + i * 2) * 0.07;
        b.rotation.z = (i ? -1 : 1) * 0.12;
        b.rotation.y = Math.sin(t * 0.6 + i) * 0.3;
      });
      world.children.forEach((c) => {
        if (c.userData.i) c.scale.setScalar(1 + Math.sin(t * 1.5 - c.userData.i) * 0.035);
      });
      dust.rotation.z = t * 0.02;
    },
  };
}
