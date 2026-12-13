import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { LeadInput, submitLead } from '@/services/api/leads';
import { INDUSTRIES } from '../content/industries';

const FIELD =
  'w-full h-11 rounded-xl border-2 border-indigo-100 bg-white px-3.5 text-[14px] text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100';

const EMPTY = { name: '', email: '', phone: '', company: '', industry: '', message: '', website: '' };

export const LeadForm: React.FC<{ kind?: Extract<LeadInput['kind'], 'contact' | 'demo'> }> = ({ kind = 'contact' }) => {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setState('sending');
    try {
      await submitLead({ kind, ...form });
      setState('sent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your request.');
      setState('idle');
    }
  };

  if (state === 'sent') {
    return (
      <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 p-8 text-center" role="status">
        <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600" />
        <h3 className="mt-4 text-xl font-bold text-slate-900">Thank you, {form.name.split(' ')[0]}!</h3>
        <p className="mt-2 text-[14px] text-slate-600">
          We have received your request. A confirmation is on its way to {form.email}. Please check your spam folder too.
        </p>
        <button
          type="button"
          onClick={() => { setForm(EMPTY); setState('idle'); }}
          className="mt-5 h-10 px-5 rounded-xl bg-emerald-600 text-white text-[13px] font-bold cursor-pointer"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl bg-white border border-indigo-100 shadow-xl shadow-indigo-500/10 p-6 sm:p-8 space-y-4">
      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-[13px] font-semibold text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-[13px] font-bold text-slate-700">
          Your name *
          <input required minLength={2} maxLength={80} value={form.name} onChange={set('name')} className={`${FIELD} mt-1`} />
        </label>
        <label className="text-[13px] font-bold text-slate-700">
          Email *
          <input required type="email" maxLength={120} value={form.email} onChange={set('email')} className={`${FIELD} mt-1`} />
        </label>
        <label className="text-[13px] font-bold text-slate-700">
          Phone / WhatsApp
          <input type="tel" maxLength={24} value={form.phone} onChange={set('phone')} className={`${FIELD} mt-1`} />
        </label>
        <label className="text-[13px] font-bold text-slate-700">
          Company
          <input maxLength={120} value={form.company} onChange={set('company')} className={`${FIELD} mt-1`} />
        </label>
      </div>
      <label className="block text-[13px] font-bold text-slate-700">
        Your business type
        <select value={form.industry} onChange={set('industry')} className={`${FIELD} mt-1`}>
          <option value="">Select…</option>
          {INDUSTRIES.map((i) => (
            <option key={i.slug} value={i.name}>{i.name}</option>
          ))}
          <option value="Other">Other</option>
        </select>
      </label>
      <label className="block text-[13px] font-bold text-slate-700">
        What do you need? {kind === 'contact' && '*'}
        <textarea
          required={kind === 'contact'}
          minLength={5}
          maxLength={2000}
          rows={4}
          value={form.message}
          onChange={set('message')}
          className={`${FIELD} mt-1 h-auto py-3`}
        />
      </label>
      {/* Honeypot, hidden from people. */}
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} name="website" className="hidden" />
      <button
        type="submit"
        disabled={state === 'sending'}
        className="w-full h-12 rounded-2xl bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-orange-500 text-white font-bold text-[15px] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
      >
        <Send className="w-4 h-4" /> {state === 'sending' ? 'Sending…' : kind === 'demo' ? 'Request a demo' : 'Send message'}
      </button>
      <p className="text-[12px] text-slate-500 text-center">
        We use these details only to reply to you. See our <a href="/privacy-policy" className="underline">privacy policy</a>.
      </p>
    </form>
  );
};
