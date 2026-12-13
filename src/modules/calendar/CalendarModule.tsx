import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Bell, CalendarDays, Check, ChevronLeft, ChevronRight, Clock, ExternalLink, Plus, Trash2, X } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { PageHero } from '@/components/ui/PageHero';
import { ConfirmDialog } from '@/components/ui/AccountDialogs';
import { useBusiness } from '@/contexts/BusinessContext';
import { useAuth } from '@/hooks/useAuth';
import { CalendarEntry, PLAN_KINDS, PlanKind, PlanStatus, deletePlan, fetchPlan, setPlanStatus } from '@/services/api/planItems';
import { fetchCalendarItems } from '@/services/saas/publishingService';
import { AddPlanDialog, MediaPreview, ReminderDialog } from './PlanDialogs';

/** yyyy-mm-dd in the viewer's own time zone. */
export const localDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const isOverdue = (entry: CalendarEntry, today: string) => entry.date < today && entry.status !== 'done';

const STATUS: Record<PlanStatus | 'overdue', { label: string; chip: string }> = {
  planned: { label: 'Planned', chip: 'bg-indigo-100 text-indigo-800' },
  pending_approval: { label: 'Waiting for director', chip: 'bg-amber-100 text-amber-900' },
  approved: { label: 'Approved', chip: 'bg-sky-100 text-sky-800' },
  rejected: { label: 'Rejected', chip: 'bg-rose-100 text-rose-800' },
  done: { label: 'Done', chip: 'bg-emerald-100 text-emerald-800' },
  overdue: { label: 'Date passed', chip: 'bg-red-600 text-white' },
};

/** The plan, plus posts already queued or published from the Content Studio. */
async function fetchWholePlan(orgId: string): Promise<CalendarEntry[]> {
  const [entries, jobs] = await Promise.all([fetchPlan(orgId), fetchCalendarItems(orgId)]);
  const posts = jobs.map((job): CalendarEntry => ({
    id: `publish_jobs:${job.id}`,
    kind: job.channel in PLAN_KINDS ? (job.channel as PlanKind) : 'other',
    title: job.title,
    date: job.date,
    status: job.stage === 'completed' ? 'done' : 'approved',
    details: '',
    unitId: null,
    openAt: '/publishing',
  }));
  return [...entries, ...posts];
}

export function useCalendarPlan() {
  const { user } = useAuth();
  const orgId = (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) || user?.organizationId || '';
  const plan = useQuery({
    queryKey: ['plan', orgId],
    enabled: /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(orgId),
    refetchInterval: 30_000,
    queryFn: () => fetchWholePlan(orgId),
  });
  return { orgId, plan };
}

