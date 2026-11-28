import React, { useState } from 'react';
import { useBusiness } from '@/contexts/BusinessContext';
import { useAuth } from '@/hooks/useAuth';
import {
  Calendar as CalendarIcon,
  Filter,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Send,
  UserCheck,
} from 'lucide-react';

interface CalendarScheduleItem {
  id: string;
  title: string;
  channel: 'youtube' | 'instagram' | 'facebook' | 'whatsapp' | 'camp' | 'print' | 'hoarding';
  businessId: string;
  businessName: string;
  date: string; // YYYY-MM-DD
  time?: string;
  assignedTo: string;
  assignedRole: string;
  stage: 'draft' | 'pending_director_approval' | 'approved' | 'completed' | 'escalated';
  proofRequired: boolean;
  notes?: string;
}

const INITIAL_SCHEDULE_ITEMS: CalendarScheduleItem[] = [
  {
    id: 'TSK-2026-001',
    title: 'YouTube Health Talk: Cataract vs Lasik by Chief Surgeon',
    channel: 'youtube',
    businessId: 'sbh-eye',
    businessName: 'Sai Baba Eye Hospital',
    date: '2026-11-29',
    time: '11:00 AM',
    assignedTo: 'Naman Mishra',
    assignedRole: 'Marketing Lead',
    stage: 'pending_director_approval',
    proofRequired: true,
    notes: 'Script drafted. Director approval needed before thumbnail & render publish.',
  },
  {
    id: 'TSK-2026-002',
    title: 'Instagram Reel: Safe Maternity & NICU Tour',
    channel: 'instagram',
    businessId: 'sbh-women',
    businessName: "Sai Baba Women's Hospital",
    date: '2026-11-29',
    time: '05:30 PM',
    assignedTo: 'Ananya Roy',
    assignedRole: 'Social Media Exec',
    stage: 'approved',
    proofRequired: true,
    notes: 'Approved by Director. Video ready for upload.',
  },
  {
    id: 'TSK-2026-003',
    title: 'Free Rural Eye Screening Camp — Sehore District',
    channel: 'camp',
    businessId: 'sbh-eye',
    businessName: 'Sai Baba Eye Hospital',
    date: '2026-11-30',
    time: '09:00 AM - 04:00 PM',
    assignedTo: 'Vikas Agarwal',
    assignedRole: 'Ground Coordinator',
    stage: 'approved',
    proofRequired: true,
    notes: '3 Doctors, 2 Optometrists, Bus transport confirmed.',
  },
  {
    id: 'TSK-2026-004',
    title: 'Meta Ads: Contoura Vision Winter Promotion Launch',
    channel: 'facebook',
    businessId: 'sbh-eye',
    businessName: 'Sai Baba Eye Hospital',
    date: '2026-11-30',
    time: '08:00 AM',
    assignedTo: 'Naman Mishra',
    assignedRole: 'Media Buyer',
    stage: 'approved',
    proofRequired: false,
    notes: '₹35,000 monthly budget allocation approved.',
  },
  {
    id: 'TSK-2026-005',
    title: 'WhatsApp Automation: Patient Checkup Follow-up Broadcast',
    channel: 'whatsapp',
    businessId: 'sbh-women',
    businessName: "Sai Baba Women's Hospital",
    date: '2026-12-01',
    time: '10:00 AM',
    assignedTo: 'Pooja Verma',
    assignedRole: 'CRM Executive',
    stage: 'draft',
    proofRequired: false,
    notes: 'Template approved by Meta. Pending Director final greenlight.',
  },
  {
    id: 'TSK-2026-006',
    title: 'Dainik Bhaskar Main City Front Quarter Color Print Ad',
    channel: 'print',
    businessId: 'sbh-women',
    businessName: "Sai Baba Women's Hospital",
    date: '2026-11-28',
    time: 'Morning Edition',
    assignedTo: 'Ramesh Sen',
    assignedRole: 'Print Vendor Coordinator',
    stage: 'escalated',
    proofRequired: true,
    notes: 'OVERDUE: Newspaper clipping proof not submitted yet!',
  },
];

