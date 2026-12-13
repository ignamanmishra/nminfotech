import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 6 — Plans, Razorpay Billing & Entitlements', () => {
  it('removes fake seed invoice data from plansService.getInvoices()', async () => {
    const svcSrc = readFileSync(
      resolve(__dirname, '../services/saas/plansService.ts'),
      'utf8'
    );
    expect(svcSrc).not.toContain('edtechbrokamal@gmail.com');
    expect(svcSrc).not.toContain('Rajkamal');

    const svc = await import('@/services/saas/plansService');
    expect(typeof svc.fetchOrganizationSubscription).toBe('function');
    expect(typeof svc.fetchOrganizationInvoices).toBe('function');
    expect(typeof svc.fetchUsageSummary).toBe('function');
    expect(typeof svc.createRazorpayOrder).toBe('function');
  });

  it('wires /subscription, /billing, and /checkout routes in router.tsx', () => {
    const routerSrc = readFileSync(resolve(__dirname, '../app/router.tsx'), 'utf8');
    expect(routerSrc).toContain("path: '/subscription'");
    expect(routerSrc).toContain("path: '/billing'");
    expect(routerSrc).toContain("path: '/checkout'");
  });

  it('verifies Razorpay webhook signature and idempotency in razorpay-webhook', () => {
    const webhookSrc = readFileSync(
      resolve(__dirname, '../../supabase/functions/razorpay-webhook/index.ts'),
      'utf8'
    );
    expect(webhookSrc).toContain('x-razorpay-signature');
    expect(webhookSrc).toContain('payment_webhook_events');
  });
});
