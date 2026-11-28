import React, { useState } from 'react';
import { useBusiness } from '@/contexts/BusinessContext';
import { launchFacebookLogin } from '@/services/integrations/facebookAuth';
import {
  Share2,
  CheckCircle2,
  RefreshCw,
  PlusCircle,
  ShieldCheck,
  Building2,
  Trash2,
  SlidersHorizontal,
  Youtube,
  Search,
  Globe,
  Sparkles,
} from 'lucide-react';

interface DiscoveredAsset {
  id: string;
  platform: 'facebook_page' | 'meta_ad_account' | 'instagram' | 'youtube' | 'google_business';
  externalId: string;
  name: string;
  details: string;
  metrics: string;
  assignedBusinessId: string;
  status: 'CONNECTED' | 'NEEDS_REAUTH' | 'UNASSIGNED';
  avatarUrl?: string;
}

export const SocialAccountsManager: React.FC = () => {
  const { businesses } = useBusiness();
  const [activePlatformFilter, setActivePlatformFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Discovered Assets List
  const [assets, setAssets] = useState<DiscoveredAsset[]>([
    // Meta / Facebook Assets
    {
      id: 'ast-1',
      platform: 'facebook_page',
      externalId: '109283746501928',
      name: 'SBH Women Hospital & Maternity Care',
      details: 'Facebook Page • 48.2k Followers',
      metrics: '48,200 Fans • High Response Rate',
      assignedBusinessId: 'sbh-women',
      status: 'CONNECTED',
    },
    {
      id: 'ast-2',
      platform: 'meta_ad_account',
      externalId: 'act_49201928374',
      name: 'SBH Women Hospital — Meta Ads Account',
      details: 'Ad Account • Currency: INR (₹)',
      metrics: 'Active • ₹28,400 Spent this month',
      assignedBusinessId: 'sbh-women',
      status: 'CONNECTED',
    },
    {
      id: 'ast-3',
      platform: 'facebook_page',
      externalId: '209384756102938',
      name: 'SBH Eye Hospital & Lasik Centre',
      details: 'Facebook Page • 32.5k Followers',
      metrics: '32,500 Fans • Active Messaging',
      assignedBusinessId: 'sbh-eye',
      status: 'CONNECTED',
    },
    {
      id: 'ast-4',
      platform: 'meta_ad_account',
      externalId: 'act_58392019482',
      name: 'SBH Eye Hospital — Meta Ads Account',
      details: 'Ad Account • Currency: INR (₹)',
      metrics: 'Active • ₹42,000 Spent this month',
      assignedBusinessId: 'sbh-eye',
      status: 'CONNECTED',
    },
    {
      id: 'ast-5',
      platform: 'instagram',
      externalId: 'ig_91827364501',
      name: '@sbh.eyehospital.official',
      details: 'Instagram Business Profile',
      metrics: '21.4k Followers • 240 Posts',
      assignedBusinessId: 'sbh-eye',
      status: 'CONNECTED',
    },
    {
      id: 'ast-6',
      platform: 'facebook_page',
      externalId: '309485761203948',
      name: 'SBH Skin, Laser & Hair Clinic',
      details: 'Facebook Page • 19.8k Followers',
      metrics: '19,800 Fans',
      assignedBusinessId: 'sbh-skin',
      status: 'CONNECTED',
    },
    {
      id: 'ast-7',
      platform: 'meta_ad_account',
      externalId: 'act_69482019385',
      name: 'SBH Skin Clinic — Meta Ads Account',
      details: 'Ad Account • Currency: INR (₹)',
      metrics: 'Active • ₹19,800 Spent',
      assignedBusinessId: 'sbh-skin',
      status: 'CONNECTED',
    },

    // Google / YouTube Assets
    {
      id: 'ast-8',
      platform: 'youtube',
      externalId: 'UC_sbh_hospitals_official_channel',
      name: 'SBH Group of Hospitals Official',
      details: 'YouTube Partner Channel',
      metrics: '142,000 Subscribers • 480 Videos • 12.4M Views',
      assignedBusinessId: 'sbh-women',
      status: 'CONNECTED',
    },
    {
      id: 'ast-9',
      platform: 'google_business',
      externalId: 'gmb_loc_women_001',
      name: 'SBH Women Hospital — Google Business Profile',
      details: 'Google Maps Location • Verified',
      metrics: '4.8 ★ (1,240 Reviews) • 28k Map Views/mo',
      assignedBusinessId: 'sbh-women',
      status: 'CONNECTED',
    },
    {
      id: 'ast-10',
      platform: 'google_business',
      externalId: 'gmb_loc_eye_002',
      name: 'SBH Eye Hospital — Google Business Profile',
      details: 'Google Maps Location • Verified',
      metrics: '4.9 ★ (890 Reviews) • 19k Map Views/mo',
      assignedBusinessId: 'sbh-eye',
      status: 'CONNECTED',
    },
  ]);

  // Connect Modal State
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [connectType, setConnectType] = useState<'meta' | 'google'>('meta');
  const [tokenInput, setTokenInput] = useState('');
  const [isDiscovering, setIsDiscovering] = useState(false);

  // Change assigned business
  const handleAssignBusiness = (assetId: string, businessId: string) => {
    setAssets((prev) =>
      prev.map((a) => (a.id === assetId ? { ...a, assignedBusinessId: businessId } : a))
    );
  };

  // Disconnect asset
  const handleRemoveAsset = (assetId: string) => {
    if (confirm('Disconnect this asset from SBH Command Center?')) {
      setAssets((prev) => prev.filter((a) => a.id !== assetId));
    }
  };

  // 1-Click Facebook OAuth Pop-up Login
  const handleFacebookPopupLogin = async () => {
    setIsDiscovering(true);
    const res = await launchFacebookLogin();
    setIsDiscovering(false);

    if (!res.success) {
      alert(res.error || 'Facebook login was cancelled or requires Meta App ID configuration.');
      return;
    }

    const newDiscovered: DiscoveredAsset[] = [];

    if (res.pages && res.pages.length > 0) {
      res.pages.forEach((p) => {
        newDiscovered.push({
          id: `ast-${p.id}`,
          platform: 'facebook_page',
          externalId: p.id,
          name: p.name,
          details: `Facebook Page • ${p.category || 'Healthcare'}`,
          metrics: `${p.fanCount || 0} Fans • Live Connected`,
          assignedBusinessId: businesses[0]?.id || 'sbh-women',
          status: 'CONNECTED',
        });
      });
    }

    if (res.adAccounts && res.adAccounts.length > 0) {
      res.adAccounts.forEach((a) => {
        newDiscovered.push({
          id: `ast-${a.id}`,
          platform: 'meta_ad_account',
          externalId: `act_${a.accountId}`,
          name: a.name,
          details: `Ad Account • Currency: ${a.currency}`,
          metrics: 'Live Connected via Facebook OAuth',
          assignedBusinessId: businesses[0]?.id || 'sbh-women',
          status: 'CONNECTED',
        });
      });
    }

    if (newDiscovered.length > 0) {
      setAssets((prev) => [...newDiscovered, ...prev]);
    }

    setIsConnectModalOpen(false);
    alert(`Success! Auto-discovered ${res.pages?.length || 0} Pages & ${res.adAccounts?.length || 0} Ad Accounts for ${res.userName}!`);
  };

  // Simulate Asset Discovery via Token
  const handleRunDiscovery = (e: React.FormEvent) => {
    e.preventDefault();
    setIsDiscovering(true);

    setTimeout(() => {
      setIsDiscovering(false);
      if (connectType === 'meta') {
        const newAsset: DiscoveredAsset = {
          id: `ast-${Date.now().toString().slice(-4)}`,
          platform: 'facebook_page',
          externalId: '509687783405969',
          name: 'SBH Medibeauty Aesthetic Wellness (Discovered Page)',
          details: 'Facebook Page • Auto-discovered from Token',
          metrics: '14,200 Fans',
          assignedBusinessId: 'sbh-medibeauty',
          status: 'CONNECTED',
        };
        setAssets((prev) => [newAsset, ...prev]);
      } else {
        const newAsset: DiscoveredAsset = {
          id: `ast-${Date.now().toString().slice(-4)}`,
          platform: 'youtube',
          externalId: 'UC_sbh_doctor_talks',
          name: 'SBH Doctor Health Talks (Discovered Channel)',
          details: 'YouTube Channel • Auto-discovered from Google',
          metrics: '38,500 Subscribers • 92 Videos',
          assignedBusinessId: 'sbh-skin',
          status: 'CONNECTED',
        };
        setAssets((prev) => [newAsset, ...prev]);
      }
      setIsConnectModalOpen(false);
      setTokenInput('');
    }, 1200);
  };

  // Filtered Assets
  const filteredAssets = assets.filter((a) => {
    const matchesPlatform = activePlatformFilter === 'all' || a.platform.includes(activePlatformFilter);
    const matchesSearch =
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.externalId.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesPlatform && matchesSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-50/80 border border-indigo-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#7065f0] text-white flex items-center justify-center shadow-md">
            <Share2 size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Social Accounts & Asset Discovery Engine
              </h1>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-lg bg-[#eff0fe] text-[#7065f0] border border-indigo-200">
                MULTI-PROVIDER
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              Connect 1 Facebook or Google ID to auto-discover all Pages, Ad Accounts, YouTube Channels, and Business Profiles.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          <button
            onClick={() => {
              setConnectType('meta');
              setIsConnectModalOpen(true);
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
          >
            <PlusCircle size={14} />
            <span>Connect Facebook ID</span>
          </button>

          <button
            onClick={() => {
              setConnectType('google');
              setIsConnectModalOpen(true);
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
          >
            <Youtube size={14} />
            <span>Connect Google ID</span>
          </button>
        </div>
      </div>

      {/* Provider Status Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Meta / Facebook */}
        <div className="fluent-card p-5 border-l-4 border-l-blue-600 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-black">
                f
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-900">Meta Portfolio Assets</h3>
                <p className="text-[10.5px] text-slate-400 font-semibold">Facebook & Instagram</p>
              </div>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              Active Sync
            </span>
          </div>
          <div className="text-xs text-slate-600 font-medium">
            <span className="font-bold text-slate-900">
              {assets.filter((a) => a.platform.startsWith('facebook') || a.platform.startsWith('meta') || a.platform === 'instagram').length} Assets Discovered:
            </span>{' '}
            Pages, Ad Accounts & Profiles linked to SBH units.
          </div>
        </div>

        {/* Google / YouTube */}
        <div className="fluent-card p-5 border-l-4 border-l-red-600 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
                <Youtube size={16} />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-900">Google & YouTube Assets</h3>
                <p className="text-[10.5px] text-slate-400 font-semibold">Channels & Maps Reviews</p>
              </div>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              Active Sync
            </span>
          </div>
          <div className="text-xs text-slate-600 font-medium">
            <span className="font-bold text-slate-900">
              {assets.filter((a) => a.platform === 'youtube' || a.platform === 'google_business').length} Assets Discovered:
            </span>{' '}
            Official YouTube Channels & Verified GMB Locations.
          </div>
        </div>

        {/* Total Assets Overview */}
        <div className="fluent-card p-5 border-l-4 border-l-[#7065f0] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#eff0fe] text-[#7065f0] flex items-center justify-center">
                <Building2 size={16} />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-900">Unit Distribution</h3>
                <p className="text-[10.5px] text-slate-400 font-semibold">Mapped Across Units</p>
              </div>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-[#7065f0]">
              100% Assigned
            </span>
          </div>
          <div className="text-xs text-slate-600 font-medium">
            All 4 Hospital Units mapped with isolated credentials and Row Level Security.
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="fluent-card p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl overflow-x-auto">
          {[
            { id: 'all', label: 'All Discovered Assets' },
            { id: 'facebook', label: 'Facebook Pages' },
            { id: 'meta_ad', label: 'Ad Accounts' },
            { id: 'instagram', label: 'Instagram' },
            { id: 'youtube', label: 'YouTube' },
            { id: 'google_business', label: 'Google Business' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActivePlatformFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                activePlatformFilter === tab.id
                  ? 'bg-white text-[#7065f0] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by asset name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
          />
        </div>
      </div>

      {/* Assets Table */}
      <div className="fluent-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-3 px-4">Discovered Digital Asset</th>
                <th className="py-3 px-4">Platform Type</th>
                <th className="py-3 px-4">Audience / Performance Metrics</th>
                <th className="py-3 px-4">Assigned Hospital Unit</th>
                <th className="py-3 px-4">Connection</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredAssets.map((asset) => (
                <tr key={asset.id} className="hover:bg-slate-50/60 transition-colors">
                    {/* Name & ID */}
                    <td className="py-3 px-4">
                      <div className="font-black text-slate-900">{asset.name}</div>
                      <div className="text-[10.5px] text-slate-400 font-mono mt-0.5">
                        ID: {asset.externalId}
                      </div>
                    </td>

                    {/* Platform Badge */}
                    <td className="py-3 px-4">
                      {asset.platform === 'facebook_page' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold text-[11px]">
                          <span className="font-black">f</span> Page
                        </span>
                      )}
                      {asset.platform === 'meta_ad_account' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-[#7065f0] font-bold text-[11px]">
                          <SlidersHorizontal size={11} /> Meta Ad Account
                        </span>
                      )}
                      {asset.platform === 'instagram' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-50 text-pink-700 font-bold text-[11px]">
                          <Sparkles size={11} /> Instagram Profile
                        </span>
                      )}
                      {asset.platform === 'youtube' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-50 text-red-700 font-bold text-[11px]">
                          <Youtube size={11} /> YouTube Channel
                        </span>
                      )}
                      {asset.platform === 'google_business' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[11px]">
                          <Globe size={11} /> Google Business Location
                        </span>
                      )}
                    </td>

                    {/* Metrics */}
                    <td className="py-3 px-4 font-semibold text-slate-700">
                      {asset.metrics}
                    </td>

                    {/* Assigned Business Selector */}
                    <td className="py-3 px-4">
                      <select
                        value={asset.assignedBusinessId}
                        onChange={(e) => handleAssignBusiness(asset.id, e.target.value)}
                        className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-800 focus:outline-hidden focus:border-[#7065f0]"
                      >
                        {businesses.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-[11px]">
                        <CheckCircle2 size={13} />
                        <span>Connected</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleRemoveAsset(asset.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Remove / Disconnect Asset"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CONNECT & DISCOVER MODAL */}
      {isConnectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#7065f0]" />
                <h3 className="text-sm font-black text-slate-900">
                  {connectType === 'meta' ? 'Connect Facebook & Auto-Discover Assets' : 'Connect Google & YouTube Channels'}
                </h3>
              </div>
              <button
                onClick={() => setIsConnectModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 font-medium">
              {connectType === 'meta'
                ? 'Connect using 1-Click Facebook OAuth popup or enter a Meta Access Token to discover all Pages, Ad Accounts, and Instagram profiles.'
                : 'Connect Google OAuth credentials or API key to discover YouTube Channels and Google Business Locations.'}
            </p>

            {connectType === 'meta' && (
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={isDiscovering}
                  onClick={handleFacebookPopupLogin}
                  className="w-full py-2.5 px-4 bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
                >
                  <span className="font-black text-sm">f</span>
                  <span>{isDiscovering ? 'Connecting...' : 'Login with Facebook (1-Click Pop-up)'}</span>
                </button>

                <div className="flex items-center gap-2 my-2">
                  <div className="h-px bg-slate-200 flex-1" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    OR ENTER TOKEN MANUALLY
                  </span>
                  <div className="h-px bg-slate-200 flex-1" />
                </div>
              </div>
            )}

            <form onSubmit={handleRunDiscovery} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {connectType === 'meta' ? 'Meta User Access Token / System Token' : 'Google OAuth Access Token / API Key'}
                </label>
                <input
                  type="password"
                  required
                  placeholder={connectType === 'meta' ? 'EAABwz...' : 'ya29.a0...'}
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#7065f0]"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 space-y-1 border border-slate-200">
                <div className="font-bold text-slate-700">What will be auto-imported:</div>
                <ul className="list-disc list-inside space-y-0.5 text-slate-600">
                  {connectType === 'meta' ? (
                    <>
                      <li>All Facebook Pages under this ID</li>
                      <li>All Meta Ad Accounts (Spend, Leads & Creatives)</li>
                      <li>Linked Instagram Business accounts</li>
                    </>
                  ) : (
                    <>
                      <li>All YouTube Channels & subscriber counts</li>
                      <li>Verified Google Business Profile Locations</li>
                      <li>Google Maps reviews and ratings</li>
                    </>
                  )}
                </ul>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsConnectModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isDiscovering}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#7065f0] hover:bg-[#5e52e4] rounded-xl shadow-xs flex items-center gap-1.5"
                >
                  {isDiscovering ? (
                    <RefreshCw size={13} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={13} />
                  )}
                  <span>{isDiscovering ? 'Scanning Assets...' : 'Discover & Import Assets'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
