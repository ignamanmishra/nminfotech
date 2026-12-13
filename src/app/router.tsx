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
import { GuidesPage } from '@/modules/public/GuidesPage';
import { AutomationPage } from '@/modules/public/AutomationPage';
import { RegisterCompany } from '@/modules/auth/RegisterCompany';
import { SaaSLogin } from '@/modules/auth/SaaSLogin';
import { AuthGuard } from './guards/AuthGuard';
import { SuperAdminGuard } from './guards/SuperAdminGuard';
import { lazyPage } from './lazyPage';

const ForgotPasswordPage = lazyPage(() => import('@/modules/auth/ForgotPasswordPage'), 'ForgotPasswordPage');
const ResetPasswordPage = lazyPage(() => import('@/modules/auth/ResetPasswordPage'), 'ResetPasswordPage');
const VerifyEmailPage = lazyPage(() => import('@/modules/auth/VerifyEmailPage'), 'VerifyEmailPage');
const InviteAcceptPage = lazyPage(() => import('@/modules/auth/InviteAcceptPage'), 'InviteAcceptPage');
const AuthCallbackPage = lazyPage(() => import('@/modules/auth/AuthCallbackPage'), 'AuthCallbackPage');
const OnboardingWizard = lazyPage(() => import('@/modules/onboarding/OnboardingWizard'), 'OnboardingWizard');
const OAuthCallback = lazyPage(() => import('@/modules/auth/OAuthCallback'), 'OAuthCallback');
const SuperAdminPortal = lazyPage(() => import('@/modules/admin/SuperAdminPortal'), 'SuperAdminPortal');
const DirectorDashboard = lazyPage(() => import('@/modules/dashboard/DirectorDashboard'), 'DirectorDashboard');
const CampaignsModule = lazyPage(() => import('@/modules/campaigns/CampaignsModule'), 'CampaignsModule');
const ContentStudio = lazyPage(() => import('@/modules/publishing/ContentStudio'), 'ContentStudio');
const TasksModule = lazyPage(() => import('@/modules/tasks/TasksModule'), 'TasksModule');
const UnifiedInbox = lazyPage(() => import('@/modules/inbox/UnifiedInbox'), 'UnifiedInbox');
const GoogleReviews = lazyPage(() => import('@/modules/reviews/GoogleReviews'), 'GoogleReviews');
const CampsModule = lazyPage(() => import('@/modules/camps/CampsModule'), 'CampsModule');
const HoardingsModule = lazyPage(() => import('@/modules/hoardings/HoardingsModule'), 'HoardingsModule');
const NewspaperAdsModule = lazyPage(() => import('@/modules/newspaper-ads/NewspaperAdsModule'), 'NewspaperAdsModule');
const ApprovalCenter = lazyPage(() => import('@/modules/approvals/ApprovalCenter'), 'ApprovalCenter');
const DirectorApprovalPanel = lazyPage(() => import('@/modules/approvals/DirectorApprovalPanel'), 'DirectorApprovalPanel');
const DirectorApprovalWorkspace = lazyPage(() => import('@/modules/approvals/DirectorApprovalWorkspace'), 'DirectorApprovalWorkspace');
const ApprovalNotificationSettingsPage = lazyPage(() => import('@/modules/approvals/ApprovalNotificationSettingsPage'), 'ApprovalNotificationSettingsPage');
const AiAssistantModule = lazyPage(() => import('@/modules/ai-assistant/AiAssistantModule'), 'AiAssistantModule');
const BusinessesModule = lazyPage(() => import('@/modules/businesses/BusinessesModule'), 'BusinessesModule');
const CompanyUsersModule = lazyPage(() => import('@/modules/users/CompanyUsersModule'), 'CompanyUsersModule');
const AuditLogsModule = lazyPage(() => import('@/modules/audit-logs/AuditLogsModule'), 'AuditLogsModule');
const MetaAdsModule = lazyPage(() => import('@/modules/meta-ads/MetaAdsModule'), 'MetaAdsModule');
const SocialAccountsManager = lazyPage(() => import('@/modules/social/SocialAccountsManager'), 'SocialAccountsManager');
const SocialPlatformDashboard = lazyPage(() => import('@/modules/social/SocialPlatformDashboard'), 'SocialPlatformDashboard');
const SocialPublishingStudio = lazyPage(() => import('@/modules/social/SocialPublishingStudio'), 'SocialPublishingStudio');
const SocialStatusCenter = lazyPage(() => import('@/modules/social/SocialStatusCenter'), 'SocialStatusCenter');
const SocialCommentInbox = lazyPage(() => import('@/modules/social/SocialCommentInbox'), 'SocialCommentInbox');
const IntegrationCenter = lazyPage(() => import('@/modules/integrations/IntegrationCenter'), 'IntegrationCenter');
const AutomationOverview = lazyPage(() => import('@/modules/automation/AutomationOverview'), 'AutomationOverview');
const WhatsAppAutomationModule = lazyPage(() => import('@/modules/whatsapp/WhatsAppAutomationModule'), 'WhatsAppAutomationModule');
const CalendarModule = lazyPage(() => import('@/modules/calendar/CalendarModule'), 'CalendarModule');
const AnalyticsModule = lazyPage(() => import('@/modules/analytics/AnalyticsModule'), 'AnalyticsModule');
const ReportsModule = lazyPage(() => import('@/modules/reports/ReportsModule'), 'ReportsModule');
const NotificationsModule = lazyPage(() => import('@/modules/notifications/NotificationsModule'), 'NotificationsModule');
const SettingsModule = lazyPage(() => import('@/modules/settings/SettingsModule'), 'SettingsModule');
const FacebookAccountsPage = lazyPage(() => import('@/modules/accounts/FacebookAccountsPage'), 'FacebookAccountsPage');
const InstagramAccountsPage = lazyPage(() => import('@/modules/accounts/InstagramAccountsPage'), 'InstagramAccountsPage');
const YouTubeAccountsPage = lazyPage(() => import('@/modules/accounts/YouTubeAccountsPage'), 'YouTubeAccountsPage');
const GmbAccountsPage = lazyPage(() => import('@/modules/accounts/GmbAccountsPage'), 'GmbAccountsPage');
const SubscriptionPage = lazyPage(() => import('@/modules/billing/SubscriptionPage'), 'SubscriptionPage');
const BillingPage = lazyPage(() => import('@/modules/billing/BillingPage'), 'BillingPage');
const BillingUsagePage = lazyPage(() => import('@/modules/billing/BillingUsagePage'), 'BillingUsagePage');
const CheckoutPage = lazyPage(() => import('@/modules/billing/CheckoutPage'), 'CheckoutPage');
const CheckoutResultPage = lazyPage(() => import('@/modules/billing/CheckoutResultPage'), 'CheckoutResultPage');
const GoogleAnalyticsPage = lazyPage(() => import('@/modules/integrations/GoogleAnalyticsPage'), 'GoogleAnalyticsPage');
const SearchConsolePage = lazyPage(() => import('@/modules/integrations/SearchConsolePage'), 'SearchConsolePage');
const LinkedInAccountsPage = lazyPage(() => import('@/modules/integrations/LinkedInAccountsPage'), 'LinkedInAccountsPage');
const LeadsModule = lazyPage(() => import('@/modules/crm/LeadsModule'), 'LeadsModule');
const ContactsModule = lazyPage(() => import('@/modules/crm/ContactsModule'), 'ContactsModule');
const CrmWorkspacePage = lazyPage(() => import('@/modules/crm/CrmWorkspacePage'), 'CrmWorkspacePage');
const EmailMarketingPage = lazyPage(() => import('@/modules/marketing/EmailMarketingPage'), 'EmailMarketingPage');
const MediaLibraryPage = lazyPage(() => import('@/modules/publishing/MediaLibraryPage'), 'MediaLibraryPage');
const AiToolsPage = lazyPage(() => import('@/modules/ai-assistant/AiToolsPage'), 'AiToolsPage');
const WorkflowBuilderPage = lazyPage(() => import('@/modules/automation/WorkflowBuilderPage'), 'WorkflowBuilderPage');
const ApiKeysPage = lazyPage(() => import('@/modules/developer/ApiKeysPage'), 'ApiKeysPage');
const SupportTicketsPage = lazyPage(() => import('@/modules/support/SupportTicketsPage'), 'SupportTicketsPage');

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
    element: <GuidesPage />,
  },
  {
    path: '/resources/guides',
    element: <GuidesPage />,
  },
  {
    path: '/resources/guides/:slug',
    element: <GuidesPage />,
  },
  {
    path: '/automation',
    element: <AutomationPage />,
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
