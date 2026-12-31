const CHALLENGES = [
  {
    title: 'Complex concepts can feel abstract.',
    detail:
      'Curved spacetime, orbital resonance and stellar lifetimes are hard to picture from an equation or a slide alone.',
  },
  {
    title: 'Learning materials are scattered across multiple platforms.',
    detail:
      'Articles, videos, simulators, notes and quizzes rarely live in one connected place, so momentum slips away.',
  },
  {
    title: 'Static explanations rarely allow experimentation.',
    detail:
      'Reading about an orbit is not the same as changing a variable and watching the trajectory respond in front of you.',
  },
  {
    title: 'Learners often lack personal guidance.',
    detail:
      'Questions tend to arrive at midnight — when no tutor is around to answer them in the context of what you were just exploring.',
  },
];

/**
 * Section 02 — The Learning Gap.
 * A numbered editorial ledger paired with a sticky headline column.
 */
export default function ProblemSection() {
  return (
    <section
      id="problem"
      aria-labelledby="problem-title"
      className="relative overflow-hidden border-t border-[#f1e9d8]/10 bg-[#0b0f14] py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-50"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="abyss-eyebrow">02 · The Learning Gap</p>
              <h2
                id="problem-title"
                className="abyss-hero-title mt-5 text-[clamp(2.15rem,4.8vw,3.9rem)] text-[#f1e9d8]"
              >
                Space is fascinating.
                <span className="mt-2 block text-[#96a1aa]">
                  Understanding it shouldn&rsquo;t feel distant.
                </span>
              </h2>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#96a1aa] sm:text-base">
                The universe is already extraordinary. What makes it feel remote is
                the gap between the wonder and the way we usually learn about it.
              </p>

              <div className="mt-8 hidden items-center gap-3 lg:flex" aria-hidden="true">
                <span className="h-px w-14 bg-[#e3a64b]/60" />
                <span className="font-mono text-[11px] tracking-[0.22em] text-[#62c7d6] uppercase">
                  Four friction points
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ol className="border-t border-[#f1e9d8]/12">
              {CHALLENGES.map((challenge, index) => (
                <li
                  key={challenge.title}
                  className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-4 border-b border-[#f1e9d8]/10 py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-6 sm:py-7"
                >
                  <span className="pt-1 font-mono text-[11px] tracking-[0.18em] text-[#62c7d6] tabular-nums">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-[19px] leading-snug tracking-[-0.01em] text-[#f1e9d8] sm:text-[22px]">
                      {challenge.title}
                    </h3>
                    <p className="mt-2 max-w-[42rem] text-[14px] leading-relaxed text-[#96a1aa] sm:text-[15px]">
                      {challenge.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-14 flex items-center gap-4 sm:mt-20 sm:gap-6">
          <span aria-hidden="true" className="h-px flex-1 bg-[#f1e9d8]/15" />
          <p className="max-w-md text-center font-mono text-[11px] leading-relaxed tracking-[0.2em] text-[#96a1aa] uppercase">
            That is the gap Abyss is built to close.
          </p>
          <span aria-hidden="true" className="h-px flex-1 bg-[#f1e9d8]/15" />
        </div>
      </div>
    </section>
  );
}
