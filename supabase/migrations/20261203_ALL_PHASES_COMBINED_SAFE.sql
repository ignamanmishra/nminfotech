-- ==============================================================================
-- NM INFOTECH AUTOMATION CLOUD — ALL PHASES COMBINED SAFE SQL (IDEMPOTENT)
-- Includes Base SaaS Schema + Phases 1 to 17 (Zero Destructive SQL)
-- ==============================================================================
BEGIN;

-- >>> 20261128_initial_schema.sql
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
DROP POLICY IF EXISTS "Allow authenticated read businesses" ON public.businesses;
CREATE POLICY "Allow authenticated read businesses"
    ON public.businesses FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Allow authenticated read organizations
DROP POLICY IF EXISTS "Allow read organizations" ON public.organizations;
CREATE POLICY "Allow read organizations"
    ON public.organizations FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow read roles and permissions
DROP POLICY IF EXISTS "Allow read roles" ON public.roles;
CREATE POLICY "Allow read roles"
    ON public.roles FOR SELECT
    TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow read permissions" ON public.permissions;
CREATE POLICY "Allow read permissions"
    ON public.permissions FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow read profiles
DROP POLICY IF EXISTS "Allow read profiles" ON public.profiles;
CREATE POLICY "Allow read profiles"
    ON public.profiles FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Allow read campaigns
DROP POLICY IF EXISTS "Allow read campaigns" ON public.campaigns;
CREATE POLICY "Allow read campaigns"
    ON public.campaigns FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow read tasks
DROP POLICY IF EXISTS "Allow read tasks" ON public.tasks;
CREATE POLICY "Allow read tasks"
    ON public.tasks FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow read reviews
DROP POLICY IF EXISTS "Allow read reviews" ON public.reviews;
CREATE POLICY "Allow read reviews"
    ON public.reviews FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow read offline marketing
DROP POLICY IF EXISTS "Allow read camps" ON public.marketing_camps;
CREATE POLICY "Allow read camps"
    ON public.marketing_camps FOR SELECT
    TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow read hoardings" ON public.hoardings;
CREATE POLICY "Allow read hoardings"
    ON public.hoardings FOR SELECT
    TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow read newspaper_ads" ON public.newspaper_ads;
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

-- >>> 20261128_meta_ads_and_posts.sql
-- ==============================================================================
-- SBH MARKETING COMMAND CENTER — META ADS & FACEBOOK POSTS INTEGRATION SCHEMA
-- Migration: 20261128_meta_ads_and_posts.sql
-- Description: Stores connected Meta Ad Accounts, Facebook Page Posts, and Ad Campaign Insights
-- ==============================================================================

-- 1. META AD ACCOUNTS & FACEBOOK PAGES MAPPING
CREATE TABLE IF NOT EXISTS public.meta_ad_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    account_name TEXT NOT NULL,
    ad_account_id TEXT NOT NULL,          -- e.g. 'act_1029384756'
    facebook_page_id TEXT NOT NULL,       -- e.g. '100083920192381'
    page_name TEXT NOT NULL,
    access_token_ref TEXT,                -- reference name of secret in Supabase vault
    is_active BOOLEAN DEFAULT TRUE,
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_meta_ad_account UNIQUE (business_id, ad_account_id)
);

-- 2. META ADS (ACTIVE, PAUSED, COMPLETED ADS ACROSS ALL UNITS)
CREATE TABLE IF NOT EXISTS public.meta_ads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    ad_account_id TEXT NOT NULL,
    meta_ad_id TEXT NOT NULL UNIQUE,      -- Facebook Ad ID
    meta_campaign_id TEXT,
    campaign_name TEXT NOT NULL,
    ad_name TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'PAUSED', 'ARCHIVED', 'DISAPPROVED')),
    objective TEXT DEFAULT 'OUTCOME_LEADS', -- e.g. OUTCOME_LEADS, OUTCOME_TRAFFIC, OUTCOME_AWARENESS
    daily_budget NUMERIC(12,2) DEFAULT 0,
    lifetime_budget NUMERIC(12,2) DEFAULT 0,
    amount_spent NUMERIC(12,2) DEFAULT 0,
    impressions BIGINT DEFAULT 0,
    clicks BIGINT DEFAULT 0,
    leads_count INT DEFAULT 0,
    cpl NUMERIC(10,2) DEFAULT 0,          -- Cost Per Lead
    ctr NUMERIC(5,2) DEFAULT 0,           -- Click Through Rate %
    creative_image_url TEXT,
    creative_body TEXT,
    headline TEXT,
    facebook_ad_url TEXT,
    date_started TIMESTAMPTZ,
    last_synced_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. FACEBOOK PAGE POSTS (ORGANIC POSTS, REELS & ENGAGEMENT)
CREATE TABLE IF NOT EXISTS public.meta_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    facebook_page_id TEXT NOT NULL,
    meta_post_id TEXT NOT NULL UNIQUE,    -- Facebook Post ID
    message TEXT,
    media_url TEXT,
    media_type TEXT DEFAULT 'image' CHECK (media_type IN ('image', 'video', 'carousel', 'reel', 'text')),
    permalink_url TEXT NOT NULL,
    likes_count INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    shares_count INT DEFAULT 0,
    reach_count INT DEFAULT 0,
    published_at TIMESTAMPTZ NOT NULL,
    last_synced_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_meta_ads_business ON public.meta_ads(business_id);
