import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export default function Globe3D({ className = '', onReady }) {
  const hostRef = useRef(null);
  const readyCallback = useRef(onReady);
  readyCallback.current = onReady;
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); }
    catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    const canvas = renderer.domElement;
    canvas.style.cssText = 'display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y';
    host.appendChild(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 20);
    camera.position.set(0, 0, 4.3);
    const key = new THREE.DirectionalLight(0xfff7ed, 2.6);
    key.position.set(-3, 4, 5);
    const fill = new THREE.DirectionalLight(0xd8f5ff, 1.1);
    fill.position.set(4, -1, 3);
    scene.add(key, fill, new THREE.HemisphereLight(0xffffff, 0xd6edff, 2));
    // A forward lean presents the pins like the client's artwork; spin around its pole.
    const pitch = new THREE.Group();
    pitch.rotation.x = THREE.MathUtils.degToRad(40);
    const spin = new THREE.Group();
    pitch.add(spin); scene.add(pitch);
    let disposed = false;
    let modelReady = false;
    const dispose = root => root.traverse(object => {
      if (!object.isMesh) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach(material => {
        Object.values(material).forEach(value => { if (value?.isTexture) value.dispose(); });
        material.dispose();
      });
    });
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load('/assets/globe-360.glb', gltf => {
      const model = gltf.scene;
      if (disposed) { dispose(model); return; }
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      model.position.sub(box.getCenter(new THREE.Vector3()));
      const wrap = new THREE.Group();
      wrap.add(model); wrap.scale.setScalar(2 / Math.max(size.x, size.y, size.z));
      model.traverse(object => {
        if (!object.isMesh) return;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => {
          material.metalness = .03;
          material.roughness = .5;
          material.needsUpdate = true;
        });
      });
      spin.add(wrap); modelReady = true; setReady(true); readyCallback.current?.();
    }, undefined, () => { /* Keep the lightweight poster if WebGL or the model fails. */ });
    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height; camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize); ro.observe(host); resize();
    let dragging = false, pointer = null, lastX = 0, velocity = 0, focused = false;
    const onDown = event => {
      if (event.button !== 0 || dragging) return;
      dragging = true; pointer = event.pointerId; lastX = event.clientX; velocity = 0;
      canvas.style.cursor = 'grabbing'; canvas.setPointerCapture(event.pointerId);
    };
    const onMove = event => {
      if (!dragging || event.pointerId !== pointer) return;
      const delta = (event.clientX - lastX) / Math.max(canvas.clientWidth, 1) * Math.PI * 2;
      lastX = event.clientX; spin.rotation.y += delta; velocity = THREE.MathUtils.clamp(delta * 30, -3, 3);
    };
    const onUp = event => {
      if (event.pointerId !== pointer) return;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      dragging = false; pointer = null; canvas.style.cursor = 'grab';
    };
    const onKey = event => {
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
      event.preventDefault(); velocity = 0;
      if (event.key === 'ArrowLeft') spin.rotation.y -= .2;
      if (event.key === 'ArrowRight') spin.rotation.y += .2;
      if (event.key === 'ArrowUp') pitch.rotation.x = Math.min(.96, pitch.rotation.x + .06);
      if (event.key === 'ArrowDown') pitch.rotation.x = Math.max(.35, pitch.rotation.x - .06);
    };
    const onFocus = () => { focused = true; };
    const onBlur = () => { focused = false; };
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp);
    host.addEventListener('keydown', onKey); host.addEventListener('focus', onFocus); host.addEventListener('blur', onBlur);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, raf = 0, lastFrame = 0;
    const loop = now => {
      if (disposed || !visible || document.hidden) { raf = 0; return; }
      raf = requestAnimationFrame(loop);
      if (now - lastFrame < 1000 / 30) return;
      const dt = lastFrame ? Math.min((now - lastFrame) / 1000, .05) : 0;
      lastFrame = now;
      if (modelReady && !dragging) {
        velocity *= Math.exp(-4 * dt);
        spin.rotation.y += ((reduced.matches || focused ? 0 : .13) + velocity) * dt;
      }
      renderer.render(scene, camera);
    };
    const resume = () => {
      if (visible && !document.hidden && !raf) { lastFrame = 0; raf = requestAnimationFrame(loop); }
      else if (!visible || document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    };
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
    io.observe(host); document.addEventListener('visibilitychange', resume);
    return () => {
      disposed = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', resume);
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp);
      host.removeEventListener('keydown', onKey); host.removeEventListener('focus', onFocus); host.removeEventListener('blur', onBlur);
      dispose(scene); renderer.dispose(); canvas.remove();
    };
  }, []);
  return <div className={className}>
    {!ready && <img src="/assets/globe-poster.webp" alt="Blue and gold globe with red and purple pins" className="absolute inset-0 w-full h-full object-contain" width="512" height="512" />}
    <div ref={hostRef} role="group" tabIndex={0} aria-label="Interactive 3D globe. Drag to rotate 360 degrees, or use the arrow keys."
      className={`absolute inset-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#00C2FF] transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-0'}`} />
  </div>;
}
