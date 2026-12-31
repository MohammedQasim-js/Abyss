'use client';

import * as React from 'react';
import {
  AU_PER_YR_TO_KM_S,
  clampOrbitalDynamicsParams,
  computeOrbitalAnalyticalSummary,
  computeOrbitalLiveTelemetry,
  createInitialOrbitalState,
  samplePredictedConicPath,
  stepOrbitalState,
  type OrbitalDynamicsParams,
  type OrbitalLiveTelemetry,
  type OrbitalStateVector,
} from '@/lib/physics/orbital-dynamics';
import { observeRenderActivity } from '@/lib/browser/render-activity';

interface OrbitalDynamicsCanvasProps {
  params: OrbitalDynamicsParams;
  isPlaying: boolean;
  resetSignal: number;
  showVectors: boolean;
  showPredictedPath: boolean;
  onTelemetryUpdate?: (telemetry: OrbitalLiveTelemetry) => void;
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  label?: string
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 4) return;

  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(10, Math.max(6, len * 0.28));

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(
    x1 - headLen * Math.cos(angle - Math.PI / 6),
    y1 - headLen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    x1 - headLen * Math.cos(angle + Math.PI / 6),
    y1 - headLen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();

  if (label) {
    ctx.font = '600 11px var(--font-mono, monospace)';
    ctx.fillStyle = color;
    const lx = x1 + Math.cos(angle) * 10;
    const ly = y1 + Math.sin(angle) * 10;
    ctx.fillText(label, lx - 6, ly + 4);
  }
  ctx.restore();
}

