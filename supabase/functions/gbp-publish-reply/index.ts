import { getValidGoogleAccessToken } from '../_shared/google-token.ts';
import { authorizeOrg, corsFor, json } from '../_shared/gmb-http.ts';

async function readGoogleError(res: Response): Promise<string> {
  const text = await res.text();
  try {
    const { error } = JSON.parse(text);
    const reasons = (error?.details || [])
      .flatMap((d: { reason?: string; errorDetails?: Array<{ message?: string }> }) => [d.reason, ...(d.errorDetails || []).map((e) => e.message)])
      .filter(Boolean);
    return [error?.message || error?.status, ...reasons].filter(Boolean).join(' | ') || text.slice(0, 300);
  } catch {
    return text.slice(0, 300);
  }
}

function explain(status: number, failure: string): string {
  if (status === 404) return 'This review is no longer on Google (it was deleted or removed), so it cannot be replied to.';
  if (status === 429) return 'Google is limiting requests right now. Please try again after a minute.';
  if (status >= 500) return 'Google did not respond. Please try again after a minute.';
  if (status === 401 || status === 403) {
    return `Google did not allow this reply. Check that this Business Profile is verified and the connected Google account is its owner or manager. Google says: ${failure}`;
  }
  return `Google did not accept the reply. Google says: ${failure}`;
}

Deno.serve(async (req: Request) => {
  const corsHeaders = corsFor(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { organizationId, reviewId, reviewName, replyComment } = await req.json();
    const auth = await authorizeOrg(req, organizationId);
    if (auth instanceof Response) return auth;
    const supabaseAdmin = auth.admin;

    const comment = typeof replyComment === 'string' ? replyComment.trim() : '';
    if ((!reviewId && !reviewName) || !comment || comment.length > 4096) {
      return json(req, { error: 'A review and a reply of up to 4096 characters are required' }, 400);
    }

    const isUuid = typeof reviewId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reviewId);
    let reviewRow: { id: string; google_review_name: string | null; location_id: string } | null = null;
    if (isUuid) {
      const { data } = await supabaseAdmin
        .from('google_reviews')
        .select('id, google_review_name, location_id')
        .eq('id', reviewId)
        .eq('organization_id', organizationId)
        .maybeSingle();
      reviewRow = data;
    } else if (typeof reviewName === 'string' && reviewName.startsWith('accounts/')) {
      const { data } = await supabaseAdmin
        .from('google_reviews')
        .select('id, google_review_name, location_id')
        .eq('google_review_name', reviewName)
        .eq('organization_id', organizationId)
        .maybeSingle();
      reviewRow = data;
    }

    const targetReviewName = reviewRow?.google_review_name || (typeof reviewName === 'string' && reviewName.startsWith('accounts/') ? reviewName : null);
    if (!reviewRow || !targetReviewName) {
      return new Response(JSON.stringify({ error: 'Review not found for organization' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let locQuery = supabaseAdmin
      .from('gmb_locations')
      .select('google_connection_id')
      .eq('organization_id', organizationId)
      .not('google_connection_id', 'is', null);
    if (reviewRow?.location_id) {
      locQuery = locQuery.eq('id', reviewRow.location_id);
    }
    const { data: loc } = await locQuery.limit(1).maybeSingle();

    let googleConnectionId = loc?.google_connection_id || null;
    if (!googleConnectionId) {
      const { data: conn } = await supabaseAdmin
        .from('google_oauth_connections')
        .select('id')
        .eq('organization_id', organizationId)
        .eq('connection_status', 'connected')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      googleConnectionId = conn?.id || null;
    }

    let accessToken: string | null = null;
    if (googleConnectionId) {
      const tokenRes = await getValidGoogleAccessToken(supabaseAdmin, googleConnectionId, organizationId);
      if ('accessToken' in tokenRes) {
        accessToken = tokenRes.accessToken;
      }
    }

    if (!accessToken) {
      return new Response(JSON.stringify({ error: 'Google connection not linked to location. Please reconnect GMB.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const putReply = () =>
      fetch(`https://mybusiness.googleapis.com/v4/${targetReviewName}/reply`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ comment }),
      });

    let gRes = await putReply();
    // Google's short outages and per-minute limits usually pass on a second try.
    if (gRes.status === 429 || gRes.status >= 500) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      gRes = await putReply();
    }

    if (!gRes.ok) {
      const failure = await readGoogleError(gRes);
      console.error('gbp-publish-reply', gRes.status, failure);
      await supabaseAdmin.from('gmb_sync_logs').insert({
        organization_id: organizationId,
        location_id: reviewRow.location_id,
        operation: 'reply_published',
        status: 'failed',
        safe_error_code: `google_${gRes.status}`,
        error_description: failure.slice(0, 500),
      });
      if (gRes.status === 404) {
        // Remembered for a day, so the card says so instead of offering the same failing button.
        await supabaseAdmin.from('gmb_sync_jobs').upsert(
          {
            organization_id: organizationId,
            location_id: reviewRow.location_id,
            job_type: 'reply_refused',
            status: 'completed',
            idempotency_key: `noreply:${reviewRow.id}`,
            created_at: new Date().toISOString(),
          },
          { onConflict: 'idempotency_key' }
        );
      }
      return json(req, { error: explain(gRes.status, failure) }, gRes.status === 429 || gRes.status >= 500 ? 502 : 422);
    }

    const nowIso = new Date().toISOString();
    await supabaseAdmin
      .from('google_reviews')
      .update({ reply_comment: comment, reply_update_time: nowIso, updated_at: nowIso })
      .eq('id', reviewRow.id);

    await supabaseAdmin.from('gmb_sync_logs').insert({
      organization_id: organizationId,
      location_id: reviewRow.location_id,
      operation: 'reply_published',
      status: 'success',
    });

    return new Response(JSON.stringify({ success: true, replyUpdateTime: nowIso }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