CREATE INDEX IF NOT EXISTS idx_meta_ads_status ON public.meta_ads(status);
CREATE INDEX IF NOT EXISTS idx_meta_posts_business ON public.meta_posts(business_id);
CREATE INDEX IF NOT EXISTS idx_meta_posts_published ON public.meta_posts(published_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.meta_ad_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meta_ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meta_posts ENABLE ROW LEVEL SECURITY;

-- Allow read access to authenticated users
DROP POLICY IF EXISTS "Allow authenticated read meta_ad_accounts" ON public.meta_ad_accounts;
CREATE POLICY "Allow authenticated read meta_ad_accounts" ON public.meta_ad_accounts
    FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated read meta_ads" ON public.meta_ads;
CREATE POLICY "Allow authenticated read meta_ads" ON public.meta_ads
    FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated read meta_posts" ON public.meta_posts;
CREATE POLICY "Allow authenticated read meta_posts" ON public.meta_posts
    FOR SELECT TO authenticated USING (true);

-- Allow write for authorized marketing roles
DROP POLICY IF EXISTS "Allow marketing update meta_ads" ON public.meta_ads;
CREATE POLICY "Allow marketing update meta_ads" ON public.meta_ads
    FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow marketing update meta_posts" ON public.meta_posts;
CREATE POLICY "Allow marketing update meta_posts" ON public.meta_posts
    FOR ALL TO authenticated USING (true);

-- >>> 20261129_saas_core_schema.sql
-- ==============================================================================
-- NM INFOTECH AUTOMATION CLOUD — SAAS CORE SCHEMA MIGRATION
-- Migration File: 20261129_saas_core_schema.sql
-- ==============================================================================
-- Adds Multi-Tenant SaaS Subscriptions, Billing, Invoicing, Connected Accounts,
-- Social Publishing, Google Suite & Reviews Gating, and Visual Workflows.
-- NON-DESTRUCTIVE: Preserves all existing SBH Group tables and operational records.
-- ==============================================================================

-- 1. SAAS PLANS & ENTITLEMENTS
CREATE TABLE IF NOT EXISTS public.plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL, -- 'STARTER', 'PROFESSIONAL', 'BUSINESS', 'ENTERPRISE'
    description TEXT,
    price_monthly NUMERIC(10, 2) NOT NULL DEFAULT 0,
    price_annual NUMERIC(10, 2) NOT NULL DEFAULT 0,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_popular BOOLEAN NOT NULL DEFAULT false,
    badge_label VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.plan_entitlements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID NOT NULL REFERENCES public.plans(id) ON DELETE CASCADE,
    max_users INT NOT NULL DEFAULT 2,
    max_social_accounts INT NOT NULL DEFAULT 3,
    max_posts_per_month INT NOT NULL DEFAULT 50,
    max_workflows INT NOT NULL DEFAULT 3,
    max_ai_credits INT NOT NULL DEFAULT 5000,
    features_enabled JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. SUBSCRIPTIONS, PAYMENTS & INVOICES
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES public.plans(id),
    billing_cycle VARCHAR(20) NOT NULL DEFAULT 'YEARLY', -- 'MONTHLY', 'YEARLY'
    current_period_start TIMESTAMPTZ NOT NULL DEFAULT now(),
    current_period_end TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '1 year'),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE', -- 'TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELLED', 'EXPIRED'
    grace_period_until TIMESTAMPTZ,
    cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
    gateway VARCHAR(30) NOT NULL DEFAULT 'RAZORPAY', -- 'RAZORPAY', 'STRIPE', 'OFFLINE'
    payment_id VARCHAR(100),
    order_id VARCHAR(100),
    amount NUMERIC(10, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status VARCHAR(30) NOT NULL DEFAULT 'SUCCESS', -- 'PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
    payment_id UUID REFERENCES public.payments(id) ON DELETE SET NULL,
    invoice_number VARCHAR(50) UNIQUE NOT NULL, -- e.g. 'INV-2026-001'
    billing_name VARCHAR(150) NOT NULL,
    billing_email VARCHAR(150) NOT NULL,
    billing_phone VARCHAR(30),
    billing_address TEXT,
    place_of_supply VARCHAR(100) DEFAULT 'India (97)',
    items JSONB NOT NULL DEFAULT '[]'::jsonb, -- [{ name, sku, qty, rate, discount, amount }]
    subtotal NUMERIC(10, 2) NOT NULL,
    discount NUMERIC(10, 2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
    grand_total NUMERIC(10, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PAID', -- 'PAID', 'PENDING', 'CANCELLED'
    pdf_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.usage_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    period_month VARCHAR(10) NOT NULL, -- '2026-11'
    posts_published INT NOT NULL DEFAULT 0,
    workflows_executed INT NOT NULL DEFAULT 0,
    ai_credits_used INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(organization_id, period_month)
);

-- 3. CONNECTED ACCOUNTS & OAUTH
CREATE TABLE IF NOT EXISTS public.oauth_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL, -- 'META', 'GOOGLE', 'LINKEDIN', 'YOUTUBE'
    external_account_id VARCHAR(100) NOT NULL,
    account_name VARCHAR(150),
    access_token_encrypted TEXT NOT NULL,
    refresh_token_encrypted TEXT,
    token_expires_at TIMESTAMPTZ,
    scopes JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_synced_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.connected_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id VARCHAR(50), -- workspace / unit tag
    platform VARCHAR(50) NOT NULL, -- 'facebook', 'instagram', 'youtube', 'linkedin', 'google_business', 'meta_ads'
    account_name VARCHAR(150) NOT NULL,
    external_id VARCHAR(100) NOT NULL,
    profile_picture_url TEXT,
    account_type VARCHAR(50) DEFAULT 'PAGE', -- 'PAGE', 'PROFILE', 'CHANNEL', 'AD_ACCOUNT', 'LOCATION'
    status VARCHAR(30) NOT NULL DEFAULT 'CONNECTED', -- 'CONNECTED', 'DISCONNECTED', 'EXPIRED', 'RECONNECT REQUIRED', 'PERMISSION ERROR', 'SYNC FAILED', 'PENDING AUTHORIZATION'
    permission_status VARCHAR(50) DEFAULT 'VERIFIED',
    last_sync_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(organization_id, platform, external_id)
);

-- 4. SOCIAL POSTS & PUBLISHING TARGETS
CREATE TABLE IF NOT EXISTS public.social_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id VARCHAR(50),
    author_id UUID,
    content TEXT NOT NULL,
    media_urls JSONB DEFAULT '[]'::jsonb,
    post_type VARCHAR(30) DEFAULT 'FEED', -- 'FEED', 'REEL', 'STORY', 'SHORT', 'CAROUSEL'
    scheduled_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT', -- 'DRAFT', 'PENDING_APPROVAL', 'SCHEDULED', 'QUEUED', 'PUBLISHING', 'PUBLISHED', 'PARTIALLY_PUBLISHED', 'FAILED', 'CANCELLED'
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.social_post_targets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.social_posts(id) ON DELETE CASCADE,
    account_id UUID REFERENCES public.connected_accounts(id) ON DELETE SET NULL,
    platform VARCHAR(50) NOT NULL,
    external_post_id VARCHAR(100),
    permalink_url TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'QUEUED', -- 'QUEUED', 'PUBLISHING', 'PUBLISHED', 'FAILED'
    error_message TEXT,
    published_at TIMESTAMPTZ
);

-- 5. GOOGLE BUSINESS LOCATIONS & REPUTATION
CREATE TABLE IF NOT EXISTS public.business_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id VARCHAR(50),
    external_location_id VARCHAR(100) UNIQUE NOT NULL,
    location_name VARCHAR(150) NOT NULL,
    address TEXT,
    phone VARCHAR(30),
    website_url TEXT,
    category VARCHAR(100),
    is_verified BOOLEAN NOT NULL DEFAULT true,
    is_linked BOOLEAN NOT NULL DEFAULT true,
    settings JSONB DEFAULT '{
        "auto_reply_positive": true,
        "auto_reply_negative": false,
        "tone": "Professional",
        "length": "Medium",
        "keywords": [],
        "products": [],
        "services": []
    }'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.business_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    location_id UUID REFERENCES public.business_locations(id) ON DELETE CASCADE,
    external_review_id VARCHAR(100) UNIQUE NOT NULL,
    reviewer_name VARCHAR(150) NOT NULL,
    reviewer_photo_url TEXT,
    star_rating INT NOT NULL CHECK(star_rating BETWEEN 1 AND 5),
    comment TEXT,
    review_date TIMESTAMPTZ NOT NULL,
    reply_status VARCHAR(30) NOT NULL DEFAULT 'UNREPLIED', -- 'UNREPLIED', 'AI_DRAFTED', 'PUBLISHED', 'ESCALATED'
    reply_text TEXT,
    replied_at TIMESTAMPTZ,
    sentiment VARCHAR(20) DEFAULT 'POSITIVE', -- 'POSITIVE', 'NEUTRAL', 'NEGATIVE'
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. VISUAL AUTOMATION WORKFLOWS (REACT FLOW ENGINE)
CREATE TABLE IF NOT EXISTS public.workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id VARCHAR(50),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    trigger_type VARCHAR(50) NOT NULL DEFAULT 'GOOGLE_REVIEW', -- 'GOOGLE_REVIEW', 'META_AD_LEAD', 'SCHEDULE', 'WEBHOOK'
    is_active BOOLEAN NOT NULL DEFAULT true,
    version INT NOT NULL DEFAULT 1,
    nodes JSONB NOT NULL DEFAULT '[]'::jsonb,
    edges JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.workflow_executions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID NOT NULL REFERENCES public.workflows(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    trigger_event VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'RUNNING', -- 'RUNNING', 'SUCCESS', 'FAILED'
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    error_details TEXT,
    execution_steps JSONB DEFAULT '[]'::jsonb
);

-- 7. WORKSPACES, BRANDS, LEADS & COUPONS
CREATE TABLE IF NOT EXISTS public.workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(organization_id, slug)
);

