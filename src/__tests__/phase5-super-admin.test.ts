import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 5 — Founder Super Admin Command Center', () => {
  it('exposes feature flags, platform announcements, and audit log helpers', async () => {
    const svc = await import('@/services/saas/superAdminService');
    expect(typeof svc.getFeatureFlags).toBe('function');
    expect(typeof svc.toggleFeatureFlag).toBe('function');
    expect(typeof svc.getPlatformAnnouncements).toBe('function');
    expect(typeof svc.createPlatformAnnouncement).toBe('function');
    expect(typeof svc.togglePlatformAnnouncement).toBe('function');
    expect(typeof svc.recordFounderAuditLog).toBe('function');
    expect(typeof svc.getFounderAuditLogs).toBe('function');
  });

  it('wires SuperAdminPortal to Governance tabs and #5B5BF6 design tokens', () => {
    const portalSrc = readFileSync(
      resolve(__dirname, '../modules/admin/SuperAdminPortal.tsx'),
      'utf8'
    );
    expect(portalSrc).toContain('#5B5BF6');
    expect(portalSrc).toContain('Feature Flags');
    expect(portalSrc).toContain('Announcements');
    expect(portalSrc).toContain('Immutable Audit Trail');
  });

  it('enforces server-side super_admin claim in founder-admin Edge Function', () => {
    const fnSrc = readFileSync(
      resolve(__dirname, '../../supabase/functions/founder-admin/index.ts'),
      'utf8'
    );
    expect(fnSrc).toContain("app_metadata?.role === 'super_admin'");
    expect(fnSrc).toContain('audit_logs');
  });
});
