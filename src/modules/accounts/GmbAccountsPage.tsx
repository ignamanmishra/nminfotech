import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageContainer } from '@/layouts/PageContainer';
import { Button } from '@/components/ui/Button';
import { PageHero } from '@/components/ui/PageHero';
import { Toast, useToast } from '@/components/ui/Toast';
import { CompanyEscalationModal } from '@/components/settings/CompanyEscalationModal';
import { GmbReplySettings, withoutFillers } from './gmb/GmbReplySettings';
import { GmbReviewQr } from './gmb/GmbReviewQr';
import { useBusiness } from '@/contexts/BusinessContext';
import { useNavigationLoading } from '@/contexts/NavigationLoadingContext';
import {
  gmbApi,
  useGmbOrgId,
  useGmbState,
  profilesForUnit,
  DEFAULT_GMB_SETTINGS,
  DiscoveredProfile,
  GmbProfile,
} from '@/services/api/gmb';
import { GmbSettings } from '@/types/saas';
import {
  CheckCircle2,
  Plus,
  Star,
  MapPin,
  Building,
  ShieldCheck,
  Trash2,
  X,
  Settings,
  ExternalLink,
  AlertTriangle,
  Phone,
  Globe,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { ConfirmDialog, ConnectedDialog, ConnectedSummary } from '@/components/ui/AccountDialogs';

export const GmbAccountsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { selectedBusinessId, businesses } = useBusiness();
  const effectiveOrgId = useGmbOrgId();
  const { data, isLoading: isLoadingLocations, error: loadError, refresh } = useGmbState(effectiveOrgId);
  const { toast, showToast, clearToast } = useToast();
  const [isConnecting, setIsConnecting] = useState(false);
  const [connected, setConnected] = useState<ConnectedSummary | null>(null);
  const { setPageDataLoading } = useNavigationLoading();

  const allLocations = data?.locations ?? [];
  const locations = profilesForUnit(allLocations, selectedBusinessId, businesses);

  useEffect(() => {
    setPageDataLoading(isLoadingLocations || isConnecting);
    return () => setPageDataLoading(false);
  }, [isLoadingLocations, isConnecting, setPageDataLoading]);

  // Selected Location for Settings Editing
  const [selectedLocId, setSelectedLocId] = useState('');
  const activeLoc = locations.find((l) => l.id === selectedLocId) || locations[0];
  const [settingsForm, setSettingsForm] = useState<GmbSettings>(DEFAULT_GMB_SETTINGS);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Reset the form only when another profile is opened, not on every background refetch.
  useEffect(() => {
    if (activeLoc) setSettingsForm(withoutFillers(activeLoc.settings));
  }, [activeLoc?.id, isSettingsModalOpen]);

  // 2-Step GMB Selection & Setup Modal State (before saving or syncing reviews)
  const [isDiscoveryModalOpen, setIsDiscoveryModalOpen] = useState(false);
  const [discoveryStep, setDiscoveryStep] = useState<1 | 2>(1);
  const [discoveredGmbProfiles, setDiscoveredGmbProfiles] = useState<DiscoveredProfile[]>([]);
  const [selectedDiscoveryIds, setSelectedDiscoveryIds] = useState<string[]>([]);
  const [discoveryUnitMap, setDiscoveryUnitMap] = useState<Record<string, string>>({});
  const [connectionId, setConnectionId] = useState('');
  const [setupAutoReplyPositive, setSetupAutoReplyPositive] = useState(true);
  const [setupAutoReplyNegative, setSetupAutoReplyNegative] = useState(false);
  const [setupTone, setSetupTone] = useState<GmbSettings['tone']>('Professional');
  const [setupLength, setSetupLength] = useState<GmbSettings['length']>('Medium');
  const [isSavingSelection, setIsSavingSelection] = useState(false);

  const redirectUri = `${window.location.origin}/accounts/gmb`;
  const errorText = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong');

  const run = async (action: () => Promise<unknown>, message?: string) => {
    try {
      await action();
      if (message) showToast(message);
    } catch (err) {
      showToast(errorText(err), 'error');
    } finally {
      await refresh();
    }
  };

  // Google sends the user back here with ?code&state (or ?error).
  const handledCallback = useRef(false);
  useEffect(() => {
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const denied = searchParams.get('error');
    if (handledCallback.current || !effectiveOrgId || (!denied && (!code || !state))) return;
    handledCallback.current = true;
    setSearchParams({}, { replace: true });
    if (!code || !state) {
      showToast('Google sign-in was cancelled.', 'error');
      return;
    }
    setIsConnecting(true);
    (async () => {
      try {
        const connected = await gmbApi.completeGoogleConnect(effectiveOrgId, code, state, redirectUri);
        if (state.startsWith('gmail_')) {
          showToast(`Alerts will now be sent from ${connected.email}`);
          return;
        }
        const { profiles } = await gmbApi.discover(effectiveOrgId, connected.connectionId);
        await refresh();
        if (profiles.length === 0) {
          showToast('This Google account manages no Business Profiles.', 'error');
          return;
        }
        setConnectionId(connected.connectionId);
        setDiscoveredGmbProfiles(profiles);
        setSelectedDiscoveryIds([]);
        setDiscoveryUnitMap({});
        setDiscoveryStep(1);
        setIsDiscoveryModalOpen(true);
      } catch (err) {
        showToast(errorText(err), 'error');
      } finally {
        setIsConnecting(false);
      }
    })();
  }, [effectiveOrgId, searchParams]);

  const handleConnectGoogle = async () => {
    if (!effectiveOrgId) {
      showToast('Open a company workspace before connecting Google.', 'error');
      return;
    }
    setIsConnecting(true);
    try {
      const { authUrl } = await gmbApi.startGoogleConnect(effectiveOrgId, redirectUri);
      window.location.assign(authUrl);
    } catch (err) {
      showToast(errorText(err), 'error');
      setIsConnecting(false);
    }
  };

  const handleConfirmSelection = async () => {
    const chosen = discoveredGmbProfiles
      .filter((p) => selectedDiscoveryIds.includes(p.externalLocationId))
      .map((p) => ({
        ...p,
        assignedBusinessId: discoveryUnitMap[p.externalLocationId] || selectedBusinessId,
        isLinked: true,
        settings: {
          ...DEFAULT_GMB_SETTINGS,
          keywords: [p.locationName],
          products: [],
          services: [],
          serviceAreas: [],
          autoReplyPositive: setupAutoReplyPositive,
          autoReplyNegative: setupAutoReplyNegative,
          tone: setupTone,
          length: setupLength,
        },
      }));
    setIsSavingSelection(true);
    try {
      await gmbApi.link(effectiveOrgId, connectionId, chosen);
      setIsDiscoveryModalOpen(false);
      setConnected({
        title: 'Google Business Profile connected',
        unitName: [...new Set(chosen.map((c) => businesses.find((b) => b.id === c.assignedBusinessId)?.name || 'your company'))].join(', '),
        accounts: chosen.map((c) => c.locationName),
        actionLabel: 'Open reviews',
        onAction: () => navigate('/reviews'),
      });
      await refresh();
      await gmbApi.syncReviews(effectiveOrgId, true);
    } catch (err) {
      showToast(errorText(err), 'error');
    } finally {
      setIsSavingSelection(false);
      await refresh();
    }
  };

  const handleSaveSettings = () => {
    if (!activeLoc) return;
    run(
      () => gmbApi.updateLocation(effectiveOrgId, activeLoc.id, { settings: settingsForm }),
      'AI Auto-Reply & Review settings saved.'
    );
  };

  const handleToggleLinked = (loc: GmbProfile) =>
    run(() => gmbApi.updateLocation(effectiveOrgId, loc.id, { isLinked: !loc.isLinked }));

  const [pendingRemoval, setPendingRemoval] = useState<GmbProfile | 'all' | null>(null);

  const confirmRemoval = () => {
    const target = pendingRemoval;
    setPendingRemoval(null);
    if (target === 'all') {
      run(() => gmbApi.disconnectAll(effectiveOrgId), 'Disconnected Google and cleared all profiles and reviews.');
    } else if (target) {
      run(() => gmbApi.deleteLocation(effectiveOrgId, target.id), `Removed "${target.locationName}" from your panel.`);
    }
  };

  return (
    <PageContainer>
      <Toast toast={toast} onClose={clearToast} />
      <ConnectedDialog summary={connected} onClose={() => setConnected(null)} />
      <ConfirmDialog
        open={pendingRemoval !== null}
        title={pendingRemoval === 'all' ? 'Disconnect Google?' : 'Remove this profile?'}
        message={
          pendingRemoval === 'all'
            ? 'All profiles and synced reviews of every business unit are removed from this panel. Google Maps is not affected.'
            : `"${pendingRemoval?.locationName}" and its synced reviews are removed from this panel. Your Google Maps listing is not affected.`
        }
        confirmLabel={pendingRemoval === 'all' ? 'Disconnect' : 'Remove'}
        onCancel={() => setPendingRemoval(null)}
        onConfirm={confirmRemoval}
      />

      <PageHero
        eyebrow="Google Business"
        icon={<Star className="w-7 h-7" />}
        title="Manage Google Business Profiles"
        subtitle={`Profiles of ${businesses.find((b) => b.id === selectedBusinessId)?.name || 'your company'}. Connect once, and reviews, AI replies and escalations work from here.`}
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/reviews')}
              className="min-h-[44px] px-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" /> Reviews
            </button>
            <button
              type="button"
              onClick={() => setIsSettingsModalOpen(true)}
              className="min-h-[44px] px-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Settings className="w-4 h-4" /> Settings
            </button>
            <button
              type="button"
              onClick={handleConnectGoogle}
              disabled={isConnecting}
              className="min-h-[44px] px-5 rounded-2xl bg-white text-[#0B1026] text-sm font-bold inline-flex items-center gap-2 shadow-xl disabled:opacity-70 cursor-pointer"
            >
              {isConnecting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {isConnecting ? 'Connecting…' : 'Connect GMB'}
            </button>
          </>
        }
      />

      {loadError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center justify-between gap-3">
          <span>Could not load your Google Business Profiles: {errorText(loadError)}</span>
          <Button size="sm" variant="outline" onClick={() => refresh()}>Retry</Button>
        </div>
      )}

      {data?.needsReconnect && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            Connect Google once to sync reviews and publish replies for these saved profiles.
          </span>
          <Button size="sm" onClick={handleConnectGoogle} isLoading={isConnecting}>Reconnect Google Business</Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Profiles in this unit', value: locations.length, icon: MapPin, tone: 'from-[#5B5BF6] to-[#8B5CF6]' },
          { label: 'Active profiles', value: locations.filter((l) => l.isLinked).length, icon: CheckCircle2, tone: 'from-emerald-500 to-teal-500' },
          {
            label: 'Auto-reply on',
            value: locations.filter((l) => l.isLinked && (l.settings?.autoPublishPositive || l.settings?.autoPublishNegative)).length,
            icon: ShieldCheck,
            tone: 'from-pink-500 to-orange-400',
          },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className={`relative overflow-hidden rounded-[22px] bg-gradient-to-br ${tone} text-white p-5 flex items-center justify-between`}>
            <div className="absolute -right-6 -top-8 w-28 h-28 rounded-full bg-white/15" />
            <div className="relative">
              <div className="text-sm font-medium text-white/85">{label}</div>
              <div className="text-4xl font-bold mt-1">{value}</div>
            </div>
            <Icon className="relative w-9 h-9 text-white/90" />
          </div>
        ))}
      </div>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-xl font-bold text-[#0F172A]">Connected profiles</h2>
          {allLocations.length > 0 && (
            <button
              type="button"
              onClick={() => setPendingRemoval('all')}
              className="text-sm font-semibold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> Disconnect all
            </button>
          )}
        </div>

        {isLoadingLocations ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-52 rounded-[24px] bg-white border border-[#E6E8F0] animate-pulse" />
            ))}
          </div>
        ) : locations.length === 0 ? (
          <div className="rounded-[26px] bg-white border border-[#E6E8F0] px-6 py-12 text-center">
            <div className="mx-auto w-20 h-20 rounded-[26px] bg-gradient-to-br from-[#5B5BF6] via-[#8B5CF6] to-[#EC4899] text-white flex items-center justify-center shadow-xl shadow-indigo-500/30">
              <Building className="w-9 h-9" />
            </div>
            <h3 className="mt-5 text-xl font-bold text-[#0F172A]">Add your first Google Business Profile</h3>
            <p className="mt-2 text-[15px] text-[#5B647A]">Only the profiles you tick are added, and only to this business unit.</p>
            <ol className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-3 text-left max-w-3xl mx-auto">
              {[
                ['Sign in with Google', 'Use the account that manages your listing.'],
                ['Choose profiles', 'Tick the ones this unit should manage.'],
                ['Reviews arrive', 'They sync with AI reply drafts.'],
              ].map(([title, text], index) => (
                <li key={title} className="rounded-2xl border border-[#E6E8F0] bg-[#F6F7FB] p-4">
                  <span className="w-8 h-8 rounded-xl bg-[#5B5BF6] text-white text-sm font-bold flex items-center justify-center">{index + 1}</span>
                  <span className="block mt-3 text-sm font-bold text-[#0F172A]">{title}</span>
                  <span className="block mt-1 text-xs text-[#5B647A]">{text}</span>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={handleConnectGoogle}
              disabled={isConnecting}
              className="mt-7 min-h-[48px] px-7 rounded-2xl bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] text-white text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-indigo-500/30 disabled:opacity-70 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Connect Google account
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {locations.map((loc) => {
              const assignedUnit = businesses.find((b) => b.id === loc.assignedBusinessId)?.id || businesses[0]?.id || '';
              const reviews = (data?.reviews ?? []).filter((r) => r.locationId === loc.id);
              const newest = [...reviews].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 3);
              const average = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
              const waiting = reviews.filter((r) => !r.replyText).length;
              return (
                <article key={loc.id} className="rounded-[24px] bg-white border border-[#E6E8F0] p-5 flex flex-col gap-4 fluent-card-hover">
                  <div className="h-2 -mx-5 -mt-5 rounded-t-[24px] bg-gradient-to-r from-[#5B5BF6] via-[#22D3EE] to-[#EC4899]" />
                  <div className="flex items-start gap-4">
                    <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#5B5BF6] to-[#22D3EE] text-white text-xl font-bold flex items-center justify-center shrink-0">
                      {loc.locationName.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-[#0F172A] break-words">{loc.locationName}</h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        {loc.isVerified && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                          </span>
                        )}
                        <span className="text-xs font-semibold text-[#4A47E0] bg-[#EEF0FF] px-2.5 py-0.5 rounded-full">{loc.category}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-[#5B647A]">
                    {loc.address && (
                      <p className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#5B5BF6]" />{loc.address}</p>
                    )}
                    {loc.phone && (
                      <p className="flex items-center gap-2"><Phone className="w-4 h-4 shrink-0 text-[#5B5BF6]" />{loc.phone}</p>
                    )}
                    {loc.websiteUrl && (
                      <p className="flex items-center gap-2 min-w-0">
                        <Globe className="w-4 h-4 shrink-0 text-[#5B5BF6]" />
                        <a href={loc.websiteUrl} target="_blank" rel="noopener noreferrer" className="truncate hover:text-[#5B5BF6]">{loc.websiteUrl}</a>
                      </p>
                    )}
                    <p className={`flex items-start gap-2 ${loc.syncError ? 'text-rose-600 font-semibold' : ''}`}>
                      <RefreshCw className="w-4 h-4 mt-0.5 shrink-0" />
                      {loc.syncError ||
                        (loc.lastSyncedAt
                          ? `Last synced ${new Date(loc.lastSyncedAt).toLocaleString('en-IN')}`
                          : loc.connectionId
                            ? 'Waiting for the first sync'
                            : 'Google not connected yet')}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { label: 'Rating', value: reviews.length ? `${average.toFixed(1)} ★` : '—', tone: 'bg-amber-50 text-amber-700' },
                      { label: 'Reviews', value: reviews.length, tone: 'bg-indigo-50 text-indigo-700' },
                      { label: 'Not replied', value: waiting, tone: waiting ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700' },
                    ].map((stat) => (
                      <div key={stat.label} className={`rounded-2xl py-3 ${stat.tone}`}>
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <div className="text-xs font-semibold">{stat.label}</div>
                      </div>
                    ))}
                  </div>

                  {newest.length > 0 && (
                    <ul className="space-y-2">
                      {newest.map((review) => (
                        <li key={review.id} className="rounded-2xl border border-slate-100 bg-slate-50 px-3.5 py-2.5">
                          <p className="flex items-center justify-between gap-2 text-xs">
                            <b className="text-slate-900 truncate">{review.reviewerName}</b>
                            <span className="shrink-0 text-amber-500">{'★'.repeat(review.rating)}</span>
                          </p>
                          <p className="text-xs text-slate-600 line-clamp-1">{review.text || 'Rating only, no comment'}</p>
                          <p className="text-[11px] text-slate-400">{new Date(review.createdAt).toLocaleString('en-IN')}</p>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto pt-4 border-t border-[#E6E8F0] flex flex-wrap items-center gap-2.5">
                    <select
                      aria-label="Business unit"
                      value={assignedUnit}
                      onChange={(e) => {
                        const businessId = e.target.value;
                        run(() => gmbApi.updateLocation(effectiveOrgId, loc.id, { businessId }), `Unit updated for ${loc.locationName}`);
                      }}
                      className="min-h-[40px] px-3 rounded-xl border border-[#E6E8F0] bg-white text-sm font-semibold text-slate-700"
                    >
                      {businesses.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleToggleLinked(loc)}
                      className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold border cursor-pointer ${
                        loc.isLinked ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {loc.isLinked ? '● Active' : '❚❚ Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLocId(loc.id);
                        setIsSettingsModalOpen(true);
                      }}
                      className="ml-auto min-h-[40px] px-4 rounded-xl text-sm font-semibold bg-[#0B1026] text-white inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Settings className="w-4 h-4" /> Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingRemoval(loc)}
                      aria-label={`Remove ${loc.locationName}`}
                      title="Remove profile"
                      className="min-h-[40px] w-10 rounded-xl text-rose-600 border border-rose-200 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <CompanyEscalationModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        organizationId={effectiveOrgId}
        title={activeLoc ? activeLoc.locationName : 'Alert settings'}
        subtitle="Auto-reply, review QR code and email alerts"
        tabs={
          activeLoc
            ? [
                {
                  id: 'reply',
                  label: 'Auto-reply',
                  content: <GmbReplySettings value={settingsForm} onChange={setSettingsForm} onSave={handleSaveSettings} />,
                },
                {
                  id: 'qr',
                  label: 'Review QR',
                  content: (
                    <GmbReviewQr
                      organizationId={effectiveOrgId}
                      profileId={activeLoc.id}
                      businessName={activeLoc.locationName}
                      notify={showToast}
                    />
                  ),
                },
              ]
            : []
        }
      />

      {isDiscoveryModalOpen && (
        <div role="dialog" aria-modal="true" aria-label="Add Google Business Profiles" className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white overflow-hidden flex flex-col max-h-[90vh]">
            <div className="relative px-6 py-6 text-white bg-gradient-to-br from-[#0B1026] via-[#3730A3] to-[#8B5CF6]">
              <button
                type="button"
                onClick={() => setIsDiscoveryModalOpen(false)}
                aria-label="Close"
                className="absolute right-4 top-4 p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 text-xs font-semibold">
                {['Choose profiles', 'AI reply setup'].map((label, index) => (
                  <span key={label} className={`px-3 py-1 rounded-full ${discoveryStep === index + 1 ? 'bg-white text-[#0B1026]' : 'bg-white/15'}`}>
                    {index + 1}. {label}
                  </span>
                ))}
              </div>
              <h2 className="mt-4 text-2xl font-bold">
                {discoveryStep === 1 ? 'Which profiles should we add?' : 'How should AI draft replies?'}
              </h2>
              <p className="mt-1 text-sm text-white/80">
                {discoveryStep === 1
                  ? `${discoveredGmbProfiles.length} profile(s) found on your Google account. Tick only the ones you want.`
                  : `Applies to the ${selectedDiscoveryIds.length} profile(s) you selected.`}
              </p>
            </div>

            {discoveryStep === 1 ? (
              <>
                <div className="p-5 space-y-3 overflow-y-auto">
                  {discoveredGmbProfiles.map((prof) => {
                    const isChecked = selectedDiscoveryIds.includes(prof.externalLocationId);
                    return (
                      <div
                        key={prof.externalLocationId}
                        className={`p-4 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center gap-3 ${
                          isChecked ? 'border-[#5B5BF6] bg-[#EEF0FF]' : 'border-[#E6E8F0]'
                        }`}
                      >
                        <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) =>
                              setSelectedDiscoveryIds((prev) =>
                                e.target.checked ? [...prev, prof.externalLocationId] : prev.filter((id) => id !== prof.externalLocationId)
                              )
                            }
                            className="mt-1 w-5 h-5 accent-[#5B5BF6]"
                          />
                          <span className="min-w-0">
                            <span className="block text-base font-bold text-[#0F172A]">{prof.locationName}</span>
                            <span className="block text-xs text-[#5B647A] mt-0.5">{prof.address || prof.category}</span>
                          </span>
                        </label>
                        {businesses.length > 0 && (
                          <select
                            aria-label={`Business unit for ${prof.locationName}`}
                            value={discoveryUnitMap[prof.externalLocationId] || selectedBusinessId}
                            onChange={(e) => setDiscoveryUnitMap((prev) => ({ ...prev, [prof.externalLocationId]: e.target.value }))}
                            className="min-h-[40px] px-3 rounded-xl bg-white border border-[#E6E8F0] text-sm font-semibold text-slate-700 shrink-0"
                          >
                            {businesses.map((b) => (
                              <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="px-5 py-4 border-t border-[#E6E8F0] flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[#5B647A]">{selectedDiscoveryIds.length} selected</span>
                  <button
                    type="button"
                    disabled={selectedDiscoveryIds.length === 0}
                    onClick={() => setDiscoveryStep(2)}
                    className="min-h-[44px] px-6 rounded-2xl bg-gradient-to-r from-[#5B5BF6] to-[#8B5CF6] text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
                  >
                    Continue →
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="p-5 space-y-4 overflow-y-auto">
                  {[
                    { title: 'Replies for happy reviews (4–5★)', text: 'AI prepares a personal thank-you draft.', on: setupAutoReplyPositive, set: setSetupAutoReplyPositive },
                    { title: 'Replies for unhappy reviews (1–3★)', text: 'AI drafts an apology that asks for a call back.', on: setupAutoReplyNegative, set: setSetupAutoReplyNegative },
                  ].map((option) => (
                    <label key={option.title} className="p-4 rounded-2xl border border-[#E6E8F0] flex items-center gap-4 cursor-pointer">
                      <Sparkles className="w-5 h-5 text-[#5B5BF6] shrink-0" />
                      <span className="flex-1">
                        <span className="block text-sm font-bold text-[#0F172A]">{option.title}</span>
                        <span className="block text-xs text-[#5B647A] mt-0.5">{option.text}</span>
                      </span>
                      <input type="checkbox" checked={option.on} onChange={(e) => option.set(e.target.checked)} className="w-5 h-5 accent-[#5B5BF6]" />
                    </label>
                  ))}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block text-sm font-semibold text-slate-700">
                      Tone
                      <select value={setupTone} onChange={(e) => setSetupTone(e.target.value as GmbSettings['tone'])} className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-[#E6E8F0] text-sm">
                        <option value="Professional">Professional</option>
                        <option value="Friendly">Friendly</option>
                        <option value="Formal">Formal</option>
                      </select>
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Length
                      <select value={setupLength} onChange={(e) => setSetupLength(e.target.value as GmbSettings['length'])} className="mt-1.5 w-full min-h-[44px] px-3 rounded-xl border border-[#E6E8F0] text-sm">
                        <option value="Short">Short</option>
                        <option value="Medium">Medium</option>
                        <option value="Long">Long</option>
                      </select>
                    </label>
                  </div>
                </div>
                <div className="px-5 py-4 border-t border-[#E6E8F0] flex items-center justify-between gap-3">
                  <button type="button" onClick={() => setDiscoveryStep(1)} className="min-h-[44px] px-4 rounded-2xl border border-[#E6E8F0] text-sm font-semibold text-slate-700 cursor-pointer">
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSelection}
                    disabled={isSavingSelection}
                    className="min-h-[44px] px-6 rounded-2xl bg-gradient-to-r from-[#5B5BF6] via-[#8B5CF6] to-[#EC4899] text-white text-sm font-bold disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
                  >
                    {isSavingSelection && <RefreshCw className="w-4 h-4 animate-spin" />}
                    Add {selectedDiscoveryIds.length} profile(s)
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </PageContainer>
  );
};
