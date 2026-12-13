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

function jsonResponse(body: unknown, status: number, corsHeaders: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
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
      return jsonResponse({ error: 'Missing Authorization token' }, 401, corsHeaders);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token);
    if (userErr || !userData.user) {
      return jsonResponse({ error: 'Invalid or expired session token' }, 401, corsHeaders);
    }

    const body = await req.json();
    const { organizationId, requestId } = body || {};
    if (!organizationId || !requestId) {
      return jsonResponse({ error: 'organizationId and requestId are required' }, 400, corsHeaders);
    }

    // 1. Load campaign request & enforce approval guard
    const { data: reqRow } = await supabaseAdmin
      .from('campaign_requests')
      .select('*')
      .eq('id', requestId)
      .eq('organization_id', organizationId)
      .maybeSingle();

    if (!reqRow) {
      return jsonResponse({ error: 'Campaign request not found' }, 404, corsHeaders);
    }

    if (reqRow.status !== 'APPROVED' && reqRow.status !== 'SCHEDULED') {
      await supabaseAdmin.from('campaign_execution_logs').insert({
        organization_id: organizationId,
        request_id: requestId,
        approved_version: reqRow.current_version,
        execution_status: 'SKIPPED_UNAPPROVED',
        error_message: `Blocked publish attempt for unapproved status: ${reqRow.status}`,
      });
      return jsonResponse(
        { error: `Cannot publish unapproved content (status=${reqRow.status})` },
        403,
        corsHeaders
      );
    }

    // 2. Idempotency check: if already published for this exact version, return existing post
    if (reqRow.provider_post_id) {
      return jsonResponse(
        {
          success: true,
          idempotent: true,
          providerPostId: reqRow.provider_post_id,
          providerPostUrl: reqRow.provider_post_url,
        },
        200,
        corsHeaders
      );
    }

    // 3. Check official connected account configuration
    const { data: accountRow } = await supabaseAdmin
      .from('connected_accounts')
      .select('id, status, access_token_encrypted')
      .eq('organization_id', organizationId)
      .ilike('platform', `%${reqRow.platform}%`)
      .limit(1)
      .maybeSingle();

    if (!accountRow || !accountRow.access_token_encrypted || accountRow.status !== 'CONNECTED') {
      await supabaseAdmin.from('campaign_execution_logs').insert({
        organization_id: organizationId,
        request_id: requestId,
        approved_version: reqRow.current_version,
        execution_status: 'AWAITING_CONFIGURATION',
        error_message: `Official ${reqRow.platform} OAuth token not configured or disconnected.`,
      });
      return jsonResponse(
        {
          success: false,
          status: 'AWAITING_CONFIGURATION',
          message: `Awaiting Configuration: Connect and verify your official ${reqRow.platform} account before publishing.`,
        },
        200,
        corsHeaders
      );
    }

    return jsonResponse(
      {
        success: true,
        status: 'QUEUED',
        approvedVersion: reqRow.current_version,
      },
      200,
      corsHeaders
    );
  } catch (err: unknown) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      500,
      corsHeaders
    );
  }
});
