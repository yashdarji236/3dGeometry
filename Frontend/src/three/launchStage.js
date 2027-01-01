import { readModel, paint, surfaces } from './importProduct';
import { directions } from '../templates/directions';
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildProduct } from './launchObjects';

const angles = {
  'edition-keys': [1.01, 0.72, 1.32, 0.27, 1.04, 0.89],
  'edition-cup': [0.32, 0.65, 0.19, 0.34, 0.88, 0.31],
  'edition-lamp': [0.1, 0.31, -0.25, 0.64, -0.2, 0.16],
  'edition-vinyl': [0.03, -0.18, 0.12, 0.31, -0.1, 0.04],
  'edition-book': [0.07, 0.19, 0.1, -0.19, 0.14, 0.08],
  'edition-camera': [0.19, 0.38, 0.06, 0.35, 0.48, 0.14],
  'edition-can': [0.17, 0.3, 0.62, -0.18, 0.83, 0.14],
  smartspeaker: [0.25, 0.32, 0.15, 0.99, 0.61, 0.18],
  earbuds: [0.31, 0.52, 0.47, 0.07, 0.43, 0.24],
  can: [0.16, 0.48, 0.21, -0.24, 1.13, 0.15],
  lamp: [0.17, -0.16, -0.52, 0.24, 0.76, 0.18],
  sunglasses: [0.15, 0.38, 0.06, 0.17, 0.42, 0.12],
  controller: [0.26, 0.34, 0.12, 0.4, 0.23, 0.14],
};
function dispose(group) {
  const resources = new Set();
  group.traverse((o) => {
    if (o.geometry) resources.add(o.geometry);
    if (o.material) {
      for (const m of [o.material].flat()) {
        resources.add(m);
        for (const entry of Object.values(m)) if (entry?.isTexture) resources.add(entry);
      }
    }
    if (o.isInstancedMesh) o.dispose();
  });
  resources.forEach((o) => o.dispose());
}

