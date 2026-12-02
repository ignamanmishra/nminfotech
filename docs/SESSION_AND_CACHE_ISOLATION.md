# Session & Client-Side Cache Isolation Specification
## NM Infotech Automation Cloud

### 1. TanStack Query Cache Boundaries

To guarantee multi-tenant security and prevent user-to-user data leakage:

1. **Query Keys Organization-Scoping:**
   - Format: `[tenantId, workspaceId, entityType, dateRange]`
   - Example: `['org-sbh-group', 'sbh-women', 'meta_ads', 'month']`
2. **Cache Eviction on Logout:**
   - `queryClient.clear()` is executed synchronously during the `logout()` procedure before route redirection.
   - All query subscriptions are terminated, preventing background refetches from holding stale user sessions.

---

### 2. Browser Storage Key Segregation

| Storage Key | Lifecycle | Scope |
| :--- | :--- | :--- |
| `sbh_auth_user_profile` | Cleared on Logout | SaaS User Identity only |
| `sbh_integration_connections` | Persisted for Organization | Organization OAuth Integration Records |
| `sbh_meta_user_token` | Cleared on "Logout Meta Session" | Integration Provider Access Token |
| `sbh_discovered_social_assets` | Managed via Asset Selector | Active Connected Assets |
