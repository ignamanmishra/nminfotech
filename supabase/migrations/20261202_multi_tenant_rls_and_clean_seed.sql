-- Multi-Tenant RLS Policies for Live SaaS Persistence (organizations & workspaces)
-- Run this once in Supabase Dashboard -> SQL Editor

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

ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public workspaces" ON public.workspaces;
CREATE POLICY "Allow public workspaces"
  ON public.workspaces FOR ALL
  USING (true)
  WITH CHECK (true);
