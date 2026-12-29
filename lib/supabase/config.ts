export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
}

const PLACEHOLDER_TOKENS = [
  'your_supabase',
  'your-project',
  'your_key',
  'placeholder',
  'example.supabase.co',
];

function isPlaceholderValue(value: string): boolean {
  const lower = value.toLowerCase();
  return PLACEHOLDER_TOKENS.some((token) => lower.includes(token));
}

/**
 * Validates public Supabase configuration (URL + anon key).
 * Never reads SUPABASE_SERVICE_ROLE_KEY.
 */
export function getSupabasePublicConfig(
  env: Record<string, string | undefined> = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  }
): SupabasePublicConfig | null {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

  if (!url || !anonKey) return null;
  if (isPlaceholderValue(url) || isPlaceholderValue(anonKey)) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return {
      url: parsed.origin,
      anonKey,
    };
  } catch {
    return null;
  }
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicConfig() !== null;
}

/**
 * Prevents open redirects in auth callbacks and sign-in redirect query params.
 * Allows only relative local paths starting with a single '/'.
 */
export function sanitizeRedirectPath(raw: string | null | undefined, fallback: string = '/'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/')) return fallback;
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return fallback;
  if (/[\r\n]/.test(trimmed)) return fallback;
  try {
    const testUrl = new URL(trimmed, 'http://localhost');
    if (testUrl.origin !== 'http://localhost') return fallback;
    return `${testUrl.pathname}${testUrl.search}${testUrl.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * Validates that an image/avatar URL uses only safe http/https schemes.
 */
export function sanitizeSafeImageUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Accepts only the authenticated user's own Supabase Storage avatar URL.
 * Prevents profile updates from attaching arbitrary external tracking URLs or
 * pointing at another user's storage folder.
 */
export function sanitizeOwnedAvatarUrl(
  raw: string | null | undefined,
  userId: string,
  supabaseUrl: string
): string | null {
  const safe = sanitizeSafeImageUrl(raw);
  if (!safe || !userId || !supabaseUrl) return null;
  try {
    const parsed = new URL(safe);
    const base = new URL(supabaseUrl);
    if (parsed.origin !== base.origin) return null;
    const prefix = `/storage/v1/object/public/avatars/${encodeURIComponent(userId)}/`;
    if (!parsed.pathname.startsWith(prefix)) return null;
    const filename = parsed.pathname.slice(prefix.length);
    if (!/^avatar\.(?:png|jpg|jpeg|webp)$/.test(filename)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export const MAX_DISPLAY_NAME_LENGTH = 60;

export function validateDisplayName(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Display name must be text.' };
  }
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(raw)) {
    return { ok: false, error: 'Display name contains unsupported characters.' };
  }
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  if (trimmed.length > MAX_DISPLAY_NAME_LENGTH) {
    return {
      ok: false,
      error: `Display name must be ${MAX_DISPLAY_NAME_LENGTH} characters or fewer.`,
    };
  }
  return { ok: true, value: trimmed };
}

export const ALLOWED_AVATAR_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;
export const AVATAR_FILE_INPUT_ACCEPT = ALLOWED_AVATAR_MIME_TYPES.join(',');
export type AllowedAvatarMime = (typeof ALLOWED_AVATAR_MIME_TYPES)[number];
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MiB

export function extensionForAvatarMime(mime: AllowedAvatarMime): string {
  switch (mime) {
    case 'image/png':
      return 'png';
    case 'image/jpeg':
      return 'jpg';
    case 'image/webp':
      return 'webp';
  }
}

/**
 * Validates avatar MIME type, byte size, and leading magic bytes.
 */
export function validateAvatarUploadMeta(input: {
  mimeType: string;
  sizeBytes: number;
  headerBytes?: Uint8Array;
}): { ok: true; mime: AllowedAvatarMime; ext: string } | { ok: false; error: string } {
  if (!(ALLOWED_AVATAR_MIME_TYPES as readonly string[]).includes(input.mimeType)) {
    return {
      ok: false,
      error: 'Unsupported image format. Upload a PNG, JPEG, or WebP image.',
    };
  }
  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0) {
    return { ok: false, error: 'Uploaded file is empty.' };
  }
  if (input.sizeBytes > MAX_AVATAR_BYTES) {
    return { ok: false, error: 'Avatar image must be 2 MB or smaller.' };
  }

  const mime = input.mimeType as AllowedAvatarMime;
  if (input.headerBytes) {
    const b = input.headerBytes;
    const isPng =
      b.length >= 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
    const isJpeg = b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    const isWebp =
      b.length >= 12 &&
      b[0] === 0x52 &&
      b[1] === 0x49 &&
      b[2] === 0x46 &&
      b[3] === 0x46 &&
      b[8] === 0x57 &&
      b[9] === 0x45 &&
      b[10] === 0x42 &&
      b[11] === 0x50;

    if (
      (mime === 'image/png' && !isPng) ||
      (mime === 'image/jpeg' && !isJpeg) ||
      (mime === 'image/webp' && !isWebp)
    ) {
      return {
        ok: false,
        error: 'File content does not match the declared image format.',
      };
    }
  }

  return { ok: true, mime, ext: extensionForAvatarMime(mime) };
}
