'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'motion/react';
import { ArrowRight, ArrowUpRight, FlaskConical } from 'lucide-react';
import eventHorizonImg from '@/src/assets/images/journey_event_horizon_1797083635566.jpg';
import { cn } from '@/lib/utils';
import {
  Magnetic,
  useLandingReducedMotion,
} from '@/components/landing/landing-motion';

type StageId = 'black-hole' | 'lensing' | 'light' | 'time' | 'horizon';

interface BlackHoleStep {
  id: StageId;
  index: string;
  title: string;
  shortTitle: string;
  body: string;
  visualLabel: string;
}

const STEPS: BlackHoleStep[] = [
  {
    id: 'black-hole',
    index: '01',
    title: 'The black hole',
    shortTitle: 'Black hole',
    body: 'A region where gravity is so strong that nothing — not even light — can escape once it crosses the event horizon. Far away, it still pulls like any other mass.',
    visualLabel: 'Approaching the shadow',
  },
  {
    id: 'lensing',
    index: '02',
    title: 'Gravitational lensing',
    shortTitle: 'Gravitational lensing',
    body: 'Massive objects curve spacetime. Light from background stars follows those curves, so its path bends and stretches into bright arcs and rings around the shadow.',
    visualLabel: 'Light bent by curved spacetime',
  },
  {
    id: 'light',
    index: '03',
    title: 'Gravity & light',
    shortTitle: 'Gravity & light',
    body: 'Closer in, curvature grows steep enough to bend photon paths sharply. At the photon sphere, light can circle the black hole before escaping or falling inward.',
    visualLabel: 'Photon sphere',
  },
  {
    id: 'time',
    index: '04',
    title: 'Time dilation',
    shortTitle: 'Time dilation',
    body: 'Clocks deeper in a gravitational well tick more slowly than clocks far away. Near the horizon, that difference grows dramatically between an infalling probe and a distant ship.',
    visualLabel: 'Clocks in a gravity well',
  },
  {
    id: 'horizon',
    index: '05',
    title: 'The event horizon',
    shortTitle: 'Event horizon',
    body: 'Not a solid surface, but a one-way boundary in spacetime. Cross it, and every future path leads inward. To a distant observer, infalling light fades and reddens.',
    visualLabel: 'A one-way causal boundary',
  },
];

const STAGE_CENTER = { x: 400, y: 290 };

/** Static clock-hand groups are drawn per step so each overlay stays lightweight. */
function TimeDilationOverlay({ reduced }: { reduced: boolean }) {
  return (
    <g>
      {/* Far observer's clock — normal rate */}
      <g transform="translate(150 128)">
        <circle r="46" fill="rgba(5, 8, 11,0.5)" stroke="rgba(241, 233, 216,0.3)" />
        <circle r="38" fill="none" stroke="rgba(98, 199, 214,0.35)" strokeDasharray="2 5" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="-44"
            x2="0"
            y2={deg % 90 === 0 ? '-35' : '-39'}
            stroke="rgba(241, 233, 216,0.55)"
            strokeWidth={deg % 90 === 0 ? 1.6 : 1}
            transform={`rotate(${deg})`}
          />
        ))}
        <g>
          {!reduced && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0"
              to="360"
              dur="5s"
              repeatCount="indefinite"
            />
          )}
          <line x1="0" y1="4" x2="0" y2="-30" stroke="#62c7d6" strokeWidth="2" strokeLinecap="round" />
        </g>
        <circle r="3.5" fill="#62c7d6" />
      </g>
      <text
        x="150"
        y="198"
        textAnchor="middle"
        fill="rgba(201, 198, 184,0.85)"
        fontSize="10"
        fontFamily="var(--font-mono), monospace"
        letterSpacing="1.6"
      >
        DISTANT SHIP
      </text>

      {/* Deeper clock — runs visibly slower */}
      <g transform="translate(650 128)">
        <circle r="46" fill="rgba(5, 8, 11,0.5)" stroke="rgba(241, 233, 216,0.3)" />
        <circle r="38" fill="none" stroke="rgba(227, 166, 75,0.4)" strokeDasharray="2 5" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="-44"
            x2="0"
            y2={deg % 90 === 0 ? '-35' : '-39'}
            stroke="rgba(241, 233, 216,0.55)"
            strokeWidth={deg % 90 === 0 ? 1.6 : 1}
            transform={`rotate(${deg})`}
          />
        ))}
        <g>
          {!reduced && (
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0"
              to="360"
              dur="24s"
              repeatCount="indefinite"
            />
          )}
          <line x1="0" y1="4" x2="0" y2="-30" stroke="#e3a64b" strokeWidth="2" strokeLinecap="round" />
        </g>
        <circle r="3.5" fill="#e3a64b" />
      </g>
      <text
        x="650"
        y="198"
        textAnchor="middle"
        fill="rgba(201, 198, 184,0.85)"
        fontSize="10"
        fontFamily="var(--font-mono), monospace"
        letterSpacing="1.6"
      >
        NEAR HORIZON
      </text>

      {/* Curved potential-well bands between the clocks */}
      <path
        d="M 214 128 C 300 128 315 248 400 276 C 485 248 500 128 586 128"
        fill="none"
        stroke="rgba(227, 166, 75,0.28)"
        strokeDasharray="3 8"
      />
      <circle cx={STAGE_CENTER.x} cy={STAGE_CENTER.y} r="26" fill="rgba(5, 8, 11,0.55)" stroke="rgba(227, 166, 75,0.45)" />
    </g>
  );
}

