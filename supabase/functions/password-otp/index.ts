// "Forgot password": emails a one-time code from info@namanmishra.in.
// No login, so every field is untrusted and requests are rate limited. The owner chose to tell
// people when an email is not registered; the code is only ever sent to that account's own email.
// action "request" emails a 6-digit code (10 minutes, 5 tries). action "verify" checks it and
// returns a one-time Supabase token that the browser exchanges for a recovery session.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { codeEmail } from './email.ts';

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

const CODE_MINUTES = 10;
const MAX_TRIES = 5;

/** Six random digits without bias. */
function newCode(): string {
  const limit = 4294967296 - (4294967296 % 1000000);
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0] >= limit);
  return String(buffer[0] % 1000000).padStart(6, '0');
}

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

    if (body.action === 'verify') {
      const code = typeof body.code === 'string' ? body.code.trim() : '';
      const wrong = () => reply({ error: 'That code is wrong or has expired. Check the newest email or ask for a new code.' }, 400);
      if (!/^\d{6}$/.test(code)) return wrong();
      const { data: row, error: readError } = await admin
        .from('password_otp_requests')
        .select('id, code_hash, attempts, expires_at, used_at')
        .eq('email_hash', emailHash)
        .not('code_hash', 'is', null)
        .order('id', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (readError) throw readError;
      if (!row || row.used_at || new Date(row.expires_at).getTime() < Date.now()) return wrong();
      if (row.attempts >= MAX_TRIES) return reply({ error: 'Too many wrong tries. Please ask for a new code.' }, 429);
      // Counted before comparing, and only if nobody else counted in between, so parallel guesses cannot skip the limit.
      const { data: counted, error: countError } = await admin
        .from('password_otp_requests')
        .update({ attempts: row.attempts + 1 })
        .eq('id', row.id)
        .eq('attempts', row.attempts)
        .select('id');
      if (countError) throw countError;
      if (!counted?.length || (await sha256(`${code}|${email}|${secret}`)) !== row.code_hash) return wrong();

      const { data: claimed, error: claimError } = await admin
        .from('password_otp_requests')
        .update({ used_at: new Date().toISOString() })
        .eq('id', row.id)
        .is('used_at', null)
        .select('id');
      if (claimError) throw claimError;
      if (!claimed?.length) return wrong();
      const { data, error } = await admin.auth.admin.generateLink({ type: 'recovery', email });
      const tokenHash = data?.properties?.hashed_token;
      if (error || !tokenHash) throw error || new Error('no token generated');
      return reply({ ok: true, tokenHash });
    }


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
    const { data: request, error: logError } = await admin
      .from('password_otp_requests')
      .insert({ email_hash: emailHash, ip_hash: ipHash })
      .select('id')
      .single();
    if (logError) throw logError;

    // Only registered emails get a code. The limits above also stop anyone from testing many addresses.
    const { data, error } = await admin.auth.admin.generateLink({ type: 'recovery', email });
    if (error?.status === 404 || error?.code === 'user_not_found') {
      return reply({ error: 'This email is not registered. Check the spelling or register your company first.' }, 404);
    }
    if (error || !data?.user) throw error || new Error('account lookup failed');

    const code = newCode();
    const { error: codeError } = await admin
      .from('password_otp_requests')
      .update({ code_hash: await sha256(`${code}|${email}|${secret}`), expires_at: new Date(Date.now() + CODE_MINUTES * 60_000).toISOString() })
      .eq('id', request.id);
    if (codeError) throw codeError;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [email],
        reply_to: SUPPORT,
        subject: `${code} is your RIAVRA password reset code`,
        html: codeEmail(code, CODE_MINUTES),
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
