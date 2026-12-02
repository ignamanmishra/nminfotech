# NM Infotech Automation Cloud — Missing Features Analysis (MISSING_FEATURES.md)

> **Document Version:** 1.0.0  
> **Date:** November 29, 2026  
> **Source Directives:** [brain2.md](./brain2.md) (Sections 2, 5, 6, 9–18)  
> **Purpose:** Comprehensive gap analysis identifying every missing module, architectural capability, and integration required for enterprise SaaS readiness.

---

## 1. High-Level Architectural Gap Summary

`brain2.md` specifies an **Enterprise Multi-Tenant SaaS Automation Platform** combining:
1. **Publer/Buffer-style Social Management & Publishing**
2. **Make/Zapier-style Visual Automation Builder**
3. **Marketing & Advertising Analytics (Meta Ads, GA4, GSC, YouTube, LinkedIn)**
4. **AI-Powered Marketing Studio**
5. **Multi-Tenant SaaS Subscription, Billing & Super Admin Engine**

The current codebase is an internal single-tenant marketing command center. Below is the itemized gap catalog.

---

## 2. Itemized Missing Features Catalog

### 2.1 Public SaaS Website & Conversion Funnel (brain2.md Section 5)
*Current Status: ❌ NOT IMPLEMENTED*
- **Landing Page**: Public hero section displaying product value proposition (as shown in Reference Image 16: *"Turn Happy Customers Into Powerful Google Reviews & Automated Growth"*).
- **Interactive Pricing Matrix**: Monthly vs. Annual toggle with discount badge (Reference Image 2: *"SAVE 50%"*).
- **Self-Service Checkout**: Plan selection modal with billing address, coupon code validation (Reference Image 3: `WELCOME` coupon - 5% discount), and payment gateway integration.
- **Formal Invoicing Preview**: Auto-generated B2B GST tax invoice with SKU, rate, discount, CGST/SGST breakdown (Reference Image 4).
- **Public GMB Review Gating Portal**: External-facing portal URL (`/review/:id`) for customer review generation with 4+ star routing to Google Maps and private capture for 1–3 stars (Reference Image 11–12).

---

### 2.2 SaaS Multi-Tenant Organization & Real Auth (brain2.md Sections 3, 17, 23)
*Current Status: ❌ NOT IMPLEMENTED*
- **Real Supabase Auth Integration**:
  - Replace mock `DEMO_PROFILES` with `supabase.auth.signUp()` and `signInWithPassword()`.
  - Password encryption using Argon2id / bcrypt.
  - Email verification workflow and password reset links.
  - Multi-Factor Authentication (MFA) via TOTP / Authenticator App.
  - Session refresh tokens and secure HTTP-only cookie support.
- **Organization & Workspace Management**:
  - `organizations` table representing client companies.
  - `organization_members` mapping users to organizations with roles (`Owner`, `Admin`, `Member`, `Viewer`).
  - Organization switcher in header (allowing agency users to manage multiple clients).
  - Row Level Security (RLS) strictly isolating tenant data (`organization_id`).

---

### 2.3 Super Admin Control Center (brain2.md Section 18)
*Current Status: ❌ NOT IMPLEMENTED*
- **Isolated Super Admin Portal** (`/admin`):
  - Accessible only to authorized global admins with verified MFA.
- **SaaS Business Health Dashboard**:
  - Total Clients, Active Subscriptions, Expired Accounts, Churn Rate.
  - Monthly Recurring Revenue (MRR) and Annual Recurring Revenue (ARR).
  - Automation execution counts, failed job queue status.
- **Client Management Table**:
  - Organization name, owner email, plan name, renewal date, user usage, social accounts connected, account status (`ACTIVE`, `SUSPENDED`, `CANCELLED`).
  - Super Admin Actions: *Assign Plan*, *Extend Subscription*, *Suspend Tenant*, *View Billing History*.
  - Audited "View as Client" temporary impersonation mode.
- **Plan & Entitlement Editor**:
  - Super Admin UI to create and edit subscription tiers, set monthly/annual pricing, configure user limits, post limits, automation execution limits, and AI credit allowances.

---

