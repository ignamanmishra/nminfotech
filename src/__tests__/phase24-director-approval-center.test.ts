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
  bulkDecideCampaignRequests,
  CampaignRequestRecord,
} from '@/services/saas/directorApprovalService';

function readProjectFile(relPath: string): string {
  return readFileSync(resolve(process.cwd(), relPath), 'utf8');
}

const SAMPLE_REQ: CampaignRequestRecord = {
  id: 'req-1',
  organizationId: '11111111-1111-4111-8111-111111111111',
  department: 'social',
  platform: 'facebook',
  accountId: 'page-1',
  campaignName: 'Spring Launch',
  title: 'Launch Post',
  contentBody: 'Hello world',
  hashtags: '#launch',
  mediaUrls: [],
  thumbnailUrl: '',
  contentType: 'POST',
  proposedDate: '2026-12-10',
  proposedTime: '10:00',
  bookingDeadline: null,
  budgetInr: 0,
  actualCostInr: 0,
  creatorUserId: 'creator-1',
  creatorName: 'Marketing Exec',
  status: 'PENDING_APPROVAL',
  currentVersion: 1,
  approvalInvalidatedAt: null,
  providerPostId: null,
  providerPostUrl: null,
  metadata: {},
  createdAt: '2026-12-03T10:00:00Z',
  updatedAt: '2026-12-03T10:00:00Z',
};

describe('Phase 24 — Central Director Approval & Campaigns', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFrom.mockImplementation(() => ({
      update: () => ({
        eq: () => ({
          eq: vi.fn().mockResolvedValue({ error: null }),
        }),
      }),
      insert: vi.fn().mockResolvedValue({ error: null }),
    }));
  });

  it('enforces reason on reject/changes and blocks creator self-approval by default', async () => {
    const noReason = await decideCampaignRequest({
      organizationId: SAMPLE_REQ.organizationId,
      request: SAMPLE_REQ,
      action: 'REJECT',
      actorUserId: 'director-1',
      actorName: 'Director',
      actorRole: 'director',
      reason: '',
    });
    expect(noReason.success).toBe(false);

    const selfApprove = await decideCampaignRequest({
      organizationId: SAMPLE_REQ.organizationId,
      request: SAMPLE_REQ,
      action: 'APPROVE',
      actorUserId: 'creator-1',
      actorName: 'Creator',
      actorRole: 'director',
    });
    expect(selfApprove.success).toBe(false);

    const validApprove = await decideCampaignRequest({
      organizationId: SAMPLE_REQ.organizationId,
      request: SAMPLE_REQ,
      action: 'APPROVE',
      actorUserId: 'director-1',
      actorName: 'Director',
      actorRole: 'director',
    });
    expect(validApprove.success).toBe(true);
  });

  it('invalidates prior approval when an approved request is edited', async () => {
    const updateSpy = vi.fn().mockReturnValue({
      eq: () => ({ eq: vi.fn().mockResolvedValue({ error: null }) }),
    });
    const insertSpy = vi.fn().mockResolvedValue({ error: null });
    mockFrom.mockImplementation(() => ({
      update: updateSpy,
      insert: insertSpy,
    }));

    const approvedReq: CampaignRequestRecord = { ...SAMPLE_REQ, status: 'APPROVED' };
    const res = await editCampaignRequest(
      approvedReq.organizationId,
      approvedReq,
      { title: 'Updated Post Title' },
      'creator-1',
      'Creator'
    );

    expect(res.success).toBe(true);
    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'PENDING_APPROVAL',
        current_version: 2,
      })
    );
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'APPROVAL_INVALIDATED_ON_EDIT',
      })
    );
  });

  it('processes only eligible PENDING_APPROVAL requests during bulk decisions', async () => {
    const res = await bulkDecideCampaignRequests({
      organizationId: SAMPLE_REQ.organizationId,
      requests: [
        SAMPLE_REQ,
        { ...SAMPLE_REQ, id: 'req-2', status: 'DRAFT' },
      ],
      action: 'APPROVE',
      actorUserId: 'director-1',
      actorName: 'Director',
      actorRole: 'director',
    });

    expect(res.processed).toBe(1);
    expect(res.skipped).toBe(1);
  });

  it('wires all 15 Director Approval submenus, fixes SupportTicketsPage desk org, and adds RLS SQL', () => {
    const router = readProjectFile('src/app/router.tsx');
    const sidebar = readProjectFile('src/layouts/Sidebar.tsx');
    const support = readProjectFile('src/modules/support/SupportTicketsPage.tsx');
    const sql = readProjectFile('supabase/migrations/20261203_phase24_director_approval_center.sql');

    const routes = [
      '/director-approvals/dashboard',
      '/director-approvals/inbox',
      '/director-approvals/pending',
      '/director-approvals/approved',
      '/director-approvals/rejected',
      '/director-approvals/scheduled',
      '/director-approvals/calendar',
      '/director-approvals/outdoor',
      '/director-approvals/newspaper',
      '/director-approvals/whatsapp',
      '/director-approvals/execution',
      '/director-approvals/renewals',
      '/director-approvals/escalations',
      '/director-approvals/reports',
      '/director-approvals/settings',
    ];
    for (const r of routes) {
      expect(router).toContain(r);
      expect(sidebar).toContain(r);
    }

    expect(support).toContain('nm_active_desk_org_id');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.campaign_requests');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS public.notification_settings');
    expect(sql).toContain('ENABLE ROW LEVEL SECURITY');
    expect(sql).not.toMatch(/\bDROP\s+TABLE\b/i);
  });
});
