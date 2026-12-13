import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 3 — Onboarding, Invitations & Tenant-Scoped Ops', () => {
  it('removes all btoa() password hashing from companyUserService and superAdminService', () => {
    const companyUserSrc = readFileSync(
      resolve(__dirname, '../services/saas/companyUserService.ts'),
      'utf8'
    );
    const superAdminSrc = readFileSync(
      resolve(__dirname, '../services/saas/superAdminService.ts'),
      'utf8'
    );

    expect(companyUserSrc).not.toMatch(/btoa\(/);
    expect(superAdminSrc).not.toMatch(/btoa\(/);
  });

  it('wires CampsModule to Supabase marketing_camps API service', async () => {
    const campsApi = await import('@/services/api/camps');
    expect(typeof campsApi.fetchCamps).toBe('function');
    expect(typeof campsApi.createCamp).toBe('function');
    expect(typeof campsApi.verifyCampProof).toBe('function');
    expect(typeof campsApi.deleteCamp).toBe('function');

    const campsModuleSrc = readFileSync(
      resolve(__dirname, '../modules/camps/CampsModule.tsx'),
      'utf8'
    );
    expect(campsModuleSrc).toContain("@/services/api/camps");
  });

  it('exposes organization invitation service functions in companyUserService', async () => {
    const svc = await import('@/services/saas/companyUserService');
    expect(typeof svc.getOrganizationInvitations).toBe('function');
    expect(typeof svc.createOrganizationInvitation).toBe('function');
    expect(typeof svc.revokeOrganizationInvitation).toBe('function');
  });
});
