// Daily email of overdue and waiting-for-approval plans, sent only from the company's verified Gmail.
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { authorizeOrg, corsFor, json, readOrgSettings, updateOrgSettings } from '../_shared/gmb-http.ts';
import { getGmailSender, sendViaGmail } from '../_shared/gmail-sender.ts';

const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;
const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

interface Line {
  date: string;
  what: string;
  title: string;
  state: string;
}

const todayInIndia = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);

async function collect(admin: SupabaseClient, organizationId: string, today: string): Promise<Line[]> {
  const lines: Line[] = [];
  const { data: items, error } = await admin
    .from('plan_items')
    .select('kind, title, plan_date, status, reject_reason')
    .eq('organization_id', organizationId)
    .neq('status', 'done')
    .order('plan_date')
    .limit(500);
  if (error) throw new Error('Could not read the plan');
  for (const item of items || []) {
    const late = item.plan_date < today;
    if (!late && item.status !== 'pending_approval') continue;
    lines.push({
      date: item.plan_date,
      what: item.kind,
      title: item.title,
      state:
        item.status === 'pending_approval'
          ? late ? 'Date passed, director approval still pending' : 'Waiting for director approval'
          : item.status === 'rejected'
            ? `Rejected: ${item.reject_reason || 'no reason given'}`
            : 'Date passed, not marked done',
    });
  }
  const { data: tasks } = await admin
    .from('tasks')
    .select('title, due_date, status')
    .eq('organization_id', organizationId)
    .lt('due_date', today)
    .neq('status', 'completed')
    .limit(200);
  for (const t of tasks || []) lines.push({ date: String(t.due_date).slice(0, 10), what: 'task', title: t.title, state: 'Task overdue' });

  // Records kept by the other pages. Same rule as the calendar screen.
  const sources = [
    { table: 'campaign_requests', what: 'campaign request', title: 'title', date: 'proposed_date', byBusiness: false },
    { table: 'hoardings', what: 'hoarding renewal', title: 'name', date: 'renewal_date', byBusiness: true },
    { table: 'newspaper_ads', what: 'newspaper ad', title: 'newspaper_name', date: 'publication_date', byBusiness: true },
    { table: 'marketing_camps', what: 'camp', title: 'name', date: 'start_date', byBusiness: true },
    { table: 'campaigns', what: 'campaign', title: 'name', date: 'end_date', byBusiness: true },
  ];
  for (const source of sources) {
    const base = `status, ${source.title}, ${source.date}`;
    const query = source.byBusiness
      ? admin.from(source.table).select(`${base}, businesses!inner(organization_id)`).eq('businesses.organization_id', organizationId)
      : admin.from(source.table).select(base).eq('organization_id', organizationId);
    const { data: rows, error: sourceError } = await query.lt(source.date, today).limit(200);
    if (sourceError) {
      console.warn('plan source skipped', source.table, sourceError.message);
      continue;
    }
    for (const row of (rows || []) as unknown as Record<string, unknown>[]) {
      if (/complet|publish|done|reject/i.test(String(row.status || ''))) continue;
      lines.push({ date: String(row[source.date]).slice(0, 10), what: source.what, title: String(row[source.title]), state: 'Date passed, not marked done' });
    }
  }
  return lines.sort((a, b) => a.date.localeCompare(b.date));
}

const html = (company: string, lines: Line[]) => `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto">
<div style="background:linear-gradient(120deg,#0b1026,#3730a3,#8b5cf6);color:#fff;padding:24px;border-radius:14px 14px 0 0">
<h2 style="margin:0">${esc(company)}</h2><p style="margin:6px 0 0">${lines.length} plan(s) need attention</p></div>
<table style="width:100%;border-collapse:collapse;font-size:14px">
<tr style="background:#eef0ff;text-align:left"><th style="padding:8px">Date</th><th style="padding:8px">Type</th><th style="padding:8px">Plan</th><th style="padding:8px">Status</th></tr>
${lines
  .map(
    (l) =>
      `<tr style="border-bottom:1px solid #e2e8f0"><td style="padding:8px;white-space:nowrap">${esc(l.date)}</td><td style="padding:8px">${esc(l.what)}</td><td style="padding:8px">${esc(l.title)}</td><td style="padding:8px;color:#be123c">${esc(l.state)}</td></tr>`
  )
  .join('')}
</table>
<p style="padding:16px;font-size:13px;color:#64748b">Open the Marketing Calendar: <a href="https://digikhojindia.online/calendar">digikhojindia.online/calendar</a></p></div>`;

