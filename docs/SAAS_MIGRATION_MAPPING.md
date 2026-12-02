# SaaS Domain & Module Migration Mapping (SAAS_MIGRATION_MAPPING.md)

> **Directive:** Map every existing module, entity, and workflow to the generic multi-tenant architecture of **NM Infotech Automation Cloud**. Preserves 100% of existing functionality while enabling arbitrary client organizations.

---

## 1. Entity Migration Table

| Existing Entity | Scope | Target SaaS Entity | Migration Strategy |
| :--- | :--- | :--- | :--- |
| `businesses` table | Fixed list of 4 hospital units | `workspaces` & `businesses` | Existing SBH hospital units become workspaces under default Organization `org-sbh-group`. New organizations get their own custom workspaces. |
| `profiles` table | Fixed leader roles (Doctor, Director) | `profiles` & `organization_members` | Decouples system role from hospital department. Users hold generic roles: `OWNER`, `ADMIN`, `EDITOR`, `APPROVER`, `ANALYST`, `VIEWER`. |
| `tasks` table | Hospital tasks scoped by `business_id` | `tasks` scoped by `organization_id` & `workspace_id` | Retains all existing task fields (`title`, `assignee`, `priority`, `status`); adds `workspace_id` foreign key. |
| `campaigns` table | Hospital campaigns | `campaigns` scoped by `organization_id` | Reusable for any marketing campaign type (Product Launch, Festive Offer, Healthcare OPD, etc.). |
| `meta_ads` & `meta_posts` | Mapped to `business_id` | Mapped to `connected_assets.id` and `workspace_id` | Connected assets represent verified external ad accounts and Facebook pages. |
| `camps`, `hoardings`, `newspaper_ads` | Hospital specific offline assets | `offline_marketing` suite | Preserved as specialized modules available to organizations with the `OFFLINE_MARKETING` plan entitlement. |

---

## 2. Navigation & Experience Mapping

The platform serves 3 distinct experiences:

```
1. Public Web Experience (Non-Authenticated)
   ├── / (Home / Landing Page)
   ├── /features (Product Tour)
   ├── /pricing (Subscription Plans & Tiers)
   ├── /login (SaaS Auth Login)
   └── /register (Self-Serve Registration & Onboarding)

2. Customer Workspace Experience (/app)
   ├── Overview (Dashboard, Activity Feed)
   ├── Social Media (Connected Accounts, Content Studio, Calendar, Published, Failed)
   ├── Advertising (Meta Ads Hub, Campaigns, Spend & CPL)
   ├── Google Suite (Google Business Profile, Locations, Reviews, GA4, Search Console)
   ├── Leads & CRM (Funnel, Kanban Deal Pipeline, Cratio/LeadSquared Sync)
   ├── Automation Cloud (Visual Workflow Builder, Execution Logs, Templates)
   ├── AI Marketing Studio (Content Generator, Ad Copy, Review Replies)
   ├── Offline Marketing (Optional: Camps, Hoardings, Print Ads)
   └── Management (Workspaces, Team & Roles, Billing, Invoices, Settings)

3. Super Admin SaaS Control Center (/admin)
   ├── Executive Overview (MRR, Active Orgs, Churn, Integration Health)
   ├── Organization Manager (Client search, suspension, entitlement adjustments)
   ├── Plan & Entitlement Editor (Tier pricing, limits, feature toggles)
   ├── Coupon & Discount Engine (Promo codes, manual VIP grants)
   └── Platform Logs & System Audit (Worker health, webhook deliveries, error logs)
```
