import * as THREE from 'three';
import { light, metal, points, rng } from './common';

const dummy = new THREE.Object3D();
const glowing = (color, strength = 0.8) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: strength, roughness: 0.4 });
const mesh = (g, geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  g.add(m);
  return m;
};

// A point cloud whose positions and colors can be rewritten every frame.
function cloud(g, count, size) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ size, vertexColors: true }));
  p.frustumCulled = false;
  g.add(p);
  return {
    set: (i, x, y, z) => geo.attributes.position.setXYZ(i, x, y, z),
    color: (i, c) => geo.attributes.color.setXYZ(i, c.r, c.g, c.b),
    done: () => { geo.attributes.position.needsUpdate = true; },
  };
}

// Every builder returns an update(time) function. `n` is the detail count.
const BUILDERS = {
  galaxy(g, a, b, n, rand) {
    const stars = cloud(g, n, 0.045);
    const inner = new THREE.Color(b), outer = new THREE.Color(a);
    for (let i = 0; i < n; i++) {
      const r = rand() ** 1.6 * 3.6;
      const q = (i % 4) * (Math.PI / 2) + r * 1.5 + (rand() - 0.5) * 0.7;
      stars.set(i, Math.cos(q) * r, (rand() - 0.5) * 0.5 * (1 - r / 4), Math.sin(q) * r);
      stars.color(i, inner.clone().lerp(outer, Math.min(1, r / 2.6)));
    }
    g.rotation.x = 0.65;
    return (t) => { g.rotation.y = t * 0.12; };
  },
  ocean(g, a, b, n) {
    const side = Math.round(Math.sqrt(n));
    const water = cloud(g, side * side, 0.06);
    const low = new THREE.Color(a), high = new THREE.Color(b);
    g.rotation.x = 0.5;
    return (t) => {
      for (let i = 0; i < side * side; i++) {
        const x = ((i % side) / side - 0.5) * 11;
        const z = (Math.floor(i / side) / side - 0.5) * 8;
        const h = Math.sin(x * 1.2 + t * 1.5) * 0.25 + Math.cos(z * 1.7 + t) * 0.25;
        water.set(i, x, h - 0.8, z);
        water.color(i, low.clone().lerp(high, h + 0.5));
      }
      water.done();
    };
  },
  blackhole(g, a, b, n, rand) {
    mesh(g, new THREE.SphereGeometry(0.95, 48, 32), new THREE.MeshBasicMaterial({ color: '#000000' }));
    mesh(g, new THREE.TorusGeometry(1.02, 0.025, 12, 100), glowing(b, 0.9));
    const disc = new THREE.Group();
    disc.rotation.x = -1.3;
    g.add(disc);
    const rings = Array.from({ length: n }, (_, i) => {
      const k = i / n;
      return mesh(disc, new THREE.TorusGeometry(1.3 + k * 2.2, 0.006 + rand() * 0.02, 6, 120, 2 + rand() * 4),
        glowing(new THREE.Color(b).lerp(new THREE.Color(a), k), 0.35));
    });
    return (t) => rings.forEach((r, i) => { r.rotation.z = t * (1.4 - (i / n)) + i * 1.7; });
  },
  helix(g, a, b, n) {
    const bead = new THREE.SphereGeometry(0.14, 20, 14);
    const rod = new THREE.CylinderGeometry(0.025, 0.025, 2.4, 8);
    const mats = [metal(a, 0.2), metal(b, 0.2), metal('#8a93a6', 0.35)];
    for (let i = 0; i < n; i++) {
      const step = new THREE.Group();
      step.position.y = (i / (n - 1) - 0.5) * 5.6;
      step.rotation.y = i * 0.42;
      mesh(step, bead, mats[0], 1.2);
      mesh(step, bead, mats[1], -1.2);
      mesh(step, rod, mats[2]).rotation.z = Math.PI / 2;
      g.add(step);
    }
    g.rotation.z = 0.35;
    return (t) => { g.rotation.y = t * 0.5; };
  },
  crystals(g, a, b, n, rand) {
    const cluster = new THREE.Group();
    g.add(cluster);
    const gems = Array.from({ length: n }, (_, i) => {
      const dir = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
      const m = mesh(cluster, new THREE.OctahedronGeometry(0.35), new THREE.MeshPhysicalMaterial({
        color: i % 3 ? a : b, metalness: 0.5, roughness: 0.08, flatShading: true, clearcoat: 1,
      }));
      m.position.copy(dir).multiplyScalar(0.8 + rand() * 0.9);
      m.scale.set(0.6 + rand() * 0.4, 1.3 + rand() * 1.4, 0.6 + rand() * 0.4);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      return m;
    });
    return (t) => { cluster.rotation.set(t * 0.1, t * 0.25, 0); gems.forEach((m, i) => m.rotateY(Math.sin(t + i) * 0.003)); };
  },
  tunnel(g, a, b, n) {
    const rings = Array.from({ length: n }, (_, i) =>
      mesh(g, new THREE.TorusGeometry(2.6, 0.035, 8, 6), glowing(i % 2 ? a : b, 0.25)));
    return (t) => rings.forEach((r, i) => {
      const depth = (i / n + t * 0.08) % 1;
      r.position.set(Math.sin(depth * 5 + t) * (1 - depth), Math.cos(depth * 4 + t) * (1 - depth) * 0.6, depth * 30 - 24);
      r.rotation.z = i * 0.18 + t * 0.2;
    });
  },
  liquid(g, a, b, n) {
    const geo = new THREE.SphereGeometry(2, n, n);
    const base = geo.attributes.position.array.slice();
    mesh(g, geo, metal(a, 0.12));
    mesh(g, new THREE.TorusGeometry(2.8, 0.015, 8, 140), glowing(b)).rotation.x = 1.25;
    const v = new THREE.Vector3();
    return (t) => {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        v.fromArray(base, i * 3);
        const k = 1 + Math.sin(v.x * 2 + t) * 0.09 + Math.sin(v.y * 3 + t * 1.3) * 0.07 + Math.sin(v.z * 2.5 + t * 0.7) * 0.08;
        p.setXYZ(i, v.x * k, v.y * k, v.z * k);
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
      g.rotation.y = t * 0.15;
    };
  },
  planet(g, a, b, n, rand) {
    const world = mesh(g, new THREE.IcosahedronGeometry(1.45, 5), new THREE.MeshStandardMaterial({ color: a, roughness: 0.8, flatShading: true }));
    const belt = new THREE.Group();
    belt.rotation.set(0.35, 0, -0.25);
    g.add(belt);
    const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.035), metal(b, 0.5), n);
    for (let i = 0; i < n; i++) {
      const q = rand() * Math.PI * 2, r = 2.1 + rand() * 1.1;
      dummy.position.set(Math.cos(q) * r, (rand() - 0.5) * 0.08, Math.sin(q) * r);
      dummy.scale.setScalar(0.4 + rand() * 1.4);
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);
    }
    belt.add(rocks);
    const moon = mesh(g, new THREE.SphereGeometry(0.24, 24, 16), metal(b, 0.6));
    g.add(points(500, 16, '#ffffff', 0.02, rand));
    return (t) => {
      world.rotation.y = t * 0.15;
      rocks.rotation.y = t * 0.1;
      moon.position.set(Math.cos(t * 0.4) * 3.5, 0.8, Math.sin(t * 0.4) * 2);
    };
  },
  city(g, a, b, n, rand) {
    const side = Math.round(Math.sqrt(n));
    const cell = 5 / side;
    const body = metal(a, 0.45), lit = glowing(b, 0.45);
    for (let i = 0; i < side * side; i++) {
      const x = (i % side) * cell - 2.5, z = Math.floor(i / side) * cell - 2.5;
      const h = 0.2 + rand() ** 2 * 2.2 * Math.max(0.2, 1 - Math.hypot(x, z) / 4);
      mesh(g, new THREE.BoxGeometry(cell * 0.7, h, cell * 0.7), body, x, h / 2 - 1, z);
      mesh(g, new THREE.BoxGeometry(cell * 0.72, 0.035, cell * 0.72), lit, x, h - 1, z);
    }
    g.rotation.x = 0.5;
    return (t) => { g.rotation.y = 0.6 + t * 0.1; };
  },
  morph(g, a, b, n, rand) {
    const dots = cloud(g, n, 0.065);
    const colors = [new THREE.Color(a), new THREE.Color(b)];
    const shapes = Array.from({ length: n }, (_, i) => {
      const s = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(2.3);
      const c = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5);
      c.multiplyScalar(1.8 / Math.max(Math.abs(c.x), Math.abs(c.y), Math.abs(c.z)));
      dots.color(i, colors[i % 2]);
      return [s, c];
    });
    const v = new THREE.Vector3();
    return (t) => {
      const k = THREE.MathUtils.smoothstep(Math.sin(t * 0.7), -0.6, 0.6);
      shapes.forEach(([s, c], i) => { v.lerpVectors(s, c, k); dots.set(i, v.x, v.y, v.z); });
      dots.done();
      g.rotation.set(0.35, t * 0.2, 0);
    };
  },
};

export default function showcase(name) {
  return ({ root, world, v }) => {
    const g = new THREE.Group();
    root.add(g);
    const update = BUILDERS[name](g, v.primary, v.accent, v.detail, rng(47));
    light(world, '#ffffff', 1.4, 3, 4, 6);
    light(world, v.accent, 1.6, -5, -1, 2);
    return { update };
  };
}

export const SHOWCASE_SCENES = Object.keys(BUILDERS);