const settingsSchema = (value: Record<string, unknown>) => ({
  enabled: value.enabled === true,
  emails: (Array.isArray(value.emails) ? value.emails : [])
    .filter((e: unknown): e is string => typeof e === 'string' && EMAIL_RE.test(e))
    .slice(0, 20),
});

async function remind(admin: SupabaseClient, organizationId: string, manual: boolean) {
  const settings = await readOrgSettings(admin, organizationId);
  const config = settings.planReminders || {};
  if (!manual && !config.enabled) return { sent: 0, reason: 'off' };
  const recipients: string[] = (Array.isArray(config.emails) ? config.emails : []).filter((e: unknown) => typeof e === 'string' && EMAIL_RE.test(e)).slice(0, 20);
  if (recipients.length === 0) return { sent: 0, reason: 'Add at least one email address in calendar settings.' };
  const today = todayInIndia();
  if (!manual && config.lastSentOn === today) return { sent: 0, reason: 'already sent today' };
  const lines = await collect(admin, organizationId, today);
  if (lines.length === 0) return { sent: 0, reason: 'Nothing is pending or overdue.' };
  const sender = await getGmailSender(admin, organizationId);
  if (!sender) return { sent: 0, reason: 'Verify your company Gmail first (Google Reviews, Settings, Verify with Google).' };

  const { data: org } = await admin.from('organizations').select('name').eq('id', organizationId).maybeSingle();
  const company = org?.name || 'Your company';
  let sent = 0;
  let failure = '';
  for (const to of recipients) {
    const result = await sendViaGmail(sender, { to, fromName: company, subject: `${lines.length} plan(s) pending or overdue - ${company}`, html: html(company, lines) });
    if (result.ok) sent += 1;
    else failure = result.error;
  }
  if (sent > 0 && !manual) {
    await updateOrgSettings(admin, organizationId, (s) => {
      s.planReminders = { ...s.planReminders, lastSentOn: today };
    });
  }
  return sent > 0 ? { sent, items: lines.length } : { sent: 0, reason: failure || 'Gmail did not accept the message.' };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsFor(req) });
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '');
    const cronHeader = req.headers.get('x-cron-secret');
    if (cronHeader) {
      const { data: cron } = await admin.from('internal_cron').select('secret').maybeSingle();
      if (!cron?.secret || cronHeader !== cron.secret) return new Response('Forbidden', { status: 401 });
      const { data: orgs } = await admin.from('organizations').select('id').eq('settings->planReminders->>enabled', 'true');
      const results = [];
      for (const org of orgs || []) {
        try {
          results.push(await remind(admin, org.id, false));
        } catch (err) {
          console.error('plan reminder failed', org.id, err);
        }
      }
      return Response.json({ companies: (orgs || []).length, results });
    }

    const { organizationId, action, settings } = await req.json();
    const auth = await authorizeOrg(req, organizationId);
    if (auth instanceof Response) return auth;

    const userClient = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_ANON_KEY') || '', {
      global: { headers: { Authorization: req.headers.get('Authorization') || '' } },
    });
    const { data: isDirector } = await userClient.rpc('is_org_director', { target_org_id: organizationId });
    if (isDirector !== true) return json(req, { error: 'Only the director can change or send reminders.' }, 403);

    if (action === 'save') {
      await updateOrgSettings(auth.admin, organizationId, (s) => {
        s.planReminders = { ...s.planReminders, ...settingsSchema(settings || {}) };
      });
      return json(req, { ok: true });
    }
    return json(req, await remind(auth.admin, organizationId, true));
  } catch (err) {
    console.error('plan-reminders', err);
    return json(req, { error: 'Could not send the reminder. Please try again.' }, 500);
  }
});
