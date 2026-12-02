import { ConnectedAccount, ConnectedAccountStatus } from '@/types/saas';

export const INITIAL_CONNECTED_ACCOUNTS: ConnectedAccount[] = [];

const STORAGE_KEY = 'sbh_saas_connected_accounts';

export function getConnectedAccounts(businessId?: string): ConnectedAccount[] {
  let list = INITIAL_CONNECTED_ACCOUNTS;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      list = JSON.parse(saved);
    }
  } catch {
    // fallback
  }

  if (businessId && businessId !== 'all') {
    return list.filter((a) => a.businessId === businessId || a.businessId === 'all');
  }
  return list;
}

export function saveConnectedAccounts(accounts: ConnectedAccount[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // ignore
  }
}

export function updateAccountStatus(accountId: string, newStatus: ConnectedAccountStatus): ConnectedAccount[] {
  const all = getConnectedAccounts();
  const updated = all.map((acc) =>
    acc.id === accountId
      ? { ...acc, status: newStatus, lastSyncAt: new Date().toISOString() }
      : acc
  );
  saveConnectedAccounts(updated);
  return updated;
}

export function removeConnectedAccount(accountId: string): ConnectedAccount[] {
  const all = getConnectedAccounts();
  const updated = all.filter((a) => a.id !== accountId);
  saveConnectedAccounts(updated);
  return updated;
}
