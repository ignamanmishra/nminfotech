-- ==============================================================================
-- RIAVRA AUTOMATION CLOUD — PHASE 20 COMPLETE SAAS ADDITIVE MIGRATION
-- ==============================================================================
-- NON-DESTRUCTIVE: Purely additive schema only (preserves all existing data).
-- Adds tables for AI Provider Config, Org AI Credits, Background Jobs,
-- Billing Coupons, CRM Pipeline/Companies, Email Campaigns, Media Library, Prompts.
-- ==============================================================================
BEGIN;

CREATE TABLE IF NOT EXISTS public.platform_admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Platform admin reads own row" ON public.platform_admins;
CREATE POLICY "Platform admin reads own row" ON public.platform_admins
  FOR SELECT TO authenticated USING (auth_user_id = auth.uid());

CREATE TABLE IF NOT EXISTS public.ai_provider_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(30) NOT NULL UNIQUE, -- 'claude', 'openai', 'gemini'
    display_name VARCHAR(80) NOT NULL,
    default_model VARCHAR(100) NOT NULL,
    routing_priority INT NOT NULL DEFAULT 1,
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    max_monthly_spend_inr NUMERIC(12, 2) NOT NULL DEFAULT 25000,
    key_configured BOOLEAN NOT NULL DEFAULT false,
    key_hint VARCHAR(24), -- masked hint only, never raw secret
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.ai_provider_configs (provider, display_name, default_model, routing_priority, is_enabled, max_monthly_spend_inr)
VALUES
  ('gemini', 'Google Gemini', 'gemini-2.5-flash', 1, true, 25000),
  ('openai', 'OpenAI GPT', 'gpt-4o-mini', 2, true, 25000),
  ('claude', 'Anthropic Claude', 'claude-3-5-sonnet-latest', 3, true, 25000)
ON CONFLICT (provider) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.org_ai_credits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL UNIQUE REFERENCES public.organizations(id) ON DELETE CASCADE,
    allocated_credits INT NOT NULL DEFAULT 5000,
    used_credits INT NOT NULL DEFAULT 0,
    monthly_spend_limit_inr NUMERIC(12, 2) NOT NULL DEFAULT 10000,
    current_spend_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.background_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    job_type VARCHAR(80) NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(30) NOT NULL DEFAULT 'QUEUED', -- 'QUEUED', 'RUNNING', 'COMPLETED', 'FAILED'
    attempts INT NOT NULL DEFAULT 0,
    max_attempts INT NOT NULL DEFAULT 3,
    last_error TEXT,
    scheduled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.billing_coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(40) NOT NULL UNIQUE,
    discount_type VARCHAR(20) NOT NULL DEFAULT 'PERCENT', -- 'PERCENT', 'FLAT'
    discount_value NUMERIC(10, 2) NOT NULL DEFAULT 10,
    max_uses INT NOT NULL DEFAULT 100,
    used_count INT NOT NULL DEFAULT 0,
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.crm_companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    name VARCHAR(160) NOT NULL,
    industry VARCHAR(100),
    website TEXT,
    phone VARCHAR(40),
    email VARCHAR(160),
    city VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.crm_deals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    title VARCHAR(180) NOT NULL,
    company_name VARCHAR(160),
    contact_name VARCHAR(160),
    stage VARCHAR(30) NOT NULL DEFAULT 'NEW', -- 'NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'
    value_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
    owner_name VARCHAR(120),
    follow_up_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.email_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    name VARCHAR(180) NOT NULL,
    subject VARCHAR(220) NOT NULL,
    body_html TEXT NOT NULL,
    audience_segment VARCHAR(100) NOT NULL DEFAULT 'ALL_CONTACTS',
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT', -- 'DRAFT', 'SCHEDULED', 'SENT'
    recipients_count INT NOT NULL DEFAULT 0,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.media_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    title VARCHAR(180) NOT NULL,
    asset_type VARCHAR(30) NOT NULL DEFAULT 'IMAGE', -- 'IMAGE', 'VIDEO', 'DOCUMENT'
    url TEXT NOT NULL,
    tags TEXT[] DEFAULT '{}',
    size_bytes BIGINT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.prompt_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    title VARCHAR(160) NOT NULL,
    category VARCHAR(80) NOT NULL DEFAULT 'MARKETING',
    provider VARCHAR(30) NOT NULL DEFAULT 'gemini',
    prompt_text TEXT NOT NULL,
    is_shared BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.ai_provider_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_ai_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.background_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_templates ENABLE ROW LEVEL SECURITY;

-- Platform Admin policies
DROP POLICY IF EXISTS "Platform admins manage ai_provider_configs" ON public.ai_provider_configs;
CREATE POLICY "Platform admins manage ai_provider_configs" ON public.ai_provider_configs
  FOR ALL TO authenticated USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Org members read ai_provider_configs" ON public.ai_provider_configs;
CREATE POLICY "Org members read ai_provider_configs" ON public.ai_provider_configs
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Platform admins manage org_ai_credits" ON public.org_ai_credits;
CREATE POLICY "Platform admins manage org_ai_credits" ON public.org_ai_credits
  FOR ALL TO authenticated USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Org members read org_ai_credits" ON public.org_ai_credits;
CREATE POLICY "Org members read org_ai_credits" ON public.org_ai_credits
  FOR SELECT TO authenticated USING (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Platform admins manage background_jobs" ON public.background_jobs;
CREATE POLICY "Platform admins manage background_jobs" ON public.background_jobs
  FOR ALL TO authenticated USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Org members access background_jobs" ON public.background_jobs;
CREATE POLICY "Org members access background_jobs" ON public.background_jobs
  FOR ALL TO authenticated USING (organization_id IS NOT NULL AND public.is_org_member(organization_id))
  WITH CHECK (organization_id IS NOT NULL AND public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Platform admins manage billing_coupons" ON public.billing_coupons;
CREATE POLICY "Platform admins manage billing_coupons" ON public.billing_coupons
  FOR ALL TO authenticated USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Authenticated read active coupons" ON public.billing_coupons;
CREATE POLICY "Authenticated read active coupons" ON public.billing_coupons
  FOR SELECT TO authenticated USING (is_active = true);

-- Tenant-isolated policies
DROP POLICY IF EXISTS "Org members access crm_companies" ON public.crm_companies;
CREATE POLICY "Org members access crm_companies" ON public.crm_companies
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access crm_deals" ON public.crm_deals;
CREATE POLICY "Org members access crm_deals" ON public.crm_deals
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access email_campaigns" ON public.email_campaigns;
CREATE POLICY "Org members access email_campaigns" ON public.email_campaigns
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access media_assets" ON public.media_assets;
CREATE POLICY "Org members access media_assets" ON public.media_assets
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access prompt_templates" ON public.prompt_templates;
CREATE POLICY "Org members access prompt_templates" ON public.prompt_templates
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

COMMIT;
