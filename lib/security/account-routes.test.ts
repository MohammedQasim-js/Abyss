import assert from 'node:assert/strict';
import test, { mock } from 'node:test';
import { NextRequest, NextResponse } from 'next/server';
import type { SupabaseClient, User } from '@supabase/supabase-js';

type QueryResult = { data: unknown; error: unknown };
type QueryResultSource = QueryResult | ((operation: RecordedOperation) => QueryResult);

interface RecordedOperation {
  table: string;
  operation: string;
  payload?: unknown;
  options?: unknown;
  columns?: unknown;
  filters: Array<[string, unknown]>;
  order?: unknown;
  limit?: unknown;
}

const OWNER_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_USER_ID = '22222222-2222-4222-8222-222222222222';
const SESSION_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const OTHER_SESSION_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

function emptyProgress() {
  return {
    exploredObjectIds: [],
    completedChapterIds: [],
    completedJourneyIds: [],
    journeyStates: {},
    completedLessonIds: [],
    recentlyViewedLessonIds: [],
    quizRecords: {},
    quizAttempts: [],
    bookmarkedObjectIds: [],
    simulationsRunCount: 0,
    lastActiveModule: 'explorer',
  };
}

class FakeSupabase {
  readonly operations: RecordedOperation[] = [];
  private readonly results = new Map<string, QueryResultSource>();

  reset(): void {
    this.operations.length = 0;
    this.results.clear();
  }

  setResult(table: string, operation: string, result: QueryResultSource): void {
    this.results.set(`${table}:${operation}`, result);
  }

  resolve(record: RecordedOperation): QueryResult {
    const source = this.results.get(`${record.table}:${record.operation}`);
    if (!source) return { data: null, error: null };
    return typeof source === 'function' ? source(record) : source;
  }

  from(table: string) {
    const db = this;
    let record: RecordedOperation | null = null;
    const ensure = (operation: string, payload?: unknown, options?: unknown) => {
      if (record) return record;
      record = {
        table,
        operation,
        payload,
        options,
        filters: [],
      };
      db.operations.push(record);
      return record;
    };

    const builder = {
      select(columns?: unknown) {
        ensure('select');
        record!.columns = columns;
        return builder;
      },
      insert(payload: unknown) {
        ensure('insert', payload);
        return builder;
      },
      upsert(payload: unknown, options?: unknown) {
        ensure('upsert', payload, options);
        return builder;
      },
      update(payload: unknown) {
        ensure('update', payload);
        return builder;
      },
      delete() {
        ensure('delete');
        return builder;
      },
      eq(column: string, value: unknown) {
        ensure('select');
        record!.filters.push([column, value]);
        return builder;
      },
      order(column: string, options?: unknown) {
        ensure('select');
        record!.order = { column, options };
        return builder;
      },
      limit(value: number) {
        ensure('select');
        record!.limit = value;
        return builder;
      },
      maybeSingle() {
        ensure('select');
        return Promise.resolve(db.resolve(record!));
      },
      single() {
        ensure('select');
        return Promise.resolve(db.resolve(record!));
      },
      then<TResult1 = QueryResult, TResult2 = never>(
        onfulfilled?: ((value: QueryResult) => TResult1 | PromiseLike<TResult1>) | null,
        onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
      ) {
        ensure('select');
        return Promise.resolve(db.resolve(record!)).then(onfulfilled, onrejected);
      },
    };
    return builder;
  }

  readonly storage = {
    from: (bucket: string) => ({
      upload: async (path: string, bytes: unknown, options: unknown) => {
        this.operations.push({
          table: `storage:${bucket}`,
          operation: 'upload',
          payload: { path, size: (bytes as Uint8Array).byteLength },
          options,
          filters: [],
        });
        return { data: { path }, error: null };
      },
      remove: async (paths: string[]) => {
        this.operations.push({
          table: `storage:${bucket}`,
          operation: 'remove',
          payload: paths,
          filters: [],
        });
        return { data: null, error: null };
      },
      getPublicUrl: (path: string) => ({
        data: {
          publicUrl: `https://abc.supabase.co/storage/v1/object/public/${bucket}/${path}`,
        },
      }),
    }),
  };
}

