import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Ban, CalendarClock, CheckCircle2, ExternalLink, IndianRupee, KeyRound, Mail, Pencil, Phone, Send, Trash2, X } from 'lucide-react';
import type { RegisteredOrganization } from '@/services/saas/superAdminService';
import { supabase } from '@/services/supabase/client';

const date = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

/** What the company is actually using, counted live from the database. */
async function companyUsage(orgId: string) {
  const count = async (table: string) => {
    const { count: total, error } = await supabase.from(table).select('id', { count: 'exact', head: true }).eq('organization_id', orgId);
    return error ? null : total ?? 0;
  };
  const [units, google, social] = await Promise.all(['workspaces', 'gmb_locations', 'connected_accounts'].map(count));
  return { units, google, social };
}

interface Props {
  org: RegisteredOrganization;
  onClose: () => void;
  onOpenDesk: () => void;
  onEditPlan: () => void;
  onExpire: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
  onResetPassword: (password: string) => Promise<void>;
  onSendReminder: () => Promise<void>;
}

export const CompanyInspector: React.FC<Props> = (props) => {
  const { org } = props;
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<'password' | 'reminder' | null>(null);
  const usage = useQuery({ queryKey: ['company-usage', org.id], queryFn: () => companyUsage(org.id), refetchInterval: 30_000 });
  const active = org.status === 'ACTIVE';

  const work = async (kind: 'password' | 'reminder', action: () => Promise<void>) => {
    setBusy(kind);
    try {
      await action();
    } finally {
      setBusy(null);
    }
  };

  const action = 'min-h-[46px] rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60';

  return (
    <div role="dialog" aria-modal="true" aria-label={org.name} className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="relative shrink-0 overflow-hidden bg-[#0B1026] text-white p-5 sm:p-7">
          <div className="absolute -top-20 -right-10 w-64 h-64 rounded-full bg-[#5B5BF6]/60 blur-[70px] pointer-events-none" />
          <div className="absolute -bottom-24 left-16 w-56 h-56 rounded-full bg-[#EC4899]/35 blur-[70px] pointer-events-none" />
          <div className="relative flex items-start gap-4">
            <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#22D3EE] to-[#8B5CF6] text-2xl font-bold flex items-center justify-center shrink-0">
              {org.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-bold leading-tight break-words">{org.name}</h3>
              <p className="text-sm text-white/70">{org.industry}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-bold">
                <span className={`rounded-full px-3 py-1 ${active ? 'bg-emerald-400 text-emerald-950' : 'bg-rose-400 text-rose-950'}`}>{org.status}</span>
                <span className="rounded-full px-3 py-1 bg-white/15">{org.planName}</span>
              </div>
            </div>
            <button type="button" onClick={props.onClose} aria-label="Close" className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
            {[
              { label: 'Business units', value: usage.data?.units, tone: 'from-[#5B5BF6] to-[#8B5CF6]' },
              { label: 'Google profiles', value: usage.data?.google, tone: 'from-emerald-500 to-teal-500' },
              { label: 'Social accounts', value: usage.data?.social, tone: 'from-pink-500 to-rose-500' },
            ].map((stat) => (
              <div key={stat.label} className={`rounded-2xl bg-gradient-to-br ${stat.tone} text-white py-4`}>
                <div className="text-3xl font-bold">{stat.value ?? '—'}</div>
                <div className="text-xs font-semibold text-white/85">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-3xl border border-slate-200 p-4 space-y-3">
              <h4 className="text-sm font-bold text-slate-900">Owner</h4>
              <p className="text-base font-bold text-slate-900">{org.ownerName}</p>
              <a href={`mailto:${org.ownerEmail}`} className="flex items-center gap-2 text-sm text-[#4A47E0] break-all">
                <Mail className="w-4 h-4 shrink-0" /> {org.ownerEmail}
              </a>
              {org.ownerPhone && (
                <a href={`tel:${org.ownerPhone}`} className="flex items-center gap-2 text-sm text-slate-600">
                  <Phone className="w-4 h-4 shrink-0" /> {org.ownerPhone}
                </a>
              )}
              <p className="text-xs text-slate-500">Member since {date(org.createdAt)}</p>
            </section>
            <section className="rounded-3xl border border-slate-200 p-4 space-y-3">
              <h4 className="text-sm font-bold text-slate-900">Billing</h4>
              <p className="flex items-center text-2xl font-bold text-emerald-700">
                <IndianRupee className="w-5 h-5" />
                {org.mrr.toLocaleString('en-IN')}
                <span className="ml-1 text-xs font-semibold text-slate-500">per month</span>
              </p>
              <p className="text-sm text-slate-600 capitalize">{org.billingCycle.toLowerCase()} billing</p>
              <p className="flex items-center gap-2 text-sm text-slate-600">
                <CalendarClock className="w-4 h-4 text-orange-500" /> Expires: {date(org.subscriptionExpiresAt)}
              </p>
              <p className="text-[11px] font-mono text-slate-400 break-all">{org.id}</p>
            </section>
          </div>

          <button type="button" onClick={props.onOpenDesk} className={`${action} w-full bg-gradient-to-r from-[#5B5BF6] via-[#8B5CF6] to-[#EC4899] text-white shadow-lg shadow-indigo-500/30`}>
            <ExternalLink className="w-4 h-4" /> Open this company’s panel
          </button>

          <div className="grid gap-2 sm:grid-cols-3">
            <button type="button" onClick={props.onEditPlan} className={`${action} bg-indigo-50 text-indigo-700`}>
              <Pencil className="w-4 h-4" /> Edit plan
            </button>
            <button type="button" disabled={busy !== null} onClick={() => void work('reminder', props.onSendReminder)} className={`${action} bg-amber-50 text-amber-800`}>
              <Send className="w-4 h-4" /> {busy === 'reminder' ? 'Sending…' : 'Renewal email'}
            </button>
            <button type="button" onClick={props.onToggleStatus} className={`${action} ${active ? 'bg-slate-100 text-slate-700' : 'bg-emerald-50 text-emerald-700'}`}>
              {active ? <Ban className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />} {active ? 'Suspend' : 'Activate'}
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void work('password', async () => {
                await props.onResetPassword(password);
                setPassword('');
              });
            }}
            className="rounded-3xl border border-slate-200 p-4"
          >
            <label htmlFor="company-password" className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#5B5BF6]" /> Set a new login password
            </label>
            <div className="mt-2 flex flex-col sm:flex-row gap-2">
              <input
                id="company-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="flex-1 px-3 border border-slate-200"
              />
              <button type="submit" disabled={busy !== null} className={`${action} px-5 bg-slate-900 text-white`}>
                {busy === 'password' ? 'Saving…' : 'Update'}
              </button>
            </div>
          </form>

          <section className="rounded-3xl border border-rose-200 bg-rose-50/60 p-4">
            <h4 className="text-sm font-bold text-rose-800">Careful</h4>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={props.onExpire} className={`${action} bg-white border border-rose-200 text-rose-700`}>
                Expire subscription
              </button>
              <button type="button" onClick={props.onDelete} className={`${action} bg-rose-600 text-white`}>
                <Trash2 className="w-4 h-4" /> Delete company
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
