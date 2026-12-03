import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageContainer } from '@/layouts/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CompanyEscalationModal } from '@/components/settings/CompanyEscalationModal';
import { useAuth } from '@/hooks/useAuth';
import { useBusiness } from '@/contexts/BusinessContext';
import { useNavigationLoading } from '@/contexts/NavigationLoadingContext';
import { launchGoogleLogin, fetchGmbReviews } from '@/services/integrations/googleAuth';
import { getOrgGmbStateFromSupabase, saveOrgGmbStateToSupabase } from '@/services/saas/superAdminService';
import {
  GmbLocation,
  GmbReview,
  GmbSettings,
} from '@/types/saas';
import {
  CheckCircle2,
  Plus,
  Star,
  Sparkles,
  QrCode,
  Download,
  Share2,
  MapPin,
  Building,
  ShieldCheck,
  Trash2,
  X,
  Settings,
  ExternalLink,
} from 'lucide-react';

export const GmbAccountsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { businesses } = useBusiness();
  const [isConnecting, setIsConnecting] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const effectiveOrgId =
    (user?.isSuperAdmin ? localStorage.getItem('nm_active_desk_org_id') : null) ||
    user?.organizationId ||
    'default';

  // Storage keys strictly isolated per effective organization (Supabase-backed)
  const locStorageKey = `nm_gmb_locations_${effectiveOrgId}`;
  const revStorageKey = `nm_gmb_reviews_${effectiveOrgId}`;

  // Locations state (Loaded strictly from Supabase organizations.settings — zero localStorage cross-company leaks)
  const [locations, setLocations] = useState<GmbLocation[]>([]);
  const [reviews, setReviews] = useState<GmbReview[]>([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(true);
  const { setPageDataLoading } = useNavigationLoading();

  useEffect(() => {
    setPageDataLoading(isLoadingLocations || isConnecting);
    return () => setPageDataLoading(false);
  }, [isLoadingLocations, isConnecting, setPageDataLoading]);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingLocations(true);
    (async () => {
      try {
        localStorage.removeItem(locStorageKey);
        localStorage.removeItem(revStorageKey);
      } catch {
        // ignore
      }
      try {
        const sbState = await getOrgGmbStateFromSupabase(effectiveOrgId);
        if (!cancelled) {
          setLocations(sbState.gmbLocations as GmbLocation[]);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingLocations(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [effectiveOrgId, locStorageKey, revStorageKey]);

  const persistGmbToSupabase = (nextLocs: GmbLocation[], nextToken?: string | null) => {
    saveOrgGmbStateToSupabase(effectiveOrgId, {
      gmbLocations: nextLocs,
      ...(nextToken !== undefined ? { googleAccessToken: nextToken } : {}),
    });
  };

  // Selected Location for Settings Editing
  const [selectedLocId, setSelectedLocId] = useState<string>(locations[0]?.id || '');

  const activeLoc = locations.find((l) => l.id === selectedLocId) || locations[0];

  // Settings form state for active location
  const [settingsForm, setSettingsForm] = useState<GmbSettings>(
    activeLoc?.settings || {
      autoReplyPositive: true,
      autoReplyNegative: false,
      tone: 'Professional',
      length: 'Medium',
      keywords: ['Quality Service', 'Customer Care'],
      products: ['Standard Plan'],
      services: ['Customer Support'],
      serviceAreas: ['Local City'],
      reviewOptionsCount: 2,
    }
  );

  useEffect(() => {
    if (activeLoc?.settings) {
      setSettingsForm(activeLoc.settings);
    }
  }, [selectedLocId]);

  // Modals
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [newLocName, setNewLocName] = useState('');
  const [newLocCategory, setNewLocCategory] = useState('');
  const [newLocAddress, setNewLocAddress] = useState('');
  const [newLocPhone, setNewLocPhone] = useState('');

  const [isGoogleOAuthHelpOpen, setIsGoogleOAuthHelpOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [googleClientIdInput, setGoogleClientIdInput] = useState(() => {
    return import.meta.env.VITE_GOOGLE_CLIENT_ID || localStorage.getItem('sbh_google_client_id') || '';
  });

  // 2-Step GMB Selection & Setup Modal State (before saving or syncing reviews)
  const [isDiscoveryModalOpen, setIsDiscoveryModalOpen] = useState(false);
  const [discoveryStep, setDiscoveryStep] = useState<1 | 2>(1);
  const [discoveredGmbProfiles, setDiscoveredGmbProfiles] = useState<GmbLocation[]>([]);
  const [selectedDiscoveryIds, setSelectedDiscoveryIds] = useState<string[]>([]);
  const [discoveryUnitMap, setDiscoveryUnitMap] = useState<Record<string, string>>({});
  const [pendingGoogleToken, setPendingGoogleToken] = useState<string | null>(null);
  const [setupAutoReplyPositive, setSetupAutoReplyPositive] = useState(true);
  const [setupAutoReplyNegative, setSetupAutoReplyNegative] = useState(false);
  const [setupTone, setSetupTone] = useState<'Professional' | 'Friendly' | 'Formal'>('Professional');
  const [setupLength, setSetupLength] = useState<'Short' | 'Medium' | 'Long'>('Medium');

  const syncReviewsForLocations = async (locsToSync: GmbLocation[], token: string) => {
    try {
      const apiLocs = locsToSync.filter((l) => l.isLinked && l.externalLocationId.startsWith('accounts/'));
      if (apiLocs.length === 0) {
        setReviews([]);
        return;
      }

      const syncedReviews: GmbReview[] = [];
      const errors: string[] = [];

      for (const loc of apiLocs) {
        const { reviews: realRevs, error } = await fetchGmbReviews(loc.externalLocationId, token);
        if (error) {
          errors.push(`${loc.locationName}: ${error}`);
          continue;
        }
        for (const r of realRevs) {
          syncedReviews.push({
            id: `gmb-${r.reviewId}`,
            locationId: loc.id,
            locationName: loc.locationName,
            externalReviewId: r.name,
            reviewerName: r.reviewerName,
            starRating: r.starRating,
            comment: r.comment,
            reviewDate: r.createTime,
            replyStatus: r.replyComment ? 'PUBLISHED' : 'UNREPLIED',
            replyText: r.replyComment,
            repliedAt: r.replyUpdateTime,
            sentiment: r.starRating >= 4 ? 'POSITIVE' : r.starRating === 3 ? 'NEUTRAL' : 'NEGATIVE',
          });
        }
      }

      syncedReviews.sort(
        (a, b) => new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime()
      );

      if (errors.length > 0) {
        setSuccessToast(`Google Reviews API Notice: ${errors[0]}`);
      }

      if (syncedReviews.length > 0) {
        setReviews(syncedReviews);
        setSuccessToast(`Synced ${syncedReviews.length} live Google reviews across ${apiLocs.length} page(s)!`);
        setTimeout(() => setSuccessToast(null), 4000);
      } else if (errors.length === 0) {
        setReviews([]);
        setSuccessToast(`Checked ${apiLocs.length} GMB page(s): 0 reviews found on Google.`);
        setTimeout(() => setSuccessToast(null), 4000);
      }
    } catch {
      // ignore
    }
  };

  // Skip heavy 1000-review pagination on /accounts/gmb so profile linking loads instantaneously;
  // full historical review sync runs on /reviews (GoogleReviews.tsx).

  // Handle Google OAuth
  const handleLaunchGoogleLogin = async (customId?: string) => {
    setIsConnecting(true);
    const activeClientId = customId || import.meta.env.VITE_GOOGLE_CLIENT_ID || googleClientIdInput || '';
    try {
      const res = await launchGoogleLogin(activeClientId, effectiveOrgId);
      if (res.error === 'GOOGLE_CLIENT_ID_REQUIRED' && !activeClientId) {
        setIsGoogleOAuthHelpOpen(true);
        return;
      }

      if (res.success && res.googleBusinessProfiles && res.googleBusinessProfiles.length > 0) {
        const importedLocs: GmbLocation[] = res.googleBusinessProfiles.map((p) => ({
          id: `loc-${p.id.replace(/[^a-zA-Z0-9]/g, '-')}`,
          externalLocationId: p.fullResourceName,
          locationName: p.name,
          category: (p.category || 'GOOGLE BUSINESS PROFILE').toUpperCase(),
          address: p.address || 'Verified Google Business Address',
          phone: p.phone || '',
          websiteUrl: p.websiteUrl || '',
          isVerified: true,
          isLinked: true,
          settings: {
            autoReplyPositive: true,
            autoReplyNegative: false,
            tone: 'Professional',
            length: 'Medium',
            keywords: [p.name, 'Quality Service'],
            products: ['Primary Service'],
            services: ['Customer Care'],
            serviceAreas: ['Local City'],
            reviewOptionsCount: 2,
          },
        }));

        // Open 2-Step Selection & Setup Modal BEFORE saving or fetching reviews
        setDiscoveredGmbProfiles(importedLocs);
        setSelectedDiscoveryIds([]);
        setDiscoveryUnitMap({});
        setPendingGoogleToken(res.accessToken || null);
        setDiscoveryStep(1);
        setIsGoogleOAuthHelpOpen(false);
        setIsDiscoveryModalOpen(true);
      } else if (!res.success) {
        setIsGoogleOAuthHelpOpen(true);
      } else {
        setNewLocName(`${user?.fullName || 'Company'} Business Profile`);
        setNewLocCategory('Commercial Company');
        setNewLocAddress('Corporate Park, Main Road');
        setIsConnectModalOpen(true);
      }
    } catch {
      setIsGoogleOAuthHelpOpen(true);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSaveGoogleClientId = () => {
    if (!googleClientIdInput.trim()) return;
    localStorage.setItem('sbh_google_client_id', googleClientIdInput.trim());
    handleLaunchGoogleLogin(googleClientIdInput.trim());
  };

  const handleSaveNewLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocName.trim()) return;

    const newLoc: GmbLocation = {
      id: `loc-${Date.now()}`,
      externalLocationId: `locations/${Math.floor(Math.random() * 9000000000000000000 + 1000000000000000000)}`,
      locationName: newLocName.trim(),
      category: newLocCategory.trim().toUpperCase() || 'COMMERCIAL BUSINESS',
      address: newLocAddress.trim() || 'Official Location Address',
      phone: newLocPhone.trim() || '+91 98765 00000',
      isVerified: true,
      isLinked: true,
      settings: {
        autoReplyPositive: true,
        autoReplyNegative: false,
        tone: 'Professional',
        length: 'Medium',
        keywords: [newLocName.trim(), 'Best Service'],
        products: ['Primary Product'],
        services: ['Client Support'],
        serviceAreas: ['Regional'],
        reviewOptionsCount: 2,
      },
    };

    setLocations((prev) => [newLoc, ...prev]);
    setSelectedLocId(newLoc.id);
    setIsConnectModalOpen(false);
    setNewLocName('');
    setNewLocCategory('');
    setNewLocAddress('');
    setNewLocPhone('');
    setSuccessToast(`Google Business Profile "${newLoc.locationName}" connected successfully!`);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleSaveSettings = () => {
    if (!activeLoc) return;
    setLocations((prev) =>
      prev.map((l) => (l.id === activeLoc.id ? { ...l, settings: settingsForm } : l))
    );
    setSuccessToast('AI Auto-Reply & Review settings saved successfully!');
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleToggleLinked = (id: string) => {
    setLocations((prev) => {
      const next = prev.map((l) => (l.id === id ? { ...l, isLinked: !l.isLinked } : l));
      persistGmbToSupabase(next);
      return next;
    });
  };

  const handleRemoveLocationFromPanel = (loc: GmbLocation) => {
    if (!confirm(`Remove "${loc.locationName}" from your panel? (Your Google Business Profile on Google Maps will NOT be affected.)`)) {
      return;
    }
    setLocations((prev) => {
      const next = prev.filter((l) => l.id !== loc.id);
      persistGmbToSupabase(next, next.length === 0 ? null : undefined);
      return next;
    });
    setReviews((prev) => prev.filter((r) => r.locationId !== loc.id));
    if (selectedLocId === loc.id) {
      setSelectedLocId('');
    }
    setSuccessToast(`Removed "${loc.locationName}" from your panel.`);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  return (
    <PageContainer>
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-xl font-medium text-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successToast}</span>
          <button onClick={() => setSuccessToast(null)} className="ml-2 hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 p-5 bg-white border border-emerald-200/80 rounded-3xl shadow-xs">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-orange-500 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-500/20">
              <Star className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Google My Business & Reviews</h1>
                <Badge variant="success" className="text-[10px]">
                  Google Business Profile API v1
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Automate 5-star Google review growth, human-like AI auto-replies, and review gating QR flyers.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
          {(locations.length > 0 || reviews.length > 0) && (
            <button
              type="button"
              onClick={() => {
                if (!confirm('Disconnect all Google Business Profiles & clear cached GMB reviews for this workspace?')) return;
                setLocations([]);
                setReviews([]);
                persistGmbToSupabase([], null);
                try {
                  localStorage.removeItem(locStorageKey);
                  localStorage.removeItem(revStorageKey);
                  localStorage.removeItem(`nm_google_access_token_${effectiveOrgId}`);
                } catch {
                  // ignore
                }
                setSuccessToast('Cleared all GMB profiles and reviews from this workspace.');
                setTimeout(() => setSuccessToast(null), 4000);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Trash2 className="w-3 h-3" />
              <span>Disconnect All</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/reviews')}
            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[11px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
          >
            <ExternalLink className="w-3 h-3 text-emerald-600" />
            <span>Reviews</span>
          </button>
          <button
            type="button"
            onClick={() => setIsSettingsModalOpen(true)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Settings className="w-3 h-3" />
            <span>Settings</span>
          </button>
          <Button
            onClick={() => handleLaunchGoogleLogin()}
            isLoading={isConnecting}
            className="bg-gradient-to-r from-emerald-600 via-teal-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 text-white inline-flex items-center gap-1.5 text-[11px] font-bold shadow-sm px-3 py-1.5 rounded-lg whitespace-nowrap"
          >
            {!isConnecting && <Plus className="w-3.5 h-3.5" />}
            {isConnecting ? 'Connecting...' : 'Connect GMB'}
          </Button>
        </div>
      </div>

      {/* Crisp Profile-Management KPI Cards (Instant Load — No Heavy Review Pagination) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20 fluent-card-hover">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-50">Linked GMB Profiles</div>
          <div className="text-3xl font-black font-mono mt-1">{locations.filter((l) => l.isLinked).length}</div>
          <div className="text-[11px] text-emerald-50/90 mt-1">{locations.length} total discovered on Google</div>
        </div>
        <div className="p-5 rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-orange-400 text-white shadow-md shadow-orange-500/20 fluent-card-hover">
          <div className="text-[11px] font-bold uppercase tracking-wider text-orange-50">Business Units Covered</div>
          <div className="text-3xl font-black font-mono mt-1">
            {new Set(locations.filter((l) => l.isLinked).map((l) => (l as GmbLocation & { assignedBusinessId?: string }).assignedBusinessId || 'all')).size}
          </div>
          <div className="text-[11px] text-orange-50/90 mt-1">Strictly company &amp; unit isolated</div>
        </div>
        <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-violet-500 text-white shadow-md shadow-indigo-500/20 fluent-card-hover">
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-50">Auto-Reply &amp; 1-2★ Gate</div>
          <div className="text-3xl font-black font-mono mt-1">
            {locations.filter((l) => l.isLinked && l.settings?.autoReplyPositive).length} Active
          </div>
          <div className="text-[11px] text-indigo-50/90 mt-1">1★ &amp; 2★ gated for manual send + escalation</div>
        </div>
      </div>

      {/* Section 1: Connected Google Business Profiles */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs mb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Connected Google Business Profiles</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Assign Business Units, toggle Active/Paused status, or configure Auto-Reply &amp; Escalation settings.
            </p>
          </div>
          <Badge variant="success" className="text-[11px] self-start sm:self-center">
            {locations.filter((l) => l.isLinked).length} Active / {locations.length} Total
          </Badge>
        </div>

        {locations.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl">
            <Building className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-700">No Google Business Locations Connected</p>
            <p className="text-[11px] text-slate-400 mt-0.5 mb-4">
              Click <b>+ Connect GMB</b> above to select your verified Google Business Profiles.
            </p>
            <Button onClick={() => handleLaunchGoogleLogin()} size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs">
              <Plus className="w-4 h-4 mr-1" /> Connect Google Account
            </Button>
          </div>
        ) : (
          <div className="max-h-[420px] overflow-y-auto pr-1 divide-y divide-slate-100">
            {locations.map((loc, idx) => {
              const assignedUnit = (loc as GmbLocation & { assignedBusinessId?: string }).assignedBusinessId || businesses[0]?.id || 'all';
              return (
                <div
                  key={loc.id}
                  className="py-3.5 px-2 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/70 rounded-xl transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-sm shrink-0 shadow-xs ${
                      idx % 2 === 0
                        ? 'bg-gradient-to-tr from-emerald-500 to-teal-500'
                        : 'bg-gradient-to-tr from-orange-500 to-amber-500'
                    }`}>
                      {loc.locationName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-slate-900 text-sm truncate">{loc.locationName}</h4>
                        {loc.isVerified && (
                          <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                          </span>
                        )}
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                          {loc.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 truncate">
                        <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span className="truncate">{loc.address}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
                    <select
                      value={assignedUnit}
                      onChange={(e) => {
                        const nextUnit = e.target.value;
                        const updated = locations.map((item) =>
                          item.id === loc.id ? ({ ...item, assignedBusinessId: nextUnit } as GmbLocation) : item
                        );
                        setLocations(updated);
                        persistGmbToSupabase(updated);
                        setSuccessToast(`Unit updated for ${loc.locationName}`);
                        setTimeout(() => setSuccessToast(null), 2500);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700"
                    >
                      {businesses.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleToggleLinked(loc.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        loc.isLinked
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {loc.isLinked ? 'Active' : 'Paused'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLocId(loc.id);
                        setIsSettingsModalOpen(true);
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer"
                    >
                      Settings
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveLocationFromPanel(loc)}
                      className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
                      title="Remove profile"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Settings, QR Flyer, Auto-Reply & Company Escalation Modal */}
      <CompanyEscalationModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        organizationId={effectiveOrgId}
        title="GMB Settings, QR Flyer, Auto-Reply & Escalation"
      >
        {activeLoc && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Section 2: AI Review Gating Portal & QR Standee Flyer */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-5 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-emerald-600" />
                  Review Gating Portal & QR Flyer
                </h3>
                <Badge variant="success" className="text-[10px]">
                  5★ Booster
                </Badge>
              </div>

              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                Direct happy customers to leave 5-star Google reviews while privately intercepting grievances before they reach the public web.
              </p>

              {/* QR Standee Preview */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center mb-4">
                <div className="w-36 h-36 bg-white border border-slate-200 rounded-xl mx-auto flex items-center justify-center p-2 shadow-sm mb-2">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=https://g.page/r/${encodeURIComponent(
                      activeLoc.externalLocationId
                    )}/review`}
                    alt="Review QR Code"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-[11px] font-bold text-slate-700 block">Scan to Leave Review</span>
                <span className="text-[10px] text-slate-400 block">{activeLoc.locationName}</span>
              </div>

              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://g.page/r/${encodeURIComponent(
                      activeLoc.externalLocationId
                    )}/review`;
                    window.open(qrUrl, '_blank');
                  }}
                  className="w-full text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  Download Standee Flyer PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(`https://g.page/r/${activeLoc.externalLocationId}/review`);
                    setSuccessToast('Copied direct Google review link to clipboard!');
                    setTimeout(() => setSuccessToast(null), 3000);
                  }}
                  className="w-full text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Copy Direct Review Link
                </Button>
              </div>
            </Card>

            {/* Google Removal Protection Info Card */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h4 className="font-bold text-sm">Google Removal Protection</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                When customers rate 1-3 stars on the QR Portal, the system routes their complaint directly to your internal management desk instead of Google Maps, maintaining your 4.8+ rating.
              </p>
            </div>
          </div>

          {/* Section 3: AI Auto-Reply & Keyword Targeting Settings */}
          <div className="lg:col-span-2">
            <Card className="p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Auto-Reply Settings: {activeLoc.locationName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure generative AI responses, tone, and SEO keyword insertions
                  </p>
                </div>
                <Button onClick={handleSaveSettings} size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs">
                  Save Settings
                </Button>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="border border-slate-200 rounded-xl p-4 flex items-center justify-between bg-slate-50/50">
                  <div>
                    <h5 className="font-bold text-xs text-slate-800">Auto-Reply Positive (4-5★)</h5>
                    <p className="text-[11px] text-slate-500">Automatically thank customers within 5 minutes</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settingsForm.autoReplyPositive}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, autoReplyPositive: e.target.checked }))
                    }
                    className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                </div>

                <div className="border border-slate-200 rounded-xl p-4 flex items-center justify-between bg-slate-50/50">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h5 className="font-bold text-xs text-slate-800">Auto-Reply Negative (1-3★)</h5>
                      <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-semibold">
                        Gated
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">Draft empathetic response requiring manager review</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settingsForm.autoReplyNegative}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, autoReplyNegative: e.target.checked }))
                    }
                    className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                </div>
              </div>

              {/* Tone & Length */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">AI Reply Tone</label>
                  <select
                    value={settingsForm.tone}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, tone: e.target.value as any }))
                    }
                    className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-white font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Professional">Professional (Recommended for Healthcare & Enterprise)</option>
                    <option value="Friendly">Friendly & Warm</option>
                    <option value="Formal">Formal & Official</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Reply Length</label>
                  <select
                    value={settingsForm.length}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, length: e.target.value as any }))
                    }
                    className="w-full text-xs border border-slate-200 rounded-xl p-2.5 bg-white font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Short">Short (1-2 Sentences)</option>
                    <option value="Medium">Medium (Balanced & Personalized)</option>
                    <option value="Long">Long (Detailed with keywords)</option>
                  </select>
                </div>
              </div>

              {/* SEO Keywords & Offerings */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Keywords (Boost Google Local 3-Pack Rankings)
                  </label>
                  <input
                    type="text"
                    value={settingsForm.keywords.join(', ')}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        keywords: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      }))
                    }
                    placeholder="e.g. Best Gynecologist Raipur, Painless Normal Delivery, Level-3 NICU"
                    className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">Separate keywords with commas</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Products Offered</label>
                    <input
                      type="text"
                      value={settingsForm.products.join(', ')}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          products: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                        }))
                      }
                      placeholder="e.g. Maternity Package, Contoura Vision"
                      className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Services Offered</label>
                    <input
                      type="text"
                      value={settingsForm.services.join(', ')}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          services: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                        }))
                      }
                      placeholder="e.g. 24/7 Obstetrics Emergency, OPD Consultation"
                      className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Service Areas</label>
                  <input
                    type="text"
                    value={settingsForm.serviceAreas.join(', ')}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        serviceAreas: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                      }))
                    }
                    placeholder="e.g. Raipur, Bhilai, Durg, Bilaspur, Delhi NCR"
                    className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </Card>
          </div>
        </div>
        )}
      </CompanyEscalationModal>

      {/* Clean Handoff Card to Google Reviews Dashboard */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-900 text-base">
            All Reviews, Graphs &amp; AI Replies Live in Google Reviews Dashboard
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Yahan sirf GMB profiles link aur manage karein. Jo profiles aapne select kiye hain ({locations.filter((l) => l.isLinked).length}), unke saare reviews, date filters aur AI reply drafts <b>Google Reviews</b> page par dikhenge.
          </p>
        </div>
        <Button
          onClick={() => navigate('/reviews')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 flex items-center gap-1.5"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Open Google Reviews</span>
        </Button>
      </div>

      {/* Modal: Connect GMB Location */}
      {isConnectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                  <Star className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Add Google Business Listing</h3>
                  <p className="text-xs text-slate-500">Attach location profile to automation</p>
                </div>
              </div>
              <button onClick={() => setIsConnectModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewLocation} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name as on Google</label>
                <input
                  type="text"
                  value={newLocName}
                  onChange={(e) => setNewLocName(e.target.value)}
                  placeholder="Official Name on Google Maps"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Category</label>
                <input
                  type="text"
                  value={newLocCategory}
                  onChange={(e) => setNewLocCategory(e.target.value)}
                  placeholder="e.g. Software Company, Hospital, Clinic, Retail"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
                <input
                  type="text"
                  value={newLocAddress}
                  onChange={(e) => setNewLocAddress(e.target.value)}
                  placeholder="Full physical address"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={newLocPhone}
                  onChange={(e) => setNewLocPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsConnectModalOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium">
                  Connect Location
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal 2: Google OAuth 2.0 Credentials Setup */}
      {isGoogleOAuthHelpOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                  <Star className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Google Business Profile OAuth</h3>
                  <p className="text-xs text-slate-500">Official Google Identity Services (GSI) Login</p>
                </div>
              </div>
              <button onClick={() => setIsGoogleOAuthHelpOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-950 space-y-2">
              <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Google Cloud Client ID Required</span>
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                To launch the official Google Sign-In popup for your business reviews and YouTube channels, Google requires an OAuth 2.0 Web Client ID registered in Google Cloud Console.
              </p>
              <div className="text-[10px] text-slate-500 space-y-1 pt-1">
                <div>1. Visit <strong>console.cloud.google.com</strong> &rarr; Credentials</div>
                <div>2. Add Authorized JavaScript origin: <code className="bg-white px-1 py-0.5 rounded border border-emerald-200">{window.location.origin}</code></div>
                <div>3. Add Redirect URI: <code className="bg-white px-1 py-0.5 rounded border border-emerald-200">{window.location.origin}/oauth/callback</code></div>
              </div>
            </div>

            <div className="max-h-[420px] overflow-y-auto pr-1 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Google Client ID (from Google Cloud Console)
                </label>
                <input
                  type="text"
                  value={googleClientIdInput}
                  onChange={(e) => setGoogleClientIdInput(e.target.value)}
                  placeholder="e.g. 123456789-xxxx.apps.googleusercontent.com"
                  className="w-full text-xs border border-slate-200 rounded-xl p-2.5 font-mono focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button variant="outline" size="sm" onClick={() => setIsGoogleOAuthHelpOpen(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSaveGoogleClientId}
                  disabled={!googleClientIdInput.trim() || isConnecting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  {isConnecting ? 'Launching Google...' : 'Launch Google Sign-In'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* 2-STEP GMB SELECTION & SETUP MODAL (Only selected & confirmed profiles are saved/synced) */}
      {isDiscoveryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {discoveryStep === 1
                    ? 'Step 1: Select Google Business Profiles to Add'
                    : 'Step 2: Configure Auto-Reply & Confirm'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {discoveryStep === 1
                    ? 'Choose only the profiles you want to manage and assign them to a Business Unit.'
                    : `Configure AI Auto-Reply settings for ${selectedDiscoveryIds.length} selected profile(s) before saving.`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDiscoveryModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {discoveryStep === 1 ? (
              <div className="p-5 space-y-4">
                <div className="h-[320px] overflow-y-auto pr-1 space-y-2.5">
                  {discoveredGmbProfiles.map((prof) => {
                    const isChecked = selectedDiscoveryIds.includes(prof.id);
                    return (
                      <div
                        key={prof.id}
                        className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          isChecked
                            ? 'border-emerald-400 bg-emerald-50/40'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <label className="flex items-start gap-3 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedDiscoveryIds((prev) => [...prev, prof.id]);
                              } else {
                                setSelectedDiscoveryIds((prev) => prev.filter((id) => id !== prof.id));
                              }
                            }}
                            className="mt-1 w-4 h-4 accent-emerald-600 rounded"
                          />
                          <div>
                            <div className="text-sm font-bold text-slate-900">{prof.locationName}</div>
                            <div className="text-[11px] text-slate-500">{prof.address}</div>
                          </div>
                        </label>

                        {businesses.length > 0 && (
                          <select
                            value={discoveryUnitMap[prof.id] || businesses[0]?.id || 'all'}
                            onChange={(e) =>
                              setDiscoveryUnitMap((prev) => ({ ...prev, [prof.id]: e.target.value }))
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 shrink-0"
                          >
                            <option value="all">All Units</option>
                            {businesses.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-xs font-semibold text-slate-500">
                    {selectedDiscoveryIds.length} profile(s) selected
                  </span>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setIsDiscoveryModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      disabled={selectedDiscoveryIds.length === 0}
                      onClick={() => setDiscoveryStep(2)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      Next: Setup Auto-Reply →
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="p-3 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="text-xs font-bold text-slate-900">Auto-Reply Positive (4-5★)</div>
                      <div className="text-[11px] text-slate-500">Send personalized human-like replies</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={setupAutoReplyPositive}
                      onChange={(e) => setSetupAutoReplyPositive(e.target.checked)}
                      className="w-4 h-4 accent-emerald-600"
                    />
                  </label>

                  <label className="p-3 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="text-xs font-bold text-slate-900">Auto-Reply Negative (1-3★)</div>
                      <div className="text-[11px] text-slate-500">Ask for callback number &amp; escalate</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={setupAutoReplyNegative}
                      onChange={(e) => setSetupAutoReplyNegative(e.target.checked)}
                      className="w-4 h-4 accent-emerald-600"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">AI Reply Tone</label>
                    <select
                      value={setupTone}
                      onChange={(e) => setSetupTone(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                    >
                      <option value="Professional">Professional</option>
                      <option value="Friendly">Friendly</option>
                      <option value="Formal">Formal</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Reply Length</label>
                    <select
                      value={setupLength}
                      onChange={(e) => setSetupLength(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                    >
                      <option value="Short">Short</option>
                      <option value="Medium">Medium</option>
                      <option value="Long">Long</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <Button variant="outline" size="sm" onClick={() => setDiscoveryStep(1)}>
                    ← Back
                  </Button>
                  <Button
                    size="sm"
                    onClick={async () => {
                      const chosen = discoveredGmbProfiles
                        .filter((p) => selectedDiscoveryIds.includes(p.id))
                        .map((p) => ({
                          ...p,
                          assignedBusinessId:
                            discoveryUnitMap[p.id] || businesses[0]?.id || 'all',
                          isLinked: true,
                          settings: {
                            ...p.settings,
                            autoReplyPositive: setupAutoReplyPositive,
                            autoReplyNegative: setupAutoReplyNegative,
                            tone: setupTone,
                            length: setupLength,
                          },
                        }));

                      const existingIds = new Set(chosen.map((c) => c.externalLocationId));
                      const merged = [
                        ...chosen,
                        ...locations.filter((l) => !existingIds.has(l.externalLocationId)),
                      ];
                      setLocations(merged);
                      persistGmbToSupabase(merged, pendingGoogleToken || undefined);
                      if (chosen[0]) setSelectedLocId(chosen[0].id);
                      setIsDiscoveryModalOpen(false);
                      setSuccessToast(
                        `Saved ${chosen.length} selected Google Business Profile(s)!`
                      );
                      setTimeout(() => setSuccessToast(null), 4000);

                      if (pendingGoogleToken && chosen.length > 0) {
                        await syncReviewsForLocations(merged, pendingGoogleToken);
                      }
                    }}
                    className="bg-gradient-to-r from-emerald-600 to-orange-500 text-white text-xs font-bold"
                  >
                    Confirm &amp; Save Selected ({selectedDiscoveryIds.length})
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </PageContainer>
  );
};
