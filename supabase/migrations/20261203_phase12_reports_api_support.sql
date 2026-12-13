-- Phase 12 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `report_runs`, `api_keys`, `outbound_webhooks`, and `support_tickets` with org-scoped RLS.

CREATE TABLE IF NOT EXISTS public.report_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    report_name TEXT NOT NULL,
    format TEXT NOT NULL DEFAULT 'CSV' CHECK (format IN ('CSV', 'PDF')),
    status TEXT NOT NULL DEFAULT 'ready',
    storage_path TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    key_prefix TEXT NOT NULL,
    key_hash TEXT NOT NULL,
    scopes TEXT[] NOT NULL DEFAULT '{}'::text[],
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.outbound_webhooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    target_url TEXT NOT NULL,
    events TEXT[] NOT NULL DEFAULT '{}'::text[],
    signing_secret TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high')),
    description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.report_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outbound_webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members access report_runs" ON public.report_runs;
CREATE POLICY "Org members access report_runs" ON public.report_runs FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = report_runs.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org admins access api_keys" ON public.api_keys;
CREATE POLICY "Org admins access api_keys" ON public.api_keys FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = api_keys.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE' AND m.role IN ('business_manager', 'director', 'super_admin')));

DROP POLICY IF EXISTS "Org admins access outbound_webhooks" ON public.outbound_webhooks;
CREATE POLICY "Org admins access outbound_webhooks" ON public.outbound_webhooks FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = outbound_webhooks.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE' AND m.role IN ('business_manager', 'director', 'super_admin')));

DROP POLICY IF EXISTS "Org members access support_tickets" ON public.support_tickets;
CREATE POLICY "Org members access support_tickets" ON public.support_tickets FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = support_tickets.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));
