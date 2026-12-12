'use client';

import * as React from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { ExplorerModelPreset } from '@/lib/data/explorer-objects';
import { buildExplorerObjectRig, type ObjectViewerRig } from '@/lib/three/object-viewers';
import { cn } from '@/lib/utils';

type CameraViewPreset = 'overview' | 'equatorial' | 'polar';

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
  const [viewSelection, setViewSelection] = React.useState<{
    preset: ExplorerModelPreset;
    view: CameraViewPreset;
  }>({ preset, view: 'overview' });
  const activeView: CameraViewPreset =
    viewSelection.preset === preset ? viewSelection.view : 'overview';
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [fallbackFullscreen, setFallbackFullscreen] = React.useState(false);
  const [webglError, setWebglError] = React.useState<string | null>(null);

  const isPlayingRef = React.useRef(isPlaying);
  React.useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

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
    },
    [preset]
  );

  const handleResetCamera = React.useCallback(() => {
    applyCameraPreset('overview');
  }, [applyCameraPreset]);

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
    scene.background = new THREE.Color('#070916');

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
    controls.addEventListener('start', onControlsStart);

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
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;

    const glCtx = renderer.getContext();
    const isWebGL2 =
      typeof WebGL2RenderingContext !== 'undefined' && glCtx instanceof WebGL2RenderingContext;

    const afterDraw = (next: () => void) => {
      if (disposed) return;
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(next);
        return;
      }
      if (isWebGL2) {
        const gl2 = glCtx as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl2.flush();
          const poll = () => {
            if (disposed) {
              gl2.deleteSync(sync);
              return;
            }
            const status = gl2.clientWaitSync(sync, 0, 0);
            if (status === gl2.TIMEOUT_EXPIRED) {
              idleTimer = setTimeout(poll, 14);
            } else {
              gl2.deleteSync(sync);
              idleTimer = setTimeout(() => {
                if (!disposed) rafId = requestAnimationFrame(next);
              }, 85);
            }
          };
          idleTimer = setTimeout(poll, 14);
          return;
        }
      }
      idleTimer = setTimeout(() => {
        if (!disposed) rafId = requestAnimationFrame(next);
      }, 95);
    };

    const startTimeMs = performance.now();
    let lastTimeMs = startTimeMs;

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const dt = Math.min(Math.max((nowMs - lastTimeMs) / 1000, 0), 0.05);
      lastTimeMs = nowMs;
      const elapsed = (nowMs - startTimeMs) / 1000;

      if (cameraGoalRef.current.active) {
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

      rig.update(dt, elapsed, isPlayingRef.current);
      controls.update();
      renderer.render(scene, camera);
      afterDraw(tick);
    };

    renderer.render(scene, camera);
    afterDraw(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (idleTimer !== null) clearTimeout(idleTimer);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      rig.dispose();
      rigRef.current = null;
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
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
        'relative overflow-hidden border border-[#A5A7C4]/18 bg-[#070916]',
        fallbackFullscreen
          ? 'fixed inset-0 z-50 h-screen w-screen rounded-none border-0'
          : cn('rounded-2xl', heightClassName),
        className
      )}
    >
      <div
        ref={canvasHostRef}
        aria-label={`Interactive 3D model of ${title}`}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {webglError && (
        <div
          role="alert"
          className="absolute inset-0 flex items-center justify-center bg-[#090B1B] p-6 text-center"
        >
          <p className="max-w-md text-sm text-[#A5A7C4]">{webglError}</p>
        </div>
      )}

      <div
        className={cn(
          'pointer-events-none absolute top-3 right-3 left-3 flex flex-wrap items-start gap-2 sm:top-4 sm:right-4 sm:left-4',
          hideTitleOverlay ? 'justify-end' : 'justify-between'
        )}
      >
        {!hideTitleOverlay && (
          <div className="pointer-events-auto rounded-lg border border-[#A5A7C4]/16 bg-[#090B1B]/88 px-3 py-2">
            <p className="font-display text-sm font-semibold text-[#F5F4FF] leading-tight">
              {title}
            </p>
            {subtitle && (
              <p className="mt-0.5 font-mono text-[11px] text-[#50C6E8]">{subtitle}</p>
            )}
          </div>
        )}

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          {!compactControls && (
            <div
              role="group"
              aria-label="Camera angle presets"
              className="hidden items-center gap-1 rounded-lg border border-[#A5A7C4]/16 bg-[#090B1B]/88 p-1 sm:flex"
            >
              {(
                [
                  { id: 'overview', label: 'Overview' },
                  { id: 'equatorial', label: 'Equatorial' },
                  { id: 'polar', label: 'Polar' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={activeView === item.id}
                  onClick={() => applyCameraPreset(item.id)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0',
                    activeView === item.id
                      ? 'bg-[#6D4AFF] text-[#F5F4FF]'
                      : 'text-[#A5A7C4] hover:bg-[#17182B] hover:text-[#F5F4FF]'
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1 rounded-lg border border-[#A5A7C4]/16 bg-[#090B1B]/88 p-1">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause 3D motion' : 'Play 3D motion'}
              title={isPlaying ? 'Pause motion' : 'Play motion'}
              className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-[#F5F4FF] transition-colors hover:bg-[#17182B]"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
              )}
              <span className="hidden md:inline">{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetCamera}
              aria-label="Reset camera"
              title="Reset camera"
              className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-[#F5F4FF] transition-colors hover:bg-[#17182B] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
              <span className="hidden sm:inline">Reset Camera</span>
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-[#F5F4FF] transition-colors hover:bg-[#17182B] whitespace-nowrap shrink-0"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5 text-[#A5A7C4]" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 text-[#A5A7C4]" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {isFullscreen ? 'Exit' : 'Fullscreen'}
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2 sm:right-4 sm:bottom-4 sm:left-4">
        <span className="rounded-md border border-[#E5A952]/30 bg-[#090B1B]/88 px-2.5 py-1 text-[11px] text-[#E5A952]">
          {illustrativeLabel}
        </span>
        <span className="hidden rounded-md border border-[#A5A7C4]/14 bg-[#090B1B]/88 px-2.5 py-1 text-[11px] text-[#A5A7C4] sm:inline">
          Drag to orbit · Scroll to zoom · Right-drag to pan
        </span>
      </div>
    </div>
  );
}