export const CalendarModule: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { businesses } = useBusiness();
  const { orgId, plan } = useCalendarPlan();
  const queryClient = useQueryClient();
  const today = localDay(new Date());
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selected, setSelected] = useState(today);
  const [kind, setKind] = useState<PlanKind | 'all'>('all');
  const [unit, setUnit] = useState('all');
  const [view, setView] = useState<'day' | 'overdue' | 'approval'>('day');
  const [dialog, setDialog] = useState<'add' | 'reminders' | null>(null);
  const [rejecting, setRejecting] = useState<{ id: string; reason: string } | null>(null);
  const [removing, setRemoving] = useState<CalendarEntry | null>(null);
  const [problem, setProblem] = useState('');

  const canApprove = Boolean(user?.isSuperAdmin) || user?.role === 'director' || user?.role === 'super_admin';
  const entries = (plan.data ?? []).filter((e) => (kind === 'all' || e.kind === kind) && (unit === 'all' || !e.unitId || e.unitId === unit));
  const overdue = entries.filter((e) => isOverdue(e, today));
  const waiting = entries.filter((e) => e.status === 'pending_approval');
  const monthKey = localDay(month).slice(0, 7);
  const inMonth = entries.filter((e) => e.date.startsWith(monthKey));
  const shown = view === 'overdue' ? overdue : view === 'approval' ? waiting : entries.filter((e) => e.date === selected);

  const offset = month.getDay();
  const cells = Array.from({ length: Math.ceil((offset + new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()) / 7) * 7 }, (_, i) => {
    const date = new Date(month.getFullYear(), month.getMonth(), i - offset + 1);
    return { key: localDay(date), day: date.getDate(), inside: date.getMonth() === month.getMonth() };
  });

  const reload = () => queryClient.invalidateQueries({ queryKey: ['plan', orgId] });
  const change = async (action: () => Promise<unknown>) => {
    setProblem('');
    try {
      await action();
      await reload();
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Could not save the change.');
    }
  };
  const shift = (by: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1));
  const action = 'min-h-[38px] px-3.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer';
  const longDate = (value: string) => new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <PageContainer>
      <PageHero
        eyebrow="One plan for everything"
        icon={<CalendarDays className="w-7 h-7" />}
        title="Marketing Calendar"
        subtitle="What is planned on which day, what is pending, what needs approval and what was missed."
        actions={
          <>
            <button type="button" onClick={() => setDialog('reminders')} className="min-h-[44px] px-4 rounded-2xl bg-white/10 border border-white/25 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
              <Bell className="w-4 h-4" /> Reminder emails
            </button>
            <button type="button" onClick={() => setDialog('add')} disabled={!orgId} className="min-h-[44px] px-5 rounded-2xl bg-white text-[#0B1026] text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-xl">
              <Plus className="w-4 h-4" /> Add plan
            </button>
          </>
        }
      />

      {(problem || plan.error) && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 text-sm font-semibold p-4 flex items-center justify-between gap-3">
          <span>{problem || (plan.error as Error).message}</span>
          <button type="button" onClick={() => void plan.refetch()} className="underline cursor-pointer">Retry</button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'This month', value: inMonth.length, tone: 'from-[#5B5BF6] to-[#8B5CF6]', icon: CalendarDays, show: 'day' as const },
          { label: 'Done this month', value: inMonth.filter((e) => e.status === 'done').length, tone: 'from-emerald-500 to-teal-500', icon: Check, show: 'day' as const },
          { label: 'Waiting for director', value: waiting.length, tone: 'from-amber-500 to-orange-500', icon: Clock, show: 'approval' as const },
          { label: 'Date passed, pending', value: overdue.length, tone: 'from-rose-500 to-pink-600', icon: AlertTriangle, show: 'overdue' as const },
        ].map(({ label, value, tone, icon: Icon, show }) => (
          <button key={label} type="button" onClick={() => setView(show)} className={`text-left rounded-3xl bg-gradient-to-br ${tone} text-white p-4 flex items-center justify-between cursor-pointer`}>
            <span>
              <span className="block text-3xl font-bold">{value}</span>
              <span className="block text-xs font-semibold text-white/85">{label}</span>
            </span>
            <Icon className="w-8 h-8 text-white/80" />
          </button>
        ))}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {(['all', ...Object.keys(PLAN_KINDS)] as Array<PlanKind | 'all'>).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={kind === k}
            onClick={() => setKind(k)}
            className={`shrink-0 min-h-[36px] px-4 rounded-full text-sm font-bold cursor-pointer ${kind === k ? 'bg-[#0B1026] text-white' : k === 'all' ? 'bg-white border border-slate-200 text-slate-700' : PLAN_KINDS[k].chip}`}
          >
            {k === 'all' ? 'Everything' : PLAN_KINDS[k].label}
          </button>
        ))}
        {businesses.length > 0 && (
          <select aria-label="Business unit" value={unit} onChange={(e) => setUnit(e.target.value)} className="shrink-0 min-h-[36px] rounded-full border border-slate-200 bg-white text-sm font-bold px-3">
            <option value="all">All units</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        )}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_400px] items-start">
        <section className="rounded-3xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between gap-3 p-4 bg-gradient-to-r from-[#5B5BF6] via-[#8B5CF6] to-[#EC4899] text-white">
            <button type="button" aria-label="Previous month" onClick={() => shift(-1)} className="p-2 rounded-xl bg-white/15 cursor-pointer"><ChevronLeft className="w-5 h-5" /></button>
            <h2 className="text-lg font-bold">{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2>
            <button type="button" aria-label="Next month" onClick={() => shift(1)} className="p-2 rounded-xl bg-white/15 cursor-pointer"><ChevronRight className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-500 bg-indigo-50">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-2">{d}</div>
            ))}
          </div>
          {plan.isLoading ? (
            <p role="status" className="p-16 text-center text-sm font-semibold text-slate-500">Loading your plan…</p>
          ) : (
            <div className="grid grid-cols-7">
              {cells.map((cell) => {
                const list = entries.filter((e) => e.date === cell.key);
                const late = list.some((e) => isOverdue(e, today));
                const chosen = view === 'day' && cell.key === selected;
                return (
                  <button
                    key={cell.key}
                    type="button"
                    aria-label={`${longDate(cell.key)}, ${list.length} plan(s)`}
                    onClick={() => {
                      setSelected(cell.key);
                      setView('day');
                    }}
                    className={`min-h-[64px] sm:min-h-[104px] p-1.5 border-t border-r border-slate-100 text-left align-top flex flex-col gap-1 cursor-pointer ${
                      chosen ? 'bg-indigo-50 ring-2 ring-inset ring-[#5B5BF6]' : late ? 'bg-rose-50' : 'bg-white hover:bg-slate-50'
                    } ${cell.inside ? '' : 'opacity-40'}`}
                  >
                    <span className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${cell.key === today ? 'bg-[#0B1026] text-white' : 'text-slate-700'}`}>{cell.day}</span>
                    <span className="flex flex-wrap gap-1 sm:hidden">
                      {list.slice(0, 6).map((e) => (
                        <span key={e.id} className={`w-2 h-2 rounded-full ${PLAN_KINDS[e.kind].dot}`} />
                      ))}
                    </span>
                    <span className="hidden sm:flex flex-col gap-1 min-w-0 w-full">
                      {list.slice(0, 3).map((e) => (
                        <span key={e.id} className={`truncate rounded-md px-1.5 py-0.5 text-[11px] font-bold ${PLAN_KINDS[e.kind].chip}`}>
                          {e.status === 'done' ? '✓ ' : isOverdue(e, today) ? '! ' : ''}
                          {e.title}
                        </span>
                      ))}
                      {list.length > 3 && <span className="text-[11px] font-bold text-slate-500">+{list.length - 3} more</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              {view === 'overdue' ? 'Date passed, still pending' : view === 'approval' ? 'Waiting for director approval' : longDate(selected)}
            </h2>
            {view === 'day' && (
              <button type="button" onClick={() => setDialog('add')} className={`${action} bg-indigo-50 text-indigo-700`}>
                <Plus className="w-4 h-4" /> Add
              </button>
            )}
          </div>
          {shown.length === 0 && <p className="rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">Nothing here.</p>}
          {shown.map((entry) => {
            const late = isOverdue(entry, today);
            return (
              <article key={entry.id} className={`rounded-2xl border p-3.5 space-y-2.5 ${late ? 'border-rose-300 bg-rose-50/60' : 'border-slate-200'}`}>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                  <span className={`rounded-full px-2.5 py-0.5 ${PLAN_KINDS[entry.kind].chip}`}>{PLAN_KINDS[entry.kind].label}</span>
                  <span className={`rounded-full px-2.5 py-0.5 ${STATUS[entry.status].chip}`}>{STATUS[entry.status].label}</span>
                  {late && <span className={`rounded-full px-2.5 py-0.5 ${STATUS.overdue.chip}`}>{STATUS.overdue.label}</span>}
                  <span className="text-slate-500">{view === 'day' ? '' : longDate(entry.date)}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 break-words">{entry.title}</h3>
                <p className="text-xs text-slate-500">{businesses.find((b) => b.id === entry.unitId)?.name || 'Whole company'}</p>
                {entry.details && <p className="text-sm text-slate-600 whitespace-pre-wrap break-words">{entry.details}</p>}
                {entry.rejectReason && <p className="rounded-xl bg-rose-100 text-rose-800 text-xs font-semibold p-2.5">Rejected: {entry.rejectReason}</p>}
                {entry.decidedBy && <p className="text-[11px] text-slate-400">Decision by {entry.decidedBy}</p>}
                <MediaPreview entry={entry} />

                {entry.openAt ? (
                  <button type="button" onClick={() => navigate(entry.openAt!)} className={`${action} border border-slate-200 text-slate-700`}>
                    <ExternalLink className="w-4 h-4" /> Open its page
                  </button>
                ) : rejecting?.id === entry.id ? (
                  <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void change(() => setPlanStatus(entry.id, 'rejected', { reason: rejecting.reason.trim(), decidedBy: user?.fullName || 'Director' }));
                      setRejecting(null);
                    }}
                  >
                    <input autoFocus required aria-label="Reason for rejection" value={rejecting.reason} onChange={(e) => setRejecting({ id: entry.id, reason: e.target.value })} placeholder="Why is it rejected?" className="flex-1 min-w-0 px-3 rounded-xl border border-slate-200 text-sm" />
                    <button type="submit" className={`${action} bg-rose-600 text-white`}>Reject</button>
                    <button type="button" aria-label="Cancel rejection" onClick={() => setRejecting(null)} className={`${action} border border-slate-200`}><X className="w-4 h-4" /></button>
                  </form>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {entry.status === 'pending_approval' && canApprove && (
                      <>
                        <button type="button" onClick={() => void change(() => setPlanStatus(entry.id, 'approved', { decidedBy: user?.fullName || 'Director' }))} className={`${action} bg-emerald-600 text-white`}>
                          <Check className="w-4 h-4" /> Approve
                        </button>
                        <button type="button" onClick={() => setRejecting({ id: entry.id, reason: '' })} className={`${action} bg-rose-50 text-rose-700`}>
                          <X className="w-4 h-4" /> Reject
                        </button>
                      </>
                    )}
                    {(entry.status === 'planned' || entry.status === 'approved') && (
                      <button type="button" onClick={() => void change(() => setPlanStatus(entry.id, 'done'))} className={`${action} bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] text-white`}>
                        <Check className="w-4 h-4" /> Mark done
                      </button>
                    )}
                    {entry.status === 'rejected' && (
                      <button type="button" onClick={() => void change(() => setPlanStatus(entry.id, 'pending_approval'))} className={`${action} bg-amber-100 text-amber-900`}>
                        Send again
                      </button>
                    )}
                    <button type="button" aria-label={`Delete ${entry.title}`} onClick={() => setRemoving(entry)} className={`${action} border border-slate-200 text-rose-600 ml-auto`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </div>

      {dialog === 'add' && (
        <AddPlanDialog
          orgId={orgId}
          date={selected}
          unitId={unit === 'all' ? null : unit}
          units={businesses}
          onClose={() => setDialog(null)}
          onSaved={() => {
            setDialog(null);
            void reload();
          }}
        />
      )}
      {dialog === 'reminders' && <ReminderDialog orgId={orgId} onClose={() => setDialog(null)} />}
      <ConfirmDialog
        open={removing !== null}
        title="Delete this plan?"
        message={`"${removing?.title}" and its uploaded file are removed.`}
        confirmLabel="Delete"
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          const target = removing;
          setRemoving(null);
          if (target) void change(() => deletePlan(target));
        }}
      />
    </PageContainer>
  );
};
