import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 15 — App Shell, Shared UI & Role-Tailored Dashboards', () => {
  it('defines centralized layout and z-index tokens in index.css', () => {
    const css = readFileSync(resolve(__dirname, '../index.css'), 'utf8');
    expect(css).toContain('--nm-sidebar-expanded: 256px');
    expect(css).toContain('--nm-topbar-height: 68px');
    expect(css).toContain('--nm-content-max-width: 1600px');
    expect(css).toContain('prefers-reduced-motion: reduce');
  });

  it('provides shared EmptyState, ErrorState, Skeleton, and Modal components', async () => {
    const empty = await import('@/components/ui/EmptyState');
    const err = await import('@/components/ui/ErrorState');
    const skel = await import('@/components/ui/Skeleton');
    const modal = await import('@/components/ui/Modal');

    expect(typeof empty.EmptyState).toBe('function');
    expect(typeof err.ErrorState).toBe('function');
    expect(typeof skel.Skeleton).toBe('function');
    expect(typeof modal.Modal).toBe('function');
  });

  it('supports role-tailored views in DirectorDashboard and 1600px max-width in PageContainer', () => {
    const dashSrc = readFileSync(
      resolve(__dirname, '../modules/dashboard/DirectorDashboard.tsx'),
      'utf8'
    );
    const containerSrc = readFileSync(
      resolve(__dirname, '../layouts/PageContainer.tsx'),
      'utf8'
    );
    expect(dashSrc).toContain('Read-Only Analyst View');
    expect(dashSrc).toContain('isReadOnlyAnalyst');
    expect(containerSrc).toContain('max-w-[1600px]');
  });
});
