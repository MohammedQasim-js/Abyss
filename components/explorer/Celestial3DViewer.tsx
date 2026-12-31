'use client';

import * as React from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Box,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ScanEye,
} from 'lucide-react';
import type { ExplorerModelPreset } from '@/lib/data/explorer-objects';
import { useAbyssMotionPreference } from '@/components/motion/Reveal';
import { observeRenderActivity } from '@/lib/browser/render-activity';
import { buildExplorerObjectRig, type ObjectViewerRig } from '@/lib/three/object-viewers';
import { cn } from '@/lib/utils';

type CameraViewPreset = 'overview' | 'equatorial' | 'polar';

const CAMERA_VIEW_ORDER: readonly CameraViewPreset[] = [
  'overview',
  'equatorial',
  'polar',
];

const CAMERA_VIEW_LABELS: Record<CameraViewPreset, string> = {
  overview: 'Overview',
  equatorial: 'Equatorial',
  polar: 'Polar',
};

export interface Celestial3DViewerProps {
  preset: ExplorerModelPreset;
  title: string;
  subtitle?: string;
  illustrativeLabel?: string;
  heightClassName?: string;
  className?: string;
  compactControls?: boolean;
  hideTitleOverlay?: boolean;
}

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const rendererName = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '');
      if (/SwiftShader|llvmpipe|Software|Mesa OffScreen/i.test(rendererName)) return true;
    }
    const vendor = String(gl.getParameter(gl.RENDERER) ?? '');
    return /SwiftShader|llvmpipe|Software/i.test(vendor);
  } catch {
    return false;
  }
}

const HUD_PANEL_CLASS =
  'rounded-[4px] border border-white/12 bg-[#070b0f]/78 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md';

const HUD_BUTTON_CLASS =
  'inline-flex h-7 items-center gap-1 rounded-[3px] px-2 text-[11px] font-medium text-[#f1e9d8] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3a64b]/70 whitespace-nowrap shrink-0';

const CAMERA_BUTTON_CLASS =
  'rounded-[3px] px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3a64b]/70 whitespace-nowrap shrink-0';

