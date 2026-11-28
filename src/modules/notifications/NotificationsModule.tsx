import React, { useState } from 'react';
import {
  Bell,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Trash2,
} from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  type: 'urgent' | 'warning' | 'info' | 'success';
  timestamp: string;
  isRead: boolean;
}

export const NotificationsModule: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-1',
      title: 'SLA Escalation Alert: Unipole Hoarding Contract Renewal',
      description: 'The Civil Lines hoarding contract expires in 48 hours. Assigned manager has not uploaded renewal invoice.',
      type: 'urgent',
      timestamp: '15 mins ago',
      isRead: false,
    },
    {
      id: 'notif-2',
      title: 'High-Priority 1-Star Google Review Received',
      description: 'A 1-star review was submitted for SBH Eye Hospital. AI draft response has been routed to Director approval queue.',
      type: 'warning',
      timestamp: '1 hour ago',
      isRead: false,
    },
    {
      id: 'notif-3',
      title: 'Meta Ads Daily Budget Threshold Reached',
      description: 'Women Hospital Safe Motherhood campaign has reached 90% of daily spend limit with 124 leads.',
      type: 'info',
      timestamp: '3 hours ago',
      isRead: true,
    },
    {
      id: 'notif-4',
      title: 'WhatsApp Camp Broadcast Successfully Delivered',
      description: '2,450 WhatsApp messages were delivered to Gorakhpur rural cataract attendees with 98.4% delivery rate.',
      type: 'success',
      timestamp: 'Yesterday',
      isRead: true,
    },
  ]);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleClear = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-50/80 border border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#7065f0] text-white flex items-center justify-center shadow-md">
            <Bell size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Notification & Alert Center
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0] border border-indigo-200">
                LIVE ALERTS
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Real-time operational alerts, SLA overdue warnings, and negative review triage.
            </p>
          </div>
        </div>

        <button
          onClick={handleMarkAllRead}
          className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
        >
          <CheckCircle2 size={13} />
          <span>Mark All as Read</span>
        </button>
      </div>

      {/* Notifications Feed */}
      <div className="fluent-card p-6 space-y-3">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-3 ${
              notif.isRead
                ? 'bg-white border-slate-200'
                : 'bg-indigo-50/40 border-indigo-200 shadow-2xs'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  notif.type === 'urgent'
                    ? 'bg-rose-50 text-rose-600'
                    : notif.type === 'warning'
                    ? 'bg-amber-50 text-amber-600'
                    : notif.type === 'success'
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-blue-50 text-blue-600'
                }`}
              >
                {notif.type === 'urgent' && <AlertTriangle size={17} />}
                {notif.type === 'warning' && <Clock size={17} />}
                {notif.type === 'success' && <CheckCircle2 size={17} />}
                {notif.type === 'info' && <Info size={17} />}
              </div>

              <div>
                <h3 className="text-xs font-black text-slate-900">{notif.title}</h3>
                <p className="text-xs text-slate-600 font-medium mt-0.5">{notif.description}</p>
                <div className="text-[10px] text-slate-400 font-semibold mt-1">
                  {notif.timestamp}
                </div>
              </div>
            </div>

            <button
              onClick={() => handleClear(notif.id)}
              className="text-slate-400 hover:text-slate-600 p-1"
              title="Dismiss"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
