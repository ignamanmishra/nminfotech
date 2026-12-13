import React, { useEffect, useState } from 'react';
import { Plus, BookUser, Phone, Mail, AlertCircle } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import { ContactRecord, fetchContacts, createContact } from '@/services/saas/crmInboxService';

export const ContactsModule: React.FC = () => {
  const { user } = useAuth();
  const orgId = user?.organizationId;

  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchContacts(orgId).then((rows) => {
      if (!cancelled) {
        setContacts(rows);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [orgId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId || !fullName.trim()) return;
    setErrorMsg('');
    const res = await createContact(orgId, { fullName, phone, email });
    if (!res.success || !res.contact) {
      setErrorMsg(res.error || 'Could not save contact.');
      return;
    }
    setContacts((prev) => [res.contact!, ...prev]);
    setFullName('');
    setPhone('');
    setEmail('');
    setShowModal(false);
  };

  return (
    <PageContainer
      title="CRM Contacts Directory"
      subtitle="Unified customer and patient contact profiles across WhatsApp, social, and web"
      actions={
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Contact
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
          Loading contacts...
        </div>
      ) : contacts.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-dashed border-slate-300 text-center space-y-2">
          <BookUser className="w-9 h-9 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">No Contacts Yet</h3>
          <p className="text-xs text-slate-500">Add contacts here to manage WhatsApp outreach and CRM history.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contacts.map((c) => (
            <div key={c.id} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
              <h4 className="text-sm font-bold text-slate-900">{c.fullName}</h4>
              {c.phone && (
                <div className="text-xs text-slate-600 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#5B5BF6]" /> {c.phone}
                </div>
              )}
              {c.email && (
                <div className="text-xs text-slate-600 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#5B5BF6]" /> {c.email}
                </div>
              )}
              <div className="text-[11px] uppercase font-bold text-slate-400">Source: {c.source}</div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">Add CRM Contact</h3>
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
                Save Contact
              </button>
            </div>
          </form>
        </div>
      )}
    </PageContainer>
  );
};
