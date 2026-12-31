'use client';

import * as React from 'react';
import {
  buildLensedRayPaths,
  buildSkyPlaneArcs,
  clampLensingParams,
  computeLensingMetrics,
  type LensingParams,
} from '@/lib/physics/lensing';
import { observeRenderActivity } from '@/lib/browser/render-activity';

interface GravitationalLensingCanvasProps {
  params: LensingParams;
  isPlaying: boolean;
  showApparentLines: boolean;
  autoSweepSource: boolean;
  onSweepOffsetChange?: (nextOffsetArcsec: number) => void;
}

export default function GravitationalLensingCanvas({
  params,
  isPlaying,
  showApparentLines,
  autoSweepSource,
  onSweepOffsetChange,
}: GravitationalLensingCanvasProps) {
  const benchCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const skyCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const skySizeRef = React.useRef<{ width: number; height: number } | null>(null);
  const [skyResizeTick, setSkyResizeTick] = React.useState(0);

  const clampedParams = React.useMemo(() => clampLensingParams(params), [params]);
  const metrics = React.useMemo(
    () => computeLensingMetrics(clampedParams),
    [clampedParams]
  );
  const rayPaths = React.useMemo(
    () => buildLensedRayPaths(clampedParams, 52),
    [clampedParams]
  );
  const skyArcs = React.useMemo(() => buildSkyPlaneArcs(clampedParams), [clampedParams]);

  const isPlayingRef = React.useRef(isPlaying);
  const autoSweepRef = React.useRef(autoSweepSource);
  const onSweepRef = React.useRef(onSweepOffsetChange);
  const sweepPhaseRef = React.useRef(Math.asin(Math.max(-1, Math.min(1, clampedParams.sourceOffsetArcsec / 2.6))));
  const visualsRef = React.useRef({
    clampedParams,
    metrics,
    rayPaths,
    showApparentLines,
  });
  const wakeRef = React.useRef<() => void>(() => {});

  React.useEffect(() => {
    isPlayingRef.current = isPlaying;
    wakeRef.current();
  }, [isPlaying]);
  React.useEffect(() => {
    autoSweepRef.current = autoSweepSource;
    wakeRef.current();
  }, [autoSweepSource]);
  React.useEffect(() => {
    onSweepRef.current = onSweepOffsetChange;
  }, [onSweepOffsetChange]);
  React.useEffect(() => {
    visualsRef.current = { clampedParams, metrics, rayPaths, showApparentLines };
    wakeRef.current();
  }, [clampedParams, metrics, rayPaths, showApparentLines]);

  // Optical-bench curved light-ray animation loop
  React.useEffect(() => {
    const benchCanvas = benchCanvasRef.current;
    if (!benchCanvas) return;
    const canvas = benchCanvas;
    const benchContext = canvas.getContext('2d');
    if (!benchContext) return;
    const ctx = benchContext;

    let rafId = 0;
    let disposed = false;
    let renderActive = false;
    let phase = 0;
    let lastMs = performance.now();
    let lastSweepEmitMs = 0;

    function scheduleFrame() {
      if (disposed || !renderActive || rafId) return;
      lastMs = performance.now();
      rafId = requestAnimationFrame(renderBench);
    }

    function renderBench(nowMs: number) {
      rafId = 0;
      if (disposed || !renderActive) return;

      const { clampedParams, metrics, rayPaths, showApparentLines } = visualsRef.current;
      const dt = Math.min(Math.max((nowMs - lastMs) / 1000, 0), 0.05);
      lastMs = nowMs;

      if (isPlayingRef.current) {
        phase = (phase + dt * 0.42) % 1;
        if (autoSweepRef.current) {
          sweepPhaseRef.current += dt * 0.95;
          // Throttle parent state updates; the sweep phase itself stays frame-accurate.
          if (nowMs - lastSweepEmitMs > 80) {
            lastSweepEmitMs = nowMs;
            const nextOffset = Number((Math.sin(sweepPhaseRef.current) * 2.5).toFixed(2));
            onSweepRef.current?.(nextOffset);
          }
        }
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(300, Math.round(rect.width));
      const height = Math.max(280, Math.round(rect.height));

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#090d12';
      ctx.fillRect(0, 0, width, height);

      const padX = 48;
      const padY = 34;
      const plotW = width - padX * 2;
      const plotH = height - padY * 2;
      const yMaxArcsec = 5.4;

      const toX = (normX: number) => padX + ((normX + 1) / 2) * plotW;
      const toY = (arcsecY: number) => height / 2 - (arcsecY / yMaxArcsec) * (plotH / 2);

      const lensX = toX(0);
      const centerY = height / 2;

      // Subtle background starfield dots (deterministic)
      ctx.fillStyle = 'rgba(241, 233, 216, 0.28)';
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 97.3) % 100) / 100 * width;
        const sy = ((i * 53.7 + 19) % 100) / 100 * height;
        ctx.fillRect(sx, sy, 1.3, 1.3);
      }

      // Vertical reference planes (Source, Lens, Observer)
      ctx.save();
      ctx.strokeStyle = 'rgba(241, 233, 216, 0.14)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      for (const nx of [-1, 0, 1]) {
        const px = toX(nx);
        ctx.beginPath();
        ctx.moveTo(px, 24);
        ctx.lineTo(px, height - 26);
        ctx.stroke();
      }
      // Horizontal optical axis
      ctx.beginPath();
      ctx.moveTo(padX - 10, centerY);
      ctx.lineTo(width - padX + 10, centerY);
      ctx.stroke();
      ctx.restore();

      // Plane labels along top
      ctx.fillStyle = '#96a1aa';
      ctx.font = '10px var(--font-mono, monospace)';
      ctx.fillText('Source Plane', padX - 14, 16);
      ctx.fillText('Lens Mass (M)', lensX - 38, 16);
      ctx.fillText('Observer', width - padX - 28, 16);

      // Gravitational potential contours around central lens
      const einsteinPx = Math.min(plotH * 0.44, (metrics.einsteinRadiusArcsec / yMaxArcsec) * (plotH / 2));
      const wellGlow = ctx.createRadialGradient(
        lensX,
        centerY,
        4,
        lensX,
        centerY,
        Math.max(40, einsteinPx * 1.8)
      );
      wellGlow.addColorStop(0, 'rgba(227, 166, 75, 0.34)');
      wellGlow.addColorStop(0.5, 'rgba(98, 199, 214, 0.1)');
      wellGlow.addColorStop(1, 'rgba(11, 15, 20, 0)');
      ctx.fillStyle = wellGlow;
      ctx.beginPath();
      ctx.arc(lensX, centerY, Math.max(40, einsteinPx * 1.8), 0, Math.PI * 2);
      ctx.fill();

      // Dashed Einstein radius indicator at lens plane
      ctx.save();
      ctx.strokeStyle = 'rgba(227, 166, 75, 0.45)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(lensX, centerY, einsteinPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e3a64b';
      ctx.font = '10px var(--font-mono, monospace)';
      ctx.fillText(`θ_E = ${metrics.einsteinRadiusArcsec.toFixed(2)}"`, lensX + 8, centerY - einsteinPx - 5);
      ctx.restore();

      // Ambient background field light rays (showing curvature gradient ~ 1/b)
      for (const ray of rayPaths) {
        if (ray.kind !== 'ambient-field') continue;
        ctx.save();
        ctx.strokeStyle = 'rgba(227, 166, 75, 0.28)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ray.points.forEach((pt, idx) => {
          const px = toX(pt.x);
          const py = toY(pt.y);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Apparent backward straight sightlines (optional overlay)
      if (showApparentLines) {
        for (const ray of rayPaths) {
          if (!ray.apparentLinePoints) continue;
          ctx.save();
          ctx.strokeStyle =
            ray.kind === 'primary-image'
              ? 'rgba(98, 199, 214, 0.28)'
              : 'rgba(227, 166, 75, 0.26)';
          ctx.lineWidth = 1.1;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          const [p0, p1] = ray.apparentLinePoints;
          ctx.moveTo(toX(p0.x), toY(p0.y));
          ctx.lineTo(toX(p1.x), toY(p1.y));
          ctx.stroke();
          ctx.restore();
        }
      }

      // Primary & Secondary converging lensed image rays + animated photon pulses
      for (const ray of rayPaths) {
        if (ray.kind === 'ambient-field') continue;
        const isPrimary = ray.kind === 'primary-image';
        const strokeColor = isPrimary ? '#62c7d6' : '#e3a64b';

        ctx.save();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = isPrimary ? 2.5 : 2.1;
        ctx.beginPath();
        ray.points.forEach((pt, idx) => {
          const px = toX(pt.x);
          const py = toY(pt.y);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // Draw 3 animated photon pulses traveling along each curved path
        for (let k = 0; k < 3; k++) {
          const pulseT = (phase + k / 3) % 1;
          const fIdx = pulseT * (ray.points.length - 1);
          const i0 = Math.floor(fIdx);
          const i1 = Math.min(ray.points.length - 1, i0 + 1);
          const frac = fIdx - i0;
          const px = toX(
            ray.points[i0].x * (1 - frac) + ray.points[i1].x * frac
          );
          const py = toY(
            ray.points[i0].y * (1 - frac) + ray.points[i1].y * frac
          );
          ctx.fillStyle = '#f1e9d8';
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Central Lens Mass Body
      const lensRadiusPx = Math.min(
        19,
        Math.max(8, 8 + Math.log10(Math.max(1, clampedParams.lensMass10e12Solar * 5)) * 4.5)
      );
      const lensGrad = ctx.createRadialGradient(lensX, centerY, 1, lensX, centerY, lensRadiusPx * 1.9);
      lensGrad.addColorStop(0, '#FFF1D6');
      lensGrad.addColorStop(0.45, '#e3a64b');
      lensGrad.addColorStop(1, 'rgba(227, 166, 75, 0)');
      ctx.fillStyle = lensGrad;
      ctx.beginPath();
      ctx.arc(lensX, centerY, lensRadiusPx * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f1e9d8';
      ctx.beginPath();
      ctx.arc(lensX, centerY, lensRadiusPx * 0.55, 0, Math.PI * 2);
      ctx.fill();

      // Background Source Galaxy at (-1, beta)
      const srcX = toX(-1);
      const srcY = toY(clampedParams.sourceOffsetArcsec);
      const srcGlow = ctx.createRadialGradient(srcX, srcY, 1, srcX, srcY, 15);
      srcGlow.addColorStop(0, 'rgba(130, 232, 255, 0.95)');
      srcGlow.addColorStop(1, 'rgba(98, 199, 214, 0)');
      ctx.fillStyle = srcGlow;
      ctx.beginPath();
      ctx.arc(srcX, srcY, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f1e9d8';
      ctx.beginPath();
      ctx.arc(srcX, srcY, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#62c7d6';
      ctx.font = '600 10px var(--font-mono, monospace)';
      ctx.fillText(`β=${clampedParams.sourceOffsetArcsec.toFixed(2)}"`, srcX - 18, srcY - 12);

      // Observer / Telescope marker at (+1, 0)
      const obsX = toX(1);
      ctx.save();
      ctx.fillStyle = '#151c24';
      ctx.strokeStyle = '#62c7d6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(obsX, centerY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#62c7d6';
      ctx.beginPath();
      ctx.arc(obsX, centerY, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (isPlayingRef.current) {
        rafId = requestAnimationFrame(renderBench);
      }
    }

    wakeRef.current = scheduleFrame;
    const stopObserving = observeRenderActivity(canvas, (active) => {
      renderActive = active;
      if (!active) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        return;
      }
      scheduleFrame();
    });
    const resizeObserver = new ResizeObserver(() => scheduleFrame());
    resizeObserver.observe(canvas);

    return () => {
      disposed = true;
      renderActive = false;
      cancelAnimationFrame(rafId);
      stopObserving();
      resizeObserver.disconnect();
      wakeRef.current = () => {};
    };
  }, []);

  // Observer Sky-Plane Canvas (Telescope Eyepiece View)
  React.useEffect(() => {
    const canvas = skyCanvasRef.current;
    if (!canvas) return;

    const observer = new ResizeObserver(() => {
      const measuredWidth = Math.max(220, Math.round(canvas.getBoundingClientRect().width));
      const measuredHeight = Math.max(240, Math.round(canvas.getBoundingClientRect().height));
      const last = skySizeRef.current;
      if (last && last.width === measuredWidth && last.height === measuredHeight) return;
      setSkyResizeTick((tick) => tick + 1);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const canvas = skyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(220, Math.round(rect.width));
    const height = Math.max(240, Math.round(rect.height));
    skySizeRef.current = { width, height };

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#090d12';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const maxRadiusArcsec = Math.max(4.5, metrics.einsteinRadiusArcsec * 1.9, Math.abs(metrics.primaryImageArcsec) * 1.3);
    const pxPerArcsec = (Math.min(width, height) * 0.42) / maxRadiusArcsec;

    // Reticle circles
    ctx.save();
    ctx.strokeStyle = 'rgba(241, 233, 216, 0.12)';
    ctx.lineWidth = 1;
    const ringStep = maxRadiusArcsec > 6 ? 2 : 1;
    for (let a = ringStep; a <= maxRadiusArcsec; a += ringStep) {
      ctx.beginPath();
      ctx.arc(cx, cy, a * pxPerArcsec, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx, 18);
    ctx.lineTo(cx, height - 18);
    ctx.moveTo(18, cy);
    ctx.lineTo(width - 18, cy);
    ctx.stroke();
    ctx.restore();

    // Dashed Einstein Radius circle
    const eRadiusPx = metrics.einsteinRadiusArcsec * pxPerArcsec;
    ctx.save();
    ctx.strokeStyle = 'rgba(227, 166, 75, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, eRadiusPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // True (unlensed) source position marker (faint dotted circle)
    const unlensedY = cy - clampedParams.sourceOffsetArcsec * pxPerArcsec;
    ctx.save();
    ctx.strokeStyle = 'rgba(241, 233, 216, 0.55)';
    ctx.setLineDash([2, 2]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, unlensedY, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Lensed sky-plane images (Einstein Ring or primary + secondary distorted arcs)
    for (const arc of skyArcs) {
      const rPx = arc.radiusArcsec * pxPerArcsec;
      const thicknessPx = Math.max(3.5, arc.radialThicknessArcsec * pxPerArcsec * 1.15);
      const color =
        arc.kind === 'ring'
          ? `rgba(98, 199, 214, ${arc.brightness.toFixed(2)})`
          : arc.kind === 'primary-arc'
            ? `rgba(98, 199, 214, ${arc.brightness.toFixed(2)})`
            : `rgba(227, 166, 75, ${arc.brightness.toFixed(2)})`;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.shadowBlur = 12;
      ctx.shadowColor = arc.kind === 'secondary-arc' ? '#e3a64b' : '#62c7d6';
      ctx.strokeStyle = color;
      ctx.lineWidth = thicknessPx;
      ctx.beginPath();
      if (arc.kind === 'ring') {
        ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
      } else {
        ctx.arc(
          cx,
          cy,
          rPx,
          arc.centerAngleRad - arc.angularSpanRad / 2,
          arc.centerAngleRad + arc.angularSpanRad / 2
        );
      }
      ctx.stroke();

      // Inner bright core line
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(241, 233, 216, 0.78)';
      ctx.lineWidth = Math.max(1.5, thicknessPx * 0.35);
      ctx.beginPath();
      if (arc.kind === 'ring') {
        ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
      } else {
        ctx.arc(
          cx,
          cy,
          rPx,
          arc.centerAngleRad - arc.angularSpanRad * 0.42,
          arc.centerAngleRad + arc.angularSpanRad * 0.42
        );
      }
      ctx.stroke();
      ctx.restore();
    }

    // Foreground Lens Galaxy at center
    const coreGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 14);
    coreGrad.addColorStop(0, '#FFF0D0');
    coreGrad.addColorStop(0.5, 'rgba(227, 166, 75, 0.65)');
    coreGrad.addColorStop(1, 'rgba(227, 166, 75, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();

    // Footer caption inside sky-plane
    ctx.fillStyle = '#96a1aa';
    ctx.font = '10px var(--font-mono, monospace)';
    ctx.fillText('Dotted = True source · Glow = Lensed view', 12, height - 10);
  }, [clampedParams, metrics, skyArcs, skyResizeTick]);

  return (
    <div
      data-testid="gravitational-lensing-canvas"
      data-regime={metrics.regime}
      className="overflow-hidden rounded-[4px] border border-[#96a1aa]/16 bg-[#090d12]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#96a1aa]/12 bg-[#0f151b] px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium text-[#f1e9d8]">
            Light Deflection &amp; Sky-Plane Instrument
          </span>
          <span aria-hidden="true" className="text-[#96a1aa]/45">
            ·
          </span>
          <span className="font-mono text-[#62c7d6]">{metrics.regime}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#96a1aa]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#62c7d6]" aria-hidden="true" />
            Primary ray (θ₊)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#e3a64b]" aria-hidden="true" />
            Secondary ray (θ₋)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-[#e3a64b]" aria-hidden="true" />
            Field rays
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-[#96a1aa]/12 md:grid-cols-12 md:divide-x md:divide-y-0">
        <div className="md:col-span-7">
          <canvas
            ref={benchCanvasRef}
            aria-label="Curved light-ray trajectories bending around a central gravitational lens"
            className="block h-[300px] w-full sm:h-[360px]"
          />
        </div>
        <div className="flex flex-col md:col-span-5">
          <div className="flex items-center justify-between border-b border-[#96a1aa]/10 bg-[#0f151b] px-3.5 py-2 text-[11px]">
            <span className="font-medium text-[#f1e9d8]">Telescope Sky View</span>
            <span className="font-mono text-[#e3a64b]">
              u = {metrics.normalizedOffsetU.toFixed(2)}
            </span>
          </div>
          <canvas
            ref={skyCanvasRef}
            aria-label="Observer sky plane showing lensed arcs or Einstein ring"
            className="block h-[260px] w-full flex-1 sm:h-[324px]"
          />
        </div>
      </div>
    </div>
  );
}
