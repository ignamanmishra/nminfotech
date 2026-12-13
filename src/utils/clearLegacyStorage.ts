/**
 * Older versions kept company data in the browser. It now lives in the database or is read live from Meta,
 * so those copies are removed. (Accounts were uploaded to the database before this.)
 */
const OLD_KEYS = /^nm_(facebook_pages|fb_posts|instagram_accounts|ig_posts|meta_logged_in|meta_user_name|meta_user_id|workspaces)_/;

export function clearLegacyStorage(): void {
  try {
    Object.keys(localStorage)
      .filter((key) => OLD_KEYS.test(key))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // storage can be unavailable in private mode
  }
}
