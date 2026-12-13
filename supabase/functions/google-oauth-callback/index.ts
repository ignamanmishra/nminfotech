// Called by the signed-in app (not by Google directly) with the code and state Google returned,
// so a sign-in link started by one user cannot attach someone else's Google account.
import { authorizeOrg, corsFor, json, updateOrgSettings } from '../_shared/gmb-http.ts';
import { GMAIL_SEND_SCOPE } from '../_shared/gmail-sender.ts';
import { encryptRefreshToken, sha256Hex } from '../_shared/google-token.ts';

function idTokenClaims(idToken: string | undefined): { email?: string; sub?: string } {
  if (!idToken) return {};
  try {
    const part = idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, '=')));
  } catch {
    return {};
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsFor(req) });
  try {
    const { organizationId, code, state, redirectUri } = await req.json();
    const auth = await authorizeOrg(req, organizationId);
    if (auth instanceof Response) return auth;
    if (typeof code !== 'string' || typeof state !== 'string' || typeof redirectUri !== 'string') {
      return json(req, { error: 'code, state and redirectUri are required' }, 400);
    }

    // Single use: claim the state before exchanging the code.
    const { data: claimed } = await auth.admin
      .from('google_oauth_states')
      .update({ consumed_at: new Date().toISOString() })
      .eq('state_hash', await sha256Hex(state))
      .eq('organization_id', organizationId)
      .eq('user_id', auth.userId)
      .is('consumed_at', null)
      .gt('expires_at', new Date().toISOString())
      .select('id, flow')
      .maybeSingle();
    if (!claimed) return json(req, { error: 'This Google sign-in link expired. Please connect again.' }, 400);

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: (Deno.env.get('GOOGLE_CLIENT_ID') || '').trim(),
        client_secret: (Deno.env.get('GOOGLE_CLIENT_SECRET') || '').trim(),
        code,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokens = await tokenRes.json();
    if (!tokenRes.ok) {
      return json(req, { error: `Google sign-in failed (${tokens.error || tokenRes.status})` }, 400);
    }
    if (!tokens.refresh_token) {
      return json(req, { error: 'Google did not grant offline access. Please connect again.' }, 400);
    }
    const scopes = String(tokens.scope || '').split(' ').filter(Boolean);

    if (claimed.flow === 'gmail') {
      const email = idTokenClaims(tokens.id_token).email;
      if (!email || !scopes.includes(GMAIL_SEND_SCOPE)) {
        return json(req, { error: 'Permission to send email was not granted. Verify again and allow it.' }, 400);
      }
      const secret = await encryptRefreshToken(tokens.refresh_token);
      const { error: saveError } = await auth.admin.from('org_email_senders').upsert({
        organization_id: organizationId,
        email,
        refresh_token_ciphertext: secret.ciphertext,
        refresh_token_iv: secret.iv,
        refresh_token_tag: secret.tag,
        connected_by: auth.userId,
        updated_at: new Date().toISOString(),
      });
      if (saveError) return json(req, { error: 'Could not save the sender email' }, 500);
      await updateOrgSettings(auth.admin, organizationId, (s) => {
        s.escalationConfig = { ...(s.escalationConfig || {}), verifiedSenderEmail: email };
      });
      return json(req, { purpose: 'gmail', email });
    }
    if (!scopes.includes('https://www.googleapis.com/auth/business.manage')) {
      return json(req, { error: 'Business Profile permission was not granted. Connect again and allow it.' }, 400);
    }

    const claims = idTokenClaims(tokens.id_token);
    const enc = await encryptRefreshToken(tokens.refresh_token);
    const row = {
      organization_id: organizationId,
      google_account_email: claims.email || null,
      google_subject: claims.sub || null,
      refresh_token_ciphertext: enc.ciphertext,
      refresh_token_iv: enc.iv,
      refresh_token_tag: enc.tag,
      scopes,
      connection_status: 'connected',
      last_error_code: null,
      connected_by: auth.userId,
      updated_at: new Date().toISOString(),
    };

    const { data: existing } = await auth.admin
      .from('google_oauth_connections')
      .select('id')
      .eq('organization_id', organizationId)
      .eq('google_subject', claims.sub || '')
      .limit(1)
      .maybeSingle();

    const saved = existing
      ? await auth.admin.from('google_oauth_connections').update(row).eq('id', existing.id).select('id').single()
      : await auth.admin.from('google_oauth_connections').insert(row).select('id').single();
    if (saved.error || !saved.data) return json(req, { error: 'Could not save the Google connection' }, 500);

    return json(req, { connectionId: saved.data.id, email: claims.email || null });
  } catch (err) {
    return json(req, { error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
