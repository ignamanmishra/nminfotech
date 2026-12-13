import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '../..');

describe('Phase 1 Security & Hardening Checks', () => {
  it('AuthContext does not hydrate or persist user identity in localStorage', () => {
    const authCtx = fs.readFileSync(path.join(ROOT, 'src/contexts/AuthContext.tsx'), 'utf8');
    expect(authCtx).not.toContain('localStorage.getItem(AUTH_USER_PROFILE_KEY)');
    expect(authCtx).not.toContain('localStorage.setItem(AUTH_USER_PROFILE_KEY');
    expect(authCtx).not.toContain("naman@namanmishra.in");
  });

  it('SaaSLogin does not hardcode Super Admin email redirect', () => {
    const login = fs.readFileSync(path.join(ROOT, 'src/modules/auth/SaaSLogin.tsx'), 'utf8');
    expect(login).not.toContain("naman@namanmishra.in");
  });

  it('/admin route is protected by SuperAdminGuard', () => {
    const router = fs.readFileSync(path.join(ROOT, 'src/app/router.tsx'), 'utf8');
    expect(router).toContain('<SuperAdminGuard>');
  });

  it('send-saas-email Edge Function enforces JWT auth, template allowlist, and restricted CORS', () => {
    const fn = fs.readFileSync(path.join(ROOT, 'supabase/functions/send-saas-email/index.ts'), 'utf8');
    expect(fn).toContain('userClient.auth.getUser()');
    expect(fn).toContain('ALLOWED_TEMPLATES');
    expect(fn).toContain('VERIFIED_SENDER');
    expect(fn).not.toContain("'Access-Control-Allow-Origin': '*'");
  });

  it('Phase 1 migration enables RLS without destructive TRUNCATE or tenant DELETE', () => {
    const sql = fs.readFileSync(
      path.join(ROOT, 'supabase/migrations/20261203_phase1_security_rls_and_memberships.sql'),
      'utf8'
    );
    const nonCommentSql = sql
      .split('\n')
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n');
    expect(nonCommentSql).toContain('ENABLE ROW LEVEL SECURITY');
    expect(nonCommentSql).toContain('CREATE TABLE IF NOT EXISTS public.organization_members');
    expect(nonCommentSql.toUpperCase()).not.toContain('TRUNCATE');
    expect(nonCommentSql.toUpperCase()).not.toContain('DELETE FROM PUBLIC.ORGANIZATIONS');
  });
});
