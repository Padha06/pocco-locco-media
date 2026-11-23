import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

// Textured Earth with cloud cover and a thin atmospheric rim.
const AUTO_SPIN = 0.08;
const PITCH_DEG = 12;
const MAX_TILT_X = 0.35; // look up/down toward cursor
const MAX_TILT_Y = 0.55; // look left/right toward cursor
const EASE = 0.06;

export default function Globe3D({ className = '', onReady }) {
  const hostRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      return undefined; // no WebGL: the paint ring behind still shows
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Neutral tone mapping keeps the texture's saturated blues/yellows (ACES bleached them)
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.domElement.style.touchAction = 'pan-y'; // vertical swipes still scroll the page
    renderer.domElement.style.cursor = 'grab';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // Lit like the client artwork: strong light from the top-left, so the globe rounds off
    // into deeper blue toward the bottom-right edge
    const key = new THREE.DirectionalLight(0xfff6e8, 2.6);
    key.position.set(-3, 3.5, 4);
    const fill = new THREE.DirectionalLight(0xbfd8ff, 0.35);
    fill.position.set(3, -1, 2);
    scene.add(key, fill, new THREE.AmbientLight(0xffffff, 0.65));

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    // Frame the Earth and its atmospheric rim inside the paint splash.
    camera.position.set(0, 0, 4.35);

    // Cursor tilt -> a modest axial lean -> the Earth's rotation.
    const tilt = new THREE.Group();
    const pitch = new THREE.Group();
    pitch.rotation.x = THREE.MathUtils.degToRad(PITCH_DEG);
    const spin = new THREE.Group();
    pitch.add(spin);
    tilt.add(pitch);
    scene.add(tilt);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;

    const geometry = new THREE.SphereGeometry(1, 96, 64);
    const earthMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 12, specular: 0x25384c });
    const earth = new THREE.Mesh(geometry, earthMaterial);
    spin.add(earth);
    spin.rotation.y = 2.6;
    const textures = new THREE.TextureLoader();
    textures.load('/assets/earth-daymap.jpg', (texture) => {
      if (disposed) { texture.dispose(); return; }
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      earthMaterial.map = texture;
      earthMaterial.needsUpdate = true;
      setReady(true);
      onReady?.();
    });
    textures.load('/assets/earth-normal.jpg', (texture) => {
      if (disposed) { texture.dispose(); return; }
      earthMaterial.normalMap = texture;
      earthMaterial.normalScale.set(0.35, 0.35);
      earthMaterial.needsUpdate = true;
    });
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(1.008, 64, 48),
      new THREE.MeshPhongMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    spin.add(clouds);
    textures.load('/assets/earth-clouds.png', (texture) => {
      if (disposed) { texture.dispose(); return; }
      texture.colorSpace = THREE.SRGBColorSpace;
      clouds.material.opacity = 0.6;
      clouds.material.map = texture;
      clouds.material.needsUpdate = true;
    });
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.025, 64, 48),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `varying vec3 vNormal; varying vec3 vView;
          void main(){ vec4 p=modelViewMatrix*vec4(position,1.0); vNormal=normalize(normalMatrix*normal); vView=normalize(-p.xyz); gl_Position=projectionMatrix*p; }`,
        fragmentShader: `varying vec3 vNormal; varying vec3 vView;
          void main(){ float rim=pow(1.0-max(dot(normalize(vNormal),normalize(vView)),0.0),4.0); gl_FragColor=vec4(0.2,0.55,1.0,rim*0.28); }`
      })
    );
    spin.add(atmosphere);

    // Sizing
    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    // Cursor tilt: track the pointer anywhere on the page relative to the globe's centre
    const target = { x: 0, y: 0 };
    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      const r = host.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
      const ny = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2);
      target.y = THREE.MathUtils.clamp(nx, -1, 1) * MAX_TILT_Y;
      target.x = THREE.MathUtils.clamp(ny, -1, 1) * MAX_TILT_X;
    };
    const onPointerLeaveWindow = () => {
      target.x = 0;
      target.y = 0;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeaveWindow);

    // Drag / flick to spin
    let dragging = false;
    let lastX = 0;
    let velocity = 0;
    const canvas = renderer.domElement;
    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      velocity = 0;
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      // dragging across the full globe width turns it about a third of the way round
      const delta = (dx / Math.max(1, canvas.clientWidth)) * Math.PI * 0.7;
      spin.rotation.y += delta;
      velocity = delta * 60; // rad/s
    };
    const onUp = () => {
      dragging = false;
      canvas.style.cursor = 'grab';
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    // Hover: small "pop"
    let hoverScale = 1;
    let hoverTarget = 1;
    const onEnter = () => (hoverTarget = 1.03);
    const onLeave = () => (hoverTarget = 1);
    canvas.addEventListener('pointerenter', onEnter);
    canvas.addEventListener('pointerleave', onLeave);

    // Only animate while visible
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(host);

    const clock = new THREE.Clock();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible) return;

      if (!dragging) {
        // momentum from a flick fades back into the gentle auto-spin
        velocity *= Math.pow(0.04, dt);
        spin.rotation.y += ((reduceMotion ? 0 : AUTO_SPIN) + velocity) * dt;
      }
      tilt.rotation.x += (target.x - tilt.rotation.x) * EASE;
      tilt.rotation.y += (target.y - tilt.rotation.y) * EASE;
      hoverScale += (hoverTarget - hoverScale) * 0.12;
      tilt.scale.setScalar(hoverScale);

      renderer.render(scene, camera);
    };
    loop();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeaveWindow);
      scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry?.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            Object.values(m).forEach((v) => v?.isTexture && v.dispose());
            m.dispose();
          });
        }
      });
      renderer.dispose();
      canvas.remove();
    };
  }, [onReady]);

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label="Interactive realistic Earth globe"
      className={`transition-opacity duration-700 drop-shadow-[0_16px_22px_rgba(20,30,80,0.22)] ${ready ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
}
