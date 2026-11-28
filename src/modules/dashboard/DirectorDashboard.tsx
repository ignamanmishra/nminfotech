import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import { useAuth } from '@/hooks/useAuth';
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

// DEMO DATA - Strictly labeled as per enterprise requirements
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
  const navigate = useNavigate();
  const { selectedBusiness, isAllBusinesses } = useBusiness();
  const { user } = useAuth();

  return (
    <PageContainer
      title={
        isAllBusinesses
          ? 'SBH Group Marketing Command'
          : `${selectedBusiness?.name} — Command Desk`
      }
      subtitle={`Authenticated as ${user?.fullName} (${user?.title}) • Real-time Decision Support`}
      actions={
        <div className="flex items-center gap-2">
          <Badge variant="demo" size="md">
            DEMO DATA MODE
          </Badge>
          <button
            onClick={() => alert('Demo metrics refreshed with cached state.')}
            className="p-2 rounded-xl border border-[#f0f1f8] bg-white text-slate-600 hover:text-[#7065f0] hover:border-[#7065f0]/30 shadow-xs transition-colors"
            title="Refresh metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      }
    >
      {/* DEMO NOTICE BANNER (Strict Rule 13 Compliance & Tenant Isolation indicator) */}
      <div className="fluent-card p-4 border border-[#eff0fe] bg-white shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-700">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-0.5">
            <span className="font-bold block text-slate-900">
              Enterprise Command Center Active — Multi-Business Role Access Scoped
            </span>
            <span className="text-slate-500">
              Current view scoped for <strong>{user?.fullName}</strong> ({user?.role}). Accessible hospital units:{' '}
              <strong className="text-[#7065f0]">
                {user?.assignedBusinessIds.includes('all') ? 'All Operating Units' : user?.assignedBusinessIds.join(', ')}
              </strong>.
            </span>
          </div>
        </div>
        <Badge variant="teal" size="sm" className="shrink-0 self-start sm:self-auto">
          RLS Scoped
        </Badge>
      </div>

      {/* TOP METRIC CARDS WITH EXACT PASTEL GRADIENTS REQUESTED */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Purple Card: Total Marketing Spend */}
        <div className="gradient-purple-card rounded-2xl p-5 text-white shadow-md shadow-[#7065f0]/15 flex flex-col justify-between h-36">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white/90">
              Marketing Spend
            </span>
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black tracking-tight text-white font-mono">
              {DEMO_METRICS.marketingSpend}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-white/90">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Meta Spend: {DEMO_METRICS.metaSpend}</span>
            </div>
          </div>
          <div className="text-[9px] font-black uppercase tracking-widest text-white/70">
            DEMO DATA • {selectedBusiness ? selectedBusiness.name : 'All Units'}
          </div>
        </div>

        {/* Teal Card: Inbound Leads */}
        <div className="gradient-teal-card rounded-2xl p-5 text-white shadow-md shadow-[#3bb7b8]/15 flex flex-col justify-between h-36">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white/90">
              Inbound Leads
            </span>
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black tracking-tight text-white font-mono">
              {DEMO_METRICS.leads}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-white/90">
              <Target className="w-3.5 h-3.5" />
              <span>Cost Per Lead: {DEMO_METRICS.costPerLead}</span>
            </div>
          </div>
          <div className="text-[9px] font-black uppercase tracking-widest text-white/70">
            DEMO DATA • Leads Engine
          </div>
        </div>

        {/* Coral Card: Google Reputation */}
        <div className="gradient-coral-card rounded-2xl p-5 text-white shadow-md shadow-rose-400/15 flex flex-col justify-between h-36">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white/90">
              Google Reputation
            </span>
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <Star className="w-4 h-4 fill-white/40" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black tracking-tight text-white font-mono">
                {DEMO_METRICS.googleReviewsAverage}
              </span>
              <span className="text-xs font-bold text-white/90 tracking-widest">★ ★ ★ ★ ★</span>
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] font-semibold text-white/90">
              <span>{DEMO_METRICS.googleReviewsTotal} Reviews</span>
              <span>•</span>
              <span className="underline decoration-white/50">{DEMO_METRICS.unansweredReviews} Unanswered</span>
            </div>
          </div>
          <div className="text-[9px] font-black uppercase tracking-widest text-white/70">
            DEMO DATA • Verified Profiles
          </div>
        </div>

        {/* Mint Card: Escalations & SLA */}
        <div className="gradient-mint-card rounded-2xl p-5 text-slate-900 shadow-md shadow-emerald-400/15 flex flex-col justify-between h-36">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-800">
              Director Escalations
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-900/15 backdrop-blur-md flex items-center justify-center text-slate-900">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black tracking-tight text-slate-900 font-mono">
              {DEMO_METRICS.criticalEscalations} Critical
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] font-bold text-slate-800">
              <span className="text-rose-700">{DEMO_METRICS.overdueTasks} Overdue Tasks</span>
              <span>•</span>
              <span>{DEMO_METRICS.pendingTasks} Pending</span>
            </div>
          </div>
          <div className="text-[9px] font-black uppercase tracking-widest text-slate-700">
            DEMO DATA • SLA Breach Engine
          </div>
        </div>
      </div>

      {/* MIDDLE SECTION: PERFORMANCE CHART & ESCALATION QUEUE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <Card className="lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-[#f0f1f8]">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2 tracking-tight">
                <TrendingUp className="w-4 h-4 text-[#7065f0]" />
                Business Unit Performance Breakdown
              </h3>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
                Marketing Spend vs Patient Inbound Leads across Divisions
              </p>
            </div>
            <Badge variant="primary" size="sm">DEMO</Badge>
          </div>
          <div className="h-68 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMO_BUSINESS_PERFORMANCE} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#8a92a6" fontSize={11} fontWeight={600} />
                <YAxis stroke="#8a92a6" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#f0f1f8',
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px -4px rgba(17, 38, 146, 0.08)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="spend" fill="#7065f0" name="Spend (₹)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="leads" fill="#3bb7b8" name="Leads" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Critical Alerts & Escalation Feed */}
        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-[#f0f1f8]">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-500" />
              <h3 className="text-sm font-black text-slate-900 tracking-tight">Escalation Queue</h3>
            </div>
            <Badge variant="danger" size="sm">SLA Breaches</Badge>
          </div>
          <div className="space-y-3 mt-4 flex-1">
            {DEMO_CRITICAL_ALERTS.map((alert) => (
              <div
                key={alert.id}
                className="p-3.5 rounded-2xl bg-[#f8fafc] border border-[#f0f1f8] space-y-2 hover:border-[#7065f0]/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-900 leading-tight">
                    {alert.title}
                  </span>
                  <Badge variant={alert.level === 'critical' ? 'danger' : 'warning'} size="sm">
                    {alert.level}
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  {alert.description}
                </p>
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 font-mono">
                  <span>Assignee: {alert.assignedTo}</span>
                  <span className="text-rose-600 font-bold">{alert.dueDate}</span>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => navigate('/tasks')}
            className="w-full mt-4 py-2.5 text-center text-xs font-bold tracking-wide text-[#7065f0] hover:text-white bg-[#eff0fe] hover:bg-[#7065f0] rounded-xl transition-all shadow-2xs cursor-pointer"
          >
            Review All Overdue Escalations →
          </button>
        </Card>
      </div>

      {/* ACTIVE CAMPAIGNS TABLE */}
      <Card>
        <div className="flex items-center justify-between pb-4 border-b border-[#f0f1f8]">
          <div>
            <h3 className="text-sm font-black text-slate-900 tracking-tight">Active Healthcare Campaigns</h3>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
              Current running omnichannel initiatives across SBH units
            </p>
          </div>
          <Badge variant="demo" size="sm">DEMO DATA</Badge>
        </div>
        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#f0f1f8] text-[#8a92a6] font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-4">Campaign Name</th>
                <th className="py-3.5 px-4">Business Unit</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Budget</th>
                <th className="py-3.5 px-4">Spend</th>
                <th className="py-3.5 px-4">Leads</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f1f8] text-slate-700">
              {DEMO_ACTIVE_CAMPAIGNS.map((camp) => (
                <tr key={camp.id} className="hover:bg-[#f8fafc] transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{camp.name}</td>
                  <td className="py-3.5 px-4 text-[#8a92a6] font-medium">{camp.business}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 font-semibold text-slate-700">
                      {camp.type}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-medium">{camp.budget}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-[#7065f0]">{camp.spend}</td>
                  <td className="py-3.5 px-4 font-mono font-black text-slate-900">{camp.leads}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant="success" size="sm">{camp.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* AI DAILY BRIEF PREVIEW */}
      <div className="fluent-card p-6 bg-linear-to-r from-white to-[#eff0fe]/40 border border-[#eff0fe]">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-[#eff0fe] text-[#7065f0] flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900 tracking-tight">AI Executive Brief (Daily Snapshot)</h3>
              <Badge variant="teal" size="sm">Guardrailed</Badge>
              <Badge variant="demo" size="sm">Demo Mock</Badge>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Maternity lead velocity is up 14% week-on-week for SBH Women Hospital at an optimized CPL of ₹544. Attention required on the Bhopal Rural Eye Camp: proof of execution is overdue by 72 hours. No patient health identifiers processed.
            </p>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};
