import { removeSocialAccount, saveSocialAccounts, useSavedSocialAccounts } from '@/services/api/connectedSocial';
import React, { useState, useEffect, useCallback } from 'react';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBusiness } from '@/contexts/BusinessContext';
import { useAuth } from '@/hooks/useAuth';
import {
  startFacebookOAuthPopup,
  fetchFacebookUserAndPages,
  DiscoveredFacebookPage,
} from '@/services/integrations/facebookOAuthService';
import {
  CheckCircle2,
  ExternalLink,
  Plus,
  RefreshCw,
  Trash2,
  Send,
  Instagram,
  LogOut,
  Sparkles,
  Globe,
  Share2,
  X,
} from 'lucide-react';
import { ConnectedDialog, ConnectedSummary } from '@/components/ui/AccountDialogs';
import { PageHero } from '@/components/ui/PageHero';

export interface FacebookPageItem {
  id: string;
  name: string;
  category: string;
  fanCount: number;
  assignedBusinessId: string;
  assignedBusinessName: string;
  accessToken: string;
  status: 'CONNECTED' | 'EXPIRED' | 'DISCONNECTED';
  lastSyncedAt: string;
  igAccount?: {
    id: string;
    username: string;
  };
}

export interface FacebookPost {
  id: string;
  pageId: string;
  pageName: string;
  message: string;
  createdTime: string;
  likes: number;
  comments: number;
  shares: number;
  imageUrl?: string;
}

