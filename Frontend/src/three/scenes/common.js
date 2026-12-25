import * as THREE from 'three';

export const metal = (color, roughness = 0.25) =>
  new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });

export function light(world, color, intensity, x, y, z) {
  const l = new THREE.DirectionalLight(color, intensity);
  l.position.set(x, y, z);
  world.add(l);
}

// Seeded random so a scene looks the same after every edit.
export function rng(seed = 7) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function points(count, spread, color, size, rand) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = (rand() - 0.5) * spread;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.7 }));
}