function StageOverlay({ id, reduced }: { id: StageId; reduced: boolean }) {
  if (id === 'black-hole') {
    return (
      <g>
        <circle
          cx={STAGE_CENTER.x}
          cy={STAGE_CENTER.y}
          r="164"
          fill="none"
          stroke="rgba(98, 199, 214,0.55)"
          strokeWidth="1.2"
          strokeDasharray="3 11"
          className={reduced ? undefined : 'landing-orbit-ring'}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
        <g stroke="rgba(241, 233, 216,0.5)" strokeWidth="1.4" fill="none">
          <path d="M 236 126 h -24 v 24" />
          <path d="M 564 126 h 24 v 24" />
          <path d="M 236 454 h -24 v -24" />
          <path d="M 564 454 h 24 v -24" />
        </g>
        <circle
          cx={STAGE_CENTER.x}
          cy={STAGE_CENTER.y}
          r="118"
          fill="none"
          stroke="rgba(241, 233, 216,0.2)"
          strokeWidth="1"
        />
      </g>
    );
  }

  if (id === 'lensing') {
    return (
      <g>
        <g fill="none" strokeLinecap="round">
          <circle
            cx={STAGE_CENTER.x}
            cy={STAGE_CENTER.y}
            r="204"
            stroke="rgba(98, 199, 214,0.7)"
            strokeWidth="2"
            strokeDasharray="190 1090"
            transform={`rotate(-72 ${STAGE_CENTER.x} ${STAGE_CENTER.y})`}
          />
          <circle
            cx={STAGE_CENTER.x}
            cy={STAGE_CENTER.y}
            r="252"
            stroke="rgba(227, 166, 75,0.62)"
            strokeWidth="1.8"
            strokeDasharray="150 1434"
            transform={`rotate(118 ${STAGE_CENTER.x} ${STAGE_CENTER.y})`}
          />
          <circle
            cx={STAGE_CENTER.x}
            cy={STAGE_CENTER.y}
            r="188"
            stroke="rgba(241, 233, 216,0.35)"
            strokeWidth="1.2"
            strokeDasharray="80 1102"
            transform={`rotate(18 ${STAGE_CENTER.x} ${STAGE_CENTER.y})`}
          />
        </g>
        {/* Background light sources whose images smear into arcs */}
        <circle cx="96" cy="226" r="2.5" fill="#62c7d6" />
        <circle cx="710" cy="420" r="2.5" fill="#e3a64b" />
        <circle cx="182" cy="72" r="2" fill="#f1e9d8" />
        <circle cx="656" cy="86" r="2" fill="#f1e9d8" />
      </g>
    );
  }

  if (id === 'light') {
    return (
      <g>
        <g fill="none">
          <circle
            cx={STAGE_CENTER.x}
            cy={STAGE_CENTER.y}
            r="146"
            stroke="rgba(98, 199, 214,0.68)"
            strokeWidth="1.6"
            strokeDasharray="4 8"
            className={reduced ? undefined : 'landing-orbit-ring-reverse'}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          />
          <circle
            cx={STAGE_CENTER.x}
            cy={STAGE_CENTER.y}
            r="214"
            stroke="rgba(227, 166, 75,0.3)"
            strokeWidth="1"
          />
        </g>
        {/* Incoming photon path that swings around the photon sphere */}
        <path
          d="M 40 170 C 190 170 250 70 360 86 C 472 102 490 226 400 240 C 310 254 252 210 316 152"
          fill="none"
          stroke="rgba(241, 233, 216,0.78)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M 700 400 C 590 400 552 502 448 512"
          fill="none"
          stroke="rgba(98, 199, 214,0.75)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="5 7"
        />
        <circle cx="40" cy="170" r="4" fill="#f1e9d8" />
        <circle cx="316" cy="152" r="3.5" fill="#62c7d6" />
        <circle cx="448" cy="512" r="4" fill="#e3a64b" />
      </g>
    );
  }

  if (id === 'time') {
    return <TimeDilationOverlay reduced={reduced} />;
  }

  return (
    <g>
      <circle
        cx={STAGE_CENTER.x}
        cy={STAGE_CENTER.y}
        r="154"
        fill="none"
        stroke="rgba(227, 166, 75,0.8)"
        strokeWidth="1.8"
        strokeDasharray="8 8"
      />
      <circle
        cx={STAGE_CENTER.x}
        cy={STAGE_CENTER.y}
        r="166"
        fill="none"
        stroke="rgba(98, 199, 214,0.28)"
        strokeWidth="1"
      />
      {/* Inward arrows: every future path points toward the interior */}
      {[
        { line: 'M 400 38 L 400 96', head: 'M 394 86 L 400 96 L 406 86' },
        { line: 'M 400 542 L 400 484', head: 'M 394 494 L 400 484 L 406 494' },
        { line: 'M 148 290 L 206 290', head: 'M 196 284 L 206 290 L 196 296' },
        { line: 'M 652 290 L 594 290', head: 'M 604 284 L 594 290 L 604 296' },
      ].map((arrow) => (
        <g key={arrow.line}>
          <path
            d={arrow.line}
            stroke="rgba(241, 233, 216,0.8)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d={arrow.head}
            fill="none"
            stroke="rgba(241, 233, 216,0.8)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}
    </g>
  );
}

export default function BlackHoleSection() {
  const reduced = useLandingReducedMotion();
  const stepsRef = React.useRef<HTMLOListElement>(null);
  const stepRefs = React.useRef<Array<HTMLLIElement | null>>([]);
  const [active, setActive] = React.useState(0);

  const { scrollYProgress } = useScroll({
    target: stepsRef,
    offset: ['start center', 'end center'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const next = Math.min(
      STEPS.length - 1,
      Math.max(0, Math.floor(latest * STEPS.length))
    );
    setActive((current) => (current === next ? current : next));
  });

  const activeStep = STEPS[active] ?? STEPS[0];

  const goToStep = React.useCallback(
    (index: number) => {
      const target = stepRefs.current[index];
      if (!target) return;
      target.scrollIntoView({
        behavior: reduced ? 'instant' : 'smooth',
        block: 'center',
      });
    },
    [reduced]
  );

  return (
    <section
      id="science"
      aria-labelledby="science-title"
      className="relative overflow-x-clip border-t border-white/[0.05] bg-[#05080b] py-24 sm:py-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] h-[58vh] w-[58vw] rounded-full bg-[radial-gradient(closest-side,rgba(227,_166,_75,0.18),transparent_70%)]" />
        <div className="absolute bottom-[-12%] left-[-10%] h-[52vh] w-[52vw] rounded-full bg-[radial-gradient(closest-side,rgba(98,_199,_214,0.1),transparent_70%)]" />
        <div className="landing-stars absolute inset-0 opacity-[0.14]" />
      </div>

      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <p className="abyss-eyebrow">05 &middot; Experience the science</p>
            <h2
              id="science-title"
              className="abyss-hero-title mt-5 text-[clamp(2.15rem,5.4vw,4.3rem)] text-[#f1e9d8]"
            >
              What happens when you approach a{' '}
              <span className="abyss-gradient-text">black hole?</span>
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="text-sm leading-relaxed text-[#96a1aa] sm:text-base">
              Scroll through five stages of the descent. The illustration responds
              as you go — a visual guide to the physics, not a numerical
              simulation.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-[9.5px] tracking-[0.2em] text-[#c9c6b8]/85 uppercase">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#62c7d6]" />
              Illustrative visualization
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-7 sm:mt-16 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-12">
          {/* Sticky visual stage */}
          <div className="sticky top-[84px] z-20 self-start bg-[#05080b] pb-3 lg:top-[96px] lg:pb-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] border border-white/[0.09] bg-[#05080b] shadow-[0_36px_90px_-46px_rgba(0,0,0,0.98),0_0_70px_-34px_rgba(227,_166,_75,0.5)] sm:rounded-[4px] lg:aspect-[4/3] xl:aspect-[16/11]">
              <Image
                src={eventHorizonImg}
                alt="Illustrative rendering of a black hole: a dark shadow surrounded by a glowing, lensed accretion disk in warm gold and cool blue"
                fill
                loading="lazy"
                quality={82}
                sizes="(max-width: 1024px) 100vw, 52vw"
                className="object-cover object-center opacity-95"
              />

              {/* Soft vignette so overlays stay legible */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(90%_85%_at_50%_48%,transparent_42%,rgba(5,_8,_11,0.55)_100%)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#05080b]/85 to-transparent"
              />

              <AnimatePresence mode="wait" initial={false}>
                <motion.svg
                  key={activeStep.id}
                  viewBox="0 0 800 600"
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.45, ease: 'easeOut' }}
                >
                  <StageOverlay id={activeStep.id} reduced={reduced} />
                </motion.svg>
              </AnimatePresence>

              {/* Chromatic edge glow per stage */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#05080b]/70 to-transparent"
              />

              <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3 sm:inset-x-5 sm:top-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#05080b]/62 px-3 py-1.5 font-mono text-[9.5px] tracking-[0.2em] text-[#f1e9d8]/90 uppercase backdrop-blur-md">
                  <span className="text-[#62c7d6]">{activeStep.index}</span>
                  <span aria-hidden="true" className="h-3 w-px bg-white/20" />
                  {activeStep.visualLabel}
                </span>
                <span className="hidden rounded-full border border-white/12 bg-[#05080b]/62 px-3 py-1.5 font-mono text-[9.5px] tracking-[0.2em] text-[#ddd6c6]/80 uppercase backdrop-blur-md sm:inline-flex">
                  Fig. {activeStep.index}
                </span>
              </div>

              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 sm:inset-x-5 sm:bottom-5">
                <p className="max-w-[70%] text-[12px] leading-snug font-medium text-[#f1e9d8]/90 sm:text-[13px]">
                  {activeStep.title}
                </p>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {STEPS.map((step, index) => (
                    <span
                      key={step.id}
                      className={cn(
                        'h-1 rounded-full transition-all duration-500',
                        index === active
                          ? 'w-6 bg-[#62c7d6]'
                          : 'w-1.5 bg-white/25'
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-4 px-1 font-mono text-[9px] tracking-[0.2em] text-[#96a1aa]/65 uppercase">
              <span>Scroll to continue the descent</span>
              <span className="tabular-nums text-[#62c7d6]/80">
                {active + 1} / {STEPS.length}
              </span>
            </div>
          </div>

          {/* Scroll stages */}
          <ol
            ref={stepsRef}
            aria-label="Stages of approaching a black hole"
            className="relative pb-[24vh] lg:pb-[20vh]"
          >
            {STEPS.map((step, index) => {
              const isActive = index === active;
              return (
                <li
                  key={step.id}
                  ref={(node) => {
                    stepRefs.current[index] = node;
                  }}
                  className="flex min-h-[48vh] items-center sm:min-h-[52vh] lg:min-h-[62vh]"
                >
                  <button
                    type="button"
                    onClick={() => goToStep(index)}
                    aria-current={isActive ? 'step' : undefined}
                    className="group w-full cursor-pointer rounded-[4px] border border-transparent px-4 py-5 text-left transition-[opacity,border-color,background-color] duration-500 hover:border-white/[0.07] hover:bg-white/[0.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e3a64b] sm:px-5 sm:py-6"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'font-mono text-[11px] tracking-[0.24em] transition-colors duration-500',
                          isActive ? 'text-[#62c7d6]' : 'text-[#96a1aa]/45'
                        )}
                      >
                        {step.index}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-px transition-all duration-500',
                          isActive
                            ? 'w-12 bg-gradient-to-r from-[#62c7d6] to-[#e3a64b]'
                            : 'w-6 bg-white/12'
                        )}
                      />
                      <span
                        className={cn(
                          'font-mono text-[9.5px] tracking-[0.22em] uppercase transition-colors duration-500',
                          isActive ? 'text-[#e3a64b]' : 'text-[#96a1aa]/40'
                        )}
                      >
                        Stage {index + 1}
                      </span>
                    </div>

                    <h3
                      className={cn(
                        'mt-4 font-display text-[clamp(1.6rem,3vw,2.5rem)] leading-[1.05] font-semibold tracking-[-0.03em] transition-colors duration-500',
                        isActive ? 'text-[#f1e9d8]' : 'text-[#f1e9d8]/45'
                      )}
                    >
                      {step.title}
                    </h3>

                    <p
                      className={cn(
                        'mt-3 max-w-lg text-[14.5px] leading-relaxed transition-colors duration-500 sm:text-[15.5px]',
                        isActive ? 'text-[#96a1aa]' : 'text-[#96a1aa]/45'
                      )}
                    >
                      {step.body}
                    </p>

                    <span
                      className={cn(
                        'mt-5 inline-flex items-center gap-2 font-mono text-[9.5px] tracking-[0.2em] uppercase transition-opacity duration-500',
                        isActive
                          ? 'text-[#62c7d6]/85 opacity-100'
                          : 'text-[#96a1aa]/50 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                      )}
                    >
                      View this stage
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Journey CTA */}
        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-[4px] border border-white/[0.08] bg-white/[0.025] p-6 backdrop-blur-md sm:mt-16 sm:p-8 lg:flex-row lg:items-center lg:gap-10">
          <div>
            <p className="font-mono text-[10px] tracking-[0.24em] text-[#62c7d6] uppercase">
              Go deeper
            </p>
            <p className="mt-2.5 font-display text-[clamp(1.35rem,2.5vw,1.9rem)] leading-tight font-semibold tracking-[-0.025em] text-[#f1e9d8]">
              Step aboard the relativistic observatory.
            </p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#96a1aa]">
              Five guided chapters, interactive checks and a complete descent into
              the physics of a black hole.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:shrink-0">
            <Magnetic strength={6}>
              <Link
                href="/journeys/into-the-abyss"
                className="abyss-liquid group inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[3px] px-7 text-[15px] font-semibold text-white sm:w-auto"
              >
                Start the Black Hole Journey
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Magnetic>
            <Link
              href="/physics-lab?lab=relativity"
              className="group inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium text-[#c9c6b8] transition-colors duration-300 hover:text-[#f1e9d8]"
            >
              <FlaskConical className="h-3.5 w-3.5 text-[#e3a64b]" aria-hidden="true" />
              Or experiment in the Relativity Lab
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
