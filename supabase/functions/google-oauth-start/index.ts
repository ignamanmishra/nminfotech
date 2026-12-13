import { authorizeOrg, corsFor, json } from '../_shared/gmb-http.ts';
import { sha256Hex } from '../_shared/google-token.ts';
import { GMAIL_SEND_SCOPE } from '../_shared/gmail-sender.ts';

const SCOPES = 'openid email https://www.googleapis.com/auth/business.manage';

export function isValidRedirectUri(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    return (url.protocol === 'https:' || local) && url.pathname === '/accounts/gmb' && !url.search && !url.hash;
  } catch {
    return false;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsFor(req) });
  try {
    const { organizationId, redirectUri, purpose } = await req.json();
    // 'gmail' verifies the company's alert sender; anything else connects Google Business.
    const flow = purpose === 'gmail' ? 'gmail' : 'gmb';
    const auth = await authorizeOrg(req, organizationId);
    if (auth instanceof Response) return auth;
    if (!isValidRedirectUri(redirectUri)) return json(req, { error: 'Invalid redirect address' }, 400);

    const clientId = (Deno.env.get('GOOGLE_CLIENT_ID') || '').trim();
    if (!clientId) return json(req, { error: 'GOOGLE_CLIENT_ID secret is not configured' }, 503);

    const state = `${flow}_${crypto.randomUUID()}${crypto.randomUUID()}`;
    const { error } = await auth.admin.from('google_oauth_states').insert({
      state_hash: await sha256Hex(state),
      organization_id: organizationId,
      user_id: auth.userId,
      flow,
      expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    });
    if (error) return json(req, { error: 'Could not start Google sign-in' }, 500);

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.search = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      access_type: 'offline',
      prompt: 'consent select_account',
      scope: flow === 'gmail' ? `openid email ${GMAIL_SEND_SCOPE}` : SCOPES,
      state,
    }).toString();

    return json(req, { authUrl: authUrl.toString() });
  } catch (err) {
    return json(req, { error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
