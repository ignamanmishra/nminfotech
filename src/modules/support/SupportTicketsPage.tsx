import React, { useEffect, useState } from 'react';
import { LifeBuoy, Plus, AlertCircle } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import {
  SupportTicketRecord,
  fetchSupportTickets,
  createSupportTicket,
} from '@/services/saas/opsGovernanceService';

export const SupportTicketsPage: React.FC = () => {
  const { user } = useAuth();
  const orgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('billing');
  const [priority, setPriority] = useState<'low' | 'normal' | 'high'>('normal');
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchSupportTickets(orgId).then(setTickets);
  }, [orgId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    setErrorMsg('');
    const res = await createSupportTicket(orgId, { subject, category, priority, description });
    if (!res.success || !res.ticket) {
      setErrorMsg(res.error || 'Could not submit support ticket.');
      return;
    }
    setTickets((prev) => [res.ticket!, ...prev]);
    setSubject('');
    setDescription('');
  };

  return (
    <PageContainer
      title="Priority Support & Helpdesk"
      subtitle="Submit organization support tickets and track SLA resolution status"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 h-fit">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-[#5B5BF6]" /> New Support Ticket
          </h3>
          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ticket subject *"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            >
              <option value="billing">Billing & GST</option>
              <option value="integrations">OAuth / Integrations</option>
              <option value="automation">Automation Cloud</option>
              <option value="general">General Support</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'low' | 'normal' | 'high')}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold cursor-pointer"
          >
            Submit Ticket
          </button>
        </form>

        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
          {tickets.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-500">
              <LifeBuoy className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              No support tickets submitted yet.
            </div>
          ) : (
            tickets.map((t) => (
              <div key={t.id} className="p-4 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{t.subject}</div>
                  <div className="text-[11px] text-slate-400">
                    {t.category} • Priority: {t.priority} • {new Date(t.createdAt).toLocaleDateString('en-IN')}
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#EEF0FF] text-[#5B5BF6]">
                  {t.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </PageContainer>
  );
};
