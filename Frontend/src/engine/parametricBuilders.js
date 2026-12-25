import * as THREE from 'three';

function makeParametricBuffer(fn, uSeg = 40, vSeg = 40) {
  const geo = new THREE.BufferGeometry();
  const vertices = [];
  const indices = [];

  for (let i = 0; i <= uSeg; i++) {
    const u = i / uSeg;
    for (let j = 0; j <= vSeg; j++) {
      const v = j / vSeg;
      const p = fn(u, v);
      const x = Number.isFinite(p.x) ? p.x : 0;
      const y = Number.isFinite(p.y) ? p.y : 0;
      const z = Number.isFinite(p.z) ? p.z : 0;
      vertices.push(x, y, z);
    }
  }

  for (let i = 0; i < uSeg; i++) {
    for (let j = 0; j < vSeg; j++) {
      const a = i * (vSeg + 1) + j;
      const b = (i + 1) * (vSeg + 1) + j;
      const c = (i + 1) * (vSeg + 1) + (j + 1);
      const d = i * (vSeg + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildParametricSurface(params) {
  const { surface = 'mobius', uSeg = 48, vSeg = 28, scale = 1 } = params;
  const s = scale;

  const fnMap = {
    mobius: (u, v) => {
      const a = u * Math.PI * 2;
      const w = (v - 0.5) * 0.75;
      const r = 1 + (w / 2) * Math.cos(a / 2);
      return new THREE.Vector3(r * Math.cos(a) * s, (w / 2) * Math.sin(a / 2) * s * 1.4, r * Math.sin(a) * s);
    },
    mobiusDouble: (u, v) => {
      const a = u * Math.PI * 2;
      const w = (v - 0.5) * 0.8;
      const r = 1 + (w / 2) * Math.cos(a);
      return new THREE.Vector3(r * Math.cos(a) * s, (w / 2) * Math.sin(a) * s * 1.5, r * Math.sin(a) * s);
    },
    klein: (u, v) => {
      const a = u * Math.PI * 2;
      const b = v * Math.PI * 2;
      const r = 4 * (1 - Math.cos(a) / 2);
      let x, y;
      if (a < Math.PI) {
        x = 6 * Math.cos(a) * (1 + Math.sin(a)) + r * Math.cos(a) * Math.cos(b);
        y = 16 * Math.sin(a) + r * Math.sin(a) * Math.cos(b);
      } else {
        x = 6 * Math.cos(a) * (1 + Math.sin(a)) + r * Math.cos(b + Math.PI);
        y = 16 * Math.sin(a);
      }
      const z = r * Math.sin(b);
      return new THREE.Vector3(x * s * 0.22, (y - 4) * s * 0.22, z * s * 0.22);
    },
    klein8: (u, v) => {
      const a = u * Math.PI * 2;
      const b = v * Math.PI * 2;
      const r = 2.2;
      const t = r + Math.cos(a / 2) * Math.sin(b) - Math.sin(a / 2) * Math.sin(2 * b);
      return new THREE.Vector3(
        t * Math.cos(a) * s,
        (Math.sin(a / 2) * Math.sin(b) + Math.cos(a / 2) * Math.sin(2 * b)) * s * 1.3,
        t * Math.sin(a) * s
      );
    },
    enneper: (u, v) => {
      const x0 = (u - 0.5) * 3.2;
      const y0 = (v - 0.5) * 3.2;
      const x = x0 - (x0 * x0 * x0) / 3 + x0 * y0 * y0;
      const y = y0 - (y0 * y0 * y0) / 3 + y0 * x0 * x0;
      const z = x0 * x0 - y0 * y0;
      return new THREE.Vector3(x * s, z * s * 0.7, y * s);
    },
    catenoid: (u, v) => {
      const a = u * Math.PI * 2;
      const b = (v - 0.5) * 2.4;
      const ch = Math.cosh(b);
      return new THREE.Vector3(ch * Math.cos(a) * s, b * s * 1.1, ch * Math.sin(a) * s);
    },
    helicoid: (u, v) => {
      const a = (u - 0.5) * 4 * Math.PI;
      const b = (v - 0.5) * 2.6;
      return new THREE.Vector3(b * Math.cos(a) * s, a * 0.25 * s, b * Math.sin(a) * s);
    },
    boys: (u, v) => {
      const a = u * Math.PI;
      const b = v * Math.PI;
      const sq2 = Math.SQRT2;
      const denom = 2 - sq2 * Math.sin(3 * a) * Math.sin(2 * b) || 1;
      const x = (sq2 * Math.cos(b) * Math.cos(b) * Math.cos(2 * a) + Math.cos(a) * Math.sin(2 * b)) / denom;
      const y = (sq2 * Math.cos(b) * Math.cos(b) * Math.sin(2 * a) - Math.sin(a) * Math.sin(2 * b)) / denom;
      const z = (3 * Math.cos(b) * Math.cos(b)) / denom - 1.0;
      return new THREE.Vector3(x * s, z * s, y * s);
    },
    roman: (u, v) => {
      const a = u * Math.PI;
      const b = v * Math.PI;
      const x = Math.sin(2 * a) * Math.cos(b) * Math.cos(b) * 0.5;
      const y = Math.sin(a) * Math.sin(2 * b) * 0.5;
      const z = Math.cos(a) * Math.sin(2 * b) * 0.5;
      return new THREE.Vector3(x * s, y * s, z * s);
    },
    dini: (u, v) => {
      const a = u * Math.PI * 4;
      const b = 0.15 + v * 1.3;
      const x = Math.cos(a) * Math.sin(b);
      const z = Math.sin(a) * Math.sin(b);
      const y = Math.cos(b) + Math.log(Math.tan(b / 2)) + 0.22 * a;
      return new THREE.Vector3(x * s * 1.4, (y - 1) * s * 0.55, z * s * 1.4);
    },
    saddle: (u, v) => {
      const x = (u - 0.5) * 2.2;
      const z = (v - 0.5) * 2.2;
      const y = (x * x - z * z) * 0.65;
      return new THREE.Vector3(x * s, y * s, z * s);
    },
    monkeySaddle: (u, v) => {
      const x = (u - 0.5) * 2.2;
      const z = (v - 0.5) * 2.2;
      const y = (x * x * x - 3 * x * z * z) * 0.45;
      return new THREE.Vector3(x * s, y * s, z * s);
    },
    fourSaddle: (u, v) => {
      const x = (u - 0.5) * 2.2;
      const z = (v - 0.5) * 2.2;
      const y = (Math.pow(x, 4) - 6 * x * x * z * z + Math.pow(z, 4)) * 0.3;
      return new THREE.Vector3(x * s, y * s, z * s);
    },
    bour: (u, v) => {
      const r = 0.1 + u * 1.1;
      const t = v * Math.PI * 2;
      const x = r * Math.cos(t) - 0.5 * r * r * Math.cos(2 * t);
      const z = -r * Math.sin(t) - 0.5 * r * r * Math.sin(2 * t);
      const y = (4 / 3) * Math.pow(r, 1.5) * Math.cos(1.5 * t);
      return new THREE.Vector3(x * s, y * s, z * s);
    },
    henneberg: (u, v) => {
      const a = (u - 0.5) * 1.4;
      const b = v * Math.PI * 2;
      const x = 2 * Math.sinh(a) * Math.cos(b) - (2 / 3) * Math.sinh(3 * a) * Math.cos(3 * b);
      const z = 2 * Math.sinh(a) * Math.sin(b) + (2 / 3) * Math.sinh(3 * a) * Math.sin(3 * b);
      const y = 2 * Math.cosh(2 * a) * Math.cos(2 * b) - 2;
      return new THREE.Vector3(x * s, y * s * 0.6, z * s);
    },
    catalan: (u, v) => {
      const a = (u - 0.5) * 4 * Math.PI;
      const b = (v - 0.5) * 1.8;
      const x = a - Math.sin(a) * Math.cosh(b);
      const z = 1 - Math.cos(a) * Math.cosh(b);
      const y = 4 * Math.sin(a / 2) * Math.sinh(b / 2);
      return new THREE.Vector3(x * s * 0.5, y * s * 0.6, (z - 1) * s * 0.5);
    },
    scherk: (u, v) => {
      const x = (u - 0.5) * 2.4;
      const z = (v - 0.5) * 2.4;
      const ratio = Math.max(0.08, Math.cos(x) / Math.max(0.15, Math.abs(Math.cos(z))));
      const y = Math.max(-1.8, Math.min(1.8, Math.log(ratio)));
      return new THREE.Vector3(x * s, y * s * 0.7, z * s);
    },
    costa: (u, v) => {
      const a = (u - 0.5) * 2.6;
      const b = v * Math.PI * 2;
      const r = 0.65 + 0.45 * Math.cosh(a);
      const y = a * 0.9 + 0.28 * Math.sin(2 * b) * Math.cos(a);
      return new THREE.Vector3(r * Math.cos(b) * s, y * s, r * Math.sin(b) * s);
    },
    rose3d: (u, v) => {
      const phi = u * Math.PI * 2;
      const theta = v * Math.PI;
      const r = 0.8 + 0.45 * Math.sin(5 * phi) * Math.sin(theta);
      return new THREE.Vector3(
        r * Math.sin(theta) * Math.cos(phi) * s,
        r * Math.cos(theta) * s,
        r * Math.sin(theta) * Math.sin(phi) * s
      );
    },
  };

  return makeParametricBuffer(fnMap[surface] || fnMap.mobius, uSeg, vSeg);
}

export function buildSuperellipsoid({ e1 = 1, e2 = 1, scale = 1.2, seg = 36 }) {
  const sgnPow = (val, exp) => Math.sign(val) * Math.pow(Math.abs(val), exp);
  return makeParametricBuffer((u, v) => {
    const phi = (u - 0.5) * Math.PI;
    const theta = (v - 0.5) * Math.PI * 2;
    const x = sgnPow(Math.cos(phi), e1) * sgnPow(Math.cos(theta), e2);
    const y = sgnPow(Math.sin(phi), e1);
    const z = sgnPow(Math.cos(phi), e1) * sgnPow(Math.sin(theta), e2);
    return new THREE.Vector3(x * scale, y * scale, z * scale);
  }, seg, seg);
}

export function buildSupershape3D({ m = 5, n1 = 0.3, n2 = 1.7, n3 = 1.7, seg = 44 }) {
  const sf = (angle) => {
    const t1 = Math.pow(Math.abs(Math.cos((m * angle) / 4)), n2);
    const t2 = Math.pow(Math.abs(Math.sin((m * angle) / 4)), n3);
    const r = Math.pow(t1 + t2, -1 / n1);
    return Number.isFinite(r) ? Math.min(2.2, r) : 1;
  };
  return makeParametricBuffer((u, v) => {
    const theta = (u - 0.5) * Math.PI * 2;
    const phi = (v - 0.5) * Math.PI;
    const r1 = sf(theta);
    const r2 = sf(phi);
    return new THREE.Vector3(
      r1 * Math.cos(theta) * r2 * Math.cos(phi) * 0.9,
      r2 * Math.sin(phi) * 0.9,
      r1 * Math.sin(theta) * r2 * Math.cos(phi) * 0.9
    );
  }, seg, seg);
}

export function buildWavePlane({ width = 2.4, depth = 2.4, seg = 32, amp = 0.35, freq = 3, dual = false, mode = 'sine', arch = false }) {
  return makeParametricBuffer((u, v) => {
    const x = (u - 0.5) * width;
    const z = (v - 0.5) * depth;
    const r = Math.sqrt(x * x + z * z);
    let y = 0;
    if (arch) {
      y = (1 - (x / (width * 0.5)) ** 2) * amp + Math.sin(z * freq) * 0.12;
    } else if (mode === 'gaussian') {
      y = amp * Math.exp(-r * r * 1.6) - amp * 0.35;
    } else if (mode === 'chebyshev') {
      y = amp * Math.cos(freq * Math.acos(Math.max(-1, Math.min(1, x / (width * 0.5))))) * Math.cos(z * 2);
    } else if (mode === 'saddleWave') {
      y = (x * x - z * z) * 0.32 + Math.sin(r * 4) * 0.15;
    } else if (mode === 'sawtooth') {
      y = amp * ((x * freq) % 1 - 0.5) * Math.cos(z * 1.5);
    } else if (mode === 'cellular') {
      y = amp * Math.sin(x * freq) * Math.cos(z * freq);
    } else if (dual) {
      const r1 = Math.hypot(x - 0.55, z);
      const r2 = Math.hypot(x + 0.55, z);
      y = amp * 0.5 * (Math.sin(r1 * freq) + Math.sin(r2 * freq));
    } else {
      y = amp * Math.sin(r * freq) * Math.exp(-r * 0.25);
    }
    return new THREE.Vector3(x, y, z);
  }, seg, seg);
}

export function buildWaveDisc({ radius = 1.45, segR = 28, segT = 48, amp = 0.28, freq = 5, spiral = 0, mode = 'ripple' }) {
  return makeParametricBuffer((u, v) => {
    const r = u * radius;
    const t = v * Math.PI * 2;
    let y = 0;
    if (mode === 'gravityWell') {
      y = -amp / (r + 0.35) + amp * 0.45;
    } else if (spiral > 0) {
      y = amp * Math.sin(spiral * t + r * 4.5) * (0.4 + 0.6 * u);
    } else {
      y = amp * Math.cos(r * freq) * (1 - 0.25 * u);
    }
    return new THREE.Vector3(r * Math.cos(t), y, r * Math.sin(t));
  }, segR, segT);
}

export function buildSphericalHarmonic({ m1 = 3, m2 = 2, radius = 1.15, seg = 42 }) {
  return makeParametricBuffer((u, v) => {
    const phi = u * Math.PI * 2;
    const theta = v * Math.PI;
    const r = radius * (0.72 + 0.38 * Math.abs(Math.sin(m1 * theta) * Math.cos(m2 * phi)));
    return new THREE.Vector3(
      r * Math.sin(theta) * Math.cos(phi),
      r * Math.cos(theta),
      r * Math.sin(theta) * Math.sin(phi)
    );
  }, seg, seg);
}
