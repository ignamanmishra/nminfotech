-- Tenant isolation: one company must never read or change another company's rows.
-- Applied to production on 2026-12-13. Rules before this are in supabase/policies-before-20261214.json.

-- 1. Company sub-users listed in organizations.settings.subUsers count as members.
CREATE OR REPLACE FUNCTION public.is_org_member(target_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.is_platform_admin()
    OR EXISTS (
      SELECT 1 FROM public.organization_members m
      WHERE m.organization_id = target_org_id
        AND m.auth_user_id = auth.uid()
        AND m.status = 'ACTIVE'
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.organization_id = target_org_id
        AND (p.id = auth.uid() OR p.auth_user_id = auth.uid())
    )
    OR EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = target_org_id
        AND COALESCE(auth.jwt()->>'email', '') <> ''
        AND (
          lower(COALESCE(o.settings->>'ownerEmail', '')) = lower(auth.jwt()->>'email')
          OR EXISTS (
            SELECT 1
            FROM jsonb_array_elements(
              CASE WHEN jsonb_typeof(o.settings->'subUsers') = 'array' THEN o.settings->'subUsers' ELSE '[]'::jsonb END
            ) AS u
            WHERE lower(COALESCE(u->>'email', '')) = lower(auth.jwt()->>'email')
          )
        )
    );
$$;

-- 2. Remove the "anyone can read / write everything" policies.
DROP POLICY IF EXISTS "Allow read organizations" ON public.organizations;
DROP POLICY IF EXISTS "Allow read profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow marketing update meta_ads" ON public.meta_ads;
DROP POLICY IF EXISTS "Allow marketing update meta_posts" ON public.meta_posts;

-- 3. Replace open reads with company-scoped reads.
DO $$
DECLARE
  item record;
BEGIN
  FOR item IN
    SELECT * FROM (VALUES
      ('campaigns', 'Allow read campaigns', true),
      ('marketing_camps', 'Allow read camps', true),
      ('reviews', 'Allow read reviews', true),
      ('tasks', 'Allow read tasks', true),
      ('hoardings', 'Allow read hoardings', false),
      ('newspaper_ads', 'Allow read newspaper_ads', false)
    ) AS t(table_name, old_policy, has_org)
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', item.old_policy, item.table_name);
    EXECUTE format('DROP POLICY IF EXISTS tenant_read ON public.%I', item.table_name);
    EXECUTE format(
      'CREATE POLICY tenant_read ON public.%1$I FOR SELECT TO authenticated USING (
         public.is_platform_admin()
         OR %2$s
         OR EXISTS (SELECT 1 FROM public.businesses b
                    WHERE b.id = %1$I.business_id AND public.is_org_member(b.organization_id))
       )',
      item.table_name,
      CASE WHEN item.has_org
        THEN format('(%1$I.organization_id IS NOT NULL AND public.is_org_member(%1$I.organization_id))', item.table_name)
        ELSE 'false'
      END
    );
  END LOOP;
END $$;

-- 4. GMB tables trusted user_metadata, which every user can edit. Use real membership.
DROP POLICY IF EXISTS gmb_locations_org_all ON public.gmb_locations;
CREATE POLICY gmb_locations_org_all ON public.gmb_locations FOR ALL TO authenticated
  USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS google_reviews_org_read ON public.google_reviews;
DROP POLICY IF EXISTS google_reviews_org_write ON public.google_reviews;
CREATE POLICY google_reviews_org_read ON public.google_reviews FOR SELECT TO authenticated
  USING (public.is_org_member(organization_id));

DROP POLICY IF EXISTS gmb_sync_logs_org_read ON public.gmb_sync_logs;
CREATE POLICY gmb_sync_logs_org_read ON public.gmb_sync_logs FOR SELECT TO authenticated
  USING (public.is_org_member(organization_id));

-- Google tokens are used by Edge Functions only; no browser needs to read them.
DROP POLICY IF EXISTS google_oauth_connections_org_read ON public.google_oauth_connections;
