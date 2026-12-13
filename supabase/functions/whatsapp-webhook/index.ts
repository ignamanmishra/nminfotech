import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req: Request) => {
  if (req.method === 'GET') {
    const url = new URL(req.url);
    const mode = url.searchParams.get('hub.mode');
    const challenge = url.searchParams.get('hub.challenge');
    const verifyToken = url.searchParams.get('hub.verify_token');
    const expectedToken = Deno.env.get('WHATSAPP_WEBHOOK_VERIFY_TOKEN') || '';

    if (mode === 'subscribe' && expectedToken && verifyToken === expectedToken && challenge) {
      return new Response(challenge, { status: 200 });
    }
    return new Response('Forbidden', { status: 403 });
  }

  if (req.method === 'POST') {
    const payload = await req.json().catch(() => ({}));
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    );
    await supabaseAdmin.from('audit_logs').insert({
      action: 'WHATSAPP_WEBHOOK_RECEIVED',
      entity_type: 'whatsapp_webhook',
      entity_id: String(payload?.object || 'whatsapp_business_account'),
      details: { entryCount: Array.isArray(payload?.entry) ? payload.entry.length : 0 },
    });
    return new Response(JSON.stringify({ received: true }), { status: 200 });
  }

  return new Response('Method not allowed', { status: 405 });
});
