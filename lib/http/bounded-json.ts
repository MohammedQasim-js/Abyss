export const DEFAULT_MAX_JSON_BODY_BYTES = 128 * 1024;

export type BoundedJsonResult =
  | { ok: true; value: unknown }
  | { ok: false; status: 400 | 413; error: string };

interface BoundedJsonRequest {
  headers: Headers;
  body: ReadableStream<Uint8Array> | null;
}

/**
 * Reads and parses a JSON request body with a hard byte cap. The cap is
 * enforced against both Content-Length and the actual streamed bytes so a
 * caller cannot force unbounded memory usage by omitting or spoofing the
 * declared length.
 */
export async function readBoundedJsonBody(
  req: BoundedJsonRequest,
  maxBytes: number = DEFAULT_MAX_JSON_BODY_BYTES
): Promise<BoundedJsonResult> {
  const declaredLength = Number(req.headers.get('content-length') ?? '0');
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    return { ok: false, status: 413, error: 'Request payload is too large.' };
  }
  if (!req.body) {
    return { ok: false, status: 400, error: 'Invalid JSON request body.' };
  }

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return { ok: false, status: 413, error: 'Request payload is too large.' };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON request body.' };
  }

  try {
    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const text = new TextDecoder().decode(merged);
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON request body.' };
  }
}
