import Link from 'next/link';
import {
  ArrowUpRight,
  Compass,
  MessageCircleQuestion,
  MessagesSquare,
  Sparkles,
} from 'lucide-react';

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
 * Section 07 — Learn with Context.
 * A static chat preview illustrating the kind of exchange the in-app
 * companion supports. Every follow-up links into the real companion drawer in
 * /app; nothing here calls or imitates the AI backend.
 */
export default function CompanionSection() {
  return (
    <section
      id="companion"
      aria-labelledby="companion-title"
      className="relative overflow-hidden border-t border-[#f1e9d8]/10 bg-[#05080b] py-24 sm:py-32"
    >
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Editorial column */}
          <div className="lg:col-span-5">
            <p className="abyss-eyebrow">07 · Learn with Context</p>
            <h2
              id="companion-title"
              className="abyss-hero-title mt-5 text-[clamp(2.2rem,5.2vw,4.1rem)] text-[#f1e9d8]"
            >
              Every great discovery begins with a{' '}
              <span className="text-[#e3a64b]">question.</span>
            </h2>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#96a1aa] sm:text-base">
              Abyss AI is a learning companion built into the observatory — a
              place to ask why, unpack a concept, and connect the answer back to
              what you are exploring.
            </p>

            <ul className="mt-9 border-t border-[#f1e9d8]/10">
              {COMPANION_TRAITS.map((trait) => {
                const Icon = trait.icon;
                return (
                  <li
                    key={trait.title}
                    className="flex gap-4 border-b border-[#f1e9d8]/10 py-5"
                  >
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] border border-[#f1e9d8]/12 bg-[#151c24] text-[#62c7d6]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-[14.5px] font-semibold text-[#f1e9d8]">
                        {trait.title}
                      </h3>
                      <p className="mt-1 max-w-md text-[13.5px] leading-relaxed text-[#96a1aa]">
                        {trait.detail}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/app?companion=open"
                className="abyss-liquid group inline-flex h-[50px] items-center justify-center gap-2.5 rounded-[3px] px-6 text-[14.5px] font-semibold"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Ask Abyss AI
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
              <p className="max-w-xs text-[12.5px] leading-relaxed text-[#96a1aa]">
                Opens the live companion drawer inside the app.
              </p>
            </div>
          </div>

          {/* Static instrument panel preview */}
          <div className="lg:col-span-7">
            <div className="relative mx-auto w-full max-w-[600px] lg:mr-0">
              <div className="overflow-hidden rounded-[4px] border border-[#f1e9d8]/12 bg-[#0b0f14] shadow-[var(--abyss-shadow-lg)]">
                <div className="bg-[#0b0f14]">
                  {/* Window header */}
                  <div className="flex items-center justify-between gap-4 border-b border-[#f1e9d8]/10 px-4 py-3.5 sm:px-5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-[3px] bg-[#e3a64b] text-[#0b0f14]">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-display text-[15px] leading-none tracking-[-0.01em] text-[#f1e9d8]">
                          Abyss AI
                        </p>
                        <p className="mt-1.5 font-mono text-[11px] tracking-[0.18em] text-[#96a1aa] uppercase">
                          Learning companion
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-[#8ad6e2] uppercase">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#62c7d6]"
                      />
                      Visual preview
                    </span>
                  </div>

                  {/* Conversation */}
                  <div className="space-y-5 px-4 py-5 sm:px-5 sm:py-6">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#f1e9d8]/15 bg-[#151c24] font-mono text-[11px] font-semibold text-[#f1e9d8]">
                        L
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] tracking-[0.18em] text-[#96a1aa] uppercase">
                          Learner
                        </p>
                        <p className="mt-1.5 font-mono text-[12px] tracking-[0.02em] text-[#96a1aa]">
                          A question from a learner
                        </p>
                        <p className="mt-2 text-[15px] leading-relaxed text-[#f1e9d8]">
                          {LEARNER_QUESTION}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] bg-[#e3a64b] text-[#0b0f14]">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] tracking-[0.18em] text-[#e3a64b] uppercase">
                          Abyss AI
                        </p>
                        <p className="mt-2 text-[15px] leading-relaxed text-[#e7e0d1]">
                          {ABYSS_ANSWER}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Suggested follow-ups */}
                  <div className="border-t border-[#f1e9d8]/10 px-4 py-4 sm:px-5 sm:py-5">
                    <p className="font-mono text-[11px] tracking-[0.2em] text-[#96a1aa] uppercase">
                      Suggested follow-ups
                    </p>
                    <div className="mt-3 border-t border-[#f1e9d8]/10">
                      {FOLLOW_UPS.map((question) => (
                        <Link
                          key={question}
                          href={companionPromptHref(question)}
                          className="group flex items-center justify-between gap-3 border-b border-[#f1e9d8]/10 px-1 py-3 text-[13px] font-medium text-[#c9c6b8] transition-colors duration-200 hover:text-[#f1e9d8]"
                        >
                          <span>{question}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 shrink-0 text-[#62c7d6] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      ))}
                    </div>
                    <p className="mt-4 font-mono text-[11px] leading-relaxed tracking-[0.14em] text-[#96a1aa] uppercase">
                      Static preview · Follow-ups open the real companion in the app
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
