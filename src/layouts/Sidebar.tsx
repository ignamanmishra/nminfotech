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
  Activity,
  X,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { Badge } from '@/components/ui/Badge';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeVariant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'demo';
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAVIGATION_SECTIONS: NavSection[] = [
  {
    title: 'Overview',
    items: [
      { name: 'Director Dashboard', href: '/', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Marketing',
    items: [
      { name: 'Campaigns', href: '/campaigns', icon: Megaphone },
      { name: 'Content Studio', href: '/publishing', icon: PenTool },
      { name: 'Publishing Calendar', href: '/calendar', icon: Calendar },
      { name: 'Social Accounts', href: '/social', icon: Share2 },
      { name: 'Meta Ads', href: '/meta-ads', icon: TrendingUp },
      { name: 'WhatsApp Campaigns', href: '/whatsapp', icon: MessageSquare },
    ],
  },
  {
    title: 'Engagement',
    items: [
      { name: 'Unified Inbox', href: '/inbox', icon: Inbox, badge: 'Demo', badgeVariant: 'demo' },
      { name: 'Google Reviews', href: '/reviews', icon: Star },
    ],
  },
  {
    title: 'Offline Marketing',
    items: [
      { name: 'Camps & Events', href: '/camps', icon: Tent },
      { name: 'Hoardings', href: '/hoardings', icon: Layers },
      { name: 'Newspaper Ads', href: '/newspaper-ads', icon: Newspaper },
    ],
  },
  {
    title: 'Operations',
    items: [
      { name: 'Tasks & Delegation', href: '/tasks', icon: CheckSquare, badge: '3 Overdue', badgeVariant: 'danger' },
      { name: 'Approvals', href: '/approvals', icon: ShieldCheck, badge: '2 Pending', badgeVariant: 'warning' },
      { name: 'Notifications', href: '/notifications', icon: Bell },
    ],
  },
  {
    title: 'Insights',
    items: [
      { name: 'Analytics', href: '/analytics', icon: BarChart3 },
      { name: 'Reports', href: '/reports', icon: FileText },
      { name: 'AI Assistant', href: '/ai-assistant', icon: Bot, badge: 'Guardrailed', badgeVariant: 'info' },
    ],
  },
  {
    title: 'Administration',
    items: [
      { name: 'Businesses', href: '/businesses', icon: Building2 },
      { name: 'Users & Roles', href: '/users', icon: Users },
      { name: 'Integrations', href: '/integrations', icon: Cpu },
      { name: 'Automation', href: '/automation', icon: Workflow },
      { name: 'Settings', href: '/settings', icon: Settings },
      { name: 'Audit Logs', href: '/audit-logs', icon: History },
    ],
  },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-950 border-r border-slate-800/80 transition-transform duration-200 ease-in-out lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-slate-800/80 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-linear-to-br from-cyan-500 to-blue-600 shadow-md shadow-cyan-500/20 text-white font-bold tracking-wider text-sm">
              SBH
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight text-white block">
                Command Center
              </span>
              <span className="text-[10px] text-cyan-400 font-mono tracking-wider block uppercase">
                Marketing Intelligence
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {NAVIGATION_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-1">
              <h3 className="px-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                {section.title}
              </h3>
              <div className="space-y-0.5 mt-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      onClick={() => {
                        if (window.innerWidth < 1024) onClose();
                      }}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors group',
                          isActive
                            ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                            : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                        )
                      }
                    >
                      <div className="flex items-center gap-3 truncate">
                        <Icon className="w-4 h-4 shrink-0 transition-colors group-hover:text-slate-200" />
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

        {/* Footer / System Status Pill */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] font-medium text-slate-300">Phase 1 Foundation</span>
            </div>
            <Activity className="w-3.5 h-3.5 text-slate-500" />
          </div>
        </div>
      </aside>
    </>
  );
};
