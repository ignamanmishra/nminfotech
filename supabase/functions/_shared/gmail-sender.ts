import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { decryptRefreshToken } from './google-token.ts';

export const GMAIL_SEND_SCOPE = 'https://www.googleapis.com/auth/gmail.send';

function base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const byte of bytes) bin += String.fromCharCode(byte);
  return btoa(bin);
}

const encodedWord = (text: string) => `=?UTF-8?B?${base64(text)}?=`;
const oneLine = (text: string) => text.replace(/[\r\n]+/g, ' ').trim();

export interface GmailSender {
  email: string;
  accessToken: string;
}

/** The Gmail address this company verified, with a fresh access token. Null when none is usable. */
export async function getGmailSender(admin: SupabaseClient, organizationId: string): Promise<GmailSender | null> {
  const { data: row } = await admin
    .from('org_email_senders')
    .select('email, refresh_token_ciphertext, refresh_token_iv, refresh_token_tag')
    .eq('organization_id', organizationId)
    .maybeSingle();
  if (!row) return null;

  try {
    const refreshToken = await decryptRefreshToken(
      row.refresh_token_ciphertext,
      row.refresh_token_iv,
      row.refresh_token_tag
    );
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: (Deno.env.get('GOOGLE_CLIENT_ID') || '').trim(),
        client_secret: (Deno.env.get('GOOGLE_CLIENT_SECRET') || '').trim(),
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }),
    });
    const tokens = await res.json();
    return res.ok && tokens.access_token ? { email: row.email, accessToken: tokens.access_token } : null;
  } catch {
    return null;
  }
}

export async function sendViaGmail(
  sender: GmailSender,
  mail: { to: string; subject: string; html: string; fromName: string }
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const mime = [
    `From: ${encodedWord(oneLine(mail.fromName))} <${oneLine(sender.email)}>`,
    `To: ${oneLine(mail.to)}`,
    `Subject: ${encodedWord(oneLine(mail.subject))}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64(mail.html).replace(/.{76}/g, '$&\r\n'),
  ].join('\r\n');

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${sender.accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw: base64(mime).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }),
  });
  const body = await res.json().catch(() => ({}));
  return res.ok ? { ok: true, id: body.id } : { ok: false, error: body?.error?.message || `Gmail returned ${res.status}` };
}

/** Sends nothing: an empty message is rejected with 400 when Gmail access works, 401/403 when it does not. */
export async function probeGmail(sender: GmailSender): Promise<{ ready: boolean; status: number; detail: string }> {
  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${sender.accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw: '' }),
  });
  const body = await res.json().catch(() => ({}));
  return { ready: res.status === 400, status: res.status, detail: String(body?.error?.message || '').slice(0, 200) };
}
