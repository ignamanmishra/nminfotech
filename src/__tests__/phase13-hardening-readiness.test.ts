import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';

function collectTsFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '__tests__' || entry.name === 'node_modules') continue;
      results.push(...collectTsFiles(full));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      results.push(full);
    }
  }
  return results;
}

describe('Phase 13 — Hardening & Production Readiness', () => {
  it('ensures zero server-side secrets or service_role keys appear in frontend src/', () => {
    const srcDir = resolve(__dirname, '..');
    const files = collectTsFiles(srcDir);
    const forbiddenPatterns = [
      'SUPABASE_SERVICE_ROLE_KEY',
      'RAZORPAY_KEY_SECRET',
      'RAZORPAY_WEBHOOK_SECRET',
      'GEMINI_API_KEY',
      'WHATSAPP_ACCESS_TOKEN',
    ];

    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      for (const pat of forbiddenPatterns) {
        expect(content, `Forbidden secret ${pat} found in ${file}`).not.toContain(pat);
      }
    }
  });

  it('ensures all drafted phase migrations exist and enable Row Level Security', () => {
    const migrationsDir = resolve(__dirname, '../../supabase/migrations');
    const requiredMigrations = [
      '20261203_phase1_security_rls_and_memberships.sql',
      '20261203_phase3_invitations_and_camps_org.sql',
      '20261203_phase4_daily_metric_snapshots.sql',
      '20261203_phase5_founder_governance.sql',
      '20261203_phase6_razorpay_billing_and_usage.sql',
      '20261203_phase7_oauth_vault_and_assets.sql',
      '20261203_phase8_publishing_and_approvals.sql',
      '20261203_phase9_inbox_whatsapp_crm.sql',
      '20261203_phase10_gemini_ai_studio.sql',
      '20261203_phase11_automation_workflows.sql',
      '20261203_phase12_reports_api_support.sql',
    ];

    for (const name of requiredMigrations) {
      const fullPath = join(migrationsDir, name);
      expect(existsSync(fullPath), `Missing migration ${name}`).toBe(true);
      const sql = readFileSync(fullPath, 'utf8');
      if (sql.includes('CREATE TABLE')) {
        expect(sql, `Missing RLS in ${name}`).toContain('ENABLE ROW LEVEL SECURITY');
      }
    }
  });

  it('ensures all core Edge Functions exist', () => {
    const fnDir = resolve(__dirname, '../../supabase/functions');
    const requiredFunctions = [
      'send-saas-email',
      'organization-invite',
      'auth-organization-bootstrap',
      'analytics-snapshot',
      'founder-admin',
      'razorpay-create-order',
      'razorpay-webhook',
      'billing-invoice',
      'oauth-start',
      'oauth-callback',
      'integration-assets',
      'integration-sync',
      'social-publish',
      'social-webhook',
      'gbp-sync-reviews',
      'gbp-publish-reply',
      'whatsapp-webhook',
      'whatsapp-send',
      'ai-orchestrator',
      'workflow-executor',
      'report-export',
      'api-key-auth',
    ];

    for (const fn of requiredFunctions) {
      expect(existsSync(join(fnDir, fn, 'index.ts')), `Missing Edge Function ${fn}`).toBe(true);
    }
  });
});
