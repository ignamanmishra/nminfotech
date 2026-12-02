-- Multi-Tenant Workspaces Table & RLS Policies for Live SaaS Persistence
-- Run this once in Supabase Dashboard -> SQL Editor

CREATE TABLE IF NOT EXISTS public.workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  industry TEXT,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workspaces_org_id ON public.workspaces(organization_id);

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read organizations" ON public.organizations;
CREATE POLICY "Allow public read organizations"
  ON public.organizations FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow public insert organizations" ON public.organizations;
CREATE POLICY "Allow public insert organizations"
  ON public.organizations FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update organizations" ON public.organizations;
CREATE POLICY "Allow public update organizations"
  ON public.organizations FOR UPDATE
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public delete organizations" ON public.organizations;
CREATE POLICY "Allow public delete organizations"
  ON public.organizations FOR DELETE
  USING (true);

-- Remove initial seeded dummy organization row
DELETE FROM public.organizations WHERE slug = 'sbh-group';

ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public workspaces" ON public.workspaces;
CREATE POLICY "Allow public workspaces"
  ON public.workspaces FOR ALL
  USING (true)
  WITH CHECK (true);
