import assert from 'node:assert/strict';
import test from 'node:test';
import { readBoundedMultipartFormData } from './bounded-multipart';

function buildMultipart(
  boundary: string,
  parts: Array<{ name: string; filename?: string; contentType?: string; content: string | Uint8Array }>
): { body: Uint8Array; contentType: string } {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const push = (value: string) => chunks.push(encoder.encode(value));

  for (const part of parts) {
    push(`--${boundary}\r\n`);
    if (part.filename) {
      push(
        `Content-Disposition: form-data; name="${part.name}"; filename="${part.filename}"\r\n`
      );
      push(`Content-Type: ${part.contentType ?? 'application/octet-stream'}\r\n\r\n`);
      chunks.push(
        typeof part.content === 'string' ? encoder.encode(part.content) : part.content
      );
    } else {
      push(`Content-Disposition: form-data; name="${part.name}"\r\n\r\n`);
      push(String(part.content));
    }
    push('\r\n');
  }
  push(`--${boundary}--\r\n`);

  const total = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { body, contentType: `multipart/form-data; boundary=${boundary}` };
}

test('readBoundedMultipartFormData parses a valid multipart upload', async () => {
  const multipart = buildMultipart('abyss-boundary', [
    {
      name: 'avatar',
      filename: 'avatar.png',
      contentType: 'image/png',
      content: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    },
  ]);
  const request = new Request('http://localhost/api/account/avatar', {
    method: 'POST',
    headers: { 'content-type': multipart.contentType },
    body: multipart.body as unknown as BodyInit,
  });

  const result = await readBoundedMultipartFormData(request, {
    maxContentBytes: 1024,
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  const file = result.formData.get('avatar');
  assert.ok(file instanceof File);
  assert.equal(file.name, 'avatar.png');
  assert.equal(file.type, 'image/png');
  assert.equal(file.size, 8);
});

test('readBoundedMultipartFormData rejects wrong content types and invalid bodies', async () => {
  const jsonRequest = new Request('http://localhost/api/account/avatar', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{}',
  });
  const wrongType = await readBoundedMultipartFormData(jsonRequest, {
    maxContentBytes: 1024,
  });
  assert.equal(wrongType.ok, false);
  if (!wrongType.ok) {
    assert.equal(wrongType.status, 400);
    assert.equal(wrongType.error, 'Expected multipart/form-data upload.');
  }

  const missingBody = await readBoundedMultipartFormData(
    { headers: new Headers({ 'content-type': 'multipart/form-data; boundary=x' }), body: null },
    { maxContentBytes: 1024 }
  );
  assert.equal(missingBody.ok, false);
  if (!missingBody.ok) assert.equal(missingBody.status, 400);

  const malformed = await readBoundedMultipartFormData(
    new Request('http://localhost/api/account/avatar', {
      method: 'POST',
      headers: { 'content-type': 'multipart/form-data; boundary=x' },
      body: 'not a multipart body',
    }),
    { maxContentBytes: 1024 }
  );
  assert.equal(malformed.ok, false);
  if (!malformed.ok) assert.equal(malformed.status, 400);
});

test('readBoundedMultipartFormData enforces declared and streamed size caps', async () => {
  const multipart = buildMultipart('abyss-boundary', [
    { name: 'avatar', filename: 'big.png', contentType: 'image/png', content: 'x'.repeat(300) },
  ]);

  const declaredTooLarge = await readBoundedMultipartFormData(
    {
      headers: new Headers({
        'content-type': multipart.contentType,
        'content-length': '99999',
      }),
      body: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(multipart.body);
          controller.close();
        },
      }),
    },
    { maxContentBytes: 100, maxOverheadBytes: 50, tooLargeMessage: 'Avatar too large.' }
  );
  assert.equal(declaredTooLarge.ok, false);
  if (!declaredTooLarge.ok) {
    assert.equal(declaredTooLarge.status, 413);
    assert.equal(declaredTooLarge.error, 'Avatar too large.');
  }

  const chunkedTooLarge = await readBoundedMultipartFormData(
    {
      headers: new Headers({ 'content-type': multipart.contentType }),
      body: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(multipart.body.subarray(0, 100));
          controller.enqueue(multipart.body.subarray(100));
          controller.close();
        },
      }),
    },
    { maxContentBytes: 100, maxOverheadBytes: 50, tooLargeMessage: 'Avatar too large.' }
  );
  assert.equal(chunkedTooLarge.ok, false);
  if (!chunkedTooLarge.ok) assert.equal(chunkedTooLarge.status, 413);
});