CREATE TABLE IF NOT EXISTS public.brands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    logo_url TEXT,
    industry VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    workspace_id UUID REFERENCES public.workspaces(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(30),
    email VARCHAR(150),
    source VARCHAR(50) NOT NULL DEFAULT 'WEBSITE', -- 'META_ADS', 'WEBSITE', 'GMB', 'WHATSAPP', 'CRATIO', 'LEADSQUARED'
    status VARCHAR(30) NOT NULL DEFAULT 'NEW', -- 'NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST'
    deal_stage VARCHAR(30) NOT NULL DEFAULT 'INBOX',
    deal_value NUMERIC(10, 2) DEFAULT 0,
    assigned_to UUID,
    notes TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    discount_type VARCHAR(20) NOT NULL DEFAULT 'PERCENTAGE', -- 'PERCENTAGE', 'FIXED'
    discount_value NUMERIC(10, 2) NOT NULL,
    min_spend NUMERIC(10, 2) DEFAULT 0,
    max_redemptions INT,
    redemptions_count INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    valid_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.coupon_redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coupon_id UUID NOT NULL REFERENCES public.coupons(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    redeemed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. AI MARKETING STUDIO REQUESTS & USAGE
CREATE TABLE IF NOT EXISTS public.ai_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    tool_type VARCHAR(50) NOT NULL, -- 'CAPTION', 'HASHTAG', 'AD_COPY', 'REVIEW_REPLY', 'IDEA'
    provider VARCHAR(50) NOT NULL DEFAULT 'CLAUDE', -- 'CLAUDE', 'OPENAI', 'GEMINI'
    model VARCHAR(50) NOT NULL DEFAULT 'claude-3-5-sonnet',
    prompt_tokens INT NOT NULL DEFAULT 0,
    completion_tokens INT NOT NULL DEFAULT 0,
    input_prompt TEXT,
    output_result TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'SUCCESS',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. SEED DEFAULT SAAS PLANS (Matching Reference Images 1-2)
INSERT INTO public.plans (name, code, description, price_monthly, price_annual, currency, is_popular, badge_label)
VALUES 
('Starter Pro', 'STARTER', 'Essential tools for single location businesses and startups.', 599.00, 6000.00, 'INR', false, NULL),
('Basic Business', 'PROFESSIONAL', 'Advanced reputation management, multi-platform publishing and analytics.', 999.00, 10000.00, 'INR', true, 'POPULAR CHOICE'),
('Enterprise Suite', 'BUSINESS', 'Comprehensive automation cloud, custom workflows, API webhooks and unlimited locations.', 2999.00, 29999.00, 'INR', false, 'BEST VALUE')
ON CONFLICT (code) DO UPDATE SET 
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    price_monthly = EXCLUDED.price_monthly,
    price_annual = EXCLUDED.price_annual,
    is_popular = EXCLUDED.is_popular,
    badge_label = EXCLUDED.badge_label;

-- Seed Plan Entitlements
INSERT INTO public.plan_entitlements (plan_id, max_users, max_social_accounts, max_posts_per_month, max_workflows, max_ai_credits, features_enabled)
SELECT 
    p.id,
    CASE 
        WHEN p.code = 'STARTER' THEN 2
        WHEN p.code = 'PROFESSIONAL' THEN 5
        WHEN p.code = 'BUSINESS' THEN 15
        ELSE 50
    END,
    CASE 
        WHEN p.code = 'STARTER' THEN 3
        WHEN p.code = 'PROFESSIONAL' THEN 10
        WHEN p.code = 'BUSINESS' THEN 25
        ELSE 100
    END,
    CASE 
        WHEN p.code = 'STARTER' THEN 50
        WHEN p.code = 'PROFESSIONAL' THEN 300
        WHEN p.code = 'BUSINESS' THEN 1000
        ELSE 10000
    END,
    CASE 
        WHEN p.code = 'STARTER' THEN 3
        WHEN p.code = 'PROFESSIONAL' THEN 15
        WHEN p.code = 'BUSINESS' THEN 50
        ELSE 500
    END,
    CASE 
        WHEN p.code = 'STARTER' THEN 5000
        WHEN p.code = 'PROFESSIONAL' THEN 25000
        WHEN p.code = 'BUSINESS' THEN 100000
        ELSE 1000000
    END,
    '["gmb_automation", "social_publishing", "meta_ads", "ai_studio", "workflows"]'::jsonb
FROM public.plans p
WHERE NOT EXISTS (SELECT 1 FROM public.plan_entitlements pe WHERE pe.plan_id = p.id);

-- >>> 20261203_phase1_security_rls_and_memberships.sql
-- ============================================================================
-- PHASE 1: FORWARD-ONLY NON-DESTRUCTIVE SECURITY, MEMBERSHIPS & RLS MIGRATION
-- Safe to review & apply after inspecting live migration history.
-- Zero TRUNCATE / Zero tenant data DELETE.
-- ============================================================================

-- 1. Non-destructive additive columns for schema-code alignment
ALTER TABLE IF EXISTS public.profiles
  ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'viewer',
  ADD COLUMN IF NOT EXISTS assigned_business_ids TEXT[] DEFAULT ARRAY['all']::TEXT[];

ALTER TABLE IF EXISTS public.workspaces
  ADD COLUMN IF NOT EXISTS industry TEXT;

-- 2. Relational Organization Memberships (replaces organizations.settings.subUsers JSONB)
CREATE TABLE IF NOT EXISTS public.organization_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL DEFAULT 'viewer',
  assigned_business_ids TEXT[] NOT NULL DEFAULT ARRAY['all']::TEXT[],
  custom_permissions JSONB DEFAULT '[]'::JSONB,
  status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INVITED', 'SUSPENDED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, auth_user_id)
);

