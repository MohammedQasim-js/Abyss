import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import earthImg from '@/src/assets/images/celestial_earth_orbital_1797088576419.jpg';

/**
 * Section 04 — Explore the Cosmos.
 * A split editorial plate introducing Cosmic Explorer with one strong visual.
 */
export default function CosmicExplorerSection() {
  return (
    <section
      id="explorer"
      aria-labelledby="explorer-title"
      className="relative overflow-hidden border-t border-[#f1e9d8]/10 bg-[#0b0f14] py-24 sm:py-32"
    >
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="abyss-eyebrow">04 · Explore the Cosmos</p>
            <h2
              id="explorer-title"
              className="abyss-hero-title mt-5 text-[clamp(2.1rem,4.8vw,4rem)] text-[#f1e9d8]"
            >
              Start with a world.
              <span className="mt-1 block text-[#96a1aa]">Follow the question.</span>
            </h2>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#96a1aa] sm:text-base">
              Cosmic Explorer opens 14 celestial objects through 3D views, catalog
              data and notes on what astronomers observe — from our own planet and
              the outer giants to nebulae, galaxies and black holes.
            </p>

            <ul className="mt-8 space-y-3 border-t border-[#f1e9d8]/10 pt-6 text-[14px] text-[#c9c6b8]">
              <li className="flex gap-3">
                <span aria-hidden="true" className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[#62c7d6]" />
                Inspect planets, moons, nebulae, galaxies and compact objects in 3D.
              </li>
              <li className="flex gap-3">
                <span aria-hidden="true" className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[#62c7d6]" />
                Read catalog descriptions, observation highlights and visual notes.
              </li>
              <li className="flex gap-3">
                <span aria-hidden="true" className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[#62c7d6]" />
                Move from an object into related lessons, labs and journeys.
              </li>
            </ul>

            <Link
              href="/explorer"
              className="group mt-8 inline-flex h-11 items-center gap-2 rounded-[3px] border border-[#f1e9d8]/20 px-5 text-sm font-medium text-[#f1e9d8] transition-colors duration-200 hover:border-[#e3a64b]/50 hover:bg-[#151c24]"
            >
              Open Cosmic Explorer
              <ArrowUpRight
                className="h-4 w-4 text-[#e3a64b] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <figure>
              <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] border border-[#f1e9d8]/12 bg-[#05080b] sm:aspect-[16/11]">
                <div aria-hidden="true" className="landing-stars absolute inset-0 opacity-35" />
                <Image
                  src={earthImg}
                  alt="Illustration of Earth seen from orbit, its blue horizon glowing against deep space"
                  fill
                  loading="lazy"
                  quality={78}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover object-[50%_46%]"
                />

                {/* Static orbit and reticle marks */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                  {/* Non-exact center keeps Lightning CSS from stripping `at`, which trips Autoprefixer's legacy radial-gradient warning. */}
                  <div className="absolute inset-0 bg-[radial-gradient(85%_80%_at_50%_50.0001%,transparent_48%,rgba(5,_8,_11,0.55)_100%)]" />
                  <svg
                    viewBox="0 0 800 550"
                    preserveAspectRatio="xMidYMid slice"
                    className="absolute inset-0 h-full w-full"
                  >
                    <ellipse
                      cx="400"
                      cy="275"
                      rx="330"
                      ry="118"
                      fill="none"
                      stroke="rgba(241,233,216,0.22)"
                      strokeWidth="1"
                      transform="rotate(-16 400 275)"
                    />
                    <ellipse
                      cx="400"
                      cy="275"
                      rx="262"
                      ry="84"
                      fill="none"
                      stroke="rgba(98,199,214,0.32)"
                      strokeWidth="1"
                      strokeDasharray="4 8"
                      transform="rotate(18 400 275)"
                    />
                    <g stroke="rgba(241,233,216,0.35)" strokeWidth="1.2">
                      <line x1="400" y1="28" x2="400" y2="54" />
                      <line x1="400" y1="496" x2="400" y2="522" />
                      <line x1="34" y1="275" x2="60" y2="275" />
                      <line x1="740" y1="275" x2="766" y2="275" />
                    </g>
                    <circle cx="660" cy="170" r="3" fill="#62c7d6" />
                    <circle cx="136" cy="380" r="2.5" fill="#e3a64b" />
                  </svg>
                </div>

                <div className="absolute top-4 left-4 flex items-center gap-2 sm:top-5 sm:left-5">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-[#8ad6e2] uppercase">
                    Object
                  </span>
                  <span aria-hidden="true" className="h-px w-5 bg-[#f1e9d8]/25" />
                  <span className="font-mono text-[11px] tracking-[0.2em] text-[#f1e9d8] uppercase">
                    Earth
                  </span>
                </div>
                <p className="absolute right-4 bottom-4 font-mono text-[11px] tracking-[0.18em] text-[#96a1aa] uppercase sm:right-5 sm:bottom-5">
                  Illustrative preview
                </p>
              </div>
              <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-[#f1e9d8]/10 pt-2.5 font-mono text-[11px] tracking-[0.16em] text-[#96a1aa] uppercase">
                <span>Fig. 04.1 · Orbital view of Earth</span>
                <span className="text-[#62c7d6]">Cosmic Explorer</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
