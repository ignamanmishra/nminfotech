import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Heart, KeyRound, Loader2, MessageCircle, Plus, RefreshCw, Trash2, Zap } from 'lucide-react';
import { PageContainer } from '@/layouts/PageContainer';
import { PageHero } from '@/components/ui/PageHero';
import { ConfirmDialog, ConnectedDialog, ConnectedSummary, SelectAccountsDialog, TokenDialog } from '@/components/ui/AccountDialogs';
import { useBusiness } from '@/contexts/BusinessContext';
import { useAuth } from '@/hooks/useAuth';
import { SocialPlatform, removeSocialAccount, saveSocialAccounts, useSocialAccounts } from '@/services/api/connectedSocial';
import { DiscoveredFacebookPage, fetchFacebookUserAndPages, startFacebookOAuthPopup, missingPermissionMessage } from '@/services/integrations/facebookOAuthService';
import { metaSessionVersion, metaToken, rememberMetaTokens } from '@/services/integrations/metaSession';

export interface MetaPost {
  id: string;
  accountId: string;
  accountName: string;
  text: string;
  createdAt: string;
  likes: number;
  comments: number;
  imageUrl?: string;
}

export interface LiveData {
  posts: MetaPost[];
  followers: Record<string, number>;
  /** Meta's own message when an account could not be read. */
  problem?: string;
}

export type LiveLoader = (accounts: { id: string; name: string; token: string }[]) => Promise<LiveData>;

interface Props {
  platform: Exclude<SocialPlatform, 'youtube'>;
  load: LiveLoader;
  chart?: (posts: MetaPost[]) => React.ReactNode;
}

const COPY = {
  facebook: { name: 'Facebook Pages', one: 'Facebook Page', followers: 'followers', gradient: 'from-[#1877F2] to-[#6366F1]', letter: 'f' },
  instagram: { name: 'Instagram Accounts', one: 'Instagram account', followers: 'followers', gradient: 'from-[#F59E0B] via-[#EC4899] to-[#8B5CF6]', letter: 'ig' },
};

interface Option {
  id: string;
  name: string;
  detail: string;
  pictureUrl?: string;
}

const toOptions = (platform: Props['platform'], pages: DiscoveredFacebookPage[]): Option[] =>
  platform === 'facebook'
    ? pages.map((p) => ({ id: p.id, name: p.name, detail: p.category }))
    : pages
        .filter((p) => p.igAccount)
        .map((p) => ({
          id: p.igAccount!.id,
          name: `@${p.igAccount!.username}`,
          detail: `Linked to Page: ${p.name}`,
          pictureUrl: p.igAccount!.profilePictureUrl,
        }));

