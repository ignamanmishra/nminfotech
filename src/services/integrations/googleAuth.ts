/**
 * Google Identity Services (GSI) OAuth 2.0 Integration
 * Allows 1-click "Sign in with Google" to discover YouTube channels and Google Business Profiles.
 */

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: {
              access_token?: string;
              error?: string;
              expires_in?: number;
            }) => void;
          }) => {
            requestAccessToken: () => void;
          };
        };
      };
    };
  }
}

export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/business.manage',
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/userinfo.email',
].join(' ');

export interface GoogleLoginResult {
  success: boolean;
  accessToken?: string;
  youtubeChannels?: Array<{ id: string; title: string; subscriberCount: string; videoCount: string }>;
  googleBusinessProfiles?: Array<{ id: string; name: string; address?: string; rating?: number; reviewCount?: number }>;
  error?: string;
}

export function loadGoogleSdk(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.google?.accounts?.oauth2) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function launchGoogleLogin(clientId?: string): Promise<GoogleLoginResult> {
  const googleClientId = clientId || import.meta.env.VITE_GOOGLE_CLIENT_ID || localStorage.getItem('sbh_google_client_id') || '';

  if (!googleClientId) {
    return {
      success: false,
      error: 'GOOGLE_CLIENT_ID_REQUIRED',
    };
  }

  await loadGoogleSdk();

  return new Promise((resolve) => {
    if (!window.google?.accounts?.oauth2) {
      resolve({
        success: false,
        error: 'Unable to initialize Google Sign-in SDK. Please check connection.',
      });
      return;
    }

    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: googleClientId,
        scope: GOOGLE_SCOPES,
        callback: async (tokenResponse) => {
          if (tokenResponse.error || !tokenResponse.access_token) {
            resolve({
              success: false,
              error: tokenResponse.error || 'Google login was cancelled.',
            });
            return;
          }

          const token = tokenResponse.access_token;

          try {
            // Fetch YouTube Channels
            const ytRes = await fetch(
              'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
              { headers: { Authorization: `Bearer ${token}` } }
            );
            const ytData = await ytRes.json();

            const youtubeChannels = ytData.items?.map((item: any) => ({
              id: item.id,
              title: item.snippet?.title || 'YouTube Channel',
              subscriberCount: item.statistics?.subscriberCount || '0',
              videoCount: item.statistics?.videoCount || '0',
            })) || [];

            resolve({
              success: true,
              accessToken: token,
              youtubeChannels,
            });
          } catch (e: any) {
            resolve({
              success: true,
              accessToken: token,
              youtubeChannels: [],
            });
          }
        },
      });

      tokenClient.requestAccessToken();
    } catch (err: any) {
      resolve({
        success: false,
        error: err?.message || 'Error triggering Google login popup.',
      });
    }
  });
}
