import { supabase } from '@/services/supabase/client';

export interface EscalationEvent {
  id: string;
  type: 'low_star_review' | 'negative_comment' | 'inactivity_2days';
  platform: 'gmb' | 'facebook' | 'instagram' | 'youtube';
  title: string;
  details: string;
  recipients: string[];
  deliveryMethod: 'gmail_api' | 'logged';
  createdAt: string;
}

export interface CompanyEscalationConfig {
  recipientEmails: string[];
  verifiedSenderEmail?: string;
  escalateLowStarGmb: boolean;
  escalateNegativeComments: boolean;
  escalateInactivity2Days: boolean;
  escalationLog: EscalationEvent[];
}

export const DEFAULT_ESCALATION_CONFIG: CompanyEscalationConfig = {
  recipientEmails: [],
  verifiedSenderEmail: '',
  escalateLowStarGmb: true,
  escalateNegativeComments: true,
  escalateInactivity2Days: true,
  escalationLog: [],
};

const NEGATIVE_KEYWORDS = [
  'worst',
  'bad',
  'poor',
  'pathetic',
  'rude',
  'fraud',
  'loot',
  'scam',
  'waste',
  'dirty',
  'delay',
  'horrible',
  'terrible',
  'cheated',
  'negligence',
  'complaint',
  'unhappy',
  'disappointed',
  'bakwas',
  'ghatiya',
  'kharab',
  'bekar',
  'ganda',
];

export function isNegativeSocialComment(text: string): boolean {
  const lower = (text || '').toLowerCase();
  return NEGATIVE_KEYWORDS.some((kw) => lower.includes(kw));
}

export async function getCompanyEscalationConfig(
  organizationId: string
): Promise<CompanyEscalationConfig> {
  if (!organizationId || organizationId === 'default') {
    return { ...DEFAULT_ESCALATION_CONFIG };
  }

  try {
    const { data, error } = await supabase
      .from('organizations')
      .select('settings')
      .eq('id', organizationId)
      .maybeSingle();

    if (!error && data?.settings && typeof data.settings === 'object') {
      const cfg = (data.settings as Record<string, any>).escalationConfig;
      if (cfg && typeof cfg === 'object') {
        return {
          ...DEFAULT_ESCALATION_CONFIG,
          ...cfg,
          recipientEmails: Array.isArray(cfg.recipientEmails) ? cfg.recipientEmails : [],
          escalationLog: Array.isArray(cfg.escalationLog) ? cfg.escalationLog : [],
        };
      }
    }
  } catch {
    // ignore transient Supabase read error
  }

  return { ...DEFAULT_ESCALATION_CONFIG };
}

