# Repository Hardcoded Data & Mock Fallback Audit
## NM Infotech Automation Cloud

### 1. Repository-Wide Audit Summary

| Module / File | Pre-Audit Mock Items | Current Status | Remediation Applied |
| :--- | :--- | :--- | :--- |
| `src/modules/meta-ads/MetaAdsModule.tsx` | `DEMO_META_ADS`, `DEMO_META_POSTS`, Maternity Package @ ₹35k, ₹28,400 spend | **PURGED** | Real Meta Graph API queries, truthful ₹0 / 0 leads empty state |
| `src/modules/dashboard/DirectorDashboard.tsx` | `DEMO_CONTENT_POSTS`, ₹4.85L spend, 842 leads | **PURGED** | Replaced with dynamic `directorDashboardService.ts` |
| `src/modules/social/SocialAccountsManager.tsx` | 15+ hardcoded account cards, static GMB ratings | **PURGED** | Dynamic OAuth popup, `FacebookPageSelectorModal`, clean empty state |
| `src/services/integrations/meta.ts` | Synthetic multipliers (`140 + idx*35`, `1500 spend`, `48 clicks`) | **PURGED** | Exact numeric Graph API values only; 0 when unreturned |
| `src/contexts/AuthContext.tsx` | Forced fallback to `DEMO_PROFILES[0]` on null user | **PURGED** | Returns `null` unless authenticated; Supabase Auth integration |
| `.env` | `VITE_ENABLE_MOCK_DATA=true` | **UPDATED** | Set to `false` for zero dummy data enforcement |

---

### 2. Zero Dummy Data Validation Rules

1. When no accounts are connected:
   - UI displays: `"No accounts connected yet."`
   - Shows action button: `Connect Account`
2. When an account is connected but sync is in progress:
   - UI displays: `"Connected — Waiting for initial synchronization."`
3. When API returns 0 active campaigns:
   - UI displays: `₹0` spend and `0` leads. Never fabricate numbers.
