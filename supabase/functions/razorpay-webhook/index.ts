import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

async function verifyRazorpaySignature(payload: string, signature: string, secret: string): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  const expectedHex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return expectedHex === signature;
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET') || '';
    const signature = req.headers.get('x-razorpay-signature') || '';
    const rawBody = await req.text();

    if (!webhookSecret || !signature) {
      return new Response(JSON.stringify({ error: 'Missing webhook signature or secret' }), { status: 401 });
    }

    const valid = await verifyRazorpaySignature(rawBody, signature, webhookSecret);
    if (!valid) {
      return new Response(JSON.stringify({ error: 'Invalid Razorpay signature' }), { status: 403 });
    }

    const event = JSON.parse(rawBody);
    const eventId = req.headers.get('x-razorpay-event-id') || `${event.event}_${event.created_at}`;

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    );

    const { data: existingEvent } = await supabaseAdmin
      .from('payment_webhook_events')
      .select('id')
      .eq('event_id', eventId)
      .maybeSingle();

    if (existingEvent) {
      return new Response(JSON.stringify({ status: 'already_processed' }), { status: 200 });
    }

    const notes = event?.payload?.payment?.entity?.notes || {};
    const organizationId = notes.organizationId || null;

    await supabaseAdmin.from('payment_webhook_events').insert({
      provider: 'razorpay',
      event_id: eventId,
      event_type: event.event || 'unknown',
      organization_id: organizationId,
      payload: event,
    });

    if (event.event === 'payment.captured' && organizationId) {
      await supabaseAdmin
        .from('organizations')
        .update({
          settings: {
            planId: notes.planId || 'plan-pro',
            billingCycle: notes.billingCycle || 'MONTHLY',
            status: 'ACTIVE',
          },
        })
        .eq('id', organizationId);
    }

    return new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Webhook processing failed' }),
      { status: 500 }
    );
  }
});
