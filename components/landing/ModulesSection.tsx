'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  Orbit,
  Play,
  Sparkles,
} from 'lucide-react';
import earthImg from '@/src/assets/images/celestial_earth_orbital_1797088576419.jpg';
import eventHorizonImg from '@/src/assets/images/journey_event_horizon_1797083635566.jpg';
import { LandingReveal } from '@/components/landing/landing-motion';

/** Deep links into the real in-app AI companion, pre-filling the question. */
const SAMPLE_AI_QUESTION = 'Why does light bend near a black hole?';
const AI_SAMPLE_LINK = `/app?companion=open&prompt=${encodeURIComponent(SAMPLE_AI_QUESTION)}`;

const LESSON_PREVIEWS = [
  {
    title: 'Gravity: From Falling Apples to Cosmic Architecture',
    level: 'Beginner',
    icon: BookOpen,
  },
  {
    title: 'Orbital Mechanics & Kepler’s Three Laws',
    level: 'Beginner',
    icon: Orbit,
  },
  {
    title: 'Stars & Stellar Evolution',
    level: 'Beginner',
    icon: GraduationCap,
  },
];

function ModuleHeader({ index, label }: { index: string; label: string }) {
  return (
    <p className="relative inline-flex items-center gap-2.5 font-mono text-[10px] tracking-[0.24em] text-[#62c7d6] uppercase">
      <span className="text-[#96a1aa]/60">{index}</span>
      <span aria-hidden="true" className="h-px w-5 bg-white/20" />
      {label}
    </p>
  );
}

function ModuleLinkHint({ label }: { label: string }) {
  return (
    <div className="relative mt-6 flex items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
      <span className="text-[14px] font-semibold text-[#f1e9d8]">{label}</span>
      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#62c7d6] transition-colors duration-300 group-hover:text-[#e3a64b]">
        Open module
        <ArrowUpRight
          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </span>
    </div>
  );
}

/**
 * Section 04 — Introducing Abyss.
 * Five modules arranged in an asymmetric bento so each one earns a distinct
 * visual and a different rhythm rather than a repetitive grid of equal cards.
 * Every card links to the real module it introduces.
 */
