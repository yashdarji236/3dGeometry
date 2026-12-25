import * as THREE from 'three';
import { buildConfiguredMeshGroup, computeGeometryStats } from './geometryFactory';

function makeStdMaterial(config, colorOverride = null, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color: colorOverride || config.primaryColor || '#C5F36A',
    emissive: config.emissiveColor || '#10B981',
    emissiveIntensity: config.emissiveIntensity ?? 0.18,
    metalness: config.metalness ?? 0.45,
    roughness: config.roughness ?? 0.24,
    flatShading: config.flatShading ?? false,
    wireframe: config.renderMode === 'wireframe',
    transparent: (config.opacity ?? 1) < 1,
    opacity: config.opacity ?? 1,
    side: THREE.DoubleSide,
    ...extra,
  });
}

function computeGroupStats(group) {
  let vertexCount = 0;
  let faceCount = 0;
  let drawCalls = 0;
  group.traverse((obj) => {
    if (obj.isMesh || obj.isPoints) {
      drawCalls += 1;
      const count = obj.isInstancedMesh ? obj.count : 1;
      const s = computeGeometryStats(obj.geometry);
      vertexCount += s.vertexCount * count;
      faceCount += s.faceCount * count;
    }
  });
  return { vertexCount, edgeCount: Math.round(faceCount * 1.5), faceCount, drawCalls };
}

