import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { LandingPage } from '@/modules/public/LandingPage';
import { PricingPage } from '@/modules/public/PricingPage';
import { PrivacyPolicyPage } from '@/modules/public/PrivacyPolicyPage';
import { TermsPage } from '@/modules/public/TermsPage';
import { RegisterCompany } from '@/modules/auth/RegisterCompany';
import { SaaSLogin } from '@/modules/auth/SaaSLogin';
import { SuperAdminPortal } from '@/modules/admin/SuperAdminPortal';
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
import { CompanyUsersModule } from '@/modules/users/CompanyUsersModule';
import { AuditLogsModule } from '@/modules/audit-logs/AuditLogsModule';
import { MetaAdsModule } from '@/modules/meta-ads/MetaAdsModule';
import { SocialAccountsManager } from '@/modules/social/SocialAccountsManager';
import { WhatsAppAutomationModule } from '@/modules/whatsapp/WhatsAppAutomationModule';
import { CalendarModule } from '@/modules/calendar/CalendarModule';
import { AnalyticsModule } from '@/modules/analytics/AnalyticsModule';
import { ReportsModule } from '@/modules/reports/ReportsModule';
import { NotificationsModule } from '@/modules/notifications/NotificationsModule';
import { SettingsModule } from '@/modules/settings/SettingsModule';
import { OAuthCallback } from '@/modules/auth/OAuthCallback';
import { FacebookAccountsPage } from '@/modules/accounts/FacebookAccountsPage';
import { InstagramAccountsPage } from '@/modules/accounts/InstagramAccountsPage';
import { YouTubeAccountsPage } from '@/modules/accounts/YouTubeAccountsPage';
import { GmbAccountsPage } from '@/modules/accounts/GmbAccountsPage';
import { AuthGuard } from './guards/AuthGuard';

export const router = createBrowserRouter([
  // Public SaaS Platform Pages
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/pricing',
    element: <PricingPage />,
  },
  {
    path: '/privacy-policy',
    element: <PrivacyPolicyPage />,
  },
  {
    path: '/privacy',
    element: <PrivacyPolicyPage />,
  },
  {
    path: '/terms',
    element: <TermsPage />,
  },
  {
    path: '/terms-and-conditions',
    element: <TermsPage />,
  },
  {
    path: '/register',
    element: <RegisterCompany />,
  },
  {
    path: '/login',
    element: <SaaSLogin />,
  },
  {
    path: '/oauth/callback',
    element: <OAuthCallback />,
  },
  // Naman Mishra Super Admin Portal
  {
    path: '/admin',
    element: (
      <AuthGuard>
        <SuperAdminPortal />
      </AuthGuard>
    ),
  },
  // Authenticated Multi-Tenant Application Layout
  {
    element: (
      <AuthGuard>
        <MainLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: '/dashboard',
        element: <DirectorDashboard />,
      },
      {
        path: '/app',
        element: <DirectorDashboard />,
      },
      // Marketing
      {
        path: '/campaigns',
        element: <CampaignsModule />,
      },
      {
        path: '/publishing',
        element: <ContentStudio />,
      },
      {
        path: '/calendar',
        element: <CalendarModule />,
      },
      {
        path: '/social',
        element: <SocialAccountsManager />,
      },
      // Dedicated Channel & Account Pages
      {
        path: '/accounts/facebook',
        element: <FacebookAccountsPage />,
      },
      {
        path: '/accounts/instagram',
        element: <InstagramAccountsPage />,
      },
      {
        path: '/accounts/youtube',
        element: <YouTubeAccountsPage />,
      },
      {
        path: '/accounts/gmb',
        element: <GmbAccountsPage />,
      },
      {
        path: '/meta-ads',
        element: <MetaAdsModule />,
      },
      {
        path: '/whatsapp',
        element: <WhatsAppAutomationModule />,
      },
      // Engagement
      {
        path: '/inbox',
        element: <UnifiedInbox />,
      },
      {
        path: '/reviews',
        element: <GoogleReviews />,
      },
      // Offline Marketing
      {
        path: '/camps',
        element: <CampsModule />,
      },
      {
        path: '/hoardings',
        element: <HoardingsModule />,
      },
      {
        path: '/newspaper-ads',
        element: <NewspaperAdsModule />,
      },
      // Operations
      {
        path: '/tasks',
        element: <TasksModule />,
      },
      {
        path: '/approvals',
        element: <ApprovalCenter />,
      },
      {
        path: '/notifications',
        element: <NotificationsModule />,
      },
      // Insights
      {
        path: '/analytics',
        element: <AnalyticsModule />,
      },
      {
        path: '/reports',
        element: <ReportsModule />,
      },
      {
        path: '/ai-assistant',
        element: <AiAssistantModule />,
      },
      // Administration
      {
        path: '/businesses',
        element: <BusinessesModule />,
      },
      {
        path: '/users',
        element: <CompanyUsersModule />,
      },
      {
        path: '/integrations',
        element: <SocialAccountsManager />,
      },
      {
        path: '/automation',
        element: <WhatsAppAutomationModule />,
      },
      {
        path: '/settings',
        element: <SettingsModule />,
      },
      {
        path: '/audit-logs',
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
