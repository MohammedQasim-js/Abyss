import { NextRequest, NextResponse } from 'next/server';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';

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

  let body: { title?: unknown; context_module?: unknown; context_slug?: unknown };
  try {
    body = (await req.json()) as {
      title?: unknown;
      context_module?: unknown;
      context_slug?: unknown;
    };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const rawTitle = typeof body.title === 'string' ? body.title.trim() : '';
  const title = (rawTitle || 'Observatory Conversation').slice(0, 160);
  const contextModule =
    typeof body.context_module === 'string' && body.context_module.trim()
      ? body.context_module.trim().slice(0, 40)
      : 'explorer';
  const contextSlug =
    typeof body.context_slug === 'string' && body.context_slug.trim()
      ? body.context_slug.trim().slice(0, 120)
      : null;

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
