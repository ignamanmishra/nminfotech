import { createClient } from '@supabase/supabase-js';
import { env } from '@/utils/env';

// Fallback placeholder credentials for development when live Supabase is not yet linked
const fallbackUrl = 'https://placeholder-sbh.supabase.co';
const fallbackKey = 'sbh-anon-key-placeholder-dev-mode';

if (!env.isSupabaseConfigured) {
  console.info(
    'ℹ️ [SBH Command Center] Running in Mock / Dev Mode: Live Supabase backend is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env when ready.'
  );
}

export const supabase = createClient(
  env.isSupabaseConfigured ? env.SUPABASE_URL : fallbackUrl,
  env.isSupabaseConfigured ? env.SUPABASE_ANON_KEY : fallbackKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);