CREATE INDEX IF NOT EXISTS idx_org_members_auth_user ON public.organization_members(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_org_members_org_id ON public.organization_members(organization_id);

-- 3. Email Delivery Audit Logs & Login Security Events
CREATE TABLE IF NOT EXISTS public.email_delivery_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  triggered_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  template_id VARCHAR(100) NOT NULL,
  recipient_email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  provider VARCHAR(50) NOT NULL DEFAULT 'resend',
  provider_message_id VARCHAR(255),
  status VARCHAR(30) NOT NULL DEFAULT 'SENT',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.login_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
  event_type VARCHAR(50) NOT NULL,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Server-verified Helper Functions (restricted search_path)
CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'platform_role') = 'super_admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'is_super_admin')::boolean = true,
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.is_org_member(target_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT public.is_platform_admin()
  OR EXISTS (
    SELECT 1
    FROM public.organization_members m
    WHERE m.organization_id = target_org_id
      AND m.auth_user_id = auth.uid()
      AND m.status = 'ACTIVE'
  );
$$;

-- 5. Enable RLS on ALL tables (fixing 20261129 & 20261128 gaps)
ALTER TABLE IF EXISTS public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.email_delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.login_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.task_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.task_escalations ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.review_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.plan_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.usage_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.oauth_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.connected_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.social_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.social_post_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.business_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.business_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.workflow_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.coupon_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.ai_requests ENABLE ROW LEVEL SECURITY;

-- 6. Replace World-Open Policies on organizations & workspaces
DROP POLICY IF EXISTS "Allow public read organizations" ON public.organizations;
DROP POLICY IF EXISTS "Allow public insert organizations" ON public.organizations;
DROP POLICY IF EXISTS "Allow public update organizations" ON public.organizations;
DROP POLICY IF EXISTS "Allow public delete organizations" ON public.organizations;
DROP POLICY IF EXISTS "Allow authenticated read organizations" ON public.organizations;

DROP POLICY IF EXISTS "Members read own organization" ON public.organizations;
CREATE POLICY "Members read own organization"
  ON public.organizations FOR SELECT TO authenticated
  USING (public.is_org_member(id));

DROP POLICY IF EXISTS "Platform admin manages organizations" ON public.organizations;
CREATE POLICY "Platform admin manages organizations"
  ON public.organizations FOR ALL TO authenticated
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Allow public workspaces" ON public.workspaces;

DROP POLICY IF EXISTS "Members manage own workspaces" ON public.workspaces;
CREATE POLICY "Members manage own workspaces"
  ON public.workspaces FOR ALL TO authenticated
  USING (public.is_org_member(organization_id))
  WITH CHECK (public.is_org_member(organization_id));

-- 7. Membership & Profile Policies
DROP POLICY IF EXISTS "Members read own memberships" ON public.organization_members;
CREATE POLICY "Members read own memberships"
  ON public.organization_members FOR SELECT TO authenticated
  USING (auth_user_id = auth.uid() OR public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Platform admin manages memberships" ON public.organization_members;
CREATE POLICY "Platform admin manages memberships"
  ON public.organization_members FOR ALL TO authenticated
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Allow authenticated read profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow anon read profiles" ON public.profiles;

DROP POLICY IF EXISTS "Users read own or org profiles" ON public.profiles;
CREATE POLICY "Users read own or org profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (
    auth_user_id = auth.uid()
    OR id = auth.uid()
    OR (organization_id IS NOT NULL AND public.is_org_member(organization_id))
    OR public.is_platform_admin()
  );

-- 8. Replace Open Policies on Tenant-Owned Tables
DROP POLICY IF EXISTS "Allow authenticated all meta_ads" ON public.meta_ads;
DROP POLICY IF EXISTS "Allow authenticated read meta_ads" ON public.meta_ads;
DROP POLICY IF EXISTS "Allow authenticated all meta_posts" ON public.meta_posts;
DROP POLICY IF EXISTS "Allow authenticated read meta_posts" ON public.meta_posts;
DROP POLICY IF EXISTS "Allow authenticated read meta_ad_accounts" ON public.meta_ad_accounts;

DROP POLICY IF EXISTS "Org members access meta_ad_accounts" ON public.meta_ad_accounts;
CREATE POLICY "Org members access meta_ad_accounts"
  ON public.meta_ad_accounts FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)));

DROP POLICY IF EXISTS "Org members access meta_ads" ON public.meta_ads;
CREATE POLICY "Org members access meta_ads"
  ON public.meta_ads FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)));

DROP POLICY IF EXISTS "Org members access meta_posts" ON public.meta_posts;
CREATE POLICY "Org members access meta_posts"
  ON public.meta_posts FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = business_id AND public.is_org_member(b.organization_id)));

-- Tenant-scoped policies for 20261129 tables
DROP POLICY IF EXISTS "Org members access subscriptions" ON public.subscriptions;
CREATE POLICY "Org members access subscriptions" ON public.subscriptions FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members access payments" ON public.payments;
CREATE POLICY "Org members access payments" ON public.payments FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members access invoices" ON public.invoices;
CREATE POLICY "Org members access invoices" ON public.invoices FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members access usage_records" ON public.usage_records;
CREATE POLICY "Org members access usage_records" ON public.usage_records FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members access connected_accounts" ON public.connected_accounts;
CREATE POLICY "Org members access connected_accounts" ON public.connected_accounts FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members access social_posts" ON public.social_posts;
CREATE POLICY "Org members access social_posts" ON public.social_posts FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members access business_locations" ON public.business_locations;
CREATE POLICY "Org members access business_locations" ON public.business_locations FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members access business_reviews" ON public.business_reviews;
CREATE POLICY "Org members access business_reviews" ON public.business_reviews FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members access workflows" ON public.workflows;
CREATE POLICY "Org members access workflows" ON public.workflows FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members access workflow_executions" ON public.workflow_executions;
CREATE POLICY "Org members access workflow_executions" ON public.workflow_executions FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members access leads" ON public.leads;
CREATE POLICY "Org members access leads" ON public.leads FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members access ai_requests" ON public.ai_requests;
CREATE POLICY "Org members access ai_requests" ON public.ai_requests FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members read audit_logs" ON public.audit_logs;
CREATE POLICY "Org members read audit_logs" ON public.audit_logs FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
DROP POLICY IF EXISTS "Org members read email_delivery_logs" ON public.email_delivery_logs;
CREATE POLICY "Org members read email_delivery_logs" ON public.email_delivery_logs FOR SELECT TO authenticated USING (public.is_org_member(organization_id));

-- Public read-only catalog for active plans & entitlements
DROP POLICY IF EXISTS "Public read active plans" ON public.plans;
CREATE POLICY "Public read active plans" ON public.plans FOR SELECT TO anon, authenticated USING (is_active = true);
DROP POLICY IF EXISTS "Public read plan_entitlements" ON public.plan_entitlements;
CREATE POLICY "Public read plan_entitlements" ON public.plan_entitlements FOR SELECT TO anon, authenticated USING (true);

-- oauth_connections: deny direct browser SELECT of token columns; service_role only until vault migration
DROP POLICY IF EXISTS "Platform admin only oauth_connections" ON public.oauth_connections;
CREATE POLICY "Platform admin only oauth_connections" ON public.oauth_connections FOR ALL TO authenticated
  USING (public.is_platform_admin())
  WITH CHECK (public.is_platform_admin());

-- >>> 20261203_phase3_invitations_and_camps_org.sql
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

-- >>> 20261203_phase4_daily_metric_snapshots.sql
-- Phase 4 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `daily_metric_snapshots` for real, tenant-isolated analytics time-series storage.

CREATE TABLE IF NOT EXISTS public.daily_metric_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    snapshot_date DATE NOT NULL,
    channel TEXT NOT NULL DEFAULT 'all',
    impressions BIGINT NOT NULL DEFAULT 0,
    reach BIGINT NOT NULL DEFAULT 0,
    clicks BIGINT NOT NULL DEFAULT 0,
    leads INT NOT NULL DEFAULT 0,
    spend NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    engagement BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, business_id, snapshot_date, channel)
);

CREATE INDEX IF NOT EXISTS idx_daily_snapshots_org_date
    ON public.daily_metric_snapshots(organization_id, snapshot_date DESC);

CREATE INDEX IF NOT EXISTS idx_daily_snapshots_biz_date
    ON public.daily_metric_snapshots(business_id, snapshot_date DESC);

ALTER TABLE public.daily_metric_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members can view daily metric snapshots" ON public.daily_metric_snapshots;
CREATE POLICY "Org members can view daily metric snapshots"
    ON public.daily_metric_snapshots
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = daily_metric_snapshots.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
        )
    );

DROP POLICY IF EXISTS "Org managers can upsert daily metric snapshots" ON public.daily_metric_snapshots;
CREATE POLICY "Org managers can upsert daily metric snapshots"
    ON public.daily_metric_snapshots
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = daily_metric_snapshots.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
              AND m.role IN ('business_manager', 'director', 'super_admin')
        )
    );

-- >>> 20261203_phase5_founder_governance.sql
-- Phase 5 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `feature_flags`, `platform_announcements`, and enforces append-only RLS on `audit_logs`.

