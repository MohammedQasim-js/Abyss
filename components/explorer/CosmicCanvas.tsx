'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { SceneId } from '@/lib/types';
import {
  buildCelestialScene,
  createStarfieldInstancedMesh,
  type BuiltSceneRig,
} from '@/lib/three/scene-builders';
import { useAbyssMotionPreference } from '@/components/motion/Reveal';
import { observeRenderActivity } from '@/lib/browser/render-activity';

interface CosmicCanvasProps {
  sceneId: SceneId;
  selectedObjectId: string | null;
  focusTrigger: number;
  resetCameraTrigger: number;
  isPlaying: boolean;
  timeScale: number;
  showOrbits: boolean;
  onSelectObject: (objectId: string) => void;
}

// Reusable scratch vectors (zero per-frame allocations)
const _targetWorldPos = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _offsetDir = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export default function CosmicCanvas({
  sceneId,
  selectedObjectId,
  focusTrigger,
  resetCameraTrigger,
  isPlaying,
  timeScale,
  showOrbits,
  onSelectObject,
}: CosmicCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextError, setContextError] = useState<string | null>(null);
  const reducedMotion = useAbyssMotionPreference();

  // Store mutable props in refs so React UI updates never tear down WebGLRenderer
  const stateRef = useRef({
    sceneId,
    selectedObjectId,
    isPlaying,
    timeScale,
    showOrbits,
    onSelectObject,
    reducedMotion,
  });

  useEffect(() => {
    stateRef.current = {
      sceneId,
      selectedObjectId,
      isPlaying,
      timeScale,
      showOrbits,
      onSelectObject,
      reducedMotion,
    };
  }, [
    sceneId,
    selectedObjectId,
    isPlaying,
    timeScale,
    showOrbits,
    onSelectObject,
    reducedMotion,
  ]);

  // Bridge imperative actions (scene switch, camera focus, camera reset)
  const actionsRef = useRef<{
    switchScene?: (nextId: SceneId) => void;
    focusObject?: (objectId: string | null) => void;
    resetCamera?: () => void;
    wake?: () => void;
  }>({});

  useEffect(() => {
    actionsRef.current.wake?.();
  }, [reducedMotion, showOrbits, isPlaying, timeScale]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() =>
        setContextError('WebGL rendering is unavailable in this browser.')
      );
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = false;

    const initWidth = Math.max(container.clientWidth, 320);
    const initHeight = Math.max(container.clientHeight, 320);
    renderer.setSize(initWidth, initHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b0f14');
    scene.fog = new THREE.FogExp2('#0b0f14', 0.0022);

    // Mandatory studio PBR environment map via RoomEnvironment + PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced 3-point warm/cool astronomical lighting rig
    const keyLight = new THREE.DirectionalLight(0xffe7c2, 2.4);
    keyLight.position.set(18, 22, 16);
    scene.add(keyLight);

    const hemiFill = new THREE.HemisphereLight(0x7ca2ff, 0x161936, 0.85);
    scene.add(hemiFill);

    const rimLight = new THREE.DirectionalLight(0x7c5cff, 0.95);
    rimLight.position.set(-22, -8, -18);
    scene.add(rimLight);

    const centralPoint = new THREE.PointLight(0xffcf87, 3.2, 75, 1.3);
    centralPoint.position.set(0, 0, 0);
    scene.add(centralPoint);

    // Persistent instanced starfield
    const starfield = createStarfieldInstancedMesh(820);
    scene.add(starfield);

    const camera = new THREE.PerspectiveCamera(46, initWidth / initHeight, 0.1, 350);
    camera.position.set(0, 18, 32);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.minDistance = 3.2;
    controls.maxDistance = 85;
    controls.rotateSpeed = 0.7;

    let activeRig: BuiltSceneRig | null = null;
    let mountedSceneId: SceneId | null = null;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const gl = renderer.getContext();
    const gl2 =
      typeof WebGL2RenderingContext !== 'undefined' &&
      gl instanceof WebGL2RenderingContext
        ? gl
        : null;

    let disposed = false;
    let renderActive = false;
    let frameId: number | null = null;
    let frameKind: 'raf' | 'timeout' | null = null;
    let pendingSync: WebGLSync | null = null;
    let lastTime = performance.now();

    // Smooth camera transition goal (cancelled on arrival or manual OrbitControls start)
    let transitionActive = false;
    let programmaticUpdate = false;
    const goalCamPos = new THREE.Vector3();
    const goalTarget = new THREE.Vector3();

    const onControlStart = () => {
      transitionActive = false;
    };
    const onControlChange = () => {
      if (!programmaticUpdate) scheduleFrame();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const mountScene = (nextSceneId: SceneId) => {
      if (activeRig && mountedSceneId === nextSceneId) return;
      if (activeRig) {
        scene.remove(activeRig.root);
        activeRig.dispose();
        activeRig = null;
      }
      activeRig = buildCelestialScene(nextSceneId, maxAniso);
      mountedSceneId = nextSceneId;
      activeRig.orbitLinesGroup.visible = stateRef.current.showOrbits;
      scene.add(activeRig.root);

      // Update central illumination tone per scene
      if (nextSceneId === 'trappist-1') {
        centralPoint.color.setHex(0xe86c4a);
        centralPoint.intensity = 3.6;
      } else if (nextSceneId === 'crab-pulsar') {
        centralPoint.color.setHex(0x6ecbff);
        centralPoint.intensity = 3.2;
      } else if (nextSceneId === 'sagittarius-a') {
        centralPoint.color.setHex(0xf2a54b);
        centralPoint.intensity = 3.4;
      } else {
        centralPoint.color.setHex(0xffd28f);
        centralPoint.intensity = 3.2;
      }

      camera.position.copy(activeRig.defaultCameraPos);
      controls.target.copy(activeRig.defaultCameraTarget);
      programmaticUpdate = true;
      controls.update();
      programmaticUpdate = false;
      transitionActive = false;
      scheduleFrame();
    };

    const focusOnObject = (objectId: string | null) => {
      if (!activeRig || !objectId) return;
      const anchor = activeRig.focusAnchors.get(objectId);
      if (!anchor) return;
      anchor.target.getWorldPosition(_targetWorldPos);
      goalTarget.copy(_targetWorldPos);

      _offsetDir.copy(camera.position).sub(controls.target);
      if (_offsetDir.lengthSq() < 0.01) {
        _offsetDir.set(0.6, 0.45, 0.85);
      }
      _offsetDir.normalize();
      goalCamPos
        .copy(_targetWorldPos)
        .addScaledVector(_offsetDir, anchor.viewDistance);
      goalCamPos.y = Math.max(goalCamPos.y, _targetWorldPos.y + anchor.viewDistance * 0.28);
      if (stateRef.current.reducedMotion) {
        camera.position.copy(goalCamPos);
        controls.target.copy(goalTarget);
        transitionActive = false;
        programmaticUpdate = true;
        controls.update();
        programmaticUpdate = false;
      } else {
        transitionActive = true;
      }
      scheduleFrame();
    };

    const resetCameraView = () => {
      if (!activeRig) return;
      goalCamPos.copy(activeRig.defaultCameraPos);
      goalTarget.copy(activeRig.defaultCameraTarget);
      if (stateRef.current.reducedMotion) {
        camera.position.copy(goalCamPos);
        controls.target.copy(goalTarget);
        transitionActive = false;
        programmaticUpdate = true;
        controls.update();
        programmaticUpdate = false;
      } else {
        transitionActive = true;
      }
      scheduleFrame();
    };

    actionsRef.current = {
      switchScene: mountScene,
      focusObject: focusOnObject,
      resetCamera: resetCameraView,
      wake: scheduleFrame,
    };

    mountScene(stateRef.current.sceneId);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting on clean click (distinguished from orbit drag)
    const raycaster = new THREE.Raycaster();
    let pointerDownX = 0;
    let pointerDownY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!activeRig) return;
      const moveDist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moveDist > 6) return; // Ignore drag gestures

      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(activeRig.interactables, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.objectId as string | undefined;
        if (hitId) {
          stateRef.current.onSelectObject(hitId);
          focusOnObject(hitId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextError('3D graphics context was interrupted. Attempting recovery...');
    };
    const onContextRestored = () => {
      setContextError(null);
      scheduleFrame();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      scheduleFrame();
    });
    resizeObserver.observe(container);

    // On-demand loop: paused offscreen/hidden, and static under reduced motion
    // unless the user orbits, focuses, or resets the camera.
    function clearScheduledFrame() {
      if (frameId !== null) {
        if (frameKind === 'raf') window.cancelAnimationFrame(frameId);
        else window.clearTimeout(frameId);
        frameId = null;
        frameKind = null;
      }
      if (pendingSync) {
        if (gl2) gl2.deleteSync(pendingSync);
        pendingSync = null;
      }
    }

    function runTickFromTimeout() {
      frameId = null;
      frameKind = null;
      tick();
    }

    function scheduleAfterDraw() {
      // Mandatory software-WebGL pacing: wait for the GPU fence and throttle.
      if (gl2) {
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        pendingSync = sync;
        gl2.flush();
        const poll = () => {
          frameId = null;
          frameKind = null;
          if (disposed || !renderActive) {
            if (sync) gl2.deleteSync(sync);
            if (pendingSync === sync) pendingSync = null;
            return;
          }
          const status = sync ? gl2.getSyncParameter(sync, gl2.SYNC_STATUS) : gl2.SIGNALED;
          if (status === gl2.UNSIGNALED) {
            frameKind = 'timeout';
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl2.deleteSync(sync);
            if (pendingSync === sync) pendingSync = null;
            frameKind = 'timeout';
            frameId = window.setTimeout(runTickFromTimeout, 85);
          }
        };
        frameKind = 'timeout';
        frameId = window.setTimeout(poll, 6);
      } else {
        frameKind = 'timeout';
        frameId = window.setTimeout(runTickFromTimeout, 100);
      }
    }

    function queueNextTick() {
      if (disposed || !renderActive || frameId !== null) return;
      if (isSoftwareGl) {
        scheduleAfterDraw();
      } else {
        frameKind = 'raf';
        frameId = window.requestAnimationFrame(tick);
      }
    }

    function scheduleFrame() {
      if (disposed || !renderActive || frameId !== null) return;
      lastTime = performance.now();
      queueNextTick();
    }

    function tick() {
      frameId = null;
      frameKind = null;
      if (disposed || !renderActive) return;

      const now = performance.now();
      const dt = Math.min(0.08, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const cur = stateRef.current;
      if (activeRig) {
        activeRig.orbitLinesGroup.visible = cur.showOrbits;
        if (cur.isPlaying && !cur.reducedMotion) {
          activeRig.update(dt, now / 1000, cur.timeScale);
        }
      }

      if (transitionActive) {
        if (cur.reducedMotion) {
          camera.position.copy(goalCamPos);
          controls.target.copy(goalTarget);
          transitionActive = false;
        } else {
          const factor = 1 - Math.exp(-5.5 * dt);
          _desiredCamPos.copy(goalCamPos);
          camera.position.lerp(_desiredCamPos, factor);
          controls.target.lerp(goalTarget, factor);
          if (
            camera.position.distanceToSquared(goalCamPos) < 0.02 &&
            controls.target.distanceToSquared(goalTarget) < 0.02
          ) {
            camera.position.copy(goalCamPos);
            controls.target.copy(goalTarget);
            transitionActive = false;
          }
        }
      }

      programmaticUpdate = true;
      const controlsChanged = controls.update();
      programmaticUpdate = false;
      renderer.render(scene, camera);

      const continueMotion =
        (stateRef.current.isPlaying && !stateRef.current.reducedMotion) ||
        transitionActive;
      if (continueMotion || controlsChanged) {
        queueNextTick();
      }
    }

    const stopObserving = observeRenderActivity(container, (active) => {
      renderActive = active;
      if (!active) {
        clearScheduledFrame();
        return;
      }
      scheduleFrame();
    });

    return () => {
      disposed = true;
      renderActive = false;
      stopObserving();
      clearScheduledFrame();
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      if (activeRig) {
        activeRig.dispose();
      }
      starfield.geometry.dispose();
      (starfield.material as THREE.Material).dispose();
      envTarget.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Switch scene without recreating WebGLRenderer
  useEffect(() => {
    actionsRef.current.switchScene?.(sceneId);
  }, [sceneId]);

  // Focus selected object when requested via UI
  useEffect(() => {
    if (focusTrigger > 0 && selectedObjectId) {
      actionsRef.current.focusObject?.(selectedObjectId);
    }
  }, [focusTrigger, selectedObjectId]);

  // Reset camera on trigger
  useEffect(() => {
    if (resetCameraTrigger > 0) {
      actionsRef.current.resetCamera?.();
    }
  }, [resetCameraTrigger]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0b0f14]">
      <div
        ref={mountRef}
        data-testid="cosmic-webgl-canvas"
        data-scene={sceneId}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />
      {contextError && (
        <div
          role="alert"
          className="absolute inset-0 flex items-center justify-center bg-[#0b0f14]/95 p-6 text-center"
        >
          <div className="max-w-md border border-[#96a1aa]/20 bg-[#151c24] p-6 rounded-[4px]">
            <p className="font-display text-lg font-semibold text-[#f1e9d8]">
              3D Observatory Fallback
            </p>
            <p className="mt-2 text-sm text-[#96a1aa]">{contextError}</p>
          </div>
        </div>
      )}
    </div>
  );
}
