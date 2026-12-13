-- Phase 17 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `email_outbox` with idempotency keys, outbox states, correlation IDs, and RLS.

CREATE TABLE IF NOT EXISTS public.email_outbox (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    idempotency_key TEXT UNIQUE,
    template_id TEXT NOT NULL,
    recipient_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sending', 'sent', 'failed', 'retry_scheduled', 'suppressed')),
    provider_message_id TEXT,
    correlation_id UUID NOT NULL DEFAULT gen_random_uuid(),
    error_message TEXT,
    attempts INT NOT NULL DEFAULT 0,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.email_outbox ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org admins can view email outbox" ON public.email_outbox;
CREATE POLICY "Org admins can view email outbox" ON public.email_outbox FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = email_outbox.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
              AND m.role IN ('business_manager', 'director', 'super_admin')
        )
    );
