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

export interface GoogleBusinessProfileItem {
  id: string;
  accountName: string;
  fullResourceName: string;
  name: string;
  category?: string;
  address?: string;
  phone?: string;
  websiteUrl?: string;
  rating?: number;
  reviewCount?: number;
}

export interface YouTubeDiscoveredChannel {
  id: string;
  title: string;
  customUrl?: string;
  thumbnailUrl?: string;
  subscriberCount: string;
  videoCount: string;
  viewCount: string;
}

export interface GoogleLoginResult {
  success: boolean;
  accessToken?: string;
  youtubeChannels?: YouTubeDiscoveredChannel[];
  youtubeError?: string;
  googleBusinessProfiles?: GoogleBusinessProfileItem[];
  error?: string;
}

export interface RealGmbReview {
  reviewId: string;
  name: string; // accounts/{acc}/locations/{loc}/reviews/{rev}
  reviewerName: string;
  starRating: number;
  comment: string;
  createTime: string;
  replyComment?: string;
  replyUpdateTime?: string;
}


export async function fetchGmbLocations(accessToken: string): Promise<GoogleBusinessProfileItem[]> {
  try {
    const accRes = await fetch('https://mybusinessaccountmanagement.googleapis.com/v1/accounts', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!accRes.ok) return [];
    const accData = await accRes.json();
    const accounts: Array<{ name: string; accountName?: string }> = accData.accounts || [];

    const profiles: GoogleBusinessProfileItem[] = [];
    for (const acc of accounts) {
      const locRes = await fetch(
        `https://mybusinessbusinessinformation.googleapis.com/v1/${acc.name}/locations?readMask=name,title,storefrontAddress,phoneNumbers,websiteUri,categories`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!locRes.ok) continue;
      const locData = await locRes.json();
      const locs = locData.locations || [];
      for (const loc of locs) {
        const addrLines = [
          ...(loc.storefrontAddress?.addressLines || []),
          loc.storefrontAddress?.locality,
          loc.storefrontAddress?.administrativeArea,
          loc.storefrontAddress?.postalCode,
        ].filter(Boolean);

        profiles.push({
          id: loc.name, // e.g. "locations/123456"
          accountName: acc.name, // e.g. "accounts/987654"
          fullResourceName: `${acc.name}/${loc.name}`,
          name: loc.title || acc.accountName || 'Google Business Location',
          category: loc.categories?.primaryCategory?.displayName || 'BUSINESS PROFILE',
          address: addrLines.join(', ') || 'Verified Google Business Address',
          phone: loc.phoneNumbers?.primaryPhone || '',
          websiteUrl: loc.websiteUri || '',
        });
      }
    }
    return profiles;
  } catch (err) {
    console.warn('Failed to fetch GMB locations:', err);
    return [];
  }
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

const inMemoryGoogleTokens = new Map<string, string>();
const inMemoryGmailTokens = new Map<string, { token: string; email: string }>();

export function getOrgGoogleToken(organizationId?: string): string | null {
  if (!organizationId) return null;
  return inMemoryGoogleTokens.get(organizationId) || null;
}

export function setOrgGoogleToken(organizationId: string | undefined, token: string): void {
  if (!organizationId) return;
  inMemoryGoogleTokens.set(organizationId, token);
}

export function clearOrgGoogleToken(organizationId?: string): void {
  if (!organizationId) return;
  inMemoryGoogleTokens.delete(organizationId);
}

export async function launchGoogleLogin(
  clientId?: string,
  organizationId?: string
): Promise<GoogleLoginResult> {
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
          if (organizationId) {
            setOrgGoogleToken(organizationId, token);
          }

          try {
            // Fetch YouTube Channels (owned + managedByMe) and Google Business Profile Locations in parallel
            const [ytResponse, ytManagedResponse, gmbProfiles] = await Promise.all([
              fetch(
                'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',
                { headers: { Authorization: `Bearer ${token}` } }
              ).catch(() => null),
              fetch(
                'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&managedByMe=true',
                { headers: { Authorization: `Bearer ${token}` } }
              ).catch(() => null),
              fetchGmbLocations(token),
            ]);

            const channelMap = new Map<string, YouTubeDiscoveredChannel>();
            let youtubeError: string | undefined;

            const parseYtItems = (items: any[]) => {
              for (const item of items) {
                if (!item?.id || channelMap.has(item.id)) continue;
                channelMap.set(item.id, {
                  id: item.id,
                  title: item.snippet?.title || 'YouTube Channel',
                  customUrl: item.snippet?.customUrl || '',
                  thumbnailUrl: item.snippet?.thumbnails?.default?.url || '',
                  subscriberCount: item.statistics?.subscriberCount || '0',
                  videoCount: item.statistics?.videoCount || '0',
                  viewCount: item.statistics?.viewCount || '0',
                });
              }
            };

            if (ytResponse) {
              const ytData = await ytResponse.json().catch(() => ({}));
              if (!ytResponse.ok) {
                youtubeError = ytData?.error?.message || `YouTube API HTTP ${ytResponse.status}`;
              } else {
                parseYtItems(ytData.items || []);
              }
            }

            if (ytManagedResponse && ytManagedResponse.ok) {
              const ytManagedData = await ytManagedResponse.json().catch(() => ({}));
              parseYtItems(ytManagedData.items || []);
            }

            const youtubeChannels = Array.from(channelMap.values());

            resolve({
              success: true,
              accessToken: token,
              youtubeChannels,
              youtubeError,
              googleBusinessProfiles: gmbProfiles,
            });
          } catch {
            resolve({
              success: true,
              accessToken: token,
              youtubeChannels: [],
              googleBusinessProfiles: [],
            });
          }
        },
      });

      (tokenClient as any).requestAccessToken({ prompt: 'select_account' });
    } catch (err: any) {
      resolve({
        success: false,
        error: err?.message || 'Error triggering Google login popup.',
      });
    }
  });
}

