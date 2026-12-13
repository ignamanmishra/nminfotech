import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req: Request) => {
  try {
    const rawKey = req.headers.get('x-api-key') || '';
    if (!rawKey.startsWith('nm_live_')) {
      return new Response(JSON.stringify({ error: 'Missing or invalid x-api-key' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawKey));
    const keyHash = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    );

    const { data: keyRow } = await supabaseAdmin
      .from('api_keys')
      .select('id, organization_id, scopes, is_active')
      .eq('key_hash', keyHash)
      .eq('is_active', true)
      .maybeSingle();

    if (!keyRow) {
      return new Response(JSON.stringify({ error: 'API key revoked or not found' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await supabaseAdmin
      .from('api_keys')
      .update({ last_used_at: new Date().toISOString() })
      .eq('id', keyRow.id);

    return new Response(
      JSON.stringify({ valid: true, organizationId: keyRow.organization_id, scopes: keyRow.scopes }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
