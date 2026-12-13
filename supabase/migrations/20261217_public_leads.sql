-- Website enquiries and sign-up requests. Written only by the public-lead Edge Function;
-- read and updated only by the platform admin.
CREATE TABLE IF NOT EXISTS public.public_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('contact', 'demo', 'signup')),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  company text,
  industry text,
  plan_name text,
  billing_cycle text,
  message text,
  page text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'converted', 'closed')),
  ip_hash text,
  organization_id uuid REFERENCES public.organizations(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS public_leads_created_idx ON public.public_leads (created_at DESC);
ALTER TABLE public.public_leads ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.public_leads FROM anon;
DROP POLICY IF EXISTS public_leads_admin_read ON public.public_leads;
CREATE POLICY public_leads_admin_read ON public.public_leads FOR SELECT TO authenticated USING (public.is_platform_admin());
DROP POLICY IF EXISTS public_leads_admin_update ON public.public_leads;
CREATE POLICY public_leads_admin_update ON public.public_leads FOR UPDATE TO authenticated
  USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());
