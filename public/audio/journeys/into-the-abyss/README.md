# Journey Narration Audio Assets

Static narration files for the Black Hole Journey (`into-the-abyss`) belong in this folder:

- `abyss-1.mp3` — Stage 1, "The Approach" (pre-existing ElevenLabs narration)
- `abyss-2.mp3` — Stage 2, "The Bending of Light" (pre-existing ElevenLabs narration)
- `abyss-3.mp3` — Stage 3, "Time Runs Differently" (pre-existing ElevenLabs narration)
- `abyss-4.mp3` — Stage 4, "The Event Horizon" (Fish Audio `fish-audio/s3-pro:free`)
- `abyss-5.mp3` — not generated; plays through live OpenRouter Fish Audio TTS

Each file must speak the exact canonical `journey.chapters[].narrative` text and match the SHA-256 hash recorded in `lib/audio/journey-narration-manifest.ts` (generated data in `lib/audio/journey-narration-assets.generated.ts`). If the narrative text changes, reject the stale asset and regenerate the MP3 for that stage. Other stages use IndexedDB-cached or live generated narration.

Regenerate only explicitly selected stages from the repository root (requires server-side `OPENROUTER_API_KEY`, never commit `.env`):

```bash
npm run narration:generate -- --journey into-the-abyss --stages abyss-4
```

Add `--force` to regenerate a stage whose existing MP3 already matches the current text hash. No placeholder audio is committed. Until a real MP3 exists, the player uses cached/live TTS instead of playing a substitute.
