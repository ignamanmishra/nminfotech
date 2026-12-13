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
    const { companyName, slug, industry = 'General', initialWorkspaceName } = body || {};

    if (!companyName || !slug) {
      return new Response(JSON.stringify({ error: 'companyName and slug are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: org, error: orgErr } = await supabaseAdmin
      .from('organizations')
      .insert({
        name: String(companyName).trim(),
        slug: String(slug).trim().toLowerCase(),
        settings: {
          industry,
          ownerEmail: userData.user.email,
          status: 'PENDING_APPROVAL',
        },
      })
      .select('id, name, slug')
      .single();

    if (orgErr || !org) {
      return new Response(JSON.stringify({ error: orgErr?.message || 'Organization creation failed' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    await supabaseAdmin.from('organization_members').insert({
      organization_id: org.id,
      user_id: userData.user.id,
      role: 'business_manager',
      status: 'ACTIVE',
      assigned_business_ids: ['all'],
    });

    await supabaseAdmin.from('workspaces').insert({
      organization_id: org.id,
      name: initialWorkspaceName || `${org.name} Primary Workspace`,
      slug: `${org.slug}-primary`,
      is_default: true,
    });

    return new Response(JSON.stringify({ success: true, organization: org }), {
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
