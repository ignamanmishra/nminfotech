-- ==============================================================================
-- RIAVRA AUTOMATION CLOUD — PHASE 25: DIRECTOR APPROVAL BACKEND COMPLETION
-- ==============================================================================
-- NON-DESTRUCTIVE ADDITIVE MIGRATION (Completes all Stage 1 entities & RLS)
-- ==============================================================================
BEGIN;

CREATE TABLE IF NOT EXISTS public.approval_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL UNIQUE REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    assigned_director_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    due_at TIMESTAMPTZ,
    locked_version INT NOT NULL DEFAULT 1,
    status VARCHAR(40) NOT NULL DEFAULT 'PENDING_APPROVAL',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.campaign_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    approved_version INT NOT NULL,
    scheduled_for TIMESTAMPTZ NOT NULL,
    timezone VARCHAR(60) NOT NULL DEFAULT 'Asia/Kolkata',
    status VARCHAR(30) NOT NULL DEFAULT 'QUEUED', -- QUEUED, DISPATCHED, CANCELLED, BLOCKED_UNAPPROVED
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.campaign_execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    schedule_id UUID REFERENCES public.campaign_schedules(id) ON DELETE SET NULL,
    approved_version INT NOT NULL,
    execution_status VARCHAR(30) NOT NULL, -- SUCCESS, FAILED, SKIPPED_UNAPPROVED
    provider_ref TEXT,
    error_message TEXT,
    executed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.campaign_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    mime_type VARCHAR(100),
    uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reminder_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    category VARCHAR(40) NOT NULL, -- facebook, instagram, youtube, hoardings, newspaper, whatsapp
    rule_type VARCHAR(50) NOT NULL, -- APPROVAL_PENDING, EXECUTION_DUE, RENEWAL_EXPIRY, ESCALATION
    days_before INT NOT NULL DEFAULT 2,
    delay_hours INT NOT NULL DEFAULT 24,
    repeat_interval_hours INT NOT NULL DEFAULT 24,
    max_reminders INT NOT NULL DEFAULT 3,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organization_id, category, rule_type)
);

CREATE TABLE IF NOT EXISTS public.campaign_calendar_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    event_type VARCHAR(40) NOT NULL,
    title TEXT NOT NULL,
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ,
    status VARCHAR(40) NOT NULL DEFAULT 'SCHEDULED',
    owner_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.approval_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_execution_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminder_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_calendar_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members access approval_requests" ON public.approval_requests;
CREATE POLICY "Org members access approval_requests" ON public.approval_requests
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access campaign_schedules" ON public.campaign_schedules;
CREATE POLICY "Org members access campaign_schedules" ON public.campaign_schedules
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access campaign_execution_logs" ON public.campaign_execution_logs;
CREATE POLICY "Org members access campaign_execution_logs" ON public.campaign_execution_logs
  FOR SELECT TO authenticated USING (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members insert campaign_execution_logs" ON public.campaign_execution_logs;
CREATE POLICY "Org members insert campaign_execution_logs" ON public.campaign_execution_logs
  FOR INSERT TO authenticated WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access campaign_attachments" ON public.campaign_attachments;
CREATE POLICY "Org members access campaign_attachments" ON public.campaign_attachments
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access reminder_rules" ON public.reminder_rules;
CREATE POLICY "Org members access reminder_rules" ON public.reminder_rules
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access campaign_calendar_events" ON public.campaign_calendar_events;
CREATE POLICY "Org members access campaign_calendar_events" ON public.campaign_calendar_events
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

COMMIT;
