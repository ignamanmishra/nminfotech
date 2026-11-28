import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Building,
  ChevronDown,
  Check,
  Calendar,
  Search,
  Bell,
  LogOut,
  UserCheck,
} from 'lucide-react';
import { useBusiness } from '@/hooks/useBusiness';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/Badge';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/utils/cn';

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
    canViewAllBusinesses,
  } = useBusiness();

  const { user, logout, switchUser, availableProfiles } = useAuth();
  const navigate = useNavigate();

  const [isBusinessOpen, setIsBusinessOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const businessRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (businessRef.current && !businessRef.current.contains(event.target as Node)) {
        setIsBusinessOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#f0f1f8] bg-white/95 px-4 md:px-6 backdrop-blur-md">
      {/* Left: Mobile Toggle & Business Selector */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Business Selector Dropdown */}
        <div className="relative" ref={businessRef}>
          <button
            onClick={() => setIsBusinessOpen(!isBusinessOpen)}
            className="flex items-center gap-2.5 rounded-xl border border-[#f0f1f8] bg-[#f8fafc] px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-[#7065f0]/40 hover:bg-[#eff0fe]/50 transition-all focus:outline-hidden shadow-xs"
          >
            <Building className="w-4 h-4 text-[#7065f0] shrink-0" />
            <div className="flex items-center gap-2">
              <span className="font-black text-slate-900">
                {isAllBusinesses ? 'All Businesses' : selectedBusiness?.name}
              </span>
              {selectedBusiness && (
                <span
                  className="w-2.5 h-2.5 rounded-full ring-2 ring-white shadow-xs"
                  style={{ backgroundColor: selectedBusiness.color }}
                />
              )}
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
          </button>

          {/* Business Dropdown Menu */}
          {isBusinessOpen && (
            <div className="absolute left-0 mt-2 w-80 rounded-2xl border border-[#f0f1f8] bg-white p-2 shadow-2xl z-50">
              <div className="px-3 py-2 border-b border-[#f0f1f8] text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center justify-between">
                <span>Select Operating Unit</span>
                {canViewAllBusinesses ? (
                  <Badge variant="primary" size="sm">Multi-Unit View</Badge>
                ) : (
                  <Badge variant="warning" size="sm">Unit Restricted</Badge>
                )}
              </div>

              <div className="py-1 space-y-1">
                {/* All Businesses option (Only available if permitted) */}
                {canViewAllBusinesses && (
                  <button
                    onClick={() => {
                      setSelectedBusinessId('all');
                      setIsBusinessOpen(false);
                    }}
                    className="flex w-full items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 hover:bg-[#eff0fe] transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#7065f0]" />
                      <span className="font-black text-slate-900">All Businesses (Aggregate)</span>
                    </div>
                    {isAllBusinesses && <Check className="w-4 h-4 text-[#7065f0]" />}
                  </button>
                )}

                {/* Individual Businesses */}
                {businesses.map((business) => {
                  const isSelected = selectedBusinessId === business.id;
                  return (
                    <button
                      key={business.id}
                      onClick={() => {
                        setSelectedBusinessId(business.id);
                        setIsBusinessOpen(false);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-[#eff0fe] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 text-left">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: business.color }}
                        />
                        <div>
                          <div className="font-bold text-slate-900">{business.name}</div>
                          <div className="text-[10px] text-slate-400">{business.description}</div>
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#7065f0] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Middle: Search Box */}
      <div className="hidden md:flex items-center flex-1 max-w-sm mx-6">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search campaigns, reviews, tasks, camps..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-[#f8fafc] border border-[#f0f1f8] text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-[#7065f0] focus:ring-2 focus:ring-[#7065f0]/15"
          />
        </div>
      </div>

      {/* Right: Date Filter, Notifications & User Switcher */}
      <div className="flex items-center gap-3">
        {/* Date Filter Indicator */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#f0f1f8] bg-[#f8fafc] text-xs font-bold text-slate-600">
          <Calendar className="w-3.5 h-3.5 text-[#7065f0]" />
          <span>Last 30 Days</span>
        </div>

        {/* Notification Bell */}
        <button
          className="relative p-2.5 rounded-xl border border-[#f0f1f8] bg-white text-slate-600 hover:text-[#7065f0] hover:bg-[#eff0fe]/50 transition-colors"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500" />
        </button>

        {/* User Profile & Role Switcher Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2.5 pl-2 py-1 rounded-xl hover:bg-slate-50 transition-colors focus:outline-hidden"
          >
            <div className="w-9 h-9 rounded-xl bg-[#7065f0] text-white flex items-center justify-center font-black text-xs shadow-xs">
              {user?.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2) || 'US'}
            </div>
            <div className="hidden xl:block text-left">
              <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <span>{user?.fullName}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </div>
              <div className="text-[10px] font-bold text-[#7065f0]">
                {user?.title || user?.role}
              </div>
            </div>
          </button>

          {/* Profile & Switcher Menu */}
          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#f0f1f8] bg-white p-2 shadow-2xl z-50">
              <div className="p-3 border-b border-[#f0f1f8] space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
                  Signed in as
                </span>
                <div className="font-black text-sm text-slate-900 leading-tight">
                  {user?.fullName}
                </div>
                <div className="text-xs text-slate-500">{user?.email}</div>
                <div className="pt-1 flex items-center gap-2">
                  <Badge variant="primary" size="sm">
                    {user?.role.toUpperCase()}
                  </Badge>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {user?.assignedBusinessIds.includes('all') ? 'Full Multi-Tenant' : 'Restricted Unit'}
                  </span>
                </div>
              </div>

              {/* Fast Switcher */}
              <div className="p-2 border-b border-[#f0f1f8]">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 py-1 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#7065f0]" />
                  <span>Switch Role / Test Identity</span>
                </div>
                <div className="space-y-1 mt-1 max-h-48 overflow-y-auto">
                  {availableProfiles.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        switchUser(p);
                        setIsProfileOpen(false);
                      }}
                      className={cn(
                        'w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-between',
                        p.id === user?.id
                          ? 'bg-[#eff0fe] text-[#7065f0]'
                          : 'text-slate-700 hover:bg-slate-50'
                      )}
                    >
                      <div className="truncate">
                        <div>{p.fullName}</div>
                        <div className="text-[9px] text-slate-400 font-normal">{p.title}</div>
                      </div>
                      {p.id === user?.id && <Check className="w-3.5 h-3.5 text-[#7065f0] shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Logout Button */}
              <div className="p-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out of Command Center
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
