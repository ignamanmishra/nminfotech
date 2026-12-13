import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

/**
 * Google answers "not found" for this review, so the panel hides it. The note lasts a day and is
 * renewed while Google keeps saying so.
 */
export async function markReviewGone(
  admin: SupabaseClient,
  organizationId: string,
  locationId: string | null,
  reviewId: string
): Promise<void> {
  await admin.from('gmb_sync_jobs').upsert(
    {
      organization_id: organizationId,
      location_id: locationId,
      job_type: 'reply_refused',
      status: 'completed',
      idempotency_key: `noreply:${reviewId}`,
      created_at: new Date().toISOString(),
    },
    { onConflict: 'idempotency_key' }
  );
}
