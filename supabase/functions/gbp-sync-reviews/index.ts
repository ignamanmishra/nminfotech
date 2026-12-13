import { authorizeOrg, corsFor, json, UUID_RE } from '../_shared/gmb-http.ts';
import { syncOrganizationReviews } from '../_shared/gmb-sync.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsFor(req) });
  try {
    const { organizationId, locationId, force } = await req.json();
    const auth = await authorizeOrg(req, organizationId);
    if (auth instanceof Response) return auth;
    const result = await syncOrganizationReviews(auth.admin, organizationId, {
      locationId: typeof locationId === 'string' && UUID_RE.test(locationId) ? locationId : undefined,
      force: Boolean(force),
    });
    return json(req, { success: true, ...result });
  } catch (err) {
    return json(req, { error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
