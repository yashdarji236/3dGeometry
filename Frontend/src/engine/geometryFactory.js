import * as THREE from 'three';
import {
  buildParametricSurface,
  buildSuperellipsoid,
  buildSupershape3D,
  buildWavePlane,
  buildWaveDisc,
  buildSphericalHarmonic,
} from './parametricBuilders';
import { buildLatticeOrKinetic, mergeGeometriesSimple } from './latticeBuilders';

function twistGeometry(geo, twist = 1.5, taper = 0) {
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const angle = v.y * twist;
    const scale = 1 - taper * (v.y + 1.2) * 0.25;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const nx = (v.x * cos - v.z * sin) * scale;
    const nz = (v.x * sin + v.z * cos) * scale;
    pos.setXYZ(i, nx, v.y, nz);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function makeTubeFromFn(fn, segments = 120, tube = 0.16, closed = true) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    pts.push(fn(i / segments));
  }
  const curve = new THREE.CatmullRomCurve3(pts, closed);
  return new THREE.TubeGeometry(curve, segments, tube, 12, closed);
}

function buildLathe(profile, seg = 36, scale = 1) {
  const pts = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = (t - 0.5) * 2.2 * scale;
    let r = 0.8;
    switch (profile) {
      case 'hyperboloid':
        r = (0.45 + 0.75 * Math.pow(2 * (t - 0.5), 2)) * scale;
        break;
      case 'paraboloid':
        r = Math.sqrt(t) * 1.3 * scale;
        break;
      case 'horn':
        r = (0.15 + 1.15 * Math.pow(t, 2.2)) * scale;
        break;
      case 'trumpet':
        r = (0.18 + Math.exp(t * 2.3) * 0.11) * scale;
        break;
      case 'bell':
        r = (0.25 + 0.9 * Math.pow(1 - t, 1.8) + 0.15 * Math.sin(t * Math.PI)) * scale;
        break;
      case 'venturi':
        r = (0.85 - 0.48 * Math.sin(t * Math.PI)) * scale;
        break;
      case 'amphora':
        r = (0.25 + 0.65 * Math.sin(t * Math.PI) + 0.25 * Math.sin(t * Math.PI * 2.2)) * scale;
        break;
      case 'chalice':
        r = (t < 0.35 ? 0.7 - t : t < 0.5 ? 0.18 : 0.25 + (t - 0.5) * 1.7) * scale;
        break;
      case 'spindle':
        r = Math.sin(t * Math.PI) * 1.1 * scale;
        break;
      case 'bicone':
        r = (1 - Math.abs(2 * t - 1)) * 1.15 * scale;
        break;
      case 'concaveLens':
        r = (0.45 + 0.75 * Math.cos((t - 0.5) * Math.PI)) * scale;
        break;
      case 'convexDome':
        r = Math.cos(t * Math.PI * 0.5) * 1.35 * scale;
        break;
      case 'rippleVase':
        r = (0.55 + 0.3 * Math.sin(t * Math.PI * 4)) * scale;
        break;
      case 'ziggurat':
        r = (1.15 - Math.floor(t * 5) * 0.18) * scale;
        break;
      case 'rocketNozzle':
        r = (t < 0.3 ? 0.55 - t * 0.8 : 0.3 + Math.pow((t - 0.3) / 0.7, 0.7) * 0.85) * scale;
        break;
      case 'bowl':
        r = Math.pow(t, 0.55) * 1.25 * scale;
        break;
      case 'doubleBell':
        r = (0.25 + 0.8 * Math.abs(Math.cos(t * Math.PI))) * scale;
        break;
      case 'vortexFunnel':
        r = (0.14 + Math.pow(t, 2.5) * 1.3) * scale;
        break;
      case 'gyroTop':
        r = (t < 0.2 ? 0.08 : t < 0.7 ? (t - 0.2) * 2.2 : (1 - t) * 3.5) * scale;
        break;
      default:
        r = 0.8 * scale;
    }
    pts.push(new THREE.Vector2(Math.max(0.02, r), y));
  }
  return new THREE.LatheGeometry(pts, seg);
}

