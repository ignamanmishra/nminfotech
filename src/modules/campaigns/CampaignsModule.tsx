import React, { useState } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useBusiness } from '@/hooks/useBusiness';
import { useAuth } from '@/hooks/useAuth';
import {
  Plus,
  Search,
  Filter,
  DollarSign,
  Users,
  Target,
  Calendar,
  Building,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface CampaignItem {
  id: string;
  name: string;
  businessId: string;
  businessName: string;
  type: string;
  objective: string;
  budget: number;
  spend: number;
  leads: number;
  cpl: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'scheduled' | 'completed' | 'draft' | 'awaiting_approval';
}

const INITIAL_CAMPAIGNS: CampaignItem[] = [
  {
    id: 'camp-1',
    name: 'Maternity Care & High-Risk Pregnancy Awareness',
    businessId: 'sbh-women',
    businessName: 'SBH Women Hospital',
    type: 'Lead Generation',
    objective: 'OPD Appointments & Antenatal Packages',
    budget: 150000,
    spend: 92400,
    leads: 184,
    cpl: 502,
    startDate: '2026-11-01',
    endDate: '2026-12-15',
    status: 'active',
  },
  {
    id: 'camp-2',
    name: 'Blade-Free Contoura Lasik Mega Camp',
    businessId: 'sbh-eye',
    businessName: 'SBH Eye Hospital',
    type: 'Camp & Leads',
    objective: 'Refractive Surgery Consultations',
    budget: 120000,
    spend: 84100,
    leads: 156,
    cpl: 539,
    startDate: '2026-11-10',
    endDate: '2026-11-30',
    status: 'active',
  },
  {
    id: 'camp-3',
    name: 'Acne Scar Laser & Medi-Facial Festive Glow',
    businessId: 'sbh-skin',
    businessName: 'SBH Skin Clinic',
    type: 'Service Promotion',
    objective: 'Cosmetic Procedure Bookings',
    budget: 80000,
    spend: 51000,
    leads: 82,
    cpl: 622,
    startDate: '2026-11-05',
    endDate: '2026-12-05',
    status: 'active',
  },
  {
    id: 'camp-4',
    name: 'Aesthetic Anti-Aging & Laser Hair Reduction',
    businessId: 'sbh-medibeauty',
    businessName: 'SBH Medibeauty / Salon',
    type: 'Brand Awareness',
    objective: 'Medispa Packages & Membership',
    budget: 65000,
    spend: 42000,
    leads: 64,
    cpl: 656,
    startDate: '2026-11-15',
    endDate: '2026-12-20',
    status: 'active',
  },
  {
    id: 'camp-5',
    name: 'Pediatric Winter Health Checkup Week',
    businessId: 'sbh-women',
    businessName: 'SBH Women Hospital',
    type: 'Health Awareness',
    objective: 'Vaccination & Pediatric Screening',
    budget: 45000,
    spend: 0,
    leads: 0,
    cpl: 0,
    startDate: '2026-12-01',
    endDate: '2026-12-07',
    status: 'scheduled',
  },
];

export const CampaignsModule: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses, businesses } = useBusiness();
  const { hasPermission } = useAuth();

  const [campaigns, setCampaigns] = useState<CampaignItem[]>(INITIAL_CAMPAIGNS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newCampaign, setNewCampaign] = useState({
    name: '',
    businessId: businesses[0]?.id || 'sbh-women',
    type: 'Lead Generation',
    objective: '',
    budget: 50000,
    startDate: '',
    endDate: '',
  });

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesBusiness = isAllBusinesses || c.businessId === selectedBusinessId;
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.objective.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesBusiness && matchesSearch && matchesStatus;
  });

  const totalBudget = filteredCampaigns.reduce((acc, c) => acc + c.budget, 0);
  const totalSpend = filteredCampaigns.reduce((acc, c) => acc + c.spend, 0);
  const totalLeads = filteredCampaigns.reduce((acc, c) => acc + c.leads, 0);
  const avgCpl = totalLeads > 0 ? Math.round(totalSpend / totalLeads) : 0;

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampaign.name) return;

    const matchedBusiness = businesses.find((b) => b.id === newCampaign.businessId);

    const created: CampaignItem = {
      id: `camp-${Date.now()}`,
      name: newCampaign.name,
      businessId: newCampaign.businessId,
      businessName: matchedBusiness?.name || 'SBH Hospital',
      type: newCampaign.type,
      objective: newCampaign.objective || 'General Patient Inquiries',
      budget: Number(newCampaign.budget),
      spend: 0,
      leads: 0,
      cpl: 0,
      startDate: newCampaign.startDate || new Date().toISOString().split('T')[0],
      endDate: newCampaign.endDate || '2026-12-31',
      status: 'active',
    };

    setCampaigns([created, ...campaigns]);
    setIsModalOpen(false);
    setNewCampaign({
      name: '',
      businessId: businesses[0]?.id || 'sbh-women',
      type: 'Lead Generation',
      objective: '',
      budget: 50000,
      startDate: '',
      endDate: '',
    });
  };

  return (
    <PageContainer
      title="Marketing Campaigns Master"
      subtitle="Omnichannel Campaign Orchestration, Budget Tracking & Patient Lead Velocity"
      actions={
        hasPermission('campaigns.create') && (
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Launch New Campaign
          </Button>
        )
      }
    >
      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="gradient-purple-card rounded-2xl p-5 text-white shadow-md shadow-[#7065f0]/15 flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white/90">
              Total Budget
            </span>
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black font-mono">
              ₹{totalBudget.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-white/80 font-semibold mt-0.5">
              Across {filteredCampaigns.length} campaigns
            </div>
          </div>
        </div>

        <div className="gradient-teal-card rounded-2xl p-5 text-white shadow-md shadow-[#3bb7b8]/15 flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white/90">
              Actual Spend
            </span>
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black font-mono">
              ₹{totalSpend.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-white/80 font-semibold mt-0.5">
              {Math.round((totalSpend / (totalBudget || 1)) * 100)}% budget utilized
            </div>
          </div>
        </div>

        <div className="gradient-coral-card rounded-2xl p-5 text-white shadow-md shadow-rose-400/15 flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white/90">
              Total Inbound Leads
            </span>
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black font-mono">{totalLeads} Leads</div>
            <div className="text-[10px] text-white/80 font-semibold mt-0.5">
              Direct patient inquiries captured
            </div>
          </div>
        </div>

        <div className="gradient-mint-card rounded-2xl p-5 text-slate-900 shadow-md shadow-emerald-400/15 flex flex-col justify-between h-32">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-800">
              Average CPL
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-900/15 backdrop-blur-md flex items-center justify-center text-slate-900">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black font-mono">₹{avgCpl}</div>
            <div className="text-[10px] text-slate-700 font-bold mt-0.5">
              Cost per qualified lead
            </div>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="fluent-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search campaigns by title or clinical objective..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-[#f0f1f8] bg-[#f8fafc] text-slate-800 focus:outline-hidden focus:border-[#7065f0]"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-bold text-slate-700 bg-[#f8fafc] border border-[#f0f1f8] rounded-xl focus:outline-hidden"
          >
            <option value="all">All Campaign Statuses</option>
            <option value="active">Active Now</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* CAMPAIGNS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCampaigns.map((camp) => {
          const percentUsed = Math.min(100, Math.round((camp.spend / camp.budget) * 100));
          return (
            <Card key={camp.id} hover className="flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0]">
                    {camp.type}
                  </span>
                  <Badge variant={camp.status === 'active' ? 'success' : 'default'} size="sm">
                    {camp.status}
                  </Badge>
                </div>
                <h3 className="font-black text-slate-900 text-sm tracking-tight leading-snug">
                  {camp.name}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-[#8a92a6] font-medium">
                  <Building className="w-3.5 h-3.5" />
                  <span>{camp.businessName}</span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {camp.objective}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5 pt-2 border-t border-[#f0f1f8]">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-500">Spend: ₹{camp.spend.toLocaleString('en-IN')}</span>
                  <span className="font-mono text-[#7065f0]">{percentUsed}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#7065f0] transition-all"
                    style={{ width: `${percentUsed}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span>Budget: ₹{camp.budget.toLocaleString('en-IN')}</span>
                  <span>{camp.leads} Leads</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 text-[11px] text-slate-500 border-t border-[#f0f1f8]">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {camp.startDate} to {camp.endDate}
                </span>
                <span className="font-bold text-slate-800">
                  CPL: ₹{camp.cpl || '—'}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* CREATE CAMPAIGN MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg fluent-card p-6 bg-white rounded-3xl shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#f0f1f8] pb-3">
              <div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">
                  Launch New Marketing Campaign
                </h2>
                <p className="text-xs text-slate-500">
                  Create parent campaign container for Meta Ads, social, and offline camps.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-4 text-xs font-semibold text-slate-700">
              <div className="space-y-1">
                <label>Campaign Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Free Cataract Screening & Laser Camp"
                  value={newCampaign.name}
                  onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#7065f0] focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label>Business Operating Unit</label>
                  <select
                    value={newCampaign.businessId}
                    onChange={(e) => setNewCampaign({ ...newCampaign, businessId: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#7065f0]"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label>Campaign Type</label>
                  <select
                    value={newCampaign.type}
                    onChange={(e) => setNewCampaign({ ...newCampaign, type: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#7065f0]"
                  >
                    <option value="Lead Generation">Lead Generation</option>
                    <option value="Camp & Leads">Camp & Leads</option>
                    <option value="Brand Awareness">Brand Awareness</option>
                    <option value="Service Promotion">Service Promotion</option>
                    <option value="Health Awareness">Health Awareness</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label>Objective & Target Audience</label>
                <input
                  type="text"
                  placeholder="e.g. Drive 200 Lasik pre-consultations from South Bhopal"
                  value={newCampaign.objective}
                  onChange={(e) => setNewCampaign({ ...newCampaign, objective: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#7065f0] focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label>Planned Budget (₹)</label>
                  <input
                    type="number"
                    value={newCampaign.budget}
                    onChange={(e) => setNewCampaign({ ...newCampaign, budget: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#7065f0]"
                  />
                </div>
                <div className="space-y-1">
                  <label>Start Date</label>
                  <input
                    type="date"
                    value={newCampaign.startDate}
                    onChange={(e) => setNewCampaign({ ...newCampaign, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label>End Date</label>
                  <input
                    type="date"
                    value={newCampaign.endDate}
                    onChange={(e) => setNewCampaign({ ...newCampaign, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#f0f1f8]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save & Launch Campaign
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
