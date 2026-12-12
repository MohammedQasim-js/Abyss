import type { CosmicJourney } from '@/lib/types';

export const COSMIC_JOURNEYS: CosmicJourney[] = [
  {
    id: 'into-the-abyss',
    aliases: ['event-horizon'],
    featured: true,
    title: 'Into the Abyss: A Journey Around a Black Hole',
    subtitle: 'Approach an event horizon step by step—from distant orbital gravity to extreme light bending and time dilation',
    durationLabel: '14 min',
    difficulty: 'Intermediate',
    imageKey: 'event_horizon',
    imageAlt: 'Relativistic black hole shadow surrounded by a glowing lensed accretion ring',
    overview:
      'Step aboard a virtual relativistic observatory approaching a supermassive black hole like Sagittarius A*. Experience how spacetime curves light trajectories, slows clocks, seals the event horizon, and splits reality between distant and infalling observers.',
    learningObjectives: [
      'Explain why a black hole’s exterior gravity obeys ordinary inverse-square physics far from its horizon.',
      'Visualize how spacetime curvature bends light paths, creating photon spheres and magnified shadows.',
      'Calculate and compare gravitational time dilation between a distant observer and a near-horizon probe.',
      'Define the event horizon as a one-way causal boundary in spacetime rather than a solid surface.',
      'Contrast what a distant telescope observes with what an infalling observer actually experiences.',
    ],
    chapters: [
      {
        id: 'abyss-1',
        chapterNumber: 1,
        title: 'The Approach',
        coordinateLabel: 'r = 100 R_s → 10 R_s · Exterior Field',
        distanceFromEarth: '26,670 light-years (Sagittarius A* analog)',
        narrative:
          'You cut the main thrusters far outside the glowing accretion disk. Ahead, a dark circular silhouette sits suspended against the starfield of the Galactic Center. Surprisingly, your navigation sensors report nothing exotic yet—out here, your spacecraft swings along a calm, predictable orbit just as it would around any star of the same total mass.',
        scientificExplanation:
          'A widespread misconception treats black holes as cosmic vacuum cleaners that pull everything inward regardless of distance. In General Relativity (Birkhoff’s theorem), the exterior gravitational field of a non-rotating, spherically symmetric mass M depends only on mass and distance. If the Sun were replaced by a 1-solar-mass black hole (Schwarzschild radius ~2.95 km), Earth would continue orbiting at 1 AU without falling in. Only as you descend within dozens of Schwarzschild radii (R_s = 2GM/c²) does gravitational curvature climb steeply enough to require relativistic corrections.',
        keyTakeaway:
          'Far outside the Schwarzschild radius, a black hole’s gravity matches that of any ordinary object with the same mass; extreme relativity appears as you approach compact scales near R_s.',
        scientificFact:
          'Sagittarius A* packs roughly 4.3 million solar masses inside an event horizon radius of ~12.7 million kilometers—smaller than Mercury’s orbit around the Sun.',
        sourceCitation: 'Event Horizon Telescope Collaboration (2022); GRAVITY Collaboration (2022)',
        representationBasis: 'Hybrid Artistic & Schematic',
        representationNote:
          'The background starfield and glowing accretion halo are artistic visual cues; the orbital speed and escape velocity readouts below use exact Schwarzschild/Newtonian radius scaling.',
        interactiveType: 'bh-approach',
        sceneLink: {
          sceneId: 'sagittarius-a',
          objectId: 'sgr-a-star',
          label: 'Inspect Sagittarius A* in 3D Explorer',
        },
        labLink: {
          labId: 'relativity',
          presetId: 'sgr-a',
          label: 'Open Black Hole Relativity Lab',
        },
        checkpoint: {
          question:
            'If our Sun were suddenly compressed into a 1-solar-mass black hole without changing its mass, what would happen to Earth’s orbit?',
          options: [
            'Earth would immediately spiral into the black hole.',
            'Earth’s orbit would remain unchanged because the gravitational field at 1 AU depends only on the central mass.',
            'Earth would break free into interstellar space.',
          ],
          correctIndex: 1,
          explanation:
            'Outside the Schwarzschild radius (~2.95 km for 1 M☉), the exterior gravitational pull of a 1-solar-mass black hole is identical to that of the Sun.',
          optionFeedback: [
            'Incorrect: Black holes do not exert extra suction beyond their mass. At 1 AU, the gravitational pull of 1 solar mass is unchanged.',
            'Correct: By Birkhoff’s theorem and Newtonian gravity at large distances, a 1 M☉ black hole produces the exact same orbital pull at 1 AU as the Sun.',
            'Incorrect: No mass was lost, so the inward centripetal gravity binding Earth’s orbit remains intact.',
          ],
        },
      },
      {
        id: 'abyss-2',
        chapterNumber: 2,
        title: 'The Bending of Light',
        coordinateLabel: 'r = 5.2 R_s → 1.5 R_s · Photon Sphere',
        distanceFromEarth: 'Strong-Field Lensing Zone',
        narrative:
          'Moving closer, the distant background stars stop sitting still. As your view sweeps past the black hole, stars behind it stretch into bright curved arcs, duplicate into mirror images, and ring the dark silhouette in a shimmering halo. Even the far side of the accretion disk appears lifted above and below the shadow, bent over the top of curved space.',
        scientificExplanation:
          'Photons carry zero rest mass, yet they follow the straightest possible paths (null geodesics) through curved spacetime. Near a black hole, spacetime curves so strongly that light bends dramatically around the mass—a phenomenon called gravitational lensing. At the photon sphere (r = 1.5 R_s for a non-rotating Schwarzschild black hole), light can travel in unstable circular orbits. Any photon aiming closer than the critical impact parameter b_crit ≈ 2.60 R_s spirals inward to capture, causing the black hole’s dark shadow seen by distant telescopes to span ~5.2 R_s across—more than twice the coordinate horizon diameter.',
        keyTakeaway:
          'Gravity bends light because mass curves spacetime itself; strong lensing wraps background starlight into arcs and enlarges a black hole’s apparent shadow to ~5.2 R_s.',
        scientificFact:
          'The Event Horizon Telescope resolved the bright lensed photon ring surrounding the shadows of both M87* (2019) and Sagittarius A* (2022), matching General Relativity’s shadow-size prediction.',
        sourceCitation: 'Event Horizon Telescope Collaboration (2019, 2022); Misner, Thorne & Wheeler',
        representationBasis: 'Simplified Scientific Model',
        representationNote:
          'The ray-bending visualizer illustrates weak-to-strong deflection geometry and the critical capture threshold (~2.6 R_s) in a 2D cross-section rather than solving full 3D rotating Kerr geodesics.',
        interactiveType: 'bh-lensing',
        labLink: {
          labId: 'lensing',
          presetId: 'einstein-ring',
          label: 'Experiment in Gravitational Lensing Lab',
        },
        checkpoint: {
          question:
            'Why does a black hole’s dark shadow appear roughly 2.6 times wider than its Schwarzschild radius to a distant telescope?',
          options: [
            'Strong gravitational lensing bends and captures grazing light rays approaching within an impact parameter of ~2.6 R_s.',
            'Thick interstellar dust always expands the shadow evenly.',
            'Radio telescopes cannot focus sharply enough to see the real edge.',
          ],
          correctIndex: 0,
          explanation:
            'Photons passing closer than the critical impact parameter (√27/2 · R_s ≈ 2.60 R_s) are deflected into the horizon rather than escaping to our telescopes, widening the dark silhouette.',
          optionFeedback: [
            'Correct: Light rays skimming closer than ~2.60 R_s bend sharply into the black hole, forming an apparent shadow diameter of ~5.2 R_s.',
            'Incorrect: Millimeter-wavelength radio observations penetrate foreground dust; the enlarged shadow comes from spacetime curvature itself.',
            'Incorrect: Even an ideal telescope with infinite resolution would still observe the ~5.2 R_s shadow dictated by null geodesics.',
          ],
        },
      },
      {
        id: 'abyss-3',
        chapterNumber: 3,
        title: 'Time Runs Differently',
        coordinateLabel: 'dτ / dt = √(1 − R_s / r) · Relativistic Clock Shift',
        distanceFromEarth: 'Deep Gravitational Potential Well',
        narrative:
          'You deploy a stationary beacon probe hovering deep inside the gravity well while your main ship holds safely far away. Inside the probe, its onboard atomic clock ticks normally—one second feels like one second. Yet when you compare timestamped radio pulses beamed back to your ship, every minute on the probe takes dramatically longer on your distant chronometer, and the probe’s bright cyan laser shifts toward deep red.',
        scientificExplanation:
          'General Relativity shows that time itself flows more slowly deeper inside a gravitational potential well. For a stationary observer hovering at coordinate radius r outside a non-rotating Schwarzschild black hole, proper time dτ relates to distant coordinate time dt by dτ / dt = √(1 − R_s / r). At r = 2 R_s, the hovering clock ticks at 70.7% of the distant rate (42.4 minutes per distant hour). At r = 1.05 R_s, it slows to just 21.8% (13.1 minutes per distant hour). Climbing out of the gravity well also stretches photon wavelengths—gravitational redshift—which astronomers directly measured in the orbit of Star S2 around Sagittarius A*.',
        keyTakeaway:
          'Gravitational time dilation is a real geometric effect of curved spacetime—not a mechanical clock malfunction—verified from everyday GPS satellites to stars orbiting Sagittarius A*.',
        scientificFact:
          'GPS satellites orbit ~20,200 km above Earth where gravity is slightly weaker, causing their atomic clocks to run ~45 microseconds/day faster from gravitational time dilation (net +38 μs/day after velocity effects).',
        sourceCitation: 'Einstein (1915); Ashby (2003), Living Reviews in Relativity; GRAVITY Collaboration (2018)',
        representationBasis: 'Simplified Scientific Model',
        representationNote:
          'The twin clock simulator computes the exact non-rotating Schwarzschild static time-dilation factor dτ/dt = √(1 − R_s/r); real astrophysical black holes also spin (Kerr metric).',
        interactiveType: 'bh-time-dilation',
        labLink: {
          labId: 'relativity',
          presetId: 'sgr-a',
          label: 'Compare Clocks in Relativity Lab',
        },
        checkpoint: {
          question:
            'How does time pass for an astronaut hovering close to a black hole compared with a colleague far away?',
          options: [
            'The hovering astronaut feels themselves moving in slow motion inside the cabin.',
            'Time feels normal locally to both, yet fewer seconds elapse on the hovering astronaut’s clock than on the distant clock.',
            'Both clocks stay perfectly synchronized until the astronaut crosses the horizon.',
          ],
          correctIndex: 1,
          explanation:
            'Every observer experiences local proper time at 1 second per second, but comparing clocks across different gravitational potentials reveals that the deeper clock accumulates less elapsed time.',
          optionFeedback: [
            'Incorrect: Local physics and heartbeat always feel normal to the hovering astronaut; the discrepancy appears when comparing clocks with a distant observer.',
            'Correct: Both observers experience normal local time, while dτ/dt = √(1 − R_s/r) causes the deeper clock to record fewer elapsed seconds relative to the distant clock.',
            'Incorrect: Gravitational time dilation grows continuously at every radius outside the horizon—it is even measurable on Earth.',
          ],
        },
      },
      {
        id: 'abyss-4',
        chapterNumber: 4,
        title: 'The Event Horizon',
        coordinateLabel: 'r = 1.00 R_s · Causal Boundary',
        distanceFromEarth: 'Point of No Return',
        narrative:
          'You reach the edge of the abyss: r = R_s. There is no wall, no glowing barrier, and no warning sign painted across space. Yet here, the geometry of space and time tilts past a decisive threshold. Shine a flashlight directly outward, and its beam cannot climb away—every future path permitted by physics now points strictly inward.',
        scientificExplanation:
          'The event horizon is not a physical shell; it is a one-way causal boundary in spacetime located at the Schwarzschild radius R_s = 2GM/c² for a non-rotating black hole. In spacetime diagrams, all possible future paths of light and matter lie inside a "future light cone." Far from a black hole, light cones stand upright so signals can travel either inward or outward. Approaching the horizon, spacetime curvature tilts every light cone inward until, at r = R_s, even the outermost edge of the light cone runs parallel to the horizon—and inside r < R_s, the entire future light cone points toward smaller radius. Escaping would require traveling faster than light—equivalent to traveling backward in time.',
        keyTakeaway:
          'Nothing—not even light—can escape from inside the event horizon because spacetime curvature tips all possible future trajectories strictly inward.',
        scientificFact:
          'A black hole’s event horizon radius scales linearly with mass: R_s ≈ 2.953 km per solar mass, so a 6.5-billion-solar-mass giant like M87* has an event horizon wider than Pluto’s entire orbit.',
        sourceCitation: 'Schwarzschild (1916); Kip Thorne — Black Holes and Time Warps',
        representationBasis: 'Simplified Scientific Model',
        representationNote:
          'The light-cone diagram is an illustrative 1+1D radial spacetime schematic showing how causal directions tilt inward near R_s; it simplifies full 4D curved spacetime coordinates.',
        interactiveType: 'bh-event-horizon',
        labLink: {
          labId: 'relativity',
          presetId: 'm87-star',
          label: 'Inspect M87* Horizon Scale in Lab',
        },
        checkpoint: {
          question: 'Why can light not escape from inside a black hole’s event horizon?',
          options: [
            'A dense shell of dark matter at the horizon absorbs every photon.',
            'Spacetime curvature tips all future light cones inward, so no outward-going light path exists from inside r < R_s.',
            'Photons slow down to zero speed inside a black hole.',
          ],
          correctIndex: 1,
          explanation:
            'Inside the event horizon, spacetime geometry forces every causal future trajectory—even rays moving locally at speed c—toward smaller radius.',
          optionFeedback: [
            'Incorrect: The event horizon is empty space—there is no material barrier or dark-matter wall blocking photons.',
            'Correct: Curved spacetime tilts every future-directed null geodesic inward at r ≤ R_s, leaving no escape trajectory to the exterior universe.',
            'Incorrect: Photons always travel locally at the speed of light c; it is the orientation of spacetime itself that prevents outward escape.',
          ],
        },
      },
      {
        id: 'abyss-5',
        chapterNumber: 5,
        title: "The Observer's Perspective",
        coordinateLabel: 'Distant Frame vs. Free-Fall Frame · Journey Synthesis',
        distanceFromEarth: 'Comparative Relativity',
        narrative:
          'Now step back and witness the strangest paradox of the expedition—two observers watching the exact same plunge tell completely different stories. From your safe ship far away, a probe falling toward the horizon appears to slow down, freeze just above the black edge, and fade into deep infrared silence. Yet from the probe’s own camera, it crosses the horizon smoothly in finite time with no pause at all.',
        scientificExplanation:
          'Both accounts are simultaneously true in General Relativity because each observer measures along a different spacetime trajectory. For the distant observer, light emitted progressively closer to R_s takes longer and longer to climb out and arrives exponentially redshifted, so the distant telescope never receives a photon emitted from r ≤ R_s. Meanwhile, the infalling observer crosses the event horizon in finite proper time τ. What the infalling observer feels depends sharply on mass: tidal stretching at the horizon scales as 1/M². Near a 10-solar-mass stellar black hole, extreme tidal gradients shred matter far outside the horizon; at a supermassive black hole like M87* (6.5 billion M☉), tidal forces at the horizon are gentler than Earth’s ocean tides.',
        keyTakeaway:
          'Relativity replaces one absolute universal clock with observer-dependent frames: distant observers see freezing and redshift at the horizon, while free-falling observers cross in finite proper time.',
        scientificFact:
          'At a 10 M☉ black hole’s horizon, the tidal acceleration gradient exceeds 10⁸ m/s² per meter, whereas at M87*’s horizon it is less than 10⁻⁹ m/s² per meter.',
        sourceCitation: 'Misner, Thorne & Wheeler — Gravitation; EHT Collaboration (2019)',
        representationBasis: 'Artistic Visualization',
        representationNote:
          'The split perspective comparator uses schematic visual storytelling to contrast distant coordinate time against local free-fall proper time; no probe has physically crossed an event horizon.',
        interactiveType: 'bh-observer-perspectives',
        sceneLink: {
          sceneId: 'sagittarius-a',
          objectId: 'star-s2',
          label: 'Watch Star S2 Orbit Sgr A* in 3D',
        },
        labLink: {
          labId: 'relativity',
          presetId: 'sgr-a',
          label: 'Compare Tidal Forces in Relativity Lab',
        },
        checkpoint: {
          question:
            'What does a distant observer see as a probe falls toward a black hole’s event horizon?',
          options: [
            'The probe appears to accelerate instantly to infinite speed and vanish in a flash of gamma rays.',
            'The probe appears to slow down, grow dimmer and redshifted, and fade out just outside the horizon.',
            'The probe bounces elastically off the horizon back into space.',
          ],
          correctIndex: 1,
          explanation:
            'Because outgoing photons emitted near R_s take progressively longer to escape and lose energy to gravitational redshift, distant observers see the probe slow, redden, and dim before fading from view.',
          optionFeedback: [
            'Incorrect: Outgoing signals experience extreme time dilation and redshift—they never appear to speed up or blueshift to a distant observer.',
            'Correct: Gravitational redshift and diverging light-travel time make the probe appear to slow, redden, and dim asymptotically at the horizon.',
            'Incorrect: The event horizon is not a solid surface; free-falling objects do not bounce off it.',
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'abyss-q1',
        prompt:
          'How does the gravitational pull of a 1-solar-mass black hole at 1 AU compare with the Sun’s pull at 1 AU?',
        options: [
          'It is thousands of times stronger because black holes are denser.',
          'It is identical, because exterior gravity at 1 AU depends on enclosed mass and distance.',
          'It is weaker because light cannot escape the black hole.',
        ],
        correctIndex: 1,
        correctExplanation:
          'At distances outside the Schwarzschild radius, the gravitational field of a spherical mass depends only on total mass M and radius r—so a 1 M☉ black hole pulls identically to a 1 M☉ star at 1 AU.',
        optionFeedback: [
          'Incorrect: Higher density lets you get closer to the center, where gravity becomes extreme, but at a fixed distance of 1 AU the total enclosed mass is still 1 M☉.',
          'Correct: Exterior gravity depends on total mass and distance, not how compactly that mass is packed inside the sphere.',
          'Incorrect: Gravity does not rely on escaping starlight; the spacetime curvature from 1 M☉ persists unchanged.',
        ],
      },
      {
        id: 'abyss-q2',
        prompt:
          'At coordinate radius r = 2 R_s outside a non-rotating black hole, how does a hovering clock tick relative to a distant clock?',
        options: [
          'At the exact same rate (1.00×)',
          'At ~0.707× the distant clock rate (√(1 − 1/2))',
          'It stops completely (0.00×)',
        ],
        correctIndex: 1,
        correctExplanation:
          'Plugging r = 2 R_s into dτ/dt = √(1 − R_s/r) yields √(1 − 0.5) = √0.5 ≈ 0.7071, meaning ~42.4 minutes pass locally per distant hour.',
        optionFeedback: [
          'Incorrect: Only far away (r → ∞) does dτ/dt approach 1.00. At r = 2 R_s, gravitational time dilation is already substantial.',
          'Correct: dτ/dt = √(1 − 1/2) = √0.5 ≈ 0.707, so the hovering clock runs noticeably slower than the distant observer’s clock.',
          'Incorrect: The static time-dilation factor approaches zero only as r approaches the event horizon (r → 1.0 R_s), not at 2 R_s.',
        ],
      },
      {
        id: 'abyss-q3',
        prompt:
          'Which statement accurately distinguishes the event horizon from the photon sphere around a Schwarzschild black hole?',
        options: [
          'The event horizon sits at 1.0 R_s (one-way causal boundary), while the unstable photon sphere sits outside it at 1.5 R_s.',
          'The photon sphere is inside the event horizon at 0.5 R_s.',
          'They are two names for the exact same radius.',
        ],
        correctIndex: 0,
        correctExplanation:
          'For a non-rotating black hole, the event horizon lies at r = 1.0 R_s, whereas photons can orbit unstably outside it at r = 1.5 R_s.',
        optionFeedback: [
          'Correct: At 1.5 R_s light can orbit unstably outside the horizon, while 1.0 R_s marks the one-way event horizon.',
          'Incorrect: Inside 1.0 R_s no circular orbits—even for photons—can exist because all future paths point inward.',
          'Incorrect: They occur at distinct radii (1.0 R_s vs. 1.5 R_s) and play different physical roles.',
        ],
      },
      {
        id: 'abyss-q4',
        prompt:
          'Where are tidal stretching forces at the event horizon gentler for an infalling observer?',
        options: [
          'At a 5-solar-mass stellar black hole.',
          'At a supermassive black hole like M87* (billions of solar masses).',
          'Tidal forces at the event horizon are identical for every black hole.',
        ],
        correctIndex: 1,
        correctExplanation:
          'Because R_s scales with M while tidal gradient scales as M / R_s³ ∝ 1 / M², far more massive black holes have dramatically gentler tidal stretching at their event horizons.',
        optionFeedback: [
          'Incorrect: Smaller black holes have compact horizons very close to their center, producing lethal tidal gradients far outside R_s.',
          'Correct: Tidal force at the horizon drops as 1 / M², making a supermassive black hole’s horizon surprisingly gentle to cross.',
          'Incorrect: Horizon radius grows linearly with mass, spreading out the gravitational gradient over billions of kilometers for supermassive black holes.',
        ],
      },
    ],
  },
  {
    id: 'outer-giants',
    title: 'Voyage to the Outer Giants',
    subtitle: 'From Earth’s orbit past the frost line to Saturn’s rings and interstellar space',
    durationLabel: '12 min',
    difficulty: 'Beginner',
    imageKey: 'outer_giants',
    imageAlt: 'Backlit view across Saturn and its golden ring plane',
    overview:
      'Trace the path of humanity’s deep-space reconnaissance missions. Understand why rocky worlds formed close to the Sun while colossal gas giants, ocean moons, and razor-thin rings dominate the outer Solar System.',
    learningObjectives: [
      'Explain how the protoplanetary frost line separated rocky inner worlds from outer gas giants.',
      'Understand why Jupiter’s gravitational resonances kept the Main Asteroid Belt from forming a planet.',
      'Describe how tidal heating sustains subsurface liquid oceans on moons like Europa.',
      'Explain how Saturn’s Roche limit maintains its ring system and where the heliopause begins.',
    ],
    chapters: [
      {
        id: 'og-1',
        chapterNumber: 1,
        title: 'Leaving the Terrestrial Zone',
        coordinateLabel: '1.00 AU · Ecliptic Plane',
        distanceFromEarth: '0.00 AU (Departure)',
        narrative:
          'Your deep-space probe climbs away from Earth’s blue horizon toward the outer Solar System. Looking back at Mercury, Venus, Earth, and Mars, every inner world is small, dense, and forged from rock and metal.',
        scientificExplanation:
          'Inside roughly 2.7 AU of the young Sun, intense solar heating kept volatile compounds such as water, ammonia, and methane in vapor form. Only high-melting-point silicates and iron-nickel alloys could condense into solid grains, capping the mass of inner planetesimals before the solar wind dispersed the primordial disk.',
        keyTakeaway:
          'Temperature gradients in the protoplanetary disk explain why inner planets are compact and rocky.',
        scientificFact:
          'Escape velocity from Earth’s surface is 11.19 km/s, yet interplanetary spacecraft save fuel using Hohmann transfer ellipses and planetary gravity assists.',
        sourceCitation: 'NASA JPL Basics of Space Flight',
        representationBasis: 'Artistic Visualization',
        representationNote:
          'Scene backdrop illustrates the outer-planet aesthetic; orbital distances and frost-line physics reflect standard Solar System formation models.',
        sceneLink: { sceneId: 'solar-system', objectId: 'earth', label: 'Inspect Inner Solar System' },
        labLink: { labId: 'orbital', presetId: 'earth', label: 'Open Orbital Mechanics Lab' },
        checkpoint: {
          question: 'Why did rocky planets form in the inner Solar System instead of gas giants?',
          options: [
            'High temperatures near the young Sun prevented ices from condensing into massive cores.',
            'Jupiter’s gravity pulled all the rock inward toward the Sun.',
            'The inner disk contained zero hydrogen or helium gas.',
          ],
          correctIndex: 0,
          explanation:
            'Inside the protoplanetary frost line (~2.7 AU), only metals and silicates stayed solid, limiting core mass before gas dispersed.',
          optionFeedback: [
            'Correct: Warm inner-disk temperatures vaporized ices, leaving only rocky and metallic solids to build smaller terrestrial planets.',
            'Incorrect: Jupiter formed farther out and did not herd all rocky material into the inner Solar System.',
            'Incorrect: Hydrogen and helium dominated the entire nebula, but inner rocky cores lacked enough gravity to trap thick gas envelopes.',
          ],
        },
      },
      {
        id: 'og-2',
        chapterNumber: 2,
        title: 'Crossing the Frost Line & Asteroid Belt',
        coordinateLabel: '2.2 – 3.2 AU · Main Belt',
        distanceFromEarth: '1.7 AU outward',
        narrative:
          'Passing Mars, you cross into the Main Asteroid Belt. Contrary to cinema depictions of dodging crowded boulders, your spacecraft sails through vast emptiness—the nearest sizable asteroid is over a million kilometers away.',
        scientificExplanation:
          'Between Mars and Jupiter lies a sparse torus of ancient planetesimals that never merged into a single world. Periodic gravitational tugs (orbital resonances) from massive Jupiter pumped up asteroid eccentricities and relative speeds, turning gentle coalescing mergers into shattering collisions.',
        keyTakeaway:
          'Jupiter’s gravitational resonances excited asteroid velocities, preventing them from accreting into a planet.',
        scientificFact:
          'The entire Main Asteroid Belt totals only about 3% of the mass of Earth’s Moon, with dwarf planet Ceres making up nearly a third.',
        sourceCitation: 'NASA Dawn Mission Archive',
        representationBasis: 'Artistic Visualization',
        representationNote:
          'Visual imagery is atmospheric storytelling; the asteroid spacing and total mass facts reflect NASA Dawn mission measurements.',
        sceneLink: { sceneId: 'solar-system', objectId: 'mars', label: 'View Belt in 3D Explorer' },
        checkpoint: {
          question: 'What prevented the Main Asteroid Belt from forming a full-sized planet?',
          options: [
            'The belt lies inside the Sun’s Roche limit.',
            'Gravitational perturbations from Jupiter increased relative collision speeds.',
            'A passing comet stripped away its core.',
          ],
          correctIndex: 1,
          explanation:
            'Orbital resonances with massive Jupiter pumped asteroid eccentricities, turning mergers into destructive impacts.',
          optionFeedback: [
            'Incorrect: The Sun’s Roche limit is very close to the solar surface, far inside Mercury’s orbit.',
            'Correct: Jupiter’s repeating gravitational kicks stirred asteroid orbits so collisions broke bodies apart instead of building a planet.',
            'Incorrect: Comets have negligible mass compared to planetary embryos and could not disrupt the entire belt.',
          ],
        },
      },
      {
        id: 'og-3',
        chapterNumber: 3,
        title: 'Jupiter’s Magnetosphere & Ocean Moons',
        coordinateLabel: '5.20 AU · Jovian System',
        distanceFromEarth: '4.2 AU outward',
        narrative:
          'Beyond the frost line, banded cloud decks of Jupiter fill the viewport. Orbiting its equator are icy worlds like Europa—frozen white on the surface, yet concealing vast dark oceans heated from within.',
        scientificExplanation:
          'Beyond the frost line, abundant water ice allowed planetary cores to grow past ~10 Earth masses rapidly enough to gravitationally capture vast envelopes of hydrogen and helium. Around Jupiter, Europa’s 4:2:1 orbital resonance with Io and Ganymede keeps its orbit slightly elliptical, flexing its interior and generating tidal heat.',
        keyTakeaway:
          'Tidal heating allows subsurface liquid oceans to exist far outside a star’s classical habitable zone.',
        scientificFact:
          'Europa’s salty ocean beneath its 15–25 km ice shell likely holds roughly twice the volume of all Earth’s oceans combined.',
        sourceCitation: 'NASA Galileo & Europa Clipper Science Overview',
        representationBasis: 'Artistic Visualization',
        representationNote:
          'Backdrop imagery is illustrative; ocean depth estimates come from Galileo magnetometer induction measurements.',
        sceneLink: { sceneId: 'solar-system', objectId: 'jupiter', label: 'Focus on Jupiter in 3D' },
        checkpoint: {
          question: 'What primary energy source keeps Europa’s subsurface ocean liquid at 5.2 AU?',
          options: [
            'Direct sunlight penetrating deeply through its ice shell.',
            'Tidal flexing driven by orbital resonance with Io and Ganymede.',
            'Chemical combustion inside its crust.',
          ],
          correctIndex: 1,
          explanation:
            'Because Europa’s orbit stays slightly eccentric through its resonance with Io and Ganymede, Jupiter’s changing tidal pull flexes and heats its interior.',
          optionFeedback: [
            'Incorrect: At 5.2 AU sunlight is ~27 times weaker than at Earth and cannot penetrate kilometers of solid ice.',
            'Correct: Orbital resonance prevents Europa’s orbit from circularizing, continuously flexing its rock and ice via tidal friction.',
            'Incorrect: Sustained chemical combustion requires free oxygen and fuel reserves that do not exist at planetary heating scales.',
          ],
        },
      },
      {
        id: 'og-4',
        chapterNumber: 4,
        title: 'Saturn’s Razor-Thin Ring Plane',
        coordinateLabel: '9.54 AU · Saturnian System',
        distanceFromEarth: '8.5 AU outward',
        narrative:
          'Approaching Saturn, sunlight skims across an immense sheet of shimmering water ice. Though the main rings stretch hundreds of thousands of kilometers across, their vertical thickness averages only tens of meters.',
        scientificExplanation:
          'Saturn’s rings consist of billions of individual water-ice particles orbiting inside the planet’s Roche limit—the critical distance where Saturn’s differential tidal gravity overcomes an icy body’s own self-gravity. Collisions damp vertical motion while conserving orbital angular momentum, flattening the debris into a razor-thin disk.',
        keyTakeaway:
          'Planetary rings obey the same Roche-limit tidal physics and angular momentum conservation as protoplanetary disks.',
        scientificFact:
          'If Saturn’s ring system were scaled down to the width of a soccer field, its thickness would be thinner than a single sheet of tissue paper.',
        sourceCitation: 'NASA/ESA Cassini-Huygens Mission',
        representationBasis: 'Artistic Visualization',
        representationNote:
          'Cover imagery is a stylized space rendering; ring thickness and composition derive from Cassini radio occultations.',
        sceneLink: { sceneId: 'saturn-rings', objectId: 'saturn-detail', label: 'Explore Saturn in 3D' },
        checkpoint: {
          question: 'Why don’t Saturn’s ring particles coalesce into one large moon?',
          options: [
            'Saturn’s tidal gravity inside the Roche limit tears fragile icy aggregates apart.',
            'Saturn’s magnetic field repels neutral water ice.',
            'The rings are a single solid rigid sheet.',
          ],
          correctIndex: 0,
          explanation:
            'Inside the Roche limit, differential gravitational pull across a loose icy aggregate exceeds its self-gravity, preventing a large moon from assembling.',
          optionFeedback: [
            'Correct: Tidal shear inside the Roche limit continually disrupts loose clumps before they can coalesce into a single moon.',
            'Incorrect: Water ice is electrically neutral and unaffected by Saturn’s magnetic field at ring scales.',
            'Incorrect: Spectroscopy and spacecraft flybys prove the rings are billions of independent orbiting ice particles, not a solid plate.',
          ],
        },
      },
      {
        id: 'og-5',
        chapterNumber: 5,
        title: 'The Heliopause & Interstellar Medium',
        coordinateLabel: '~120–165 AU · Outer Heliosphere',
        distanceFromEarth: '22+ light-hours away',
        narrative:
          'Far beyond Neptune and the icy Kuiper Belt, the Sun shrinks to an intense pinpoint of light. Out here, the supersonic solar wind finally slows and yields to the plasma of interstellar space.',
        scientificExplanation:
          'The Sun’s magnetic bubble—the heliosphere—is carved out by the outward-streaming solar wind. Around ~120 AU lies the heliopause, where outward solar wind pressure balances the pressure of the local interstellar medium. Voyager 1 (2012) and Voyager 2 (2018) both crossed this boundary while remaining well inside the Sun’s far-reaching gravitational grip on the Oort Cloud.',
        keyTakeaway:
          'The heliopause marks the edge of the Sun’s plasma bubble, while the Sun’s gravity still reaches far out to the Oort Cloud.',
        scientificFact:
          'Radio signals traveling at the speed of light take over 22 hours one way to reach Earth from Voyager 1 at >165 AU.',
        sourceCitation: 'NASA JPL Voyager Interstellar Mission',
        representationBasis: 'Artistic Visualization',
        representationNote:
          'Interstellar plasma boundaries are invisible to human eyes; Voyager measured the crossing using plasma-wave and cosmic-ray instruments.',
        sceneLink: { sceneId: 'saturn-rings', objectId: 'cassini-probe', label: 'Inspect Deep-Space Orbiter' },
        checkpoint: {
          question: 'What defines the heliopause crossed by Voyager 1 and Voyager 2?',
          options: [
            'The orbit of Pluto.',
            'The boundary where solar wind pressure balances the interstellar medium.',
            'The outer edge where the Sun’s gravity drops to zero.',
          ],
          correctIndex: 1,
          explanation:
            'At the heliopause (~120 AU), the outward pressure of the solar wind gives way to interstellar plasma, though solar gravity still binds distant Oort Cloud comets.',
          optionFeedback: [
            'Incorrect: Pluto orbits between ~30 and 49 AU, well inside the ~120 AU heliopause.',
            'Correct: The heliopause is the pressure-balance boundary between the solar wind and interstellar plasma.',
            'Incorrect: Gravity follows an inverse-square law and never abruptly drops to zero; the Oort Cloud remains gravitationally bound far beyond the heliopause.',
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'og-q1',
        prompt: 'What physical boundary in the young Solar System explains why gas giants grew far from the Sun?',
        options: [
          'The frost line, beyond which water and other ices condensed into abundant solid building blocks.',
          'The Moon’s orbital radius.',
          'The heliopause at 120 AU.',
        ],
        correctIndex: 0,
        correctExplanation:
          'Beyond the frost line (~2.7 AU), solid ices dramatically boosted available core-building material, enabling cores massive enough to capture hydrogen and helium.',
        optionFeedback: [
          'Correct: Frozen volatiles added abundant solid mass beyond ~2.7 AU, allowing rapid growth of giant planet cores.',
          'Incorrect: The Earth–Moon system is tiny compared to the AU-scale temperature gradient of the protoplanetary disk.',
          'Incorrect: Gas giants formed between 5 and 30 AU, well inside the 120 AU heliopause.',
        ],
      },
      {
        id: 'og-q2',
        prompt: 'Why can Europa harbor a liquid ocean despite orbiting 5.2 AU from the Sun?',
        options: [
          'Europa has an internal nuclear fusion core.',
          'Tidal flexing driven by its orbital resonance with Io and Ganymede heats its interior.',
          'Europa is closer to the Sun than Mars.',
        ],
        correctIndex: 1,
        correctExplanation:
          'Gravitational resonances preserve Europa’s slight orbital eccentricity, so Jupiter’s varying tidal pull continually flexes and warms its interior.',
        optionFeedback: [
          'Incorrect: Moons are far too small to reach the core temperatures and pressures needed for nuclear fusion.',
          'Correct: Tidal dissipation supplies internal heat beneath Europa’s insulating ice shell.',
          'Incorrect: Mars orbits at ~1.5 AU, whereas Europa orbits Jupiter at ~5.2 AU.',
        ],
      },
      {
        id: 'og-q3',
        prompt: 'What happens to a loose icy moonlet if it drifts inside Saturn’s Roche limit?',
        options: [
          'It freezes into a denser metal core.',
          'Saturn’s differential tidal forces pull it apart into orbiting ring particles.',
          'It immediately escapes into interstellar space.',
        ],
        correctIndex: 1,
        correctExplanation:
          'Inside the Roche limit, Saturn’s tidal pull across the moonlet exceeds the moonlet’s own self-gravity, shredding it into a ring.',
        optionFeedback: [
          'Incorrect: Tidal forces stretch and disrupt bodies mechanically rather than transmuting ice into metal.',
          'Correct: Differential gravity across the body overcomes self-gravity inside the Roche limit.',
          'Incorrect: Tidal disruption spreads fragments along nearby orbits rather than accelerating them to escape velocity.',
        ],
      },
    ],
  },
  {
    id: 'living-worlds',
    aliases: ['exoplanet-worlds'],
    title: 'The Search for Living Worlds',
    subtitle: 'Transit photometry, red-dwarf resonances, and atmospheric spectroscopy',
    durationLabel: '11 min',
    difficulty: 'Intermediate',
    imageKey: 'exoplanet_worlds',
    imageAlt: 'Rocky exoplanets aligned along the ecliptic plane before an M-dwarf star',
    overview:
      'Discover how astronomers detect tiny rocky planets dozens of light-years away, calculate whether liquid water could endure on their surfaces, and decode starlight filtered through alien atmospheres.',
    learningObjectives: [
      'Calculate why transit depth depends on the planet-to-star radius ratio squared.',
      'Explain how stellar luminosity controls the location and width of a habitable zone.',
      'Understand orbital resonance chains in compact systems like TRAPPIST-1.',
      'Describe how transmission spectroscopy identifies atmospheric molecules.',
    ],
    chapters: [
      {
        id: 'lw-1',
        chapterNumber: 1,
        title: 'Seeing Worlds by Their Shadows',
        coordinateLabel: 'Transit Photometry · ΔF = (R_p / R_*)²',
        distanceFromEarth: '10 – 1,000+ light-years',
        narrative:
          'Direct photography of an Earth-sized world next to a Sun-like star is like spotting a firefly beside a searchlight kilometers away. Instead, astronomers stare patiently at stars, waiting for a rhythmic, tiny dip in brightness.',
        scientificExplanation:
          'When an exoplanet’s orbital plane aligns edge-on with Earth, the planet periodically passes in front of its host star (a transit), blocking a fraction of starlight equal to (R_planet / R_star)². The dip depth reveals the planet’s size, while the interval between dips reveals its orbital period.',
        keyTakeaway:
          'Transit depth measures planet-to-star radius ratio; transit repetition reveals exact orbital period.',
        scientificFact:
          'An Earth-sized planet transiting the Sun dims it by only 0.0084% (84 ppm), whereas transiting tiny red dwarf TRAPPIST-1 causes a ~0.7% dip—nearly 100 times easier to measure.',
        sourceCitation: 'NASA Exoplanet Science Institute (NExScI)',
        representationBasis: 'Artistic Visualization',
        representationNote:
          'Exoplanet surfaces cannot yet be directly photographed; the cover is an artistic conception paired with exact transit-photometry scaling.',
        sceneLink: { sceneId: 'trappist-1', objectId: 'trappist-1-host', label: 'Inspect TRAPPIST-1 System' },
        checkpoint: {
          question: 'Why are Earth-sized transits much easier to detect around small red dwarf stars?',
          options: [
            'The planet blocks a much larger fraction of the smaller star’s disk.',
            'Red dwarfs always have glowing rocky planets.',
            'Red dwarfs emit X-rays that illuminate planets directly.',
          ],
          correctIndex: 0,
          explanation:
            'Because transit depth scales as (R_planet / R_star)², a smaller stellar radius produces a much deeper brightness dip.',
          optionFeedback: [
            'Correct: A smaller star means an Earth-sized silhouette covers a larger percentage of the star’s luminous area.',
            'Incorrect: Rocky exoplanets do not shine brightly on their own; transits detect the shadow they cast.',
            'Incorrect: X-ray flares actually hinder atmospheric survival and do not create optical transit dips.',
          ],
        },
      },
      {
        id: 'lw-2',
        chapterNumber: 2,
        title: 'Mapping the Habitable Zone',
        coordinateLabel: 'Radiative Equilibrium · Kopparapu Bounds',
        distanceFromEarth: 'Circumstellar Temperate Band',
        narrative:
          'Not every rocky planet can hold oceans. Drift too close to a star and water boils into a runaway greenhouse; drift too far and carbon dioxide freezes out of the sky.',
        scientificExplanation:
          'The circumstellar habitable zone defines the range of orbital distances where a rocky planet with an Earth-like atmosphere could sustain liquid surface water. Because main-sequence stellar luminosity scales steeply with mass (~M³·⁵ to M⁴), cool low-mass M-dwarfs have compact, close-in habitable zones while luminous stars push theirs far outward.',
        keyTakeaway:
          'A star’s luminosity governs the distance and width of its temperate habitable zone.',
        scientificFact:
          'Earth’s bare radiative equilibrium temperature is 255 K (−18 °C); natural greenhouse warming lifts our global average to a habitable 288 K (+15 °C).',
        sourceCitation: 'Kopparapu et al. (2013, 2014), ApJ',
        representationBasis: 'Simplified Scientific Model',
        representationNote:
          'Habitable-zone boundaries depend on assumed atmospheric composition and greenhouse feedbacks, not orbital distance alone.',
        labLink: { labId: 'stellar', presetId: 'sun-earth', label: 'Model Habitable Zones in Lab' },
        checkpoint: {
          question: 'How does the habitable zone around a low-mass M-dwarf compare to the Sun’s?',
          options: [
            'It shifts much farther out beyond 10 AU.',
            'It sits tightly close to the star (often < 0.1 AU).',
            'It stays fixed at 1.0 AU regardless of star mass.',
          ],
          correctIndex: 1,
          explanation:
            'Ultra-cool M-dwarfs emit a tiny fraction of solar luminosity, so planets must orbit very close to receive temperate stellar flux.',
          optionFeedback: [
            'Incorrect: At 10 AU around a dim M-dwarf, a planet would receive almost no warmth and remain deeply frozen.',
            'Correct: Lower stellar luminosity moves the temperate orbital zone dramatically inward, often closer than Mercury is to the Sun.',
            'Incorrect: 1.0 AU is temperate specifically because of the Sun’s luminosity; dimmer or brighter stars shift that distance.',
          ],
        },
      },
      {
        id: 'lw-3',
        chapterNumber: 3,
        title: 'The TRAPPIST-1 Resonant Chain',
        coordinateLabel: 'RA 23h 06m · Aquarius · 40.66 ly',
        distanceFromEarth: '40.66 light-years',
        narrative:
          'Forty light-years away in Aquarius, seven Earth-sized rocky worlds circle an ultra-cool star in an unbroken mathematical rhythm, all fitting comfortably inside Mercury’s orbital radius.',
        scientificExplanation:
          'TRAPPIST-1’s seven planets (b through h) orbit in a near-resonant chain—for every 8 orbits of planet b, c completes 5, d completes 3, and e completes 2. Such chains arise naturally when young planets migrate smoothly inward through a gaseous disk and lock into stable gravitational ratios.',
        keyTakeaway:
          'Resonant orbital chains act as dynamical fossils of smooth planetary migration.',
        scientificFact:
          'Three TRAPPIST-1 worlds—e, f, and g—orbit within the conservative habitable zone, and neighboring worlds would loom larger than Earth’s full Moon in each other’s skies.',
        sourceCitation: 'Gillon et al. (2017), Nature; Agol et al. (2021), PSJ',
        representationBasis: 'Artistic Visualization',
        representationNote:
          'System visualizations are artistically scaled; orbital periods and radii are derived from Spitzer and ground-based transit timing variations.',
        sceneLink: { sceneId: 'trappist-1', objectId: 'trappist-1e', label: 'Explore TRAPPIST-1e in 3D' },
        labLink: { labId: 'orbital', presetId: 'earth', label: 'Test Orbital Resonances in Lab' },
        checkpoint: {
          question: 'How many Earth-sized worlds orbit inside the TRAPPIST-1 system?',
          options: ['3', '5', '7'],
          correctIndex: 2,
          explanation:
            'TRAPPIST-1 hosts seven confirmed rocky planets (b through h), all orbiting within 0.062 AU of their host star.',
          optionFeedback: [
            'Incorrect: Three worlds (e, f, and g) sit inside the conservative habitable zone, but the full system contains more planets.',
            'Incorrect: Follow-up observations confirmed seven distinct transiting worlds, not five.',
            'Correct: TRAPPIST-1 has seven confirmed terrestrial-sized planets locked in a compact resonant chain.',
          ],
        },
      },
      {
        id: 'lw-4',
        chapterNumber: 4,
        title: 'Reading Starlight Through Alien Skies',
        coordinateLabel: 'Transmission Spectroscopy · JWST NIRSpec',
        distanceFromEarth: 'Infrared Wavelengths (0.6 – 12 μm)',
        narrative:
          'During a transit, a delicate ring of starlight skims through the upper atmosphere of a distant world before crossing decades of space to reach the James Webb Space Telescope.',
        scientificExplanation:
          'Different atmospheric molecules—such as H₂O, CO₂, CH₄, and SO₂—absorb specific infrared wavelengths determined by their quantum vibrational and rotational states. By measuring tiny changes in apparent transit depth across wavelength, transmission spectroscopy reveals a planet’s atmospheric chemistry.',
        keyTakeaway:
          'Spectroscopy turns unresolved starlight dips into chemical inventories of distant atmospheres.',
        scientificFact:
          'JWST observations of inner worlds TRAPPIST-1b and 1c indicate bare rock or very thin atmospheres, making cooler TRAPPIST-1e a key test for M-dwarf atmospheric retention.',
        sourceCitation: 'Greene et al. (2023), Nature; Zieba et al. (2023), Nature',
        representationBasis: 'Simplified Scientific Model',
        representationNote:
          'Atmospheric chemistry is inferred statistically from infrared spectra rather than direct photographs of clouds.',
        sceneLink: { sceneId: 'trappist-1', objectId: 'trappist-1e', label: 'Revisit TRAPPIST-1e' },
        checkpoint: {
          question: 'What does transmission spectroscopy measure during an exoplanet transit?',
          options: [
            'Radio broadcasts emitted by the planet’s surface.',
            'Specific wavelengths of starlight absorbed by molecules in the planet’s atmosphere.',
            'The planet’s internal iron core radius directly.',
          ],
          correctIndex: 1,
          explanation:
            'Atmospheric gases absorb starlight at characteristic wavelengths, slightly increasing the planet’s apparent size at those specific colors.',
          optionFeedback: [
            'Incorrect: Transmission spectroscopy analyzes filtered starlight in optical and infrared bands, not artificial radio signals.',
            'Correct: Molecular absorption bands imprint distinctive dips in the transmitted starlight spectrum.',
            'Incorrect: Core size is inferred from bulk density (mass + radius), not from upper-atmosphere transmission spectra.',
          ],
        },
      },
      {
        id: 'lw-5',
        chapterNumber: 5,
        title: 'Beyond Earth’s Blueprint: Ocean Worlds',
        coordinateLabel: 'Subsurface Biospheres · Enceladus & Europa',
        distanceFromEarth: '5.2 – 9.5 AU',
        narrative:
          'Returning home to our own Solar System, geysers erupt from the south pole of Saturn’s tiny moon Enceladus—sampling a hidden, warm ocean without needing to drill through kilometers of ice.',
        scientificExplanation:
          'Habitability does not require sunlit continents. Cassini flew directly through Enceladus’s water-ice plumes and detected salts, organic compounds, silica nanoparticles, and molecular hydrogen (H₂)—evidence of hydrothermal water-rock chemistry on a dark seafloor.',
        keyTakeaway:
          'Liquid water, bio-essential elements, and chemical energy gradients can persist beneath icy shells far from a star.',
        scientificFact:
          'Molecular hydrogen detected in Enceladus’s plumes could theoretically power methanogenesis—one of the oldest metabolic pathways known on Earth.',
        sourceCitation: 'Waite et al. (2017), Science',
        representationBasis: 'Artistic Visualization',
        representationNote:
          'Subsurface oceans are modeled from gravity, libration, and plume mass-spectrometry measurements collected by Cassini.',
        sceneLink: { sceneId: 'saturn-rings', objectId: 'enceladus', label: 'Inspect Enceladus in 3D' },
        checkpoint: {
          question: 'Why did detecting molecular hydrogen (H₂) in Enceladus’s plumes excite astrobiologists?',
          options: [
            'It proves sunlight reaches Enceladus’s seafloor.',
            'It points to active seafloor hydrothermal chemistry capable of supplying metabolic energy.',
            'Hydrogen gas only forms through plant photosynthesis.',
          ],
          correctIndex: 1,
          explanation:
            'Hydrothermal reactions between warm water and silicate rock release H₂, offering a chemical energy source similar to deep-sea vents on Earth.',
          optionFeedback: [
            'Incorrect: Sunlight cannot penetrate Enceladus’s thick global ice shell.',
            'Correct: H₂ indicates ongoing hydrothermal disequilibrium, which microorganisms on Earth use as chemical fuel.',
            'Incorrect: Photosynthesis releases oxygen (O₂), whereas hydrothermal geochemistry naturally produces H₂.',
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'lw-q1',
        prompt: 'What physical quantity does a planet’s transit depth (ΔF) directly measure?',
        options: [
          'The planet’s surface gravity.',
          'The squared ratio of the planet’s radius to its host star’s radius, (R_p / R_*)².',
          'The planet’s rotation period (length of day).',
        ],
        correctIndex: 1,
        correctExplanation:
          'During a transit, the planet blocks a fraction of the star’s disk equal to its cross-sectional area divided by the star’s area: (R_p / R_*)².',
        optionFeedback: [
          'Incorrect: Surface gravity requires knowing mass as well as radius; transit depth alone yields relative radius.',
          'Correct: Area scales as radius squared, so fractional flux drop equals (R_p / R_*)².',
          'Incorrect: Repeating transits measure orbital period (year length), not axial spin period (day length).',
        ],
      },
      {
        id: 'lw-q2',
        prompt: 'Why is Earth’s actual global mean surface temperature (~288 K) warmer than its bare radiative equilibrium temperature (~255 K)?',
        options: [
          'Internal lava heating warms the entire atmosphere by 33 K.',
          'Atmospheric greenhouse gases absorb and re-radiate outgoing infrared radiation.',
          'Earth’s magnetic field traps visible sunlight.',
        ],
        correctIndex: 1,
        correctExplanation:
          'Greenhouse gases like H₂O and CO₂ let incoming visible sunlight pass while absorbing outgoing thermal infrared energy, raising surface temperature by ~33 K.',
        optionFeedback: [
          'Incorrect: Geothermal heat flow is tiny (~0.09 W/m²) compared with absorbed solar flux (~240 W/m²).',
          'Correct: The natural greenhouse effect retains outgoing infrared energy and keeps Earth’s oceans liquid.',
          'Incorrect: Magnetic fields deflect charged solar wind particles; they do not trap visible photons.',
        ],
      },
      {
        id: 'lw-q3',
        prompt: 'What evidence from Cassini’s Enceladus flybys suggests chemical energy exists in its subsurface ocean?',
        options: [
          'Detection of molecular hydrogen (H₂) consistent with seafloor hydrothermal activity.',
          'Direct photographs of green algae on the icy surface.',
          'Measurements showing the ice shell is heated to boiling point by sunlight.',
        ],
        correctIndex: 0,
        correctExplanation:
          'Cassini’s Ion and Neutral Mass Spectrometer measured molecular hydrogen in Enceladus’s plumes, indicating ongoing water-rock hydrothermal reactions.',
        optionFeedback: [
          'Correct: Molecular hydrogen implies active hydrothermal vents producing usable chemical energy.',
          'Incorrect: No life or surface algae has been detected on Enceladus’s frigid vacuum-exposed surface.',
          'Incorrect: At 9.5 AU, surface temperatures on Enceladus hover near −200 °C.',
        ],
      },
    ],
  },
];

export function getJourneyBySlug(slug: string): CosmicJourney | undefined {
  const normalized = slug.trim().toLowerCase();
  return COSMIC_JOURNEYS.find(
    (j) =>
      j.id === normalized ||
      (j.aliases ?? []).some((alias) => alias.toLowerCase() === normalized)
  );
}

export function getAllJourneySlugs(): string[] {
  const slugs: string[] = [];
  for (const j of COSMIC_JOURNEYS) {
    slugs.push(j.id);
    if (j.aliases) {
      for (const alias of j.aliases) {
        slugs.push(alias);
      }
    }
  }
  return slugs;
}
