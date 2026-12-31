'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowDown, ArrowUpRight, Compass, Sparkles } from 'lucide-react';
import eventHorizonImg from '@/src/assets/images/journey_event_horizon_1797083635566.jpg';
import {
  Magnetic,
  useFinePointer,
  useLandingReducedMotion,
  useSmallViewport,
} from '@/components/landing/landing-motion';

/**
 * Section 01 — The Unknown.
 *
 * Full-screen cinematic hero. Depth is built with separate layers moving at
 * different rates: star field (slowest) → nebulae → black-hole visual →
 * observatory reticle → foreground dust → typography (fastest).
 * Pointer parallax is desktop-only and switches off under reduced motion.
 */
export default function HeroSection() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const reduced = useLandingReducedMotion();
  const small = useSmallViewport();
  const finePointer = useFinePointer();

  const pointerEnabled = finePointer && !small && !reduced;
  const simplified = reduced || small;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  /* ---------- Scroll-linked depth (points of travel are relative to hero) ---------- */
  const starY = useTransform(scrollYProgress, [0, 1], simplified ? ['0%', '0%'] : ['0%', '9%']);
  const nebulaY = useTransform(scrollYProgress, [0, 1], simplified ? ['0%', '0%'] : ['0%', '17%']);
  const visualY = useTransform(scrollYProgress, [0, 1], simplified ? ['0%', '0%'] : ['0%', '14%']);
  const visualScale = useTransform(scrollYProgress, [0, 1], simplified ? [1.04, 1.04] : [1.04, 1.13]);
  const reticleY = useTransform(scrollYProgress, [0, 1], simplified ? ['0%', '0%'] : ['0%', '30%']);
  const reticleOpacity = useTransform(scrollYProgress, [0, 0.8], simplified ? [1, 1] : [1, 0.12]);
  const foregroundY = useTransform(scrollYProgress, [0, 1], simplified ? ['0%', '0%'] : ['0%', '42%']);
  const contentY = useTransform(scrollYProgress, [0, 1], simplified ? ['0%', '0%'] : ['0%', '-9%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.78], simplified ? [1, 1] : [1, 0]);

  /* ---------- Pointer-linked depth (springs keep movement smooth) ---------- */
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 64, damping: 22, mass: 0.5 });
  const smoothY = useSpring(pointerY, { stiffness: 64, damping: 22, mass: 0.5 });

  const starsX = useTransform(smoothX, [-0.5, 0.5], [-9, 9]);
  const starsPointerY = useTransform(smoothY, [-0.5, 0.5], [-5, 5]);
  const nebulaX = useTransform(smoothX, [-0.5, 0.5], [-20, 20]);
  const nebulaPointerY = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);
  const visualX = useTransform(smoothX, [-0.5, 0.5], [-16, 16]);
  const visualPointerY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const visualRotate = useTransform(smoothX, [-0.5, 0.5], [-0.7, 0.7]);
  const reticleX = useTransform(smoothX, [-0.5, 0.5], [11, -11]);
  const reticlePointerY = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const foregroundX = useTransform(smoothX, [-0.5, 0.5], [26, -26]);
  const contentX = useTransform(smoothX, [-0.5, 0.5], [5, -5]);
  const contentPointerY = useTransform(smoothY, [-0.5, 0.5], [3, -3]);

  const handlePointerMove = React.useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (!pointerEnabled) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX.set(Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5)));
      pointerY.set(Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5)));
    },
    [pointerEnabled, pointerX, pointerY]
  );

  const handlePointerLeave = React.useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-labelledby="hero-title"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#05080b] pt-[72px]"
    >
      {/* Base deep-space gradient */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(125%_95%_at_72%_36%,#17202a_0%,#0f151b_34%,#05080b_72%)]"
      />

      {/* Depth layer 1 — star field (slowest) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[12%]"
        style={{ y: starY }}
      >
        <motion.div className="absolute inset-0" style={{ x: starsX, y: starsPointerY }}>
          <div className="landing-stars absolute inset-0 opacity-70" />
          <div className="landing-stars-fine absolute inset-0 opacity-55" />
        </motion.div>
      </motion.div>

      {/* Depth layer 2 — atmospheric nebula light */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ y: nebulaY }}
      >
        <motion.div className="absolute -inset-[12%]" style={{ x: nebulaX, y: nebulaPointerY }}>
          <div className="absolute top-[-12%] right-[-10%] h-[78vh] w-[78vw] min-w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(227,_166,_75,0.34),rgba(227,_166,_75,0.08)_46%,transparent_72%)]" />
          <div className="absolute bottom-[-24%] left-[-14%] h-[72vh] w-[72vw] min-w-[460px] rounded-full bg-[radial-gradient(closest-side,rgba(98,_199,_214,0.16),transparent_70%)]" />
          <div className="absolute top-[22%] left-[34%] h-[46vh] w-[48vw] rounded-full bg-[radial-gradient(closest-side,rgba(227,_166,_75,0.14),transparent_70%)]" />
        </motion.div>
      </motion.div>

      {/* Depth layer 3 — main black-hole visual */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ y: visualY, scale: visualScale }}
      >
        <motion.div
          className="absolute -inset-[4%]"
          style={{ x: visualX, y: visualPointerY, rotate: visualRotate }}
        >
          <Image
            src={eventHorizonImg}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[58%_45%] opacity-95 sm:object-[60%_46%]"
          />
        </motion.div>
      </motion.div>

      {/* Static readability overlays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,#05080b_0%,rgba(5,_8,_11,0.95)_14%,rgba(5,_8,_11,0.78)_32%,rgba(5,_8,_11,0.3)_56%,rgba(5,_8,_11,0.06)_78%,rgba(5,_8,_11,0.36)_100%)] sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,_8,_11,0.88)_0%,rgba(5,_8,_11,0.42)_16%,rgba(5,_8,_11,0.16)_40%,rgba(5,_8,_11,0.66)_72%,#05080b_100%)] sm:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#05080b]/90 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#05080b] via-[#05080b]/55 to-transparent"
      />

      {/* Depth layer 4 — observatory reticle around the shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[45%] left-[54%] z-[2] hidden aspect-square w-[min(44vw,540px)] -translate-x-1/2 -translate-y-1/2 lg:block"
      >
        <motion.div
          className="relative h-full w-full"
          style={{ x: reticleX, y: reticleY, opacity: reticleOpacity }}
        >
          <motion.div className="relative h-full w-full" style={{ y: reticlePointerY }}>
            <svg viewBox="0 0 560 560" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <circle
                cx="280"
                cy="280"
                r="272"
                fill="none"
                stroke="rgba(241, 233, 216,0.2)"
                strokeWidth="1"
                strokeDasharray="2 10"
                className="landing-orbit-ring"
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              />
            </svg>
            <svg
              viewBox="0 0 560 560"
              className="absolute inset-0 h-full w-full -rotate-[22deg]"
              aria-hidden="true"
            >
              <circle
                cx="280"
                cy="280"
                r="236"
                fill="none"
                stroke="rgba(98, 199, 214,0.32)"
                strokeWidth="1.25"
                strokeDasharray="90 1392"
                strokeLinecap="round"
              />
              <circle
                cx="280"
                cy="280"
                r="236"
                fill="none"
                stroke="rgba(227, 166, 75,0.3)"
                strokeWidth="1.25"
                strokeDasharray="46 1436"
                strokeLinecap="round"
                transform="rotate(120 280 280)"
              />
            </svg>
            <svg viewBox="0 0 560 560" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <g stroke="rgba(241, 233, 216,0.42)" strokeWidth="1.25" fill="none">
                <path d="M150 120h-22v22" />
                <path d="M410 120h22v22" />
                <path d="M150 440h-22v-22" />
                <path d="M410 440h22v-22" />
              </g>
              <g stroke="rgba(241, 233, 216,0.32)" strokeWidth="1">
                <line x1="280" y1="8" x2="280" y2="32" />
                <line x1="280" y1="528" x2="280" y2="552" />
                <line x1="8" y1="280" x2="32" y2="280" />
                <line x1="528" y1="280" x2="552" y2="280" />
              </g>
              <circle cx="280" cy="280" r="126" fill="none" stroke="rgba(241, 233, 216,0.1)" strokeWidth="1" />
            </svg>
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-[#05080b]/60 px-3 py-1 font-mono text-[9px] tracking-[0.22em] whitespace-nowrap text-[#c9c6b8]/80 uppercase">
              Illustrative rendering &middot; Not to scale
            </span>
          </motion.div>
        </motion.div>
      </div>

      {/* Depth layer 5 — foreground dust (fastest) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] hidden md:block"
        style={{ y: foregroundY }}
      >
        <motion.div className="absolute inset-0" style={{ x: foregroundX }}>
          <span className="absolute top-[20%] left-[72%] h-1.5 w-1.5 rounded-full bg-[#f1e9d8] shadow-[0_0_14px_4px_rgba(227,_166,_75,0.6)]" />
          <span className="absolute top-[64%] left-[87%] h-1 w-1 rounded-full bg-[#62c7d6] shadow-[0_0_12px_3px_rgba(98,_199,_214,0.55)]" />
          <span className="absolute top-[35%] left-[93%] h-2 w-2 rounded-full bg-[#e3a64b]/80 shadow-[0_0_18px_6px_rgba(227,_166,_75,0.45)]" />
          <span className="absolute top-[78%] left-[64%] h-1 w-1 rounded-full bg-[#f1e9d8]/80 shadow-[0_0_10px_3px_rgba(241,_233,_216,0.4)]" />
        </motion.div>
      </motion.div>

      {/* Typography & interface layer */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 pt-8 pb-10 sm:px-8 lg:px-12">
        <motion.div className="max-w-[780px]" style={{ y: contentY, opacity: contentOpacity }}>
          <motion.div style={{ x: contentX, y: contentPointerY }}>
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.045] px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] text-[#ddd6c6] uppercase backdrop-blur-md sm:text-[10.5px]">
              <Compass className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
              Interactive digital observatory
            </p>

            <h1 id="hero-title" className="mt-6 sm:mt-7">
              <span className="landing-wordmark block text-[clamp(4.5rem,17vw,11.5rem)] uppercase">
                ABYSS
              </span>
              <span className="sr-only"> — Learn the depths of the Universe.</span>
            </h1>

            <p className="mt-2 max-w-[19rem] font-display text-[clamp(1.55rem,4.4vw,3.35rem)] leading-[1.06] tracking-[-0.03em] text-[#f1e9d8] sm:mt-3 sm:max-w-[34rem]">
              Learn the depths of the{' '}
              <span className="abyss-gradient-text">Universe.</span>
            </p>

            <p className="mt-5 max-w-[30rem] text-[15px] leading-relaxed text-[#c9c6b8] sm:text-[17px]">
              &ldquo;An interactive universe where curiosity becomes exploration.&rdquo;
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <Magnetic className="w-full sm:w-auto" strength={7}>
                <Link
                  href="/explorer"
                  className="abyss-liquid group inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[3px] px-7 text-[15px] font-semibold text-white sm:w-auto"
                >
                  Begin Exploring
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </Magnetic>
              <Link
                href="#about"
                className="group inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-[3px] border border-white/15 bg-white/[0.045] px-7 text-[15px] font-medium text-[#f1e9d8] backdrop-blur-md transition-colors duration-300 hover:border-[#e3a64b]/45 hover:bg-white/[0.08] sm:w-auto"
              >
                Discover Abyss
                <ArrowDown
                  className="h-4 w-4 text-[#e3a64b] transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#96a1aa]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#62c7d6]" aria-hidden="true" />
                Free to explore
              </span>
              <span aria-hidden="true" className="hidden h-1 w-1 rounded-full bg-white/25 sm:inline-block" />
              <span>No account required to begin</span>
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom scroll cue & chapter marker */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-end justify-between gap-6 px-5 pb-7 sm:px-8 lg:px-12">
        <a
          href="#scale"
          className="group inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.24em] text-[#96a1aa] uppercase transition-colors duration-300 hover:text-[#f1e9d8]"
        >
          <span aria-hidden="true" className="relative block h-9 w-px overflow-hidden bg-white/15">
            <span className="landing-scroll-cue absolute inset-0 block bg-gradient-to-b from-[#e3a64b] via-[#e3a64b] to-[#62c7d6]" />
          </span>
          Scroll to descend
        </a>
        <div className="hidden items-center gap-4 font-mono text-[10px] tracking-[0.24em] text-[#96a1aa]/80 uppercase md:flex">
          <span className="text-[#f1e9d8]/75">01</span>
          <span aria-hidden="true" className="h-px w-12 bg-white/15" />
          <span>The Unknown</span>
        </div>
      </div>
    </section>
  );
}
