export type ExplorerCategory =
  | 'Stars'
  | 'Planets'
  | 'Moons'
  | 'Nebulae'
  | 'Galaxies'
  | 'Black Holes'
  | 'Exoplanets';

export const EXPLORER_CATEGORIES: readonly ExplorerCategory[] = [
  'Stars',
  'Planets',
  'Moons',
  'Nebulae',
  'Galaxies',
  'Black Holes',
  'Exoplanets',
] as const;

export type ExplorerImageKey =
  | 'sun'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'enceladus'
  | 'europa'
  | 'orion-nebula'
  | 'crab-nebula'
  | 'andromeda-galaxy'
  | 'sagittarius-a'
  | 'm87-star'
  | 'trappist-1e'
  | 'solar-system';

export type ExplorerModelPreset =
  | 'sun'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'enceladus'
  | 'europa'
  | 'orion-nebula'
  | 'crab-pulsar'
  | 'andromeda-galaxy'
  | 'sagittarius-a'
  | 'm87-star'
  | 'trappist-1e'
  | 'solar-system';

export interface ExplorerKeyFact {
  label: string;
  value: string;
  dataKind: 'observed' | 'model-derived';
}

export interface ExplorerSimulationLink {
  labId: 'orbital' | 'relativity' | 'stellar';
  presetId: string;
  label: string;
  description: string;
}

/**
 * Supabase-ready celestial object schema.
 * Flat, serializable fields map cleanly to a future `celestial_objects` table
 * with JSONB columns for `keyFacts`, `overview`, `interestingDiscoveries`, and relations.
 */
export interface ExplorerObject {
  id: string;
  slug: string;
  name: string;
  catalogDesignation: string;
  category: ExplorerCategory;
  classification: string;
  region: string;
  featured: boolean;
  heroShowcase?: boolean;
  imageKey: ExplorerImageKey;
  imageAlt: string;
  modelPreset: ExplorerModelPreset;
  illustrativeNote: string;
  shortDescription: string;
  overview: string[];
  keyFacts: ExplorerKeyFact[];
  scientificSignificance: string;
  interestingDiscoveries: string[];
  relatedSlugs: string[];
  suggestedJourneyIds: string[];
  relatedSimulation?: ExplorerSimulationLink;
  suggestedQuestions: string[];
  searchKeywords: string[];
  sourceCitation: string;
}

