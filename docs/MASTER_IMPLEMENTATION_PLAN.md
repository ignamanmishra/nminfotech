# NM Infotech Automation Cloud — Master Implementation Plan

> **Product:** NM Infotech Automation Cloud  
> **Target Market:** India + International Enterprise & SMBs  
> **Source Directives:** `brain.md`, `brain2.md`, 18 Reference Screenshots  
> **Architecture:** Multi-Tenant Modular SaaS Platform  
> **Status:** Active Execution  

---

## 1. Executive Summary & Core Identity

NM Infotech Automation Cloud transforms the single-client marketing management portal into a production-ready, commercial, multi-tenant SaaS platform. 

It provides independent organizations (agencies, healthcare chains, retail brands, tech companies, e-commerce stores) with an all-in-one suite combining:
- **Publer/Buffer-style Social Media Management** (Facebook, Instagram, YouTube, LinkedIn, X, Threads)
- **Meta Ads Analytics & Lead Tracking Hub** (Real campaigns, leads, CPL, spend)
- **Google Business Profile & Reputation Engine** (Multi-location reviews, AI sentiment routing, neutral review invitations)
- **Make/Zapier-style Visual Workflow Automation** (Drag-and-drop triggers, conditions, and actions)
- **AI Marketing Studio** (Campaign copy, image ideas, captions, tone-adapted review replies)
- **Centralized Leads & CRM Funnel** (Multi-source capture, deduplication, Cratio/LeadSquared sync)
- **Enterprise Subscription & Super Admin Control** (Multi-tier plans, dynamic entitlements, Razorpay/Stripe billing, tenant audit logs)

---

## 2. Fundamental SaaS Domain Separation

To avoid common architectural traps, the system strictly separates these independent entities:

```
[SaaS User Identity] (auth.users / profiles)
       │
       ▼
 [Organization] (Customer company, e.g., 'Acme Corp', 'SBH Healthcare Group')
       │
       ├── [Subscription & Entitlements] (STARTER / PROFESSIONAL / BUSINESS / ENTERPRISE)
       │
       ├── [Workspaces] (Operational silos, e.g., 'North Region', 'Retail Division')
       │         │
       │         ├── [Businesses / Brands] (Public facing brand identities)
       │         │
       │         └── [Workspace Members & Roles] (Owner, Admin, Editor, Approver, Analyst, Viewer)
       │
       └── [Integration Connections] (OAuth credentials, e.g., Google or Meta Login)
                 │
                 └── [Connected Assets] (Individual Page, Ad Account, IG Handle, GMB Location, GA4 Property)
```

---

## 3. Master Phased Implementation Roadmap

### Phase 0: Complete Technical Audit & Architecture Baseline
- Audit existing codebase, dependencies, database schema, and assets.
- Map 18 reference screenshots to modular UI components.
- Establish documentation baseline (`docs/`).

### Phase 1: Database & Multi-Tenant Foundation
- Apply comprehensive PostgreSQL schema migrations in Supabase:
  - `organizations`, `organization_members`, `workspaces`, `businesses`, `brands`
  - `plans`, `plan_features`, `plan_entitlements`, `subscriptions`, `invoices`, `payments`
  - `integration_connections`, `connected_assets`, `asset_permissions`
  - `social_posts`, `campaigns`, `leads`, `reviews`, `workflows`, `audit_logs`
- Enforce tenant isolation via Supabase Row Level Security (RLS) policies.

### Phase 2: SaaS Authentication & Onboarding
- Public marketing and conversion pages (Home, Features, Pricing, Login, Register, Forgot Password).
- Supabase Auth integration with email/password and session management.
- Multi-step customer onboarding wizard (Create Organization ➔ Industry ➔ Workspace ➔ Plan Selection ➔ Dashboard).

### Phase 3: Super Admin & Subscription Engine
- Isolated Super Admin Panel (`/admin`) with secure role check (`platform_super_admin`).
- Real-time SaaS Metrics: MRR, ARR, active organizations, churn, integration health.
- Dynamic Plan Editor & Entitlement Manager (Team seats, connected assets, AI credits, workflow runs).
- Manual overrides: trial extensions, 100% discount coupons, VIP access.

### Phase 4: UI/UX & Main Dashboard
- Reusable, compact SaaS design system following reference images.
- Topbar Workspace & Organization Switcher.
- Unified Cross-Platform Analytics Dashboard querying real connected accounts or displaying truthful empty states.

### Phase 5: Existing Module Multi-Tenant Migration
- Migrate SBH Hospital units into Workspace/Location records under a default demonstration organization.
- Generalize Campaigns, Content Studio, Tasks, and Offline Marketing into tenant-aware modules.

### Phase 6: Integration Control Center & Asset Hub
- Universal OAuth provider framework (Meta, Google, YouTube, LinkedIn).
- Asset discovery and selective attachment modal respecting plan account slot limits.
- Asset status monitoring (7 standard statuses: `CONNECTED`, `DISCONNECTED`, `EXPIRED`, `RECONNECT REQUIRED`, `PERMISSION ERROR`, `SYNC FAILED`, `PENDING AUTHORIZATION`).

### Phase 7: Content Studio & Social Publishing
- Multi-platform post composer with format-specific preview cards.
- Publishing queue and background sync runner with partial-success handling and idempotency.
- Publishing calendar with monthly/weekly views.

### Phase 8: Reviews & Reputation Engine
- Multi-location Google Business Profile reviews sync.
- AI review reply assistant with tone and length parameters.
- Neutral review invitation link generator with QR download and flyer export (zero gating).

### Phase 9: Leads & CRM Module
- Multi-channel lead ingestion (Meta Ads, Website Webhooks, CSV).
- Visual Kanban deal pipeline with stages and assignment.
- Provider adapters for Cratio CRM and LeadSquared.

### Phase 10: AI Studio & Automation Builder
- Modular AI Studio (Captions, hashtags, ad copy, strategy).
- Drag-and-drop Visual Workflow Builder (React Flow canvas) with app trigger catalog, condition branches, and action nodes.
- Execution runner with runtime step logs and retry management.

### Phase 11: Production Verification & Hardening
- TypeScript compilation check (`tsc -b`).
- Full production bundle build (`vite build`).
- Cross-tenant RLS access tests.