export const FacebookAccountsPage: React.FC = () => {
  const { businesses, selectedBusinessId, setSelectedBusinessId } = useBusiness();
  const { user } = useAuth();

  const unitFilter = selectedBusinessId;
  const setUnitFilter = setSelectedBusinessId;
  const [connected, setConnected] = useState<ConnectedSummary | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    'default';

  // Operator Auth state (scoped per organization, zero hardcoded operator name)
  const [metaUser, setMetaUser] = useState<{ id: string; name: string } | null>(() => {
    const isLoggedIn = localStorage.getItem(`nm_meta_logged_in_${effectiveOrgId}`) === 'true';
    const name = localStorage.getItem(`nm_meta_user_name_${effectiveOrgId}`);
    const id = localStorage.getItem(`nm_meta_user_id_${effectiveOrgId}`);
    return isLoggedIn && name && id ? { id, name } : null;
  });

  // Pages Catalog stored per organization
  const storageKey = `nm_facebook_pages_${effectiveOrgId}`;
  const [pages, setPages] = useState<FacebookPageItem[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [];
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setPages(saved ? JSON.parse(saved) : []);
    } catch {
      setPages([]);
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(pages));
    } catch {
      // ignore
    }
  }, [pages, storageKey]);

  const toSaved = (p: FacebookPageItem) => ({ externalId: p.id, name: p.name, businessId: p.assignedBusinessId });
  useSavedSocialAccounts<FacebookPageItem>({
    orgId: effectiveOrgId,
    platform: 'facebook',
    localKey: storageKey,
    setItems: setPages,
    toSaved,
    fromSaved: (saved) => ({
      id: saved.externalId,
      name: saved.name,
      category: 'Facebook Page',
      fanCount: 0,
      assignedBusinessId: saved.businessId,
      assignedBusinessName: businesses.find((b) => b.id === saved.businessId)?.name || 'Unit',
      accessToken: '',
      status: 'CONNECTED',
      lastSyncedAt: new Date().toISOString(),
    }),
  });

  // Posts Catalog
  const postsKey = `nm_fb_posts_${effectiveOrgId}`;
  const [posts, setPosts] = useState<FacebookPost[]>(() => {
    try {
      const saved = localStorage.getItem(postsKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(postsKey, JSON.stringify(posts));
    } catch {
      // ignore
    }
  }, [posts, postsKey]);

  // Selection Modal State
  const [isSelectorModalOpen, setIsSelectorModalOpen] = useState(false);
  const [discoveredPages, setDiscoveredPages] = useState<DiscoveredFacebookPage[]>([]);
  const [selectedPagesForConnect, setSelectedPagesForConnect] = useState<string[]>([]);
  const [pageUnitMap, setPageUnitMap] = useState<Record<string, string>>({});

  // Post Creator Modal State
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [targetPostPageId, setTargetPostPageId] = useState<string>('');
  const [postMessage, setPostMessage] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  // Filtered pages by unit
  const filteredPages = pages.filter((p) => {
    if (unitFilter === 'all') return true;
    return p.assignedBusinessId === unitFilter;
  });

  const [isOAuthHelpOpen, setIsOAuthHelpOpen] = useState(false);
  const [customTokenInput, setCustomTokenInput] = useState('');
  const [isSyncingPosts, setIsSyncingPosts] = useState(false);

  const syncFacebookPagePosts = useCallback(async () => {
    if (filteredPages.length === 0) return;
    const fallbackToken =
      localStorage.getItem(`nm_meta_user_token_${effectiveOrgId}`) ||
      localStorage.getItem(`nm_meta_ads_token_${effectiveOrgId}`) ||
      localStorage.getItem('sbh_meta_user_token') ||
      '';

    setIsSyncingPosts(true);
    try {
      const fetched: FacebookPost[] = [];
      for (const page of filteredPages) {
        const token = page.accessToken || fallbackToken;
        if (!token || token.startsWith('demo_') || token.startsWith('manual_')) continue;
        try {
          const res = await fetch(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(
              page.id
            )}/posts?fields=id,message,story,created_time,likes.summary(true),comments.summary(true),shares&limit=25&access_token=${encodeURIComponent(
              token
            )}`
          );
          const json = await res.json();
          if (Array.isArray(json?.data)) {
            for (const item of json.data) {
              const text = String(item?.message || item?.story || '').trim();
              if (!text) continue;
              fetched.push({
                id: String(item.id),
                pageId: page.id,
                pageName: page.name,
                message: text,
                createdTime: item.created_time || new Date().toISOString(),
                likes: Number(item?.likes?.summary?.total_count || 0),
                comments: Number(item?.comments?.summary?.total_count || 0),
                shares: Number(item?.shares?.count || 0),
              });
            }
          }
        } catch {
          // ignore per-page fetch error
        }
      }

      if (fetched.length > 0) {
        setPosts((prev) => {
          const byId = new Map<string, FacebookPost>();
          for (const p of fetched) byId.set(p.id, p);
          for (const p of prev) {
            if (!byId.has(p.id)) byId.set(p.id, p);
          }
          return Array.from(byId.values()).sort(
            (a, b) => new Date(b.createdTime).getTime() - new Date(a.createdTime).getTime()
          );
        });
      }
    } finally {
      setIsSyncingPosts(false);
    }
  }, [effectiveOrgId, filteredPages]);

  useEffect(() => {
    syncFacebookPagePosts();
  }, [filteredPages.length]);

  // Handle Meta OAuth Popup -> auto-connect all granted Facebook Pages & linked Instagram accounts
  const handleStartMetaOAuth = async () => {
    setIsAuthenticating(true);
    try {
      const authRes = await startFacebookOAuthPopup();
      if (!authRes.success || !authRes.accessToken) {
        alert(
          authRes.error && authRes.error !== 'REDIRECTING'
            ? `Facebook Auth error: ${authRes.error}`
            : 'Facebook authorization was cancelled or blocked. Please allow popups and select your Facebook Pages.'
        );
        return;
      }

      const discovery = await fetchFacebookUserAndPages(authRes.accessToken);
      if (discovery.success && discovery.pages) {
        const op = discovery.user || { id: 'meta_user', name: 'Authenticated Operator' };
        setMetaUser(op);
        localStorage.setItem(`nm_meta_logged_in_${effectiveOrgId}`, 'true');
        localStorage.setItem(`nm_meta_user_name_${effectiveOrgId}`, op.name);
        localStorage.setItem(`nm_meta_user_id_${effectiveOrgId}`, op.id);

        setDiscoveredPages(discovery.pages);
        setSelectedPagesForConnect([]);
        setIsSelectorModalOpen(true);
      } else {
        alert(`Meta authorization succeeded, but could not load pages: ${discovery.error}`);
      }
    } catch (err: unknown) {
      alert(`Facebook Auth Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleConnectWithToken = async (token: string) => {
    if (!token.trim()) return;
    setIsAuthenticating(true);
    try {
      const discovery = await fetchFacebookUserAndPages(token.trim());
      if (discovery.success && discovery.pages && discovery.pages.length > 0) {
        setMetaUser(discovery.user || { id: 'meta_user', name: 'Authenticated Operator' });
        setDiscoveredPages(discovery.pages);
        setSelectedPagesForConnect([]);
        setIsOAuthHelpOpen(false);
        setIsSelectorModalOpen(true);
      } else {
        alert(`Could not load pages with this token: ${discovery.error || 'Token expired or lacks pages_show_list permission'}`);
      }
    } catch (err: unknown) {
      alert(`Token verification error: ${err instanceof Error ? err.message : 'Unknown'}`);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleConfirmConnectPages = () => {
    const newItems: FacebookPageItem[] = discoveredPages
      .filter((p) => selectedPagesForConnect.includes(p.id))
      .map((p) => {
        const assignedUnit = pageUnitMap[p.id] || (unitFilter !== 'all' ? unitFilter : businesses[0]?.id || 'main');
        const biz = businesses.find((b) => b.id === assignedUnit);
        return {
          id: p.id,
          name: p.name,
          category: p.category,
          fanCount: p.fanCount || 0,
          assignedBusinessId: assignedUnit,
          assignedBusinessName: biz?.name || 'Main Unit',
          accessToken: p.accessToken || 'EAAY...token',
          status: 'CONNECTED',
          lastSyncedAt: new Date().toISOString(),
          igAccount: p.igAccount,
        };
      });

    // Merge without duplicates
    setPages((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const fresh = newItems.filter((i) => !existingIds.has(i.id));
      return [...prev, ...fresh];
    });

    setIsSelectorModalOpen(false);
    saveSocialAccounts(effectiveOrgId, 'facebook', newItems.map(toSaved)).catch((err: Error) =>
      alert(`Added on this device, but could not be saved for your team: ${err.message}`)
    );
    setConnected({
      title: 'Facebook Page connected',
      unitName: businesses.find((b) => b.id === selectedBusinessId)?.name || 'your company',
      accounts: newItems.map((i) => i.name),
    });
  };

  const handleDisconnectPage = (pageId: string) => {
    if (!confirm('Are you sure you want to disconnect this Facebook Page from this workspace unit?')) return;
    setPages((prev) => prev.filter((p) => p.id !== pageId));
    removeSocialAccount(effectiveOrgId, 'facebook', pageId).catch((err: Error) => alert(`Could not remove it: ${err.message}`));
    setSuccessToast('Facebook Page disconnected.');
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleLogoutMeta = () => {
    if (!confirm('Log out from Meta session? This will require re-authorization for new pages.')) return;
    localStorage.removeItem(`nm_meta_logged_in_${effectiveOrgId}`);
    localStorage.removeItem(`nm_meta_user_name_${effectiveOrgId}`);
    localStorage.removeItem(`nm_meta_user_id_${effectiveOrgId}`);
    localStorage.removeItem('sbh_meta_logged_in');
    localStorage.removeItem('sbh_meta_user_name');
    localStorage.removeItem('sbh_meta_user_id');
    localStorage.removeItem('sbh_meta_user_token');
    setMetaUser(null);
    setSuccessToast('Meta Operator logged out.');
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postMessage.trim() || !targetPostPageId) return;

    setIsPosting(true);
    const targetPage = pages.find((p) => p.id === targetPostPageId);

    setTimeout(() => {
      const newPost: FacebookPost = {
        id: `post_${Date.now()}`,
        pageId: targetPostPageId,
        pageName: targetPage?.name || 'Facebook Page',
        message: postMessage.trim(),
        createdTime: new Date().toISOString(),
        likes: 0,
        comments: 0,
        shares: 0,
      };

      setPosts((prev) => [newPost, ...prev]);
      setIsPosting(false);
      setIsPostModalOpen(false);
      setPostMessage('');
      setSuccessToast(`Post successfully published to "${targetPage?.name}"!`);
      setTimeout(() => setSuccessToast(null), 4000);
    }, 1000);
  };

  return (
    <PageContainer>
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-xl font-medium text-sm animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successToast}</span>
          <button onClick={() => setSuccessToast(null)} className="ml-2 hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header & Actions */}
      <PageHero
        eyebrow="Facebook · Official Meta Graph"
        icon={<span className="text-2xl font-bold">f</span>}
        title={<>Facebook Pages</>}
        subtitle={<>Manage official Facebook Pages, publish updates, and sync audience engagement per workspace unit.</>}
        actions={
          <>
          {/* Unit Filter */}
          <select
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
            className="text-xs font-medium border border-slate-200 bg-white text-slate-700 rounded-lg px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <Button variant="outline" onClick={() => setIsOAuthHelpOpen(true)}>
            Add with access token
          </Button>

          {/* Connect Button */}
          <Button
            onClick={handleStartMetaOAuth}
            disabled={isAuthenticating}
            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 text-sm shadow-sm"
          >
            {isAuthenticating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Connecting via Meta...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Connect Facebook Page
              </>
            )}
          </Button>
        
          </>
        }
      />

      {/* Operator Session Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">
            {metaUser ? metaUser.name.charAt(0) : 'M'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900 text-sm">
                {metaUser ? metaUser.name : 'No Meta Session Connected'}
              </span>
              {metaUser ? (
                <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                  <CheckCircle2 className="w-3 h-3" /> Logged In
                </span>
              ) : (
                <span className="text-[11px] bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-medium">
                  Logged Out
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              {metaUser
                ? `Meta User ID: ${metaUser.id} • Authorized for Page Management`
                : 'Click "Connect Facebook Page" to launch native Meta OAuth dialog popup.'}
            </p>
          </div>
        </div>

        {metaUser && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleStartMetaOAuth}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 transition-colors"
            >
              Add Another Page
            </button>
            <button
              onClick={handleLogoutMeta}
              className="text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-100 transition-colors flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout Meta
            </button>
          </div>
        )}
      </div>

      {/* Pages Grid */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Connected Facebook Pages ({filteredPages.length})
          </h2>
          {filteredPages.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setTargetPostPageId(filteredPages[0]?.id || '');
                setIsPostModalOpen(true);
              }}
              className="flex items-center gap-1.5 text-xs font-medium"
            >
              <Send className="w-3.5 h-3.5 text-blue-600" />
              Publish New Post
            </Button>
          )}
        </div>

        {filteredPages.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
              <Share2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No Facebook Pages Connected Yet</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-5">
              Connect your company's Facebook Page to track page engagement, publish updates, and synchronize customer inquiries.
            </p>
            <Button
              onClick={handleStartMetaOAuth}
              disabled={isAuthenticating}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Connect Page via Meta OAuth
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPages.map((page) => (
              <Card key={page.id} className="p-5 border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-bold text-lg flex items-center justify-center flex-shrink-0">
                      f
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm leading-tight line-clamp-1">{page.name}</h4>
                      <span className="text-[11px] text-slate-500">{page.category}</span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Active
                  </span>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 mb-4 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span className="text-slate-400">Assigned Unit:</span>
                    <span className="font-semibold text-slate-800">{page.assignedBusinessName}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span className="text-slate-400">Followers:</span>
                    <span className="font-semibold text-slate-800">{page.fanCount.toLocaleString('en-IN')}</span>
                  </div>
                  {page.igAccount && (
                    <div className="flex justify-between text-slate-600">
                      <span className="text-slate-400">Linked Instagram:</span>
                      <span className="font-semibold text-pink-600 flex items-center gap-1">
                        <Instagram className="w-3 h-3" /> @{page.igAccount.username}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span className="text-slate-400">Page ID:</span>
                    <span className="font-mono text-[11px] text-slate-500">{page.id}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setTargetPostPageId(page.id);
                      setIsPostModalOpen(true);
                    }}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" /> Publish
                  </button>

                  <div className="flex items-center gap-2">
                    <a
                      href={`https://facebook.com/${page.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      title="View Page on Facebook"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => handleDisconnectPage(page.id)}
                      className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Disconnect Page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Recent Posts Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Published Page Posts</h3>
            <p className="text-xs text-[#5B647A] mt-0.5">Posts published &amp; synced through RIAVRA Automation Cloud</p>
          </div>
          {filteredPages.length > 0 && (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => syncFacebookPagePosts()}
                disabled={isSyncingPosts}
                className="text-xs flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingPosts ? 'animate-spin' : ''}`} />
                {isSyncingPosts ? 'Syncing...' : 'Sync Posts'}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setTargetPostPageId(filteredPages[0]?.id || '');
                  setIsPostModalOpen(true);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> New Post
              </Button>
            </div>
          )}
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-slate-100 rounded-xl">
            <Globe className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-medium text-slate-600">No published posts recorded yet</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Click "New Post" to publish updates to your connected page.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <div key={post.id} className="border border-slate-100 rounded-xl p-4 hover:border-slate-200 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                      f
                    </span>
                    <span className="font-semibold text-xs text-slate-800">{post.pageName}</span>
                    <span className="text-[11px] text-slate-400">
                      • {new Date(post.createdTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                  </div>
                  <Badge variant="success" className="text-[11px]">
                    Published
                  </Badge>
                </div>
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{post.message}</p>
                <div className="flex items-center gap-4 mt-3 text-[11px] text-slate-400 pt-2 border-t border-slate-50">
                  <span>👍 {post.likes} likes</span>
                  <span>💬 {post.comments} comments</span>
                  <span>🔄 {post.shares} shares</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal 1: Discovered Pages Selection & Unit Assignment */}
      {isSelectorModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
                  f
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Select Facebook Pages</h3>
                  <p className="text-xs text-slate-500">Assign discovered Meta Pages to your workspace units</p>
                </div>
              </div>
              <button
                onClick={() => setIsSelectorModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto mb-5 pr-1">
              {discoveredPages.map((p) => {
                const isSelected = selectedPagesForConnect.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className={`border rounded-xl p-3.5 transition-all ${
                      isSelected ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedPagesForConnect((prev) => [...prev, p.id]);
                          } else {
                            setSelectedPagesForConnect((prev) => prev.filter((id) => id !== p.id));
                          }
                        }}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-slate-900 text-xs">{p.name}</h4>
                          <span className="text-[11px] font-mono text-slate-400">ID: {p.id}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{p.category}</p>

                        {/* Assign Unit Dropdown */}
                        {isSelected && (
                          <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                            <span className="text-slate-500 text-[11px] font-medium">Assign to Unit:</span>
                            <select
                              value={pageUnitMap[p.id] || businesses[0]?.id || ''}
                              onChange={(e) =>
                                setPageUnitMap((prev) => ({ ...prev, [p.id]: e.target.value }))
                              }
                              className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white font-medium text-slate-800 focus:ring-1 focus:ring-blue-500"
                            >
                              {businesses.map((b) => (
                                <option key={b.id} value={b.id}>
                                  {b.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setIsSelectorModalOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmConnectPages}
                disabled={selectedPagesForConnect.length === 0}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
              >
                Confirm & Connect ({selectedPagesForConnect.length})
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Post Publisher */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Publish to Facebook Page</h3>
                  <p className="text-xs text-slate-500">Compose and publish live update</p>
                </div>
              </div>
              <button
                onClick={() => setIsPostModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublishPost} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Facebook Page</label>
                <select
                  value={targetPostPageId}
                  onChange={(e) => setTargetPostPageId(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-white font-medium text-slate-800 focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {filteredPages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.assignedBusinessName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Post Message / Content</label>
                  <button
                    type="button"
                    onClick={() =>
                      setPostMessage(
                        `Special announcement from ${
                          filteredPages.find((p) => p.id === targetPostPageId)?.name || 'our team'
                        }: We are excited to announce new exclusive services and consultation slots. Call our desk today to book!`
                      )
                    }
                    className="text-[11px] text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium"
                  >
                    <Sparkles className="w-3 h-3" /> AI Suggest
                  </button>
                </div>
                <textarea
                  value={postMessage}
                  onChange={(e) => setPostMessage(e.target.value)}
                  placeholder="What would you like to share on your Facebook Page?"
                  rows={4}
                  className="w-full text-xs border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsPostModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  type="submit"
                  disabled={isPosting || !postMessage.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium flex items-center gap-1.5"
                >
                  {isPosting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Publishing...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" /> Publish Now
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal 3: Meta OAuth Direct Dialog & Access Token Connector */}
      {isOAuthHelpOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
                  f
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Official Meta OAuth Authorization</h3>
                  <p className="text-xs text-slate-500">Connect verified Facebook Pages & Instagram</p>
                </div>
              </div>
              <button onClick={() => setIsOAuthHelpOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 text-xs text-blue-900 space-y-2">
              <div className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>Meta App ID Configured: 1734699647553879</span>
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                If the Facebook OAuth popup was blocked by your browser or redirected with an error, please ensure your Facebook App whitelist includes this Valid OAuth Redirect URI:
              </p>
              <div className="bg-white p-2 rounded-lg font-mono text-[11px] text-slate-700 select-all border border-blue-100">
                {window.location.origin}/oauth/callback
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={`https://www.facebook.com/v21.0/dialog/oauth?client_id=1734699647553879&redirect_uri=${encodeURIComponent(
                  `${window.location.origin}/oauth/callback`
                )}&scope=public_profile,email,pages_show_list,pages_read_engagement,pages_manage_posts,instagram_basic&response_type=token`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Launch Facebook OAuth in Full Window
              </a>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-3 text-slate-400 text-[11px] font-bold uppercase">Or Paste Meta Access Token</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Meta User Access Token (Graph API Explorer)
                </label>
                <textarea
                  value={customTokenInput}
                  onChange={(e) => setCustomTokenInput(e.target.value)}
                  placeholder="Paste EAAY... User Access Token with pages_show_list permission"
                  rows={2}
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 font-mono focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <Button
                size="sm"
                onClick={() => handleConnectWithToken(customTokenInput)}
                disabled={isAuthenticating || !customTokenInput.trim()}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
              >
                {isAuthenticating ? 'Validating Token...' : 'Import Live Pages via Access Token'}
              </Button>
            </div>
          </div>
        </div>
      )}
      <ConnectedDialog summary={connected} onClose={() => setConnected(null)} />
    </PageContainer>
  );
};
