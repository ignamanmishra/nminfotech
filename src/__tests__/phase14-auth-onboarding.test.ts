import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 14 — Login, Registration, Verification, Recovery, Invitations & Onboarding', () => {
  it('uses crypto.getRandomValues instead of Math.random for CAPTCHA in SaaSLogin', () => {
    const loginSrc = readFileSync(resolve(__dirname, '../modules/auth/SaaSLogin.tsx'), 'utf8');
    expect(loginSrc).toContain('crypto.getRandomValues');
    expect(loginSrc).not.toContain('Math.random()');
    expect(loginSrc).toContain('/forgot-password');
  });

  it('wires all Phase 14 auth and onboarding routes in router.tsx', () => {
    const routerSrc = readFileSync(resolve(__dirname, '../app/router.tsx'), 'utf8');
    const requiredRoutes = [
      "path: '/login'",
      "path: '/register'",
      "path: '/forgot-password'",
      "path: '/reset-password'",
      "path: '/verify-email'",
      "path: '/invite/:token'",
      "path: '/auth/callback'",
      "path: '/oauth/callback'",
      "path: '/onboarding'",
    ];
    for (const r of requiredRoutes) {
      expect(routerSrc).toContain(r);
    }
  });

  it('implements all 7 steps in OnboardingWizard', () => {
    const wizSrc = readFileSync(
      resolve(__dirname, '../modules/onboarding/OnboardingWizard.tsx'),
      'utf8'
    );
    expect(wizSrc).toContain('Company Profile');
    expect(wizSrc).toContain('Workspace & Brand');
    expect(wizSrc).toContain('Invite Team');
    expect(wizSrc).toContain('Connect Channels');
    expect(wizSrc).toContain('Primary Goals');
    expect(wizSrc).toContain('Plan & Limits');
    expect(wizSrc).toContain('First Action');
  });
});
