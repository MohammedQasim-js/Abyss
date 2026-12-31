'use client';

import { useEffect, useRef } from 'react';
import {
  computeOrbitalStateAtPhase,
  sampleEqualAreaWedge,
  sampleOrbitEllipse,
  type OrbitalParams,
} from '@/lib/physics/orbital';
import { observeRenderActivity } from '@/lib/browser/render-activity';

interface OrbitalLabCanvasProps {
  params: OrbitalParams;
  isPlaying: boolean;
  showEqualArea: boolean;
  onPhaseReadout?: (radiusAu: number, speedKmS: number) => void;
}

export default function OrbitalLabCanvas({
  params,
  isPlaying,
  showEqualArea,
  onPhaseReadout,
}: OrbitalLabCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0.12);
  const propsRef = useRef({ params, isPlaying, showEqualArea, onPhaseReadout });
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    propsRef.current = { params, isPlaying, showEqualArea, onPhaseReadout };
    wakeRef.current();
  }, [params, isPlaying, showEqualArea, onPhaseReadout]);

  useEffect(() => {
    const canvasElement = canvasRef.current;
    if (!canvasElement) return;
    const canvas = canvasElement;
    const canvasContext = canvas.getContext('2d');
    if (!canvasContext) return;
    const ctx = canvasContext;

    let animId = 0;
    let disposed = false;
    let renderActive = false;
    let lastTs = performance.now();
    let lastReadoutTs = 0;

    function scheduleFrame() {
      if (disposed || !renderActive || animId) return;
      lastTs = performance.now();
      animId = window.requestAnimationFrame(drawFrame);
    }

    function drawFrame(now: number) {
      animId = 0;
      if (disposed || !renderActive) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const {
        params: curParams,
        isPlaying: playing,
        showEqualArea: showWedge,
        onPhaseReadout: notifyReadout,
      } = propsRef.current;

      if (playing) {
        phaseRef.current = (phaseRef.current + dt * 0.14) % 1;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(280, Math.round(rect.width));
      const height = Math.max(260, Math.round(rect.height));

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Background obsidian grid
      ctx.fillStyle = '#0b0f14';
      ctx.fillRect(0, 0, width, height);

      // Subtle polar coordinate rings
      const aphelion = curParams.semiMajorAxisAu * (1 + curParams.eccentricity);
      const maxExtentAu = Math.max(aphelion * 1.24, 0.012);
      const scale = (Math.min(width, height) * 0.43) / maxExtentAu;
      const focusShiftX = curParams.semiMajorAxisAu * curParams.eccentricity * scale * 0.55;
      const cx = width * 0.5 + focusShiftX;
      const cy = height * 0.5;

      // Reference axes & faint concentric distance rings
      ctx.strokeStyle = 'rgba(241, 233, 216, 0.08)';
      ctx.lineWidth = 1;
      for (let rIdx = 1; rIdx <= 3; rIdx++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (rIdx / 3) * (Math.min(width, height) * 0.44), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(20, cy);
      ctx.lineTo(width - 20, cy);
      ctx.moveTo(cx, 20);
      ctx.lineTo(cx, height - 20);
      ctx.stroke();

      const toPx = (xAu: number, yAu: number) => ({
        x: cx + xAu * scale,
        y: cy - yAu * scale,
      });

      // Equal-area sweep wedges (Kepler's 2nd Law)
      if (showWedge) {
        const periWedge = sampleEqualAreaWedge(curParams, 0.96, 0.08, 16);
        const curWedge = sampleEqualAreaWedge(curParams, phaseRef.current, 0.08, 16);

        const paintWedge = (pts: Array<{ xAu: number; yAu: number }>, fill: string, stroke: string) => {
          ctx.beginPath();
          pts.forEach((p, idx) => {
            const px = toPx(p.xAu, p.yAu);
            if (idx === 0) ctx.moveTo(px.x, px.y);
            else ctx.lineTo(px.x, px.y);
          });
          ctx.closePath();
          ctx.fillStyle = fill;
          ctx.fill();
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 1;
          ctx.stroke();
        };

        paintWedge(periWedge.points, 'rgba(227, 166, 75, 0.14)', 'rgba(227, 166, 75, 0.35)');
        paintWedge(curWedge.points, 'rgba(98, 199, 214, 0.16)', 'rgba(98, 199, 214, 0.45)');
      }

      // Full Keplerian Orbit Ellipse
      const orbitPts = sampleOrbitEllipse(curParams, 140);
      ctx.beginPath();
      orbitPts.forEach((p, idx) => {
        const px = toPx(p.xAu, p.yAu);
        if (idx === 0) ctx.moveTo(px.x, px.y);
        else ctx.lineTo(px.x, px.y);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(241, 233, 216, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Perihelion & Aphelion Markers
      const periPx = toPx(curParams.semiMajorAxisAu * (1 - curParams.eccentricity), 0);
      const aphPx = toPx(-curParams.semiMajorAxisAu * (1 + curParams.eccentricity), 0);

      ctx.fillStyle = 'rgba(241, 233, 216, 0.7)';
      ctx.font = '11px ui-monospace, SFMono-Regular, monospace';
      ctx.fillText('Perihelion', Math.min(width - 74, periPx.x + 8), periPx.y - 8);
      ctx.fillText('Aphelion', Math.max(12, aphPx.x - 56), aphPx.y - 8);

      // Central Star at Focus (0,0)
      const starRadiusPx = Math.min(18, Math.max(7, 8 + Math.cbrt(curParams.starMassSolar) * 4));
      const starGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, starRadiusPx * 2.4);
      starGrad.addColorStop(0, '#FFF2C8');
      starGrad.addColorStop(0.45, '#e3a64b');
      starGrad.addColorStop(1, 'rgba(227, 166, 75, 0)');
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, starRadiusPx * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFE7A8';
      ctx.beginPath();
      ctx.arc(cx, cy, starRadiusPx, 0, Math.PI * 2);
      ctx.fill();

      // Current Planet Position & Instantaneous Velocity Vector
      const state = computeOrbitalStateAtPhase(curParams, phaseRef.current);
      const nextState = computeOrbitalStateAtPhase(curParams, phaseRef.current + 0.008);
      const pPx = toPx(state.xAu, state.yAu);
      const pNextPx = toPx(nextState.xAu, nextState.yAu);

      // Radius vector line (focus -> planet)
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(pPx.x, pPx.y);
      ctx.strokeStyle = 'rgba(98, 199, 214, 0.35)';
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Velocity tangent arrow scaled proportionally to speed
      const vx = pNextPx.x - pPx.x;
      const vy = pNextPx.y - pPx.y;
      const vNorm = Math.hypot(vx, vy) || 1;
      const arrowLen = Math.min(58, Math.max(18, state.speedKmS * 0.95));
      const ax = pPx.x + (vx / vNorm) * arrowLen;
      const ay = pPx.y + (vy / vNorm) * arrowLen;

      ctx.beginPath();
      ctx.moveTo(pPx.x, pPx.y);
      ctx.lineTo(ax, ay);
      ctx.strokeStyle = '#62c7d6';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Planet Body
      ctx.fillStyle = '#62c7d6';
      ctx.beginPath();
      ctx.arc(pPx.x, pPx.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f1e9d8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();

      // Throttle React telemetry callback to <= 6Hz
      if (notifyReadout && now - lastReadoutTs > 170) {
        lastReadoutTs = now;
        notifyReadout(state.radiusAu, state.speedKmS);
      }

      if (propsRef.current.isPlaying) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    }

    wakeRef.current = scheduleFrame;
    const stopObserving = observeRenderActivity(canvas, (active) => {
      renderActive = active;
      if (!active) {
        window.cancelAnimationFrame(animId);
        animId = 0;
        return;
      }
      scheduleFrame();
    });
    const resizeObserver = new ResizeObserver(() => scheduleFrame());
    resizeObserver.observe(canvas);

    return () => {
      disposed = true;
      renderActive = false;
      window.cancelAnimationFrame(animId);
      stopObserving();
      resizeObserver.disconnect();
      wakeRef.current = () => {};
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="orbital-lab-canvas"
      className="h-[340px] w-full rounded-[3px] border border-[#96a1aa]/15 bg-[#0b0f14] sm:h-[400px]"
    />
  );
}