export const EXPLORER_OBJECTS: readonly ExplorerObject[] = [
  {
    id: 'sun',
    slug: 'sun',
    name: 'Sun',
    catalogDesignation: 'Sol · G2V',
    category: 'Stars',
    classification: 'G2V Main-Sequence Yellow Dwarf Star',
    region: 'Solar System Center',
    featured: true,
    heroShowcase: true,
    imageKey: 'sun',
    imageAlt: 'Extreme ultraviolet view of the Sun showing boiling plasma granulation and glowing coronal loops',
    modelPreset: 'sun',
    illustrativeNote:
      'Illustrative 3D solar photosphere, coronal halo, and magnetic plasma arcs. Granulation scale and loop altitude are stylized for clarity.',
    shortDescription:
      'A magnetized G-type main-sequence star whose core hydrogen fusion powers planetary climates and binds the entire Solar System.',
    overview: [
      'Containing approximately 99.86% of the Solar System’s total mass, the Sun is a nearly spherical body of hot plasma stabilized by hydrostatic equilibrium—the inward pull of self-gravity balanced by outward radiation and thermal pressure generated in its core.',
      'Deep inside the core, temperatures near 15 million Kelvin fuse roughly 600 million metric tons of hydrogen into helium every second through the proton–proton chain. Photons produced in the core take tens of thousands of years to diffuse outward through the radiative and convective zones before escaping into space from the photosphere.',
    ],
    keyFacts: [
      { label: 'Spectral Class', value: 'G2V', dataKind: 'observed' },
      { label: 'Mean Radius', value: '696,340 km', dataKind: 'observed' },
      { label: 'Photosphere Temp', value: '~5,778 K', dataKind: 'observed' },
      { label: 'Age', value: '~4.60 Gyr', dataKind: 'model-derived' },
    ],
    scientificSignificance:
      'As the only star close enough to resolve surface convection cells, magnetic sunspot cycles, and helioseismic oscillations in fine detail, the Sun serves as our primary calibration benchmark for all stellar astrophysics and exoplanet habitability models.',
    interestingDiscoveries: [
      'NASA’s Parker Solar Probe flew directly through the Sun’s Alfvén critical surface, sampling magnetic "switchbacks" that help accelerate the solar wind.',
      'Helioseismology reveals that the Sun’s equator rotates faster (~25 days) than its poles (~35 days), winding magnetic field lines into an 11-year activity cycle.',
      'The outer solar corona reaches temperatures above 1 million Kelvin—hundreds of times hotter than the visible photosphere beneath it.',
    ],
    relatedSlugs: ['earth', 'jupiter', 'trappist-1e'],
    suggestedJourneyIds: ['outer-giants'],
    relatedSimulation: {
      labId: 'stellar',
      presetId: 'sun-earth',
      label: 'Model Solar Evolution',
      description: 'Compare the Sun’s luminosity, habitable zone, and main-sequence lifetime against red dwarfs and blue giants.',
    },
    suggestedQuestions: [
      'Why is the Sun’s outer corona hotter than its visible surface?',
      'How does differential rotation drive the 11-year sunspot cycle?',
      'What will happen to the Sun when core hydrogen runs low?',
    ],
    searchKeywords: ['sol', 'star', 'fusion', 'corona', 'photosphere', 'g2v', 'yellow dwarf'],
    sourceCitation: 'NASA Solar System Exploration & Solar Dynamics Observatory (SDO)',
  },
  {
    id: 'earth',
    slug: 'earth',
    name: 'Earth',
    catalogDesignation: 'Sol III',
    category: 'Planets',
    classification: 'Oceanic Terrestrial Planet',
    region: 'Inner Solar System · 1.00 AU',
    featured: true,
    imageKey: 'earth',
    imageAlt: 'Orbital view of planet Earth showing sapphire oceans, sunlit continents, swirling clouds, and a thin cyan atmospheric limb',
    modelPreset: 'earth',
    illustrativeNote:
      'Illustrative 3D terrestrial globe with stylized cloud deck, atmospheric Rayleigh limb, and orbital Moon. Moon distance and size are compressed for viewport framing.',
    shortDescription:
      'The densest planet in the Solar System and the only known world sustaining liquid surface oceans, plate tectonics, and a biosphere.',
    overview: [
      'Orbiting near 1 astronomical unit from the Sun, Earth maintains liquid water across roughly 71% of its surface thanks to a balanced nitrogen–oxygen atmosphere and modest greenhouse warming. Beneath its crust, active silicate plate tectonics continually recycle carbon and reshape ocean basins.',
      'A convecting liquid iron–nickel outer core generates a global dipolar magnetosphere that deflects energetic solar wind particles, helping protect the atmosphere from long-term stripping.',
    ],
    keyFacts: [
      { label: 'Semi-Major Axis', value: '1.000 AU', dataKind: 'observed' },
      { label: 'Mean Radius', value: '6,371 km', dataKind: 'observed' },
      { label: 'Orbital Period', value: '365.256 days', dataKind: 'observed' },
      { label: 'Surface Gravity', value: '9.807 m/s²', dataKind: 'observed' },
    ],
    scientificSignificance:
      'Earth anchors comparative planetology and astrobiology: its atmospheric biosignatures, carbonate–silicate thermostat, and Moon-stabilized axial tilt (~23.4°) guide astronomers searching for habitable rocky exoplanets.',
    interestingDiscoveries: [
      'Earth’s large Moon likely formed from debris ejected by a giant impact early in Solar System history, helping stabilize Earth’s long-term axial obliquity.',
      'Deep-sea hydrothermal vents support chemosynthetic ecosystems independent of sunlight, expanding habitability models to icy moons like Europa and Enceladus.',
      'Satellite gravimetry and interferometry track ongoing continental drift at centimeters per year alongside subtle shifts in glacial mass balance.',
    ],
    relatedSlugs: ['mars', 'sun', 'trappist-1e'],
    suggestedJourneyIds: ['exoplanet-worlds'],
    relatedSimulation: {
      labId: 'orbital',
      presetId: 'earth',
      label: 'Simulate Earth’s Orbit',
      description: 'Adjust eccentricity and stellar mass to test how orbital mechanics govern Earth’s year and speed.',
    },
    suggestedQuestions: [
      'How does Earth’s magnetosphere shield the atmosphere from the solar wind?',
      'Why does plate tectonics matter for long-term planetary habitability?',
      'How does Earth’s axial tilt create seasonal cycles?',
    ],
    searchKeywords: ['terra', 'world', 'planet', 'habitable', 'moon', 'oceans', 'terrestrial'],
    sourceCitation: 'NASA Earth Observatory & JPL Planetary Fact Sheet',
  },
  {
    id: 'mars',
    slug: 'mars',
    name: 'Mars',
    catalogDesignation: 'Sol IV',
    category: 'Planets',
    classification: 'Arid Terrestrial Planet',
    region: 'Inner Solar System · 1.52 AU',
    featured: false,
    imageKey: 'mars',
    imageAlt: 'Spacecraft photograph of Mars revealing iron-oxide plains, Valles Marineris canyon, volcanic highlands, and polar ice cap',
    modelPreset: 'mars',
    illustrativeNote:
      'Illustrative 3D model of Mars with iron-oxide surface albedo, polar ice caps, dusty haze rim, and stylized orbits of Phobos and Deimos.',
    shortDescription:
      'A cold desert world preserving ancient river deltas, giant shield volcanoes, and clues to how rocky planets lose thick atmospheres.',
    overview: [
      'Mars is roughly half Earth’s diameter and wrapped in a tenuous carbon-dioxide atmosphere with less than 1% of Earth’s sea-level surface pressure. Iron oxide dust blankets much of its crust, giving the planet its distinctive rust-red hue.',
      'Despite its arid present, orbital imagery and surface rovers reveal dried valley networks, layered lakebed clays, and ancient shoreline sediments showing that liquid water flowed across parts of Mars billions of years ago.',
    ],
    keyFacts: [
      { label: 'Semi-Major Axis', value: '1.524 AU', dataKind: 'observed' },
      { label: 'Mean Radius', value: '3,389.5 km', dataKind: 'observed' },
      { label: 'Orbital Period', value: '686.98 days', dataKind: 'observed' },
      { label: 'Axial Tilt', value: '25.19°', dataKind: 'observed' },
    ],
    scientificSignificance:
      'Mars offers a preserved geological archive of early Solar System environments, showing how the loss of a global magnetic dynamo and solar wind erosion can transform a once-wetter world into a frozen desert.',
    interestingDiscoveries: [
      'NASA’s Perseverance rover is sampling an ancient river delta inside Jezero Crater that once drained into a standing Martian lake.',
      'The MAVEN orbiter measured solar wind stripping of atmospheric ions, explaining much of Mars’s transition from a thicker ancient atmosphere.',
      'InSight seismic readings revealed Mars’s crustal layering and confirmed a liquid iron-alloy core enriched in lighter elements.',
    ],
    relatedSlugs: ['earth', 'jupiter', 'trappist-1e'],
    suggestedJourneyIds: ['exoplanet-worlds'],
    relatedSimulation: {
      labId: 'orbital',
      presetId: 'earth',
      label: 'Compare Planetary Orbits',
      description: 'Increase semi-major axis to 1.52 AU in the Orbital Lab to observe Kepler’s Third Law on Mars.',
    },
    suggestedQuestions: [
      'What evidence shows liquid water once flowed across ancient Mars?',
      'Why did Mars lose most of its early atmosphere?',
      'How tall is Olympus Mons compared with mountains on Earth?',
    ],
    searchKeywords: ['red planet', 'jezero', 'valles marineris', 'phobos', 'deimos', 'rover'],
    sourceCitation: 'NASA Mars Exploration Program & JPL Planetary Fact Sheet',
  },
  {
    id: 'jupiter',
    slug: 'jupiter',
    name: 'Jupiter',
    catalogDesignation: 'Sol V',
    category: 'Planets',
    classification: 'Gas Giant Planet',
    region: 'Outer Solar System · 5.20 AU',
    featured: true,
    imageKey: 'jupiter',
    imageAlt: 'Juno spacecraft view of Jupiter displaying swirling equatorial cloud belts, eddies, and the terracotta Great Red Spot',
    modelPreset: 'jupiter',
    illustrativeNote:
      'Illustrative 3D oblate gas giant with banded zonal jets, Great Red Spot storm oval, gossamer ring, and Galilean moons at compressed orbital radii.',
    shortDescription:
      'The Solar System’s most massive planet, sculpted by counter-flowing jet streams, an immense magnetosphere, and metallic hydrogen depths.',
    overview: [
      'More than twice as massive as all other Solar System planets combined, Jupiter is composed predominantly of hydrogen and helium. Its rapid ~9.9-hour rotation flattens the planet at its poles and drives alternating east–west cloud belts and long-lived anticyclonic storms such as the Great Red Spot.',
      'Deep beneath the ammonia and water cloud decks, crushing pressures compress hydrogen into an electrically conducting liquid metallic state that powers the strongest planetary magnetic field in the Solar System.',
    ],
    keyFacts: [
      { label: 'Semi-Major Axis', value: '5.204 AU', dataKind: 'observed' },
      { label: 'Equatorial Radius', value: '71,492 km', dataKind: 'observed' },
      { label: 'Rotation Period', value: '9.93 hours', dataKind: 'observed' },
      { label: 'Orbital Period', value: '11.86 years', dataKind: 'observed' },
    ],
    scientificSignificance:
      'Jupiter’s early migration and gravitational resonances shaped the architecture of the asteroid belt and inner planets, while its Galilean moons demonstrate tidal heating as a major energy source far beyond the classical habitable zone.',
    interestingDiscoveries: [
      'NASA’s Juno mission found that Jupiter’s core is not a sharp compact rock sphere, but a broad "dilute" core blended with metallic hydrogen.',
      'Juno infrared mapping uncovered geometric clusters of persistent polar cyclones encircling both the north and south poles.',
      'Gravitational resonances among Io, Europa, and Ganymede pump internal tidal heat—fueling Io’s volcanism and Europa’s subsurface ocean.',
    ],
    relatedSlugs: ['saturn', 'europa', 'sun'],
    suggestedJourneyIds: ['outer-giants'],
    relatedSimulation: {
      labId: 'orbital',
      presetId: 'jupiter',
      label: 'Simulate Outer-Giant Orbit',
      description: 'Inspect Jupiter’s slower 13 km/s orbital speed and 11.86-year Keplerian period at 5.2 AU.',
    },
    suggestedQuestions: [
      'How does liquid metallic hydrogen generate Jupiter’s huge magnetic field?',
      'What keeps the Great Red Spot rotating for centuries?',
      'How did Juno discover Jupiter’s dilute core?',
    ],
    searchKeywords: ['gas giant', 'great red spot', 'juno', 'galilean', 'io', 'europa', 'ganymede'],
    sourceCitation: 'NASA Juno Mission & JPL Planetary Fact Sheet',
  },
  {
    id: 'saturn',
    slug: 'saturn',
    name: 'Saturn',
    catalogDesignation: 'Sol VI',
    category: 'Planets',
    classification: 'Ringed Gas Giant Planet',
    region: 'Outer Solar System · 9.58 AU',
    featured: true,
    heroShowcase: true,
    imageKey: 'saturn',
    imageAlt: 'Ringed gas giant Saturn illuminated in deep space with crisp ice rings and orbital moons',
    modelPreset: 'saturn',
    illustrativeNote:
      'Illustrative 3D oblate Saturn tilted at 26.7° with main A/B/C rings, Cassini Division gap, and stylized Enceladus and Titan orbits.',
    shortDescription:
      'A fast-spinning ringed gas giant whose vast water-ice ring system behaves like a miniature astrophysical accretion disk.',
    overview: [
      'Saturn is the second-largest planet in the Solar System and the only planet whose mean bulk density (~0.687 g/cm³) is lower than liquid water. Its muted golden atmosphere hosts supersonic equatorial winds and a remarkable six-sided jet stream encircling the north pole.',
      'Spanning over 280,000 km across yet often less than tens of meters thick, Saturn’s main rings consist of more than 95% pure water-ice particles ranging from dust grains to house-sized boulders sculpted by shepherd moons and orbital resonances.',
    ],
    keyFacts: [
      { label: 'Semi-Major Axis', value: '9.582 AU', dataKind: 'observed' },
      { label: 'Equatorial Radius', value: '60,268 km', dataKind: 'observed' },
      { label: 'Axial Tilt', value: '26.73°', dataKind: 'observed' },
      { label: 'Orbital Period', value: '29.45 years', dataKind: 'observed' },
    ],
    scientificSignificance:
      'Saturn’s rings provide a nearby natural laboratory for studying disk dynamics, density waves, and gap-clearing physics that also govern protoplanetary disks and spiral galaxies.',
    interestingDiscoveries: [
      'Cassini’s Grand Finale gravity measurements revealed that Saturn’s rings have relatively low total mass, suggesting they may be geologically young (100–400 million years old).',
      'Saturn’s north pole hosts a persistent hexagonal Rossby wave jet stream spanning roughly 29,000 km across.',
      'Cassini confirmed that water-ice plumes erupting from the moon Enceladus continuously replenish Saturn’s diffuse outer E ring.',
    ],
    relatedSlugs: ['enceladus', 'jupiter', 'europa'],
    suggestedJourneyIds: ['outer-giants'],
    relatedSimulation: {
      labId: 'orbital',
      presetId: 'jupiter',
      label: 'Explore Keplerian Disk Orbits',
      description: 'Compare inner vs. outer orbital speeds to see why Saturn’s inner ring particles orbit much faster than outer ones.',
    },
    suggestedQuestions: [
      'Why are Saturn’s rings razor-thin compared with their huge width?',
      'What created the Cassini Division gap inside Saturn’s rings?',
      'How did Cassini estimate the age of Saturn’s rings?',
    ],
    searchKeywords: ['rings', 'cassini', 'titan', 'enceladus', 'hexagon', 'gas giant'],
    sourceCitation: 'NASA/ESA/ASI Cassini–Huygens Mission & JPL Fact Sheet',
  },
  {
    id: 'enceladus',
    slug: 'enceladus',
    name: 'Enceladus',
    catalogDesignation: 'Saturn II',
    category: 'Moons',
    classification: 'Cryovolcanic Ocean Moon',
    region: 'Saturnian System · E Ring',
    featured: false,
    imageKey: 'enceladus',
    imageAlt: 'Icy ocean moon with fractured water-ice crust and sunlit cryovolcanic plumes venting into space',
    modelPreset: 'enceladus',
    illustrativeNote:
      'Illustrative 3D icy moon highlighting bright water-ice albedo, south-polar "tiger stripe" fractures, and venting cryovolcanic plume jets.',
    shortDescription:
      'A tiny, highly reflective Saturnian moon venting plumes of salty ocean water and organic molecules from its south-polar fractures.',
    overview: [
      'Although only about 504 km in diameter, Enceladus reflects nearly all the sunlight that strikes its fresh water-ice crust, making it one of the brightest bodies in the Solar System.',
      'Tidal flexing driven by an orbital resonance with the moon Dione heats Enceladus’s rocky interior, sustaining a global liquid water ocean beneath its icy shell. Pressurized fissures near the south pole—known as "tiger stripes"—vent water vapor and ice grains directly into space.',
    ],
    keyFacts: [
      { label: 'Mean Diameter', value: '504 km', dataKind: 'observed' },
      { label: 'Orbital Period', value: '1.370 days', dataKind: 'observed' },
      { label: 'Parent Planet', value: 'Saturn', dataKind: 'observed' },
      { label: 'Subsurface Ocean', value: 'Global liquid layer', dataKind: 'model-derived' },
    ],
    scientificSignificance:
      'Because Enceladus vents samples of its subsurface ocean directly into space, spacecraft can analyze its ocean chemistry without drilling through kilometers of ice—making it a premier astrobiology target.',
    interestingDiscoveries: [
      'Cassini flew directly through the south-polar plumes, detecting water vapor, salts, molecular hydrogen (H₂), and complex organic molecules.',
      'The presence of molecular hydrogen and tiny silica nanoparticles points to ongoing alkaline hydrothermal reactions on Enceladus’s seafloor.',
      'Reanalysis of Cassini Cosmic Dust Analyzer data identified dissolved phosphorus—a crucial chemical building block for Earth-like biochemistry.',
    ],
    relatedSlugs: ['europa', 'saturn', 'jupiter'],
    suggestedJourneyIds: ['outer-giants'],
    suggestedQuestions: [
      'Why does molecular hydrogen in Enceladus’s plumes excite astrobiologists?',
      'How does tidal resonance with Dione keep Enceladus’s ocean liquid?',
      'How does Enceladus supply Saturn’s E ring?',
    ],
    searchKeywords: ['moon', 'ocean world', 'plumes', 'tiger stripes', 'cassini', 'saturn', 'cryovolcanism'],
    sourceCitation: 'NASA Cassini Mission & Nature / Science Plume Analyses',
  },
  {
    id: 'europa',
    slug: 'europa',
    name: 'Europa',
    catalogDesignation: 'Jupiter II',
    category: 'Moons',
    classification: 'Subsurface Ocean Icy Moon',
    region: 'Jovian System · Galilean Moons',
    featured: false,
    imageKey: 'europa',
    imageAlt: 'Fractured icy crust of a Galilean ocean moon crisscrossed by tectonic ridges and reddish mineral lineae',
    modelPreset: 'europa',
    illustrativeNote:
      'Illustrative 3D model of Europa showing its bright water-ice shell, reddish-brown mineral-stained lineae, and tidal interaction cues.',
    shortDescription:
      'A smooth, fractured Galilean moon concealing a salty global ocean containing roughly twice the liquid water of all Earth’s oceans.',
    overview: [
      'Slightly smaller than Earth’s Moon, Europa is encased in an ice shell crisscrossed by long reddish-brown fractures (lineae) and remarkably few impact craters—indicating a geologically young, active surface.',
      'Induced magnetic field measurements from the Galileo spacecraft revealed an electrically conducting salty ocean beneath the ice, resting directly on a rocky silicate seafloor warmed by tidal dissipation from Jupiter.',
    ],
    keyFacts: [
      { label: 'Mean Radius', value: '1,560.8 km', dataKind: 'observed' },
      { label: 'Orbital Period', value: '3.551 days', dataKind: 'observed' },
      { label: 'Estimated Ice Shell', value: '~15–25 km', dataKind: 'model-derived' },
      { label: 'Estimated Ocean Depth', value: '~60–150 km', dataKind: 'model-derived' },
    ],
    scientificSignificance:
      'Europa combines three classic ingredients for habitability—liquid water, chemical nutrients, and tidal geothermal energy—showing that habitable zones can exist far outside a star’s warm inner region.',
    interestingDiscoveries: [
      'Galileo magnetometer observations detected an induced magnetic field varying with Jupiter’s rotation, the strongest direct signature of a global salty ocean.',
      'James Webb Space Telescope spectra mapped carbon dioxide concentrated in Tara Regio’s young chaos terrain, suggesting carbon originates inside the internal ocean.',
      'NASA’s Europa Clipper mission is en route to perform dozens of close flybys to map ice-shell thickness, ocean salinity, and surface chemistry.',
    ],
    relatedSlugs: ['jupiter', 'enceladus', 'saturn'],
    suggestedJourneyIds: ['outer-giants'],
    suggestedQuestions: [
      'How did Galileo prove Europa has a salty subsurface ocean?',
      'What will NASA’s Europa Clipper measure during its flybys?',
      'Why does Europa have so few impact craters compared with Callisto?',
    ],
    searchKeywords: ['galilean', 'moon', 'ocean', 'europa clipper', 'jupiter', 'ice shell', 'lineae'],
    sourceCitation: 'NASA Europa Clipper Mission & Galileo Magnetometry Data',
  },
  {
    id: 'orion-nebula',
    slug: 'orion-nebula',
    name: 'Orion Nebula',
    catalogDesignation: 'M42 · NGC 1976',
    category: 'Nebulae',
    classification: 'Diffuse H II Emission & Star-Forming Nebula',
    region: 'Orion Molecular Cloud Complex',
    featured: true,
    imageKey: 'orion-nebula',
    imageAlt: 'Deep-space photograph of the Orion Nebula showing glowing violet and amber ionized gas clouds surrounding bright newborn stars',
    modelPreset: 'orion-nebula',
    illustrativeNote:
      'Illustrative 3D volumetric star-forming cloud depicting the luminous Trapezium Cluster embedded inside layered ionized H II gas filaments.',
    shortDescription:
      'The nearest massive stellar nursery to Earth, where ultraviolet radiation from newborn O-type stars sculpts glowing clouds of gas and protoplanetary disks.',
    overview: [
      'Visible to the unaided eye as the fuzzy middle "star" in Orion’s sword, the Orion Nebula (Messier 42) is a blistering cavern carved into a vast molecular cloud roughly 1,344 light-years away.',
      'At its heart shines the Trapezium Cluster—a tight quartet of scorching massive young stars whose intense ultraviolet light ionizes surrounding hydrogen, oxygen, and sulfur gas while illuminating hundreds of dusty planetary nurseries.',
    ],
    keyFacts: [
      { label: 'Distance', value: '~1,344 ly', dataKind: 'observed' },
      { label: 'Physical Diameter', value: '~24 light-years', dataKind: 'model-derived' },
      { label: 'Central Engine', value: 'Trapezium Cluster', dataKind: 'observed' },
      { label: 'Young Star Count', value: '>700–2,000 stars', dataKind: 'observed' },
    ],
    scientificSignificance:
      'Because it lies relatively close and is unobscured along our line of sight, M42 provides astronomy’s sharpest real-time view of massive star formation, photoevaporation, and young planetary disk birth.',
    interestingDiscoveries: [
      'Hubble resolved dozens of "proplyds" (externally illuminated protoplanetary disks) around newborn stars, confirming that planet-forming disks are common.',
      'JWST infrared observations penetrated dense dust curtains to reveal the Orion Bar ionization front and dozens of free-floating planetary-mass objects.',
      'Intense stellar winds from Theta¹ Orionis C carve a blister-like cavity that will eventually disperse the surrounding star-forming gas.',
    ],
    relatedSlugs: ['crab-nebula', 'sun', 'andromeda-galaxy'],
    suggestedJourneyIds: ['exoplanet-worlds'],
    relatedSimulation: {
      labId: 'stellar',
      presetId: 'rigel-progenitor',
      label: 'Explore Massive Star Birth',
      description: 'Model high-mass O- and B-type stars like those ionizing the Trapezium core of the Orion Nebula.',
    },
    suggestedQuestions: [
      'What are proplyds and what do they teach us about planet formation?',
      'Why does the Orion Nebula glow in distinct pinks, blues, and teals?',
      'How do infrared telescopes like JWST peer through Orion’s dust?',
    ],
    searchKeywords: ['m42', 'ngc 1976', 'trapezium', 'proplyds', 'star formation', 'nebula', 'nursery'],
    sourceCitation: 'NASA/ESA Hubble Space Telescope & JWST PDRs4All Observations',
  },
  {
    id: 'crab-nebula',
    slug: 'crab-nebula',
    name: 'Crab Nebula',
    catalogDesignation: 'M1 · NGC 1952',
    category: 'Nebulae',
    classification: 'Pulsar Wind Supernova Remnant',
    region: 'Constellation Taurus · ~6,500 ly',
    featured: false,
    imageKey: 'crab-nebula',
    imageAlt: 'Web of glowing filaments in the Crab Nebula surrounding a luminous central pulsar wind cavity',
    modelPreset: 'crab-pulsar',
    illustrativeNote:
      'Illustrative 3D pulsar-wind nebula displaying expanding supernova filaments, magnetized equatorial wind torus, and twin rotating pulsar beams.',
    shortDescription:
      'An expanding web of heavy-element filaments powered from within by a city-sized neutron star spinning 30 times every second.',
    overview: [
      'In 1054 CE, astronomers across East Asia and beyond recorded a bright "guest star" visible even in daylight. Nearly a millennium later, that core-collapse supernova survives as the Crab Nebula—an expanding shell of ejected gas racing outward at roughly 1,500 km/s.',
      'Embedded near its center sits the Crab Pulsar (PSR B0531+21), an ultra-dense magnetized neutron star whose rapid rotation accelerates electrons to near light speed, lighting the nebula’s interior with eerie blue synchrotron radiation.',
    ],
    keyFacts: [
      { label: 'Distance', value: '~6,500 ly', dataKind: 'observed' },
      { label: 'Supernova Observed', value: '1054 CE (SN 1054)', dataKind: 'observed' },
      { label: 'Pulsar Spin Rate', value: '~30.2 Hz (33 ms)', dataKind: 'observed' },
      { label: 'Expansion Speed', value: '~1,500 km/s', dataKind: 'observed' },
    ],
    scientificSignificance:
      'The Crab Nebula connects historical astronomy directly to extreme relativistic astrophysics, showing how core-collapse supernovae seed galaxies with heavy elements while forging magnetized neutron stars.',
    interestingDiscoveries: [
      'Chandra X-ray time-lapses revealed shimmering wisps and polar jets rippling outward from the pulsar’s equatorial termination shock at half the speed of light.',
      'The Crab Pulsar gradually slows down by fractions of a millisecond per year as rotational energy converts into electromagnetic wind powering the nebula.',
      'JWST infrared imaging separated warm dust grains from the ghostly synchrotron glow, helping constrain the mass of the original exploding star.',
    ],
    relatedSlugs: ['orion-nebula', 'sagittarius-a', 'm87-star'],
    suggestedJourneyIds: ['event-horizon'],
    relatedSimulation: {
      labId: 'stellar',
      presetId: 'rigel-progenitor',
      label: 'Trace Supernova Progenitors',
      description: 'Increase stellar mass above 8 solar masses in the Stellar Lab to see which stars end as neutron stars and supernovae.',
    },
    suggestedQuestions: [
      'How does a neutron star power the glow of the entire Crab Nebula?',
      'Why do pulsars appear to blink like cosmic lighthouses?',
      'What heavy elements are forged and dispersed in a core-collapse supernova?',
    ],
    searchKeywords: ['m1', 'sn 1054', 'pulsar', 'neutron star', 'supernova', 'remnant', 'synchrotron'],
    sourceCitation: 'NASA Chandra X-ray Observatory, Hubble & JWST',
  },
  {
    id: 'andromeda-galaxy',
    slug: 'andromeda-galaxy',
    name: 'Andromeda Galaxy',
    catalogDesignation: 'M31 · NGC 224',
    category: 'Galaxies',
    classification: 'SA(s)b Grand-Design Spiral Galaxy',
    region: 'Local Group · ~2.54 Million ly',
    featured: true,
    heroShowcase: true,
    imageKey: 'andromeda-galaxy',
    imageAlt: 'High-contrast telescopic view of the Andromeda Galaxy with luminous golden core, sweeping spiral arms, and dark dust lanes',
    modelPreset: 'andromeda-galaxy',
    illustrativeNote:
      'Illustrative 3D logarithmic spiral disk with warm central bulge, outer blue star-forming arms, and inclined galactic plane.',
    shortDescription:
      'The largest spiral galaxy in the Local Group, home to roughly one trillion stars and gravitationally bound on a slow approach toward the Milky Way.',
    overview: [
      'At roughly 2.54 million light-years away, the Andromeda Galaxy (M31) is the most distant object routinely visible to the naked eye under dark skies. Stretching more than 150,000 light-years across, its luminous disk and ancient stellar halo outweigh or rival our own Milky Way.',
      'High-resolution surveys show a bright golden central bulge harboring a supermassive black hole, framed by dusty rings and sweeping blue spiral arms peppered with young star clusters and satellite dwarf galaxies.',
    ],
    keyFacts: [
      { label: 'Distance', value: '~2.54 Mly', dataKind: 'observed' },
      { label: 'Estimated Stars', value: '~1 trillion', dataKind: 'model-derived' },
      { label: 'Radial Velocity', value: '-110 km/s (approaching)', dataKind: 'observed' },
      { label: 'Central Black Hole', value: '~1–2 × 10⁸ M☉', dataKind: 'model-derived' },
    ],
    scientificSignificance:
      'In the 1920s, Edwin Hubble measured Cepheid variable stars in Andromeda, proving it lay far outside the Milky Way and forever expanding humanity’s picture of an extragalactic universe.',
    interestingDiscoveries: [
      'Hubble’s PHAT survey resolved over 100 million individual stars across Andromeda’s disk, revealing a surprisingly turbulent past merger roughly 2 billion years ago.',
      'Ultraviolet and radio measurements show Andromeda’s vast tenuous gas halo extends over a million light-years—already brushing the outer halo of the Milky Way.',
      'Proper-motion measurements indicate Andromeda and the Milky Way will begin a slow gravitational merger in roughly 4.5 billion years, though individual stars will almost never collide.',
    ],
    relatedSlugs: ['sagittarius-a', 'm87-star', 'orion-nebula'],
    suggestedJourneyIds: ['event-horizon'],
    suggestedQuestions: [
      'Why will individual stars rarely collide when Andromeda merges with the Milky Way?',
      'How did Edwin Hubble measure the distance to Andromeda using Cepheid variables?',
      'How does Andromeda compare in size and mass to our Milky Way?',
    ],
    searchKeywords: ['m31', 'ngc 224', 'spiral', 'galaxy', 'local group', 'milky way', 'merger'],
    sourceCitation: 'NASA/ESA Hubble PHAT Survey & Local Group Astrometry',
  },
  {
    id: 'sagittarius-a',
    slug: 'sagittarius-a',
    name: 'Sagittarius A*',
    catalogDesignation: 'Sgr A* · Galactic Center',
    category: 'Black Holes',
    classification: 'Supermassive Black Hole',
    region: 'Milky Way Core · ~26,670 ly',
    featured: true,
    heroShowcase: true,
    imageKey: 'sagittarius-a',
    imageAlt: 'Glowing amber relativistic accretion ring surrounding the dark central shadow of Sagittarius A*',
    modelPreset: 'sagittarius-a',
    illustrativeNote:
      'Illustrative 3D relativistic black hole model showing the dark shadow, lensed photon ring, swirling amber accretion disk, and S-star orbit trace.',
    shortDescription:
      'The 4.3-million-solar-mass supermassive black hole anchoring the center of our Milky Way galaxy, revealed by orbiting S-stars and Event Horizon Telescope imaging.',
    overview: [
      'Hidden behind thick clouds of interstellar dust in the direction of the constellation Sagittarius, Sagittarius A* (Sgr A*) is a compact radio source marking the Milky Way’s central supermassive black hole.',
      'Decades of near-infrared adaptive optics tracking stars like S2 whipping around an invisible focal point—followed by the 2022 Event Horizon Telescope direct ring image—confirmed a mass of approximately 4.3 million Suns packed inside a region smaller than Mercury’s orbit.',
    ],
    keyFacts: [
      { label: 'Estimated Mass', value: '~4.30 × 10⁶ M☉', dataKind: 'observed' },
      { label: 'Distance', value: '~26,670 ly', dataKind: 'observed' },
      { label: 'Schwarzschild Radius', value: '~12.7 × 10⁶ km', dataKind: 'model-derived' },
      { label: 'EHT Ring Diameter', value: '~51.8 µas', dataKind: 'observed' },
    ],
    scientificSignificance:
      'Sagittarius A* is the closest supermassive black hole to Earth, providing a unique laboratory for testing Einstein’s General Relativity in strong gravitational fields through both star orbits and horizon-scale interferometry.',
    interestingDiscoveries: [
      'The star S2 passes within ~120 AU of Sgr A* at nearly 2.5% the speed of light, exhibiting both gravitational redshift and Schwarzschild orbital precession exactly as predicted by General Relativity.',
      'In May 2022, the Event Horizon Telescope published the first direct horizon-scale image of Sgr A*, displaying a glowing gas ring circling a dark central shadow.',
      'Despite its enormous mass, Sgr A* is remarkably quiet compared with active quasars, accreting only tiny wisps of gas from nearby stellar winds.',
    ],
    relatedSlugs: ['m87-star', 'andromeda-galaxy', 'crab-nebula'],
    suggestedJourneyIds: ['event-horizon'],
    relatedSimulation: {
      labId: 'relativity',
      presetId: 'sgr-a',
      label: 'Explore Event Horizon Physics',
      description: 'Compute Sagittarius A*’s Schwarzschild radius, gravitational time dilation, and photon sphere in the Relativity Lab.',
    },
    suggestedQuestions: [
      'How did astronomers measure Sagittarius A*’s mass using the star S2?',
      'Why was Sagittarius A* harder for the EHT to image than M87*?',
      'What happens to time as a clock approaches Sagittarius A*’s event horizon?',
    ],
    searchKeywords: ['sgr a', 'black hole', 'milky way', 'eht', 'event horizon', 's2', 'relativity'],
    sourceCitation: 'Event Horizon Telescope Collaboration (2022) & GRAVITY Collaboration',
  },
  {
    id: 'm87-star',
    slug: 'm87-star',
    name: 'M87*',
    catalogDesignation: 'Messier 87* · Virgo A',
    category: 'Black Holes',
    classification: 'Ultramassive Active Galactic Black Hole',
    region: 'Virgo Cluster · ~53.5 Million ly',
    featured: true,
    heroShowcase: true,
    imageKey: 'm87-star',
    imageAlt: 'Glowing accretion ring of M87* launching a piercing electric-blue relativistic plasma jet across deep space',
    modelPreset: 'm87-star',
    illustrativeNote:
      'Illustrative 3D active galactic nucleus depicting M87*’s dark horizon shadow, lensed emission ring, and bipolar relativistic plasma jets.',
    shortDescription:
      'A 6.5-billion-solar-mass black hole in the elliptical galaxy Messier 87—the first black hole ever directly imaged and engine of a 5,000-light-year plasma jet.',
    overview: [
      'Residing in the core of the giant elliptical galaxy Messier 87 in the Virgo Cluster, M87* is more than 1,500 times more massive than Sagittarius A*. Its event horizon spans wider than the entire orbit of Pluto.',
      'Twisted magnetic fields anchored near its spinning horizon extract rotational energy to launch a collimated relativistic jet of plasma stretching roughly 5,000 light-years across its host galaxy.',
    ],
    keyFacts: [
      { label: 'Estimated Mass', value: '~6.5 × 10⁹ M☉', dataKind: 'observed' },
      { label: 'Distance', value: '~53.5 Mly', dataKind: 'observed' },
      { label: 'Schwarzschild Radius', value: '~128 AU', dataKind: 'model-derived' },
      { label: 'Relativistic Jet', value: '~5,000 light-years', dataKind: 'observed' },
    ],
    scientificSignificance:
      'M87* delivered humanity’s first direct horizon-scale image of a black hole shadow in 2019 and demonstrates how spinning supermassive black holes shape entire galaxies through relativistic jet feedback.',
    interestingDiscoveries: [
      'The Event Horizon Telescope linked radio dishes across Earth into a planet-sized virtual interferometer to capture M87*’s asymmetric glowing ring in April 2019.',
      'Polarized light maps from the EHT traced spiraling magnetic field lines right at the edge of the black hole, supporting the Blandford–Znajek jet-launching mechanism.',
      'Follow-up observations confirmed the ring’s size remained stable across years while the brightest emission knot shifted subtly as turbulent magnetized plasma orbited.',
    ],
    relatedSlugs: ['sagittarius-a', 'andromeda-galaxy', 'crab-nebula'],
    suggestedJourneyIds: ['event-horizon'],
    relatedSimulation: {
      labId: 'relativity',
      presetId: 'm87-star',
      label: 'Simulate M87* Spacetime',
      description: 'Inspect why M87* has gentle horizon tidal forces compared with stellar-mass black holes.',
    },
    suggestedQuestions: [
      'How does M87* launch a plasma jet thousands of light-years long?',
      'Why are tidal forces at M87*’s event horizon gentler than at a small black hole?',
      'Why is one side of the M87* accretion ring brighter in the EHT image?',
    ],
    searchKeywords: ['messier 87', 'black hole', 'jet', 'eht', 'virgo', 'quasar', 'agn'],
    sourceCitation: 'Event Horizon Telescope Collaboration (2019, 2021) & NASA Hubble',
  },
  {
    id: 'trappist-1e',
    slug: 'trappist-1e',
    name: 'TRAPPIST-1e',
    catalogDesignation: 'TRAPPIST-1 e',
    category: 'Exoplanets',
    classification: 'Temperate Rocky Exoplanet',
    region: 'Constellation Aquarius · ~40.7 ly',
    featured: true,
    imageKey: 'trappist-1e',
    imageAlt: 'Rocky temperate exoplanet silhouetted against a glowing ultra-cool red dwarf star with sibling worlds along the orbital plane',
    modelPreset: 'trappist-1e',
    illustrativeNote:
      'Illustrative 3D exoplanet system showing tidally locked TRAPPIST-1e orbiting close to its ultra-cool red dwarf host star alongside a sibling planet.',
    shortDescription:
      'An Earth-sized rocky world orbiting inside the temperate zone of an ultra-cool red dwarf star, locked in an intricate chain of seven sibling planets.',
    overview: [
      'Fourth outward among seven Earth-sized planets tightly packed around the Jupiter-sized M8V red dwarf TRAPPIST-1, planet e receives roughly 66% of the stellar flux Earth receives from the Sun—placing it squarely inside the system’s conservative habitable zone.',
      'Its measured density indicates a rocky iron-rich interior comparable to Earth’s, though its 6.1-day orbit almost certainly locks one hemisphere in permanent daylight and the other in eternal night.',
    ],
    keyFacts: [
      { label: 'Distance', value: '~40.7 light-years', dataKind: 'observed' },
      { label: 'Radius', value: '0.920 R⊕', dataKind: 'observed' },
      { label: 'Mass', value: '0.692 M⊕', dataKind: 'observed' },
      { label: 'Orbital Period', value: '6.101 days', dataKind: 'observed' },
    ],
    scientificSignificance:
      'Because red dwarfs represent roughly 75% of stars in the Milky Way, determining whether TRAPPIST-1e can retain an atmosphere against stellar flares is one of the defining questions of modern exoplanet science.',
    interestingDiscoveries: [
      'All seven TRAPPIST-1 planets are locked in the longest known chain of orbital Laplace resonances, allowing astronomers to measure their masses via Transit Timing Variations.',
      'Standing on TRAPPIST-1e’s surface, neighboring planets like TRAPPIST-1d and 1f would periodically pass across the sky appearing larger than Earth’s full Moon.',
      'JWST transmission spectroscopy campaigns are actively observing TRAPPIST-1e transits to test whether it holds a secondary atmosphere.',
    ],
    relatedSlugs: ['earth', 'mars', 'sun'],
    suggestedJourneyIds: ['exoplanet-worlds'],
    relatedSimulation: {
      labId: 'stellar',
      presetId: 'trappist-1-star',
      label: 'Model Red Dwarf Habitable Zone',
      description: 'See why TRAPPIST-1’s faint luminosity pulls its temperate zone inward to a few percent of 1 AU.',
    },
    suggestedQuestions: [
      'How do Transit Timing Variations measure exoplanet masses?',
      'Could a tidally locked planet like TRAPPIST-1e have liquid water?',
      'Why are red dwarf flares a challenge for exoplanet atmospheres?',
    ],
    searchKeywords: ['exoplanet', 'red dwarf', 'habitable zone', 'jwst', 'transit', 'trappist'],
    sourceCitation: 'NASA Exoplanet Archive (Agol et al. 2021) & JWST Programs',
  },
];

