# Dynamic Dashboard Data Flow Architecture
## NM Infotech Automation Cloud

### 1. Conceptual End-to-End Pipeline

All dashboard widgets, charts, and summary indicators strictly follow this tenant-isolated data pipeline:

```
[ Authenticated User (Supabase Auth / Session) ]
                   │
                   ▼
[ Organization Membership & RLS Context (Tenant Filter) ]
                   │
                   ▼
[ Active Selected Workspace (Unit Filter: e.g. sbh-women) ]
                   │
                   ▼
[ Authorized Selected Assets (Only explicitly checked Pages/Accounts) ]
                   │
                   ▼
[ Provider Live API / Synchronized Tables (meta_ads, social_posts, leads) ]
                   │
                   ▼
[ Metric Normalization Layer (directorDashboardService.ts) ]
                   │
                   ▼
[ Executive Dashboard Cards, Content Audit Table, AI Brief ]
```

---

### 2. Multi-Workspace Isolation Rules

- **Workspace Switching:** When switching from `sbh-women` to `sbh-eye`, all dependent hooks and queries automatically re-filter by `business_id = 'sbh-eye'`.
- **Global Overview ("All Businesses"):** Available only to global roles (`super_admin`, `director`). Aggregates metrics strictly across the current organization's authorized units.
- **Empty State Guarantee:** If a workspace has 0 connected accounts or 0 ad spend, the UI truthfully renders ₹0 and 0 leads, accompanied by a direct "+ Connect Account" action.
