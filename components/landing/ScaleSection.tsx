'use client';

import * as React from 'react';
import Image, { type StaticImageData } from 'next/image';
import { motion } from 'motion/react';
import earthImg from '@/src/assets/images/celestial_earth_orbital_1797088576419.jpg';
import outerGiantsImg from '@/src/assets/images/journey_outer_giants_1797083634814.jpg';
import sunImg from '@/src/assets/images/celestial_sun_photosphere_1797088575311.jpg';
import orionImg from '@/src/assets/images/celestial_orion_nebula_1797085482594.jpg';
import andromedaImg from '@/src/assets/images/celestial_andromeda_galaxy_1797085483107.jpg';
import crabImg from '@/src/assets/images/observatory_crab_pulsar_1797083637206.jpg';
import { cn } from '@/lib/utils';
import { LandingReveal, useSectionParallax } from '@/components/landing/landing-motion';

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
    imageAlt: 'Close-up illustration of a star’s glowing photosphere and turbulent plasma',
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
  const { ref, y } = useSectionParallax<HTMLLIElement>(30);
  const reversed = order % 2 === 1;

  return (
    <li
      ref={ref}
      className="grid items-center gap-7 lg:grid-cols-12 lg:gap-14"
      aria-labelledby={`scale-stage-${stage.index}`}
    >
      <LandingReveal
        className={cn(
          'relative',
          reversed ? 'lg:order-2 lg:col-span-7' : 'lg:col-span-7'
        )}
      >
        <div className="group relative aspect-[16/10] overflow-hidden rounded-[4px] border border-white/[0.09] bg-[#0a0f14] shadow-[0_30px_80px_-46px_rgba(0,0,0,0.95)] sm:aspect-[16/9]">
          <motion.div className="absolute inset-[-9%]" style={{ y }}>
            <Image
              src={stage.image}
              alt={stage.imageAlt}
              fill
              loading="lazy"
              quality={78}
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          </motion.div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#05080b]/85 via-[#05080b]/10 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(85%_75%_at_50%_45%,transparent_45%,rgba(5,_8,_11,0.45)_100%)]"
          />

          <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#05080b]/55 px-3 py-1.5 font-mono text-[10px] tracking-[0.22em] text-[#f1e9d8]/90 uppercase backdrop-blur-md sm:top-5 sm:left-5">
            <span className="text-[#62c7d6]">{stage.index}</span>
            <span aria-hidden="true" className="h-3 w-px bg-white/20" />
            {stage.kicker}
          </div>

          <p className="absolute inset-x-4 bottom-4 font-mono text-[9.5px] tracking-[0.2em] text-[#e6dfd0]/85 uppercase sm:inset-x-5 sm:bottom-5 sm:text-[10px]">
            {stage.caption}
          </p>
        </div>
      </LandingReveal>

      <LandingReveal
        delay={0.08}
        className={cn(
          'relative',
          reversed ? 'lg:order-1 lg:col-span-5' : 'lg:col-span-5'
        )}
      >
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] tracking-[0.24em] text-[#62c7d6] uppercase">
            {stage.index}
          </span>
          <span
            aria-hidden="true"
            className="h-px w-10 bg-gradient-to-r from-[#62c7d6]/60 to-transparent"
          />
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#96a1aa]/70 uppercase">
            {stage.kicker}
          </span>
        </div>

        <h3
          id={`scale-stage-${stage.index}`}
          className="mt-4 font-display text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-[#f1e9d8]"
        >
          {stage.title}
        </h3>

        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#96a1aa] sm:text-base">
          {stage.body}
        </p>

        <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-[11px] font-medium tracking-[0.02em] text-[#c9c6b8]">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#e3a64b]" />
          {stage.essence}
        </p>
      </LandingReveal>
    </li>
  );
}

/**
 * Section 02 — The Scale of the Cosmos.
 * A scroll-paced visual journey from Earth to deep-space structures. Images
 * are lazy-loaded and drift on their own parallax layer inside each frame.
 * Deliberately illustrative: no physically scale-accurate comparisons are made.
 */
export default function ScaleSection() {
  return (
    <section
      id="scale"
      aria-labelledby="scale-title"
      className="relative overflow-hidden border-t border-white/[0.05] bg-[#070a0e] py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-12%] left-[-10%] h-[60vh] w-[60vw] rounded-full bg-[radial-gradient(closest-side,rgba(227,_166,_75,0.18),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12%] bottom-[-8%] h-[55vh] w-[55vw] rounded-full bg-[radial-gradient(closest-side,rgba(98,_199,_214,0.1),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="landing-stars pointer-events-none absolute inset-0 opacity-[0.16]"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <p className="abyss-eyebrow">02 &middot; The scale of the cosmos</p>
            <h2
              id="scale-title"
              className="abyss-hero-title mt-5 text-[clamp(2.05rem,5.2vw,4.15rem)] text-[#f1e9d8]"
            >
              From the world beneath your feet to the edge of the observable
              universe,{' '}
              <span className="abyss-gradient-text">
                every discovery begins with a question.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="text-sm leading-relaxed text-[#96a1aa] sm:text-base">
              Scroll down through six scales of the cosmos. Treat this as a visual
              journey rather than a physically scale-accurate simulation — each
              frame moves at its own depth.
            </p>
            <p className="mt-4 font-mono text-[10px] tracking-[0.22em] text-[#62c7d6]/80 uppercase">
              Earth &rarr; Solar System &rarr; Stars &rarr; Nebulae &rarr; Galaxies
              &rarr; Deep space
            </p>
          </div>
        </div>

        <ol className="mt-16 space-y-20 sm:mt-24 sm:space-y-28">
          {STAGES.map((stage, index) => (
            <ScaleStage key={stage.index} stage={stage} order={index} />
          ))}
        </ol>

        <p className="mt-16 border-t border-white/[0.06] pt-6 font-mono text-[10px] leading-relaxed tracking-[0.18em] text-[#96a1aa]/60 uppercase sm:mt-20">
          Visual note &middot; Sizes, distances and colors are illustrative and not
          drawn to a common scale.
        </p>
      </div>
    </section>
  );
}
