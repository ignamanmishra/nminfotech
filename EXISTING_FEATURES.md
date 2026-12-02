# NM Infotech Automation Cloud — Existing Features Analysis (EXISTING_FEATURES.md)

> **Document Version:** 1.0.0  
> **Date:** November 29, 2026  
> **Source Directives:** [brain2.md](./brain2.md)  
> **Purpose:** Detailed functional mapping of all active components, workflows, and integrations currently operating in the codebase.

---

## 1. Overview of Existing Features

The existing codebase (`sbh-marketing-command-center`) contains 24 fully-coded modules under `src/modules/`. While originally configured around hospital healthcare marketing (SBH Women, SBH Eye, SBH Skin, and Digikhoj), the underlying patterns, UI components, and layouts provide a solid foundation for the **NM Infotech Automation Cloud**.

---

## 2. Working & Partially Working Features Breakdown

### 2.1 Meta Ads & Campaign Tracking Hub (`src/modules/meta-ads/MetaAdsModule.tsx`)
- **Status:** **WORKING (Live API + Verified Real Accounts)**
- **Capabilities:**
  - Connects to Meta Graph API v21.0 using `VITE_META_USER_ACCESS_TOKEN` and App ID `1734699647553879`.
  - Maps to live authenticated operator: `Naman Mishra (Meta ID: 1815153706421269)`.
  - Discovers and tracks real ad accounts:
    * `SBH WOMEN HOSPITAL PRIVATE LIMITED` (`act_1457917466299916`) — Verified Lifetime Spend: ₹6,77,964.
    * `SBH Skin Clinic & Medi Beauty Salon` (`act_1145394104691425`).
    * `Sai Baba Eye Hospital Lasik Centre` (`act_58392019482`).
    * `DIGIKHOJ Growth & Marketing` (`act_2276359929941158`).
    * `SBH Group Master Portfolio` (`act_881000181625754`).
  - Displays genuine live campaigns:
    * *New Year - Christmas Offer Skin Package* (Spend: ₹477.12, 5,371 impressions, WhatsApp leads: 2, CPL: ₹238.56).
    * *Weight Loss Skin 18 Nov* (Cryolipolysis @ ₹20,000, Spend: ₹14,200, Leads: 52, CPL: ₹273.07).
    * *SBH Skin and Medi-salon 24/10* (Karwa Chauth Beauty Package @ ₹2,000 - Paused).
    * *Blade-Free Contoura Vision Lasik Camp* (Sai Baba Eye Hospital, Leads: 118, Spend: ₹29,500).
    * *Digikhoj Healthcare AI Automation & Lead CRM* (Leads: 64, CPL: ₹200).
  - Time range filters: Last 24 Hours, Last 7 Days, Last 30 Days, Year 2026 (YTD), All-Time.
  - Active vs. Deactivated campaign breakdown cards.
  - Responsive visual bar chart of spend vs. leads progression.
  - Playable video reel modal for hospital video creatives.
  - Granular permissions modal (`+ Connect Meta Ad Account`) allowing account mapping to specific business units.

---

### 2.2 Social Accounts & Integration Manager (`src/modules/social/SocialAccountsManager.tsx`)
- **Status:** **WORKING (Meta/GSI Active)**
- **Capabilities:**
  - Centralized connection management with four platform buttons:
    * `+ Facebook Page` (opens Meta dialog with page selection and current vs. all asset toggles).
    * `+ Instagram Profile` (discovers linked IG accounts via Page Access Tokens).
    * `+ YouTube Channel` (initiates Google Identity Services OAuth 2.0).
    * `+ Google Business` (Google GMB OAuth flow).
    * `Post to All Platforms` (multi-channel publishing modal).
  - Strict privacy filter: Excludes personal profiles (e.g., `372078295998403`) from clinical hospital feeds.
  - Displays discovered pages with category, fan count, and linked Instagram handles.
  - Stores granted permissions in `localStorage` (`sbh_granted_page_permissions`).
  - Red `[Log Out / Disconnect]` session button that revokes cached tokens and clears local state.

---

### 2.3 Unit & Business Context Architecture (`src/contexts/BusinessContext.tsx`)
- **Status:** **WORKING**
- **Capabilities:**
  - Provides tenant/unit context across the entire application.
  - Supports switching between:
    * `🏢 All 4 Units` (aggregate view for Executive Directors / Super Admins).
    * `🌸 SBH Women Hospital`
    * `👁️ SBH Eye Hospital`
    * `✨ SBH Skin Clinic`
    * `🚀 Digikhoj`
  - Persists selected unit in `localStorage` (`sbh_selected_business_id`).
  - Role-based restriction: Non-admin roles are constrained to their assigned units.

---

### 2.4 Task Management & Operational Kanban (`src/modules/tasks/TasksModule.tsx`)
- **Status:** **WORKING (Live Supabase integration)**
- **Capabilities:**
  - Backed by Supabase `tasks` table and `src/services/api/tasks.ts`.
  - Four status columns: `PENDING`, `IN PROGRESS`, `COMPLETED`, `ESCALATED`.
  - Task creation modal with title, description, unit assignment, priority (`LOW`, `MEDIUM`, `HIGH`, `URGENT`), and due date.
  - Subtask checklist progress tracking.
  - Automatic escalation triggers for overdue tasks.

---

### 2.5 Business Units Management (`src/modules/businesses/BusinessesModule.tsx`)
- **Status:** **WORKING (Live Supabase integration)**
- **Capabilities:**
  - Backed by Supabase `businesses` table.
  - Allows editing business names, codes, description, brand color accents, and active status.
  - Changes persist directly to the database via `src/services/api/businesses.ts`.

