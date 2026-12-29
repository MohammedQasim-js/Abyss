export const DEFAULT_MAX_MULTIPART_OVERHEAD_BYTES = 256 * 1024;

export type BoundedMultipartResult =
  | { ok: true; formData: FormData }
  | { ok: false; status: 400 | 413; error: string };

interface BoundedMultipartRequest {
  headers: Headers;
  body: ReadableStream<Uint8Array> | null;
}

export interface BoundedMultipartOptions {
  /** Maximum allowed file/content bytes (not including multipart framing). */
  maxContentBytes: number;
  /** Additional allowance for boundaries, headers, and small form fields. */
  maxOverheadBytes?: number;
  invalidContentTypeMessage?: string;
  invalidBodyMessage?: string;
  tooLargeMessage?: string;
}

/**
 * Parses a multipart/form-data request while enforcing a hard byte limit on
 * both Content-Length and the actual streamed body before FormData parsing.
 * This prevents memory exhaustion from omitted/spoofed Content-Length headers.
 */
export async function readBoundedMultipartFormData(
  req: BoundedMultipartRequest,
  options: BoundedMultipartOptions
): Promise<BoundedMultipartResult> {
  const maxTotalBytes =
    options.maxContentBytes +
    (options.maxOverheadBytes ?? DEFAULT_MAX_MULTIPART_OVERHEAD_BYTES);
  const invalidContentTypeMessage =
    options.invalidContentTypeMessage ?? 'Expected multipart/form-data upload.';
  const invalidBodyMessage =
    options.invalidBodyMessage ?? 'Invalid multipart request body.';
  const tooLargeMessage =
    options.tooLargeMessage ?? 'Request payload is too large.';

  const contentType = req.headers.get('content-type')?.trim() ?? '';
  if (!/^multipart\/form-data\b/i.test(contentType)) {
    return { ok: false, status: 400, error: invalidContentTypeMessage };
  }

  const declaredLength = Number(req.headers.get('content-length') ?? '0');
  if (Number.isFinite(declaredLength) && declaredLength > maxTotalBytes) {
    return { ok: false, status: 413, error: tooLargeMessage };
  }
  if (!req.body) {
    return { ok: false, status: 400, error: invalidBodyMessage };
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
      if (totalBytes > maxTotalBytes) {
        await reader.cancel().catch(() => {});
        return { ok: false, status: 413, error: tooLargeMessage };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: invalidBodyMessage };
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const request = new Request('http://localhost/', {
      method: 'POST',
      headers: { 'content-type': contentType },
      body: merged,
    });
    return { ok: true, formData: await request.formData() };
  } catch {
    return { ok: false, status: 400, error: invalidBodyMessage };
  }
}