export default function ModulesSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative overflow-hidden border-t border-white/[0.05] bg-[#080c11] py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-10%] left-[10%] h-[46vh] w-[46vw] rounded-full bg-[radial-gradient(closest-side,rgba(227,_166,_75,0.16),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12%] bottom-[8%] h-[52vh] w-[52vw] rounded-full bg-[radial-gradient(closest-side,rgba(98,_199,_214,0.1),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <p className="abyss-eyebrow">04 &middot; Introducing Abyss</p>
            <h2
              id="about-title"
              className="abyss-hero-title mt-5 text-[clamp(2.2rem,5.4vw,4.35rem)] text-[#f1e9d8]"
            >
              Don&rsquo;t just read about the universe.{' '}
              <span className="abyss-gradient-text">Explore it.</span>
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="text-sm leading-relaxed text-[#96a1aa] sm:text-base">
              Five connected instruments, one observatory. Each module is designed
              to turn a question into something you can see, test and remember.
            </p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:mt-16 sm:gap-5 lg:grid-cols-12">
          {/* 01 — COSMIC EXPLORER */}
          <LandingReveal className="h-full lg:col-span-7 lg:row-span-2">
            <Link
              href="/explorer"
              className="landing-card group relative flex h-full flex-col overflow-hidden rounded-[4px] p-6 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(98,_199,_214,0.22),transparent_70%)]"
              />

              <ModuleHeader index="01" label="Observatory" />

              <div className="relative mt-6">
                <h3 className="font-display text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-[#f1e9d8]">
                  Cosmic Explorer
                </h3>
                <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-[#96a1aa] sm:text-[15px]">
                  Discover celestial objects through an immersive 3D environment.
                </p>
              </div>

              <div className="relative mt-7 flex flex-1 flex-col overflow-hidden rounded-[4px] border border-white/[0.07] bg-[radial-gradient(120%_120%_at_50%_10%,#17202a_0%,#0a0f14_58%,#05080b_100%)]">
                <div
                  aria-hidden="true"
                  className="landing-stars absolute inset-0 opacity-25"
                />
                <svg
                  viewBox="0 0 600 340"
                  preserveAspectRatio="xMidYMid slice"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <ellipse
                    cx="300"
                    cy="175"
                    rx="250"
                    ry="92"
                    fill="none"
                    stroke="rgba(241, 233, 216,0.16)"
                    strokeWidth="1"
                    transform="rotate(-16 300 175)"
                  />
                  <ellipse
                    cx="300"
                    cy="175"
                    rx="196"
                    ry="64"
                    fill="none"
                    stroke="rgba(241, 233, 216,0.12)"
                    strokeWidth="1"
                    transform="rotate(18 300 175)"
                  />
                  <circle cx="480" cy="96" r="2.5" fill="#62c7d6" />
                  <circle cx="128" cy="244" r="2" fill="#e3a64b" />
                </svg>

                <div className="relative flex min-h-[260px] flex-1 items-center justify-center px-4 py-8 sm:min-h-[300px]">
                  <div className="relative aspect-square w-[58%] max-w-[260px] min-w-[170px]">
                    <div
                      aria-hidden="true"
                      className="absolute -inset-8 rounded-full bg-[radial-gradient(closest-side,rgba(98,_199,_214,0.28),transparent_72%)]"
                    />
                    <svg
                      viewBox="0 0 200 200"
                      className="absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)]"
                      aria-hidden="true"
                    >
                      <circle
                        cx="100"
                        cy="100"
                        r="97"
                        fill="none"
                        stroke="rgba(241, 233, 216,0.2)"
                        strokeWidth="0.8"
                        strokeDasharray="2 7"
                        className="landing-orbit-ring"
                        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                      />
                    </svg>
                    <div className="absolute inset-0 overflow-hidden rounded-full border border-white/15 shadow-[0_0_60px_-10px_rgba(98,_199,_214,0.5),inset_0_0_40px_rgba(5,_8,_11,0.55)]">
                      <Image
                        src={earthImg}
                        alt=""
                        aria-hidden="true"
                        fill
                        loading="lazy"
                        quality={80}
                        sizes="(max-width: 1024px) 60vw, 260px"
                        className="object-cover object-[50%_46%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full shadow-[inset_-16px_-14px_36px_rgba(5,_8,_11,0.55),inset_12px_10px_28px_rgba(98,_199,_214,0.12)]"
                      />
                    </div>
                    <span aria-hidden="true" className="absolute top-1/2 -left-6 h-px w-4 bg-white/30" />
                    <span aria-hidden="true" className="absolute top-1/2 -right-6 h-px w-4 bg-white/30" />
                    <span aria-hidden="true" className="absolute -top-6 left-1/2 h-4 w-px bg-white/30" />
                    <span aria-hidden="true" className="absolute -bottom-6 left-1/2 h-4 w-px bg-white/30" />
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-3">
                  <span className="rounded-full border border-white/10 bg-[#05080b]/55 px-3 py-1.5 font-mono text-[9px] tracking-[0.22em] text-[#ddd6c6]/85 uppercase backdrop-blur-md">
                    Object &middot; Earth
                  </span>
                  <span className="hidden rounded-full border border-white/10 bg-[#05080b]/55 px-3 py-1.5 font-mono text-[9px] tracking-[0.22em] text-[#62c7d6]/90 uppercase backdrop-blur-md sm:inline-flex">
                    Illustrative preview
                  </span>
                </div>
              </div>

              <ModuleLinkHint label="Open the observatory" />
            </Link>
          </LandingReveal>

          {/* 02 — PHYSICS LAB */}
          <LandingReveal delay={0.06} className="h-full lg:col-span-5">
            <Link
              href="/physics-lab"
              className="landing-card group relative flex h-full flex-col overflow-hidden rounded-[4px] p-6 sm:p-8"
            >
              <ModuleHeader index="02" label="Simulations" />

              <h3 className="relative mt-5 font-display text-[clamp(1.7rem,2.6vw,2.25rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-[#f1e9d8]">
                Physics Lab
              </h3>
              <p className="relative mt-3 text-[14.5px] leading-relaxed text-[#96a1aa]">
                Experiment with astronomical phenomena and see how the underlying
                science works.
              </p>

              <div className="relative mt-6 overflow-hidden rounded-[4px] border border-white/[0.07] bg-[radial-gradient(120%_120%_at_50%_0%,#11171e_0%,#070b0f_65%,#05080b_100%)]">
                <div aria-hidden="true" className="abyss-grid-lines absolute inset-0 opacity-70" />
                <svg
                  viewBox="0 0 320 180"
                  preserveAspectRatio="xMidYMid slice"
                  className="relative h-[150px] w-full"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="landing-lab-sun" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#FFE4B8" />
                      <stop offset="45%" stopColor="#e3a64b" />
                      <stop offset="100%" stopColor="#e3a64b" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <circle cx="160" cy="90" r="82" fill="none" stroke="rgba(241, 233, 216,0.16)" />
                  <circle cx="160" cy="90" r="58" fill="none" stroke="rgba(241, 233, 216,0.14)" />
                  <circle cx="160" cy="90" r="34" fill="none" stroke="rgba(241, 233, 216,0.12)" />
                  <circle cx="160" cy="90" r="26" fill="url(#landing-lab-sun)" />
                  <circle cx="160" cy="90" r="6" fill="#FFDCA8" />
                  <g
                    className="landing-orbit-ring"
                    style={{ transformBox: 'view-box', transformOrigin: '160px 90px' }}
                  >
                    <circle cx="242" cy="90" r="5" fill="#62c7d6" />
                  </g>
                  <g
                    className="landing-orbit-ring-reverse"
                    style={{ transformBox: 'view-box', transformOrigin: '160px 90px' }}
                  >
                    <circle cx="218" cy="90" r="4" fill="#e3a64b" />
                  </g>
                </svg>
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#05080b]/60 px-2.5 py-1 font-mono text-[9px] tracking-[0.2em] text-[#ddd6c6]/80 uppercase">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#62c7d6]" />
                  Orbital mechanics &middot; Preview
                </span>
              </div>

              <div className="mt-auto">
                <ModuleLinkHint label="Run an experiment" />
              </div>
            </Link>
          </LandingReveal>

          {/* 03 — JOURNEY MODE */}
          <LandingReveal delay={0.12} className="h-full lg:col-span-5">
            <Link
              href="/journeys"
              className="landing-card group relative flex h-full flex-col overflow-hidden rounded-[4px] p-6 sm:p-8"
            >
              <ModuleHeader index="03" label="Guided stories" />

              <h3 className="relative mt-5 font-display text-[clamp(1.7rem,2.6vw,2.25rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-[#f1e9d8]">
                Journey Mode
              </h3>
              <p className="relative mt-3 text-[14.5px] leading-relaxed text-[#96a1aa]">
                Experience guided, story-driven explorations through space.
              </p>

              <div className="relative mt-6 h-[158px] overflow-hidden rounded-[4px] border border-white/[0.07] bg-[#05080b]">
                <Image
                  src={eventHorizonImg}
                  alt=""
                  aria-hidden="true"
                  fill
                  loading="lazy"
                  quality={78}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-[50%_46%] opacity-90 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,_8,_11,0.25)_0%,rgba(5,_8,_11,0.05)_45%,rgba(5,_8,_11,0.88)_100%)]"
                />
                <span className="absolute top-3 right-3 rounded-full border border-white/12 bg-[#05080b]/60 px-2.5 py-1 font-mono text-[9px] tracking-[0.2em] text-[#ddd6c6]/85 uppercase backdrop-blur-md">
                  5 chapters &middot; 14 min
                </span>
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#05080b]/55 text-white shadow-[0_0_36px_-6px_rgba(227,_166,_75,0.7)] backdrop-blur-md transition-transform duration-300 group-hover:scale-105"
                >
                  <Play className="ml-0.5 h-4 w-4 fill-white" />
                </span>
                <p className="absolute inset-x-4 bottom-3 truncate text-[12px] font-medium text-[#f1e9d8]/90">
                  Into the Abyss: A Journey Around a Black Hole
                </p>
              </div>

              <div className="mt-auto">
                <ModuleLinkHint label="Follow a journey" />
              </div>
            </Link>
          </LandingReveal>

          {/* 04 — ABYSS AI */}
          <LandingReveal delay={0.08} className="h-full lg:col-span-7">
            <Link
              href={AI_SAMPLE_LINK}
              className="landing-card group relative flex h-full flex-col overflow-hidden rounded-[4px] p-6 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(227,_166,_75,0.24),transparent_70%)]"
              />

              <ModuleHeader index="04" label="Companion" />

              <div className="relative mt-5 grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-center md:gap-7">
                <div>
                  <h3 className="font-display text-[clamp(1.7rem,2.6vw,2.25rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-[#f1e9d8]">
                    Abyss AI
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-[#96a1aa]">
                    Ask questions and receive contextual astronomy explanations.
                  </p>
                  <p className="mt-4 inline-flex items-center gap-2 font-mono text-[9.5px] tracking-[0.2em] text-[#62c7d6]/85 uppercase">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Opens the live companion in the app
                  </p>
                </div>

                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-4 rounded-[4px] bg-[radial-gradient(closest-side,rgba(227,_166,_75,0.26),transparent_72%)]"
                  />
                  <div className="relative rounded-[4px] border border-white/[0.09] bg-[#070b0f]/88 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md">
                    <div className="flex justify-end">
                      <p className="max-w-[92%] rounded-[3px] rounded-br-[6px] border border-[#e3a64b]/25 bg-[#e3a64b]/25 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#f1e9d8]">
                        {SAMPLE_AI_QUESTION}
                      </p>
                    </div>
                    <div className="mt-3 flex items-start gap-2.5">
                      <span className="abyss-liquid mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] text-white">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <p className="max-w-[86%] rounded-[3px] rounded-tl-[6px] border border-white/[0.08] bg-white/[0.045] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#c9c6b8]">
                        Massive objects curve spacetime. Light follows those curves,
                        so its path bends near a black hole.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-auto">
                <ModuleLinkHint label="Ask Abyss AI" />
              </div>
            </Link>
          </LandingReveal>

          {/* 05 — LEARNING HUB */}
          <LandingReveal delay={0.14} className="h-full lg:col-span-5">
            <Link
              href="/learning"
              className="landing-card group relative flex h-full flex-col overflow-hidden rounded-[4px] p-6 sm:p-8"
            >
              <ModuleHeader index="05" label="Curriculum" />

              <h3 className="relative mt-5 font-display text-[clamp(1.7rem,2.6vw,2.25rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-[#f1e9d8]">
                Learning Hub
              </h3>
              <p className="relative mt-3 text-[14.5px] leading-relaxed text-[#96a1aa]">
                Build knowledge through curated lessons and interactive quizzes.
              </p>

              <div className="relative mt-6 space-y-2">
                {LESSON_PREVIEWS.map((lesson) => {
                  const Icon = lesson.icon;
                  return (
                    <div
                      key={lesson.title}
                      className="flex items-center gap-3 rounded-[3px] border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 transition-colors duration-300 group-hover:border-white/[0.12]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-white/[0.08] bg-[#0f151b] text-[#62c7d6]">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-medium text-[#f1e9d8]">
                          {lesson.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[9px] tracking-[0.2em] text-[#96a1aa]/65 uppercase">
                          {lesson.level} &middot; Lesson + quiz
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[8.5px] tracking-[0.16em] text-[#96a1aa]/70 uppercase">
                        Lesson
                      </span>
                    </div>
                  );
                })}
                <p className="pt-1 font-mono text-[9px] tracking-[0.2em] text-[#96a1aa]/55 uppercase">
                  Illustrative preview &middot; Curated lessons with interactive
                  quizzes
                </p>
              </div>

              <div className="mt-auto">
                <ModuleLinkHint label="Browse lessons" />
              </div>
            </Link>
          </LandingReveal>
        </div>
      </div>
    </section>
  );
}
