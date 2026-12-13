import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const ALLOWED_ORIGINS = [
  'https://nminfotech.in',
  'https://app.nminfotech.in',
  'https://digikhojindia.online',
  'https://www.digikhojindia.online',
  'http://localhost:5173',
  'http://localhost:4173',
];

function buildCorsHeaders(origin: string | null) {
  const allowOrigin = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}

Deno.serve(async (req: Request) => {
  const corsHeaders = buildCorsHeaders(req.headers.get('origin'));
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return new Response(JSON.stringify({ error: 'Missing Authorization token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token);
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: 'Invalid or expired session token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const { organizationId, category, requestId, eventType, recipientOverride } = body || {};
    if (!organizationId || !category) {
      return new Response(JSON.stringify({ error: 'organizationId and category are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: settings } = await supabaseAdmin
      .from('notification_settings')
      .select('*')
      .eq('organization_id', organizationId)
      .eq('category', category)
      .maybeSingle();

    const toEmails: string[] = Array.isArray(recipientOverride)
      ? recipientOverride
      : Array.isArray(settings?.to_emails)
        ? settings.to_emails
        : [];

    const idempotencyKey = `${organizationId}:${category}:${requestId || 'test'}:${eventType || 'REMINDER'}:${new Date().toISOString().slice(0, 13)}`;

    await supabaseAdmin.from('reminder_jobs').upsert(
      {
        organization_id: organizationId,
        request_id: requestId || null,
        category,
        reminder_type: eventType || 'REMINDER',
        scheduled_for: new Date().toISOString(),
        status: toEmails.length > 0 ? 'SENT' : 'STOPPED',
        attempts: 1,
        idempotency_key: idempotencyKey,
      },
      { onConflict: 'idempotency_key' }
    );

    return new Response(
      JSON.stringify({
        success: true,
        recipients: toEmails,
        cc: settings?.cc_emails || [],
        escalation: settings?.escalation_emails || [],
        idempotencyKey,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Internal error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
