import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function getAesKey(): Promise<CryptoKey> {
  const raw = Deno.env.get('GOOGLE_TOKEN_ENCRYPTION_KEY') || '';
  if (!raw || raw.length < 32) {
    throw new Error('GOOGLE_TOKEN_ENCRYPTION_KEY is not configured');
  }
  const keyBytes = new TextEncoder().encode(raw.slice(0, 32));
  return crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function encryptRefreshToken(plaintext: string): Promise<{
  ciphertext: string;
  iv: string;
  tag: string;
}> {
  const key = await getAesKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const encrypted = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded)
  );
  // WebCrypto appends 16-byte GCM tag at the end
  const tag = encrypted.slice(encrypted.length - 16);
  const ciphertext = encrypted.slice(0, encrypted.length - 16);
  return { ciphertext: toBase64(ciphertext), iv: toBase64(iv), tag: toBase64(tag) };
}

export async function decryptRefreshToken(ciphertextB64: string, ivB64: string, tagB64: string): Promise<string> {
  const key = await getAesKey();
  const ciphertext = fromBase64(ciphertextB64);
  const tag = fromBase64(tagB64);
  const combined = new Uint8Array(ciphertext.length + tag.length);
  combined.set(ciphertext, 0);
  combined.set(tag, ciphertext.length);
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(ivB64) },
    key,
    combined
  );
  return new TextDecoder().decode(decrypted);
}

export async function getValidGoogleAccessToken(
  supabaseAdmin: SupabaseClient,
  connectionId: string,
  organizationId: string
): Promise<{ accessToken: string } | { error: string; reauthRequired?: boolean }> {
  const { data: conn, error } = await supabaseAdmin
    .from('google_oauth_connections')
    .select('*')
    .eq('id', connectionId)
    .eq('organization_id', organizationId)
    .maybeSingle();

  if (error || !conn) {
    return { error: 'Google connection not found for organization' };
  }
  if (conn.connection_status === 'reauthorization_required') {
    return { error: 'Google reauthorization required', reauthRequired: true };
  }

  const refreshToken = await decryptRefreshToken(
    conn.refresh_token_ciphertext,
    conn.refresh_token_iv,
    conn.refresh_token_tag
  );

  const clientId = (Deno.env.get('GOOGLE_CLIENT_ID') || '').trim();
  const clientSecret = (Deno.env.get('GOOGLE_CLIENT_SECRET') || '').trim();
  if (!clientId || !clientSecret) {
    return { error: 'GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET missing' };
  }

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  const body = await res.json();
  if (!res.ok || !body.access_token) {
    const errCode = String(body.error || `http_${res.status}`);
    if (errCode === 'invalid_grant') {
      await supabaseAdmin
        .from('google_oauth_connections')
        .update({
          connection_status: 'reauthorization_required',
          last_error_code: 'invalid_grant',
          last_error_at: new Date().toISOString(),
        })
        .eq('id', connectionId);
      return { error: 'Google authorization expired or revoked', reauthRequired: true };
    }
    return { error: `Token refresh failed (${errCode})` };
  }

  const updatePatch: Record<string, unknown> = {
    last_token_refresh_at: new Date().toISOString(),
    connection_status: 'connected',
    last_error_code: null,
  };
  // Never overwrite existing refresh_token with NULL; only update if Google issued a new one
  if (typeof body.refresh_token === 'string' && body.refresh_token.length > 0) {
    const enc = await encryptRefreshToken(body.refresh_token);
    updatePatch.refresh_token_ciphertext = enc.ciphertext;
    updatePatch.refresh_token_iv = enc.iv;
    updatePatch.refresh_token_tag = enc.tag;
  }

  await supabaseAdmin.from('google_oauth_connections').update(updatePatch).eq('id', connectionId);
  return { accessToken: body.access_token };
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}
