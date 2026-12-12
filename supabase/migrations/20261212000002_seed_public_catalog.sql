-- =============================================================================
-- ABYSS Observatory — Idempotent Public Catalog Seed
-- Populates celestial_objects, learning_modules, journeys, and journey_steps
-- without overwriting existing records (ON CONFLICT DO NOTHING).
-- =============================================================================

INSERT INTO public.celestial_objects (slug, name, category, description, scientific_data)
VALUES
  ('sun', 'Sun', 'Stars', 'G2V main-sequence yellow dwarf star containing 99.86% of the Solar System''s mass.', '{"classification":"G2V Main-Sequence Star","distance":"1 AU (8.3 light-minutes)"}'::jsonb),
  ('earth', 'Earth', 'Planets', 'Densest rocky planet in the Solar System and the only known world with liquid surface oceans and life.', '{"classification":"Terrestrial Planet","distance":"1.00 AU from Sun"}'::jsonb),
  ('mars', 'Mars', 'Planets', 'Cold desert world hosting Olympus Mons, Valles Marineris, and ancient river valleys.', '{"classification":"Terrestrial Planet","distance":"1.52 AU from Sun"}'::jsonb),
  ('jupiter', 'Jupiter', 'Planets', 'Largest planet in the Solar System, a hydrogen-helium gas giant shaping planetary orbital dynamics.', '{"classification":"Gas Giant","distance":"5.20 AU from Sun"}'::jsonb),
  ('saturn', 'Saturn', 'Planets', 'Ringed gas giant encircled by an expansive system of water-ice rings and 140+ moons.', '{"classification":"Gas Giant","distance":"9.58 AU from Sun"}'::jsonb),
  ('orion-nebula', 'Orion Nebula (M42)', 'Nebulae', 'Nearest massive star-forming diffuse nebula visible to the naked eye in the constellation Orion.', '{"classification":"Diffuse Emission Nebula","distance":"1,344 light-years"}'::jsonb),
  ('andromeda-galaxy', 'Andromeda Galaxy (M31)', 'Galaxies', 'Nearest major spiral galaxy to the Milky Way, containing roughly one trillion stars.', '{"classification":"SA(s)b Spiral Galaxy","distance":"2.537 million light-years"}'::jsonb),
  ('sagittarius-a-star', 'Sagittarius A*', 'Black Holes', 'Supermassive black hole of ~4.3 million solar masses at the dynamical center of the Milky Way.', '{"classification":"Supermassive Black Hole","distance":"26,670 light-years"}'::jsonb),
  ('m87-star', 'M87*', 'Black Holes', '6.5-billion-solar-mass supermassive black hole in Messier 87, first black hole shadow imaged by the EHT.', '{"classification":"Supermassive Black Hole","distance":"53.5 million light-years"}'::jsonb)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.learning_modules (slug, title, description, difficulty, content)
VALUES
  ('gravity-spacetime', 'Gravity and Curvature of Spacetime', 'How mass and energy guide orbital motion from Newtonian attraction to general relativity.', 'Beginner', '{"category":"Gravity"}'::jsonb),
  ('black-holes-horizons', 'Black Holes and Event Horizons', 'Understanding Schwarzschild radii, photon spheres, and gravitational time dilation.', 'Intermediate', '{"category":"Black Holes"}'::jsonb),
  ('stellar-evolution', 'Life Cycles of Stars', 'From molecular cloud collapse and nuclear fusion to white dwarfs, neutron stars, and supernovae.', 'Beginner', '{"category":"Stars & Stellar Evolution"}'::jsonb),
  ('kepler-laws', 'Kepler''s Laws and Orbital Mechanics', 'Elliptical trajectories, conservation of angular momentum, and escape velocity.', 'Intermediate', '{"category":"Orbital Mechanics"}'::jsonb),
  ('gravitational-lensing', 'Gravitational Lensing Optics', 'How massive galaxies and black holes bend starlight into arcs and Einstein rings.', 'Advanced', '{"category":"Gravitational Lensing"}'::jsonb)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.journeys (slug, title, description, difficulty, estimated_duration)
VALUES
  ('into-the-abyss', 'Into the Abyss: A Journey Around a Black Hole', 'A five-stage guided expedition examining gravitational influence, light bending, time dilation, the event horizon, and observer perspectives.', 'Intermediate', '15 min')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.journey_steps (journey_id, title, content, sequence_number)
SELECT j.id, v.title, v.content, v.sequence_number
FROM public.journeys j
CROSS JOIN (
  VALUES
    (1, 'The Approach', '{"focus":"Gravitational influence and orbital tidal environment"}'::jsonb),
    (2, 'The Bending of Light', '{"focus":"Gravitational lensing and photon paths"}'::jsonb),
    (3, 'Time Runs Differently', '{"focus":"Gravitational time dilation relative to distant observers"}'::jsonb),
    (4, 'The Event Horizon', '{"focus":"Escape velocity reaching c at the Schwarzschild radius"}'::jsonb),
    (5, 'The Observer''s Perspective', '{"focus":"Comparing distant and infalling frames of reference"}'::jsonb)
) AS v(sequence_number, title, content)
WHERE j.slug = 'into-the-abyss'
ON CONFLICT (journey_id, sequence_number) DO NOTHING;
