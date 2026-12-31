const STEPS = [
  {
    index: '01',
    label: 'Explore',
    title: 'Start with something real',
    detail:
      'Open a celestial object in the Cosmic Explorer, move around its 3D view, and read the catalog data and observation notes behind it.',
  },
  {
    index: '02',
    label: 'Understand',
    title: 'Put it in context',
    detail:
      'Follow a guided journey or a structured lesson, and ask the Abyss AI companion to unpack the part that still feels unclear.',
  },
  {
    index: '03',
    label: 'Experiment',
    title: 'Change a variable and watch',
    detail:
      'Use the Physics Lab to adjust physical parameters and see how deterministic models respond — orbits, lensing, spacetime, and stars.',
  },
  {
    index: '04',
    label: 'Learn',
    title: 'Check what stuck',
    detail:
      'Answer quiz questions, revisit a concept from a new angle, and keep your progress so the next step is easy to find.',
  },
];

/**
 * Section 03 — A Different Way to Learn.
 * The learning cycle that connects every Abyss instrument, presented as a
 * four-part editorial sequence rather than a feature grid.
 */
export default function LearningApproachSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative overflow-hidden border-t border-[#f1e9d8]/10 bg-[#05080b] py-24 sm:py-32"
    >
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <p className="abyss-eyebrow">03 · A Different Way to Learn</p>
            <h2
              id="about-title"
              className="abyss-hero-title mt-5 text-[clamp(2.2rem,5.2vw,4.25rem)] text-[#f1e9d8]"
            >
              Don&rsquo;t just read about the universe.{' '}
              <span className="text-[#e3a64b]">Explore it.</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="max-w-md text-[15px] leading-relaxed text-[#96a1aa] sm:text-base">
              Five connected instruments, one observatory. Abyss organizes them
              around a simple cycle, so the same subject can move from a first
              question to something you can test, explain and remember.
            </p>
          </div>
        </div>

        <ol className="mt-12 grid gap-x-8 gap-y-10 border-t border-[#f1e9d8]/12 pt-8 sm:mt-16 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <li key={step.index} className="relative sm:pt-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] tracking-[0.2em] text-[#62c7d6] tabular-nums">
                  {step.index}
                </span>
                <span aria-hidden="true" className="h-px w-8 bg-[#f1e9d8]/20" />
                <span className="font-mono text-[11px] tracking-[0.22em] text-[#e3a64b] uppercase">
                  {step.label}
                </span>
              </div>
              <h3 className="mt-4 font-display text-[clamp(1.45rem,2.2vw,1.8rem)] leading-[1.12] tracking-[-0.01em] text-[#f1e9d8]">
                {step.title}
              </h3>
              <p className="mt-3 max-w-[20rem] text-[14px] leading-relaxed text-[#96a1aa]">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