/**
 * Verifies a company's Gmail sender email via Google OAuth (`gmail.send` + `userinfo.email`)
 * so automated escalation & inactivity alerts can be sent directly from their verified email.
 */
export async function requestGmailSenderVerification(
  clientId?: string,
  organizationId?: string
): Promise<{ success: boolean; email?: string; accessToken?: string; error?: string }> {
  const googleClientId =
    clientId ||
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    localStorage.getItem('sbh_google_client_id') ||
    '';

  if (!googleClientId || googleClientId.includes('your_google_client_id')) {
    return { success: false, error: 'Google OAuth Client ID is not configured.' };
  }

  await loadGoogleSdk();

  return new Promise((resolve) => {
    if (!window.google?.accounts?.oauth2) {
      resolve({ success: false, error: 'Google Sign-in SDK not available.' });
      return;
    }

    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: googleClientId,
        scope: 'https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/userinfo.email',
        callback: async (tokenResponse) => {
          if (tokenResponse.error || !tokenResponse.access_token) {
            resolve({
              success: false,
              error: tokenResponse.error || 'Gmail authorization was cancelled.',
            });
            return;
          }

          const token = tokenResponse.access_token;
          try {
            const infoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${token}` },
            });
            const info = await infoRes.json().catch(() => ({}));
            const email = info?.email || '';
            if (organizationId && email) {
              inMemoryGmailTokens.set(organizationId, { token, email });
            }
            resolve({ success: true, email, accessToken: token });
          } catch (err: any) {
            resolve({
              success: false,
              error: err?.message || 'Failed to read verified Google email.',
            });
          }
        },
      });
      (tokenClient as any).requestAccessToken({ prompt: 'select_account' });
    } catch (err: any) {
      resolve({ success: false, error: err?.message || 'Gmail verification popup failed.' });
    }
  });
}
