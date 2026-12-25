import * as THREE from 'three';
import { light, metal, points, rng } from './common';

export default function bloom({ root, world, v }) {
  const rand = rng(23);
  const strands = new THREE.Group();
  const silver = metal(v.strand, 0.35);
  for (let i = 0; i < v.strands; i++) {
    const start = rand() * Math.PI * 2;
    const base = 0.8 + rand() * 2.8;
    const lift = (rand() - 0.5) * 1.6;
    const pts = Array.from({ length: 6 }, (_, k) => {
      const a = start + k * 0.36;
      const r = base + k * k * 0.07;
      return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.7, lift * Math.sin(k * 0.7));
    });
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.002 + rand() * 0.01, 4);
    strands.add(new THREE.Mesh(geo, silver));
  }
  root.add(strands);

  const petal = new THREE.ConeGeometry(0.2, 1, 6);
  petal.translate(0, 0.5, 0);
  const flower = (size, color) => {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.15, flatShading: true });
    for (let ring = 0; ring < 5; ring++) {
      const n = v.petals - ring * 2;
      for (let i = 0; i < n; i++) {
        const holder = new THREE.Group();
        holder.rotation.z = (i / n) * Math.PI * 2 + ring * 0.4;
        const m = new THREE.Mesh(petal, mat);
        m.rotation.x = 0.15 + ring * 0.27;
        m.scale.set(1, 1.15 - ring * 0.16, 0.35);
        holder.add(m);
        g.add(holder);
      }
    }
    g.scale.setScalar(size);
    return g;
  };
  const main = flower(1.25, v.flower);
  const small = flower(0.55, v.accent);
  small.position.set(1.4, 1.1, -0.3);
  small.rotation.set(-0.4, 0.3, 0);
  root.add(main, small);
  silver.envMapIntensity = 0.35;
  const sparks = points(900, 14, v.accent, 0.03, rand);
  world.add(sparks);
  light(world, '#ffffff', 1.4, 3, 4, 6);
  light(world, '#bcd0ff', 0.8, -6, -2, 2);

  return {
    update(t) {
      strands.rotation.z = t * 0.12;
      strands.rotation.x = Math.sin(t * 0.3) * 0.2;
      main.rotation.z = -t * 0.08;
      small.rotation.z = t * 0.15;
      sparks.rotation.y = t * 0.03;
    },
  };
}
