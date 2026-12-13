import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';

describe('Phase 19 — Final QA, Deliverables & Production Readiness', () => {
  it('verifies all 9 required Phase 13+ deliverables exist', () => {
    const root = resolve(__dirname, '../..');
    const deliverables = [
      'NM_INFOTECH_DESIGN_SYSTEM_SPEC.md',
      'NM_INFOTECH_PUBLIC_AUTH_ONBOARDING_UX_SPEC.md',
      'NM_INFOTECH_ALL_DASHBOARDS_UX_SPEC.md',
      'NM_INFOTECH_ALL_ROUTES_UI_WORKFLOW_MATRIX.md',
      'NM_INFOTECH_PLANS_BILLING_UX_SPEC.md',
      'NM_INFOTECH_TRANSACTIONAL_EMAIL_SPEC.md',
      'NM_INFOTECH_E2E_WORKFLOW_CATALOG.md',
      'NM_INFOTECH_PHASE_13_ONWARD_IMPLEMENTATION_TRACKER.md',
      'NM_INFOTECH_VISUAL_QA_REPORT.md',
    ];
    for (const doc of deliverables) {
      expect(existsSync(join(root, doc)), `Missing deliverable ${doc}`).toBe(true);
    }
  });

  it('verifies dist/ assets contain zero server-side secrets when built', () => {
    const distAssets = resolve(__dirname, '../../dist/assets');
    if (!existsSync(distAssets)) return;
    const jsFiles = readdirSync(distAssets).filter((f) => f.endsWith('.js'));
    const secrets = ['SUPABASE_SERVICE_ROLE_KEY', 'RAZORPAY_KEY_SECRET', 'GEMINI_API_KEY', 'WHATSAPP_ACCESS_TOKEN'];
    for (const file of jsFiles) {
      const text = readFileSync(join(distAssets, file), 'utf8');
      for (const s of secrets) {
        expect(text).not.toContain(s);
      }
    }
  });
});
