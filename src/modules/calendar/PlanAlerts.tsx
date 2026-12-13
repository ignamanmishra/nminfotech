import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CalendarDays, Clock } from 'lucide-react';
import { PLAN_KINDS } from '@/services/api/planItems';
import { isOverdue, localDay, useCalendarPlan } from './CalendarModule';

/** The director's daily view: what is planned today, what is waiting and what was missed. */
export const PlanAlerts: React.FC = () => {
  const navigate = useNavigate();
  const { plan } = useCalendarPlan();
  const today = localDay(new Date());
  const entries = plan.data ?? [];

  if (plan.isLoading) return <div className="h-28 rounded-3xl bg-slate-100 animate-pulse" />;
  if (plan.error) {
    return (
      <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 text-sm font-semibold p-4">
        The calendar could not be loaded.{' '}
        <button type="button" onClick={() => void plan.refetch()} className="underline cursor-pointer">Retry</button>
      </p>
    );
  }

  const todays = entries.filter((e) => e.date === today);

  return (
    <div className="space-y-3">
    <div className="grid gap-3 sm:grid-cols-3">
      {[
        { label: 'Planned today', value: entries.filter((e) => e.date === today).length, tone: 'from-[#5B5BF6] to-[#8B5CF6]', icon: CalendarDays },
        { label: 'Waiting for your approval', value: entries.filter((e) => e.status === 'pending_approval').length, tone: 'from-amber-500 to-orange-500', icon: Clock },
        { label: 'Date passed, still pending', value: entries.filter((e) => isOverdue(e, today)).length, tone: 'from-rose-500 to-pink-600', icon: AlertTriangle },
      ].map(({ label, value, tone, icon: Icon }) => (
        <button key={label} type="button" onClick={() => navigate('/calendar')} className={`text-left rounded-3xl bg-gradient-to-br ${tone} text-white p-5 flex items-center justify-between cursor-pointer`}>
          <span>
            <span className="block text-3xl font-bold">{value}</span>
            <span className="block text-sm font-semibold text-white/85">{label}</span>
          </span>
          <Icon className="w-9 h-9 text-white/80" />
        </button>
      ))}
    </div>
      <section className="rounded-3xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-bold text-slate-900">Going out today</h2>
        {todays.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            Nothing is planned for today. <button type="button" onClick={() => navigate('/calendar')} className="font-bold text-[#4A47E0] cursor-pointer">Add a plan</button>
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-slate-100">
            {todays.map((e) => (
              <li key={e.id} className="py-2 flex items-center gap-2 text-sm">
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${PLAN_KINDS[e.kind].chip}`}>{PLAN_KINDS[e.kind].label}</span>
                <span className="flex-1 min-w-0 truncate font-semibold text-slate-800">{e.title}</span>
                <span className="shrink-0 text-xs font-bold text-slate-500">{e.status === 'done' ? 'Done' : e.status === 'pending_approval' ? 'Waiting approval' : e.status === 'rejected' ? 'Rejected' : 'Pending'}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
