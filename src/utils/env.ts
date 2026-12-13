import { z } from 'zod';

const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url().optional().or(z.literal('')),
  VITE_SUPABASE_ANON_KEY: z.string().optional().or(z.literal('')),
  VITE_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  VITE_ENABLE_MOCK_DATA: z
    .string()
    .transform((val) => val === 'true')
    .default('true'),
  VITE_ENABLE_AI_ASSISTANT_MOCK: z
    .string()
    .transform((val) => val === 'true')
    .default('true'),
});

// Each value is named: passing import.meta.env as a whole would copy every VITE_ value, secrets included, into the public files.
const parsed = envSchema.safeParse({
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
  VITE_APP_ENV: import.meta.env.VITE_APP_ENV,
  VITE_ENABLE_MOCK_DATA: import.meta.env.VITE_ENABLE_MOCK_DATA,
  VITE_ENABLE_AI_ASSISTANT_MOCK: import.meta.env.VITE_ENABLE_AI_ASSISTANT_MOCK,
});

if (!parsed.success) {
  console.warn('⚠️ Environment variable configuration warnings:', parsed.error.format());
}

export const env = {
  SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || '',
  SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  APP_ENV: import.meta.env.VITE_APP_ENV || 'development',
  ENABLE_MOCK_DATA: import.meta.env.VITE_ENABLE_MOCK_DATA !== 'false',
  ENABLE_AI_ASSISTANT_MOCK: import.meta.env.VITE_ENABLE_AI_ASSISTANT_MOCK !== 'false',
  isSupabaseConfigured: Boolean(
    import.meta.env.VITE_SUPABASE_URL && 
    import.meta.env.VITE_SUPABASE_ANON_KEY &&
    !import.meta.env.VITE_SUPABASE_URL.includes('your-project-id')
  ),
};
