// Server-side source of truth for the GMB screens. Every action is authorized with is_org_member()
// and scoped by organization_id before the service role touches data.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { authorizeOrg, corsFor, json, readOrgSettings, updateOrgSettings, UUID_RE } from '../_shared/gmb-http.ts';
import { escalateReview } from '../_shared/gmb-escalation.ts';
import { getValidGoogleAccessToken } from '../_shared/google-token.ts';

const LOCATION_COLUMNS =
  'id, external_location_id, location_name, category, address, phone, website_url, is_verified, is_linked, settings, business_id, google_connection_id, last_reviews_synced_at, review_sync_status, review_sync_error';
const PAGE = 1000;

const asUuid = (value: unknown) => (typeof value === 'string' && UUID_RE.test(value) ? value : null);
const text = (value: unknown, max = 500) => (typeof value === 'string' ? value.slice(0, max) : '');

function locationRow(organizationId: string, loc: Record<string, any>) {
  return {
    organization_id: organizationId,
    external_location_id: text(loc.externalLocationId) || text(loc.id),
    location_name: text(loc.locationName) || 'Google Business Profile',
    category: text(loc.category) || 'GOOGLE BUSINESS PROFILE',
    address: text(loc.address),
    phone: text(loc.phone),
    website_url: text(loc.websiteUrl),
    is_verified: loc.isVerified !== false,
    is_linked: loc.isLinked !== false,
    business_id: asUuid(loc.assignedBusinessId),
    settings: loc.settings && typeof loc.settings === 'object' ? loc.settings : {},
  };
}

async function allReviews(admin: SupabaseClient, organizationId: string) {
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; from < 20 * PAGE; from += PAGE) {
    const { data, error } = await admin
      .from('google_reviews')
      .select('id, location_id, reviewer_name, star_rating, comment, review_create_time, review_update_time, reply_comment')
      .eq('organization_id', organizationId)
      .order('review_update_time', { ascending: false })
      .order('id')
      .range(from, from + PAGE - 1);
    if (error) throw new Error('Could not load reviews');
    rows.push(...(data || []));
    if (!data || data.length < PAGE) break;
  }
  return rows;
}

async function googleGet(url: string, accessToken: string): Promise<Record<string, any>> {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.error?.message || `Google API returned ${res.status}`);
  return body;
}

