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

    // Server-side Super Admin claim or platform_admins table verification
    let isSuperAdminClaim =
      userData.user.app_metadata?.role === 'super_admin' ||
      userData.user.app_metadata?.platform_role === 'super_admin' ||
      userData.user.app_metadata?.is_super_admin === true;

    if (!isSuperAdminClaim) {
      const { data: paRow } = await supabaseAdmin
        .from('platform_admins')
        .select('id')
        .eq('auth_user_id', userData.user.id)
        .maybeSingle();
      isSuperAdminClaim = Boolean(paRow);
    }

    if (!isSuperAdminClaim) {
      return new Response(JSON.stringify({ error: 'Forbidden: server super_admin claim required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const { action, targetId, payload = {} } = body || {};

    if (!action) {
      return new Response(JSON.stringify({ error: 'action is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'toggle_flag') {
      const { error } = await supabaseAdmin
        .from('feature_flags')
        .update({ enabled: Boolean(payload.enabled), updated_at: new Date().toISOString() })
        .eq('key', targetId);
      if (error) throw new Error(error.message);
    } else if (action === 'publish_announcement') {
      const { error } = await supabaseAdmin.from('platform_announcements').insert({
        title: String(payload.title || ''),
        message: String(payload.message || ''),
        severity: payload.severity || 'info',
        is_active: true,
        created_by: userData.user.id,
      });
      if (error) throw new Error(error.message);
    } else {
      return new Response(JSON.stringify({ error: `Unsupported action: ${action}` }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await supabaseAdmin.from('audit_logs').insert({
      action: `FOUNDER_${String(action).toUpperCase()}`,
      entity_type: 'founder_governance',
      entity_id: String(targetId || 'platform'),
      user_id: userData.user.id,
      details: { actorEmail: userData.user.email, payload },
    });

    return new Response(JSON.stringify({ success: true }), {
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
