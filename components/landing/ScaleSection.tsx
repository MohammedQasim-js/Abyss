import Image, { type StaticImageData } from 'next/image';
import earthImg from '@/src/assets/images/celestial_earth_orbital_1797088576419.jpg';
import outerGiantsImg from '@/src/assets/images/journey_outer_giants_1797083634814.jpg';
import sunImg from '@/src/assets/images/celestial_sun_photosphere_1797088575311.jpg';
import orionImg from '@/src/assets/images/celestial_orion_nebula_1797085482594.jpg';
import andromedaImg from '@/src/assets/images/celestial_andromeda_galaxy_1797085483107.jpg';
import crabImg from '@/src/assets/images/observatory_crab_pulsar_1797083637206.jpg';
import { cn } from '@/lib/utils';

interface ScaleStageData {
  index: string;
  title: string;
  kicker: string;
  caption: string;
  body: string;
  essence: string;
  image: StaticImageData;
  imageAlt: string;
}

const STAGES: ScaleStageData[] = [
  {
    index: '01',
    title: 'Earth',
    kicker: 'Home world',
    caption: 'The ground beneath your feet',
    body: 'A rocky world wrapped in a thin ocean of air, orbiting one ordinary star. Every question about the cosmos begins here, with the ground beneath our feet.',
    essence: 'The only world we know firsthand',
    image: earthImg,
    imageAlt: 'Illustration of Earth seen from orbit, its blue horizon glowing against deep space',
  },
  {
    index: '02',
    title: 'Solar System',
    kicker: 'Our stellar neighborhood',
    caption: 'One star, many worlds',
    body: 'Planets, moons, asteroids and comets all held in orbit by a single star. Gravity sets the rhythm here — from a fast inner world to a slow giant circling at the edge.',
    essence: 'Eight planets around one star',
    image: outerGiantsImg,
    imageAlt: 'Illustration of a ringed giant planet lit from behind against a field of stars',
  },
  {
    index: '03',
    title: 'Stars',
    kicker: 'Forges of the elements',
    caption: 'Where matter is made luminous',
    body: 'Stars are engines of gravity and nuclear fusion. Inside them, hydrogen becomes helium and heavier elements are forged — the raw material of planets and of us.',
    essence: 'Billions of suns, each a furnace of light',
    image: sunImg,
    imageAlt: "Close-up illustration of a star's glowing photosphere and turbulent plasma",
  },
  {
    index: '04',
    title: 'Nebulae',
    kicker: 'Clouds of gas and dust',
    caption: 'Between the stars',
    body: 'Vast, thin clouds of gas and dust stretch between the stars. Some are stellar nurseries where new suns ignite; others are the glowing remains of stars that have died.',
    essence: 'Star-forming clouds and glowing remnants',
    image: orionImg,
    imageAlt: 'Illustration of a colorful nebula with orange and blue gas clouds and bright young stars',
  },
  {
    index: '05',
    title: 'Galaxies',
    kicker: 'Islands of stars',
    caption: 'Hundreds of billions of suns',
    body: 'Gravity gathers stars, gas and dark matter into galaxies — spirals, ellipticals, and irregular shapes. Our Milky Way is one among countless others scattered across the sky.',
    essence: 'Spiral arms and dark-matter halos',
    image: andromedaImg,
    imageAlt: 'Illustration of a spiral galaxy tilted against a dense field of stars',
  },
  {
    index: '06',
    title: 'Deep-space structures',
    kicker: 'Where matter meets extremes',
    caption: 'The edge of the observable universe',
    body: 'Supernova remnants, pulsars, black-hole jets and the cosmic web of galaxy clusters: the largest and most energetic structures we can observe, shaped by gravity on the grandest scales.',
    essence: 'Cosmic engines and the largest known scales',
    image: crabImg,
    imageAlt: 'Illustration of a glowing supernova remnant with wisps of orange and blue gas around a central pulsar',
  },
];