export const MetaAccountsView: React.FC<Props> = ({ platform, load, chart }) => {
  const copy = COPY[platform];
  const { user } = useAuth();
  const { businesses, selectedBusinessId, setSelectedBusinessId } = useBusiness();
  const orgId = (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) || user?.organizationId || '';
  const queryClient = useQueryClient();
  const saved = useSocialAccounts(orgId, platform);
  const [session, setSession] = useState(metaSessionVersion());
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [options, setOptions] = useState<Option[] | null>(null);
  const [tokenOpen, setTokenOpen] = useState(false);
  const [connected, setConnected] = useState<ConnectedSummary | null>(null);
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null);

  const unit = businesses.find((b) => b.id === selectedBusinessId);
  const accounts = (saved.data ?? []).filter((a) => !unit || a.businessId === unit.id);
  const signedIn = accounts
    .map((a) => ({ id: a.externalId, name: a.name, token: metaToken(orgId, a.externalId) || '' }))
    .filter((a) => a.token);
  const needsSignIn = accounts.length > 0 && signedIn.length < accounts.length;

  const live = useQuery({
    queryKey: ['social-live', platform, orgId, session, signedIn.map((a) => a.id).join(',')],
    enabled: signedIn.length > 0,
    refetchInterval: 60_000,
    gcTime: 5 * 60_000,
    queryFn: () => load(signedIn),
  });
  const posts = live.data?.posts ?? [];

  const discover = async (accessToken: string) => {
    const found = await fetchFacebookUserAndPages(accessToken);
    if (!found.success) throw new Error(found.error || 'Facebook did not return your Pages.');
    rememberMetaTokens(orgId, found.pages);
    setSession(metaSessionVersion());
    const list = toOptions(platform, found.pages);
    if (found.pages.length === 0) {
      throw new Error('Facebook shared no Page with this app. Sign in again, choose "Edit access" and tick your Pages. A personal profile cannot be added: Meta allows Pages only.');
    }
    if (list.length === 0) {
      throw new Error('None of your Pages has an Instagram professional account linked. In Instagram switch to Business or Creator, then link it to your Facebook Page.');
    }
    setOptions(list);
    if (found.missingPermissions?.length) setProblem(missingPermissionMessage(found.missingPermissions));
  };

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setProblem('');
    try {
      await action();
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const signIn = () =>
    run(async () => {
      const auth = await startFacebookOAuthPopup();
      if (!auth.success || !auth.accessToken) throw new Error(auth.error || 'Facebook sign-in was not completed.');
      await discover(auth.accessToken);
    });

  const addChosen = (ids: string[]) =>
    run(async () => {
      const chosen = (options ?? []).filter((o) => ids.includes(o.id));
      const businessId = unit?.id || businesses[0]?.id || '';
      await saveSocialAccounts(orgId, platform, chosen.map((o) => ({ externalId: o.id, name: o.name, businessId, pictureUrl: o.pictureUrl })));
      setOptions(null);
      await queryClient.invalidateQueries({ queryKey: ['social-accounts', orgId, platform] });
      setConnected({ title: `${copy.one} connected`, unitName: unit?.name || 'your company', accounts: chosen.map((o) => o.name) });
    });

  const remove = () => {
    const target = removing;
    setRemoving(null);
    if (!target) return;
    void run(async () => {
      await removeSocialAccount(orgId, platform, target.id);
      await queryClient.invalidateQueries({ queryKey: ['social-accounts', orgId, platform] });
    });
  };

  const button = 'min-h-[42px] px-4 rounded-2xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60';

  return (
    <PageContainer>
      <PageHero
        eyebrow="Official Meta Graph API"
        icon={<span className="text-2xl font-bold">{copy.letter}</span>}
        title={copy.name}
        subtitle="Add accounts to each business unit. The list is saved for your whole company."
        actions={
          <>
            {businesses.length > 0 && (
              <select
                aria-label="Business unit"
                value={selectedBusinessId}
                onChange={(e) => setSelectedBusinessId(e.target.value)}
                className="min-h-[42px] rounded-2xl bg-white text-slate-800 text-sm font-semibold px-3"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            )}
            <button type="button" onClick={() => setTokenOpen(true)} className={`${button} border border-white/30 text-white`}>
              <KeyRound className="w-4 h-4" /> Use a token
            </button>
            <button type="button" disabled={busy || !orgId} onClick={() => void signIn()} className={`${button} bg-white text-[#1877F2] shadow-lg`}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Add with Facebook
            </button>
          </>
        }
      />

      {(problem || live.data?.problem || saved.error) && (
        <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{problem || live.data?.problem || (saved.error as Error).message}</span>
        </div>
      )}

      {needsSignIn && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 p-4">
          <p className="text-sm text-slate-700">
            <strong>Sign in with Facebook to load live numbers and posts.</strong> For safety the access key is not stored, so it is asked again after a reload.
          </p>
          <button type="button" disabled={busy} onClick={() => void signIn()} className={`${button} bg-[#5B5BF6] text-white shrink-0`}>
            <Zap className="w-4 h-4" /> Load live data
          </button>
        </div>
      )}

      {saved.isLoading ? (
        <p role="status" className="p-10 text-center text-sm font-semibold text-slate-500">Loading accounts…</p>
      ) : accounts.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-indigo-200 bg-white p-10 text-center">
          <span className={`mx-auto w-16 h-16 rounded-3xl bg-gradient-to-br ${copy.gradient} text-white text-2xl font-bold flex items-center justify-center`}>{copy.letter}</span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">No {copy.one} added to {unit?.name || 'this company'} yet</h2>
          <p className="mt-1 text-sm text-slate-500">Press “Add with Facebook”, choose your Pages, then tick what to add.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {accounts.map((account) => {
            const followers = live.data?.followers[account.externalId];
            return (
              <article key={account.externalId} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className={`h-16 bg-gradient-to-r ${copy.gradient}`} />
                <div className="px-5 pb-5">
                  <div className="-mt-8 flex items-end justify-between">
                    {account.pictureUrl ? (
                      <img src={account.pictureUrl} alt="" className="w-16 h-16 rounded-2xl border-4 border-white object-cover bg-white" />
                    ) : (
                      <span className="w-16 h-16 rounded-2xl border-4 border-white bg-slate-900 text-white text-xl font-bold flex items-center justify-center">
                        {account.name.replace('@', '').charAt(0).toUpperCase()}
                      </span>
                    )}
                    <button type="button" aria-label={`Remove ${account.name}`} onClick={() => setRemoving({ id: account.externalId, name: account.name })} className="w-10 h-10 rounded-xl border border-slate-200 text-rose-600 flex items-center justify-center cursor-pointer hover:bg-rose-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="mt-3 font-bold text-slate-900 truncate">{account.name}</h3>
                  <p className="text-xs text-slate-500">{businesses.find((b) => b.id === account.businessId)?.name || 'No unit'}</p>
                  <p className="mt-3 text-2xl font-bold text-slate-900">
                    {followers === undefined ? '—' : followers.toLocaleString('en-IN')}
                    <span className="ml-1.5 text-xs font-semibold text-slate-500">{copy.followers}</span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {chart && posts.length > 0 && chart(posts)}

      {signedIn.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-slate-900">Latest posts, live from Meta</h2>
            <button type="button" onClick={() => void live.refetch()} className={`${button} border border-slate-200 text-slate-700`}>
              <RefreshCw className={`w-4 h-4 ${live.isFetching ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>
          {live.isLoading ? (
            <p role="status" className="p-6 text-center text-sm text-slate-500">Loading posts…</p>
          ) : posts.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">Meta returned no posts for these accounts.</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {posts.map((post) => (
                <li key={post.id} className="flex gap-3 rounded-2xl border border-slate-100 p-3">
                  {post.imageUrl && <img src={post.imageUrl} alt="" loading="lazy" className="w-20 h-20 rounded-xl object-cover shrink-0" />}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#5B5BF6] truncate">{post.accountName}</p>
                    <p className="text-sm text-slate-700 line-clamp-2">{post.text || 'No caption'}</p>
                    <p className="mt-1.5 flex items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {post.likes}</span>
                      <span className="inline-flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" /> {post.comments}</span>
                      <span>{new Date(post.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <SelectAccountsDialog
        open={options !== null}
        title={`Choose ${copy.name}`}
        unitName={unit?.name || 'your company'}
        options={options ?? []}
        onCancel={() => setOptions(null)}
        onConfirm={(ids) => void addChosen(ids)}
      />
      <TokenDialog
        open={tokenOpen}
        onCancel={() => setTokenOpen(false)}
        onSubmit={(token) => {
          setTokenOpen(false);
          void run(() => discover(token));
        }}
      />
      <ConfirmDialog
        open={removing !== null}
        title={`Remove ${removing?.name}?`}
        message="It is removed from your panel. Nothing changes on Facebook or Instagram."
        confirmLabel="Remove"
        onCancel={() => setRemoving(null)}
        onConfirm={remove}
      />
      <ConnectedDialog summary={connected} onClose={() => setConnected(null)} />
    </PageContainer>
  );
};
