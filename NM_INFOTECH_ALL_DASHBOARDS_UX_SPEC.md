# NM INFOTECH AUTOMATION CLOUD — ALL DASHBOARDS UX SPECIFICATION

## 1. App Shell Standards
- **Sidebar (`src/layouts/Sidebar.tsx`):** `256px` desktop width, permission-filtered navigation groups, mobile drawer with backdrop, bottom profile summary.
- **Topbar (`src/layouts/Topbar.tsx`):** Global quick-nav search, business unit selector, notifications dropdown, quick `+ Create Post` CTA, user profile menu.
- **PageContainer (`src/layouts/PageContainer.tsx`):** `max-w-[1600px]`, `32px/1.2` H1 desktop (`26px` mobile), consistent spacing (`space-y-6`).
- **Shared UI Primitives (`src/components/ui/`):** `Button`, `Badge`, `Card`, `EmptyState`, `ErrorState`, `Skeleton`, `Modal`.

## 2. Dashboard Variants
1. **Company Owner / Director (`/dashboard`):** Executive KPIs (Spend, Leads, CPL, Overdue Tasks), Action Center, Channel Performance Trend (`DirectorAnalyticsSection`), Top Content, Recommendations.
2. **Marketing Manager (`/dashboard`):** Campaign budget utilization, content calendar, pending approvals, lead pipeline, team workload.
3. **Social / Content Staff (`/dashboard`):** Assigned content tasks, drafts due, publishing calendar, inbox assignments; billing/company financial controls hidden by `PermissionGuard`.
4. **CRM / Sales (`/leads`, `/contacts`, `/inbox`):** New/qualified leads, follow-ups, contact history.
5. **Read-Only Analyst (`/dashboard`):** Read-only metrics/reports (`Read-Only Analyst View` badge); mutating Create Content CTA hidden.
6. **Agency (`/businesses`, `/dashboard`):** Authorized client workspace switching; clears previous tenant state on switch.
7. **Founder Super Admin (`/admin`):** Separate layout (`SuperAdminPortal.tsx`) protected by `SuperAdminGuard`, MFA indicator, Feature Flags, Announcements, and Immutable Audit Trail.