/**
 * Extended dossier entries accessible via slug routes (e.g. Overview links)
 * while keeping the primary catalog grid focused on individual celestial bodies.
 */
export const EXTENDED_DOSSIER_OBJECTS: readonly ExplorerObject[] = [
  {
    id: 'solar-system',
    slug: 'solar-system',
    name: 'The Solar System',
    catalogDesignation: 'Sol Planetary System',
    category: 'Planets',
    classification: 'Multi-Planet Gravitationally Bound System',
    region: 'Orion–Cygnus Arm · Milky Way',
    featured: true,
    heroShowcase: true,
    imageKey: 'solar-system',
    imageAlt: 'Outer gas giant worlds and orbital planes of the Solar System in deep space',
    modelPreset: 'solar-system',
    illustrativeNote:
      'Illustrative 3D Solar System orrery. Planetary sizes and orbital distances are logarithmically compressed so inner rocky worlds and outer giants remain visible together.',
    shortDescription:
      'Our home planetary system: a central G2V star orbited by four rocky inner planets, four outer giant worlds, diverse moons, and icy belt reservoirs.',
    overview: [
      'Formed approximately 4.6 billion years ago from the gravitational collapse of a rotating molecular cloud, the Solar System organizes into a compact rocky inner architecture (Mercury through Mars) separated by the frost line from massive outer gas and ice giants (Jupiter through Neptune).',
      'Beyond Neptune stretch the Kuiper Belt and scattered disk of primordial icy bodies, all enclosed inside the Sun’s heliosphere as it orbits the Milky Way center once roughly every 230 million years.',
    ],
    keyFacts: [
      { label: 'Age', value: '~4.60 Gyr', dataKind: 'model-derived' },
      { label: 'Major Planets', value: '8 confirmed', dataKind: 'observed' },
      { label: 'Neptune Orbit', value: '30.07 AU', dataKind: 'observed' },
      { label: 'Host Star Mass Share', value: '99.86%', dataKind: 'observed' },
    ],
    scientificSignificance:
      'Direct spacecraft exploration across the Solar System provides ground truth for planetary formation, ring dynamics, magnetospheres, and ocean-world habitability throughout the galaxy.',
    interestingDiscoveries: [
      'Voyager 1 and Voyager 2 crossed the heliopause more than 120 AU from the Sun, directly sampling the local interstellar medium.',
      'The frost line—where water ice condensed in the protoplanetary disk—explains why outer planetary cores grew rapidly enough to capture huge hydrogen envelopes.',
      'Dozens of outer moons such as Europa, Enceladus, and Titan reveal diverse liquid environments far beyond the classical solar habitable zone.',
    ],
    relatedSlugs: ['sun', 'earth', 'saturn'],
    suggestedJourneyIds: ['outer-giants', 'exoplanet-worlds'],
    relatedSimulation: {
      labId: 'orbital',
      presetId: 'earth',
      label: 'Run Keplerian Orbital Lab',
      description: 'Explore orbital periods, velocities, and eccentricities across inner and outer Solar System distances.',
    },
    suggestedQuestions: [
      'Why are rocky planets close to the Sun while gas giants orbit farther out?',
      'What defines the boundary between the heliosphere and interstellar space?',
      'How does our Solar System compare with compact exoplanet systems like TRAPPIST-1?',
    ],
    searchKeywords: ['solar system', 'orrery', 'planets', 'frost line', 'heliosphere', 'kuiper'],
    sourceCitation: 'NASA Solar System Exploration & JPL Horizons',
  },
];

