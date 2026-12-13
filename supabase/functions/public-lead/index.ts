// Public website forms (contact, demo, sign-up). No login: every field is untrusted and rate limited.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const FOUNDER = 'info@namanmishra.in';
const FROM = 'RIAVRA Automation Cloud <info@namanmishra.in>';
const SITE = 'https://digikhojindia.online';
const EMAIL = /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,190}\.[a-z]{2,24}$/i;
const PLAN_CODES = new Set(['STARTER', 'PROFESSIONAL', 'BUSINESS']);
const KINDS = new Set(['contact', 'demo', 'signup']);

const ORIGINS = [SITE, 'https://www.digikhojindia.online', 'https://nminfotech.in', 'http://localhost:5173', 'http://localhost:5174'];
const cors = (req: Request) => {
  const origin = req.headers.get('origin') || '';
  const ok = ORIGINS.includes(origin) || /^https:\/\/[a-z0-9.-]+\.(pages|workers)\.dev$/i.test(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : SITE,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
};

const clean = (value: unknown, max: number) =>
  typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000b-\u001f<>]/g, ' ').trim().slice(0, max) : '';
const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const shell = (heading: string, sub: string, inner: string) => `<!DOCTYPE html><html><body style="margin:0;padding:24px 12px;background:#F1F0FF;font-family:'Segoe UI',Arial,sans-serif;color:#0F172A;">
<table role="presentation" align="center" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;margin:0 auto;background:#FFFFFF;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(91,91,246,.18);">
<tr><td style="background:#5B5BF6;background:linear-gradient(120deg,#5B5BF6,#8B5CF6,#EC4899);padding:32px 28px;color:#FFFFFF;">
<div style="font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;opacity:.9;">RIAVRA Automation Cloud</div>
<div style="font-size:24px;font-weight:800;margin-top:10px;line-height:1.3;">${heading}</div>
<div style="font-size:14px;margin-top:6px;opacity:.92;">${sub}</div></td></tr>
<tr><td style="padding:26px 28px;">${inner}</td></tr>
<tr><td style="background:#0F172A;color:#C7D2FE;padding:18px 28px;font-size:12px;text-align:center;">
<a href="${SITE}" style="color:#FFFFFF;font-weight:700;text-decoration:none;">digikhojindia.online</a> &nbsp;·&nbsp; ${FOUNDER}</td></tr>
</table></body></html>`;

