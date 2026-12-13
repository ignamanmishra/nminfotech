# NM INFOTECH AUTOMATION CLOUD — END-TO-END WORKFLOW CATALOG

## 1. Customer Lifecycle
- **Signup → Activation:** `/` (`PublicLayout` Get Started / `/register`) → `RegisterCompany` / `CompanyRegistrationModal` → Supabase Auth Signup → `/verify-email` (masked email + 60s resend cooldown) → `/auth/callback` (`exchangeCodeForSession`) → `/onboarding` (7-step wizard) → `/dashboard`.
- **Login & Recovery:** `/login` (`SaaSLogin` with `crypto.getRandomValues` CAPTCHA + password reveal) → `/forgot-password` → `/reset-password`.
- **Team Invitations:** `/users` (`createOrganizationInvitation`) → `/invite/:token` (`InviteAcceptPage`) → `/dashboard`.
- **Organization Switch:** `BusinessContext` scopes `nm_selected_business_id_${effectiveOrgId}` per tenant so switching organizations clears prior workspace state.

## 2. Billing & Entitlements
- `/pricing` (`fetchPlans()`) → `/checkout` (`CheckoutPage` + 18% GST + `createRazorpayOrder`) → `razorpay-webhook` (HMAC-SHA256 + `payment_webhook_events` idempotency) → `/checkout/result` → `/billing/invoices` & `/billing/usage`.
- **Cancellation:** `/subscription` (`Cancel Renewal`) sets `cancel_at_period_end = true` without deleting customer data.

## 3. Social Publishing & Approvals
- `/integrations` / `/ga4` / `/search-console` / `/linkedin` → `oauth-start` → `/oauth/callback` (CSRF state check) → `integration_credentials` vault.
- `/publishing` (`ContentStudio`) → `submitForApproval()` → `/approvals` (`ApprovalCenter` `decideApproval`) → `enqueuePublishJob()` (`publish_jobs` + `social-publish`) → `/calendar`.

## 4. Inbox, WhatsApp & GBP Reviews (Approval-Only)
- `/inbox` (`UnifiedInbox` backed by `inbox_messages`) → human reply (`replyToInboxMessage`).
- `/reviews` (`GoogleReviews`) → AI draft only → human edit → explicit Publish confirmation (`gbp-publish-reply`). Never auto-publishes.
- `/whatsapp` → server-side `whatsapp-send` & `whatsapp-webhook`.

## 5. CRM, Offline Ops & Campaigns
- `/leads` & `/contacts` (`crmInboxService`) → `/campaigns` → `/camps` (`camps.ts` -> `marketing_camps`) → `/reports` (`generateCsvReport` real CSV export).

## 6. AI Studio & Automation Cloud
- `/ai-assistant` (`geminiStudioService`) → `ai-orchestrator` Edge Function (`GEMINI_API_KEY` server secret) → `ai_usage_ledger`.
- `/automation/builder/:id` (`WorkflowBuilderPage`) → `saveWorkflowGraph()` (`workflows` + `workflow_versions`) → `workflow-executor` (SSRF check via `isSafeExternalWebhookUrl`).

## 7. Support & Founder Super Admin
- `/support` (`SupportTicketsPage`) & `/developer/api-keys` (`ApiKeysPage` SHA-256 hashed keys).
- `/admin` (`SuperAdminPortal` guarded by `SuperAdminGuard`) → Feature Flags, Announcements, Immutable Audit Trail (`founder-admin`).
