import { createBrowserRouter, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { LandingPage } from '@/modules/public/LandingPage';
import { PricingPage } from '@/modules/public/PricingPage';
import { FeaturesPage } from '@/modules/public/FeaturesPage';
import { SolutionsPage } from '@/modules/public/SolutionsPage';
import { ContactPage } from '@/modules/public/ContactPage';
import { PublicInfoPage } from '@/modules/public/PublicInfoPage';
import { PrivacyPolicyPage } from '@/modules/public/PrivacyPolicyPage';
import { TermsPage } from '@/modules/public/TermsPage';
import { RegisterCompany } from '@/modules/auth/RegisterCompany';
import { SaaSLogin } from '@/modules/auth/SaaSLogin';
import { ForgotPasswordPage } from '@/modules/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/modules/auth/ResetPasswordPage';
import { VerifyEmailPage } from '@/modules/auth/VerifyEmailPage';
import { InviteAcceptPage } from '@/modules/auth/InviteAcceptPage';
import { AuthCallbackPage } from '@/modules/auth/AuthCallbackPage';
import { OnboardingWizard } from '@/modules/onboarding/OnboardingWizard';
import { OAuthCallback } from '@/modules/auth/OAuthCallback';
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
import { DirectorApprovalPanel } from '@/modules/approvals/DirectorApprovalPanel';
import { DirectorApprovalWorkspace } from '@/modules/approvals/DirectorApprovalWorkspace';
import { ApprovalNotificationSettingsPage } from '@/modules/approvals/ApprovalNotificationSettingsPage';
import { AiAssistantModule } from '@/modules/ai-assistant/AiAssistantModule';
import { BusinessesModule } from '@/modules/businesses/BusinessesModule';
import { CompanyUsersModule } from '@/modules/users/CompanyUsersModule';
import { AuditLogsModule } from '@/modules/audit-logs/AuditLogsModule';
import { MetaAdsModule } from '@/modules/meta-ads/MetaAdsModule';
import { SocialAccountsManager } from '@/modules/social/SocialAccountsManager';
import { SocialPlatformDashboard } from '@/modules/social/SocialPlatformDashboard';
import { SocialPublishingStudio } from '@/modules/social/SocialPublishingStudio';
import { SocialStatusCenter } from '@/modules/social/SocialStatusCenter';
import { SocialCommentInbox } from '@/modules/social/SocialCommentInbox';
import { IntegrationCenter } from '@/modules/integrations/IntegrationCenter';
import { AutomationOverview } from '@/modules/automation/AutomationOverview';
import { WhatsAppAutomationModule } from '@/modules/whatsapp/WhatsAppAutomationModule';
import { CalendarModule } from '@/modules/calendar/CalendarModule';
import { AnalyticsModule } from '@/modules/analytics/AnalyticsModule';
import { ReportsModule } from '@/modules/reports/ReportsModule';
import { NotificationsModule } from '@/modules/notifications/NotificationsModule';
import { SettingsModule } from '@/modules/settings/SettingsModule';
import { FacebookAccountsPage } from '@/modules/accounts/FacebookAccountsPage';
import { InstagramAccountsPage } from '@/modules/accounts/InstagramAccountsPage';
import { YouTubeAccountsPage } from '@/modules/accounts/YouTubeAccountsPage';
import { GmbAccountsPage } from '@/modules/accounts/GmbAccountsPage';
import { SubscriptionPage } from '@/modules/billing/SubscriptionPage';
import { BillingPage } from '@/modules/billing/BillingPage';
import { BillingUsagePage } from '@/modules/billing/BillingUsagePage';
import { CheckoutPage } from '@/modules/billing/CheckoutPage';
import { CheckoutResultPage } from '@/modules/billing/CheckoutResultPage';
import { GoogleAnalyticsPage } from '@/modules/integrations/GoogleAnalyticsPage';
import { SearchConsolePage } from '@/modules/integrations/SearchConsolePage';
import { LinkedInAccountsPage } from '@/modules/integrations/LinkedInAccountsPage';
import { LeadsModule } from '@/modules/crm/LeadsModule';
import { ContactsModule } from '@/modules/crm/ContactsModule';
import { CrmWorkspacePage } from '@/modules/crm/CrmWorkspacePage';
import { EmailMarketingPage } from '@/modules/marketing/EmailMarketingPage';
import { MediaLibraryPage } from '@/modules/publishing/MediaLibraryPage';
import { AiToolsPage } from '@/modules/ai-assistant/AiToolsPage';
import { WorkflowBuilderPage } from '@/modules/automation/WorkflowBuilderPage';
import { ApiKeysPage } from '@/modules/developer/ApiKeysPage';
import { SupportTicketsPage } from '@/modules/support/SupportTicketsPage';
import { AuthGuard } from './guards/AuthGuard';
import { SuperAdminGuard } from './guards/SuperAdminGuard';

export const router = createBrowserRouter([
  // Public SaaS Platform Pages
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/features',
    element: <FeaturesPage />,
  },
  {
    path: '/platform',
    element: <FeaturesPage mode="overview" />,
  },
  {
    path: '/product-tour',
    element: <FeaturesPage mode="tour" />,
  },
  {
    path: '/features/:slug',
    element: <FeaturesPage />,
  },
  {
    path: '/solutions/:slug',
    element: <SolutionsPage />,
  },
  {
    path: '/industries',
    element: <SolutionsPage />,
  },
  {
    path: '/industries/:slug',
    element: <SolutionsPage />,
  },
  {
    path: '/resources/blog',
    element: <PublicInfoPage page="help" />,
  },
  {
    path: '/resources/guides',
    element: <PublicInfoPage page="help" />,
  },
  {
    path: '/resources/tutorials',
    element: <PublicInfoPage page="help" />,
  },
  {
    path: '/resources/docs',
    element: <PublicInfoPage page="help" />,
  },
  {
    path: '/our-story',
    element: <PublicInfoPage page="about" />,
  },
  {
    path: '/vision-mission',
    element: <PublicInfoPage page="about" />,
  },
  {
    path: '/why-riavra',
    element: <PublicInfoPage page="about" />,
  },
  {
    path: '/technology',
    element: <PublicInfoPage page="security" />,
  },
  {
    path: '/data-protection',
    element: <PublicInfoPage page="security" />,
  },
  {
    path: '/faq',
    element: <PublicInfoPage page="faq" />,
  },
  {
    path: '/platform/integrations',
    element: <PublicInfoPage page="integrations" />,
  },
  {
    path: '/about',
    element: <PublicInfoPage page="about" />,
  },
  {
    path: '/contact',
    element: <ContactPage />,
  },
  {
    path: '/security',
    element: <PublicInfoPage page="security" />,
  },
  {
    path: '/cookies',
    element: <PublicInfoPage page="cookies" />,
  },
  {
    path: '/help',
    element: <PublicInfoPage page="help" />,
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
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
  },
  {
    path: '/verify-email',
    element: <VerifyEmailPage />,
  },
  {
    path: '/invite/:token',
    element: <InviteAcceptPage />,
  },
  {
    path: '/auth/callback',
    element: <AuthCallbackPage />,
  },
  {
    path: '/oauth/callback',
    element: <OAuthCallback />,
  },
  // Platform Super Admin Portal
  {
    path: '/admin',
    element: (
      <SuperAdminGuard>
        <SuperAdminPortal />
      </SuperAdminGuard>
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
        path: '/publishing/studio',
        element: <SocialPublishingStudio />,
      },
      {
        path: '/calendar',
        element: <CalendarModule />,
      },
      {
        path: '/social',
        element: <SocialAccountsManager />,
      },
      {
        path: '/social/comments',
        element: <SocialCommentInbox defaultPlatform="all" />,
      },
      // Facebook Social Center
      { path: '/social/facebook/dashboard', element: <SocialPlatformDashboard platform="facebook" section="dashboard" /> },
      { path: '/social/facebook/status', element: <SocialStatusCenter platform="facebook" /> },
      { path: '/social/facebook/posts', element: <SocialPlatformDashboard platform="facebook" section="posts" /> },
      { path: '/social/facebook/reels', element: <SocialPlatformDashboard platform="facebook" section="reels" /> },
      { path: '/social/facebook/comments', element: <SocialCommentInbox defaultPlatform="facebook" /> },
      { path: '/social/facebook/calendar', element: <SocialPlatformDashboard platform="facebook" section="calendar" /> },
      { path: '/social/facebook/analytics', element: <SocialPlatformDashboard platform="facebook" section="analytics" /> },
      // Instagram Social Center
      { path: '/social/instagram/dashboard', element: <SocialPlatformDashboard platform="instagram" section="dashboard" /> },
      { path: '/social/instagram/status', element: <SocialStatusCenter platform="instagram" /> },
      { path: '/social/instagram/posts', element: <SocialPlatformDashboard platform="instagram" section="posts" /> },
      { path: '/social/instagram/reels', element: <SocialPlatformDashboard platform="instagram" section="reels" /> },
      { path: '/social/instagram/comments', element: <SocialCommentInbox defaultPlatform="instagram" /> },
      { path: '/social/instagram/calendar', element: <SocialPlatformDashboard platform="instagram" section="calendar" /> },
      { path: '/social/instagram/analytics', element: <SocialPlatformDashboard platform="instagram" section="analytics" /> },
      // YouTube Social Center
      { path: '/social/youtube/dashboard', element: <SocialPlatformDashboard platform="youtube" section="dashboard" /> },
      { path: '/social/youtube/status', element: <SocialStatusCenter platform="youtube" /> },
      { path: '/social/youtube/videos', element: <SocialPlatformDashboard platform="youtube" section="videos" /> },
      { path: '/social/youtube/shorts', element: <SocialPlatformDashboard platform="youtube" section="shorts" /> },
      { path: '/social/youtube/comments', element: <SocialCommentInbox defaultPlatform="youtube" /> },
      { path: '/social/youtube/calendar', element: <SocialPlatformDashboard platform="youtube" section="calendar" /> },
      { path: '/social/youtube/analytics', element: <SocialPlatformDashboard platform="youtube" section="analytics" /> },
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
        path: '/approvals/director',
        element: <DirectorApprovalPanel />,
      },
      // Director Approval & Campaigns (15 Submenus)
      { path: '/director-approvals/dashboard', element: <DirectorApprovalWorkspace mode="dashboard" /> },
      { path: '/director-approvals/inbox', element: <DirectorApprovalWorkspace mode="inbox" /> },
      { path: '/director-approvals/pending', element: <DirectorApprovalWorkspace mode="pending" /> },
      { path: '/director-approvals/approved', element: <DirectorApprovalWorkspace mode="approved" /> },
      { path: '/director-approvals/rejected', element: <DirectorApprovalWorkspace mode="rejected" /> },
      { path: '/director-approvals/scheduled', element: <DirectorApprovalWorkspace mode="scheduled" /> },
      { path: '/director-approvals/calendar', element: <DirectorApprovalWorkspace mode="calendar" /> },
      { path: '/director-approvals/outdoor', element: <DirectorApprovalWorkspace mode="outdoor" /> },
      { path: '/director-approvals/newspaper', element: <DirectorApprovalWorkspace mode="newspaper" /> },
      { path: '/director-approvals/whatsapp', element: <DirectorApprovalWorkspace mode="whatsapp" /> },
      { path: '/director-approvals/execution', element: <DirectorApprovalWorkspace mode="execution" /> },
      { path: '/director-approvals/renewals', element: <DirectorApprovalWorkspace mode="renewals" /> },
      { path: '/director-approvals/escalations', element: <DirectorApprovalWorkspace mode="escalations" /> },
      { path: '/director-approvals/reports', element: <DirectorApprovalWorkspace mode="reports" /> },
      { path: '/director-approvals/settings', element: <ApprovalNotificationSettingsPage /> },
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
        element: <IntegrationCenter />,
      },
      {
        path: '/automation',
        element: <AutomationOverview />,
      },
      {
        path: '/automation/builder/:id',
        element: <WorkflowBuilderPage />,
      },
      {
        path: '/developer/api-keys',
        element: <ApiKeysPage />,
      },
      {
        path: '/support',
        element: <SupportTicketsPage />,
      },
      {
        path: '/onboarding',
        element: <OnboardingWizard />,
      },
      {
        path: '/settings',
        element: <SettingsModule />,
      },
      {
        path: '/audit-logs',
        element: <AuditLogsModule />,
      },
      {
        path: '/subscription',
        element: <SubscriptionPage />,
      },
      {
        path: '/billing',
        element: <BillingPage />,
      },
      {
        path: '/billing/invoices',
        element: <BillingPage />,
      },
      {
        path: '/billing/usage',
        element: <BillingUsagePage />,
      },
      {
        path: '/checkout',
        element: <CheckoutPage />,
      },
      {
        path: '/checkout/result',
        element: <CheckoutResultPage />,
      },
      {
        path: '/ga4',
        element: <GoogleAnalyticsPage />,
      },
      {
        path: '/search-console',
        element: <SearchConsolePage />,
      },
      {
        path: '/linkedin',
        element: <LinkedInAccountsPage />,
      },
      {
        path: '/leads',
        element: <LeadsModule />,
      },
      {
        path: '/contacts',
        element: <ContactsModule />,
      },
      {
        path: '/crm/companies',
        element: <CrmWorkspacePage mode="companies" />,
      },
      {
        path: '/crm/pipeline',
        element: <CrmWorkspacePage mode="pipeline" />,
      },
      {
        path: '/crm/follow-ups',
        element: <CrmWorkspacePage mode="follow-ups" />,
      },
      {
        path: '/marketing/email',
        element: <EmailMarketingPage />,
      },
      {
        path: '/media-library',
        element: <MediaLibraryPage />,
      },
      {
        path: '/ai/seo',
        element: <AiToolsPage mode="seo" />,
      },
      {
        path: '/ai/prompts',
        element: <AiToolsPage mode="prompts" />,
      },
      // Fallback
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
