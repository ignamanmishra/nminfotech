import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Building,
  ChevronDown,
  Check,
  Calendar,
  Search,
  Bell,
  Shield,
} from 'lucide-react';
import { useBusiness } from '@/hooks/useBusiness';
import { Badge } from '@/components/ui/Badge';

interface TopbarProps {
  onOpenSidebar: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenSidebar }) => {
  const { businesses, selectedBusinessId, selectedBusiness, setSelectedBusinessId, isAllBusinesses } =
    useBusiness();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800/80 bg-slate-950/80 px-4 md:px-6 backdrop-blur-md">
      {/* Left: Mobile Toggle & Business Selector */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="p-2 rounded-lg text-slate-400 hover:bg-slate-900 hover:text-white lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Business Selector Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700 hover:bg-slate-850 transition-colors focus:outline-hidden"
          >
            <Building className="w-4 h-4 text-cyan-400 shrink-0" />
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white">
                {isAllBusinesses ? 'All Businesses' : selectedBusiness?.name}
              </span>
              {selectedBusiness && (
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: selectedBusiness.color }}
                />
              )}
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute left-0 mt-2 w-72 rounded-xl border border-slate-800 bg-slate-900 p-1.5 shadow-2xl z-50 backdrop-blur-xl">
              <div className="px-3 py-2 border-b border-slate-800/80 text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Select Operating Unit</span>
                <Badge variant="demo" size="sm">Demo Data</Badge>
              </div>

              <div className="py-1">
                {/* All Businesses option */}
                <button
                  onClick={() => {
                    setSelectedBusinessId('all');
                    setIsDropdownOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span className="font-semibold">All Businesses (Aggregate)</span>
                  </div>
                  {isAllBusinesses && <Check className="w-4 h-4 text-cyan-400" />}
                </button>

                {/* Individual Businesses */}
                {businesses.map((business) => {
                  const isSelected = selectedBusinessId === business.id;
                  return (
                    <button
                      key={business.id}
                      onClick={() => {
                        setSelectedBusinessId(business.id);
                        setIsDropdownOpen(false);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 text-left">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: business.color }}
                        />
                        <div>
                          <div className="font-medium text-slate-100">{business.name}</div>
                          <div className="text-[10px] text-slate-400">{business.code}</div>
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Middle: Search & Quick Info */}
      <div className="hidden md:flex items-center flex-1 max-w-xs mx-6">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search campaigns, tasks, reviews..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
          />
        </div>
      </div>

      {/* Right: Date Filter, Notifications & User Avatar */}
      <div className="flex items-center gap-3">
        {/* Date Filter Indicator */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/60 text-xs text-slate-300">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>Last 30 Days</span>
        </div>

        {/* Notification Bell */}
        <button
          className="relative p-2 rounded-lg text-slate-400 hover:bg-slate-900 hover:text-white transition-colors"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
        </button>

        {/* User Profile Pill */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full bg-linear-to-tr from-cyan-600 to-blue-600 flex items-center justify-center font-bold text-xs text-white shadow-xs">
            DR
          </div>
          <div className="hidden xl:block text-left">
            <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <span>Dr. SBH Director</span>
              <Shield className="w-3 h-3 text-cyan-400" />
            </div>
            <div className="text-[10px] text-slate-400">Executive Director</div>
          </div>
        </div>
      </div>
    </header>
  );
};
