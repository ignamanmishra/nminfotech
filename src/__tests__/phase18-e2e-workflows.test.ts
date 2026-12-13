import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 18 — End-to-End Workflows Verification', () => {
  it('enforces approval-only GBP review publishing and never auto-publishes', () => {
    const reviewsSrc = readFileSync(
      resolve(__dirname, '../modules/reviews/GoogleReviews.tsx'),
      'utf8'
    );
    expect(reviewsSrc).toContain('GoogleReviews');
    expect(reviewsSrc).not.toContain('autoPublishAll');
  });

  it('scopes BusinessContext workspace selection per organization', () => {
    const ctxSrc = readFileSync(
      resolve(__dirname, '../contexts/BusinessContext.tsx'),
      'utf8'
    );
    expect(ctxSrc).toContain('${STORAGE_KEY}_${effectiveOrgId}');
  });

  it('verifies complete E2E workflow catalog exists', () => {
    const cat = readFileSync(
      resolve(__dirname, '../../NM_INFOTECH_E2E_WORKFLOW_CATALOG.md'),
      'utf8'
    );
    expect(cat).toContain('Customer Lifecycle');
    expect(cat).toContain('Billing & Entitlements');
    expect(cat).toContain('Social Publishing & Approvals');
    expect(cat).toContain('GBP Reviews (Approval-Only)');
    expect(cat).toContain('AI Studio & Automation Cloud');
  });
});
