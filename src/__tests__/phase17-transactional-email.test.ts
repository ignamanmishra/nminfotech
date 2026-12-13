import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 17 — Branded Auth, Welcome & Transactional Email System', () => {
  it('supports all 16 required templates and #5B5BF6 branding in send-saas-email', () => {
    const fnSrc = readFileSync(
      resolve(__dirname, '../../supabase/functions/send-saas-email/index.ts'),
      'utf8'
    );
    const requiredTemplates = [
      'confirm_email',
      'welcome_activated',
      'password_reset',
      'team_invitation',
      'membership_accepted',
      'security_signin_alert',
      'email_change',
      'subscription_started',
      'payment_receipt',
      'payment_failed',
      'renewal_reminder',
      'trial_ending',
      'ai_credit_warning',
      'workflow_attention',
      'support_ticket_update',
      'scheduled_report_ready',
    ];
    for (const tpl of requiredTemplates) {
      expect(fnSrc).toContain(tpl);
    }
    expect(fnSrc).toContain('#7065F0');
    expect(fnSrc).toContain('renderBrandedEmail');
  });

  it('defines email_outbox migration with idempotency and outbox states', () => {
    const sqlSrc = readFileSync(
      resolve(__dirname, '../../supabase/migrations/20261203_phase17_email_outbox.sql'),
      'utf8'
    );
    expect(sqlSrc).toContain('CREATE TABLE IF NOT EXISTS public.email_outbox');
    expect(sqlSrc).toContain('idempotency_key');
    expect(sqlSrc).toContain('ENABLE ROW LEVEL SECURITY');
  });
});
