# NM Infotech Automation Cloud — Master Project Audit (PROJECT_AUDIT.md)

> **Document Version:** 1.0.0  
> **Date of Audit:** November 29, 2026  
> **Audited By:** Principal Software Architect & Senior Engineering Team  
> **Source Directives:** [brain2.md](./brain2.md) & [brain.md](./brain.md)  
> **Repository Context:** `c:\Users\itsbh\Desktop\Naman Mishra\Web Project\AI Automation`  
> **Operating Mode:** Audit & Diagnostic Only — No Codebase Overwriting  

---

## 1. Executive Summary

This audit evaluates the current condition of the **NM Infotech Automation Cloud** (built upon the `sbh-marketing-command-center` codebase) against the product directives defined in `brain2.md` and the 18 uploaded reference images.

### Key Audit Findings:
1. **Core Technical Stack is Sound**: The frontend is built on **React 18.3**, **Vite 6.4**, **TypeScript 5.7 (strict)**, and **Tailwind CSS 4.0** with `@tanstack/react-query`, `lucide-react`, and `recharts`. The project builds cleanly with zero compilation errors (`tsc -b && vite build` completed in 5.27s).
2. **Live Backend Connectivity Confirmed**: Supabase connection to `https://fdpkflazswamyvcfrvbm.supabase.co` is **live and functional**. Basic tables (`organizations`, `businesses`, `campaigns`, `tasks`, `reviews`, `meta_ads`) exist, but **none of the multi-tenant SaaS subscription, billing, workflow, or connected accounts tables** required by `brain2.md` exist yet.
3. **Data Authenticity Status**:
   - Meta Ads & Facebook Graph API integration has verified real live assets (`act_1457917466299916`, `Sai Baba Women's Hospital`, `Sai Baba Eye Hospital`, `SBH Skin Clinic`, `Digikhoj`).
   - However, **16 out of 24 frontend modules currently rely on in-memory React state, mock arrays, or local storage** without persisting to Supabase or fetching from official third-party APIs.
4. **Authentication & Authorization**: Currently driven by a mock profile switcher (`DEMO_PROFILES` in `src/constants/profiles.ts`) stored in `localStorage`. There is no real Supabase Auth session, no password verification, no self-service sign up, and no isolated Super Admin login.
5. **Architectural Gap**: The current implementation represents a **single-organization enterprise command center** (configured for SBH Group & Digikhoj) rather than a **multi-tenant SaaS platform** with subscription tiers (Starter, Pro, Business, Enterprise), Super Admin billing control, and Publer/Make-style automation.

---

## 2. Technology Stack & Environment Configuration

| Layer | Current Technology | Version | Health Status | Compatibility with brain2.md |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend Framework** | React + Vite + TypeScript | React 18.3, Vite 6.4 | ✅ Excellent (Builds in 5.27s) | 100% Compatible |
| **Styling & Design** | Tailwind CSS 4 + Custom Fluent CSS | `@tailwindcss/vite` | ✅ Clean & Modern (`#7065f0`) | 100% Compatible with Reference Images |
| **Routing** | React Router DOM | `v7.0.2` | ✅ Functional | Needs SaaS Public / Client / Admin Split |
| **State Management** | React Context + TanStack React Query | React Query v5 | ⚠️ Partially Utilized | Needs expansion across all modules |
| **Form Handling** | React Hook Form + Zod | `react-hook-form v7`, `zod v3` | ✅ Installed & Available | Good |
| **Charts & Data Viz** | Recharts | `v2.15.0` | ✅ Functional | Reusable for GA4, GSC, Meta analytics |
| **Icons** | Lucide React | `v1.16.0` | ✅ Comprehensive Icon Set | 100% Compatible |
| **Database** | PostgreSQL via Supabase | Supabase JS `v2.47.10` | ⚠️ Live Connection OK; Schema Incomplete | Needs 25+ new SaaS tables |
| **Workflow Engine** | *None installed* | - | ❌ Missing | Requires `@xyflow/react` (React Flow) |
| **Payment Gateway** | *None installed* | - | ❌ Missing | Requires Razorpay & Stripe SDKs |

