import React, { useState, useEffect } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useBusiness } from '@/hooks/useBusiness';
import { useAuth } from '@/hooks/useAuth';
import {
  fetchCampaigns,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  CampaignRecord,
} from '@/services/api/campaigns';
import {
  Plus,
  Search,
  Filter,
  DollarSign,
  Users,
  Building,
  TrendingUp,
  Trash2,
  Edit2,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export const CampaignsModule: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses, businesses } = useBusiness();
  const { hasPermission } = useAuth();

  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<CampaignRecord | null>(null);

  // Form State
  const [formCampaign, setFormCampaign] = useState({
    name: '',
    businessId: businesses[0]?.id || 'sbh-women',
    campaignType: 'Lead Generation',
    objective: '',
    plannedBudget: 50000,
    startDate: new Date().toISOString().split('T')[0],
    endDate: '2026-12-31',
    status: 'active',
  });

  // Load from Supabase
  const loadCampaigns = async () => {
    setIsLoading(true);
    const data = await fetchCampaigns(isAllBusinesses ? undefined : selectedBusinessId);
    setCampaigns(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadCampaigns();
  }, [selectedBusinessId, isAllBusinesses]);

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesBusiness = isAllBusinesses || c.businessId === selectedBusinessId;
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.objective && c.objective.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesBusiness && matchesSearch && matchesStatus;
  });

  const totalBudget = filteredCampaigns.reduce((acc, c) => acc + c.plannedBudget, 0);
  const totalSpend = filteredCampaigns.reduce((acc, c) => acc + c.actualSpend, 0);

  // Create Campaign in Supabase
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCampaign.name) return;

    const res = await createCampaign({
      name: formCampaign.name,
      businessId: formCampaign.businessId,
      campaignType: formCampaign.campaignType,
      objective: formCampaign.objective,
      plannedBudget: Number(formCampaign.plannedBudget),
      startDate: formCampaign.startDate,
      endDate: formCampaign.endDate,
      status: formCampaign.status,
    });

    if (res) {
      setCampaigns((prev) => [res, ...prev]);
      setIsCreateModalOpen(false);
      setFormCampaign({
        name: '',
        businessId: businesses[0]?.id || 'sbh-women',
        campaignType: 'Lead Generation',
        objective: '',
        plannedBudget: 50000,
        startDate: new Date().toISOString().split('T')[0],
        endDate: '2026-12-31',
        status: 'active',
      });
    }
  };

  // Edit Campaign in Supabase
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign) return;

    const success = await updateCampaign(editingCampaign.id, {
      name: editingCampaign.name,
      campaignType: editingCampaign.campaignType,
      objective: editingCampaign.objective,
      plannedBudget: Number(editingCampaign.plannedBudget),
      status: editingCampaign.status,
    });

    if (success) {
      setCampaigns((prev) =>
        prev.map((c) => (c.id === editingCampaign.id ? editingCampaign : c))
      );
      setEditingCampaign(null);
    }
  };

  // Delete Campaign from Supabase
  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this campaign from the database?')) {
      const ok = await deleteCampaign(id);
      if (ok) {
        setCampaigns((prev) => prev.filter((c) => c.id !== id));
      }
    }
  };

  return (
    <PageContainer
      title="Marketing Campaigns Hub"
      subtitle="Parent Marketing Initiatives & Budget Accountability Across Hospital Units"
      actions={
        hasPermission('campaigns.create') && (
          <Button
            variant="primary"
            size="md"
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Launch Campaign
          </Button>
        )
      }
    >
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="gradient-purple-card rounded-xl p-4 text-white shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/90">
              Total Planned Budget
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-xl font-black font-mono">
              ₹{totalBudget.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-white/80 font-semibold mt-0.5">
              Across {filteredCampaigns.length} campaigns
            </div>
          </div>
        </div>

        <div className="gradient-teal-card rounded-xl p-4 text-white shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/90">
              Actual Spend
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-xl font-black font-mono">
              ₹{totalSpend.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-white/80 font-semibold mt-0.5">
              {Math.round((totalSpend / (totalBudget || 1)) * 100)}% budget utilized
            </div>
          </div>
        </div>

        <div className="gradient-mint-card rounded-xl p-4 text-slate-900 shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">
              Active Campaigns
            </span>
            <div className="w-7 h-7 rounded-lg bg-slate-900/15 backdrop-blur-md flex items-center justify-center text-slate-900">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-xl font-black font-mono">
              {filteredCampaigns.filter((c) => c.status === 'active').length} Active
            </div>
            <div className="text-[10px] text-slate-700 font-semibold mt-0.5">
              Live in Database
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <Card className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search campaigns by name or objective..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#7065f0]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold py-2 px-3 rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:border-[#7065f0]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </Card>

      {/* Campaigns Table / Cards */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="fluent-card p-12 text-center text-slate-400 text-xs font-bold">
            Loading campaigns from Supabase database...
          </div>
        ) : filteredCampaigns.length === 0 ? (
          /* Clean Fresh Empty State */
          <div className="fluent-card p-12 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 text-[#7065f0] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black text-slate-900 tracking-tight">
              No Campaigns in Database
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Your database is fresh and clean. Click below to launch your first real marketing campaign!
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              className="mt-2"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Create First Campaign
            </Button>
          </div>
        ) : (
          filteredCampaigns.map((c) => (
            <Card key={c.id} hover className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#f0f1f8]">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-slate-900 tracking-tight">{c.name}</h3>
                    <Badge
                      variant={
                        c.status === 'active'
                          ? 'success'
                          : c.status === 'completed'
                          ? 'teal'
                          : 'warning'
                      }
                      size="sm"
                    >
                      {c.status.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400 font-semibold">
                    <span className="flex items-center gap-1 text-[#7065f0]">
                      <Building className="w-3 h-3" />
                      {c.businessName || c.businessId}
                    </span>
                    <span>•</span>
                    <span>{c.campaignType}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingCampaign(c)}
                    className="p-1.5 text-slate-400 hover:text-[#7065f0] rounded-lg hover:bg-[#eff0fe] transition-colors"
                    title="Edit Campaign"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                    title="Delete Campaign"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {c.objective && (
                <p className="text-xs text-slate-600 font-medium">{c.objective}</p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-slate-50/80 rounded-xl text-center text-xs">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Planned Budget</div>
                  <div className="font-black text-slate-900">₹{c.plannedBudget.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Actual Spend</div>
                  <div className="font-black text-[#7065f0]">₹{c.actualSpend.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Timeline</div>
                  <div className="font-bold text-slate-700">
                    {c.startDate ? `${c.startDate} to ${c.endDate}` : 'Ongoing'}
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* CREATE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900">Launch New Marketing Campaign</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs font-semibold text-slate-700">
              <div>
                <label className="block mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Free Cataract Screening & Laser Camp"
                  value={formCampaign.name}
                  onChange={(e) => setFormCampaign({ ...formCampaign, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Operating Unit</label>
                  <select
                    value={formCampaign.businessId}
                    onChange={(e) => setFormCampaign({ ...formCampaign, businessId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-1">Campaign Type</label>
                  <select
                    value={formCampaign.campaignType}
                    onChange={(e) => setFormCampaign({ ...formCampaign, campaignType: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                  >
                    <option value="Lead Generation">Lead Generation</option>
                    <option value="Camp & Leads">Camp & Leads</option>
                    <option value="Brand Awareness">Brand Awareness</option>
                    <option value="Service Promotion">Service Promotion</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1">Objective / Strategy</label>
                <input
                  type="text"
                  placeholder="e.g. Drive 150 consultations from Central District"
                  value={formCampaign.objective}
                  onChange={(e) => setFormCampaign({ ...formCampaign, objective: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Planned Budget (₹)</label>
                  <input
                    type="number"
                    value={formCampaign.plannedBudget}
                    onChange={(e) => setFormCampaign({ ...formCampaign, plannedBudget: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                  />
                </div>
                <div>
                  <label className="block mb-1">Start Date</label>
                  <input
                    type="date"
                    value={formCampaign.startDate}
                    onChange={(e) => setFormCampaign({ ...formCampaign, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Save to Database
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingCampaign && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900">Edit Campaign Details</h3>
              <button
                onClick={() => setEditingCampaign(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs font-semibold text-slate-700">
              <div>
                <label className="block mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={editingCampaign.name}
                  onChange={(e) => setEditingCampaign({ ...editingCampaign, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">Planned Budget (₹)</label>
                  <input
                    type="number"
                    value={editingCampaign.plannedBudget}
                    onChange={(e) => setEditingCampaign({ ...editingCampaign, plannedBudget: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                  />
                </div>

                <div>
                  <label className="block mb-1">Status</label>
                  <select
                    value={editingCampaign.status}
                    onChange={(e) => setEditingCampaign({ ...editingCampaign, status: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                  >
                    <option value="active">Active</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1">Objective</label>
                <input
                  type="text"
                  value={editingCampaign.objective || ''}
                  onChange={(e) => setEditingCampaign({ ...editingCampaign, objective: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingCampaign(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Update in Supabase
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
