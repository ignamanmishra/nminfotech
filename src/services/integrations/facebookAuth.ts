/**
 * Meta / Facebook JavaScript SDK OAuth Integration
 * Allows operators and client companies to 1-click "Login with Facebook" directly from the frontend
 * to discover and grant permissions for all Pages and Ad Accounts.
 */

declare global {
  interface Window {
    FB?: {
      init: (options: {
        appId: string;
        cookie: boolean;
        xfbml: boolean;
        version: string;
      }) => void;
      login: (
        callback: (response: {
          authResponse?: {
            accessToken: string;
            userID: string;
            expiresIn: number;
            signedRequest: string;
          };
          status: string;
        }) => void,
        options: { scope: string; return_scopes?: boolean }
      ) => void;
      api: (
        path: string,
        methodOrParams?: string | Record<string, unknown>,
        paramsOrCallback?: Record<string, unknown> | ((response: unknown) => void),
        callback?: (response: unknown) => void
      ) => void;
    };
    fbAsyncInit?: () => void;
  }
}

export const META_SCOPES = [
  'public_profile',
  'email',
  'ads_read',
  'pages_show_list',
  'pages_read_engagement',
  'pages_manage_posts',
  'leads_retrieval',
].join(',');

export interface FacebookLoginResult {
  success: boolean;
  accessToken?: string;
  userId?: string;
  userName?: string;
  pages?: Array<{ id: string; name: string; category?: string; fanCount?: number }>;
  adAccounts?: Array<{ id: string; name: string; accountId: string; currency: string }>;
  error?: string;
}

/**
 * Initializes Meta SDK script tag dynamically
 */
export function loadFacebookSdk(appId?: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.FB) {
      resolve(true);
      return;
    }

    const metaAppId = appId || import.meta.env.VITE_META_APP_ID || localStorage.getItem('sbh_meta_app_id') || '';
    if (!metaAppId) {
      resolve(false);
      return;
    }

    window.fbAsyncInit = function () {
      if (window.FB) {
        window.FB.init({
          appId: metaAppId,
          cookie: true,
          xfbml: true,
          version: 'v21.0',
        });
        resolve(true);
      } else {
        resolve(false);
      }
    };

    // Load SDK script
    const script = document.createElement('script');
    script.id = 'facebook-jssdk';
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.async = true;
    script.defer = true;
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Triggers official Meta OAuth Pop-up
 */
export async function launchFacebookLogin(appId?: string): Promise<FacebookLoginResult> {
  const metaAppId = appId || import.meta.env.VITE_META_APP_ID || localStorage.getItem('sbh_meta_app_id');

  if (!metaAppId) {
    return {
      success: false,
      error: 'META_APP_ID_REQUIRED',
    };
  }

  await loadFacebookSdk(metaAppId);

  return new Promise((resolve) => {
    if (!window.FB) {
      resolve({
        success: false,
        error: 'Unable to initialize Facebook SDK. Check ad-blocker or network connection.',
      });
      return;
    }

    window.FB.login(
      async (response) => {
        if (response.authResponse) {
          const token = response.authResponse.accessToken;
          const userId = response.authResponse.userID;

          try {
            // 1. Fetch User Identity
            const userRes = await fetch(
              `https://graph.facebook.com/v21.0/me?fields=id,name,email&access_token=${token}`
            );
            const userData = await userRes.json();

            // 2. Fetch all Pages user manages
            const pagesRes = await fetch(
              `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,category,fan_count&access_token=${token}`
            );
            const pagesData = await pagesRes.json();

            // 3. Fetch all Ad Accounts user has access to
            const adsRes = await fetch(
              `https://graph.facebook.com/v21.0/me/adaccounts?fields=id,name,account_id,currency&access_token=${token}`
            );
            const adsData = await adsRes.json();

            resolve({
              success: true,
              accessToken: token,
              userId: userId,
              userName: userData.name || 'Facebook Operator',
              pages: (pagesData.data || []).map((p: { id: string; name: string; category?: string; fan_count?: number }) => ({
                id: p.id,
                name: p.name,
                category: p.category,
                fanCount: p.fan_count,
              })),
              adAccounts: (adsData.data || []).map((a: { id: string; name: string; account_id: string; currency: string }) => ({
                id: a.id,
                name: a.name || `Ad Account ${a.account_id}`,
                accountId: a.account_id,
                currency: a.currency || 'INR',
              })),
            });
          } catch (err: unknown) {
            const errorMsg = err instanceof Error ? err.message : 'Error querying Meta Graph API';
            resolve({
              success: true,
              accessToken: token,
              userId: userId,
              error: errorMsg,
            });
          }
        } else {
          resolve({
            success: false,
            error: 'User cancelled Facebook authorization popup.',
          });
        }
      },
      { scope: META_SCOPES, return_scopes: true }
    );
  });
}
