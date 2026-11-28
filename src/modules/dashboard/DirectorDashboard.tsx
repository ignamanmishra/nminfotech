import React from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import {
  TrendingUp,
  DollarSign,
  Users,
  Target,
  Star,
  AlertTriangle,
  Flame,
  ArrowUpRight,
  Sparkles,
  RefreshCw,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

// DEMO DATA - Clearly labeled according to project safety rules
const DEMO_METRICS = {
  marketingSpend: '₹4,85,000',
  metaSpend: '₹2,60,000',
  leads: 842,
  costPerLead: '₹308.70',
  reach: '1.42M',
  impressions: '3.10M',
  whatsappCampaignsActive: 4,
  googleReviewsTotal: 1248,
  googleReviewsAverage: 4.8,
  unansweredReviews: 7,
  pendingTasks: 18,
  overdueTasks: 3,
  criticalEscalations: 1,
};

const DEMO_BUSINESS_PERFORMANCE = [
  { name: 'Women Hospital', spend: 185000, leads: 340, cpl: 544 },
  { name: 'Eye Hospital', spend: 140000, leads: 260, cpl: 538 },
  { name: 'Skin Clinic', spend: 95000, leads: 152, cpl: 625 },
  { name: 'Medibeauty', spend: 65000, leads: 90, cpl: 722 },
];

const DEMO_ACTIVE_CAMPAIGNS = [
  {
    id: 'c1',
    name: 'Maternity Care & High-Risk Pregnancy Awareness',
    business: 'SBH Women Hospital',
    type: 'Lead Generation',
    budget: '₹1,50,000',
    spend: '₹92,400',
    leads: 184,
    status: 'Active',
  },
  {
    id: 'c2',
    name: 'Blade-Free Contoura Lasik Camp Activation',
    business: 'SBH Eye Hospital',
    type: 'Camp & Leads',
    budget: '₹1,20,000',
    spend: '₹84,100',
    leads: 156,
    status: 'Active',
  },
  {
    id: 'c3',
    name: 'Acne Scar Laser & Medi-Facial Festive Package',
    business: 'SBH Skin Clinic',
    type: 'Service Promotion',
    budget: '₹80,000',
    spend: '₹51,000',
    leads: 82,
    status: 'Active',
  },
];

const DEMO_CRITICAL_ALERTS = [
  {
    id: 'a1',
    level: 'critical',
    title: 'SLA Breach: Camp Photo Proof Missing',
    description: 'Bhopal Rural Eye Camp was executed 3 days ago but verified photos have not been uploaded.',
    assignedTo: 'Dr. Coordinator',
    dueDate: 'Yesterday, 5:00 PM',
  },
  {
    id: 'a2',
    level: 'warning',
    title: 'Unanswered 1-Star Google Review',
    description: 'Review posted 18 hours ago regarding wait times at Women OPD. Draft reply requires approval.',
    assignedTo: 'Reputation Desk',
    dueDate: 'In 2 hours',
  },
];

export const DirectorDashboard: React.FC = () => {
  const { selectedBusiness, isAllBusinesses } = useBusiness();

  return (
    <PageContainer
      title={
        isAllBusinesses
          ? 'SBH Group Marketing Command'
          : `${selectedBusiness?.name} — Command Desk`
      }
      subtitle="Executive cross-business marketing intelligence, campaign tracking, and operations decision-support"
      actions={
        <div className="flex items-center gap-2">
          <Badge variant="demo" size="md">
            DEMO DATA MODE
          </Badge>
          <button
            onClick={() => alert('Demo data refreshed')}
            className="p-2 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
            title="Refresh metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      }
    >
      {/* DEMO NOTICE BANNER (Strict Rule 13 Compliance) */}
      <div className="rounded-xl border border-purple-500/30 bg-purple-950/20 p-4 backdrop-blur-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-purple-200">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-0.5">
            <span className="font-semibold block text-purple-300">
              Phase 1 Enterprise Foundation — Safe Demonstration Environment
            </span>
            <span className="text-slate-400">
              No live third-party APIs (Meta, Google, WhatsApp) or production databases are connected yet. All figures shown are mock demo structures for architectural validation.
            </span>
          </div>
        </div>
        <Badge variant="demo" size="sm" className="shrink-0 self-start sm:self-auto">
          Phase 1 Foundation
        </Badge>
      </div>

      {/* TOP KPI CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Spend */}
        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Marketing Spend</span>
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-white font-mono">
              {DEMO_METRICS.marketingSpend}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-emerald-400 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Meta Spend: {DEMO_METRICS.metaSpend}</span>
            </div>
          </div>
          <div className="mt-2 text-[10px] text-slate-500 font-mono">DEMO DATA</div>
        </Card>

        {/* Inbound Leads */}
        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Inbound Leads</span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-white font-mono">
              {DEMO_METRICS.leads}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-300">
              <Target className="w-3.5 h-3.5 text-cyan-400" />
              <span>Avg CPL: <strong className="text-white">{DEMO_METRICS.costPerLead}</strong></span>
            </div>
          </div>
          <div className="mt-2 text-[10px] text-slate-500 font-mono">DEMO DATA</div>
        </Card>

        {/* Reputation & Reviews */}
        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Google Reputation</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Star className="w-4 h-4 fill-amber-400/20" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-white font-mono">
                {DEMO_METRICS.googleReviewsAverage}
              </span>
              <span className="text-xs text-amber-400">★ ★ ★ ★ ★</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400">
              <span>{DEMO_METRICS.googleReviewsTotal} total reviews</span>
              <span className="text-rose-400 font-semibold">• {DEMO_METRICS.unansweredReviews} unanswered</span>
            </div>
          </div>
          <div className="mt-2 text-[10px] text-slate-500 font-mono">DEMO DATA</div>
        </Card>

        {/* Operational SLA & Tasks */}
        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Escalations & Tasks</span>
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-rose-400 font-mono">
              {DEMO_METRICS.criticalEscalations} Critical
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-300">
              <span className="text-rose-400 font-semibold">{DEMO_METRICS.overdueTasks} Overdue</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">{DEMO_METRICS.pendingTasks} Pending</span>
            </div>
          </div>
          <div className="mt-2 text-[10px] text-slate-500 font-mono">DEMO DATA</div>
        </Card>
      </div>

      {/* MIDDLE SECTION: PERFORMANCE CHART & ESCALATION QUEUE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <Card className="lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                Business Unit Performance Breakdown
              </h3>
              <p className="text-xs text-slate-400">Spend vs Inbound Leads across SBH hospital divisions</p>
            </div>
            <Badge variant="demo" size="sm">DEMO</Badge>
          </div>
          <div className="h-64 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMO_BUSINESS_PERFORMANCE} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="spend" fill="#06b6d4" name="Spend (₹)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="leads" fill="#3b82f6" name="Leads" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Critical Alerts & Escalation Feed */}
        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-500" />
              <h3 className="text-sm font-semibold text-white">Director Escalations</h3>
            </div>
            <Badge variant="danger" size="sm">SLA Breaches</Badge>
          </div>
          <div className="space-y-3 mt-4 flex-1">
            {DEMO_CRITICAL_ALERTS.map((alert) => (
              <div
                key={alert.id}
                className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/80 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-rose-300">
                    {alert.title}
                  </span>
                  <Badge variant={alert.level === 'critical' ? 'danger' : 'warning'} size="sm">
                    {alert.level}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  {alert.description}
                </p>
                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 font-mono">
                  <span>Assignee: {alert.assignedTo}</span>
                  <span className="text-rose-400 font-semibold">{alert.dueDate}</span>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => alert('View all task escalations (Phase 4)')}
            className="w-full mt-4 py-2 text-center text-xs font-medium text-cyan-400 hover:text-cyan-300 bg-slate-950 hover:bg-slate-800 rounded-lg border border-slate-800 transition-colors"
          >
            Open Escalation Queue →
          </button>
        </Card>
      </div>

      {/* ACTIVE CAMPAIGNS TABLE SKELETON */}
      <Card>
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-white">Active Marketing Campaigns</h3>
            <p className="text-xs text-slate-400">Current running campaigns across all divisions</p>
          </div>
          <Badge variant="demo" size="sm">DEMO DATA</Badge>
        </div>
        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800/80 text-slate-400 font-medium">
                <th className="py-3 px-4">Campaign Name</th>
                <th className="py-3 px-4">Business Unit</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Budget</th>
                <th className="py-3 px-4">Spend</th>
                <th className="py-3 px-4">Leads</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-slate-300">
              {DEMO_ACTIVE_CAMPAIGNS.map((camp) => (
                <tr key={camp.id} className="hover:bg-slate-850/50 transition-colors">
                  <td className="py-3 px-4 font-medium text-white">{camp.name}</td>
                  <td className="py-3 px-4 text-slate-400">{camp.business}</td>
                  <td className="py-3 px-4">{camp.type}</td>
                  <td className="py-3 px-4 font-mono">{camp.budget}</td>
                  <td className="py-3 px-4 font-mono text-cyan-400">{camp.spend}</td>
                  <td className="py-3 px-4 font-mono font-semibold text-white">{camp.leads}</td>
                  <td className="py-3 px-4">
                    <Badge variant="success" size="sm">{camp.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* AI DAILY BRIEF PREVIEW (GUARDRAILED SKELETON) */}
      <Card className="border-cyan-500/20 bg-linear-to-r from-slate-900 to-slate-950">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white">AI Executive Brief (Daily Snapshot)</h3>
              <Badge variant="info" size="sm">Guardrailed</Badge>
              <Badge variant="demo" size="sm">Demo Mock</Badge>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Maternity lead velocity is up 14% week-on-week for SBH Women Hospital at an optimized CPL of ₹544. Attention required on the Bhopal Rural Eye Camp: proof of execution is overdue by 72 hours. No patient health identifiers processed.
            </p>
          </div>
        </div>
      </Card>
    </PageContainer>
  );
};
