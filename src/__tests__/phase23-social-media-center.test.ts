import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

vi.mock('@/services/supabase/client', () => ({
  supabase: {
    from: vi.fn(),
    functions: { invoke: vi.fn() },
  },
}));

import {
  resolveDateWindow,
  isSensitiveComment,
} from '@/services/saas/socialCenterService';

function readProjectFile(relPath: string): string {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

describe('Phase 23 — RIAVRA Social Media Analytics & Management Center', () => {
  it('resolves all 8 date filter presets with timezone metadata', () => {
    const presets = [
      'today',
      'yesterday',
      '7d',
      '30d',
      'this_month',
      'prev_month',
      'this_year',
    ] as const;

    for (const p of presets) {
      const w = resolveDateWindow(p);
      expect(w.preset).toBe(p);
      expect(new Date(w.startIso).getTime()).toBeLessThanOrEqual(new Date(w.endIso).getTime());
      expect(w.timezone.length).toBeGreaterThan(0);
    }

    const custom = resolveDateWindow('custom', '2026-11-01', '2026-11-15');
    expect(custom.label).toBe('2026-11-01 to 2026-11-15');
  });

  it('flags sensitive legal/complaint comments for human escalation', () => {
    expect(isSensitiveComment('I am filing a legal complaint for fraud')).toBe(true);
    expect(isSensitiveComment('Great service and friendly staff!')).toBe(false);
  });

  it('wires Facebook, Instagram, YouTube, and Common Social routes in router.tsx and Sidebar.tsx', () => {
    const router = readProjectFile('src/app/router.tsx');
    const sidebar = readProjectFile('src/layouts/Sidebar.tsx');

    const expectedRoutes = [
      '/social/facebook/dashboard',
      '/social/facebook/status',
      '/social/facebook/posts',
      '/social/facebook/reels',
      '/social/facebook/comments',
      '/social/facebook/calendar',
      '/social/facebook/analytics',
      '/social/instagram/dashboard',
      '/social/instagram/status',
      '/social/instagram/posts',
      '/social/instagram/reels',
      '/social/instagram/comments',
      '/social/instagram/calendar',
      '/social/instagram/analytics',
      '/social/youtube/dashboard',
      '/social/youtube/status',
      '/social/youtube/videos',
      '/social/youtube/shorts',
      '/social/youtube/comments',
      '/social/youtube/calendar',
      '/social/youtube/analytics',
      '/social/comments',
    ];

    for (const route of expectedRoutes) {
      expect(router).toContain(route);
      expect(sidebar).toContain(route);
    }
  });

  it('adds non-destructive Phase 23 SQL migration with RLS enabled', () => {
    const sql = readProjectFile('supabase/migrations/20261203_phase23_social_media_center.sql');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.social_post_analytics');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.social_daily_follower_snapshots');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.social_comments');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.social_reply_audit_logs');
    expect(sql).toContain('ENABLE ROW LEVEL SECURITY');
    expect(sql).not.toMatch(/\bDROP\s+TABLE\b/i);
    expect(sql).not.toMatch(/\bTRUNCATE\b/i);
  });
});