function ScaleStage({ stage, order }: { stage: ScaleStageData; order: number }) {
  const reversed = order % 2 === 1;

  return (
    <li
      className="grid items-center gap-6 lg:grid-cols-12 lg:gap-14"
      aria-labelledby={`scale-stage-${stage.index}`}
    >
      <figure
        className={cn(
          'relative',
          reversed ? 'lg:order-2 lg:col-span-7' : 'lg:col-span-7'
        )}
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] border border-[#f1e9d8]/12 bg-[#0b0f14] sm:aspect-[16/9]">
          <Image
            src={stage.image}
            alt={stage.imageAlt}
            fill
            loading="lazy"
            quality={78}
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#05080b]/70 via-transparent to-transparent"
          />
        </div>
        <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-t border-[#f1e9d8]/10 pt-2.5">
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#62c7d6] uppercase">
            Fig. {stage.index}
          </span>
          <span className="text-right font-mono text-[11px] tracking-[0.14em] text-[#96a1aa] uppercase">
            {stage.caption}
          </span>
        </figcaption>
      </figure>

      <div
        className={cn(
          'relative',
          reversed ? 'lg:order-1 lg:col-span-5' : 'lg:col-span-5'
        )}
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] tracking-[0.22em] text-[#62c7d6] uppercase">
            {stage.index}
          </span>
          <span aria-hidden="true" className="h-px w-10 bg-[#62c7d6]/45" />
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#96a1aa] uppercase">
            {stage.kicker}
          </span>
        </div>

        <h3
          id={`scale-stage-${stage.index}`}
          className="mt-4 font-display text-[clamp(2rem,4.2vw,3.1rem)] leading-[1.02] tracking-[-0.02em] text-[#f1e9d8]"
        >
          {stage.title}
        </h3>

        <p className="mt-4 max-w-[42rem] text-[15px] leading-relaxed text-[#96a1aa] sm:text-base">
          {stage.body}
        </p>

        <p className="mt-5 flex items-start gap-2.5 text-[13px] leading-relaxed text-[#c9c6b8]">
          <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#e3a64b]" />
          {stage.essence}
        </p>
      </div>
    </li>
  );
}

/**
 * Section 02 — The Unknown.
 * Editorial plates moving outward from Earth to deep-space structures. Images
 * are lazy-loaded and static; no parallax is applied. Deliberately
 * illustrative: no physically scale-accurate comparisons are made.
 */
export default function ScaleSection() {
  return (
    <section
      id="scale"
      aria-labelledby="scale-title"
      className="relative overflow-hidden border-t border-[#f1e9d8]/10 bg-[#05080b] py-24 sm:py-32"
    >
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <p className="abyss-eyebrow">01 · The Unknown</p>
            <h2
              id="scale-title"
              className="abyss-hero-title mt-5 text-[clamp(2.05rem,5.2vw,4.1rem)] text-[#f1e9d8]"
            >
              From the ground beneath your feet to the edge of the observable
              universe.{' '}
              <span className="block text-[#96a1aa]">
                Every discovery begins with a question.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="max-w-md text-sm leading-relaxed text-[#96a1aa] sm:text-base">
              Move outward through six scales of the cosmos. Treat this as a
              visual journey rather than a physically scale-accurate simulation.
            </p>
            <p className="mt-4 font-mono text-[11px] leading-relaxed tracking-[0.18em] text-[#62c7d6] uppercase">
              Earth → Solar System → Stars → Nebulae → Galaxies → Deep space
            </p>
          </div>
        </div>

        <ol className="mt-16 space-y-16 sm:mt-20 sm:space-y-24">
          {STAGES.map((stage, index) => (
            <ScaleStage key={stage.index} stage={stage} order={index} />
          ))}
        </ol>

        <p className="mt-16 border-t border-[#f1e9d8]/10 pt-6 font-mono text-[12px] leading-relaxed tracking-[0.04em] text-[#96a1aa] sm:mt-20">
          Visual note · Sizes, distances and colors are illustrative and not drawn
          to a common scale.
        </p>
      </div>
    </section>
  );
}
