# OAuth Provider Implementation Architecture
## NM Infotech Automation Cloud

### 1. Dedicated Popup Window Management

All third-party OAuth integrations (Meta, Google, YouTube, LinkedIn) implement a dedicated popup window architecture:

- **Popup Dimensions:** Centered 640px $\times$ 720px window.
- **State Validation:** Secure unique random string (`state = fb_${Date.now()}_${random}`) generated before launching the popup and validated in the callback.
- **Popup Closure Polling:** 600ms polling interval checking `popup.closed` so cancelled flows are immediately freed without hanging UI locks.
- **Adblocker / Blocker Fallback:** If `window.open` is blocked by browser restrictions, automatically provides a secure full-page redirect fallback.

```mermaid
sequenceDiagram
    autonumber
    actor User as Operator
    participant UI as Social Accounts Hub
    participant Popup as Meta OAuth Popup
    participant Callback as /oauth/callback
    participant Graph as Meta Graph API

    User->>UI: Click "+ Facebook Page"
    UI->>Popup: window.open(Meta OAuth Dialog URL)
    User->>Popup: Login & Authorize Scopes
    Popup->>Callback: Redirect with #access_token=...&state=...
    Callback->>Callback: Parse token & validate state
    Callback->>UI: window.opener.postMessage({ type: 'OAUTH_SUCCESS', token })
    Callback->>Popup: window.close()
    UI->>Graph: Fetch /me & /me/accounts with access_token
    Graph-->>UI: Return User Identity & Available Pages List
    UI->>User: Open Facebook Page Selection Modal
```

---

### 2. Supported Provider Scopes & Capabilities

| Provider | Minimum Scopes Requested | Capabilities Enabled |
| :--- | :--- | :--- |
| **Meta / Facebook** | `public_profile`, `email`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_manage_comments`, `ads_read` | Page feed retrieval, comment replying, Instagram reels stream, ad spend & lead tracking |
| **Google Business Profile** | `https://www.googleapis.com/auth/business.manage` | GMB location discovery, star rating aggregation, review sync & AI reply |
| **YouTube** | `https://www.googleapis.com/auth/youtube.readonly` | Channel sync, video views, watch hours, comments audit |
| **WhatsApp Business** | `whatsapp_business_management`, `whatsapp_business_messaging` | Cloud API template broadcast, inbound patient lead capture |