CREATE TABLE IF NOT EXISTS public.feature_flags (
    key TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    rollout_scope TEXT NOT NULL DEFAULT 'global' CHECK (rollout_scope IN ('global', 'enterprise', 'beta')),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.feature_flags (key, label, description, enabled, rollout_scope) VALUES
    ('ai_studio_gemini', 'AI Studio (Google Gemini)', 'Enables Gemini-powered content, creative, and reply intelligence across workspaces.', TRUE, 'global'),
    ('razorpay_billing', 'Razorpay Subscription Billing', 'Enables automated GST invoicing and Razorpay checkout flows.', TRUE, 'global'),
    ('automation_cloud_builder', 'Automation Cloud Visual Builder', 'Enables @xyflow/react workflow orchestration and durable step execution.', FALSE, 'beta')
ON CONFLICT (key) DO NOTHING;

ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can read feature flags" ON public.feature_flags;
CREATE POLICY "Authenticated users can read feature flags"
    ON public.feature_flags FOR SELECT
    USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Super admin can manage feature flags" ON public.feature_flags;
CREATE POLICY "Super admin can manage feature flags"
    ON public.feature_flags FOR ALL
    USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

CREATE TABLE IF NOT EXISTS public.platform_announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.platform_announcements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can read active announcements" ON public.platform_announcements;
CREATE POLICY "Authenticated users can read active announcements"
    ON public.platform_announcements FOR SELECT
    USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Super admin can manage announcements" ON public.platform_announcements;
CREATE POLICY "Super admin can manage announcements"
    ON public.platform_announcements FOR ALL
    USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

-- Ensure audit_logs is immutable (append-only: SELECT + INSERT only; no UPDATE/DELETE via RLS)
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Super admin can read all audit logs" ON public.audit_logs;
CREATE POLICY "Super admin can read all audit logs"
    ON public.audit_logs FOR SELECT
    USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin' OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Authenticated users can insert audit logs" ON public.audit_logs;
CREATE POLICY "Authenticated users can insert audit logs"
    ON public.audit_logs FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

-- >>> 20261203_phase6_razorpay_billing_and_usage.sql
-- Phase 6 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `payment_webhook_events`, `usage_ledger`, and adds Razorpay + GST columns to `invoices`.

CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider TEXT NOT NULL DEFAULT 'razorpay',
    event_id TEXT NOT NULL UNIQUE,
    event_type TEXT NOT NULL,
    organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Super admin can read payment webhook events" ON public.payment_webhook_events;
CREATE POLICY "Super admin can read payment webhook events"
    ON public.payment_webhook_events FOR SELECT
    USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin');

CREATE TABLE IF NOT EXISTS public.usage_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    metric_key TEXT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    period_month TEXT NOT NULL DEFAULT to_char(NOW(), 'YYYY-MM'),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usage_ledger_org_period
    ON public.usage_ledger(organization_id, period_month, metric_key);

ALTER TABLE public.usage_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members can view their usage ledger" ON public.usage_ledger;
CREATE POLICY "Org members can view their usage ledger"
    ON public.usage_ledger FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = usage_ledger.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
        )
    );

ALTER TABLE public.invoices
    ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS gstin TEXT,
    ADD COLUMN IF NOT EXISTS cgst_amount NUMERIC(10, 2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS sgst_amount NUMERIC(10, 2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS igst_amount NUMERIC(10, 2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT,
    ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT;

-- >>> 20261203_phase7_oauth_vault_and_assets.sql
-- Phase 7 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates server-side `integration_credentials` vault and `discovered_assets` catalog.

CREATE TABLE IF NOT EXISTS public.integration_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    provider_user_id TEXT,
    provider_email TEXT,
    access_token_encrypted TEXT NOT NULL,
    refresh_token_encrypted TEXT,
    scopes TEXT[] NOT NULL DEFAULT '{}'::text[],
    expires_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'CONNECTED' CHECK (status IN ('CONNECTED', 'EXPIRED', 'REVOKED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, provider)
);

ALTER TABLE public.integration_credentials ENABLE ROW LEVEL SECURITY;

-- Strict zero-trust policy: client browsers cannot SELECT raw encrypted tokens directly;
-- only Edge Functions using service_role read/write `integration_credentials`.
DROP POLICY IF EXISTS "Deny direct client reads on integration_credentials" ON public.integration_credentials;
CREATE POLICY "Deny direct client reads on integration_credentials"
    ON public.integration_credentials FOR SELECT
    USING (FALSE);

CREATE TABLE IF NOT EXISTS public.discovered_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    external_asset_id TEXT NOT NULL,
    asset_name TEXT NOT NULL,
    asset_type TEXT NOT NULL,
    assigned_business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'UNASSIGNED' CHECK (status IN ('ACTIVE', 'PAUSED', 'UNASSIGNED')),
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (organization_id, provider, external_asset_id)
);

ALTER TABLE public.discovered_assets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members can view discovered assets" ON public.discovered_assets;
CREATE POLICY "Org members can view discovered assets"
    ON public.discovered_assets FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = discovered_assets.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
        )
    );

-- >>> 20261203_phase8_publishing_and_approvals.sql
-- Phase 8 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `media_assets`, `publish_jobs`, `post_publish_results`, and `approvals`.

CREATE TABLE IF NOT EXISTS public.media_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    file_name TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
    size_bytes BIGINT NOT NULL DEFAULT 0,
    uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.publish_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    channels JSONB NOT NULL DEFAULT '[]'::jsonb,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    scheduled_for TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed', 'partial')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.post_publish_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    publish_job_id UUID NOT NULL REFERENCES public.publish_jobs(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    channel TEXT NOT NULL,
    external_post_id TEXT,
    permalink_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'failed')),
    error_message TEXT,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    business_name TEXT NOT NULL DEFAULT 'Workspace Unit',
    approval_type TEXT NOT NULL DEFAULT 'CONTENT_PUBLISH',
    title TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    requested_by_name TEXT NOT NULL DEFAULT 'Team Member',
    reviewed_by_name TEXT,
    reviewed_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publish_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_publish_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members access media_assets" ON public.media_assets;
CREATE POLICY "Org members access media_assets" ON public.media_assets FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = media_assets.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access publish_jobs" ON public.publish_jobs;
CREATE POLICY "Org members access publish_jobs" ON public.publish_jobs FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = publish_jobs.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access post_publish_results" ON public.post_publish_results;
CREATE POLICY "Org members access post_publish_results" ON public.post_publish_results FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = post_publish_results.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org members access approvals" ON public.approvals;
CREATE POLICY "Org members access approvals" ON public.approvals FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = approvals.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

-- >>> 20261203_phase9_inbox_whatsapp_crm.sql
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

-- >>> 20261203_phase10_gemini_ai_studio.sql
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

-- >>> 20261203_phase11_automation_workflows.sql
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

-- >>> 20261203_phase12_reports_api_support.sql
-- Phase 12 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `report_runs`, `api_keys`, `outbound_webhooks`, and `support_tickets` with org-scoped RLS.

CREATE TABLE IF NOT EXISTS public.report_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    report_name TEXT NOT NULL,
    format TEXT NOT NULL DEFAULT 'CSV' CHECK (format IN ('CSV', 'PDF')),
    status TEXT NOT NULL DEFAULT 'ready',
    storage_path TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    key_prefix TEXT NOT NULL,
    key_hash TEXT NOT NULL,
    scopes TEXT[] NOT NULL DEFAULT '{}'::text[],
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.outbound_webhooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    target_url TEXT NOT NULL,
    events TEXT[] NOT NULL DEFAULT '{}'::text[],
    signing_secret TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high')),
    description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.report_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outbound_webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members access report_runs" ON public.report_runs;
CREATE POLICY "Org members access report_runs" ON public.report_runs FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = report_runs.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

DROP POLICY IF EXISTS "Org admins access api_keys" ON public.api_keys;
CREATE POLICY "Org admins access api_keys" ON public.api_keys FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = api_keys.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE' AND m.role IN ('business_manager', 'director', 'super_admin')));

DROP POLICY IF EXISTS "Org admins access outbound_webhooks" ON public.outbound_webhooks;
CREATE POLICY "Org admins access outbound_webhooks" ON public.outbound_webhooks FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = outbound_webhooks.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE' AND m.role IN ('business_manager', 'director', 'super_admin')));

