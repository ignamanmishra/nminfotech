import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useNavigationLoading } from '@/contexts/NavigationLoadingContext';
import {
  LayoutDashboard,
  Megaphone,
  PenTool,
  Calendar,
  Share2,
  TrendingUp,
  MessageSquare,
  Inbox,
  Star,
  Tent,
  Layers,
  Newspaper,
  CheckSquare,
  ShieldCheck,
  BarChart3,
  FileText,
  Bot,
  Building2,
  Users,
  Workflow,
  Settings,
  X,
  Lock,
  Zap,
  Facebook,
  Instagram,
  Youtube,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAuth } from '@/hooks/useAuth';
import { PermissionKey } from '@/types/auth';
import { getActiveDeskOrgMeta } from '@/services/saas/superAdminService';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeColor?: string;
  permission?: PermissionKey;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAVIGATION_SECTIONS: NavSection[] = [
  {
    title: 'Core Engine',
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, permission: 'dashboard.view' },
      { name: 'Accounts & Units', href: '/businesses', icon: Building2, permission: 'businesses.view' },
    ],
  },
  {
    title: 'Accounts & Channels',
    items: [
      { name: 'Facebook Pages', href: '/accounts/facebook', icon: Facebook, permission: 'social.view' },
      { name: 'Instagram Business', href: '/accounts/instagram', icon: Instagram, permission: 'social.view' },
      { name: 'YouTube Channels', href: '/accounts/youtube', icon: Youtube, permission: 'social.view' },
      { name: 'Google My Business', href: '/accounts/gmb', icon: Star, permission: 'reviews.view' },
      { name: 'Meta Ads & Spend', href: '/meta-ads', icon: TrendingUp, permission: 'ads.view' },
    ],
  },
  {
    title: 'Omnichannel & Publishing',
    items: [
      { name: 'Social Hub', href: '/social', icon: Share2, badge: 'Live', permission: 'social.view' },
      { name: 'Content Studio', href: '/publishing', icon: PenTool, permission: 'social.create' },
      { name: 'Content Calendar', href: '/calendar', icon: Calendar, permission: 'social.view' },
      { name: 'Campaigns', href: '/campaigns', icon: Megaphone, permission: 'campaigns.view' },
    ],
  },
  {
    title: 'Ads & Customer Growth',
    items: [
      { name: 'Google Reviews', href: '/reviews', icon: Star, permission: 'reviews.view' },
      { name: 'WhatsApp Automation', href: '/whatsapp', icon: MessageSquare, permission: 'whatsapp.view' },
      { name: 'Unified Inbox', href: '/inbox', icon: Inbox, permission: 'inbox.view' },
    ],
  },
  {
    title: 'Offline & Operations',
    items: [
      { name: 'Camps & Events', href: '/camps', icon: Tent, permission: 'camps.view' },
      { name: 'Hoardings & Outdoor', href: '/hoardings', icon: Layers, permission: 'hoardings.view' },
      { name: 'Newspaper Ads', href: '/newspaper-ads', icon: Newspaper, permission: 'newspaper.view' },
      { name: 'Tasks & Delegation', href: '/tasks', icon: CheckSquare, permission: 'tasks.view' },
      { name: 'Approvals Center', href: '/approvals', icon: ShieldCheck, permission: 'approvals.view' },
    ],
  },
  {
    title: 'Intelligence & Management',
    items: [
      { name: 'Claude AI Studio', href: '/ai-assistant', icon: Bot, badge: 'PRO', permission: 'ai.query' },
      { name: 'Analytics & ROI', href: '/analytics', icon: BarChart3, permission: 'analytics.view' },
      { name: 'Reports & Export', href: '/reports', icon: FileText, permission: 'reports.view' },
      { name: 'Team & Seats', href: '/users', icon: Users, permission: 'users.manage' },
      { name: 'Automation Engine', href: '/automation', icon: Workflow, permission: 'automation.manage' },
      { name: 'Settings & API', href: '/settings', icon: Settings, permission: 'settings.manage' },
    ],
  },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { hasPermission, user } = useAuth();
  const [isUpgradeDismissed, setIsUpgradeDismissed] = useState(false);
  const { startNavigation } = useNavigationLoading();

  const handleMenuClick = (href: string) => {
    startNavigation(href);
    if (window.innerWidth < 1024) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Modern Minimalist Sidebar matching Reference UI */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-68 flex-col bg-white border-r border-slate-200/70 transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 select-none shadow-xs',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Modern Brand Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100 bg-white">
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <img
              src="/nm-logo.jpg"
              alt="NM Infotech"
              className="w-9 h-9 rounded-xl object-contain bg-white p-0.5 border border-slate-200 shadow-xs group-hover:scale-105 transition-transform"
            />
            <div>
              <span className="font-extrabold text-base tracking-tight text-slate-900 block leading-tight">
                NM INFOTECH
              </span>
              <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider block">
                Automation Cloud
              </span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
          {NAVIGATION_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-1">
              <h3 className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                {section.title}
              </h3>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isPermitted = !item.permission || hasPermission(item.permission);

                  if (!isPermitted) {
                    return (
                      <div
                        key={item.href}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 opacity-50 cursor-not-allowed"
                        title={`Restricted for ${user?.role}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 text-slate-400" />
                          <span>{item.name}</span>
                        </div>
                        <Lock className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    );
                  }

                  return (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      onClick={() => handleMenuClick(item.href)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150 relative group',
                          isActive
                            ? 'bg-gradient-to-r from-emerald-50 to-orange-50/70 text-emerald-900 shadow-2xs font-extrabold border border-emerald-200/70'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {/* Left active fluid green-orange pill indicator */}
                          {isActive && (
                            <div className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-gradient-to-b from-emerald-500 to-orange-500" />
                          )}

                          <div className="flex items-center gap-2.5 truncate">
                            <Icon
                              className={cn(
                                'w-4 h-4 shrink-0 transition-colors',
                                isActive ? 'text-emerald-600' : 'text-slate-400 group-hover:text-emerald-600'
                              )}
                            />
                            <span className="truncate">{item.name}</span>
                          </div>

                          {item.badge && (
                            <span className="text-[10px] font-black px-1.5 py-0.2 rounded-full bg-gradient-to-r from-emerald-600 to-orange-500 text-white shrink-0">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Card: Upgrade to Pro! (Matching Reference UI) */}
        {!isUpgradeDismissed && (
          <div className="p-3.5 mx-3.5 mb-2 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs relative">
            <button
              onClick={() => setIsUpgradeDismissed(true)}
              className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 p-0.5"
              title="Dismiss"
            >
              <X size={12} />
            </button>
            <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center mb-2 shadow-xs">
              <Zap size={14} className="fill-white" />
            </div>
            <h4 className="text-xs font-black text-slate-900 mb-0.5">Upgrade to Pro!</h4>
            <p className="text-[11px] text-slate-500 mb-2.5 leading-snug">
              Unlock Claude Pro AI, unlimited channels, and live Meta Ads sync.
            </p>
            <Link
              to="/pricing"
              onClick={() => handleMenuClick('/pricing')}
              className="block w-full py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-center text-xs font-bold transition-all shadow-xs"
            >
              Upgrade now
            </Link>
          </div>
        )}

        {/* Founder Admin Quick Pill if Super Admin */}
        {(user?.role === 'super_admin' || user?.isSuperAdmin) && (
          <div className="px-3.5 pb-2">
            <Link
              to="/admin"
              onClick={() => handleMenuClick('/admin')}
              className="flex items-center justify-between p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100/70 transition-colors text-xs font-bold"
            >
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>Super Admin Portal</span>
              </div>
              <span className="text-[9px] font-black px-1 rounded bg-amber-200 text-amber-900">FOUNDER</span>
            </Link>
          </div>
        )}

        {/* User Mini Profile / Collapse Indicator at Bottom */}
        {(() => {
          const activeDeskOrgMeta = getActiveDeskOrgMeta(user?.isSuperAdmin);
          const sidebarName = activeDeskOrgMeta?.name || user?.fullName || 'Naman Mishra';
          const sidebarSub = activeDeskOrgMeta
            ? activeDeskOrgMeta.ownerName || 'Company Workspace'
            : user?.title || user?.role || 'Founder';
          return (
            <div className="p-3 border-t border-slate-100 bg-white">
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50/70 border border-slate-100">
                <div className="flex items-center gap-2 truncate">
                  <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold uppercase shrink-0">
                    {sidebarName.charAt(0)}
                  </div>
                  <div className="truncate text-left">
                    <div className="text-xs font-bold text-slate-900 truncate leading-tight">
                      {sidebarName}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {sidebarSub}
                    </div>
                  </div>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" title="Active Session" />
              </div>
            </div>
          );
        })()}
      </aside>
    </>
  );
};
