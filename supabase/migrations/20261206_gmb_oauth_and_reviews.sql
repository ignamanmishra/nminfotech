-- RIAVRA Automation Cloud: Additive Migration for Server-Side GMB OAuth, Encrypted Tokens & Persistent Reviews
-- Safe, idempotent, non-destructive.

CREATE TABLE IF NOT EXISTS public.google_oauth_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_hash TEXT NOT NULL UNIQUE,
  organization_id UUID NOT NULL,
  user_id UUID NOT NULL,
  flow TEXT NOT NULL DEFAULT 'gmb',
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.google_oauth_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  google_account_email TEXT,
  google_subject TEXT,
  refresh_token_ciphertext TEXT NOT NULL,
  refresh_token_iv TEXT NOT NULL,
  refresh_token_tag TEXT NOT NULL,
  encryption_key_version TEXT NOT NULL DEFAULT 'v1',
  scopes TEXT[] NOT NULL DEFAULT ARRAY['https://www.googleapis.com/auth/business.manage'],
  connection_status TEXT NOT NULL DEFAULT 'connected',
  last_token_refresh_at TIMESTAMPTZ,
  last_error_code TEXT,
  last_error_at TIMESTAMPTZ,
  connected_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_google_oauth_connections_org ON public.google_oauth_connections(organization_id);

-- Additive columns on existing gmb_locations
ALTER TABLE public.gmb_locations ADD COLUMN IF NOT EXISTS google_connection_id UUID REFERENCES public.google_oauth_connections(id) ON DELETE SET NULL;
ALTER TABLE public.gmb_locations ADD COLUMN IF NOT EXISTS google_account_id TEXT;
ALTER TABLE public.gmb_locations ADD COLUMN IF NOT EXISTS google_location_resource_name TEXT;
ALTER TABLE public.gmb_locations ADD COLUMN IF NOT EXISTS last_reviews_synced_at TIMESTAMPTZ;
ALTER TABLE public.gmb_locations ADD COLUMN IF NOT EXISTS review_sync_status TEXT DEFAULT 'idle';
ALTER TABLE public.gmb_locations ADD COLUMN IF NOT EXISTS review_sync_error TEXT;
ALTER TABLE public.gmb_locations ADD COLUMN IF NOT EXISTS last_sync_started_at TIMESTAMPTZ;
ALTER TABLE public.gmb_locations ADD COLUMN IF NOT EXISTS next_sync_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS public.google_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  location_id UUID NOT NULL REFERENCES public.gmb_locations(id) ON DELETE CASCADE,
  external_review_id TEXT NOT NULL,
  google_review_name TEXT,
  reviewer_name TEXT,
  reviewer_photo_url TEXT,
  reviewer_is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  star_rating TEXT NOT NULL DEFAULT 'FIVE',
  comment TEXT,
  review_create_time TIMESTAMPTZ,
  review_update_time TIMESTAMPTZ,
  reply_comment TEXT,
  reply_update_time TIMESTAMPTZ,
  raw_google_data JSONB,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, location_id, external_review_id)
);

CREATE INDEX IF NOT EXISTS idx_google_reviews_org_loc ON public.google_reviews(organization_id, location_id);
CREATE INDEX IF NOT EXISTS idx_google_reviews_update_time ON public.google_reviews(review_update_time DESC);
CREATE INDEX IF NOT EXISTS idx_google_reviews_star_rating ON public.google_reviews(star_rating);

CREATE TABLE IF NOT EXISTS public.gmb_sync_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  location_id UUID REFERENCES public.gmb_locations(id) ON DELETE CASCADE,
  job_type TEXT NOT NULL DEFAULT 'reviews_sync',
  status TEXT NOT NULL DEFAULT 'queued',
  attempts INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 3,
  scheduled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  last_error_code TEXT,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.gmb_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  connection_id UUID,
  location_id UUID,
  job_id UUID,
  operation TEXT NOT NULL,
  status TEXT NOT NULL,
  safe_error_code TEXT,
  error_description TEXT,
  execution_duration_ms INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE public.google_oauth_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_oauth_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gmb_sync_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gmb_sync_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "google_reviews_org_read" ON public.google_reviews;
CREATE POLICY "google_reviews_org_read" ON public.google_reviews
  FOR SELECT
  USING (organization_id = NULLIF(auth.jwt() -> 'user_metadata' ->> 'organization_id', '')::uuid);

DROP POLICY IF EXISTS "google_oauth_connections_org_read" ON public.google_oauth_connections;
CREATE POLICY "google_oauth_connections_org_read" ON public.google_oauth_connections
  FOR SELECT
  USING (organization_id = NULLIF(auth.jwt() -> 'user_metadata' ->> 'organization_id', '')::uuid);

DROP POLICY IF EXISTS "gmb_sync_logs_org_read" ON public.gmb_sync_logs;
CREATE POLICY "gmb_sync_logs_org_read" ON public.gmb_sync_logs
  FOR SELECT
  USING (organization_id = NULLIF(auth.jwt() -> 'user_metadata' ->> 'organization_id', '')::uuid);
