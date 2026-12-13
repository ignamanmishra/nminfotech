-- Phase 9 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `inbox_messages`, `contacts`, `lead_activities`, `whatsapp_messages` with org-scoped RLS.

CREATE TABLE IF NOT EXISTS public.inbox_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    business_name TEXT NOT NULL DEFAULT 'Workspace Unit',
    platform TEXT NOT NULL CHECK (platform IN ('instagram', 'facebook', 'youtube', 'google_review', 'whatsapp')),
    author_name TEXT NOT NULL DEFAULT 'Customer',
    message_text TEXT NOT NULL,
    sentiment TEXT NOT NULL DEFAULT 'neutral',
    intent TEXT NOT NULL DEFAULT 'appointment',
    priority TEXT NOT NULL DEFAULT 'normal',
    status TEXT NOT NULL DEFAULT 'unanswered' CHECK (status IN ('unanswered', 'drafted', 'approved', 'resolved')),
    ai_draft_reply TEXT,
    final_reply TEXT,
    escalated_to_director BOOLEAN NOT NULL DEFAULT FALSE,
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    replied_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    source TEXT NOT NULL DEFAULT 'crm',
    tags TEXT[] NOT NULL DEFAULT '{}'::text[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lead_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL DEFAULT 'note',
    description TEXT NOT NULL DEFAULT '',
    actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.whatsapp_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    recipient_phone TEXT NOT NULL,
    direction TEXT NOT NULL DEFAULT 'outbound' CHECK (direction IN ('inbound', 'outbound')),
    message_text TEXT NOT NULL,
    provider_message_id TEXT,
    status TEXT NOT NULL DEFAULT 'queued',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;

ALTER TABLE public.inbox_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members access inbox_messages" ON public.inbox_messages;
CREATE POLICY "Org members access inbox_messages" ON public.inbox_messages FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = inbox_messages.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access contacts" ON public.contacts;
CREATE POLICY "Org members access contacts" ON public.contacts FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = contacts.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access lead_activities" ON public.lead_activities;
CREATE POLICY "Org members access lead_activities" ON public.lead_activities FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = lead_activities.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access whatsapp_messages" ON public.whatsapp_messages;
CREATE POLICY "Org members access whatsapp_messages" ON public.whatsapp_messages FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = whatsapp_messages.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));
