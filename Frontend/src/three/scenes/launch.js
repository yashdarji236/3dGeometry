import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { light, metal, points, rng } from './common';

function kit(g, v) {
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = g) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  return {
    add,
    body: metal(v.primary, 0.28),
    accent: metal(v.accent, 0.2),
    dark: metal('#15171c', 0.4),
    steel: metal('#cfd3da', 0.16),
    glow: new THREE.MeshBasicMaterial({ color: v.accent }),
    glass: new THREE.MeshPhysicalMaterial({ color: v.accent, roughness: 0.03, metalness: 0.2, transparent: true, opacity: 0.45, clearcoat: 1 }),
    cyl: (r, h, mat, x = 0, y = 0, z = 0, r2 = r, parent) => add(new THREE.CylinderGeometry(r, r2, h, 64), mat, x, y, z, parent),
    box: (w, h, d, mat, x = 0, y = 0, z = 0, round = 0.1, parent) =>
      add(new RoundedBoxGeometry(w, h, d, 5, Math.min(round, w / 2.1, h / 2.1, d / 2.1)), mat, x, y, z, parent),
    ring: (r, t, mat, x = 0, y = 0, z = 0, parent) => add(new THREE.TorusGeometry(r, t, 16, 90), mat, x, y, z, parent),
    tube: (pts, r, mat) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 80, r, 16), mat),
    lathe: (pts, mat) => add(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 72), mat),
  };
}

