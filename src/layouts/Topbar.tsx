import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Building,
  ChevronDown,
  Search,
  LogOut,
  Settings,
  Plus,
  ShieldCheck,
  Zap,
  HelpCircle,
  CornerDownLeft,
} from 'lucide-react';
import { useBusiness } from '@/hooks/useBusiness';
import { getActiveDeskOrgMeta } from '@/services/saas/superAdminService';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { LiveNotifications } from './LiveNotifications';

interface TopbarProps {
  onOpenSidebar: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenSidebar }) => {
  const {
    businesses,
    selectedBusinessId,
    selectedBusiness,
    setSelectedBusinessId,
  } = useBusiness();

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isBusinessOpen, setIsBusinessOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const businessRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeResult, setActiveResult] = useState(0);
  const createRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (businessRef.current && !businessRef.current.contains(event.target as Node)) {
        setIsBusinessOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (createRef.current && !createRef.current.contains(event.target as Node)) {
        setIsCreateOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const activeDeskOrgMeta = getActiveDeskOrgMeta(user?.isSuperAdmin);
  const displayName = activeDeskOrgMeta?.name || user?.fullName || 'Workspace User';
  const displayEmail = activeDeskOrgMeta?.ownerEmail || user?.email || '';

  const QUICK_NAV_ITEMS = [
    { label: 'Dashboard Overview', path: '/dashboard' },
    { label: 'CRM Leads', path: '/leads' },
    { label: 'CRM Pipeline', path: '/crm/pipeline' },
    { label: 'CRM Companies', path: '/crm/companies' },
    { label: 'Follow-ups', path: '/crm/follow-ups' },
    { label: 'Email Marketing', path: '/marketing/email' },
    { label: 'Integration Center', path: '/integrations' },
    { label: 'Automation Cloud', path: '/automation' },
    { label: 'Social Hub', path: '/social' },
    { label: 'Media Library', path: '/media-library' },
    { label: 'Meta Ads & Spend', path: '/meta-ads' },
    { label: 'Google Business Profile', path: '/accounts/gmb' },
    { label: 'Google Reviews', path: '/reviews' },
    { label: 'Content Studio', path: '/publishing' },
    { label: 'AI Studio', path: '/ai-assistant' },
    { label: 'SEO Assistant', path: '/ai/seo' },
    { label: 'Prompt Library', path: '/ai/prompts' },
    { label: 'Campaigns', path: '/campaigns' },
    { label: 'Tasks & Delegation', path: '/tasks' },
    { label: 'Settings & API', path: '/settings' },
  ];

  const CREATE_ACTIONS = [
    { label: 'New Social Post', path: '/publishing' },
    { label: 'New Campaign', path: '/campaigns' },
    { label: 'New CRM Lead', path: '/leads' },
    { label: 'New Task', path: '/tasks' },
    { label: 'New Workflow', path: '/automation/builder/new' },
  ];

  const query = searchQuery.trim();
  const searchResults = [
    ...QUICK_NAV_ITEMS.filter((item) => !query || item.label.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 6),
    ...(query ? [{ label: `Search reviews for “${query}”`, path: `/reviews?q=${encodeURIComponent(query)}` }] : []),
  ];

  const openResult = (path?: string) => {
    if (!path) return;
    navigate(path);
    setSearchQuery('');
    setIsSearchOpen(false);
    searchRef.current?.blur();
  };

  const onSearchKey = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActiveResult((i) => (i + step + searchResults.length) % searchResults.length);
    }
    if (event.key === 'Escape') searchRef.current?.blur();
  };

  return (
    <header className="sticky top-0 z-40 flex h-[68px] w-full items-center justify-between gap-3 border-b border-[#E6E8F0] bg-white px-4 md:px-6">
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onOpenSidebar}
          className="p-2 rounded-xl text-[#5B647A] hover:bg-[#EEF0FF] hover:text-[#0F172A] lg:hidden cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            openResult(searchResults[activeResult]?.path);
          }}
          className="relative w-full"
        >
          <div className="flex items-center h-11 rounded-2xl border-2 border-[#E6E8F0] bg-[#F6F7FB] pl-3.5 pr-1 focus-within:border-[#5B5BF6] focus-within:bg-white focus-within:shadow-md transition-all">
            <Search className="w-[18px] h-[18px] text-[#5B5BF6] shrink-0" />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveResult(0);
              }}
              onFocus={() => setIsSearchOpen(true)}
              onBlur={() => setIsSearchOpen(false)}
              onKeyDown={onSearchKey}
              placeholder="Search pages or reviews"
              aria-label="Search"
              className="flex-1 min-w-0 bg-transparent px-3 text-sm text-[#0F172A] placeholder:text-[#5B647A]/70 focus:outline-none"
            />
            <kbd className="hidden xl:inline mr-2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
              Ctrl K
            </kbd>
            <button type="submit" className="h-8 px-3.5 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-xs font-bold cursor-pointer">
              Search
            </button>
          </div>

          {isSearchOpen && searchResults.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-slate-200 bg-white shadow-xl z-50 p-2">
              <div className="px-3 pt-1 pb-2 text-[11px] font-bold text-slate-400">{query ? 'Results' : 'Jump to'}</div>
              {searchResults.map((result, index) => (
                <button
                  key={result.path}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActiveResult(index)}
                  onClick={() => openResult(result.path)}
                  className={`w-full flex items-center justify-between gap-3 text-left px-3 py-2.5 rounded-xl text-[13px] font-semibold cursor-pointer ${
                    index === activeResult ? 'bg-[#EEF0FF] text-[#4A47E0]' : 'text-slate-700'
                  }`}
                >
                  <span className="truncate">{result.label}</span>
                  {index === activeResult && <CornerDownLeft className="w-3.5 h-3.5 shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </form>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {/* Active Client Desk Banner for Super Admin */}
        {activeDeskOrgMeta && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="font-bold text-amber-800 text-[11px] truncate max-w-[180px]">
              {activeDeskOrgMeta.name}
            </span>
            <button
              onClick={() => {
                localStorage.removeItem('nm_active_desk_org_id');
                localStorage.removeItem('nm_active_desk_org_meta');
                window.location.href = '/admin';
              }}
              className="ml-1 text-[11px] font-bold text-rose-600 hover:text-rose-700 underline cursor-pointer shrink-0"
            >
              Exit to Admin
            </button>
          </div>
        )}

        {/* Workspace / Operating Unit Dropdown */}
        <div className="relative" ref={businessRef}>
          <button
            onClick={() => setIsBusinessOpen(!isBusinessOpen)}
            className="flex items-center gap-2 h-10 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-bold text-slate-700 hover:border-[#5B5BF6] transition-colors cursor-pointer"
          >
            <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="font-bold text-slate-900 truncate max-w-[140px]">
              {businesses.length === 0
                ? 'No Business Units'
                : selectedBusiness?.name || businesses[0]?.name}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {isBusinessOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50 animate-fadeIn">
              <div className="px-3 py-2 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Switch unit</span>
              </div>

              <div className="py-1 space-y-0.5">
                {businesses.map((biz) => {
                  const isSelected = selectedBusinessId === biz.id;
                  return (
                    <button
                      key={biz.id}
                      onClick={() => {
                        setSelectedBusinessId(biz.id);
                        setIsBusinessOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-left ${
                        isSelected
                          ? 'bg-[#5B5BF6] text-white shadow-xs'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: biz.color || '#3b82f6' }}
                        />
                        <span className="truncate">{biz.name}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <LiveNotifications />

        {/* Create Menu */}
        <div className="relative hidden sm:block" ref={createRef}>
          <button
            type="button"
            onClick={() => setIsCreateOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#5B5BF6] hover:bg-[#4A47E0] text-white text-[13px] font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create</span>
          </button>
          {isCreateOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#E6E8F0] bg-white p-1.5 shadow-xl z-50">
              {CREATE_ACTIONS.map((act) => (
                <button
                  key={act.path}
                  type="button"
                  onClick={() => {
                    navigate(act.path);
                    setIsCreateOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-[13px] font-medium text-[#0F172A] hover:bg-[#EEF0FF] hover:text-[#5B5BF6] transition-colors cursor-pointer"
                >
                  {act.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User Profile Pill matching Reference UI */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2 p-1 pl-2 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all focus:outline-none"
          >
            <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs">
              {displayName.charAt(0)}
            </div>
            <div className="text-left hidden md:block">
              <div className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[140px]">
                {displayName}
              </div>
              <div className="text-[11px] text-slate-400 leading-none truncate max-w-[140px]">
                {displayEmail}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50">
              <div className="p-3 border-b border-slate-100">
                <div className="text-xs font-bold text-slate-900 truncate">{displayName}</div>
                <div className="text-[11px] text-slate-500 font-mono truncate">{displayEmail}</div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 capitalize">
                    {user?.role?.replace('_', ' ') || 'Founder'}
                  </span>
                  {user?.isSuperAdmin && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      Super Admin
                    </span>
                  )}
                </div>
              </div>

              <div className="py-1 space-y-0.5 text-xs">
                {(user?.role === 'super_admin' || user?.isSuperAdmin) && (
                  <Link
                    to="/admin"
                    onClick={() => setIsProfileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl font-bold text-amber-800 hover:bg-amber-50 transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                    <span>Founder Control Portal</span>
                  </Link>
                )}
                <Link
                  to="/settings"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-400" />
                  <span>Settings</span>
                </Link>
                <Link
                  to="/support"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                  <span>Help & Support</span>
                </Link>
                <Link
                  to="/users"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-slate-400" />
                  <span>Manage Team Seats</span>
                </Link>
                <Link
                  to="/pricing"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                >
                  <Zap className="w-3.5 h-3.5 text-slate-400" />
                  <span>SaaS Plans & Quotas</span>
                </Link>
              </div>

              <div className="pt-1 border-t border-slate-100">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
