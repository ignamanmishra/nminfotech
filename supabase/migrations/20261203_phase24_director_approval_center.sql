-- ==============================================================================
-- RIAVRA AUTOMATION CLOUD — PHASE 24: CENTRAL DIRECTOR APPROVAL & CAMPAIGNS
-- ==============================================================================
-- NON-DESTRUCTIVE ADDITIVE MIGRATION WITH STRICT MULTI-TENANT RLS
-- ==============================================================================
BEGIN;

CREATE TABLE IF NOT EXISTS public.campaign_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    department VARCHAR(60) NOT NULL DEFAULT 'social', -- social, hoarding, newspaper, whatsapp, marketing
    platform VARCHAR(40) NOT NULL, -- facebook, instagram, youtube, hoarding, newspaper, whatsapp
    account_id TEXT,
    campaign_name TEXT NOT NULL,
    title TEXT NOT NULL,
    content_body TEXT,
    hashtags TEXT,
    media_urls TEXT[] DEFAULT '{}',
    thumbnail_url TEXT,
    content_type VARCHAR(40) NOT NULL DEFAULT 'POST',
    proposed_date DATE,
    proposed_time VARCHAR(20),
    booking_deadline DATE,
    budget_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
    actual_cost_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
    creator_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    creator_name TEXT,
    status VARCHAR(40) NOT NULL DEFAULT 'DRAFT',
    current_version INT NOT NULL DEFAULT 1,
    approval_invalidated_at TIMESTAMPTZ,
    provider_post_id TEXT,
    provider_post_url TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.approval_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    snapshot JSONB NOT NULL,
    submitted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.approval_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    version_number INT NOT NULL DEFAULT 1,
    action VARCHAR(40) NOT NULL, -- SUBMIT, APPROVE, REJECT, REQUEST_CHANGES, BULK_APPROVE, BULK_REJECT, RESUBMIT, APPROVAL_INVALIDATED_ON_EDIT
    actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    actor_name TEXT,
    reason TEXT,
    comments TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.hoarding_installation_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    installation_status VARCHAR(40) NOT NULL DEFAULT 'AWAITING_INSTALLATION',
    actual_installation_date DATE,
    removal_expiry_date DATE,
    proof_urls TEXT[] DEFAULT '{}',
    vendor_confirmation TEXT,
    actual_cost_inr NUMERIC(12, 2) DEFAULT 0,
    notes TEXT,
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.newspaper_publication_proofs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    actual_publication_date DATE,
    clipping_url TEXT NOT NULL,
    vendor_confirmation TEXT,
    notes TEXT,
    uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.whatsapp_broadcast_recipients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    list_name TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'CRM',
    total_contacts INT NOT NULL DEFAULT 0,
    eligible_contacts INT NOT NULL DEFAULT 0,
    opt_out_count INT NOT NULL DEFAULT 0,
    consent_verified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.whatsapp_daily_execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    execution_date DATE NOT NULL,
    planned_recipients INT NOT NULL DEFAULT 0,
    actual_recipients INT NOT NULL DEFAULT 0,
    sent_count INT NOT NULL DEFAULT 0,
    delivered_count INT NOT NULL DEFAULT 0,
    read_count INT NOT NULL DEFAULT 0,
    failed_count INT NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    evidence_url TEXT,
    provider_ref TEXT,
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organization_id, request_id, execution_date)
);

CREATE TABLE IF NOT EXISTS public.notification_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    category VARCHAR(40) NOT NULL, -- facebook, instagram, youtube, hoardings, newspaper, whatsapp
    to_emails TEXT[] NOT NULL DEFAULT '{}',
    cc_emails TEXT[] NOT NULL DEFAULT '{}',
    escalation_emails TEXT[] NOT NULL DEFAULT '{}',
    department_owner_email TEXT,
    reminder_days_before INT NOT NULL DEFAULT 2,
    escalation_delay_hours INT NOT NULL DEFAULT 24,
    repeat_interval_hours INT NOT NULL DEFAULT 24,
    max_reminders INT NOT NULL DEFAULT 3,
    enabled_events JSONB NOT NULL DEFAULT '{"approval":true,"pendingReminder":true,"approved":true,"rejected":true,"executionReminder":true,"escalation":true,"renewal":true,"completion":true}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organization_id, category)
);

CREATE TABLE IF NOT EXISTS public.reminder_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    category VARCHAR(40) NOT NULL,
    reminder_type VARCHAR(60) NOT NULL,
    scheduled_for TIMESTAMPTZ NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- PENDING, SENT, STOPPED, FAILED
    attempts INT NOT NULL DEFAULT 0,
    idempotency_key TEXT UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.escalation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    category VARCHAR(40) NOT NULL,
    escalated_to TEXT[] NOT NULL DEFAULT '{}',
    reason TEXT NOT NULL,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS across all Phase 24 tables
ALTER TABLE public.campaign_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hoarding_installation_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newspaper_publication_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_broadcast_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_daily_execution_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminder_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escalation_logs ENABLE ROW LEVEL SECURITY;

-- Tenant-isolated policies
DROP POLICY IF EXISTS "Org members access campaign_requests" ON public.campaign_requests;
CREATE POLICY "Org members access campaign_requests" ON public.campaign_requests
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members read approval_versions" ON public.approval_versions;
CREATE POLICY "Org members read approval_versions" ON public.approval_versions
  FOR SELECT TO authenticated USING (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members insert approval_versions" ON public.approval_versions;
CREATE POLICY "Org members insert approval_versions" ON public.approval_versions
  FOR INSERT TO authenticated WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members read approval_decisions" ON public.approval_decisions;
CREATE POLICY "Org members read approval_decisions" ON public.approval_decisions
  FOR SELECT TO authenticated USING (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members insert approval_decisions" ON public.approval_decisions;
CREATE POLICY "Org members insert approval_decisions" ON public.approval_decisions
  FOR INSERT TO authenticated WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access hoarding_installation_records" ON public.hoarding_installation_records;
CREATE POLICY "Org members access hoarding_installation_records" ON public.hoarding_installation_records
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access newspaper_publication_proofs" ON public.newspaper_publication_proofs;
CREATE POLICY "Org members access newspaper_publication_proofs" ON public.newspaper_publication_proofs
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access whatsapp_broadcast_recipients" ON public.whatsapp_broadcast_recipients;
CREATE POLICY "Org members access whatsapp_broadcast_recipients" ON public.whatsapp_broadcast_recipients
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access whatsapp_daily_execution_logs" ON public.whatsapp_daily_execution_logs;
CREATE POLICY "Org members access whatsapp_daily_execution_logs" ON public.whatsapp_daily_execution_logs
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access notification_settings" ON public.notification_settings;
CREATE POLICY "Org members access notification_settings" ON public.notification_settings
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access reminder_jobs" ON public.reminder_jobs;
CREATE POLICY "Org members access reminder_jobs" ON public.reminder_jobs
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access escalation_logs" ON public.escalation_logs;
CREATE POLICY "Org members access escalation_logs" ON public.escalation_logs
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

COMMIT;
