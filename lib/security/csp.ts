import {
  APOD_IMAGE_HOST_SUFFIXES,
  buildCspHostSources,
} from '@/lib/security/media-hosts';

export const CSP_NONCE_HEADER = 'x-nonce';
export const CSP_HEADER = 'Content-Security-Policy';

const CSP_IMAGE_SOURCES = [
  "'self'",
  'data:',
  'https://*.supabase.co',
  ...buildCspHostSources(APOD_IMAGE_HOST_SUFFIXES),
];

/**
 * Generates a per-request nonce using the Web Crypto API (available in both
 * the Edge middleware runtime and Node.js).
 */
export function createCspNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function buildContentSecurityPolicy(options: {
  nonce: string;
  isDev?: boolean;
}): string {
  const { nonce, isDev = false } = options;
  if (!/^[A-Za-z0-9+/_-]+={0,2}$/.test(nonce)) {
    throw new Error('Invalid CSP nonce value.');
  }

  const scriptSrc = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"];
  if (isDev) {
    // Development-only Fast Refresh/HMR runtime uses eval; never enabled in production.
    scriptSrc.push("'unsafe-eval'");
  }

  const connectSrc = [
    "'self'",
    'https://*.supabase.co',
    'wss://*.supabase.co',
  ];
  if (isDev) {
    connectSrc.push('ws:', 'http://localhost:*');
  }

  return [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    "script-src-attr 'none'",
    // Nonces cannot authorize style="" attributes; React/Motion dynamic inline
    // styles require 'unsafe-inline' until they are migrated to CSS classes/variables.
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    `img-src ${CSP_IMAGE_SOURCES.join(' ')}`,
    // Journey narration plays local MP3s and generated Blob URLs from our API.
    "media-src 'self' blob:",
    `connect-src ${connectSrc.join(' ')}`,
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}