const SLUG_ALIASES: Record<string, string> = {
  'sgr-a': 'sagittarius-a',
  'sgr-a-star': 'sagittarius-a',
  'sagittarius-a-star': 'sagittarius-a',
  'star-s2': 'sagittarius-a',
  m87: 'm87-star',
  andromeda: 'andromeda-galaxy',
  orion: 'orion-nebula',
  'saturn-detail': 'saturn',
  'cassini-probe': 'saturn',
  'trappist-1': 'trappist-1e',
  'trappist-1-host': 'trappist-1e',
  'crab-pulsar': 'crab-nebula',
};

export const ALL_DOSSIER_OBJECTS: readonly ExplorerObject[] = [
  ...EXPLORER_OBJECTS,
  ...EXTENDED_DOSSIER_OBJECTS,
];

export const HERO_SHOWCASE_PRESETS: readonly {
  slug: string;
  label: string;
  subtitle: string;
  preset: ExplorerModelPreset;
  illustrativeLabel: string;
}[] = [
  {
    slug: 'solar-system',
    label: 'Solar System',
    subtitle: 'Illustrative Multi-Planet Orrery · 8 Worlds',
    preset: 'solar-system',
    illustrativeLabel: 'Illustrative 3D orrery — distances & sizes compressed for clarity',
  },
  {
    slug: 'saturn',
    label: 'Saturn',
    subtitle: 'Sol VI · Ringed Gas Giant',
    preset: 'saturn',
    illustrativeLabel: 'Illustrative 3D model — rings & moons scaled for inspection',
  },
  {
    slug: 'sagittarius-a',
    label: 'Sagittarius A*',
    subtitle: 'Milky Way Core · Supermassive Black Hole',
    preset: 'sagittarius-a',
    illustrativeLabel: 'Illustrative 3D relativistic visualization',
  },
  {
    slug: 'andromeda-galaxy',
    label: 'Andromeda Galaxy',
    subtitle: 'M31 · Local Group Spiral Galaxy',
    preset: 'andromeda-galaxy',
    illustrativeLabel: 'Illustrative 3D galactic structure',
  },
  {
    slug: 'orion-nebula',
    label: 'Orion Nebula',
    subtitle: 'M42 · Massive Star-Forming Region',
    preset: 'orion-nebula',
    illustrativeLabel: 'Illustrative 3D volumetric nebula',
  },
];

