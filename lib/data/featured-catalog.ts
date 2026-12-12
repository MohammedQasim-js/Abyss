import type { PhysicsLabId, SceneId } from '@/lib/types';

export type FeaturedImageKey =
  | 'sagittarius-a'
  | 'm87-star'
  | 'solar-system'
  | 'orion-nebula'
  | 'andromeda-galaxy'
  | 'trappist-1'
  | 'crab-pulsar';

export interface FeaturedCelestialEntry {
  slug: string;
  name: string;
  catalogDesignation: string;
  category: string;
  region: string;
  featuredOnOverview: boolean;
  imageKey: FeaturedImageKey;
  imageAlt: string;
  shortDescription: string;
  overviewParagraphs: string[];
  observationHighlights: string[];
  visualizationNote: string;
  sourceCitation: string;
  explorerSceneId?: SceneId;
  explorerFocusObjectId?: string;
  relatedLab?: {
    labId: PhysicsLabId;
    presetId: string;
    label: string;
  };
  relatedJourneySlug?: string;
  suggestedQuestions: string[];
}

export const FEATURED_CELESTIAL_CATALOG: FeaturedCelestialEntry[] = [
  {
    slug: 'sagittarius-a',
    name: 'Sagittarius A*',
    catalogDesignation: 'Sgr A*',
    category: 'Supermassive Black Hole',
    region: 'Milky Way Galactic Center',
    featuredOnOverview: true,
    imageKey: 'sagittarius-a',
    imageAlt: 'Relativistic visualization of Sagittarius A* accretion glow and central shadow',
    shortDescription:
      'The supermassive black hole anchoring the core of the Milky Way, studied through both orbiting S-stars and horizon-scale radio interferometry.',
    overviewParagraphs: [
      'Located behind dense lanes of interstellar dust toward the constellation Sagittarius, Sagittarius A* marks the dynamical center of our home galaxy. Although invisible in ordinary visible light, radio and infrared observatories peer straight through the galactic plane to track glowing magnetized plasma and fast-moving stars whipping around an unseen compact mass.',
      'In 2022, the Event Horizon Telescope Collaboration combined radio dishes across Earth into a planet-sized virtual interferometer to publish the first direct horizon-scale image of Sagittarius A*, revealing a bright ring of lensed emission encircling its dark gravitational shadow.',
    ],
    observationHighlights: [
      'Studied for decades via infrared tracking of nearby stars such as S2 orbiting in strong gravity.',
      'Direct radio imaging by the Event Horizon Telescope confirmed its shadow geometry aligns with General Relativity.',
      'Serves as the nearest supermassive black hole laboratory for testing spacetime curvature.',
    ],
    visualizationNote:
      'Observatory artwork and 3D views illustrate gravitational lensing and glowing accretion plasma; actual EHT observations are reconstructed from millimeter-wavelength radio interferometry.',
    sourceCitation: 'Event Horizon Telescope Collaboration (2022) & ESO GRAVITY',
    explorerSceneId: 'sagittarius-a',
    explorerFocusObjectId: 'sgr-a-star',
    relatedLab: {
      labId: 'relativity',
      presetId: 'sgr-a',
      label: 'Explore in Relativity Lab',
    },
    relatedJourneySlug: 'event-horizon',
    suggestedQuestions: [
      'How did astronomers detect Sagittarius A* before directly imaging its shadow?',
      'Why does a black hole shadow appear wider than its event horizon?',
    ],
  },
  {
    slug: 'm87-star',
    name: 'M87*',
    catalogDesignation: 'Messier 87 Core',
    category: 'Active Supermassive Black Hole',
    region: 'Virgo Galaxy Cluster',
    featuredOnOverview: true,
    imageKey: 'm87-star',
    imageAlt: 'Astrophysical visualization of M87* with a bright amber accretion ring and relativistic blue jet',
    shortDescription:
      'A colossal supermassive black hole at the heart of the giant elliptical galaxy Messier 87, famous for launching a relativistic plasma jet across thousands of light-years.',
    overviewParagraphs: [
      'Messier 87 sits near the center of the Virgo Cluster and hosts one of the most massive black holes ever directly probed. Twisted magnetic fields anchored near its spinning event horizon channel charged particles outward into a luminous relativistic jet visible from radio to X-ray wavelengths.',
      'In April 2019, M87* became the first black hole in history to have its shadow directly imaged by the Event Horizon Telescope, providing a landmark visual confirmation of strong-field gravitational light bending.',
    ],
    observationHighlights: [
      'First black hole shadow ever captured by Earth-scale millimeter radio interferometry.',
      'Drives a tightly collimated astrophysical jet extending far beyond its host galaxy core.',
      'Magnetic polarization maps reveal structured fields guiding infalling plasma and jet launch.',
    ],
    visualizationNote:
      'Artistic composite showing both the glowing inner accretion ring and the large-scale synchrotron jet together; in reality, the jet spans vastly larger scales than the event horizon.',
    sourceCitation: 'Event Horizon Telescope Collaboration (2019, 2021) & NASA/ESA Hubble',
    relatedLab: {
      labId: 'relativity',
      presetId: 'm87-star',
      label: 'Model M87* in Relativity Lab',
    },
    relatedJourneySlug: 'event-horizon',
    suggestedQuestions: [
      'How can a black hole power a relativistic jet if nothing escapes the event horizon?',
      'How does M87* compare in scale and behavior to Sagittarius A*?',
    ],
  },
  {
    slug: 'solar-system',
    name: 'The Solar System',
    catalogDesignation: 'Sol Planetary System',
    category: 'Planetary System',
    region: 'Orion Arm · Milky Way',
    featuredOnOverview: true,
    imageKey: 'solar-system',
    imageAlt: 'Backlit outer Solar System perspective across Saturn and its sunlit ring plane',
    shortDescription:
      'Our gravitational neighborhood: a G-type main-sequence star surrounded by four rocky inner worlds, four outer giants, dwarf planets, moons, and icy belts.',
    overviewParagraphs: [
      'Born from a collapsing rotating cloud of interstellar gas and dust, the Solar System displays a clear architectural divide shaped by early temperature gradients. Close to the young Sun, only metals and rocky silicates remained solid, assembling compact terrestrial worlds; farther out past the frost line, abundant ices enabled massive gas and ice giants to form.',
      'Decades of robotic exploration—from Voyager and Cassini to Juno, New Horizons, and Mars rovers—have turned these points of light into geologically diverse worlds, including icy moons harboring global subsurface oceans.',
    ],
    observationHighlights: [
      'Provides our closest reference standard for orbital mechanics, resonances, and planetary geology.',
      'Spans inner rocky planets, the Main Asteroid Belt, gas and ice giants, and the outer Kuiper Belt.',
      'Serves as the comparative baseline when astronomers interpret newly discovered exoplanet systems.',
    ],
    visualizationNote:
      'Interactive 3D orrery views compress planetary sizes and orbital distances so inner and outer worlds remain visible in one frame.',
    sourceCitation: 'NASA JPL Solar System Exploration & ESA Planetary Science Archive',
    explorerSceneId: 'solar-system',
    explorerFocusObjectId: 'earth',
    relatedLab: {
      labId: 'orbital',
      presetId: 'earth',
      label: 'Simulate Orbits in Physics Lab',
    },
    relatedJourneySlug: 'outer-giants',
    suggestedQuestions: [
      'Why are the inner planets rocky while the outer planets are gas and ice giants?',
      'What makes planetary ring systems like Saturn’s so razor-thin?',
    ],
  },
  {
    slug: 'orion-nebula',
    name: 'The Orion Nebula',
    catalogDesignation: 'Messier 42 (NGC 1976)',
    category: 'Diffuse Emission Nebula',
    region: 'Constellation Orion',
    featuredOnOverview: true,
    imageKey: 'orion-nebula',
    imageAlt: 'Deep-field telescope view of the Orion Nebula showing ionized gas filaments and young stars',
    shortDescription:
      'The closest massive star-forming region to Earth, a turbulent nursery of interstellar gas and dust illuminated from within by fiercely bright newborn stars.',
    overviewParagraphs: [
      'Visible to the unaided eye as the hazy middle point in Orion’s sword, Messier 42 is an active stellar nursery where gravity is collapsing dense pockets of molecular gas into hundreds of young stars and protoplanetary disks.',
      'At its luminous heart sits the Trapezium Cluster—a compact grouping of massive hot stars whose ultraviolet radiation carves cavities into the surrounding cloud and causes hydrogen, oxygen, and sulfur gases to glow across optical and infrared wavelengths.',
    ],
    observationHighlights: [
      'Infrared instruments like the James Webb Space Telescope peer through opaque dust to reveal newborn stars and dusty disks.',
      'Contains protoplanetary disks ("proplyds") offering direct snapshots of infant planetary systems.',
      'Demonstrates stellar feedback: intense radiation and winds from massive stars both sculpt and disperse surrounding clouds.',
    ],
    visualizationNote:
      'Deep-field telescope imagery maps emission from ionized hydrogen and oxygen; human eyes at a backyard telescope perceive mostly soft gray-green light due to low-light color sensitivity.',
    sourceCitation: 'NASA/ESA Hubble & ESA/CSA/NASA James Webb Space Telescope (PDRs4All)',
    relatedLab: {
      labId: 'stellar',
      presetId: 'sun-earth',
      label: 'Explore Stellar Properties in Lab',
    },
    relatedJourneySlug: 'living-worlds',
    suggestedQuestions: [
      'How do massive stars inside the Orion Nebula trigger or halt new star formation?',
      'What are proplyds and what do they teach us about how planets begin?',
    ],
  },
  {
    slug: 'andromeda-galaxy',
    name: 'The Andromeda Galaxy',
    catalogDesignation: 'Messier 31 (NGC 224)',
    category: 'Spiral Galaxy',
    region: 'Local Group · Constellation Andromeda',
    featuredOnOverview: true,
    imageKey: 'andromeda-galaxy',
    imageAlt: 'Deep-space photograph of the Andromeda Galaxy spiral disk, golden core, and companion dwarf galaxies',
    shortDescription:
      'Our nearest major spiral neighbor and the largest galaxy in the Local Group, containing a vast disk of stars, dark dust lanes, globular clusters, and satellite galaxies.',
    overviewParagraphs: [
      'Andromeda is the most distant cosmic structure readily visible to the unaided human eye under dark skies. High-resolution mosaics resolve individual star clusters, swirling lanes of cold star-forming dust, and bright companion dwarf galaxies orbiting within its gravitational halo.',
      'Studying Andromeda gave early twentieth-century astronomy the decisive proof that "spiral nebulae" are independent island universes far outside our own Milky Way, dramatically expanding our understanding of cosmic scale.',
    ],
    observationHighlights: [
      'Anchored Edwin Hubble’s Cepheid variable observations establishing extragalactic distances.',
      'Gravitationally bound with the Milky Way in the Local Group, on a long-term path toward an eventual galactic merger.',
      'Offers an unobstructed external vantage point for studying spiral galaxy structure and stellar populations.',
    ],
    visualizationNote:
      'Long-exposure optical astrophotography reveals faint outer spiral arms and dust lanes that appear as a faint misty oval to the naked eye.',
    sourceCitation: 'NASA/ESA Hubble PHAT Survey & ESA Gaia Extragalactic Archive',
    relatedLab: {
      labId: 'orbital',
      presetId: 'earth',
      label: 'Explore Gravitational Dynamics',
    },
    relatedJourneySlug: 'living-worlds',
    suggestedQuestions: [
      'How did observing Andromeda transform our understanding of the size of the Universe?',
      'What actually happens to individual stars when two spiral galaxies merge?',
    ],
  },
  {
    slug: 'trappist-1',
    name: 'TRAPPIST-1 System',
    catalogDesignation: '2MASS J23062928-0502285',
    category: 'Ultra-Cool Dwarf Exoplanet System',
    region: 'Constellation Aquarius',
    featuredOnOverview: false,
    imageKey: 'trappist-1',
    imageAlt: 'Artistic view of tightly packed rocky exoplanets orbiting red dwarf TRAPPIST-1',
    shortDescription:
      'A compact planetary system of seven Earth-sized rocky worlds locked in orbital resonance around a tiny, cool M-dwarf star.',
    overviewParagraphs: [
      'Discovered through transit photometry, TRAPPIST-1 hosts seven temperate terrestrial worlds packed closer to their faint red host star than Mercury orbits the Sun. Several of these worlds orbit inside the star’s conservative habitable zone.',
      'Because the host star is small and cool, planet transits occur frequently and produce measurable signals, making TRAPPIST-1 one of the premier targets for infrared atmospheric spectroscopy with the James Webb Space Telescope.',
    ],
    observationHighlights: [
      'Seven confirmed rocky planets arranged in a delicate chain of mean-motion orbital resonances.',
      'Prime observational benchmark for testing whether planets orbiting red dwarfs retain atmospheres.',
      'Inspectable directly inside the ABYSS 3D Cosmic Explorer and Orbital Mechanics Lab.',
    ],
    visualizationNote:
      'Exoplanet surface appearance is artistic because current telescopes cannot resolve surface continents on distant worlds; orbital architecture is grounded in transit observations.',
    sourceCitation: 'NASA Exoplanet Archive & JWST Exoplanet Community',
    explorerSceneId: 'trappist-1',
    explorerFocusObjectId: 'trappist-1e',
    relatedLab: {
      labId: 'orbital',
      presetId: 'trappist-1e',
      label: 'Simulate TRAPPIST-1e Orbit',
    },
    relatedJourneySlug: 'living-worlds',
    suggestedQuestions: [
      'Why is the TRAPPIST-1 system such an important target for atmospheric spectroscopy?',
      'What does it mean for planets to be in an orbital resonance chain?',
    ],
  },
  {
    slug: 'crab-pulsar',
    name: 'Crab Nebula & Pulsar',
    catalogDesignation: 'Messier 1 · PSR B0531+21',
    category: 'Supernova Remnant & Neutron Star',
    region: 'Constellation Taurus',
    featuredOnOverview: false,
    imageKey: 'crab-pulsar',
    imageAlt: 'Filamentary supernova remnant filaments glowing around the central Crab Pulsar',
    shortDescription:
      'The expanding remnant of a historical supernova observed in 1054 CE, energized from within by a rapidly spinning magnetized neutron star.',
    overviewParagraphs: [
      'Recorded as a bright daytime "guest star" by astronomers nearly a millennium ago, the Crab Nebula is an expanding cloud of heavy elements forged inside a massive star and ejected in a core-collapse supernova.',
      'At its center spins the Crab Pulsar—a city-sized collapsed stellar core whose intense magnetic field sweeps beams of electromagnetic radiation across space like a cosmic lighthouse.',
    ],
    observationHighlights: [
      'Direct observational bridge linking historical supernova records to modern neutron-star astrophysics.',
      'Emits synchronized pulses across radio, visible, X-ray, and gamma-ray wavelengths.',
      'Available as an interactive 3D environment inside Cosmic Explorer.',
    ],
    visualizationNote:
      '3D visualization slows the pulsar rotation dramatically so its magnetic poles and sweeping radiation beams can be studied comfortably.',
    sourceCitation: 'NASA Chandra X-ray Observatory & ESA/Hubble M1 Archive',
    explorerSceneId: 'crab-pulsar',
    explorerFocusObjectId: 'crab-neutron-star',
    relatedJourneySlug: 'outer-giants',
    suggestedQuestions: [
      'How does a collapsing star turn into a rapidly spinning pulsar?',
      'Why does the Crab Nebula still glow brightly nearly a thousand years after the explosion?',
    ],
  },
];

