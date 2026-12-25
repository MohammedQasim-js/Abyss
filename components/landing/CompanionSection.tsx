import Link from 'next/link';
import {
  ArrowUpRight,
  Compass,
  MessageCircleQuestion,
  MessagesSquare,
  Sparkles,
} from 'lucide-react';
import { LandingReveal } from '@/components/landing/landing-motion';

const LEARNER_QUESTION = 'Why does light bend near a black hole?';
const ABYSS_ANSWER =
  'Because massive objects curve spacetime. Light follows those curves, changing the path it takes through space.';

const FOLLOW_UPS = [
  'What happens to time near a black hole?',
  'What exactly is an event horizon?',
  'How do gravitational waves work?',
];

const COMPANION_TRAITS = [
  {
    icon: MessageCircleQuestion,
    title: 'Ask in your own words',
    detail:
      'Bring a question exactly as it formed in your head, from any concept you are exploring.',
  },
  {
    icon: Compass,
    title: 'Stay in context',
    detail:
      'Open the companion alongside a celestial object, lesson, lab or journey so the answer fits what is on screen.',
  },
  {
    icon: MessagesSquare,
    title: 'Follow your curiosity',
    detail:
      'Ask for a simpler analogy, a deeper explanation, or the next question worth chasing.',
  },
];

function companionPromptHref(question: string): string {
  return `/app?companion=open&prompt=${encodeURIComponent(question)}`;
}

/**
 * Section 06 — Meet Your Learning Companion.
 * A translucent, static chat preview illustrating the kind of exchange the
 * in-app companion supports. It intentionally does not call or imitate the AI
 * backend: every follow-up links into the real companion drawer in /app.
 */
