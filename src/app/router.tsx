import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { DirectorDashboard } from '@/modules/dashboard/DirectorDashboard';
import { ModulePlaceholder } from '@/components/common/ModulePlaceholder';
import { Login } from '@/modules/auth/Login';
import { AuthGuard } from './guards/AuthGuard';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        index: true,
        element: <DirectorDashboard />,
      },
      // Marketing
      {
        path: 'campaigns',
        element: (
          <ModulePlaceholder
            title="Campaign Master"
            moduleName="Campaigns"
            description="Parent entity management for multi-channel digital, outdoor, and healthcare campaigns."
            targetPhase="Phase 5"
          />
        ),
      },
      {
        path: 'publishing',
        element: (
          <ModulePlaceholder
            title="Content Studio & Publishing"
            moduleName="Publishing"
            description="Create once, generate platform variants for Instagram, Facebook, YouTube, LinkedIn, X, and Threads with approval workflows."
            targetPhase="Phase 6"
          />
        ),
      },
      {
        path: 'calendar',
        element: (
          <ModulePlaceholder
            title="Publishing Calendar"
            moduleName="Calendar"
            description="Unified view of scheduled social posts, campaigns, newspaper ads, and outdoor hoardings."
            targetPhase="Phase 5"
          />
        ),
      },
      {
        path: 'social',
        element: (
          <ModulePlaceholder
            title="Social Accounts"
            moduleName="Social"
            description="Manage business mapping, connection health, token references, and sync statuses."
            targetPhase="Phase 6"
          />
        ),
      },
      {
        path: 'meta-ads',
        element: (
          <ModulePlaceholder
            title="Meta Ads Intelligence"
            moduleName="Meta Ads"
            description="Read-only ad spend, CTR, CPL, impressions, and authorized budget-change approvals."
            targetPhase="Phase 8"
          />
        ),
      },
      {
        path: 'whatsapp',
        element: (
          <ModulePlaceholder
            title="WhatsApp Campaigns"
            moduleName="WhatsApp"
            description="Verified BSP template management, consent validation, and campaign progress."
            targetPhase="Phase 9"
          />
        ),
      },
      // Engagement
      {
        path: 'inbox',
        element: (
          <ModulePlaceholder
            title="Unified Social Inbox"
            moduleName="Inbox"
            description="Multi-platform message aggregation, sentiment tagging, intent classification, and AI reply drafts."
            targetPhase="Phase 7"
          />
        ),
      },
      {
        path: 'reviews',
        element: (
          <ModulePlaceholder
            title="Google Business Reviews"
            moduleName="Reviews"
            description="Multi-profile Google reputation tracking, sentiment classification, and response approval."
            targetPhase="Phase 7"
          />
        ),
      },
      // Offline Marketing
      {
        path: 'camps',
        element: (
          <ModulePlaceholder
            title="Camps & Events"
            moduleName="Camps"
            description="Medical camp coordination, doctor team assignment, aggregate attendance, and verified photo proof."
            targetPhase="Phase 10"
          />
        ),
      },
      {
        path: 'hoardings',
        element: (
          <ModulePlaceholder
            title="Hoardings & Outdoor Media"
            moduleName="Hoardings"
            description="Outdoor media location management, installation photo proof, vendor contracts, and expiry timers."
            targetPhase="Phase 10"
          />
        ),
      },
      {
        path: 'newspaper-ads',
        element: (
          <ModulePlaceholder
            title="Newspaper Ads"
            moduleName="Newspaper Ads"
            description="Print edition insertions, publication reminders, and clipping proof validation."
            targetPhase="Phase 10"
          />
        ),
      },
      // Operations
      {
        path: 'tasks',
        element: (
          <ModulePlaceholder
            title="Task Management & Delegation"
            moduleName="Tasks"
            description="Accountability engine with strict SLA deadlines, reminder triggers, proof requirements, and Director escalations."
            targetPhase="Phase 4"
          />
        ),
      },
      {
        path: 'approvals',
        element: (
          <ModulePlaceholder
            title="Approval Center"
            moduleName="Approvals"
            description="Multi-tier sign-off for campaigns, budgets, social creatives, and sensitive replies."
            targetPhase="Phase 4"
          />
        ),
      },
      {
        path: 'notifications',
        element: (
          <ModulePlaceholder
            title="Notification Center"
            moduleName="Notifications"
            description="In-app and email alert preferences, overdue warnings, and API status alerts."
            targetPhase="Phase 13"
          />
        ),
      },
      // Insights
      {
        path: 'analytics',
        element: (
          <ModulePlaceholder
            title="Analytics Intelligence"
            moduleName="Analytics"
            description="Cross-business, cross-channel performance analytics, CPL trends, and conversion attribution."
            targetPhase="Phase 11"
          />
        ),
      },
      {
        path: 'reports',
        element: (
          <ModulePlaceholder
            title="Reporting & Exports"
            moduleName="Reports"
            description="Executive PDF/CSV report generation with business filters and freshness timestamps."
            targetPhase="Phase 11"
          />
        ),
      },
      {
        path: 'ai-assistant',
        element: (
          <ModulePlaceholder
            title="AI Marketing Assistant"
            moduleName="AI Assistant"
            description="Guardrailed, context-aware marketing intelligence with strict patient privacy boundaries."
            targetPhase="Phase 12"
          />
        ),
      },
      // Administration
      {
        path: 'businesses',
        element: (
          <ModulePlaceholder
            title="Business Units Master"
            moduleName="Businesses"
            description="Manage SBH hospital units, clinics, branches, branding colors, and metadata."
            targetPhase="Phase 3"
          />
        ),
      },
      {
        path: 'users',
        element: (
          <ModulePlaceholder
            title="Users & Access Control"
            moduleName="Users"
            description="Role assignments, user business access permissions, and session audits."
            targetPhase="Phase 2"
          />
        ),
      },
      {
        path: 'integrations',
        element: (
          <ModulePlaceholder
            title="Integration Health & Adapters"
            moduleName="Integrations"
            description="Monitor Meta, Google, WhatsApp, and email provider health and rate limits."
            targetPhase="Phase 8"
          />
        ),
      },
      {
        path: 'automation',
        element: (
          <ModulePlaceholder
            title="Automation & Job Rules"
            moduleName="Automation"
            description="Configurable reminder intervals, escalation policies, and daily brief schedules."
            targetPhase="Phase 13"
          />
        ),
      },
      {
        path: 'settings',
        element: (
          <ModulePlaceholder
            title="System Settings"
            moduleName="Settings"
            description="Global organizational settings, branding, retention policies, and feature flags."
            targetPhase="Phase 14"
          />
        ),
      },
      {
        path: 'audit-logs',
        element: (
          <ModulePlaceholder
            title="Audit Logs"
            moduleName="Audit Logs"
            description="Immutable record of sensitive actions, budget changes, public postings, and escalations."
            targetPhase="Phase 2"
          />
        ),
      },
      // Fallback
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
