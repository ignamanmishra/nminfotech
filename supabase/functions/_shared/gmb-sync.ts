import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getValidGoogleAccessToken } from './google-token.ts';
import { escalateNewLowStarReviews } from './gmb-escalation.ts';
import { publishAutoReplies } from './gmb-autoreply.ts';
import { markReviewGone } from './gmb-gone.ts';

/** Pulls a company's reviews from Google, then runs its alerts and any auto-publish it switched on. */
export async function syncOrganizationReviews(
  supabaseAdmin: SupabaseClient,
  organizationId: string,
  { locationId, force, minIntervalMs = 60_000 }: { locationId?: string; force?: boolean; minIntervalMs?: number } = {}
): Promise<{ synced: number; escalated: number; replied: number }> {
    const startedAt = Date.now();
    let locQuery = supabaseAdmin
      .from('gmb_locations')
      .select('id, organization_id, external_location_id, google_connection_id, google_location_resource_name, last_reviews_synced_at')
      .eq('organization_id', organizationId)
      .eq('is_linked', true);

    if (locationId) locQuery = locQuery.eq('id', locationId);
    const { data: locations } = await locQuery;

    if (!locations || locations.length === 0) {
      return { synced: 0, escalated: 0, replied: 0 };
    }

    let totalUpserted = 0;
    // What Google itself reported, so a missing review can be traced to Google or to us.
    const seen: string[] = [];
    for (const loc of locations) {
      if (!loc.google_connection_id) continue;
      if (!force && loc.last_reviews_synced_at && Date.now() - Date.parse(loc.last_reviews_synced_at) < minIntervalMs) {
        continue;
      }
      const tokenRes = await getValidGoogleAccessToken(supabaseAdmin, loc.google_connection_id, organizationId);
      if ('error' in tokenRes) {
        await supabaseAdmin
          .from('gmb_locations')
          .update({ review_sync_status: 'error', review_sync_error: tokenRes.error })
          .eq('id', loc.id);
        continue;
      }

      const resourceName = loc.google_location_resource_name || loc.external_location_id;
      let pageToken: string | undefined;
      let pages = 0;
      let syncError: string | null = null;
      const liveIds: string[] = [];
      const unanswered: Array<{ id: string; name: string }> = [];
      let googleTotal: number | null = null;
      do {
        const url = new URL(`https://mybusiness.googleapis.com/v4/${resourceName}/reviews`);
        url.searchParams.set('pageSize', '50');
        if (pageToken) url.searchParams.set('pageToken', pageToken);

        const gRes = await fetch(url.toString(), {
          headers: { Authorization: `Bearer ${tokenRes.accessToken}` },
        });
        if (!gRes.ok) {
          syncError = `Google returned ${gRes.status} while loading reviews`;
          break;
        }
        const gJson = await gRes.json();
        const reviews = Array.isArray(gJson.reviews) ? gJson.reviews : [];
        if (pages === 0) {
          googleTotal = typeof gJson.totalReviewCount === 'number' ? gJson.totalReviewCount : null;
          seen.push(`google_total=${gJson.totalReviewCount ?? reviews.length}; newest=${reviews[0]?.updateTime || 'none'}`);
        }

        if (reviews.length > 0) {
          const rows = reviews.map((r: any) => ({
            organization_id: organizationId,
            location_id: loc.id,
            external_review_id: r.reviewId || r.name,
            google_review_name: r.name || null,
            reviewer_name: r.reviewer?.displayName || 'Google User',
            reviewer_photo_url: r.reviewer?.profilePhotoUrl || null,
            reviewer_is_anonymous: Boolean(r.reviewer?.isAnonymous),
            star_rating: r.starRating || 'FIVE',
            comment: r.comment || null,
            review_create_time: r.createTime || null,
            review_update_time: r.updateTime || r.createTime || null,
            reply_comment: r.reviewReply?.comment || null,
            reply_update_time: r.reviewReply?.updateTime || null,
            raw_google_data: r,
            synced_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }));

          const { error: upsertError } = await supabaseAdmin
            .from('google_reviews')
            .upsert(rows, { onConflict: 'organization_id,location_id,external_review_id' });
          if (upsertError) {
            syncError = 'Could not save reviews';
            break;
          }
          totalUpserted += rows.length;
          unanswered.push(
            ...rows
              .filter((r: any) => !r.reply_comment && r.google_review_name)
              .map((r: any) => ({ id: r.external_review_id, name: r.google_review_name }))
          );
          liveIds.push(...rows.map((r: { external_review_id: string }) => r.external_review_id));
        }

        pageToken = gJson.nextPageToken;
        pages++;
      } while (pageToken && pages < 20);

      // A review deleted on Google is deleted here too. Only after every page loaded without an error,
      // so a partial answer can never remove reviews that still exist.
      if (!syncError && !pageToken && liveIds.length > 0) {
        const { data: stored } = await supabaseAdmin
          .from('google_reviews')
          .select('id, external_review_id')
          .eq('organization_id', organizationId)
          .eq('location_id', loc.id);
        const live = new Set(liveIds);
        const gone = (stored || []).filter((r) => !live.has(r.external_review_id)).map((r) => r.id);
        if (gone.length > 0) await supabaseAdmin.from('google_reviews').delete().in('id', gone);
      }

      // Google sometimes keeps listing a deleted review: the list is then longer than its own total.
      // Asking for each unanswered one by name finds it.
      if (!syncError && !pageToken && googleTotal !== null && liveIds.length > googleTotal) {
        for (const ghost of unanswered.slice(0, 20)) {
          const res = await fetch(`https://mybusiness.googleapis.com/v4/${ghost.name}`, {
            headers: { Authorization: `Bearer ${tokenRes.accessToken}` },
          });
          if (res.status !== 404) continue;
          const { data: row } = await supabaseAdmin
            .from('google_reviews')
            .select('id')
            .eq('organization_id', organizationId)
            .eq('location_id', loc.id)
            .eq('external_review_id', ghost.id)
            .maybeSingle();
          if (row) await markReviewGone(supabaseAdmin, organizationId, loc.id, row.id);
        }
      }

      await supabaseAdmin
        .from('gmb_locations')
        .update({
          last_reviews_synced_at: new Date().toISOString(),
          review_sync_status: syncError ? 'error' : 'synced',
          review_sync_error: syncError,
        })
        .eq('id', loc.id);
    }

    await supabaseAdmin.from('gmb_sync_logs').insert({
      organization_id: organizationId,
      operation: 'reviews_sync',
      status: 'success',
      error_description: seen.join(' | ') || null,
      execution_duration_ms: Date.now() - startedAt,
    });

    // Alert the team first, so they hear about a complaint even before a reply goes out.
    const escalated = await escalateNewLowStarReviews(supabaseAdmin, organizationId);
    const replied = await publishAutoReplies(supabaseAdmin, organizationId);

    return { synced: totalUpserted, escalated, replied };
}
