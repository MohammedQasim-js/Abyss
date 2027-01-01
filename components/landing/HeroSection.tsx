import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import eventHorizonImg from '@/src/assets/images/journey_event_horizon_1797083635566.jpg';

/**
 * Section 01 — The Unknown.
 * Full-screen editorial cover: the black-hole plate is the focal point, with a
 * static observatory reticle and concise copy. No pointer or scroll parallax.
 */
export default function HeroSection() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#05080b] pt-[72px]"
    >
      {/* Focal astronomical plate */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Image
          src={eventHorizonImg}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[62%_46%] sm:object-[60%_45%]"
        />
      </div>

      {/* Readability scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,#05080b_0%,rgba(5,_8,_11,0.94)_16%,rgba(5,_8,_11,0.76)_34%,rgba(5,_8,_11,0.28)_58%,rgba(5,_8,_11,0.08)_78%,rgba(5,_8,_11,0.4)_100%)] sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(5,_8,_11,0.9)_0%,rgba(5,_8,_11,0.5)_22%,rgba(5,_8,_11,0.3)_48%,rgba(5,_8,_11,0.82)_82%,#05080b_100%)] sm:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-[#05080b]/90 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-44 bg-gradient-to-t from-[#05080b] via-[#05080b]/70 to-transparent"
      />

      {/* Static observatory reticle around the shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[45%] left-[55%] -z-10 hidden aspect-square w-[min(42vw,520px)] -translate-x-1/2 -translate-y-1/2 lg:block"
      >
        <svg viewBox="0 0 560 560" className="h-full w-full" aria-hidden="true">
          <circle
            cx="280"
            cy="280"
            r="272"
            fill="none"
            stroke="rgba(241,233,216,0.18)"
            strokeWidth="1"
            strokeDasharray="2 10"
          />
          <circle
            cx="280"
            cy="280"
            r="236"
            fill="none"
            stroke="rgba(98,199,214,0.32)"
            strokeWidth="1.25"
            strokeDasharray="90 1392"
            transform="rotate(-22 280 280)"
          />
          <circle
            cx="280"
            cy="280"
            r="236"
            fill="none"
            stroke="rgba(227,166,75,0.3)"
            strokeWidth="1.25"
            strokeDasharray="46 1436"
            transform="rotate(98 280 280)"
          />
          <g stroke="rgba(241,233,216,0.42)" strokeWidth="1.25" fill="none">
            <path d="M150 120h-22v22" />
            <path d="M410 120h22v22" />
            <path d="M150 440h-22v-22" />
            <path d="M410 440h22v-22" />
          </g>
          <g stroke="rgba(241,233,216,0.3)" strokeWidth="1">
            <line x1="280" y1="8" x2="280" y2="32" />
            <line x1="280" y1="528" x2="280" y2="552" />
            <line x1="8" y1="280" x2="32" y2="280" />
            <line x1="528" y1="280" x2="552" y2="280" />
          </g>
          <circle cx="280" cy="280" r="126" fill="none" stroke="rgba(241,233,216,0.1)" strokeWidth="1" />
        </svg>
        <p className="absolute bottom-1 left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-[0.2em] whitespace-nowrap text-[#c9c6b8] uppercase">
          Illustrative rendering · Not to scale
        </p>
      </div>

      {/* Editorial cover copy */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 pt-8 pb-10 sm:px-8 lg:px-12">
        <div className="max-w-[780px]">
          <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-[#8ad6e2] uppercase sm:text-[11px]">
            <span aria-hidden="true" className="h-px w-8 bg-[#62c7d6]/60" />
            Interactive digital observatory
          </p>

          <h1 id="hero-title" className="mt-6 sm:mt-7">
            <span className="landing-wordmark block text-[clamp(4.25rem,16vw,10.5rem)] uppercase">
              ABYSS
            </span>
            <span className="sr-only"> — Learn the depths of the Universe.</span>
          </h1>

          <p className="mt-2 max-w-[19rem] font-display text-[clamp(1.55rem,4.4vw,3.25rem)] leading-[1.06] tracking-[-0.02em] text-[#f1e9d8] sm:mt-3 sm:max-w-[34rem]">
            Learn the depths of the <span className="text-[#e3a64b]">Universe.</span>
          </p>

          <p className="mt-5 max-w-[34rem] text-[15px] leading-relaxed text-[#c9c6b8] sm:text-[17px]">
            An interactive observatory where curiosity becomes exploration. Explore
            real celestial objects, test astrophysics in simulations, follow guided
            journeys, and learn with a companion that stays in context.
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/explorer"
              className="abyss-liquid group inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[3px] px-7 text-[15px] font-semibold sm:w-auto"
            >
              Begin Exploring
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="#about"
              className="group inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-[3px] border border-[#f1e9d8]/20 bg-[#05080b]/45 px-7 text-[15px] font-medium text-[#f1e9d8] transition-colors duration-200 hover:border-[#e3a64b]/50 hover:bg-[#151c24] sm:w-auto"
            >
              Discover Abyss
              <ArrowDown
                className="h-4 w-4 text-[#e3a64b] transition-transform duration-200 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <p className="mt-5 font-mono text-[11px] tracking-[0.14em] text-[#96a1aa] uppercase">
            Free to explore · No account required to begin
          </p>
        </div>
      </div>

      {/* Chapter footer */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-end justify-between gap-6 px-5 pb-7 sm:px-8 lg:px-12">
        <a
          href="#scale"
          className="group inline-flex min-h-10 items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-[#96a1aa] uppercase transition-colors duration-200 hover:text-[#f1e9d8]"
        >
          <ArrowDown
            className="h-3.5 w-3.5 text-[#62c7d6] transition-transform duration-200 group-hover:translate-y-0.5"
            aria-hidden="true"
          />
          Scroll to descend
        </a>
        <div className="hidden items-center gap-4 font-mono text-[11px] tracking-[0.22em] text-[#96a1aa] uppercase md:flex">
          <span className="text-[#f1e9d8]">01</span>
          <span aria-hidden="true" className="h-px w-12 bg-[#f1e9d8]/20" />
          <span>The Unknown</span>
        </div>
      </div>
    </section>
  );
}
