# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Students, astronomy enthusiasts, and learners exploring scientific concepts through visual and interactive learning.

## Product Purpose

Abyss is an interactive astronomy-learning platform under the line “Learn the depths of the Universe.” It helps learners move through a repeating learning cycle: EXPLORE → UNDERSTAND → EXPERIMENT → LEARN. Success means a learner can discover a celestial object or concept, understand it through clear explanation, test or manipulate it through a simulation or guided experience, and retain it through practice and progress tracking.

## Positioning

A visual and interactive astronomy observatory that connects celestial exploration, deterministic physics experiments, guided journeys, structured lessons, and an in-context AI companion around the same subject matter. It is not a generic AI chatbot wrapped in a generic dashboard.

## Operating Context

Learners use the web app on desktop and mobile. Guest learning works locally without an account; signed-in learners can sync progress, preferences, profile, avatars, and chat sessions through Supabase. The Abyss AI companion is opened alongside the object, lesson, lab, or journey being studied so answers stay in context. [inferred from repository: the platform is used for self-directed study as well as guided sequences through journeys and lessons.]

## Capabilities and Constraints

- [inferred from repository] Built with Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Motion, Lucide, Three.js, Supabase, and OpenRouter.
- Public routes: landing `/`, `/privacy`, `/terms`; app routes: `/app` overview, `/explorer`, `/explorer/[slug]`, `/physics-lab`, `/journeys`, `/journeys/[slug]`, `/learning`, `/learning/[slug]`, `/progress`, `/settings`, `/auth`, `/auth/callback`, `/auth/reset-password`.
- [inferred from repository] Content includes 14 celestial objects, 8 structured astronomy lessons, 3 guided journeys with quizzes, and 4 Physics Lab simulations (Orbital Mechanics, Gravitational Lensing, Relativity & Spacetime, Stellar Evolution & Habitable Zones).
- [inferred from repository] Existing capabilities that must be preserved: 3D celestial viewer with preset scenes, searchable/filterable explorer with NASA exoplanet and media data, deterministic client-side physics engines, journey stage timeline with pause/resume and progress persistence, narration audio with local/cached/live TTS paths, quiz scoring and feedback, progress dashboards and bookmarks, account auth and cloud sync, guest-to-account progress migration, and context-aware Abyss AI chat with explicit offline/demo mode.
- Server secrets (`OPENROUTER_API_KEY`, `NASA_API_KEY`, narration configuration) stay server-side and must never be exposed in client code or reports. Supabase public URL/anon key are the only client-facing Supabase values.
- Accounts and cloud sync are optional; guest mode must continue to work without Supabase configured. Live AI and TTS require server configuration and have explicit fallback/demo states.
- No distributed rate limiter is configured yet; this is an existing infrastructure constraint, not addressed by a visual redesign.

## Brand Commitments

- Name: Abyss. Line: “Learn the depths of the Universe.”
- Voice and personality: curious, intelligent, scientific, immersive, approachable, trustworthy.
- Must not read as an AI chatbot in a generic dashboard.
- Reference sites cited for principles only, not for copying: NASA Eyes (science.nasa.gov/eyes), Linear (linear.app), scientific editorial and astronomy atlases.

## Evidence on Hand

- [inferred from repository] Real product copy, route metadata, navigation, and feature descriptions in the app and `README.md`.
- [inferred from repository] Curated structured data for explorer objects, journeys, lessons, and physics modules under `lib/data/` and `lib/physics/`.
- [inferred from repository] Image assets under `src/assets/images/` (celestial and journey imagery).
- [inferred from repository] Live NASA APOD, exoplanet, and media integrations with server-side response validation and curated fallbacks.
- No real user testimonials, commercial metrics, pricing, or benchmark evidence are on hand; do not invent them.

## Product Principles

1. Teach through the cycle: explore, understand, experiment, then prove learning.
2. Make real science legible: distinguish observed data from modeled or illustrative content and show calculations honestly.
3. Keep guidance contextual: the Abyss companion supports the object, lesson, lab, or journey in view rather than replacing the learning experience.
4. Respect learner continuity: guest progress works immediately, and signing in adds sync rather than blocking exploration.
5. Make depth approachable: immersive astronomy should reward curiosity without overwhelming first-time learners or sacrificing clarity.

## Accessibility & Inclusion

No formal accessibility standard has been confirmed. [inferred from repository: the existing app includes skip links, focus-visible styles, reduced-motion handling, semantic landmarks, and keyboard-accessible dialogs; future work must preserve these behaviors.]
