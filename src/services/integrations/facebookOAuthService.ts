/**
 * Dedicated Meta Facebook OAuth 2.0 & Dynamic Page Discovery Service
 * Follows official Meta Graph API specifications with popup window management.
 */

export interface DiscoveredFacebookPage {
  id: string;
  name: string;
  category: string;
  accessToken?: string;
  fanCount?: number;
  tasks?: string[];
  igAccount?: {
    id: string;
    username: string;
    profilePictureUrl?: string;
  };
}

export interface DiscoveredMetaAdAccount {
  id: string;
  accountId: string;
  name: string;
  currency: string;
  accountStatus: number;
  businessName?: string;
}

export interface MetaAdAccountsResult {
  success: boolean;
  adAccounts: DiscoveredMetaAdAccount[];
  error?: string;
}

export interface FacebookOAuthSessionResult {
  success: boolean;
  user?: {
    id: string;
    name: string;
    email?: string;
  };
  accessToken?: string;
  pages: DiscoveredFacebookPage[];
  /** Permissions Facebook did not give this app. Empty when granted or unknown. */
  missingPermissions?: string[];
  error?: string;
}

const PERMISSION_HELP =
  'Add it in Meta for Developers, your app, Use cases, Customize. Then click "Load live data" and allow it.';

export function missingPermissionMessage(missing: string[]): string {
  return `Facebook did not give this app the permission "${missing.join('", "')}", so followers and posts cannot be read. ${PERMISSION_HELP}`;
}

/** Meta's permission errors (#10, #200) say nothing a business owner can act on. */
export function friendlyMetaError(error: { code?: number; message?: string }): string {
  const message = error.message || 'Facebook returned an error.';
  if (error.code !== 10 && error.code !== 200) return message;
  const named = message.match(/pages_[a-z_]+|instagram_[a-z_]+/)?.[0];
  return named ? missingPermissionMessage([named]) : `${message} ${PERMISSION_HELP}`;
}

async function findMissingPermissions(accessToken: string): Promise<string[]> {
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/me/permissions?access_token=${encodeURIComponent(accessToken)}`);
    const json: { data?: Array<{ permission: string; status: string }> } = await res.json();
    if (!json.data) return [];
    const granted = new Set(json.data.filter((p) => p.status === 'granted').map((p) => p.permission));
    return ['pages_show_list', 'pages_read_engagement'].filter((p) => !granted.has(p));
  } catch {
    return [];
  }
}

export const META_APP_ID = import.meta.env.VITE_META_APP_ID || '1734699647553879';

export const META_PERMISSIONS = [
  'public_profile',
  'pages_show_list',
  'pages_read_engagement',
  'instagram_basic',
  // Pages owned by a Business portfolio are only listed with this.
  'business_management',
  'ads_read',
].join(',');

/**
 * Initiates the official Facebook OAuth dialog in a dedicated popup window
 */
export function startFacebookOAuthPopup(): Promise<{ success: boolean; accessToken?: string; error?: string }> {
  return new Promise((resolve) => {
    const redirectUri = encodeURIComponent(`${window.location.origin}/oauth/callback`);
    const state = `fb_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
    try {
      sessionStorage.setItem('nm_oauth_state', state);
    } catch {
      // ignore
    }

    const oauthUrl = `https://www.facebook.com/v21.0/dialog/oauth?client_id=${META_APP_ID}&redirect_uri=${redirectUri}&scope=${encodeURIComponent(
      META_PERMISSIONS
    )}&response_type=token&auth_type=rerequest&state=${state}`;

    const width = 640;
    const height = 720;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    const popup = window.open(
      oauthUrl,
      'MetaOAuthPopup',
      `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,status=no,toolbar=no`
    );

    // If browser popup blocker prevented opening, fallback to redirect
    if (!popup || popup.closed || typeof popup.closed === 'undefined') {
      console.warn('Popup blocked by browser. Using full-page OAuth redirect fallback.');
      window.location.href = oauthUrl;
      resolve({ success: false, error: 'POPUP_BLOCKED_REDIRECTING' });
      return;
    }

    let finished = false;

    // 1. Listen for postMessage from /oauth/callback
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;

      if (event.data?.type === 'OAUTH_SUCCESS' && event.data.accessToken) {
        finished = true;
        window.removeEventListener('message', handleMessage);
        resolve({ success: true, accessToken: event.data.accessToken });
      } else if (event.data?.type === 'OAUTH_ERROR') {
        finished = true;
        window.removeEventListener('message', handleMessage);
        resolve({ success: false, error: event.data.error || 'Authorization denied by user' });
      }
    };

    window.addEventListener('message', handleMessage);

    // 2. Poll for window closure
    const checkClosedInterval = setInterval(() => {
      if (popup.closed) {
        clearInterval(checkClosedInterval);
        window.removeEventListener('message', handleMessage);
        if (!finished) {
          resolve({ success: false, error: 'Popup closed before authorization completed.' });
        }
      }
    }, 600);
  });
}

/**
 * Queries Meta Graph API for authenticated user identity and all accessible Pages
 */
