# Authentication & Session Security Specification
## NM Infotech Automation Cloud

### 1. Architectural Independence of Authentication Layers

A core security tenet of NM Infotech Automation Cloud is the absolute operational separation between:

1. **SaaS User Identity & Application Authentication:** Powered by Supabase Auth (or enterprise SSO / password auth), managing tenant profiles, organization memberships, workspace roles, and RLS policies.
2. **Third-Party Integration Authentication:** Provider-specific OAuth grants (Meta, Google, YouTube, LinkedIn, WhatsApp) scoped to specific organizations and workspaces.

> **Zero Leakage Policy:** An application user signing out of NM Infotech Automation Cloud invalidates only their application session. It does NOT destroy or disconnect the organization's saved third-party OAuth integrations unless an explicit "Disconnect Integration" action is performed by an authorized administrator. Conversely, connecting Facebook or Google does NOT mutate or replace the logged-in user's Supabase session.

---

### 2. Application Login Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as SaaS User
    participant LoginUI as Login Screen
    participant AuthCtx as AuthContext
    participant Supa as Supabase Auth
    participant DB as Postgres (profiles & org_members)
    participant Guard as AuthGuard

    User->>LoginUI: Enter Email & Password
    LoginUI->>AuthCtx: login(email, password)
    AuthCtx->>Supa: signInWithPassword({ email, password })
    alt Supabase Auth Succeeded
        Supa-->>AuthCtx: Auth Session & JWT Token
        AuthCtx->>DB: Query profile & organization membership
        DB-->>AuthCtx: UserProfile (Role, Workspaces, Tenant ID)
    else Dev Mode / Operator Match
        AuthCtx->>AuthCtx: Match configured operator profile
    end
    AuthCtx->>AuthCtx: Set state & persist profile
    LoginUI->>Guard: Navigate to '/'
    Guard->>Guard: Verify isAuthenticated = true
    Guard-->>User: Render MainLayout & Director Command Desk
```

---

### 3. Application Logout Flow & Session Teardown

To eliminate stale data leakage and prevent browser back-navigation vulnerabilities, logout executes an aggressive teardown:

1. **Supabase Sign-Out:** Executes `await supabase.auth.signOut()` to revoke server-side refresh tokens.
2. **Query Cache Destruction:** Executes `queryClient.clear()` to wipe all in-memory TanStack React Query caches.
3. **Session Key Invalidation:** Removes user profile keys (`sbh_auth_user_profile`, `sbh_auth_user_id`, `sbh_selected_business_id`).
4. **State Reset:** Resets `user = null` and `isAuthenticated = false`.
5. **Route Navigation:** Performs `navigate('/login', { replace: true })`.
6. **Guard Enforcement:** `AuthGuard` inspects `isAuthenticated`; unauthenticated requests immediately redirect to `/login`.

---

### 4. Role-Based Access Control (RBAC) Matrix

| Permission Key | Super Admin | Director | Marketing Head | Marketing Executive | Viewer |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `dashboard.view` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `businesses.manage` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `campaigns.create` | ✅ | ✅ | ✅ | ✅ | ❌ |
| `social.publish` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `social.approve` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `inbox.reply` | ✅ | ✅ | ✅ | ✅ | ❌ |
| `ads.budget.manage` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `settings.manage` | ✅ | ✅ | ❌ | ❌ | ❌ |
