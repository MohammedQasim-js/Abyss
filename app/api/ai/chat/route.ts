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

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      {
        code: 'INVALID_REQUEST',
        error: 'Invalid JSON request body.',
        retryable: false,
      },
      { status: 400 }
    );
  }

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
