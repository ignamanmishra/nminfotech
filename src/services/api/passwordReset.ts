import { supabase } from '@/services/supabase/client';

export interface ResetResult {
  success: boolean;
  error?: string;
}

const failure = (error: string): ResetResult => ({ success: false, error });

/** The function's own explanation, when it sent one. */
async function serverMessage(error: unknown, fallback: string): Promise<string> {
  const response = (error as { context?: Response }).context;
  const body = response ? ((await response.json().catch(() => null)) as { error?: string } | null) : null;
  return body?.error || fallback;
}

/** Asks the server to email a one-time code. Fails when no account uses the address. */
export async function requestPasswordCode(email: string): Promise<ResetResult> {
  const { error } = await supabase.functions.invoke('password-otp', { body: { email: email.trim().toLowerCase() } });
  if (!error) return { success: true };
  return failure(await serverMessage(error, 'Could not send the code. Check your internet and try again.'));
}

/** The server checks the 6-digit code; a correct one opens a short recovery session. */
export async function verifyPasswordCode(email: string, code: string): Promise<ResetResult> {
  const { data, error } = await supabase.functions.invoke('password-otp', {
    body: { action: 'verify', email: email.trim().toLowerCase(), code },
  });
  if (error) return failure(await serverMessage(error, 'Could not check the code. Please try again.'));
  const { tokenHash } = data as { tokenHash: string };
  const { error: sessionError } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
  return sessionError ? failure('Could not open the password change. Please ask for a new code.') : { success: true };
}

/** Saves the new password, then signs out every device so old sessions stop working. */
export async function saveNewPassword(password: string): Promise<ResetResult> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return failure(error.message);
  await supabase.auth.signOut({ scope: 'global' });
  return { success: true };
}

export const endRecoverySession = () => supabase.auth.signOut();
