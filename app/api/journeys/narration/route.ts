import { NextRequest, NextResponse } from 'next/server';
import { isApiKeyConfigured } from '@/lib/ai/abyss-ai';
import { hashNarrationText } from '@/lib/audio/narration-hash';
import {
  MAX_NARRATION_INPUT_CHARS,
  synthesizeNarration,
} from '@/lib/audio/narration-tts';
import { readBoundedJsonBody } from '@/lib/http/bounded-json';
import { verifySameOriginHeaders } from '@/lib/http/same-origin';
import { getPublicJourneyBySlug } from '@/lib/supabase/public-catalog';
import {
  hasOnlyKeys,
  isBoundedString,
  isPlainObject,
} from '@/lib/validation/core';

const MAX_REQUEST_BODY_BYTES = 4096;
const MAX_ID_LENGTH = 120;
const NARRATION_HASH_PATTERN = /^[a-f0-9]{64}$/;

interface ValidatedNarrationRequest {
  journeyId: string;
  stageId: string;
  narrationHash: string | null;
}

function errorResponse(
  status: number,
  code: string,
  error: string,
  retryable: boolean
): NextResponse {
  return NextResponse.json(
    { code, error, retryable },
    { status, headers: { 'Cache-Control': 'no-store' } }
  );
}

function validateNarrationRequest(
  value: unknown
): { ok: true; data: ValidatedNarrationRequest } | { ok: false; error: string } {
  if (
    !isPlainObject(value) ||
    !hasOnlyKeys(value, ['journeyId', 'stageId', 'narrationHash'])
  ) {
    return { ok: false, error: 'Invalid narration request.' };
  }
  if (
    !isBoundedString(value.journeyId, MAX_ID_LENGTH, { trim: true }) ||
    !isBoundedString(value.stageId, MAX_ID_LENGTH, { trim: true })
  ) {
    return { ok: false, error: 'A valid journeyId and stageId are required.' };
  }
  let narrationHash: string | null = null;
  if (value.narrationHash !== undefined) {
    if (
      typeof value.narrationHash !== 'string' ||
      !NARRATION_HASH_PATTERN.test(value.narrationHash.toLowerCase())
    ) {
      return { ok: false, error: 'Invalid narrationHash.' };
    }
    narrationHash = value.narrationHash.toLowerCase();
  }
  return {
    ok: true,
    data: {
      journeyId: value.journeyId.trim(),
      stageId: value.stageId.trim(),
      narrationHash,
    },
  };
}

export async function POST(req: NextRequest) {
  const originCheck = verifySameOriginHeaders(req.headers);
  if (!originCheck.ok) {
    return errorResponse(403, 'CROSS_ORIGIN_REQUEST', originCheck.error, false);
  }

  const parsedBody = await readBoundedJsonBody(req, MAX_REQUEST_BODY_BYTES);
  if (!parsedBody.ok) {
    return errorResponse(
      parsedBody.status,
      'INVALID_REQUEST',
      parsedBody.error,
      false
    );
  }

  const validated = validateNarrationRequest(parsedBody.value);
  if (!validated.ok) {
    return errorResponse(400, 'INVALID_REQUEST', validated.error, false);
  }
  const { journeyId, stageId, narrationHash: expectedHash } = validated.data;

  const rawKey = process.env.OPENROUTER_API_KEY;
  if (!isApiKeyConfigured(rawKey)) {
    return errorResponse(
      503,
      'MISSING_API_KEY',
      'Live narration is not configured because OPENROUTER_API_KEY is missing on the server.',
      false
    );
  }

  const journey = await getPublicJourneyBySlug(journeyId);
  if (!journey) {
    return errorResponse(404, 'UNKNOWN_JOURNEY', 'Journey not found.', false);
  }
  const stage = journey.chapters.find((chapter) => chapter.id === stageId);
  if (!stage) {
    return errorResponse(404, 'UNKNOWN_STAGE', 'Journey stage not found.', false);
  }

  // Always resolve narration from canonical journey data; ignore any client text.
  const narration = stage.narrative;
  if (typeof narration !== 'string' || narration.trim().length === 0) {
    return errorResponse(
      422,
      'NARRATION_EMPTY',
      'Narration text is unavailable for this scene.',
      false
    );
  }
  if (narration.length > MAX_NARRATION_INPUT_CHARS) {
    return errorResponse(
      413,
      'NARRATION_TOO_LONG',
      'Narration text is too long for the speech provider.',
      false
    );
  }

  const narrationHash = await hashNarrationText(narration);
  if (expectedHash && expectedHash !== narrationHash) {
    return errorResponse(
      409,
      'NARRATION_OUTDATED',
      'The narration text has changed since this scene loaded. Reload the scene and try again.',
      false
    );
  }

  let result;
  try {
    result = await synthesizeNarration({
      text: narration,
      apiKey: rawKey!.trim(),
    });
  } catch {
    return errorResponse(
      502,
      'UPSTREAM_FAILURE',
      'Narration generation failed at the upstream provider.',
      true
    );
  }

  if (!result.ok) {
    return errorResponse(
      result.status,
      result.code,
      result.error,
      result.retryable
    );
  }

  return new NextResponse(new Uint8Array(result.audio), {
    status: 200,
    headers: {
      'Content-Type': result.contentType,
      'Content-Length': String(result.audio.byteLength),
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Narration-Model': result.model,
      'X-Narration-Fallback-Used': result.fallbackUsed ? 'true' : 'false',
      'X-Narration-Text-SHA256': narrationHash,
    },
  });
}
