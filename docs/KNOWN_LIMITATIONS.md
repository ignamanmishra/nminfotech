# Known Limitations & External Dependencies (KNOWN_LIMITATIONS.md)

> **Document Version:** 1.0.0  
> **Last Updated:** November 29, 2026  

---

## 1. Third-Party Provider Limitations

### Meta (Facebook & Instagram)
- **App Review & Business Verification:** Live publishing and Instagram public reels read access require Meta App Review approvals (`pages_manage_posts`, `instagram_basic`, `instagram_content_publish`). In development mode, API queries function only for authorized App Admins/Developers/Testers.
- **Graph API Rate Limits:** Meta enforces a standard call limit of 200 calls per user per hour in standard tier. Sync operations must use batched queries and cached results.

### Google Business Profile
- **API Project Access:** The Google Business Profile APIs (`mybusinessbusinessinformation.googleapis.com`, `mybusinessreviews`) require explicit approval from Google for commercial production usage.
- **Review Gating Prohibition:** Under Google's Anti-Review Gating policy, the system strictly generates neutral review invitations (`/review/:locationId`) where all customers have equal access to leave public ratings.

### YouTube Data API v3
- **Daily Quota Ceiling:** Standard default quota is 10,000 units per day. Uploading a video consumes approximately 1,600 units. Bulk operations must monitor quota consumption.

### LinkedIn Marketing API
- **Organization vs. Personal:** Publishing to company pages requires the `w_organization_social` scope and Organization Administrator privileges.

---

## 2. Platform Behavioral Bounds

1. **No Fake Metrics Policy:** When an integration is not connected or returns 0 items, the platform displays clean empty states and ₹0 spend rather than generating synthetic sample metrics.
2. **AI Action Boundaries:** AI suggestions for review replies or post captions remain in `DRAFT` or `PENDING_APPROVAL` status until explicitly authorized by a human user. AI agents are never granted independent authority to spend ad budgets or delete records.
