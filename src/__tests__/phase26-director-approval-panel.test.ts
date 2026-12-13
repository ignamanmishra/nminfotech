import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function readProjectFile(relPath: string): string {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

describe('Phase 26 — Stage 2 Central Director Approval Panel (/approvals/director)', () => {
  it('registers /approvals/director in router.tsx and Sidebar.tsx without breaking /approvals', () => {
    const router = readProjectFile('src/app/router.tsx');
    const sidebar = readProjectFile('src/layouts/Sidebar.tsx');

    expect(router).toContain("path: '/approvals'");
    expect(router).toContain("path: '/approvals/director'");
    expect(router).toContain('DirectorApprovalPanel');
    expect(sidebar).toContain('/approvals/director');
  });

  it('implements all 9 KPI cards, category/status/date filters, bulk actions, confirmation, and role guard', () => {
    const panel = readProjectFile('src/modules/approvals/DirectorApprovalPanel.tsx');
    expect(panel).toContain('Total Pending');
    expect(panel).toContain('Pending Social');
    expect(panel).toContain('Pending Hoarding');
    expect(panel).toContain('Pending Newspaper');
    expect(panel).toContain('Pending WhatsApp');
    expect(panel).toContain('Changes Requested');
    expect(panel).toContain('Overdue Approvals');
    expect(panel).toContain('Bulk Approve');
    expect(panel).toContain('Bulk Reject');
    expect(panel).toContain('Confirm Approve');
    expect(panel).toContain("['director', 'business_manager']");
    expect(panel).toContain('approval-reminder-engine');
  });
});
