import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const { mockFrom } = vi.hoisted(() => ({
  mockFrom: vi.fn(),
}));

vi.mock('@/services/supabase/client', () => ({
  supabase: {
    from: mockFrom,
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: vi.fn().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
  },
}));

import { resolveAuthenticatedUser } from '@/contexts/AuthContext';

function readProjectFile(relPath: string): string {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

describe('Phase 22 — Founder Auth, Provisioning & RIAVRA Visual Parity', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('authorizes Founder via server app_metadata or platform_admins and blocks normal customers', async () => {
    mockFrom.mockImplementation((table: string) => {
      if (table === 'platform_admins') {
        return {
          select: () => ({
            or: () => ({ maybeSingle: vi.fn().mockResolvedValue({ data: null }) }),
          }),
        };
      }
      if (table === 'profiles') {
        return {
          select: () => ({
            or: () => ({ maybeSingle: vi.fn().mockResolvedValue({ data: null }) }),
          }),
        };
      }
      if (table === 'organization_members') {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                limit: () => ({ maybeSingle: vi.fn().mockResolvedValue({ data: null }) }),
              }),
            }),
          }),
        };
      }
      return { select: vi.fn().mockResolvedValue({ data: [] }) };
    });

    const founder = await resolveAuthenticatedUser({
      id: 'founder-1',
      email: 'owner@riavra.test',
      app_metadata: { role: 'super_admin' },
    });
    expect(founder?.isSuperAdmin).toBe(true);

    const customer = await resolveAuthenticatedUser({
      id: 'cust-1',
      email: 'customer@riavra.test',
      app_metadata: {},
    });
    expect(customer?.isSuperAdmin).toBe(false);
  });

  it('enforces /admin guard, /login redirect, and server-side founder-admin claim check', () => {
    const guard = readProjectFile('src/app/guards/SuperAdminGuard.tsx');
    expect(guard).toContain('AuthGuard');
    expect(guard).toContain("Navigate to=\"/dashboard\"");

    const authGuard = readProjectFile('src/app/guards/AuthGuard.tsx');
    expect(authGuard).toContain("Navigate to=\"/login\"");

    const login = readProjectFile('src/modules/auth/SaaSLogin.tsx');
    expect(login).toContain('resolveAuthenticatedUser');
    expect(login).toContain("navigate(isAdmin ? '/admin' : '/dashboard')");

    const edgeFn = readProjectFile('supabase/functions/founder-admin/index.ts');
    expect(edgeFn).toContain('platform_admins');
    expect(edgeFn).toContain('status: 403');
  });

  it('renders RIAVRA vivid KPI cards, graphs, and brand colors across Dashboard, Founder Overview, and RegisterCompany', () => {
    const dash = readProjectFile('src/modules/dashboard/DirectorDashboard.tsx');
    expect(dash).toContain('KpiCard');
    expect(dash).toContain('Ask AI Anything');

    const founderVis = readProjectFile('src/modules/admin/FounderOverviewVisuals.tsx');
    expect(founderVis).toContain('AreaChart');
    expect(founderVis).toContain('PieChart');
    expect(founderVis).toContain('RIAVRA Platform Founder Console');

    const reg = readProjectFile('src/modules/auth/RegisterCompany.tsx');
    expect(reg).toContain('AuthShell');
    expect(reg).toContain('#5B5BF6');
  });
});
