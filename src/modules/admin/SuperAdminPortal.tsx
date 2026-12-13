import React, { useRef, useState, useEffect } from 'react';
import { supabase } from '@/services/supabase/client';
import {
  Users,
  Search,
  Plus,
  CheckCircle2,
  ExternalLink,
  Tag,
  KeyRound,
  Trash2,
  Clock,
  X,
  Calendar,
  Flag,
  Megaphone,
  ScrollText,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  getAllOrganizations,
  getSuperAdminDashboardStats,
  registerNewCompany,
  deleteOrganization,
  updateOrganizationStatus,
  updateOrganizationCustomPlan,
  expireOrganizationSubscription,
  approveOrganization,
  resetCompanyAdminPassword,
  setSuperAdminPassword,
  isSuperAdminPasswordSet,
  getFeatureFlags,
  toggleFeatureFlag,
  getPlatformAnnouncements,
  createPlatformAnnouncement,
  togglePlatformAnnouncement,
  getFounderAuditLogs,
  FeatureFlagRecord,
  PlatformAnnouncement,
  FounderAuditLogEntry,
  RegisteredOrganization,
  SuperAdminDashboardStats,
} from '@/services/saas/superAdminService';
import { DEFAULT_SAAS_PLANS } from '@/services/saas/plansService';
import { sendRenewalReminderEmail } from '@/services/saas/emailAutomationService';
import { FounderLayout, FounderSectionId } from '@/layouts/FounderLayout';
import { FounderLeads } from './FounderLeads';
import { CompanyBadge, UnsyncedCompanies } from './CompanyBadge';
import { FounderControlSections } from './FounderControlSections';
import { FounderOverviewVisuals } from './FounderOverviewVisuals';
import {
  AiProviderConfig,
  OrgAiCreditRow,
  BackgroundJobRow,
  BillingCouponRow,
  FounderPaymentRow,
  FounderSupportTicketRow,
  FounderUserRow,
  FounderIntegrationSummary,
  fetchAiProviderConfigs,
  fetchOrgAiCredits,
  fetchBackgroundJobs,
  fetchBillingCoupons,
  fetchFounderPayments,
  fetchFounderSupportTickets,
  fetchFounderUsers,
  fetchFounderIntegrationSummary,
} from '@/services/saas/founderControlService';

