import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { GarmentSilhouette } from '../types/store';
import { resolveBrandBackground, resolveBrandLighting } from '../data/studioEnvironments';
import { StudioBackdropLayer } from './StudioBackdrop';
import { BuiltGarmentHandle, buildRealistic3DGarment } from '../three/garmentBuilder';
import { createContactShadowTexture } from '../three/fabricTextures';

interface Garment3DStageProps {
  brand: 'hellbound' | 'draken';
  designName: string;
  silhouette: GarmentSilhouette;
  silhouetteLabel: string;
  colorName: string;
  colorHex: string;
  frontArtworkUrl: string;
  backArtworkUrl: string;
  sleeveArtworkUrl: string;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0.16, 0.04, 2.88);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);
const MIN_CAM_DIST = 1.65;
const MAX_CAM_DIST = 4.4;

// Pre-allocated scratch vectors for smooth camera zoom/reset transitions
const _dirVec = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? '')
      : '';
    const isSoft = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return isSoft;
  } catch {
    return false;
  }
}

interface CameraTransition {
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  startTarget: THREE.Vector3;
  endTarget: THREE.Vector3;
  startTime: number;
  durationMs: number;
}

export function Garment3DStage({
  brand,
  designName,
  silhouette,
  silhouetteLabel,
  colorName,
  colorHex,
  frontArtworkUrl,
  backArtworkUrl,
  sleeveArtworkUrl,
}: Garment3DStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [isGarmentReady, setIsGarmentReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  // Refs holding persistent Three.js objects across renders
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const garmentHandleRef = useRef<BuiltGarmentHandle | null>(null);
  const rimLeftLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimRightLightRef = useRef<THREE.DirectionalLight | null>(null);
  const transitionRef = useRef<CameraTransition | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const buildIdRef = useRef<number>(0);

  // Single locked brand backdrop (no multi-backdrop selector)
  const studioBg = useMemo(
    () =>
      resolveBrandBackground(
        brand,
        brand === 'hellbound' ? 'hb-underground-garage' : 'dr-japanese-street'
      ),
    [brand]
  );
  const studioLighting = useMemo(
    () => resolveBrandLighting(brand, studioBg.defaultLighting),
    [brand, studioBg.defaultLighting]
  );

  // Initialize WebGLRenderer, Scene, PMREM Environment, Lights, and OrbitControls once
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const initWidth = Math.max(mount.clientWidth, 320);
    const initHeight = Math.max(mount.clientHeight, 360);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initWidth, initHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    mount.appendChild(canvas);

    const scene = new THREE.Scene();

    // Realistic studio HDR environment map for fabric sheen & metallic grommets/buttons
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(31, initWidth / initHeight, 0.1, 20);
    camera.position.copy(DEFAULT_CAM_POS);

    // Fashion Photography Studio Softbox Rig
    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x161310, 0.64);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6ec, 1.55);
    keyLight.position.set(1.65, 2.65, 2.45);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.radius = 4;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 8;
    keyLight.shadow.camera.left = -1.25;
    keyLight.shadow.camera.right = 1.25;
    keyLight.shadow.camera.top = 1.25;
    keyLight.shadow.camera.bottom = -1.25;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.018;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0ecff, 0.58);
    fillLight.position.set(-2.15, 0.9, 1.85);
    scene.add(fillLight);

    // Subtle studio floor bounce card lifting under-pocket and hem shadows
    const bounceLight = new THREE.DirectionalLight(0xf5f0e8, 0.28);
    bounceLight.position.set(0.0, -1.8, 1.6);
    scene.add(bounceLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const leftSoftbox = new THREE.RectAreaLight(0xfff6ea, 1.85, 2.2, 3.0);
      leftSoftbox.position.set(2.35, 0.55, 2.1);
      leftSoftbox.lookAt(0, 0, 0);
      scene.add(leftSoftbox);

      const rightSoftbox = new THREE.RectAreaLight(0xdce8ff, 1.15, 1.8, 2.6);
      rightSoftbox.position.set(-2.45, 0.35, 1.85);
      rightSoftbox.lookAt(0, 0, 0);
      scene.add(rightSoftbox);
    }

    const rimLeft = new THREE.DirectionalLight(
      brand === 'hellbound' ? 0xdc2626 : 0xd4af37,
      0.85
    );
    rimLeft.position.set(-1.95, 1.35, -2.15);
    scene.add(rimLeft);

    const rimRight = new THREE.DirectionalLight(
      brand === 'hellbound' ? 0xcbd5e1 : 0xbe123c,
      0.78
    );
    rimRight.position.set(1.95, 1.15, -2.1);
    scene.add(rimRight);

    // Soft studio ground contact shadow under hanging garment
    const contactShadowTex = createContactShadowTexture();
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const contactShadowGeom = new THREE.PlaneGeometry(1.55, 1.05);
    const contactShadowPlane = new THREE.Mesh(contactShadowGeom, contactShadowMat);
    contactShadowPlane.rotation.x = -Math.PI / 2;
    contactShadowPlane.position.set(0, -0.78, 0);
    scene.add(contactShadowPlane);

    // Full 360° Touch & Mouse OrbitControls
    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableRotate = true;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = MIN_CAM_DIST;
    controls.maxDistance = MAX_CAM_DIST;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.maxPolarAngle = Math.PI * 0.84;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.075;
    controls.rotateSpeed = 0.78;
    controls.zoomSpeed = 0.85;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };

    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;
    controlsRef.current = controls;
    rimLeftLightRef.current = rimLeft;
    rimRightLightRef.current = rimRight;

    // On-demand coalesced rendering loop (no idle 60fps burning)
    let rafId = 0;
    let softTimerId = 0;
    let disposed = false;

    const renderFrame = () => {
      rafId = 0;
      softTimerId = 0;
      if (disposed) return;

      let keepGoing = false;
      const trans = transitionRef.current;
      if (trans) {
        const elapsed = performance.now() - trans.startTime;
        const t = Math.min(1, elapsed / trans.durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        camera.position.lerpVectors(trans.startPos, trans.endPos, eased);
        controls.target.lerpVectors(trans.startTarget, trans.endTarget, eased);
        if (t >= 1) {
          transitionRef.current = null;
        } else {
          keepGoing = true;
        }
      }

      if (controls.update()) {
        keepGoing = true;
      }

      renderer.render(scene, camera);

      if (keepGoing) {
        scheduleRender();
      }
    };

    const scheduleRender = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        if (softTimerId) return;
        softTimerId = window.setTimeout(() => {
          softTimerId = 0;
          if (!disposed) {
            rafId = window.requestAnimationFrame(renderFrame);
          }
        }, 42);
      } else {
        if (rafId) return;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    requestRenderRef.current = scheduleRender;

    const onControlsStart = () => {
      transitionRef.current = null;
    };
    const onControlsChange = () => {
      scheduleRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed || !entries.length) return;
      const rect = entries[0].contentRect;
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      scheduleRender();
    });
    resizeObserver.observe(mount);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
      scheduleRender();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    scheduleRender();

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (softTimerId) window.clearTimeout(softTimerId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();

      if (garmentHandleRef.current) {
        scene.remove(garmentHandleRef.current.group);
        garmentHandleRef.current.dispose();
        garmentHandleRef.current = null;
      }

      contactShadowGeom.dispose();
      contactShadowMat.dispose();
      contactShadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (canvas.parentNode === mount) {
        mount.removeChild(canvas);
      }
    };
    // Intentionally initialize renderer once for life of stage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update brand-matched rim lights without recreating WebGL context
  useEffect(() => {
    if (rimLeftLightRef.current && rimRightLightRef.current) {
      rimLeftLightRef.current.color.setHex(brand === 'hellbound' ? 0xdc2626 : 0xd4af37);
      rimRightLightRef.current.color.setHex(brand === 'hellbound' ? 0xcbd5e1 : 0xbe123c);
      requestRenderRef.current();
    }
  }, [brand]);

  // Rebuild parametric 3D garment mesh & textures whenever silhouette, color, or artwork updates
  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    if (!scene || !renderer) return;

    const currentBuildId = ++buildIdRef.current;
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    buildRealistic3DGarment({
      brand,
      silhouette,
      colorHex,
      frontArtworkUrl,
      backArtworkUrl,
      sleeveArtworkUrl,
      maxAnisotropy,
    })
      .then((newHandle) => {
        if (currentBuildId !== buildIdRef.current || !sceneRef.current) {
          newHandle.dispose();
          return;
        }
        const prevHandle = garmentHandleRef.current;
        if (prevHandle) {
          sceneRef.current.remove(prevHandle.group);
          prevHandle.dispose();
        }
        garmentHandleRef.current = newHandle;
        sceneRef.current.add(newHandle.group);
        setIsGarmentReady(true);
        requestRenderRef.current();
      })
      .catch(() => {
        // Keep previous garment if texture load fails
      });
  }, [brand, silhouette, colorHex, frontArtworkUrl, backArtworkUrl, sleeveArtworkUrl]);

  const handleResetView = useCallback(() => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    transitionRef.current = {
      startPos: camera.position.clone(),
      endPos: DEFAULT_CAM_POS.clone(),
      startTarget: controls.target.clone(),
      endTarget: DEFAULT_TARGET.clone(),
      startTime: performance.now(),
      durationMs: 420,
    };
    requestRenderRef.current();
  }, []);

  const handleStepZoom = useCallback((direction: 'in' | 'out') => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    _dirVec.subVectors(camera.position, controls.target);
    const currentDist = _dirVec.length();
    const factor = direction === 'in' ? 0.84 : 1.18;
    const nextDist = Math.max(MIN_CAM_DIST, Math.min(MAX_CAM_DIST, currentDist * factor));
    _dirVec.normalize().multiplyScalar(nextDist);
    _targetGoal.copy(controls.target).add(_dirVec);

    transitionRef.current = {
      startPos: camera.position.clone(),
      endPos: _targetGoal.clone(),
      startTarget: controls.target.clone(),
      endTarget: controls.target.clone(),
      startTime: performance.now(),
      durationMs: 240,
    };
    requestRenderRef.current();
  }, []);

  const isDraken = brand === 'draken';
  const hudPillBg = isDraken
    ? 'bg-[#120f0c]/92 border-[#3b301f] text-[#f3ebd7]'
    : 'bg-[#111115]/92 border-zinc-800 text-zinc-100';

  return (
    <div
      className={`relative w-full aspect-[4/4.6] sm:aspect-[4/4.2] border overflow-hidden select-none ${
        isDraken ? 'border-[#332a1b] bg-[#080706]' : 'border-zinc-800 bg-[#09090b]'
      }`}
    >
      {/* Single Studio Atmospheric Backdrop Locked to Brand */}
      <StudioBackdropLayer
        preset={studioBg}
        lighting={studioLighting}
        customBackgroundUrl=""
        bgBlur={2}
        bgBrightness={76}
      />

      {/* Interactive 3D Garment WebGL Viewport */}
      <div
        ref={mountRef}
        className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing touch-none"
        aria-label={`Interactive 3D ${designName} ${silhouetteLabel} preview. Drag to rotate 360 degrees and scroll to zoom.`}
      />

      {/* Loading / Context-Loss Guard */}
      {(!isGarmentReady || contextLost) && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/45 pointer-events-none">
          <span className="text-xs uppercase tracking-[0.22em] text-zinc-300">
            {contextLost ? 'Restoring 3D Studio...' : 'Preparing 3D Garment...'}
          </span>
        </div>
      )}

      {/* Minimal Top-Left Garment Identity Label (No backdrop-blur over WebGL) */}
      <div className="absolute top-3.5 left-3.5 z-20 pointer-events-none">
        <div className={`px-3 py-1.5 border text-[11px] uppercase tracking-[0.16em] ${hudPillBg}`}>
          <span className="font-semibold">{designName}</span>
          <span className="mx-1.5 opacity-45">·</span>
          <span className="opacity-85">{silhouetteLabel}</span>
          <span className="mx-1.5 opacity-45">·</span>
          <span className="opacity-85">{colorName}</span>
        </div>
      </div>

      {/* Minimal Bottom Interaction Hint & Zoom / Reset Controls */}
      <div className="absolute bottom-3.5 inset-x-3.5 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className={`px-3 py-1.5 border text-[11px] tracking-wide ${hudPillBg}`}>
          Drag 360° to inspect front, back &amp; sides · Scroll or pinch to zoom
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => handleStepZoom('out')}
            title="Zoom out"
            aria-label="Zoom out"
            className={`p-2 border transition-colors hover:border-current ${hudPillBg}`}
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleStepZoom('in')}
            title="Zoom in"
            aria-label="Zoom in"
            className={`p-2 border transition-colors hover:border-current ${hudPillBg}`}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            title="Reset 3D view"
            className={`px-3 py-1.5 border text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors hover:border-current ${hudPillBg}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset View</span>
          </button>
        </div>
      </div>
    </div>
  );
}
