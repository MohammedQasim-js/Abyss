import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { COSMIC_JOURNEYS } from '../lib/data/journeys.ts';
import {
  ALLOWED_NARRATION_TTS_MODELS,
  NARRATION_DELIVERY_INSTRUCTIONS,
  NARRATION_VOICE_CONFIG,
  isAllowedNarrationTtsModel,
} from '../lib/audio/narration-config.ts';
import { hashNarrationText } from '../lib/audio/narration-hash.ts';
import {
  resolveNarrationTtsModels,
  synthesizeNarration,
} from '../lib/audio/narration-tts.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GENERATED_MANIFEST_PATH = path.join(
  ROOT,
  'lib',
  'audio',
  'journey-narration-assets.generated.ts'
);

const MPEG1_LAYER3_BITRATES = [
  0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0,
];
const MPEG2_LAYER3_BITRATES = [
  0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0,
];

function printUsage() {
  console.log(`Usage:
  npm run narration:generate -- --journey <journey-id> --stages <stage-id,stage-id> [--model <:free-model>] [--force]

Examples:
  npm run narration:generate -- --journey into-the-abyss --stages abyss-1,abyss-2 --force
  npm run narration:generate -- --journey into-the-abyss --stages abyss-4

Only explicitly selected stages are generated. Existing current audio is skipped unless --force is passed.`);
}

function parseArgs(argv) {
  const options = {
    journey: null,
    stages: [],
    model: null,
    force: false,
    help: false,
  };
  const setValue = (name, value) => {
    if (value === undefined || value.startsWith('--')) {
      throw new Error(`Missing value for ${name}.`);
    }
    if (name === '--journey') options.journey = value.trim();
    if (name === '--model') options.model = value.trim();
    if (name === '--stages') {
      options.stages.push(
        ...value
          .split(',')
          .map((stage) => stage.trim())
          .filter(Boolean)
      );
    }
  };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--help' || argument === '-h') {
      options.help = true;
      continue;
    }
    if (argument === '--force') {
      options.force = true;
      continue;
    }
    if (
      argument === '--journey' ||
      argument === '--stages' ||
      argument === '--model'
    ) {
      setValue(argument, argv[index + 1]);
      index += 1;
      continue;
    }
    if (
      argument.startsWith('--journey=') ||
      argument.startsWith('--stages=') ||
      argument.startsWith('--model=')
    ) {
      const separator = argument.indexOf('=');
      setValue(argument.slice(0, separator), argument.slice(separator + 1));
      continue;
    }
    throw new Error(`Unknown argument: ${argument}`);
  }
  options.stages = [...new Set(options.stages)];
  return options;
}

function isMp3Bytes(bytes) {
  if (!bytes || bytes.length < 3) return false;
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    return true;
  }
  return bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
}

function getMp3DurationSeconds(bytes) {
  if (!isMp3Bytes(bytes)) return null;

  let offset = 0;
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    if (bytes.length < 10) return null;
    const tagSize =
      ((bytes[6] & 0x7f) << 21) |
      ((bytes[7] & 0x7f) << 14) |
      ((bytes[8] & 0x7f) << 7) |
      (bytes[9] & 0x7f);
    offset = 10 + tagSize;
  }

  let duration = 0;
  let frames = 0;
  let cursor = offset;
  while (cursor + 4 <= bytes.length) {
    if (bytes[cursor] !== 0xff || (bytes[cursor + 1] & 0xe0) !== 0xe0) {
      if (frames > 0) break;
      return null;
    }
    const versionBits = (bytes[cursor + 1] >> 3) & 3;
    const layerBits = (bytes[cursor + 1] >> 1) & 3;
    if (versionBits === 1 || layerBits !== 1) return null;

    const version =
      versionBits === 3 ? 1 : versionBits === 2 ? 2 : 2.5;
    const bitrateIndex = (bytes[cursor + 2] >> 4) & 15;
    const sampleRateIndex = (bytes[cursor + 2] >> 2) & 3;
    const padding = (bytes[cursor + 2] >> 1) & 1;
    if (bitrateIndex === 0 || bitrateIndex === 15 || sampleRateIndex === 3) {
      return null;
    }

    const bitrateKbps =
      version === 1
        ? MPEG1_LAYER3_BITRATES[bitrateIndex]
        : MPEG2_LAYER3_BITRATES[bitrateIndex];
    const sampleRate =
      version === 1
        ? [44100, 48000, 32000][sampleRateIndex]
        : version === 2
          ? [22050, 24000, 16000][sampleRateIndex]
          : [11025, 12000, 8000][sampleRateIndex];
    const samplesPerFrame = version === 1 ? 1152 : 576;
    const frameLength = Math.floor(
      ((samplesPerFrame / 8) * (bitrateKbps * 1000)) / sampleRate + padding
    );
    if (frameLength < 4 || cursor + frameLength > bytes.length) {
      if (frames > 0) break;
      return null;
    }
    frames += 1;
    duration += samplesPerFrame / sampleRate;
    cursor += frameLength;
  }

  if (frames === 0) return null;
  return Math.round(duration * 100) / 100;
}

