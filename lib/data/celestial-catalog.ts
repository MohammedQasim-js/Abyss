import type { CelestialObject, ExoplanetRecord, SceneEnvironment, SceneId } from '@/lib/types';

export const SCENE_ENVIRONMENTS: SceneEnvironment[] = [
  {
    id: 'solar-system',
    name: 'Solar System Orrery',
    shortName: 'Solar System',
    region: 'Local Interstellar Cloud · Orion Arm',
    tagline: 'Eight planets, the asteroid belt, and heliocentric orbital architecture.',
    scaleDisclaimer:
      'Visualization scale: Planetary radii and orbital spacing are logarithmically compressed so inner and outer worlds remain visible simultaneously. All listed measurements reflect observed JPL ephemerides.',
    sourceCitation: 'NASA JPL Planetary Fact Sheet & IAU 2015 Nominal Constants',
    defaultFocusId: 'earth',
  },
  {
    id: 'saturn-rings',
    name: 'Saturn & Ring System',
    shortName: 'Saturn & Rings',
    region: 'Outer Solar System · 9.54 AU',
    tagline: 'Banded gas giant, Cassini Division ice rings, icy moons, and orbital probe.',
    scaleDisclaimer:
      'Visualization scale: Spacecraft probe and moon diameters are enlarged relative to Saturn for inspection clarity. Ring structure and orbital parameters reflect Cassini-Huygens measurements.',
    sourceCitation: 'NASA/ESA/ASI Cassini-Huygens Mission Archive',
    defaultFocusId: 'saturn-detail',
  },
  {
    id: 'sagittarius-a',
    name: 'Sagittarius A* Galactic Center',
    shortName: 'Sagittarius A*',
    region: 'Milky Way Core · 26,670 ly',
    tagline: 'Supermassive black hole, relativistic accretion flow, and the S2 stellar orbit.',
    scaleDisclaimer:
      'Artistic & relativistic visualization: Accretion glow and lensing arcs illustrate photon-ring geometry around the shadow. Mass and distance values come from EHT and GRAVITY interferometry.',
    sourceCitation: 'Event Horizon Telescope Collaboration (2022) & ESO GRAVITY',
    defaultFocusId: 'sgr-a-star',
  },
  {
    id: 'trappist-1',
    name: 'TRAPPIST-1 Exoplanet System',
    shortName: 'TRAPPIST-1',
    region: 'Aquarius · 40.66 ly',
    tagline: 'Seven temperate terrestrial worlds locked in resonant orbits around an M8V red dwarf.',
    scaleDisclaimer:
      'Visualization scale: Planet radii are scaled for clarity; orbital radii preserve relative proportions inside 0.062 AU, with the conservative habitable zone shown in teal.',
    sourceCitation: 'NASA Exoplanet Archive (Gillon et al. 2017; Agol et al. 2021)',
    defaultFocusId: 'trappist-1e',
  },
  {
    id: 'crab-pulsar',
    name: 'Crab Nebula (M1) & Pulsar',
    shortName: 'Crab Pulsar',
    region: 'Taurus · 6,500 ly',
    tagline: 'Supernova remnant from SN 1054 powered by a neutron star spinning 30.2 times per second.',
    scaleDisclaimer:
      'Artistic & astrophysical visualization: Pulsar rotation speed is slowed by ~30x so twin synchrotron beams remain legible. Filamentary shell represents expanding ejecta.',
    sourceCitation: 'NASA Chandra X-ray Observatory & ESA/Hubble M1 Archive',
    defaultFocusId: 'crab-neutron-star',
  },
];

