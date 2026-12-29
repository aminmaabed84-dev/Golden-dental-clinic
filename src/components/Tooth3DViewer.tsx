import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { createAnatomicalMolar } from '../lib/createAnatomicalMolar';
import type { Lang } from '../types';

interface Tooth3DViewerProps {
  lang: Lang;
  fallback: ReactNode;
}

/**
 * Probes the active WebGL renderer string to detect software rasterizers
 * (e.g. SwiftShader, llvmpipe) without relying on user-agent sniffing.
 */
function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ??
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: false };

    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);

    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) loseExt.loseContext();

    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

export function Tooth3DViewer({ lang, fallback }: Tooth3DViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.setAttribute(
        'aria-label',
        lang === 'ar' ? 'نموذج ثلاثي الأبعاد لضرس بشري' : 'Modèle 3D interactif d’une molaire humaine'
      );
    }
  }, [lang]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported) {
      setWebglFailed(true);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: isSoftwareGl ? 'default' : 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvasRef.current = canvas;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    canvas.setAttribute('aria-label', lang === 'ar' ? 'نموذج ثلاثي الأبعاد لضرس بشري' : 'Modèle 3D interactif d’une molaire humaine');
    container.appendChild(canvas);

    // Handle WebGL context loss gracefully
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    // Scene & Camera (slightly elevated 3/4 view highlights occlusal cusps + roots)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(1.05, 0.88, 6.05);

    // Studio procedural environment map for realistic enamel reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Photographic 3-point + hemisphere studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xe4edf8, 0x3b3022, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff8ec, 2.35);
    keyLight.position.set(3.8, 4.9, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1.0;
      keyLight.shadow.camera.far = 14.0;
      keyLight.shadow.camera.left = -2.4;
      keyLight.shadow.camera.right = 2.4;
      keyLight.shadow.camera.top = 2.4;
      keyLight.shadow.camera.bottom = -2.4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
      keyLight.shadow.radius = 4;
    }
    scene.add(keyLight);

    // Warm champagne rim light matching Golden Dental Clinic identity
    const rimLight = new THREE.DirectionalLight(0xf6dfa8, 1.95);
    rimLight.position.set(-4.2, 2.3, -3.5);
    scene.add(rimLight);

    // Cool subtle fill lifting lingual/root shadows
    const fillLight = new THREE.DirectionalLight(0xdce5f0, 0.85);
    fillLight.position.set(-3.2, -0.7, 3.1);
    scene.add(fillLight);

    // Hardware-only softbox strip reflection for realistic living enamel highlight
    let softboxLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxLight = new THREE.RectAreaLight(0xfffaf0, 2.1, 1.4, 3.6);
      softboxLight.position.set(3.1, 1.6, 2.8);
      softboxLight.lookAt(0, 0.1, 0);
      scene.add(softboxLight);
    }

    // Build procedural anatomical molar tooth
    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl ? 1 : 8);
    const molar = createAnatomicalMolar(maxAnisotropy, isSoftwareGl);
    scene.add(molar.group);

    const innerTooth = molar.group.getObjectByName('AnatomicalMolar') as THREE.Group | undefined;
    const contactShadow = molar.group.getObjectByName('ContactShadow') as THREE.Mesh | undefined;
    const shadowMat = contactShadow?.material as THREE.MeshBasicMaterial | undefined;

    // Initial entrance state
    let entranceProgress = prefersReducedMotion || isSoftwareGl ? 1 : 0;
    let currentScale = entranceProgress === 1 ? 1 : 0.82;
    let currentLift = entranceProgress === 1 ? 0 : -0.34;
    molar.group.scale.setScalar(currentScale);
    molar.group.position.y = currentLift;

    // OrbitControls — 360° drag rotation, no scroll-wheel hijacking
    const controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.78;
    controls.minPolarAngle = 0.24;
    controls.maxPolarAngle = Math.PI - 0.22;
    controls.target.set(0, -0.05, 0);
    controls.autoRotate = !prefersReducedMotion;
    controls.autoRotateSpeed = isSoftwareGl ? 0.65 : 1.05;
    controls.update();

    let resumeTimer: number | null = null;
    let dragging = false;

    const handleControlStart = () => {
      dragging = true;
      setIsDragging(true);
      canvas.style.cursor = 'grabbing';
      controls.autoRotate = false;
      if (resumeTimer !== null) {
        window.clearTimeout(resumeTimer);
        resumeTimer = null;
      }
    };

    const handleControlEnd = () => {
      dragging = false;
      setIsDragging(false);
      canvas.style.cursor = 'grab';
      if (!prefersReducedMotion) {
        resumeTimer = window.setTimeout(() => {
          controls.autoRotate = true;
        }, 2200);
      }
    };

    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('end', handleControlEnd);

    // Subtle pointer hover tilt (responds smoothly without fighting drag controls)
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      if (dragging || prefersReducedMotion || e.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointerTarget.x = Math.max(-1, Math.min(1, nx));
      pointerTarget.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    // Precompile shaders only on hardware GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver keeps aspect ratio and sharpness responsive
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(Math.floor(entry.contentRect.width), 1);
      const nextH = Math.max(Math.floor(entry.contentRect.height), 1);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, false);
    });
    resizeObserver.observe(container);

    // Animation loop (hardware rAF / software fence-paced afterDraw)
    let disposed = false;
    let rafId = 0;
    let fenceTimeoutId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;
    let firstFrameRendered = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = () => {
            if (disposed) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (status === gl.TIMEOUT_EXPIRED) {
              fenceTimeoutId = window.setTimeout(poll, 16);
              return;
            }
            gl.deleteSync(sync);
            fenceTimeoutId = window.setTimeout(cb, 80);
          };
          fenceTimeoutId = window.setTimeout(poll, 16);
          return;
        }
      }
      fenceTimeoutId = window.setTimeout(cb, 90);
    };

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += delta;

      // Smooth entrance settle
      if (entranceProgress < 1) {
        currentScale = THREE.MathUtils.damp(currentScale, 1, 5.2, delta);
        currentLift = THREE.MathUtils.damp(currentLift, 0, 4.8, delta);
        if (Math.abs(1 - currentScale) < 0.002 && Math.abs(currentLift) < 0.002) {
          currentScale = 1;
          currentLift = 0;
          entranceProgress = 1;
        }
        molar.group.scale.setScalar(currentScale);
      }

      // Subtle continuous floating bob & shadow sync
      const bob = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.055;
      molar.group.position.y = currentLift + bob;
      if (contactShadow && shadowMat) {
        const shadowScale = 1 - bob * 1.1;
        contactShadow.scale.set(shadowScale, shadowScale, 1);
        shadowMat.opacity = 0.68 - bob * 1.3;
      }

      // Damped subtle hover micro-tilt on the inner anatomical tooth
      pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 4.5, delta);
      pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 4.5, delta);
      if (innerTooth) {
        innerTooth.rotation.x = pointerCurrent.y * 0.085;
        innerTooth.rotation.z = -pointerCurrent.x * 0.065;
      }

      controls.update();
      renderer.render(scene, camera);

      if (!firstFrameRendered) {
        firstFrameRendered = true;
        setIsReady(true);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      canvasRef.current = null;
      window.cancelAnimationFrame(rafId);
      if (fenceTimeoutId !== null) window.clearTimeout(fenceTimeoutId);
      if (resumeTimer !== null) window.clearTimeout(resumeTimer);

      resizeObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('end', handleControlEnd);
      controls.dispose();

      molar.dispose();
      envTarget.dispose();
      if (softboxLight) scene.remove(softboxLight);

      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
    // Mount once so language toggles preserve rotation state without recreating WebGL context
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (webglFailed) {
    return <div className="flex h-full w-full items-center justify-center">{fallback}</div>;
  }

  return (
    <div className="relative flex h-[285px] w-full items-center justify-center sm:h-[310px]">
      {/* Subtle architectural reticle behind the floating 3D specimen */}
      <svg
        viewBox="0 0 320 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute inset-0 m-auto h-full max-h-[260px] w-full max-w-[320px] opacity-60"
        aria-hidden="true"
      >
        <circle cx="160" cy="130" r="108" stroke="#C9A44C" strokeOpacity="0.18" strokeWidth="1" />
        <circle
          cx="160"
          cy="130"
          r="86"
          stroke="#C9A44C"
          strokeOpacity="0.24"
          strokeWidth="0.75"
          strokeDasharray="4 6"
        />
        <line x1="36" y1="130" x2="284" y2="130" stroke="#C9A44C" strokeOpacity="0.12" strokeWidth="0.75" />
        <line x1="160" y1="16" x2="160" y2="244" stroke="#C9A44C" strokeOpacity="0.12" strokeWidth="0.75" />
        <path d="M52 46V36H62" stroke="#DFC076" strokeOpacity="0.45" strokeWidth="1" />
        <path d="M268 46V36H258" stroke="#DFC076" strokeOpacity="0.45" strokeWidth="1" />
        <path d="M52 214V224H62" stroke="#DFC076" strokeOpacity="0.45" strokeWidth="1" />
        <path d="M268 214V224H258" stroke="#DFC076" strokeOpacity="0.45" strokeWidth="1" />
      </svg>

      {/* Isolated WebGL mount container (no backdrop-blur overlays) */}
      <div
        ref={mountRef}
        className={`relative z-10 h-full w-full select-none transition-opacity duration-700 ease-out ${
          isReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Graceful loading silhouette until first frame paints */}
      {!isReady && (
        <div
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-35"
          aria-hidden="true"
        >
          {fallback}
        </div>
      )}

      {/* Whisper-quiet localized drag hint */}
      <span
        className={`pointer-events-none absolute bottom-1 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap text-[11px] tracking-wide text-[#B5AEA0] transition-opacity duration-300 ${
          isDragging || !isReady ? 'opacity-0' : 'opacity-75'
        }`}
      >
        {lang === 'ar' ? 'اسحب للتدوير 360°' : 'Glisser pour pivoter 360°'}
      </span>
    </div>
  );
}