async function discoverLocations(accessToken: string) {
  const accounts: { name: string }[] = [];
  let pageToken = '';
  do {
    const body = await googleGet(
      `https://mybusinessaccountmanagement.googleapis.com/v1/accounts?pageSize=20${pageToken ? `&pageToken=${pageToken}` : ''}`,
      accessToken
    );
    accounts.push(...(body.accounts || []));
    pageToken = body.nextPageToken || '';
  } while (pageToken);

  const found = new Map<string, Record<string, unknown>>();
  for (const account of accounts) {
    let next = '';
    do {
      const body = await googleGet(
        `https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?pageSize=100&readMask=name,title,storefrontAddress,phoneNumbers,websiteUri,categories${next ? `&pageToken=${next}` : ''}`,
        accessToken
      );
      for (const l of body.locations || []) {
        const resource = `${account.name}/${l.name}`;
        const addr = l.storefrontAddress || {};
        found.set(l.name, {
          externalLocationId: resource,
          locationName: l.title || 'Google Business Profile',
          category: String(l.categories?.primaryCategory?.displayName || 'Google Business Profile').toUpperCase(),
          address: [...(addr.addressLines || []), addr.locality, addr.administrativeArea, addr.postalCode]
            .filter(Boolean)
            .join(', '),
          phone: l.phoneNumbers?.primaryPhone || '',
          websiteUrl: l.websiteUri || '',
        });
      }
      next = body.nextPageToken || '';
    } while (next);
  }
  return Array.from(found.values()) as Array<Record<string, string>>;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsFor(req) });
  try {
    const body = await req.json();
    const { action, organizationId } = body;
    const auth = await authorizeOrg(req, organizationId);
    if (auth instanceof Response) return auth;
    const { admin } = auth;
    const own = (table: string) => admin.from(table);

    switch (action) {
      case 'state': {
        const [locations, reviews, settings, connections, refused] = await Promise.all([
          own('gmb_locations').select(LOCATION_COLUMNS).eq('organization_id', organizationId).order('location_name'),
          allReviews(admin, organizationId),
          readOrgSettings(admin, organizationId),
          own('google_oauth_connections').select('id, connection_status').eq('organization_id', organizationId),
          own('gmb_sync_jobs')
            .select('idempotency_key')
            .eq('organization_id', organizationId)
            .eq('job_type', 'reply_refused')
            .gt('created_at', new Date(Date.now() - 24 * 3600_000).toISOString()),
        ]);
        if (locations.error) throw new Error('Could not load profiles');
        // Reviews Google answers "not found" for are no longer live, so they are not shown.
        const gone = new Set((refused.data || []).map((job) => String(job.idempotency_key).replace('noreply:', '')));
        return json(req, {
          locations: locations.data || [],
          reviews: reviews.filter((r: { id: string }) => !gone.has(r.id)),
          autoPilot: settings.gmbAutoPilot !== false,
          escalatedIds: settings.gmbEscalatedIds || {},
          deptEscalations: settings.gmbDeptEscalations || {},
          connections: connections.data || [],
        });
      }

      case 'discover': {
        const connectionId = asUuid(body.connectionId);
        if (!connectionId) return json(req, { error: 'connectionId is required' }, 400);
        const token = await getValidGoogleAccessToken(admin, connectionId, organizationId);
        if ('error' in token) return json(req, { error: token.error }, 400);
        const profiles = await discoverLocations(token.accessToken);

        // Re-link already saved profiles that this Google account manages.
        for (const profile of profiles) {
          await own('gmb_locations')
            .update({
              google_connection_id: connectionId,
              google_location_resource_name: profile.externalLocationId,
              review_sync_error: null,
              last_reviews_synced_at: null,
            })
            .eq('organization_id', organizationId)
            .eq('external_location_id', profile.externalLocationId);
        }
        return json(req, { profiles });
      }

      case 'link': {
        const connectionId = asUuid(body.connectionId);
        const chosen: Record<string, any>[] = Array.isArray(body.locations) ? body.locations.slice(0, 200) : [];
        const { data: conn } = await own('google_oauth_connections')
          .select('id')
          .eq('id', connectionId || '00000000-0000-0000-0000-000000000000')
          .eq('organization_id', organizationId)
          .maybeSingle();
        if (!conn || chosen.length === 0) return json(req, { error: 'Select at least one profile' }, 400);
        const rows = chosen
          .filter((l) => String(l.externalLocationId || '').startsWith('accounts/'))
          .map((l) => ({
            ...locationRow(organizationId, l),
            google_connection_id: conn.id,
            google_location_resource_name: text(l.externalLocationId),
            updated_at: new Date().toISOString(),
          }));
        const { error } = await own('gmb_locations').upsert(rows, { onConflict: 'organization_id,external_location_id' });
        if (error) return json(req, { error: 'Could not save the selected profiles' }, 500);
        return json(req, { linked: rows.length });
      }

      case 'update_location': {
        const id = asUuid(body.id);
        if (!id) return json(req, { error: 'id is required' }, 400);
        const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
        if ('businessId' in body) patch.business_id = asUuid(body.businessId);
        if (typeof body.isLinked === 'boolean') patch.is_linked = body.isLinked;
        if (body.settings && typeof body.settings === 'object') {
          const { data: current } = await own('gmb_locations')
            .select('settings')
            .eq('id', id)
            .eq('organization_id', organizationId)
            .maybeSingle();
          const before = current?.settings || {};
          const next = { ...body.settings };
          for (const key of ['autoPublishPositive', 'autoPublishNegative']) {
            next[`${key}Since`] = next[key] ? (before[key] && before[`${key}Since`]) || new Date().toISOString() : null;
          }
          patch.settings = next;
        }
        const { error } = await own('gmb_locations').update(patch).eq('id', id).eq('organization_id', organizationId);
        if (error) return json(req, { error: 'Could not update the profile' }, 500);
        return json(req, { ok: true });
      }

      case 'delete_location':
      case 'disconnect_all': {
        let query = own('gmb_locations').select('id, external_location_id').eq('organization_id', organizationId);
        if (action === 'delete_location') {
          const id = asUuid(body.id);
          if (!id) return json(req, { error: 'id is required' }, 400);
          query = query.eq('id', id);
        }
        const { data: targets, error } = await query;
        if (error) return json(req, { error: 'Could not find the profile' }, 500);
        const ids = (targets || []).map((t) => t.id);
        const extIds = new Set((targets || []).map((t) => t.external_location_id));

        // Panel data only. Nothing is changed on Google Maps.
        if (ids.length > 0) {
          const reviewsDel = await own('google_reviews').delete().eq('organization_id', organizationId).in('location_id', ids);
          const locDel = await own('gmb_locations').delete().eq('organization_id', organizationId).in('id', ids);
          if (reviewsDel.error || locDel.error) return json(req, { error: 'Could not delete the profile' }, 500);
        }
        if (action === 'disconnect_all') {
          await own('google_oauth_connections').delete().eq('organization_id', organizationId);
        }
        await updateOrgSettings(admin, organizationId, (s) => {
          s.gmbLocations =
            action === 'disconnect_all'
              ? []
              : (Array.isArray(s.gmbLocations) ? s.gmbLocations : []).filter(
                  (l: Record<string, any>) => !extIds.has(l.externalLocationId || l.id)
                );
        });
        return json(req, { deleted: ids.length });
      }

      // Google's own "write a review" link, used for the QR standee.
      case 'review_link': {
        const id = asUuid(body.id);
        if (!id) return json(req, { error: 'id is required' }, 400);
        const { data: loc } = await own('gmb_locations')
          .select('external_location_id, google_connection_id')
          .eq('id', id)
          .eq('organization_id', organizationId)
          .maybeSingle();
        if (!loc) return json(req, { error: 'Profile not found' }, 404);
        if (!loc.google_connection_id) return json(req, { error: 'Connect Google first.' }, 400);
        const token = await getValidGoogleAccessToken(admin, loc.google_connection_id, organizationId);
        if ('error' in token) return json(req, { error: token.error }, 400);
        const name = String(loc.external_location_id).replace(/^accounts\/[^/]+\//, '');
        const info = await googleGet(
          `https://mybusinessbusinessinformation.googleapis.com/v1/${name}?readMask=metadata`,
          token.accessToken
        );
        return json(req, { url: info.metadata?.newReviewUri || null });
      }

      case 'set_autopilot': {
        await updateOrgSettings(admin, organizationId, (s) => {
          s.gmbAutoPilot = body.value === true;
        });
        return json(req, { ok: true });
      }

      case 'save_alerts': {
        // The browser may not update organizations (only platform admins can), so it is saved here.
        const userClient = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_ANON_KEY') || '', {
          global: { headers: { Authorization: req.headers.get('Authorization') || '' } },
        });
        const { data: isDirector } = await userClient.rpc('is_org_director', { target_org_id: organizationId });
        if (isDirector !== true) return json(req, { error: 'Only the director can change alert settings.' }, 403);

        const recipientEmails = [
          ...new Set(
            (Array.isArray(body.recipientEmails) ? body.recipientEmails : [])
              .filter((e: unknown): e is string => typeof e === 'string')
              .map((e: string) => e.trim().toLowerCase())
              .filter((e: string) => /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(e))
          ),
        ].slice(0, 20);
        await updateOrgSettings(admin, organizationId, (s) => {
          s.escalationConfig = {
            ...(s.escalationConfig || {}),
            recipientEmails,
            escalateLowStarGmb: body.escalateLowStarGmb === true,
            escalateNegativeComments: body.escalateNegativeComments === true,
            escalateInactivity2Days: body.escalateInactivity2Days === true,
          };
        });
        return json(req, { recipientEmails });
      }

      case 'email_sender': {
        const { data: sender } = await own('org_email_senders')
          .select('email')
          .eq('organization_id', organizationId)
          .maybeSingle();
        return json(req, { email: sender?.email || null });
      }

      case 'escalate': {
        const reviewId = asUuid(body.reviewId);
        if (!reviewId) return json(req, { error: 'reviewId is required' }, 400);
        let { data: review } = await own('google_reviews')
          .select('id, location_id, reviewer_name, star_rating, comment, review_create_time, review_update_time, reply_comment')
          .eq('id', reviewId)
          .eq('organization_id', organizationId)
          .maybeSingle();
        let businessName = 'Google Business Profile';
        if (review) {
          const { data: loc } = await own('gmb_locations')
            .select('location_name')
            .eq('id', review.location_id)
            .eq('organization_id', organizationId)
            .maybeSingle();
          businessName = loc?.location_name || businessName;
        } else {
          // Reviews entered by hand live in public.reviews.
          const { data: manual } = await own('reviews')
            .select('id, reviewer_name, rating, review_text, review_date, businesses!inner(name, organization_id)')
            .eq('id', reviewId)
            .eq('businesses.organization_id', organizationId)
            .maybeSingle();
          if (!manual) return json(req, { error: 'Review not found' }, 404);
          businessName = (manual as any).businesses?.name || 'Business';
          review = {
            id: manual.id,
            location_id: null,
            reviewer_name: manual.reviewer_name,
            star_rating: ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'][Math.min(5, Math.max(1, Number(manual.rating) || 1)) - 1],
            comment: manual.review_text,
            review_create_time: manual.review_date,
            review_update_time: manual.review_date,
            reply_comment: null,
          };
        }
        const result = await escalateReview(admin, {
          organizationId,
          review,
          businessName,
          kind: body.kind === 'director' ? 'director' : 'department',
          fallbackEmail: auth.userEmail,
        });
        return json(req, result);
      }

      default:
        return json(req, { error: 'Unknown action' }, 400);
    }
  } catch (err) {
    return json(req, { error: err instanceof Error ? err.message : 'Internal server error' }, 500);
  }
});
