import { z } from 'zod';
import { supabase } from '@/services/supabase/client';

export const PLAN_KINDS = {
  instagram: { label: 'Instagram', dot: 'bg-pink-500', chip: 'bg-pink-100 text-pink-800' },
  facebook: { label: 'Facebook', dot: 'bg-blue-500', chip: 'bg-blue-100 text-blue-800' },
  youtube: { label: 'YouTube', dot: 'bg-red-500', chip: 'bg-red-100 text-red-800' },
  whatsapp: { label: 'WhatsApp', dot: 'bg-emerald-500', chip: 'bg-emerald-100 text-emerald-800' },
  hoarding: { label: 'Hoarding', dot: 'bg-orange-500', chip: 'bg-orange-100 text-orange-800' },
  newspaper: { label: 'Newspaper', dot: 'bg-slate-600', chip: 'bg-slate-200 text-slate-800' },
  camp: { label: 'Camp / Event', dot: 'bg-teal-500', chip: 'bg-teal-100 text-teal-800' },
  campaign: { label: 'Campaign', dot: 'bg-violet-500', chip: 'bg-violet-100 text-violet-800' },
  other: { label: 'Other', dot: 'bg-cyan-500', chip: 'bg-cyan-100 text-cyan-800' },
} as const;

export type PlanKind = keyof typeof PLAN_KINDS;
export type PlanStatus = 'planned' | 'pending_approval' | 'approved' | 'rejected' | 'done';

export interface CalendarEntry {
  id: string;
  kind: PlanKind;
  title: string;
  date: string; // yyyy-mm-dd
  status: PlanStatus;
  details: string;
  unitId: string | null;
  rejectReason?: string;
  decidedBy?: string;
  mediaPath?: string;
  mediaLink?: string;
  /** Set when the entry belongs to another page of the panel and is changed there. */
  openAt?: string;
}

const planRow = z.object({
  id: z.string(),
  unit_id: z.string().nullable(),
  kind: z.enum(Object.keys(PLAN_KINDS) as [PlanKind, ...PlanKind[]]),
  title: z.string(),
  details: z.string(),
  plan_date: z.string(),
  status: z.enum(['planned', 'pending_approval', 'approved', 'rejected', 'done']),
  reject_reason: z.string().nullable(),
  decided_by: z.string().nullable(),
  media_path: z.string().nullable(),
  media_link: z.string().nullable(),
});

const day = (value: unknown) => (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : '');

/** Dated records kept by other pages. A page whose table cannot be read is simply left out. */
async function otherEntries(orgId: string): Promise<CalendarEntry[]> {
  const sources: Array<{ table: string; kind: PlanKind; title: string; date: string; openAt: string; byBusiness?: boolean }> = [
    { table: 'tasks', kind: 'other', title: 'title', date: 'due_date', openAt: '/tasks' },
    { table: 'campaign_requests', kind: 'campaign', title: 'title', date: 'proposed_date', openAt: '/approvals/director' },
    { table: 'hoardings', kind: 'hoarding', title: 'name', date: 'renewal_date', openAt: '/hoardings', byBusiness: true },
    { table: 'newspaper_ads', kind: 'newspaper', title: 'newspaper_name', date: 'publication_date', openAt: '/newspaper-ads', byBusiness: true },
    { table: 'marketing_camps', kind: 'camp', title: 'name', date: 'start_date', openAt: '/camps', byBusiness: true },
    { table: 'campaigns', kind: 'campaign', title: 'name', date: 'end_date', openAt: '/campaigns', byBusiness: true },
  ];
  const lists = await Promise.all(
    sources.map(async (source) => {
      const base = `id, status, ${source.title}, ${source.date}`;
      const query = source.byBusiness
        ? supabase.from(source.table).select(`${base}, businesses!inner(organization_id)`).eq('businesses.organization_id', orgId)
        : supabase.from(source.table).select(base).eq('organization_id', orgId);
      const { data, error } = await query.limit(500);
      if (error || !data) return [];
      return (data as unknown as Record<string, unknown>[]).map((row): CalendarEntry => {
        const raw = String(row.status || '').toLowerCase();
        return {
          id: `${source.table}:${row.id}`,
          kind: source.kind,
          title: String(row[source.title] || source.table),
          date: day(row[source.date]),
          status: /complet|publish|done/.test(raw) ? 'done' : /reject/.test(raw) ? 'rejected' : /pending_approval|pending_review/.test(raw) ? 'pending_approval' : /approv/.test(raw) ? 'approved' : 'planned',
          details: '',
          unitId: null,
          openAt: source.openAt,
        };
      });
    })
  );
  return lists.flat().filter((entry) => entry.date);
}

