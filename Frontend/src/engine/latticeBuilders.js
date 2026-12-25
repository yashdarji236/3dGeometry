import * as THREE from 'three';

function addStrut(geometries, p1, p2, radius = 0.04) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  if (len < 0.0001) return;
  const cyl = new THREE.CylinderGeometry(radius, radius, len, 6, 1);
  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
  cyl.applyMatrix4(mat);
  geometries.push(cyl);
}

export function mergeGeometriesSimple(geos) {
  if (!geos.length) return new THREE.BoxGeometry(1, 1, 1);
  let totalVerts = 0;
  let totalIndices = 0;

  const nonIndexed = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  for (const g of nonIndexed) {
    totalVerts += g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  let offset = 0;

  for (const g of nonIndexed) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position.array;
    const norm = g.attributes.normal.array;
    positions.set(pos, offset * 3);
    normals.set(norm, offset * 3);
    offset += g.attributes.position.count;
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  return merged;
}

export function buildLatticeOrKinetic(type, params = {}) {
  const geos = [];

  if (type === 'cubicLattice') {
    const { divisions = 3, size = 1.8, strut = 0.04 } = params;
    const half = size / 2;
    const step = size / divisions;
    for (let i = 0; i <= divisions; i++) {
      for (let j = 0; j <= divisions; j++) {
        const a = -half + i * step;
        const b = -half + j * step;
        addStrut(geos, new THREE.Vector3(-half, a, b), new THREE.Vector3(half, a, b), strut);
        addStrut(geos, new THREE.Vector3(a, -half, b), new THREE.Vector3(a, half, b), strut);
        addStrut(geos, new THREE.Vector3(a, b, -half), new THREE.Vector3(a, b, half), strut);
      }
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'spaceTruss') {
    const { cells = 2, size = 1.8, strut = 0.045, octa = false } = params;
    const half = size / 2;
    const step = size / cells;
    for (let x = 0; x < cells; x++) {
      for (let y = 0; y < cells; y++) {
        for (let z = 0; z < cells; z++) {
          const x0 = -half + x * step;
          const y0 = -half + y * step;
          const z0 = -half + z * step;
          const c = new THREE.Vector3(x0 + step / 2, y0 + step / 2, z0 + step / 2);
          if (octa && c.length() > half * 1.05) continue;
          const corners = [
            [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
            [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1],
          ].map(([dx, dy, dz]) => new THREE.Vector3(x0 + dx * step, y0 + dy * step, z0 + dz * step));
          for (const p of corners) addStrut(geos, c, p, strut);
          addStrut(geos, corners[0], corners[1], strut);
          addStrut(geos, corners[2], corners[3], strut);
          addStrut(geos, corners[0], corners[2], strut);
          addStrut(geos, corners[1], corners[3], strut);
        }
      }
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'diagrid') {
    const { radius = 0.9, height = 2.4, rings = 8, cols = 12, twist = 0, waist = 1 } = params;
    const pts = [];
    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      const y = (t - 0.5) * height;
      const rad = radius * (waist + (1 - waist) * Math.pow(2 * (t - 0.5), 2));
      const row = [];
      for (let c = 0; c < cols; c++) {
        const a = (c / cols) * Math.PI * 2 + t * twist * Math.PI;
        row.push(new THREE.Vector3(rad * Math.cos(a), y, rad * Math.sin(a)));
      }
      pts.push(row);
    }
    for (let r = 0; r < rings; r++) {
      for (let c = 0; c < cols; c++) {
        const cNext = (c + 1) % cols;
        addStrut(geos, pts[r][c], pts[r + 1][cNext], 0.032);
        addStrut(geos, pts[r][cNext], pts[r + 1][c], 0.032);
        if (r === 0 || r === rings - 1) {
          addStrut(geos, pts[r][c], pts[r][cNext], 0.035);
        }
      }
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'tensegrity') {
    const { struts = 3, radius = 1.05, height = 1.9 } = params;
    const top = [];
    const bot = [];
    for (let i = 0; i < struts; i++) {
      const a = (i / struts) * Math.PI * 2;
      bot.push(new THREE.Vector3(radius * Math.cos(a), -height / 2, radius * Math.sin(a)));
      top.push(new THREE.Vector3(radius * Math.cos(a + Math.PI / struts), height / 2, radius * Math.sin(a + Math.PI / struts)));
    }
    for (let i = 0; i < struts; i++) {
      const next = (i + 1) % struts;
      addStrut(geos, bot[i], top[next], 0.055);
      addStrut(geos, bot[i], bot[next], 0.02);
      addStrut(geos, top[i], top[next], 0.02);
      addStrut(geos, bot[i], top[i], 0.018);
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'trussBeam') {
    const { bays = 5, length = 2.6, height = 0.85, depth = 0.85 } = params;
    const step = length / bays;
    for (let i = 0; i <= bays; i++) {
      const x = -length / 2 + i * step;
      const p0 = new THREE.Vector3(x, -height / 2, -depth / 2);
      const p1 = new THREE.Vector3(x, -height / 2, depth / 2);
      const p2 = new THREE.Vector3(x, height / 2, 0);
      addStrut(geos, p0, p1, 0.035);
      addStrut(geos, p1, p2, 0.035);
      addStrut(geos, p2, p0, 0.035);
      if (i < bays) {
        const nx = x + step;
        const n0 = new THREE.Vector3(nx, -height / 2, -depth / 2);
        const n1 = new THREE.Vector3(nx, -height / 2, depth / 2);
        const n2 = new THREE.Vector3(nx, height / 2, 0);
        addStrut(geos, p0, n0, 0.04);
        addStrut(geos, p1, n1, 0.04);
        addStrut(geos, p2, n2, 0.04);
        addStrut(geos, p0, n2, 0.028);
        addStrut(geos, p1, n2, 0.028);
      }
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'tesseract') {
    const { outer = 1.5, inner = 0.78 } = params;
    const cubePts = (s) => {
      const h = s / 2;
      return [
        [-h, -h, -h], [h, -h, -h], [h, h, -h], [-h, h, -h],
        [-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h],
      ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
    };
    const o = cubePts(outer);
    const inn = cubePts(inner);
    const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    for (const [a, b] of edges) {
      addStrut(geos, o[a], o[b], 0.04);
      addStrut(geos, inn[a], inn[b], 0.035);
    }
    for (let i = 0; i < 8; i++) addStrut(geos, o[i], inn[i], 0.03);
    return mergeGeometriesSimple(geos);
  }

  if (type === 'armillary' || type === 'gyroscope' || type === 'concentricRings') {
    const { rings = 4, count = 4, radius = 1.32, tube = 0.055, tiltStep = 0.45 } = params;
    const n = count || rings;
    for (let i = 0; i < n; i++) {
      const r = radius * (1 - i * 0.14);
      const t = new THREE.TorusGeometry(Math.max(0.35, r), tube, 14, 56);
      t.rotateX(i * tiltStep);
      t.rotateY(i * tiltStep * 0.7);
      geos.push(t);
    }
    if (type === 'armillary') {
      geos.push(new THREE.SphereGeometry(0.24, 16, 16));
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'atomOrbitals') {
    const { orbits = 4, radius = 1.3, nucleus = 0.28 } = params;
    geos.push(new THREE.SphereGeometry(nucleus, 20, 20));
    for (let i = 0; i < orbits; i++) {
      const t = new THREE.TorusGeometry(radius, 0.035, 12, 64);
      t.rotateX(Math.PI / 3);
      t.rotateY((i * Math.PI) / orbits);
      geos.push(t);
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'nestedPlatonic') {
    const { layers = 3, radius = 1.35 } = params;
    const constructors = [THREE.IcosahedronGeometry, THREE.OctahedronGeometry, THREE.DodecahedronGeometry];
    for (let i = 0; i < layers; i++) {
      const Ctor = constructors[i % constructors.length];
      geos.push(new Ctor(radius * (1 - i * 0.26), 0));
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'orrery') {
    const { planets = 5, radius = 1.45, cubeNodes = false } = params;
    geos.push(new THREE.SphereGeometry(0.26, 20, 20));
    for (let i = 0; i < planets; i++) {
      const r = 0.48 + (i / Math.max(1, planets - 1)) * (radius - 0.48);
      const ring = new THREE.TorusGeometry(r, 0.018, 8, 56);
      ring.rotateX(Math.PI / 2 + (i % 2 === 0 ? 0.12 : -0.12));
      geos.push(ring);
      const a = i * 1.4;
      const node = cubeNodes ? new THREE.BoxGeometry(0.16, 0.16, 0.16) : new THREE.SphereGeometry(0.1, 14, 14);
      node.translate(r * Math.cos(a), 0, r * Math.sin(a));
      geos.push(node);
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'fibonacciSphere') {
    const { points = 140, radius = 1.3, nodeSize = 0.065 } = params;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < points; i++) {
      const y = 1 - (i / (points - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const s = new THREE.IcosahedronGeometry(nodeSize, 0);
      s.translate(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius);
      geos.push(s);
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'fibonacciCone') {
    const { points = 120, radius = 1.2, height = 2.0 } = params;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < points; i++) {
      const t = i / (points - 1);
      const r = t * radius;
      const y = (0.5 - t) * height;
      const theta = goldenAngle * i;
      const s = new THREE.OctahedronGeometry(0.065, 0);
      s.translate(Math.cos(theta) * r, y, Math.sin(theta) * r);
      geos.push(s);
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'ringStack') {
    const { count = 7, radius = 1.1, height = 2.0, taper = 0 } = params;
    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count - 1);
      const r = radius * (1 - taper * t);
      const ring = new THREE.TorusGeometry(r, 0.05, 12, 48);
      ring.rotateX(Math.PI / 2);
      ring.translate(0, (t - 0.5) * height, 0);
      geos.push(ring);
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'mengerSponge') {
    const { level = 1, size = 1.9 } = params;
    const boxes = [];
    const subdivide = (cx, cy, cz, s, depth) => {
      if (depth === 0) {
        const b = new THREE.BoxGeometry(s, s, s);
        b.translate(cx, cy, cz);
        boxes.push(b);
        return;
      }
      const ns = s / 3;
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          for (let z = -1; z <= 1; z++) {
            const zeros = (x === 0 ? 1 : 0) + (y === 0 ? 1 : 0) + (z === 0 ? 1 : 0);
            if (zeros <= 1) {
              subdivide(cx + x * ns, cy + y * ns, cz + z * ns, ns, depth - 1);
            }
          }
        }
      }
    };
    subdivide(0, 0, 0, size, Math.min(2, level));
    return mergeGeometriesSimple(boxes);
  }

  if (type === 'sierpinski') {
    const { level = 2, radius = 1.45 } = params;
    const tets = [];
    const v = [
      new THREE.Vector3(0, radius, 0),
      new THREE.Vector3(radius * 0.94, -radius * 0.33, 0),
      new THREE.Vector3(-radius * 0.47, -radius * 0.33, radius * 0.81),
      new THREE.Vector3(-radius * 0.47, -radius * 0.33, -radius * 0.81),
    ];
    const recurse = (pts, depth) => {
      if (depth === 0) {
        const center = new THREE.Vector3().add(pts[0]).add(pts[1]).add(pts[2]).add(pts[3]).multiplyScalar(0.25);
        const r = pts[0].distanceTo(center);
        const g = new THREE.TetrahedronGeometry(r, 0);
        g.translate(center.x, center.y, center.z);
        tets.push(g);
        return;
      }
      for (let i = 0; i < 4; i++) {
        const sub = pts.map((p, j) => (i === j ? p.clone() : p.clone().add(pts[i]).multiplyScalar(0.5)));
        recurse(sub, depth - 1);
      }
    };
    recurse(v, Math.min(2, level));
    return mergeGeometriesSimple(tets);
  }

  if (type === 'compoundPoly') {
    const { kind = 'stellaOctangula', radius = 1.3 } = params;
    if (kind === 'stellaOctangula') {
      const t1 = new THREE.TetrahedronGeometry(radius, 0);
      const t2 = new THREE.TetrahedronGeometry(radius, 0);
      t2.rotateY(Math.PI / 2);
      t2.rotateX(Math.PI);
      return mergeGeometriesSimple([t1, t2]);
    }
    const count = kind === 'cubes3' ? 3 : 5;
    const Ctor = kind === 'octa5' ? THREE.OctahedronGeometry : kind === 'tetra5' ? THREE.TetrahedronGeometry : THREE.BoxGeometry;
    for (let i = 0; i < count; i++) {
      const g = Ctor === THREE.BoxGeometry ? new Ctor(radius * 1.15, radius * 1.15, radius * 1.15) : new Ctor(radius, 0);
      g.rotateX((i * Math.PI) / count);
      g.rotateY((i * Math.PI * 0.618) / count);
      geos.push(g);
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'metatron') {
    const { radius = 1.35 } = params;
    const pts = [new THREE.Vector3(0, 0, 0)];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      pts.push(new THREE.Vector3(radius * 0.5 * Math.cos(a), radius * 0.5 * Math.sin(a), 0));
      pts.push(new THREE.Vector3(radius * Math.cos(a), radius * Math.sin(a), 0));
    }
    for (const p of pts) {
      const s = new THREE.IcosahedronGeometry(0.14, 1);
      s.translate(p.x, p.y, p.z);
      geos.push(s);
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        addStrut(geos, pts[i], pts[j], 0.014);
      }
    }
    return mergeGeometriesSimple(geos);
  }

  if (type === 'polytope4d') {
    const { kind = '16cell', radius = 1.35 } = params;
    if (kind === '16cell') {
      const pts = [
        new THREE.Vector3(radius, 0, 0), new THREE.Vector3(-radius, 0, 0),
        new THREE.Vector3(0, radius, 0), new THREE.Vector3(0, -radius, 0),
        new THREE.Vector3(0, 0, radius), new THREE.Vector3(0, 0, -radius),
        new THREE.Vector3(radius * 0.45, radius * 0.45, radius * 0.45),
        new THREE.Vector3(-radius * 0.45, -radius * 0.45, -radius * 0.45),
      ];
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          if (pts[i].distanceTo(pts[j]) < radius * 1.65) addStrut(geos, pts[i], pts[j], 0.032);
        }
      }
      return mergeGeometriesSimple(geos);
    }
    const ico = new THREE.IcosahedronGeometry(radius, kind === '120cell' ? 2 : 1);
    const inner = new THREE.DodecahedronGeometry(radius * 0.62, 0);
    return mergeGeometriesSimple([ico, inner]);
  }

  // Fallback structured cluster
  const g1 = new THREE.IcosahedronGeometry(1.1, 1);
  return g1;
}
