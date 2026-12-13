-- Phase 3 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `organization_invitations` table with strict RLS policies and adds optional `organization_id` scoping to `marketing_camps`.

CREATE TABLE IF NOT EXISTS public.organization_invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    role TEXT NOT NULL DEFAULT 'marketing_manager',
    assigned_business_ids JSONB NOT NULL DEFAULT '["all"]'::jsonb,
    token UUID NOT NULL DEFAULT gen_random_uuid(),
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REVOKED', 'EXPIRED')),
    invited_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
    accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_org_invitations_org_id ON public.organization_invitations(organization_id);
CREATE INDEX IF NOT EXISTS idx_org_invitations_email ON public.organization_invitations(email);
CREATE INDEX IF NOT EXISTS idx_org_invitations_token ON public.organization_invitations(token);

ALTER TABLE public.organization_invitations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org admins can view organization invitations" ON public.organization_invitations;
CREATE POLICY "Org admins can view organization invitations"
    ON public.organization_invitations
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = organization_invitations.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
        )
    );

DROP POLICY IF EXISTS "Org admins can create organization invitations" ON public.organization_invitations;
CREATE POLICY "Org admins can create organization invitations"
    ON public.organization_invitations
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = organization_invitations.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
              AND m.role IN ('business_manager', 'director', 'super_admin')
        )
    );

DROP POLICY IF EXISTS "Org admins can update organization invitations" ON public.organization_invitations;
CREATE POLICY "Org admins can update organization invitations"
    ON public.organization_invitations
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = organization_invitations.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
              AND m.role IN ('business_manager', 'director', 'super_admin')
        )
    );

-- Optional org_id column on marketing_camps for direct tenant filtering
ALTER TABLE public.marketing_camps
    ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_marketing_camps_org_id ON public.marketing_camps(organization_id);
