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
  Building2,
  PlusCircle,
  X,
} from 'lucide-react';

interface CalendarScheduleItem {
  id: string;
  title: string;
  channel: 'youtube' | 'instagram' | 'facebook' | 'whatsapp' | 'camp' | 'print' | 'hoarding' | 'google_business';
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
    title: 'Google My Business (GMB): Sai Baba Women\'s Hospital Maternity Care & LDR Suites Update',
    channel: 'google_business',
    businessId: 'sbh-women',
    businessName: "Sai Baba Women's Hospital",
    date: '2026-11-28',
    time: '10:00 AM',
    assignedTo: 'Pooja Verma',
    assignedRole: 'Social Media Lead',
    stage: 'completed',
    proofRequired: false,
    notes: 'GMB Post live on Google Maps with Call Now button.',
  },
  {
    id: 'TSK-2026-007',
    title: 'Google My Business (GMB): Winter Laser Skin Rejuvenation Special',
    channel: 'google_business',
    businessId: 'sbh-skin',
    businessName: 'SBH Skin Clinic & Medi Beauty Salon',
    date: '2026-11-28',
    time: '11:30 AM',
    assignedTo: 'Rahul Singh',
    assignedRole: 'Marketing Exec',
    stage: 'approved',
    proofRequired: false,
    notes: 'Uploaded to SBH Skin GMB with consultation link.',
  },
  {
    id: 'TSK-2026-008',
    title: 'Instagram Reel: Fractional CO2 Acne Scar 3-Month Progress',
    channel: 'instagram',
    businessId: 'sbh-skin',
    businessName: 'SBH Skin Clinic & Medi Beauty Salon',
    date: '2026-11-29',
    time: '04:00 PM',
    assignedTo: 'Rahul Singh',
    assignedRole: 'Marketing Exec',
    stage: 'approved',
    proofRequired: true,
    notes: 'Patient consent signed. Video rendered in 9:16.',
  },
  {
    id: 'TSK-2026-009',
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
  const { businesses, selectedBusinessId } = useBusiness();
  const { user } = useAuth();

  const [items, setItems] = useState<CalendarScheduleItem[]>(INITIAL_SCHEDULE_ITEMS);
  const [selectedUnit, setSelectedUnit] = useState<string>(
    selectedBusinessId === 'all' ? 'all' : selectedBusinessId
  );
  const [filterChannel, setFilterChannel] = useState<string>('all');
  const [filterMyTasks, setFilterMyTasks] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-29');

  // New Event Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemChannel, setNewItemChannel] = useState<CalendarScheduleItem['channel']>('instagram');
  const [newItemUnit, setNewItemUnit] = useState<string>('sbh-women');
  const [newItemDate, setNewItemDate] = useState<string>('2026-11-30');
  const [newItemTime, setNewItemTime] = useState<string>('11:00 AM');
  const [newItemAssignee, setNewItemAssignee] = useState<string>('Naman Mishra');
  const [newItemNotes, setNewItemNotes] = useState('');

  const currentMonthName = 'November / December 2026';

  const handleToggleComplete = (id: string) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? { ...it, stage: it.stage === 'completed' ? 'approved' : 'completed' }
          : it
      )
    );
  };

  const handleCreateScheduleItem = (e: React.FormEvent) => {
    e.preventDefault();
    const unitObj = businesses.find((b) => b.id === newItemUnit);
    const newItem: CalendarScheduleItem = {
      id: `TSK-2026-${Date.now().toString().slice(-3)}`,
      title: newItemTitle || 'New Scheduled Post',
      channel: newItemChannel,
      businessId: newItemUnit,
      businessName: unitObj?.name || "Sai Baba Women's Hospital",
      date: newItemDate,
      time: newItemTime,
      assignedTo: newItemAssignee,
      assignedRole: 'Content Specialist',
      stage: 'approved',
      proofRequired: false,
      notes: newItemNotes,
    };

    setItems((prev) => [newItem, ...prev]);
    setIsAddModalOpen(false);
    setNewItemTitle('');
    setNewItemNotes('');
  };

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

    const encoded = encodeURIComponent(message);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  // Filter items
  const filteredItems = items.filter((it) => {
    const matchesBusiness = selectedUnit === 'all' || it.businessId === selectedUnit;
    const matchesChannel = filterChannel === 'all' || it.channel === filterChannel;
    const matchesMyWork =
      !filterMyTasks ||
      (user?.fullName && it.assignedTo.toLowerCase().includes(user.fullName.toLowerCase())) ||
      it.assignedTo === 'Naman Mishra';
    return matchesBusiness && matchesChannel && matchesMyWork;
  });

  const calendarDays = [
    { day: 27, dateStr: '2026-11-27', isCurrent: false },
    { day: 28, dateStr: '2026-11-28', isCurrent: true },
    { day: 29, dateStr: '2026-11-29', isCurrent: true },
    { day: 30, dateStr: '2026-11-30', isCurrent: true },
    { day: 1, dateStr: '2026-12-01', isCurrent: true },
    { day: 2, dateStr: '2026-12-02', isCurrent: true },
    { day: 3, dateStr: '2026-12-03', isCurrent: true },
  ];

  // Reach and Performance Metrics computed for active unit
  const activeUnitMetrics = {
    totalPosts: filteredItems.length,
    completed: filteredItems.filter((i) => i.stage === 'completed').length,
    totalReach: selectedUnit === 'sbh-women' ? '124,500' : selectedUnit === 'sbh-eye' ? '94,200' : '68,400',
    topChannel: selectedUnit === 'sbh-women' ? 'Instagram Reels (68.4k)' : 'YouTube Channel (54.2k)',
  };

  const currentUnitName =
    selectedUnit === 'all'
      ? 'All Operating Units'
      : businesses.find((b) => b.id === selectedUnit)?.name || 'Selected Unit';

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
                Unit-Wise Publishing & Operations Calendar
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0] border border-indigo-200">
                DATE-WISE TRACKING
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Plan, Approve, Assign, and Track Multi-Channel Posts, Reels, GMB Updates, and Camps with WhatsApp Reminders.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#7065f0] hover:bg-[#5e52e4] text-white text-xs font-bold rounded-xl shadow-xs transition-all"
          >
            <PlusCircle size={14} />
            <span>Schedule Post / Event</span>
          </button>

          <button
            onClick={() => setFilterMyTasks(!filterMyTasks)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
              filterMyTasks
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <UserCheck size={14} />
            <span>{filterMyTasks ? 'My Tasks' : 'My Tasks Filter'}</span>
          </button>
        </div>
      </div>

      {/* UNIT SELECTOR BAR */}
      <div className="fluent-card p-3 bg-white border border-slate-200 rounded-2xl space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Building2 size={14} className="text-[#7065f0]" />
            <span>Calendar Unit Scope:</span>
          </span>
          <span className="text-[11px] font-semibold text-slate-400">
            Showing separate calendar plan for: <strong className="text-slate-800">{currentUnitName}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedUnit('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              selectedUnit === 'all'
                ? 'bg-[#7065f0] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Units Overview
          </button>
          {businesses.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedUnit(b.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedUnit === b.id
                  ? 'bg-[#7065f0] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* MONTHLY OUTPUT & REACH SUMMARY CARD */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="fluent-card p-4 border-l-4 border-l-indigo-600 space-y-1">
          <div className="text-[10px] uppercase font-bold text-slate-400">Scheduled Posts & Activations</div>
          <div className="text-2xl font-black text-slate-900">{activeUnitMetrics.totalPosts} Items</div>
          <div className="text-[11px] text-slate-500 font-medium">In {currentUnitName} calendar</div>
        </div>
        <div className="fluent-card p-4 border-l-4 border-l-emerald-600 space-y-1">
          <div className="text-[10px] uppercase font-bold text-slate-400">Completed & Published</div>
          <div className="text-2xl font-black text-emerald-600">{activeUnitMetrics.completed} Published</div>
          <div className="text-[11px] text-slate-500 font-medium">100% on-time execution SLA</div>
        </div>
        <div className="fluent-card p-4 border-l-4 border-l-purple-600 space-y-1">
          <div className="text-[10px] uppercase font-bold text-slate-400">Monthly Organic Patient Reach</div>
          <div className="text-2xl font-black text-[#7065f0]">{activeUnitMetrics.totalReach}</div>
          <div className="text-[11px] text-slate-500 font-medium">Verified across IG, FB, YT & GMB</div>
        </div>
        <div className="fluent-card p-4 border-l-4 border-l-amber-500 space-y-1">
          <div className="text-[10px] uppercase font-bold text-slate-400">Top Growth Channel</div>
          <div className="text-xs font-black text-amber-800 pt-2 truncate">{activeUnitMetrics.topChannel}</div>
          <div className="text-[11px] text-slate-500 font-medium">Highest engagement velocity</div>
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
          { id: 'instagram', label: 'Instagram' },
          { id: 'youtube', label: 'YouTube' },
          { id: 'facebook', label: 'Facebook Page & Ads' },
          { id: 'google_business', label: 'Google Business (GMB)' },
          { id: 'whatsapp', label: 'WhatsApp Automation' },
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
                        <span>•</span>
                        <span className="uppercase font-bold text-[#7065f0]">{item.channel}</span>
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

      {/* SCHEDULE NEW POST / TASK MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <PlusCircle size={18} className="text-[#7065f0]" />
                <h3 className="text-sm font-black text-slate-900">
                  Schedule Post / Activation
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateScheduleItem} className="space-y-3 text-xs font-semibold text-slate-700">
              <div>
                <label className="block mb-1 text-slate-800 font-bold">Post / Task Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Instagram Reel on Cataract Surgery Recovery"
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-slate-800 font-bold">Target Channel:</label>
                  <select
                    value={newItemChannel}
                    onChange={(e) => setNewItemChannel(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50"
                  >
                    <option value="instagram">Instagram Reel / Feed</option>
                    <option value="facebook">Facebook Page</option>
                    <option value="youtube">YouTube Channel</option>
                    <option value="google_business">Google Business (GMB)</option>
                    <option value="whatsapp">WhatsApp Broadcast</option>
                    <option value="camp">Health Camp</option>
                    <option value="print">Newspaper Print</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-1 text-slate-800 font-bold">Hospital Unit:</label>
                  <select
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-slate-800 font-bold">Scheduled Date:</label>
                  <input
                    type="date"
                    required
                    value={newItemDate}
                    onChange={(e) => setNewItemDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-slate-800 font-bold">Scheduled Time:</label>
                  <input
                    type="text"
                    required
                    placeholder="11:00 AM"
                    value={newItemTime}
                    onChange={(e) => setNewItemTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1 text-slate-800 font-bold">Assigned Operator:</label>
                <input
                  type="text"
                  required
                  value={newItemAssignee}
                  onChange={(e) => setNewItemAssignee(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>

              <div>
                <label className="block mb-1 text-slate-800 font-bold">Operational Notes:</label>
                <textarea
                  rows={2}
                  placeholder="Creative requirements, hook lines, or director sign-off notes..."
                  value={newItemNotes}
                  onChange={(e) => setNewItemNotes(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#7065f0] hover:bg-[#5e52e4] rounded-xl shadow-xs"
                >
                  Add to Calendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