export const CELESTIAL_OBJECTS: CelestialObject[] = [
  {
    id: 'sun',
    sceneId: 'solar-system',
    name: 'The Sun (Sol)',
    classification: 'G2V Main-Sequence Star',
    constellationOrRegion: 'Solar System Barycenter',
    distanceLabel: '0.00 AU (1.496 × 10⁸ km from Earth)',
    summary:
      'Contains 99.86% of the Solar System’s mass, fusing ~600 million metric tons of hydrogen into helium every second inside its 15-million-kelvin core.',
    scientificNote:
      'Photospheric convection creates granules roughly 1,000 km wide, while twisted magnetic flux tubes drive sunspots, prominences, and the 11-year solar cycle.',
    visualizationNote:
      'Procedural convective plasma shader and corona halo; true solar diameter is 109× Earth’s.',
    sourceCitation: 'NASA Solar Fact Sheet & Helioseismology Data',
    accentHex: '#E5A952',
    metrics: [
      { label: 'Mass', value: '1.988 × 10³⁰', unit: 'kg (1.0 M☉)', basis: 'observed' },
      { label: 'Equatorial Radius', value: '695,700', unit: 'km', basis: 'observed' },
      { label: 'Effective Temp', value: '5,778', unit: 'K', basis: 'observed' },
      { label: 'Luminosity', value: '3.828 × 10²⁶', unit: 'W', basis: 'observed' },
    ],
    relatedLab: { labId: 'stellar', presetId: 'sun-earth', label: 'Inspect in Stellar Lab' },
    suggestedQuestions: [
      'How does nuclear fusion balance gravity inside the Sun?',
      'Why is the solar corona millions of kelvin hotter than the photosphere?',
    ],
  },
  {
    id: 'mercury',
    sceneId: 'solar-system',
    name: 'Mercury',
    classification: 'Terrestrial Planet',
    constellationOrRegion: 'Inner Solar System',
    distanceLabel: '0.387 AU mean orbital distance',
    summary:
      'The smallest and innermost planet, locked in a 3:2 spin-orbit resonance with an unusually large metallic iron core making up ~85% of its radius.',
    scientificNote:
      'Mercury’s orbital eccentricity (0.206) produces a 43 arcseconds-per-century perihelion advance that served as the first precision confirmation of Einstein’s General Relativity.',
    visualizationNote:
      'Craters and silicate regolith generated procedurally via grayscale bump mapping.',
    sourceCitation: 'NASA MESSENGER & JPL Planetary Fact Sheet',
    accentHex: '#A5A7C4',
    metrics: [
      { label: 'Semi-Major Axis', value: '0.387', unit: 'AU', basis: 'observed' },
      { label: 'Orbital Period', value: '87.97', unit: 'Earth days', basis: 'observed' },
      { label: 'Eccentricity', value: '0.2056', unit: '', basis: 'observed' },
      { label: 'Surface Gravity', value: '3.70', unit: 'm/s²', basis: 'observed' },
    ],
    relatedLab: { labId: 'orbital', presetId: 'mercury', label: 'Simulate Mercury Orbit' },
    suggestedQuestions: [
      'How did Mercury’s perihelion precession confirm General Relativity?',
      'Why does Mercury have such extreme day-to-night temperature swings?',
    ],
  },
  {
    id: 'earth',
    sceneId: 'solar-system',
    name: 'Earth',
    classification: 'Terrestrial Ocean World',
    constellationOrRegion: 'Inner Solar System · Habitable Zone',
    distanceLabel: '1.000 AU (Reference Unit)',
    summary:
      'The densest planet in the Solar System and the only known world sustaining liquid surface oceans, active plate tectonics, and a biosphere.',
    scientificNote:
      'Earth’s liquid outer iron core generates a dipolar magnetosphere that deflects charged solar wind particles, protecting the nitrogen-oxygen atmosphere from long-term stripping.',
    visualizationNote:
      'Procedural ocean-continent albedo, cloud veil shell, and orbiting Moon scaled for legibility.',
    sourceCitation: 'NASA Earth Fact Sheet & IAU',
    accentHex: '#50C6E8',
    metrics: [
      { label: 'Semi-Major Axis', value: '1.000', unit: 'AU', basis: 'observed' },
      { label: 'Orbital Velocity', value: '29.78', unit: 'km/s', basis: 'observed' },
      { label: 'Mean Radius', value: '6,371', unit: 'km', basis: 'observed' },
      { label: 'Equilibrium Temp', value: '255', unit: 'K (288 K w/ greenhouse)', basis: 'model-derived' },
    ],
    relatedLab: { labId: 'orbital', presetId: 'earth', label: 'Simulate Earth Orbit' },
    suggestedQuestions: [
      'Why is Earth’s surface 33 K warmer than its bare radiative equilibrium temperature?',
      'How does the Moon stabilize Earth’s 23.4° axial tilt?',
    ],
  },
  {
    id: 'mars',
    sceneId: 'solar-system',
    name: 'Mars',
    classification: 'Terrestrial Planet',
    constellationOrRegion: 'Inner Solar System',
    distanceLabel: '1.524 AU mean orbital distance',
    summary:
      'A cold desert world hosting Olympus Mons (the tallest volcano in the Solar System) and dried river deltas proving liquid water flowed across its surface billions of years ago.',
    scientificNote:
      'Without a global intrinsic magnetic field, Mars lost most of its early thick atmosphere to solar-wind sputtering, measured directly by NASA’s MAVEN orbiter.',
    visualizationNote:
      'Procedural iron-oxide dusty terrain and polar ice caps.',
    sourceCitation: 'NASA MAVEN / Mars Reconnaissance Orbiter & JPL',
    accentHex: '#D97757',
    metrics: [
      { label: 'Semi-Major Axis', value: '1.524', unit: 'AU', basis: 'observed' },
      { label: 'Orbital Period', value: '686.98', unit: 'Earth days', basis: 'observed' },
      { label: 'Surface Pressure', value: '0.006', unit: 'bar (CO₂)', basis: 'observed' },
      { label: 'Surface Gravity', value: '3.72', unit: 'm/s²', basis: 'observed' },
    ],
    suggestedQuestions: [
      'What geological evidence shows Mars once had standing liquid water?',
      'Why is Mars’s atmosphere less than 1% as dense as Earth’s?',
    ],
  },
  {
    id: 'jupiter',
    sceneId: 'solar-system',
    name: 'Jupiter',
    classification: 'Gas Giant',
    constellationOrRegion: 'Outer Solar System',
    distanceLabel: '5.204 AU mean orbital distance',
    summary:
      'More than twice as massive as all other Solar System planets combined, sculpted by zonal jet streams, a metallic hydrogen interior, and four large Galilean moons.',
    scientificNote:
      'Jupiter’s rapid 9.9-hour rotation flattens its poles and powers a vast magnetosphere. Io, Europa, and Ganymede orbit in a 4:2:1 Laplace orbital resonance that drives tidal heating.',
    visualizationNote:
      'Procedural banded zonal cloud belts, Great Red Spot storm oval, and Galilean moon markers.',
    sourceCitation: 'NASA Juno Mission & JPL Planetary Fact Sheet',
    accentHex: '#E0A870',
    metrics: [
      { label: 'Mass', value: '317.8', unit: 'M⊕', basis: 'observed' },
      { label: 'Semi-Major Axis', value: '5.204', unit: 'AU', basis: 'observed' },
      { label: 'Rotation Period', value: '9.93', unit: 'hours', basis: 'observed' },
      { label: 'Known Moons', value: '95', unit: 'confirmed', basis: 'observed' },
    ],
    suggestedQuestions: [
      'How does orbital resonance heat Europa’s subsurface ocean?',
      'What is liquid metallic hydrogen inside Jupiter’s deep interior?',
    ],
  },
  {
    id: 'saturn-detail',
    sceneId: 'saturn-rings',
    name: 'Saturn & Main Ring Plane',
    classification: 'Ringed Gas Giant',
    constellationOrRegion: 'Outer Solar System · 9.54 AU',
    distanceLabel: '9.537 AU (1.43 billion km)',
    summary:
      'An oblate hydrogen-helium giant encircled by an expansive ring system composed of 99% pure water-ice particles spanning 282,000 km across yet averaging only ~10 meters thick.',
    scientificNote:
      'The 4,800 km Cassini Division between the B and A rings is cleared by a 2:1 orbital resonance with the icy moon Mimas. Cassini gravity data suggests the rings may be surprisingly young (100–400 million years).',
    visualizationNote:
      'Multi-part 3D model featuring oblate banded atmosphere, radial optical-depth ring bands (C, B, Cassini Division, A), Enceladus, Titan, and an orbiting Cassini-style spacecraft.',
    sourceCitation: 'NASA/ESA/ASI Cassini-Huygens Final Gravity Science (Iess et al. 2019)',
    accentHex: '#E5C27A',
    metrics: [
      { label: 'Equatorial Radius', value: '60,268', unit: 'km', basis: 'observed' },
      { label: 'Mean Density', value: '0.687', unit: 'g/cm³', basis: 'observed' },
      { label: 'Axial Tilt', value: '26.73', unit: 'degrees', basis: 'observed' },
      { label: 'Ring Thickness', value: '~10', unit: 'meters avg', basis: 'observed' },
    ],
    suggestedQuestions: [
      'Why are Saturn’s rings razor-thin despite spanning 282,000 kilometers?',
      'How does the Roche limit explain the formation of planetary rings?',
    ],
  },
  {
    id: 'enceladus',
    sceneId: 'saturn-rings',
    name: 'Enceladus',
    classification: 'Icy Ocean Moon',
    constellationOrRegion: 'Saturnian E-Ring',
    distanceLabel: '238,000 km from Saturn',
    summary:
      'A 504 km-wide moon encased in bright reflective water ice that vents geysers of salty ocean water, molecular hydrogen, and organic compounds from south-polar "tiger stripe" fractures.',
    scientificNote:
      'Cassini flew directly through Enceladus’s plumes and detected silica nanoparticles indicative of hydrothermal vents (>90°C) on a rocky seafloor beneath a global liquid ocean.',
    visualizationNote:
      'Rendered with high-albedo icy crust and stylized south-polar cryovolcanic plume arc.',
    sourceCitation: 'NASA Cassini INMS & CDA Plume Analysis',
    accentHex: '#50C6E8',
    metrics: [
      { label: 'Mean Diameter', value: '504.2', unit: 'km', basis: 'observed' },
      { label: 'Geometric Albedo', value: '1.38', unit: '(brightest body)', basis: 'observed' },
      { label: 'Orbital Period', value: '1.37', unit: 'Earth days', basis: 'observed' },
      { label: 'Ice Shell Thickness', value: '5–35', unit: 'km', basis: 'model-derived' },
    ],
    suggestedQuestions: [
      'What did Cassini discover when flying through Enceladus’s plumes?',
      'Why is Enceladus considered a top astrobiology target?',
    ],
  },
  {
    id: 'cassini-probe',
    sceneId: 'saturn-rings',
    name: 'Observatory Orbiter (Cassini Class)',
    classification: 'Deep-Space Robotic Spacecraft',
    constellationOrRegion: 'Saturnian Polar Orbit',
    distanceLabel: 'Active at Saturn 2004–2017',
    summary:
      'Model of a flagship outer-planet orbiter equipped with a 4-meter high-gain parabolic dish, gold MLI thermal blankets, magnetometer boom, and radioisotope thermoelectric generators (RTGs).',
    scientificNote:
      'Beyond 5 AU, sunlight is less than 4% as intense as at Earth, requiring plutonium-238 RTGs rather than solar arrays to power instruments during 13 years of Saturnian science.',
    visualizationNote:
      'Composite 9-part procedural spacecraft geometry (parabolic dish, bus, RTGs, boom, optical remote-sensing pallet) scaled up for close inspection.',
    sourceCitation: 'NASA JPL Cassini-Huygens Spacecraft Technical Guide',
    accentHex: '#E5A952',
    metrics: [
      { label: 'High-Gain Antenna', value: '4.0', unit: 'meters', basis: 'observed' },
      { label: 'Power Source', value: '3 × RTG', unit: '~885 W at launch', basis: 'observed' },
      { label: 'Saturn Orbits', value: '294', unit: 'completed', basis: 'observed' },
      { label: 'One-Way Light Time', value: '~79', unit: 'minutes', basis: 'observed' },
    ],
    suggestedQuestions: [
      'Why did Cassini end its mission with a Grand Finale plunge into Saturn?',
      'Why can’t Saturn orbiters rely on ordinary solar panels?',
    ],
  },
  {
    id: 'sgr-a-star',
    sceneId: 'sagittarius-a',
    name: 'Sagittarius A* (Sgr A*)',
    classification: 'Supermassive Black Hole',
    constellationOrRegion: 'Sagittarius · Milky Way Core',
    distanceLabel: '26,670 light-years (8.178 kpc)',
    summary:
      'A 4.3-million-solar-mass black hole anchoring the Milky Way’s center, directly imaged at 1.3 mm wavelength by the Event Horizon Telescope in May 2022.',
    scientificNote:
      'The observed bright emission ring measures ~51.8 microarcseconds across—consistent with the shadow diameter predicted by General Relativity (~5.2 Schwarzschild radii due to gravitational light bending).',
    visualizationNote:
      'Relativistic artistic visualization: central dark shadow, bright photon ring, warped gravitational lensing halo, Doppler-asymmetric accretion disk, and relativistic polar jets.',
    sourceCitation: 'Event Horizon Telescope Collaboration (2022), ApJL 930, L12',
    accentHex: '#E5A952',
    metrics: [
      { label: 'Mass', value: '4.30 × 10⁶', unit: 'M☉', basis: 'observed' },
      { label: 'Schwarzschild Radius', value: '12.7 × 10⁶', unit: 'km (~0.085 AU)', basis: 'model-derived' },
      { label: 'Shadow Diameter', value: '51.8', unit: 'μas (EHT)', basis: 'observed' },
      { label: 'Distance', value: '26,670', unit: 'light-years', basis: 'observed' },
    ],
    relatedLab: { labId: 'relativity', presetId: 'sgr-a', label: 'Compute Time Dilation' },
    suggestedQuestions: [
      'Why does the black hole shadow appear ~2.6 times wider than the Schwarzschild radius?',
      'How did astronomers prove Sagittarius A* is a black hole before imaging it?',
    ],
  },
  {
    id: 'star-s2',
    sceneId: 'sagittarius-a',
    name: 'Star S2 (S0-2)',
    classification: 'B0-2V Main-Sequence Star',
    constellationOrRegion: 'Galactic Center S-Star Cluster',
    distanceLabel: '120 AU at pericenter (~1,400 R_s)',
    summary:
      'A massive blue star completing a highly elliptical 16.05-year orbit around Sagittarius A*, reaching 7,650 km/s (2.55% the speed of light) at closest approach.',
    scientificNote:
      'During S2’s May 2018 pericenter passage, the ESO GRAVITY interferometer detected both gravitational redshift and Schwarzschild orbital precession, directly validating General Relativity in a strong gravitational field.',
    visualizationNote:
      'Shown tracing an inclined high-eccentricity (e = 0.885) rosette path around the black hole.',
    sourceCitation: 'GRAVITY Collaboration (2018, 2020), A&A',
    accentHex: '#50C6E8',
    metrics: [
      { label: 'Orbital Period', value: '16.05', unit: 'years', basis: 'observed' },
      { label: 'Eccentricity', value: '0.8847', unit: '', basis: 'observed' },
      { label: 'Pericenter Speed', value: '7,650', unit: 'km/s (0.0255 c)', basis: 'observed' },
      { label: 'Closest Approach', value: '120', unit: 'AU', basis: 'observed' },
    ],
    suggestedQuestions: [
      'What relativistic effects did astronomers measure when Star S2 passed closest to Sgr A*?',
      'Why isn’t Star S2 torn apart by tidal forces at 120 AU?',
    ],
  },
  {
    id: 'trappist-1-host',
    sceneId: 'trappist-1',
    name: 'TRAPPIST-1 (Host Star)',
    classification: 'M8V Ultra-Cool Red Dwarf',
    constellationOrRegion: 'Aquarius',
    distanceLabel: '40.66 light-years (12.47 pc)',
    summary:
      'Barely larger than Jupiter in diameter yet ~94 times Jupiter’s mass, TRAPPIST-1 fuses hydrogen so slowly that it will remain on the main sequence for trillions of years.',
    scientificNote:
      'Because its luminosity is only 0.055% that of the Sun, all seven planets orbit closer than Mercury orbits the Sun, creating frequent transits ideal for JWST transmission spectroscopy.',
    visualizationNote:
      'Deep crimson-amber convective M-dwarf photosphere with prominent flare loops.',
    sourceCitation: 'NASA Exoplanet Archive (Agol et al. 2021)',
    accentHex: '#D9644A',
    metrics: [
      { label: 'Mass', value: '0.0898', unit: 'M☉', basis: 'observed' },
      { label: 'Radius', value: '0.1192', unit: 'R☉', basis: 'observed' },
      { label: 'Effective Temp', value: '2,566', unit: 'K', basis: 'observed' },
      { label: 'Luminosity', value: '0.00055', unit: 'L☉', basis: 'observed' },
    ],
    relatedLab: { labId: 'stellar', presetId: 'trappist-1-star', label: 'Model Habitable Zone' },
    suggestedQuestions: [
      'Why do red dwarfs live hundreds of times longer than the Sun?',
      'How do stellar flares affect atmospheres of close-in exoplanets?',
    ],
  },
  {
    id: 'trappist-1e',
    sceneId: 'trappist-1',
    name: 'TRAPPIST-1e',
    classification: 'Temperate Rocky Exoplanet',
    constellationOrRegion: 'TRAPPIST-1 Habitable Zone',
    distanceLabel: '0.02925 AU from host star',
    summary:
      'An Earth-sized, iron-rich rocky world orbiting squarely inside TRAPPIST-1’s conservative habitable zone, completing one full year every 6.10 Earth days.',
    scientificNote:
      'Transit timing variations (TTVs) constrain TRAPPIST-1e’s mass to 0.692 M⊕ and radius to 0.920 R⊕. Its close orbit likely induces tidal locking, creating permanent day and night hemispheres.',
    visualizationNote:
      'Highlighted inside the translucent habitable zone annulus; surface appearance is illustrative because direct surface imaging is beyond current telescopes.',
    sourceCitation: 'NASA Exoplanet Archive (Agol et al. 2021, PSJ)',
    accentHex: '#50C6E8',
    metrics: [
      { label: 'Radius', value: '0.920', unit: 'R⊕', basis: 'observed' },
      { label: 'Mass', value: '0.692', unit: 'M⊕', basis: 'observed' },
      { label: 'Orbital Period', value: '6.101', unit: 'days', basis: 'observed' },
      { label: 'Equilibrium Temp', value: '251', unit: 'K (zero albedo est.)', basis: 'model-derived' },
    ],
    relatedLab: { labId: 'orbital', presetId: 'trappist-1e', label: 'Simulate TRAPPIST-1e Orbit' },
    suggestedQuestions: [
      'How do astronomers measure the mass of TRAPPIST-1e using transit timing variations?',
      'Could a tidally locked planet still maintain a temperate climate?',
    ],
  },
  {
    id: 'crab-neutron-star',
    sceneId: 'crab-pulsar',
    name: 'Crab Pulsar (PSR B0531+21)',
    classification: 'Rotation-Powered Neutron Star',
    constellationOrRegion: 'Taurus · Center of M1',
    distanceLabel: '6,500 light-years (2.0 kpc)',
    summary:
      'The collapsed ~20 km-wide core left behind by the supernova recorded by astronomers in 1054 CE. It packs ~1.4 solar masses into city-sized degenerate neutron matter, spinning 30.2 times every second.',
    scientificNote:
      'Its ~3.8 × 10⁸ tesla magnetic field accelerates electrons to relativistic energies, sweeping lighthouse-like pulses across radio, optical, X-ray, and gamma-ray wavelengths while powering the surrounding 11-light-year nebula.',
    visualizationNote:
      'Spin rate slowed ~30× in 3D view so the misaligned magnetic dipole axis, twin relativistic beams, inner wind torus, and filamentary ejecta shells remain legible.',
    sourceCitation: 'NASA Chandra X-ray Observatory & Jodrell Bank Pulsar Ephemeris',
    accentHex: '#A78BFA',
    metrics: [
      { label: 'Spin Period', value: '33.5', unit: 'milliseconds (30.2 Hz)', basis: 'observed' },
      { label: 'Diameter', value: '~20–25', unit: 'km', basis: 'model-derived' },
      { label: 'Surface B-Field', value: '~3.8 × 10⁸', unit: 'Tesla', basis: 'model-derived' },
      { label: 'Remnant Age', value: '972', unit: 'years (SN 1054 CE)', basis: 'observed' },
    ],
    suggestedQuestions: [
      'Why does a neutron star spin so rapidly after a supernova collapse?',
      'What causes the lighthouse-like pulses we detect from pulsars?',
    ],
  },
];

