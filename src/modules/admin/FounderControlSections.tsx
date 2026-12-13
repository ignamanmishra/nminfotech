import React, { useState } from 'react';
import {
  Bot,
  CreditCard,
  Users,
  Cpu,
  Plug,
  LifeBuoy,
  BarChart3,
  Settings,
  RefreshCw,
  Plus,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { KpiCard } from '@/components/ui/KpiCard';
import { DataTable, ColumnDef } from '@/components/ui/DataTable';
import { Input, Select } from '@/components/ui/Input';
import { RegisteredOrganization, SuperAdminDashboardStats } from '@/services/saas/superAdminService';
import { DEFAULT_SAAS_PLANS } from '@/services/saas/plansService';
import {
  AiProviderConfig,
  OrgAiCreditRow,
  BackgroundJobRow,
  BillingCouponRow,
  FounderPaymentRow,
  FounderSupportTicketRow,
  FounderUserRow,
  FounderIntegrationSummary,
  updateAiProviderConfig,
  upsertOrgAiCredits,
  retryBackgroundJob,
  createBillingCoupon,
  updateFounderSupportTicketStatus,
} from '@/services/saas/founderControlService';

interface FounderControlSectionsProps {
  section:
    | 'users'
    | 'billing'
    | 'ai-control'
    | 'integrations'
    | 'operations'
    | 'support'
    | 'analytics'
    | 'system';
  organizations: RegisteredOrganization[];
  stats: SuperAdminDashboardStats;
  aiProviders: AiProviderConfig[];
  orgCredits: OrgAiCreditRow[];
  jobs: BackgroundJobRow[];
  coupons: BillingCouponRow[];
  payments: FounderPaymentRow[];
  tickets: FounderSupportTicketRow[];
  users: FounderUserRow[];
  integrationSummary: FounderIntegrationSummary;
  mfaEnrolled: boolean;
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const FounderControlSections: React.FC<FounderControlSectionsProps> = ({
  section,
  organizations,
  stats,
  aiProviders,
  orgCredits,
  jobs,
  coupons,
  payments,
  tickets,
  users,
  integrationSummary,
  mfaEnrolled,
  onRefresh,
  onToast,
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'PERCENT' | 'FLAT'>('PERCENT');
  const [couponVal, setCouponVal] = useState('15');
  const [selectedCreditOrg, setSelectedCreditOrg] = useState(organizations[0]?.id || '');
  const [creditAlloc, setCreditAlloc] = useState('10000');
  const [spendLimit, setSpendLimit] = useState('15000');

  if (section === 'users') {
    const userCols: ColumnDef<FounderUserRow>[] = [
      {
        key: 'name',
        header: 'User',
        render: (r) => (
          <div>
            <div className="font-bold text-[#0F172A]">{r.fullName}</div>
            <div className="text-[12px] text-[#5B647A]">{r.email}</div>
          </div>
        ),
      },
      {
        key: 'role',
        header: 'Role',
        render: (r) => <Badge variant="primary">{r.role}</Badge>,
      },
      {
        key: 'org',
        header: 'Organization ID',
        render: (r) => <span className="font-mono text-[12px]">{r.organizationId || 'Platform'}</span>,
      },
      {
        key: 'created',
        header: 'Joined',
        render: (r) => new Date(r.createdAt).toLocaleDateString('en-IN'),
      },
    ];
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard title="Indexed Profiles" value={users.length} accent="blue" icon={<Users className="w-4 h-4" />} />
          <KpiCard title="Total Platform Users" value={stats.totalUsers} accent="violet" icon={<Users className="w-4 h-4" />} />
          <KpiCard
            title="Admin Accounts"
            value={users.filter((u) => u.role === 'super_admin' || u.role === 'director').length}
            accent="green"
            icon={<Users className="w-4 h-4" />}
          />
        </div>
        <DataTable
          columns={userCols}
          data={users}
          rowKey={(r) => r.id}
          emptyTitle="No User Profiles Synced Yet"
          emptyDescription="Users appear here as organizations invite members or register via Supabase Auth."
        />
      </div>
    );
  }

  if (section === 'billing') {
    const payCols: ColumnDef<FounderPaymentRow>[] = [
      { key: 'gateway', header: 'Gateway', render: (r) => <Badge variant="info">{r.gateway}</Badge> },
      { key: 'org', header: 'Organization', render: (r) => <span className="font-mono text-[12px]">{r.organizationId}</span> },
      { key: 'amount', header: 'Amount', render: (r) => <strong>₹{r.amount.toLocaleString('en-IN')}</strong> },
      {
        key: 'status',
        header: 'Status',
        render: (r) => <Badge variant={r.status === 'SUCCESS' ? 'success' : 'danger'}>{r.status}</Badge>,
      },
      { key: 'date', header: 'Date', render: (r) => new Date(r.createdAt).toLocaleDateString('en-IN') },
    ];

    const handleCreateCoupon = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!couponCode.trim()) return;
      const ok = await createBillingCoupon(couponCode, couponType, Number(couponVal || 0));
      if (ok) {
        setCouponCode('');
        onToast('Billing coupon created');
        await onRefresh();
      }
    };

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <KpiCard title="Monthly Recurring (MRR)" value={`₹${stats.totalMrr.toLocaleString('en-IN')}`} accent="violet" icon={<CreditCard className="w-4 h-4" />} />
          <KpiCard title="Annual Run Rate (ARR)" value={`₹${(stats.totalMrr * 12).toLocaleString('en-IN')}`} accent="blue" icon={<BarChart3 className="w-4 h-4" />} />
          <KpiCard title="Active Subscriptions" value={stats.activeSubscriptions} accent="green" icon={<CheckCircle2 className="w-4 h-4" />} />
          <KpiCard
            title="Failed Payments"
            value={payments.filter((p) => p.status === 'FAILED').length}
            accent="orange"
            icon={<AlertTriangle className="w-4 h-4" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5 space-y-4">
            <h3 className="text-[16px] font-bold text-[#0F172A]">Create Discount Coupon</h3>
            <form onSubmit={handleCreateCoupon} className="space-y-3">
              <Input label="Coupon Code" required value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="LAUNCH25" />
              <div className="grid grid-cols-2 gap-3">
                <Select label="Discount Type" value={couponType} onChange={(e) => setCouponType(e.target.value as 'PERCENT' | 'FLAT')}>
                  <option value="PERCENT">Percentage (%)</option>
                  <option value="FLAT">Flat (INR)</option>
                </Select>
                <Input label="Value" type="number" required value={couponVal} onChange={(e) => setCouponVal(e.target.value)} />
              </div>
              <Button type="submit" className="w-full"><Plus className="w-4 h-4" /> Create Coupon</Button>
            </form>
            <div className="space-y-2 pt-2">
              {coupons.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] text-[13px]">
                  <span className="font-mono font-bold text-[#0F172A]">{c.code}</span>
                  <Badge variant={c.isActive ? 'success' : 'default'}>
                    {c.discountType === 'PERCENT' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-7 space-y-4">
            <h3 className="text-[16px] font-bold text-[#0F172A]">SaaS Plan Catalog</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEFAULT_SAAS_PLANS.map((plan) => (
                <div key={plan.code} className="p-4 rounded-xl border border-[#E6E8F0] bg-[#F6F7FB]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F172A]">{plan.name}</span>
                    <Badge variant="primary">{plan.code}</Badge>
                  </div>
                  <div className="text-[20px] font-bold text-[#5B5BF6] mt-1">
                    ₹{plan.priceMonthly.toLocaleString('en-IN')}/mo
                  </div>
                  <div className="text-[12px] text-[#5B647A] mt-1">
                    {plan.entitlements.maxUsers} users • {plan.entitlements.maxAiCredits.toLocaleString('en-IN')} AI credits
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <DataTable
          columns={payCols}
          data={payments}
          rowKey={(r) => r.id}
          emptyTitle="No Recorded Payments Yet"
          emptyDescription="Razorpay and offline subscription payments will appear here."
        />
      </div>
    );
  }

  if (section === 'ai-control') {
    const handleSaveCredits = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedCreditOrg) return;
      const ok = await upsertOrgAiCredits(selectedCreditOrg, Number(creditAlloc || 0), Number(spendLimit || 0));
      if (ok) {
        onToast('Organization AI credit limit updated');
        await onRefresh();
      }
    };

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {aiProviders.map((prov) => (
            <Card key={prov.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-[16px] text-[#0F172A]">
                  <Bot className="w-4 h-4 text-[#5B5BF6]" />
                  <span>{prov.displayName}</span>
                </div>
                <Badge variant={prov.isEnabled ? 'success' : 'default'}>
                  {prov.isEnabled ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>
              <div className="text-[13px] text-[#5B647A] space-y-1">
                <div>Model: <strong className="text-[#0F172A]">{prov.defaultModel}</strong></div>
                <div>Priority: <strong>#{prov.routingPriority}</strong></div>
                <div>Monthly Cap: <strong>₹{prov.maxMonthlySpendInr.toLocaleString('en-IN')}</strong></div>
                <div>Secret Status: <strong>{prov.keyConfigured ? `Configured (${prov.keyHint || 'Masked'})` : 'Awaiting Edge Secret'}</strong></div>
              </div>
              <Button
                size="sm"
                variant={prov.isEnabled ? 'outline' : 'primary'}
                onClick={async () => {
                  await updateAiProviderConfig(prov.id, { isEnabled: !prov.isEnabled });
                  onToast(`${prov.displayName} ${prov.isEnabled ? 'disabled' : 'enabled'}`);
                  await onRefresh();
                }}
              >
                {prov.isEnabled ? 'Disable Provider' : 'Enable Provider'}
              </Button>
            </Card>
          ))}
        </div>

        <Card className="space-y-4">
          <h3 className="text-[16px] font-bold text-[#0F172A]">Organization AI Credit &amp; Spend Limits</h3>
          <form onSubmit={handleSaveCredits} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <Select label="Organization" value={selectedCreditOrg} onChange={(e) => setSelectedCreditOrg(e.target.value)}>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>{org.name}</option>
              ))}
            </Select>
            <Input label="Allocated Credits" type="number" value={creditAlloc} onChange={(e) => setCreditAlloc(e.target.value)} />
            <Input label="Monthly Cap (INR)" type="number" value={spendLimit} onChange={(e) => setSpendLimit(e.target.value)} />
            <Button type="submit">Save AI Quota</Button>
          </form>

          {orgCredits.length > 0 && (
            <div className="space-y-2 pt-2">
              {orgCredits.map((c) => {
                const orgName = organizations.find((o) => o.id === c.organizationId)?.name || c.organizationId;
                return (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] text-[13px]">
                    <span className="font-bold text-[#0F172A]">{orgName}</span>
                    <span className="text-[#5B647A]">
                      Credits: <strong>{c.usedCredits.toLocaleString('en-IN')}</strong> / {c.allocatedCredits.toLocaleString('en-IN')} • Spend: ₹{c.currentSpendInr.toLocaleString('en-IN')} / ₹{c.monthlySpendLimitInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    );
  }

  if (section === 'integrations') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Connected Accounts" value={integrationSummary.totalConnectedAccounts} accent="blue" icon={<Plug className="w-4 h-4" />} />
        <KpiCard title="Healthy Connections" value={integrationSummary.activeConnectedAccounts} accent="green" icon={<CheckCircle2 className="w-4 h-4" />} />
        <KpiCard title="Needs Reauth / Error" value={integrationSummary.errorConnectedAccounts} accent="orange" icon={<AlertTriangle className="w-4 h-4" />} />
        <KpiCard title="Active Webhooks" value={`${integrationSummary.activeWebhooks} / ${integrationSummary.totalWebhooks}`} accent="violet" icon={<Plug className="w-4 h-4" />} />
      </div>
    );
  }

  if (section === 'operations') {
    const jobCols: ColumnDef<BackgroundJobRow>[] = [
      { key: 'type', header: 'Job Type', render: (r) => <span className="font-bold">{r.jobType}</span> },
      {
        key: 'status',
        header: 'Status',
        render: (r) => (
          <Badge variant={r.status === 'COMPLETED' ? 'success' : r.status === 'FAILED' ? 'danger' : 'warning'}>
            {r.status}
          </Badge>
        ),
      },
      { key: 'attempts', header: 'Attempts', render: (r) => `${r.attempts} / ${r.maxAttempts}` },
      { key: 'error', header: 'Last Error', render: (r) => <span className="text-[12px] text-[#5B647A]">{r.lastError || '—'}</span> },
      {
        key: 'action',
        header: 'Action',
        align: 'right',
        render: (r) =>
          r.status === 'FAILED' ? (
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await retryBackgroundJob(r.id, r.attempts);
                onToast('Job re-queued for execution');
                await onRefresh();
              }}
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </Button>
          ) : (
            '—'
          ),
      },
    ];

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard title="Queued / Running" value={jobs.filter((j) => j.status === 'QUEUED' || j.status === 'RUNNING').length} accent="blue" icon={<Cpu className="w-4 h-4" />} />
          <KpiCard title="Completed Jobs" value={jobs.filter((j) => j.status === 'COMPLETED').length} accent="green" icon={<CheckCircle2 className="w-4 h-4" />} />
          <KpiCard title="Failed Jobs" value={jobs.filter((j) => j.status === 'FAILED').length} accent="orange" icon={<AlertTriangle className="w-4 h-4" />} />
        </div>
        <DataTable
          columns={jobCols}
          data={jobs}
          rowKey={(r) => r.id}
          emptyTitle="No Background Jobs Recorded"
          emptyDescription="Workflow executions, report exports, and webhook retries will appear here."
        />
      </div>
    );
  }

  if (section === 'support') {
    const ticketCols: ColumnDef<FounderSupportTicketRow>[] = [
      { key: 'subject', header: 'Subject', render: (r) => <span className="font-bold">{r.subject}</span> },
      { key: 'priority', header: 'Priority', render: (r) => <Badge variant="warning">{r.priority}</Badge> },
      {
        key: 'status',
        header: 'Status',
        render: (r) => (
          <select
            value={r.status}
            onChange={async (e) => {
              await updateFounderSupportTicketStatus(r.id, e.target.value);
              onToast('Support ticket status updated');
              await onRefresh();
            }}
            className="px-2.5 py-1 rounded-lg border border-[#E6E8F0] bg-white text-[12px] font-bold"
          >
            <option value="OPEN">OPEN</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="RESOLVED">RESOLVED</option>
          </select>
        ),
      },
      { key: 'created', header: 'Created', render: (r) => new Date(r.createdAt).toLocaleDateString('en-IN') },
    ];
    return (
      <div className="space-y-4">
        <KpiCard title="Open Customer Tickets" value={tickets.filter((t) => t.status !== 'RESOLVED').length} accent="pink" icon={<LifeBuoy className="w-4 h-4" />} />
        <DataTable
          columns={ticketCols}
          data={tickets}
          rowKey={(r) => r.id}
          emptyTitle="No Support Tickets"
          emptyDescription="Customer support escalations and tickets will appear here."
        />
      </div>
    );
  }

  if (section === 'analytics') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Monthly Recurring Revenue" value={`₹${stats.totalMrr.toLocaleString('en-IN')}`} accent="violet" icon={<BarChart3 className="w-4 h-4" />} />
        <KpiCard title="Projected ARR" value={`₹${(stats.totalMrr * 12).toLocaleString('en-IN')}`} accent="blue" icon={<BarChart3 className="w-4 h-4" />} />
        <KpiCard title="Active Tenants" value={`${stats.activeSubscriptions} / ${stats.totalOrganizations}`} accent="green" icon={<CheckCircle2 className="w-4 h-4" />} />
        <KpiCard title="Total Workspaces" value={stats.totalWorkspaces} accent="cyan" icon={<Settings className="w-4 h-4" />} />
      </div>
    );
  }

  return (
    <Card className="space-y-4">
      <h3 className="text-[16px] font-bold text-[#0F172A]">Founder Security &amp; Platform Status</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13px]">
        <div className="p-4 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0]">
          <div className="text-[#5B647A]">MFA / 2FA Status</div>
          <div className="font-bold text-[#0F172A] mt-1">{mfaEnrolled ? 'Enrolled (Verified)' : 'Not Enrolled'}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0]">
          <div className="text-[#5B647A]">System Health</div>
          <div className="font-bold text-[#13B981] mt-1">{stats.systemStatus}</div>
        </div>
        <div className="p-4 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0]">
          <div className="text-[#5B647A]">Architecture</div>
          <div className="font-bold text-[#0F172A] mt-1">RIAVRA Cloud • Supabase RLS</div>
        </div>
      </div>
    </Card>
  );
};
