-- Phase 10 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `brand_profiles`, `ai_prompts`, `ai_usage_ledger`, and `ai_agents` for Google Gemini AI Studio.

CREATE TABLE IF NOT EXISTS public.brand_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL UNIQUE REFERENCES public.organizations(id) ON DELETE CASCADE,
    brand_name TEXT NOT NULL DEFAULT '',
    tone_of_voice TEXT NOT NULL DEFAULT 'Professional & Empathetic',
    target_audience TEXT NOT NULL DEFAULT '',
    compliance_rules TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_prompts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'social',
    prompt_template TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_usage_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    model TEXT NOT NULL DEFAULT 'gemini-2.5-flash',
    task_type TEXT NOT NULL DEFAULT 'assistant',
    credits_used INT NOT NULL DEFAULT 10,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    system_prompt TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.brand_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_agents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members access brand_profiles" ON public.brand_profiles;
CREATE POLICY "Org members access brand_profiles" ON public.brand_profiles FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = brand_profiles.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access ai_prompts" ON public.ai_prompts;
CREATE POLICY "Org members access ai_prompts" ON public.ai_prompts FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = ai_prompts.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members view ai_usage_ledger" ON public.ai_usage_ledger;
CREATE POLICY "Org members view ai_usage_ledger" ON public.ai_usage_ledger FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = ai_usage_ledger.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access ai_agents" ON public.ai_agents;
CREATE POLICY "Org members access ai_agents" ON public.ai_agents FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = ai_agents.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));
