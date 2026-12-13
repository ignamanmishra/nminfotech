-- Fix social_accounts persistence across page refreshes for all client roles
-- 1. Drop foreign keys that block client JWT organization_id if organizations row is missing
ALTER TABLE IF EXISTS public.social_accounts DROP CONSTRAINT IF EXISTS social_accounts_organization_id_fkey;
ALTER TABLE IF EXISTS public.social_accounts DROP CONSTRAINT IF EXISTS social_accounts_business_id_fkey;

-- 2. Enable RLS and allow authenticated org members (via JWT user_metadata.organization_id) to manage their social accounts
ALTER TABLE IF EXISTS public.social_accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "social_accounts_org_all" ON public.social_accounts;
CREATE POLICY "social_accounts_org_all" ON public.social_accounts
  FOR ALL
  USING (
    organization_id = NULLIF(auth.jwt() -> 'user_metadata' ->> 'organization_id', '')::uuid
  )
  WITH CHECK (
    organization_id = NULLIF(auth.jwt() -> 'user_metadata' ->> 'organization_id', '')::uuid
  );
