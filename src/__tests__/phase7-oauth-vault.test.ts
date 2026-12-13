import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 7 — Integration Center & Server OAuth Vault', () => {
  it('stores zero OAuth access tokens in browser localStorage', () => {
    const callbackSrc = readFileSync(
      resolve(__dirname, '../modules/auth/OAuthCallback.tsx'),
      'utf8'
    );
    const fbSrc = readFileSync(
      resolve(__dirname, '../services/integrations/facebookOAuthService.ts'),
      'utf8'
    );
    const googleSrc = readFileSync(
      resolve(__dirname, '../services/integrations/googleAuth.ts'),
      'utf8'
    );

    expect(callbackSrc).not.toContain('localStorage.setItem');
    expect(fbSrc).not.toContain("localStorage.setItem('sbh_meta_user_token'");
    expect(googleSrc).not.toContain('localStorage.setItem(`nm_google_access_token_');
    expect(googleSrc).not.toContain('localStorage.setItem(`nm_gmail_sender_token_');
  });

  it('wires /ga4, /search-console, and /linkedin routes in router.tsx', () => {
    const routerSrc = readFileSync(resolve(__dirname, '../app/router.tsx'), 'utf8');
    expect(routerSrc).toContain("path: '/ga4'");
    expect(routerSrc).toContain("path: '/search-console'");
    expect(routerSrc).toContain("path: '/linkedin'");
  });

  it('denies direct client SELECT on integration_credentials via RLS', () => {
    const sqlSrc = readFileSync(
      resolve(__dirname, '../../supabase/migrations/20261203_phase7_oauth_vault_and_assets.sql'),
      'utf8'
    );
    expect(sqlSrc).toContain('CREATE TABLE IF NOT EXISTS public.integration_credentials');
    expect(sqlSrc).toContain('USING (FALSE)');
  });
});
