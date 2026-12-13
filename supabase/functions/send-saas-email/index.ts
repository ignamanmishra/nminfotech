// Supabase Edge Function: send-saas-email
// Hardened: verifies Supabase Auth JWT, organization membership, template allowlist,
// server-controlled sender, origin-checked CORS, and delivery audit logging.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';
import { getGmailSender, sendViaGmail } from '../_shared/gmail-sender.ts';

const ALLOWED_TEMPLATES = new Set([
  'welcome_plan',
  'escalation_alert',
  'team_invite',
  'system_notice',
  'confirm_email',
  'welcome_activated',
  'password_reset',
  'team_invitation',
  'membership_accepted',
  'security_signin_alert',
  'email_change',
  'subscription_started',
  'payment_receipt',
  'payment_failed',
  'renewal_reminder',
  'trial_ending',
  'ai_credit_warning',
  'workflow_attention',
  'support_ticket_update',
  'scheduled_report_ready',
]);

function renderBrandedEmail(templateId: string, title: string, bodyText: string, ctaUrl?: string, ctaLabel?: string) {
  const safeCta = ctaUrl && ctaLabel
    ? `<p style="margin:24px 0;"><a href="${ctaUrl}" style="display:inline-block;padding:12px 24px;background:#7065F0;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:700;font-size:14px;">${ctaLabel}</a></p>`
    : '';
  const html = `<!DOCTYPE html><html><body style="margin:0;padding:24px;background:#F8FAFC;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:#0F172A;"><table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;"><tr><td style="padding:20px 24px;background:#7065F0;color:#FFFFFF;font-weight:700;font-size:16px;">NM Infotech Automation Cloud</td></tr><tr><td style="padding:24px;"><h2 style="margin:0 0 12px 0;font-size:20px;color:#0F172A;">${title}</h2><p style="margin:0;font-size:14px;line-height:1.6;color:#334155;">${bodyText}</p>${safeCta}<p style="margin-top:24px;font-size:12px;color:#64748B;">Template: ${templateId} • Support: support@nminfotech.in</p></td></tr></table></body></html>`;
  const text = `${title}\n\n${bodyText}${ctaUrl ? `\n\n${ctaLabel || 'Open'}: ${ctaUrl}` : ''}\n\nNM Infotech Automation Cloud`;
  return { html, text };
}

