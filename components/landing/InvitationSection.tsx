'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Compass } from 'lucide-react';
import deepSpaceImg from '@/src/assets/images/hero_deep_space_nebula_1797085480577.jpg';
import {
  LandingReveal,
  Magnetic,
  useSectionParallax,
} from '@/components/landing/landing-motion';

/**
 * Section 07 — The Invitation.
 * A full-width closing scene over the deep-space nebula. The background drifts
 * on a slow parallax layer (disabled under reduced motion) while the copy stays
 * still enough to read comfortably.
 */
export default function InvitationSection() {
  const { ref, y } = useSectionParallax<HTMLElement>(38);

  return (
    <section
      ref={ref}
      id="enter"
      aria-labelledby="invitation-title"
      className="relative isolate flex min-h-[82svh] items-center overflow-hidden border-t border-white/[0.05] bg-[#04060f] py-24 sm:py-32"
    >
      {/* Deep-space backdrop, lazy loaded and gently parallaxed */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-[-10%] -z-10"
        style={{ y }}
      >
        <Image
          src={deepSpaceImg}
          alt=""
          fill
          loading="lazy"
          quality={80}
          sizes="100vw"
          className="object-cover object-[68%_50%] opacity-80"
        />
      </motion.div>

      {/* Readability overlays */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#04060f_0%,rgba(4,6,15,0.55)_32%,rgba(4,6,15,0.45)_58%,#04060f_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(75%_75%_at_50%_50%,rgba(4,6,15,0.38)_0%,rgba(4,6,15,0.82)_72%,#04060f_100%)]"
      />
      <div
        aria-hidden="true"
        className="landing-vignette absolute inset-0 -z-10"
      />

      {/* Quiet observatory mark behind the headline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 hidden aspect-square w-[min(78vw,760px)] -translate-x-1/2 -translate-y-1/2 opacity-60 lg:block"
      >
        <svg viewBox="0 0 760 760" className="h-full w-full" aria-hidden="true">
          <circle
            cx="380"
            cy="380"
            r="336"
            fill="none"
            stroke="rgba(245,244,255,0.12)"
            strokeWidth="1"
            strokeDasharray="2 12"
          />
          <circle
            cx="380"
            cy="380"
            r="264"
            fill="none"
            stroke="rgba(167,139,250,0.16)"
            strokeWidth="1"
          />
          <g stroke="rgba(80,198,232,0.34)" strokeWidth="1.2">
            <line x1="380" y1="26" x2="380" y2="62" />
            <line x1="380" y1="698" x2="380" y2="734" />
            <line x1="26" y1="380" x2="62" y2="380" />
            <line x1="698" y1="380" x2="734" y2="380" />
          </g>
        </svg>
      </div>

      <div className="relative mx-auto w-full max-w-[960px] px-5 text-center sm:px-8">
        <LandingReveal>
          <p className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-[#04060f]/45 px-4 py-2 font-mono text-[10px] tracking-[0.24em] text-[#D8D6F5]/90 uppercase backdrop-blur-md">
            <Compass className="h-3.5 w-3.5 text-[#50C6E8]" aria-hidden="true" />
            07 &middot; The invitation
          </p>

          <h2
            id="invitation-title"
            className="mx-auto mt-7 max-w-[880px] font-display text-[clamp(2.5rem,6.6vw,5.2rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-[#F5F4FF] [text-shadow:0_6px_40px_rgba(4,6,15,0.8)]"
          >
            The universe is waiting to be{' '}
            <span className="abyss-gradient-text">explored.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-[16px] leading-relaxed text-[#D2D4E8] sm:text-[18px]">
            Your journey into the unknown begins here.
          </p>
        </LandingReveal>

        <LandingReveal delay={0.1}>
          <div className="mx-auto mt-9 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center">
            <Magnetic strength={7} className="w-full sm:w-auto">
              <Link
                href="/app"
                className="abyss-liquid group inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full px-8 text-[15px] font-semibold text-white sm:w-auto"
              >
                Enter Abyss
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Magnetic>
            <Link
              href="/journeys"
              className="group inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-[#04060f]/45 px-7 text-[15px] font-medium text-[#F5F4FF] backdrop-blur-md transition-colors duration-300 hover:border-[#A78BFA]/45 hover:bg-white/[0.08] sm:w-auto"
            >
              Explore Learning Journeys
              <ArrowRight
                className="h-4 w-4 text-[#A78BFA] transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <p className="mt-6 font-mono text-[10px] tracking-[0.22em] text-[#A5A7C4]/80 uppercase">
            Free to explore &middot; No account required to begin
          </p>
        </LandingReveal>
      </div>
    </section>
  );
}