export default function CompanionSection() {
  return (
    <section
      id="companion"
      aria-labelledby="companion-title"
      className="relative overflow-hidden border-t border-white/[0.05] bg-[#060815] py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-10%] left-[-12%] h-[58vh] w-[58vw] rounded-full bg-[radial-gradient(closest-side,rgba(109,74,255,0.22),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-10%] bottom-[-14%] h-[56vh] w-[56vw] rounded-full bg-[radial-gradient(closest-side,rgba(80,198,232,0.11),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="landing-stars pointer-events-none absolute inset-0 opacity-[0.13]"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Editorial column */}
          <div className="lg:col-span-5">
            <LandingReveal>
              <p className="abyss-eyebrow">06 &middot; Meet your learning companion</p>
              <h2
                id="companion-title"
                className="abyss-hero-title mt-5 text-[clamp(2.2rem,5.2vw,4.1rem)] text-[#F5F4FF]"
              >
                Every great discovery begins with a{' '}
                <span className="abyss-gradient-text">question.</span>
              </h2>
              <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#A5A7C4] sm:text-base">
                Abyss AI is a learning companion built into the observatory — a
                place to ask why, unpack a concept, and connect the answer back to
                what you are exploring.
              </p>
            </LandingReveal>

            <ul className="mt-9 space-y-5">
              {COMPANION_TRAITS.map((trait, index) => {
                const Icon = trait.icon;
                return (
                  <li key={trait.title}>
                    <LandingReveal delay={0.06 + index * 0.06}>
                      <div className="flex gap-4">
                        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-white/[0.08] bg-[#0d1024]/85 text-[#A78BFA]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="text-[14.5px] font-semibold text-[#F5F4FF]">
                            {trait.title}
                          </h3>
                          <p className="mt-1 max-w-md text-[13.5px] leading-relaxed text-[#A5A7C4]">
                            {trait.detail}
                          </p>
                        </div>
                      </div>
                    </LandingReveal>
                  </li>
                );
              })}
            </ul>

            <LandingReveal delay={0.24}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/app?companion=open"
                  className="abyss-liquid group inline-flex h-[50px] items-center justify-center gap-2.5 rounded-full px-6 text-[14.5px] font-semibold text-white"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Ask Abyss AI
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <p className="max-w-xs text-[12.5px] leading-relaxed text-[#A5A7C4]/80">
                  Opens the live companion drawer inside the app.
                </p>
              </div>
            </LandingReveal>
          </div>

          {/* Glass chat preview */}
          <LandingReveal delay={0.1} className="lg:col-span-7">
            <div className="relative mx-auto w-full max-w-[600px] lg:mr-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-8 rounded-[44px] bg-[radial-gradient(closest-side,rgba(109,74,255,0.28),transparent_72%)]"
              />

              <div className="relative overflow-hidden rounded-[32px] border border-white/[0.11] bg-white/[0.035] p-2.5 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.09)] backdrop-blur-2xl sm:p-3.5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(80,198,232,0.22),transparent_70%)]"
                />

                <div className="relative rounded-[24px] border border-white/[0.07] bg-[#070a1a]/70">
                  {/* Window header */}
                  <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-4 py-3.5 sm:px-5">
                    <div className="flex items-center gap-3">
                      <span className="abyss-liquid flex h-9 w-9 items-center justify-center rounded-[12px] text-white">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-display text-[13.5px] leading-none font-semibold tracking-[-0.01em] text-[#F5F4FF]">
                          Abyss AI
                        </p>
                        <p className="mt-1.5 font-mono text-[8.5px] tracking-[0.2em] text-[#A5A7C4]/70 uppercase">
                          Learning companion
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#50C6E8]/25 bg-[#50C6E8]/[0.07] px-2.5 py-1 font-mono text-[8.5px] tracking-[0.2em] text-[#9CDDF0] uppercase">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#50C6E8] shadow-[0_0_8px_1px_rgba(80,198,232,0.6)]"
                      />
                      Visual preview
                    </span>
                  </div>

                  {/* Conversation */}
                  <div className="space-y-5 px-4 py-5 sm:px-5 sm:py-6">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.06] font-mono text-[10px] font-semibold text-[#F5F4FF]">
                        L
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[9px] tracking-[0.2em] text-[#A5A7C4]/70 uppercase">
                          Learner
                        </p>
                        <div className="mt-2 inline-block rounded-[18px] rounded-tl-[6px] border border-white/[0.08] bg-white/[0.055] px-4 py-3 text-[14px] leading-relaxed text-[#F5F4FF]">
                          {LEARNER_QUESTION}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="abyss-liquid mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] text-white">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[9px] tracking-[0.2em] text-[#A78BFA] uppercase">
                          Abyss AI
                        </p>
                        <div className="mt-2 rounded-[18px] rounded-tl-[6px] border border-[#A78BFA]/20 bg-[linear-gradient(135deg,rgba(109,74,255,0.16),rgba(80,198,232,0.06))] px-4 py-3.5 text-[14px] leading-relaxed text-[#E7E5FF]">
                          {ABYSS_ANSWER}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Suggested follow-ups */}
                  <div className="border-t border-white/[0.07] px-4 py-4 sm:px-5 sm:py-5">
                    <p className="font-mono text-[9px] tracking-[0.22em] text-[#A5A7C4]/65 uppercase">
                      Suggested follow-ups
                    </p>
                    <div className="mt-3 flex flex-col gap-2">
                      {FOLLOW_UPS.map((question) => (
                        <Link
                          key={question}
                          href={companionPromptHref(question)}
                          className="group flex items-center justify-between gap-3 rounded-[14px] border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5 text-[13px] font-medium text-[#C9CBE0] transition-colors duration-300 hover:border-[#A78BFA]/35 hover:bg-white/[0.05] hover:text-[#F5F4FF]"
                        >
                          <span>{question}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 shrink-0 text-[#50C6E8] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      ))}
                    </div>
                    <p className="mt-4 font-mono text-[9px] leading-relaxed tracking-[0.16em] text-[#A5A7C4]/55 uppercase">
                      Static preview &middot; Follow-ups open the real companion in
                      the app
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </LandingReveal>
        </div>
      </div>
    </section>
  );
}
