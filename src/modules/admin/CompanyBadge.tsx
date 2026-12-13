import React, { useState } from 'react';
import { DatabaseZap } from 'lucide-react';
import {
  discardLocalOrganization,
  getUnsyncedOrganizations,
  saveOrganizationToDatabase,
  RegisteredOrganization,
} from '@/services/saas/superAdminService';

const PALETTES = [
  'from-indigo-500 to-violet-600',
  'from-pink-500 to-rose-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-sky-500 to-blue-600',
  'from-fuchsia-500 to-purple-700',
];

const paletteFor = (name: string) => PALETTES[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % PALETTES.length];

/** Company name with a colour of its own, so rows are easy to tell apart. */
export const CompanyBadge: React.FC<{ name: string; industry: string }> = ({ name, industry }) => {
  const palette = paletteFor(name);
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <div className="flex items-center gap-3">
      <span className={`w-10 h-10 shrink-0 rounded-2xl bg-gradient-to-br ${palette} text-white text-[13px] font-bold flex items-center justify-center shadow-md`}>
        {initials}
      </span>
      <span className="min-w-0">
        <span className={`block text-[15px] font-extrabold bg-gradient-to-r ${palette} bg-clip-text text-transparent`} style={{ fontFamily: 'Sora, Geist, sans-serif' }}>
          {name}
        </span>
        <span className="block text-[11px] font-semibold text-slate-500 mt-0.5">{industry}</span>
      </span>
    </div>
  );
};

export const UnsyncedCompanies: React.FC<{ onChanged: (message: string) => void }> = ({ onChanged }) => {
  const [busy, setBusy] = useState('');
  const companies = getUnsyncedOrganizations();
  if (companies.length === 0) return null;

  const save = async (org: RegisteredOrganization) => {
    setBusy(org.id);
    const result = await saveOrganizationToDatabase(org);
    setBusy('');
    onChanged(result.success ? `${org.name} saved to the database.` : `Could not save ${org.name}: ${result.error}`);
  };

  return (
    <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 p-5 space-y-3">
      <div className="flex items-start gap-3">
        <DatabaseZap className="w-6 h-6 text-amber-600 shrink-0" />
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            {companies.length} {companies.length === 1 ? 'company is' : 'companies are'} saved only in this browser
          </h3>
          <p className="text-xs text-slate-600">They are not in the database, so they are not counted and their owners cannot sign in.</p>
        </div>
      </div>
      {companies.map((org) => (
        <div key={org.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-amber-200 p-3">
          <CompanyBadge name={org.name} industry={`${org.ownerEmail} · ${org.planName}`} />
          <div className="flex gap-2">
            <button type="button" disabled={busy === org.id} onClick={() => save(org)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[12px] font-bold cursor-pointer disabled:opacity-60">
              Save to database
            </button>
            <button type="button" onClick={() => { discardLocalOrganization(org.id); onChanged(`${org.name} removed from this browser.`); }} className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-[12px] font-bold cursor-pointer">
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
