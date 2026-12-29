import assert from 'node:assert/strict';
import test from 'node:test';
import { formatSupabaseDbError } from './server';

test('formatSupabaseDbError returns safe mapped errors and redacts diagnostic metadata', () => {
  const originalConsoleError = console.error;
  const calls: unknown[][] = [];
  console.error = (...args: unknown[]) => {
    calls.push(args);
  };

  try {
    const longTail = 'x'.repeat(600);
    const result = formatSupabaseDbError(
      {
        code: 'XX000',
        message:
          'internal failure\r\nAuthorization: Bearer super-secret-token ' +
          'upstream Bearer standalone-secret ' +
          'api_key=plain-secret user@example.com ' +
          'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signaturevalue ' +
          longTail,
        hint: 'refresh_token=refresh-secret',
        details: 'raw details must not be returned',
      },
      'Unable to save right now.',
      'test:route'
    );

    assert.deepEqual(result, { error: 'Unable to save right now.' });
    assert.equal(calls.length, 1);
    const logged = JSON.stringify(calls[0]);
    for (const secret of [
      'super-secret-token',
      'standalone-secret',
      'plain-secret',
      'user@example.com',
      'eyJhbGciOiJIUzI1NiJ9',
      'refresh-secret',
      'raw details must not be returned',
    ]) {
      assert.equal(logged.includes(secret), false, `log should redact ${secret}`);
    }
    assert.equal(logged.includes('Bearer [REDACTED]'), true);
    assert.equal(logged.includes('Authorization=[REDACTED]'), true);
    assert.equal(logged.includes('api_key=[REDACTED]'), true);
    assert.equal(logged.includes('[REDACTED_EMAIL]'), true);
    assert.equal(logged.includes('[REDACTED_JWT]'), true);
    assert.equal(logged.includes('refresh_token=[REDACTED]'), true);
    assert.equal(logged.includes('\\r'), false);
    assert.ok(logged.length < 900);

    assert.deepEqual(
      formatSupabaseDbError({ code: '42501', message: 'permission denied' }, 'fallback', 'test'),
      {
        code: 'SUPABASE_PERMISSION_DENIED',
        error:
          'Supabase table permission denied (42501). Run supabase/migrations/20261212000004_grant_table_privileges.sql in the Supabase SQL Editor.',
      }
    );
    assert.deepEqual(
      formatSupabaseDbError({ code: '42P01', message: 'missing relation' }, 'fallback', 'test'),
      {
        code: 'SUPABASE_SCHEMA_MISSING',
        error:
          'Supabase schema tables are missing. Run the migrations in supabase/migrations/ in order.',
      }
    );
    assert.deepEqual(
      formatSupabaseDbError({ code: '42703', message: 'missing column' }, 'fallback', 'test'),
      {
        code: 'SUPABASE_SCHEMA_OUTDATED',
        error:
          'Supabase schema is missing an expected column. Run the latest migrations in supabase/migrations/.',
      }
    );
  } finally {
    console.error = originalConsoleError;
  }
});
