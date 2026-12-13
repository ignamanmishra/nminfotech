// Run by the database scheduler, so reviews, alerts and replies work while nobody is signed in.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { syncOrganizationReviews } from '../_shared/gmb-sync.ts';
import { getGmailSender, probeGmail } from '../_shared/gmail-sender.ts';
import { writeReply } from '../_shared/gmb-autoreply.ts';

Deno.serve(async (req: Request) => {
  const admin = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '');
  const { data: cron } = await admin.from('internal_cron').select('secret').maybeSingle();
  if (!cron?.secret || req.headers.get('x-cron-secret') !== cron.secret) {
    return new Response('Forbidden', { status: 401 });
  }

  // Health check for operators: tests Gmail access and previews reply text. Sends and publishes nothing.
  const body = await req.json().catch(() => ({}));
  if (body.check) {
    const { data: senders } = await admin.from('org_email_senders').select('organization_id, email');
    const gmail = [];
    for (const row of senders || []) {
      const sender = await getGmailSender(admin, row.organization_id);
      gmail.push({ email: row.email, ...(sender ? await probeGmail(sender) : { ready: false, detail: 'No access token' }) });
    }
    const { data: profile } = await admin
      .from('gmb_locations')
      .select('id, location_name, phone, google_connection_id, settings')
      .eq('is_linked', true)
      .limit(1)
      .maybeSingle();
    const sample = async (star_rating: string, comment: string) => {
      let fallbackReason: string | null = null;
      const text = await writeReply(
        profile!,
        {
          id: 'preview', location_id: profile!.id, reviewer_name: 'Sample Visitor', star_rating, comment,
          review_create_time: null, review_update_time: null, reply_comment: null,
        },
        (why) => (fallbackReason = why)
      );
      return { text, fallbackReason };
    };
    return Response.json({
      gmail,
      negative: profile ? await sample('ONE', 'I waited four hours and nobody attended to me.') : null,
      positive: profile ? await sample('FIVE', 'Very good staff and clean clinic.') : null,
    });
  }

  const { data: locations } = await admin
    .from('gmb_locations')
    .select('organization_id')
    .eq('is_linked', true)
    .not('google_connection_id', 'is', null);
  const organizations = [...new Set((locations || []).map((l) => l.organization_id as string))];

  const results = [];
  for (const organizationId of organizations) {
    try {
      results.push(await syncOrganizationReviews(admin, organizationId, { force: true }));
    } catch (err) {
      console.error('auto sync failed', organizationId, err);
    }
  }
  return Response.json({ companies: organizations.length, results });
});
