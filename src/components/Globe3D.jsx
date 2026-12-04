import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Reprint the local Earth map in the site's graphic, high-contrast palette.
function brandTexture(image) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const land = new Uint8Array(canvas.width * canvas.height);
  for (let i = 0; i < land.length; i++) {
    const [r, g, b] = pixels.data.subarray(i * 4, i * 4 + 3);
    land[i] = b > r * 1.12 && b > g * 0.9 ? 0 : 1;
  }
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const i = y * canvas.width + x;
      const edge = land[i] && [
        y * canvas.width + (x + 1) % canvas.width,
        y * canvas.width + (x + canvas.width - 1) % canvas.width,
        Math.max(0, y - 1) * canvas.width + x,
        Math.min(canvas.height - 1, y + 1) * canvas.width + x,
      ].some(n => !land[n]);
      const color = edge ? [30, 17, 52] : land[i] ? [255, 214, 0] : [124, 58, 237];
      pixels.data.set([...color, 255], i * 4);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  ctx.strokeStyle = 'rgba(0,194,255,0.38)'; ctx.lineWidth = 1.2;
  for (let x = 0; x <= canvas.width; x += canvas.width / 12) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += canvas.height / 6) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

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
    key.position.set(-3, 5, 4);
    scene.add(key, new THREE.AmbientLight(0xffffff, 2));
    const material = new THREE.MeshToonMaterial({ color: 0xffffff });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 80, 64), material);
    earth.rotation.y = 2.6; scene.add(earth);
    scene.add(new THREE.Mesh(
      new THREE.SphereGeometry(1.022, 80, 64),
      new THREE.MeshBasicMaterial({ color: 0x1e1134, side: THREE.BackSide }),
    ));
    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(1.23, 0.018, 8, 160),
      new THREE.MeshBasicMaterial({ color: 0xff1493 }),
    );
    orbit.rotation.set(1.18, 0.25, -0.4); scene.add(orbit);
    let disposed = false;
    new THREE.TextureLoader().load('/assets/earth-daymap.jpg', texture => {
      if (disposed) { texture.dispose(); return; }
      try {
        material.map = brandTexture(texture.image);
        material.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        material.needsUpdate = true; setReady(true); onReadyRef.current?.();
      } catch { setFailed(true); }
      texture.dispose();
    }, undefined, () => { if (!disposed) setFailed(true); });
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
      scene.traverse(object => {
        if (!object.isMesh) return;
        object.geometry.dispose(); object.material.map?.dispose(); object.material.dispose();
      });
      renderer.dispose(); canvas.remove();
    };
  }, []);
  return (
    <div className={className}>
      {failed && <img src="/assets/mascot-globe.png" alt="Illustrated globe" className="absolute inset-0 w-full h-full object-contain" />}
      <div ref={hostRef} role="group" tabIndex={0}
        aria-label="Interactive 3D globe. Drag to rotate 360 degrees, or use the arrow keys."
        className={`absolute inset-0 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-[#00C2FF] transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`} />
      {ready && <span aria-hidden="true" className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-[#1e1134] bg-[#FFD600] px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#1e1134] pointer-events-none">Drag to explore · 360°</span>}
    </div>
  );
}
