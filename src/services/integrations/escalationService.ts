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

  return {
    ...DEFAULT_ESCALATION_CONFIG,
    verifiedSenderEmail: localStorage.getItem(`nm_gmail_sender_email_${organizationId}`) || '',
  };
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

function encodeBase64Url(str: string): string {
  const utf8Bytes = new TextEncoder().encode(str);
  let binary = '';
  utf8Bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Dispatches an escalation email via the company's verified Gmail OAuth sender if available,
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

  const gmailToken =
    localStorage.getItem(`nm_gmail_sender_token_${params.organizationId}`) || '';
  const senderEmail =
    cfg.verifiedSenderEmail ||
    localStorage.getItem(`nm_gmail_sender_email_${params.organizationId}`) ||
    '';

  let sentViaGmail = false;
  let sendError: string | undefined;

  if (gmailToken && senderEmail && recipients.length > 0) {
    try {
      const mime = [
        `From: ${senderEmail}`,
        `To: ${recipients.join(', ')}`,
        `Subject: ${params.subject}`,
        'Content-Type: text/plain; charset="UTF-8"',
        '',
        params.bodyText,
      ].join('\r\n');

      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${gmailToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw: encodeBase64Url(mime) }),
      });

      if (res.ok) {
        sentViaGmail = true;
      } else {
        const errJson = await res.json().catch(() => ({}));
        sendError = errJson?.error?.message || `Gmail API HTTP ${res.status}`;
      }
    } catch (err: any) {
      sendError = err?.message || 'Gmail API network error';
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
