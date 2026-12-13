import React, { useState, useEffect, useCallback } from 'react';
import { Mail, Plus, Send } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { KpiCard } from '@/components/ui/KpiCard';
import { DataTable, ColumnDef } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import {
  EmailCampaignRecord,
  fetchEmailCampaigns,
  createEmailCampaign,
} from '@/services/saas/riavraModulesService';

export const EmailMarketingPage: React.FC = () => {
  const { user } = useAuth();
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';

  const [campaigns, setCampaigns] = useState<EmailCampaignRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [audienceSegment, setAudienceSegment] = useState('ALL_CONTACTS');
  const [bodyHtml, setBodyHtml] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCampaigns(await fetchEmailCampaigns(effectiveOrgId));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load email campaigns.');
    } finally {
      setLoading(false);
    }
  }, [effectiveOrgId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createEmailCampaign(effectiveOrgId, {
        name: name.trim(),
        subject: subject.trim(),
        audienceSegment,
        bodyHtml: bodyHtml.trim(),
        status: 'DRAFT',
        recipientsCount: 0,
      });
      if (!res.success) {
        setError(res.error || 'Could not create email campaign.');
        return;
      }
      setName('');
      setSubject('');
      setBodyHtml('');
      setIsModalOpen(false);
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const columns: ColumnDef<EmailCampaignRecord>[] = [
    {
      key: 'name',
      header: 'Campaign',
      render: (r) => (
        <div>
          <div className="font-bold text-[#0F172A]">{r.name}</div>
          <div className="text-[12px] text-[#5B647A]">{r.subject}</div>
        </div>
      ),
    },
    { key: 'audience', header: 'Segment', render: (r) => r.audienceSegment },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.status === 'SENT' ? 'success' : 'primary'}>{r.status}</Badge>
      ),
    },
    {
      key: 'created',
      header: 'Created',
      render: (r) => new Date(r.createdAt).toLocaleDateString('en-IN'),
    },
  ];

  return (
    <PageContainer
      title="Email Marketing"
      subtitle="Create and manage tenant-scoped email broadcasts and audience segments."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Marketing', href: '/campaigns' },
        { label: 'Email Marketing' },
      ]}
      actions={
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" /> New Email Campaign
        </Button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          title="Total Email Campaigns"
          value={campaigns.length}
          accent="violet"
          icon={<Mail className="w-4 h-4" />}
          loading={loading}
        />
        <KpiCard
          title="Drafts Ready"
          value={campaigns.filter((c) => c.status === 'DRAFT').length}
          accent="orange"
          icon={<Send className="w-4 h-4" />}
          loading={loading}
        />
        <KpiCard
          title="Sent Campaigns"
          value={campaigns.filter((c) => c.status === 'SENT').length}
          accent="green"
          icon={<Mail className="w-4 h-4" />}
          loading={loading}
        />
      </div>

      <DataTable
        columns={columns}
        data={campaigns}
        rowKey={(r) => r.id}
        loading={loading}
        error={error}
        onRetry={loadData}
        emptyTitle="No Email Campaigns Yet"
        emptyDescription="Draft your first email broadcast for CRM contacts or leads."
        emptyAction={
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" /> New Email Campaign
          </Button>
        }
      />

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Email Campaign"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Campaign Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Monthly Newsletter"
          />
          <Input
            label="Email Subject"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Your monthly update from our team"
          />
          <Select
            label="Audience Segment"
            value={audienceSegment}
            onChange={(e) => setAudienceSegment(e.target.value)}
          >
            <option value="ALL_CONTACTS">All CRM Contacts</option>
            <option value="ACTIVE_LEADS">Active Leads</option>
            <option value="CUSTOMERS">Existing Customers</option>
          </Select>
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-[#0F172A]">Email Content</label>
            <textarea
              required
              rows={5}
              value={bodyHtml}
              onChange={(e) => setBodyHtml(e.target.value)}
              placeholder="Write your email body..."
              className="w-full p-3.5 rounded-xl border border-[#E6E8F0] text-[14px] text-[#0F172A] focus:outline-hidden focus:ring-2 focus:ring-[#5B5BF6]/25"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Save Draft
            </Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  );
};
