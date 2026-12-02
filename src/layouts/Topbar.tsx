import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Building,
  ChevronDown,
  Search,
  Bell,
  LogOut,
  Settings,
  Plus,
  Sparkles,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { useBusiness } from '@/hooks/useBusiness';
import { getActiveDeskOrgMeta } from '@/services/saas/superAdminService';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';

interface TopbarProps {
  onOpenSidebar: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenSidebar }) => {
  const {
    businesses,
    selectedBusinessId,
    selectedBusiness,
    setSelectedBusinessId,
    isAllBusinesses,
  } = useBusiness();

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isBusinessOpen, setIsBusinessOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const businessRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (businessRef.current && !businessRef.current.contains(event.target as Node)) {
        setIsBusinessOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const notifications = [
    { id: 1, title: 'Workspace Ready', desc: 'Your company channels and automations are synced.', time: 'Just now' },
  ];

  const activeDeskOrgMeta = getActiveDeskOrgMeta(user?.isSuperAdmin);
  const displayName = activeDeskOrgMeta?.name || user?.fullName || 'Naman Mishra';
  const displayEmail = activeDeskOrgMeta?.ownerEmail || user?.email || 'naman@nminfotech.com';

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 md:px-8 backdrop-blur-md">
      {/* Left: Mobile Toggle & Quick Search Box (Matching Reference Image) */}
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <button
          onClick={onOpenSidebar}
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search Pill Input matching Reference UI */}
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Quick search posts, campaigns, units..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-800 text-xs placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-400 transition-all shadow-2xs"
          />
        </div>
      </div>

      {/* Right Actions & Profile (Matching Reference Image) */}
      <div className="flex items-center gap-3">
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
              className="ml-1 text-[10px] font-bold text-rose-600 hover:text-rose-700 underline cursor-pointer shrink-0"
            >
              Exit to Admin
            </button>
          </div>
        )}

        {/* Workspace / Operating Unit Dropdown */}
        <div className="relative" ref={businessRef}>
          <button
            onClick={() => setIsBusinessOpen(!isBusinessOpen)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-white hover:border-slate-300 transition-all shadow-2xs"
          >
            <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="font-extrabold text-slate-900 truncate max-w-[140px]">
              {businesses.length === 0
                ? 'No Business Units'
                : isAllBusinesses
                ? 'All Business Units'
                : selectedBusiness?.name}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {isBusinessOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50 animate-fadeIn">
              <div className="px-3 py-2 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Active Workspace / Unit</span>
                <span className="text-[9px] font-bold text-blue-600">ISOLATED RLS</span>
              </div>

              <div className="py-1 space-y-0.5">
                <button
                  onClick={() => {
                    setSelectedBusinessId('all');
                    setIsBusinessOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-left ${
                    isAllBusinesses
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>All Business Units (Consolidated)</span>
                  </div>
                </button>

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
                          ? 'bg-slate-900 text-white shadow-xs'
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

        {/* Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-900">Notifications</span>
                <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">Live Feed</span>
              </div>
              <div className="divide-y divide-slate-100">
                {notifications.map((n) => (
                  <div key={n.id} className="py-2.5 text-left">
                    <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                      <span>{n.title}</span>
                      <span className="text-[10px] text-slate-400 font-normal">{n.time}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{n.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Settings Button */}
        <Link
          to="/settings"
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors hidden sm:block"
          title="Platform Settings"
        >
          <Settings className="w-4 h-4" />
        </Link>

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
              <div className="text-[10px] text-slate-400 leading-none truncate max-w-[140px]">
                {displayEmail}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50">
              <div className="p-3 border-b border-slate-100">
                <div className="text-xs font-black text-slate-900 truncate">{displayName}</div>
                <div className="text-[11px] text-slate-500 font-mono truncate">{displayEmail}</div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 capitalize">
                    {user?.role?.replace('_', ' ') || 'Founder'}
                  </span>
                  {user?.isSuperAdmin && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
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

        {/* Primary Header Action (+ Quick Post) */}
        <Link
          to="/publishing"
          className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Create Post</span>
        </Link>
      </div>
    </header>
  );
};
