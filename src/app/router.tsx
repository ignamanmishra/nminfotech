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
import { Login } from '@/modules/auth/Login';
import { MetaAdsModule } from '@/modules/meta-ads/MetaAdsModule';
import { SocialAccountsManager } from '@/modules/social/SocialAccountsManager';
import { WhatsAppAutomationModule } from '@/modules/whatsapp/WhatsAppAutomationModule';
import { CalendarModule } from '@/modules/calendar/CalendarModule';
import { AnalyticsModule } from '@/modules/analytics/AnalyticsModule';
import { ReportsModule } from '@/modules/reports/ReportsModule';
import { NotificationsModule } from '@/modules/notifications/NotificationsModule';
import { SettingsModule } from '@/modules/settings/SettingsModule';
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
        element: <CalendarModule />,
      },
      {
        path: 'social',
        element: <SocialAccountsManager />,
      },
      {
        path: 'meta-ads',
        element: <MetaAdsModule />,
      },
      {
        path: 'whatsapp',
        element: <WhatsAppAutomationModule />,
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
        element: <NotificationsModule />,
      },
      // Insights
      {
        path: 'analytics',
        element: <AnalyticsModule />,
      },
      {
        path: 'reports',
        element: <ReportsModule />,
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
        element: <SocialAccountsManager />,
      },
      {
        path: 'automation',
        element: <WhatsAppAutomationModule />,
      },
      {
        path: 'settings',
        element: <SettingsModule />,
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