export async function fetchFacebookUserAndPages(
  accessToken: string
): Promise<FacebookOAuthSessionResult> {
  try {
    // 1. Fetch User Profile
    const meRes = await fetch(
      `https://graph.facebook.com/v21.0/me?fields=id,name,email&access_token=${accessToken}`
    );
    const meJson = await meRes.json();

    if (meJson.error) {
      throw new Error(meJson.error.message || 'Failed to authenticate Meta User');
    }

    // 2. Fetch all Pages user has permissions on
    const accountsRes = await fetch(
      `https://graph.facebook.com/v21.0/me/accounts?limit=100&fields=id,name,category,access_token,tasks,fan_count,instagram_business_account{id,username,profile_picture_url}&access_token=${accessToken}`
    );
    const accountsJson = await accountsRes.json();

    if (accountsJson.error) {
      throw new Error(accountsJson.error.message || 'Failed to fetch authorized Pages');
    }

    const raw: any[] = [...(accountsJson.data || [])];
    if (raw.length === 0) {
      // Pages that belong to a Business portfolio can be missing from /me/accounts.
      const fields = 'id,name,category,access_token,fan_count,instagram_business_account{id,username,profile_picture_url}';
      const bizRes = await fetch(
        `https://graph.facebook.com/v21.0/me/businesses?fields=owned_pages{${fields}},client_pages{${fields}}&access_token=${accessToken}`
      );
      const bizJson = await bizRes.json();
      for (const business of bizJson?.data || []) {
        raw.push(...(business.owned_pages?.data || []), ...(business.client_pages?.data || []));
      }
    }

    const pages: DiscoveredFacebookPage[] = raw.map((p: any) => ({
      id: p.id,
      name: p.name,
      category: p.category || 'Hospital Page',
      accessToken: p.access_token,
      fanCount: p.fan_count,
      tasks: p.tasks,
      igAccount: p.instagram_business_account
        ? {
            id: p.instagram_business_account.id,
            username: p.instagram_business_account.username,
            profilePictureUrl: p.instagram_business_account.profile_picture_url,
          }
        : undefined,
    }));

    // Token is kept in memory for immediate asset discovery; server vault stores encrypted credentials.

    return {
      success: true,
      user: {
        id: meJson.id,
        name: meJson.name,
        email: meJson.email,
      },
      accessToken,
      pages,
      missingPermissions: await findMissingPermissions(accessToken),
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Meta Graph API query error';
    return {
      success: false,
      pages: [],
      error: msg,
    };
  }
}

/**
 * Fetches all Meta Ad Accounts accessible to the authenticated user (/me/adaccounts + /me/businesses fallback)
 */
export async function fetchMetaAdAccounts(accessToken: string): Promise<MetaAdAccountsResult> {
  try {
    const map = new Map<string, DiscoveredMetaAdAccount>();

    const addAccount = (a: any, fallbackBizName?: string) => {
      if (!a?.id && !a?.account_id) return;
      const cleanId = String(a.id || '').startsWith('act_')
        ? String(a.id)
        : `act_${a.account_id || a.id}`;
      const rawAccountId = String(a.account_id || cleanId.replace(/^act_/, ''));
      if (!map.has(cleanId)) {
        map.set(cleanId, {
          id: cleanId,
          accountId: rawAccountId,
          name: a.name || `Ad Account ${rawAccountId}`,
          currency: a.currency || 'INR',
          accountStatus: Number(a.account_status ?? 1),
          businessName: a.business_name || fallbackBizName,
        });
      }
    };

    const adsRes = await fetch(
      `https://graph.facebook.com/v21.0/me/adaccounts?fields=id,name,account_id,currency,account_status,business_name&limit=100&access_token=${encodeURIComponent(
        accessToken
      )}`
    );
    const adsJson = await adsRes.json();
    if (adsJson?.error) {
      return {
        success: false,
        adAccounts: [],
        error: adsJson.error.message || 'Meta Graph API rejected /me/adaccounts',
      };
    }

    for (const a of adsJson?.data || []) {
      addAccount(a);
    }

    // Optional fallback: check Business Portfolios if user has business_management access
    try {
      const bizRes = await fetch(
        `https://graph.facebook.com/v21.0/me/businesses?fields=id,name,owned_ad_accounts{id,name,account_id,currency,account_status},client_ad_accounts{id,name,account_id,currency,account_status}&limit=50&access_token=${encodeURIComponent(
          accessToken
        )}`
      );
      const bizJson = await bizRes.json();
      if (Array.isArray(bizJson?.data)) {
        for (const biz of bizJson.data) {
          for (const a of biz.owned_ad_accounts?.data || []) addAccount(a, biz.name);
          for (const a of biz.client_ad_accounts?.data || []) addAccount(a, biz.name);
        }
      }
    } catch {
      // Ignore if business_management scope is not granted
    }

    return {
      success: true,
      adAccounts: Array.from(map.values()),
    };
  } catch (err: unknown) {
    return {
      success: false,
      adAccounts: [],
      error: err instanceof Error ? err.message : 'Failed to fetch Meta Ad Accounts',
    };
  }
}