export async function fetchPlan(orgId: string): Promise<CalendarEntry[]> {
  const { data, error } = await supabase
    .from('plan_items')
    .select('id, unit_id, kind, title, details, plan_date, status, reject_reason, decided_by, media_path, media_link')
    .eq('organization_id', orgId)
    .order('plan_date')
    .limit(2000);
  if (error) throw new Error(error.message);
  const own = z
    .array(planRow)
    .parse(data)
    .map((row): CalendarEntry => ({
      id: row.id,
      kind: row.kind,
      title: row.title,
      date: row.plan_date,
      status: row.status,
      details: row.details,
      unitId: row.unit_id,
      rejectReason: row.reject_reason || undefined,
      decidedBy: row.decided_by || undefined,
      mediaPath: row.media_path || undefined,
      mediaLink: row.media_link || undefined,
    }));
  return [...own, ...(await otherEntries(orgId))];
}

export const newPlanSchema = z.object({
  kind: planRow.shape.kind,
  title: z.string().trim().min(1, 'Give the plan a name').max(160),
  details: z.string().max(2000),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date'),
  unitId: z.string().uuid().nullable(),
  needsApproval: z.boolean(),
  mediaLink: z.string().trim().url('Enter a full link starting with https://').startsWith('https://').or(z.literal('')),
});
export type NewPlan = z.infer<typeof newPlanSchema>;

export async function createPlan(orgId: string, input: NewPlan, file: File | null) {
  const plan = newPlanSchema.parse(input);
  let mediaPath: string | null = null;
  if (file) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-80);
    mediaPath = `${orgId}/${plan.date}/${plan.kind}/${crypto.randomUUID().slice(0, 8)}-${safeName}`;
    const { error } = await supabase.storage.from('plan-media').upload(mediaPath, file, { contentType: file.type });
    if (error) throw new Error(`Upload failed: ${error.message}`);
  }
  const { error } = await supabase.from('plan_items').insert({
    organization_id: orgId,
    unit_id: plan.unitId,
    kind: plan.kind,
    title: plan.title,
    details: plan.details,
    plan_date: plan.date,
    status: plan.needsApproval ? 'pending_approval' : 'planned',
    media_path: mediaPath,
    media_link: plan.mediaLink || null,
  });
  if (error) throw new Error(error.message);
}

export async function setPlanStatus(id: string, status: PlanStatus, extra: { reason?: string; decidedBy?: string } = {}) {
  const now = new Date().toISOString();
  const { error } = await supabase
    .from('plan_items')
    .update({
      status,
      reject_reason: status === 'rejected' ? extra.reason || null : null,
      ...(extra.decidedBy ? { decided_by: extra.decidedBy, decided_at: now } : {}),
      done_at: status === 'done' ? now : null,
      updated_at: now,
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deletePlan(entry: CalendarEntry) {
  const { error } = await supabase.from('plan_items').delete().eq('id', entry.id);
  if (error) throw new Error(error.message);
  if (entry.mediaPath) await supabase.storage.from('plan-media').remove([entry.mediaPath]);
}

export async function mediaUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from('plan-media').createSignedUrl(path, 3600);
  if (error || !data) throw new Error(error?.message || 'The file could not be opened.');
  return data.signedUrl;
}

const reminderSchema = z.object({ enabled: z.boolean().default(false), emails: z.array(z.string().email()).default([]) });
export type ReminderSettings = z.infer<typeof reminderSchema>;

export async function getReminderSettings(orgId: string): Promise<ReminderSettings> {
  const { data, error } = await supabase.from('organizations').select('settings').eq('id', orgId).maybeSingle();
  if (error) throw new Error(error.message);
  return reminderSchema.catch({ enabled: false, emails: [] }).parse((data?.settings as Record<string, unknown> | null)?.planReminders ?? {});
}

async function callReminders(body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke('plan-reminders', { body });
  if (error) {
    const context = (error as { context?: Response }).context;
    const detail = await context?.json?.().catch(() => null);
    throw new Error(detail?.error || 'Could not reach the reminder service. Please try again.');
  }
  return data;
}

export async function saveReminderSettings(orgId: string, value: ReminderSettings) {
  await callReminders({ organizationId: orgId, action: 'save', settings: reminderSchema.parse(value) });
}

export async function sendReminderNow(orgId: string): Promise<{ sent: number; reason?: string; items?: number }> {
  return callReminders({ organizationId: orgId });
}
