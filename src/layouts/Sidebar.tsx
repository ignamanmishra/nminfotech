import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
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
  CreditCard,
  Building2,
  Users,
  Workflow,
  Settings,
  X,
  Plug,
  Globe,
  Bell,
  History,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Facebook,
  Instagram,
  Youtube,
  Briefcase,
  Mail,
  Image,
  Search,
  KeyRound,
  HelpCircle,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAuth } from '@/hooks/useAuth';
import { PermissionKey } from '@/types/auth';
import { getActiveDeskOrgMeta } from '@/services/saas/superAdminService';
import { RiavraLogo } from '@/components/ui/RiavraLogo';

interface NavSubItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  permission?: PermissionKey;
}

interface NavSubGroup {
  id: string;
  name: string;
  icon: React.ElementType;
  items: NavSubItem[];
}

interface NavGroup {
  id: string;
  name: string;
  icon: React.ElementType;
  iconBg: string;
  items: NavSubItem[];
  subGroups?: NavSubGroup[];
}

const CUSTOMER_NAV_GROUPS: NavGroup[] = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: LayoutDashboard,
    iconBg: 'bg-[#5B5BF6]',
    items: [
      { name: 'Overview', href: '/dashboard', icon: LayoutDashboard, permission: 'dashboard.view' },
      { name: 'Performance', href: '/analytics', icon: BarChart3, permission: 'analytics.view' },
    ],
  },
  {
    id: 'crm',
    name: 'CRM & Sales',
    icon: Users,
    iconBg: 'bg-[#168BFA]',
    items: [
      { name: 'Leads', href: '/leads', icon: Users, permission: 'dashboard.view' },
      { name: 'Contacts', href: '/contacts', icon: Users, permission: 'dashboard.view' },
      { name: 'Companies', href: '/crm/companies', icon: Building2, permission: 'dashboard.view' },
      { name: 'Pipeline', href: '/crm/pipeline', icon: Briefcase, permission: 'dashboard.view' },
      { name: 'Follow-ups', href: '/crm/follow-ups', icon: Calendar, permission: 'dashboard.view' },
      { name: 'WhatsApp', href: '/whatsapp', icon: MessageSquare, permission: 'whatsapp.view' },
    ],
  },
  {
    id: 'marketing',
    name: 'Marketing',
    icon: Megaphone,
    iconBg: 'bg-[#F59E0B]',
    items: [
      { name: 'Campaigns', href: '/campaigns', icon: Megaphone, permission: 'campaigns.view' },
      { name: 'Ads Management', href: '/meta-ads', icon: TrendingUp, permission: 'ads.view' },
      { name: 'Email Marketing', href: '/marketing/email', icon: Mail, permission: 'campaigns.view' },
      { name: 'Camps & Events', href: '/camps', icon: Tent, permission: 'camps.view' },
      { name: 'Hoardings', href: '/hoardings', icon: Layers, permission: 'hoardings.view' },
      { name: 'Newspaper Ads', href: '/newspaper-ads', icon: Newspaper, permission: 'newspaper.view' },
    ],
  },
  {
    id: 'social',
    name: 'Social Media',
    icon: Share2,
    iconBg: 'bg-[#E83EBC]',
    items: [
      { name: 'All Platforms Overview', href: '/social', icon: Share2, badge: 'Live', permission: 'social.view' },
      { name: 'Approval Studio & Queue', href: '/publishing/studio', icon: PenTool, badge: 'New', permission: 'social.create' },
      { name: 'Content Studio & Queue', href: '/publishing', icon: PenTool, permission: 'social.create' },
      { name: 'Marketing Calendar', href: '/calendar', icon: Calendar, permission: 'social.view' },
      { name: 'Unified Inbox', href: '/inbox', icon: Inbox, permission: 'inbox.view' },
      { name: 'AI Comment Inbox', href: '/social/comments', icon: MessageSquare, permission: 'social.view' },
      { name: 'Media Library', href: '/media-library', icon: Image, permission: 'social.view' },
    ],
    subGroups: [
      {
        id: 'social-facebook',
        name: 'Facebook',
        icon: Facebook,
        items: [
          { name: 'Facebook Dashboard', href: '/social/facebook/dashboard', icon: Facebook, permission: 'social.view' },
          { name: 'Facebook Status', href: '/social/facebook/status', icon: Facebook, permission: 'social.view' },
          { name: 'Facebook Pages', href: '/accounts/facebook', icon: Facebook, permission: 'social.view' },
          { name: 'Facebook Posts', href: '/social/facebook/posts', icon: Facebook, permission: 'social.view' },
          { name: 'Facebook Reels', href: '/social/facebook/reels', icon: Facebook, permission: 'social.view' },
          { name: 'Facebook Comments', href: '/social/facebook/comments', icon: Facebook, permission: 'social.view' },
          { name: 'Facebook Calendar', href: '/social/facebook/calendar', icon: Facebook, permission: 'social.view' },
          { name: 'Facebook Analytics', href: '/social/facebook/analytics', icon: Facebook, permission: 'social.view' },
        ],
      },
      {
        id: 'social-instagram',
        name: 'Instagram',
        icon: Instagram,
        items: [
          { name: 'Instagram Dashboard', href: '/social/instagram/dashboard', icon: Instagram, permission: 'social.view' },
          { name: 'Instagram Status', href: '/social/instagram/status', icon: Instagram, permission: 'social.view' },
          { name: 'Instagram Accounts', href: '/accounts/instagram', icon: Instagram, permission: 'social.view' },
          { name: 'Instagram Posts', href: '/social/instagram/posts', icon: Instagram, permission: 'social.view' },
          { name: 'Instagram Reels', href: '/social/instagram/reels', icon: Instagram, permission: 'social.view' },
          { name: 'Instagram Comments', href: '/social/instagram/comments', icon: Instagram, permission: 'social.view' },
          { name: 'Instagram Calendar', href: '/social/instagram/calendar', icon: Instagram, permission: 'social.view' },
          { name: 'Instagram Analytics', href: '/social/instagram/analytics', icon: Instagram, permission: 'social.view' },
        ],
      },
      {
        id: 'social-youtube',
        name: 'YouTube',
        icon: Youtube,
        items: [
          { name: 'YouTube Dashboard', href: '/social/youtube/dashboard', icon: Youtube, permission: 'social.view' },
          { name: 'YouTube Status', href: '/social/youtube/status', icon: Youtube, permission: 'social.view' },
          { name: 'YouTube Channels', href: '/accounts/youtube', icon: Youtube, permission: 'social.view' },
          { name: 'YouTube Videos', href: '/social/youtube/videos', icon: Youtube, permission: 'social.view' },
          { name: 'YouTube Shorts', href: '/social/youtube/shorts', icon: Youtube, permission: 'social.view' },
          { name: 'YouTube Comments', href: '/social/youtube/comments', icon: Youtube, permission: 'social.view' },
          { name: 'YouTube Calendar', href: '/social/youtube/calendar', icon: Youtube, permission: 'social.view' },
          { name: 'YouTube Analytics', href: '/social/youtube/analytics', icon: Youtube, permission: 'social.view' },
        ],
      },
    ],
  },
  {
    id: 'ai',
    name: 'AI Studio',
    icon: Bot,
    iconBg: 'bg-[#12BDEB]',
    items: [
      { name: 'AI Studio & Generator', href: '/ai-assistant', icon: Bot, badge: 'PRO', permission: 'ai.query' },
      { name: 'SEO Assistant', href: '/ai/seo', icon: Search, permission: 'ai.query' },
      { name: 'Prompt Library', href: '/ai/prompts', icon: FileText, permission: 'ai.query' },
    ],
  },
  {
    id: 'automation',
    name: 'Automation Cloud',
    icon: Workflow,
    iconBg: 'bg-[#13B981]',
    items: [
      { name: 'Workflow Dashboard', href: '/automation', icon: Workflow, permission: 'automation.manage' },
      { name: 'Workflow Builder', href: '/automation/builder/new', icon: Workflow, permission: 'automation.manage' },
    ],
  },
  {
    id: 'director-approvals',
    name: 'Director Approval & Campaigns',
    icon: ShieldCheck,
    iconBg: 'bg-rose-500',
    items: [
      { name: 'Plan & Pending Calendar', href: '/calendar', icon: Calendar, badge: 'New', permission: 'approvals.view' },
      { name: 'Director Dashboard', href: '/director-approvals/dashboard', icon: LayoutDashboard, permission: 'approvals.view' },
      { name: 'Director Approval Panel', href: '/approvals/director', icon: ShieldCheck, badge: 'New', permission: 'approvals.view' },
      { name: 'Approval Inbox', href: '/director-approvals/inbox', icon: Inbox, badge: 'Hub', permission: 'approvals.view' },
      { name: 'Pending Approvals', href: '/director-approvals/pending', icon: CheckSquare, permission: 'approvals.view' },
      { name: 'Approved Campaigns', href: '/director-approvals/approved', icon: ShieldCheck, permission: 'approvals.view' },
      { name: 'Rejected Campaigns', href: '/director-approvals/rejected', icon: X, permission: 'approvals.view' },
      { name: 'Scheduled Campaigns', href: '/director-approvals/scheduled', icon: Calendar, permission: 'approvals.view' },
      { name: 'Publishing Calendar', href: '/director-approvals/calendar', icon: Calendar, permission: 'approvals.view' },
      { name: 'Outdoor Advertising', href: '/director-approvals/outdoor', icon: Layers, permission: 'hoardings.view' },
      { name: 'Newspaper Advertising', href: '/director-approvals/newspaper', icon: Newspaper, permission: 'newspaper.view' },
      { name: 'WhatsApp Broadcast', href: '/director-approvals/whatsapp', icon: MessageSquare, permission: 'whatsapp.view' },
      { name: 'Execution Tracking', href: '/director-approvals/execution', icon: TrendingUp, permission: 'approvals.view' },
      { name: 'Renewal Management', href: '/director-approvals/renewals', icon: History, permission: 'hoardings.view' },
      { name: 'Reminder & Escalation Center', href: '/director-approvals/escalations', icon: Bell, permission: 'approvals.view' },
      { name: 'Reports & Analytics', href: '/director-approvals/reports', icon: BarChart3, permission: 'reports.view' },
      { name: 'Approval Settings', href: '/director-approvals/settings', icon: Settings, permission: 'settings.manage' },
    ],
  },
  {
    id: 'projects',
    name: 'Projects & Tasks',
    icon: CheckSquare,
    iconBg: 'bg-indigo-500',
    items: [
      { name: 'Tasks', href: '/tasks', icon: CheckSquare, permission: 'tasks.view' },
      { name: 'Approvals', href: '/approvals', icon: ShieldCheck, permission: 'approvals.view' },
    ],
  },
  {
    id: 'team',
    name: 'Team & Access',
    icon: ShieldCheck,
    iconBg: 'bg-violet-500',
    items: [
      { name: 'Team Members', href: '/users', icon: Users, permission: 'users.manage' },
      { name: 'Business Units', href: '/businesses', icon: Building2, permission: 'businesses.view' },
      { name: 'Notifications', href: '/notifications', icon: Bell, permission: 'dashboard.view' },
      { name: 'Audit Logs', href: '/audit-logs', icon: History, permission: 'settings.manage' },
    ],
  },
  {
    id: 'reports',
    name: 'Reports & Analytics',
    icon: FileText,
    iconBg: 'bg-sky-500',
    items: [
      { name: 'Reports & Export', href: '/reports', icon: FileText, permission: 'reports.view' },
    ],
  },
  {
    id: 'google',
    name: 'Google',
    icon: Globe,
    iconBg: 'bg-blue-500',
    items: [
      { name: 'Search Console', href: '/search-console', icon: Search, permission: 'analytics.view' },
      { name: 'Google Analytics', href: '/ga4', icon: BarChart3, permission: 'analytics.view' },
    ],
    subGroups: [
      {
        id: 'google-business',
        name: 'Google Business',
        icon: Star,
        items: [
          { name: 'Manage Accounts', href: '/accounts/gmb', icon: Star, permission: 'reviews.view' },
          { name: 'Reviews', href: '/reviews', icon: MessageSquare, permission: 'reviews.view' },
        ],
      },
    ],
  },
  {
    id: 'integrations',
    name: 'Integrations',
    icon: Plug,
    iconBg: 'bg-teal-500',
    items: [
      { name: 'Integration Center', href: '/integrations', icon: Plug, permission: 'settings.manage' },
      { name: 'LinkedIn', href: '/linkedin', icon: Share2, permission: 'social.view' },
      { name: 'API Keys', href: '/developer/api-keys', icon: KeyRound, permission: 'settings.manage' },
    ],
  },
  {
    id: 'billing',
    name: 'Billing & Subscription',
    icon: CreditCard,
    iconBg: 'bg-amber-500',
    items: [
      { name: 'Current Plan', href: '/subscription', icon: CreditCard, permission: 'settings.manage' },
      { name: 'Invoices', href: '/billing', icon: FileText, permission: 'settings.manage' },
      { name: 'Usage & Credits', href: '/billing/usage', icon: BarChart3, permission: 'settings.manage' },
    ],
  },
  {
    id: 'settings',
    name: 'Settings',
    icon: Settings,
    iconBg: 'bg-slate-600',
    items: [
      { name: 'Organization & API', href: '/settings', icon: Settings, permission: 'settings.manage' },
      { name: 'Support & Help', href: '/support', icon: HelpCircle, permission: 'dashboard.view' },
    ],
  },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { hasPermission, user } = useAuth();
  const { startNavigation } = useNavigationLoading();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const visibleGroups = CUSTOMER_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.permission || hasPermission(item.permission)),
    subGroups: group.subGroups
      ?.map((sg) => ({
        ...sg,
        items: sg.items.filter((item) => !item.permission || hasPermission(item.permission)),
      }))
      .filter((sg) => sg.items.length > 0),
  })).filter((group) => group.items.length > 0 || (group.subGroups && group.subGroups.length > 0));

  const activeGroupId =
    visibleGroups.find(
      (g) =>
        g.items.some((i) => location.pathname.startsWith(i.href)) ||
        g.subGroups?.some((sg) => sg.items.some((i) => location.pathname.startsWith(i.href)))
    )?.id || 'dashboard';

  const activeSubGroupId =
    visibleGroups
      .flatMap((g) => g.subGroups || [])
      .find((sg) => sg.items.some((i) => location.pathname.startsWith(i.href)))?.id || '';

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    dashboard: true,
    crm: true,
    marketing: true,
    social: true,
    [activeGroupId]: true,
    ...(activeSubGroupId ? { [activeSubGroupId]: true } : {}),
  });

  useEffect(() => {
    setOpenGroups((prev) => ({
      ...prev,
      [activeGroupId]: true,
      ...(activeSubGroupId ? { [activeSubGroupId]: true } : {}),
    }));
  }, [activeGroupId, activeSubGroupId]);

  const toggleGroup = (id: string) => {
    if (collapsed) {
      setCollapsed(false);
      setOpenGroups((prev) => ({ ...prev, [id]: true }));
      return;
    }
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleMenuClick = (href: string) => {
    startNavigation(href);
    if (window.innerWidth < 1024) onClose();
  };

  const activeDeskOrgMeta = getActiveDeskOrgMeta(user?.isSuperAdmin);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#070B1C]/55 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-[#0B1026] via-[#181B4B] to-[#7C3AED] text-white transition-all duration-200 ease-in-out lg:static lg:translate-x-0 select-none shadow-xl',
          collapsed ? 'w-[76px]' : 'w-[256px]',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header */}
        <div className="flex h-[68px] items-center justify-between px-4 border-b border-white/10">
          <Link to="/dashboard" className="min-w-0 flex items-center">
            <RiavraLogo
              variant="light"
              collapsed={collapsed}
              subtitle={activeDeskOrgMeta?.name || 'Automation Cloud'}
            />
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 items-center justify-center text-white/80 hover:text-white cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="lg:hidden w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <nav className="riavra-menu-scroll flex-1 overflow-y-auto px-3 py-4 space-y-1.5" aria-label="Customer Navigation">
          {visibleGroups.map((group) => {
            const GroupIcon = group.icon;
            const isExpanded = Boolean(openGroups[group.id]);
            const hasActiveChild = group.items.some((i) => location.pathname === i.href);

            return (
              <div key={group.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  title={collapsed ? group.name : undefined}
                  className={cn(
                    'w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer',
                    hasActiveChild
                      ? 'bg-white/15 text-white'
                      : 'text-purple-100/85 hover:bg-white/10 hover:text-white',
                    collapsed && 'justify-center px-0'
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        'w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 shadow-xs',
                        group.iconBg
                      )}
                    >
                      <GroupIcon className="w-4 h-4" />
                    </span>
                    {!collapsed && <span className="truncate">{group.name}</span>}
                  </span>
                  {!collapsed && (
                    <ChevronDown
                      className={cn(
                        'w-3.5 h-3.5 text-purple-200/75 transition-transform shrink-0',
                        isExpanded && 'rotate-180'
                      )}
                    />
                  )}
                </button>

                {!collapsed && isExpanded && (
                  <div className="pl-4 space-y-0.5">
                    {group.items.map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <NavLink
                          key={item.href}
                          to={item.href}
                          onClick={() => handleMenuClick(item.href)}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] font-medium transition-all',
                              isActive
                                ? 'bg-white text-[#0B1026] font-bold shadow-md'
                                : 'text-purple-100/80 hover:bg-white/10 hover:text-white'
                            )
                          }
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <ItemIcon className="w-3.5 h-3.5 shrink-0 opacity-85" />
                            <span className="truncate">{item.name}</span>
                          </span>
                          {item.badge && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#12BDEB]/20 text-[#12BDEB]">
                              {item.badge}
                            </span>
                          )}
                        </NavLink>
                      );
                    })}
                    {group.subGroups?.map((sg) => {
                      const SubGroupIcon = sg.icon;
                      const isSubExpanded = Boolean(openGroups[sg.id]);
                      const hasActiveSubChild = sg.items.some((i) => location.pathname === i.href);
                      return (
                        <div key={sg.id} className="pt-1 space-y-0.5">
                          <button
                            type="button"
                            onClick={() => setOpenGroups((prev) => ({ ...prev, [sg.id]: !prev[sg.id] }))}
                            className={cn(
                              'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer',
                              hasActiveSubChild
                                ? 'bg-white/15 text-white'
                                : 'text-purple-100/85 hover:bg-white/10 hover:text-white'
                            )}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <SubGroupIcon className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{sg.name}</span>
                            </span>
                            <ChevronDown
                              className={cn(
                                'w-3.5 h-3.5 text-purple-200/75 transition-transform shrink-0',
                                isSubExpanded && 'rotate-180'
                              )}
                            />
                          </button>

                          {isSubExpanded && (
                            <div className="pl-3 space-y-0.5">
                              {sg.items.map((subItem) => {
                                const SubItemIcon = subItem.icon;
                                return (
                                  <NavLink
                                    key={subItem.href}
                                    to={subItem.href}
                                    onClick={() => handleMenuClick(subItem.href)}
                                    className={({ isActive }) =>
                                      cn(
                                        'flex items-center gap-2 px-3 py-1.5 rounded-xl text-[12px] font-medium transition-all',
                                        isActive
                                          ? 'bg-white text-[#0B1026] font-bold shadow-md'
                                          : 'text-purple-100/80 hover:bg-white/10 hover:text-white'
                                      )
                                    }
                                  >
                                    <SubItemIcon className="w-3.5 h-3.5 shrink-0 opacity-85" />
                                    <span className="truncate">{subItem.name}</span>
                                  </NavLink>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom Founder Link (strictly for verified Super Admin) */}
        {user?.isSuperAdmin && !collapsed && (
          <div className="p-3 border-t border-white/10">
            <Link
              to="/admin"
              className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[13px] font-semibold text-white transition-colors"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#12BDEB]" />
                Founder Console
              </span>
              <ChevronRight className="w-4 h-4 opacity-75" />
            </Link>
          </div>
        )}
      </aside>
    </>
  );
};
