import React, { useState, useEffect, useCallback } from 'react';
import { Bell, CheckCircle2, Mail, Send } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/services/supabase/client';
import {
  NotificationSettingRecord,
  fetchNotificationSettings,
  saveNotificationSetting,
} from '@/services/saas/directorApprovalService';

const CATEGORIES: NotificationSettingRecord['category'][] = [
  'facebook',
  'instagram',
  'youtube',
  'hoardings',
  'newspaper',
  'whatsapp',
];

const EVENT_KEYS = [
  { key: 'approval', label: 'Approval Request Submitted' },
  { key: 'pendingReminder', label: 'Pending Approval Reminder' },
  { key: 'approved', label: 'Approved Notification' },
  { key: 'rejected', label: 'Rejection / Changes Requested' },
  { key: 'executionReminder', label: 'Execution / Deadline Reminder' },
  { key: 'escalation', label: 'Overdue Escalation' },
  { key: 'renewal', label: 'Renewal Reminder' },
  { key: 'completion', label: 'Completion & Proof Notification' },
];

export const ApprovalNotificationSettingsPage: React.FC = () => {
  const { user } = useAuth();
  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    '';

  const [activeCategory, setActiveCategory] =
    useState<NotificationSettingRecord['category']>('facebook');
  const [settingsMap, setSettingsMap] = useState<Record<string, NotificationSettingRecord>>({});
  const [toInput, setToInput] = useState('');
  const [ccInput, setCcInput] = useState('');
  const [escInput, setEscInput] = useState('');
  const [deptEmail, setDeptEmail] = useState('');
  const [daysBefore, setDaysBefore] = useState('2');
  const [delayHours, setDelayHours] = useState('24');
  const [repeatHours, setRepeatHours] = useState('24');
  const [maxReminders, setMaxReminders] = useState('3');
  const [enabledEvents, setEnabledEvents] = useState<Record<string, boolean>>({
    approval: true,
    pendingReminder: true,
    approved: true,
    rejected: true,
    executionReminder: true,
    escalation: true,
    renewal: true,
    completion: true,
  });
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    const rows = await fetchNotificationSettings(effectiveOrgId);
    const map: Record<string, NotificationSettingRecord> = {};
    for (const r of rows) map[r.category] = r;
    setSettingsMap(map);
  }, [effectiveOrgId]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    const cur = settingsMap[activeCategory];
    setToInput(cur ? cur.toEmails.join(', ') : '');
    setCcInput(cur ? cur.ccEmails.join(', ') : '');
    setEscInput(cur ? cur.escalationEmails.join(', ') : '');
    setDeptEmail(cur?.departmentOwnerEmail || '');
    setDaysBefore(String(cur?.reminderDaysBefore ?? (activeCategory === 'newspaper' ? 2 : 1)));
    setDelayHours(String(cur?.escalationDelayHours ?? 24));
    setRepeatHours(String(cur?.repeatIntervalHours ?? 24));
    setMaxReminders(String(cur?.maxReminders ?? 3));
    setEnabledEvents(
      cur?.enabledEvents || {
        approval: true,
        pendingReminder: true,
        approved: true,
        rejected: true,
        executionReminder: true,
        escalation: true,
        renewal: true,
        completion: true,
      }
    );
  }, [activeCategory, settingsMap]);

  const parseEmails = (raw: string) =>
    raw
      .split(',')
      .map((e) => e.trim())
      .filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const payload: NotificationSettingRecord = {
        organizationId: effectiveOrgId,
        category: activeCategory,
        toEmails: parseEmails(toInput),
        ccEmails: parseEmails(ccInput),
        escalationEmails: parseEmails(escInput),
        departmentOwnerEmail: deptEmail.trim(),
        reminderDaysBefore: Number(daysBefore || 2),
        escalationDelayHours: Number(delayHours || 24),
        repeatIntervalHours: Number(repeatHours || 24),
        maxReminders: Number(maxReminders || 3),
        enabledEvents,
      };
      const res = await saveNotificationSetting(payload);
      if (!res.success) {
        setNotice(res.error || 'Could not save notification settings.');
        return;
      }
      setNotice(`Saved ${activeCategory.toUpperCase()} TO / CC / Escalation notification settings.`);
      await loadSettings();
    } finally {
      setSaving(false);
    }
  };

  const handleTestReminder = async () => {
    setTesting(true);
    setNotice(null);
    try {
      const { data, error } = await supabase.functions.invoke('approval-reminder-engine', {
        body: {
          organizationId: effectiveOrgId,
          category: activeCategory,
          eventType: 'TEST_NOTIFICATION',
          recipientOverride: parseEmails(toInput),
        },
      });
      if (error) {
        setNotice(`Reminder engine notice: ${error.message}`);
        return;
      }
      setNotice(`Test reminder queued (Key: ${data?.idempotencyKey || 'OK'}).`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <PageContainer
      title="Approval & Escalation Email Settings"
      subtitle="Configure TO, CC, and Escalation recipients, reminder timing, and event toggles per department."
      breadcrumbs={[
        { label: 'Director Approval & Campaigns', href: '/director-approvals/dashboard' },
        { label: 'Approval Settings' },
      ]}
    >
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-[13px] font-bold capitalize transition-all cursor-pointer ${
              activeCategory === cat
                ? 'bg-[#5B5BF6] text-white shadow-sm'
                : 'bg-white border border-[#E6E8F0] text-[#5B647A] hover:text-[#0F172A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {notice && (
        <div className="p-3.5 rounded-2xl bg-[#EEF0FF] border border-[#5B5BF6]/30 text-[#0F172A] text-[13px] font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#5B5BF6] shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <Card>
        <form onSubmit={handleSave} className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 font-bold text-[16px] text-[#0F172A]">
              <Mail className="w-4 h-4 text-[#5B5BF6]" />
              <span className="capitalize">{activeCategory} Recipient &amp; Escalation Rules</span>
            </div>
            <Badge variant="primary">Server-Side Sender Protected</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Director Primary TO Emails (comma separated)"
              value={toInput}
              onChange={(e) => setToInput(e.target.value)}
              placeholder="director@company.com, approver@company.com"
            />
            <Input
              label="CC Emails (comma separated)"
              value={ccInput}
              onChange={(e) => setCcInput(e.target.value)}
              placeholder="marketing@company.com, ops@company.com"
            />
            <Input
              label="Escalation Recipient Emails (comma separated)"
              value={escInput}
              onChange={(e) => setEscInput(e.target.value)}
              placeholder="head@company.com, ceo@company.com"
            />
            <Input
              label="Department Owner Email"
              type="email"
              value={deptEmail}
              onChange={(e) => setDeptEmail(e.target.value)}
              placeholder="owner@company.com"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Input label="Reminder Days Before" type="number" value={daysBefore} onChange={(e) => setDaysBefore(e.target.value)} />
            <Input label="Escalation Delay (hrs)" type="number" value={delayHours} onChange={(e) => setDelayHours(e.target.value)} />
            <Input label="Repeat Interval (hrs)" type="number" value={repeatHours} onChange={(e) => setRepeatHours(e.target.value)} />
            <Input label="Max Reminders" type="number" value={maxReminders} onChange={(e) => setMaxReminders(e.target.value)} />
          </div>

          <div className="space-y-2">
            <div className="text-[13px] font-bold text-[#0F172A] flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-[#5B5BF6]" /> Notification Triggers
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {EVENT_KEYS.map((ev) => (
                <label
                  key={ev.key}
                  className="flex items-center gap-2 p-2.5 rounded-xl border border-[#E6E8F0] bg-[#F6F7FB] text-[12px] font-semibold text-[#0F172A] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(enabledEvents[ev.key])}
                    onChange={(e) =>
                      setEnabledEvents((prev) => ({ ...prev, [ev.key]: e.target.checked }))
                    }
                    className="rounded border-[#E6E8F0] text-[#5B5BF6]"
                  />
                  <span>{ev.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={handleTestReminder} isLoading={testing}>
              <Send className="w-4 h-4" /> Test Reminder Engine
            </Button>
            <Button type="submit" isLoading={saving}>
              Save Notification Rules
            </Button>
          </div>
        </form>
      </Card>
    </PageContainer>
  );
};
