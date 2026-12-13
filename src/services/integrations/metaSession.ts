import type { DiscoveredFacebookPage } from './facebookOAuthService';

/**
 * Meta access tokens for the signed-in tab, held in memory only: never in browser storage or the database.
 * They are gone after a reload, when the person signs in with Facebook again.
 */
const tokens = new Map<string, string>();
let owner = '';
let version = 0;

export function rememberMetaTokens(orgId: string, pages: DiscoveredFacebookPage[]): void {
  if (owner !== orgId) tokens.clear();
  owner = orgId;
  for (const page of pages) {
    if (!page.accessToken) continue;
    tokens.set(page.id, page.accessToken);
    if (page.igAccount) tokens.set(page.igAccount.id, page.accessToken);
  }
  version += 1;
}

export const metaToken = (orgId: string, accountId: string) => (owner === orgId ? tokens.get(accountId) : undefined);

export const metaSessionVersion = () => version;
