import React from 'react';
import { NavLink } from 'react-router-dom';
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
  Bell,
  BarChart3,
  FileText,
  Bot,
  Building2,
  Users,
  Cpu,
  Workflow,
  Settings,
  History,
  X,
  Lock,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { PermissionKey } from '@/types/auth';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeVariant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'teal' | 'demo';
  permission?: PermissionKey;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAVIGATION_SECTIONS: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { name: 'Director Dashboard', href: '/', icon: LayoutDashboard, permission: 'dashboard.view' },
    ],
  },
  {
    title: 'Marketing',
    items: [
      { name: 'Campaigns', href: '/campaigns', icon: Megaphone, permission: 'campaigns.view' },
      { name: 'Content Studio', href: '/publishing', icon: PenTool, permission: 'social.create' },
      { name: 'Publishing Calendar', href: '/calendar', icon: Calendar, permission: 'social.view' },
      { name: 'Social Accounts', href: '/social', icon: Share2, permission: 'social.view' },
      { name: 'Meta Ads', href: '/meta-ads', icon: TrendingUp, permission: 'ads.view' },
      { name: 'WhatsApp Campaigns', href: '/whatsapp', icon: MessageSquare, permission: 'whatsapp.view' },
    ],
  },
  {
    title: 'Engagement',
    items: [
      { name: 'Unified Inbox', href: '/inbox', icon: Inbox, badge: 'Demo', badgeVariant: 'demo', permission: 'inbox.view' },
      { name: 'Google Reviews', href: '/reviews', icon: Star, permission: 'reviews.view' },
    ],
  },
  {
    title: 'Offline Marketing',
    items: [
      { name: 'Camps & Events', href: '/camps', icon: Tent, permission: 'camps.view' },
      { name: 'Hoardings', href: '/hoardings', icon: Layers, permission: 'hoardings.view' },
      { name: 'Newspaper Ads', href: '/newspaper-ads', icon: Newspaper, permission: 'newspaper.view' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { name: 'Tasks & Delegation', href: '/tasks', icon: CheckSquare, badge: '3 Overdue', badgeVariant: 'danger', permission: 'tasks.view' },
      { name: 'Approvals', href: '/approvals', icon: ShieldCheck, badge: '2 Pending', badgeVariant: 'warning', permission: 'approvals.view' },
      { name: 'Notifications', href: '/notifications', icon: Bell },
    ],
  },
  {
    title: 'Insights',
    items: [
      { name: 'Analytics', href: '/analytics', icon: BarChart3, permission: 'analytics.view' },
      { name: 'Reports', href: '/reports', icon: FileText, permission: 'reports.view' },
      { name: 'AI Assistant', href: '/ai-assistant', icon: Bot, badge: 'Guardrailed', badgeVariant: 'teal', permission: 'ai.query' },
    ],
  },
  {
    title: 'Administration',
    items: [
      { name: 'Businesses', href: '/businesses', icon: Building2, permission: 'businesses.view' },
      { name: 'Users & Roles', href: '/users', icon: Users, permission: 'users.manage' },
      { name: 'Integrations', href: '/integrations', icon: Cpu },
      { name: 'Automation', href: '/automation', icon: Workflow, permission: 'automation.manage' },
      { name: 'Settings', href: '/settings', icon: Settings, permission: 'settings.manage' },
      { name: 'Audit Logs', href: '/audit-logs', icon: History, permission: 'audit.view' },
    ],
  },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { hasPermission, user } = useAuth();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white border-r border-[#f0f1f8] transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 shadow-sm',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-[#f0f1f8] bg-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7065f0] text-white font-black text-sm tracking-wider shadow-sm shadow-[#7065f0]/30">
              SBH
            </div>
            <div>
              <span className="font-black text-sm tracking-tight text-slate-900 block leading-tight">
                Command Center
              </span>
              <span className="text-[9px] text-[#7065f0] font-black uppercase tracking-wider block">
                SBH Group Of Hospitals
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
          {NAVIGATION_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-1">
              <h3 className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
                {section.title}
              </h3>
              <div className="space-y-1 mt-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isPermitted = !item.permission || hasPermission(item.permission);

                  if (!isPermitted) {
                    return (
                      <div
                        key={item.href}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 opacity-60 cursor-not-allowed"
                        title={`Restricted for ${user?.role}`}
                      >
                        <div className="flex items-center gap-3">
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
                      onClick={() => {
                        if (window.innerWidth < 1024) onClose();
                      }}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all group',
                          isActive
                            ? 'bg-[#eff0fe] text-[#7065f0] shadow-xs'
                            : 'text-slate-600 hover:bg-[#f4f5fa] hover:text-[#7065f0]'
                        )
                      }
                    >
                      <div className="flex items-center gap-3 truncate">
                        <Icon className="w-4 h-4 shrink-0 transition-colors group-hover:text-[#7065f0]" />
                        <span className="truncate">{item.name}</span>
                      </div>
                      {item.badge && (
                        <Badge
                          variant={item.badgeVariant || 'default'}
                          size="sm"
                          className="shrink-0"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Role Indicator */}
        <div className="p-3 border-t border-[#f0f1f8] bg-[#f8fafc]">
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#f0f1f8] shadow-xs">
            <div className="space-y-0.5">
              <span className="text-[9px] font-black uppercase tracking-widest text-[#7065f0] block">
                Active Role
              </span>
              <span className="text-xs font-black text-slate-900 block truncate">
                {user?.title || user?.role}
              </span>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </div>
      </aside>
    </>
  );
};
