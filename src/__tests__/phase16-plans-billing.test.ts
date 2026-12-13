import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 16 — Plans, Pricing, Checkout, Subscriptions & Invoices', () => {
  it('wires all Phase 16 customer billing routes in router.tsx', () => {
    const routerSrc = readFileSync(resolve(__dirname, '../app/router.tsx'), 'utf8');
    const required = [
      "path: '/pricing'",
      "path: '/subscription'",
      "path: '/billing'",
      "path: '/billing/invoices'",
      "path: '/billing/usage'",
      "path: '/checkout'",
      "path: '/checkout/result'",
    ];
    for (const r of required) {
      expect(routerSrc).toContain(r);
    }
  });

  it('loads plans dynamically in PricingPage and preserves data on Subscription cancellation', () => {
    const pricingSrc = readFileSync(resolve(__dirname, '../modules/public/PricingPage.tsx'), 'utf8');
    const subSrc = readFileSync(resolve(__dirname, '../modules/billing/SubscriptionPage.tsx'), 'utf8');

    expect(pricingSrc).toContain('fetchPlans');
    expect(pricingSrc).toContain('#5B5BF6');
    expect(subSrc).toContain('cancel_at_period_end');
    expect(subSrc).toContain('/billing/usage');
  });
});
