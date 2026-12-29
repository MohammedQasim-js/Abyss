import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getSupabasePublicConfig } from '@/lib/supabase/config';

/**
 * Server-only Supabase admin client authenticated with SUPABASE_SERVICE_ROLE_KEY.
 * Never import this module from any client component.
 */
export function createSupabaseAdminClient(): SupabaseClient | null {
  if (typeof window !== 'undefined') {
    throw new Error(
      'SECURITY VIOLATION: createSupabaseAdminClient must never be called in the browser.'
    );
  }

  const publicConfig = getSupabasePublicConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!publicConfig || !serviceRoleKey) {
    return null;
  }

  return createClient(publicConfig.url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function isSupabaseAdminConfigured(): boolean {
  if (typeof window !== 'undefined') return false;
  const publicConfig = getSupabasePublicConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(publicConfig && serviceRoleKey);
}
