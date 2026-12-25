import * as THREE from 'three';
import { createRawGeometry } from './geometryFactory';

const cache = new Map();

export function getShapePreviewData(shape) {
  if (cache.has(shape.slug)) return cache.get(shape.slug);

  const proxyMap = {
    instancedShards: ['atomOrbitals', { orbits: 4, radius: 1.3, nucleus: 0.42 }],
    botanicalWorld: ['supershape3d', { m: 7, n1: 0.5, n2: 1.2, n3: 1.2, seg: 36 }],
    orbitalTunnel: ['ringStack', { count: 7, radius: 1.2, height: 2.0, taper: 0.35 }],
    duneEnvironment: ['wavePlane', { width: 2.4, depth: 2.4, seg: 28, amp: 0.65, freq: 2.2 }],
    voxelTorus: ['waveTorus', { radius: 1.15, tube: 0.42, amp: 0.16, freq: 6 }],
    waveContours: ['waveDisc', { radius: 1.4, segR: 20, segT: 40, amp: 0.25, spiral: 5 }],
    cellularVault: ['diagrid', { radius: 1.0, height: 2.0, rings: 7, cols: 12, twist: 0.4 }],
    explodedProduct: ['segmentedHalo', { segments: 12, radius: 1.25, rings: 3 }],
    acousticStage: ['concentricRings', { count: 5, radius: 1.3, tiltStep: 0.2 }],
    glassVessel: ['latheProfile', { profile: 'amphora', seg: 28, scale: 1.0 }],
    liquidShader: ['sphericalHarmonic', { m1: 3, m2: 2, radius: 1.2, seg: 32 }],
    shaderRipple: ['wavePlane', { width: 2.4, depth: 2.4, seg: 28, amp: 0.35, freq: 3.5 }],
    particleFlow: ['fibonacciSphere', { points: 110, radius: 1.25, nodeSize: 0.055 }],
  };

  const proxy = proxyMap[shape.geometryType];
  const geo = proxy
    ? createRawGeometry(proxy[0], proxy[1], 0)
    : createRawGeometry(shape.geometryType, shape.params, 0);
  const pos = geo.attributes.position;
  const idx = geo.index;

  const edgesSet = new Set();
  const edges = [];
  const faces = [];

  const triCount = idx ? idx.count / 3 : pos.count / 3;
  const step = Math.max(1, Math.floor(triCount / 280));

  for (let t = 0; t < triCount; t += step) {
    const i0 = idx ? idx.getX(t * 3) : t * 3;
    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

    faces.push([i0, i1, i2]);

    const pairs = [
      [i0, i1],
      [i1, i2],
      [i2, i0],
    ];
    for (const [a, b] of pairs) {
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      if (!edgesSet.has(key)) {
        edgesSet.add(key);
        edges.push([a, b]);
      }
    }
  }

  geo.computeBoundingSphere();
  const r = geo.boundingSphere?.radius || 1.5;
  const scale = 1.25 / r;
  const verts = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    verts[i * 3] = pos.getX(i) * scale;
    verts[i * 3 + 1] = pos.getY(i) * scale;
    verts[i * 3 + 2] = pos.getZ(i) * scale;
  }

  const data = {
    verts,
    edges,
    faces,
    stats: {
      V: pos.count,
      E: edges.length,
      F: Math.round(triCount),
    },
  };
  cache.set(shape.slug, data);
  geo.dispose();
  return data;
}

export function renderShapeToCanvas2D(ctx, width, height, shape, rotX, rotY, modeOverride = 'solid') {
  const { verts, edges, faces } = getShapePreviewData(shape);
  const mode = modeOverride || 'solid';
  const primary = shape.defaultColors?.primary || '#fcd34d';
  const wire = shape.defaultColors?.wireframe || '#f59e0b';

  ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;
  const fov = Math.min(width, height) * 0.43;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);

  const n = verts.length / 3;
  const px = new Float32Array(n);
  const py = new Float32Array(n);
  const pz = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const x0 = verts[i * 3];
    const y0 = verts[i * 3 + 1];
    const z0 = verts[i * 3 + 2];

    const x1 = x0 * cosY - z0 * sinY;
    const z1 = x0 * sinY + z0 * cosY;
    const y2 = y0 * cosX - z1 * sinX;
    const z2 = y0 * sinX + z1 * cosX;

    const persp = 3.2 / (3.2 - z2);
    px[i] = cx + x1 * fov * persp;
    py[i] = cy - y2 * fov * persp;
    pz[i] = z2;
  }

  if (mode === 'solid' || mode === 'hybrid') {
    const sorted = faces
      .map(([a, b, c]) => ({
        a,
        b,
        c,
        z: (pz[a] + pz[b] + pz[c]) / 3,
      }))
      .sort((u, v) => u.z - v.z);

    for (const f of sorted) {
      const shade = Math.max(0.28, Math.min(0.98, 0.56 + f.z * 0.34));
      ctx.beginPath();
      ctx.moveTo(px[f.a], py[f.a]);
      ctx.lineTo(px[f.b], py[f.b]);
      ctx.lineTo(px[f.c], py[f.c]);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.globalAlpha = shade;
      ctx.fill();
    }
  }

  if (mode === 'wireframe' || mode === 'hybrid') {
    ctx.beginPath();
    for (let i = 0; i < edges.length; i++) {
      const [a, b] = edges[i];
      ctx.moveTo(px[a], py[a]);
      ctx.lineTo(px[b], py[b]);
    }
    ctx.strokeStyle = wire;
    ctx.lineWidth = mode === 'wireframe' ? 1.15 : 0.9;
    ctx.globalAlpha = mode === 'wireframe' ? 0.92 : 0.78;
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
}
