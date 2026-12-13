# NM INFOTECH AUTOMATION CLOUD — ALL ROUTES, UI & WORKFLOW MATRIX

| Route | Module / Component | Service(s) | Supabase Table(s) | Edge Function(s) | Access / Role | States Verified |
|---|---|---|---|---|---|---|
| `/` | `LandingPage.tsx` | `plansService.ts` | `plans`, `plan_entitlements` | — | Public | Loading/Backend Plans/Responsive |
| `/features`, `/features/:slug` | `FeaturesPage.tsx` | — | — | — | Public | Responsive/Reduced Motion |
| `/solutions/:slug` | `SolutionsPage.tsx` | — | — | — | Public | Responsive |
| `/pricing` | `PricingPage.tsx` | `plansService.ts` | `plans`, `plan_entitlements` | — | Public | Monthly/Yearly toggle |
| `/about`, `/security`, `/cookies`, `/help` | `PublicInfoPage.tsx` | — | — | — | Public | Responsive |
| `/contact` | `ContactPage.tsx` | `crmInboxService.ts` | `support_tickets` / `leads` | — | Public | Form validation/Submit |
| `/privacy`, `/privacy-policy`, `/terms`, `/terms-and-conditions` | `PrivacyPolicyPage.tsx`, `TermsPage.tsx` | — | — | — | Public | Responsive |
| `/login` | `SaaSLogin.tsx` | `AuthContext.tsx`, `companyUserService.ts` | `organizations`, `organization_members` | — | Public | Invalid/Unverified/Network |
| `/register` | `RegisterCompany.tsx` | `superAdminService.ts` | `organizations`, `workspaces` | `auth-organization-bootstrap` | Public | Validation/Confirmation |
| `/oauth/callback` | `OAuthCallback.tsx` | `integrationVaultService.ts` | `integration_credentials` | `oauth-callback` | Public/Auth | State check/Error |
| `/admin` | `SuperAdminPortal.tsx` | `superAdminService.ts` | `organizations`, `feature_flags`, `platform_announcements`, `audit_logs` | `founder-admin` | `super_admin` | Loading/Empty/MFA |
| `/dashboard` | `DirectorDashboard.tsx`, `DirectorAnalyticsSection.tsx` | `directorDashboardService.ts`, `meta.ts` | `daily_metric_snapshots`, `social_posts`, `leads`, `tasks` | `analytics-snapshot` | `dashboard.view` | Loading/Empty/Error/Retry |
| `/analytics` | `AnalyticsModule.tsx` | `directorDashboardService.ts`, `meta.ts`, `connectionStatusService.ts` | `daily_metric_snapshots`, `reviews` | — | `analytics.view` | Loading/Error/Retry |
| `/integrations` | `IntegrationCenter.tsx` | `connectionStatusService.ts`, `integrationVaultService.ts` | `integration_connections`, `discovered_assets`, `gmb_locations` | `oauth-start`, `integration-sync` | `settings.manage` | Connected/Disconnected |
| `/ga4`, `/search-console`, `/linkedin` | `GoogleAnalyticsPage.tsx`, `SearchConsolePage.tsx`, `LinkedInAccountsPage.tsx` | `integrationVaultService.ts` | `discovered_assets` | `oauth-start`, `integration-sync` | `settings.manage` | Loading/Empty/Error |
| `/publishing`, `/calendar`, `/approvals` | `ContentStudio.tsx`, `CalendarModule.tsx`, `ApprovalCenter.tsx` | `publishingService.ts` | `publish_jobs`, `post_publish_results`, `approvals` | `social-publish`, `social-webhook` | `social.*`, `approvals.view` | Loading/Empty/Approval |
| `/inbox`, `/whatsapp`, `/leads`, `/contacts` | `UnifiedInbox.tsx`, `WhatsAppAutomationModule.tsx`, `LeadsModule.tsx`, `ContactsModule.tsx` | `crmInboxService.ts` | `inbox_messages`, `whatsapp_messages`, `leads`, `contacts` | `whatsapp-send`, `whatsapp-webhook` | `inbox.*`, `whatsapp.*`, `dashboard.view` | Loading/Empty/Error |
| `/reviews` | `GoogleReviews.tsx` | `reviews.ts`, `googleAuth.ts` | `reviews` | `gbp-sync-reviews`, `gbp-publish-reply` | `reviews.view` | Approval-only publish |
| `/ai-assistant` | `AiAssistantModule.tsx` | `geminiStudioService.ts` | `brand_profiles`, `ai_usage_ledger` | `ai-orchestrator` | `ai.query` | Loading/Usage ledger |
| `/automation`, `/automation/builder/:id` | `AutomationOverview.tsx`, `WorkflowBuilderPage.tsx` | `workflowService.ts` | `workflows`, `workflow_versions`, `workflow_execution_steps` | `workflow-executor` | `automation.manage` | Save/Run/SSRF check |
| `/subscription`, `/billing`, `/checkout` | `SubscriptionPage.tsx`, `BillingPage.tsx`, `CheckoutPage.tsx` | `plansService.ts` | `subscriptions`, `invoices`, `usage_ledger`, `payment_webhook_events` | `razorpay-create-order`, `razorpay-webhook`, `billing-invoice` | `settings.manage` | Quotas/GST/Webhook |
| `/reports`, `/notifications`, `/audit-logs`, `/developer/api-keys`, `/support` | `ReportsModule.tsx`, `NotificationsModule.tsx`, `AuditLogsModule.tsx`, `ApiKeysPage.tsx`, `SupportTicketsPage.tsx` | `opsGovernanceService.ts` | `report_runs`, `notifications`, `audit_logs`, `api_keys`, `support_tickets` | `report-export`, `api-key-auth` | `reports.view`, `settings.manage`, `dashboard.view` | Loading/Empty/CSV Export |