export function createRawGeometry(geometryType, params = {}, detailOverride = 0) {
  const p = params;
  const extraDetail = Math.max(0, Math.round(detailOverride));

  switch (geometryType) {
    case 'tetrahedron':
      return new THREE.TetrahedronGeometry(p.radius || 1.4, (p.detail || 0) + extraDetail);
    case 'box': {
      const s = (p.segments || 2) + extraDetail;
      return new THREE.BoxGeometry(p.width || 1.8, p.height || 1.8, p.depth || 1.8, s, s, s);
    }
    case 'octahedron':
      return new THREE.OctahedronGeometry(p.radius || 1.45, (p.detail || 0) + extraDetail);
    case 'dodecahedron':
      return new THREE.DodecahedronGeometry(p.radius || 1.38, (p.detail || 0) + extraDetail);
    case 'icosahedron':
      return new THREE.IcosahedronGeometry(p.radius || 1.4, (p.detail || 0) + extraDetail);
    case 'polyDual': {
      const base = p.base || 'icosa';
      const r = p.radius || 1.35;
      if (base === 'tetra') return new THREE.TetrahedronGeometry(r, 1 + extraDetail);
      if (base === 'cube') return new THREE.BoxGeometry(r * 1.3, r * 1.3, r * 1.3, 2, 2, 2);
      if (base === 'octa') return new THREE.OctahedronGeometry(r, 1 + extraDetail);
      if (base === 'dodeca') return new THREE.DodecahedronGeometry(r, 1 + extraDetail);
      return new THREE.IcosahedronGeometry(r, 1 + extraDetail);
    }
    case 'geodesicPoly':
      return new THREE.IcosahedronGeometry(p.radius || 1.35, Math.min(4, (p.detail || 1) + extraDetail));
    case 'twistedPoly': {
      const g =
        p.base === 'dodeca'
          ? new THREE.DodecahedronGeometry(1.3, 1 + extraDetail)
          : new THREE.BoxGeometry(1.6, 1.6, 1.6, 4, 4, 4);
      return twistGeometry(g, p.twist || 0.4, 0);
    }
    case 'stellated': {
      const r = p.radius || 1.1;
      const g1 =
        p.base === 'dodeca'
          ? new THREE.DodecahedronGeometry(r, p.detail || 0)
          : p.base === 'octa'
          ? new THREE.OctahedronGeometry(r, p.detail || 0)
          : new THREE.IcosahedronGeometry(r, p.detail || 0);
      const pos = g1.attributes.position;
      const spike = p.spike || 0.65;
      const v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i += 3) {
        const a = new THREE.Vector3().fromBufferAttribute(pos, i);
        const b = new THREE.Vector3().fromBufferAttribute(pos, i + 1);
        const c = new THREE.Vector3().fromBufferAttribute(pos, i + 2);
        const mid = a.clone().add(b).add(c).divideScalar(3).normalize().multiplyScalar(r * (1 + spike));
        if (i % 6 === 0) {
          v.copy(mid);
          pos.setXYZ(i, v.x, v.y, v.z);
        }
      }
      pos.needsUpdate = true;
      g1.computeVertexNormals();
      return g1;
    }
    case 'torus': {
      const g = new THREE.TorusGeometry(
        p.radius || 1.15,
        p.tube || 0.4,
        p.radialSegments || 20,
        (p.tubularSegments || 64) + extraDetail * 16
      );
      if (p.scaleX || p.scaleY) g.scale(p.scaleX || 1, p.scaleY || 1, 1);
      return g;
    }
    case 'twistedTorus': {
      const g = new THREE.TorusGeometry(p.radius || 1.15, p.tube || 0.35, 6, p.tubularSegments || 96);
      return twistGeometry(g, p.twist || 2.5, 0);
    }
    case 'torusKnot':
      return new THREE.TorusKnotGeometry(
        p.radius || 0.92,
        p.tube || 0.2,
        (p.tubularSegments || 140) + extraDetail * 24,
        p.radialSegments || 16,
        p.p || 2,
        p.q || 3
      );
    case 'parametricCurve': {
      const curveType = p.curve || 'figure8';
      return makeTubeFromFn((t) => {
        const a = t * Math.PI * 2;
        if (curveType === 'figure8') {
          return new THREE.Vector3(
            (2 + Math.cos(2 * a)) * Math.cos(3 * a) * 0.42,
            (2 + Math.cos(2 * a)) * Math.sin(3 * a) * 0.42,
            Math.sin(4 * a) * 0.55
          );
        }
        if (curveType === 'granny') {
          return new THREE.Vector3(
            (Math.sin(a) + 2 * Math.sin(2 * a)) * 0.42,
            (Math.cos(a) - 2 * Math.cos(2 * a)) * 0.42,
            -Math.sin(3 * a) * 0.65
          );
        }
        return new THREE.Vector3(
          (Math.cos(a) + 2 * Math.cos(2 * a)) * 0.4,
          (Math.sin(a) - 2 * Math.sin(2 * a)) * 0.4,
          Math.sin(5 * a) * 0.45
        );
      }, p.segments || 140, p.tube || 0.2, true);
    }
    case 'lissajousKnot':
      return makeTubeFromFn((t) => {
        const a = t * Math.PI * 2;
        return new THREE.Vector3(
          Math.cos((p.nx || 2) * a) * 1.1,
          Math.sin((p.ny || 3) * a + 0.5) * 1.1,
          Math.sin((p.nz || 5) * a + 1.0) * 1.1
        );
      }, p.segments || 180, p.tube || 0.14, true);
    case 'borromean': {
      const geos = [];
      for (let i = 0; i < 3; i++) {
        const t = new THREE.TorusGeometry(p.radius || 1.15, p.tube || 0.14, 16, p.segments || 64);
        t.scale(1.2, 0.72, 1);
        if (i === 1) t.rotateX(Math.PI / 2);
        if (i === 2) {
          t.rotateY(Math.PI / 2);
          t.rotateZ(Math.PI / 2);
        }
        geos.push(t);
      }
      return mergeGeometriesSimple(geos);
    }
    case 'parametricSurface':
      return buildParametricSurface(p);
    case 'superellipsoid':
      return buildSuperellipsoid(p);
    case 'supershape3d':
      return buildSupershape3D(p);
    case 'oloid':
    case 'sphericon': {
      const g1 = new THREE.CylinderGeometry(p.radius || 1.0, p.radius || 1.0, 0.35, p.seg || 36);
      const g2 = g1.clone();
      g2.rotateX(Math.PI / 2);
      g2.translate(0, 0.45, 0);
      return mergeGeometriesSimple([g1, g2]);
    }
    case 'dome':
      return new THREE.SphereGeometry(p.radius || 1.45, 24 + extraDetail * 8, 16, 0, Math.PI * 2, 0, Math.PI * (p.arc || 0.5));
    case 'crystal': {
      const body = new THREE.CylinderGeometry(p.radius || 0.65, p.radius || 0.65, p.height || 1.8, p.sides || 6);
      const top = new THREE.ConeGeometry(p.radius || 0.65, p.tip || 0.6, p.sides || 6);
      top.translate(0, (p.height || 1.8) / 2 + (p.tip || 0.6) / 2, 0);
      const bot = new THREE.ConeGeometry(p.radius || 0.65, p.tip || 0.6, p.sides || 6);
      bot.rotateX(Math.PI);
      bot.translate(0, -(p.height || 1.8) / 2 - (p.tip || 0.6) / 2, 0);
      return mergeGeometriesSimple([body, top, bot]);
    }
    case 'crystalCluster': {
      const geos = [];
      const count = p.count || 7;
      for (let i = 0; i < count; i++) {
        const h = 1.2 + (i % 3) * 0.45;
        const c = new THREE.ConeGeometry(0.28, h, p.sides || 6);
        const a = (i / count) * Math.PI * 2;
        c.rotateZ((i === 0 ? 0 : 0.45) * Math.cos(a));
        c.rotateX((i === 0 ? 0 : 0.45) * Math.sin(a));
        c.translate(Math.cos(a) * (i === 0 ? 0 : 0.4), 0, Math.sin(a) * (i === 0 ? 0 : 0.4));
        geos.push(c);
      }
      return mergeGeometriesSimple(geos);
    }
    case 'bipyramid':
    case 'trapezohedron': {
      const top = new THREE.ConeGeometry(p.radius || 1.15, p.height || 1.4, p.sides || 5);
      top.translate(0, (p.height || 1.4) / 2, 0);
      const bot = new THREE.ConeGeometry(p.radius || 1.15, p.height || 1.4, p.sides || 5);
      bot.rotateX(Math.PI);
      if (geometryType === 'trapezohedron') bot.rotateY(Math.PI / (p.sides || 5));
      bot.translate(0, -(p.height || 1.4) / 2, 0);
      return mergeGeometriesSimple([top, bot]);
    }
    case 'antiprism': {
      const g = new THREE.CylinderGeometry(p.radius || 1.15, p.radius || 1.15, p.height || 1.35, p.sides || 5, 1);
      return twistGeometry(g, Math.PI / ((p.sides || 5) * (p.height || 1.35)), 0);
    }
    case 'twistedBox': {
      const g = new THREE.BoxGeometry(p.width || 1.2, p.height || 2.3, p.depth || 1.2, 4, p.segY || 28, 4);
      return twistGeometry(g, p.twist || 1.8, p.taper || 0);
    }
    case 'twistedCylinder': {
      const g = new THREE.CylinderGeometry(
        p.radiusTop ?? p.radius ?? 0.9,
        p.radiusBot ?? p.radius ?? 0.9,
        p.height || 2.3,
        p.sides || 6,
        p.segY || 32
      );
      return twistGeometry(g, p.twist || 2.0, 0);
    }
    case 'twistedStar': {
      const shape = new THREE.Shape();
      const pts = p.points || 5;
      for (let i = 0; i < pts * 2; i++) {
        const r = i % 2 === 0 ? p.outerR || 1.1 : p.innerR || 0.5;
        const a = (i / (pts * 2)) * Math.PI * 2;
        if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      shape.closePath();
      const g = new THREE.ExtrudeGeometry(shape, { depth: p.height || 2.2, steps: p.segY || 28, bevelEnabled: false });
      g.center();
      g.rotateX(Math.PI / 2);
      return twistGeometry(g, p.twist || 1.8, 0);
    }
    case 'helixRibbon':
    case 'corkscrew':
      return makeTubeFromFn((t) => {
        const a = t * Math.PI * 2 * (p.turns || 3.5);
        const r = (p.radius || 0.95) * (1 - (p.taper || 0) * t);
        return new THREE.Vector3(r * Math.cos(a), (t - 0.5) * (p.height || 2.2), r * Math.sin(a));
      }, p.seg || 120, p.tube || 0.14, false);
    case 'dnaHelix': {
      const geos = [];
      for (let s = 0; s < 2; s++) {
        geos.push(
          makeTubeFromFn((t) => {
            const a = t * Math.PI * 2 * (p.turns || 2.5) + s * Math.PI;
            return new THREE.Vector3((p.radius || 0.78) * Math.cos(a), (t - 0.5) * (p.height || 2.4), (p.radius || 0.78) * Math.sin(a));
          }, 96, 0.08, false)
        );
      }
      const rungs = p.rungs || 14;
      for (let i = 1; i < rungs; i++) {
        const t = i / rungs;
        const a = t * Math.PI * 2 * (p.turns || 2.5);
        const y = (t - 0.5) * (p.height || 2.4);
        const cyl = new THREE.CylinderGeometry(0.04, 0.04, (p.radius || 0.78) * 2, 8);
        cyl.rotateZ(Math.PI / 2);
        cyl.rotateY(-a);
        cyl.translate(0, y, 0);
        geos.push(cyl);
      }
      return mergeGeometriesSimple(geos);
    }
    case 'multiHelix': {
      const geos = [];
      const strands = p.strands || 3;
      for (let s = 0; s < strands; s++) {
        geos.push(
          makeTubeFromFn((t) => {
            const a = t * Math.PI * 2 * (p.turns || 2.2) + (s * Math.PI * 2) / strands;
            return new THREE.Vector3((p.radius || 0.85) * Math.cos(a), (t - 0.5) * (p.height || 2.3), (p.radius || 0.85) * Math.sin(a));
          }, 100, p.tube || 0.1, false)
        );
      }
      return mergeGeometriesSimple(geos);
    }
    case 'pinchedBox': {
      const g = new THREE.BoxGeometry(p.width || 1.4, p.height || 2.2, p.depth || 1.4, 4, p.segY || 28, 4);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const f = 1 - (p.pinch || 0.55) * Math.cos((y / (p.height || 2.2)) * Math.PI);
        pos.setX(i, pos.getX(i) * f);
        pos.setZ(i, pos.getZ(i) * f);
      }
      pos.needsUpdate = true;
      g.computeVertexNormals();
      return g;
    }
    case 'shearedBox': {
      const g = new THREE.BoxGeometry(p.width || 1.4, p.height || 1.6, p.depth || 1.4, 4, 4, 4);
      const m = new THREE.Matrix4().makeShear(p.shearX || 0.55, 0, 0, 0, p.shearZ || 0.35, 0);
      g.applyMatrix4(m);
      return g;
    }
    case 'flutedColumn':
    case 'ribbedColumn': {
      const g = new THREE.CylinderGeometry(p.radius || 0.85, p.radius || 0.85, p.height || 2.3, 48, 24);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const a = Math.atan2(z, x);
        const mod =
          geometryType === 'flutedColumn'
            ? 1 - (p.depth || 0.12) * Math.abs(Math.sin(a * (p.flutes || 16) * 0.5))
            : 1 + (p.depth || 0.15) * Math.sin(y * (p.ribs || 12) * 1.6);
        pos.setX(i, x * mod);
        pos.setZ(i, z * mod);
      }
      pos.needsUpdate = true;
      g.computeVertexNormals();
      return g;
    }
    case 'origamiPrism':
      return twistGeometry(new THREE.CylinderGeometry(p.radius || 1, p.radius || 1, p.height || 2.2, p.sides || 6, 12), 0.9, 0);
    case 'mobiusPrism':
      return makeTubeFromFn((t) => {
        const a = t * Math.PI * 2;
        return new THREE.Vector3((p.radius || 1.1) * Math.cos(a), 0.25 * Math.sin(a * 2), (p.radius || 1.1) * Math.sin(a));
      }, p.seg || 96, p.tube || 0.3, true);
    case 'latheProfile':
      return buildLathe(p.profile || 'hyperboloid', (p.seg || 36) + extraDetail * 8, p.scale || 1);
    case 'gearRing': {
      const geos = [];
      const teeth = p.teeth || 16;
      const r = p.radius || 1.15;
      geos.push(new THREE.TorusGeometry(r * 0.85, (p.height || 0.4) * 0.45, 12, 48).rotateX(Math.PI / 2));
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2;
        const b = new THREE.BoxGeometry(0.18, p.height || 0.42, 0.24);
        b.rotateY(-a);
        b.translate(r * Math.cos(a), 0, r * Math.sin(a));
        geos.push(b);
      }
      return mergeGeometriesSimple(geos);
    }
    case 'wavePlane':
      return buildWavePlane(p);
    case 'waveDisc':
      return buildWaveDisc(p);
    case 'sphericalHarmonic':
      return buildSphericalHarmonic(p);
    case 'waveCylinder': {
      const g = new THREE.CylinderGeometry(p.radius || 0.9, p.radius || 0.9, p.height || 2.2, p.segR || 36, p.segH || 32, true);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const r = Math.hypot(x, z) || 1;
        const mod = 1 + (p.amp || 0.2) * Math.sin(y * (p.freq || 4));
        pos.setX(i, (x / r) * (p.radius || 0.9) * mod);
        pos.setZ(i, (z / r) * (p.radius || 0.9) * mod);
      }
      pos.needsUpdate = true;
      g.computeVertexNormals();
      return g;
    }
    case 'waveTorus': {
      const g = new THREE.TorusGeometry(p.radius || 1.1, p.tube || 0.38, 24, 72);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const a = Math.atan2(y, x);
        const mod = 1 + (p.amp || 0.14) * Math.sin(a * (p.freq || 6));
        pos.setXYZ(i, x * mod, y * mod, z * mod);
      }
      pos.needsUpdate = true;
      g.computeVertexNormals();
      return g;
    }
    case 'dipoleField': {
      const geos = [];
      const loops = p.loops || 10;
      for (let i = 0; i < loops; i++) {
        const rot = (i / loops) * Math.PI * 2;
        const t = new THREE.TorusGeometry(0.65, 0.025, 8, 48);
        t.scale(0.85, 1.45, 1);
        t.translate(0.55, 0, 0);
        t.rotateY(rot);
        geos.push(t);
      }
      return mergeGeometriesSimple(geos);
    }
    case 'boxCluster': {
      const geos = [];
      const s = p.size || 1.8;
      for (let i = 0; i < 6; i++) {
        const b = new THREE.BoxGeometry(s * (0.4 + (i % 3) * 0.2), s * 0.26, s * (0.4 + ((i + 1) % 3) * 0.2));
        b.translate((i % 2 === 0 ? 1 : -1) * 0.22, (i - 2.5) * 0.34, ((i % 3) - 1) * 0.18);
        geos.push(b);
      }
      return mergeGeometriesSimple(geos);
    }
    case 'exoCube': {
      const s = p.size || 1.75;
      const f = p.frame || 0.16;
      const geos = [];
      const h = s / 2;
      const bar = (x, y, z, rx, ry, rz) => {
        const b = new THREE.BoxGeometry(f, s, f);
        b.rotateX(rx);
        b.rotateY(ry);
        b.rotateZ(rz);
        b.translate(x, y, z);
        geos.push(b);
      };
      for (const sx of [-h, h]) for (const sz of [-h, h]) bar(sx, 0, sz, 0, 0, 0);
      for (const sy of [-h, h]) for (const sz of [-h, h]) bar(0, sy, sz, 0, 0, Math.PI / 2);
      for (const sx of [-h, h]) for (const sy of [-h, h]) bar(sx, sy, 0, Math.PI / 2, 0, 0);
      return mergeGeometriesSimple(geos);
    }
    case 'louverRing':
    case 'irisAperture': {
      const geos = [];
      const n = p.blades || 16;
      const r = p.radius || 1.2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const b = new THREE.BoxGeometry(0.12, p.height || 0.9, 0.42);
        b.rotateY(0.55);
        b.rotateY(-a);
        b.translate(r * Math.cos(a), 0, r * Math.sin(a));
        geos.push(b);
      }
      return mergeGeometriesSimple(geos);
    }
    case 'pendulumArray': {
      const geos = [];
      const n = p.count || 12;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1) - 0.5;
        const y = Math.sin(t * Math.PI * 2) * 0.45;
        const s = new THREE.SphereGeometry(0.11, 14, 14);
        s.translate(t * (p.span || 2.2), y, Math.cos(t * Math.PI * 2) * 0.25);
        geos.push(s);
      }
      return mergeGeometriesSimple(geos);
    }
    case 'segmentedHalo': {
      const geos = [];
      const rings = p.rings || 3;
      const segs = p.segments || 12;
      for (let r = 0; r < rings; r++) {
        const rad = (p.radius || 1.3) * (1 - r * 0.22);
        for (let i = 0; i < segs; i += 2) {
          const a = (i / segs) * Math.PI * 2;
          const arc = new THREE.TorusGeometry(rad, 0.045, 10, 10, Math.PI / segs * 1.4);
          arc.rotateZ(a);
          arc.rotateX(r * 0.45);
          geos.push(arc);
        }
      }
      return mergeGeometriesSimple(geos);
    }
    case 'sierpinskiOcta':
    case 'cantorCube':
    case 'vicsek':
    case 'jerusalemCube':
    case 'sphereCluster':
    case 'fractalTree':
    case 'origamiVault':
    case 'pyramidTruss': {
      if (geometryType === 'sphereCluster') {
        const geos = [];
        const cnt = p.count || 14;
        for (let i = 0; i < cnt; i++) {
          const a = i * 2.39996;
          const y = 1 - (i / (cnt - 1)) * 2;
          const r = Math.sqrt(1 - y * y) * 0.85;
          const s = new THREE.SphereGeometry(0.28 + (i % 3) * 0.08, 16, 16);
          s.translate(Math.cos(a) * r, y * 0.85, Math.sin(a) * r);
          geos.push(s);
        }
        return mergeGeometriesSimple(geos);
      }
      if (geometryType === 'fractalTree') {
        const geos = [];
        const branch = (origin, dir, len, r, depth) => {
          const end = origin.clone().addScaledVector(dir, len);
          const cyl = new THREE.CylinderGeometry(r * 0.65, r, len, 8);
          const mid = origin.clone().add(end).multiplyScalar(0.5);
          cyl.applyMatrix4(new THREE.Matrix4().compose(mid, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()), new THREE.Vector3(1, 1, 1)));
          geos.push(cyl);
          if (depth > 0) {
            for (let k = 0; k < 3; k++) {
              const a = (k / 3) * Math.PI * 2;
              const nd = dir.clone().add(new THREE.Vector3(Math.cos(a) * 0.55, 0.25, Math.sin(a) * 0.55)).normalize();
              branch(end, nd, len * 0.68, r * 0.65, depth - 1);
            }
          }
        };
        branch(new THREE.Vector3(0, -1.1, 0), new THREE.Vector3(0, 1, 0), 0.9, 0.09, 3);
        return mergeGeometriesSimple(geos);
      }
      return buildLatticeOrKinetic('spaceTruss', { cells: 2, size: 1.75, octa: geometryType === 'sierpinskiOcta' || geometryType === 'pyramidTruss' });
    }
    default:
      return buildLatticeOrKinetic(geometryType, p);
  }
}