DROP POLICY IF EXISTS "Org members access support_tickets" ON public.support_tickets;
CREATE POLICY "Org members access support_tickets" ON public.support_tickets FOR ALL
    USING (EXISTS (SELECT 1 FROM public.organization_members m WHERE m.organization_id = support_tickets.organization_id AND m.auth_user_id = auth.uid() AND m.status = 'ACTIVE'));

-- >>> 20261203_phase17_email_outbox.sql
-- Phase 17 Migration (DRAFT — requires owner review & approval before executing on live DB)
-- Creates `email_outbox` with idempotency keys, outbox states, correlation IDs, and RLS.

CREATE TABLE IF NOT EXISTS public.email_outbox (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    idempotency_key TEXT UNIQUE,
    template_id TEXT NOT NULL,
    recipient_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sending', 'sent', 'failed', 'retry_scheduled', 'suppressed')),
    provider_message_id TEXT,
    correlation_id UUID NOT NULL DEFAULT gen_random_uuid(),
    error_message TEXT,
    attempts INT NOT NULL DEFAULT 0,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.email_outbox ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org admins can view email outbox" ON public.email_outbox;
CREATE POLICY "Org admins can view email outbox" ON public.email_outbox FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members m
            WHERE m.organization_id = email_outbox.organization_id
              AND m.auth_user_id = auth.uid()
              AND m.status = 'ACTIVE'
              AND m.role IN ('business_manager', 'director', 'super_admin')
        )
    );

-- >>> 20261203_phase20_riavra_complete_cloud.sql
-- ==============================================================================
-- RIAVRA AUTOMATION CLOUD — PHASE 20 COMPLETE SAAS ADDITIVE MIGRATION
-- ==============================================================================
-- NON-DESTRUCTIVE: Purely additive schema only (preserves all existing data).
-- Adds tables for AI Provider Config, Org AI Credits, Background Jobs,
-- Billing Coupons, CRM Pipeline/Companies, Email Campaigns, Media Library, Prompts.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.platform_admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Platform admin reads own row" ON public.platform_admins;
CREATE POLICY "Platform admin reads own row" ON public.platform_admins
  FOR SELECT TO authenticated USING (auth_user_id = auth.uid());

CREATE TABLE IF NOT EXISTS public.ai_provider_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(30) NOT NULL UNIQUE, -- 'claude', 'openai', 'gemini'
    display_name VARCHAR(80) NOT NULL,
    default_model VARCHAR(100) NOT NULL,
    routing_priority INT NOT NULL DEFAULT 1,
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    max_monthly_spend_inr NUMERIC(12, 2) NOT NULL DEFAULT 25000,
    key_configured BOOLEAN NOT NULL DEFAULT false,
    key_hint VARCHAR(24), -- masked hint only, never raw secret
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.ai_provider_configs (provider, display_name, default_model, routing_priority, is_enabled, max_monthly_spend_inr)
VALUES
  ('gemini', 'Google Gemini', 'gemini-2.5-flash', 1, true, 25000),
  ('openai', 'OpenAI GPT', 'gpt-4o-mini', 2, true, 25000),
  ('claude', 'Anthropic Claude', 'claude-3-5-sonnet-latest', 3, true, 25000)
ON CONFLICT (provider) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.org_ai_credits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL UNIQUE REFERENCES public.organizations(id) ON DELETE CASCADE,
    allocated_credits INT NOT NULL DEFAULT 5000,
    used_credits INT NOT NULL DEFAULT 0,
    monthly_spend_limit_inr NUMERIC(12, 2) NOT NULL DEFAULT 10000,
    current_spend_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.background_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    job_type VARCHAR(80) NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(30) NOT NULL DEFAULT 'QUEUED', -- 'QUEUED', 'RUNNING', 'COMPLETED', 'FAILED'
    attempts INT NOT NULL DEFAULT 0,
    max_attempts INT NOT NULL DEFAULT 3,
    last_error TEXT,
    scheduled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.billing_coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(40) NOT NULL UNIQUE,
    discount_type VARCHAR(20) NOT NULL DEFAULT 'PERCENT', -- 'PERCENT', 'FLAT'
    discount_value NUMERIC(10, 2) NOT NULL DEFAULT 10,
    max_uses INT NOT NULL DEFAULT 100,
    used_count INT NOT NULL DEFAULT 0,
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.crm_companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    name VARCHAR(160) NOT NULL,
    industry VARCHAR(100),
    website TEXT,
    phone VARCHAR(40),
    email VARCHAR(160),
    city VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.crm_deals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    title VARCHAR(180) NOT NULL,
    company_name VARCHAR(160),
    contact_name VARCHAR(160),
    stage VARCHAR(30) NOT NULL DEFAULT 'NEW', -- 'NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'
    value_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
    owner_name VARCHAR(120),
    follow_up_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.email_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    name VARCHAR(180) NOT NULL,
    subject VARCHAR(220) NOT NULL,
    body_html TEXT NOT NULL,
    audience_segment VARCHAR(100) NOT NULL DEFAULT 'ALL_CONTACTS',
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT', -- 'DRAFT', 'SCHEDULED', 'SENT'
    recipients_count INT NOT NULL DEFAULT 0,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.media_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    title VARCHAR(180) NOT NULL,
    asset_type VARCHAR(30) NOT NULL DEFAULT 'IMAGE', -- 'IMAGE', 'VIDEO', 'DOCUMENT'
    url TEXT NOT NULL,
    tags TEXT[] DEFAULT '{}',
    size_bytes BIGINT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.prompt_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    title VARCHAR(160) NOT NULL,
    category VARCHAR(80) NOT NULL DEFAULT 'MARKETING',
    provider VARCHAR(30) NOT NULL DEFAULT 'gemini',
    prompt_text TEXT NOT NULL,
    is_shared BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.ai_provider_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_ai_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.background_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_templates ENABLE ROW LEVEL SECURITY;

-- Platform Admin policies
DROP POLICY IF EXISTS "Platform admins manage ai_provider_configs" ON public.ai_provider_configs;
CREATE POLICY "Platform admins manage ai_provider_configs" ON public.ai_provider_configs
  FOR ALL TO authenticated USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Org members read ai_provider_configs" ON public.ai_provider_configs;
CREATE POLICY "Org members read ai_provider_configs" ON public.ai_provider_configs
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Platform admins manage org_ai_credits" ON public.org_ai_credits;
CREATE POLICY "Platform admins manage org_ai_credits" ON public.org_ai_credits
  FOR ALL TO authenticated USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Org members read org_ai_credits" ON public.org_ai_credits;
