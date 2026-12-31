'use client';

import * as React from 'react';
import {
  FlaskConical,
  Layers,
  MessagesSquare,
  Orbit,
  type LucideIcon,
} from 'lucide-react';
import { LandingReveal } from '@/components/landing/landing-motion';

interface LearningChallenge {
  title: string;
  detail: string;
  icon: LucideIcon;
}

const CHALLENGES: LearningChallenge[] = [
  {
    icon: Orbit,
    title: 'Complex concepts can feel abstract.',
    detail:
      'Curved spacetime, orbital resonance and stellar lifetimes are hard to picture from an equation or a slide alone.',
  },
  {
    icon: Layers,
    title: 'Learning materials are scattered across multiple platforms.',
    detail:
      'Articles, videos, simulators, notes and quizzes rarely live in one connected place, so momentum slips away.',
  },
  {
    icon: FlaskConical,
    title: 'Static explanations rarely allow experimentation.',
    detail:
      'Reading about an orbit is not the same as changing a variable and watching the trajectory respond in front of you.',
  },
  {
    icon: MessagesSquare,
    title: 'Learners often lack personal guidance.',
    detail:
      'Questions tend to arrive at midnight — when no tutor is around to answer them in the context of what you were just exploring.',
  },
];

/**
 * Section 03 — The Problem.
 * Restrained editorial layout: a sticky headline column and four quiet,
 * lightly translucent panels stating the learning friction points.
 */
export default function ProblemSection() {
  return (
    <section
      id="problem"
      aria-labelledby="problem-title"
      className="relative overflow-hidden border-t border-white/[0.05] bg-[#05080b] py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-18%] right-[-8%] h-[55vh] w-[55vw] rounded-full bg-[radial-gradient(closest-side,rgba(227,_166,_75,0.2),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-20%] left-[-10%] h-[48vh] w-[48vw] rounded-full bg-[radial-gradient(closest-side,rgba(98,_199,_214,0.09),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="abyss-eyebrow">03 &middot; The problem</p>
              <h2
                id="problem-title"
                className="abyss-hero-title mt-5 text-[clamp(2.15rem,4.8vw,3.9rem)] text-[#f1e9d8]"
              >
                Space is fascinating.
                <span className="mt-2 block text-[#96a1aa]">
                  Understanding it shouldn&rsquo;t feel{' '}
                  <span className="abyss-gradient-text">distant.</span>
                </span>
              </h2>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#96a1aa] sm:text-base">
                The universe is already extraordinary. What makes it feel remote is
                the gap between the wonder and the way we usually learn about it.
              </p>

              <div className="mt-8 hidden items-center gap-3 lg:flex" aria-hidden="true">
                <span className="h-px w-14 bg-gradient-to-r from-[#e3a64b] to-transparent" />
                <span className="font-mono text-[10px] tracking-[0.24em] text-[#62c7d6] uppercase">
                  Four friction points
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {CHALLENGES.map((challenge, index) => {
                const Icon = challenge.icon;
                return (
                  <li key={challenge.title}>
                    <LandingReveal delay={index * 0.06} className="h-full">
                      <article className="group flex h-full flex-col rounded-[4px] border border-white/[0.07] bg-white/[0.025] p-6 backdrop-blur-md transition-colors duration-400 hover:border-[#e3a64b]/30 hover:bg-white/[0.04] sm:p-7">
                        <div className="flex items-center justify-between gap-4">
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-[3px] border border-white/[0.08] bg-[#0f151b]/85 text-[#e3a64b] transition-colors duration-300 group-hover:border-[#e3a64b]/35 group-hover:text-[#e8be7e]">
                            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.22em] text-[#96a1aa]/55">
                            0{index + 1}
                          </span>
                        </div>
                        <h3 className="mt-6 font-display text-[17px] leading-snug font-semibold tracking-[-0.015em] text-[#f1e9d8] sm:text-[19px]">
                          {challenge.title}
                        </h3>
                        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#96a1aa]">
                          {challenge.detail}
                        </p>
                      </article>
                    </LandingReveal>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <LandingReveal className="mt-14 flex items-center gap-4 sm:mt-20 sm:gap-6">
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-r from-transparent via-[#e3a64b]/35 to-[#62c7d6]/35"
          />
          <p className="max-w-md text-center font-mono text-[10px] leading-relaxed tracking-[0.22em] text-[#96a1aa] uppercase">
            That is the gap Abyss is built to close.
          </p>
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-l from-transparent via-[#e3a64b]/35 to-[#62c7d6]/35"
          />
        </LandingReveal>
      </div>
    </section>
  );
}
