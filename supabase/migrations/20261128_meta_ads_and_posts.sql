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
CREATE POLICY "Allow authenticated read meta_ad_accounts" ON public.meta_ad_accounts
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated read meta_ads" ON public.meta_ads
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated read meta_posts" ON public.meta_posts
    FOR SELECT TO authenticated USING (true);

-- Allow write for authorized marketing roles
CREATE POLICY "Allow marketing update meta_ads" ON public.meta_ads
    FOR ALL TO authenticated USING (true);

CREATE POLICY "Allow marketing update meta_posts" ON public.meta_posts
    FOR ALL TO authenticated USING (true);
