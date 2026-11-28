import { supabase } from '@/services/supabase/client';

/**
 * 1-Click OAuth via Supabase Auth
 * Uses the Supabase Callback URL: https://fdpkflazswamyvcfrvbm.supabase.co/auth/v1/callback
 */

export async function loginWithFacebookSupabase(redirectTo?: string) {
  try {
    const targetUrl = redirectTo || `${window.location.origin}/social`;
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'facebook',
      options: {
        redirectTo: targetUrl,
        scopes: 'public_profile',
        queryParams: {
          scope: 'public_profile',
        },
      },
    });

    if (error) {
      console.error('Supabase Facebook OAuth error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, url: data.url };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to start Facebook OAuth' };
  }
}

export async function loginWithGoogleSupabase(redirectTo?: string) {
  try {
    const targetUrl = redirectTo || `${window.location.origin}/social`;
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: targetUrl,
        scopes: 'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
      },
    });

    if (error) {
      console.error('Supabase Google OAuth error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, url: data.url };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to start Google OAuth' };
  }
}

/**
 * Reads provider token returned after successful Supabase OAuth redirect
 */
export async function getProviderTokenFromSession(): Promise<{
  provider?: string;
  providerToken?: string;
} | null> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.provider_token) {
      return {
        provider: (session.user as any)?.app_metadata?.provider || 'facebook',
        providerToken: session.provider_token,
      };
    }
    return null;
  } catch {
    return null;
  }
}
