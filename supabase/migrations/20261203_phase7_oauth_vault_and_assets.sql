-- Phase 7 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates server-side `integration_credentials` vault and `discovered_assets` catalog.

CREATE TABLE IF NOT EXISTS public.integration_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    provider_user_id TEXT,
    provider_email TEXT,
    access_token_encrypted TEXT NOT NULL,
    refresh_token_encrypted TEXT,
    scopes TEXT[] NOT NULL DEFAULT '{}'::text[],
    expires_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'CONNECTED' CHECK (status IN ('CONNECTED', 'EXPIRED', 'REVOKED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, provider)
);

ALTER TABLE public.integration_credentials ENABLE ROW LEVEL SECURITY;

-- Strict zero-trust policy: client browsers cannot SELECT raw encrypted tokens directly;
-- only Edge Functions using service_role read/write `integration_credentials`.
DROP POLICY IF EXISTS "Deny direct client reads on integration_credentials" ON public.integration_credentials;
CREATE POLICY "Deny direct client reads on integration_credentials"
    ON public.integration_credentials FOR SELECT
    USING (FALSE);

CREATE TABLE IF NOT EXISTS public.discovered_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    external_asset_id TEXT NOT NULL,
    asset_name TEXT NOT NULL,
    asset_type TEXT NOT NULL,
    assigned_business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'UNASSIGNED' CHECK (status IN ('ACTIVE', 'PAUSED', 'UNASSIGNED')),
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, provider, external_asset_id)
);

ALTER TABLE public.discovered_assets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members can view discovered assets" ON public.discovered_assets;
CREATE POLICY "Org members can view discovered assets"
    ON public.discovered_assets FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = discovered_assets.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
        )
    );
