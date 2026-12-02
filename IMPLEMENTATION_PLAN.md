# NM Infotech Automation Cloud — Master Implementation Plan (IMPLEMENTATION_PLAN.md)

> **Document Version:** 1.0.0  
> **Date:** November 29, 2026  
> **Source Directives:** [brain2.md](./brain2.md) (Sections 28, 30, 31)  
> **Execution Strategy:** Incremental, Phased, Non-Destructive Custom Development  
> **Approval Status:** Ready for Engineering Review (No Codebase Rewriting until Plan Approved)  

---

## 1. Prime Directives & Execution Principles

1. **Preserve Existing Working Functionality**: The existing modules (Meta Ads, Social Accounts, Business Context, Tasks, Businesses) are active assets. They will not be deleted, renamed destructively, or rewritten.
2. **Incremental Phasing**: Development proceeds in strictly gated phases. Each phase must be built, tested, and verified before advancing to the next.
3. **Zero Data Destruction**: No existing database tables, rows, or operational records in Supabase will be dropped or truncated.
4. **Strict Real-Data Policy**: Dummy data, mock arrays, and simulated API metrics will be replaced with genuine connected-account data or clean empty/loading states.
5. **Multi-Tenant SaaS Mapping**: Existing hospital businesses (SBH Women, SBH Eye, SBH Skin, Digikhoj) will be seamlessly migrated as authorized workspaces under the primary client organization.

---

## 2. Architecture Mapping: Existing Modules ➔ NM Infotech Cloud

| Existing Module Path | Current Function | Target NM Infotech SaaS Module | Action Required |
| :--- | :--- | :--- | :--- |
| `src/modules/meta-ads/` | Meta Ads & Spend Hub | **Client Dashboard ➔ Advertising ➔ Meta Ads** | Keep active; connect to database cache for persistent campaign history. |
| `src/modules/social/` | Social Accounts Manager | **Client Dashboard ➔ Social Media ➔ Connected Accounts** | Expand into universal hub with 7 standard statuses for Meta, Google, LinkedIn, YouTube. |
| `src/modules/publishing/` | Content Studio & Claude AI | **Client Dashboard ➔ Social Media ➔ Create Post & AI Studio** | Wire multi-platform publishing adapters; connect real LLM Edge Function. |
| `src/modules/calendar/` | Publishing Calendar | **Client Dashboard ➔ Social Media ➔ Content Calendar** | Bind directly to `social_posts` table scheduled items. |
| `src/modules/reviews/` | Google Reviews | **Client Dashboard ➔ Google Suite ➔ Google Business Profile** | Connect live GMB API sync; add QR Gating portal & PDF standee flyer. |
| `src/modules/analytics/` | Analytics Module | **Client Dashboard ➔ Google Suite ➔ GA4 & Search Console** | Replace mock graphs with genuine Google Analytics & Search Console properties. |
| `src/modules/whatsapp/` | WhatsApp Campaigns | **Client Dashboard ➔ Automation Cloud ➔ WhatsApp Channels** | Connect Meta WhatsApp Cloud API credentials. |
| `src/modules/inbox/` | Unified Inbox | **Client Dashboard ➔ Overview ➔ Activity & Unified Inbox** | Populate from real Meta Page & Instagram comment webhooks. |
| `src/modules/tasks/` | Operational Kanban | **Client Dashboard ➔ Management ➔ Team Tasks** | Preserve working Supabase `tasks` integration. |
| `src/modules/businesses/` | Hospital Units | **Client Dashboard ➔ Management ➔ Workspaces / Locations** | Generalize from hospital units to multi-workspace client locations. |
| `src/modules/users/` | User Management | **Client Dashboard ➔ Management ➔ Team Members & Roles** | Connect to real Supabase `auth.users` and `organization_members`. |
| `src/modules/dashboard/` | Director Dashboard | **Client Dashboard ➔ Overview ➔ Executive Dashboard** | Query live metrics aggregation. |
| *New Module Needed* | *None* | **Client Dashboard ➔ Automation Cloud ➔ Visual Builder** | Implement React Flow visual workflow canvas (Reference Images 17–18). |
| *New Module Needed* | *None* | **Super Admin Dashboard (/admin)** | Implement SaaS business control center, client list, plan editor, MRR tracking. |
| *New Module Needed* | *None* | **Public Website & Billing Checkout** | Implement public landing page, pricing toggle, Razorpay/Stripe checkout (Reference Images 1–4). |

---

## 3. Phased Implementation Roadmap