export const CalendarModule: React.FC = () => {
  const { isAllBusinesses, selectedBusinessId } = useBusiness();
  const { user } = useAuth();

  const [items, setItems] = useState<CalendarScheduleItem[]>(INITIAL_SCHEDULE_ITEMS);
  const [filterChannel, setFilterChannel] = useState<string>('all');
  const [filterMyTasks, setFilterMyTasks] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-29');

  // Month navigation
  const currentMonthName = 'November / December 2026';

  // Toggle Task Completion
  const handleToggleComplete = (id: string) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? { ...it, stage: it.stage === 'completed' ? 'approved' : 'completed' }
          : it
      )
    );
  };

  // Trigger WhatsApp Reminder to Assigned Person
  const handleSendReminder = (item: CalendarScheduleItem, type: 'prior' | 'today' | 'director') => {
    const directLink = `${window.location.origin}/tasks?id=${item.id}`;
    let message = '';

    if (type === 'director') {
      message = `🔔 DIRECTOR APPROVAL REMINDER:\n\nTask ID: [${item.id}]\nTitle: "${item.title}"\nUnit: ${item.businessName}\nScheduled Date: ${item.date}\nStatus: Director has not approved yet.\n\nReview & Approve here: ${directLink}`;
    } else if (type === 'prior') {
      message = `🗓️ TOMORROW'S TASK REMINDER:\n\nNamaste ${item.assignedTo} ji,\nKal aapka yeh task scheduled hai:\nTask ID: [${item.id}]\nTitle: "${item.title}"\nChannel: ${item.channel.toUpperCase()}\nDue: ${item.date} (${item.time || 'All Day'})\n\nOpen details: ${directLink}`;
    } else {
      message = `⚡ TODAY'S DUE TASK REMINDER:\n\nNamaste ${item.assignedTo} ji,\nAaj aapka yeh task complete hona hai:\nTask ID: [${item.id}]\nTitle: "${item.title}"\nIf completed, please upload proof and mark done: ${directLink}`;
    }

    // Direct WhatsApp share url
    const encoded = encodeURIComponent(message);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  // Filter items
  const filteredItems = items.filter((it) => {
    const matchesBusiness = isAllBusinesses || it.businessId === selectedBusinessId;
    const matchesChannel = filterChannel === 'all' || it.channel === filterChannel;
    const matchesMyWork = !filterMyTasks || (user?.fullName && it.assignedTo.toLowerCase().includes(user.fullName.toLowerCase())) || it.assignedTo === 'Naman Mishra';
    return matchesBusiness && matchesChannel && matchesMyWork;
  });

  // Calendar dates for November/December 2026
  const calendarDays = [
    { day: 27, dateStr: '2026-11-27', isCurrent: false },
    { day: 28, dateStr: '2026-11-28', isCurrent: true },
    { day: 29, dateStr: '2026-11-29', isCurrent: true },
    { day: 30, dateStr: '2026-11-30', isCurrent: true },
    { day: 1, dateStr: '2026-12-01', isCurrent: true },
    { day: 2, dateStr: '2026-12-02', isCurrent: true },
    { day: 3, dateStr: '2026-12-03', isCurrent: true },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-50/80 border border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#7065f0] text-white flex items-center justify-center shadow-md">
            <CalendarIcon size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Publishing & Operations Calendar
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0] border border-indigo-200">
                DATE-WISE AUTOMATION
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Plan, Approve, Assign, and Track Multi-Channel Posts, Camps, and Campaigns with SLA Timers & WhatsApp Reminders.
            </p>
          </div>
        </div>

        {/* View Switchers */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterMyTasks(!filterMyTasks)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
              filterMyTasks
                ? 'bg-[#7065f0] text-white border-[#7065f0]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <UserCheck size={14} />
            <span>{filterMyTasks ? 'Showing: My Assigned Works' : 'Filter: My Assigned Works'}</span>
          </button>
        </div>
      </div>

      {/* INTERACTIVE DATE STRIP */}
      <div className="fluent-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-black text-slate-900 flex items-center gap-2">
            <Clock size={15} className="text-[#7065f0]" />
            <span>Select Date Schedule ({currentMonthName})</span>
          </div>
          <span className="text-[11px] font-bold text-slate-400">
            Selected: <strong className="text-slate-800">{selectedDate}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {calendarDays.map((d) => {
            const dayItems = items.filter((it) => it.date === d.dateStr);
            const isSelected = selectedDate === d.dateStr;
            const hasEscalated = dayItems.some((it) => it.stage === 'escalated');

            return (
              <button
                key={d.dateStr}
                onClick={() => setSelectedDate(d.dateStr)}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-between min-h-24 ${
                  isSelected
                    ? 'border-[#7065f0] bg-[#eff0fe]/80 ring-2 ring-[#7065f0]/30 shadow-xs'
                    : 'border-slate-200 hover:border-indigo-200 bg-white'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {new Date(d.dateStr).toLocaleDateString('en-IN', { weekday: 'short' })}
                </div>
                <div className={`text-xl font-black font-mono ${isSelected ? 'text-[#7065f0]' : 'text-slate-900'}`}>
                  {d.day}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  {hasEscalated && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" title="Overdue Escalation" />
                  )}
                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {dayItems.length} Tasks
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* FILTER CHANNELS */}
      <div className="fluent-card p-3 flex items-center gap-2 overflow-x-auto">
        <Filter size={14} className="text-slate-400 ml-2" />
        {[
          { id: 'all', label: 'All Channels' },
          { id: 'youtube', label: 'YouTube' },
          { id: 'instagram', label: 'Instagram' },
          { id: 'facebook', label: 'Facebook / Meta Ads' },
          { id: 'whatsapp', label: 'WhatsApp' },
          { id: 'camp', label: 'Medical Camps' },
          { id: 'print', label: 'Newspaper Print' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterChannel(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              filterChannel === tab.id
                ? 'bg-[#eff0fe] text-[#7065f0]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SCHEDULED WORKFLOW ITEMS */}
      <div className="space-y-4">
        {filteredItems.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-white/60">
            <CheckCircle2 size={32} className="mx-auto text-emerald-500 mb-2" />
            <h3 className="text-sm font-black text-slate-800">No Tasks Scheduled</h3>
            <p className="text-xs text-slate-400 mt-1">
              Select another date or filter to view scheduled activations.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isCompleted = item.stage === 'completed';
            const isEscalated = item.stage === 'escalated';
            const isAwaitingDirector = item.stage === 'pending_director_approval';

            return (
              <div
                key={item.id}
                className={`fluent-card p-5 space-y-4 border transition-all ${
                  isEscalated
                    ? 'border-rose-300 bg-rose-50/20'
                    : isCompleted
                    ? 'border-emerald-200 bg-emerald-50/10'
                    : 'border-slate-100 hover:border-indigo-100'
                }`}
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleComplete(item.id)}
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                        isCompleted
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 hover:border-[#7065f0]'
                      }`}
                      title="Mark as Completed"
                    >
                      {isCompleted && <CheckCircle2 size={16} />}
                    </button>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[11px] text-[#7065f0] bg-indigo-50 px-2 py-0.5 rounded-md">
                          {item.id}
                        </span>
                        <h3 className={`text-sm font-black tracking-tight ${isCompleted ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                          {item.title}
                        </h3>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span className="font-semibold text-slate-700">{item.businessName}</span>
                        <span>•</span>
                        <span>Scheduled: {item.date} {item.time && `(${item.time})`}</span>
                      </div>
                    </div>
                  </div>

                  {/* Stage Badges */}
                  <div className="flex items-center gap-2">
                    {isEscalated && (
                      <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 font-black text-[10px] tracking-wider uppercase flex items-center gap-1">
                        <AlertTriangle size={12} />
                        OVERDUE ESCALATED
                      </span>
                    )}
                    {isAwaitingDirector && (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 font-black text-[10px] tracking-wider uppercase flex items-center gap-1">
                        <Clock size={12} />
                        AWAITING DIRECTOR APPROVAL
                      </span>
                    )}
                    {isCompleted && (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-black text-[10px] tracking-wider uppercase flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        DONE
                      </span>
                    )}
                    {item.stage === 'approved' && (
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-800 font-black text-[10px] tracking-wider uppercase">
                        ASSIGNED & APPROVED
                      </span>
                    )}
                  </div>
                </div>

                {/* Assigned Details & Notes */}
                <div className="p-3 bg-slate-50 rounded-xl text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border border-slate-100 font-medium">
                  <div className="flex items-center gap-2 text-slate-600">
                    <UserCheck size={14} className="text-[#7065f0]" />
                    <span>
                      Assigned To: <strong className="text-slate-900">{item.assignedTo}</strong> ({item.assignedRole})
                    </span>
                  </div>
                  {item.notes && (
                    <div className="text-[11px] text-slate-500 italic">
                      "{item.notes}"
                    </div>
                  )}
                </div>

                {/* Workflow Actions & WhatsApp Reminders */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    {/* 1-Day Prior Reminder */}
                    <button
                      onClick={() => handleSendReminder(item, 'prior')}
                      className="px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold flex items-center gap-1 transition-all"
                    >
                      <Send size={12} />
                      <span>Send 1-Day Prior Reminder</span>
                    </button>

                    {/* Today Reminder */}
                    <button
                      onClick={() => handleSendReminder(item, 'today')}
                      className="px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 text-[#7065f0] hover:bg-indigo-100 text-[11px] font-bold flex items-center gap-1 transition-all"
                    >
                      <Send size={12} />
                      <span>Send Due Reminder</span>
                    </button>

                    {/* Director Approval Reminder */}
                    {isAwaitingDirector && (
                      <button
                        onClick={() => handleSendReminder(item, 'director')}
                        className="px-3 py-1.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 text-[11px] font-bold flex items-center gap-1 transition-all"
                      >
                        <AlertTriangle size={12} />
                        <span>Remind Director to Approve</span>
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => handleToggleComplete(item.id)}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      isCompleted
                        ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    }`}
                  >
                    {isCompleted ? 'Mark Incomplete' : 'Mark Task Done'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
