import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { light, metal } from './common';

// Each product is a list of layers [distance, build]. The slider moves layers along Z.
function kit(v) {
  const m = {
    shell: metal(v.shell, v.roughness),
    accent: metal(v.accent, 0.25),
    dark: metal('#1a1c22', 0.45),
    steel: metal('#c4c9d1', 0.18),
    glow: new THREE.MeshBasicMaterial({ color: v.accent }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#bcd8ff', metalness: 0.1, roughness: 0.02, transparent: true, opacity: 0.35, clearcoat: 1 }),
  };
  const add = (g, geo, mat, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  return {
    m, add,
    cyl: (g, r, h, mat, z = 0, r2 = r, x = 0, y = 0) =>
      add(g, new THREE.CylinderGeometry(r, r2, h, 64), mat, x, y, z).rotateX(Math.PI / 2),
    ring: (g, r, t, mat, z = 0, x = 0, y = 0) => add(g, new THREE.TorusGeometry(r, t, 20, 90), mat, x, y, z),
    box: (g, w, h, d, mat, x = 0, y = 0, z = 0, round = 0.06) =>
      add(g, new RoundedBoxGeometry(w, h, d, 4, Math.min(round, d / 2.1, w / 2.1, h / 2.1)), mat, x, y, z),
  };
}

const around = (n, r, fn) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    fn(Math.cos(a) * r, Math.sin(a) * r, a);
  }
};

