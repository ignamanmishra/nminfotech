/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_APP_ENV?: 'development' | 'staging' | 'production';
  readonly VITE_ENABLE_MOCK_DATA?: string;
  readonly VITE_ENABLE_AI_ASSISTANT_MOCK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