### Environment Variables Audit (`.env`):
- `VITE_SUPABASE_URL`: Connected to `https://fdpkflazswamyvcfrvbm.supabase.co` (Verified).
- `VITE_SUPABASE_ANON_KEY`: Set and active (Verified).
- `VITE_META_APP_ID`: `1734699647553879` (Verified).
- `VITE_META_USER_ACCESS_TOKEN`: Configured, but subject to Meta's short-lived user token expiration (requires official OAuth exchange).
- **Missing Required Variables**:
  - `VITE_GOOGLE_CLIENT_ID` (for Google Identity Services OAuth)
  - `VITE_RAZORPAY_KEY_ID` (for Indian SaaS subscriptions)
  - `VITE_STRIPE_PUBLISHABLE_KEY` (for International SaaS subscriptions)
  - `CLAUDE_API_KEY` / `OPENAI_API_KEY` (must be server-side Edge Functions only)

---

## 3. Comprehensive Module-by-Module Audit

Each of the 24 modules in `src/modules/` has been inspected for:
1. Functional state (`WORKING`, `PARTIALLY WORKING`, `NOT WORKING`, `NOT IMPLEMENTED`, `NEEDS REFACTORING`).
2. Data backing (Live Supabase, Live Graph API, LocalStorage, or Hardcoded Mock).
3. Disconnected buttons and placeholder handlers.

