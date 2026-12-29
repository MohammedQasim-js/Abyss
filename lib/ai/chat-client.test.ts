import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildChatHistory,
  createChatRequestGate,
  parseChatResponsePayload,
  persistChatTurn,
  requestChatCompletion,
  type ChatRequestInput,
} from './chat-client';
import { MAX_HISTORY_MESSAGES } from './abyss-ai';
import type { CompanionContextPayload } from '@/lib/types';

const context: CompanionContextPayload = {
  sourceModule: 'explorer',
  currentPage: '/app/explorer',
  title: 'Earth',
  summary: 'Inspecting Earth.',
  scientificFacts: [],
  suggestedPrompts: [],
};

function makeInput(overrides?: Partial<ChatRequestInput>): ChatRequestInput {
  return {
    message: 'Why does Earth have a Moon?',
    history: [],
    context,
    difficulty: 'Beginner',
    demoMode: false,
    ...overrides,
  };
}

test('buildChatHistory bounds history and removes the duplicate failed user turn on retry', () => {
  const messages = Array.from({ length: 10 }, (_, index) => ({
    role: index % 2 === 0 ? ('user' as const) : ('assistant' as const),
    content: `Turn ${index}`,
  }));

  const bounded = buildChatHistory(messages);
  assert.equal(bounded.length, MAX_HISTORY_MESSAGES);
  assert.equal(bounded[0].content, 'Turn 2');
  assert.equal(bounded[bounded.length - 1].content, 'Turn 9');

  const failedTranscript = [
    { role: 'user' as const, content: 'First question' },
    { role: 'assistant' as const, content: 'First answer' },
    { role: 'user' as const, content: 'Retry this question' },
  ];
  assert.deepEqual(buildChatHistory(failedTranscript), [
    { role: 'user', content: 'First question' },
    { role: 'assistant', content: 'First answer' },
    { role: 'user', content: 'Retry this question' },
  ]);
  assert.deepEqual(
    buildChatHistory(failedTranscript, { retryMessage: '  Retry this question  ' }),
    [
      { role: 'user', content: 'First question' },
      { role: 'assistant', content: 'First answer' },
    ]
  );
});

test('parseChatResponsePayload maps success, empty replies, and error statuses safely', () => {
  const success = parseChatResponsePayload(200, {
    reply: '  A clear answer.  ',
    model: 'google/gemma-4-31b-it:free',
    isDemo: false,
  });
  assert.equal(success.ok, true);
  if (success.ok) {
    assert.equal(success.reply, 'A clear answer.');
    assert.equal(success.model, 'google/gemma-4-31b-it:free');
    assert.equal(success.isDemo, false);
  }

  const demo = parseChatResponsePayload(200, {
    reply: 'Demo answer',
    provider: 'local-demo',
    isDemo: true,
  });
  assert.equal(demo.ok, true);
  if (demo.ok) assert.equal(demo.isDemo, true);

  for (const badPayload of [
    null,
    {},
    { reply: '   ' },
    { reply: 42 },
    { reply: ['not a string'] },
  ]) {
    const malformed = parseChatResponsePayload(200, badPayload);
    assert.equal(malformed.ok, false);
    if (!malformed.ok) {
      assert.equal(malformed.error.code, 'MALFORMED_RESPONSE');
      assert.equal(malformed.error.retryable, true);
    }
  }

  const unauthorized = parseChatResponsePayload(401, {
    code: 'INVALID_API_KEY',
    error: 'Invalid key',
    retryable: false,
  });
  assert.equal(unauthorized.ok, false);
  if (!unauthorized.ok) {
    assert.equal(unauthorized.error.status, 401);
    assert.equal(unauthorized.error.code, 'INVALID_API_KEY');
    assert.equal(unauthorized.error.retryable, false);
    assert.equal(unauthorized.error.message, 'Invalid key');
  }

  const notFound = parseChatResponsePayload(404, {
    code: 'MODEL_UNAVAILABLE',
    error: 'Model unavailable',
    retryable: true,
  });
  assert.equal(notFound.ok, false);
  if (!notFound.ok) {
    assert.equal(notFound.error.code, 'MODEL_UNAVAILABLE');
    assert.equal(notFound.error.retryable, true);
  }

  const rateLimited = parseChatResponsePayload(429, {
    code: 'RATE_LIMITED',
    error: 'Slow down',
    retryable: true,
  });
  assert.equal(rateLimited.ok, false);
  if (!rateLimited.ok) {
    assert.equal(rateLimited.error.code, 'RATE_LIMITED');
    assert.equal(rateLimited.error.retryable, true);
  }

  const upstream = parseChatResponsePayload(502, {
    code: 'UPSTREAM_FAILURE',
    error: 'Upstream failed',
    retryable: true,
  });
  assert.equal(upstream.ok, false);
  if (!upstream.ok) {
    assert.equal(upstream.error.code, 'UPSTREAM_FAILURE');
    assert.equal(upstream.error.retryable, true);
  }

  const nonJsonFallback = parseChatResponsePayload(502, undefined);
  assert.equal(nonJsonFallback.ok, false);
  if (!nonJsonFallback.ok) {
    assert.equal(nonJsonFallback.error.code, 'UPSTREAM_FAILURE');
    assert.equal(nonJsonFallback.error.retryable, true);
  }

  const oversizedError = parseChatResponsePayload(400, {
    error: 'x'.repeat(2000),
  });
  assert.equal(oversizedError.ok, false);
  if (!oversizedError.ok) {
    assert.ok(oversizedError.error.message.length <= 800);
    assert.equal(oversizedError.error.retryable, false);
  }
});

