'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

let supabaseClient: SupabaseClient<Database> | undefined;

function getSupabaseCredentials() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'Configuration Supabase manquante : renseignez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.',
    );
  }

  return { url, anonKey };
}

export function createSupabaseBrowserClient() {
  if (!supabaseClient) {
    const { url, anonKey } = getSupabaseCredentials();
    supabaseClient = createBrowserClient<Database>(url, anonKey);
  }

  return supabaseClient;
}
