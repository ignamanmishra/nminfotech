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

const parsed = envSchema.safeParse(import.meta.env);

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
