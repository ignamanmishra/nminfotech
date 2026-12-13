import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 4 — Director Dashboard & Analytics Schema Alignment', () => {
  it('exposes fetchDailyMetricSnapshots and org-scoped director metrics', async () => {
    const svc = await import('@/services/saas/directorDashboardService');
    expect(typeof svc.fetchDirectorMetrics).toBe('function');
    expect(typeof svc.fetchDirectorContentPosts).toBe('function');
    expect(typeof svc.fetchDailyMetricSnapshots).toBe('function');
  });

  it('contains zero synthetic Math.random() reach or fake metrics in dashboard & analytics', () => {
    const files = [
      '../services/saas/directorDashboardService.ts',
      '../modules/dashboard/DirectorDashboard.tsx',
      '../modules/dashboard/DirectorAnalyticsSection.tsx',
      '../modules/analytics/AnalyticsModule.tsx',
    ];

    for (const rel of files) {
      const content = readFileSync(resolve(__dirname, rel), 'utf8');
      expect(content).not.toMatch(/Math\.random\(/);
    }
  });

  it('removes localStorage token/channel reads from AnalyticsModule', () => {
    const analyticsSrc = readFileSync(
      resolve(__dirname, '../modules/analytics/AnalyticsModule.tsx'),
      'utf8'
    );
    expect(analyticsSrc).not.toContain('nm_meta_token_');
    expect(analyticsSrc).not.toContain('nm_gmb_reviews_');
    expect(analyticsSrc).not.toContain('nm_youtube_channels_');
    expect(analyticsSrc).not.toContain('nm_facebook_pages_');
  });
});
