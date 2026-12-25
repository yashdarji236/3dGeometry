import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SCENES } from './scenes';

function dispose(root) {
  root.traverse((o) => {
    o.geometry?.dispose();
    [o.material].flat().forEach((m) => { m?.map?.dispose(); m?.dispose(); });
    if (o.isInstancedMesh) o.dispose();
  });
}

/** Renders one template's 3D object. `values` is read every frame; changing
 *  anything in `buildKey` rebuilds only the scene, not the renderer. */
export default function Stage({ id, values, buildKey }) {
  const host = useRef(null);
  const live = useRef(values);
  const api = useRef(null);
  useEffect(() => { live.current = values; }, [values]);

  useEffect(() => {
    const el = host.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.5, 0.8);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h);
      composer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    const drag = { x: 0, y: 0, active: false, px: 0, py: 0 };
    const down = (e) => { Object.assign(drag, { active: true, px: e.clientX, py: e.clientY }); };
    const move = (e) => {
      if (!drag.active) return;
      drag.x += (e.clientX - drag.px) * 0.008;
      drag.y = THREE.MathUtils.clamp(drag.y + (e.clientY - drag.py) * 0.005, -0.8, 0.8);
      drag.px = e.clientX; drag.py = e.clientY;
    };
    const up = () => { drag.active = false; };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);

    let current = null;
    const clear = () => {
      if (!current) return;
      scene.remove(current.root, current.world);
      dispose(current.root); dispose(current.world);
      current = null;
    };
    api.current = () => {
      clear();
      const v = live.current;
      const root = new THREE.Group(); // the editable object
      const world = new THREE.Group(); // lights and backdrop
      scene.background = new THREE.Color(v.background);
      scene.fog = null;
      camera.position.set(0, 0, 10);
      camera.lookAt(0, 0, 0);
      const built = SCENES[id]({ root, world, scene, camera, v });
      bloom.strength = v.glow;
      scene.add(root, world);
      current = { root, world, ...built };
    };

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = performance.now();
    let time = 0;
    renderer.setAnimationLoop((now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const v = live.current;
      if (!still) time += dt * v.speed;
      if (current) {
        const narrow = camera.aspect < 0.9;
        current.root.position.set(narrow ? 0 : v.posX, v.posY, 0);
        current.root.scale.setScalar(v.scale * (narrow ? Math.max(camera.aspect, 0.55) : 1));
        current.root.rotation.set(drag.y, drag.x, 0);
        current.update?.(time, v);
      }
      composer.render();
    });

    return () => {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      el.removeEventListener('pointerdown', down);
      clear();
      env.dispose(); pmrem.dispose(); dispose(room);
      composer.passes.forEach((p) => p.dispose?.()); composer.dispose();
      renderer.dispose(); renderer.forceContextLoss();
      renderer.domElement.remove();
      api.current = null;
    };
  }, [id]);

  useEffect(() => { api.current?.(); }, [id, buildKey]);

  return <div ref={host} className="stage" />;
}
