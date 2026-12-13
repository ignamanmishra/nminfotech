# NM INFOTECH AUTOMATION CLOUD — PHASE 13 ONWARD IMPLEMENTATION TRACKER

| ID | Phase | Priority | Route(s) | Requirement | Source Files | Status |
|---|---|---|---|---|---|---|
| P13-01 | Phase 13 | P0 | `/` | Redesign LandingPage with `#7065F0`, Plus Jakarta Sans, 10 sections, backend `fetchPlans()` preview, FAQ | `LandingPage.tsx`, `PublicLayout.tsx` | TESTED_STAGING |
| P13-02 | Phase 13 | P0 | `/features`, `/features/*` | Public Features overview & capability deep-dives (social-publishing, analytics, ai-studio, automation, crm) | `FeaturesPage.tsx`, `router.tsx` | TESTED_STAGING |
| P13-03 | Phase 13 | P1 | `/solutions/*` | Public Solutions pages (agencies, marketing-teams, businesses) | `SolutionsPage.tsx`, `router.tsx` | TESTED_STAGING |
| P13-04 | Phase 13 | P1 | `/about`, `/contact`, `/security`, `/cookies`, `/help` | Company, Contact form, Security/Privacy, Cookies, Help Center pages | `PublicInfoPage.tsx`, `ContactPage.tsx`, `router.tsx` | TESTED_STAGING |
| P14-01 | Phase 14 | P0 | `/login`, `/forgot-password`, `/reset-password`, `/verify-email`, `/invite/:token`, `/auth/callback` | Split-screen Login UI, registration modal, email confirmation flow, password recovery, invite acceptance | `SaaSLogin.tsx`, `CompanyRegistrationModal.tsx`, `ForgotPasswordPage.tsx`, `ResetPasswordPage.tsx`, `VerifyEmailPage.tsx`, `InviteAcceptPage.tsx`, `AuthCallbackPage.tsx` | TESTED_STAGING |
| P14-02 | Phase 14 | P0 | `/onboarding` | 7-step Onboarding Wizard with save/resume | `OnboardingWizard.tsx`, `router.tsx` | TESTED_STAGING |
| P15-01 | Phase 15 | P0 | App Shell | Standardize Sidebar (256px/76px), Topbar (68px), PageContainer, typography tokens, shared UI library | `index.css`, `Sidebar.tsx`, `Topbar.tsx`, `PageContainer.tsx`, `src/components/ui/*` | TESTED_STAGING |
| P15-02 | Phase 15 | P0 | `/dashboard`, `/admin` | Role-tailored dashboards (Owner/Director, Marketing Manager, Social Staff, CRM/Sales, Analyst, Agency, Super Admin) | `DirectorDashboard.tsx`, `SuperAdminPortal.tsx` | TESTED_STAGING |
| P16-01 | Phase 16 | P0 | `/pricing`, `/subscription`, `/billing`, `/billing/invoices`, `/billing/usage`, `/checkout`, `/checkout/result` | Backend-driven plan catalogue, GST invoices, usage ledger, checkout result & cancellation flows | `PricingPage.tsx`, `SubscriptionPage.tsx`, `BillingPage.tsx`, `BillingUsagePage.tsx`, `CheckoutPage.tsx`, `CheckoutResultPage.tsx` | TESTED_STAGING |
| P17-01 | Phase 17 | P0 | Email System | Custom SMTP Auth docs + 16 branded transactional email templates + outbox states in `send-saas-email` | `send-saas-email/index.ts`, `20261203_phase17_email_outbox.sql`, `NM_INFOTECH_TRANSACTIONAL_EMAIL_SPEC.md` | TESTED_STAGING |
| P18-01 | Phase 18 | P0 | All E2E Workflows | End-to-end lifecycle, billing, publishing, inbox/GBP, CRM, AI Studio, Automation, Reports, Support | `NM_INFOTECH_E2E_WORKFLOW_CATALOG.md`, `phase18-e2e-workflows.test.ts` | TESTED_STAGING |
| P19-01 | Phase 19 | P0 | All Routes | Visual QA report, WCAG 2.2 AA, reduced-motion, mobile 320px, security & performance gates | `NM_INFOTECH_VISUAL_QA_REPORT.md`, `phase19-final-qa.test.ts` | TESTED_STAGING |
