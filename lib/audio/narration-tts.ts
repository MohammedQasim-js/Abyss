export const OPENROUTER_TTS_ENDPOINT = 'https://openrouter.ai/api/v1/audio/speech';
export const NARRATION_TTS_PRIMARY_MODEL = 'fish-audio/s3-pro:free';
export const NARRATION_TTS_FALLBACK_MODEL = 'fish-audio/s2.1-pro-free:free';
export const ALLOWED_NARRATION_TTS_MODELS = [
  NARRATION_TTS_PRIMARY_MODEL,
  NARRATION_TTS_FALLBACK_MODEL,
] as const;
export type AllowedNarrationTtsModel = (typeof ALLOWED_NARRATION_TTS_MODELS)[number];

export const NARRATION_PROVIDER_SLUG = 'fish-audio';
export const MAX_NARRATION_INPUT_CHARS = 4000;
export const MAX_NARRATION_AUDIO_BYTES = 16 * 1024 * 1024;
// Each model attempt is bounded; at most two attempts run per request.
export const NARRATION_TTS_TIMEOUT_MS = 45000;
export const NARRATION_DELIVERY_INSTRUCTIONS =
  'Read the supplied text exactly as written. Use a calm, clear, engaging documentary-style astronomy narrator. Maintain measured pacing, natural pauses and clear pronunciation of scientific terms. Do not add, omit, paraphrase or alter any words.';

export type NarrationTtsErrorCode =
  | 'INVALID_REQUEST'
  | 'INVALID_API_KEY'
  | 'INSUFFICIENT_CREDITS'
  | 'ACCESS_BLOCKED'
  | 'MODEL_UNAVAILABLE'
  | 'RATE_LIMITED'
  | 'UPSTREAM_FAILURE'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'MALFORMED_RESPONSE'
  | 'NARRATION_EMPTY'
  | 'NARRATION_TOO_LONG';

export interface NarrationTtsError {
  ok: false;
  status: number;
  code: NarrationTtsErrorCode;
  error: string;
  retryable: boolean;
}

export interface NarrationTtsSuccess {
  ok: true;
  audio: Uint8Array;
  contentType: string;
  model: AllowedNarrationTtsModel;
  fallbackUsed: boolean;
}

export type NarrationTtsResult = NarrationTtsSuccess | NarrationTtsError;

type AttemptResult =
  | NarrationTtsSuccess
  | { ok: false; error: NarrationTtsError; fallbackEligible: boolean };

interface NarrationSpeechRequestBody {
  model: AllowedNarrationTtsModel;
  input: string;
  response_format: 'mp3';
  instructions: string;
  provider: { only: [typeof NARRATION_PROVIDER_SLUG]; allow_fallbacks: false };
}

function isAllowedModel(value: string): value is AllowedNarrationTtsModel {
  return (ALLOWED_NARRATION_TTS_MODELS as readonly string[]).includes(value);
}

function pickConfiguredModel(
  value: string | undefined,
  fallback: AllowedNarrationTtsModel
): AllowedNarrationTtsModel {
  const trimmed = value?.trim();
  return trimmed && isAllowedModel(trimmed) ? trimmed : fallback;
}

/**
 * Resolves the ordered free-model list. Values outside the two `:free` Fish
 * Audio IDs (including paid models) are ignored so a typo or env leak can
 * never route narration to a paid model.
 */
export function resolveNarrationTtsModels(
  env: Record<string, string | undefined> = process.env
): AllowedNarrationTtsModel[] {
  const primary = pickConfiguredModel(
    env.NARRATION_TTS_PRIMARY_MODEL,
    NARRATION_TTS_PRIMARY_MODEL
  );
  const fallback = pickConfiguredModel(
    env.NARRATION_TTS_FALLBACK_MODEL,
    NARRATION_TTS_FALLBACK_MODEL
  );
  return primary === fallback ? [primary] : [primary, fallback];
}

/** Sends the canonical narrative unmodified; only delivery instructions are separate. */
export function buildNarrationSpeechBody(
  model: AllowedNarrationTtsModel,
  canonicalNarrative: string
): NarrationSpeechRequestBody {
  return {
    model,
    input: canonicalNarrative,
    response_format: 'mp3',
    instructions: NARRATION_DELIVERY_INSTRUCTIONS,
    // Both free Fish Audio models only expose the Fish Audio endpoint and no
    // published voice IDs, so omit `voice` and pin provider routing.
    provider: { only: [NARRATION_PROVIDER_SLUG], allow_fallbacks: false },
  };
}