export function getFeaturedOverviewObjects(): FeaturedCelestialEntry[] {
  return FEATURED_CELESTIAL_CATALOG.filter((entry) => entry.featuredOnOverview);
}

export function getCelestialEntryBySlug(slug: string): FeaturedCelestialEntry | undefined {
  const normalized = slug.trim().toLowerCase();
  const direct = FEATURED_CELESTIAL_CATALOG.find((entry) => entry.slug === normalized);
  if (direct) return direct;

  // Helpful aliases so legacy object IDs or scene IDs resolve gracefully
  const aliasMap: Record<string, string> = {
    'sgr-a-star': 'sagittarius-a',
    'star-s2': 'sagittarius-a',
    'saturn-rings': 'solar-system',
    'saturn-detail': 'solar-system',
    earth: 'solar-system',
    sun: 'solar-system',
    mercury: 'solar-system',
    mars: 'solar-system',
    jupiter: 'solar-system',
    enceladus: 'solar-system',
    'trappist-1e': 'trappist-1',
    'trappist-1-host': 'trappist-1',
    'crab-neutron-star': 'crab-pulsar',
  };
  const mappedSlug = aliasMap[normalized];
  if (mappedSlug) {
    return FEATURED_CELESTIAL_CATALOG.find((entry) => entry.slug === mappedSlug);
  }
  return undefined;
}
