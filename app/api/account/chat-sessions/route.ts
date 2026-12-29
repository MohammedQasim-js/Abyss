import { NextRequest, NextResponse } from 'next/server';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';
import { readBoundedJsonBody } from '@/lib/http/bounded-json';
import { validateCreateChatSessionPayload } from '@/lib/validation/chat-sessions';

export async function GET() {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('chat_sessions')
    .select('id, title, context_module, context_slug, created_at, updated_at')
    .eq('user_id', auth.user.id)
    .order('updated_at', { ascending: false })
    .limit(20);

  if (error) {
    return NextResponse.json(
      formatSupabaseDbError(
        error,
        'Unable to load saved Abyss AI conversations.',
        'chat-sessions:GET'
      ),
      { status: 500 }
    );
  }

  return NextResponse.json({ sessions: data ?? [] });
}

export async function POST(req: NextRequest) {
  const originError = verifySameOriginRequest(req);
  if (originError) return originError;

  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  const parsedBody = await readBoundedJsonBody(req);
  if (!parsedBody.ok) {
    return NextResponse.json(
      {
        error:
          parsedBody.status === 400 ? 'Invalid JSON payload.' : parsedBody.error,
      },
      { status: parsedBody.status }
    );
  }
  const validated = validateCreateChatSessionPayload(parsedBody.value);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }
  const { title, context_module: contextModule, context_slug: contextSlug } = validated.data;

  const { data, error } = await auth.supabase
    .from('chat_sessions')
    .insert({
      user_id: auth.user.id,
      title,
      context_module: contextModule,
      context_slug: contextSlug,
    })
    .select('id, title, context_module, context_slug, created_at, updated_at')
    .single();

  if (error) {
    return NextResponse.json(
      formatSupabaseDbError(error, 'Unable to create chat session.', 'chat-sessions:POST'),
      { status: 500 }
    );
  }

  return NextResponse.json({ session: data }, { status: 201 });
}
