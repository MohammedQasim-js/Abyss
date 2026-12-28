import { NextRequest, NextResponse } from 'next/server';
import {
  OPENROUTER_MODEL,
  callOpenRouterChat,
  generateExplicitDemoReply,
  isApiKeyConfigured,
  validateChatRequest,
} from '@/lib/ai/abyss-ai';

export async function GET() {
  const configured = isApiKeyConfigured(process.env.OPENROUTER_API_KEY);
  return NextResponse.json({
    configured,
    provider: 'openrouter',
    model: OPENROUTER_MODEL,
    demoAvailable: !configured,
  });
}

const MAX_CHAT_REQUEST_BYTES = 128 * 1024;

/**
 * Bounded JSON reader: caps the raw body size before buffering or parsing so
 * anonymous callers cannot force unbounded memory use through the chat API.
 */
async function readBoundedJsonBody(
  req: NextRequest
): Promise<
  | { ok: true; value: unknown }
  | { ok: false; status: number; error: string }
> {
  const declaredLength = Number(req.headers.get('content-length') ?? '0');
  if (Number.isFinite(declaredLength) && declaredLength > MAX_CHAT_REQUEST_BYTES) {
    return { ok: false, status: 413, error: 'Request payload is too large.' };
  }
  if (!req.body) {
    return { ok: false, status: 400, error: 'Invalid JSON request body.' };
  }

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_CHAT_REQUEST_BYTES) {
        await reader.cancel().catch(() => {});
        return { ok: false, status: 413, error: 'Request payload is too large.' };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON request body.' };
  }

  try {
    const text = Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))).toString('utf8');
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON request body.' };
  }
}

export async function POST(req: NextRequest) {
  const parsedBody = await readBoundedJsonBody(req);
  if (!parsedBody.ok) {
    return NextResponse.json(
      {
        code: 'INVALID_REQUEST',
        error: parsedBody.error,
        retryable: false,
      },
      { status: parsedBody.status }
    );
  }
  const rawBody = parsedBody.value;

  const validated = validateChatRequest(rawBody);
  if (!validated.ok) {
    return NextResponse.json(
      {
        code: validated.code,
        error: validated.error,
        retryable: validated.retryable,
      },
      { status: validated.status }
    );
  }

  const rawKey = process.env.OPENROUTER_API_KEY;
  if (!isApiKeyConfigured(rawKey)) {
    if (validated.data.demoMode) {
      const demoResult = generateExplicitDemoReply(validated.data);
      return NextResponse.json({
        reply: demoResult.reply,
        model: demoResult.model,
        provider: demoResult.provider,
        isDemo: true,
        mode: 'demo',
      });
    }

    return NextResponse.json(
      {
        code: 'MISSING_API_KEY',
        error:
          'Abyss AI is not yet connected to OpenRouter because OPENROUTER_API_KEY is not configured on the server.',
        setupHint:
          'Add OPENROUTER_API_KEY=your_key_here to your server environment variables (Settings > Secrets) to enable live Meta Muse Ember 1.1 responses, or turn on Local Demo Mode below.',
        retryable: false,
        demoAvailable: true,
      },
      { status: 503 }
    );
  }

  const result = await callOpenRouterChat(validated.data, rawKey!.trim());
  if (!result.ok) {
    return NextResponse.json(
      {
        code: result.code,
        error: result.error,
        retryable: result.retryable,
      },
      { status: result.status }
    );
  }

  return NextResponse.json({
    reply: result.reply,
    model: result.model,
    provider: result.provider,
    isDemo: false,
    mode: 'live',
  });
}