CREATE POLICY "Org members read org_ai_credits" ON public.org_ai_credits
  FOR SELECT TO authenticated USING (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Platform admins manage background_jobs" ON public.background_jobs;
CREATE POLICY "Platform admins manage background_jobs" ON public.background_jobs
  FOR ALL TO authenticated USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Org members access background_jobs" ON public.background_jobs;
CREATE POLICY "Org members access background_jobs" ON public.background_jobs
  FOR ALL TO authenticated USING (organization_id IS NOT NULL AND public.is_org_member(organization_id))
  WITH CHECK (organization_id IS NOT NULL AND public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Platform admins manage billing_coupons" ON public.billing_coupons;
CREATE POLICY "Platform admins manage billing_coupons" ON public.billing_coupons
  FOR ALL TO authenticated USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS "Authenticated read active coupons" ON public.billing_coupons;
CREATE POLICY "Authenticated read active coupons" ON public.billing_coupons
  FOR SELECT TO authenticated USING (is_active = true);

-- Tenant-isolated policies
DROP POLICY IF EXISTS "Org members access crm_companies" ON public.crm_companies;
CREATE POLICY "Org members access crm_companies" ON public.crm_companies
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access crm_deals" ON public.crm_deals;
CREATE POLICY "Org members access crm_deals" ON public.crm_deals
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access email_campaigns" ON public.email_campaigns;
CREATE POLICY "Org members access email_campaigns" ON public.email_campaigns
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access media_assets" ON public.media_assets;
CREATE POLICY "Org members access media_assets" ON public.media_assets
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access prompt_templates" ON public.prompt_templates;
CREATE POLICY "Org members access prompt_templates" ON public.prompt_templates
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

-- >>> 20261203_phase23_social_media_center.sql
-- ==============================================================================
-- RIAVRA AUTOMATION CLOUD — PHASE 23: SOCIAL MEDIA ANALYTICS & MANAGEMENT CENTER
-- ==============================================================================
-- NON-DESTRUCTIVE ADDITIVE MIGRATION WITH STRICT MULTI-TENANT RLS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.social_post_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    platform VARCHAR(20) NOT NULL CHECK (platform IN ('facebook', 'instagram', 'youtube')),
    account_id TEXT NOT NULL,
    external_post_id TEXT NOT NULL,
    content_type VARCHAR(20) NOT NULL DEFAULT 'POST', -- POST, PHOTO, VIDEO, REEL, SHORT, STATUS, STORY, LIVE
    title TEXT,
    caption TEXT,
    thumbnail_url TEXT,
    permalink TEXT,
    published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    likes INT NOT NULL DEFAULT 0,
    comments INT NOT NULL DEFAULT 0,
    shares INT NOT NULL DEFAULT 0,
    saves INT NOT NULL DEFAULT 0,
    reach INT NOT NULL DEFAULT 0,
    impressions INT NOT NULL DEFAULT 0,
    views INT NOT NULL DEFAULT 0,
    watch_time_seconds INT NOT NULL DEFAULT 0,
    avg_view_duration_seconds INT NOT NULL DEFAULT 0,
    subscribers_gained INT DEFAULT NULL,
    subscribers_lost INT DEFAULT NULL,
    synced_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organization_id, platform, external_post_id)
);

CREATE TABLE IF NOT EXISTS public.social_daily_follower_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    platform VARCHAR(20) NOT NULL CHECK (platform IN ('facebook', 'instagram', 'youtube')),
    account_id TEXT NOT NULL,
    snapshot_date DATE NOT NULL,
    total_followers INT NOT NULL DEFAULT 0,
    new_followers INT NOT NULL DEFAULT 0,
    lost_followers INT NOT NULL DEFAULT 0,
    net_growth INT NOT NULL DEFAULT 0,
    profile_views INT NOT NULL DEFAULT 0,
    accounts_reached INT NOT NULL DEFAULT 0,
    accounts_engaged INT NOT NULL DEFAULT 0,
    watch_time_seconds INT NOT NULL DEFAULT 0,
    synced_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organization_id, platform, account_id, snapshot_date)
);

CREATE TABLE IF NOT EXISTS public.social_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    platform VARCHAR(20) NOT NULL CHECK (platform IN ('facebook', 'instagram', 'youtube')),
    account_id TEXT NOT NULL,
    account_name TEXT,
    external_post_id TEXT NOT NULL,
    post_excerpt TEXT,
    external_comment_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    comment_text TEXT NOT NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    reply_status VARCHAR(30) NOT NULL DEFAULT 'UNREPLIED'
      CHECK (reply_status IN ('UNREPLIED', 'AI_DRAFT', 'PENDING_APPROVAL', 'REPLIED', 'ESCALATED')),
    reply_mode VARCHAR(20) NOT NULL DEFAULT 'AI_DRAFT'
      CHECK (reply_mode IN ('MANUAL', 'AI_DRAFT', 'AUTO')),
    ai_suggestion TEXT,
    reply_text TEXT,
    replied_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    replied_at TIMESTAMPTZ,
    assigned_to TEXT,
    is_sensitive BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organization_id, platform, external_comment_id)
);

CREATE TABLE IF NOT EXISTS public.social_reply_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    comment_id UUID REFERENCES public.social_comments(id) ON DELETE SET NULL,
    platform VARCHAR(20) NOT NULL,
    actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    action VARCHAR(40) NOT NULL,
    reply_mode VARCHAR(20) NOT NULL,
    language VARCHAR(20) DEFAULT 'English',
    reply_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.social_post_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_daily_follower_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_reply_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members access social_post_analytics" ON public.social_post_analytics;
CREATE POLICY "Org members access social_post_analytics" ON public.social_post_analytics
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access social_daily_follower_snapshots" ON public.social_daily_follower_snapshots;
CREATE POLICY "Org members access social_daily_follower_snapshots" ON public.social_daily_follower_snapshots
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access social_comments" ON public.social_comments;
CREATE POLICY "Org members access social_comments" ON public.social_comments
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access social_reply_audit_logs" ON public.social_reply_audit_logs;
CREATE POLICY "Org members access social_reply_audit_logs" ON public.social_reply_audit_logs
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

-- >>> 20261203_phase24_director_approval_center.sql
-- ==============================================================================
-- RIAVRA AUTOMATION CLOUD — PHASE 24: CENTRAL DIRECTOR APPROVAL & CAMPAIGNS
-- ==============================================================================
-- NON-DESTRUCTIVE ADDITIVE MIGRATION WITH STRICT MULTI-TENANT RLS
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.campaign_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    department VARCHAR(60) NOT NULL DEFAULT 'social', -- social, hoarding, newspaper, whatsapp, marketing
    platform VARCHAR(40) NOT NULL, -- facebook, instagram, youtube, hoarding, newspaper, whatsapp
    account_id TEXT,
    campaign_name TEXT NOT NULL,
    title TEXT NOT NULL,
    content_body TEXT,
    hashtags TEXT,
    media_urls TEXT[] DEFAULT '{}',
    thumbnail_url TEXT,
    content_type VARCHAR(40) NOT NULL DEFAULT 'POST',
    proposed_date DATE,
    proposed_time VARCHAR(20),
    booking_deadline DATE,
    budget_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
    actual_cost_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
    creator_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    creator_name TEXT,
    status VARCHAR(40) NOT NULL DEFAULT 'DRAFT',
    current_version INT NOT NULL DEFAULT 1,
    approval_invalidated_at TIMESTAMPTZ,
    provider_post_id TEXT,
    provider_post_url TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.approval_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    snapshot JSONB NOT NULL,
    submitted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.approval_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    version_number INT NOT NULL DEFAULT 1,
    action VARCHAR(40) NOT NULL, -- SUBMIT, APPROVE, REJECT, REQUEST_CHANGES, BULK_APPROVE, BULK_REJECT, RESUBMIT, APPROVAL_INVALIDATED_ON_EDIT
    actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    actor_name TEXT,
    reason TEXT,
    comments TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.hoarding_installation_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    installation_status VARCHAR(40) NOT NULL DEFAULT 'AWAITING_INSTALLATION',
    actual_installation_date DATE,
    removal_expiry_date DATE,
    proof_urls TEXT[] DEFAULT '{}',
    vendor_confirmation TEXT,
    actual_cost_inr NUMERIC(12, 2) DEFAULT 0,
    notes TEXT,
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.newspaper_publication_proofs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    actual_publication_date DATE,
    clipping_url TEXT NOT NULL,
    vendor_confirmation TEXT,
    notes TEXT,
    uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.whatsapp_broadcast_recipients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    list_name TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'CRM',
    total_contacts INT NOT NULL DEFAULT 0,
    eligible_contacts INT NOT NULL DEFAULT 0,
    opt_out_count INT NOT NULL DEFAULT 0,
    consent_verified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.whatsapp_daily_execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    execution_date DATE NOT NULL,
    planned_recipients INT NOT NULL DEFAULT 0,
    actual_recipients INT NOT NULL DEFAULT 0,
    sent_count INT NOT NULL DEFAULT 0,
    delivered_count INT NOT NULL DEFAULT 0,
    read_count INT NOT NULL DEFAULT 0,
    failed_count INT NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    evidence_url TEXT,
    provider_ref TEXT,
    updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organization_id, request_id, execution_date)
);

