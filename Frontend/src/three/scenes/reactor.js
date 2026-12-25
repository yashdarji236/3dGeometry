import * as THREE from 'three';
import { light, metal, rng } from './common';

export default function reactor({ root, world, v }) {
  const rand = rng(11);
  root.add(new THREE.Mesh(new THREE.SphereGeometry(0.75, 64, 48), metal(v.core, 0.15)));
  const rings = Array.from({ length: v.rings }, (_, i) => {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(1.45 + i * 0.4, 0.07, 16, 140),
      new THREE.MeshStandardMaterial({ color: v.accent, metalness: 0.8, roughness: 0.2, emissive: v.accent, emissiveIntensity: 0.5 }),
    );
    r.rotation.set(rand() * 3, rand() * 3, 0);
    root.add(r);
    return r;
  });

  const shards = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.09, 0.85, 5),
    new THREE.MeshStandardMaterial({ color: v.accent, metalness: 0.6, roughness: 0.2, emissive: v.accent, emissiveIntensity: 0.6 }),
    v.shards,
  );
  const data = Array.from({ length: v.shards }, () => ({
    dir: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
    r: rand(),
    s: 0.4 + rand(),
  }));
  world.add(shards);
  light(world, '#ffffff', 1.5, 3, 4, 5);
  light(world, v.accent, 4, -5, -2, 1);

  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  return {
    update(t) {
      rings.forEach((r, i) => { r.rotation.x += 0.004 * (i + 1) * v.speed; r.rotation.y += 0.003 * v.speed; });
      data.forEach((d, i) => {
        const dist = 3.2 + ((d.r + t * 0.06) % 1) * 11;
        dummy.position.copy(d.dir).multiplyScalar(dist);
        dummy.quaternion.setFromUnitVectors(up, d.dir);
        dummy.scale.setScalar(d.s * v.shardSize * Math.min(1, (dist - 3.2) / 2));
        dummy.updateMatrix();
        shards.setMatrixAt(i, dummy.matrix);
      });
      shards.instanceMatrix.needsUpdate = true;
    },
  };
}
