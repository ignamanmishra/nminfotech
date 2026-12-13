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

    const actor = userData.user;
    const body = await req.json();
    const { organizationId, requestId, action, reason = '', comments = '', scheduledFor } = body || {};

    if (!organizationId || !requestId || !action) {
      return jsonResponse({ error: 'organizationId, requestId, and action are required' }, 400, corsHeaders);
    }

    // 1. Server-side tenant membership & role verification (never trust frontend role claims)
    const { data: membership } = await supabaseAdmin
      .from('organization_members')
      .select('role, status')
      .eq('organization_id', organizationId)
      .eq('auth_user_id', actor.id)
      .eq('status', 'ACTIVE')
      .maybeSingle();

    const { data: profileRow } = await supabaseAdmin
      .from('profiles')
      .select('role, organization_id, full_name')
      .eq('id', actor.id)
      .maybeSingle();

    const memberRole =
      membership?.role ||
      (profileRow?.organization_id === organizationId ? profileRow?.role : null);

    if (!memberRole) {
      return jsonResponse({ error: 'Forbidden: cross-tenant access denied' }, 403, corsHeaders);
    }

    // 2. Load target request scoped to organizationId
    const { data: reqRow, error: reqErr } = await supabaseAdmin
      .from('campaign_requests')
      .select('*')
      .eq('id', requestId)
      .eq('organization_id', organizationId)
      .maybeSingle();

    if (reqErr || !reqRow) {
      return jsonResponse({ error: 'Campaign request not found in organization' }, 404, corsHeaders);
    }

    const actorName = profileRow?.full_name || actor.email || 'Workspace User';

    // 3. Enforce Director-only decisions
    if (action === 'APPROVE' || action === 'REJECT' || action === 'REQUEST_CHANGES') {
      if (!['director', 'business_manager'].includes(memberRole)) {
        return jsonResponse({ error: 'Forbidden: Director role required for approval decisions' }, 403, corsHeaders);
      }
      if (action === 'APPROVE' && reqRow.creator_user_id && reqRow.creator_user_id === actor.id) {
        return jsonResponse({ error: 'Forbidden: creators cannot approve their own submissions' }, 403, corsHeaders);
      }
      if ((action === 'REJECT' || action === 'REQUEST_CHANGES') && !String(reason).trim()) {
        return jsonResponse({ error: 'Reason is required for rejection or change requests' }, 400, corsHeaders);
      }

      const nextStatus =
        action === 'APPROVE'
          ? reqRow.proposed_date
            ? 'SCHEDULED'
            : 'APPROVED'
          : action === 'REJECT'
            ? 'REJECTED'
            : 'CHANGES_REQUESTED';

      await supabaseAdmin
        .from('campaign_requests')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('id', requestId)
        .eq('organization_id', organizationId);

      await supabaseAdmin.from('approval_decisions').insert({
        organization_id: organizationId,
        request_id: requestId,
        version_number: reqRow.current_version,
        action,
        actor_user_id: actor.id,
        actor_name: actorName,
        reason,
        comments,
      });

      return jsonResponse({ success: true, status: nextStatus, approvedVersion: reqRow.current_version }, 200, corsHeaders);
    }

    // 4. Execution / Scheduling Guard: ONLY exact approved version may proceed
    if (action === 'SCHEDULE_EXECUTION') {
      if (reqRow.status !== 'APPROVED' && reqRow.status !== 'SCHEDULED') {
        await supabaseAdmin.from('campaign_execution_logs').insert({
          organization_id: organizationId,
          request_id: requestId,
          approved_version: reqRow.current_version,
          execution_status: 'SKIPPED_UNAPPROVED',
          error_message: `Blocked unapproved execution (status=${reqRow.status})`,
        });
        return jsonResponse({ error: 'Unapproved campaign cannot be scheduled or executed' }, 400, corsHeaders);
      }

      const { data: schedRow } = await supabaseAdmin
        .from('campaign_schedules')
        .insert({
          organization_id: organizationId,
          request_id: requestId,
          approved_version: reqRow.current_version,
          scheduled_for: scheduledFor || new Date().toISOString(),
          status: 'QUEUED',
        })
        .select('id')
        .single();

      return jsonResponse({ success: true, scheduleId: schedRow?.id || null }, 200, corsHeaders);
    }

    // 5. Cancel Request
    if (action === 'CANCEL') {
      await supabaseAdmin
        .from('campaign_requests')
        .update({ status: 'CANCELLED', updated_at: new Date().toISOString() })
        .eq('id', requestId)
        .eq('organization_id', organizationId);

      await supabaseAdmin.from('approval_decisions').insert({
        organization_id: organizationId,
        request_id: requestId,
        version_number: reqRow.current_version,
        action: 'CANCEL',
        actor_user_id: actor.id,
        actor_name: actorName,
        reason: reason || 'Cancelled by user',
      });

      return jsonResponse({ success: true, status: 'CANCELLED' }, 200, corsHeaders);
    }

    return jsonResponse({ error: `Unsupported action: ${action}` }, 400, corsHeaders);
  } catch (err: unknown) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      500,
      corsHeaders
    );
  }
});