export function mapNarrationTtsHttpError(status: number): {
  error: NarrationTtsError;
  fallbackEligible: boolean;
} {
  if (status === 400 || status === 422) {
    return {
      error: {
        ok: false,
        status: 400,
        code: 'INVALID_REQUEST',
        error: 'The narration provider rejected the speech request parameters.',
        retryable: false,
      },
      fallbackEligible: false,
    };
  }
  if (status === 401) {
    return {
      error: {
        ok: false,
        status: 401,
        code: 'INVALID_API_KEY',
        error:
          'Narration audio could not authenticate with OpenRouter. Verify that the server-side OPENROUTER_API_KEY is valid.',
        retryable: false,
      },
      fallbackEligible: false,
    };
  }
  if (status === 402) {
    return {
      error: {
        ok: false,
        status: 402,
        code: 'INSUFFICIENT_CREDITS',
        error:
          'Narration audio is unavailable because the OpenRouter account has insufficient credits.',
        retryable: false,
      },
      fallbackEligible: false,
    };
  }
  if (status === 403) {
    return {
      error: {
        ok: false,
        status: 403,
        code: 'ACCESS_BLOCKED',
        error:
          'Access to OpenRouter narration was blocked or the account spending limit was reached.',
        retryable: false,
      },
      fallbackEligible: false,
    };
  }
  if (status === 413) {
    return {
      error: {
        ok: false,
        status: 413,
        code: 'NARRATION_TOO_LONG',
        error: 'The narration text is too long for the speech provider.',
        retryable: false,
      },
      fallbackEligible: false,
    };
  }
  if (status === 404) {
    return {
      error: {
        ok: false,
        status: 502,
        code: 'MODEL_UNAVAILABLE',
        error:
          'The configured free narration model is currently unavailable on OpenRouter.',
        retryable: true,
      },
      fallbackEligible: true,
    };
  }
  if (status === 429) {
    return {
      error: {
        ok: false,
        status: 429,
        code: 'RATE_LIMITED',
        error:
          'Narration is temporarily rate-limited. Free-model rate limits may apply across the account; wait a moment and try again.',
        retryable: true,
      },
      fallbackEligible: true,
    };
  }
  if (status === 408 || status === 504 || status === 524) {
    return {
      error: {
        ok: false,
        status: 504,
        code: 'TIMEOUT',
        error: 'Narration generation timed out. Please try again.',
        retryable: true,
      },
      fallbackEligible: true,
    };
  }
  if (status >= 500) {
    return {
      error: {
        ok: false,
        status: 502,
        code: 'UPSTREAM_FAILURE',
        error: 'The narration provider encountered a temporary generation error.',
        retryable: true,
      },
      fallbackEligible: true,
    };
  }
  return {
    error: {
      ok: false,
      status: 502,
      code: 'UPSTREAM_FAILURE',
      error: 'Narration generation failed at the upstream provider.',
      retryable: false,
    },
    fallbackEligible: false,
  };
}

function malformedResponseError(): NarrationTtsError {
  return {
    ok: false,
    status: 502,
    code: 'MALFORMED_RESPONSE',
    error: 'Narration generation returned an invalid audio response. Please try again.',
    retryable: true,
  };
}

async function discardResponseBody(response: Response): Promise<void> {
  try {
    await response.body?.cancel();
  } catch {
    // Ignore cancellation errors from proxies or mocked responses.
  }
}