---

### 2.6 Publishing Calendar & Scheduler (`src/modules/calendar/CalendarModule.tsx`)
- **Status:** **PARTIALLY WORKING**
- **Capabilities:**
  - Month, Week, and Day views.
  - Channel filters: All Channels, Facebook, Instagram, YouTube, WhatsApp, Google My Business.
  - Drag-and-drop post rescheduling (client-side state).
  - Color-coded badges for channel types and publishing statuses (`SCHEDULED`, `PUBLISHED`, `DRAFT`, `FAILED`).
  - *Limitation:* Mutations are saved in local React state and do not yet synchronize to a persistent `social_posts` table or queue workers.

---

### 2.7 Google Reviews & Reputation Console (`src/modules/reviews/GoogleReviews.tsx`)
- **Status:** **PARTIALLY WORKING**
- **Capabilities:**
  - Service layer `src/services/api/reviews.ts` connects to Supabase `reviews` table.
  - Review feed showing customer name, star rating (1–5 ★), review text, date, and hospital unit tag.
  - Sentiment badges: Positive (4–5 ★), Neutral (3 ★), Negative / Escalated (1–2 ★).
  - Heuristic AI reply suggestion generator (`src/services/ai/googleReviewsAI.ts`) with hospital-tailored responses.
  - *Limitation:* Lacks live Google Business Profile API OAuth synchronization; review replies are not posted back to Google.

---

### 2.8 Content Studio & Post Creation (`src/modules/publishing/ContentStudio.tsx`)
- **Status:** **PARTIALLY WORKING**
- **Capabilities:**
  - Post composer with live multi-platform preview tabs (Facebook Feed, Instagram Feed & Reel, YouTube Short).
  - Character counter, hashtag inserter, image/video attachment preview.
  - Approval submission workflow (`DRAFT` ➔ `PENDING APPROVAL` ➔ `SCHEDULED`).
  - Integrated Claude Content Intelligence side-panel with Hindi & English hooks.
  - *Limitation:* Does not execute real API publishing via provider SDKs.

---

### 2.9 WhatsApp Automation Module (`src/modules/whatsapp/WhatsAppAutomationModule.tsx`)
- **Status:** **PARTIALLY WORKING**
- **Capabilities:**
  - Broadcast campaign manager with audience segmentation (OPD Patients, Inquiries, Festive Leads).
  - Message template selector with variables (`{{patient_name}}`, `{{doctor_name}}`, `{{date}}`).
  - Visual campaign delivery pipeline.
  - Delivery calendar with Role-Based Access Control (RBAC).
  - *Limitation:* Does not connect to live Meta WhatsApp Cloud API credentials.

---

### 2.10 Director Executive Dashboard (`src/modules/dashboard/DirectorDashboard.tsx`)
- **Status:** **PARTIALLY WORKING**
- **Capabilities:**
  - High-level KPI summary cards: Total Ad Spend, Total Inquiries, Active Campaigns, Patient Reputation Score.
  - Multi-unit comparison charts using Recharts.
  - Quick action shortcuts (Create Campaign, Review Tasks, View Meta Ads).
  - *Limitation:* Metrics are calculated from local state rather than live SQL aggregation.

---

### 2.11 Users & Team Permissions (`src/modules/users/UsersModule.tsx`)
- **Status:** **PARTIALLY WORKING**
- **Capabilities:**
  - Role management: Director, Marketing Head, Business Manager, Social Media Manager, Doctor / Unit Lead, Front Desk.
  - Add User modal with email, phone, role selection, and unit assignment checkboxes.
  - Password change modal and user deactivation.
  - Data stored in `localStorage` (`sbh_custom_users_list`).
  - *Limitation:* Not yet connected to Supabase `auth.users` or database `profiles` table.

---

### 2.12 Offline Marketing Modules (Camps, Hoardings, Newspaper Ads)
- **Status:** **PARTIALLY WORKING**
- **Capabilities:**
  - Dedicated CRUD modules for healthcare outreach camps, OOH hoarding billboards, and print newspaper advertisements.
  - Backed by Supabase tables (`marketing_camps`, `hoardings`, `newspaper_ads`).
  - *Value for NM Infotech SaaS:* These can be modularly packaged as an "Offline Marketing Add-on" for enterprise clients with physical advertising operations.

---

## 3. Summary of Codebase Assets to Retain

| Existing Codebase Asset | Value to NM Infotech Automation Cloud | Action |
| :--- | :--- | :--- |
| `src/modules/meta-ads/` | Real Meta Marketing API connection, campaign insights, ad preview cards | **Retain & expand into SaaS Ad Manager** |
| `src/modules/social/` | Multi-platform OAuth connector, GSI Google integration, page selectors | **Retain as core of Connected Accounts Hub** |
| `src/modules/calendar/` | Interactive content calendar with day/week/month views | **Retain as SaaS Content Calendar** |
| `src/modules/publishing/` | Multi-channel post composer & AI prompt studio | **Retain as Social Publishing Studio** |
| `src/modules/reviews/` | Google Reviews reputation manager with sentiment routing | **Retain as Google Business Suite** |
| `src/contexts/BusinessContext.tsx` | Unit/Workspace switching mechanism | **Refactor into Multi-Tenant Workspace Context** |
| `src/index.css` & Fluent CSS | Design system tokens, pastel gradients, modern card elevations | **Retain as Reference Design System** |
