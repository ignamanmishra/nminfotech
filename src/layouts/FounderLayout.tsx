import React, { useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  Bot,
  Plug,
  Cpu,
  LifeBuoy,
  ShieldCheck,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flag,
  KeyRound,
  Activity,
  Inbox,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { RiavraLogo } from '@/components/ui/RiavraLogo';

export type FounderSectionId =
  | 'overview'
  | 'organizations'
  | 'leads'
  | 'users'
  | 'billing'
  | 'ai-control'
  | 'integrations'
  | 'operations'
  | 'support'
  | 'security'
  | 'analytics'
  | 'config'
  | 'system';

interface FounderSubItem {
  id: FounderSectionId;
  label: string;
}

interface FounderNavGroup {
  id: FounderSectionId;
  label: string;
  icon: React.ElementType;
  iconBg: string;
  subItems: FounderSubItem[];
}

const FOUNDER_NAV_GROUPS: FounderNavGroup[] = [
  {
    id: 'overview',
    label: 'Platform Overview',
    icon: LayoutDashboard,
    iconBg: 'bg-[#6D4AFF]',
    subItems: [
      { id: 'overview', label: 'Founder Dashboard' },
      { id: 'analytics', label: 'Live Platform Metrics' },
    ],
  },
  {
    id: 'organizations',
    label: 'Organizations',
    icon: Building2,
    iconBg: 'bg-[#168BFA]',
    subItems: [
      { id: 'organizations', label: 'All Organizations & Approvals' },
    ],
  },
  {
    id: 'leads',
    label: 'Website Leads',
    icon: Inbox,
    iconBg: 'bg-[#E83EBC]',
    subItems: [{ id: 'leads', label: 'Enquiries & Sign-ups' }],
  },
  {
    id: 'users',
    label: 'Users & Access',
    icon: Users,
    iconBg: 'bg-[#06B6D4]',
    subItems: [
      { id: 'users', label: 'All Users & Admins' },
    ],
  },
  {
    id: 'billing',
    label: 'Subscriptions & Billing',
    icon: CreditCard,
    iconBg: 'bg-[#10B981]',
    subItems: [
      { id: 'billing', label: 'Plans, Payments & Coupons' },
    ],
  },
  {
    id: 'ai-control',
    label: 'AI Control Center',
    icon: Bot,
    iconBg: 'bg-[#8B5CF6]',
    subItems: [
      { id: 'ai-control', label: 'Providers, Credits & Limits' },
    ],
  },
  {
    id: 'integrations',
    label: 'Integrations & Providers',
    icon: Plug,
    iconBg: 'bg-[#F59E0B]',
    subItems: [
      { id: 'integrations', label: 'OAuth & Webhook Health' },
    ],
  },
  {
    id: 'operations',
    label: 'Platform Operations',
    icon: Cpu,
    iconBg: 'bg-indigo-500',
    subItems: [
      { id: 'operations', label: 'Background Jobs & Queues' },
    ],
  },
  {
    id: 'support',
    label: 'Support Center',
    icon: LifeBuoy,
    iconBg: 'bg-pink-500',
    subItems: [
      { id: 'support', label: 'Support Tickets & Escalations' },
    ],
  },
  {
    id: 'security',
    label: 'Security & Audit',
    icon: ShieldCheck,
    iconBg: 'bg-rose-500',
    subItems: [
      { id: 'security', label: 'Audit Logs & Security' },
    ],
  },
  {
    id: 'analytics',
    label: 'Analytics & Reports',
    icon: BarChart3,
    iconBg: 'bg-sky-500',
    subItems: [
      { id: 'analytics', label: 'MRR, ARR & Tenant Growth' },
    ],
  },
  {
    id: 'config',
    label: 'Platform Configuration',
    icon: Flag,
    iconBg: 'bg-amber-500',
    subItems: [
      { id: 'config', label: 'Feature Flags & Announcements' },
    ],
  },
  {
    id: 'system',
    label: 'Founder & System',
    icon: Settings,
    iconBg: 'bg-slate-600',
    subItems: [
      { id: 'system', label: 'MFA Policy & System Status' },
    ],
  },
];

interface FounderLayoutProps {
  activeSection: FounderSectionId;
  onSelectSection: (id: FounderSectionId) => void;
  adminEmail?: string;
  onLogout: () => void;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

export const FounderLayout: React.FC<FounderLayoutProps> = ({
  activeSection,
  onSelectSection,
  adminEmail,
  onLogout,
  headerActions,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    overview: true,
    organizations: true,
  });

  const activeItem =
    FOUNDER_NAV_GROUPS.find((i) => i.id === activeSection) || FOUNDER_NAV_GROUPS[0];

  const handleGroupClick = (group: FounderNavGroup) => {
    onSelectSection(group.id);
    if (collapsed) {
      setCollapsed(false);
      setExpandedGroups((prev) => ({ ...prev, [group.id]: true }));
    } else {
      setExpandedGroups((prev) => ({ ...prev, [group.id]: !prev[group.id] }));
    }
    setMobileOpen(false);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F5F3FF] text-[#0F172A] font-sans">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#070B1C]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Dark Navy/Purple Founder Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-[#070B1C] via-[#220E59] to-[#161B40] text-white transition-all duration-200 lg:static lg:translate-x-0 select-none shadow-2xl',
          collapsed ? 'w-[76px]' : 'w-[256px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-[68px] items-center justify-between px-4 border-b border-white/10">
          <RiavraLogo variant="light" collapsed={collapsed} subtitle="Founder Console" />
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 items-center justify-center text-white/80 cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="riavra-menu-scroll flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Founder Navigation">
          {FOUNDER_NAV_GROUPS.map((group) => {
            const Icon = group.icon;
            const active = group.id === activeSection;
            const isExpanded = Boolean(expandedGroups[group.id]) || active;
            return (
              <div key={group.id} className="space-y-0.5">
                <button
                  type="button"
                  title={collapsed ? group.label : undefined}
                  onClick={() => handleGroupClick(group)}
                  className={cn(
                    'w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-semibold transition-all cursor-pointer',
                    active
                      ? 'bg-[#6D4AFF] text-white shadow-md shadow-[#6D4AFF]/30'
                      : 'text-purple-100/80 hover:bg-white/10 hover:text-white',
                    collapsed && 'justify-center px-0'
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        'w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0',
                        active ? 'bg-white/20' : group.iconBg
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    {!collapsed && <span className="truncate">{group.label}</span>}
                  </span>
                  {!collapsed && (
                    <ChevronDown
                      className={cn(
                        'w-3.5 h-3.5 opacity-70 transition-transform shrink-0',
                        isExpanded && 'rotate-180'
                      )}
                    />
                  )}
                </button>

                {!collapsed && isExpanded && (
                  <div className="pl-10 pr-2 space-y-0.5">
                    {group.subItems.map((sub) => (
                      <button
                        key={`${group.id}-${sub.label}`}
                        type="button"
                        onClick={() => {
                          onSelectSection(sub.id);
                          setMobileOpen(false);
                        }}
                        className={cn(
                          'w-full text-left px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer',
                          sub.id === activeSection
                            ? 'text-white bg-white/10 font-semibold'
                            : 'text-purple-200/75 hover:text-white hover:bg-white/5'
                        )}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          {!collapsed && adminEmail && (
            <div className="px-3 py-2 rounded-xl bg-white/5 text-[12px] text-purple-200 truncate">
              <div className="font-bold text-white flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#06B6D4]" /> Platform Admin
              </div>
              <div className="truncate opacity-80 mt-0.5">{adminEmail}</div>
            </div>
          )}
          <button
            type="button"
            onClick={onLogout}
            className={cn(
              'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 text-[13px] font-semibold transition-colors cursor-pointer',
              collapsed && 'justify-center px-0'
            )}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div aria-hidden="true" className="h-1.5 shrink-0 bg-gradient-to-r from-[#5B5BF6] via-fuchsia-500 to-orange-400" />
        <header className="h-[68px] shrink-0 bg-gradient-to-r from-indigo-50 via-white to-pink-50 border-b border-[#E6E8F0] px-4 md:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open founder menu"
              className="lg:hidden p-2 rounded-xl text-[#5B647A] hover:bg-[#EEF0FF] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[12px] font-bold uppercase tracking-wider text-[#6D4AFF]">
                  <Activity className="w-3.5 h-3.5" /> Founder Control Center
                </span>
              </div>
              <h1 className="text-[18px] sm:text-[22px] font-bold bg-gradient-to-r from-[#5B5BF6] via-fuchsia-600 to-orange-500 bg-clip-text text-transparent truncate">
                {activeItem.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">{headerActions}</div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-5 lg:p-7">
          <div className="max-w-[1600px] mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