### 2.4 SaaS Subscription & Entitlements Engine (brain2.md Section 17)
*Current Status: ❌ NOT IMPLEMENTED*
- **Backend Entitlement Enforcer**:
  - Enforce limits: Max Users, Max Social Accounts, Max Posts per Month, Max Workflows.
  - When limit is reached, display upgrade prompt with plan comparison modal.
- **Payment Gateway Integrations**:
  - **Razorpay**: Indian market checkout, UPI intent, Netbanking, Recurring Subscriptions, Webhook verification (`payment.captured`, `subscription.charged`).
  - **Stripe**: International checkout, Customer Portal, Webhook verification (`invoice.paid`, `customer.subscription.updated`).
- **Subscription Lifecycle Management**:
  - Grace period handler (7-day read-only mode after expiration).
  - Automatic invoice PDF generation and email dispatch.

---

### 2.5 Centralized Connected Accounts Hub (brain2.md Section 6)
*Current Status: ⚠️ PARTIALLY WORKING (Needs Expansion)*
- **Supported Providers**:
  - Meta (Facebook Pages, Instagram Business, Meta Ads) — *Present, needs long-lived token exchange worker*.
  - Google (Google Business Profile, Google Analytics 4, Search Console, YouTube) — *Google GSI present, needs backend token store*.
  - LinkedIn (Organization Pages, LinkedIn Ads) — *Missing*.
- **Standardized Account Connection Cards**:
  - Display Platform Logo, Account Image, Account Name, External ID, Connected By, Connected Date, Last Sync Date.
  - Seven Standard Connection Status Badges:
    1. `CONNECTED` (Green)
    2. `DISCONNECTED` (Gray)
    3. `EXPIRED` (Amber)
    4. `RECONNECT REQUIRED` (Red)
    5. `PERMISSION ERROR` (Red)
    6. `SYNC FAILED` (Amber)
    7. `PENDING AUTHORIZATION` (Blue)
- **Token Security**:
  - AES-256 encryption at rest for OAuth access and refresh tokens.
  - Automatic background token refresher service before expiration.

---

### 2.6 Visual Automation Builder (Make / Zapier Style) (brain2.md Section 15)
*Current Status: ❌ NOT IMPLEMENTED (Reference Images 17 & 18)*
- **React Flow Canvas**:
  - Interactive drag-and-drop workflow canvas with zoom, pan, and minimap.
  - Node connection lines (edges) with condition branches.
- **Trigger Nodes** (Reference Image 17–18):
  - Google My Business (*New Post*, *New Review*, *New Review Multi-Location*).
  - Meta Ads (*Campaign Budget Alert*, *New Lead Generated*).
  - Social Media (*New Comment*, *New Direct Message*).
  - Schedule Trigger (*Cron / Daily / Weekly at HH:MM*).
  - Inbound Webhook Trigger (Unique webhook URL with HMAC validation).
- **Condition Nodes**:
  - If/Else, Greater Than, Less Than, Equals, Contains, Sentiment Filter (Star Rating >= 4).
- **Action Nodes**:
  - Publish Social Post (Facebook, Instagram, LinkedIn, YouTube).
  - Fetch Meta Ads Metrics / GA4 Metrics.
  - Generate AI Review Reply / AI Social Caption.
  - Send WhatsApp Message (Template / Custom).
  - Send Email Notification / Internal Escalation.
  - Generic HTTP Request / Outbound Webhook.
- **Workflow Execution Engine**:
  - Async execution runner with execution ID, start/end timestamps, node execution tree, input/output data, and error trace.
  - Failed execution retry logic.

---

### 2.7 Multi-Platform Social Publishing Engine (brain2.md Section 9)
*Current Status: ⚠️ PARTIALLY WORKING (Studio UI exists; API publishing missing)*
- **Platform Adapters**:
  - `FacebookAdapter`: Graph API `/me/feed` and `/me/photos` endpoints.
  - `InstagramAdapter`: Instagram Graph API 2-step container publishing (`/media` + `/media_publish`) for single photos, carousels, and reels.
  - `YouTubeAdapter`: YouTube Data API v3 `videos.insert` with resumable upload protocol.
  - `LinkedInAdapter`: Community Management API `rest/posts` endpoint with rich media assets.
