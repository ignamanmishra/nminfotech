-- ==============================================================================
-- NM INFOTECH AUTOMATION CLOUD — SAAS CORE SCHEMA MIGRATION
-- Migration File: 20261129_saas_core_schema.sql
-- ==============================================================================
-- Adds Multi-Tenant SaaS Subscriptions, Billing, Invoicing, Connected Accounts,
-- Social Publishing, Google Suite & Reviews Gating, and Visual Workflows.
-- NON-DESTRUCTIVE: Preserves all existing SBH Group tables and operational records.
-- ==============================================================================

BEGIN;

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

COMMIT;
