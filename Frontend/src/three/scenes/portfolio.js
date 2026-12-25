import * as THREE from 'three';
import { light, metal, rng } from './common';

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.3, ...o });
const mesh = (parent, geo, material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
};
const dummy = new THREE.Object3D();
const instances = (parent, geo, material, n) => {
  const m = new THREE.InstancedMesh(geo, material, n);
  parent.add(m);
  return m;
};
const place = (im, i) => { dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); };

// Every builder returns an update(time) function. `n` is the detail count.
const BUILDERS = {
  // Layered wavy ribbons
  ribbons(g, a, b, n) {
    const lines = Array.from({ length: n }, (_, i) => {
      const r = 0.25 + (i / n) * 2.6;
      const pts = Array.from({ length: 80 }, (_, k) => {
        const q = (k / 80) * Math.PI * 2;
        const w = r * (1 + Math.sin(q * 5 + i * 0.35) * 0.16);
        return new THREE.Vector3(Math.cos(q) * w, Math.sin(q) * w, Math.sin(q * 3 + i * 0.5) * 0.3);
      });
      const curve = new THREE.CatmullRomCurve3(pts, true);
      return mesh(g, new THREE.TubeGeometry(curve, 160, 0.045, 6, true), mat(i % 4 ? a : b));
    });
    g.rotation.x = -0.35;
    return (t) => lines.forEach((l, i) => { l.position.z = Math.sin(t + i * 0.3) * 0.18; l.rotation.z = Math.sin(t * 0.3 + i * 0.08) * 0.12; });
  },
  // Twisting bone-white fins
  lattice(g, a, b, n) {
    const fins = Array.from({ length: n }, (_, i) => {
      const f = mesh(g, new THREE.TorusGeometry(1.25, 0.07, 8, 60, Math.PI * 1.5), mat(i % 7 ? a : b, { roughness: 0.7, metalness: 0, envMapIntensity: 0.3 }));
      f.position.x = (i / n - 0.5) * 9;
      return f;
    });
    g.rotation.z = -0.25;
    return (t) => fins.forEach((f, i) => {
      f.rotation.set(Math.sin(i * 0.12 + t * 0.5) * 0.8, Math.PI / 2 - 0.55, i * 0.16 + t * 0.3);
      f.position.y = Math.sin(i * 0.15 + t * 0.6) * 0.7;
    });
  },
  // Rippling dotted knot
  knot(g, a, b, n) {
    const geo = new THREE.TorusKnotGeometry(1.5, 0.65, n * 4, 34, 2, 3);
    const p = geo.attributes.position;
    const dots = instances(g, new THREE.SphereGeometry(0.035, 6, 5), mat('#ffffff'), p.count);
    const colors = [new THREE.Color(a), new THREE.Color(b)];
    for (let i = 0; i < p.count; i++) dots.setColorAt(i, colors[Math.sin(p.getX(i) * 2) * Math.cos(p.getY(i) * 2) > 0.55 ? 1 : 0]);
    const v = new THREE.Vector3();
    return (t) => {
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        dummy.position.copy(v).multiplyScalar(1 + Math.sin(v.x * 4 + v.y * 3 + t * 2) * 0.05);
        place(dots, i);
      }
      dots.instanceMatrix.needsUpdate = true;
      g.rotation.y = t * 0.2;
    };
  },
  // Floating wireframe code blocks
  cubes(g, a, b, n, rand) {
    const boxes = Array.from({ length: n }, (_, i) => {
      const s = 0.2 + rand() * 0.55;
      const m = mesh(g, new THREE.BoxGeometry(s, s, s), mat(i % 3 ? a : b, { wireframe: i % 3 !== 0, emissive: i % 3 ? a : b, emissiveIntensity: 0.3 }),
        (rand() - 0.5) * 5.5, (rand() - 0.5) * 4.5, (rand() - 0.5) * 3);
      m.userData.y = m.position.y;
      return m;
    });
    return (t) => boxes.forEach((m, i) => { m.rotation.set(t * 0.3 + i, t * 0.2 + i, 0); m.position.y = m.userData.y + Math.sin(t + i) * 0.15; });
  },
  // Orbiting photo frames
  frames(g, a, b, n) {
    const ring = new THREE.Group();
    g.add(ring);
    for (let i = 0; i < n; i++) {
      const q = (i / n) * Math.PI * 2;
      const card = new THREE.Group();
      card.position.set(Math.sin(q) * 2.8, 0, Math.cos(q) * 2.8);
      card.rotation.y = q;
      mesh(card, new THREE.BoxGeometry(1.15, 1.5, 0.05), mat(a));
      mesh(card, new THREE.PlaneGeometry(0.95, 1.1), mat(new THREE.Color(b).offsetHSL(i / n * 0.35, 0, 0), { side: THREE.DoubleSide }), 0, 0.12, 0.03);
      ring.add(card);
    }
    g.rotation.x = 0.18;
    return (t) => { ring.rotation.y = t * 0.25; };
  },
  // Circular audio spectrum
  spectrum(g, a, b, n) {
    const geo = new THREE.BoxGeometry(0.07, 1, 0.07);
    geo.translate(0, 0.5, 0);
    const bars = instances(g, geo, mat(a, { emissive: a, emissiveIntensity: 0.4 }), n);
    mesh(g, new THREE.TorusGeometry(1.35, 0.05, 12, 100), mat(b, { emissive: b, emissiveIntensity: 0.8 }));
    return (t) => {
      for (let i = 0; i < n; i++) {
        const q = (i / n) * Math.PI * 2;
        dummy.position.set(Math.cos(q) * 1.55, Math.sin(q) * 1.55, 0);
        dummy.rotation.set(0, 0, q - Math.PI / 2);
        dummy.scale.set(1, 0.15 + Math.abs(Math.sin(q * 5 + t * 2) * Math.sin(q * 3 - t * 1.3)) * 1.4, 1);
        place(bars, i);
      }
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      bars.instanceMatrix.needsUpdate = true;
    };
  },
  // Voxel island
  voxels(g, a, b, n) {
    const size = Math.round(Math.sqrt(n));
    const cell = 4.6 / size;
    const blocks = instances(g, new THREE.BoxGeometry(cell * 0.92, 1, cell * 0.92), mat('#ffffff', { flatShading: true, envMapIntensity: 0.3 }), size * size);
    const low = new THREE.Color(a), high = new THREE.Color(b);
    const heights = [];
    for (let i = 0; i < size * size; i++) {
      const x = i % size, z = Math.floor(i / size);
      const h = 0.25 + Math.max(0, Math.sin(x / size * 5) + Math.cos(z / size * 6) + 1) * 0.45;
      heights.push(h);
      blocks.setColorAt(i, low.clone().lerp(high, Math.min(1, h / 1.6)));
    }
    g.rotation.x = 0.55;
    return (t) => {
      heights.forEach((h, i) => {
        const height = h + Math.sin(t * 2 + i % size * 0.5) * 0.06;
        dummy.position.set((i % size) * cell - 2.3, height / 2 - 1, Math.floor(i / size) * cell - 2.3);
        dummy.scale.set(1, height, 1);
        place(blocks, i);
      });
      dummy.scale.set(1, 1, 1);
      blocks.instanceMatrix.needsUpdate = true;
      g.rotation.y = 0.7 + t * 0.12;
    };
  },
  // Connected data points
  network(g, a, b, n, rand) {
    const nodes = Array.from({ length: n }, () => new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(1.6 + rand() * 1));
    const geo = new THREE.SphereGeometry(0.055, 10, 8);
    const material = mat(b, { emissive: b, emissiveIntensity: 0.7 });
    nodes.forEach((p) => mesh(g, geo, material).position.copy(p));
    const links = [];
    nodes.forEach((p, i) => nodes.slice(i + 1).forEach((q) => { if (p.distanceTo(q) < 1.15) links.push(p, q); }));
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(links), new THREE.LineBasicMaterial({ color: a, transparent: true, opacity: 0.45 })));
    return (t) => { g.rotation.set(Math.sin(t * 0.2) * 0.3, t * 0.18, 0); };
  },
  // Nested gyroscope
  gyro(g, a, b, n) {
    const rings = Array.from({ length: n }, (_, i) => mesh(g, new THREE.TorusGeometry(0.6 + i * (2 / n), 0.055, 14, 100), metal(i % 2 ? a : b, 0.2)));
    mesh(g, new THREE.IcosahedronGeometry(0.42), metal(b, 0.15)).material.flatShading = true;
    return (t) => rings.forEach((r, i) => r.rotation.set(t * 0.5 + i * 0.35, t * 0.3 + i * 0.25, 0));
  },
  // Drifting manuscript pages
  pages(g, a, b, n, rand) {
    const sheets = Array.from({ length: n }, (_, i) => {
      const page = new THREE.Group();
      mesh(page, new THREE.BoxGeometry(0.75, 1, 0.015), mat(a, { metalness: 0, roughness: 0.8, envMapIntensity: 0.3 }));
      for (let k = 0; k < 5; k++) mesh(page, new THREE.BoxGeometry(k === 4 ? 0.3 : 0.55, 0.035, 0.005), mat(b), k === 4 ? -0.12 : 0, 0.28 - k * 0.14, 0.012);
      const q = i * 0.55;
      page.position.set(Math.cos(q) * (1 + rand() * 1.5), (i / n - 0.5) * 5, Math.sin(q) * 1.5);
      g.add(page);
      return page;
    });
    return (t) => sheets.forEach((s, i) => { s.rotation.set(Math.sin(t * 0.7 + i) * 0.35, Math.sin(t * 0.4 + i) * 0.6, Math.sin(i) * 0.4); g.rotation.y = Math.sin(t * 0.2) * 0.3; });
  },
};

export default function portfolio(name) {
  return ({ root, world, v }) => {
    const g = new THREE.Group();
    root.add(g);
    const update = BUILDERS[name](g, v.primary, v.accent, v.detail, rng(31));
    light(world, '#ffffff', 1.2, 3, 4, 6);
    light(world, v.accent, 1.2, -5, -1, 2);
    return { update };
  };
}

export const PORTFOLIO_SCENES = Object.keys(BUILDERS);
