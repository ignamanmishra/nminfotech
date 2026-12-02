# NM Infotech Automation Cloud — Database Schema Audit (DATABASE_AUDIT.md)

> **Document Version:** 1.0.0  
> **Date:** November 29, 2026  
> **Target Database:** PostgreSQL 15 via Supabase Cloud  
> **Live Instance URL:** `https://fdpkflazswamyvcfrvbm.supabase.co`  
> **Audit Status:** Verified against Live Schema Cache via Supabase JavaScript Client  

---

## 1. Live Database Status & Verification

A live diagnostic scan of the production Supabase instance was conducted. Below are the verified results:

| Table Name | Schema | Status in Live DB | Current Row Count | Purpose & Notes |
| :--- | :--- | :--- | :--- | :--- |
| `public.organizations` | public | **EXISTS** | 1 | Master organization record (SBH Group of Hospitals). |
| `public.businesses` | public | **EXISTS** | 4 | Four business units: Women Hospital, Eye Hospital, Skin Clinic, Digikhoj. |
| `public.roles` | public | **EXISTS** | 9 | Pre-seeded system roles (Director, Marketing Head, etc.). |
| `public.permissions` | public | **EXISTS** | 0 | Permissions master table. |
| `public.role_permissions` | public | **EXISTS** | 0 | Role-to-permission mapping table. |
| `public.profiles` | public | **EXISTS** | 0 | User profile records linked to `auth.users`. |
| `public.user_business_access`| public | **EXISTS** | 0 | User-to-business unit mapping. |
| `public.campaigns` | public | **EXISTS** | 0 | Internal marketing campaign definitions. |
| `public.tasks` | public | **EXISTS** | 0 | Operational tasks with priority, due date, status. |
| `public.task_checklists` | public | **EXISTS** | 0 | Sub-items for operational tasks. |
| `public.task_escalations` | public | **EXISTS** | 0 | Escalation logs for delayed tasks. |
| `public.reviews` | public | **EXISTS** | 0 | Customer review records. |
| `public.review_responses` | public | **EXISTS** | 0 | Responses drafted or sent to reviews. |
| `public.marketing_camps` | public | **EXISTS** | 0 | Offline healthcare camp outreach events. |
| `public.hoardings` | public | **EXISTS** | 0 | OOH physical billboard inventory. |
| `public.newspaper_ads` | public | **EXISTS** | 0 | Print newspaper advertisements. |
| `public.audit_logs` | public | **EXISTS** | 0 | System event and mutation audit trails. |
| `public.meta_ad_accounts` | public | **EXISTS** | 0 | Discovered Meta ad accounts. |
| `public.meta_ads` | public | **EXISTS** | 0 | Meta ad campaigns, spend, and metrics. |
| `public.meta_posts` | public | **EXISTS** | 0 | Facebook & Instagram posts with comments. |

---

## 2. Missing SaaS Database Tables (Per brain2.md Section 19)

The following tables required for the **NM Infotech Automation Cloud** SaaS platform are **NOT YET CREATED** in Supabase:

### 2.1 SaaS Subscriptions & Billing Module
1. `public.plans`: Subscription tiers (`STARTER`, `PROFESSIONAL`, `BUSINESS`, `ENTERPRISE`), monthly/annual price, currency, active status.
2. `public.plan_entitlements`: Configurable limits per plan (`max_users`, `max_social_accounts`, `max_posts_per_month`, `max_workflows`, `max_ai_credits`, `features_enabled`).
3. `public.subscriptions`: Organization active subscriptions, current period start/end, status (`ACTIVE`, `TRIALING`, `PAST_DUE`, `CANCELLED`), grace period until.
4. `public.payments`: Payment transaction records, gateway (`RAZORPAY`, `STRIPE`), payment ID, order ID, amount, currency, status.
5. `public.invoices`: Generated customer tax invoices, invoice number (`INV-2026-001`), line items, subtotal, GST/tax, grand total, PDF URL.
6. `public.usage_records`: Monthly resource consumption counter per organization (posts published, AI tokens consumed, workflows executed).

### 2.2 Connected Accounts & OAuth Module
7. `public.oauth_connections`: Multi-platform OAuth credentials (`META`, `GOOGLE`, `LINKEDIN`, `YOUTUBE`), encrypted access token, refresh token, token expiry, scopes granted.
8. `public.connected_accounts`: Public account representation per tenant (platform, account name, external account ID, profile picture URL, status: `CONNECTED`, `EXPIRED`, `PERMISSION_ERROR`, `SYNC_FAILED`).

