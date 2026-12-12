import type { AstronomyLesson, LessonTopicCategory } from '@/lib/types';

export const LESSON_TOPIC_CATEGORIES: readonly LessonTopicCategory[] = [
  'Gravity',
  'Black Holes',
  'Stars & Stellar Evolution',
  'Galaxies',
  'Exoplanets',
  'Orbital Mechanics',
  'Gravitational Lensing',
  'Space-Time & Relativity',
] as const;

export const ASTRONOMY_LESSONS: AstronomyLesson[] = [
  {
    id: 'gravity-foundations',
    title: 'Gravity: From Falling Apples to Cosmic Architecture',
    category: 'Gravity',
    difficulty: 'Beginner',
    featured: true,
    readMinutes: 5,
    summary:
      'Discover how a single universal attraction holds planets in orbit, sculpts spherical worlds, and binds galaxies across millions of light-years.',
    introExplanation:
      'Gravity is the weakest of nature’s four fundamental forces at the subatomic scale, yet it dominates the architecture of the entire Universe because mass is always positive and gravitational pull adds up across astronomical distances without canceling out.',
    learningObjectives: [
      'Apply Newton’s inverse-square law to predict how gravitational force changes with distance.',
      'Explain why astronauts in low Earth orbit feel weightless even though Earth’s gravity is still ~89% as strong there.',
      'Distinguish between gravitational force, gravitational acceleration, and escape velocity.',
    ],
    illustrationKey: 'gravity-well',
    illustrationCaption:
      'Inverse-square gravitational acceleration falls to one-quarter whenever distance doubles (1/r²).',
    illustrationBasis: 'Simplified Scientific Diagram',
    sourceCitation: 'Newton (1687), Principia; NASA JPL Solar System Dynamics',
    relatedSceneId: 'solar-system',
    relatedExplorerSlugs: ['earth', 'sun', 'jupiter'],
    relatedLabId: 'orbital',
    relatedSimulations: [
      {
        labId: 'orbital',
        presetId: 'earth',
        title: 'Orbital Mechanics Simulator',
        description: 'Change central mass and launch speed to watch inverse-square gravity reshape trajectories.',
      },
    ],
    sections: [
      {
        heading: '1. Universal Gravitation & The Inverse-Square Law',
        body: 'Isaac Newton realized that the exact same force pulling an apple toward Earth keeps the Moon curving continuously around our planet. Every pair of masses attracts with a force proportional to the product of their masses and inversely proportional to the square of the distance separating their centers. Double the distance, and gravitational pull drops to one-quarter.',
        formula: 'F = G · (M · m) / r²',
        formulaLabel: 'Newton’s Law of Universal Gravitation (G ≈ 6.674 × 10⁻¹¹ m³ kg⁻¹ s⁻²)',
        keyPoint: 'Doubling orbital distance reduces gravitational pull by a factor of 4.',
      },
      {
        heading: '2. Free Fall & Weightlessness in Orbit',
        body: 'Astronauts aboard the International Space Station (~400 km altitude) are not floating in "zero gravity"—Earth’s gravitational acceleration there is still ~8.7 m/s², nearly 89% of surface gravity. They feel weightless because both the station and the crew are in continuous free fall around Earth, moving sideways at ~7.66 km/s fast enough that Earth’s curved surface drops away beneath them at the exact same rate they fall.',
      },
      {
        heading: '3. Escape Velocity',
        body: 'To break free from a body’s gravitational well without additional propulsion, a spacecraft must reach escape velocity—the speed where its kinetic energy equals the magnitude of its negative gravitational potential energy. Earth’s surface escape speed is 11.19 km/s, while the Sun’s escape speed at Earth’s 1 AU orbit is 42.13 km/s.',
        formula: 'v_esc = √(2GM / r)',
        formulaLabel: 'Local Newtonian escape velocity at distance r from mass M',
      },
    ],
    quiz: [
      {
        id: 'gr-q1',
        prompt: 'If a spacecraft doubles its distance from the center of a planet, how does the planet’s gravitational pull on it change?',
        options: [
          'It drops to one-half (1/2) of its original strength.',
          'It drops to one-quarter (1/4) of its original strength.',
          'It stays identical because the planet’s mass did not change.',
        ],
        correctIndex: 1,
        correctExplanation:
          'Newton’s law scales as 1/r², so doubling distance r multiplies the denominator by 2² = 4, reducing force to one-quarter.',
        optionFeedback: [
          'Incorrect: Gravity falls off with the square of distance (1/r²), not linearly (1/r).',
          'Correct: Because F ∝ 1/r², doubling r reduces gravitational force to 1/2² = 1/4.',
          'Incorrect: Mass stays constant, but increasing separation r sharply weakens gravitational attraction.',
        ],
      },
      {
        id: 'gr-q2',
        prompt: 'Why do astronauts aboard the International Space Station float weightlessly?',
        options: [
          'Earth’s gravity vanishes completely above the atmosphere.',
          'The station and astronauts are in continuous free fall around Earth together.',
          'The station’s cabin is pressurized with anti-gravity gas.',
        ],
        correctIndex: 1,
        correctExplanation:
          'At ~400 km altitude, Earth’s gravity is still ~89% as strong as on the ground; astronauts float because they fall freely at the exact same rate as the orbiting station.',
        optionFeedback: [
          'Incorrect: Earth’s gravity extends far beyond the atmosphere—it holds the Moon in orbit 384,400 km away.',
          'Correct: Continuous orbital free fall eliminates the normal support force you feel standing on a floor, creating weightlessness.',
          'Incorrect: Cabin air is ordinary nitrogen-oxygen atmosphere at sea-level pressure and has no anti-gravity property.',
        ],
      },
      {
        id: 'gr-q3',
        prompt: 'If a planet had the same radius as Earth but four times Earth’s mass, how would its surface escape velocity change?',
        options: [
          'It would double (2× Earth’s escape velocity).',
          'It would quadruple (4× Earth’s escape velocity).',
          'It would be cut in half.',
        ],
        correctIndex: 0,
        correctExplanation:
          'Escape velocity scales as √M. Multiplying mass M by 4 increases escape speed by √4 = 2×.',
        optionFeedback: [
          'Correct: Because v_esc = √(2GM/r), quadrupling M increases escape velocity by √4 = 2.',
          'Incorrect: Escape speed depends on the square root of mass, not linearly on mass.',
          'Incorrect: Higher mass creates a deeper gravitational well requiring greater speed—not less—to escape.',
        ],
      },
    ],
  },
  {
    id: 'kepler-laws',
    title: 'Orbital Mechanics & Kepler’s Three Laws',
    category: 'Orbital Mechanics',
    difficulty: 'Beginner',
    featured: true,
    readMinutes: 5,
    summary:
      'Learn how ellipses, conservation of angular momentum, and the Vis-Viva equation govern every planet, moon, comet, and interplanetary trajectory.',
    introExplanation:
      'Long before rockets existed, Johannes Kepler uncovered three mathematical laws hidden inside decades of naked-eye Mars observations. Together with Newton’s mechanics, they allow astronomers to predict planetary positions centuries in advance—and weigh invisible black holes.',
    learningObjectives: [
      'Identify periapsis, apoapsis, semi-major axis, and eccentricity on an elliptical orbit.',
      'Explain why planets accelerate near closest approach using conservation of angular momentum.',
      'Use Newton’s generalized Third Law (T² = a³ / M) to connect orbital period, distance, and central mass.',
    ],
    illustrationKey: 'orbital-ellipse',
    illustrationCaption:
      'Elliptical orbit showing star at one focus, periapsis speed peak, and equal-area sweeps in equal time.',
    illustrationBasis: 'Simplified Scientific Diagram',
    sourceCitation: 'NASA JPL Solar System Dynamics; Carroll & Ostlie — Modern Astrophysics',
    relatedSceneId: 'solar-system',
    relatedExplorerSlugs: ['earth', 'mars', 'jupiter', 'saturn'],
    relatedLabId: 'orbital',
    relatedSimulations: [
      {
        labId: 'orbital',
        presetId: 'elliptical',
        title: 'Orbital Mechanics Lab',
        description: 'Launch circular, stretched elliptical, and hyperbolic escape orbits in real time.',
      },
    ],
    sections: [
      {
        heading: '1. Orbits Are Conic Sections, Not Only Circles',
        body: 'Kepler’s First Law revealed that bound planets move along ellipses with the central star sitting at one focus. Eccentricity (e) describes how stretched an orbit is: e = 0 is a perfect circle, 0 < e < 1 is a closed ellipse, and e ≥ 1 represents an open parabolic or hyperbolic escape trajectory.',
        formula: 'r_p = a(1 − e),   r_a = a(1 + e)',
        formulaLabel: 'Closest approach (periapsis) and farthest distance (apoapsis)',
      },
      {
        heading: '2. Equal Areas & Orbital Speed',
        body: 'Kepler’s Second Law observes that the line connecting a planet to its star sweeps out equal areas in equal intervals of time. Physically, this reflects conservation of orbital angular momentum: as a body swings closer to the star, gravitational potential energy converts into kinetic energy, accelerating the orbiter to peak speed at periapsis.',
        formula: 'v = √[ μ · (2/r − 1/a) ]',
        formulaLabel: 'The Vis-Viva equation relating instantaneous speed v, radius r, and semi-major axis a',
      },
      {
        heading: '3. Weighing Stars with the Harmonic Law',
        body: 'Newton generalized Kepler’s Third Law to include total mass. Measuring an orbiting body’s semi-major axis and period directly reveals the mass of the central object—whether it is a planet’s moon, a distant binary star, or the 4.3-million-solar-mass black hole Sagittarius A* weighed by tracking Star S2.',
        formula: 'T² = a³ / M   (T in years, a in AU, M in M☉)',
        formulaLabel: 'Newton-Kepler Harmonic Law in astronomical units',
      },
    ],
    quiz: [
      {
        id: 'kl-q1',
        prompt: 'Where along an elliptical orbit does a planet travel fastest?',
        options: [
          'At apoapsis (farthest from the star)',
          'At periapsis (closest to the star)',
          'At constant speed everywhere along the ellipse',
        ],
        correctIndex: 1,
        correctExplanation:
          'By conservation of angular momentum (Kepler’s Second Law), orbital speed peaks at periapsis where radius r is smallest.',
        optionFeedback: [
          'Incorrect: At apoapsis the planet has climbed highest out of the gravity well, trading kinetic energy for potential energy—so it moves slowest there.',
          'Correct: Conservation of angular momentum and energy makes orbital speed highest at closest approach (periapsis).',
          'Incorrect: Only a perfectly circular orbit (e = 0) has constant speed; elliptical orbits continuously speed up and slow down.',
        ],
      },
      {
        id: 'kl-q2',
        prompt: 'A planet orbits a 1.0 M☉ star at a semi-major axis of 4.0 AU. What is its orbital period?',
        options: ['4.0 years', '8.0 years', '16.0 years'],
        correctIndex: 1,
        correctExplanation:
          'Using T² = a³ / M: a³ = 4³ = 64, so T = √64 = 8.0 years.',
        optionFeedback: [
          'Incorrect: Period does not scale linearly with distance; outer planets both travel a longer path and move slower.',
          'Correct: From T² = a³ / M = 64 / 1, taking the square root yields T = 8.0 years.',
          'Incorrect: 16 years corresponds to a² = 16, forgetting that T² = a³ gives √64 = 8.0 years.',
        ],
      },
      {
        id: 'kl-q3',
        prompt: 'If a planet orbits at 1.0 AU around a 4.0 M☉ star instead of the 1.0 M☉ Sun, its orbital period becomes:',
        options: ['0.5 years (twice as fast)', '2.0 years', '4.0 years'],
        correctIndex: 0,
        correctExplanation:
          'From T = √(a³ / M) = √(1 / 4) = 0.5 years. Stronger gravity requires higher orbital speed to remain at 1 AU.',
        optionFeedback: [
          'Correct: Stronger gravity from a 4 M☉ star doubles the required circular velocity at 1 AU, cutting the orbital period in half to 0.5 years.',
          'Incorrect: Increasing central mass strengthens gravity and shortens the orbital period rather than lengthening it.',
          'Incorrect: Period scales inversely with √M, not proportionally to M.',
        ],
      },
    ],
  },
  {
    id: 'stellar-evolution',
    title: 'Stars & Stellar Evolution',
    category: 'Stars & Stellar Evolution',
    difficulty: 'Beginner',
    readMinutes: 6,
    summary:
      'Trace how a star’s birth mass governs its color, luminosity, lifetime, and cosmic remnant—from trillion-year red dwarfs to supernovae.',
    introExplanation:
      'Stars are self-regulating nuclear furnaces locked in a long tug-of-war between inward gravity and outward pressure from core fusion. Remarkably, a single number at birth—initial stellar mass—determines almost everything about a star’s future.',
    learningObjectives: [
      'Explain hydrostatic equilibrium on the main sequence.',
      'Connect star color to surface temperature using Wien’s Law and the O–M spectral sequence.',
      'Explain why massive stars burn out millions of times faster than low-mass red dwarfs.',
      'Match low-, intermediate-, and high-mass stars to their remnants: white dwarfs, neutron stars, and black holes.',
    ],
    illustrationKey: 'stellar-lifecycle',
    illustrationCaption:
      'Schematic Hertzsprung–Russell diagram mapping stellar surface temperature (O to M) against luminosity and final remnants.',
    illustrationBasis: 'Schematic Illustration',
    sourceCitation: 'Carroll & Ostlie — Modern Astrophysics; ESA Gaia Stellar Astrophysics',
    relatedSceneId: 'crab-pulsar',
    relatedExplorerSlugs: ['sun', 'orion-nebula', 'crab-nebula'],
    relatedLabId: 'stellar',
    relatedSimulations: [
      {
        labId: 'stellar',
        presetId: 'sun-earth',
        title: 'Stellar & Habitable Zone Calculator',
        description: 'Sweep stellar mass from 0.09 M☉ red dwarfs to 25 M☉ O-type giants and observe lifetime scaling.',
      },
    ],
    sections: [
      {
        heading: '1. Hydrostatic Equilibrium & Blackbody Color',
        body: 'Stars spend roughly 90% of their lives on the main sequence fusing hydrogen into helium in their cores. Surface temperature determines a star’s color along the O-B-A-F-G-K-M spectral sequence: hot Class O stars glow blue-white above 30,000 K, our Class G Sun shines yellow-white at ~5,778 K, and cool Class M red dwarfs glow below 3,700 K.',
        formula: 'L = 4π R² σ T⁴',
        formulaLabel: 'Stefan-Boltzmann Luminosity Law connecting radius R and effective temperature T',
      },
      {
        heading: '2. Why Massive Stars Live Fast and Die Young',
        body: 'Even though a massive star starts with far more hydrogen fuel, crushing core pressure drives fusion rates dramatically higher—luminosity scales roughly as M³·⁵ to M⁴ on the main sequence. As a result, a 15 M☉ blue star exhausts its core hydrogen in only ~10 million years, whereas a 0.1 M☉ red dwarf like TRAPPIST-1 will shine steadily for trillions of years.',
        formula: 'τ_MS ≈ 10 Gyr · (M / M☉) / (L / L☉)',
        formulaLabel: 'Main-sequence lifetime scaling',
      },
      {
        heading: '3. Three Cosmic Remnants',
        body: 'When core fusion ends, mass decides the epilogue. Stars below ~8 M☉ shed their outer layers into glowing planetary nebulae, leaving Earth-sized carbon-oxygen white dwarfs. Stars between ~8 and ~20 M☉ explode as core-collapse supernovae leaving dense neutron stars (such as the Crab Pulsar), while the most massive stars collapse into stellar-mass black holes.',
      },
    ],
    quiz: [
      {
        id: 'se-q1',
        prompt: 'Which star stays on the main sequence the longest?',
        options: [
          'A 0.1 M☉ M-type red dwarf',
          'A 1.0 M☉ G-type star like the Sun',
          'A 15 M☉ B-type blue giant',
        ],
        correctIndex: 0,
        correctExplanation:
          'Low-mass red dwarfs fuse hydrogen extraordinarily slowly and circulate fuel throughout their interior, granting lifetimes exceeding a trillion years.',
        optionFeedback: [
          'Correct: Tiny red dwarfs sip their hydrogen slowly, outliving Sun-like and massive stars by orders of magnitude.',
          'Incorrect: Sun-like stars live ~10 billion years—long, but vastly shorter than low-mass M-dwarfs.',
          'Incorrect: Massive stars have enormous core pressures and burn through their fuel in just millions of years.',
        ],
      },
      {
        id: 'se-q2',
        prompt: 'Which spectral class represents the hottest main-sequence stars?',
        options: ['Class M (red)', 'Class G (yellow-white)', 'Class O (blue)'],
        correctIndex: 2,
        correctExplanation:
          'Hotter thermal radiators emit shorter-wavelength peak light, placing blue Class O stars (>30,000 K) at the hottest end of the O-B-A-F-G-K-M sequence.',
        optionFeedback: [
          'Incorrect: Class M stars are the coolest main-sequence stars (<3,700 K), peaking in red and infrared light.',
          'Incorrect: Class G stars like the Sun sit near the middle of the temperature sequence (~5,200–6,000 K).',
          'Correct: Blue Class O stars have the highest surface temperatures on the main sequence.',
        ],
      },
      {
        id: 'se-q3',
        prompt: 'What stellar remnant powers the Crab Nebula (M1)?',
        options: [
          'A carbon-oxygen white dwarf',
          'A rapidly spinning neutron star (pulsar)',
          'A brown dwarf',
        ],
        correctIndex: 1,
        correctExplanation:
          'The supernova recorded in 1054 CE left behind the Crab Pulsar—a city-sized neutron star spinning ~30 times per second.',
        optionFeedback: [
          'Incorrect: White dwarfs form from gentler planetary nebulae of lower-mass stars (<8 M☉), not core-collapse supernovae like SN 1054.',
          'Correct: The Crab Nebula is energized by the magnetic wind of its central neutron star pulsar.',
          'Incorrect: Brown dwarfs never ignite sustained hydrogen fusion and do not explode as supernovae.',
        ],
      },
    ],
  },
  {
    id: 'galaxies-cosmic-web',
    title: 'Galaxies: Spirals, Ellipticals & Dark Matter Halos',
    category: 'Galaxies',
    difficulty: 'Intermediate',
    readMinutes: 6,
    summary:
      'Explore how hundreds of billions of stars, cold gas reservoirs, supermassive black holes, and unseen dark matter halos assemble into galaxies.',
    introExplanation:
      'Galaxies are the grand island ecosystems of the Universe—bound systems of stars, interstellar gas, dust, and dark matter spanning tens to hundreds of thousands of light-years. Studying how their outer stars rotate led to one of modern astronomy’s biggest discoveries: dark matter.',
    learningObjectives: [
      'Distinguish spiral, elliptical, and irregular galaxies by structure, gas content, and star formation.',
      'Explain how flat galaxy rotation curves provide strong gravitational evidence for dark matter halos.',
      'Describe how galactic mergers reshape spiral galaxies into giant ellipticals over billions of years.',
    ],
    illustrationKey: 'galaxy-rotation',
    illustrationCaption:
      'Observed flat galaxy rotation curve compared with the declining Keplerian curve expected from visible stars and gas alone.',
    illustrationBasis: 'Simplified Scientific Diagram',
    sourceCitation: 'Rubin, Ford & Thonnard (1980), ApJ; ESA Hubble & NASA Extragalactic Overview',
    relatedExplorerSlugs: ['andromeda-galaxy', 'm87-star', 'sagittarius-a'],
    relatedLabId: 'lensing',
    relatedSimulations: [
      {
        labId: 'lensing',
        presetId: 'galaxy-cluster',
        title: 'Gravitational Lensing Lab',
        description: 'Weigh massive foreground galaxies and dark-matter-rich clusters via Einstein ring radius.',
      },
    ],
    sections: [
      {
        heading: '1. The Hubble Morphology Sequence',
        body: 'Spiral galaxies like our Milky Way and Andromeda (M31) hold flattened rotating disks rich in cold molecular gas where luminous blue stars continually form along spiral density waves. Giant elliptical galaxies like M87 contain mostly older reddish-yellow stars moving on randomized 3D orbits with little cold gas left for star birth, while irregular galaxies often show active starbursts triggered by gravitational interactions.',
      },
      {
        heading: '2. Flat Rotation Curves & Dark Matter Halos',
        body: 'If a galaxy’s mass were concentrated solely in its visible stars and gas, outer stars should orbit progressively slower with distance—just like outer planets in the Solar System. Instead, Vera Rubin and Kent Ford measured outer galactic orbital speeds staying nearly flat far past the bright optical disk, revealing that galaxies sit embedded inside vast, invisible dark matter halos containing several times more mass than ordinary luminous matter.',
        formula: 'v(r) = √(G · M(<r) / r)',
        formulaLabel: 'Circular orbital velocity probes total enclosed mass M(<r) inside radius r',
      },
      {
        heading: '3. Galactic Mergers & Central Supermassive Black Holes',
        body: 'Almost every large galaxy hosts a central supermassive black hole weighing millions to billions of solar masses. Because galaxies cluster together under gravity, mergers are common: the Milky Way and Andromeda are approaching one another and are projected to merge in roughly 4.5 billion years. Even during a galactic collision, distances between individual stars are so vast that direct stellar crashes almost never occur.',
      },
    ],
    quiz: [
      {
        id: 'ga-q1',
        prompt: 'What observational surprise in spiral galaxy rotation curves pointed astronomers toward dark matter?',
        options: [
          'Outer stars orbit much faster than expected from visible stars and gas alone, keeping rotation curves nearly flat.',
          'Inner stars near the galactic center do not move at all.',
          'Spiral galaxies rotate backward compared to their central black holes.',
        ],
        correctIndex: 0,
        correctExplanation:
          'Flat outer rotation curves require enclosed mass M(<r) to keep increasing far beyond the bright disk, indicating a massive invisible dark matter halo.',
        optionFeedback: [
          'Correct: Sustained high orbital speeds at large radii imply substantial unseen gravitational mass surrounding the luminous disk.',
          'Incorrect: Stars near galactic centers orbit rapidly around dense nuclear bulges and central black holes.',
          'Incorrect: Rotation direction is simply a coordinate choice and does not by itself imply dark matter.',
        ],
      },
      {
        id: 'ga-q2',
        prompt: 'When two spiral galaxies like the Milky Way and Andromeda merge, what typically happens to their individual stars?',
        options: [
          'Almost all stars collide head-on and explode.',
          'Direct star-to-star collisions are virtually nonexistent because interstellar distances are enormous compared with stellar diameters.',
          'All stars immediately fall into the combined central black hole.',
        ],
        correctIndex: 1,
        correctExplanation:
          'Space between stars is millions of times wider than the stars themselves, so stars pass right past one another while gravitational tides scramble orbits and compress gas clouds into new star formation.',
        optionFeedback: [
          'Incorrect: Stars are tiny compared with the light-years separating them, making direct hits vanishingly rare.',
          'Correct: Stars sail past one another on reshaped gravitational trajectories, though interstellar gas clouds do collide and spark bursts of star birth.',
          'Incorrect: Central black holes dominate only the innermost parsecs, not the orbits of hundreds of billions of disk stars.',
        ],
      },
      {
        id: 'ga-q3',
        prompt: 'How do giant elliptical galaxies typically differ from spiral galaxies like Andromeda?',
        options: [
          'Ellipticals have flat blue gas disks filled with newborn O-type stars.',
          'Ellipticals are dominated by older stars on 3D orbits with very little cold gas for ongoing star formation.',
          'Ellipticals contain no central supermassive black holes.',
        ],
        correctIndex: 1,
        correctExplanation:
          'Giant ellipticals (like M87) generally finished most of their star formation billions of years ago and host older stellar populations moving in three-dimensional spheroidal orbits.',
        optionFeedback: [
          'Incorrect: Flat gas-rich disks with vigorous blue star formation are hallmarks of spiral galaxies, not ellipticals.',
          'Correct: Ellipticals are typically gas-poor, reddish-yellow systems shaped by past galactic mergers.',
          'Incorrect: Giant ellipticals actually host the largest known supermassive black holes—M87* weighs ~6.5 billion solar masses.',
        ],
      },
    ],
  },
  {
    id: 'exoplanet-detection',
    title: 'Exoplanets: Detection Methods & Habitable Zones',
    category: 'Exoplanets',
    difficulty: 'Intermediate',
    readMinutes: 5,
    summary:
      'Understand how transit photometry, radial velocity wobbles, and radiative equilibrium reveal thousands of planets orbiting distant stars.',
    introExplanation:
      'Since the first confirmed discovery of a planet orbiting a Sun-like star (51 Pegasi b in 1995), astronomers have cataloged more than 5,700 exoplanets—from scorching ultra-short-period gas giants to compact chains of temperate rocky worlds.',
    learningObjectives: [
      'Explain how combining transit depth and radial velocity reveals an exoplanet’s bulk density.',
      'Calculate how stellar luminosity, orbital distance, and Bond albedo shape radiative equilibrium temperature.',
      'Explain why an atmosphere’s greenhouse effect can dramatically alter surface habitability.',
    ],
    illustrationKey: 'exoplanet-transit',
    illustrationCaption:
      'Schematic transit light curve linking fractional starlight dip ΔF = (R_p / R_*)² to planet radius.',
    illustrationBasis: 'Simplified Scientific Diagram',
    sourceCitation: 'NASA Exoplanet Archive (Caltech/IPAC); Kopparapu et al. (2014)',
    relatedSceneId: 'trappist-1',
    relatedExplorerSlugs: ['trappist-1e', 'earth', 'jupiter'],
    relatedLabId: 'stellar',
    relatedSimulations: [
      {
        labId: 'stellar',
        presetId: 'trappist-1-star',
        title: 'Habitable Zone & Equilibrium Simulator',
        description: 'Adjust stellar mass, orbital distance, and Bond albedo to test surface temperature regimes.',
      },
    ],
    sections: [
      {
        heading: '1. Combining Transits & Radial Velocity Gives Density',
        body: 'The transit method detects periodic dips in starlight when a planet crosses its star’s disk, directly revealing planet radius (R_p) relative to the star. Meanwhile, the radial velocity method measures tiny Doppler shifts as the star wobbles around the system’s center of mass, revealing planetary mass. Dividing mass by volume yields bulk density—distinguishing dense rocky worlds from puffy hydrogen-rich mini-Neptunes.',
        formula: 'ΔF = (R_p / R_*)²',
        formulaLabel: 'Fractional starlight dip during a full planetary transit',
      },
      {
        heading: '2. Radiative Equilibrium vs. Greenhouse Reality',
        body: 'A planet’s baseline equilibrium temperature balances absorbed starlight against thermal radiation emitted back to space. Brighter clouds or ice raise Bond albedo (A), reflecting more energy and cooling the planet. Yet atmospheric greenhouse gases can add substantial warmth: Earth’s bare equilibrium temperature is 255 K (−18 °C), while greenhouse warming brings our surface average to 288 K (+15 °C).',
        formula: 'T_eq = 278.5 K · (1 − A)^(1/4) · L^(1/4) / √d',
        formulaLabel: 'Planetary radiative equilibrium temperature (L in L☉, d in AU)',
      },
      {
        heading: '3. Probing Distant Atmospheres',
        body: 'When starlight filters through an exoplanet’s atmospheric limb during transit, molecules absorb specific infrared wavelengths. Space observatories like JWST measure these transmission spectra to search for water vapor, carbon dioxide, methane, and clouds.',
      },
    ],
    quiz: [
      {
        id: 'ex-q1',
        prompt: 'Which physical property of an exoplanet is directly determined from the depth of its transit light curve?',
        options: [
          'Its radius relative to the host star',
          'Its exact atmospheric surface pressure',
          'Its internal magnetic field strength',
        ],
        correctIndex: 0,
        correctExplanation:
          'The fractional drop in brightness equals (R_planet / R_star)², giving the planet’s physical radius once the host star’s radius is known.',
        optionFeedback: [
          'Correct: Transit depth is directly proportional to the planet’s cross-sectional silhouette area divided by the star’s disk area.',
          'Incorrect: Surface pressure cannot be read from a broadband transit depth alone; it requires detailed spectroscopy.',
          'Incorrect: Magnetic fields do not block visible starlight during a transit.',
        ],
      },
      {
        id: 'ex-q2',
        prompt: 'Increasing a planet’s Bond albedo (making its clouds or ice brighter and more reflective) will:',
        options: [
          'Raise its radiative equilibrium temperature',
          'Lower its radiative equilibrium temperature',
          'Have no effect on its equilibrium temperature',
        ],
        correctIndex: 1,
        correctExplanation:
          'Higher albedo reflects more incoming starlight back to space, reducing absorbed flux (1 − A) and lowering T_eq.',
        optionFeedback: [
          'Incorrect: Reflecting more sunlight means less energy is absorbed to warm the planet.',
          'Correct: Because T_eq ∝ (1 − A)^(1/4), raising reflectivity A decreases equilibrium temperature.',
          'Incorrect: Reflectivity directly controls what fraction of incident starlight warms the world.',
        ],
      },
      {
        id: 'ex-q3',
        prompt: 'Why do astronomers combine radial velocity measurements with transit observations for the same exoplanet?',
        options: [
          'Together they provide both mass and radius, revealing bulk density and likely composition.',
          'Radial velocity alone gives exact color photographs of continents.',
          'Transits cannot measure orbital periods.',
        ],
        correctIndex: 0,
        correctExplanation:
          'Transits provide radius while radial velocity provides mass; dividing mass by volume tells astronomers whether a planet is rocky, icy, or gas-dominated.',
        optionFeedback: [
          'Correct: Knowing both mass and radius unlocks mean density—essential for telling rocky super-Earths from gaseous mini-Neptunes.',
          'Incorrect: Radial velocity measures stellar Doppler shifts, not resolved surface images.',
          'Incorrect: The interval between repeated transits measures orbital period with extreme precision.',
        ],
      },
    ],
  },
  {
    id: 'gravitational-lensing-optics',
    title: 'Gravitational Lensing: Cosmic Telescopes of Curved Space',
    category: 'Gravitational Lensing',
    difficulty: 'Intermediate',
    featured: true,
    readMinutes: 6,
    summary:
      'See how massive galaxies and clusters bend passing light rays, magnify faint background galaxies, and form glowing Einstein rings.',
    introExplanation:
      'In 1919, Arthur Eddington’s solar eclipse expedition confirmed Einstein’s bold prediction that the Sun’s gravity deflects background starlight twice as strongly as Newtonian intuition predicts. At cosmic scales, entire galaxies and dark matter clusters act as natural gravitational lenses.',
    learningObjectives: [
      'Explain why photons are deflected by gravity even though they have zero rest mass.',
      'Relate the Einstein radius (θ_E) to foreground lens mass (θ_E ∝ √M).',
      'Predict when a lensed background galaxy appears as double images, tangential arcs, or a full Einstein ring.',
    ],
    illustrationKey: 'lensing-optics',
    illustrationCaption:
      'Weak-field thin-lens optical geometry showing deflection angle α = 4GM/(c²b) and apparent sky-plane image positions.',
    illustrationBasis: 'Simplified Scientific Diagram',
    sourceCitation: 'Einstein (1936), Science; Schneider, Ehlers & Falco — Gravitational Lenses',
    relatedExplorerSlugs: ['sagittarius-a', 'm87-star', 'andromeda-galaxy'],
    relatedLabId: 'lensing',
    relatedSimulations: [
      {
        labId: 'lensing',
        presetId: 'einstein-ring',
        title: 'Gravitational Lensing Simulator',
        description: 'Sweep lens mass and source alignment offset to transform double images into a glowing Einstein ring.',
      },
    ],
    sections: [
      {
        heading: '1. Light Follows Curved Spacetime',
        body: 'In General Relativity, gravity is the curvature of spacetime caused by mass and energy. Even though photons have zero rest mass, they travel along null geodesics—the straightest paths through curved space. In the weak-field approximation, a light ray skimming a mass M at closest impact parameter b is bent inward by deflection angle α = 4GM / (c²b).',
        formula: 'α = 4GM / (c² · b)',
        formulaLabel: 'Einstein weak-field light deflection angle (radians)',
      },
      {
        heading: '2. Multiple Images & The Einstein Ring',
        body: 'Because telescopes trace arriving light backward along straight lines, a bent ray appears to originate from a displaced direction in the sky. When a foreground galaxy sits off-axis from a distant background galaxy, light takes two curved paths around opposite sides, producing two displaced images (θ₊ and θ₋). If the source aligns directly behind a symmetric lens (β = 0), rotational symmetry smears the light into a glowing circular Einstein Ring of angular radius θ_E.',
        formula: 'β = θ − θ_E² / θ   (with θ_E ∝ √M)',
        formulaLabel: 'Thin point-mass gravitational lens equation',
      },
      {
        heading: '3. Weighing Dark Matter & Magnifying the Early Universe',
        body: 'Because gravitational lensing responds to ALL gravitating mass—whether glowing stars or invisible dark matter—measuring an Einstein ring’s radius lets astronomers directly weigh foreground galaxies and clusters. Lensing also magnifies background galaxies behind massive clusters, letting Hubble and JWST inspect faint galaxies from the Universe’s first few hundred million years.',
      },
    ],
    quiz: [
      {
        id: 'gl-q1',
        prompt: 'Under what geometric alignment does a spherically symmetric gravitational lens form a complete Einstein Ring?',
        options: [
          'When the background source lies directly behind the center of the foreground lens (alignment offset β = 0).',
          'When the background source is placed as far off-axis as possible.',
          'Only when the foreground galaxy has zero dark matter.',
        ],
        correctIndex: 0,
        correctExplanation:
          'Perfect colinear alignment (β = 0) gives complete rotational symmetry around the lens axis, focusing deflected rays equally from every direction into a ring at radius θ_E.',
        optionFeedback: [
          'Correct: At β = 0, every azimuth around a symmetric lens bends light equally toward the observer, producing a full Einstein Ring.',
          'Incorrect: Far off-axis alignment produces weak deflection and asymmetric displaced images rather than a complete ring.',
          'Incorrect: Dark matter contributes directly to the lensing mass and actually enlarges the Einstein ring radius.',
        ],
      },
      {
        id: 'gl-q2',
        prompt: 'If a foreground lens mass is multiplied by 4 (keeping distances fixed), how does its Einstein angular radius θ_E change?',
        options: [
          'It doubles (2× larger, since θ_E ∝ √M).',
          'It quadruples (4× larger).',
          'It stays unchanged.',
        ],
        correctIndex: 0,
        correctExplanation:
          'In the weak-field thin-lens equation, θ_E scales with the square root of mass (√M), so quadrupling M doubles θ_E.',
        optionFeedback: [
          'Correct: θ_E ∝ √M, so 4× mass produces √4 = 2× the Einstein angular radius.',
          'Incorrect: The Einstein radius scales as √M, whereas the Schwarzschild radius scales linearly with M.',
          'Incorrect: Stronger gravity from a more massive lens deflects light at larger impact parameters, expanding θ_E.',
        ],
      },
      {
        id: 'gl-q3',
        prompt: 'Why is gravitational lensing uniquely valuable for studying dark matter in galaxy clusters?',
        options: [
          'Dark matter emits bright radio waves when lensed.',
          'Lensing deflection depends on total gravitating mass regardless of whether that mass emits light.',
          'Lensing works only when no ordinary stars are present.',
        ],
        correctIndex: 1,
        correctExplanation:
          'Spacetime curvature responds identically to luminous matter and invisible dark matter, allowing astronomers to map total mass distributions directly.',
        optionFeedback: [
          'Incorrect: Dark matter does not emit or absorb electromagnetic radiation like radio waves.',
          'Correct: Because gravity bends light based on total enclosed mass, lensing reveals both luminous and dark matter alike.',
          'Incorrect: Both ordinary matter (stars, hot gas) and dark matter bend light together.',
        ],
      },
    ],
  },
  {
    id: 'black-holes-relativity',
    title: 'Black Holes: Collapse, Accretion & Event Horizons',
    category: 'Black Holes',
    difficulty: 'Advanced',
    readMinutes: 7,
    summary:
      'Examine stellar-mass and supermassive black holes, Schwarzschild horizons, relativistic accretion disks, and Event Horizon Telescope imaging.',
    introExplanation:
      'Predicted mathematically by Karl Schwarzschild just months after Einstein published General Relativity, black holes have transformed from theoretical curiosities into directly observed astrophysical engines tracked via radio interferometry and gravitational waves.',
    learningObjectives: [
      'Calculate the Schwarzschild radius (R_s = 2GM/c²) for stellar and supermassive black holes.',
      'Distinguish the event horizon (1.0 R_s), photon sphere (1.5 R_s), and ISCO (3.0 R_s) for a non-rotating black hole.',
      'Explain how magnetized accretion disks shine brightly even though the black hole interior emits no light.',
    ],
    illustrationKey: 'black-hole-anatomy',
    illustrationCaption:
      'Radial anatomy of a non-rotating Schwarzschild black hole showing R_s, photon sphere (1.5 R_s), ISCO (3.0 R_s), and apparent shadow (~2.6 R_s radius).',
    illustrationBasis: 'Simplified Scientific Diagram',
    sourceCitation: 'Event Horizon Telescope Collaboration (2019, 2022); LIGO/Virgo/KAGRA',
    relatedSceneId: 'sagittarius-a',
    relatedExplorerSlugs: ['sagittarius-a', 'm87-star'],
    relatedLabId: 'relativity',
    relatedSimulations: [
      {
        labId: 'relativity',
        presetId: 'sgr-a',
        title: 'Black Hole Relativity Lab',
        description: 'Inspect horizon radius, photon sphere, time dilation, and tidal gradients for Cygnus X-1, Sgr A*, and M87*.',
      },
    ],
    sections: [
      {
        heading: '1. Stellar Collapse & The Schwarzschild Radius',
        body: 'When a massive star (>20 M☉) runs out of core nuclear fuel, gravity overwhelms even neutron degeneracy pressure and collapses the core within its Schwarzschild radius. Supermassive black holes weighing millions to billions of solar masses inhabit the centers of large galaxies, growing through gas accretion and hierarchical mergers.',
        formula: 'R_s = 2GM / c² ≈ 2.953 km · (M / M☉)',
        formulaLabel: 'Schwarzschild event horizon radius for a non-rotating mass M',
      },
      {
        heading: '2. Critical Radii Around a Schwarzschild Horizon',
        body: 'Even outside the event horizon (1.0 R_s), relativistic orbital mechanics diverges dramatically from Newton’s theory. At r = 3.0 R_s lies the Innermost Stable Circular Orbit (ISCO)—closer than this, no stable circular orbit for matter can exist and gas plunges rapidly inward. At r = 1.5 R_s lies the unstable photon sphere where light can loop around the black hole.',
      },
      {
        heading: '3. Luminous Accretion & Relativistic Jets',
        body: 'Although nothing escapes from inside R_s, infalling magnetized plasma forms a superheated accretion disk that radiates furiously across radio, optical, and X-ray bands. Spinning black holes like M87* can also twist magnetic field lines to launch narrow collimated plasma jets spanning thousands of light-years.',
      },
    ],
    quiz: [
      {
        id: 'bh-q1',
        prompt: 'What is the approximate Schwarzschild radius of a 10-solar-mass black hole?',
        options: ['~2.95 km', '~29.5 km', '~295,000 km'],
        correctIndex: 1,
        correctExplanation:
          'R_s scales linearly with mass: 10 × 2.953 km ≈ 29.5 km.',
        optionFeedback: [
          'Incorrect: ~2.95 km is the Schwarzschild radius of a 1-solar-mass object, not 10 solar masses.',
          'Correct: Because R_s = 2GM/c² scales linearly with M, 10 M☉ corresponds to ~29.5 km.',
          'Incorrect: 295,000 km would correspond to a ~100,000-solar-mass intermediate-mass black hole.',
        ],
      },
      {
        id: 'bh-q2',
        prompt: 'Where is the Innermost Stable Circular Orbit (ISCO) around a non-rotating Schwarzschild black hole?',
        options: ['1.0 R_s', '1.5 R_s', '3.0 R_s'],
        correctIndex: 2,
        correctExplanation:
          'For a non-rotating black hole, stable circular matter orbits exist only down to r = 3.0 R_s; inside 3.0 R_s orbits plunge inward.',
        optionFeedback: [
          'Incorrect: 1.0 R_s is the event horizon itself—matter cannot hover or orbit stably there.',
          'Incorrect: 1.5 R_s is the unstable photon sphere for light rays, not the stable orbit limit for matter.',
          'Correct: r = 3.0 R_s marks the Innermost Stable Circular Orbit (ISCO) in Schwarzschild geometry.',
        ],
      },
      {
        id: 'bh-q3',
        prompt: 'If light cannot escape a black hole, why are active galactic nuclei like M87* among the brightest objects in the Universe?',
        options: [
          'Light leaks out slowly through cracks in the event horizon.',
          'Superheated plasma in the exterior accretion disk and magnetic jets radiates intensely before crossing the horizon.',
          'Black holes generate visible light via hydrogen fusion at their surface.',
        ],
        correctIndex: 1,
        correctExplanation:
          'All observed radiation originates outside the event horizon, where gravitational potential energy heats turbulent accreting gas and powers relativistic jets.',
        optionFeedback: [
          'Incorrect: Classical light cannot escape from inside R_s, and the event horizon has no physical cracks.',
          'Correct: Friction, magnetic turbulence, and relativistic acceleration outside the horizon convert gravitational energy into brilliant radiation.',
          'Incorrect: Black holes have no material surface and do not sustain stellar nuclear fusion.',
        ],
      },
    ],
  },
  {
    id: 'spacetime-relativity',
    title: 'Space-Time & Relativity: Curved Geometry & Time Dilation',
    category: 'Space-Time & Relativity',
    difficulty: 'Advanced',
    readMinutes: 7,
    summary:
      'Explore Einstein’s equivalence principle, unified four-dimensional spacetime, gravitational time dilation, and experimental tests of relativity.',
    introExplanation:
      'Einstein’s Special and General Theories of Relativity overturned the idea of a rigid, unchanging cosmic stage with one universal clock. Instead, space and time weave into a single dynamic fabric—spacetime—whose geometry bends in response to mass and energy.',
    learningObjectives: [
      'State Einstein’s Equivalence Principle connecting uniform acceleration and local gravity.',
      'Calculate gravitational time dilation using dτ/dt = √(1 − R_s / r) and interpret gravitational redshift.',
      'Identify real-world and astronomical confirmations of General Relativity, from GPS satellites to gravitational waves.',
    ],
    illustrationKey: 'spacetime-dilation',
    illustrationCaption:
      'Gravitational time-dilation curve showing static clock rate dτ/dt falling steeply as radius approaches the event horizon R_s.',
    illustrationBasis: 'Simplified Scientific Diagram',
    sourceCitation: 'Einstein (1915); Ashby (2003); LIGO Scientific Collaboration (2016)',
    relatedSceneId: 'sagittarius-a',
    relatedExplorerSlugs: ['sagittarius-a', 'm87-star', 'crab-nebula'],
    relatedLabId: 'relativity',
    relatedSimulations: [
      {
        labId: 'relativity',
        presetId: 'sgr-a',
        title: 'Black Hole Relativity Lab',
        description: 'Slide probe altitude down toward 1.05 R_s to measure time dilation and gravitational redshift.',
      },
      {
        labId: 'lensing',
        presetId: 'double-image',
        title: 'Gravitational Lensing Lab',
        description: 'Visualize how curved spacetime bends null light trajectories around massive lenses.',
      },
    ],
    sections: [
      {
        heading: '1. The Equivalence Principle & Curved Spacetime',
        body: 'Inside a windowless sealed elevator, no local experiment can distinguish sitting stationary on Earth’s surface from accelerating upward at 9.81 m/s² in deep space—and free-falling inside an elevator feels indistinguishable from floating far from all gravity. From this Equivalence Principle, Einstein deduced that gravity is not an invisible tether across flat space, but the curvature of four-dimensional spacetime.',
      },
      {
        heading: '2. Gravitational Time Dilation & Redshift',
        body: 'In curved spacetime, clocks tick slower deeper inside a gravitational well. For a static clock at radius r outside a spherical mass with Schwarzschild radius R_s, proper time runs slower than a distant observer’s clock by √(1 − R_s / r). Photons climbing upward from that clock arrive stretched to lower frequency and longer wavelength—gravitational redshift.',
        formula: 'dτ / dt = √(1 − R_s / r)',
        formulaLabel: 'Gravitational time dilation in Schwarzschild spacetime',
      },
      {
        heading: '3. Precision Tests: GPS, Star S2 & Gravitational Waves',
        body: 'General Relativity is tested daily. GPS navigation satellites must compensate for ~38 microseconds per day of net relativistic clock offset or positioning errors would drift by ~11 kilometers every day. At strong-field extremes, ESO’s GRAVITY interferometer measured Star S2’s gravitational redshift skimming past Sagittarius A*, and LIGO/Virgo/KAGRA directly detect ripples in spacetime—gravitational waves—from merging black holes and neutron stars.',
      },
    ],
    quiz: [
      {
        id: 'sr-q1',
        prompt: 'At coordinate radius r = 2 R_s outside a non-rotating black hole, what is the static time-dilation factor dτ/dt?',
        options: ['0.500', '0.707 (1 / √2)', '1.000'],
        correctIndex: 1,
        correctExplanation:
          'Substituting r = 2 R_s gives √(1 − 1/2) = √0.5 ≈ 0.7071, meaning ~42.4 minutes pass locally per distant hour.',
        optionFeedback: [
          'Incorrect: You must take the square root of (1 − 1/2); 0.500 omits the square root.',
          'Correct: √(1 − 0.5) = √0.5 ≈ 0.7071.',
          'Incorrect: dτ/dt = 1.000 occurs only far away from the mass (r → ∞), not at 2 R_s.',
        ],
      },
      {
        id: 'sr-q2',
        prompt: 'What would happen to GPS navigation accuracy on Earth if engineers turned off relativistic clock corrections?',
        options: [
          'Nothing noticeable—relativity matters only near black holes.',
          'Position errors would accumulate by roughly 10+ kilometers every day.',
          'Satellites would immediately fall out of orbit.',
        ],
        correctIndex: 1,
        correctExplanation:
          'At light speed (~300,000 km/s), an uncorrected ~38 microsecond/day timing drift creates ~11.4 km of range error per day.',
        optionFeedback: [
          'Incorrect: Even Earth’s gentle gravity produces measurable microsecond-level timing shifts that precision navigation must correct.',
          'Correct: Because GPS converts nanosecond light-travel times into distances, ~38 μs/day of relativistic clock drift quickly produces kilometer-scale errors.',
          'Incorrect: Clock corrections affect timing signals, not the satellites’ physical orbits.',
        ],
      },
      {
        id: 'sr-q3',
        prompt: 'What happens to the wavelength of light climbing upward out of a deep gravitational well?',
        options: [
          'It stretches to longer, redder wavelengths (gravitational redshift).',
          'It compresses to shorter, bluer wavelengths (gravitational blueshift).',
          'Its wavelength remains completely unchanged.',
        ],
        correctIndex: 0,
        correctExplanation:
          'Climbing out of curved spacetime reduces photon frequency and stretches wavelength toward the red end of the spectrum.',
        optionFeedback: [
          'Correct: Outgoing photons lose energy climbing out of the gravitational potential, shifting toward longer wavelengths.',
          'Incorrect: Gravitational blueshift happens to light falling inward into a gravity well, not climbing outward.',
          'Incorrect: Gravitational redshift has been verified in laboratories (Pound–Rebka experiment) and around Sagittarius A*.',
        ],
      },
    ],
  },
];

export function getLessonBySlug(slug: string): AstronomyLesson | undefined {
  const normalized = slug.trim().toLowerCase();
  return ASTRONOMY_LESSONS.find((lesson) => lesson.id === normalized);
}
