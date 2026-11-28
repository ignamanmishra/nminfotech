import React, { useState, useEffect, useCallback } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import {
  MapPin,
  Building,
  CheckCircle2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  fetchHoardings,
  createHoarding,
  deleteHoarding,
  HoardingRecord,
} from '@/services/api/hoardings';

export const HoardingsModule: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses, businesses } = useBusiness();
  const [hoardings, setHoardings] = useState<HoardingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [businessId, setBusinessId] = useState('');
  const [location, setLocation] = useState('');
  const [size, setSize] = useState('30ft x 15ft (Backlit)');
  const [vendor, setVendor] = useState('');
  const [monthlyCost, setMonthlyCost] = useState(35000);
  const [renewalDate, setRenewalDate] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const data = await fetchHoardings(selectedBusinessId);
    setHoardings(data);
    setLoading(false);
  }, [selectedBusinessId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (businesses.length > 0 && !businessId) {
      setBusinessId(businesses[0].id);
    }
  }, [businesses, businessId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) return;

    setSaving(true);
    const targetBiz = businessId || (isAllBusinesses ? businesses[0]?.id : selectedBusinessId);
    const created = await createHoarding({
      name,
      businessId: targetBiz,
      location,
      size,
      vendor: vendor || 'Independent Vendor',
      monthlyCost: Number(monthlyCost),
      renewalDate: renewalDate || new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    });

    if (created) {
      setIsModalOpen(false);
      setName('');
      setLocation('');
      setVendor('');
      loadData();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete hoarding asset "${name}"?`)) return;
    const ok = await deleteHoarding(id);
    if (ok) {
      setHoardings((prev) => prev.filter((h) => h.id !== id));
    }
  };

  const filteredHoardings = hoardings.filter(
    (h) => isAllBusinesses || h.businessId === selectedBusinessId
  );

  return (
    <PageContainer
      title="Hoardings & Outdoor Media Assets"
      subtitle="Location Tracking, Vendor SLA Contracts, Renewal Timers & Photo Proof Audits"
      actions={
        <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />
          Add Hoarding Site
        </Button>
      }
    >
      {/* LOADING */}
      {loading ? (
        <div className="p-12 text-center text-xs font-bold text-slate-400">
          Loading outdoor advertising assets...
        </div>
      ) : filteredHoardings.length === 0 ? (
        /* CLEAN EMPTY STATE */
        <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-white/60">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#7065f0] flex items-center justify-center mx-auto mb-3">
            <MapPin className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-black text-slate-800">No Hoarding Sites Registered</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Your database is fresh. Click below to add your first outdoor media asset, highway billboard, or gantry contract.
          </p>
          <Button variant="primary" size="sm" className="mt-4" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add First Hoarding Site
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredHoardings.map((h) => (
            <Card key={h.id} hover className="p-4 space-y-3.5 flex flex-col justify-between border border-[#f0f1f8]">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge
                    variant={h.status === 'expiring_soon' ? 'danger' : 'success'}
                    size="sm"
                  >
                    {h.status === 'expiring_soon' ? 'EXPIRING SOON' : 'ACTIVE SITE'}
                  </Badge>
                  <span className="text-[10px] font-mono text-slate-400">{h.size}</span>
                </div>
                <h3 className="font-black text-slate-900 text-sm tracking-tight">
                  {h.name}
                </h3>
                <div className="space-y-1 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <Building className="w-3.5 h-3.5 text-[#7065f0]" />
                    <span>{h.businessName}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{h.location}</span>
                  </div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#f8fafc] border border-[#f0f1f8] flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-sans font-bold">Monthly Rent</span>
                  <span className="font-bold text-slate-900">₹{h.monthlyCost.toLocaleString('en-IN')}</span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-slate-400 block uppercase font-sans font-bold">Renewal Date</span>
                  <span className="font-bold text-rose-600">{h.renewalDate}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#f0f1f8]">
                <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {h.vendor}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1.5 h-auto"
                    onClick={() => handleDelete(h.id, h.name)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ADD HOARDING MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-slate-900 text-sm">Add New Hoarding Site</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hoarding / Site Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Airport Road Flyover Gantry"
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Business Unit</label>
                <select
                  value={businessId}
                  onChange={(e) => setBusinessId(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                >
                  {businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Physical Location</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. VIP Road Overbridge, North Face"
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dimensions</label>
                  <input
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder="30ft x 15ft"
                    className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Vendor / Agency</label>
                  <input
                    type="text"
                    value={vendor}
                    onChange={(e) => setVendor(e.target.value)}
                    placeholder="Apex Outdoor"
                    className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Monthly Rent (₹)</label>
                  <input
                    type="number"
                    value={monthlyCost}
                    onChange={(e) => setMonthlyCost(Number(e.target.value))}
                    className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Renewal Date</label>
                  <input
                    type="date"
                    value={renewalDate}
                    onChange={(e) => setRenewalDate(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="ghost" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Register Hoarding'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
