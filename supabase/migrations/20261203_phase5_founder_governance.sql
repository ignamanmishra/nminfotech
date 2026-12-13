-- Phase 5 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `feature_flags`, `platform_announcements`, and enforces append-only RLS on `audit_logs`.

CREATE TABLE IF NOT EXISTS public.feature_flags (
    key TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    rollout_scope TEXT NOT NULL DEFAULT 'global' CHECK (rollout_scope IN ('global', 'enterprise', 'beta')),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.feature_flags (key, label, description, enabled, rollout_scope) VALUES
    ('ai_studio_gemini', 'AI Studio (Google Gemini)', 'Enables Gemini-powered content, creative, and reply intelligence across workspaces.', TRUE, 'global'),
    ('razorpay_billing', 'Razorpay Subscription Billing', 'Enables automated GST invoicing and Razorpay checkout flows.', TRUE, 'global'),
    ('automation_cloud_builder', 'Automation Cloud Visual Builder', 'Enables @xyflow/react workflow orchestration and durable step execution.', FALSE, 'beta')
ON CONFLICT (key) DO NOTHING;

ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can read feature flags" ON public.feature_flags;
CREATE POLICY "Authenticated users can read feature flags"
    ON public.feature_flags FOR SELECT
    USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Super admin can manage feature flags" ON public.feature_flags;
CREATE POLICY "Super admin can manage feature flags"
    ON public.feature_flags FOR ALL
    USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

CREATE TABLE IF NOT EXISTS public.platform_announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.platform_announcements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can read active announcements" ON public.platform_announcements;
CREATE POLICY "Authenticated users can read active announcements"
    ON public.platform_announcements FOR SELECT
    USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Super admin can manage announcements" ON public.platform_announcements;
CREATE POLICY "Super admin can manage announcements"
    ON public.platform_announcements FOR ALL
    USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

-- Ensure audit_logs is immutable (append-only: SELECT + INSERT only; no UPDATE/DELETE via RLS)
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Super admin can read all audit logs" ON public.audit_logs;
CREATE POLICY "Super admin can read all audit logs"
    ON public.audit_logs FOR SELECT
    USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin' OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Authenticated users can insert audit logs" ON public.audit_logs;
CREATE POLICY "Authenticated users can insert audit logs"
    ON public.audit_logs FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);
