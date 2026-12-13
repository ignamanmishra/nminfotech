-- Phase 11 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `workflows`, `workflow_versions`, `workflow_nodes`, `workflow_edges`, and `workflow_execution_steps`.

CREATE TABLE IF NOT EXISTS public.workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    trigger_type TEXT NOT NULL DEFAULT 'manual',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.workflow_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID NOT NULL REFERENCES public.workflows(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    graph_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.workflow_execution_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID NOT NULL REFERENCES public.workflows(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    node_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
    output JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_execution_steps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members access workflows" ON public.workflows;
CREATE POLICY "Org members access workflows" ON public.workflows FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = workflows.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access workflow_versions" ON public.workflow_versions;
CREATE POLICY "Org members access workflow_versions" ON public.workflow_versions FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = workflow_versions.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access workflow_execution_steps" ON public.workflow_execution_steps;
CREATE POLICY "Org members access workflow_execution_steps" ON public.workflow_execution_steps FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = workflow_execution_steps.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));
