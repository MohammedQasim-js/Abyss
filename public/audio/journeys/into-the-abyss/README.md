# Journey Narration Audio Assets

Static narration files for the Black Hole Journey (`into-the-abyss`) belong in this folder:

- `abyss-1.mp3` — Stage 1, "The Approach"
- `abyss-2.mp3` — Stage 2, "The Bending of Light"
- `abyss-3.mp3` — Stage 3, "Time Runs Differently"

Each file must speak the exact canonical `journey.chapters[].narrative` text and match the SHA-256 hash recorded in `lib/audio/journey-narration-manifest.ts`. If the narrative text changes, regenerate the MP3 and update its manifest hash.

No placeholder audio is committed. Until a real MP3 exists, the player reports an unavailable-audio error instead of playing a substitute.
