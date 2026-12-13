import { supabase } from '@/services/supabase/client';

export interface ResetResult {
  success: boolean;
  error?: string;
}

const failure = (error: string): ResetResult => ({ success: false, error });

/** Asks the server to email a one-time code. Fails when no account uses the address. */
export async function requestPasswordCode(email: string): Promise<ResetResult> {
  const { error } = await supabase.functions.invoke('password-otp', { body: { email: email.trim().toLowerCase() } });
  if (!error) return { success: true };
  const response = (error as { context?: Response }).context;
  const body = response ? ((await response.json().catch(() => null)) as { error?: string } | null) : null;
  return failure(body?.error || 'Could not send the code. Check your internet and try again.');
}

/** A correct code opens a short recovery session, which allows the password change. */
export async function verifyPasswordCode(email: string, code: string): Promise<ResetResult> {
  const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code, type: 'recovery' });
  return error ? failure('That code is wrong or has expired. Check the newest email or ask for a new code.') : { success: true };
}

/** Saves the new password, then signs out every device so old sessions stop working. */
export async function saveNewPassword(password: string): Promise<ResetResult> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return failure(error.message);
  await supabase.auth.signOut({ scope: 'global' });
  return { success: true };
}

export const endRecoverySession = () => supabase.auth.signOut();
