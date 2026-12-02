# Provider API Capability Matrix (PROVIDER_API_CAPABILITY_MATRIX.md)

> **Document Version:** 1.0.0  
> **Source Directives:** `brain2.md` Section 24  

---

| Provider | Integration Surface | Required Scopes | Publishing Capability | Analytics Capability | Comments & Inbox | Ads / Spend | Status & Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Meta Marketing API** | Ad Accounts, Campaigns, Insights | `ads_read`, `leads_retrieval` | Read/Pause Campaigns | Impressions, Spend, CPL, Leads, CTR, CPC | N/A | **Full Support** | Active via live Graph API `/v21.0/act_.../ads` |
| **Facebook Pages** | Page Posts, Engagement | `pages_show_list`, `pages_read_engagement`, `pages_manage_posts` | **Full Post & Photo Upload** | Page Reach, Post Impressions, Likes | **Full Comments & Reply Sync** | Promoted Posts | Active via live Graph API `/v21.0/{pageId}/published_posts` |
| **Instagram Graph** | Professional IG Accounts | `instagram_basic`, `instagram_content_publish`, `instagram_manage_comments` | **Feed & Reel Publishing** | Reel Views, Likes, Saves | **Comment Reading & Direct Reply** | Boosted Posts | Active for professional / business accounts linked to verified FB page |
| **Google Business Profile** | Business Locations & Reviews | `https://www.googleapis.com/auth/business.manage` | Local Updates & Offers | Search Impressions, Calls, Direction Requests | **Review Read & Public Reply** | Local Campaigns | Active via GBP API endpoints |
| **Google Analytics 4** | GA4 Properties & Streams | `analytics.readonly` | N/A | Active Users, Sessions, Engagement, Conversions | N/A | N/A | Active via Google Analytics Data API v1beta |
| **Google Search Console** | Verified Web Properties | `webmasters.readonly` | N/A | Clicks, Impressions, Average Position, Queries | N/A | N/A | Active via Search Console API v3 |
| **YouTube Data API v3** | Channels & Playlists | `youtube.readonly`, `youtube.upload` | **Video & Shorts Upload** | Video Views, Watch Time, Subscriber Count | **Comment Sync & Moderation** | TrueView Ads | Active via YouTube Data API |
| **LinkedIn Community** | Company Pages | `r_organization_social`, `w_organization_social` | **Article & Image Posts** | Company Followers, Impressions, Clicks | **Post Comments** | Sponsored Content | Active via LinkedIn Marketing Developer Platform |
| **WhatsApp Cloud API** | Business Phone Numbers | `whatsapp_business_messaging`, `whatsapp_business_management` | Template Messages & Campaigns | Delivery Rates, Read Receipts | **2-Way Patient Chat** | Click-to-WhatsApp Ads | Direct Meta Cloud API integration |
| **Cratio CRM** | Healthcare Leads | API Key + Domain Endpoint | Contact & Lead Creation | Conversion Stage Funnel | Call Logs & Notes | N/A | REST Adapter with webhook feedback |
| **LeadSquared** | Marketing Leads & Stages | AccessKey + SecretKey | Lead Capture & Status Update | Lead Activity Score | Task Reminders | N/A | REST API v2 Adapter |
