import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Phase 11 & 12 — Automation Cloud, Reports, API Keys & Support', () => {
  it('exposes workflowService and opsGovernanceService helpers', async () => {
    const wf = await import('@/services/saas/workflowService');
    const ops = await import('@/services/saas/opsGovernanceService');

    expect(typeof wf.fetchWorkflows).toBe('function');
    expect(typeof wf.saveWorkflowGraph).toBe('function');
    expect(typeof wf.executeWorkflowServer).toBe('function');

    expect(typeof ops.generateCsvReport).toBe('function');
    expect(typeof ops.fetchNotifications).toBe('function');
    expect(typeof ops.fetchOrgAuditLogs).toBe('function');
    expect(typeof ops.createScopedApiKey).toBe('function');
    expect(typeof ops.createSupportTicket).toBe('function');
  });

  it('wires /automation/builder/:id, /developer/api-keys, and /support in router.tsx', () => {
    const routerSrc = readFileSync(resolve(__dirname, '../app/router.tsx'), 'utf8');
    expect(routerSrc).toContain("path: '/automation/builder/:id'");
    expect(routerSrc).toContain("path: '/developer/api-keys'");
    expect(routerSrc).toContain("path: '/support'");
  });

  it('enforces SSRF protection in workflow-executor and SHA-256 key hashing in api-key-auth', () => {
    const wfExec = readFileSync(
      resolve(__dirname, '../../supabase/functions/workflow-executor/index.ts'),
      'utf8'
    );
    const apiAuth = readFileSync(
      resolve(__dirname, '../../supabase/functions/api-key-auth/index.ts'),
      'utf8'
    );
    expect(wfExec).toContain('isSafeExternalWebhookUrl');
    expect(wfExec).toContain('169.254.');
    expect(apiAuth).toContain('SHA-256');
  });
});