// Curated, verified subset from the NASA Exoplanet Archive (PSCompPars) used as resilient fallback
export const VERIFIED_EXOPLANET_FALLBACK: ExoplanetRecord[] = [
  {
    name: 'TRAPPIST-1 b',
    hostStar: 'TRAPPIST-1',
    orbitalPeriodDays: 1.5109,
    semiMajorAxisAu: 0.01154,
    radiusEarth: 1.116,
    massEarth: 1.374,
    equilibriumTempK: 400,
    distanceParsecs: 12.47,
    discoveryMethod: 'Transit',
    discoveryYear: 2016,
  },
  {
    name: 'TRAPPIST-1 d',
    hostStar: 'TRAPPIST-1',
    orbitalPeriodDays: 4.0492,
    semiMajorAxisAu: 0.02227,
    radiusEarth: 0.788,
    massEarth: 0.388,
    equilibriumTempK: 288,
    distanceParsecs: 12.47,
    discoveryMethod: 'Transit',
    discoveryYear: 2016,
  },
  {
    name: 'TRAPPIST-1 e',
    hostStar: 'TRAPPIST-1',
    orbitalPeriodDays: 6.101,
    semiMajorAxisAu: 0.02925,
    radiusEarth: 0.92,
    massEarth: 0.692,
    equilibriumTempK: 251,
    distanceParsecs: 12.47,
    discoveryMethod: 'Transit',
    discoveryYear: 2017,
  },
  {
    name: 'TRAPPIST-1 f',
    hostStar: 'TRAPPIST-1',
    orbitalPeriodDays: 9.2075,
    semiMajorAxisAu: 0.03849,
    radiusEarth: 1.045,
    massEarth: 1.039,
    equilibriumTempK: 219,
    distanceParsecs: 12.47,
    discoveryMethod: 'Transit',
    discoveryYear: 2017,
  },
  {
    name: 'Proxima Cen b',
    hostStar: 'Proxima Centauri',
    orbitalPeriodDays: 11.186,
    semiMajorAxisAu: 0.04856,
    radiusEarth: null,
    massEarth: 1.07,
    equilibriumTempK: 234,
    distanceParsecs: 1.301,
    discoveryMethod: 'Radial Velocity',
    discoveryYear: 2016,
  },
  {
    name: 'Kepler-186 f',
    hostStar: 'Kepler-186',
    orbitalPeriodDays: 129.944,
    semiMajorAxisAu: 0.432,
    radiusEarth: 1.17,
    massEarth: null,
    equilibriumTempK: 188,
    distanceParsecs: 178.5,
    discoveryMethod: 'Transit',
    discoveryYear: 2014,
  },
  {
    name: 'K2-18 b',
    hostStar: 'K2-18',
    orbitalPeriodDays: 32.94,
    semiMajorAxisAu: 0.1591,
    radiusEarth: 2.61,
    massEarth: 8.63,
    equilibriumTempK: 255,
    distanceParsecs: 38.07,
    discoveryMethod: 'Transit',
    discoveryYear: 2015,
  },
  {
    name: '51 Peg b',
    hostStar: '51 Pegasi',
    orbitalPeriodDays: 4.2308,
    semiMajorAxisAu: 0.0527,
    radiusEarth: null,
    massEarth: 150.0,
    equilibriumTempK: 1284,
    distanceParsecs: 15.46,
    discoveryMethod: 'Radial Velocity',
    discoveryYear: 1995,
  },
];

export function getObjectsForScene(sceneId: SceneId): CelestialObject[] {
  return CELESTIAL_OBJECTS.filter((obj) => obj.sceneId === sceneId);
}

export function getObjectById(id: string): CelestialObject | undefined {
  return CELESTIAL_OBJECTS.find((obj) => obj.id === id);
}

export function getSceneById(id: SceneId): SceneEnvironment {
  return SCENE_ENVIRONMENTS.find((s) => s.id === id) ?? SCENE_ENVIRONMENTS[0];
}
