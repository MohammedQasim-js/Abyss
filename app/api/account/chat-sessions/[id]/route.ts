import { NextRequest, NextResponse } from 'next/server';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidUuid(id: string): boolean {
  return UUID_PATTERN.test(id);
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: 'Invalid chat session ID.' }, { status: 400 });
  }

  const { data: session, error: sessionError } = await auth.supabase
    .from('chat_sessions')
    .select('id, title, context_module, context_slug, created_at, updated_at')
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (sessionError) {
    return NextResponse.json(
      formatSupabaseDbError(sessionError, 'Unable to load chat session.', 'chat-session:GET'),
      { status: 500 }
    );
  }
  if (!session) {
    return NextResponse.json({ error: 'Chat session not found.' }, { status: 404 });
  }

  const { data: messages, error: msgError } = await auth.supabase
    .from('chat_messages')
    .select('id, role, content, context_title, model, is_demo, created_at')
    .eq('session_id', id)
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: true })
    .limit(100);

  if (msgError) {
    return NextResponse.json(
      formatSupabaseDbError(msgError, 'Unable to load chat messages.', 'chat-messages:GET'),
      { status: 500 }
    );
  }

  return NextResponse.json({ session, messages: messages ?? [] });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const originError = verifySameOriginRequest(req);
  if (originError) return originError;

  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: 'Invalid chat session ID.' }, { status: 400 });
  }

  let body: {
    messages?: Array<{
      role?: unknown;
      content?: unknown;
      contextTitle?: unknown;
      model?: unknown;
      isDemo?: unknown;
    }>;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 4) {
    return NextResponse.json(
      { error: 'Expected 1 to 4 messages to append.' },
      { status: 400 }
    );
  }

  const { data: session } = await auth.supabase
    .from('chat_sessions')
    .select('id')
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (!session) {
    return NextResponse.json({ error: 'Chat session not found.' }, { status: 404 });
  }

  const rows = [];
  for (const msg of body.messages) {
    if (msg.role !== 'user' && msg.role !== 'assistant') {
      return NextResponse.json({ error: 'Invalid message role.' }, { status: 400 });
    }
    if (typeof msg.content !== 'string' || !msg.content.trim()) {
      return NextResponse.json({ error: 'Message content cannot be empty.' }, { status: 400 });
    }
    rows.push({
      session_id: id,
      user_id: auth.user.id,
      role: msg.role,
      content: msg.content.slice(0, 12000),
      context_title:
        typeof msg.contextTitle === 'string' ? msg.contextTitle.slice(0, 160) : null,
      model: typeof msg.model === 'string' ? msg.model.slice(0, 120) : null,
      is_demo: Boolean(msg.isDemo),
    });
  }

  const { data: inserted, error } = await auth.supabase
    .from('chat_messages')
    .insert(rows)
    .select('id, role, content, context_title, model, is_demo, created_at');

  if (error) {
    return NextResponse.json(
      formatSupabaseDbError(error, 'Unable to save chat messages.', 'chat-messages:POST'),
      { status: 500 }
    );
  }

  await auth.supabase
    .from('chat_sessions')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', auth.user.id);

  return NextResponse.json({ messages: inserted ?? [] }, { status: 201 });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const originError = verifySameOriginRequest(req);
  if (originError) return originError;

  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: 'Invalid chat session ID.' }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from('chat_sessions')
    .delete()
    .eq('id', id)
    .eq('user_id', auth.user.id);

  if (error) {
    return NextResponse.json(
      formatSupabaseDbError(error, 'Unable to delete chat session.', 'chat-session:DELETE'),
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
