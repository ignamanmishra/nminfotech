import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Send, Trash2, Upload, X } from 'lucide-react';
import {
  CalendarEntry,
  NewPlan,
  PLAN_KINDS,
  PlanKind,
  createPlan,
  getReminderSettings,
  mediaUrl,
  newPlanSchema,
  saveReminderSettings,
  sendReminderNow,
} from '@/services/api/planItems';

const errorText = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong');

export const Dialog: React.FC<{ title: string; subtitle: string; onClose: () => void; children: React.ReactNode }> = ({
  title,
  subtitle,
  onClose,
  children,
}) => (
  <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
    <div className="bg-white w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden">
      <div className="shrink-0 bg-gradient-to-br from-[#0B1026] via-[#3730A3] to-[#EC4899] text-white p-5 flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold">{title}</h3>
          <p className="text-sm text-white/75">{subtitle}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-5 overflow-y-auto space-y-4">{children}</div>
    </div>
  </div>
);

const primary = 'w-full min-h-[48px] rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer';
const field = 'mt-1.5 w-full px-3 border border-slate-200';

export const AddPlanDialog: React.FC<{
  orgId: string;
  date: string;
  unitId: string | null;
  units: Array<{ id: string; name: string }>;
  onClose: () => void;
  onSaved: () => void;
}> = ({ orgId, date, unitId, units, onClose, onSaved }) => {
  const [form, setForm] = useState<NewPlan>({ kind: 'instagram', title: '', details: '', date, unitId, needsApproval: true, mediaLink: '' });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const set = (patch: Partial<NewPlan>) => setForm((prev) => ({ ...prev, ...patch }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const checked = newPlanSchema.safeParse(form);
    if (!checked.success) return setProblem(checked.error.issues[0].message);
    if (file && file.size > 50 * 1024 * 1024) return setProblem('The file is larger than 50 MB. Paste a Drive link instead.');
    setBusy(true);
    setProblem('');
    try {
      await createPlan(orgId, checked.data, file);
      onSaved();
    } catch (err) {
      setProblem(errorText(err));
      setBusy(false);
    }
  };

  return (
    <Dialog title="Add to the calendar" subtitle="Posts, broadcasts, hoardings, ads, camps and more" onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PLAN_KINDS) as PlanKind[]).map((kind) => (
            <button
              key={kind}
              type="button"
              aria-pressed={form.kind === kind}
              onClick={() => set({ kind })}
              className={`min-h-[36px] px-3.5 rounded-full text-sm font-bold cursor-pointer ${PLAN_KINDS[kind].chip} ${form.kind === kind ? 'ring-2 ring-offset-2 ring-[#5B5BF6]' : 'opacity-70'}`}
            >
              {PLAN_KINDS[kind].label}
            </button>
          ))}
        </div>
        <label className="block text-sm font-bold text-slate-700">
          Name
          <input type="text" value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Sunday skin camp reel" className={field} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-bold text-slate-700">
            Date
            <input type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} className={field} />
          </label>
          <label className="block text-sm font-bold text-slate-700">
            Business unit
            <select value={form.unitId ?? ''} onChange={(e) => set({ unitId: e.target.value || null })} className={field}>
              <option value="">Whole company</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-sm font-bold text-slate-700">
          Caption or message
          <textarea rows={3} value={form.details} onChange={(e) => set({ details: e.target.value })} className={`${field} py-2`} />
        </label>
        <label className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-indigo-200 p-4 cursor-pointer">
          <Upload className="w-6 h-6 text-[#5B5BF6] shrink-0" />
          <span className="min-w-0">
            <span className="block text-sm font-bold text-slate-900 truncate">{file ? file.name : 'Upload image, video, reel or PDF'}</span>
            <span className="block text-xs text-slate-500">Up to 50 MB. Saved date wise and platform wise.</span>
          </span>
          <input type="file" accept="image/*,video/*,application/pdf" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <label className="block text-sm font-bold text-slate-700">
          Or a Google Drive / web link
          <input type="url" value={form.mediaLink} onChange={(e) => set({ mediaLink: e.target.value })} placeholder="https://drive.google.com/file/d/…" className={field} />
        </label>
        <label className="flex items-center gap-3 text-sm font-bold text-slate-700 cursor-pointer">
          <input type="checkbox" checked={form.needsApproval} onChange={(e) => set({ needsApproval: e.target.checked })} className="w-5 h-5 accent-[#5B5BF6]" />
          Needs director approval
        </label>
        {problem && <p role="alert" className="rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold p-3">{problem}</p>}
        <button type="submit" disabled={busy} className={primary}>
          {busy && <Loader2 className="w-4 h-4 animate-spin" />} {busy ? 'Saving…' : 'Save plan'}
        </button>
      </form>
    </Dialog>
  );
};

