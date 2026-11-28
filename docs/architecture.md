# SBH Marketing Command Center — Architecture Blueprint

> Master Reference: [brain.md](../brain.md)

---

## 1. System Topology

```text
[ Browser Clients: Desktop & Mobile ]
                 |
                 v
   [ Cloudflare DNS & Pages CDN ]
                 |
                 v
   [ React 18 + TypeScript + Vite SPA ]
       |                            |
       | (Public Client Queries)    | (RPC / Signed Actions)
       v                            v
[ Supabase Auth & PostgreSQL ] <---> [ Supabase Edge Functions ]
  - Row Level Security (RLS)           - Third-party API Orchestration
  - Multi-business tenant filtering     - Server-side Secrets (Meta, Google, AI)
  - Audit logging triggers              - Webhook Ingestion & Idempotency
  - Storage Buckets (Proofs, Media)     - Scheduled Jobs (Reminders, Syncs)
```

---

## 2. Multi-Business Isolation Strategy

1. **Entity Ownership:** Every business-scoped record carries a `business_id` UUID foreign key referencing `public.businesses`.
2. **User Business Access:** Evaluated dynamically via `public.user_business_access`.
3. **Database Security (RLS):** Policies ensure users without global authorization (`super_admin`, `director`) can only select/insert/update rows belonging to their assigned `business_id` records.
4. **Frontend Scope Propagation:** Global `BusinessContext` maintains current selection (`all` or specific business UUID). All data query keys are automatically tagged with `['feature', selectedBusinessId]` for instant, clean cache invalidation when switching contexts.

---

## 3. Defense-in-Depth & Secrets Management

- **Client Bundle Protection:** Zero provider secret tokens, OAuth client secrets, or Supabase service-role keys are exposed in client builds.
- **Provider Adapters:** All third-party integrations (Meta Marketing API, Google Business Profile API, WhatsApp BSP API, OpenAI) reside strictly within server-side Edge Functions.
- **Audit Trails:** All modifications to ad budgets, public posts, review replies, and status escalations write an immutable record to `audit_logs`.
