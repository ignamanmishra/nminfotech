-- ==============================================================================
-- SBH MARKETING COMMAND CENTER — MASTER DATABASE MIGRATION & SEED SCRIPT
-- ==============================================================================
-- Architecture Source of Truth: brain.md
-- Target: Supabase PostgreSQL with Row Level Security (RLS)
-- Execution: Paste into Supabase Dashboard -> SQL Editor -> Run
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ORGANIZATIONS
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    timezone TEXT DEFAULT 'Asia/Kolkata',
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. BUSINESSES (Multi-Tenant Operating Units)
CREATE TABLE IF NOT EXISTS public.businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL UNIQUE,
    business_type TEXT NOT NULL, -- 'hospital', 'clinic', 'wellness'
    description TEXT,
    color TEXT DEFAULT '#7065f0',
    badge_bg TEXT DEFAULT 'bg-[#eff0fe]',
    badge_text TEXT DEFAULT 'text-[#7065f0]',
    is_active BOOLEAN DEFAULT true,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ROLES & PERMISSIONS
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    permission_key TEXT NOT NULL UNIQUE,
    module TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id UUID REFERENCES public.roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES public.permissions(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(role_id, permission_id)
);

-- 5. PROFILES (Linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE, -- REFERENCES auth.users(id) ON DELETE CASCADE
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    phone TEXT,
    title TEXT,
    role_id UUID REFERENCES public.roles(id) ON DELETE SET NULL,
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. USER BUSINESS ACCESS (Multi-Business Tenant Scoping)
CREATE TABLE IF NOT EXISTS public.user_business_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    is_global_access BOOLEAN DEFAULT false, -- True for Director / Super Admin
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, business_id)
);

-- 7. CAMPAIGNS (Parent marketing initiatives)
CREATE TABLE IF NOT EXISTS public.campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    campaign_type TEXT NOT NULL, -- 'leads', 'awareness', 'camp', 'seasonal', 'service'
    objective TEXT,
    description TEXT,
    start_date DATE,
    end_date DATE,
    planned_budget NUMERIC(12, 2) DEFAULT 0.00,
    actual_spend NUMERIC(12, 2) DEFAULT 0.00,
    status TEXT DEFAULT 'draft', -- 'draft', 'awaiting_approval', 'approved', 'active', 'paused', 'completed'
    owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TASKS & WORKFLOW ACCOUNTABILITY
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    priority TEXT DEFAULT 'normal', -- 'low', 'normal', 'high', 'critical'
    status TEXT DEFAULT 'new', -- 'new', 'assigned', 'in_progress', 'pending_review', 'completed', 'overdue', 'escalated'
    start_date DATE,
    due_date TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    delay_reason TEXT,
    revised_due_date TIMESTAMPTZ,
    proof_required BOOLEAN DEFAULT false,
    proof_status TEXT DEFAULT 'none', -- 'none', 'submitted', 'verified', 'rejected'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.task_checklists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    is_completed BOOLEAN DEFAULT false,
    completed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    completed_at TIMESTAMPTZ,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.task_escalations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
    escalation_level TEXT NOT NULL, -- 'manager', 'director', 'critical'
    trigger_type TEXT NOT NULL, -- 'overdue_24h', 'deadline_missed', 'repeat_overdue'
    recipient_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    email_status TEXT DEFAULT 'queued',
    email_sent_at TIMESTAMPTZ,
    response TEXT,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. GOOGLE REVIEWS & REPUTATION
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    external_review_id TEXT,
    reviewer_name TEXT NOT NULL,
    reviewer_photo_url TEXT,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    review_date TIMESTAMPTZ NOT NULL,
    sentiment TEXT DEFAULT 'neutral', -- 'positive', 'neutral', 'negative', 'mixed'
    priority TEXT DEFAULT 'normal', -- 'low', 'normal', 'high', 'critical'
    response_status TEXT DEFAULT 'unanswered', -- 'unanswered', 'drafted', 'approved', 'published'
    assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.review_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id UUID REFERENCES public.reviews(id) ON DELETE CASCADE,
    response_text TEXT NOT NULL,
    generated_by TEXT DEFAULT 'human', -- 'ai', 'human'
    approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    approved_at TIMESTAMPTZ,
    external_response_id TEXT,
    published_at TIMESTAMPTZ,
    status TEXT DEFAULT 'draft',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. OFFLINE MARKETING: CAMPS, HOARDINGS, NEWSPAPER ADS
CREATE TABLE IF NOT EXISTS public.marketing_camps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    camp_type TEXT NOT NULL, -- 'rural_eye', 'maternity_wellness', 'skin_derma'
    location_name TEXT NOT NULL,
    address TEXT,
    coordinator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    doctor_name TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    expected_attendance INT DEFAULT 0,
    actual_attendance INT DEFAULT 0,
    patient_count INT DEFAULT 0,
    lead_count INT DEFAULT 0,
    expense NUMERIC(10, 2) DEFAULT 0.00,
    status TEXT DEFAULT 'planning', -- 'planning', 'approved', 'active', 'completed', 'cancelled'
    report_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.hoardings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    location TEXT NOT NULL,
    vendor TEXT,
    size TEXT,
    monthly_cost NUMERIC(10, 2) DEFAULT 0.00,
    start_date DATE,
    end_date DATE,
    renewal_date DATE,
    installation_proof_path TEXT,
    status TEXT DEFAULT 'installed',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.newspaper_ads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    campaign_id UUID REFERENCES public.campaigns(id) ON DELETE SET NULL,
    newspaper_name TEXT NOT NULL,
    edition TEXT,
    ad_size TEXT,
    booking_date DATE,
    publication_date DATE NOT NULL,
    rate NUMERIC(10, 2) DEFAULT 0.00,
    publication_proof_path TEXT,
    payment_status TEXT DEFAULT 'pending',
    status TEXT DEFAULT 'published',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 12. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_business_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_camps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hoardings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newspaper_ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Allow read access for authenticated users to active businesses
