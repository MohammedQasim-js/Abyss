'use client';

import * as React from 'react';
import Image, { type StaticImageData } from 'next/image';
import { useAbyssMotionPreference } from '@/components/motion/Reveal';
import { observeRenderActivity } from '@/lib/browser/render-activity';
import { cn } from '@/lib/utils';

interface JourneyBlackHoleSceneProps {
  /** Zero-based index of the active chapter inside the black-hole journey. */
  stageIndex: number;
  stageCount: number;
  isPaused: boolean;
  fallbackImageSrc: string | StaticImageData;
  fallbackImageAlt: string;
  className?: string;
}

interface SceneParams {
  /** Shadow radius as a fraction of the smallest viewport dimension. */
  zoom: number;
  /** Accretion disk brightness. */
  disk: number;
  /** Lensed arc / photon-ring intensity. */
  lens: number;
  /** Expanding time-dilation ripple intensity. */
  pulse: number;
  /** Crimson horizon rim intensity. */
  rim: number;
  /** Disk tilt in radians. */
  tilt: number;
  /** Disk orbit speed. */
  spin: number;
}

const SCENE_KEYS: readonly (keyof SceneParams)[] = [
  'zoom',
  'disk',
  'lens',
  'pulse',
  'rim',
  'tilt',
  'spin',
];

/**
 * Progressive cinematic profile across the five black-hole stages:
 * 01 approach (wide, calm) → 02 lensing (bright arcs) → 03 time dilation
 * (ripples) → 04 event horizon (close, crimson rim) → 05 observer (full).
 */
const STAGE_PROFILES: readonly SceneParams[] = [
  { zoom: 0.16, disk: 0.6, lens: 0.34, pulse: 0.06, rim: 0.0, tilt: -0.33, spin: 0.34 },
  { zoom: 0.19, disk: 0.76, lens: 1.0, pulse: 0.14, rim: 0.0, tilt: -0.3, spin: 0.42 },
  { zoom: 0.22, disk: 0.84, lens: 0.72, pulse: 1.0, rim: 0.14, tilt: -0.26, spin: 0.5 },
  { zoom: 0.262, disk: 0.92, lens: 0.86, pulse: 0.4, rim: 1.0, tilt: -0.22, spin: 0.58 },
  { zoom: 0.3, disk: 1.0, lens: 1.0, pulse: 0.28, rim: 0.72, tilt: -0.18, spin: 0.66 },
];

function profileForIndex(stageIndex: number): SceneParams {
  const clamped = Math.min(STAGE_PROFILES.length - 1, Math.max(0, stageIndex));
  return { ...STAGE_PROFILES[clamped] };
}

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const STARS = Array.from({ length: 190 }, (_, i) => {
  const depth = 0.25 + hash(i * 7.3 + 5) * 0.75;
  return {
    x: hash(i + 1),
    y: hash(i * 3.7 + 11),
    r: 0.35 + hash(i * 5.1 + 2) * 1.25,
    depth,
    phase: hash(i * 9.7 + 3) * Math.PI * 2,
    speed: 0.4 + hash(i * 11.3 + 8) * 1.1,
    warm: hash(i * 13.1 + 4) > 0.72,
    bright: hash(i * 17.9 + 6) > 0.88,
  };
});

const DUST = Array.from({ length: 54 }, (_, i) => ({
  phase: hash(i * 4.3 + 1.7) * Math.PI * 2,
  radius: 1.58 + hash(i * 6.1 + 9.2) * 1.15,
  size: 0.7 + hash(i * 8.7 + 2.3) * 1.6,
  alpha: 0.35 + hash(i * 10.1 + 4.4) * 0.65,
  speed: 0.7 + hash(i * 12.3 + 5.8) * 0.7,
}));

function strokeEllipseArc(
  ctx: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  start: number,
  end: number,
  stroke: string | CanvasGradient,
  lineWidth: number
) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, start, end);
  ctx.stroke();
}

function drawScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cur: SceneParams,
  time: number,
  pointerX: number,
  pointerY: number,
  scrollNorm: number
) {
  const cx = w / 2 + pointerX * 18;
  const cy = h * 0.5 + pointerY * 12 - (scrollNorm - 0.5) * 22;
  const minDim = Math.max(1, Math.min(w, h));
  const rs = minDim * cur.zoom;

  // Deep-space backdrop
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#04060F');
  bg.addColorStop(0.52, '#070A1B');
  bg.addColorStop(1, '#080A18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Nebular colour fields (violet + cyan) with soft pointer drift
  const nebA = ctx.createRadialGradient(
    cx - w * 0.26 - pointerX * 14,
    cy - h * 0.2,
    0,
    cx - w * 0.26,
    cy - h * 0.2,
    minDim * 1.05
  );
  nebA.addColorStop(0, `rgba(109, 74, 255, ${0.25 + Math.sin(time * 0.12) * 0.02})`);
  nebA.addColorStop(0.45, 'rgba(109, 74, 255, 0.09)');
  nebA.addColorStop(1, 'rgba(109, 74, 255, 0)');
  ctx.fillStyle = nebA;
  ctx.fillRect(0, 0, w, h);

  const nebB = ctx.createRadialGradient(
    cx + w * 0.3 + pointerX * 12,
    cy + h * 0.14,
    0,
    cx + w * 0.3,
    cy + h * 0.14,
    minDim * 0.9
  );
  nebB.addColorStop(0, 'rgba(80, 198, 232, 0.17)');
  nebB.addColorStop(0.5, 'rgba(80, 198, 232, 0.055)');
  nebB.addColorStop(1, 'rgba(80, 198, 232, 0)');
  ctx.fillStyle = nebB;
  ctx.fillRect(0, 0, w, h);

  // Warm glow pooled around the accretion disk
  const warmPool = ctx.createRadialGradient(cx, cy, rs * 0.7, cx, cy, rs * 4.2);
  warmPool.addColorStop(0, `rgba(229, 169, 82, ${0.14 + cur.disk * 0.1})`);
  warmPool.addColorStop(0.4, `rgba(167, 139, 250, ${0.08 + cur.lens * 0.05})`);
  warmPool.addColorStop(1, 'rgba(5, 7, 17, 0)');
  ctx.fillStyle = warmPool;
  ctx.fillRect(0, 0, w, h);

  // Deterministic starfield with depth parallax and gentle twinkle
  for (const star of STARS) {
    const sx =
      (((star.x * w + pointerX * 26 * star.depth + scrollNorm * 14 * star.depth) % w) + w) % w;
    const sy = (((star.y * h + pointerY * 16 * star.depth) % h) + h) % h;
    const twinkle = 0.55 + 0.45 * Math.sin(time * star.speed + star.phase);
    const radius = star.r * (0.7 + star.depth * 0.5);
    ctx.globalAlpha = (0.22 + star.depth * 0.52) * twinkle;
    ctx.fillStyle = star.warm ? '#F0C377' : '#DCE6FF';
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, Math.PI * 2);
    ctx.fill();
    if (star.bright) {
      ctx.globalAlpha *= 0.42;
      ctx.fillRect(sx - radius * 3.6, sy - 0.35, radius * 7.2, 0.7);
      ctx.fillRect(sx - 0.35, sy - radius * 3.6, 0.7, radius * 7.2);
    }
  }
  ctx.globalAlpha = 1;

  // Faint starfield arcs bent around the mass (lensing cue on outer field)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(cur.tilt);
  for (let i = 0; i < 4; i++) {
    const radius = rs * (2.85 + i * 0.48);
    ctx.strokeStyle = `rgba(190, 206, 255, ${0.045 + cur.lens * 0.04})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius, Math.PI * (1.06 + i * 0.05), Math.PI * (1.92 - i * 0.04));
    ctx.stroke();
  }
  ctx.restore();

  // Rotated accretion-disk coordinate frame (back half behind shadow)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(cur.tilt);

  // Soft outer disk glow (squashed radial gradient)
  ctx.save();
  ctx.scale(1, 0.27);
  const diskPool = ctx.createRadialGradient(0, 0, rs * 0.95, 0, 0, rs * 3.05);
  diskPool.addColorStop(0, `rgba(255, 206, 138, ${0.28 * cur.disk})`);
  diskPool.addColorStop(0.34, `rgba(240, 170, 92, ${0.15 * cur.disk})`);
  diskPool.addColorStop(0.68, `rgba(124, 92, 255, ${0.09 * cur.disk})`);
  diskPool.addColorStop(1, 'rgba(109, 74, 255, 0)');
  ctx.fillStyle = diskPool;
  ctx.beginPath();
  ctx.arc(0, 0, rs * 3.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Multi-band luminous accretion disk (back half)
  const bands: ReadonlyArray<{
    scale: number;
    width: number;
    alpha: number;
    hue: string;
    peak: number;
  }> = [
    { scale: 2.62, width: 0.5, alpha: 0.1, hue: '109, 74, 255', peak: 0.62 },
    { scale: 2.24, width: 0.38, alpha: 0.18, hue: '196, 130, 255', peak: 0.6 },
    { scale: 2.02, width: 0.34, alpha: 0.26, hue: '229, 169, 82', peak: 0.67 },
    { scale: 1.78, width: 0.24, alpha: 0.4, hue: '247, 203, 126', peak: 0.69 },
    { scale: 1.58, width: 0.16, alpha: 0.52, hue: '255, 240, 208', peak: 0.7 },
  ];
  for (const band of bands) {
    const rx = rs * band.scale;
    const ry = rx * 0.245;
    const strokeGrad = ctx.createLinearGradient(-rx, 0, rx, 0);
    const alpha = band.alpha * cur.disk;
    strokeGrad.addColorStop(0, `rgba(${band.hue}, 0)`);
    strokeGrad.addColorStop(band.peak * 0.35, `rgba(${band.hue}, ${alpha * 0.55})`);
    strokeGrad.addColorStop(band.peak, `rgba(${band.hue}, ${Math.min(0.95, alpha * 1.75)})`);
    strokeGrad.addColorStop(0.9, `rgba(${band.hue}, ${alpha * 0.45})`);
    strokeGrad.addColorStop(1, `rgba(${band.hue}, 0)`);
    strokeEllipseArc(
      ctx,
      rx,
      ry,
      0,
      Math.PI * 2,
      strokeGrad,
      Math.max(1.4, rs * band.width * 0.34)
    );
  }

  // Fine concentric dust lanes for texture
  for (let i = 0; i < 5; i++) {
    const rx = rs * (1.66 + i * 0.17);
    const ry = rx * 0.245;
    const grad = ctx.createLinearGradient(-rx, 0, rx, 0);
    const alpha = (0.08 + i * 0.022) * cur.disk;
    grad.addColorStop(0, 'rgba(255, 222, 170, 0)');
    grad.addColorStop(0.68, `rgba(255, 226, 178, ${alpha})`);
    grad.addColorStop(1, 'rgba(255, 222, 170, 0)');
    strokeEllipseArc(ctx, rx, ry, 0, Math.PI * 2, grad, Math.max(0.8, rs * 0.016));
  }

  // Lensed arcs of the far disk bending over and under the shadow
  if (cur.lens > 0.02) {
    ctx.lineCap = 'round';
    const topRx = rs * 1.04;
    const topRy = rs * (1.36 + cur.lens * 0.12);

    const topGrad = ctx.createLinearGradient(-topRx, 0, topRx, 0);
    topGrad.addColorStop(0, 'rgba(229, 169, 82, 0)');
    topGrad.addColorStop(0.24, `rgba(240, 190, 118, ${0.16 * cur.lens})`);
    topGrad.addColorStop(0.52, `rgba(255, 230, 176, ${0.34 + cur.lens * 0.42})`);
    topGrad.addColorStop(0.78, `rgba(240, 190, 118, ${0.16 * cur.lens})`);
    topGrad.addColorStop(1, 'rgba(229, 169, 82, 0)');
    // Soft halo + crisp core of the lensed upper arch
    strokeEllipseArc(ctx, topRx, topRy, Math.PI * 1.07, Math.PI * 1.93, topGrad, Math.max(3, rs * 0.2));
    ctx.globalAlpha = 0.35;
    strokeEllipseArc(ctx, topRx, topRy, Math.PI * 1.08, Math.PI * 1.92, topGrad, Math.max(2, rs * 0.12));
    ctx.globalAlpha = 1;
    strokeEllipseArc(ctx, topRx, topRy, Math.PI * 1.1, Math.PI * 1.9, topGrad, Math.max(1.2, rs * 0.04));

    // Cooler counter-arc underneath
    const botRx = rs * 1.16;
    const botRy = rs * (1.48 + cur.lens * 0.14);
    const botGrad = ctx.createLinearGradient(-botRx, 0, botRx, 0);
    botGrad.addColorStop(0, 'rgba(124, 105, 255, 0)');
    botGrad.addColorStop(0.5, `rgba(167, 139, 250, ${0.2 + cur.lens * 0.32})`);
    botGrad.addColorStop(1, 'rgba(124, 105, 255, 0)');
    strokeEllipseArc(ctx, botRx, botRy, Math.PI * 0.12, Math.PI * 0.88, botGrad, Math.max(1.2, rs * 0.07));
  }
  ctx.restore();

  // Event horizon shadow
  const shadow = ctx.createRadialGradient(cx, cy, rs * 0.2, cx, cy, rs);
  shadow.addColorStop(0, '#000000');
  shadow.addColorStop(0.8, '#010208');
  shadow.addColorStop(1, '#050711');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.arc(cx, cy, rs, 0, Math.PI * 2);
  ctx.fill();

  // Photon ring: soft glow, crisp core, fine inner ring
  const ringAlpha = 0.34 + cur.lens * 0.46;
  ctx.save();
  ctx.strokeStyle = `rgba(255, 208, 140, ${ringAlpha * 0.18})`;
  ctx.lineWidth = Math.max(4, rs * 0.17);
  ctx.beginPath();
  ctx.arc(cx, cy, rs * 1.02, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 236, 200, ${ringAlpha})`;
  ctx.lineWidth = Math.max(1.2, rs * 0.03);
  ctx.beginPath();
  ctx.arc(cx, cy, rs * 1.018, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(167, 139, 250, ${ringAlpha * 0.35})`;
  ctx.lineWidth = Math.max(1, rs * 0.016);
  ctx.beginPath();
  ctx.arc(cx, cy, rs * 0.972, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Front disk band crossing in front of the shadow
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(cur.tilt);

  const frontBands: ReadonlyArray<{
    scale: number;
    squash: number;
    width: number;
    alpha: number;
    hue: string;
    glow: boolean;
  }> = [
    { scale: 2.18, squash: 0.235, width: 0.18, alpha: 0.16, hue: '229, 169, 82', glow: true },
    { scale: 1.98, squash: 0.245, width: 0.2, alpha: 0.42, hue: '240, 186, 110', glow: false },
    { scale: 1.8, squash: 0.238, width: 0.11, alpha: 0.56, hue: '255, 238, 204', glow: false },
  ];
  for (const band of frontBands) {
    const rx = rs * band.scale;
    const ry = rx * band.squash;
    const grad = ctx.createLinearGradient(-rx, 0, rx, 0);
    const a = band.alpha * cur.disk;
    grad.addColorStop(0, `rgba(${band.hue}, 0)`);
    grad.addColorStop(0.2, `rgba(${band.hue}, ${a * 0.62})`);
    grad.addColorStop(0.5, `rgba(${band.hue}, ${Math.min(0.95, a * 1.35)})`);
    grad.addColorStop(0.78, `rgba(${band.hue}, ${a * 0.58})`);
    grad.addColorStop(1, `rgba(${band.hue}, 0)`);
    ctx.lineCap = 'round';
    if (band.glow) {
      ctx.globalAlpha = 0.45;
      strokeEllipseArc(ctx, rx, ry, Math.PI * 0.03, Math.PI * 0.97, grad, Math.max(4, rs * band.width));
      ctx.globalAlpha = 1;
    }
    strokeEllipseArc(
      ctx,
      rx,
      ry,
      Math.PI * 0.035,
      Math.PI * 0.965,
      grad,
      Math.max(1.5, rs * band.width * 0.48)
    );
  }

  // Orbiting dust specks on the near side of the disk
  for (const speck of DUST) {
    const angle = time * (0.2 + cur.spin * 0.5) * speck.speed + speck.phase;
    if (Math.sin(angle) <= 0.02) continue;
    const sx = Math.cos(angle) * rs * speck.radius;
    const sy = Math.sin(angle) * rs * speck.radius * 0.245;
    ctx.fillStyle = `rgba(255, 236, 202, ${speck.alpha * cur.disk * (0.35 + 0.65 * Math.sin(angle))})`;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(0.6, (rs / 110) * speck.size), 0, Math.PI * 2);
    ctx.fill();
  }

  // Bright orbiting hotspots with luminous halos
  for (let k = 0; k < 4; k++) {
    const angle = time * (0.34 + cur.spin * 0.55) + k * ((Math.PI * 2) / 4) + 0.35;
    if (Math.sin(angle) <= 0.08) continue;
    const frontRx = rs * 1.9;
    const frontRy = frontRx * 0.245;
    const hx = Math.cos(angle) * frontRx * 0.96;
    const hy = Math.sin(angle) * frontRy * 0.96;
    const haloRadius = rs * (0.2 + 0.03 * Math.sin(angle));
    const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, haloRadius);
    glow.addColorStop(0, `rgba(255, 250, 236, ${0.95 * cur.disk})`);
    glow.addColorStop(0.32, `rgba(255, 214, 150, ${0.55 * cur.disk})`);
    glow.addColorStop(1, 'rgba(240, 180, 100, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(hx, hy, haloRadius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Crimson horizon rim (event-horizon stage emphasis)
  if (cur.rim > 0.02) {
    const rimPulse = 0.66 + 0.26 * Math.sin(time * 1.5);
    ctx.save();
    ctx.strokeStyle = `rgba(251, 113, 133, ${Math.min(0.32, cur.rim * rimPulse * 0.26)})`;
    ctx.lineWidth = Math.max(4, rs * 0.14);
    ctx.beginPath();
    ctx.arc(cx, cy, rs * 1.008, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 150, 168, ${Math.min(0.86, cur.rim * rimPulse * 0.72)})`;
    ctx.lineWidth = Math.max(1.4, rs * 0.036);
    ctx.beginPath();
    ctx.arc(cx, cy, rs * 1.005, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Expanding time-dilation ripples (stage 3 emphasis)
  if (cur.pulse > 0.02) {
    for (let k = 0; k < 5; k++) {
      const phase = (time * 0.14 + k / 5) % 1;
      const radius = rs * (1.22 + phase * 2.9);
      const alpha = (1 - phase) * (1 - phase) * 0.42 * cur.pulse;
      ctx.strokeStyle =
        k % 2 === 0
          ? `rgba(80, 198, 232, ${alpha})`
          : `rgba(167, 139, 250, ${alpha * 0.75})`;
      ctx.lineWidth = Math.max(1, (1 - phase) * 2.2);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Subtle vignette to blend into the surrounding glass chrome
  const vignette = ctx.createRadialGradient(cx, cy, minDim * 0.35, cx, cy, Math.max(w, h) * 0.74);
  vignette.addColorStop(0, 'rgba(4, 6, 15, 0)');
  vignette.addColorStop(0.72, 'rgba(4, 6, 15, 0.22)');
  vignette.addColorStop(1, 'rgba(4, 6, 15, 0.74)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
}

/**
 * Cinematic, lazily loaded black-hole backdrop. Artistic illustration only —
 * the deterministic, interactive physics lives in JourneyStageVisual.
 *
 * - Interpolates smoothly between per-stage camera/accretion profiles.
 * - Lazy-mounted only for black-hole stages (`dynamic(..., { ssr: false })`).
 * - Falls back to the observatory cover image if canvas is unavailable.
 * - Freezes on pause and renders a static frame under reduced motion.
 */
export default function JourneyBlackHoleScene({
  stageIndex,
  stageCount,
  isPaused,
  fallbackImageSrc,
  fallbackImageAlt,
  className,
}: JourneyBlackHoleSceneProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reduced = useAbyssMotionPreference();
  // Keeps the visual state continuous across stage changes instead of snapping.
  const currentRef = React.useRef<SceneParams | null>(null);
  const timeRef = React.useRef(0);

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const target = profileForIndex(stageIndex);
    if (!currentRef.current) currentRef.current = { ...target };
    const current = currentRef.current;
    if (reduced) {
      for (const key of SCENE_KEYS) current[key] = target[key];
    }

    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let scrollNorm = reduced
      ? 0
      : Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));

    let disposed = false;
    let renderActive = false;
    let rafId = 0;
    let last = performance.now();

    const renderFrame = (advance: boolean, dt: number) => {
      if (width <= 0 || height <= 0) return;
      if (reduced) {
        for (const key of SCENE_KEYS) current[key] = target[key];
        pointerX = 0;
        pointerY = 0;
      } else if (advance) {
        const ease = 1 - Math.exp(-dt * 2.4);
        const pointerEase = 1 - Math.exp(-dt * 3);
        for (const key of SCENE_KEYS) {
          current[key] += (target[key] - current[key]) * ease;
        }
        pointerX += (targetPointerX - pointerX) * pointerEase;
        pointerY += (targetPointerY - pointerY) * pointerEase;
        timeRef.current += dt;
      }
      drawScene(ctx, width, height, current, timeRef.current, pointerX, pointerY, scrollNorm);
    };

    const updateScrollNorm = () => {
      scrollNorm = reduced
        ? 0
        : Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateScrollNorm();
      renderFrame(false, 0);
    };

    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(wrap);

    const handlePointerMove = (event: PointerEvent) => {
      if (reduced) return;
      const rect = wrap.getBoundingClientRect();
      targetPointerX = Math.max(
        -1,
        Math.min(1, ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2)
      );
      targetPointerY = Math.max(
        -1,
        Math.min(1, ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2)
      );
    };
    const handlePointerLeave = () => {
      targetPointerX = 0;
      targetPointerY = 0;
    };
    wrap.addEventListener('pointermove', handlePointerMove);
    wrap.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('scroll', updateScrollNorm, { passive: true });

    const loop = (now: number) => {
      rafId = 0;
      if (disposed || !renderActive) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      renderFrame(true, dt);
      if (renderActive) rafId = requestAnimationFrame(loop);
    };

    const stopObserving = observeRenderActivity(wrap, (active) => {
      renderActive = active;
      cancelAnimationFrame(rafId);
      rafId = 0;
      if (!active) return;
      if (!reduced && !isPaused) {
        last = performance.now();
        rafId = requestAnimationFrame(loop);
      } else {
        renderFrame(false, 0);
      }
    });

    return () => {
      disposed = true;
      renderActive = false;
      cancelAnimationFrame(rafId);
      stopObserving();
      observer.disconnect();
      window.removeEventListener('scroll', updateScrollNorm);
      wrap.removeEventListener('pointermove', handlePointerMove);
      wrap.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [stageIndex, isPaused, reduced]);

  return (
    <div
      ref={wrapRef}
      data-testid="journey-black-hole-scene"
      data-stage-index={stageIndex}
      data-stage-count={stageCount}
      data-motion={reduced ? 'reduced' : 'full'}
      className={cn('absolute inset-0 overflow-hidden bg-[#050711]', className)}
    >
      {/* Fallback cover image (visible while the canvas is unsupported) */}
      <Image
        src={fallbackImageSrc}
        alt={fallbackImageAlt}
        fill
        sizes="(max-width: 1024px) 100vw, 900px"
        referrerPolicy="no-referrer"
        className="object-cover opacity-70"
      />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,7,17,0.55)_0%,rgba(5,7,17,0)_28%,rgba(5,7,17,0.1)_62%,rgba(6,8,20,0.92)_100%)]"
      />
      <div
        aria-hidden="true"
        className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-20"
      />
    </div>
  );
}
