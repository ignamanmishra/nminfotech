import React, { useState, useEffect, useCallback } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/hooks/useBusiness';
import {
  Newspaper,
  Calendar,
  Building,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  fetchNewspaperAds,
  createNewspaperAd,
  deleteNewspaperAd,
  NewspaperAdRecord,
} from '@/services/api/newspaperAds';

export const NewspaperAdsModule: React.FC = () => {
  const { selectedBusinessId, isAllBusinesses, businesses } = useBusiness();
  const [ads, setAds] = useState<NewspaperAdRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [newspaperName, setNewspaperName] = useState('');
  const [edition, setEdition] = useState('');
  const [businessId, setBusinessId] = useState('');
  const [adSize, setAdSize] = useState('16cm x 25cm (Color)');
  const [publicationDate, setPublicationDate] = useState('');
  const [rate, setRate] = useState(75000);
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'pending'>('pending');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const data = await fetchNewspaperAds(selectedBusinessId);
    setAds(data);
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
    if (!newspaperName.trim() || !publicationDate) return;

    setSaving(true);
    const targetBiz = businessId || (isAllBusinesses ? businesses[0]?.id : selectedBusinessId);
    const created = await createNewspaperAd({
      newspaperName,
      edition: edition || 'Bhopal Main Edition',
      businessId: targetBiz,
      adSize,
      publicationDate,
      rate: Number(rate),
      paymentStatus,
    });

    if (created) {
      setIsModalOpen(false);
      setNewspaperName('');
      setEdition('');
      loadData();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete print ad record for "${name}"?`)) return;
    const ok = await deleteNewspaperAd(id);
    if (ok) {
      setAds((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const filteredAds = ads.filter(
    (a) => isAllBusinesses || a.businessId === selectedBusinessId
  );

  return (
    <PageContainer
      title="Newspaper Advertisements & Print Audits"
      subtitle="Print Insertion Schedule, Publication Reminders & Clipping Proof Verifications"
      actions={
        <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />
          Book Print Ad
        </Button>
      }
    >
      {/* LOADING */}
      {loading ? (
        <div className="p-12 text-center text-xs font-bold text-slate-400">
          Loading print advertisements schedule...
        </div>
      ) : filteredAds.length === 0 ? (
        /* CLEAN EMPTY STATE */
        <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-white/60">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#7065f0] flex items-center justify-center mx-auto mb-3">
            <Newspaper className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-black text-slate-800">No Print Insertions Scheduled</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Your database is fresh. Click below to book newspaper insertions, pullout ads, or front-page strip releases.
          </p>
          <Button variant="primary" size="sm" className="mt-4" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1.5" />
            Book First Print Ad
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredAds.map((ad) => (
            <Card key={ad.id} hover className="p-4 space-y-3.5 border border-[#f0f1f8]">
              <div className="flex items-center justify-between pb-2 border-b border-[#f0f1f8]">
                <div className="flex items-center gap-2">
                  <Newspaper className="w-4 h-4 text-[#7065f0]" />
                  <h3 className="font-black text-slate-900 text-sm">{ad.newspaperName}</h3>
                </div>
                <Badge variant={ad.clippingProofVerified ? 'success' : 'warning'} size="sm">
                  {ad.clippingProofVerified ? 'CLIPPING VERIFIED' : 'PROOF PENDING'}
                </Badge>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Building className="w-3.5 h-3.5 text-[#7065f0]" />
                  <span>{ad.businessName}</span>
                </div>
                <div>Edition: <strong className="text-slate-800">{ad.edition}</strong></div>
                <div>Ad Specification: <strong className="text-slate-800">{ad.adSize}</strong></div>
                <div className="font-mono text-slate-900 font-bold">
                  Rate: ₹{ad.rate.toLocaleString('en-IN')} ({ad.paymentStatus.toUpperCase()})
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[#f0f1f8]">
                <span className="text-[11px] text-slate-500 font-bold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Published: {ad.publicationDate}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1.5 h-auto"
                  onClick={() => handleDelete(ad.id, ad.newspaperName)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* BOOK AD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-slate-900 text-sm">Book Newspaper Insertion</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Newspaper Publication</label>
                <input
                  type="text"
                  required
                  value={newspaperName}
                  onChange={(e) => setNewspaperName(e.target.value)}
                  placeholder="e.g. Dainik Bhaskar, Patrika, Times of India"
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
                <label className="block text-xs font-bold text-slate-700 mb-1">Edition / Territory</label>
                <input
                  type="text"
                  value={edition}
                  onChange={(e) => setEdition(e.target.value)}
                  placeholder="e.g. Bhopal City Main + Mandideep Pullout"
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Ad Size / Placement</label>
                  <input
                    type="text"
                    value={adSize}
                    onChange={(e) => setAdSize(e.target.value)}
                    placeholder="16cm x 25cm (Color)"
                    className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Publication Date</label>
                  <input
                    type="date"
                    required
                    value={publicationDate}
                    onChange={(e) => setPublicationDate(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Ad Rate (₹)</label>
                  <input
                    type="number"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Payment Status</label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as any)}
                    className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#7065f0]"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="ghost" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={saving}>
                  {saving ? 'Booking...' : 'Book Insertion'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
};