export default function OrbitalDynamicsCanvas({
  params,
  isPlaying,
  resetSignal,
  showVectors,
  showPredictedPath,
  onTelemetryUpdate,
}: OrbitalDynamicsCanvasProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const stateRef = React.useRef<OrbitalStateVector>(createInitialOrbitalState(params));
  const trailRef = React.useRef<Array<{ xAu: number; yAu: number }>>([]);
  const wakeRef = React.useRef<() => void>(() => {});
  const onTelemetryRef = React.useRef(onTelemetryUpdate);
  React.useEffect(() => {
    onTelemetryRef.current = onTelemetryUpdate;
  }, [onTelemetryUpdate]);

  const clampedParams = React.useMemo(() => clampOrbitalDynamicsParams(params), [params]);
  const summary = React.useMemo(
    () => computeOrbitalAnalyticalSummary(clampedParams),
    [clampedParams]
  );

  // Reset numerical state whenever orbital launch parameters or resetSignal change
  const paramResetKey = `${clampedParams.centralMassSolar}-${clampedParams.initialDistanceAu}-${clampedParams.initialVelocityKmS}-${resetSignal}`;

  React.useEffect(() => {
    const initial = createInitialOrbitalState(clampedParams);
    stateRef.current = initial;
    trailRef.current = [{ xAu: initial.xAu, yAu: initial.yAu }];
    onTelemetryRef.current?.(
      computeOrbitalLiveTelemetry(initial, clampedParams, summary.specificEnergyKm2S2)
    );
    wakeRef.current();
  }, [
    paramResetKey,
    clampedParams,
    summary.specificEnergyKm2S2,
  ]);

  const isPlayingRef = React.useRef(isPlaying);
  const speedRef = React.useRef(clampedParams.simulationSpeed);
  const showVectorsRef = React.useRef(showVectors);
  const showPredictedRef = React.useRef(showPredictedPath);

  React.useEffect(() => {
    isPlayingRef.current = isPlaying;
    wakeRef.current();
  }, [isPlaying]);
  React.useEffect(() => {
    speedRef.current = clampedParams.simulationSpeed;
  }, [clampedParams.simulationSpeed]);
  React.useEffect(() => {
    showVectorsRef.current = showVectors;
    wakeRef.current();
  }, [showVectors]);
  React.useEffect(() => {
    showPredictedRef.current = showPredictedPath;
    wakeRef.current();
  }, [showPredictedPath]);

  React.useEffect(() => {
    const canvasElement = canvasRef.current;
    if (!canvasElement) return;
    const canvas = canvasElement;
    const canvasContext = canvas.getContext('2d');
    if (!canvasContext) return;
    const ctx = canvasContext;

    const predictedPath = samplePredictedConicPath(clampedParams, 180, 6.8);

    // Determine clean viewport scale in AU so the full orbit (or escape corridor) stays legible
    const extentAu = (() => {
      if (summary.apoapsisAu !== null && summary.apoapsisAu < 8.5) {
        return Math.max(summary.apoapsisAu * 1.22, clampedParams.initialDistanceAu * 1.35, 1.5);
      }
      return Math.max(clampedParams.initialDistanceAu * 3.2, 3.8);
    })();

    let rafId = 0;
    let disposed = false;
    let renderActive = false;
    let lastTimeMs = performance.now();
    let lastTelemetryMs = 0;

    function scheduleFrame() {
      if (disposed || !renderActive || rafId) return;
      lastTimeMs = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    }

    function renderFrame(nowMs: number) {
      rafId = 0;
      if (disposed || !renderActive) return;
      const dtSec = Math.min(Math.max((nowMs - lastTimeMs) / 1000, 0), 0.05);
      lastTimeMs = nowMs;

      if (isPlayingRef.current && !stateRef.current.impacted) {
        // 1.0x speed = 1 Julian year per ~6.5 seconds of wall-clock viewing
        const deltaYears = dtSec * (speedRef.current / 6.5);
        const nextState = stepOrbitalState(stateRef.current, clampedParams, deltaYears);

        // If body escaped far beyond frame, loop gently back to launch after brief margin
        const rNext = Math.hypot(nextState.xAu, nextState.yAu);
        if (summary.regime === 'Escape (Hyperbolic)' && rNext > extentAu * 1.55) {
          const restarted = createInitialOrbitalState(clampedParams);
          stateRef.current = restarted;
          trailRef.current = [{ xAu: restarted.xAu, yAu: restarted.yAu }];
        } else {
          stateRef.current = nextState;
          const trail = trailRef.current;
          const prev = trail[trail.length - 1];
          if (
            !prev ||
            Math.hypot(nextState.xAu - prev.xAu, nextState.yAu - prev.yAu) > extentAu * 0.008
          ) {
            trail.push({ xAu: nextState.xAu, yAu: nextState.yAu });
            if (trail.length > 340) {
              trail.shift();
            }
          }
        }
      }

      if (nowMs - lastTelemetryMs > 85) {
        lastTelemetryMs = nowMs;
        onTelemetryRef.current?.(
          computeOrbitalLiveTelemetry(
            stateRef.current,
            clampedParams,
            summary.specificEnergyKm2S2
          )
        );
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(300, Math.round(rect.width));
      const height = Math.max(300, Math.round(rect.height));

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Background
      ctx.fillStyle = '#090d12';
      ctx.fillRect(0, 0, width, height);

      // Center star slightly offset when orbit stretches asymmetrically along -X
      const shiftXFraction =
        summary.apoapsisAu !== null &&
        clampedParams.initialVelocityKmS > summary.circularVelocityKmS * 1.05
          ? Math.min(0.22, ((summary.apoapsisAu - summary.periapsisAu) / (2 * extentAu)) * 0.45)
          : summary.regime === 'Escape (Hyperbolic)'
            ? 0.08
            : 0;

      const cx = width * (0.5 + shiftXFraction);
      const cy = height * 0.5;
      const pxPerAu = (Math.min(width, height) * 0.43) / extentAu;

      const toX = (xAu: number) => cx + xAu * pxPerAu;
      const toY = (yAu: number) => cy - yAu * pxPerAu; // +Y upward

      // Polar coordinate reference grid (concentric AU circles)
      const stepAu = extentAu <= 2.2 ? 0.5 : extentAu <= 5.0 ? 1.0 : 2.0;
      ctx.save();
      ctx.strokeStyle = 'rgba(241, 233, 216, 0.1)';
      ctx.lineWidth = 1;
      for (let rAu = stepAu; rAu <= extentAu * 1.6; rAu += stepAu) {
        ctx.beginPath();
        ctx.arc(cx, cy, rAu * pxPerAu, 0, Math.PI * 2);
        ctx.stroke();

        // Subtle AU label along right horizontal axis
        const labelX = toX(rAu) + 4;
        if (labelX < width - 38) {
          ctx.fillStyle = 'rgba(241, 233, 216, 0.45)';
          ctx.font = '10px var(--font-mono, monospace)';
          ctx.fillText(`${rAu.toFixed(stepAu < 1 ? 1 : 0)} AU`, labelX, cy - 4);
        }
      }

      // Crosshair axes
      ctx.strokeStyle = 'rgba(241, 233, 216, 0.08)';
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, height);
      ctx.stroke();
      ctx.restore();

      // Predicted analytical conic trajectory
      if (showPredictedRef.current && predictedPath.length > 2) {
        ctx.save();
        ctx.strokeStyle =
          summary.regime === 'Escape (Hyperbolic)'
            ? 'rgba(227, 166, 75, 0.42)'
            : 'rgba(227, 166, 75, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        predictedPath.forEach((pt, idx) => {
          const px = toX(pt.xAu);
          const py = toY(pt.yAu);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.setLineDash([]);

        // Direction arrowheads along predicted path (every ~1/4 orbit)
        const arrowIndices =
          summary.regime === 'Escape (Hyperbolic)'
            ? [Math.floor(predictedPath.length * 0.58), Math.floor(predictedPath.length * 0.72)]
            : [
                Math.floor(predictedPath.length * 0.14),
                Math.floor(predictedPath.length * 0.4),
                Math.floor(predictedPath.length * 0.65),
                Math.floor(predictedPath.length * 0.88),
              ];
        ctx.fillStyle = 'rgba(227, 166, 75, 0.65)';
        for (const idx of arrowIndices) {
          const p0 = predictedPath[idx];
          const p1 = predictedPath[Math.min(predictedPath.length - 1, idx + 2)];
          if (!p0 || !p1) continue;
          const x0 = toX(p0.xAu);
          const y0 = toY(p0.yAu);
          const x1 = toX(p1.xAu);
          const y1 = toY(p1.yAu);
          const ang = Math.atan2(y1 - y0, x1 - x0);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 - 7 * Math.cos(ang - 0.5), y1 - 7 * Math.sin(ang - 0.5));
          ctx.lineTo(x1 - 7 * Math.cos(ang + 0.5), y1 - 7 * Math.sin(ang + 0.5));
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Live numerically integrated orbital trail
      const trail = trailRef.current;
      if (trail.length > 1) {
        ctx.save();
        for (let i = 1; i < trail.length; i++) {
          const alpha = 0.12 + (i / trail.length) * 0.78;
          ctx.strokeStyle = `rgba(98, 199, 214, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(toX(trail[i - 1].xAu), toY(trail[i - 1].yAu));
          ctx.lineTo(toX(trail[i].xAu), toY(trail[i].yAu));
          ctx.stroke();
        }
        ctx.restore();
      }

      // Radius vector (line from star to orbiting body)
      const st = stateRef.current;
      const bodyX = toX(st.xAu);
      const bodyY = toY(st.yAu);

      ctx.save();
      ctx.strokeStyle = 'rgba(241, 233, 216, 0.28)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(bodyX, bodyY);
      ctx.stroke();
      ctx.restore();

      // Launch reference marker (r0, 0)
      const launchX = toX(clampedParams.initialDistanceAu);
      ctx.save();
      ctx.strokeStyle = 'rgba(241, 233, 216, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(launchX, cy, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(241, 233, 216, 0.7)';
      ctx.font = '10px var(--font-mono, monospace)';
      ctx.fillText('r₀', launchX + 6, cy + 12);
      ctx.restore();

      // Central Massive Body (Star)
      const starRadiusPx = Math.min(22, Math.max(10, 11 + Math.sqrt(clampedParams.centralMassSolar) * 4.5));
      const glow = ctx.createRadialGradient(cx, cy, starRadiusPx * 0.2, cx, cy, starRadiusPx * 3.1);
      glow.addColorStop(0, 'rgba(255, 238, 178, 0.98)');
      glow.addColorStop(0.35, 'rgba(227, 166, 75, 0.45)');
      glow.addColorStop(1, 'rgba(227, 166, 75, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, starRadiusPx * 3.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFE3A3';
      ctx.beginPath();
      ctx.arc(cx, cy, starRadiusPx, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f1e9d8';
      ctx.font = '600 10px var(--font-mono, monospace)';
      ctx.fillText(`${clampedParams.centralMassSolar.toFixed(2)} M☉`, cx - 22, cy + starRadiusPx + 14);

      // Velocity & Gravitational Acceleration Vectors
      if (showVectorsRef.current && !st.impacted) {
        // Velocity vector (cyan)
        const speedKmS = Math.hypot(st.vxAuYr, st.vyAuYr) * AU_PER_YR_TO_KM_S;
        const vMagPx = Math.min(92, Math.max(22, speedKmS * 1.45));
        const vDirX = st.vxAuYr / Math.max(Math.hypot(st.vxAuYr, st.vyAuYr), 1e-6);
        const vDirY = -st.vyAuYr / Math.max(Math.hypot(st.vxAuYr, st.vyAuYr), 1e-6);
        drawArrow(
          ctx,
          bodyX,
          bodyY,
          bodyX + vDirX * vMagPx,
          bodyY + vDirY * vMagPx,
          '#62c7d6',
          'v'
        );

        // Gravitational acceleration vector (amber, pointing inward toward star)
        const aMag = Math.hypot(st.axAuYr2, st.ayAuYr2);
        const aLenPx = Math.min(72, Math.max(18, Math.sqrt(aMag) * 6.5));
        const aDirX = st.axAuYr2 / Math.max(aMag, 1e-6);
        const aDirY = -st.ayAuYr2 / Math.max(aMag, 1e-6);
        drawArrow(
          ctx,
          bodyX,
          bodyY,
          bodyX + aDirX * aLenPx,
          bodyY + aDirY * aLenPx,
          '#e3a64b',
          'Fg'
        );
      }

      // Orbiting Body
      ctx.save();
      const bodyGlow = ctx.createRadialGradient(bodyX, bodyY, 2, bodyX, bodyY, 16);
      bodyGlow.addColorStop(0, 'rgba(98, 199, 214, 0.75)');
      bodyGlow.addColorStop(1, 'rgba(98, 199, 214, 0)');
      ctx.fillStyle = bodyGlow;
      ctx.beginPath();
      ctx.arc(bodyX, bodyY, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = st.impacted ? '#FB7185' : '#f1e9d8';
      ctx.strokeStyle = '#62c7d6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bodyX, bodyY, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Impact notice inside canvas if trajectory collided with central body
      if (st.impacted) {
        ctx.save();
        ctx.fillStyle = 'rgba(251, 113, 133, 0.92)';
        ctx.font = '600 12px var(--font-mono, monospace)';
        ctx.fillText('Orbiter captured by central body — raise velocity or press Reset', 16, 30);
        ctx.restore();
      }

      if (isPlayingRef.current && !stateRef.current.impacted) {
        rafId = requestAnimationFrame(renderFrame);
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
  }, [clampedParams, summary]);

  return (
    <div
      data-testid="orbital-dynamics-canvas"
      data-regime={summary.regime}
      className="relative overflow-hidden rounded-[4px] border border-[#96a1aa]/16 bg-[#090d12]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#96a1aa]/12 bg-[#0f151b] px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium text-[#f1e9d8]">Newtonian Two-Body Plane</span>
          <span aria-hidden="true" className="text-[#96a1aa]/45">
            ·
          </span>
          <span className="font-mono text-[#62c7d6]">{summary.regime}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#96a1aa]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#62c7d6]" aria-hidden="true" />
            Velocity (v)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#e3a64b]" aria-hidden="true" />
            Gravity (Fg)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3 bg-[#e3a64b]" aria-hidden="true" />
            Predicted path
          </span>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        aria-label="Interactive Newtonian two-body orbital mechanics simulation"
        className="block h-[360px] w-full sm:h-[430px]"
      />
    </div>
  );
}