export const QUICK_SEARCH_SUGGESTIONS: readonly string[] = [
  'Black Holes',
  'Saturn',
  'Orion Nebula',
  'Ocean Moons',
  'Andromeda',
  'TRAPPIST-1e',
];

export function getExplorerObjectBySlug(slug: string): ExplorerObject | undefined {
  const normalized = slug.trim().toLowerCase();
  const canonical = SLUG_ALIASES[normalized] ?? normalized;
  return ALL_DOSSIER_OBJECTS.find(
    (obj) => obj.slug === canonical || obj.id === canonical
  );
}

export function filterExplorerObjects(
  objects: readonly ExplorerObject[],
  options: {
    query?: string;
    category?: ExplorerCategory | 'All';
  }
): ExplorerObject[] {
  const query = (options.query ?? '').trim().toLowerCase();
  const category = options.category ?? 'All';

  return objects.filter((obj) => {
    if (category !== 'All' && obj.category !== category) {
      return false;
    }
    if (!query) return true;
    const haystack = [
      obj.name,
      obj.catalogDesignation,
      obj.category,
      obj.classification,
      obj.region,
      obj.shortDescription,
      ...obj.searchKeywords,
    ]
      .join(' ')
      .toLowerCase();

    return query
      .split(/\s+/)
      .filter(Boolean)
      .every((token) => haystack.includes(token));
  });
}

