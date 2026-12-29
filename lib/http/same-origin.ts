export type SameOriginCheckResult =
  | { ok: true }
  | { ok: false; error: string };

function normalizeHost(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Verifies that a state-changing request originated from the same host.
 *
 * - When an Origin header is present it must match Host / X-Forwarded-Host.
 * - When Origin is absent, cross-site Sec-Fetch-Site is rejected while
 *   non-browser clients and same-origin fetches remain supported.
 */
export function verifySameOriginHeaders(headers: Headers): SameOriginCheckResult {
  const origin = headers.get('origin');
  if (!origin) {
    const fetchSite = headers.get('sec-fetch-site')?.trim().toLowerCase();
    if (fetchSite === 'cross-site') {
      return { ok: false, error: 'Cross-origin request rejected.' };
    }
    return { ok: true };
  }

  const rawHost = headers.get('x-forwarded-host') ?? headers.get('host');
  if (!rawHost) {
    return { ok: true };
  }
  const expectedHost = normalizeHost(rawHost.split(',')[0] ?? '');

  try {
    const parsedOrigin = new URL(origin);
    if (normalizeHost(parsedOrigin.host) !== expectedHost) {
      return { ok: false, error: 'Cross-origin request rejected.' };
    }
  } catch {
    return { ok: false, error: 'Invalid request origin.' };
  }

  return { ok: true };
}
