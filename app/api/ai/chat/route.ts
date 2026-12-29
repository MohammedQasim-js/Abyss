import { NextRequest, NextResponse } from 'next/server';
import {
  callOpenRouterChat,
  generateExplicitDemoReply,
  isApiKeyConfigured,
  validateChatRequest,
} from '@/lib/ai/abyss-ai';
import { getOpenRouterModel } from '@/lib/ai/openrouter-config';
import { readBoundedJsonBody } from '@/lib/http/bounded-json';

export async function GET() {
  const configured = isApiKeyConfigured(process.env.OPENROUTER_API_KEY);
  return NextResponse.json({
    configured,
    provider: 'openrouter',
    model: getOpenRouterModel(),
    demoAvailable: !configured,
  });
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
        setupHint: `Add OPENROUTER_API_KEY=your_key_here to your server environment variables (Settings > Secrets) to enable live ${getOpenRouterModel()} responses or set OPENROUTER_MODEL, or turn on Local Demo Mode below.`,
        retryable: false,
        demoAvailable: true,
      },
      { status: 503 }
    );
  }

  let result;
  try {
    result = await callOpenRouterChat(validated.data, rawKey!.trim(), {
      model: getOpenRouterModel(),
    });
  } catch {
    return NextResponse.json(
      {
        code: 'UPSTREAM_FAILURE',
        error:
          'The upstream AI provider encountered a temporary generation error. Please retry your question in a moment.',
        retryable: true,
      },
      { status: 502 }
    );
  }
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
