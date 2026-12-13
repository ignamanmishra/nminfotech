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

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    );
    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token);
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: 'Invalid session token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const { provider, organizationId, redirectUri } = body || {};
    if (!provider || !organizationId || !redirectUri) {
      return new Response(JSON.stringify({ error: 'provider, organizationId, and redirectUri are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const state = `${provider}_${organizationId}_${crypto.randomUUID()}`;
    const googleClientId = Deno.env.get('GOOGLE_OAUTH_CLIENT_ID') || '';
    const linkedinClientId = Deno.env.get('LINKEDIN_CLIENT_ID') || '';
    const metaAppId = Deno.env.get('META_APP_ID') || '';

    let authUrl = '';
    if (provider === 'ga4' || provider === 'search_console' || provider === 'google') {
      if (!googleClientId) {
        return new Response(JSON.stringify({ error: 'GOOGLE_OAUTH_CLIENT_ID secret not configured' }), {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const scope =
        provider === 'ga4'
          ? 'https://www.googleapis.com/auth/analytics.readonly'
          : provider === 'search_console'
          ? 'https://www.googleapis.com/auth/webmasters.readonly'
          : 'https://www.googleapis.com/auth/business.manage https://www.googleapis.com/auth/youtube.readonly';
      authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
        googleClientId
      )}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&access_type=offline&prompt=consent&scope=${encodeURIComponent(
        scope
      )}&state=${encodeURIComponent(state)}`;
    } else if (provider === 'linkedin') {
      if (!linkedinClientId) {
        return new Response(JSON.stringify({ error: 'LINKEDIN_CLIENT_ID secret not configured' }), {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${encodeURIComponent(
        linkedinClientId
      )}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(
        'r_organization_social w_organization_social'
      )}&state=${encodeURIComponent(state)}`;
    } else if (provider === 'meta') {
      if (!metaAppId) {
        return new Response(JSON.stringify({ error: 'META_APP_ID secret not configured' }), {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      authUrl = `https://www.facebook.com/v21.0/dialog/oauth?client_id=${encodeURIComponent(
        metaAppId
      )}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(
        'public_profile,pages_show_list,pages_read_engagement,instagram_basic,ads_read'
      )}&state=${encodeURIComponent(state)}`;
    } else {
      return new Response(JSON.stringify({ error: `Unsupported provider: ${provider}` }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ authUrl, state }), {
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