- **Publishing Status Tracker**:
  - Destination-by-destination status (`Published`, `Partially Published`, `Failed`, `Queued`).
  - Provider confirmation validation (post permalink URL and provider post ID).

---

### 2.8 Google Business Profile Suite (brain2.md Section 10 & Reference Images 5–15)
*Current Status: ⚠️ PARTIALLY WORKING*
- **Multi-Location Sync** (Reference Image 7–8):
  - Discover all authorized GMB locations and allow single or multi-location selection.
- **Automated Review Management** (Reference Image 9–14):
  - Periodic polling of Google Reviews via Google Business Profile API.
  - Auto-Reply to Positive Reviews (4–5 ★) with custom tone (Friendly, Professional, Formal) and length (Short, Medium, Long).
  - Auto-Reply to Negative Reviews (1–3 ★) with *Google Removal Protection* toggle.
  - Target SEO keywords, products offered, and service areas injected into AI review drafts.
- **GMB Insights Performance Dashboard** (Reference Image 9–10):
  - Month-over-Month (MoM) Bar Chart: Website Clicks, Phone Calls, Direction Requests, Search Impressions.
  - Tracked Local Keywords ranking matrix.

---

### 2.9 Google Analytics 4 (GA4) & Search Console (GSC) Modules (brain2.md Sections 11 & 12)
*Current Status: ❌ NOT IMPLEMENTED (Currently hardcoded mock charts)*
- **GA4 Module**:
  - Connect Google Account ➔ Select GA4 Property ID.
  - Active Users, Sessions, Views, Engagement Rate, Traffic Sources, Top Landing Pages, Devices.
- **Search Console Module**:
  - Connect Google Account ➔ Select Verified Domain / URL Prefix.
  - Clicks, Impressions, Average CTR, Average Position.
  - Top Search Queries table, Top Performing Pages, Country breakdown.

---

### 2.10 AI Marketing Studio & Usage Metering (brain2.md Section 16)
*Current Status: ⚠️ PARTIALLY WORKING (Prompts exist; real API & metering missing)*
- **Real LLM Integration**:
  - Connect Anthropic Claude 3.5 Sonnet / OpenAI GPT-4o / Google Gemini 2.0 via secure server-side Edge Functions.
- **Studio Tools**:
  - Caption & Hashtag Generator with tone and platform presets.
  - Ad Copy Generator (Primary text, Headline, Description for Meta Ads).
  - Brand Voice Profiles (persisted guidelines, tone, prohibited phrases).
  - Bilingual Generation (English & Hindi).
- **AI Credit & Usage Tracking**:
  - Track prompt tokens, completion tokens, model used, estimated cost.
  - Deduct credits from the organization's monthly subscription allowance.

---

## 3. Prioritized Missing Features Matrix

| Feature | Category | Priority | Difficulty | Dependencies |
| :--- | :--- | :--- | :--- | :--- |
| **Multi-Tenant SaaS Database Schema** | Architecture | **P0 (Critical)** | Medium | Supabase SQL Migration |
| **Real Supabase Auth & Org Management** | Security / Auth | **P0 (Critical)** | Medium | Supabase Auth API |
| **Subscription & Plan Entitlements** | Billing | **P1 (High)** | Medium | Database Schema |
| **Connected Accounts Standardized Hub** | Integrations | **P1 (High)** | High | Meta & Google OAuth |
| **Visual Automation Builder Canvas** | Automation | **P1 (High)** | High | `@xyflow/react` |
| **Google Business Suite (Locations/Reviews/QR)** | Marketing | **P1 (High)** | High | Google OAuth |
| **Social Publishing Adapters (FB, IG, LI, YT)** | Publishing | **P2 (Medium)** | High | Provider App Approvals |
| **GA4 & Search Console Real Analytics** | Analytics | **P2 (Medium)** | Medium | Google APIs |
| **Super Admin Dashboard (/admin)** | Administration | **P2 (Medium)** | Medium | SaaS Database |
| **Public Landing Page & Checkout Funnel** | Growth | **P3 (Normal)** | Low | UI Components |