export function launchStage(host, id, refresh, report) {
  const design = directions[id];
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  host.appendChild(canvas);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.88;
  const studio = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 160);
  camera.position.z = 10;
  const pmrem = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.045, 0.1, 100, { size: 128 });
  studio.environment = env.texture;
  room.dispose();
  pmrem.dispose();
  const key = new T.DirectionalLight(0xfff5eb, 2.05),
    rim = new T.DirectionalLight(0xbddcff, 2.6);
  rim.position.set(2, 4, -3);
  const pivot = new T.Group(),
    model = new T.Group(),
    world = new T.Group();
  pivot.add(model);
  studio.add(world, pivot, key, rim);
  let reveal = 0,
    last = 0;
  let signature, update, span, width, height;
  let source,
    texture,
    imported,
    image,
    revision = 0;
  function loadFiles(v) {
    if (source === v.modelData && texture === v.textureData) return;
    source = v.modelData;
    texture = v.textureData;
    const ticket = ++revision;
    imported = image = null;
    signature = null;
    report('');
    if (!source && !texture) return;
    Promise.all([source ? readModel(source) : null, texture ? new T.ImageLoader().loadAsync(texture) : null])
      .then(([scene, img]) => {
        if (ticket !== revision) {
          if (scene) dispose(scene);
          return;
        }
        imported = scene;
        image = img;
        signature = null;
        refresh();
      })
      .catch(() => {
        if (ticket === revision) report('Could not display this file. Check the model and textures.');
      });
  }
  const aspectY = Math.tan((16 * Math.PI) / 180);
  return {
    resize(w, h) {
      width = w;
      height = h;
      renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    draw(p, v, turn, still) {
      loadFiles(v);
      const next = JSON.stringify([
        v.surface,
        v.flavour,
        v.volume,
        v.tint,
        v.brand,
        v.primary,
        v.accent,
        v.shell,
        v.rings,
        v.roughness,
        v.background,
        v.liquid,
        v.sand,
        v.horizon,
        v.cap,
        v.duneHeight,
      ]);
      if (next !== signature) {
        signature = next;
        for (const g of [model, world]) {
          dispose(g);
          g.clear();
        }
        model.position.set(0, 0, 0);
        pivot.rotation.set(0, 0, 0);
        pivot.scale.setScalar(1);
        pivot.position.set(0, 0, 0);
        if (imported) {
          const product = imported.clone(true);
          const clones = new Map();
          const clone = (m) => {
            if (!clones.has(m)) clones.set(m, m.clone());
            return clones.get(m);
          };
          product.traverse((o) => {
            if (o.material)
              o.material = Array.isArray(o.material) ? o.material.map(clone) : clone(o.material);
          });
          model.add(product);
          update = null;
        } else update = buildProduct(id, model, world, studio, v);
        const materials = surfaces(model);
        const printed = materials.findIndex((m) => m.map?.isCanvasTexture);
        const surface = imported ? v.surface : Math.max(0, printed);
        if (image) paint(model, image, surface, !!imported);
        if (imported && v.tint) materials[surface]?.color.set(v.tint);

        update?.(0);
        const bounds = new T.Box3().setFromObject(model);
        span = bounds.getSize(new T.Vector3());
        model.position.copy(bounds.getCenter(new T.Vector3())).negate();
      }
      const index = Math.min(4, Math.floor(p)),
        f = p - index,
        t = f * f * (3 - 2 * f);
      const track = (...stops) => T.MathUtils.lerp(stops[index], stops[index + 1], t);
      const mobile = width / height <= 1.09;
      const side = v.composition === 'reverse' ? -1 : 1;
      const hero = track(1, 0, 0, 0, 0, 0);
      const path = Math.sin(t * Math.PI);
      const motion = still ? 0 : path * v.speed;
      // x excursion, vertical lift, depth, yaw and bank during transitions.
      const [dx, dy, dz, pan, bank] = {
        case: [0, -0.055, 0.5, 0.4, -0.07],
        arch: [0.03, -0.06, 0.18, 0.7, 0],
        steps: [0, 0.045, 0.67, 0.16, 0.28],
        pop: [-0.05, -0.084, 0.8, Math.PI * 2, 0.4],
        sweep: [0.07, 0, 0.13, 0.95, 0.06],
        drop: [0, 0.097, 0.12, 0.12, 0.085],
        depth: [0, 0, 1.35, 0.18, 0.04],
        bank: [-0.042, -0.04, 0.45, -0.62, 0.38],
        echo: [0, -0.025, 0.65, 0.51, 0],
        draft: [0, 0, 0.12, -1.4, -0.08],
        summit: [0.035, -0.1, 0.28, 0.84, 0.21],
        swipe: [-0.075, 0.02, 0.43, 0.2, -0.28],
        twist: [0.032, 0.05, 0.31, -Math.PI, 0.24],
        focus: [0, 0.008, 1.05, 0.33, 0],
        bloom: [0, -0.073, 0.53, -0.58, -0.12],
        type: [0.02, 0, 0.6, 0.35, 0.18],
        spin: [0, 0.035, 0.43, 0.08, 0.72],
        bounce: [0.058, -0.095, 0.47, -0.32, -0.29],
        page: [-0.04, 0, 0.4, 0.83, 0.03],
        light: [0, -0.036, 0.5, -0.18, 0],
        lap: [0.042, 0.074, 0.66, 0.72, -0.36],
        pour: [0.022, -0.05, 0.26, 0.11, -0.38],
      }[design.movement];
      const x =
        (mobile
          ? track(0.48, 0.5, 0.535, 0.465, 0.535, 0.5)
          : 0.5 + side * track(Math.abs(design.x - 0.5), 0, -0.226, 0.226, -0.226, 0.226)) +
        dx * motion * (mobile ? 0.35 : 1);
      const y =
        (mobile
          ? track(0.303, 0.462, 0.31, 0.31, 0.31, 0.31)
          : track(design.y, 0.535, 0.5, 0.475, 0.495, 0.46)) +
        dy * motion * (mobile ? 0.35 : 1);
      const z = track(0, -1.32, 0.6, 0.16, 0.74, 0) + dz * motion;
      const halfH = (10 - z) * aspectY;
      pivot.position.set((x * 2 - 1) * halfH * camera.aspect, (1 - y * 2) * halfH, z);
      const wide = ['sunglasses', 'headset', 'controller', 'edition-keys', 'edition-speaker'].includes(id);
      const fit = imported
        ? Math.min(mobile ? 0.38 : 0.58, (mobile ? 0.75 : 0.43) * camera.aspect) /
          Math.max(span.x, span.y, span.z)
        : Math.min((mobile ? 0.39 : 0.592) / span.y, ((mobile ? 0.745 : 0.425) * camera.aspect) / span.x);
      pivot.scale.setScalar(
        20 *
          aspectY *
          fit *
          v.zoom *
          (1 + hero * (design.scale - 1) * (mobile ? 0.3 : 1)) *
          (id === 'earbuds' ? 0.81 : wide ? 0.9 : 0.94),
      );
      // Rack in as the copy clears, then settle at a readable product angle.
      const accent = ['focus', 'depth', 'twist', 'case', 'type', 'spin'].includes(design.movement)
        ? 0.48
        : ['pop', 'sweep', 'lap', 'echo', 'page', 'bank', 'bounce'].includes(design.movement)
          ? 0.27
          : 0.15;
      const push = Math.min(1, motion) * accent * (mobile ? 0.56 : 1);
      pivot.scale.multiplyScalar(1 + push + track(0.045, 0, 0.07, 0.02, 0.06, 0));
      rim.position.set(2 + 4 * Math.sin(p * 2), 4, -3 + 4 * push);
      rim.intensity = 2.3 + push * 3;
      pivot.scale.multiply(new T.Vector3(v.widthScale || 1, v.heightScale || 1, v.depthScale || 1));
      const roll = id === 'edition-vinyl' ? p * Math.PI : track(design.roll, 0.04, 0.1, -0.1, 0.09, -0.04);
      const lookingBack = ['edition-speaker', 'headset', 'sunglasses'].includes(id);
      const yaw = track(
        v.composition === 'reverse' ? 0.23 : -0.34,
        0.13,
        0.41,
        lookingBack ? 2.88 : -0.54,
        0.23,
        -0.25,
      );
      const spin = motion * pan * (index % 2 === 0 ? 1 : -0.72);
      pivot.rotation.set(
        track(...(angles[id] || [0.12, 0.45, 0.05, 0.3, -0.11, 0.08])),
        yaw +
          (((v.yaw || 0) + (v.viewAngle || 0)) * Math.PI) / 180 +
          spin +
          (turn * Math.max(0, p - 4) * Math.PI) / 180,
        roll + bank * motion + (v.tilt * Math.PI) / 180,
        'YXZ',
      );
      key.position.set(track(-3, 4, -5, 3, -2, 4), 4, 6);
      const now = performance.now(),
        target = Number(!!v.demo);
      reveal += (target - reveal) * (still ? 1 : 1 - Math.exp(-Math.min(32, now - last) / 110));
      last = now;
      if (Math.abs(reveal - target) > 0.002) refresh();
      else reveal = target;
      update?.(p, reveal);
      renderer.render(studio, camera);
      return { x, y };
    },
    dispose() {
      revision++;
      dispose(studio);
      env.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