export const SuperAdminPortal: React.FC = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [activeSection, setActiveSection] = useState<FounderSectionId>('overview');

  const [stats, setStats] = useState<SuperAdminDashboardStats>({
    totalOrganizations: 0,
    activeSubscriptions: 0,
    totalMrr: 0,
    totalWorkspaces: 0,
    totalUsers: 0,
    systemStatus: 'ALL_SYSTEMS_OPERATIONAL',
  });

  const [organizations, setOrganizations] = useState<RegisteredOrganization[]>([]);
  const [activePortalTab, setActivePortalTab] = useState<'orgs' | 'flags' | 'announcements' | 'audit'>('orgs');
  const [featureFlags, setFeatureFlags] = useState<FeatureFlagRecord[]>([]);
  const [announcements, setAnnouncements] = useState<PlatformAnnouncement[]>([]);
  const [auditLogs, setAuditLogs] = useState<FounderAuditLogEntry[]>([]);
  const [aiProviders, setAiProviders] = useState<AiProviderConfig[]>([]);
  const [orgCredits, setOrgCredits] = useState<OrgAiCreditRow[]>([]);
  const [jobs, setJobs] = useState<BackgroundJobRow[]>([]);
  const [coupons, setCoupons] = useState<BillingCouponRow[]>([]);
  const [payments, setPayments] = useState<FounderPaymentRow[]>([]);
  const [tickets, setTickets] = useState<FounderSupportTicketRow[]>([]);
  const [founderUsers, setFounderUsers] = useState<FounderUserRow[]>([]);
  const [integrationSummary, setIntegrationSummary] = useState<FounderIntegrationSummary>({
    totalConnectedAccounts: 0,
    activeConnectedAccounts: 0,
    errorConnectedAccounts: 0,
    totalWebhooks: 0,
    activeWebhooks: 0,
  });
  const [mfaEnrolled, setMfaEnrolled] = useState<boolean>(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annSeverity, setAnnSeverity] = useState<'info' | 'warning' | 'critical'>('info');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  // Inspection Drawer State
  const [selectedOrgForInspection, setSelectedOrgForInspection] = useState<RegisteredOrganization | null>(null);

  // Modals State
  const [isNewCompanyModalOpen, setIsNewCompanyModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [editingPlanOrg, setEditingPlanOrg] = useState<RegisteredOrganization | null>(null);
  const [customPlanName, setCustomPlanName] = useState('');
  const [customMrr, setCustomMrr] = useState(999);
  const [customBillingCycle, setCustomBillingCycle] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [customExpiryDate, setCustomExpiryDate] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Company Form State
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newIndustry, setNewIndustry] = useState('Healthcare & Hospital Chain');
  const [newOwnerName, setNewOwnerName] = useState('');
  const [newOwnerEmail, setNewOwnerEmail] = useState('');
  const [newOwnerPhone, setNewOwnerPhone] = useState('');
  const [newPassword, setNewPassword] = useState('Admin@1234');
  const [newPlanId, setNewPlanId] = useState('plan-pro');
  const [newBillingCycle, setNewBillingCycle] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [newIsTrial, setNewIsTrial] = useState(false);

  // Master Password Form State
  const [masterPassword, setMasterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const loadData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const [
        statsData,
        orgsData,
        flagsData,
        annData,
        logsData,
        provData,
        credData,
        jobData,
        coupData,
        payData,
        tktData,
        usrData,
        intData,
      ] = await Promise.all([
        getSuperAdminDashboardStats(),
        getAllOrganizations(),
        getFeatureFlags(),
        getPlatformAnnouncements(),
        getFounderAuditLogs(50),
        fetchAiProviderConfigs(),
        fetchOrgAiCredits(),
        fetchBackgroundJobs(),
        fetchBillingCoupons(),
        fetchFounderPayments(),
        fetchFounderSupportTickets(),
        fetchFounderUsers(),
        fetchFounderIntegrationSummary(),
      ]);
      setStats(statsData);
      setOrganizations(orgsData);
      setFeatureFlags(flagsData);
      setAnnouncements(annData);
      setAuditLogs(logsData);
      setAiProviders(provData);
      setOrgCredits(credData);
      setJobs(jobData);
      setCoupons(coupData);
      setPayments(payData);
      setTickets(tktData);
      setFounderUsers(usrData);
      setIntegrationSummary(intData);
      try {
        const { data: mfaData } = await supabase.auth.mfa.listFactors();
        setMfaEnrolled(Boolean(mfaData?.totp?.some((f) => f.status === 'verified')));
      } catch {
        setMfaEnrolled(false);
      }
    } catch (err) {
      console.warn('Super Admin load error:', err);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  // Live view: re-read the database every 30 seconds while the console is open.
  const loadDataRef = useRef(loadData);
  loadDataRef.current = loadData;
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') loadDataRef.current(true);
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const handleToggleFlag = async (flag: FeatureFlagRecord) => {
    const res = await toggleFeatureFlag(flag.key, !flag.enabled);
    if (res.success) {
      setFeatureFlags((prev) =>
        prev.map((f) => (f.key === flag.key ? { ...f, enabled: !flag.enabled } : f))
      );
      setToastMessage(`Feature flag "${flag.label}" ${!flag.enabled ? 'enabled' : 'disabled'}.`);
      setTimeout(() => setToastMessage(null), 3000);
    } else {
      setToastMessage(res.error || 'Could not update feature flag (ensure Phase 5 SQL is applied).');
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMessage.trim()) return;
    const res = await createPlatformAnnouncement({
      title: annTitle,
      message: annMessage,
      severity: annSeverity,
    });
    if (res.success && res.announcement) {
      setAnnouncements((prev) => [res.announcement!, ...prev]);
      setAnnTitle('');
      setAnnMessage('');
      setToastMessage('Platform announcement published.');
      setTimeout(() => setToastMessage(null), 3000);
    } else {
      setToastMessage(res.error || 'Could not publish announcement (ensure Phase 5 SQL is applied).');
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  const handleToggleAnnouncement = async (ann: PlatformAnnouncement) => {
    const ok = await togglePlatformAnnouncement(ann.id, !ann.isActive);
    if (ok) {
      setAnnouncements((prev) =>
        prev.map((a) => (a.id === ann.id ? { ...a, isActive: !ann.isActive } : a))
      );
    }
  };

  useEffect(() => {
    loadData();

    // Real-time subscription: newly registered companies appear immediately without page refresh
    const channel = supabase
      .channel('super-admin-orgs-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'organizations' },
        () => {
          loadData(true);
        }
      )
      .subscribe();

    const pollInterval = setInterval(() => {
      loadData(true);
    }, 15000);

    return () => {
      clearInterval(pollInterval);
      supabase.removeChannel(channel);
    };
  }, []);

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName.trim() || !newOwnerEmail.trim()) return;

    const res = await registerNewCompany({
      companyName: newCompanyName,
      industry: newIndustry,
      ownerName: newOwnerName || newCompanyName,
      ownerEmail: newOwnerEmail,
      ownerPhone: newOwnerPhone,
      password: newPassword,
      planId: newPlanId,
      billingCycle: newBillingCycle,
      status: 'ACTIVE',
      isTrial: newIsTrial,
    });

    if (res.success && res.organization) {
      setToastMessage(`✅ Client Company "${newCompanyName}" successfully onboarded with ${res.organization.planName}!`);
      setIsNewCompanyModalOpen(false);
      setNewCompanyName('');
      setNewOwnerEmail('');
      setNewOwnerName('');
      setNewOwnerPhone('');
      loadData();
    } else {
      alert(res.error || 'Failed to create company');
    }
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleDeleteCompany = async (org: RegisteredOrganization) => {
    if (!confirm(`⚠️ PERMANENT DELETION WARNING:\n\nAre you sure you want to permanently delete "${org.name}"?\nAll associated workspaces, operator accounts, and settings will be wiped.`)) {
      return;
    }

    const ok = await deleteOrganization(org.id);
    if (ok) {
      setToastMessage(`🗑️ Company "${org.name}" has been permanently removed.`);
      if (selectedOrgForInspection?.id === org.id) {
        setSelectedOrgForInspection(null);
      }
      loadData();
      setTimeout(() => setToastMessage(null), 4000);
    } else {
      alert('Failed to delete organization.');
    }
  };

  const handleToggleStatus = async (org: RegisteredOrganization) => {
    const nextStatus = org.status === 'ACTIVE' || org.status === 'TRIALING' ? 'SUSPENDED' : 'ACTIVE';
    if (confirm(`Change status of "${org.name}" to ${nextStatus}?`)) {
      await updateOrganizationStatus(org.id, nextStatus);
      setToastMessage(`Status updated for "${org.name}" to ${nextStatus}.`);
      loadData();
      if (selectedOrgForInspection?.id === org.id) {
        setSelectedOrgForInspection((prev) => prev ? { ...prev, status: nextStatus } : null);
      }
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  const handleExpireSubscription = async (org: RegisteredOrganization) => {
    if (!confirm(`Expire subscription for "${org.name}" immediately? Customer will not be able to access premium tools until renewed.`)) {
      return;
    }
    await expireOrganizationSubscription(org.id);
    setToastMessage(`Subscription for "${org.name}" marked as EXPIRED/SUSPENDED.`);
    loadData();
    if (selectedOrgForInspection?.id === org.id) {
      setSelectedOrgForInspection((prev) => prev ? { ...prev, status: 'SUSPENDED' } : null);
    }
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleApproveOrg = async (org: RegisteredOrganization) => {
    await approveOrganization(org.id);
    setToastMessage(`✅ Account approved & activated for "${org.name}"! Client can now log in.`);
    loadData();
    if (selectedOrgForInspection?.id === org.id) {
      setSelectedOrgForInspection((prev) => prev ? { ...prev, status: 'ACTIVE' } : null);
    }
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleSaveMasterPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (masterPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters long.');
      return;
    }
    if (masterPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }
    setSuperAdminPassword(masterPassword);
    setIsPasswordModalOpen(false);
    setToastMessage('✅ Super Admin master password successfully configured!');
    setMasterPassword('');
    setConfirmPassword('');
    setPasswordError('');
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleSaveCustomPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlanOrg) return;

    await updateOrganizationCustomPlan(editingPlanOrg.id, {
      planName: customPlanName || editingPlanOrg.planName,
      mrr: Number(customMrr) || 0,
      billingCycle: customBillingCycle,
      status: editingPlanOrg.status,
      subscriptionExpiresAt: customExpiryDate || editingPlanOrg.subscriptionExpiresAt,
    });

    setToastMessage(`✅ Plan & Pricing updated for "${editingPlanOrg.name}" (₹${customMrr}/mo)!`);
    setEditingPlanOrg(null);
    loadData();
    if (selectedOrgForInspection?.id === editingPlanOrg.id) {
      setSelectedOrgForInspection((prev) =>
        prev
          ? {
              ...prev,
              planName: customPlanName || prev.planName,
              mrr: Number(customMrr) || 0,
              billingCycle: customBillingCycle,
              subscriptionExpiresAt: customExpiryDate || prev.subscriptionExpiresAt,
            }
          : null
      );
    }
    setTimeout(() => setToastMessage(null), 4000);
  };

  const filteredOrgs = organizations.filter((org) => {
    const matchesSearch =
      org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.ownerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.industry.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || org.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingApprovals = organizations.filter((o) => o.status === 'PENDING_APPROVAL');

  const handleSelectSection = (sec: FounderSectionId) => {
    setActiveSection(sec);
    if (sec === 'overview' || sec === 'organizations') setActivePortalTab('orgs');
    else if (sec === 'config') setActivePortalTab('flags');
    else if (sec === 'security') setActivePortalTab('audit');
  };

  return (
    <FounderLayout
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      adminEmail={user?.email}
      onLogout={async () => {
        await logout();
        navigate('/login', { replace: true });
      }}
      headerActions={
        <>
          <button
            type="button"
            onClick={() => setIsPasswordModalOpen(true)}
            className="px-3.5 py-2 bg-white hover:bg-[#F6F7FB] text-[#0F172A] rounded-xl text-[12px] font-bold border border-[#E6E8F0] transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <KeyRound size={14} className="text-[#6D4AFF]" />
            <span className="hidden sm:inline">{isSuperAdminPasswordSet() ? 'Master Password' : 'Setup Password'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsNewCompanyModalOpen(true)}
            className="px-4 py-2 bg-[#6D4AFF] hover:bg-[#4A47E0] text-white rounded-xl text-[12px] font-bold shadow-md shadow-[#6D4AFF]/25 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Company</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="hidden md:flex px-3.5 py-2 bg-white hover:bg-[#F6F7FB] text-[#0F172A] rounded-xl text-[12px] font-bold transition-all items-center gap-1.5 cursor-pointer border border-[#E6E8F0]"
          >
            <ExternalLink size={13} className="text-[#13B981]" />
            <span>Workspace</span>
          </button>
        </>
      }
    >
      {/* Success Toast */}
      {toastMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs text-emerald-800 font-bold animate-in fade-in shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-700 font-bold cursor-pointer">✕</button>
        </div>
      )}

      {(activeSection === 'users' ||
        activeSection === 'billing' ||
        activeSection === 'ai-control' ||
        activeSection === 'integrations' ||
        activeSection === 'operations' ||
        activeSection === 'support' ||
        activeSection === 'analytics' ||
        activeSection === 'system') && (
        <FounderControlSections
          section={activeSection}
          organizations={organizations}
          stats={stats}
          aiProviders={aiProviders}
          orgCredits={orgCredits}
          jobs={jobs}
          coupons={coupons}
          payments={payments}
          tickets={tickets}
          users={founderUsers}
          integrationSummary={integrationSummary}
          mfaEnrolled={mfaEnrolled}
          onRefresh={() => loadData(true)}
          onToast={(msg) => {
            setToastMessage(msg);
            setTimeout(() => setToastMessage(null), 3500);
          }}
        />
      )}

      {activeSection === 'leads' && <FounderLeads />}

      {(activeSection === 'overview' || activeSection === 'organizations') && (
        <UnsyncedCompanies
          onChanged={(msg) => {
            setToastMessage(msg);
            setTimeout(() => setToastMessage(null), 3500);
            loadData(true);
          }}
        />
      )}

      {activeSection === 'overview' && (
        <FounderOverviewVisuals
          stats={stats}
          organizations={organizations}
          aiProviders={aiProviders}
          orgCredits={orgCredits}
          jobs={jobs}
          integrationSummary={integrationSummary}
          onNavigateSection={handleSelectSection}
          onOpenAddCompany={() => setIsNewCompanyModalOpen(true)}
        />
      )}

      {(activeSection === 'overview' ||
        activeSection === 'organizations' ||
        activeSection === 'config' ||
        activeSection === 'security') && (
        <>

      {/* Governance Navigation Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-2 flex flex-wrap items-center gap-2 shadow-2xs">
        <button
          type="button"
          onClick={() => setActivePortalTab('orgs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activePortalTab === 'orgs' ? 'bg-[#EEF0FF] text-[#5B5BF6]' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users size={14} />
          <span>Companies & Subscriptions ({organizations.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActivePortalTab('flags')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activePortalTab === 'flags' ? 'bg-[#EEF0FF] text-[#5B5BF6]' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Flag size={14} />
          <span>Feature Flags ({featureFlags.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActivePortalTab('announcements')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activePortalTab === 'announcements' ? 'bg-[#EEF0FF] text-[#5B5BF6]' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Megaphone size={14} />
          <span>Announcements ({announcements.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActivePortalTab('audit')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activePortalTab === 'audit' ? 'bg-[#EEF0FF] text-[#5B5BF6]' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ScrollText size={14} />
          <span>Immutable Audit Trail ({auditLogs.length})</span>
        </button>
      </div>

      {/* Feature Flags Panel */}
      {activePortalTab === 'flags' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-2xs">
          <div>
            <h2 className="text-base font-bold text-slate-900">Platform Feature Flags</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Control global rollout of AI Studio, Automation Cloud, and Razorpay billing modules.
            </p>
          </div>
          {featureFlags.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
              No feature flags found in Supabase. Apply Phase 5 SQL migration (`feature_flags`) to manage flags.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {featureFlags.map((flag) => (
                <div key={flag.key} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{flag.label}</span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {flag.key}
                      </span>
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#EEF0FF] text-[#5B5BF6]">
                        {flag.rolloutScope}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{flag.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleFlag(flag)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      flag.enabled
                        ? 'bg-[#5B5BF6] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {flag.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Platform Announcements Panel */}
      {activePortalTab === 'announcements' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-5 shadow-2xs">
          <div>
            <h2 className="text-base font-bold text-slate-900">Platform Announcements</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Broadcast maintenance windows, release notes, or billing notices across all client workspaces.
            </p>
          </div>
          <form onSubmit={handleCreateAnnouncement} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title"
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
            <input
              type="text"
              required
              value={annMessage}
              onChange={(e) => setAnnMessage(e.target.value)}
              placeholder="Broadcast message..."
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs md:col-span-2"
            />
            <div className="flex items-center gap-2">
              <select
                value={annSeverity}
                onChange={(e) => setAnnSeverity(e.target.value as 'info' | 'warning' | 'critical')}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              >
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="critical">Critical</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold cursor-pointer shrink-0"
              >
                Publish
              </button>
            </div>
          </form>
          {announcements.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
              No announcements published yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {announcements.map((ann) => (
                <div key={ann.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{ann.title}</span>
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {ann.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{ann.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleAnnouncement(ann)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer ${
                      ann.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {ann.isActive ? 'Active' : 'Archived'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Immutable Audit Trail Panel */}
      {activePortalTab === 'audit' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-2xs">
          <div>
            <h2 className="text-base font-bold text-slate-900">Immutable Founder Audit Trail</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Append-only log of Super Admin governance, feature flag, and organization lifecycle events.
            </p>
          </div>
          {auditLogs.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
              No audit log entries recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                  <tr>
                    <th className="py-2 pr-4">Timestamp</th>
                    <th className="py-2 pr-4">Action</th>
                    <th className="py-2 pr-4">Entity</th>
                    <th className="py-2 pr-4">Actor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-4 text-slate-500 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 pr-4 font-bold text-slate-900">{log.action}</td>
                      <td className="py-2.5 pr-4 font-mono text-slate-600">
                        {log.entityType}:{log.entityId}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-600">{log.actorEmail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PENDING APPROVALS ALERT BANNER */}
      {pendingApprovals.length > 0 && (
        <div className="p-5 bg-gradient-to-r from-orange-50 via-amber-50 to-white border border-orange-200 rounded-3xl shadow-sm space-y-3 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-sm border border-orange-200">
                ⏳
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {pendingApprovals.length} Customer Registration{pendingApprovals.length > 1 ? 's' : ''} Awaiting Founder Approval
                </h3>
                <p className="text-[11px] text-orange-700">
                  New clients who registered on the portal cannot log in until approved by Founder Naman Mishra.
                </p>
              </div>
            </div>
            <button
              onClick={() => setStatusFilter('PENDING_APPROVAL')}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 underline underline-offset-4 self-start sm:self-auto cursor-pointer"
            >
              Filter Pending ({pendingApprovals.length})
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {pendingApprovals.map((pOrg) => (
              <div key={pOrg.id} className="p-3.5 bg-white border border-orange-200 rounded-2xl flex items-center justify-between gap-3 shadow-xs">
                <div className="overflow-hidden">
                  <div className="font-bold text-xs text-slate-900 truncate">{pOrg.name}</div>
                  <div className="text-[11px] text-slate-500 font-mono truncate">{pOrg.ownerEmail}</div>
                  <div className="text-[11px] text-orange-600 font-semibold">{pOrg.planName} • ₹{pOrg.mrr}/mo</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleApproveOrg(pOrg)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <CheckCircle2 size={13} />
                  <span>Approve</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIBRANT COLOURFUL MATRIX KPI CARDS (Compact Crisp Typography) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-500 text-white rounded-xl shadow-md shadow-emerald-500/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-50">Monthly Revenue (MRR)</span>
            <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold">Monthly</span>
          </div>
          <div className="text-2xl font-bold tracking-tight">
            ₹{stats.totalMrr.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-50/90 font-medium flex items-center justify-between">
            <span>{stats.activeSubscriptions} active plans</span>
            <span className="font-bold">100% Live</span>
          </div>
        </div>

        <div className="p-4 bg-gradient-to-br from-orange-500 via-amber-500 to-orange-400 text-white rounded-xl shadow-md shadow-orange-500/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-orange-50">Client Companies</span>
            <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold">Live</span>
          </div>
          <div className="text-2xl font-bold tracking-tight">
            {stats.totalOrganizations}
          </div>
          <div className="text-[11px] text-orange-50/90 font-medium">
            Multi-tenant isolated accounts
          </div>
        </div>

        <div className="p-4 bg-gradient-to-br from-teal-500 via-cyan-500 to-sky-500 text-white rounded-xl shadow-md shadow-teal-500/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-50">Active Workspaces</span>
            <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold">Units</span>
          </div>
          <div className="text-2xl font-bold tracking-tight">
            {stats.totalWorkspaces}
          </div>
          <div className="text-[11px] text-teal-50/90 font-medium">
            Brands, clinics &amp; business units
          </div>
        </div>

        <div className="p-4 bg-gradient-to-br from-indigo-500 via-purple-500 to-violet-500 text-white rounded-xl shadow-md shadow-indigo-500/20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-50">Sub-Users Managed</span>
            <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold">All Time</span>
          </div>
          <div className="text-2xl font-bold tracking-tight">
            {stats.totalUsers}
          </div>
          <div className="text-[11px] text-indigo-50/90 font-medium">
            Company operators &amp; team seats
          </div>
        </div>
      </div>

      {/* CLIENT COMPANIES MANAGEMENT TABLE */}
      <div className="p-6 bg-white border border-slate-200 rounded-3xl space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Client Organizations & Subscriptions</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-mono font-bold border border-emerald-200">
                {filteredOrgs.length}
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any company row to inspect users, units, trial status, and subscription expiration.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search companies by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500 w-64"
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              {['ALL', 'PENDING_APPROVAL', 'ACTIVE', 'SUSPENDED'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                    statusFilter === filter
                      ? 'bg-gradient-to-r from-emerald-600 to-orange-500 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {filter === 'PENDING_APPROVAL'
                    ? `PENDING (${pendingApprovals.length})`
                    : filter}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Fixed-Height Scrollable Table Container (only inner body scrolls & loads) */}
        <div className="overflow-x-auto h-[420px] overflow-y-auto rounded-xl border border-slate-100 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 z-10 bg-gradient-to-r from-[#5B5BF6] via-[#7C3AED] to-fuchsia-600 text-[11px] font-bold uppercase tracking-wider text-white">
              <tr>
                <th className="py-3 px-3">Company &amp; Industry</th>
                <th className="py-3 px-3">Admin / Contact</th>
                <th className="py-3 px-3">Plan &amp; Tier</th>
                <th className="py-3 px-3">MRR &amp; Cycle</th>
                <th className="py-3 px-3">Expiry / Trial</th>
                <th className="py-3 px-3">Units &amp; Users</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {isLoading ? (
                <>
                  <tr>
                    <td colSpan={8} className="py-4 px-3">
                      <div className="flex items-center justify-center gap-2.5 text-xs font-semibold text-emerald-700">
                        <span className="w-4 h-4 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
                        <span>Loading registered companies from Supabase...</span>
                      </div>
                    </td>
                  </tr>
                  {[1, 2, 3, 4].map((skeletonIdx) => (
                    <tr key={skeletonIdx} className="animate-pulse">
                      <td className="py-3.5 px-3"><div className="h-4 w-36 bg-slate-200/80 rounded-md" /><div className="h-3 w-24 bg-slate-100 rounded-md mt-1.5" /></td>
                      <td className="py-3.5 px-3"><div className="h-3.5 w-28 bg-slate-200/80 rounded-md" /><div className="h-3 w-36 bg-slate-100 rounded-md mt-1.5" /></td>
                      <td className="py-3.5 px-3"><div className="h-6 w-24 bg-slate-200/80 rounded-lg" /></td>
                      <td className="py-3.5 px-3"><div className="h-4 w-16 bg-slate-200/80 rounded-md" /></td>
                      <td className="py-3.5 px-3"><div className="h-3.5 w-24 bg-slate-100 rounded-md" /></td>
                      <td className="py-3.5 px-3"><div className="h-3.5 w-20 bg-slate-100 rounded-md" /></td>
                      <td className="py-3.5 px-3"><div className="h-6 w-16 bg-slate-200/80 rounded-full" /></td>
                      <td className="py-3.5 px-3 text-right"><div className="h-7 w-24 bg-slate-200/80 rounded-lg ml-auto" /></td>
                    </tr>
                  ))}
                </>
              ) : filteredOrgs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-500">
                    No client companies found matching this filter.
                  </td>
                </tr>
              ) : (
                filteredOrgs.map((org) => {
                  const isTrial = org.status === 'TRIALING' || org.isTrial;
                  const expiryText = org.subscriptionExpiresAt
                    ? new Date(org.subscriptionExpiresAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '1 Month Auto-Renew';

                  return (
                    <tr
                      key={org.id}
                      onClick={() => setSelectedOrgForInspection(org)}
                      className="even:bg-indigo-50/30 hover:bg-fuchsia-50 transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 px-3">
                        <CompanyBadge name={org.name} industry={org.industry} />
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-bold text-slate-800">{org.ownerName}</div>
                        <div className="text-[11px] text-emerald-700 font-mono">{org.ownerEmail}</div>
                        {org.ownerPhone && <div className="text-[11px] text-slate-500">{org.ownerPhone}</div>}
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Tag size={11} />
                          <span>{org.planName}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-bold text-emerald-700 font-mono">₹{org.mrr.toLocaleString('en-IN')} /mo</div>
                        <div className="text-[11px] text-slate-500 font-mono uppercase">{org.billingCycle}</div>
                      </td>

                      <td className="py-3.5 px-3">
                        {isTrial ? (
                          <div className="text-orange-600 text-xs font-bold flex items-center gap-1">
                            <Clock size={12} />
                            <span>14-Day Trial</span>
                          </div>
                        ) : (
                          <div className="text-slate-700 text-xs font-medium flex items-center gap-1">
                            <Calendar size={12} className="text-slate-400" />
                            <span>{expiryText}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="text-slate-800 font-bold">{org.workspacesCount} Units</div>
                        <div className="text-[11px] text-slate-500">{org.usersCount} Team Members</div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            org.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : org.status === 'TRIALING'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : org.status === 'PENDING_APPROVAL'
                              ? 'bg-orange-50 text-orange-700 border border-orange-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              org.status === 'ACTIVE'
                                ? 'bg-emerald-500'
                                : org.status === 'TRIALING'
                                ? 'bg-amber-500'
                                : org.status === 'PENDING_APPROVAL'
                                ? 'bg-orange-500'
                                : 'bg-rose-500'
                            }`}
                          />
                          <span>{org.status === 'PENDING_APPROVAL' ? 'PENDING' : org.status}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {org.status === 'PENDING_APPROVAL' ? (
                            <button
                              type="button"
                              onClick={() => handleApproveOrg(org)}
                              className="px-2.5 py-1 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-xs"
                              title="Approve Customer Registration"
                            >
                              <CheckCircle2 size={12} />
                              <span>Approve</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(org)}
                              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                                org.status === 'ACTIVE' || org.status === 'TRIALING'
                                  ? 'text-rose-600 hover:bg-rose-50 border border-rose-200'
                                  : 'text-emerald-700 hover:bg-emerald-50 border border-emerald-200'
                              }`}
                              title={org.status === 'ACTIVE' ? 'Suspend Company Access' : 'Activate Company Access'}
                            >
                              {org.status === 'ACTIVE' || org.status === 'TRIALING' ? 'Suspend' : 'Activate'}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setEditingPlanOrg(org);
                              setCustomPlanName(org.planName);
                              setCustomMrr(org.mrr);
                              setCustomBillingCycle(org.billingCycle);
                              setCustomExpiryDate(org.subscriptionExpiresAt?.slice(0, 10) || '');
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold text-orange-600 hover:bg-orange-50 border border-orange-200 rounded-lg transition-colors cursor-pointer"
                            title="Set Custom Pricing or Plan"
                          >
                            Plan
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteCompany(org)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                            title="Delete Company Permanently"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CENTERED MODAL POPUP: Full Company Details, Users, Units & Governance */}
      {selectedOrgForInspection && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-2xl max-h-[90vh] bg-white border border-slate-200 rounded-2xl p-6 overflow-y-auto space-y-5 shadow-2xl">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-500 to-orange-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                  {selectedOrgForInspection.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">{selectedOrgForInspection.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">{selectedOrgForInspection.industry}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrgForInspection(null)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Quick Status Pill & Expiry */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-orange-50 border border-emerald-200 flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider block">Subscription Status</span>
                <span className="text-sm font-bold text-emerald-700 flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  {selectedOrgForInspection.status}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider block">Plan Expiration</span>
                <span className="text-xs font-mono font-bold text-orange-600">
                  {selectedOrgForInspection.subscriptionExpiresAt
                    ? new Date(selectedOrgForInspection.subscriptionExpiresAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Auto-Renewing Monthly'}
                </span>
              </div>
            </div>

            {/* Plan & Pricing Overview */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                <Tag size={13} className="text-emerald-600" /> Plan & Billing Terms
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                  <span className="text-slate-500 block text-[11px]">Tier</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedOrgForInspection.planName}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                  <span className="text-slate-500 block text-[11px]">MRR Rate</span>
                  <span className="font-mono font-bold text-emerald-700 text-sm">
                    ₹{selectedOrgForInspection.mrr.toLocaleString('en-IN')} /mo
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                  <span className="text-slate-500 block text-[11px]">Billing Cycle</span>
                  <span className="font-bold text-slate-800 capitalize">{selectedOrgForInspection.billingCycle}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                  <span className="text-slate-500 block text-[11px]">Company ID</span>
                  <span className="font-mono text-[11px] text-slate-500 truncate block">{selectedOrgForInspection.id}</span>
                </div>
              </div>
            </div>

            {/* Admin Contact Details */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                <Users size={13} className="text-orange-500" /> Account Owner & Administrator
              </h4>
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Contact Name:</span>
                  <span className="font-bold text-slate-900">{selectedOrgForInspection.ownerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Login Email:</span>
                  <span className="font-mono text-emerald-700">{selectedOrgForInspection.ownerEmail}</span>
                </div>
                {selectedOrgForInspection.ownerPhone && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Phone:</span>
                    <span className="text-slate-700">{selectedOrgForInspection.ownerPhone}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Member Since:</span>
                  <span className="text-slate-600">
                    {new Date(selectedOrgForInspection.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                Founder Governance Controls
              </h4>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingPlanOrg(selectedOrgForInspection);
                    setCustomPlanName(selectedOrgForInspection.planName);
                    setCustomMrr(selectedOrgForInspection.mrr);
                    setCustomBillingCycle(selectedOrgForInspection.billingCycle);
                    setCustomExpiryDate(selectedOrgForInspection.subscriptionExpiresAt?.slice(0, 10) || '');
                  }}
                  className="p-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-xs font-bold transition-all text-center cursor-pointer"
                >
                  Edit Plan & Price
                </button>

                <button
                  type="button"
                  onClick={() => handleExpireSubscription(selectedOrgForInspection)}
                  className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all text-center cursor-pointer"
                >
                  Expire Subscription
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(selectedOrgForInspection)}
                  className="p-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold transition-all text-center cursor-pointer"
                >
                  {selectedOrgForInspection.status === 'ACTIVE' ? 'Suspend Access' : 'Activate Access'}
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteCompany(selectedOrgForInspection)}
                  className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1"
                >
                  <Trash2 size={13} />
                  <span>Delete Company</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const newPass = prompt(`Enter new login password for "${selectedOrgForInspection.ownerEmail}" (min 6 chars):`);
                    if (!newPass) return;
                    const res = await resetCompanyAdminPassword(selectedOrgForInspection.id, newPass);
                    if (res.success) {
                      setToastMessage(`🔑 Password updated for "${selectedOrgForInspection.ownerEmail}"!`);
                    } else {
                      alert(res.error || 'Failed to update password');
                    }
                    setTimeout(() => setToastMessage(null), 4000);
                  }}
                  className="col-span-2 p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <KeyRound size={13} className="text-orange-500" />
                  <span>Set / Reset Client Login Password</span>
                </button>
              </div>

              <button
                type="button"
                onClick={async () => {
                  const expiry = selectedOrgForInspection.subscriptionExpiresAt || new Date(Date.now() + 5 * 86400000).toISOString();
                  const daysLeft = Math.ceil((new Date(expiry).getTime() - Date.now()) / 86400000);
                  const log = await sendRenewalReminderEmail({
                    to: selectedOrgForInspection.ownerEmail,
                    companyName: selectedOrgForInspection.name,
                    ownerName: selectedOrgForInspection.ownerName,
                    planName: selectedOrgForInspection.planName,
                    mrr: selectedOrgForInspection.mrr,
                    renewalDate: expiry,
                    daysRemaining: daysLeft,
                  });
                  setToastMessage(
                    log.status === 'SENT_VIA_EDGE'
                      ? `📧 Renewal Reminder sent from info@namanmishra.in to ${selectedOrgForInspection.ownerEmail}!`
                      : `📧 Renewal Reminder queued from info@namanmishra.in for ${selectedOrgForInspection.ownerEmail} (Deploy send-saas-email Edge Function for live SMTP/Resend delivery).`
                  );
                  setTimeout(() => setToastMessage(null), 5000);
                }}
                className="w-full py-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 font-bold text-xs transition-all text-center cursor-pointer"
              >
                Send Renewal Reminder Email (info@namanmishra.in)
              </button>

              <button
                type="button"
                onClick={() => {
                  const amountStr = prompt(`Enter WhatsApp Credits to add for "${selectedOrgForInspection.name}":`, '5000');
                  const addCredits = Number(amountStr);
                  if (!addCredits || addCredits <= 0) return;
                  const key = `nm_whatsapp_wallet_credits_${selectedOrgForInspection.id}`;
                  const current = Number(localStorage.getItem(key) || '0');
                  localStorage.setItem(key, String(current + addCredits));
                  setToastMessage(`✅ Added ${addCredits.toLocaleString('en-IN')} WhatsApp Credits to "${selectedOrgForInspection.name}" (New Balance: ${(current + addCredits).toLocaleString('en-IN')})!`);
                  setTimeout(() => setToastMessage(null), 4000);
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-xs transition-all text-center cursor-pointer"
              >
                + Add / Recharge WhatsApp Credits
              </button>

              <button
                type="button"
                onClick={() => {
                  localStorage.setItem('sbh_selected_business_id', 'all');
                  localStorage.setItem('nm_active_desk_org_id', selectedOrgForInspection.id);
                  localStorage.setItem(
                    'nm_active_desk_org_meta',
                    JSON.stringify({
                      id: selectedOrgForInspection.id,
                      name: selectedOrgForInspection.name,
                      ownerName: selectedOrgForInspection.ownerName,
                      ownerEmail: selectedOrgForInspection.ownerEmail,
                    })
                  );
                  window.dispatchEvent(new Event('nm-desk-org-changed'));
                  navigate('/dashboard');
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 text-white font-bold text-xs transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <ExternalLink size={14} />
                <span>Open Command Desk as this Client</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD CLIENT COMPANY DIRECTLY */}
      {isNewCompanyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-emerald-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <Plus size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Add Client Company</h3>
                  <p className="text-xs text-slate-500">Instantly provision isolated company workspace</p>
                </div>
              </div>
              <button onClick={() => setIsNewCompanyModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCompany} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={newCompanyName}
                    onChange={(e) => setNewCompanyName(e.target.value)}
                    placeholder="e.g. Apex Hospital Group"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Industry</label>
                  <select
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-emerald-500"
                  >
                    <option value="Healthcare & Hospital Chain">Healthcare & Hospital Chain</option>
                    <option value="Pathology & Diagnostic Centre">Pathology & Diagnostic Centre</option>
                    <option value="Dental Clinic & Cosmetic">Dental Clinic & Cosmetic</option>
                    <option value="Digital Marketing Agency">Digital Marketing Agency</option>
                    <option value="Retail & Enterprise Brand">Retail & Enterprise Brand</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Owner / Administrator Name</label>
                  <input
                    type="text"
                    value={newOwnerName}
                    onChange={(e) => setNewOwnerName(e.target.value)}
                    placeholder="Dr. Rajesh Kumar"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Owner Email</label>
                  <input
                    type="email"
                    value={newOwnerEmail}
                    onChange={(e) => setNewOwnerEmail(e.target.value)}
                    placeholder="rajesh@hospital.com"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-emerald-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newOwnerPhone}
                    onChange={(e) => setNewOwnerPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Initial Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-emerald-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Subscription Plan</label>
                  <select
                    value={newPlanId}
                    onChange={(e) => setNewPlanId(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-emerald-500"
                  >
                    {DEFAULT_SAAS_PLANS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (₹{p.priceMonthly}/mo)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Billing Cycle</label>
                  <select
                    value={newBillingCycle}
                    onChange={(e) => setNewBillingCycle(e.target.value as 'MONTHLY' | 'YEARLY')}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-emerald-500"
                  >
                    <option value="MONTHLY">Monthly Billing</option>
                    <option value="YEARLY">Annual (Yearly) Billing</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Provision as 14-Day Free Trial</span>
                  <span className="text-[11px] text-slate-500">Account will start in TRIALING status</span>
                </div>
                <input
                  type="checkbox"
                  checked={newIsTrial}
                  onChange={(e) => setNewIsTrial(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewCompanyModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 text-white font-bold shadow-md shadow-emerald-600/20"
                >
                  Provision Company Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT PLAN, MRR & EXPIRATION DATE */}
      {editingPlanOrg && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-orange-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Tag size={18} className="text-orange-500" />
                <h3 className="font-bold text-slate-900 text-sm">Edit Plan & Pricing: {editingPlanOrg.name}</h3>
              </div>
              <button onClick={() => setEditingPlanOrg(null)} className="text-slate-400 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCustomPlan} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Custom Plan Name</label>
                <input
                  type="text"
                  value={customPlanName}
                  onChange={(e) => setCustomPlanName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-orange-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Monthly Fee (₹ MRR)</label>
                  <input
                    type="number"
                    value={customMrr}
                    onChange={(e) => setCustomMrr(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-emerald-700 font-mono font-bold focus:border-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Billing Cycle</label>
                  <select
                    value={customBillingCycle}
                    onChange={(e) => setCustomBillingCycle(e.target.value as 'MONTHLY' | 'YEARLY')}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-orange-500"
                  >
                    <option value="MONTHLY">Monthly</option>
                    <option value="YEARLY">Yearly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Plan Expiration / Renewal Date</label>
                <input
                  type="date"
                  value={customExpiryDate}
                  onChange={(e) => setCustomExpiryDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-orange-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingPlanOrg(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-emerald-600 hover:from-orange-400 hover:to-emerald-500 text-white font-bold"
                >
                  Save Plan & Expiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: SETUP MASTER PASSWORD */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-emerald-200 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <KeyRound size={18} className="text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Super Admin Master Password</h3>
              </div>
              <button onClick={() => setIsPasswordModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>

            {passwordError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold">
                {passwordError}
              </div>
            )}

            <form onSubmit={handleSaveMasterPassword} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">New Password (Min 6 chars)</label>
                <input
                  type="password"
                  value={masterPassword}
                  onChange={(e) => setMasterPassword(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:border-emerald-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-orange-500 hover:from-emerald-500 hover:to-orange-400 text-white font-bold"
                >
                  Update Master Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
        </>
      )}
    </FounderLayout>
  );
};
