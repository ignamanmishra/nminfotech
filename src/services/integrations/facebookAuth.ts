/**
 * Meta / Facebook JavaScript SDK & Direct OAuth Integration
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
    };
    fbAsyncInit?: () => void;
  }
}

export const META_SCOPES = [
  'public_profile',
  'pages_show_list',
  'pages_read_engagement',
  'ads_read',
  'leads_retrieval',
  'instagram_basic',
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
 * Initializes Meta SDK script tag dynamically with safety timeout
 */
export function loadFacebookSdk(appId?: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.FB) {
      resolve(true);
      return;
    }

    const metaAppId = appId || import.meta.env.VITE_META_APP_ID || localStorage.getItem('sbh_meta_app_id') || '1734699647553879';

    // Safety timeout in case ad-blocker blocks connect.facebook.net
    const timer = setTimeout(() => {
      resolve(Boolean(window.FB));
    }, 2500);

    window.fbAsyncInit = function () {
      clearTimeout(timer);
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

    if (document.getElementById('facebook-jssdk')) {
      return;
    }

    const script = document.createElement('script');
    script.id = 'facebook-jssdk';
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

/**
 * Triggers official Meta OAuth Pop-up or Redirect
 */
export async function launchFacebookLogin(appId?: string): Promise<FacebookLoginResult> {
  const metaAppId = appId || import.meta.env.VITE_META_APP_ID || localStorage.getItem('sbh_meta_app_id') || '1734699647553879';

  await loadFacebookSdk(metaAppId);

  return new Promise((resolve) => {
    if (!window.FB) {
      // Fallback: If FB SDK is blocked by browser adblocker, redirect directly to OAuth dialog!
      const redirectUri = encodeURIComponent(`${window.location.origin}/social`);
      const oauthUrl = `https://www.facebook.com/v21.0/dialog/oauth?client_id=${metaAppId}&redirect_uri=${redirectUri}&scope=${encodeURIComponent(META_SCOPES)}&response_type=token`;
      window.location.href = oauthUrl;
      resolve({ success: false, error: 'REDIRECTING' });
      return;
    }

    // Meta JS SDK blocks FB.login() on non-HTTPS pages (like http://localhost).
    // On HTTP, redirect directly to Meta's OAuth dialog so it works seamlessly.
    if (window.location.protocol !== 'https:') {
      const currentPath = window.location.pathname || '/meta-ads';
      const redirectUri = encodeURIComponent(`${window.location.origin}${currentPath}`);
      const oauthUrl = `https://www.facebook.com/v21.0/dialog/oauth?client_id=${metaAppId}&redirect_uri=${redirectUri}&scope=${encodeURIComponent(META_SCOPES)}&response_type=token`;
      window.location.href = oauthUrl;
      resolve({ success: false, error: 'REDIRECTING' });
      return;
    }

    // Popup timeout protection
    let finished = false;
    const popupTimer = setTimeout(() => {
      if (!finished) {
        finished = true;
        // If popup was blocked or hung, redirect directly to Facebook OAuth
        const redirectUri = encodeURIComponent(`${window.location.origin}${window.location.pathname || '/social'}`);
        const oauthUrl = `https://www.facebook.com/v21.0/dialog/oauth?client_id=${metaAppId}&redirect_uri=${redirectUri}&scope=${encodeURIComponent(META_SCOPES)}&response_type=token`;
        window.location.href = oauthUrl;
        resolve({ success: false, error: 'REDIRECTING' });
      }
    }, 4000);

    try {
      window.FB.login(
        async (response) => {
          if (finished) return;
          finished = true;
          clearTimeout(popupTimer);

          if (response.authResponse) {
            const token = response.authResponse.accessToken;
            const userId = response.authResponse.userID;

            try {
              // 1. Fetch User Identity
              const userRes = await fetch(
                `https://graph.facebook.com/v21.0/me?fields=id,name&access_token=${token}`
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

              const userName = userData.name || 'Facebook Operator';
              localStorage.setItem('sbh_meta_user_token', token);
              localStorage.setItem('sbh_meta_logged_in', 'true');
              localStorage.setItem('sbh_meta_user_name', userName);
              if (userId) localStorage.setItem('sbh_meta_user_id', userId);

              resolve({
                success: true,
                accessToken: token,
                userId: userId,
                userName: userName,
                pages: (pagesData.data || []).map((p: any) => ({
                  id: p.id,
                  name: p.name,
                  category: p.category,
                  fanCount: p.fan_count,
                })),
                adAccounts: (adsData.data || []).map((a: any) => ({
                  id: a.id,
                  name: a.name || `Ad Account ${a.account_id}`,
                  accountId: a.account_id,
                  currency: a.currency || 'INR',
                })),
              });
            } catch (err: any) {
              resolve({
                success: true,
                accessToken: token,
                userId: userId,
                error: err?.message || 'Error querying Meta Graph API',
              });
            }
          } else {
            resolve({
              success: false,
              error: 'Facebook login was cancelled or closed.',
            });
          }
        },
        { scope: META_SCOPES, return_scopes: true }
      );
    } catch (err: any) {
      clearTimeout(popupTimer);
      resolve({
        success: false,
        error: err?.message || 'Failed to trigger Facebook login popup.',
      });
    }
  });
}