test('requestChatCompletion posts the chat payload and parses successful responses', async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const mockFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init });
    return new Response(
      JSON.stringify({
        reply: 'Because of a giant impact.',
        model: 'google/gemma-4-31b-it:free',
        isDemo: false,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  const input = makeInput({
    history: [{ role: 'assistant', content: 'Earlier answer' }],
    demoMode: true,
  });
  const result = await requestChatCompletion(input, { fetchImpl: mockFetch });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.reply, 'Because of a giant impact.');
    assert.equal(result.model, 'google/gemma-4-31b-it:free');
    assert.equal(result.isDemo, false);
  }
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, '/api/ai/chat');
  assert.equal(calls[0].init?.method, 'POST');
  assert.equal(
    (calls[0].init?.headers as Record<string, string>)['Content-Type'],
    'application/json'
  );
  assert.ok(calls[0].init?.signal);
  assert.deepEqual(JSON.parse(String(calls[0].init?.body)), input);
});

test('requestChatCompletion maps non-JSON, empty, network, and timeout failures', async () => {
  const nonJson200 = await requestChatCompletion(makeInput(), {
    fetchImpl: (async () =>
      new Response('<html>proxy page</html>', { status: 200 })) as typeof fetch,
  });
  assert.equal(nonJson200.ok, false);
  if (!nonJson200.ok) {
    assert.equal(nonJson200.error.code, 'MALFORMED_RESPONSE');
    assert.equal(nonJson200.error.retryable, true);
  }

  const nonJson502 = await requestChatCompletion(makeInput(), {
    fetchImpl: (async () =>
      new Response('<html>Bad Gateway</html>', { status: 502 })) as typeof fetch,
  });
  assert.equal(nonJson502.ok, false);
  if (!nonJson502.ok) {
    assert.equal(nonJson502.error.code, 'UPSTREAM_FAILURE');
    assert.equal(nonJson502.error.retryable, true);
  }

  const nonJson401 = await requestChatCompletion(makeInput(), {
    fetchImpl: (async () =>
      new Response('Unauthorized', { status: 401 })) as typeof fetch,
  });
  assert.equal(nonJson401.ok, false);
  if (!nonJson401.ok) {
    assert.equal(nonJson401.error.code, 'INVALID_API_KEY');
    assert.equal(nonJson401.error.retryable, false);
  }

  const networkFailure = await requestChatCompletion(makeInput(), {
    fetchImpl: (async () => {
      throw new Error('ECONNRESET');
    }) as typeof fetch,
  });
  assert.equal(networkFailure.ok, false);
  if (!networkFailure.ok) {
    assert.equal(networkFailure.error.code, 'NETWORK_ERROR');
    assert.equal(networkFailure.error.retryable, true);
  }

  let timeoutAttempts = 0;
  const timeoutFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    timeoutAttempts += 1;
    const signal = init?.signal;
    return await new Promise<Response>((_resolve, reject) => {
      signal?.addEventListener(
        'abort',
        () => {
          const error = new Error('aborted');
          error.name = 'AbortError';
          reject(error);
        },
        { once: true }
      );
    });
  }) as typeof fetch;

  const timedOut = await requestChatCompletion(makeInput(), {
    fetchImpl: timeoutFetch,
    timeoutMs: 10,
  });
  assert.equal(timeoutAttempts, 1);
  assert.equal(timedOut.ok, false);
  if (!timedOut.ok) {
    assert.equal(timedOut.error.code, 'NETWORK_ERROR');
    assert.match(timedOut.error.message, /timed out/i);
    assert.equal(timedOut.error.retryable, true);
  }
});

