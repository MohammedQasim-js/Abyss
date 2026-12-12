'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabasePublicConfig } from '@/lib/supabase/config';

let browserClient: SupabaseClient | null = null;

/**
 * Returns a singleton browser Supabase client using only NEXT_PUBLIC_* credentials.
 * Returns null gracefully when Supabase is not configured so guest mode works cleanly.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  const config = getSupabasePublicConfig();
  if (!config) return null;

  if (!browserClient) {
    browserClient = createBrowserClient(config.url, config.anonKey);
  }
  return browserClient;
}