| Module Path | Primary Route | Current Status | Data Backing | Disconnected Buttons / Unimplemented Operations |
| :--- | :--- | :--- | :--- | :--- |
| `modules/auth/Login.tsx` | `/login` | **PARTIALLY WORKING** | Hardcoded `DEMO_PROFILES` array | "Hospital Leader Quick Login" bypasses authentication; no password check; no signup flow; no MFA. |
| `modules/dashboard/DirectorDashboard.tsx` | `/` | **PARTIALLY WORKING** | Hardcoded mock stats & static lists | Metric card click drill-downs are static; "Export Executive Brief" generates mock alert; time filters don't query DB. |
| `modules/campaigns/CampaignsModule.tsx` | `/campaigns` | **PARTIALLY WORKING** | Hybrid (Supabase `campaigns` table + fallback) | "Create Campaign" modal updates local state but does not trigger ad platform publishing. Budget sliders don't update Meta API. |
| `modules/publishing/ContentStudio.tsx` | `/publishing` | **PARTIALLY WORKING** | In-memory React state | "Schedule Post" and "Publish Now" push to local state; does NOT call Facebook, Instagram, or YouTube publishing APIs. |
| `modules/publishing/ClaudeContentIntelligence.tsx` | Embedded in Studio | **PARTIALLY WORKING** | LocalStorage + Static AI Prompts | "Generate AI Ideas" uses hardcoded templates; does not call live Anthropic Claude API; tokens are not metered. |
| `modules/calendar/CalendarModule.tsx` | `/calendar` | **PARTIALLY WORKING** | In-memory state (8 mock items) | Drag-and-drop schedule dates update local state only; does not sync with Google Calendar or social queue. |
| `modules/social/SocialAccountsManager.tsx` | `/social`, `/integrations` | **WORKING (Meta/GSI active)** | Hybrid (Meta Graph API + GSI SDK + LocalStorage) | Facebook & Meta Ads connection is live; Google GSI button initializes; LinkedIn button is a stub; YouTube upload is stubbed. |
| `modules/meta-ads/MetaAdsModule.tsx` | `/meta-ads` | **WORKING** | Hybrid (Live Graph API + Cached Scraped Accounts) | Real campaigns (`act_1457917466299916`), spend (₹477, ₹14k), and leads are real; "Create Ad" button is a view-only connector. |
| `modules/whatsapp/WhatsAppAutomationModule.tsx` | `/whatsapp`, `/automation` | **PARTIALLY WORKING** | In-memory state + LocalStorage | "Send Broadcast" updates UI toast; no live WhatsApp Cloud API or Twilio credentials connected; calendar RBAC is local. |
| `modules/inbox/UnifiedInbox.tsx` | `/inbox` | **PARTIALLY WORKING** | In-memory mock conversation threads | "Send Reply" updates local comments state; does not execute Graph API comment postback or WhatsApp outbound message. |
| `modules/reviews/GoogleReviews.tsx` | `/reviews` | **PARTIALLY WORKING** | Hybrid (Supabase `reviews` + mock) | "AI Draft Reply" uses local heuristic keyword logic; does NOT query live Google Business Profile API; "Send Reply" is local. |
| `modules/camps/CampsModule.tsx` | `/camps` | **PARTIALLY WORKING** | Supabase `marketing_camps` API | CRUD forms work locally with Supabase service, but offline event check-in workflows are static. |
| `modules/hoardings/HoardingsModule.tsx` | `/hoardings` | **PARTIALLY WORKING** | Supabase `hoardings` API | Physical OOH location manager; vendor payment tracking buttons are display-only. |
| `modules/newspaper-ads/NewspaperAdsModule.tsx` | `/newspaper-ads` | **PARTIALLY WORKING** | Supabase `newspaper_ads` API | Print ad tracking works in local state; circulation audit metrics are hardcoded. |
| `modules/tasks/TasksModule.tsx` | `/tasks` | **WORKING** | Supabase `tasks` API | Task creation, status columns (Kanban), priority badges, and checklist toggles function with Supabase client. |
| `modules/approvals/ApprovalCenter.tsx` | `/approvals` | **PARTIALLY WORKING** | In-memory mock approvals list | "Approve" and "Reject" buttons alter local array; do not write to audit log or update campaign release state. |
| `modules/notifications/NotificationsModule.tsx` | `/notifications` | **PARTIALLY WORKING** | In-memory mock notifications | "Mark as read" updates local state; no WebSocket or Supabase Realtime subscription. |
| `modules/analytics/AnalyticsModule.tsx` | `/analytics` | **NEEDS REFACTORING** | Hardcoded mock charts | Shows fabricated graphs (website traffic, CTR, spend); must be replaced with genuine GA4, GSC, and Meta data. |
| `modules/reports/ReportsModule.tsx` | `/reports` | **PARTIALLY WORKING** | Static card generators | "Download PDF" generates a browser print trigger; does not aggregate live cross-platform metrics. |
| `modules/ai-assistant/AiAssistantModule.tsx` | `/ai-assistant` | **NEEDS REFACTORING** | Hardcoded response map | Chat interface uses static keyword regex instead of live LLM API; does not record token usage. |
| `modules/businesses/BusinessesModule.tsx` | `/businesses` | **WORKING** | Supabase `businesses` table | Displays 4 hospital units; edits persist to Supabase; color pickers and status toggles function properly. |
| `modules/users/UsersModule.tsx` | `/users` | **PARTIALLY WORKING** | LocalStorage + Mock array | "Add User" and "Change Password" write to localStorage; does not integrate with Supabase `auth.users`. |
| `modules/settings/SettingsModule.tsx` | `/settings` | **PARTIALLY WORKING** | In-memory state | System settings toggles (SMS alerts, email digest, 2FA) don't persist to a database settings table. |
| `modules/audit-logs/AuditLogsModule.tsx` | `/audit-logs` | **PARTIALLY WORKING** | Static mock logs | Table renders clean logs, but events are not auto-triggered from mutations in other modules. |

---

## 4. Identification of Dummy & Hardcoded Data Across the Codebase

In accordance with Section 7 of `brain2.md` (*"Strict Data Policy — No Dummy Data"*), the following areas must be refactored:

1. **`src/modules/analytics/AnalyticsModule.tsx`**:
   - Lines 30–120: Hardcoded traffic series (`visitors: 12400`, `pageViews: 38200`, `bounceRate: 42%`).
   - **Remedy**: Replace with Google Analytics Data API (GA4) property data or show the standard empty state: *"No Google Analytics property connected yet."*
