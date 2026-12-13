import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

const STATIC_ORIGINS = [
  'https://nminfotech.in',
  'https://app.nminfotech.in',
  'https://digikhojindia.online',
  'https://www.digikhojindia.online',
  'http://localhost:5173',
  'http://localhost:4173',
];

// Every query below is scoped by organization_id after authorizeOrg() has passed.
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function corsFor(req: Request): Record<string, string> {
  const origin = req.headers.get('origin');
  const configured = (Deno.env.get('ALLOWED_ORIGINS') || '').split(',').map((o) => o.trim()).filter(Boolean);
  const allowed =
    !!origin &&
    (STATIC_ORIGINS.includes(origin) ||
      configured.includes(origin) ||
      /^https:\/\/[a-z0-9.-]+\.(pages|workers)\.dev$/i.test(origin));
  return {
    'Access-Control-Allow-Origin': allowed ? (origin as string) : STATIC_ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

export function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsFor(req), 'Content-Type': 'application/json' },
  });
}

export interface AuthContext {
  admin: SupabaseClient;
  userId: string;
  userEmail: string;
}

/**
 * Verifies the caller's JWT and that they belong to the organization, using the same
 * public.is_org_member() rule the database policies use.
 */
export async function authorizeOrg(req: Request, organizationId: unknown): Promise<AuthContext | Response> {
  const header = req.headers.get('Authorization') || '';
  if (!header.startsWith('Bearer ')) return json(req, { error: 'Sign in required' }, 401);
  if (typeof organizationId !== 'string' || !UUID_RE.test(organizationId)) {
    return json(req, { error: 'A valid organizationId is required' }, 400);
  }

  const url = Deno.env.get('SUPABASE_URL') || '';
  const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY') || '', {
    global: { headers: { Authorization: header } },
  });
  const { data, error } = await userClient.auth.getUser();
  if (error || !data.user) return json(req, { error: 'Invalid session' }, 401);

  const { data: isMember, error: memberErr } = await userClient.rpc('is_org_member', {
    target_org_id: organizationId,
  });
  if (memberErr || isMember !== true) return json(req, { error: 'You do not have access to this company' }, 403);

  return {
    admin: createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''),
    userId: data.user.id,
    userEmail: data.user.email || '',
  };
}

export async function readOrgSettings(admin: SupabaseClient, organizationId: string): Promise<Record<string, any>> {
  const { data, error } = await admin.from('organizations').select('settings').eq('id', organizationId).maybeSingle();
  if (error) throw new Error('Could not read company settings');
  return data?.settings && typeof data.settings === 'object' ? (data.settings as Record<string, any>) : {};
}

/** Read-modify-write of organizations.settings. The legacy browser token is dropped on every write. */
export async function updateOrgSettings(
  admin: SupabaseClient,
  organizationId: string,
  mutate: (settings: Record<string, any>) => void
): Promise<void> {
  const settings = await readOrgSettings(admin, organizationId);
  delete settings.googleAccessToken;
  mutate(settings);
  const { error } = await admin.from('organizations').update({ settings }).eq('id', organizationId);
  if (error) throw new Error('Could not save company settings');
}
