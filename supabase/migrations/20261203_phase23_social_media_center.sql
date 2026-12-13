-- ==============================================================================
-- RIAVRA AUTOMATION CLOUD — PHASE 23: SOCIAL MEDIA ANALYTICS & MANAGEMENT CENTER
-- ==============================================================================
-- NON-DESTRUCTIVE ADDITIVE MIGRATION WITH STRICT MULTI-TENANT RLS
-- ==============================================================================
BEGIN;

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

COMMIT;