```
PHASE 1: SaaS Database Schema & Non-Destructive Migrations
    │
    ▼
PHASE 2: Real Supabase Auth & Multi-Tenant Organization Engine
    │
    ▼
PHASE 3: Centralized Connected Accounts Hub & Provider Adapters
    │
    ▼
PHASE 4: Google Management Suite & Reputation Engine (Images 5-15)
    │
    ▼
PHASE 5: Visual Automation Builder (Make/Zapier Style - Images 17-18)
    │
    ▼
PHASE 6: AI Marketing Studio & Multi-Platform Social Publishing
    │
    ▼
PHASE 7: SaaS Billing, Invoicing & Super Admin Panel (Images 1-4)
    │
    ▼
PHASE 8: Production Hardening, Zero-Dummy Audit & Final Verification
```

---

### Phase 1: SaaS Database Schema & Non-Destructive Migrations
- **Objective:** Establish the complete PostgreSQL schema in Supabase without disturbing existing tables.
- **Tasks:**
  1. Author and execute `supabase/migrations/20261129_saas_core_schema.sql`:
     - Create `plans`, `plan_entitlements`, `subscriptions`, `payments`, `invoices`, `usage_records`.
     - Create `connected_accounts`, `oauth_connections`, `oauth_credentials`.
     - Create `social_posts`, `social_post_targets`, `media_assets`, `publish_jobs`.
     - Create `business_locations`, `business_reviews`, `analytics_properties`, `seo_properties`.
     - Create `workflows`, `workflow_nodes`, `workflow_edges`, `workflow_executions`.
     - Create `ai_requests`, `ai_usage`.
  2. Seed default subscription tiers:
     - `STARTER`: ₹6,000/yr (₹500/mo) — 2 users, 3 social accounts, 50 posts/mo, 3 workflows.
     - `PROFESSIONAL`: ₹10,000/yr (₹833/mo) — 5 users, 10 social accounts, 300 posts/mo, 15 workflows.
     - `BUSINESS`: ₹29,999/yr (₹2,500/mo) — 15 users, 25 social accounts, 1,000 posts/mo, 50 workflows.
     - `ENTERPRISE`: Custom limits, unlimited integrations, dedicated support.
  3. Verify Row Level Security (RLS) policies on all new tables.
- **Verification Gate:** Run automated schema inspection script; verify 0 errors and all existing rows preserved.

---

### Phase 2: Real Supabase Auth & Multi-Tenant Organization Engine
- **Objective:** Upgrade from mock profile switcher (`DEMO_PROFILES`) to production-grade Supabase Authentication.
- **Tasks:**
  1. Refactor `src/contexts/AuthContext.tsx` to wrap `supabase.auth.onAuthStateChange()`.
  2. Implement real Sign-Up, Login, Password Reset, and Logout flows.
  3. Create `OrganizationContext.tsx` to handle multi-tenant isolation and workspace switching.
  4. Build organization switcher dropdown in topbar.
  5. Migrate existing mock profiles to real Supabase auth users seamlessly.
- **Verification Gate:** Verify signup creates auth user + organization + owner membership; verify password check works; verify session persists across browser refresh.

---

### Phase 3: Centralized Connected Accounts Hub & Provider Adapters
- **Objective:** Deliver the unified Connected Accounts screen specified in `brain2.md` Section 6.
- **Tasks:**
  1. Consolidate `src/modules/social/SocialAccountsManager.tsx` into the universal Connected Accounts Hub.
  2. Implement standardized cards displaying Platform Logo, Profile Image, Name, External ID, Connected Date, and Last Sync.
  3. Enforce the 7 standard status badges: `CONNECTED`, `DISCONNECTED`, `EXPIRED`, `RECONNECT REQUIRED`, `PERMISSION ERROR`, `SYNC FAILED`, `PENDING AUTHORIZATION`.
  4. Build server-side token encryption for Meta, Google, and LinkedIn OAuth credentials.
  5. Add background token refresh worker logic.
- **Verification Gate:** Confirm connecting an account stores genuine verified credentials; confirm disconnecting revokes token; confirm expired token displays amber badge with Reconnect action.

---

### Phase 4: Google Management Suite & Reputation Engine (Reference Images 5–15)
- **Objective:** Implement the exact GMB automation, reviews, and insights workflows shown in the reference screenshots.
- **Tasks:**
  1. Build Location Picker modal (Reference Images 7–8) discovering all Google Business Profile listings.
  2. Build GMB Automation Dashboard (Reference Images 9–10) with verified listing card, automation tasks grid, MoM performance bar chart (Website Clicks, Phone Calls, Directions, Impressions), and tracked keywords input.
  3. Build Review Reply Settings (Reference Images 11–12) with Gating Portal Link (`/review/:id`), QR Code modal with PNG download, and printable flyer PDF generator.
  4. Implement AI Review Auto-Reply controls (Reference Images 13–15):
     - Positive reviews (4–5 ★) auto-reply toggle.
     - Negative reviews (1–3 ★) auto-reply toggle with `GOOGLE REMOVAL PROTECTION`.
     - AI Reply Tone (Friendly, Professional, Formal) and Length (Short, Medium, Long).
     - Target SEO keywords, products offered, and service areas context injection.
  5. Replace mock GA4 and Search Console charts with live property data connectors.
