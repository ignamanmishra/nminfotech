# Existing System Technical Audit (EXISTING_SYSTEM_AUDIT.md)

> **Audit Date:** November 29, 2026  
> **Environment:** Google Antigravity / Windows / Node.js  
> **Current Stack:** React 19 + TypeScript + Vite + Tailwind CSS + Lucide + TanStack Query + Supabase  

---

## 1. Codebase Structure & Frontend Architecture

```
src/
├── components/          # Reusable UI widgets, layout headers, modals
├── contexts/            # React Contexts (AuthContext, BusinessContext)
├── modules/             # Domain feature modules
│   ├── ai-assistant/    # Claude AI chat assistant
│   ├── analytics/       # Analytics graphs & metrics
│   ├── approvals/       # Creative approval queue
│   ├── audit-logs/      # System audit trail
│   ├── auth/            # Login, password reset
│   ├── businesses/      # Unit management
│   ├── calendar/        # Publishing calendar
│   ├── campaigns/       # Marketing campaigns master
│   ├── camps/           # Offline camps
│   ├── dashboard/       # Director dashboard
│   ├── hoardings/       # Outdoor hoardings tracking
│   ├── inbox/           # Unified messages inbox
│   ├── meta-ads/        # Meta Ads & Social hub
│   ├── newspaper-ads/   # Print media ads
│   ├── notifications/   # Alerts & notifications
│   ├── publishing/      # Content studio
│   ├── reviews/         # Google reviews
│   ├── settings/        # Settings & config
│   ├── social/          # Social accounts manager
│   ├── tasks/           # Team task kanban
│   ├── users/           # User administration
│   └── whatsapp/        # WhatsApp marketing
├── services/            # Backend & external API integrations
│   ├── ai/              # AI service connector
│   ├── api/             # Supabase data services
│   ├── integrations/    # Meta Graph API, Facebook OAuth, GMB
│   ├── saas/            # SaaS subscriptions & connected accounts
│   └── supabase/        # Supabase client singleton
├── types/               # TypeScript interfaces & enums
└── utils/               # Formatting, cn helpers, env validation
```

---

## 2. Status of Existing Capabilities

| Domain | File Path | Current Status | Findings & Hardcoded Dependencies |
| :--- | :--- | :--- | :--- |
| **Authentication** | `src/contexts/AuthContext.tsx` | Partially Working | Currently uses simulated profiles (`DEMO_PROFILES`) with quick-login pills for testing. Needs upgrade to official Supabase Auth (`supabase.auth.signInWithPassword` & session listeners). |
| **Business Scope** | `src/contexts/BusinessContext.tsx` | Working | Manages hospital unit selection (`sbh-women`, `sbh-eye`, `sbh-skin`, `sbh-digikhoj`). Needs generalization to multi-workspace client organization model. |
| **Meta Ads & Posts** | `src/modules/meta-ads/MetaAdsModule.tsx` | Working (Cleaned) | Zero dummy data enforced. Connect modal supports 1-click Facebook OAuth and manual credentials. Unit isolation intact. |
| **Social Accounts** | `src/modules/social/SocialAccountsManager.tsx` | Working (Cleaned) | Displays discovered assets with clean empty state when disconnected. |
| **Tasks Kanban** | `src/modules/tasks/TasksModule.tsx` | Working | Directly connects to Supabase `tasks` table with active CRUD and status changes. |
| **Campaigns** | `src/modules/campaigns/CampaignsModule.tsx` | Working | Connects to Supabase `campaigns` table with filtering and creation workflows. |
| **Google Reviews** | `src/modules/reviews/ReviewsModule.tsx` | Working | Displays reviews with sentiment breakdown, filter tabs, and reply composition. Needs neutral invitation flyer generator. |
| **Content Studio** | `src/modules/publishing/ContentStudio.tsx` | Partially Working | Composer UI with media preview. Needs multi-platform variant adapters and publishing queue persistence. |
| **Visual Workflow** | *None* | Missing | Needs React Flow visual drag-and-drop builder with app directory and execution engine. |
| **Super Admin** | *None* | Missing | Needs dedicated `/admin` control center for MRR, client management, plan configuration, and entitlement grants. |
| **Public Landing**| *None* | Missing | Needs public pages (Home, Features, Pricing, Registration) for new SaaS customers. |

---

## 3. Database & Supabase State

- Existing migrations:
  - `20261128_initial_schema.sql` (Profiles, businesses, tasks, campaigns, camps, hoardings)
  - `20261128_meta_ads_and_posts.sql` (Ad accounts, campaigns, ads, posts, comments)
  - `20261129_saas_core_schema.sql` (Organizations, workspaces, plans, subscriptions, connected accounts, reviews, workflows)
- Non-destructive execution: All new tables augment the existing schema; existing hospital records are preserved as default workspace entries.

---

## 4. Hardcoded SBH Dependencies to Generalize

1. Business units (`sbh-women`, `sbh-eye`, `sbh-skin`, `sbh-digikhoj`) must become dynamic workspaces belonging to an organization.
2. Hospital-specific branding ("SBH Group of Hospitals") in the topbar and login page must be dynamic based on the active organization profile.
3. Offline marketing modules (Camps, Hoardings, Newspaper Ads) will remain available as an optional "Field & Offline Marketing" module bundle for organizations that need them.
