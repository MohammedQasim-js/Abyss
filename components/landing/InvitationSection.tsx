import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Compass } from 'lucide-react';
import deepSpaceImg from '@/src/assets/images/hero_deep_space_nebula_1797085480577.jpg';

/**
 * Section 09 — The Invitation.
 * A full-width closing plate over the deep-space nebula. The backdrop is
 * static and lazy-loaded; the copy stays in a quiet, readable column.
 */
export default function InvitationSection() {
  return (
    <section
      id="enter"
      aria-labelledby="invitation-title"
      className="relative isolate flex min-h-[82svh] items-center overflow-hidden border-t border-[#f1e9d8]/10 bg-[#05080b] py-24 sm:py-32"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Image
          src={deepSpaceImg}
          alt=""
          fill
          loading="lazy"
          quality={78}
          sizes="100vw"
          className="object-cover object-[68%_50%] opacity-75"
        />
      </div>

      {/* Readability overlays */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#05080b_0%,rgba(5,_8,_11,0.58)_32%,rgba(5,_8,_11,0.46)_58%,#05080b_100%)]"
      />
      <div
        aria-hidden="true"
        className="landing-invitation-vignette absolute inset-0 -z-10"
      />
      <div aria-hidden="true" className="landing-vignette absolute inset-0 -z-10" />

      {/* Quiet observatory mark behind the headline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 hidden aspect-square w-[min(78vw,760px)] -translate-x-1/2 -translate-y-1/2 opacity-55 lg:block"
      >
        <svg viewBox="0 0 760 760" className="h-full w-full" aria-hidden="true">
          <circle
            cx="380"
            cy="380"
            r="336"
            fill="none"
            stroke="rgba(241, 233, 216,0.12)"
            strokeWidth="1"
            strokeDasharray="2 12"
          />
          <circle
            cx="380"
            cy="380"
            r="264"
            fill="none"
            stroke="rgba(227, 166, 75,0.16)"
            strokeWidth="1"
          />
          <g stroke="rgba(98, 199, 214,0.34)" strokeWidth="1.2">
            <line x1="380" y1="26" x2="380" y2="62" />
            <line x1="380" y1="698" x2="380" y2="734" />
            <line x1="26" y1="380" x2="62" y2="380" />
            <line x1="698" y1="380" x2="734" y2="380" />
          </g>
        </svg>
      </div>

      <div className="relative mx-auto w-full max-w-[960px] px-5 text-center sm:px-8">
        <p className="inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.22em] text-[#8ad6e2] uppercase">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          09 · The Invitation
        </p>

        <h2
          id="invitation-title"
          className="abyss-hero-title mx-auto mt-6 max-w-[880px] text-[clamp(2.5rem,6vw,4.5rem)] text-[#f1e9d8] [text-shadow:0_6px_40px_rgba(5,_8,_11,0.8)]"
        >
          The universe is waiting to be{' '}
          <span className="text-[#e3a64b]">explored.</span>
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-[16px] leading-relaxed text-[#d2cbbd] sm:text-[18px]">
          Your journey into the unknown begins here.
        </p>

        <div className="mx-auto mt-9 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center">
          <Link
            href="/app"
            className="abyss-liquid group inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-[3px] px-8 text-[15px] font-semibold sm:w-auto"
          >
            Enter Abyss
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
          <Link
            href="/journeys"
            className="group inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-[3px] border border-[#f1e9d8]/20 bg-[#05080b]/45 px-7 text-[15px] font-medium text-[#f1e9d8] transition-colors duration-200 hover:border-[#e3a64b]/50 hover:bg-[#151c24] sm:w-auto"
          >
            Explore Learning Journeys
            <ArrowRight
              className="h-4 w-4 text-[#e3a64b] transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <p className="mt-6 font-mono text-[11px] tracking-[0.2em] text-[#96a1aa] uppercase">
          Free to explore · No account required to begin
        </p>
      </div>
    </section>
  );
}
