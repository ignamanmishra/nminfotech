import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  NotificationRecord,
  fetchNotifications,
  markAllNotificationsRead,
} from '@/services/saas/opsGovernanceService';
import { PageHero } from '@/components/ui/PageHero';

export const NotificationsModule: React.FC = () => {
  const { user } = useAuth();
  const orgId = user?.organizationId;
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchNotifications(orgId).then((rows) => {
      setNotifications(rows);
      setLoading(false);
    });
  }, [orgId]);

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead(orgId);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHero
        icon={<Bell className="w-7 h-7" />}
        title={<>Notification & Alert Center</>}
        subtitle={<>Real-time operational alerts, SLA warnings, and approval notices.</>}
        actions={
          <>
<button
          type="button"
          onClick={() => void handleMarkAllRead()}
          className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 size={13} />
          <span>Mark All as Read</span>
        </button>
          </>
        }
      />

      {loading ? (
        <div className="p-8 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500">
          Loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-dashed border-slate-300 text-center space-y-2">
          <Bell className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-900">All Caught Up</p>
          <p className="text-xs text-slate-500">No unread notifications for your organization.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-2xl border bg-white flex items-start gap-3 ${
                n.isRead ? 'border-slate-200 opacity-75' : 'border-[#5B5BF6]/40'
              }`}
            >
              {n.type === 'urgent' || n.type === 'warning' ? (
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-[#5B5BF6] shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <div className="text-xs font-bold text-slate-900">{n.title}</div>
                <p className="text-xs text-slate-600 mt-0.5">{n.description}</p>
                <span className="text-[11px] text-slate-400">
                  {new Date(n.timestamp).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
