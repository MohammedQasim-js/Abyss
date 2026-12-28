import type { StaticImageData } from 'next/image';
import heroNebulaImg from '@/src/assets/images/hero_deep_space_nebula_1797085480577.jpg';
import orionNebulaImg from '@/src/assets/images/celestial_orion_nebula_1797085482594.jpg';
import andromedaImg from '@/src/assets/images/celestial_andromeda_galaxy_1797085483107.jpg';
import m87JetImg from '@/src/assets/images/celestial_m87_jet_1797085484102.jpg';
import outerGiantsImg from '@/src/assets/images/journey_outer_giants_1797083634814.jpg';
import eventHorizonImg from '@/src/assets/images/journey_event_horizon_1797083635566.jpg';
import exoplanetWorldsImg from '@/src/assets/images/journey_exoplanet_worlds_1797083636249.jpg';
import crabPulsarImg from '@/src/assets/images/observatory_crab_pulsar_1797083637206.jpg';
import sunPhotosphereImg from '@/src/assets/images/celestial_sun_photosphere_1797088575311.jpg';
import earthOrbitalImg from '@/src/assets/images/celestial_earth_orbital_1797088576419.jpg';
import marsGlobeImg from '@/src/assets/images/celestial_mars_globe_1797088576463.jpg';
import jupiterBandsImg from '@/src/assets/images/celestial_jupiter_bands_1797088578027.jpg';
import icyMoonImg from '@/src/assets/images/celestial_icy_moon_1797088577752.jpg';
import type { FeaturedImageKey } from '@/lib/data/featured-catalog';
import type { ExplorerImageKey } from '@/lib/data/explorer-objects';
import type { CosmicJourney, LessonTopicCategory } from '@/lib/types';

export const HERO_NEBULA_IMAGE: StaticImageData = heroNebulaImg;

export const FEATURED_CELESTIAL_IMAGES: Record<FeaturedImageKey, StaticImageData> = {
  'sagittarius-a': eventHorizonImg,
  'm87-star': m87JetImg,
  'solar-system': outerGiantsImg,
  'orion-nebula': orionNebulaImg,
  'andromeda-galaxy': andromedaImg,
  'trappist-1': exoplanetWorldsImg,
  'crab-pulsar': crabPulsarImg,
};

export const EXPLORER_OBJECT_IMAGES: Record<ExplorerImageKey, StaticImageData> = {
  sun: sunPhotosphereImg,
  earth: earthOrbitalImg,
  mars: marsGlobeImg,
  jupiter: jupiterBandsImg,
  saturn: outerGiantsImg,
  enceladus: icyMoonImg,
  europa: icyMoonImg,
  'orion-nebula': orionNebulaImg,
  'crab-nebula': crabPulsarImg,
  'andromeda-galaxy': andromedaImg,
  'sagittarius-a': eventHorizonImg,
  'm87-star': m87JetImg,
  'trappist-1e': exoplanetWorldsImg,
  'solar-system': outerGiantsImg,
};

export const JOURNEY_COVER_IMAGES: Record<CosmicJourney['imageKey'], StaticImageData> = {
  outer_giants: outerGiantsImg,
  event_horizon: eventHorizonImg,
  exoplanet_worlds: exoplanetWorldsImg,
};

/** Editorial cover imagery for each curriculum topic category. */
export const LESSON_CATEGORY_IMAGES: Record<LessonTopicCategory, StaticImageData> = {
  Gravity: outerGiantsImg,
  'Orbital Mechanics': earthOrbitalImg,
  'Stars & Stellar Evolution': crabPulsarImg,
  Galaxies: andromedaImg,
  Exoplanets: exoplanetWorldsImg,
  'Gravitational Lensing': m87JetImg,
  'Black Holes': eventHorizonImg,
  'Space-Time & Relativity': heroNebulaImg,
};