const VERIFIED_SENDER = 'NM Infotech Automation Cloud <info@namanmishra.in>';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getCorsHeaders(origin: string | null): Record<string, string> {
  const configured = Deno.env.get('ALLOWED_ORIGINS') || 'http://localhost:5173';
  const allowList = configured
    .split(',')
    .concat('https://digikhojindia.online', 'https://www.digikhojindia.online')
    .map((o) => o.trim())
    .filter(Boolean);
  const isAllowed =
    origin &&
    (allowList.includes(origin) || /^https:\/\/[a-z0-9-]+\.pages\.dev$/i.test(origin));

  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : allowList[0] || 'http://localhost:5173',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

serve(async (req) => {
  const origin = req.headers.get('origin');
  const corsHeaders = getCorsHeaders(origin);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ sent: false, error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const authHeader = req.headers.get('Authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ sent: false, error: 'Unauthorized: missing Bearer token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
      return new Response(
        JSON.stringify({ sent: false, error: 'Supabase environment not configured' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 1. Verify caller JWT
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(
        JSON.stringify({ sent: false, error: 'Unauthorized: invalid or expired session' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return new Response(
        JSON.stringify({ sent: false, error: 'Invalid JSON payload' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const to = typeof body.to === 'string' ? body.to.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const html = typeof body.html === 'string' ? body.html : '';
    const templateId =
      typeof body.templateId === 'string' ? body.templateId.trim() : 'system_notice';
    const organizationId =
      typeof body.organizationId === 'string' ? body.organizationId.trim() : '';
    const senderName =
      typeof body.senderName === 'string' ? body.senderName.replace(/[<>"]/g, '').trim() : '';
    const replyTo =
      typeof body.replyTo === 'string' && EMAIL_REGEX.test(body.replyTo.trim())
        ? body.replyTo.trim()
        : '';

    if (!EMAIL_REGEX.test(to)) {
      return new Response(
        JSON.stringify({ sent: false, error: 'Invalid recipient email address' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    if (!ALLOWED_TEMPLATES.has(templateId)) {
      return new Response(
        JSON.stringify({ sent: false, error: 'Unsupported email template' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    if (!subject || subject.length > 200) {
      return new Response(
        JSON.stringify({ sent: false, error: 'Subject is required and must be <= 200 chars' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    if (!html || html.length > 50000) {
      return new Response(
        JSON.stringify({ sent: false, error: 'HTML body is required and must be <= 50KB' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Verify organization membership or platform admin privilege
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const isPlatformAdmin =
      userData.user.app_metadata?.platform_role === 'super_admin' ||
      userData.user.app_metadata?.is_super_admin === true;

    if (organizationId && !isPlatformAdmin) {
      // Same membership rule as the database policies (members, profiles and the company owner).
      const { data: member } = await userClient.rpc('is_org_member', { target_org_id: organizationId });

      if (member !== true) {
        return new Response(
          JSON.stringify({ sent: false, error: 'Forbidden: not an active member of organization' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // 3. Rate limit check (max 30 emails per user per hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count: recentCount } = await adminClient
      .from('email_delivery_logs')
      .select('id', { count: 'exact', head: true })
      .eq('triggered_by_user_id', userData.user.id)
      .gte('created_at', oneHourAgo);

    if ((recentCount ?? 0) >= 30) {
      return new Response(
        JSON.stringify({ sent: false, error: 'Rate limit exceeded (max 30 emails/hour)' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      return new Response(
        JSON.stringify({ sent: false, error: 'RESEND_API_KEY secret not configured in Supabase' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { html: renderedHtml, text: renderedText } = html
      ? { html, text: subject }
      : renderBrandedEmail(templateId, subject, subject);

    const senderEmailMatch = VERIFIED_SENDER.match(/<([^>]+)>/);
    const senderAddress = senderEmailMatch ? senderEmailMatch[1] : VERIFIED_SENDER;
    const fromHeader = senderName ? `${senderName} <${senderAddress}>` : VERIFIED_SENDER;

    // Alerts to the company's own alert contacts go out from the Gmail address it verified.
    if (organizationId && (templateId === 'system_notice' || templateId === 'escalation_alert')) {
      const { data: org } = await adminClient.from('organizations').select('settings').eq('id', organizationId).maybeSingle();
      const contacts: string[] = org?.settings?.escalationConfig?.recipientEmails || [];
      const isContact = contacts.some((c) => c.toLowerCase() === to.toLowerCase());
      const sender = isContact ? await getGmailSender(adminClient, organizationId) : null;
      if (sender) {
        const sent = await sendViaGmail(sender, { to, subject, html: renderedHtml, fromName: senderName || 'Business Alerts' });
        if (sent.ok) {
          await adminClient.from('email_delivery_logs').insert({
            organization_id: organizationId,
            triggered_by_user_id: userData.user.id,
            template_id: templateId,
            recipient_email: to,
            subject,
            provider: 'gmail',
            provider_message_id: sent.id,
            status: 'SENT',
          });
          return new Response(JSON.stringify({ sent: true, id: sent.id, from: sender.email }), {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
        console.error('Gmail send failed, using platform sender', sent.error);
      }
    }

    // 4. Dispatch via Resend using server-controlled verified sender
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromHeader,
        to: [to],
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject,
        html: renderedHtml,
        text: renderedText,
      }),
    });

    const data = await res.json();

    // 5. Write audit log
    await adminClient
      .from('email_delivery_logs')
      .insert({
        organization_id: organizationId || null,
        triggered_by_user_id: userData.user.id,
        template_id: templateId,
        recipient_email: to,
        subject,
        provider: 'resend',
        provider_message_id: res.ok ? data?.id || null : null,
        status: res.ok ? 'SENT' : 'FAILED',
        error_message: res.ok ? null : data?.message || 'Resend API error',
      })
      .then(() => undefined)
      .catch(() => undefined);

    if (!res.ok) {
      return new Response(
        JSON.stringify({ sent: false, error: data?.message || 'Resend API error' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ sent: true, id: data.id }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ sent: false, error: err instanceof Error ? err.message : 'Internal error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
