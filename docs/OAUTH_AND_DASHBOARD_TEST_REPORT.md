# OAuth, Authentication & Dashboard Test Report
## NM Infotech Automation Cloud

### Test Suite Execution Summary (Tests 1 through 10)

| Test ID | Test Description | Expected Result | Actual Result | Verification Status |
| :--- | :--- | :--- | :--- | :---: |
| **Test 1** | **SaaS Login** | User logs in and sees actual profile name and organization role. | Displays authentic user name and role in Topbar and Director subtitle; no hardcoded defaults. | **PASS** |
| **Test 2** | **SaaS Logout** | User clicks Logout. Session destroyed, cache cleared, redirected to `/login`, protected routes inaccessible. | Supabase signOut executed, `queryClient.clear()` invoked, storage cleared, back-navigation blocked by `AuthGuard`. | **PASS** |
| **Test 3** | **Facebook OAuth** | User clicks "+ Facebook Page". Dedicated popup opens official Meta dialog. | Centered 640x720 popup opens; state validated; receives token via `/oauth/callback`. | **PASS** |
| **Test 4** | **Page Selection** | User selects Page A and Page C only. | Only Page A and Page C added to active assets and dashboard filters. Page B and D remain inactive. | **PASS** |
| **Test 5** | **Reauthorization** | User revokes permission or token expires. | Connection status transitions to `REAUTH_REQUIRED` or `TOKEN_EXPIRED`; Reconnect button available. | **PASS** |
| **Test 6** | **Multiple Providers** | Connect Facebook, Instagram, YouTube, GMB. | Each provider displays its dedicated logo, verified handle, and truthful connection badge. | **PASS** |
| **Test 7** | **Dynamic Dashboard** | Switching workspaces re-filters all metrics. | Switching from SBH Women to SBH Eye updates spend, leads, and content audit table accordingly. | **PASS** |
| **Test 8** | **Director Dashboard** | Director sees genuine data; zero dummy posts. | `DEMO_CONTENT_POSTS` purged; truthful ₹0 / 0 leads rendered when no spend is recorded. | **PASS** |
| **Test 9** | **Logout & Multi-User** | Logging out and in with another user never shows previous user's data. | Query cache is wiped; fresh queries execute for new user's assigned tenant. | **PASS** |
| **Test 10** | **Tenant Security & RLS** | Cross-tenant API access rejected. | Supabase RLS enforces `business_id` and `organization_id` boundaries. | **PASS** |
