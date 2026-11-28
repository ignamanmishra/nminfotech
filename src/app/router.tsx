import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { DirectorDashboard } from '@/modules/dashboard/DirectorDashboard';
import { CampaignsModule } from '@/modules/campaigns/CampaignsModule';
import { ContentStudio } from '@/modules/publishing/ContentStudio';
import { TasksModule } from '@/modules/tasks/TasksModule';
import { UnifiedInbox } from '@/modules/inbox/UnifiedInbox';
import { GoogleReviews } from '@/modules/reviews/GoogleReviews';
import { CampsModule } from '@/modules/camps/CampsModule';
import { HoardingsModule } from '@/modules/hoardings/HoardingsModule';
import { NewspaperAdsModule } from '@/modules/newspaper-ads/NewspaperAdsModule';
import { ApprovalCenter } from '@/modules/approvals/ApprovalCenter';
import { AiAssistantModule } from '@/modules/ai-assistant/AiAssistantModule';
import { BusinessesModule } from '@/modules/businesses/BusinessesModule';
import { UsersModule } from '@/modules/users/UsersModule';
import { AuditLogsModule } from '@/modules/audit-logs/AuditLogsModule';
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
        element: <CampaignsModule />,
      },
      {
        path: 'publishing',
        element: <ContentStudio />,
      },
      {
        path: 'calendar',
        element: (
          <ModulePlaceholder
            title="Publishing & Activations Calendar"
            moduleName="Calendar"
            description="Unified view of scheduled social posts, campaigns, print insertions, and medical camps."
            targetPhase="Phase 5"
          />
        ),
      },
      {
        path: 'social',
        element: (
          <ModulePlaceholder
            title="Social Accounts Manager"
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
        element: <UnifiedInbox />,
      },
      {
        path: 'reviews',
        element: <GoogleReviews />,
      },
      // Offline Marketing
      {
        path: 'camps',
        element: <CampsModule />,
      },
      {
        path: 'hoardings',
        element: <HoardingsModule />,
      },
      {
        path: 'newspaper-ads',
        element: <NewspaperAdsModule />,
      },
      // Operations
      {
        path: 'tasks',
        element: <TasksModule />,
      },
      {
        path: 'approvals',
        element: <ApprovalCenter />,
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
        element: <AiAssistantModule />,
      },
      // Administration
      {
        path: 'businesses',
        element: <BusinessesModule />,
      },
      {
        path: 'users',
        element: <UsersModule />,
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
        element: <AuditLogsModule />,
      },
      // Fallback
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