export function getExplorerSuggestions(
  query: string,
  limit = 5
): ExplorerObject[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return EXPLORER_OBJECTS.filter((o) => o.featured).slice(0, limit);
  }
  return filterExplorerObjects(EXPLORER_OBJECTS, { query: trimmed }).slice(0, limit);
}

export function getRelatedExplorerObjects(
  object: ExplorerObject,
  limit = 3,
  catalog: readonly ExplorerObject[] = EXPLORER_OBJECTS
): ExplorerObject[] {
  const seen = new Set<string>([object.slug]);
  const resolved: ExplorerObject[] = [];

  for (const slug of object.relatedSlugs) {
    const match =
      catalog.find((obj) => obj.slug === slug || obj.id === slug) ??
      getExplorerObjectBySlug(slug);
    if (match && !seen.has(match.slug)) {
      seen.add(match.slug);
      resolved.push(match);
    }
    if (resolved.length >= limit) return resolved;
  }

  for (const candidate of catalog) {
    if (resolved.length >= limit) break;
    if (!seen.has(candidate.slug) && candidate.category === object.category) {
      seen.add(candidate.slug);
      resolved.push(candidate);
    }
  }

  for (const candidate of catalog) {
    if (resolved.length >= limit) break;
    if (!seen.has(candidate.slug)) {
      seen.add(candidate.slug);
      resolved.push(candidate);
    }
  }

  return resolved;
}

export function getCategoryCounts(
  objects: readonly ExplorerObject[] = EXPLORER_OBJECTS
): Record<ExplorerCategory, number> {
  const counts: Record<ExplorerCategory, number> = {
    Stars: 0,
    Planets: 0,
    Moons: 0,
    Nebulae: 0,
    Galaxies: 0,
    'Black Holes': 0,
    Exoplanets: 0,
  };
  for (const obj of objects) {
    counts[obj.category] += 1;
  }
  return counts;
}