test('requestChatCompletion rejects with AbortError when the conversation cancels it', async () => {
  const controller = new AbortController();
  const mockFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    return await new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener(
        'abort',
        () => {
          const error = new Error('aborted');
          error.name = 'AbortError';
          reject(error);
        },
        { once: true }
      );
    });
  }) as typeof fetch;

  const pending = requestChatCompletion(makeInput(), {
    fetchImpl: mockFetch,
    signal: controller.signal,
  });
  controller.abort();
  await assert.rejects(pending, (error: unknown) => {
    assert.equal((error as Error).name, 'AbortError');
    return true;
  });

  const preAborted = new AbortController();
  preAborted.abort();
  await assert.rejects(
    requestChatCompletion(makeInput(), {
      fetchImpl: mockFetch,
      signal: preAborted.signal,
    }),
    (error: unknown) => {
      assert.equal((error as Error).name, 'AbortError');
      return true;
    }
  );
});

test('chat request gate tracks loading and ignores stale cancelled completions', () => {
  const gate = createChatRequestGate();
  assert.equal(gate.loading, false);

  const first = gate.begin();
  assert.ok(first);
  assert.equal(gate.loading, true);
  assert.equal(first?.isCurrent(), true);
  assert.equal(gate.begin(), null);

  first?.finish();
  assert.equal(gate.loading, false);
  assert.equal(first?.isCurrent(), false);

  const second = gate.begin();
  assert.ok(second);
  assert.ok(second && first ? second.id > first.id : false);
  assert.equal(second?.isCurrent(), true);

  gate.cancel();
  assert.equal(gate.loading, false);
  assert.equal(second?.signal.aborted, true);
  assert.equal(second?.isCurrent(), false);

  let staleResultApplied = false;
  if (second?.isCurrent()) staleResultApplied = true;
  assert.equal(staleResultApplied, false);

  const third = gate.begin();
  assert.ok(third);
  assert.equal(third?.isCurrent(), true);
  third?.finish();
  assert.equal(gate.loading, false);
});

test('persistChatTurn creates a session, appends both messages, and reuses existing sessions', async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const mockFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init });
    if (String(url) === '/api/account/chat-sessions') {
      return new Response(JSON.stringify({ session: { id: 'session-1' } }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ messages: [] }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  const result = await persistChatTurn(
    {
      existingSessionId: null,
      title: 'Earth questions',
      contextModule: 'explorer',
      contextSlug: 'earth',
      user: { content: 'Why does Earth have a Moon?', contextTitle: 'Earth' },
      assistant: {
        content: 'A giant impact.',
        contextTitle: 'Earth',
        model: 'nvidia/nemotron-3.5-lightning:free',
        isDemo: false,
      },
    },
    { fetchImpl: mockFetch }
  );

  assert.equal(result.ok, true);
  assert.equal(result.sessionId, 'session-1');
  assert.equal(result.createdSession, true);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, '/api/account/chat-sessions');
  assert.equal(calls[0].init?.method, 'POST');
  const createBody = JSON.parse(String(calls[0].init?.body)) as Record<string, unknown>;
  assert.equal(createBody.title, 'Earth questions');
  assert.equal(createBody.context_module, 'explorer');
  assert.equal(createBody.context_slug, 'earth');

  assert.equal(calls[1].url, '/api/account/chat-sessions/session-1');
  const appendBody = JSON.parse(String(calls[1].init?.body)) as {
    messages: Array<Record<string, unknown>>;
  };
  assert.equal(appendBody.messages.length, 2);
  assert.equal(appendBody.messages[0].role, 'user');
  assert.equal(appendBody.messages[0].content, 'Why does Earth have a Moon?');
  assert.equal(appendBody.messages[1].role, 'assistant');
  assert.equal(appendBody.messages[1].content, 'A giant impact.');
  assert.equal(appendBody.messages[1].model, 'nvidia/nemotron-3.5-lightning:free');

  const reuseCalls: string[] = [];
  const reuseFetch = (async (url: string | URL | Request) => {
    reuseCalls.push(String(url));
    return new Response(JSON.stringify({ messages: [] }), { status: 201 });
  }) as typeof fetch;
  const reused = await persistChatTurn(
    {
      existingSessionId: 'session-1',
      title: 'Ignored title',
      contextModule: 'explorer',
      contextSlug: null,
      user: { content: 'Follow-up' },
      assistant: { content: 'Answer' },
    },
    { fetchImpl: reuseFetch }
  );
  assert.equal(reused.ok, true);
  assert.equal(reused.createdSession, false);
  assert.deepEqual(reuseCalls, ['/api/account/chat-sessions/session-1']);
});