const rows = (pairs: [string, string][]) =>
  `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 8px;">${pairs
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="background:#EEF0FF;color:#4A47E0;font-size:12px;font-weight:700;padding:10px 12px;border-radius:10px 0 0 10px;width:130px;">${k}</td><td style="background:#F8FAFC;font-size:14px;padding:10px 12px;border-radius:0 10px 10px 0;white-space:pre-wrap;">${esc(v)}</td></tr>`
    )
    .join('')}</table>`;

const button = (href: string, label: string) =>
  `<p style="margin:22px 0 0;"><a href="${href}" style="display:inline-block;background:#5B5BF6;color:#FFFFFF;font-weight:700;font-size:14px;text-decoration:none;padding:13px 26px;border-radius:12px;">${label}</a></p>`;

async function send(to: string, subject: string, html: string, replyTo: string): Promise<boolean> {
  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) return false;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [to], reply_to: replyTo, subject, html }),
  });
  return res.ok;
}

Deno.serve(async (req: Request) => {
  const headers = cors(req);
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);

  try {
    const body = await req.json();
    // Hidden field that only bots fill in.
    if (clean(body.website, 200)) return reply({ ok: true });

    const kind = KINDS.has(body.kind) ? (body.kind as string) : 'contact';
    const name = clean(body.name, 80).replace(/\s+/g, ' ');
    const email = clean(body.email, 120).toLowerCase();
    const phone = clean(body.phone, 24).replace(/[^0-9+\-() ]/g, '');
    const company = clean(body.company, 120).replace(/\s+/g, ' ');
    const industry = clean(body.industry, 80);
    const planCode = PLAN_CODES.has(body.planCode) ? (body.planCode as string) : '';
    const billingCycle = body.billingCycle === 'YEARLY' ? 'YEARLY' : 'MONTHLY';
    const message = clean(body.message, 2000);
    const page = clean(body.page, 120);

    if (name.length < 2) return reply({ error: 'Please enter your name.' }, 400);
    if (!EMAIL.test(email)) return reply({ error: 'Please enter a valid email address.' }, 400);
    if (kind === 'signup' && company.length < 2) return reply({ error: 'Please enter your company name.' }, 400);
    if (kind === 'contact' && message.length < 5) return reply({ error: 'Please write a short message.' }, 400);

    const admin = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '');
    const ip = (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
    const ipHash = await sha256(`${ip}|${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''}`);
    const since = (ms: number) => new Date(Date.now() - ms).toISOString();
    const count = async (column: string, value: string, ms: number) =>
      (await admin.from('public_leads').select('id', { count: 'exact', head: true }).eq(column, value).gte('created_at', since(ms)))
        .count || 0;
    const total =
      (await admin.from('public_leads').select('id', { count: 'exact', head: true }).gte('created_at', since(86_400_000))).count || 0;
    if (total >= 200 || (await count('email', email, 86_400_000)) >= 3 || (await count('ip_hash', ipHash, 3_600_000)) >= 5) {
      return reply({ error: 'Too many requests. Please try again later or email info@namanmishra.in.' }, 429);
    }

    let organizationId: string | null = null;
    const { data: plan } = planCode
      ? await admin.from('plans').select('id, name, code, price_monthly, price_annual').eq('code', planCode).maybeSingle()
      : { data: null };

    if (kind === 'signup') {
      // A company that already exists is never duplicated or changed; the founder is still told.
      const { data: existing } = await admin.from('organizations').select('id').eq('settings->>ownerEmail', email).limit(1);
      if (!existing?.length) {
        const id = crypto.randomUUID();
        const slug = `${company.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}-${Date.now().toString(36).slice(-4)}`;
        const yearly = billingCycle === 'YEARLY';
        const { error } = await admin.from('organizations').insert({
          id,
          name: company,
          slug,
          timezone: 'Asia/Kolkata',
          settings: {
            industry,
            ownerName: name,
            ownerEmail: email,
            ownerPhone: phone,
            planId: plan?.id,
            planName: plan?.name,
            planCode: plan?.code,
            billingCycle,
            mrr: plan ? Math.round(yearly ? Number(plan.price_annual) / 12 : Number(plan.price_monthly)) : 0,
            status: 'PENDING_APPROVAL',
            workspacesCount: 1,
            usersCount: 1,
            isTrial: false,
          },
        });
        if (error) return reply({ error: 'Could not save your registration. Please try again.' }, 500);
        organizationId = id;
      }
    }

    const { error: saveError } = await admin.from('public_leads').insert({
      kind, name, email, phone, company, industry, plan_name: plan?.name || null, billing_cycle: billingCycle,
      message, page, ip_hash: ipHash, organization_id: organizationId,
    });
    if (saveError) return reply({ error: 'Could not save your request. Please try again.' }, 500);

    const title = kind === 'signup' ? 'New sign-up request' : kind === 'demo' ? 'New demo request' : 'New enquiry';
    const founderSent = await send(
      FOUNDER,
      `${title}: ${company || name}`,
      shell(
        `${title} 🎉`,
        `${esc(name)} just filled the form on your website.`,
        rows([
          ['Name', name], ['Email', email], ['Phone', phone], ['Company', company], ['Industry', industry],
          ['Plan', plan ? `${plan.name} (${billingCycle.toLowerCase()})` : ''], ['Message', message], ['Page', page],
        ]) + button(kind === 'signup' ? `${SITE}/admin` : `mailto:${email}`, kind === 'signup' ? 'Review in Founder Console' : 'Reply now')
      ),
      email
    );

    // The visitor's message is deliberately not echoed, so this cannot be used to relay text to others.
    const firstName = name.split(' ')[0].replace(/[^\p{L}\p{M}' -]/gu, '').slice(0, 30) || 'there';
    const next =
      kind === 'signup'
        ? ['We review your registration and plan.', 'You get an email when your workspace is approved.', 'Sign in and connect your Google Business Profile.']
        : ['We read your request.', 'We reply on this email or call the number you shared.', 'We show you the features that fit your business.'];
    await send(
      email,
      kind === 'signup' ? 'Welcome to RIAVRA — we received your registration' : 'Thank you for contacting RIAVRA',
      shell(
        `Thank you, ${esc(firstName)}! 🙏`,
        kind === 'signup' ? 'Your registration has reached us.' : 'Your message has reached us.',
        `<p style="font-size:14px;line-height:1.7;margin:0 0 14px;">Here is what happens next:</p>${next
          .map(
            (step, i) =>
              `<div style="margin:10px 0;padding:12px 14px;border-radius:12px;background:${['#EEF0FF', '#ECFDF5', '#FFF7ED'][i]};font-size:14px;"><strong style="color:${['#4A47E0', '#047857', '#C2410C'][i]};">${i + 1}.</strong> ${step}</div>`
          )
          .join('')}<p style="font-size:14px;line-height:1.7;">Questions? Just reply to this email.</p>${button(`${SITE}/features`, 'Explore all features')}`
      ),
      FOUNDER
    );

    return reply({ ok: true, organizationId, emailed: founderSent });
  } catch {
    return reply({ error: 'Something went wrong. Please try again.' }, 500);
  }
});
