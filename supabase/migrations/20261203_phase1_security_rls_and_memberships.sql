-- ============================================================================
-- PHASE 1: FORWARD-ONLY NON-DESTRUCTIVE SECURITY, MEMBERSHIPS & RLS MIGRATION
-- Safe to review & apply after inspecting live migration history.
-- Zero TRUNCATE / Zero tenant data DELETE.
-- ============================================================================

BEGIN;

-- 1. Non-destructive additive columns for schema-code alignment
ALTER TABLE IF EXISTS public.profiles
  ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'viewer',
  ADD COLUMN IF NOT EXISTS assigned_business_ids TEXT[] DEFAULT ARRAY['all']::TEXT[];

ALTER TABLE IF EXISTS public.workspaces
  ADD COLUMN IF NOT EXISTS industry TEXT;

-- 2. Relational Organization Memberships (replaces organizations.settings.subUsers JSONB)
CREATE TABLE IF NOT EXISTS public.organization_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL DEFAULT 'viewer',
  assigned_business_ids TEXT[] NOT NULL DEFAULT ARRAY['all']::TEXT[],
  custom_permissions JSONB DEFAULT '[]'::JSONB,
  status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INVITED', 'SUSPENDED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, auth_user_id)
);

CREATE INDEX IF NOT EXISTS idx_org_members_auth_user ON public.organization_members(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_org_members_org_id ON public.organization_members(organization_id);

-- 3. Email Delivery Audit Logs & Login Security Events
CREATE TABLE IF NOT EXISTS public.email_delivery_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  triggered_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  template_id VARCHAR(100) NOT NULL,
  recipient_email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  provider VARCHAR(50) NOT NULL DEFAULT 'resend',
  provider_message_id VARCHAR(255),
  status VARCHAR(30) NOT NULL DEFAULT 'SENT',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.login_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  event_type VARCHAR(50) NOT NULL,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Server-verified Helper Functions (restricted search_path)
CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'platform_role') = 'super_admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'is_super_admin')::boolean = true,
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.is_org_member(target_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT public.is_platform_admin()
  OR EXISTS (
    SELECT 1
    FROM public.organization_members m
    WHERE m.organization_id = target_org_id
      AND m.auth_user_id = auth.uid()
      AND m.status = 'ACTIVE'
  );
$$;

-- 5. Enable RLS on ALL tables (fixing 20261129 & 20261128 gaps)
ALTER TABLE IF EXISTS public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.email_delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.login_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.task_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.task_escalations ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.review_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.plan_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.usage_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.oauth_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.connected_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.social_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.social_post_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.business_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.business_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.workflow_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.coupon_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.ai_requests ENABLE ROW LEVEL SECURITY;

-- 6. Replace World-Open Policies on organizations & workspaces
DROP POLICY IF EXISTS "Allow public read organizations" ON public.organizations;
DROP POLICY IF EXISTS "Allow public insert organizations" ON public.organizations;
DROP POLICY IF EXISTS "Allow public update organizations" ON public.organizations;
DROP POLICY IF EXISTS "Allow public delete organizations" ON public.organizations;
DROP POLICY IF EXISTS "Allow authenticated read organizations" ON public.organizations;

CREATE POLICY "Members read own organization"
  ON public.organizations FOR SELECT TO authenticated
  USING (public.is_org_member(id));

CREATE POLICY "Platform admin manages organizations"
  ON public.organizations FOR ALL TO authenticated
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Allow public workspaces" ON public.workspaces;

CREATE POLICY "Members manage own workspaces"
  ON public.workspaces FOR ALL TO authenticated
  USING (public.is_org_member(organization_id))
  WITH CHECK (public.is_org_member(organization_id));

-- 7. Membership & Profile Policies
CREATE POLICY "Members read own memberships"
  ON public.organization_members FOR SELECT TO authenticated
  USING (auth_user_id = auth.uid() OR public.is_org_member(organization_id));

CREATE POLICY "Platform admin manages memberships"
  ON public.organization_members FOR ALL TO authenticated
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Allow authenticated read profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow anon read profiles" ON public.profiles;

CREATE POLICY "Users read own or org profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (
    auth_user_id = auth.uid()
    OR id = auth.uid()
    OR (organization_id IS NOT NULL AND public.is_org_member(organization_id))
    OR public.is_platform_admin()
  );

-- 8. Replace Open Policies on Tenant-Owned Tables
DROP POLICY IF EXISTS "Allow authenticated all meta_ads" ON public.meta_ads;
DROP POLICY IF EXISTS "Allow authenticated read meta_ads" ON public.meta_ads;
DROP POLICY IF EXISTS "Allow authenticated all meta_posts" ON public.meta_posts;
DROP POLICY IF EXISTS "Allow authenticated read meta_posts" ON public.meta_posts;
DROP POLICY IF EXISTS "Allow authenticated read meta_ad_accounts" ON public.meta_ad_accounts;

CREATE POLICY "Org members access meta_ad_accounts"
  ON public.meta_ad_accounts FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)));

CREATE POLICY "Org members access meta_ads"
  ON public.meta_ads FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)));

CREATE POLICY "Org members access meta_posts"
  ON public.meta_posts FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)));

-- Tenant-scoped policies for 20261129 tables
CREATE POLICY "Org members access subscriptions" ON public.subscriptions FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
CREATE POLICY "Org members access payments" ON public.payments FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
CREATE POLICY "Org members access invoices" ON public.invoices FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
CREATE POLICY "Org members access usage_records" ON public.usage_records FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
CREATE POLICY "Org members access connected_accounts" ON public.connected_accounts FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
CREATE POLICY "Org members access social_posts" ON public.social_posts FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
CREATE POLICY "Org members access business_locations" ON public.business_locations FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
CREATE POLICY "Org members access business_reviews" ON public.business_reviews FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
CREATE POLICY "Org members access workflows" ON public.workflows FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
CREATE POLICY "Org members access workflow_executions" ON public.workflow_executions FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
CREATE POLICY "Org members access leads" ON public.leads FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
CREATE POLICY "Org members access ai_requests" ON public.ai_requests FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
CREATE POLICY "Org members read audit_logs" ON public.audit_logs FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
CREATE POLICY "Org members read email_delivery_logs" ON public.email_delivery_logs FOR SELECT TO authenticated USING (public.is_org_member(organization_id));

-- Public read-only catalog for active plans & entitlements
CREATE POLICY "Public read active plans" ON public.plans FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Public read plan_entitlements" ON public.plan_entitlements FOR SELECT TO anon, authenticated USING (true);

-- oauth_connections: deny direct browser SELECT of token columns; service_role only until vault migration
CREATE POLICY "Platform admin only oauth_connections" ON public.oauth_connections FOR ALL TO authenticated
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

COMMIT;