async function attemptNarrationModel(
  model: AllowedNarrationTtsModel,
  canonicalNarrative: string,
  apiKey: string,
  fallbackUsed: boolean,
  fetchFn: typeof fetch,
  timeoutMs: number
): Promise<AttemptResult> {
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    let response: Response;
    try {
      response = await fetchFn(OPENROUTER_TTS_ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(buildNarrationSpeechBody(model, canonicalNarrative)),
        signal: controller.signal,
      });
    } catch {
      if (timedOut) {
        return {
          ok: false,
          error: {
            ok: false,
            status: 504,
            code: 'TIMEOUT',
            error: 'Narration generation timed out. Please try again.',
            retryable: true,
          },
          fallbackEligible: true,
        };
      }
      return {
        ok: false,
        error: {
          ok: false,
          status: 502,
          code: 'NETWORK_ERROR',
          error:
            'Unable to reach OpenRouter for narration due to a network error. Check your connection and try again.',
          retryable: true,
        },
        fallbackEligible: true,
      };
    }

    if (!response.ok) {
      const { error, fallbackEligible } = mapNarrationTtsHttpError(response.status);
      await discardResponseBody(response);
      return { ok: false, error, fallbackEligible };
    }

    const rawContentType = response.headers?.get?.('content-type') ?? '';
    const contentType = rawContentType.split(';')[0]?.trim().toLowerCase() ?? '';

    if (contentType === 'application/json' || contentType.endsWith('+json')) {
      // A 200 JSON body is an error payload (not audio); parse it separately.
      try {
        await response.json();
      } catch {
        // Malformed JSON is still not playable audio.
      }
      return { ok: false, error: malformedResponseError(), fallbackEligible: true };
    }
    if (!contentType.startsWith('audio/')) {
      await discardResponseBody(response);
      return { ok: false, error: malformedResponseError(), fallbackEligible: true };
    }

    const declaredLength = Number(response.headers?.get?.('content-length') ?? '0');
    if (Number.isFinite(declaredLength) && declaredLength > MAX_NARRATION_AUDIO_BYTES) {
      await discardResponseBody(response);
      return { ok: false, error: malformedResponseError(), fallbackEligible: true };
    }

    let audio: Uint8Array;
    try {
      audio = new Uint8Array(await response.arrayBuffer());
    } catch {
      if (timedOut) {
        return {
          ok: false,
          error: {
            ok: false,
            status: 504,
            code: 'TIMEOUT',
            error: 'Narration generation timed out. Please try again.',
            retryable: true,
          },
          fallbackEligible: true,
        };
      }
      return {
        ok: false,
        error: {
          ok: false,
          status: 502,
          code: 'NETWORK_ERROR',
          error:
            'Unable to read narration audio from OpenRouter. Check your connection and try again.',
          retryable: true,
        },
        fallbackEligible: true,
      };
    }

    if (audio.byteLength === 0 || audio.byteLength > MAX_NARRATION_AUDIO_BYTES) {
      return { ok: false, error: malformedResponseError(), fallbackEligible: true };
    }

    return {
      ok: true,
      audio,
      contentType,
      model,
      fallbackUsed,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Synthesizes the exact canonical narrative with at most one attempt on the
 * primary free model and one attempt on the fallback free model.
 */
export async function synthesizeNarration(options: {
  text: string;
  apiKey: string;
  models?: readonly AllowedNarrationTtsModel[];
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}): Promise<NarrationTtsResult> {
  const { text } = options;
  if (typeof text !== 'string' || text.trim().length === 0) {
    return {
      ok: false,
      status: 422,
      code: 'NARRATION_EMPTY',
      error: 'Narration text is empty for this scene.',
      retryable: false,
    };
  }
  if (text.length > MAX_NARRATION_INPUT_CHARS) {
    return {
      ok: false,
      status: 413,
      code: 'NARRATION_TOO_LONG',
      error: 'The narration text is too long for the speech provider.',
      retryable: false,
    };
  }

  const configured = options.models ?? resolveNarrationTtsModels();
  const models = configured.filter(isAllowedModel).slice(0, 2);
  if (models.length === 0) {
    return {
      ok: false,
      status: 502,
      code: 'MODEL_UNAVAILABLE',
      error: 'No free narration model is configured.',
      retryable: false,
    };
  }

  const fetchFn = options.fetchImpl ?? fetch;
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : NARRATION_TTS_TIMEOUT_MS;

  let lastError: NarrationTtsError | null = null;
  for (let index = 0; index < models.length; index += 1) {
    const model = models[index];
    const attempt = await attemptNarrationModel(
      model,
      text,
      options.apiKey,
      index > 0,
      fetchFn,
      timeoutMs
    );
    if (attempt.ok) return attempt;
    lastError = attempt.error;
    if (!attempt.fallbackEligible) break;
  }

  return (
    lastError ?? {
      ok: false,
      status: 502,
      code: 'UPSTREAM_FAILURE',
      error: 'Narration generation failed at the upstream provider.',
      retryable: true,
    }
  );
}