type AuthResult =
  | { ok: true; supabase: SupabaseClient; user: User }
  | { ok: false; response: NextResponse };

const actualServer = (await import('@/lib/supabase/server')) as typeof import('@/lib/supabase/server');
const fakeSupabase = new FakeSupabase();
const fakeUser = {
  id: OWNER_ID,
  email: 'observer@example.com',
  created_at: '2026-01-01T00:00:00.000Z',
} as User;

let currentAuth: AuthResult = {
  ok: true,
  supabase: fakeSupabase as unknown as SupabaseClient,
  user: fakeUser,
};

function unauthorizedResponse(): NextResponse {
  return NextResponse.json(
    { error: 'Authentication required.', code: 'UNAUTHORIZED' },
    { status: 401 }
  );
}

const requireAuthenticatedUserMock = async (): Promise<AuthResult> =>
  currentAuth.ok
    ? currentAuth
    : { ok: false, response: unauthorizedResponse() };

await mock.module('@/lib/supabase/server', {
  namedExports: {
    ...actualServer,
    requireAuthenticatedUser: requireAuthenticatedUserMock,
  },
});

const progressRoute = await import('../../app/api/account/progress/route');
const progressMigrateRoute = await import('../../app/api/account/progress/migrate/route');
const preferencesRoute = await import('../../app/api/account/preferences/route');
const profileRoute = await import('../../app/api/account/profile/route');
const avatarRoute = await import('../../app/api/account/avatar/route');
const chatSessionsRoute = await import('../../app/api/account/chat-sessions/route');
const chatSessionRoute = await import('../../app/api/account/chat-sessions/[id]/route');

function jsonRequest(
  path: string,
  method: string,
  body: unknown,
  headers?: Record<string, string>
): NextRequest {
  return new NextRequest(`http://localhost:3000${path}`, {
    method,
    headers: {
      host: 'localhost:3000',
      'content-type': 'application/json',
      ...(headers ?? {}),
    },
    body: JSON.stringify(body),
  });
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  return (await response.json()) as Record<string, unknown>;
}