### 2.3 Social Publishing & Media Management
9. `public.social_posts`: Master post record, caption, media attachments, post type (`FEED`, `REEL`, `STORY`, `VIDEO`), author ID, schedule time, master status (`DRAFT`, `PENDING_APPROVAL`, `SCHEDULED`, `PUBLISHED`, `FAILED`).
10. `public.social_post_targets`: Destination-specific publishing status per connected account (platform, account ID, platform post ID, permalink URL, platform status, error code, error message).
11. `public.media_assets`: Stored images and videos, file name, MIME type, storage path, file size, thumbnail URL.
12. `public.publish_jobs`: Background worker queue jobs for scheduled dispatch, retry count, next run time.

### 2.4 Google Business Profile & Analytics
13. `public.business_locations`: Google Business Profile locations, location ID, account name, store code, address, phone, verified status.
14. `public.business_reviews`: Google Reviews stream, review ID, reviewer name, star rating, comment, review date, reply status (`UNREPLIED`, `AI_DRAFTED`, `PUBLISHED`), reply text.
15. `public.analytics_properties`: Google Analytics 4 (GA4) property mapping per organization.
16. `public.analytics_metrics_daily`: Cached daily GA4 metrics (sessions, active users, page views, engagement rate).
17. `public.seo_properties`: Google Search Console verified domains/sites.
18. `public.seo_metrics_daily`: Daily search impressions, clicks, average CTR, average position.

### 2.5 Visual Automation Engine
19. `public.workflows`: Workflow metadata (name, description, active status, trigger type).
20. `public.workflow_versions`: Version history (version number, published at).
21. `public.workflow_nodes`: React Flow node definitions (node ID, node type: `TRIGGER`, `CONDITION`, `ACTION`, position X/Y, config JSON).
22. `public.workflow_edges`: Node connections (source node, target node, source handle, target handle).
23. `public.workflow_executions`: Execution instances (execution ID, trigger event, start time, end time, status: `SUCCESS`, `FAILED`, `RUNNING`, error details).
24. `public.execution_steps`: Per-node execution trace (node ID, inputs, outputs, execution duration, status).
25. `public.execution_logs`: Structured runtime debug logs.

### 2.6 AI Marketing Studio
26. `public.ai_requests`: Prompt requests, provider (`ANTHROPIC`, `OPENAI`, `GEMINI`), model, tool type (`CAPTION`, `AD_COPY`, `REVIEW_REPLY`), prompt tokens, completion tokens, execution time.
27. `public.ai_usage`: Aggregate monthly AI consumption per organization.

---

## 3. Database Migration Strategy: Zero Data Loss & Non-Destructive

To preserve existing hospital operations while adding enterprise SaaS capabilities, the migration must adhere to the following principles:

1. **No Table Drops or Truncations**: Existing tables (`businesses`, `organizations`, `campaigns`, `tasks`, `reviews`, `meta_ads`) must remain 100% intact.
2. **Backward Compatibility**:
   - The existing `organizations` table will serve as the root tenant for all existing hospital units.
   - The existing `businesses` records (SBH Women, SBH Eye, SBH Skin, Digikhoj) will be mapped as workspaces belonging to this organization.
3. **Additive Migrations Only**: New tables will be introduced via clean, modular migration scripts:
   - `20261129_saas_billing_and_plans.sql`
   - `20261129_connected_accounts_and_publishing.sql`
   - `20261129_automation_workflows_engine.sql`
   - `20261129_google_suite_and_ai_studio.sql`
4. **Row Level Security (RLS)**:
   - Every new table must include `organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE`.
   - Enable RLS policies enforcing: `organization_id IN (SELECT organization_id FROM public.organization_members WHERE user_id = auth.uid())`.
   - Super Admin bypass policy for global management.

---

## 4. Entity Relationship Diagram (Target SaaS Architecture)

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERS : has
    ORGANIZATIONS ||--o{ BUSINESSES : contains
    ORGANIZATIONS ||--o{ SUBSCRIPTIONS : holds
    PLANS ||--o{ PLAN_ENTITLEMENTS : defines
    PLANS ||--o{ SUBSCRIPTIONS : governs
    ORGANIZATIONS ||--o{ CONNECTED_ACCOUNTS : owns
    CONNECTED_ACCOUNTS ||--o{ SOCIAL_POST_TARGETS : receives
    ORGANIZATIONS ||--o{ SOCIAL_POSTS : creates
    SOCIAL_POSTS ||--o{ SOCIAL_POST_TARGETS : distributes_to
    ORGANIZATIONS ||--o{ WORKFLOWS : designs
    WORKFLOWS ||--o{ WORKFLOW_NODES : contains
    WORKFLOWS ||--o{ WORKFLOW_EDGES : contains
    WORKFLOWS ||--o{ WORKFLOW_EXECUTIONS : triggers
    ORGANIZATIONS ||--o{ BUSINESS_LOCATIONS : manages
    BUSINESS_LOCATIONS ||--o{ BUSINESS_REVIEWS : gathers
```
