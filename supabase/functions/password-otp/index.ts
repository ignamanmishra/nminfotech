// "Forgot password": emails a one-time code from info@namanmishra.in.
// No login, so every field is untrusted and requests are rate limited. The owner chose to tell
// people when an email is not registered; the code is only ever sent to that account's own email.
// The browser checks the code with Supabase Auth (verifyOtp, type "recovery").
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPPORT = 'info@namanmishra.in';
const FROM = 'RIAVRA Automation Cloud <info@namanmishra.in>';
const SITE = 'https://digikhojindia.online';
const EMAIL = /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,190}\.[a-z]{2,24}$/i;
const HOUR = 3_600_000;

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

async function sha256(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const codeEmail = (code: string) => `<!DOCTYPE html><html><body style="margin:0;padding:24px 12px;background:#F1F0FF;font-family:'Segoe UI',Arial,sans-serif;color:#0F172A;">
<table role="presentation" align="center" width="560" cellspacing="0" cellpadding="0" style="max-width:560px;width:100%;margin:0 auto;background:#FFFFFF;border-radius:22px;overflow:hidden;box-shadow:0 12px 34px rgba(91,91,246,.2);">
<tr><td align="center" style="background:#5B5BF6;background:linear-gradient(120deg,#4F46E5,#7C3AED,#EC4899);padding:34px 28px;color:#FFFFFF;">
<img src="${SITE}/icon-192.png" width="64" height="64" alt="RIAVRA" style="border-radius:16px;border:3px solid rgba(255,255,255,.6);">
<div style="font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-top:12px;">RIAVRA Automation Cloud</div>
<div style="font-size:25px;font-weight:800;margin-top:8px;">Reset your password 🔐</div></td></tr>
<tr><td align="center" style="padding:30px 28px 8px;">
<div style="font-size:15px;line-height:1.7;color:#475569;">Enter this one-time code on the password page:</div>
<div style="margin:20px auto;display:inline-block;padding:18px 30px;border-radius:18px;background:#EEF0FF;border:2px dashed #7C3AED;font-family:Consolas,'Courier New',monospace;font-size:38px;font-weight:800;letter-spacing:10px;color:#4F46E5;">${code}</div>
<div style="font-size:13px;color:#64748B;">The code works once, for a limited time. Only the newest code is valid.</div></td></tr>
<tr><td style="padding:18px 28px 26px;">
<div style="padding:14px 16px;border-radius:14px;background:#FFF7ED;font-size:13px;line-height:1.6;color:#9A3412;"><strong>Never share this code.</strong> Our team will not ask you for it. If you did not request it, ignore this email: your password stays as it is.</div></td></tr>
<tr><td style="background:#1E1B4B;color:#C7D2FE;padding:18px 28px;font-size:12px;text-align:center;">
<a href="${SITE}" style="color:#FFFFFF;font-weight:700;text-decoration:none;">digikhojindia.online</a> &nbsp;·&nbsp; ${SUPPORT}<br>Founder: Naman Mishra</td></tr>
</table></body></html>`;

Deno.serve(async (req: Request) => {
  const headers = cors(req);
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);

  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 254) : '';
    if (!EMAIL.test(email)) return reply({ error: 'Please enter a valid email address.' }, 400);

    const resendKey = Deno.env.get('RESEND_API_KEY');
    const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (!resendKey) return reply({ error: 'Email is not set up yet. Please contact support.' }, 503);

    const admin = createClient(Deno.env.get('SUPABASE_URL') || '', secret, { auth: { persistSession: false } });
    const ip = (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
    const emailHash = await sha256(`${email}|${secret}`);
    const ipHash = await sha256(`${ip}|${secret}`);

    const count = async (ms: number, column?: string, value?: string) => {
      let query = admin
        .from('password_otp_requests')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', new Date(Date.now() - ms).toISOString());
      if (column && value) query = query.eq(column, value);
      const { count: found, error } = await query;
      if (error) throw error;
      return found || 0;
    };
    if (
      (await count(HOUR, 'email_hash', emailHash)) >= 3 ||
      (await count(HOUR, 'ip_hash', ipHash)) >= 10 ||
      (await count(24 * HOUR)) >= 200
    ) {
      return reply({ error: 'Too many code requests. Please wait an hour or email info@namanmishra.in.' }, 429);
    }
    const { error: logError } = await admin.from('password_otp_requests').insert({ email_hash: emailHash, ip_hash: ipHash });
    if (logError) throw logError;

    // Only registered emails get a code. The limits above also stop anyone from testing many addresses.
    const { data, error } = await admin.auth.admin.generateLink({ type: 'recovery', email });
    if (error?.status === 404 || error?.code === 'user_not_found') {
      return reply({ error: 'This email is not registered. Check the spelling or register your company first.' }, 404);
    }
    const code = data?.properties?.email_otp;
    if (error || !code) throw error || new Error('no code generated');

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [email],
        reply_to: SUPPORT,
        subject: `${code} is your RIAVRA password reset code`,
        html: codeEmail(code),
      }),
    });
    if (!res.ok) {
      console.error('password-otp email failed', res.status, await res.text());
      return reply({ error: 'We could not send the email. Please try again.' }, 502);
    }

    return reply({ ok: true });
  } catch (error) {
    console.error('password-otp', error);
    return reply({ error: 'Something went wrong. Please try again.' }, 500);
  }
});
