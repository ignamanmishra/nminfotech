import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Inbox, Mail, Phone, RefreshCw, Search } from 'lucide-react';
import { LeadRecord, listLeads, updateLeadStatus } from '@/services/api/leads';
import { CompanyBadge } from './CompanyBadge';

const STATUS: Record<LeadRecord['status'], string> = {
  new: 'bg-pink-100 text-pink-800',
  contacted: 'bg-sky-100 text-sky-800',
  converted: 'bg-emerald-100 text-emerald-800',
  closed: 'bg-slate-200 text-slate-700',
};
const KIND = { signup: 'Sign-up', demo: 'Demo', contact: 'Enquiry' };
const TILES = [
  { key: 'all', label: 'All leads', tone: 'from-indigo-500 to-violet-600' },
  { key: 'new', label: 'New', tone: 'from-pink-500 to-rose-600' },
  { key: 'contacted', label: 'Contacted', tone: 'from-sky-500 to-blue-600' },
  { key: 'converted', label: 'Converted', tone: 'from-emerald-500 to-teal-600' },
] as const;

export const FounderLeads: React.FC = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<(typeof TILES)[number]['key']>('all');
  const [search, setSearch] = useState('');
  const { data: leads = [], isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['public-leads'],
    queryFn: listLeads,
    refetchInterval: 30_000,
  });
  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: LeadRecord['status'] }) => updateLeadStatus(id, status),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['public-leads'] }),
  });

  const term = search.trim().toLowerCase();
  const rows = leads.filter(
    (l) =>
      (filter === 'all' || l.status === filter) &&
      (!term || [l.name, l.email, l.company, l.phone, l.message].some((v) => v?.toLowerCase().includes(term)))
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {TILES.map((tile) => (
          <button
            key={tile.key}
            type="button"
            onClick={() => setFilter(tile.key)}
            className={`text-left rounded-3xl p-5 text-white bg-gradient-to-br ${tile.tone} cursor-pointer transition-transform hover:-translate-y-0.5 ${filter === tile.key ? 'ring-4 ring-offset-2 ring-indigo-300' : ''}`}
          >
            <span className="block text-[12px] font-bold uppercase tracking-wider text-white/85">{tile.label}</span>
            <span className="block mt-1 text-3xl font-bold">
              {tile.key === 'all' ? leads.length : leads.filter((l) => l.status === tile.key).length}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <label className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, company or message"
            aria-label="Search leads"
            className="w-full h-10 pl-9 pr-3 rounded-xl border-2 border-indigo-100 bg-white text-[13px] outline-none focus:border-indigo-500"
          />
        </label>
        <button type="button" onClick={() => refetch()} className="h-10 px-4 rounded-xl bg-indigo-600 text-white text-[12px] font-bold inline-flex items-center gap-2 cursor-pointer">
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {error ? (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-[13px] text-rose-700">
          Could not load leads: {(error as Error).message}
        </div>
      ) : isLoading ? (
        <div className="rounded-2xl bg-white border border-indigo-100 p-8 text-center text-[13px] text-slate-500">Loading leads…</div>
      ) : rows.length === 0 ? (
        <div className="rounded-3xl bg-white border-2 border-dashed border-indigo-200 p-10 text-center">
          <Inbox className="w-10 h-10 mx-auto text-indigo-400" />
          <p className="mt-3 text-sm font-bold text-slate-900">No leads here yet</p>
          <p className="text-[13px] text-slate-500">Website enquiries and sign-ups appear automatically.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {rows.map((lead) => (
            <article key={lead.id} className="rounded-3xl bg-white border border-indigo-100 p-5 shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-3">
                <CompanyBadge name={lead.company || lead.name} industry={[lead.name, lead.industry].filter(Boolean).join(' · ')} />
                <span className="shrink-0 px-2.5 py-1 rounded-full bg-violet-100 text-violet-800 text-[11px] font-bold">{KIND[lead.kind]}</span>
              </div>
              <div className="flex flex-wrap gap-3 text-[12px] font-semibold">
                <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1 text-indigo-700 break-all"><Mail className="w-3.5 h-3.5" /> {lead.email}</a>
                {lead.phone && <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1 text-emerald-700"><Phone className="w-3.5 h-3.5" /> {lead.phone}</a>}
                {lead.plan_name && <span className="text-orange-700">{lead.plan_name}</span>}
              </div>
              {lead.message && <p className="rounded-2xl bg-slate-50 p-3 text-[13px] text-slate-700 whitespace-pre-wrap">{lead.message}</p>}
              <div className="flex items-center justify-between gap-3">
                <time className="text-[11px] text-slate-500" dateTime={lead.created_at}>{new Date(lead.created_at).toLocaleString('en-IN')}</time>
                <select
                  value={lead.status}
                  onChange={(e) => setStatus.mutate({ id: lead.id, status: e.target.value as LeadRecord['status'] })}
                  aria-label={`Status of ${lead.name}`}
                  className={`h-8 rounded-lg px-2 text-[12px] font-bold border-0 cursor-pointer ${STATUS[lead.status]}`}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="converted">Converted</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
      {setStatus.isError && <p role="alert" className="text-[13px] text-rose-700">Status was not saved. Please try again.</p>}
    </div>
  );
};
