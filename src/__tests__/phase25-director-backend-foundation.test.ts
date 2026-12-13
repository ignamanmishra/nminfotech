import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const { mockFrom } = vi.hoisted(() => ({
  mockFrom: vi.fn(),
}));

vi.mock('@/services/supabase/client', () => ({
  supabase: {
    from: mockFrom,
    functions: { invoke: vi.fn() },
  },
}));

import {
  decideCampaignRequest,
  editCampaignRequest,
  scheduleApprovedCampaign,
  CampaignRequestRecord,
} from '@/services/saas/directorApprovalService';

function readProjectFile(relPath: string): string {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

const BASE_REQ: CampaignRequestRecord = {
  id: 'req-100',
  organizationId: '11111111-1111-4111-8111-111111111111',
  department: 'social',
  platform: 'facebook',
  accountId: 'fb-1',
  campaignName: 'Summer Drive',
  title: 'Launch Banner',
  contentBody: 'Official post body',
  hashtags: '#riavra',
  mediaUrls: [],
  thumbnailUrl: '',
  contentType: 'POST',
  proposedDate: '2026-12-15',
  proposedTime: '11:00',
  bookingDeadline: null,
  budgetInr: 5000,
  actualCostInr: 0,
  creatorUserId: 'user-creator',
  creatorName: 'Content Creator',
  status: 'PENDING_APPROVAL',
  currentVersion: 1,
  approvalInvalidatedAt: null,
  providerPostId: null,
  providerPostUrl: null,
  metadata: {},
  createdAt: '2026-12-03T10:00:00Z',
  updatedAt: '2026-12-03T10:00:00Z',
};

describe('Phase 25 — Stage 1 Director Approval Backend Foundation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFrom.mockImplementation(() => ({
      update: () => ({ eq: () => ({ eq: vi.fn().mockResolvedValue({ error: null }) }) }),
      insert: vi.fn().mockResolvedValue({ error: null }),
    }));
  });

  it('blocks unauthorized role and creator self-approval', async () => {
    const unauthorized = await decideCampaignRequest({
      organizationId: BASE_REQ.organizationId,
      request: BASE_REQ,
      action: 'APPROVE',
      actorUserId: 'user-viewer',
      actorName: 'Viewer',
      actorRole: 'viewer',
    });
    expect(unauthorized.success).toBe(false);

    const selfApprove = await decideCampaignRequest({
      organizationId: BASE_REQ.organizationId,
      request: BASE_REQ,
      action: 'APPROVE',
      actorUserId: 'user-creator',
      actorName: 'Creator',
      actorRole: 'director',
    });
    expect(selfApprove.success).toBe(false);
  });

  it('blocks scheduling/execution of unapproved campaigns and allows approved campaigns', async () => {
    const insertSpy = vi.fn().mockResolvedValue({ error: null });
    mockFrom.mockImplementation(() => ({ insert: insertSpy }));

    const blocked = await scheduleApprovedCampaign(
      BASE_REQ.organizationId,
      { ...BASE_REQ, status: 'PENDING_APPROVAL' },
      '2026-12-15T11:00:00Z'
    );
    expect(blocked.success).toBe(false);
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({ execution_status: 'SKIPPED_UNAPPROVED' })
    );

    const allowed = await scheduleApprovedCampaign(
      BASE_REQ.organizationId,
      { ...BASE_REQ, status: 'APPROVED' },
      '2026-12-15T11:00:00Z'
    );
    expect(allowed.success).toBe(true);
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({ approved_version: 1, status: 'QUEUED' })
    );
  });

  it('invalidates prior approval on edit and logs append-only decision', async () => {
    const updateSpy = vi.fn().mockReturnValue({
      eq: () => ({ eq: vi.fn().mockResolvedValue({ error: null }) }),
    });
    const insertSpy = vi.fn().mockResolvedValue({ error: null });
    mockFrom.mockImplementation(() => ({ update: updateSpy, insert: insertSpy }));

    const res = await editCampaignRequest(
      BASE_REQ.organizationId,
      { ...BASE_REQ, status: 'APPROVED' },
      { contentBody: 'Modified copy after approval' },
      'user-creator',
      'Creator'
    );
    expect(res.success).toBe(true);
    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'PENDING_APPROVAL', current_version: 2 })
    );
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'APPROVAL_INVALIDATED_ON_EDIT' })
    );
  });

  it('enforces tenant isolation, RLS, and idempotency in Edge Functions and SQL', () => {
    const sql25 = readProjectFile('supabase/migrations/20261203_phase25_director_backend_completion.sql');
    expect(sql25).toContain('CREATE TABLE IF NOT EXISTS public.approval_requests');
    expect(sql25).toContain('CREATE TABLE IF NOT EXISTS public.campaign_schedules');
    expect(sql25).toContain('CREATE TABLE IF NOT EXISTS public.campaign_execution_logs');
    expect(sql25).toContain('CREATE TABLE IF NOT EXISTS public.campaign_attachments');
    expect(sql25).toContain('CREATE TABLE IF NOT EXISTS public.reminder_rules');
    expect(sql25).toContain('CREATE TABLE IF NOT EXISTS public.campaign_calendar_events');
    expect(sql25).toContain('ENABLE ROW LEVEL SECURITY');
    expect(sql25).toContain('public.is_org_member(organization_id)');
    expect(sql25).not.toMatch(/\bDROP\s+TABLE\b/i);

    const engineFn = readProjectFile('supabase/functions/director-approval-engine/index.ts');
    expect(engineFn).toContain('cross-tenant access denied');
    expect(engineFn).toContain('creators cannot approve their own submissions');
    expect(engineFn).toContain('SKIPPED_UNAPPROVED');

    const reminderFn = readProjectFile('supabase/functions/approval-reminder-engine/index.ts');
    expect(reminderFn).toContain('idempotencyKey');
    expect(reminderFn).toContain("onConflict: 'idempotency_key'");
  });
});
