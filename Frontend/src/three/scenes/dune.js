import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { light, metal } from './common';

export default function dune({ root, world, scene, v }) {
  // Gradient sky
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, v.background);
  grad.addColorStop(0.65, v.horizon);
  g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(160, 70), new THREE.MeshBasicMaterial({ fog: false, toneMapped: false }));
  sky.material.map = new THREE.CanvasTexture(c);
  sky.material.map.colorSpace = THREE.SRGBColorSpace;
  sky.position.z = -60;
  world.add(sky);
  scene.fog = new THREE.Fog(v.horizon, 55, 150);

  // Dunes: sharp ridges from folded sine waves
  const geo = new THREE.PlaneGeometry(90, 60, 260, 180);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const ridge = 1 - Math.abs(Math.sin(x * 0.13 + Math.sin(z * 0.11) * 2.2));
    const far = THREE.MathUtils.smoothstep(-z, -2, 18);
    p.setY(i, Math.pow(ridge, 2) * v.duneHeight * (0.12 + far));
  }
  geo.computeVertexNormals();
  const sand = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: v.sand, roughness: 1, envMapIntensity: 0.08 }));
  sand.position.set(0, -3.2, -12);
  world.add(sand);

  // Bottle
  const add = (geo_, mat, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo_, mat);
    m.position.set(0, y, z);
    root.add(m);
    return m;
  };
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', transmission: 1, thickness: 0.8, roughness: v.roughness, ior: 1.45,
  });
  add(new RoundedBoxGeometry(2, 2.35, 1.1, 6, 0.28), glass, -0.45);
  add(new RoundedBoxGeometry(1.65, 1.6, 0.7, 4, 0.2), new THREE.MeshPhysicalMaterial({
    color: v.liquid, transparent: true, opacity: 0.55, roughness: 0.1,
  }), -0.75);
  add(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 40), metal('#d9d9d9'), 0.85);
  add(new THREE.CylinderGeometry(0.55, 0.55, 0.95, 24), metal(v.cap, 0.3), 1.4).material.flatShading = true;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const leaf = add(new THREE.SphereGeometry(0.2, 20, 14), metal('#fff4dc', 0.45), 0, 0.57);
    leaf.scale.set(0.55, 1.5, 0.15);
    leaf.position.set(Math.sin(a) * 0.28, -0.55 + Math.cos(a) * 0.28, 0.57);
    leaf.rotation.z = -a;
  }
  light(world, '#ffb45a', 2.2, -10, 3, 1);
  light(world, '#ffffff', 0.25, 4, 3, 8);

  return {
    update(t) {
      root.rotation.y += Math.sin(t * 0.5) * 0.45;
      root.position.y += Math.sin(t) * 0.09;
    },
  };
}