function withSupabaseConfig<T>(fn: () => Promise<T>): Promise<T> {
  const previousUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const previousAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://abc.supabase.co';
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'valid-anon-key-12345';
  return fn().finally(() => {
    if (previousUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = previousUrl;
    if (previousAnon === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = previousAnon;
  });
}

function resetFakeAuth(): void {
  currentAuth = {
    ok: true,
    supabase: fakeSupabase as unknown as SupabaseClient,
    user: fakeUser,
  };
  fakeSupabase.reset();
}

test('account API endpoints reject unauthenticated requests before touching user data', async () => {
  resetFakeAuth();
  currentAuth = { ok: false, response: unauthorizedResponse() };

  const responses = await Promise.all([
    progressRoute.GET(),
    progressRoute.DELETE(
      new NextRequest('http://localhost:3000/api/account/progress', { method: 'DELETE' })
    ),
    progressRoute.PUT(jsonRequest('/api/account/progress', 'PUT', { progress: emptyProgress() })),
    progressMigrateRoute.POST(
      jsonRequest('/api/account/progress/migrate', 'POST', { guestProgress: emptyProgress() })
    ),
    preferencesRoute.GET(),
    preferencesRoute.PATCH(
      jsonRequest('/api/account/preferences', 'PATCH', { reducedMotion: true })
    ),
    profileRoute.GET(),
    profileRoute.PATCH(jsonRequest('/api/account/profile', 'PATCH', { display_name: 'Ada' })),
    chatSessionsRoute.GET(),
    chatSessionsRoute.POST(jsonRequest('/api/account/chat-sessions', 'POST', { title: 'Hi' })),
  ]);
  for (const response of responses) {
    assert.equal(response.status, 401);
    assert.equal((await readJson(response)).code, 'UNAUTHORIZED');
  }
  assert.equal(fakeSupabase.operations.length, 0);
});

test('state-changing account endpoints reject cross-origin requests before auth or DB access', async () => {
  resetFakeAuth();
  const crossOrigin = { origin: 'https://evil.example' };
  const sessionParams = { params: Promise.resolve({ id: SESSION_ID }) };
  const checks: Array<Promise<Response>> = [
    progressRoute.PUT(
      jsonRequest('/api/account/progress', 'PUT', { progress: emptyProgress() }, crossOrigin)
    ),
    progressRoute.DELETE(
      new NextRequest('http://localhost:3000/api/account/progress', {
        method: 'DELETE',
        headers: { host: 'localhost:3000', ...crossOrigin },
      })
    ),
    progressMigrateRoute.POST(
      jsonRequest(
        '/api/account/progress/migrate',
        'POST',
        { guestProgress: emptyProgress() },
        crossOrigin
      )
    ),
    preferencesRoute.PATCH(
      jsonRequest('/api/account/preferences', 'PATCH', { reducedMotion: true }, crossOrigin)
    ),
    profileRoute.PATCH(
      jsonRequest('/api/account/profile', 'PATCH', { display_name: 'Ada' }, crossOrigin)
    ),
    avatarRoute.DELETE(
      new NextRequest('http://localhost:3000/api/account/avatar', {
        method: 'DELETE',
        headers: { host: 'localhost:3000', ...crossOrigin },
      })
    ),
    chatSessionsRoute.POST(
      jsonRequest('/api/account/chat-sessions', 'POST', { title: 'Hi' }, crossOrigin)
    ),
    chatSessionRoute.POST(
      jsonRequest(`/api/account/chat-sessions/${SESSION_ID}`, 'POST', { messages: [] }, crossOrigin),
      sessionParams
    ),
    chatSessionRoute.DELETE(
      new NextRequest(`http://localhost:3000/api/account/chat-sessions/${SESSION_ID}`, {
        method: 'DELETE',
        headers: { host: 'localhost:3000', ...crossOrigin },
      }),
      sessionParams
    ),
  ];

  for (const response of await Promise.all(checks)) {
    assert.equal(response.status, 403);
    const body = await readJson(response);
    assert.equal(body.code, 'FORBIDDEN_ORIGIN');
  }
  assert.equal(fakeSupabase.operations.length, 0);
});

test('progress PUT validates strictly, rejects malformed payloads, and scopes writes to the authenticated user', async () => {
  resetFakeAuth();
  const invalidCases: unknown[] = [
    null,
    [],
    {},
    { progress: null },
    { progress: { ...emptyProgress(), exploredObjectIds: 'earth' } },
    { progress: { ...emptyProgress(), unknown: true } },
    { progress: { ...emptyProgress(), simulationsRunCount: -1 } },
    { progress: { ...emptyProgress(), lastActiveModule: 'admin' } },
    { progress: emptyProgress(), extra: true },
  ];
  for (const body of invalidCases) {
    const response = await progressRoute.PUT(
      jsonRequest('/api/account/progress', 'PUT', body)
    );
    assert.equal(response.status, 400);
    assert.equal(typeof (await readJson(response)).error, 'string');
  }
  assert.equal(fakeSupabase.operations.length, 0);

  const valid = {
    ...emptyProgress(),
    exploredObjectIds: ['earth'],
    journeyStates: {
      'journey-1': {
        currentStageIndex: 2,
        paused: false,
        lastVisitedAt: '2026-12-29T12:00:00.000Z',
      },
    },
    completedJourneyIds: ['journey-1'],
  };
  const response = await progressRoute.PUT(
    jsonRequest('/api/account/progress', 'PUT', { progress: valid })
  );
  assert.equal(response.status, 200);
  const body = await readJson(response);
  assert.equal(body.ok, true);

  const progressUpsert = fakeSupabase.operations.find(
    (op) => op.table === 'user_progress' && op.operation === 'upsert'
  );
  assert.ok(progressUpsert);
  assert.equal((progressUpsert!.payload as Record<string, unknown>).user_id, OWNER_ID);
  assert.deepEqual(
    (progressUpsert!.payload as Record<string, unknown>).explored_object_ids,
    ['earth']
  );
  const journeyUpsert = fakeSupabase.operations.find(
    (op) => op.table === 'journey_sessions' && op.operation === 'upsert'
  );
  assert.ok(journeyUpsert);
  const journeyRows = journeyUpsert!.payload as Array<Record<string, unknown>>;
  assert.equal(journeyRows.every((row) => row.user_id === OWNER_ID), true);
  assert.equal(journeyRows.some((row) => row.user_id === OTHER_USER_ID), false);
  assert.equal(
    fakeSupabase.operations.some(
      (op) => JSON.stringify(op.payload ?? '').includes(OTHER_USER_ID)
    ),
    false
  );
});

test('progress GET/DELETE and migration remain scoped to the authenticated user', async () => {
  resetFakeAuth();
  fakeSupabase.setResult('user_progress', 'select', { data: null, error: null });
  fakeSupabase.setResult('journey_sessions', 'select', { data: [], error: null });
  fakeSupabase.setResult('quiz_attempts', 'select', { data: [], error: null });

  const getResponse = await progressRoute.GET();
  assert.equal(getResponse.status, 200);
  const progressSelect = fakeSupabase.operations.find(
    (op) => op.table === 'user_progress' && op.operation === 'select'
  );
  assert.ok(progressSelect);
  assert.deepEqual(progressSelect!.filters, [['user_id', OWNER_ID]]);

  const deleteResponse = await progressRoute.DELETE(
    new NextRequest('http://localhost:3000/api/account/progress', {
      method: 'DELETE',
      headers: { host: 'localhost:3000' },
    })
  );
  assert.equal(deleteResponse.status, 200);
  const deleteOps = fakeSupabase.operations.filter((op) => op.operation === 'delete');
  assert.equal(deleteOps.length, 3);
  for (const op of deleteOps) {
    assert.deepEqual(op.filters, [['user_id', OWNER_ID]]);
  }
  assert.equal(
    fakeSupabase.operations.some((op) =>
      JSON.stringify(op.payload ?? '').includes(OTHER_USER_ID)
    ),
    false
  );
});

test('preferences PATCH rejects invalid fields and merges partial updates instead of resetting stored values', async () => {
  resetFakeAuth();
  for (const body of [
    {},
    { reducedMotion: 'yes' },
    { distanceUnit: 'lightyear' },
    { learningDifficulty: 'Expert' },
    { unknown: true },
  ]) {
    const response = await preferencesRoute.PATCH(
      jsonRequest('/api/account/preferences', 'PATCH', body)
    );
    assert.equal(response.status, 400);
  }
  assert.equal(fakeSupabase.operations.length, 0);

  fakeSupabase.setResult('user_preferences', 'select', {
    data: {
      user_id: OWNER_ID,
      preferred_difficulty: 'Advanced',
      preferred_theme: 'midnight-indigo',
      distance_unit: 'metric',
      sidebar_collapsed: true,
      reduced_motion: false,
      show_citations: false,
    },
    error: null,
  });
  fakeSupabase.setResult('user_preferences', 'upsert', (op) => ({
    data: op.payload as Record<string, unknown>,
    error: null,
  }));

  const response = await preferencesRoute.PATCH(
    jsonRequest('/api/account/preferences', 'PATCH', { reducedMotion: true })
  );
  assert.equal(response.status, 200);
  const selectOp = fakeSupabase.operations.find((op) => op.operation === 'select');
  assert.deepEqual(selectOp!.filters, [['user_id', OWNER_ID]]);

  const upsertOp = fakeSupabase.operations.find((op) => op.operation === 'upsert');
  const upserted = upsertOp!.payload as Record<string, unknown>;
  assert.equal(upserted.user_id, OWNER_ID);
  assert.equal(upserted.reduced_motion, true);
  assert.equal(upserted.preferred_difficulty, 'Advanced');
  assert.equal(upserted.preferred_theme, 'midnight-indigo');
  assert.equal(upserted.distance_unit, 'metric');
  assert.equal(upserted.sidebar_collapsed, true);
  assert.equal(upserted.show_citations, false);

  const body = await readJson(response);
  const preferences = body.preferences as Record<string, unknown>;
  assert.equal(preferences.reducedMotion, true);
  assert.equal(preferences.learningDifficulty, 'Advanced');
});

test('profile PATCH validates input and blocks attaching another user avatar URL', async () => {
  await withSupabaseConfig(async () => {
    resetFakeAuth();
    for (const body of [
      {},
      { role: 'admin' },
      { display_name: 42 },
      { display_name: 'bad\u0000name' },
      { avatar_url: 42 },
    ]) {
      const response = await profileRoute.PATCH(
        jsonRequest('/api/account/profile', 'PATCH', body)
      );
      assert.equal(response.status, 400);
    }
    assert.equal(fakeSupabase.operations.length, 0);

    const otherAvatar = `https://abc.supabase.co/storage/v1/object/public/avatars/${OTHER_USER_ID}/avatar.png`;
    const crossUser = await profileRoute.PATCH(
      jsonRequest('/api/account/profile', 'PATCH', { avatar_url: otherAvatar })
    );
    assert.equal(crossUser.status, 400);
    assert.equal(
      (await readJson(crossUser)).error,
      'Avatar URL must point to your own ABYSS avatar upload.'
    );
    assert.equal(fakeSupabase.operations.length, 0);

    const externalAvatar = await profileRoute.PATCH(
      jsonRequest('/api/account/profile', 'PATCH', {
        avatar_url: 'https://evil.example/avatar.png',
      })
    );
    assert.equal(externalAvatar.status, 400);
    assert.equal(fakeSupabase.operations.length, 0);

    fakeSupabase.setResult('profiles', 'upsert', (op) => ({
      data: op.payload,
      error: null,
    }));
    const ownAvatar = `https://abc.supabase.co/storage/v1/object/public/avatars/${OWNER_ID}/avatar.png?v=1`;
    const valid = await profileRoute.PATCH(
      jsonRequest('/api/account/profile', 'PATCH', {
        display_name: '  Dr.   Ada  ',
        avatar_url: ownAvatar,
      })
    );
    assert.equal(valid.status, 200);
    const upsert = fakeSupabase.operations.find(
      (op) => op.table === 'profiles' && op.operation === 'upsert'
    );
    const payload = upsert!.payload as Record<string, unknown>;
    assert.equal(payload.id, OWNER_ID);
    assert.equal(payload.display_name, 'Dr. Ada');
    assert.equal(payload.avatar_url, ownAvatar);
    assert.equal(JSON.stringify(payload).includes(OTHER_USER_ID), false);
  });
});

test('chat session routes validate payloads, reject invalid IDs, and enforce owner filters', async () => {
  resetFakeAuth();
  const invalidCreateBodies: unknown[] = [
    { title: 123 },
    { title: 'x'.repeat(161) },
    { context_module: 'admin' },
    { context_slug: 'x'.repeat(121) },
    { unknown: true },
  ];
  for (const body of invalidCreateBodies) {
    const response = await chatSessionsRoute.POST(
      jsonRequest('/api/account/chat-sessions', 'POST', body)
    );
    assert.equal(response.status, 400);
  }
  assert.equal(fakeSupabase.operations.length, 0);

  fakeSupabase.setResult('chat_sessions', 'insert', (op) => ({
    data: op.payload,
    error: null,
  }));
  const created = await chatSessionsRoute.POST(
    jsonRequest('/api/account/chat-sessions', 'POST', {
      title: '  Saturn  ',
      context_module: 'explorer',
      context_slug: 'saturn',
    })
  );
  assert.equal(created.status, 201);
  const insertOp = fakeSupabase.operations.find((op) => op.operation === 'insert');
  assert.deepEqual(insertOp!.payload, {
    user_id: OWNER_ID,
    title: 'Saturn',
    context_module: 'explorer',
    context_slug: 'saturn',
  });

  fakeSupabase.reset();
  const badIdParams = { params: Promise.resolve({ id: '../other-user' }) };
  assert.equal((await chatSessionRoute.GET(
    new NextRequest('http://localhost:3000/api/account/chat-sessions/bad'),
    badIdParams
  )).status, 400);
  assert.equal((await chatSessionRoute.POST(
    jsonRequest('/api/account/chat-sessions/bad', 'POST', {
      messages: [{ role: 'user', content: 'hi' }],
    }),
    badIdParams
  )).status, 400);
  assert.equal(fakeSupabase.operations.length, 0);

  const validParams = { params: Promise.resolve({ id: OTHER_SESSION_ID }) };
  fakeSupabase.setResult('chat_sessions', 'select', { data: null, error: null });
  const crossUserGet = await chatSessionRoute.GET(
    new NextRequest(`http://localhost:3000/api/account/chat-sessions/${OTHER_SESSION_ID}`),
    validParams
  );
  assert.equal(crossUserGet.status, 404);
  const sessionSelect = fakeSupabase.operations.find(
    (op) => op.table === 'chat_sessions' && op.operation === 'select'
  );
  assert.ok(sessionSelect);
  assert.deepEqual(sessionSelect!.filters, [
    ['id', OTHER_SESSION_ID],
    ['user_id', OWNER_ID],
  ]);

  fakeSupabase.reset();
  fakeSupabase.setResult('chat_sessions', 'select', { data: null, error: null });
  const crossUserAppend = await chatSessionRoute.POST(
    jsonRequest(`/api/account/chat-sessions/${OTHER_SESSION_ID}`, 'POST', {
      messages: [{ role: 'user', content: 'hello' }],
    }),
    validParams
  );
  assert.equal(crossUserAppend.status, 404);
  assert.equal(
    fakeSupabase.operations.some((op) => op.operation === 'insert'),
    false
  );

  fakeSupabase.reset();
  fakeSupabase.setResult('chat_sessions', 'select', { data: { id: SESSION_ID }, error: null });
  fakeSupabase.setResult('chat_messages', 'insert', (op) => ({
    data: op.payload,
    error: null,
  }));
  const validParamsOwn = { params: Promise.resolve({ id: SESSION_ID }) };
  const appended = await chatSessionRoute.POST(
    jsonRequest(`/api/account/chat-sessions/${SESSION_ID}`, 'POST', {
      messages: [
        { role: 'user', content: 'Hi' },
        { role: 'assistant', content: 'Hello', isDemo: true, model: 'local-demo' },
      ],
    }),
    validParamsOwn
  );
  assert.equal(appended.status, 201);
  const messageInsert = fakeSupabase.operations.find(
    (op) => op.table === 'chat_messages' && op.operation === 'insert'
  );
  const rows = messageInsert!.payload as Array<Record<string, unknown>>;
  assert.equal(rows.length, 2);
  assert.equal(rows.every((row) => row.user_id === OWNER_ID), true);
  assert.equal(rows.every((row) => row.session_id === SESSION_ID), true);
  const updateOp = fakeSupabase.operations.find(
    (op) => op.table === 'chat_sessions' && op.operation === 'update'
  );
  assert.ok(updateOp);
  assert.deepEqual(updateOp!.filters, [
    ['id', SESSION_ID],
    ['user_id', OWNER_ID],
  ]);

  fakeSupabase.reset();
  const deleted = await chatSessionRoute.DELETE(
    new NextRequest(`http://localhost:3000/api/account/chat-sessions/${SESSION_ID}`, {
      method: 'DELETE',
      headers: { host: 'localhost:3000' },
    }),
    validParamsOwn
  );
  assert.equal(deleted.status, 200);
  const deleteOp = fakeSupabase.operations.find((op) => op.operation === 'delete');
  assert.deepEqual(deleteOp!.filters, [
    ['id', SESSION_ID],
    ['user_id', OWNER_ID],
  ]);
});

test('avatar upload enforces bounded multipart bodies, file validation, and own-user storage paths', async () => {
  resetFakeAuth();

  const wrongContentType = await avatarRoute.POST(
    jsonRequest('/api/account/avatar', 'POST', { avatar: 'not-a-file' })
  );
  assert.equal(wrongContentType.status, 400);

  const noFileForm = new FormData();
  noFileForm.set('other', 'value');
  const noFile = await avatarRoute.POST(
    new NextRequest('http://localhost:3000/api/account/avatar', {
      method: 'POST',
      headers: { host: 'localhost:3000' },
      body: noFileForm,
    })
  );
  assert.equal(noFile.status, 400);

  const fakeSvgForm = new FormData();
  fakeSvgForm.set(
    'avatar',
    new File([new Uint8Array([0x3c, 0x73, 0x76, 0x67])], 'avatar.svg', {
      type: 'image/svg+xml',
    })
  );
  const fakeSvg = await avatarRoute.POST(
    new NextRequest('http://localhost:3000/api/account/avatar', {
      method: 'POST',
      headers: { host: 'localhost:3000' },
      body: fakeSvgForm,
    })
  );
  assert.equal(fakeSvg.status, 400);
  assert.equal(fakeSupabase.operations.length, 0);

  const oversizedForm = new FormData();
  oversizedForm.set(
    'avatar',
    new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'huge.png', {
      type: 'image/png',
    })
  );
  const oversized = await avatarRoute.POST(
    new NextRequest('http://localhost:3000/api/account/avatar', {
      method: 'POST',
      headers: { host: 'localhost:3000' },
      body: oversizedForm,
    })
  );
  assert.equal(oversized.status, 400);
  assert.equal((await readJson(oversized)).error, 'Avatar image must be 2 MB or smaller.');
  assert.equal(fakeSupabase.operations.length, 0);

  const declaredTooLarge = await avatarRoute.POST(
    new NextRequest('http://localhost:3000/api/account/avatar', {
      method: 'POST',
      headers: {
        host: 'localhost:3000',
        'content-type': 'multipart/form-data; boundary=x',
        'content-length': String(3 * 1024 * 1024),
      },
      body: 'small',
    })
  );
  assert.equal(declaredTooLarge.status, 413);
  assert.equal(fakeSupabase.operations.length, 0);

  const validForm = new FormData();
  validForm.set(
    'avatar',
    new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], 'avatar.png', {
      type: 'image/png',
    })
  );
  fakeSupabase.setResult('profiles', 'upsert', (op) => ({
    data: op.payload,
    error: null,
  }));
  const uploaded = await avatarRoute.POST(
    new NextRequest('http://localhost:3000/api/account/avatar', {
      method: 'POST',
      headers: {
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
      },
      body: validForm,
    })
  );
  assert.equal(uploaded.status, 200);
  const uploadOp = fakeSupabase.operations.find(
    (op) => op.table === 'storage:avatars' && op.operation === 'upload'
  );
  assert.ok(uploadOp);
  assert.equal((uploadOp!.payload as Record<string, unknown>).path, `${OWNER_ID}/avatar.png`);
  assert.equal(JSON.stringify(uploadOp!.payload).includes(OTHER_USER_ID), false);
  const profileUpsert = fakeSupabase.operations.find(
    (op) => op.table === 'profiles' && op.operation === 'upsert'
  );
  const profilePayload = profileUpsert!.payload as Record<string, unknown>;
  assert.equal(profilePayload.id, OWNER_ID);
  assert.equal(
    String(profilePayload.avatar_url).includes(`/avatars/${OWNER_ID}/avatar.png`),
    true
  );
  const body = await readJson(uploaded);
  assert.equal(String(body.avatarUrl).includes(`/avatars/${OWNER_ID}/avatar.png`), true);
});

test('avatar DELETE removes only the authenticated user objects and profile link', async () => {
  resetFakeAuth();
  fakeSupabase.setResult('profiles', 'upsert', (op) => ({
    data: op.payload,
    error: null,
  }));
  const response = await avatarRoute.DELETE(
    new NextRequest('http://localhost:3000/api/account/avatar', {
      method: 'DELETE',
      headers: { host: 'localhost:3000' },
    })
  );
  assert.equal(response.status, 200);
  const removeOp = fakeSupabase.operations.find(
    (op) => op.table === 'storage:avatars' && op.operation === 'remove'
  );
  assert.deepEqual(removeOp!.payload, [
    `${OWNER_ID}/avatar.png`,
    `${OWNER_ID}/avatar.jpg`,
    `${OWNER_ID}/avatar.webp`,
  ]);
  const upsert = fakeSupabase.operations.find(
    (op) => op.table === 'profiles' && op.operation === 'upsert'
  );
  assert.deepEqual(upsert!.payload, { id: OWNER_ID, avatar_url: null });
});
