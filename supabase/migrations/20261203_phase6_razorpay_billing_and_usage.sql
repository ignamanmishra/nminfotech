-- Phase 6 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `payment_webhook_events`, `usage_ledger`, and adds Razorpay + GST columns to `invoices`.

CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider TEXT NOT NULL DEFAULT 'razorpay',
    event_id TEXT NOT NULL UNIQUE,
    event_type TEXT NOT NULL,
    organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Super admin can read payment webhook events" ON public.payment_webhook_events;
CREATE POLICY "Super admin can read payment webhook events"
    ON public.payment_webhook_events FOR SELECT
    USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

CREATE TABLE IF NOT EXISTS public.usage_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    metric_key TEXT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    period_month TEXT NOT NULL DEFAULT to_char(NOW(), 'YYYY-MM'),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usage_ledger_org_period
    ON public.usage_ledger(organization_id, period_month, metric_key);

ALTER TABLE public.usage_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members can view their usage ledger" ON public.usage_ledger;
CREATE POLICY "Org members can view their usage ledger"
    ON public.usage_ledger FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = usage_ledger.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
        )
    );

ALTER TABLE public.invoices
    ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS gstin TEXT,
    ADD COLUMN IF NOT EXISTS cgst_amount NUMERIC(10, 2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS sgst_amount NUMERIC(10, 2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS igst_amount NUMERIC(10, 2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT,
    ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT;
