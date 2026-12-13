-- One company-wise plan for everything that has a date, the files the director previews, and a daily reminder.
-- Additive only.
CREATE TABLE IF NOT EXISTS public.plan_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  unit_id uuid REFERENCES public.workspaces(id) ON DELETE SET NULL,
  kind text NOT NULL CHECK (kind IN ('instagram','facebook','youtube','whatsapp','hoarding','newspaper','camp','campaign','other')),
  title text NOT NULL CHECK (length(trim(title)) > 0),
  details text NOT NULL DEFAULT '',
  plan_date date NOT NULL,
  status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','pending_approval','approved','rejected','done')),
  reject_reason text,
  media_path text,
  media_link text,
  decided_by text,
  decided_at timestamptz,
  done_at timestamptz,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS plan_items_org_date ON public.plan_items (organization_id, plan_date);
ALTER TABLE public.plan_items ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.plan_items FROM anon;
DROP POLICY IF EXISTS "Company members manage plan items" ON public.plan_items;
CREATE POLICY "Company members manage plan items" ON public.plan_items FOR ALL TO authenticated
  USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

-- Approval belongs to the director. Enforced here, not only by the buttons.
CREATE OR REPLACE FUNCTION public.is_org_director(target_org_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT public.is_platform_admin()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.organization_id = target_org_id AND (p.id = auth.uid() OR p.auth_user_id = auth.uid())
        AND lower(p.role::text) IN ('director', 'super_admin')
    )
    OR EXISTS (
      SELECT 1 FROM public.organizations o
      WHERE o.id = target_org_id AND COALESCE(auth.jwt()->>'email', '') <> ''
        AND (
          lower(COALESCE(o.settings->>'ownerEmail', '')) = lower(auth.jwt()->>'email')
          OR EXISTS (
            SELECT 1 FROM jsonb_array_elements(
              CASE WHEN jsonb_typeof(o.settings->'subUsers') = 'array' THEN o.settings->'subUsers' ELSE '[]'::jsonb END
            ) AS u
            WHERE lower(COALESCE(u->>'email', '')) = lower(auth.jwt()->>'email') AND lower(COALESCE(u->>'role', '')) = 'director'
          )
        )
    );
$$;
REVOKE ALL ON FUNCTION public.is_org_director(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_org_director(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.guard_plan_approval()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL OR public.is_org_director(NEW.organization_id) THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.status IN ('approved', 'rejected') THEN
      RAISE EXCEPTION 'Only the director can approve or reject a plan';
    END IF;
  ELSIF NEW.status IS DISTINCT FROM OLD.status AND (
    NEW.status IN ('approved', 'rejected')
    OR (OLD.status IN ('pending_approval', 'rejected') AND NEW.status <> 'pending_approval')
  ) THEN
    RAISE EXCEPTION 'This plan needs the director''s approval first';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS plan_items_approval_guard ON public.plan_items;
CREATE TRIGGER plan_items_approval_guard BEFORE INSERT OR UPDATE ON public.plan_items
  FOR EACH ROW EXECUTE FUNCTION public.guard_plan_approval();

-- Private files, stored as <company>/<date>/<platform>/<file>.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('plan-media', 'plan-media', false, 52428800, ARRAY['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/quicktime','video/webm','application/pdf'])
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.plan_media_allowed(object_name text)
RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  SELECT CASE WHEN split_part(object_name, '/', 1) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    THEN public.is_org_member(split_part(object_name, '/', 1)::uuid) ELSE false END;
$$;

DROP POLICY IF EXISTS "Company members read plan media" ON storage.objects;
CREATE POLICY "Company members read plan media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'plan-media' AND public.plan_media_allowed(name));
DROP POLICY IF EXISTS "Company members add plan media" ON storage.objects;
CREATE POLICY "Company members add plan media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'plan-media' AND public.plan_media_allowed(name));
DROP POLICY IF EXISTS "Company members remove plan media" ON storage.objects;
CREATE POLICY "Company members remove plan media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'plan-media' AND public.plan_media_allowed(name));

-- 10:00 India time every day. Emails go only to companies that switched reminders on.
SELECT cron.schedule(
  'plan-reminders',
  '30 4 * * *',
  $$
  SELECT net.http_post(
    url := 'https://fdpkflazswamyvcfrvbm.supabase.co/functions/v1/plan-reminders',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (SELECT secret FROM public.internal_cron)),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);
