import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Building2,
  Users,
  CreditCard,
  TrendingUp,
  Bot,
  Plug,
  Cpu,
  BarChart3,
  Plus,
  CheckCircle2,
  ShieldCheck,
  Settings,
  ArrowRight,
} from 'lucide-react';
import { KpiCard } from '@/components/ui/KpiCard';
import { Card } from '@/components/ui/Card';
import { RegisteredOrganization, SuperAdminDashboardStats } from '@/services/saas/superAdminService';
import { FounderSectionId } from '@/layouts/FounderLayout';
import {
  AiProviderConfig,
  OrgAiCreditRow,
  BackgroundJobRow,
  FounderIntegrationSummary,
} from '@/services/saas/founderControlService';

interface FounderOverviewVisualsProps {
  stats: SuperAdminDashboardStats;
  organizations: RegisteredOrganization[];
  aiProviders: AiProviderConfig[];
  orgCredits: OrgAiCreditRow[];
  jobs: BackgroundJobRow[];
  integrationSummary: FounderIntegrationSummary;
  onNavigateSection: (sec: FounderSectionId) => void;
  onOpenAddCompany: () => void;
}

const PLAN_COLORS = ['#6D4AFF', '#168BFA', '#13B981', '#F59E0B', '#E83EBC'];

export const FounderOverviewVisuals: React.FC<FounderOverviewVisualsProps> = ({
  stats,
  organizations,
  aiProviders,
  orgCredits,
  jobs,
  integrationSummary,
  onNavigateSection,
  onOpenAddCompany,
}) => {
  const growthSeries = useMemo(() => {
    const byMonth = new Map<string, { label: string; organizations: number; users: number }>();
    const sorted = [...organizations].sort(
      (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
    );
    let cumOrgs = 0;
    let cumUsers = 0;
    for (const org of sorted) {
      const d = new Date(org.createdAt || Date.now());
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      cumOrgs += 1;
      cumUsers += Math.max(1, Number(org.usersCount || 1));
      byMonth.set(key, { label, organizations: cumOrgs, users: cumUsers });
    }
    return Array.from(byMonth.values());
  }, [organizations]);

  const planDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    for (const org of organizations) {
      const name = org.planName || org.planCode || 'Starter';
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [organizations]);

  const totalUsedCredits = orgCredits.reduce((s, c) => s + c.usedCredits, 0);
  const totalAiSpend = orgCredits.reduce((s, c) => s + c.currentSpendInr, 0);

  return (
    <div className="space-y-6">
      {/* 5 Vivid Gradient KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          title="Total Organizations"
          value={stats.totalOrganizations}
          subtitle={`${organizations.filter((o) => o.status === 'PENDING_APPROVAL').length} pending approval`}
          accent="violet"
          icon={<Building2 className="w-4 h-4" />}
        />
        <KpiCard
          title="Total Users"
          value={stats.totalUsers}
          subtitle={`${stats.totalWorkspaces} workspaces`}
          accent="blue"
          icon={<Users className="w-4 h-4" />}
        />
        <KpiCard
          title="Active Subscriptions"
          value={stats.activeSubscriptions}
          subtitle="Active & trialing tenants"
          accent="green"
          icon={<CheckCircle2 className="w-4 h-4" />}
        />
        <KpiCard
          title="MRR (Monthly)"
          value={`₹${stats.totalMrr.toLocaleString('en-IN')}`}
          subtitle="Recurring monthly revenue"
          accent="orange"
          icon={<CreditCard className="w-4 h-4" />}
        />
        <KpiCard
          title="ARR (Annual)"
          value={`₹${(stats.totalMrr * 12).toLocaleString('en-IN')}`}
          subtitle="Projected annual run rate"
          accent="pink"
          icon={<TrendingUp className="w-4 h-4" />}
        />
      </div>

      {/* Platform Growth AreaChart + Plan Distribution Donut + Founder Banner & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-bold text-[#0F172A]">Platform Growth</h3>
              <p className="text-[12px] text-[#5B647A]">Cumulative organizations &amp; users</p>
            </div>
          </div>
          {growthSeries.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-[13px] text-[#5B647A]">
              No organization growth history yet.
            </div>
          ) : (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthSeries} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="riavraUsersGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#168BFA" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#168BFA" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="riavraOrgsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6D4AFF" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#6D4AFF" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E8F0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5B647A' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5B647A' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="users" stroke="#168BFA" strokeWidth={2.5} fill="url(#riavraUsersGrad)" />
                  <Area type="monotone" dataKey="organizations" stroke="#6D4AFF" strokeWidth={2.5} fill="url(#riavraOrgsGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-4 space-y-3">
          <div>
            <h3 className="text-[15px] font-bold text-[#0F172A]">Plan Distribution</h3>
            <p className="text-[12px] text-[#5B647A]">Active subscriptions by tier</p>
          </div>
          {planDistribution.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-[13px] text-[#5B647A]">
              No subscriptions recorded yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 items-center gap-2 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={planDistribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={3}
                  >
                    {planDistribution.map((_, idx) => (
                      <Cell key={`plan-cell-${idx}`} fill={PLAN_COLORS[idx % PLAN_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 text-[12px]">
                {planDistribution.map((p, idx) => (
                  <div key={p.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 truncate text-[#0F172A] font-medium">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: PLAN_COLORS[idx % PLAN_COLORS.length] }}
                      />
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span className="font-bold text-[#0F172A]">{p.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-[18px] p-5 bg-gradient-to-br from-[#070B1C] via-[#161B40] to-[#6D4AFF] text-white shadow-lg">
            <div className="text-[15px] font-bold">RIAVRA Platform Founder Console</div>
            <p className="text-[12px] text-purple-100/85 mt-1">
              Manage organizations, users, plans, AI usage, revenue, and operations in one place.
            </p>
          </div>

          <Card className="p-4 space-y-2.5">
            <div className="text-[13px] font-bold text-[#0F172A]">Quick Actions</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenAddCompany}
                className="p-2.5 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] hover:border-[#6D4AFF] text-[12px] font-bold text-[#0F172A] flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#6D4AFF]" /> Add Org
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('users')}
                className="p-2.5 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] hover:border-[#168BFA] text-[12px] font-bold text-[#0F172A] flex items-center gap-1.5 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-[#168BFA]" /> Users
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('billing')}
                className="p-2.5 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] hover:border-[#13B981] text-[12px] font-bold text-[#0F172A] flex items-center gap-1.5 cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5 text-[#13B981]" /> Billing
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('ai-control')}
                className="p-2.5 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0] hover:border-[#E83EBC] text-[12px] font-bold text-[#0F172A] flex items-center gap-1.5 cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5 text-[#E83EBC]" /> AI Control
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* AI Usage & Cost + Platform Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#0F172A]">AI Usage &amp; Provider Routing</h3>
            <button
              type="button"
              onClick={() => onNavigateSection('ai-control')}
              className="text-[12px] font-bold text-[#6D4AFF] inline-flex items-center gap-1 cursor-pointer"
            >
              View Details <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0]">
              <div className="text-[12px] text-[#5B647A]">Credits Consumed</div>
              <div className="text-[20px] font-bold text-[#0F172A] mt-1">
                {totalUsedCredits.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0]">
              <div className="text-[12px] text-[#5B647A]">Recorded AI Spend</div>
              <div className="text-[20px] font-bold text-[#0F172A] mt-1">
                ₹{totalAiSpend.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F7FB] border border-[#E6E8F0]">
              <div className="text-[12px] text-[#5B647A]">Enabled Providers</div>
              <div className="text-[20px] font-bold text-[#13B981] mt-1">
                {aiProviders.filter((p) => p.isEnabled).length} / {aiProviders.length}
              </div>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-5 space-y-2.5">
          <h3 className="text-[15px] font-bold text-[#0F172A]">Platform Health</h3>
          <div className="space-y-2 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#0F172A]">
                <ShieldCheck className="w-4 h-4 text-[#13B981]" /> System Status
              </span>
              <span className="font-bold text-[#13B981]">{stats.systemStatus}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#0F172A]">
                <Plug className="w-4 h-4 text-[#168BFA]" /> Connected Integrations
              </span>
              <span className="font-bold text-[#0F172A]">
                {integrationSummary.activeConnectedAccounts} / {integrationSummary.totalConnectedAccounts}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#0F172A]">
                <Cpu className="w-4 h-4 text-[#6D4AFF]" /> Background Jobs
              </span>
              <span className="font-bold text-[#0F172A]">
                {jobs.filter((j) => j.status === 'QUEUED' || j.status === 'RUNNING').length} active
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom 5 Shortcut Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { id: 'organizations' as FounderSectionId, label: 'Organizations', desc: 'Manage all tenants', icon: Building2, tone: 'bg-[#EEF0FF] text-[#6D4AFF]' },
          { id: 'billing' as FounderSectionId, label: 'Billing & Revenue', desc: 'Plans & invoices', icon: CreditCard, tone: 'bg-amber-50 text-[#F59E0B]' },
          { id: 'ai-control' as FounderSectionId, label: 'AI Control Center', desc: 'Models & quotas', icon: Bot, tone: 'bg-sky-50 text-[#168BFA]' },
          { id: 'operations' as FounderSectionId, label: 'Platform Operations', desc: 'Jobs & queues', icon: Settings, tone: 'bg-emerald-50 text-[#13B981]' },
          { id: 'analytics' as FounderSectionId, label: 'Analytics & Reports', desc: 'Growth & MRR', icon: BarChart3, tone: 'bg-pink-50 text-[#E83EBC]' },
        ].map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onNavigateSection(tile.id)}
              className="p-4 rounded-[18px] bg-white border border-[#E6E8F0] hover:border-[#6D4AFF] shadow-xs flex items-center gap-3 text-left transition-all cursor-pointer"
            >
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tile.tone}`}>
                <Icon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-[#0F172A] truncate">{tile.label}</div>
                <div className="text-[12px] text-[#5B647A] truncate">{tile.desc}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
