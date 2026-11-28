-- ==============================================================================
-- SBH MARKETING COMMAND CENTER - FRESH DATABASE WIPE SCRIPT
-- ==============================================================================
-- Run this in your Supabase SQL Editor to wipe all operational test data
-- and start with a 100% fresh, clean database.
-- ==============================================================================

BEGIN;

-- 1. Wipe all operational marketing entries
TRUNCATE TABLE public.tasks RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.marketing_camps RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.hoardings RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.newspaper_ads RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.reviews RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.review_responses RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.campaigns RESTART IDENTITY CASCADE;

-- 2. Wipe meta ads and posts if you executed migration 2
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'meta_ads') THEN
        TRUNCATE TABLE public.meta_ads RESTART IDENTITY CASCADE;
    END IF;
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'meta_posts') THEN
        TRUNCATE TABLE public.meta_posts RESTART IDENTITY CASCADE;
    END IF;
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'meta_ad_accounts') THEN
        TRUNCATE TABLE public.meta_ad_accounts RESTART IDENTITY CASCADE;
    END IF;
END $$;

COMMIT;

-- Verification check:
SELECT 'campaigns' AS tbl, count(*) FROM public.campaigns
UNION ALL
SELECT 'tasks', count(*) FROM public.tasks
UNION ALL
SELECT 'marketing_camps', count(*) FROM public.marketing_camps
UNION ALL
SELECT 'hoardings', count(*) FROM public.hoardings
UNION ALL
SELECT 'newspaper_ads', count(*) FROM public.newspaper_ads
UNION ALL
SELECT 'reviews', count(*) FROM public.reviews;