const PRODUCTS = {
  smartwatch: ({ box, cyl, ring, body, dark, glow, accent }) => {
    box(1.9, 2.3, 0.55, body, 0, 0, 0, 0.55);
    box(1.6, 2, 0.1, dark, 0, 0, 0.27, 0.45);
    [[0.6, accent], [0.45, glow], [0.3, body]].forEach(([r, m]) => ring(r, 0.05, m, 0, 0, 0.34));
    box(1.4, 1.5, 0.22, accent, 0, 1.8, -0.15);
    box(1.4, 1.5, 0.22, accent, 0, -1.8, -0.15);
    cyl(0.18, 0.2, accent, 1.02, 0.4, 0).rotation.z = Math.PI / 2;
  },
  can: ({ cyl, ring, body, steel, accent }) => {
    cyl(1, 2.8, body);
    cyl(1.012, 0.55, accent, 0, -0.3);
    cyl(0.82, 0.25, steel, 0, 1.52, 0, 1);
    cyl(1, 0.2, steel, 0, -1.5, 0, 0.82);
    ring(0.81, 0.04, steel, 0, 1.66).rotation.x = Math.PI / 2;
    ring(0.2, 0.045, steel, 0, 1.68, 0.15).rotation.x = Math.PI / 2;
  },
  sunglasses: ({ add, ring, tube, body, glass }) => {
    [-1.15, 1.15].forEach((x) => {
      ring(0.95, 0.09, body, x, 0, 0).scale.y = 0.82;
      add(new THREE.CircleGeometry(0.95, 64), glass, x).scale.y = 0.82;
      const s = Math.sign(x);
      tube([[x + s * 0.93, 0.2, 0], [x + s * 1.1, 0.25, -1], [x + s * 1.05, 0.2, -2.2], [x + s * 0.9, -0.35, -2.8]], 0.07, body);
    });
    tube([[-0.25, 0.25, 0], [0, 0.45, 0.1], [0.25, 0.25, 0]], 0.07, body);
  },
  serum: ({ lathe, cyl, add, glass, dark, accent, steel }) => {
    lathe([[0, -1.7], [0.9, -1.7], [1, -1.55], [1, 0.6], [0.85, 0.9], [0.4, 1.05], [0.4, 1.3]], glass);
    cyl(0.85, 1.7, accent, 0, -0.75);
    cyl(0.5, 0.55, dark, 0, 1.45);
    add(new THREE.CapsuleGeometry(0.3, 0.55, 8, 24), steel, 0, 2.05);
    cyl(0.07, 2.3, steel, 0, 0.1);
  },
  headset: ({ box, tube, ring, body, dark, glow, accent }) => {
    box(3.2, 1.6, 1.1, body, 0, 0, 0, 0.6);
    box(2.9, 1.3, 0.15, dark, 0, 0, 0.55, 0.5);
    [-0.65, 0.65].forEach((x) => { ring(0.3, 0.035, glow, x, 0, 0.66); ring(0.18, 0.05, accent, x, 0, 0.66); });
    tube([[-1.55, 0, 0], [-1.9, 0.1, -1.4], [0, 0.2, -2.5], [1.9, 0.1, -1.4], [1.55, 0, 0]], 0.17, dark);
  },
  controller: ({ box, cyl, add, body, dark, accent, glow }) => {
    box(3.3, 1.5, 0.7, body, 0, 0.1, 0, 0.35);
    [-1.45, 1.45].forEach((x) => add(new THREE.CapsuleGeometry(0.52, 1.1, 10, 28), body, x, -0.65).rotation.z = x * 0.28);
    [[-0.65, -0.25], [0.65, -0.25]].forEach(([x, y]) => {
      cyl(0.3, 0.2, dark, x, y, 0.45).rotation.x = Math.PI / 2;
      cyl(0.22, 0.12, accent, x, y, 0.6).rotation.x = Math.PI / 2;
    });
    box(0.65, 0.2, 0.2, dark, -1.25, 0.35, 0.4, 0.05);
    box(0.2, 0.65, 0.2, dark, -1.25, 0.35, 0.4, 0.05);
    [[0, 0.27], [0.27, 0], [0, -0.27], [-0.27, 0]].forEach(([x, y]) => cyl(0.12, 0.18, accent, 1.25 + x, 0.35 + y, 0.4).rotation.x = Math.PI / 2);
    box(0.8, 0.06, 0.06, glow, 0, 0.6, 0.37);
  },
  smartspeaker: ({ lathe, ring, cyl, body, dark, glow }) => {
    lathe([[0, -1.5], [1.1, -1.5], [1.35, -1.1], [1.35, 0.9], [1.1, 1.35], [0, 1.4]], body);
    for (let i = 0; i < 16; i++) ring(1.36, 0.014, dark, 0, -1 + i * 0.12).rotation.x = Math.PI / 2;
    cyl(0.85, 0.08, dark, 0, 1.4);
    ring(0.7, 0.05, glow, 0, 1.46).rotation.x = Math.PI / 2;
  },
  lamp: ({ cyl, tube, lathe, add, body, accent, glow }) => {
    cyl(1.1, 0.2, body, -0.7, -1.7);
    tube([[-0.7, -1.6, 0], [-1.3, 0, 0], [-0.7, 1.3, 0], [0.4, 1.45, 0]], 0.1, accent);
    const shade = lathe([[0.2, 0.6], [0.45, 0.5], [1, -0.4]], body);
    shade.position.set(0.8, 0.9, 0);
    shade.material = shade.material.clone();
    shade.material.side = THREE.DoubleSide;
    add(new THREE.SphereGeometry(0.38, 32, 20), glow, 0.8, 0.65);
  },
  bottle: ({ lathe, cyl, ring, body, steel, accent }) => {
    lathe([[0, -2], [0.8, -2], [0.92, -1.85], [0.92, 0.9], [0.55, 1.45], [0.55, 1.6]], body);
    cyl(0.62, 0.55, steel, 0, 1.85);
    ring(0.4, 0.08, accent, 0, 2.3);
    cyl(0.93, 0.2, accent, 0, -0.9);
  },
  lipstick: ({ cyl, add, body, accent, steel, dark }) => {
    cyl(0.65, 1.7, dark, -0.5, -0.9);
    cyl(0.57, 0.7, steel, -0.5, 0.3);
    cyl(0.44, 0.75, accent, -0.5, 0.98);
    add(new THREE.SphereGeometry(0.44, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), accent, -0.5, 1.35).scale.y = 0.9;
    cyl(0.66, 1.9, body, 1.1, -0.8).rotation.z = -0.12;
  },
};

export default function launch(name) {
  return ({ root, world, v }) => {
    const g = new THREE.Group();
    root.add(g);
    PRODUCTS[name](kit(g, v));
    // Stage: a halo behind the product and drifting dust
    const halo = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: v.accent, transparent: true, opacity: 0.45 }));
    halo.position.z = -3;
    const dust = points(350, 18, v.accent, 0.025, rng(5));
    world.add(halo, dust);
    light(world, '#ffffff', 1.8, 3, 5, 6);
    light(world, v.accent, 2.5, -6, 1, -2);
    return {
      update(t) {
        g.rotation.set(0.12, Math.sin(t * 0.5) * 0.7 - 0.25, name === 'sunglasses' ? 0 : -0.08);
        g.position.y = Math.sin(t) * 0.1;
        dust.rotation.y = t * 0.03;
      },
    };
  };
}

export const LAUNCH_SCENES = Object.keys(PRODUCTS);