CREATE POLICY "Allow authenticated read businesses"
    ON public.businesses FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Allow authenticated read organizations
CREATE POLICY "Allow read organizations"
    ON public.organizations FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow read roles and permissions
CREATE POLICY "Allow read roles"
    ON public.roles FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Allow read permissions"
    ON public.permissions FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow read profiles
CREATE POLICY "Allow read profiles"
    ON public.profiles FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Allow read campaigns
CREATE POLICY "Allow read campaigns"
    ON public.campaigns FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow read tasks
CREATE POLICY "Allow read tasks"
    ON public.tasks FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow read reviews
CREATE POLICY "Allow read reviews"
    ON public.reviews FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow read offline marketing
CREATE POLICY "Allow read camps"
    ON public.marketing_camps FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Allow read hoardings"
    ON public.hoardings FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Allow read newspaper_ads"
    ON public.newspaper_ads FOR SELECT
    TO anon, authenticated
    USING (true);

-- ==============================================================================
-- 13. SEED INITIAL SBH MASTER DATA
-- ==============================================================================

-- Seed SBH Organization
INSERT INTO public.organizations (name, slug)
VALUES ('SBH Group Of Hospitals', 'sbh-group')
ON CONFLICT (slug) DO NOTHING;

-- Seed Businesses
DO $$
DECLARE
    org_id UUID;
BEGIN
    SELECT id INTO org_id FROM public.organizations WHERE slug = 'sbh-group' LIMIT 1;

    INSERT INTO public.businesses (organization_id, name, slug, code, business_type, description, color, badge_bg, badge_text)
    VALUES
        (org_id, 'SBH Women Hospital', 'sbh-women', 'SWH', 'hospital', 'Obstetrics, Gynecology, Fertility & Pediatric Care', '#EC4899', 'bg-pink-50', 'text-pink-600'),
        (org_id, 'SBH Eye Hospital', 'sbh-eye', 'SEH', 'hospital', 'Ophthalmology, Cataract, Lasik & Retinal Surgery', '#06B6D4', 'bg-cyan-50', 'text-cyan-600'),
        (org_id, 'SBH Skin Clinic', 'sbh-skin', 'SSC', 'clinic', 'Dermatology, Cosmetology & Laser Therapy', '#8B5CF6', 'bg-purple-50', 'text-purple-600'),
        (org_id, 'SBH Medibeauty / Salon', 'sbh-medibeauty', 'SMS', 'wellness', 'Aesthetic Wellness, Anti-Aging & Medispa', '#F59E0B', 'bg-amber-50', 'text-amber-600')
    ON CONFLICT (slug) DO UPDATE
    SET name = EXCLUDED.name, description = EXCLUDED.description, color = EXCLUDED.color;
END $$;

-- Seed Roles
INSERT INTO public.roles (name, slug, description)
VALUES
    ('Super Admin', 'super_admin', 'Full global access to all systems and settings'),
    ('Executive Director', 'director', 'Executive decision support across all businesses'),
    ('Marketing Head', 'marketing_head', 'Lead marketing operations, approvals, and campaigns'),
    ('Marketing Manager', 'marketing_manager', 'Business-level marketing campaign manager'),
    ('Marketing Executive', 'marketing_executive', 'Task execution and content drafting'),
    ('Social Media Manager', 'social_media_manager', 'Content studio, social inbox, and review replies'),
    ('Camp Coordinator', 'camp_coordinator', 'Rural and urban medical health camps'),
    ('Business Manager', 'business_manager', 'Unit hospital superintendent and operations lead'),
    ('Viewer', 'viewer', 'Read-only stakeholder analytics access')
ON CONFLICT (slug) DO NOTHING;

-- Seed Sample Demo Active Campaigns
DO $$
DECLARE
    women_id UUID;
    eye_id UUID;
    skin_id UUID;
    org_id UUID;
BEGIN
    SELECT id INTO org_id FROM public.organizations WHERE slug = 'sbh-group' LIMIT 1;
    SELECT id INTO women_id FROM public.businesses WHERE slug = 'sbh-women' LIMIT 1;
    SELECT id INTO eye_id FROM public.businesses WHERE slug = 'sbh-eye' LIMIT 1;
    SELECT id INTO skin_id FROM public.businesses WHERE slug = 'sbh-skin' LIMIT 1;

    INSERT INTO public.campaigns (organization_id, business_id, name, campaign_type, objective, planned_budget, actual_spend, status)
    VALUES
        (org_id, women_id, 'Maternity Care & High-Risk Pregnancy Awareness', 'leads', 'Patient Inquiries', 150000, 92400, 'active'),
        (org_id, eye_id, 'Blade-Free Contoura Lasik Camp Activation', 'camp', 'Camp Registrations', 120000, 84100, 'active'),
        (org_id, skin_id, 'Acne Scar Laser & Medi-Facial Festive Package', 'service', 'Package Bookings', 80000, 51000, 'active')
    ON CONFLICT DO NOTHING;
END $$;

-- Summary Notification
SELECT 'SBH Marketing Command Center Database Schema & Seed Data Successfully Deployed!' AS status;
