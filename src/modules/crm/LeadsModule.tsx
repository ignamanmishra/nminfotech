import React, { useEffect, useState } from 'react';
import { Plus, Users, Phone, Mail, AlertCircle } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import { useBusiness } from '@/contexts/BusinessContext';
import { LeadRecord, fetchLeads, createLead } from '@/services/saas/crmInboxService';

export const LeadsModule: React.FC = () => {
  const { user } = useAuth();
  const { selectedBusinessId, isAllBusinesses } = useBusiness();
  const orgId = user?.organizationId;

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [source, setSource] = useState('meta_ads');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchLeads(orgId, isAllBusinesses ? 'all' : selectedBusinessId).then((rows) => {
      if (!cancelled) {
        setLeads(rows);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [orgId, selectedBusinessId, isAllBusinesses]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId || !fullName.trim()) return;
    setErrorMsg('');
    const res = await createLead(orgId, {
      fullName,
      phone,
      email,
      source,
      businessId: isAllBusinesses ? undefined : selectedBusinessId,
    });
    if (!res.success || !res.lead) {
      setErrorMsg(res.error || 'Could not save lead.');
      return;
    }
    setLeads((prev) => [res.lead!, ...prev]);
    setFullName('');
    setPhone('');
    setEmail('');
    setShowModal(false);
  };

  return (
    <PageContainer
      title="CRM Leads Pipeline"
      subtitle="Inbound Meta Ads, WhatsApp, and camp inquiries scoped to your organization"
      actions={
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Lead
        </button>
      }
    >
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="p-8 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500">
          Loading leads...
        </div>
      ) : leads.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-dashed border-slate-300 text-center space-y-2">
          <Users className="w-9 h-9 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No Leads Recorded Yet</h3>
          <p className="text-xs text-slate-500">Add a lead manually or sync Meta Lead Ads to populate your pipeline.</p>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="py-3 px-4">Lead Name</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td className="py-3 px-4 font-bold text-slate-900">{lead.fullName}</td>
                  <td className="py-3 px-4 text-slate-600 space-y-0.5">
                    {lead.phone && (
                      <div className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" /> {lead.phone}
                      </div>
                    )}
                    {lead.email && (
                      <div className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" /> {lead.email}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 uppercase text-[11px] font-bold text-slate-500">{lead.source}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#EEF0FF] text-[#5B5BF6]">
                      {lead.stage}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Add New Lead</h3>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name *"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            >
              <option value="meta_ads">Meta Ads</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="gmb">Google Business Profile</option>
              <option value="manual">Manual / Walk-in</option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#5B5BF6] text-white text-xs font-bold cursor-pointer"
              >
                Save Lead
              </button>
            </div>
          </form>
        </div>
      )}
    </PageContainer>
  );
};