/** Shows the uploaded file, or a Drive / web link, so it can be checked before it goes out. */
export const MediaPreview: React.FC<{ entry: CalendarEntry }> = ({ entry }) => {
  const signed = useQuery({
    queryKey: ['plan-media', entry.mediaPath],
    enabled: Boolean(entry.mediaPath),
    staleTime: 30 * 60_000,
    queryFn: () => mediaUrl(entry.mediaPath!),
  });
  const frame = 'w-full rounded-2xl border border-slate-200 bg-slate-950';
  const drive = entry.mediaLink?.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/)?.[1];
  return (
    <div className="space-y-2">
      {entry.mediaPath &&
        (signed.data ? (
          /\.(mp4|mov|webm)$/i.test(entry.mediaPath) ? (
            <video controls playsInline src={signed.data} className={`${frame} max-h-80`} />
          ) : /\.pdf$/i.test(entry.mediaPath) ? (
            <iframe title={entry.title} src={signed.data} className={`${frame} h-80 bg-white`} />
          ) : (
            <img src={signed.data} alt={entry.title} className={`${frame} max-h-80 object-contain`} />
          )
        ) : (
          <p role="status" className="text-xs text-slate-500">{signed.error ? errorText(signed.error) : 'Opening file…'}</p>
        ))}
      {drive && <iframe title={`${entry.title} from Drive`} src={`https://drive.google.com/file/d/${drive}/preview`} allow="autoplay" className={`${frame} h-72`} />}
      {entry.mediaLink?.startsWith('https://') && (
        <a href={entry.mediaLink} target="_blank" rel="noopener noreferrer" className="block text-xs font-bold text-[#4A47E0] break-all">
          Open link
        </a>
      )}
    </div>
  );
};

export const ReminderDialog: React.FC<{ orgId: string; onClose: () => void }> = ({ orgId, onClose }) => {
  const stored = useQuery({ queryKey: ['plan-reminder-settings', orgId], queryFn: () => getReminderSettings(orgId), gcTime: 0 });
  const [enabled, setEnabled] = useState(false);
  const [emails, setEmails] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!stored.data) return;
    setEnabled(stored.data.enabled);
    setEmails(stored.data.emails);
  }, [stored.data]);

  const add = () => {
    const next = draft.split(',').map((v) => v.trim().toLowerCase()).filter((v) => /^\S+@\S+\.\S+$/.test(v) && !emails.includes(v));
    if (next.length) setEmails([...emails, ...next]);
    setDraft('');
  };

  const run = async (action: () => Promise<string>) => {
    setBusy(true);
    setMessage('');
    try {
      setMessage(await action());
    } catch (err) {
      setMessage(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    await saveReminderSettings(orgId, { enabled, emails });
    return 'Reminder settings saved.';
  };

  return (
    <Dialog title="Reminder emails" subtitle="Sent from your verified company Gmail at 10:00 AM" onClose={onClose}>
      <label className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 cursor-pointer">
        <span>
          <span className="block text-sm font-bold text-slate-900">Daily reminder</span>
          <span className="block text-xs text-slate-500">Lists every plan whose date has passed and everything waiting for approval.</span>
        </span>
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="w-6 h-6 accent-[#5B5BF6]" />
      </label>
      <div>
        <p className="text-sm font-bold text-slate-900">Send to (director and escalation emails)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {emails.map((email) => (
            <span key={email} className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 text-indigo-800 px-3 py-1 text-xs font-bold">
              {email}
              <button type="button" aria-label={`Remove ${email}`} onClick={() => setEmails(emails.filter((e) => e !== email))} className="cursor-pointer">
                <Trash2 className="w-3 h-3" />
              </button>
            </span>
          ))}
          {emails.length === 0 && <span className="text-xs text-slate-400">No email added yet</span>}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            type="email"
            aria-label="Add email address"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={add}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())}
            placeholder="director@company.com"
            className="flex-1 min-w-0 px-3 border border-slate-200"
          />
          <button type="button" onClick={add} className="px-4 rounded-xl bg-slate-900 text-white text-sm font-bold cursor-pointer">Add</button>
        </div>
      </div>
      {message && <p role="status" className="rounded-xl bg-indigo-50 text-indigo-900 text-sm font-semibold p-3">{message}</p>}
      {stored.error && <p role="alert" className="text-sm text-rose-700">{errorText(stored.error)}</p>}
      <button type="button" disabled={busy || stored.isLoading} onClick={() => void run(save)} className={primary}>
        Save settings
      </button>
      <button
        type="button"
        disabled={busy || emails.length === 0}
        onClick={() =>
          void run(async () => {
            await save();
            const result = await sendReminderNow(orgId);
            return result.sent ? `Sent to ${result.sent} address(es) with ${result.items} item(s).` : result.reason || 'Nothing was sent.';
          })
        }
        className="w-full min-h-[46px] rounded-2xl border border-slate-200 text-sm font-bold text-slate-700 inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        <Send className="w-4 h-4" /> Send today’s reminder now
      </button>
    </Dialog>
  );
};
