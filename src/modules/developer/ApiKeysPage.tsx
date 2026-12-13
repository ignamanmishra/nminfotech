import React, { useEffect, useState } from 'react';
import { KeyRound, Plus, Copy, Trash2, AlertCircle } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { useAuth } from '@/contexts/AuthContext';
import {
  ApiKeyRecord,
  fetchApiKeys,
  createScopedApiKey,
  revokeApiKey,
} from '@/services/saas/opsGovernanceService';

export const ApiKeysPage: React.FC = () => {
  const { user } = useAuth();
  const orgId = user?.organizationId || '';
  const [keys, setKeys] = useState<ApiKeyRecord[]>([]);
  const [keyName, setKeyName] = useState('');
  const [newRawKey, setNewRawKey] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchApiKeys(orgId).then(setKeys);
  }, [orgId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyName.trim()) return;
    setErrorMsg('');
    setNewRawKey('');
    const res = await createScopedApiKey(orgId, keyName, ['read:analytics', 'write:leads']);
    if (!res.success || !res.record) {
      setErrorMsg(res.error || 'Could not create API key.');
      return;
    }
    setKeys((prev) => [res.record!, ...prev]);
    setNewRawKey(res.rawKey || '');
    setKeyName('');
  };

  const handleRevoke = async (id: string) => {
    const ok = await revokeApiKey(id);
    if (ok) {
      setKeys((prev) => prev.map((k) => (k.id === id ? { ...k, isActive: false } : k)));
    }
  };

  return (
    <PageContainer
      title="Developer API Keys & Webhooks"
      subtitle="Scoped SHA-256 hashed API keys for external CRM and reporting integrations"
    >
      <form onSubmit={handleCreate} className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-wrap gap-3 items-center">
        <input
          type="text"
          required
          value={keyName}
          onChange={(e) => setKeyName(e.target.value)}
          placeholder="Key label (e.g. Hospital ERP Sync)"
          className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Generate API Key
        </button>
      </form>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {newRawKey && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
          <p className="text-xs font-bold text-emerald-900">
            Copy this API key now — it will not be shown again:
          </p>
          <div className="flex items-center gap-2">
            <code className="px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-xs font-mono text-slate-900 flex-1">
              {newRawKey}
            </code>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(newRawKey)}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
        {keys.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            <KeyRound className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            No API keys generated yet.
          </div>
        ) : (
          keys.map((k) => (
            <div key={k.id} className="p-4 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-slate-900">{k.name}</div>
                <div className="font-mono text-[11px] text-slate-400">
                  {k.keyPrefix}•••••••• • Scopes: {k.scopes.join(', ')}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    k.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {k.isActive ? 'ACTIVE' : 'REVOKED'}
                </span>
                {k.isActive && (
                  <button
                    type="button"
                    onClick={() => void handleRevoke(k.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                    title="Revoke key"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </PageContainer>
  );
};
