-- Phase 8 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `media_assets`, `publish_jobs`, `post_publish_results`, and `approvals`.

CREATE TABLE IF NOT EXISTS public.media_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    file_name TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
    size_bytes BIGINT NOT NULL DEFAULT 0,
    uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.publish_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    channels JSONB NOT NULL DEFAULT '[]'::jsonb,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    scheduled_for TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed', 'partial')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.post_publish_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    publish_job_id UUID NOT NULL REFERENCES public.publish_jobs(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    channel TEXT NOT NULL,
    external_post_id TEXT,
    permalink_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'failed')),
    error_message TEXT,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    business_name TEXT NOT NULL DEFAULT 'Workspace Unit',
    approval_type TEXT NOT NULL DEFAULT 'CONTENT_PUBLISH',
    title TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    requested_by_name TEXT NOT NULL DEFAULT 'Team Member',
    reviewed_by_name TEXT,
    reviewed_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publish_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_publish_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members access media_assets" ON public.media_assets;
CREATE POLICY "Org members access media_assets" ON public.media_assets FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = media_assets.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access publish_jobs" ON public.publish_jobs;
CREATE POLICY "Org members access publish_jobs" ON public.publish_jobs FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = publish_jobs.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access post_publish_results" ON public.post_publish_results;
CREATE POLICY "Org members access post_publish_results" ON public.post_publish_results FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = post_publish_results.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access approvals" ON public.approvals;
CREATE POLICY "Org members access approvals" ON public.approvals FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = approvals.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));