export function buildExperienceScene(shape, config) {
  const params = { ...(shape.params || {}), ...(config.geometryParams || {}) };
  const type = shape.geometryType;
  const group = new THREE.Group();
  let updateFn = null;

  // 1. Helios Constellation Reactor (Instanced Shards + Core + Gimbal Rings)
  if (type === 'instancedShards') {
    const count = Math.min(1600, Math.max(50, Math.round(params.shardCount || 900)));
    const orbitR = params.orbitRadius || 2.3;
    const coreR = params.coreRadius || 0.48;

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(coreR, 32, 32),
      makeStdMaterial(config, '#E2E8F0', { metalness: 0.85, roughness: 0.12 })
    );
    core.name = 'Reactor Core';
    group.add(core);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(coreR * 2.2, 0.035, 16, 80),
      makeStdMaterial(config, config.primaryColor, { emissiveIntensity: 0.6 })
    );
    ring1.rotation.set(0.7, 0.3, 0);
    ring1.name = 'Primary Gimbal Ring';

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(coreR * 1.65, 0.025, 16, 64),
      makeStdMaterial(config, '#67E8F9', { emissive: '#06B6D4', emissiveIntensity: 0.5 })
    );
    ring2.rotation.set(-0.6, 0.8, 0.2);
    ring2.name = 'Inner Gimbal Ring';
    group.add(ring1, ring2);

    const shardGeo = new THREE.ConeGeometry(0.045, 0.22, 4);
    const shardMat = makeStdMaterial(config, '#38BDF8', { emissive: '#0284C7', emissiveIntensity: 0.55 });
    const instanced = new THREE.InstancedMesh(shardGeo, shardMat, count);
    instanced.name = 'Instanced Shards';

    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = orbitR * (0.65 + (i % 7) * 0.09);
      dummy.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) * 0.72, r * Math.sin(phi) * Math.sin(theta));
      dummy.lookAt(0, 0, 0);
      dummy.rotateX(Math.PI / 2);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    group.add(instanced);

    updateFn = (t) => {
      ring1.rotation.z = t * 0.45;
      ring2.rotation.y = -t * 0.6;
      instanced.rotation.y = t * 0.14;
    };
  }

  // 2. Botanical Particle Sanctuary (Petals + Spline Trails + Firefly Particles)
  else if (type === 'botanicalWorld') {
    const petals = Math.round(params.petalCount || 14);
    const trails = Math.round(params.trailCount || 12);
    const pCount = Math.round(params.particleCount || 260);

    const flowerGroup = new THREE.Group();
    flowerGroup.name = 'Botanical Core';
    const petalGeo = new THREE.ConeGeometry(0.18, 0.85, 6);
    petalGeo.scale(1, 1, 0.35);
    const petalMat = makeStdMaterial(config, '#A7F3D0', { emissive: '#10B981', emissiveIntensity: 0.25, roughness: 0.3 });

    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      const ring = i % 2 === 0 ? 0.55 : 0.9;
      const m = new THREE.Mesh(petalGeo, petalMat);
      m.position.set(Math.cos(a) * 0.25, (i % 2) * 0.12, Math.sin(a) * 0.25);
      m.rotation.set(ring * Math.sin(a), a, -ring * Math.cos(a));
      flowerGroup.add(m);
    }
    group.add(flowerGroup);

    const trailGroup = new THREE.Group();
    trailGroup.name = 'Flowing Spline Trails';
    const trailMat = makeStdMaterial(config, '#E2E8F0', { metalness: 0.85, roughness: 0.15 });
    for (let i = 0; i < trails; i++) {
      const a = (i / trails) * Math.PI * 2;
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const r = 0.7 + k * 0.16;
        const ang = a + k * 0.28;
        pts.push(new THREE.Vector3(Math.cos(ang) * r, Math.sin(k * 0.6 + i) * 0.55, Math.sin(ang) * r));
      }
      const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.018, 6, false);
      trailGroup.add(new THREE.Mesh(tube, trailMat));
    }
    group.add(trailGroup);

    const pGeo = new THREE.BufferGeometry();
    const pArr = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pArr[i * 3] = (Math.random() - 0.5) * 4.2;
      pArr[i * 3 + 1] = (Math.random() - 0.5) * 3.0;
      pArr[i * 3 + 2] = (Math.random() - 0.5) * 4.2;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const ptsMesh = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: '#C5F36A', size: 0.045, transparent: true, opacity: 0.85 })
    );
    ptsMesh.name = 'Firefly Particles';
    group.add(ptsMesh);

    updateFn = (t) => {
      trailGroup.rotation.y = t * 0.15;
      ptsMesh.rotation.y = -t * 0.08;
    };
  }

  // 3. Infinite Orbital Tunnel
  else if (type === 'orbitalTunnel') {
    const count = Math.round(params.ringCount || 20);
    const r = params.tunnelRadius || 1.45;
    const span = params.depthSpan || 9.0;
    const ringGeo = new THREE.TorusGeometry(r, 0.035, 8, 6);
    const ringMat = makeStdMaterial(config);
    const rings = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(ringGeo, ringMat);
      m.position.z = ((i / count) - 0.5) * span;
      m.rotation.z = i * 0.18;
      m.name = `Tunnel Ring ${i + 1}`;
      rings.push(m);
      group.add(m);
    }
    updateFn = (t) => {
      rings.forEach((m, i) => {
        m.position.z = (((i / count + t * 0.18) % 1) - 0.5) * span;
        m.rotation.z += 0.005;
      });
    };
  }

  // 4. Golden Dune Horizon
  else if (type === 'duneEnvironment') {
    const amp = params.amp || 0.65;
    const freq = params.freq || 1.35;
    const vScale = params.vesselScale || 1.0;

    const plane = new THREE.PlaneGeometry(6.5, 6.5, 56, 56);
    plane.rotateX(-Math.PI / 2);
    const pos = plane.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y =
        Math.sin(x * freq) * Math.cos(z * freq * 0.7) * amp +
        Math.sin((x + z) * freq * 0.5) * amp * 0.45 -
        0.95;
      pos.setY(i, y);
    }
    plane.computeVertexNormals();
    const duneMesh = new THREE.Mesh(
      plane,
      makeStdMaterial(config, '#D97706', { emissive: '#92400E', emissiveIntensity: 0.15, roughness: 0.75, metalness: 0.1 })
    );
    duneMesh.name = 'Procedural Dune Terrain';

    const vessel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42 * vScale, 0.42 * vScale, 1.05 * vScale, 24),
      makeStdMaterial(config, '#F4F5F6', { metalness: 0.25, roughness: 0.1, opacity: 0.72, transparent: true })
    );
    vessel.position.y = 0.25;
    vessel.name = 'Floating Hero Vessel';
    group.add(duneMesh, vessel);
  }

  // 5. Toroidal Voxel Swarm (InstancedMesh)
  else if (type === 'voxelTorus') {
    const count = Math.min(2000, Math.max(100, Math.round(params.voxelCount || 1200)));
    const majorR = params.radius || 1.2;
    const twist = params.twist || 2.4;

    const boxGeo = new THREE.BoxGeometry(0.065, 0.065, 0.065);
    const boxMat = new THREE.MeshStandardMaterial({ metalness: 0.65, roughness: 0.25 });
    const instanced = new THREE.InstancedMesh(boxGeo, boxMat, count);
    instanced.name = 'Instanced Voxel Swarm';

    const dummy = new THREE.Object3D();
    const c1 = new THREE.Color(config.primaryColor || '#14B8A6');
    const c2 = new THREE.Color('#EF4444');
    for (let i = 0; i < count; i++) {
      const u = (i / count) * Math.PI * 2 * 12;
      const v = (i / count) * Math.PI * 2;
      const r = 0.36 + 0.12 * Math.sin(u * twist);
      const x = (majorR + r * Math.cos(u)) * Math.cos(v);
      const z = (majorR + r * Math.cos(u)) * Math.sin(v);
      const y = r * Math.sin(u);
      dummy.position.set(x, y, z);
      dummy.rotation.set(u, v, 0);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
      instanced.setColorAt(i, Math.sin(v * 3) > 0.6 ? c2 : c1);
    }
    instanced.instanceColor.needsUpdate = true;
    group.add(instanced);
  }

  // 6. Nested Wave Contours
  else if (type === 'waveContours') {
    const layers = Math.round(params.layers || 7);
    const lobes = Math.round(params.lobes || 5);
    const amp = params.amp || 0.24;
    const mat = makeStdMaterial(config);
    for (let l = 0; l < layers; l++) {
      const rBase = 1.45 - l * 0.16;
      const pts = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const r = rBase + Math.sin(a * lobes + l * 0.5) * amp;
        pts.push(new THREE.Vector3(r * Math.cos(a), (l - layers / 2) * 0.08, r * Math.sin(a)));
      }
      const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 72, 0.045, 8, true);
      const m = new THREE.Mesh(tube, mat);
      m.name = `Contour Ribbon ${l + 1}`;
      group.add(m);
    }
  }

  // 7. Parametric Cellular Vault
  else if (type === 'cellularVault') {
    const ribs = Math.round(params.ribCount || 14);
    const twist = params.twist || 1.1;
    const rad = params.radius || 1.3;
    const mat = makeStdMaterial(config, '#F4F5F6', { roughness: 0.45, metalness: 0.15 });
    for (let i = 0; i < ribs; i++) {
      const a = (i / ribs) * Math.PI * 2;
      const torus = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.045, 10, 48, Math.PI), mat);
      torus.rotation.set(twist * 0.4, a, 0);
      torus.name = `Vault Rib ${i + 1}`;
      group.add(torus);
    }
  }

  // 8. Exploded Chronometer Stage (Multi-Part Hardware Assembly)
  else if (type === 'explodedProduct') {
    const exp = params.explodeFactor ?? 0.85;
    const bezelR = params.bezelRadius || 1.05;
    const metalMat = makeStdMaterial(config, '#E2E8F0', { metalness: 0.9, roughness: 0.15 });
    const darkMat = makeStdMaterial(config, '#181B20', { metalness: 0.6, roughness: 0.28 });
    const accentMat = makeStdMaterial(config, '#C5F36A', { emissiveIntensity: 0.45 });

    const bezel = new THREE.Mesh(new THREE.TorusGeometry(bezelR, 0.11, 20, 64), metalMat);
    bezel.name = 'Bezel Ring';

    const dial = new THREE.Mesh(new THREE.CylinderGeometry(bezelR * 0.88, bezelR * 0.88, 0.08, 48), darkMat);
    dial.rotation.x = Math.PI / 2;
    dial.name = 'Chronometer Dial';

    const core = new THREE.Mesh(new THREE.CylinderGeometry(bezelR * 0.95, bezelR * 0.95, 0.28, 48), metalMat);
    core.rotation.x = Math.PI / 2;
    core.name = 'Movement Case';

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 16), accentMat);
    crown.rotation.z = Math.PI / 2;
    crown.position.x = bezelR + 0.28;
    crown.name = 'Side Crown';

    const strap = new THREE.Mesh(new THREE.TorusGeometry(bezelR * 1.15, 0.18, 8, 32, Math.PI * 1.4), darkMat);
    strap.rotation.set(0, Math.PI / 2, -Math.PI * 0.2);
    strap.name = 'Articulated Strap';

    group.add(bezel, dial, core, crown, strap);

    const setExplode = (factor) => {
      bezel.position.z = factor * 1.25;
      dial.position.z = factor * 0.55;
      core.position.z = 0;
      crown.position.x = bezelR + 0.2 + factor * 0.45;
      strap.position.z = -factor * 0.95;
    };
    setExplode(exp);
    updateFn = (_t, liveConfig) => {
      const f = liveConfig.geometryParams?.explodeFactor ?? exp;
      setExplode(f);
    };
  }

  // 9. Acoustic Earbud Halo
  else if (type === 'acousticStage') {
    const ringCount = Math.round(params.ringCount || 6);
    const pCount = Math.round(params.particleCount || 420);
    const pulseAmp = params.pulseAmp || 0.16;

    const pod = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.36, 0.45, 16, 32),
      makeStdMaterial(config, '#1B1F25', { metalness: 0.7, roughness: 0.2 })
    );
    pod.name = 'Hardware Pod';
    group.add(pod);

    const rings = [];
    for (let i = 0; i < ringCount; i++) {
      const r = 0.75 + i * 0.28;
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.014, 8, 72),
        makeStdMaterial(config, '#67E8F9', { emissive: '#06B6D4', emissiveIntensity: 0.5, opacity: 0.7, transparent: true })
      );
      m.name = `Acoustic Ring ${i + 1}`;
      rings.push(m);
      group.add(m);
    }

    const pGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.8 + Math.random() * 1.6;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: '#C5F36A', size: 0.035 }));
    pts.name = 'Resonance Particles';
    group.add(pts);

    updateFn = (t) => {
      rings.forEach((m, i) => {
        const s = 1 + Math.sin(t * 2.5 - i * 0.6) * pulseAmp;
        m.scale.setScalar(s);
      });
    };
  }

  // 10. Glass Fragrance Vessel
  else if (type === 'glassVessel') {
    const r = params.radius || 0.72;
    const h = params.height || 1.65;
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r * 0.92, h * 0.68, 32),
      makeStdMaterial(config, '#F4F5F6', { metalness: 0.15, roughness: 0.08, opacity: 0.62, transparent: true })
    );
    body.position.y = -0.2;
    body.name = 'Glass Body';

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.52, r * 0.52, h * 0.32, 24),
      makeStdMaterial(config, '#E2E8F0', { metalness: 0.92, roughness: 0.14 })
    );
    cap.position.y = h * 0.36;
    cap.name = 'Metallic Cap';
    group.add(body, cap);
  }

  // 11. Custom GLSL Shader Experiences (Liquid Sphere & Chromatic Ripple Plane)
  else if (type === 'liquidShader' || type === 'shaderRipple') {
    const dist = params.distortion ?? 0.28;
    const freq = params.noiseFreq ?? 2.6;
    const chrom = params.chromatic ?? 0.45;

    const uniforms = {
      uTime: { value: 0 },
      uDistortion: { value: dist },
      uFreq: { value: freq },
      uChromatic: { value: chrom },
      uColorA: { value: new THREE.Color(config.primaryColor || '#C5F36A') },
      uColorB: { value: new THREE.Color(config.emissiveColor || '#8B5CF6') },
    };

    const shaderMat = new THREE.ShaderMaterial({
      uniforms,
      wireframe: config.renderMode === 'wireframe',
      side: THREE.DoubleSide,
      vertexShader: `
        uniform float uTime;
        uniform float uDistortion;
        uniform float uFreq;
        varying vec3 vNormal;
        varying float vWave;
        void main() {
          vNormal = normal;
          float wave = sin(position.x * uFreq + uTime * 2.0) * cos(position.y * uFreq + uTime * 1.6) * sin(position.z * uFreq + uTime);
          vWave = wave;
          vec3 displaced = position + normal * wave * uDistortion;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform float uChromatic;
        varying vec3 vNormal;
        varying float vWave;
        void main() {
          float fresnel = pow(1.0 - abs(vNormal.z), 2.0);
          vec3 col = mix(uColorA, uColorB, clamp(vWave * 0.5 + 0.5 + fresnel * uChromatic, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const geo =
      type === 'liquidShader'
        ? new THREE.IcosahedronGeometry(1.3, 5)
        : new THREE.PlaneGeometry(3.2, 3.2, 64, 64);
    if (type === 'shaderRipple') geo.rotateX(-Math.PI / 3);

    const mesh = new THREE.Mesh(geo, shaderMat);
    mesh.name = type === 'liquidShader' ? 'GLSL Liquid Mesh' : 'GLSL Ripple Plane';
    group.add(mesh);

    updateFn = (t, liveConfig) => {
      uniforms.uTime.value = t;
      uniforms.uDistortion.value = liveConfig.geometryParams?.distortion ?? dist;
      uniforms.uFreq.value = liveConfig.geometryParams?.noiseFreq ?? freq;
      uniforms.uChromatic.value = liveConfig.geometryParams?.chromatic ?? chrom;
    };
  }

  // 12. Attractor Particle Flow
  else if (type === 'particleFlow') {
    const count = Math.min(2000, Math.max(200, Math.round(params.particleCount || 1200)));
    const radius = params.radius || 1.75;
    const turb = params.turbulence || 1.1;

    const pGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const r = radius * (0.4 + Math.random() * 0.6);
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.cos(phi);
      const z = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3] = base[i * 3] = x;
      pos[i * 3 + 1] = base[i * 3 + 1] = y;
      pos[i * 3 + 2] = base[i * 3 + 2] = z;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: config.primaryColor || '#C5F36A', size: 0.038, transparent: true, opacity: 0.9 })
    );
    pts.name = 'Curl Flow Particles';
    group.add(pts);

    updateFn = (t, liveConfig) => {
      const tb = liveConfig.geometryParams?.turbulence ?? turb;
      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const bz = base[i * 3 + 2];
        arr[i * 3] = bx + Math.sin(t * 1.4 + by * tb) * 0.18;
        arr[i * 3 + 1] = by + Math.cos(t * 1.2 + bz * tb) * 0.18;
        arr[i * 3 + 2] = bz + Math.sin(t * 1.5 + bx * tb) * 0.18;
      }
      pGeo.attributes.position.needsUpdate = true;
    };
  }

  // Fallback to procedural geometryFactory (mengerSponge, dnaHelix, sphericalHarmonic, twistedBox, gyroscope, crystal, torusKnot)
  else {
    const res = buildConfiguredMeshGroup(shape, config);
    res.group.children.forEach((child, idx) => {
      child.name = `${shape.name} Layer ${idx + 1}`;
      group.add(child);
    });
  }

  const stats = computeGroupStats(group);
  return { group, stats, updateFn };
}
