import test from 'node:test';
import assert from 'node:assert/strict';
import { readBoundedJsonBody } from './bounded-json';

function streamRequest(body: string) {
  return new Request('http://localhost/api/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
}

test('readBoundedJsonBody parses valid JSON within the size limit', async () => {
  const req = streamRequest(JSON.stringify({ message: 'hello', count: 2 }));
  const result = await readBoundedJsonBody(req, 1024);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.value, { message: 'hello', count: 2 });
  }
});

test('readBoundedJsonBody rejects malformed JSON and missing bodies safely', async () => {
  const malformed = await readBoundedJsonBody(streamRequest('{bad json'), 1024);
  assert.equal(malformed.ok, false);
  if (!malformed.ok) {
    assert.equal(malformed.status, 400);
    assert.equal(malformed.error, 'Invalid JSON request body.');
  }

  const missing = await readBoundedJsonBody({ headers: new Headers(), body: null }, 1024);
  assert.equal(missing.ok, false);
  if (!missing.ok) assert.equal(missing.status, 400);
});

test('readBoundedJsonBody enforces declared and streamed byte limits', async () => {
  const declaredTooLarge = await readBoundedJsonBody(
    {
      headers: new Headers({ 'content-length': '9999' }),
      body: streamRequest('{}').body,
    },
    100
  );
  assert.equal(declaredTooLarge.ok, false);
  if (!declaredTooLarge.ok) {
    assert.equal(declaredTooLarge.status, 413);
    assert.equal(declaredTooLarge.error, 'Request payload is too large.');
  }

  const chunkedStream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{"a":"'));
      controller.enqueue(new TextEncoder().encode('x'.repeat(50)));
      controller.enqueue(new TextEncoder().encode('"}'));
      controller.close();
    },
  });
  const streamedTooLarge = await readBoundedJsonBody(
    { headers: new Headers(), body: chunkedStream },
    20
  );
  assert.equal(streamedTooLarge.ok, false);
  if (!streamedTooLarge.ok) {
    assert.equal(streamedTooLarge.status, 413);
  }
});

test('readBoundedJsonBody maps stream read failures to a 400 response', async () => {
  const failingStream = new ReadableStream<Uint8Array>({
    pull(controller) {
      controller.error(new Error('socket closed'));
    },
  });
  const result = await readBoundedJsonBody(
    { headers: new Headers(), body: failingStream },
    1024
  );
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.status, 400);
    assert.equal(result.error, 'Invalid JSON request body.');
  }
});
