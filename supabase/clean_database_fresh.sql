-- ==============================================================================
-- SBH MARKETING COMMAND CENTER - FRESH DATABASE WIPE SCRIPT
-- ==============================================================================
-- Run this in your Supabase SQL Editor if you want to wipe all demo entries
-- and start with a 100% clean, fresh production database.
--
-- This script truncates marketing operational tables while PRESERVING:
-- 1. Table schema & relationships
-- 2. Organizations & Businesses structure
-- 3. Row-Level Security (RLS) policies
-- 4. User profiles & RBAC roles
-- ==============================================================================

BEGIN;

-- 1. Wipe all operational marketing data
TRUNCATE TABLE public.tasks RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.marketing_camps RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.hoardings RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.newspaper_ads RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.reviews RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.review_responses RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.campaigns RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.meta_ads RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.meta_posts RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.social_accounts RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.audit_logs RESTART IDENTITY CASCADE;

COMMIT;

-- Verification query (all should return 0 rows):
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