export function applyNoiseDeformation(geo, noiseIntensity = 0, noiseFrequency = 2.0, phase = 0) {
  if (!noiseIntensity || noiseIntensity <= 0) return geo;
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n =
      Math.sin(v.x * noiseFrequency + phase) *
      Math.cos(v.y * noiseFrequency + phase * 0.8) *
      Math.sin(v.z * noiseFrequency + phase * 0.6);
    const disp = 1 + n * noiseIntensity;
    pos.setXYZ(i, v.x * disp, v.y * disp, v.z * disp);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function computeGeometryStats(geo) {
  const pos = geo.attributes?.position;
  const idx = geo.index;
  const vertexCount = pos ? pos.count : 0;
  const faceCount = idx ? Math.round(idx.count / 3) : Math.round(vertexCount / 3);
  const edgeCount = Math.round(faceCount * 1.5);
  return { vertexCount, edgeCount, faceCount };
}

export function buildConfiguredMeshGroup(shape, config) {
  const group = new THREE.Group();
  const mergedParams = { ...(shape.params || {}), ...(config.geometryParams || {}) };
  const rawGeo = createRawGeometry(shape.geometryType, mergedParams, config.detailBoost || 0);

  if (mergedParams.noiseIntensity > 0) {
    applyNoiseDeformation(rawGeo, mergedParams.noiseIntensity, mergedParams.noiseFrequency || 2.0, 0);
  }

  const renderMode = config.renderMode || shape.defaultRenderMode || 'solid';
  const primaryColor = config.primaryColor || shape.defaultColors?.primary || '#C5F36A';
  const wireColor = config.wireframeColor || shape.defaultColors?.wireframe || '#F4F5F6';
  const emissiveColor = config.emissiveColor || shape.defaultColors?.emissive || '#10B981';

  if (renderMode === 'solid' || renderMode === 'hybrid') {
    const mat = new THREE.MeshStandardMaterial({
      color: primaryColor,
      emissive: emissiveColor,
      emissiveIntensity: config.emissiveIntensity ?? 0.18,
      metalness: config.metalness ?? 0.35,
      roughness: config.roughness ?? 0.28,
      flatShading: config.flatShading ?? true,
      transparent: (config.opacity ?? 1) < 1,
      opacity: config.opacity ?? 1,
      side: THREE.DoubleSide,
    });
    const solidMesh = new THREE.Mesh(rawGeo, mat);
    solidMesh.castShadow = Boolean(config.shadows);
    solidMesh.receiveShadow = Boolean(config.shadows);
    group.add(solidMesh);
  }

  if (renderMode === 'wireframe' || renderMode === 'hybrid') {
    const wireMat = new THREE.MeshBasicMaterial({
      color: wireColor,
      wireframe: true,
      transparent: true,
      opacity: renderMode === 'hybrid' ? (config.wireOpacity ?? 0.55) : (config.opacity ?? 0.92),
    });
    const wireMesh = new THREE.Mesh(rawGeo, wireMat);
    if (renderMode === 'hybrid') wireMesh.scale.setScalar(1.003);
    group.add(wireMesh);
  }

  if (config.showVertices) {
    const ptsMat = new THREE.PointsMaterial({
      color: wireColor,
      size: 0.045,
      transparent: true,
      opacity: 0.85,
    });
    const points = new THREE.Points(rawGeo, ptsMat);
    group.add(points);
  }

  const stats = computeGeometryStats(rawGeo);
  return { group, geometry: rawGeo, stats };
}