export async function saveCompanyEscalationConfig(
  organizationId: string,
  config: CompanyEscalationConfig
): Promise<boolean> {
  if (!organizationId || organizationId === 'default') return false;

  try {
    const { data } = await supabase
      .from('organizations')
      .select('settings')
      .eq('id', organizationId)
      .maybeSingle();

    const currentSettings =
      data?.settings && typeof data.settings === 'object'
        ? (data.settings as Record<string, any>)
        : {};

    const nextSettings = {
      ...currentSettings,
      escalationConfig: {
        ...config,
        escalationLog: (config.escalationLog || []).slice(0, 50),
      },
    };

    const { error } = await supabase
      .from('organizations')
      .update({ settings: nextSettings })
      .eq('id', organizationId);

    return !error;
  } catch {
    return false;
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildEscalationHtmlEmail(params: {
  businessName?: string;
  reviewerName?: string;
  rating?: number;
  reviewText?: string;
  reviewDate?: string;
  aiSuggestedReply?: string;
  reason?: string;
  subject: string;
  bodyText: string;
}): string {
  const biz = escapeHtml(params.businessName || 'Business Reputation Center');
  const reviewer = escapeHtml(params.reviewerName || 'Customer');
  const rating = typeof params.rating === 'number' ? params.rating : null;
  const starsHtml =
    rating !== null
      ? `<span style="color:#F59E0B;font-size:18px;letter-spacing:2px;">${'★'.repeat(rating)}</span><span style="color:#CBD5E1;font-size:18px;letter-spacing:2px;">${'☆'.repeat(Math.max(0, 5 - rating))}</span>`
      : '';
  const reviewComment = escapeHtml(params.reviewText || params.bodyText || '(No written comment)');
  const dateStr = params.reviewDate ? escapeHtml(params.reviewDate) : new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const reasonHtml = params.reason
    ? `<div style="margin-top:12px;padding:10px 14px;background:#FFF7ED;border-left:4px solid #F97316;border-radius:8px;font-size:13px;color:#9A3412;"><strong>Flagged Reason:</strong> ${escapeHtml(params.reason)}</div>`
    : '';
  const aiReplyHtml = params.aiSuggestedReply
    ? `<div style="margin-top:16px;padding:14px 16px;background:#EEF2FF;border:1px solid #C7D2FE;border-left:4px solid #6366F1;border-radius:10px;">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#4338CA;margin-bottom:6px;">✨ AI Suggested Reply</div>
        <div style="font-size:13px;line-height:1.5;color:#1E1B4B;">"${escapeHtml(params.aiSuggestedReply)}"</div>
      </div>`
    : '';

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:0;background:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F1F5F9;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:16px;overflow:hidden;box-shadow:0 10px 25px rgba(15,23,42,0.08);border:1px solid #E2E8F0;">
          <tr>
            <td style="background:linear-gradient(135deg,#E11D48 0%,#9F1239 100%);padding:22px 24px;color:#FFFFFF;">
              <div style="display:inline-block;background:rgba(255,255,255,0.2);padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:8px;">
                ⚠️ Urgent Review Escalation
              </div>
              <div style="font-size:20px;font-weight:800;line-height:1.3;">${biz}</div>
              <div style="font-size:12px;color:#FFE4E6;margin-top:4px;">Immediate customer callback &amp; resolution required</div>
            </td>
          </tr>
          <tr>
            <td style="padding:24px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:14px 16px;">
                <tr>
                  <td style="font-size:13px;color:#475569;padding-bottom:6px;">
                    <strong style="color:#0F172A;">Reviewer:</strong> ${reviewer}
                  </td>
                  <td align="right" style="font-size:12px;color:#64748B;padding-bottom:6px;">
                    ${dateStr}
                  </td>
                </tr>
                ${
                  rating !== null
                    ? `<tr><td colspan="2" style="padding-top:4px;">${starsHtml} <span style="display:inline-block;margin-left:8px;background:#FEF2F2;color:#B91C1C;border:1px solid #FECACA;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;vertical-align:middle;">${rating} / 5 Stars</span></td></tr>`
                    : ''
                }
              </table>
              ${reasonHtml}
              <div style="margin-top:16px;padding:16px;background:#FFF1F2;border:1px solid #FECDD3;border-left:4px solid #E11D48;border-radius:10px;">
                <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#9F1239;margin-bottom:6px;">Customer Feedback</div>
                <div style="font-size:14px;line-height:1.6;color:#1E293B;font-style:italic;">"${reviewComment}"</div>
              </div>
              ${aiReplyHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#F8FAFC;border-top:1px solid #E2E8F0;padding:14px 24px;text-align:center;">
              <div style="font-size:11px;color:#64748B;font-weight:600;">
                This is an automated reminder by <span style="color:#4F46E5;font-weight:700;">NM Infotech</span>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Sends an escalation email through the send-saas-email Edge Function
 * and logs the event in Supabase organizations.settings.escalationConfig.
 */
export async function dispatchEscalationAlert(params: {
  organizationId: string;
  type: EscalationEvent['type'];
  platform: EscalationEvent['platform'];
  subject: string;
  bodyText: string;
  title: string;
  details: string;
  fallbackEmail?: string;
  businessName?: string;
  reviewerName?: string;
  rating?: number;
  reviewText?: string;
  reviewDate?: string;
  aiSuggestedReply?: string;
  reason?: string;
}): Promise<{
  sentViaGmail: boolean;
  recipients: string[];
  error?: string;
}> {
  const cfg = await getCompanyEscalationConfig(params.organizationId);
  const recipients =
    cfg.recipientEmails.length > 0
      ? cfg.recipientEmails
      : params.fallbackEmail
      ? [params.fallbackEmail]
      : [];

  const senderEmail = cfg.verifiedSenderEmail || '';

  let sentViaGmail = false;
  let sendError: string | undefined;
  const htmlBody = buildEscalationHtmlEmail(params);
  const displayName = (params.businessName || 'Business Alerts').replace(/[<>"]/g, '').trim();

  if (recipients.length > 0) {
    try {
      let anySent = false;
      for (const recipient of recipients) {
        const { data, error } = await supabase.functions.invoke('send-saas-email', {
          body: {
            to: recipient,
            organizationId: params.organizationId,
            templateId: 'system_notice',
            subject: params.subject,
            html: htmlBody,
            senderName: displayName,
            replyTo: senderEmail || undefined,
          },
        });
        if (!error && (data?.sent || data?.success || data?.id)) {
          anySent = true;
        } else if (error) {
          sendError = error.message || sendError || 'send-saas-email failed';
        }
      }
      if (anySent) {
        sentViaGmail = true;
        sendError = undefined;
      }
    } catch (err: any) {
      sendError = err?.message || sendError || 'send-saas-email network error';
    }
  }

  const event: EscalationEvent = {
    id: `esc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: params.type,
    platform: params.platform,
    title: params.title,
    details: params.details,
    recipients,
    deliveryMethod: sentViaGmail ? 'gmail_api' : 'logged',
    createdAt: new Date().toISOString(),
  };

  await saveCompanyEscalationConfig(params.organizationId, {
    ...cfg,
    escalationLog: [event, ...(cfg.escalationLog || [])].slice(0, 50),
  });

  return { sentViaGmail, recipients, error: sendError };
}

export interface InactivityAlertItem {
  platform: 'facebook' | 'instagram' | 'youtube';
  label: string;
  daysSinceLastPost: number | null;
  lastPostDate?: string;
}

export function detectTwoDayInactivity(params: {
  hasFacebookAccount: boolean;
  hasInstagramAccount: boolean;
  hasYoutubeAccount: boolean;
  posts: Array<{ platform: 'facebook' | 'instagram' | 'youtube'; publishedAt: string }>;
}): InactivityAlertItem[] {
  const now = Date.now();
  const twoDaysMs = 48 * 60 * 60 * 1000;
  const alerts: InactivityAlertItem[] = [];

  const checkPlatform = (
    enabled: boolean,
    platform: 'facebook' | 'instagram' | 'youtube',
    label: string
  ) => {
    if (!enabled) return;
    const platPosts = params.posts
      .filter((p) => p.platform === platform && p.publishedAt)
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    if (platPosts.length === 0) {
      alerts.push({ platform, label, daysSinceLastPost: null });
      return;
    }

    const latestMs = new Date(platPosts[0].publishedAt).getTime();
    if (Number.isFinite(latestMs) && now - latestMs > twoDaysMs) {
      const days = Math.floor((now - latestMs) / (24 * 60 * 60 * 1000));
      alerts.push({
        platform,
        label,
        daysSinceLastPost: days,
        lastPostDate: platPosts[0].publishedAt,
      });
    }
  };

  checkPlatform(params.hasFacebookAccount, 'facebook', 'Facebook');
  checkPlatform(params.hasInstagramAccount, 'instagram', 'Instagram');
  checkPlatform(params.hasYoutubeAccount, 'youtube', 'YouTube');

  return alerts;
}