2. **`src/modules/dashboard/DirectorDashboard.tsx`**:
   - Lines 60–140: Hardcoded conversion funnels and offline revenue numbers.
   - **Remedy**: Connect directly to Supabase queries for active campaigns, verified Meta spend, and Google review counts.
3. **`src/modules/inbox/UnifiedInbox.tsx`**:
   - Lines 40–110: Hardcoded patient messages (`"Dr. Sharma ki OPD timing..."`, `"Is cashless insurance available..."`).
   - **Remedy**: Populate exclusively from real Meta Page comments, Instagram comments, and WhatsApp inbound webhooks.
4. **`src/modules/calendar/CalendarModule.tsx`**:
   - Lines 90–160: 8 hardcoded calendar events.
   - **Remedy**: Bind directly to the `social_posts` table scheduled timestamps.
5. **`src/modules/ai-assistant/AiAssistantModule.tsx`**:
   - Lines 45–95: Pre-canned simulated AI replies.
   - **Remedy**: Wire to a real AI Edge Function with configurable API keys.

---

## 5. Non-Functional & Unconnected UI Operations

The following user interactions currently trigger no backend or external operation:

1. **"Schedule Post" / "Publish Now"** in `ContentStudio.tsx`:
   - *Current Action*: Adds an object to in-memory `posts` state.
   - *Required Action*: Insert row into `social_posts` and `social_post_targets`, invoke `publish_jobs` worker.
2. **"1-Click AI Auto-Reply"** in `GoogleReviews.tsx` and `MetaAdsModule.tsx`:
   - *Current Action*: Appends text to local `reply` field and displays a green toast.
   - *Required Action*: Submit review reply to Google My Business API / Meta Graph API comments endpoint, then update database record upon provider HTTP 200.
3. **"Send WhatsApp Broadcast"** in `WhatsAppAutomationModule.tsx`:
   - *Current Action*: Simulates progress bar and shows success alert.
   - *Required Action*: Verify template ID, check message quota against subscription plan, call Meta Cloud API for WhatsApp.
4. **"Export Executive Brief" / "Download PDF"** in `ReportsModule.tsx`:
   - *Current Action*: Triggers `window.print()`.
   - *Required Action*: Generate structured PDF export with verified reporting period and data freshness timestamp.
5. **"Apply Coupon" & "Proceed to Payment"** (as seen in Reference Image 3):
   - *Current Action*: Not yet implemented in the codebase.
   - *Required Action*: Calculate discounted price, create Razorpay / Stripe checkout session, verify webhook signature.

---

## 6. Architecture Mapping: Current vs. Required (brain2.md)

```
CURRENT ARCHITECTURE (SBH Command Center)        REQUIRED SAAS ARCHITECTURE (brain2.md)
==============================================    ================================================
Single Tenant (SBH Hospitals + Digikhoj)          Multi-Tenant SaaS (Unlimited Organizations & Workspaces)
Mock Profile Switcher (AuthContext.tsx)     --->  Official Supabase Auth (Sign-Up, Login, Sessions, MFA)
No Billing / Subscription Engine            --->  Entitlement Engine (Starter, Pro, Business, Enterprise)
No Super Admin App                          --->  Isolated Super Admin Dashboard (/admin)
Ad-hoc Automation (Local WhatsApp state)    --->  React Flow Visual Automation Builder (/automation/builder)
Ad-hoc Social (Local Post Studio)           --->  Publer/Buffer-style Multi-Platform Adapters & Queue
Direct Database Access                      --->  Versioned REST API (/api/v1/) with Tenant RLS Isolation
```

---

## 7. Audit Conclusion & Risk Assessment

- **Stability**: The application is highly stable, responsive, and aesthetically modern.
- **Risk Level**: **Medium-High** if uncoordinated changes are made; **Low** if an incremental, non-destructive migration plan is followed.
- **Top Priority**: Implement the multi-tenant SaaS schema and real Supabase Auth foundation without deleting existing hospital operational workflows.