test('persistChatTurn preserves created session IDs when later steps fail', async () => {
  let appendCalls = 0;
  const createFail = await persistChatTurn(
    {
      existingSessionId: null,
      title: 'Title',
      contextModule: 'explorer',
      contextSlug: null,
      user: { content: 'Question' },
      assistant: { content: 'Answer' },
    },
    {
      fetchImpl: (async () => new Response('error', { status: 500 })) as typeof fetch,
    }
  );
  assert.equal(createFail.ok, false);
  assert.equal(createFail.sessionId, null);
  assert.equal(createFail.error, 'create_failed');

  const malformedCreate = await persistChatTurn(
    {
      existingSessionId: null,
      title: 'Title',
      contextModule: 'explorer',
      contextSlug: null,
      user: { content: 'Question' },
      assistant: { content: 'Answer' },
    },
    {
      fetchImpl: (async () =>
        new Response('<html>not json</html>', { status: 201 })) as typeof fetch,
    }
  );
  assert.equal(malformedCreate.ok, false);
  assert.equal(malformedCreate.sessionId, null);
  assert.equal(malformedCreate.error, 'create_malformed');

  const appendFail = await persistChatTurn(
    {
      existingSessionId: null,
      title: 'Title',
      contextModule: 'hub',
      contextSlug: null,
      user: { content: 'Question' },
      assistant: { content: 'Answer' },
    },
    {
      fetchImpl: (async (url: string | URL | Request) => {
        if (String(url) === '/api/account/chat-sessions') {
          return new Response(JSON.stringify({ session: { id: 'created-1' } }), {
            status: 201,
          });
        }
        appendCalls += 1;
        return new Response('error', { status: 500 });
      }) as typeof fetch,
    }
  );
  assert.equal(appendFail.ok, false);
  assert.equal(appendFail.createdSession, true);
  assert.equal(appendFail.sessionId, 'created-1');
  assert.equal(appendFail.error, 'append_failed');
  assert.equal(appendCalls, 1);

  const networkFail = await persistChatTurn(
    {
      existingSessionId: 'existing-9',
      title: 'Title',
      contextModule: 'explorer',
      contextSlug: null,
      user: { content: 'Question' },
      assistant: { content: 'Answer' },
    },
    {
      fetchImpl: (async () => {
        throw new Error('offline');
      }) as typeof fetch,
    }
  );
  assert.equal(networkFail.ok, false);
  assert.equal(networkFail.sessionId, 'existing-9');
  assert.equal(networkFail.error, 'network_error');

  const timingOutFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    return await new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener(
        'abort',
        () => {
          const error = new Error('aborted');
          error.name = 'AbortError';
          reject(error);
        },
        { once: true }
      );
    });
  }) as typeof fetch;
  const timedOut = await persistChatTurn(
    {
      existingSessionId: null,
      title: 'Title',
      contextModule: 'explorer',
      contextSlug: null,
      user: { content: 'Question' },
      assistant: { content: 'Answer' },
    },
    { fetchImpl: timingOutFetch, timeoutMs: 10 }
  );
  assert.equal(timedOut.ok, false);
  assert.equal(timedOut.sessionId, null);
  assert.equal(timedOut.error, 'network_error');
});