function serializeManifest(entries) {
  return `// Generated by scripts/generate-journey-narration.mjs.
// Regenerate selected stages; do not edit by hand.
import type { JourneyNarrationAsset } from './journey-narration-manifest';

export const JOURNEY_NARRATION_ASSETS: readonly JourneyNarrationAsset[] = ${JSON.stringify(entries, null, 2)};
`;
}

function writeManifest(entries) {
  const sorted = [...entries].sort((left, right) => {
    const journeyOrder = left.journeyId.localeCompare(right.journeyId);
    if (journeyOrder !== 0) return journeyOrder;
    return left.stageId.localeCompare(right.stageId, undefined, { numeric: true });
  });
  const temporaryPath = `${GENERATED_MANIFEST_PATH}.tmp`;
  fs.writeFileSync(temporaryPath, serializeManifest(sorted), 'utf8');
  fs.renameSync(temporaryPath, GENERATED_MANIFEST_PATH);
}

async function loadExistingEntries() {
  try {
    const manifestModule = await import(pathToFileURL(GENERATED_MANIFEST_PATH).href);
    return Array.isArray(manifestModule.JOURNEY_NARRATION_ASSETS)
      ? [...manifestModule.JOURNEY_NARRATION_ASSETS]
      : [];
  } catch {
    return [];
  }
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Invalid arguments.');
    printUsage();
    process.exitCode = 1;
    return;
  }
  if (options.help) {
    printUsage();
    return;
  }
  if (!options.journey || options.stages.length === 0) {
    console.error('--journey and at least one explicit --stages value are required.');
    printUsage();
    process.exitCode = 1;
    return;
  }

  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (
    !apiKey ||
    apiKey === 'your_key_here' ||
    apiKey === 'MY_OPENROUTER_API_KEY'
  ) {
    console.error(
      'OPENROUTER_API_KEY is required in the server environment. Set it before running this utility.'
    );
    process.exitCode = 1;
    return;
  }

  const journey = COSMIC_JOURNEYS.find((item) => item.id === options.journey);
  if (!journey) {
    console.error(`Unknown journey: ${options.journey}`);
    process.exitCode = 1;
    return;
  }
  const chaptersByStageId = new Map(
    journey.chapters.map((chapter) => [chapter.id, chapter])
  );
  const missingStages = options.stages.filter(
    (stageId) => !chaptersByStageId.has(stageId)
  );
  if (missingStages.length > 0) {
    console.error(
      `Unknown stage(s) for ${journey.id}: ${missingStages.join(', ')}. Valid stages: ${journey.chapters
        .map((chapter) => chapter.id)
        .join(', ')}`
    );
    process.exitCode = 1;
    return;
  }

  const configuredModels = options.model
    ? [options.model]
    : resolveNarrationTtsModels(process.env);
  if (
    configuredModels.length === 0 ||
    !configuredModels.every(isAllowedNarrationTtsModel)
  ) {
    console.error(
      `Unsupported model. Allowed free models: ${ALLOWED_NARRATION_TTS_MODELS.join(', ')}`
    );
    process.exitCode = 1;
    return;
  }

  const entries = await loadExistingEntries();
  const entriesByKey = new Map(
    entries.map((entry) => [`${entry.journeyId}:${entry.stageId}`, entry])
  );
  const failures = [];
  let generatedCount = 0;
  let skippedCount = 0;
  let manifestDirty = false;

  for (const stageId of options.stages) {
    const chapter = chaptersByStageId.get(stageId);
    const canonicalNarrative = chapter?.narrative;
    if (typeof canonicalNarrative !== 'string' || !canonicalNarrative.trim()) {
      console.error(`Skipping ${journey.id}/${stageId}: canonical narrative is empty.`);
      failures.push(stageId);
      continue;
    }

    const narrationHash = await hashNarrationText(canonicalNarrative);
    const relativeAudioPath = path.join(
      'public',
      'audio',
      'journeys',
      journey.id,
      `${stageId}.mp3`
    );
    const absoluteAudioPath = path.join(ROOT, relativeAudioPath);
    const src = `/audio/journeys/${journey.id}/${stageId}.mp3`;
    const key = `${journey.id}:${stageId}`;
    const existing = entriesByKey.get(key);
    const hasCurrentFile =
      fs.existsSync(absoluteAudioPath) &&
      fs.statSync(absoluteAudioPath).size > 0;

    if (
      !options.force &&
      hasCurrentFile &&
      existing &&
      existing.narrationHash === narrationHash
    ) {
      const existingDuration = getMp3DurationSeconds(
        new Uint8Array(fs.readFileSync(absoluteAudioPath))
      );
      if (
        existingDuration !== null &&
        existing.durationSeconds !== existingDuration
      ) {
        entriesByKey.set(key, { ...existing, durationSeconds: existingDuration });
        manifestDirty = true;
      }
      console.log(
        `Skipping ${journey.id}/${stageId}: local MP3 already matches the canonical text hash.`
      );
      skippedCount += 1;
      continue;
    }

    console.log(
      `Generating ${journey.id}/${stageId} with ${configuredModels.join(' -> ')} (${canonicalNarrative.length} chars, hash ${narrationHash.slice(0, 12)}…)`
    );
    let result;
    try {
      result = await synthesizeNarration({
        text: canonicalNarrative,
        apiKey,
        models: configuredModels,
      });
    } catch {
      console.error(
        `Generation failed for ${journey.id}/${stageId}: unexpected client error.`
      );
      failures.push(stageId);
      continue;
    }

    if (!result.ok) {
      console.error(
        `Generation failed for ${journey.id}/${stageId}: ${result.code} — ${result.error}`
      );
      failures.push(stageId);
      continue;
    }
    if (!isMp3Bytes(result.audio)) {
      console.error(
        `Generation failed for ${journey.id}/${stageId}: provider response was not valid MP3 data.`
      );
      failures.push(stageId);
      continue;
    }
    const durationSeconds = getMp3DurationSeconds(result.audio);
    if (durationSeconds === null || durationSeconds <= 0) {
      console.error(
        `Generation failed for ${journey.id}/${stageId}: provider MP3 had no readable audio frames.`
      );
      failures.push(stageId);
      continue;
    }

    try {
      fs.mkdirSync(path.dirname(absoluteAudioPath), { recursive: true });
      fs.writeFileSync(absoluteAudioPath, Buffer.from(result.audio));
      const entry = {
        journeyId: journey.id,
        stageId,
        narrationHash,
        src,
        format: 'mp3',
        source: 'local',
        durationSeconds,
        ttsModel: result.model,
        voiceConfig: NARRATION_VOICE_CONFIG,
        deliveryInstructions: NARRATION_DELIVERY_INSTRUCTIONS,
      };
      entriesByKey.set(key, entry);
      writeManifest([...entriesByKey.values()]);
      manifestDirty = false;
      generatedCount += 1;
      console.log(
        `Saved ${relativeAudioPath} (${result.audio.byteLength} bytes, ${durationSeconds}s, ${result.contentType}, model ${result.model}${result.fallbackUsed ? ', fallback' : ''})`
      );
    } catch (error) {
      console.error(
        `Failed to save ${relativeAudioPath}: ${error instanceof Error ? error.message : 'filesystem error'}`
      );
      failures.push(stageId);
    }
  }

  if (manifestDirty) {
    writeManifest([...entriesByKey.values()]);
  }

  console.log(
    `Narration generation complete: ${generatedCount} generated, ${skippedCount} skipped, ${failures.length} failed.`
  );
  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(
    `Narration generation aborted: ${error instanceof Error ? error.message : 'unexpected error'}`
  );
  process.exitCode = 1;
});
