import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export default function Globe3D({ className = '', onReady }) {
  const hostRef = useRef(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch { setFailed(true); return undefined; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const canvas = renderer.domElement;
    canvas.style.cssText = 'display:block;width:100%;height:100%;cursor:grab';
    host.appendChild(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.25, 4.3);
    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false; controls.enableZoom = false;
    controls.enableDamping = true; controls.dampingFactor = 0.075;
    controls.rotateSpeed = 0.8; controls.autoRotateSpeed = 0.65;
    // No azimuth limits: drag through every longitude, repeatedly.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let interacting = false; let focused = false;
    controls.addEventListener('start', () => { interacting = true; canvas.style.cursor = 'grabbing'; });
    controls.addEventListener('end', () => { interacting = false; canvas.style.cursor = 'grab'; });
    const key = new THREE.DirectionalLight(0xffffff, 3);
    // Keep the same soft studio light facing the viewer throughout a full turn.
    // OrbitControls moves the camera; attaching the lights prevents a dark back side.
    key.position.set(-3, 4.75, -0.3);
    const fill = new THREE.DirectionalLight(0xe5f7ff, 1.1);
    fill.position.set(3, -1, 0);
    camera.add(key, fill);
    scene.add(camera, new THREE.HemisphereLight(0xdaf5ff, 0xbad9ef, 2.5));
    let disposed = false;
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load('/assets/globe-360.glb', gltf => {
      const model = gltf.scene;
      if (disposed) { disposeModel(model); return; }
      const bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      const scale = 2.3 / Math.max(size.x, size.y, size.z);
      model.position.sub(center);
      const globe = new THREE.Group();
      globe.add(model);
      globe.scale.setScalar(scale);
      scene.add(globe);
      setReady(true);
      onReadyRef.current?.();
    }, undefined, () => { if (!disposed) setFailed(true); });
    function disposeModel(root) {
      root.traverse(object => {
        if (!object.isMesh) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => {
          Object.values(material).forEach(value => { if (value?.isTexture) value.dispose(); });
          material.dispose();
        });
      });
    }
    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height; camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize); ro.observe(host); resize();
    const onKey = event => {
      const offsets = { ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, 0.18], ArrowDown: [0, -0.18] };
      if (!offsets[event.key]) return;
      event.preventDefault();
      const spherical = new THREE.Spherical().setFromVector3(camera.position);
      spherical.theta += offsets[event.key][0];
      spherical.phi = THREE.MathUtils.clamp(spherical.phi + offsets[event.key][1], 0.05, Math.PI - 0.05);
      camera.position.setFromSpherical(spherical); controls.update();
    };
    const onFocus = () => { focused = true; };
    const onBlur = () => { focused = false; };
    host.addEventListener('keydown', onKey); host.addEventListener('focus', onFocus); host.addEventListener('blur', onBlur);
    let visible = true;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); io.observe(host);
    const clock = new THREE.Clock(); let raf;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible || document.hidden) return;
      controls.autoRotate = !reducedMotion.matches && !interacting && !focused;
      controls.update(dt); renderer.render(scene, camera);
    };
    loop();
    return () => {
      disposed = true; cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); controls.dispose();
      host.removeEventListener('keydown', onKey); host.removeEventListener('focus', onFocus); host.removeEventListener('blur', onBlur);
      disposeModel(scene);
      renderer.dispose(); canvas.remove();
    };
  }, []);
  return (
    <div className={className}>
      {failed && <img src="/assets/mascot-globe.png" alt="Illustrated globe" className="absolute inset-0 w-full h-full object-contain" />}
      <div ref={hostRef} role="group" tabIndex={0}
        aria-label="Interactive 3D globe. Drag to rotate 360 degrees, or use the arrow keys."
        className={`absolute inset-0 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-[#00C2FF] transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  );
}
