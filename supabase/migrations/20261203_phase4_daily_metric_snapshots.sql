-- Phase 4 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `daily_metric_snapshots` for real, tenant-isolated analytics time-series storage.

CREATE TABLE IF NOT EXISTS public.daily_metric_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    snapshot_date DATE NOT NULL,
    channel TEXT NOT NULL DEFAULT 'all',
    impressions BIGINT NOT NULL DEFAULT 0,
    reach BIGINT NOT NULL DEFAULT 0,
    clicks BIGINT NOT NULL DEFAULT 0,
    leads INT NOT NULL DEFAULT 0,
    spend NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    engagement BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, business_id, snapshot_date, channel)
);

CREATE INDEX IF NOT EXISTS idx_daily_snapshots_org_date
    ON public.daily_metric_snapshots(organization_id, snapshot_date DESC);

CREATE INDEX IF NOT EXISTS idx_daily_snapshots_biz_date
    ON public.daily_metric_snapshots(business_id, snapshot_date DESC);

ALTER TABLE public.daily_metric_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members can view daily metric snapshots" ON public.daily_metric_snapshots;
CREATE POLICY "Org members can view daily metric snapshots"
    ON public.daily_metric_snapshots
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = daily_metric_snapshots.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
        )
    );

DROP POLICY IF EXISTS "Org managers can upsert daily metric snapshots" ON public.daily_metric_snapshots;
CREATE POLICY "Org managers can upsert daily metric snapshots"
    ON public.daily_metric_snapshots
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = daily_metric_snapshots.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
              AND m.role IN ('business_manager', 'director', 'super_admin')
        )
    );