export default function Celestial3DViewer({
  preset,
  title,
  subtitle,
  illustrativeLabel = 'Illustrative 3D visualization',
  heightClassName = 'h-[400px] sm:h-[460px]',
  className,
  compactControls = false,
  hideTitleOverlay = false,
}: Celestial3DViewerProps) {
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);
  const canvasHostRef = React.useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = React.useState(true);
  const [isReady, setIsReady] = React.useState(false);
  const [viewSelection, setViewSelection] = React.useState<{
    preset: ExplorerModelPreset;
    view: CameraViewPreset;
  }>({ preset, view: 'overview' });
  const activeView: CameraViewPreset =
    viewSelection.preset === preset ? viewSelection.view : 'overview';
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [fallbackFullscreen, setFallbackFullscreen] = React.useState(false);
  const [webglError, setWebglError] = React.useState<string | null>(null);
  const reducedMotion = useAbyssMotionPreference();
  const reducedMotionRef = React.useRef(reducedMotion);
  const wakeFrameRef = React.useRef<() => void>(() => {});

  const isPlayingRef = React.useRef(isPlaying);
  React.useEffect(() => {
    isPlayingRef.current = isPlaying;
    wakeFrameRef.current();
  }, [isPlaying]);
  React.useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    wakeFrameRef.current();
  }, [reducedMotion]);

  const cameraGoalRef = React.useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(0, 2, 9),
    target: new THREE.Vector3(0, 0, 0),
    active: false,
  });

  const rigRef = React.useRef<ObjectViewerRig | null>(null);

  const applyCameraPreset = React.useCallback(
    (view: CameraViewPreset) => {
      const rig = rigRef.current;
      if (!rig) return;
      setViewSelection({ preset, view });
      const nextPos =
        view === 'equatorial'
          ? rig.equatorialCameraPos
          : view === 'polar'
            ? rig.polarCameraPos
            : rig.defaultCameraPos;
      cameraGoalRef.current.pos.copy(nextPos);
      cameraGoalRef.current.target.copy(rig.defaultTarget);
      cameraGoalRef.current.active = true;
      wakeFrameRef.current();
    },
    [preset]
  );

  const handleResetCamera = React.useCallback(() => {
    applyCameraPreset('overview');
  }, [applyCameraPreset]);

  const handleCycleCameraView = React.useCallback(() => {
    const nextIndex = (CAMERA_VIEW_ORDER.indexOf(activeView) + 1) % CAMERA_VIEW_ORDER.length;
    applyCameraPreset(CAMERA_VIEW_ORDER[nextIndex]);
  }, [activeView, applyCameraPreset]);

  const handleToggleFullscreen = React.useCallback(async () => {
    const el = wrapperRef.current;
    if (!el) return;

    if (fallbackFullscreen) {
      setFallbackFullscreen(false);
      setIsFullscreen(false);
      return;
    }

    if (document.fullscreenElement === el) {
      try {
        await document.exitFullscreen();
      } catch {
        setIsFullscreen(false);
      }
      return;
    }

    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
        setIsFullscreen(true);
        return;
      }
    } catch {
      // Iframe environments may block native Fullscreen API; fall back cleanly to fixed-inset mode
    }
    setFallbackFullscreen(true);
    setIsFullscreen(true);
  }, [fallbackFullscreen]);

  React.useEffect(() => {
    const onFsChange = () => {
      const active = document.fullscreenElement === wrapperRef.current;
      setIsFullscreen(active || fallbackFullscreen);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fallbackFullscreen) {
        setFallbackFullscreen(false);
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [fallbackFullscreen]);

  React.useEffect(() => {
    const container = canvasHostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;
    let disposed = false;
    let renderActive = false;
    let framePending = false;
    let rafId = 0;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    let pendingSync: WebGLSync | null = null;
    let programmaticUpdate = false;

    queueMicrotask(() => {
      if (!disposed) setIsReady(false);
    });

    try {
      const probeCanvas = document.createElement('canvas');
      const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!probeGl) {
        throw new Error('WebGL context unavailable.');
      }
      isSoftwareGl = detectSoftwareWebGL(probeGl);
      probeGl.getExtension('WEBGL_lose_context')?.loseContext();

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
        alpha: false,
      });
    } catch {
      queueMicrotask(() => {
        setWebglError(
          'Interactive 3D rendering is unavailable in this browser environment. Switch to the Observatory Image tab to inspect this celestial object.'
        );
      });
      return;
    }

    queueMicrotask(() => setWebglError(null));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    const initialW = Math.max(container.clientWidth, 320);
    const initialH = Math.max(container.clientHeight, 260);
    renderer.setSize(initialW, initialH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090d12');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.52;

    const hemiLight = new THREE.HemisphereLight(0xb8c8ff, 0x161a36, 0.72);
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.35);
    keyLight.position.set(16, 12, 18);
    const rimLight = new THREE.DirectionalLight(0x50c6e8, 0.85);
    rimLight.position.set(-14, -6, -14);
    scene.add(hemiLight, keyLight, rimLight);

    const camera = new THREE.PerspectiveCamera(44, initialW / initialH, 0.1, 420);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.075;
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.enableRotate = true;
    controls.rotateSpeed = 0.78;
    controls.zoomSpeed = 0.9;
    controls.panSpeed = 0.65;

    const onControlsStart = () => {
      cameraGoalRef.current.active = false;
    };
    const onControlsChange = () => {
      if (!programmaticUpdate) scheduleFrame();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const rig = buildExplorerObjectRig(preset, maxAniso);
    rigRef.current = rig;
    scene.add(rig.root);

    camera.position.copy(rig.defaultCameraPos);
    controls.target.copy(rig.defaultTarget);
    controls.minDistance = rig.minDistance;
    controls.maxDistance = rig.maxDistance;
    controls.update();

    cameraGoalRef.current.pos.copy(rig.defaultCameraPos);
    cameraGoalRef.current.target.copy(rig.defaultTarget);
    cameraGoalRef.current.active = false;

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      scheduleFrame();
    });
    resizeObserver.observe(container);

    const glCtx = renderer.getContext();
    const isWebGL2 =
      typeof WebGL2RenderingContext !== 'undefined' && glCtx instanceof WebGL2RenderingContext;

    function clearPendingFrame() {
      framePending = false;
      cancelAnimationFrame(rafId);
      rafId = 0;
      if (idleTimer !== null) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
      if (pendingSync) {
        if (isWebGL2) (glCtx as WebGL2RenderingContext).deleteSync(pendingSync);
        pendingSync = null;
      }
    }

    function scheduleAfterDraw(next: () => void) {
      if (disposed || !renderActive) {
        framePending = false;
        return;
      }
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          next();
        });
        return;
      }
      if (isWebGL2) {
        const gl2 = glCtx as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        pendingSync = sync;
        if (sync) {
          gl2.flush();
          const poll = () => {
            idleTimer = null;
            if (disposed || !renderActive) {
              gl2.deleteSync(sync);
              if (pendingSync === sync) pendingSync = null;
              framePending = false;
              return;
            }
            const status = gl2.clientWaitSync(sync, 0, 0);
            if (status === gl2.TIMEOUT_EXPIRED) {
              idleTimer = setTimeout(poll, 14);
            } else {
              gl2.deleteSync(sync);
              if (pendingSync === sync) pendingSync = null;
              idleTimer = setTimeout(() => {
                idleTimer = null;
                if (disposed || !renderActive) {
                  framePending = false;
                  return;
                }
                rafId = requestAnimationFrame(() => {
                  rafId = 0;
                  next();
                });
              }, 85);
            }
          };
          idleTimer = setTimeout(poll, 14);
          return;
        }
      }
      idleTimer = setTimeout(() => {
        idleTimer = null;
        if (disposed || !renderActive) {
          framePending = false;
          return;
        }
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          next();
        });
      }, 95);
    }

    function scheduleFrame() {
      if (disposed || !renderActive || framePending) return;
      framePending = true;
      scheduleAfterDraw(tick);
    }

    const startTimeMs = performance.now();
    let lastTimeMs = startTimeMs;

    function tick() {
      framePending = false;
      if (disposed || !renderActive) return;
      const nowMs = performance.now();
      const dt = Math.min(Math.max((nowMs - lastTimeMs) / 1000, 0), 0.05);
      lastTimeMs = nowMs;
      const elapsed = (nowMs - startTimeMs) / 1000;

      if (cameraGoalRef.current.active) {
        if (reducedMotionRef.current) {
          camera.position.copy(cameraGoalRef.current.pos);
          controls.target.copy(cameraGoalRef.current.target);
          cameraGoalRef.current.active = false;
        } else {
          const alpha = 1 - Math.exp(-dt * 7.5);
          camera.position.lerp(cameraGoalRef.current.pos, alpha);
          controls.target.lerp(cameraGoalRef.current.target, alpha);
          if (
            camera.position.distanceTo(cameraGoalRef.current.pos) < 0.06 &&
            controls.target.distanceTo(cameraGoalRef.current.target) < 0.04
          ) {
            camera.position.copy(cameraGoalRef.current.pos);
            controls.target.copy(cameraGoalRef.current.target);
            cameraGoalRef.current.active = false;
          }
        }
      }

      const autoMotion = isPlayingRef.current && !reducedMotionRef.current;
      rig.update(dt, elapsed, autoMotion);
      programmaticUpdate = true;
      const controlsChanged = controls.update();
      programmaticUpdate = false;
      renderer.render(scene, camera);

      if (autoMotion || cameraGoalRef.current.active || controlsChanged) {
        framePending = true;
        scheduleAfterDraw(tick);
      }
    }

    wakeFrameRef.current = scheduleFrame;
    const stopObserving = observeRenderActivity(container, (active) => {
      renderActive = active;
      if (!active) {
        clearPendingFrame();
        return;
      }
      lastTimeMs = performance.now();
      scheduleFrame();
    });

    renderer.render(scene, camera);
    queueMicrotask(() => {
      if (!disposed) setIsReady(true);
    });

    return () => {
      disposed = true;
      renderActive = false;
      clearPendingFrame();
      stopObserving();
      wakeFrameRef.current = () => {};
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      rig.dispose();
      rigRef.current = null;
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [preset]);

  return (
    <div
      ref={wrapperRef}
      data-testid="celestial-3d-viewer"
      data-preset={preset}
      data-fullscreen={isFullscreen ? 'true' : 'false'}
      className={cn(
        'relative isolate overflow-hidden border border-[#96a1aa]/18 bg-[#090d12] shadow-[0_30px_80px_-42px_rgba(5,_8,_11,0.97),0_0_64px_-36px_rgba(227,_166,_75,0.5)]',
        fallbackFullscreen
          ? 'fixed inset-0 z-50 h-screen w-screen rounded-none border-0'
          : cn('rounded-[6px]', heightClassName),
        className
      )}
    >
      {/* Live Three.js canvas */}
      <div
        ref={canvasHostRef}
        aria-label={`Interactive 3D model of ${title}`}
        className="h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
      />

      {/* Cinematic atmospheric framing over the canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(120%_92%_at_50%_46%,transparent_50%,rgba(5,_8,_11,0.58)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#05080b]/60 via-[#05080b]/18 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-[#05080b]/72 via-[#05080b]/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 z-10 rounded-[4px] ring-1 ring-white/5"
      />

      {/* Instrument viewport corner brackets */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-3 z-10 hidden sm:block">
        <span className="absolute top-0 left-0 h-4 w-4 rounded-tl-[4px] border-t border-l border-[#62c7d6]/45" />
        <span className="absolute top-0 right-0 h-4 w-4 rounded-tr-[4px] border-t border-r border-[#62c7d6]/45" />
        <span className="absolute bottom-0 left-0 h-4 w-4 rounded-bl-[4px] border-b border-l border-[#e3a64b]/45" />
        <span className="absolute right-0 bottom-0 h-4 w-4 rounded-br-[4px] border-r border-b border-[#e3a64b]/45" />
      </div>

      {/* WebGL fallback */}
      {webglError && (
        <div
          role="alert"
          className="absolute inset-0 z-30 flex items-center justify-center bg-[#0b0f14]/96 p-6 text-center"
        >
          <div className="flex max-w-md flex-col items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-[6px] border border-[#e3a64b]/25 bg-[#e3a64b]/10 text-[#e3a64b]">
              <Box className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="font-display text-sm font-semibold tracking-[-0.01em] text-[#f1e9d8]">
              3D observatory stage unavailable
            </p>
            <p className="text-sm leading-relaxed text-[#96a1aa]">{webglError}</p>
          </div>
        </div>
      )}

      {/* Stage initializing indicator */}
      {!isReady && !webglError && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#05080b]/78 p-6 backdrop-blur-[2px]"
        >
          <span className="relative flex h-12 w-12 items-center justify-center rounded-[6px] border border-white/12 bg-[#070b0f]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-[6px] bg-[#e3a64b]/20"
            />
            <Loader2 className="h-5 w-5 animate-spin text-[#62c7d6]" aria-hidden="true" />
          </span>
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#c9c6b8] uppercase">
            Initializing 3D Stage
          </p>
          <span
            aria-hidden="true"
            className="block h-1 w-36 overflow-hidden rounded-full bg-[#0b0f14]"
          >
            <span className="block h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-[#e3a64b] via-[#e3a64b] to-[#62c7d6]" />
          </span>
        </div>
      )}

      {/* Top HUD: title overlay + primary controls */}
      <div
        className={cn(
          'pointer-events-none absolute top-3 right-3 left-3 z-20 flex flex-wrap items-start gap-2 sm:top-4 sm:right-4 sm:left-4',
          hideTitleOverlay ? 'justify-end' : 'justify-between'
        )}
      >
        {!hideTitleOverlay && (
          <div className={cn('pointer-events-auto min-w-0 max-w-[70%] px-3 py-2 sm:max-w-[55%]', HUD_PANEL_CLASS)}>
            <p className="font-mono text-[9px] tracking-[0.14em] text-[#8ad6e2] uppercase">
              3D Observatory Stage
            </p>
            <p className="mt-0.5 truncate font-display text-sm leading-tight font-semibold text-[#f1e9d8]">
              {title}
            </p>
            {subtitle && (
              <p className="mt-0.5 truncate font-mono text-[10px] text-[#62c7d6]">{subtitle}</p>
            )}
          </div>
        )}

        <div className="pointer-events-auto ml-auto flex flex-wrap items-center justify-end gap-1.5">
          {!compactControls && (
            <button
              type="button"
              onClick={handleCycleCameraView}
              aria-label={`Camera angle: ${CAMERA_VIEW_LABELS[activeView]}. Switch camera view`}
              title={`Camera: ${CAMERA_VIEW_LABELS[activeView]} (tap to switch)`}
              className={cn('inline-flex h-9 items-center gap-1.5 px-2.5 text-[11px] font-medium text-[#f1e9d8] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3a64b]/70 sm:hidden', HUD_PANEL_CLASS)}
            >
              <ScanEye className="h-4 w-4 text-[#62c7d6]" aria-hidden="true" />
              <span>{CAMERA_VIEW_LABELS[activeView]}</span>
            </button>
          )}

          <div className={cn('flex items-center gap-1 p-1', HUD_PANEL_CLASS)}>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              disabled={reducedMotion}
              aria-label={
                reducedMotion
                  ? 'Auto-motion reduced by motion preference'
                  : isPlaying
                    ? 'Pause 3D motion'
                    : 'Play 3D motion'
              }
              title={
                reducedMotion
                  ? 'Auto-motion reduced. Drag to rotate manually.'
                  : isPlaying
                    ? 'Pause motion'
                    : 'Play motion'
              }
              aria-pressed={isPlaying && !reducedMotion}
              className={cn(HUD_BUTTON_CLASS, reducedMotion && 'cursor-not-allowed opacity-55')}
            >
              {isPlaying && !reducedMotion ? (
                <Pause className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {reducedMotion ? 'Reduced' : isPlaying ? 'Pause' : 'Play'}
              </span>
            </button>

            <span aria-hidden="true" className="h-4 w-px bg-white/10" />

            <button
              type="button"
              onClick={handleResetCamera}
              aria-label="Reset camera"
              title="Reset camera to overview"
              className={HUD_BUTTON_CLASS}
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
              <span className="hidden md:inline">Reset</span>
            </button>

            <span aria-hidden="true" className="h-4 w-px bg-white/10" />

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              className={HUD_BUTTON_CLASS}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5 text-[#8ad6e2]" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 text-[#8ad6e2]" aria-hidden="true" />
              )}
              <span className="hidden md:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom HUD: camera presets + cue/illustrative labels */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-col gap-2 sm:inset-x-4 sm:bottom-4">
        {!compactControls && (
          <div
            role="group"
            aria-label="Camera angle presets"
            className={cn(
              'pointer-events-auto hidden w-fit items-center gap-0.5 p-1 sm:flex',
              HUD_PANEL_CLASS
            )}
          >
            {CAMERA_VIEW_ORDER.map((view) => (
              <button
                key={view}
                type="button"
                aria-pressed={activeView === view}
                onClick={() => applyCameraPreset(view)}
                title={`Switch to ${CAMERA_VIEW_LABELS[view].toLowerCase()} camera view`}
                className={cn(
                  CAMERA_BUTTON_CLASS,
                  activeView === view
                    ? 'bg-[#e3a64b] text-[#f1e9d8] shadow-[0_0_18px_-4px_rgba(227,_166,_75,0.85)]'
                    : 'text-[#96a1aa] hover:bg-white/10 hover:text-[#f1e9d8]'
                )}
              >
                {CAMERA_VIEW_LABELS[view]}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#e3a64b]/30 bg-[#070b0f]/80 px-2.5 py-1 text-[10px] text-[#e3a64b] shadow-[0_12px_28px_-18px_rgba(0,0,0,0.9)] backdrop-blur-md">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#e3a64b] shadow-[0_0_8px_rgba(227,_166,_75,0.8)]"
            />
            {illustrativeLabel}
          </span>
          <span className="hidden items-center gap-1.5 rounded-[3px] border border-white/10 bg-[#070b0f]/72 px-2.5 py-1 font-mono text-[10px] text-[#96a1aa] shadow-[0_12px_28px_-18px_rgba(0,0,0,0.9)] backdrop-blur-md sm:inline-flex">
            <span className="text-[#8ad6e2]">Drag</span> orbit
            <span aria-hidden="true" className="text-white/20">
              ·
            </span>
            <span className="text-[#8ad6e2]">Scroll</span> zoom
            <span aria-hidden="true" className="text-white/20">
              ·
            </span>
            <span className="text-[#8ad6e2]">Right-drag</span> pan
          </span>
        </div>
      </div>
    </div>
  );
}
