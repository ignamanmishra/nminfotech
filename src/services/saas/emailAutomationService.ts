import { supabase } from '@/services/supabase/client';

export const SENDER_EMAIL = 'info@namanmishra.in';
export const SENDER_NAME = 'NM Infotech Automation Cloud';

export interface EmailLogEntry {
  id: string;
  to: string;
  from: string;
  subject: string;
  type: 'WELCOME_PLAN' | 'APPROVAL_ACTIVE' | 'RENEWAL_REMINDER';
  companyName: string;
  planName: string;
  status: 'SENT_VIA_EDGE' | 'QUEUED_LOCALLY';
  sentAt: string;
  htmlPreview: string;
}

const EMAIL_LOGS_KEY = 'nm_email_automation_logs';

export function getEmailAutomationLogs(): EmailLogEntry[] {
  try {
    const raw = localStorage.getItem(EMAIL_LOGS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveEmailLog(entry: EmailLogEntry): void {
  try {
    const existing = getEmailAutomationLogs();
    localStorage.setItem(EMAIL_LOGS_KEY, JSON.stringify([entry, ...existing].slice(0, 50)));
  } catch {
    // ignore
  }
}

export function buildWelcomePlanEmailHtml(params: {
  companyName: string;
  ownerName: string;
  planName: string;
  priceMonthly: number;
  billingCycle: 'MONTHLY' | 'YEARLY';
  renewalDate: string;
  isApproved: boolean;
}): string {
  const { companyName, ownerName, planName, priceMonthly, billingCycle, renewalDate, isApproved } = params;
  const formattedDate = new Date(renewalDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4faf7;font-family:'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #d1fae5;box-shadow:0 12px 30px rgba(16,185,129,0.08);">
        <tr>
          <td style="background:linear-gradient(135deg,#059669 0%,#0d9488 55%,#f97316 100%);padding:28px 32px;color:#ffffff;">
            <div style="font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;opacity:0.9;">NM Infotech Automation Cloud</div>
            <h1 style="margin:8px 0 0;font-size:24px;font-weight:900;">${isApproved ? 'Your Workspace Is Approved & Live!' : 'Welcome to NM Infotech Cloud!'}</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:28px 32px;">
            <p style="font-size:15px;line-height:1.6;margin:0 0 16px;">Namaste <strong>${ownerName}</strong>,</p>
            <p style="font-size:14px;line-height:1.6;color:#475569;margin:0 0 22px;">
              ${isApproved
                ? `Great news! Your organization <strong>${companyName}</strong> has been approved by Founder Naman Mishra. You can now sign in and connect your Facebook, Instagram, YouTube, Google My Business, and Meta Ads accounts.`
                : `Thank you for registering <strong>${companyName}</strong> on NM Infotech Automation Cloud! Your selected plan is queued for Founder approval.`}
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:24px;">
              <tr><td style="padding:6px 12px;font-size:12px;color:#64748b;">Selected Plan</td><td align="right" style="padding:6px 12px;font-size:13px;font-weight:800;color:#059669;">${planName}</td></tr>
              <tr><td style="padding:6px 12px;font-size:12px;color:#64748b;">Billing Rate</td><td align="right" style="padding:6px 12px;font-size:13px;font-weight:700;color:#0f172a;">₹${priceMonthly.toLocaleString('en-IN')} / mo (${billingCycle})</td></tr>
              <tr><td style="padding:6px 12px;font-size:12px;color:#64748b;">Next Renewal Date</td><td align="right" style="padding:6px 12px;font-size:13px;font-weight:700;color:#ea580c;">${formattedDate}</td></tr>
              <tr><td style="padding:6px 12px;font-size:12px;color:#64748b;">Account Status</td><td align="right" style="padding:6px 12px;font-size:12px;font-weight:800;color:${isApproved ? '#059669' : '#d97706'};">${isApproved ? 'ACTIVE & APPROVED' : 'PENDING FOUNDER APPROVAL'}</td></tr>
            </table>
            <p style="font-size:12px;color:#64748b;margin:0;">Sent from <strong>${SENDER_EMAIL}</strong> • Automated Subscription & Renewal Engine</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`.trim();
}

export function buildRenewalReminderEmailHtml(params: {
  companyName: string;
  ownerName: string;
  planName: string;
  mrr: number;
  renewalDate: string;
  daysRemaining: number;
}): string {
  const { companyName, ownerName, planName, mrr, renewalDate, daysRemaining } = params;
  const formattedDate = new Date(renewalDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#fff7ed;font-family:'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #fed7aa;box-shadow:0 12px 30px rgba(249,115,22,0.08);">
        <tr>
          <td style="background:linear-gradient(135deg,#ea580c 0%,#f59e0b 55%,#059669 100%);padding:28px 32px;color:#ffffff;">
            <div style="font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;opacity:0.9;">Subscription Renewal Reminder</div>
            <h1 style="margin:8px 0 0;font-size:22px;font-weight:900;">${daysRemaining <= 0 ? 'Your Plan Renewal Is Due Today' : `Renew in ${daysRemaining} Day(s) Without Interruption`}</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:28px 32px;">
            <p style="font-size:15px;line-height:1.6;margin:0 0 14px;">Namaste <strong>${ownerName}</strong>,</p>
            <p style="font-size:14px;line-height:1.6;color:#475569;margin:0 0 20px;">
              This is an automated reminder for <strong>${companyName}</strong>. Your <strong>${planName}</strong> subscription is scheduled for renewal on <strong>${formattedDate}</strong>. Renew on time to keep your GMB auto-replies, social publishing, and Meta Ads sync running without interruption.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#fff7ed;border:1px solid #fed7aa;border-radius:14px;padding:16px;margin-bottom:20px;">
              <tr><td style="padding:6px 12px;font-size:12px;color:#9a3412;">Plan</td><td align="right" style="padding:6px 12px;font-size:13px;font-weight:800;color:#0f172a;">${planName}</td></tr>
              <tr><td style="padding:6px 12px;font-size:12px;color:#9a3412;">Renewal Amount</td><td align="right" style="padding:6px 12px;font-size:13px;font-weight:800;color:#059669;">₹${mrr.toLocaleString('en-IN')} / mo</td></tr>
              <tr><td style="padding:6px 12px;font-size:12px;color:#9a3412;">Renewal Date</td><td align="right" style="padding:6px 12px;font-size:13px;font-weight:800;color:#ea580c;">${formattedDate} (${Math.max(0, daysRemaining)} days left)</td></tr>
            </table>
            <p style="font-size:12px;color:#64748b;margin:0;">Reply to <strong>${SENDER_EMAIL}</strong> for instant renewal assistance.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`.trim();
}

async function dispatchViaEdgeFunction(params: {
  to: string;
  subject: string;
  html: string;
  type: EmailLogEntry['type'];
  companyName: string;
  planName: string;
}): Promise<EmailLogEntry> {
  let status: EmailLogEntry['status'] = 'QUEUED_LOCALLY';
  try {
    const { data, error } = await supabase.functions.invoke('send-saas-email', {
      body: {
        from: `${SENDER_NAME} <${SENDER_EMAIL}>`,
        to: params.to,
        subject: params.subject,
        html: params.html,
      },
    });
    if (!error && data?.sent) {
      status = 'SENT_VIA_EDGE';
    }
  } catch {
    // Edge function not yet deployed — saved in local audit log
  }

  const entry: EmailLogEntry = {
    id: `mail-${Date.now()}`,
    to: params.to,
    from: SENDER_EMAIL,
    subject: params.subject,
    type: params.type,
    companyName: params.companyName,
    planName: params.planName,
    status,
    sentAt: new Date().toISOString(),
    htmlPreview: params.html,
  };
  saveEmailLog(entry);
  return entry;
}

export async function sendWelcomePlanEmail(params: {
  to: string;
  companyName: string;
  ownerName: string;
  planName: string;
  priceMonthly: number;
  billingCycle: 'MONTHLY' | 'YEARLY';
  renewalDate: string;
  isApproved: boolean;
}): Promise<EmailLogEntry> {
  const html = buildWelcomePlanEmailHtml(params);
  const subject = params.isApproved
    ? `✅ Approved & Live: Welcome ${params.companyName} (${params.planName})`
    : `Welcome to NM Infotech Cloud — ${params.companyName} (${params.planName})`;
  return dispatchViaEdgeFunction({
    to: params.to,
    subject,
    html,
    type: params.isApproved ? 'APPROVAL_ACTIVE' : 'WELCOME_PLAN',
    companyName: params.companyName,
    planName: params.planName,
  });
}

export async function sendRenewalReminderEmail(params: {
  to: string;
  companyName: string;
  ownerName: string;
  planName: string;
  mrr: number;
  renewalDate: string;
  daysRemaining: number;
}): Promise<EmailLogEntry> {
  const html = buildRenewalReminderEmailHtml(params);
  const subject = `⏳ Renewal Reminder: ${params.companyName} (${params.planName}) — ${Math.max(0, params.daysRemaining)} day(s) left`;
  return dispatchViaEdgeFunction({
    to: params.to,
    subject,
    html,
    type: 'RENEWAL_REMINDER',
    companyName: params.companyName,
    planName: params.planName,
  });
}