- **Verification Gate:** Confirm Google locations populate dynamically; confirm review sentiment routing works; verify QR code generates valid URL.

---

### Phase 5: Visual Automation Builder (Reference Images 17–18)
- **Objective:** Deliver a real Make/Zapier-style drag-and-drop workflow automation editor.
- **Tasks:**
  1. Install `@xyflow/react` (React Flow) dependency.
  2. Create `src/modules/automation/WorkflowBuilder.tsx` with zoom, pan, and minimap controls.
  3. Build App Trigger Selection Grid (Reference Image 17) with official app cards (Google Business, Meta Ads, Social Media, Webhook, Schedule).
  4. Build Event Selector Dropdown (Reference Image 18) supporting `New Post`, `New Review`, `New Review Multi Location`, `Campaign Budget Alert`, etc.
  5. Implement Condition Nodes (If/Else, Star Rating >= 4, Contains) and Action Nodes (Publish Post, AI Reply, Send WhatsApp, HTTP Webhook).
  6. Create execution runner service recording executions, node steps, and runtime logs in `workflow_executions`.
- **Verification Gate:** Test creating a 3-node workflow (GMB New Review ➔ If Rating >= 4 ➔ Auto-Reply); verify execution saves in database with status `SUCCESS`.

---

### Phase 6: AI Marketing Studio & Multi-Platform Social Publishing
- **Objective:** Connect real AI LLM APIs and implement multi-platform post publishing.
- **Tasks:**
  1. Create Supabase Edge Function `ai-generate` interfacing with Anthropic Claude / OpenAI / Gemini.
  2. Implement token usage tracker writing to `ai_requests` and deducting from organization's monthly allowance.
  3. Build platform-specific publishing adapters (`FacebookAdapter`, `InstagramAdapter`, `YouTubeAdapter`, `LinkedInAdapter`).
  4. Update `ContentStudio.tsx` to dispatch real API publishing jobs.
  5. Track per-destination status (`Published`, `Partially Published`, `Failed`) in `social_post_targets`.
- **Verification Gate:** Test generating an AI caption in Hindi and English; verify tokens are recorded; verify post publishes to connected Facebook page with live permalink returned.

---

### Phase 7: SaaS Subscriptions, Billing & Super Admin Panel (Reference Images 1–4)
- **Objective:** Complete the commercial SaaS billing engine and protected Super Admin dashboard.
- **Tasks:**
  1. Build Public Pricing & Checkout page (Reference Images 1–3) with Monthly/Yearly toggle, discount badge, coupon code validation (`WELCOME` - 5%), and Razorpay/Stripe checkout.
  2. Implement automated GST B2B Invoice generator (Reference Image 4) producing printable tax invoices with SKU, tax breakup, and grand total.
  3. Create isolated Super Admin portal (`/admin`):
     - SaaS health metrics: Total Clients, Active Subscriptions, Churn, ARR, MRR.
     - Client management table with plan assignment, account suspension, and renewal extension.
     - Plan editor configuring prices, post limits, and AI credit allowances.
  4. Enforce subscription entitlement middleware on client dashboard features.
- **Verification Gate:** Test checkout with test Razorpay card; verify subscription activates; verify invoice renders accurately; verify Super Admin can upgrade or suspend tenant.

---

### Phase 8: Production Hardening, Zero-Dummy Audit & Final Verification
- **Objective:** Guarantee production readiness, cross-device responsiveness, and zero dummy data leakage.
- **Tasks:**
  1. Perform full codebase search for `demo`, `mock`, `dummy`, `sample`, `TODO`, `FIXME` and remove any remaining placeholders.
  2. Test all responsive breakpoints (Desktop, Laptop, Tablet, Mobile) ensuring zero horizontal scroll and proper touch targets.
  3. Run TypeScript strict type-check (`tsc -b`) and production bundle build (`vite build`).
  4. Conduct security review: Verify no secrets in frontend code, RLS active on all tables, HTTPS enforced.
- **Verification Gate:** Build passes in under 6 seconds; all 24 modules operate with real data or clean empty states; 100% of interactive buttons execute real operations.

---

## 4. Definition of Done (DoD) for Each Phase

A phase is considered **DONE** only when:
- [ ] TypeScript strict compilation passes with **0 errors and 0 warnings**.
- [ ] Backend tables and RLS policies are applied in Supabase.
- [ ] All interactive buttons and forms connect to real database operations or external APIs.
- [ ] No dummy data, fabricated stats, or hardcoded fallbacks are displayed.
- [ ] Loading spinners/skeletons, error states, and empty states are implemented.
- [ ] Responsive layouts work on mobile, tablet, and desktop viewports.
- [ ] Documentation is updated in corresponding markdown audit files.
