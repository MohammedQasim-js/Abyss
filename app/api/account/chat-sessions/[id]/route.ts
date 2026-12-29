import { NextRequest, NextResponse } from 'next/server';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';
import { readBoundedJsonBody } from '@/lib/http/bounded-json';
import {
  isValidChatSessionId,
  validateAppendChatMessagesPayload,
} from '@/lib/validation/chat-sessions';


export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!isValidChatSessionId(id)) {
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
  if (!isValidChatSessionId(id)) {
    return NextResponse.json({ error: 'Invalid chat session ID.' }, { status: 400 });
  }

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
  const validated = validateAppendChatMessagesPayload(parsedBody.value);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }
  const messages = validated.data;

  const { data: session, error: sessionError } = await auth.supabase
    .from('chat_sessions')
    .select('id')
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (sessionError) {
    return NextResponse.json(
      formatSupabaseDbError(sessionError, 'Unable to load chat session.', 'chat-session:POST'),
      { status: 500 }
    );
  }
  if (!session) {
    return NextResponse.json({ error: 'Chat session not found.' }, { status: 404 });
  }

  const rows = messages.map((msg) => ({
    session_id: id,
    user_id: auth.user.id,
    role: msg.role,
    content: msg.content,
    context_title: msg.context_title,
    model: msg.model,
    is_demo: msg.is_demo,
  }));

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
  if (!isValidChatSessionId(id)) {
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