const PRODUCTS = {
  lens: ({ m, cyl, ring, box }) => [
    [2.6, (g) => { ring(g, 1.25, 0.16, m.shell); cyl(g, 1.1, 0.08, m.glass); }],
    [1.3, (g) => { ring(g, 1.15, 0.22, m.dark); around(36, 1.38, (x, y, a) => { box(g, 0.1, 0.07, 0.4, m.shell, x, y).rotation.z = a; }); }],
    [0, (g) => { ring(g, 0.95, 0.07, m.accent); around(8, 0.55, (x, y, a) => { box(g, 0.7, 0.3, 0.02, m.dark, x, y).rotation.z = a + 0.9; }); }],
    [-1.2, (g) => { ring(g, 0.8, 0.08, m.steel); cyl(g, 0.75, 0.12, m.glass); }],
    [-2.3, (g) => { ring(g, 1.1, 0.25, m.shell); ring(g, 0.8, 0.06, m.accent, -0.3); }],
  ],
  headphones: ({ m, add, cyl, ring }) => [
    [2.4, (g) => ring(g, 0.95, 0.36, m.dark)],
    [1.1, (g) => { cyl(g, 0.95, 0.06, m.dark); around(40, 0.65, (x, y) => cyl(g, 0.045, 0.08, m.steel, 0.02, 0.045, x, y)); }],
    [-0.1, (g) => { cyl(g, 0.75, 0.2, m.steel); ring(g, 0.45, 0.14, m.accent, 0.12); cyl(g, 0.25, 0.3, m.accent, 0.1); }],
    [-1.4, (g) => { cyl(g, 1.3, 0.55, m.shell, 0, 1.05); ring(g, 0.8, 0.04, m.glow, -0.3); }],
    [-1.4, (g) => { add(g, new THREE.TorusGeometry(2, 0.14, 16, 90, Math.PI * 0.65), m.shell, -1.6, 0.9, 0).rotation.z = 0.15; }],
  ],
  phone: ({ m, box, cyl, ring }) => [
    [2.4, (g) => box(g, 1.7, 3.4, 0.05, m.glass)],
    [1.2, (g) => { box(g, 1.65, 3.35, 0.06, m.dark); box(g, 1.45, 3.1, 0.02, m.accent, 0, 0, 0.04); }],
    [0, (g) => { box(g, 1.55, 3.25, 0.05, m.dark); box(g, 0.9, 1.7, 0.14, m.steel, -0.2, -0.45, 0.08); box(g, 0.55, 0.55, 0.14, m.accent, 0.3, 0.9, 0.08); }],
    [-1.3, (g) => box(g, 1.75, 3.45, 0.18, m.shell, 0, 0, 0, 0.3)],
    [-2.3, (g) => [1.3, 0.75].forEach((y) => { ring(g, 0.22, 0.05, m.steel, 0, -0.45, y); cyl(g, 0.19, 0.1, m.glass, 0, 0.19, -0.45, y); })],
  ],
  speaker: ({ m, add, cyl, ring }) => [
    [2.5, (g) => { ring(g, 1.45, 0.08, m.shell); for (let i = -6; i <= 6; i++) cyl(g, 0.04, 0.02, m.steel, 0, 0.04, i * 0.2, 0); around(24, 0.9, (x, y) => cyl(g, 0.05, 0.03, m.steel, 0, 0.05, x, y)); }],
    [1.2, (g) => { ring(g, 1.2, 0.1, m.dark); add(g, new THREE.ConeGeometry(1.15, 0.6, 64, 1, true), m.accent).rotation.x = -Math.PI / 2; }],
    [0, (g) => { ring(g, 0.5, 0.09, m.accent); ring(g, 0.5, 0.05, m.steel, -0.2); }],
    [-1, (g) => { cyl(g, 0.75, 0.5, m.dark); cyl(g, 0.85, 0.1, m.steel, -0.3); }],
    [-2.2, (g) => { cyl(g, 1.6, 0.9, m.shell, 0, 1.25); ring(g, 1.5, 0.04, m.glow, 0.46); }],
  ],
  pen: ({ m, add, cyl, ring, box }) => [
    [3, (g) => add(g, new THREE.ConeGeometry(0.28, 1, 4), m.accent).rotateX(Math.PI / 2).scale.set(1, 1, 0.35)],
    [2, (g) => { cyl(g, 0.3, 0.75, m.dark); ring(g, 0.32, 0.04, m.accent, -0.3); }],
    [0.7, (g) => { cyl(g, 0.22, 1.2, m.glass); cyl(g, 0.14, 0.8, m.accent, -0.15); }],
    [-1, (g) => { cyl(g, 0.38, 1.7, m.shell, 0, 0.28); ring(g, 0.38, 0.05, m.accent, 0.85); }],
    [-3, (g) => { cyl(g, 0.45, 1.6, m.shell); box(g, 0.12, 0.07, 1.3, m.accent, 0, 0.52, 0.05); ring(g, 0.45, 0.05, m.accent, 0.8); }],
  ],
  keyswitch: ({ m, add, box }) => [
    [2.7, (g) => { box(g, 2, 2, 0.6, m.shell, 0, 0, 0, 0.28); box(g, 0.7, 0.7, 0.05, m.glow, 0, 0, 0.31); }],
    [1.4, (g) => { box(g, 0.9, 0.25, 0.7, m.accent); box(g, 0.25, 0.9, 0.7, m.accent); box(g, 1.1, 1.1, 0.25, m.accent, 0, 0, -0.4); }],
    [0.2, (g) => { for (let i = 0; i < 7; i++) add(g, new THREE.TorusGeometry(0.42, 0.045, 10, 48), m.steel, 0, 0, i * 0.13 - 0.4); }],
    [-1, (g) => { box(g, 1.7, 1.7, 0.4, m.dark, 0, 0, 0, 0.15); box(g, 0.15, 0.5, 0.45, m.accent, 0.6, 0, 0.25); }],
    [-2.1, (g) => { box(g, 2.4, 2.4, 0.08, m.dark); [[-0.5, 0.4], [0.3, 0.7]].forEach(([x, y]) => box(g, 0.1, 0.1, 0.5, m.accent, x, y, -0.3)); }],
  ],
  grinder: ({ m, add, cyl, ring, box }) => [
    [2.6, (g) => { cyl(g, 0.16, 0.6, m.steel); box(g, 2.2, 0.22, 0.12, m.steel, 0.9, 0, 0.3); add(g, new THREE.SphereGeometry(0.28, 32, 20), m.accent, 1.95, 0, 0.45); }],
    [1.3, (g) => { cyl(g, 1, 0.3, m.shell); ring(g, 0.85, 0.05, m.accent, 0.17); }],
    [0.1, (g) => { add(g, new THREE.ConeGeometry(0.65, 0.9, 14), m.steel).rotation.x = Math.PI / 2; ring(g, 0.85, 0.1, m.dark, -0.3); }],
    [-1.3, (g) => { cyl(g, 0.95, 1.2, m.shell); ring(g, 0.97, 0.05, m.accent, 0.55); ring(g, 0.97, 0.05, m.accent, -0.55); }],
    [-2.8, (g) => { cyl(g, 0.9, 0.7, m.glass); cyl(g, 0.8, 0.25, m.accent, -0.2); }],
  ],
  bulb: ({ m, add, cyl, ring }) => [
    [2.2, (g) => add(g, new THREE.SphereGeometry(1.3, 64, 48), m.glass)],
    [0.5, (g) => { for (let i = 0; i < 6; i++) ring(g, 0.45 - i * 0.04, 0.025, m.glow, i * 0.18); }],
    [-0.6, (g) => { cyl(g, 0.75, 0.12, m.accent); around(8, 0.45, (x, y) => cyl(g, 0.08, 0.1, m.glow, 0.1, 0.08, x, y)); }],
    [-1.6, (g) => cyl(g, 0.85, 0.9, m.shell, 0, 0.55)],
    [-2.7, (g) => { cyl(g, 0.52, 0.8, m.steel); for (let i = -3; i <= 3; i++) ring(g, 0.53, 0.05, m.steel, i * 0.12); cyl(g, 0.2, 0.2, m.dark, -0.5); }],
  ],
  wheel: ({ m, cyl, ring, box }) => [
    [2.4, (g) => { cyl(g, 0.35, 0.2, m.accent); around(5, 0.55, (x, y) => cyl(g, 0.09, 0.3, m.steel, -0.1, 0.09, x, y)); }],
    [1.1, (g) => { ring(g, 1.25, 0.12, m.shell); cyl(g, 0.4, 0.25, m.shell); around(10, 0.75, (x, y, a) => { box(g, 1, 0.14, 0.14, m.shell, x, y).rotation.z = a; }); }],
    [-0.3, (g) => { ring(g, 1.55, 0.38, m.dark); ring(g, 1.6, 0.012, m.steel, 0.4); }],
    [-1.7, (g) => { cyl(g, 1.1, 0.12, m.steel); around(18, 0.8, (x, y) => cyl(g, 0.07, 0.14, m.dark, 0, 0.07, x, y)); }],
    [-2.5, (g) => { box(g, 0.45, 1.1, 0.4, m.accent, 1, 0, 0.4, 0.15); cyl(g, 0.45, 0.6, m.dark); }],
  ],
  drone: ({ m, cyl, ring, box }) => [
    [2.2, (g) => around(4, 2, (x, y, a) => { box(g, 1.3, 0.12, 0.02, m.dark, x, y).rotation.z = a * 2.3; cyl(g, 0.08, 0.15, m.accent, 0, 0.08, x, y); })],
    [1.1, (g) => box(g, 1.4, 1.4, 0.35, m.shell, 0, 0, 0, 0.17)],
    [0, (g) => { box(g, 1.2, 1.2, 0.06, m.dark); box(g, 0.5, 0.5, 0.16, m.accent, 0, 0, 0.08); }],
    [-0.9, (g) => around(4, 2, (x, y, a) => { box(g, 2, 0.18, 0.16, m.shell, x / 2, y / 2).rotation.z = a; cyl(g, 0.25, 0.4, m.steel, 0, 0.25, x, y); ring(g, 0.6, 0.03, m.accent, 0, x, y); })],
    [-2, (g) => { box(g, 0.7, 0.6, 0.5, m.dark); ring(g, 0.18, 0.05, m.steel, 0.28); cyl(g, 0.15, 0.1, m.glass, 0.28); }],
  ],
};

// [x tilt, y turn] that shows each stack best
const VIEW = { phone: [0, -0.95], drone: [-1.2, 0], pen: [0.15, -1.15], keyswitch: [-0.25, -0.95] };

export default function exploded(name) {
  return ({ root, world, v }) => {
    const assembly = new THREE.Group();
    root.add(assembly);
    const layers = PRODUCTS[name](kit(v)).map(([distance, build]) => {
      const g = new THREE.Group();
      build(g);
      assembly.add(g);
      return [g, distance];
    });
    const [tilt, turn] = VIEW[name] ?? [0.1, -0.9];
    light(world, '#ffffff', 2, 3, 4, 5);
    light(world, v.accent, 3, -5, 1, -2);
    light(world, '#6f8cff', 1.5, 4, -3, -3);
    return {
      update(t, live) {
        layers.forEach(([g, d]) => { g.position.z = d * live.explode; });
        assembly.rotation.set(tilt, turn + Math.sin(t * 0.35) * 0.22, 0);
      },
    };
  };
}
