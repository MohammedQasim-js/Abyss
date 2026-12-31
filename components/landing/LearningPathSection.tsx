import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const LESSON_PREVIEWS = [
  'Gravity: From Falling Apples to Cosmic Architecture',
  'Orbital Mechanics & Kepler’s Three Laws',
  'Stars & Stellar Evolution',
  'Galaxies: Spirals, Ellipticals & Dark Matter Halos',
];

/**
 * Section 08 — Your Learning Path.
 * Connects Learning Hub lessons, quizzes and progress tracking in one
 * editorial syllabus plate.
 */
export default function LearningPathSection() {
  return (
    <section
      id="learning-path"
      aria-labelledby="learning-path-title"
      className="relative overflow-hidden border-t border-[#f1e9d8]/10 bg-[#0b0f14] py-24 sm:py-32"
    >
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="abyss-eyebrow">08 · Your Learning Path</p>
            <h2
              id="learning-path-title"
              className="abyss-hero-title mt-5 text-[clamp(2.1rem,4.8vw,4rem)] text-[#f1e9d8]"
            >
              From a first question to a path you can follow.
            </h2>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#96a1aa] sm:text-base">
              The Learning Hub pairs clear lessons with interactive quizzes and
              worked feedback. My Progress keeps your place across lessons,
              journeys and lab explorations — saved locally as a guest, and synced
              when you sign in.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/learning"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-[3px] border border-[#f1e9d8]/20 px-5 text-sm font-medium text-[#f1e9d8] transition-colors duration-200 hover:border-[#e3a64b]/50 hover:bg-[#151c24]"
              >
                Enter Learning Hub
                <ArrowUpRight
                  className="h-4 w-4 text-[#e3a64b] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/progress"
                className="group inline-flex h-11 items-center justify-center gap-2 px-2 text-sm font-medium text-[#62c7d6] transition-colors duration-200 hover:text-[#f1e9d8]"
              >
                View My Progress
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[4px] border border-[#f1e9d8]/12 bg-[#151c24]/55">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#f1e9d8]/10 px-5 py-4 sm:px-6">
                <p className="font-mono text-[11px] tracking-[0.2em] text-[#8ad6e2] uppercase">
                  Astronomy curriculum
                </p>
                <p className="font-mono text-[11px] tracking-[0.16em] text-[#96a1aa] uppercase">
                  8 structured lessons · quizzes
                </p>
              </div>

              <ol>
                {LESSON_PREVIEWS.map((title, index) => (
                  <li
                    key={title}
                    className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-3 border-b border-[#f1e9d8]/10 px-5 py-5 last:border-b-0 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-4 sm:px-6"
                  >
                    <span className="font-mono text-[11px] text-[#62c7d6] tabular-nums">
                      0{index + 1}
                    </span>
                    <span className="font-display text-[18px] leading-snug tracking-[-0.01em] text-[#f1e9d8] sm:text-[20px]">
                      {title}
                    </span>
                    <span className="col-start-2 font-mono text-[11px] tracking-[0.18em] text-[#96a1aa] uppercase sm:col-start-auto">
                      Lesson + quiz
                    </span>
                  </li>
                ))}
              </ol>

              <p className="border-t border-[#f1e9d8]/10 px-5 py-4 font-mono text-[11px] leading-relaxed tracking-[0.14em] text-[#96a1aa] uppercase sm:px-6">
                Curriculum preview · Four of eight lessons shown
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