CREATE TABLE IF NOT EXISTS public.notification_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    category VARCHAR(40) NOT NULL, -- facebook, instagram, youtube, hoardings, newspaper, whatsapp
    to_emails TEXT[] NOT NULL DEFAULT '{}',
    cc_emails TEXT[] NOT NULL DEFAULT '{}',
    escalation_emails TEXT[] NOT NULL DEFAULT '{}',
    department_owner_email TEXT,
    reminder_days_before INT NOT NULL DEFAULT 2,
    escalation_delay_hours INT NOT NULL DEFAULT 24,
    repeat_interval_hours INT NOT NULL DEFAULT 24,
    max_reminders INT NOT NULL DEFAULT 3,
    enabled_events JSONB NOT NULL DEFAULT '{"approval":true,"pendingReminder":true,"approved":true,"rejected":true,"executionReminder":true,"escalation":true,"renewal":true,"completion":true}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organization_id, category)
);

CREATE TABLE IF NOT EXISTS public.reminder_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    category VARCHAR(40) NOT NULL,
    reminder_type VARCHAR(60) NOT NULL,
    scheduled_for TIMESTAMPTZ NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- PENDING, SENT, STOPPED, FAILED
    attempts INT NOT NULL DEFAULT 0,
    idempotency_key TEXT UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.escalation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    category VARCHAR(40) NOT NULL,
    escalated_to TEXT[] NOT NULL DEFAULT '{}',
    reason TEXT NOT NULL,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS across all Phase 24 tables
ALTER TABLE public.campaign_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hoarding_installation_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newspaper_publication_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_broadcast_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_daily_execution_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminder_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escalation_logs ENABLE ROW LEVEL SECURITY;

-- Tenant-isolated policies
DROP POLICY IF EXISTS "Org members access campaign_requests" ON public.campaign_requests;
CREATE POLICY "Org members access campaign_requests" ON public.campaign_requests
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members read approval_versions" ON public.approval_versions;
CREATE POLICY "Org members read approval_versions" ON public.approval_versions
  FOR SELECT TO authenticated USING (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members insert approval_versions" ON public.approval_versions;
CREATE POLICY "Org members insert approval_versions" ON public.approval_versions
  FOR INSERT TO authenticated WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members read approval_decisions" ON public.approval_decisions;
CREATE POLICY "Org members read approval_decisions" ON public.approval_decisions
  FOR SELECT TO authenticated USING (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members insert approval_decisions" ON public.approval_decisions;
CREATE POLICY "Org members insert approval_decisions" ON public.approval_decisions
  FOR INSERT TO authenticated WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access hoarding_installation_records" ON public.hoarding_installation_records;
CREATE POLICY "Org members access hoarding_installation_records" ON public.hoarding_installation_records
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access newspaper_publication_proofs" ON public.newspaper_publication_proofs;
CREATE POLICY "Org members access newspaper_publication_proofs" ON public.newspaper_publication_proofs
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access whatsapp_broadcast_recipients" ON public.whatsapp_broadcast_recipients;
CREATE POLICY "Org members access whatsapp_broadcast_recipients" ON public.whatsapp_broadcast_recipients
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access whatsapp_daily_execution_logs" ON public.whatsapp_daily_execution_logs;
CREATE POLICY "Org members access whatsapp_daily_execution_logs" ON public.whatsapp_daily_execution_logs
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access notification_settings" ON public.notification_settings;
CREATE POLICY "Org members access notification_settings" ON public.notification_settings
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access reminder_jobs" ON public.reminder_jobs;
CREATE POLICY "Org members access reminder_jobs" ON public.reminder_jobs
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access escalation_logs" ON public.escalation_logs;
CREATE POLICY "Org members access escalation_logs" ON public.escalation_logs
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

-- >>> 20261203_phase25_director_backend_completion.sql
-- ==============================================================================
-- RIAVRA AUTOMATION CLOUD — PHASE 25: DIRECTOR APPROVAL BACKEND COMPLETION
-- ==============================================================================
-- NON-DESTRUCTIVE ADDITIVE MIGRATION (Completes all Stage 1 entities & RLS)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.approval_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL UNIQUE REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    assigned_director_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    due_at TIMESTAMPTZ,
    locked_version INT NOT NULL DEFAULT 1,
    status VARCHAR(40) NOT NULL DEFAULT 'PENDING_APPROVAL',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.campaign_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    approved_version INT NOT NULL,
    scheduled_for TIMESTAMPTZ NOT NULL,
    timezone VARCHAR(60) NOT NULL DEFAULT 'Asia/Kolkata',
    status VARCHAR(30) NOT NULL DEFAULT 'QUEUED', -- QUEUED, DISPATCHED, CANCELLED, BLOCKED_UNAPPROVED
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.campaign_execution_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    schedule_id UUID REFERENCES public.campaign_schedules(id) ON DELETE SET NULL,
    approved_version INT NOT NULL,
    execution_status VARCHAR(30) NOT NULL, -- SUCCESS, FAILED, SKIPPED_UNAPPROVED
    provider_ref TEXT,
    error_message TEXT,
    executed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.campaign_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID NOT NULL REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    mime_type VARCHAR(100),
    uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reminder_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    category VARCHAR(40) NOT NULL, -- facebook, instagram, youtube, hoardings, newspaper, whatsapp
    rule_type VARCHAR(50) NOT NULL, -- APPROVAL_PENDING, EXECUTION_DUE, RENEWAL_EXPIRY, ESCALATION
    days_before INT NOT NULL DEFAULT 2,
    delay_hours INT NOT NULL DEFAULT 24,
    repeat_interval_hours INT NOT NULL DEFAULT 24,
    max_reminders INT NOT NULL DEFAULT 3,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (organization_id, category, rule_type)
);

CREATE TABLE IF NOT EXISTS public.campaign_calendar_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    request_id UUID REFERENCES public.campaign_requests(id) ON DELETE CASCADE,
    event_type VARCHAR(40) NOT NULL,
    title TEXT NOT NULL,
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ,
    status VARCHAR(40) NOT NULL DEFAULT 'SCHEDULED',
    owner_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.approval_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_execution_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminder_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_calendar_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Org members access approval_requests" ON public.approval_requests;
CREATE POLICY "Org members access approval_requests" ON public.approval_requests
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access campaign_schedules" ON public.campaign_schedules;
CREATE POLICY "Org members access campaign_schedules" ON public.campaign_schedules
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access campaign_execution_logs" ON public.campaign_execution_logs;
CREATE POLICY "Org members access campaign_execution_logs" ON public.campaign_execution_logs
  FOR SELECT TO authenticated USING (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members insert campaign_execution_logs" ON public.campaign_execution_logs;
CREATE POLICY "Org members insert campaign_execution_logs" ON public.campaign_execution_logs
  FOR INSERT TO authenticated WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access campaign_attachments" ON public.campaign_attachments;
CREATE POLICY "Org members access campaign_attachments" ON public.campaign_attachments
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access reminder_rules" ON public.reminder_rules;
CREATE POLICY "Org members access reminder_rules" ON public.reminder_rules
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

DROP POLICY IF EXISTS "Org members access campaign_calendar_events" ON public.campaign_calendar_events;
CREATE POLICY "Org members access campaign_calendar_events" ON public.campaign_calendar_events
  FOR ALL TO authenticated USING (public.is_org_member(organization_id)) WITH CHECK (public.is_org_member(organization_id));

COMMIT;