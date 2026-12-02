# NM Infotech Automation Cloud — API & Integration Audit (API_INTEGRATION_AUDIT.md)

> **Document Version:** 1.0.0  
> **Date:** November 29, 2026  
> **Source Directives:** [brain2.md](./brain2.md) (Sections 6, 8, 10–14, 24)  
> **Integration Status:** Technical Deep-Dive & Provider Readiness Matrix  

---

## 1. Third-Party Integration Matrix & Readiness

| Provider | Purpose | Status in Codebase | Required API Scopes | Missing Technical Components |
| :--- | :--- | :--- | :--- | :--- |
| **Meta Marketing API** | Ad campaigns, spend, CPL, leads | ✅ **ACTIVE & VERIFIED** | `ads_read`, `ads_management`, `leads_retrieval` | Need background cron to refresh 60-day long-lived system tokens. |
| **Meta Graph API (Pages & IG)** | Posts, reels, comments, automated replies | ⚠️ **PARTIALLY WORKING** | `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish` | Need Meta App Use Case approval: *"Manage everything on your Page"* & *"Manage messaging and content on Instagram"*. |
| **Google Business Profile API** | Locations sync, reviews stream, review replies | ⚠️ **CLIENT GSI READY** | `https://www.googleapis.com/auth/business.manage` | Backend OAuth token exchange endpoint; review polling worker; reply submission adapter. |
| **Google Analytics Data API (GA4)** | Active users, sessions, views, conversions | ❌ **NOT IMPLEMENTED** | `https://www.googleapis.com/auth/analytics.readonly` | GA4 property picker; batch runReport API client; daily metrics caching table. |
| **Google Search Console API** | Clicks, impressions, CTR, keyword rankings | ❌ **NOT IMPLEMENTED** | `https://www.googleapis.com/auth/webmasters.readonly` | Search Console domain picker; searchAnalytics query client. |
| **YouTube Data API v3** | Channel info, views, video publishing | ⚠️ **CLIENT GSI READY** | `https://www.googleapis.com/auth/youtube.readonly`, `https://www.googleapis.com/auth/youtube.upload` | Resumable video upload service; quota limiter (10,000 units/day default). |
| **LinkedIn Community API** | Organization publishing, page engagement | ❌ **NOT IMPLEMENTED** | `r_organization_social`, `w_organization_social` | LinkedIn OAuth 2.0 flow; post distribution adapter. |
| **Anthropic Claude API** | Content Studio, caption generator, review replies | ⚠️ **PROMPTS READY** | `messages.create` | Edge Function gateway with `CLAUDE_API_KEY`; token usage tracker. |
| **Razorpay Payments** | Indian subscriptions (INR, UPI, Cards) | ❌ **NOT IMPLEMENTED** | Orders, Subscriptions, Webhooks | Razorpay Checkout SDK; Webhook signature verification endpoint (`X-Razorpay-Signature`). |
| **Stripe Payments** | Global subscriptions (USD, Cards) | ❌ **NOT IMPLEMENTED** | Checkout Sessions, Billing Portal | Stripe Elements / Checkout redirect; Stripe webhook listener (`stripe-signature`). |
| **WhatsApp Cloud API** | WhatsApp broadcasts, automated chats | ⚠️ **MOCK SIMULATION** | `whatsapp_business_messaging` | Meta System User access token; verified phone number ID; WABA ID; template registration. |

---

## 2. Deep-Dive on Active Meta Integration

### Verified Operating Identity:
- **Meta App ID**: `1734699647553879`
- **Authenticated Operator**: `Naman Mishra` (`User ID: 1815153706421269`)
- **Verified Business Ad Accounts**:
  * `act_1457917466299916` (`SBH WOMEN HOSPITAL PRIVATE LIMITED`) — Lifetime Spend: ₹6,77,964.
  * `act_1145394104691425` (`SBH Skin Clinic`)
  * `act_58392019482` (`Sai Baba Eye Hospital`)
  * `act_2276359929941158` (`DIGIKHOJ Growth & Marketing`)
- **Verified Hospital Facebook Pages**:
  * `368285673301793` (`Sai Baba Women's Hospital`)
  * `140956115952612` (`Sai Baba Eye Hospital`)
  * `1284341751436935` (`SBH Skin Clinic & Medi Beauty Salon`)
  * `1407792749086372` (`Digikhoj`)

### Architectural Improvement Required:
Currently, the frontend uses `VITE_META_USER_ACCESS_TOKEN` stored in `.env`.
1. **Short Token Life**: Temporary Graph API tokens expire within 1–2 hours.
2. **Security Risk**: Access tokens should not live in client-side bundles.
3. **Target Pattern**: Move token storage to Supabase `oauth_connections` table (encrypted via Postgres `pgcrypto`). Implement a Supabase Edge Function that exchanges short-lived tokens for 60-day long-lived tokens via `oauth/access_token?grant_type=fb_exchange_token`.

---

## 3. Google Services Integration Roadmap

Reference Images 5–15 demonstrate the exact Google Business Profile integration required.

### 3.1 Google Identity Services (GSI) OAuth 2.0 Architecture
- Current file `src/services/integrations/googleAuth.ts` already loads Google Identity Services (`https://accounts.google.com/gsi/client`).
- **Required Next Steps**:
  1. Add `VITE_GOOGLE_CLIENT_ID` to `.env`.
  2. Implement authorization code flow with offline access (`access_type: 'offline'`, `prompt: 'consent'`) to obtain a **Refresh Token**.
  3. Send the auth code to backend Edge Function `/api/v1/auth/google/callback` to securely store tokens in `oauth_connections`.

### 3.2 Google Business Profile API Implementation
- **Location Discovery Endpoint**: Call `https://mybusinessbusinessinformation.googleapis.com/v1/accounts/{accountId}/locations` to fetch all verified listings (as shown in Reference Image 7).
- **Reviews Stream Endpoint**: Call `https://mybusiness.googleapis.com/v4/accounts/{accountId}/locations/{locationId}/reviews` to stream genuine customer ratings and comments (Reference Image 9).
- **Review Reply Endpoint**: `PUT /v4/{name=accounts/*/locations/*/reviews/*}/reply` to publish real owner responses.
- **Insights Endpoint**: Query `locationView` metrics for Website Clicks, Phone Calls, and Direction Requests to render the MoM bar chart (Reference Image 9–10).

---

## 4. Payment Gateway Integration Architecture

### 4.1 Razorpay (India Standard — Reference Image 1–4)
- **Currency**: `INR` (₹).
- **Pricing Packages**:
  * Starter Pro: ₹6,000/year (₹500/mo)
  * Basic Business: ₹10,000/year (₹833/mo)
  * Enterprise Suite: ₹29,999/year (₹2,500/mo)
  * AI Review Growth Addon: ₹1,999/year (~₹166/mo)
- **Checkout Flow**:
  1. User selects plan and applies coupon (`WELCOME` - 5% discount).
  2. Frontend calls `/api/v1/billing/create-order` (Supabase Edge Function).
  3. Edge Function initializes Razorpay Order with amount in paise.
  4. Frontend opens `RazorpayCheckout` modal with brand color `#7065f0`.
  5. On successful payment, verify `razorpay_signature = HMAC_SHA256(order_id + "|" + payment_id, secret)`.
  6. Insert into `payments`, activate `subscriptions`, generate PDF invoice in `invoices`.

### 4.2 Stripe (International Markets)
- **Currency**: `USD` ($).
- **Checkout Flow**: Stripe Checkout Session redirection with webhook listener for `customer.subscription.created` and `invoice.payment_succeeded`.

---

## 5. Security & Token Vaulting Architecture

In accordance with Section 23 of `brain2.md`:
1. **Zero Frontend Secrets**: No private API keys or client secrets in Vite variables.
2. **Token Encryption at Rest**: Encrypt all OAuth refresh tokens using AES-256 before writing to `oauth_connections`.
3. **Webhook Signature Verification**: Strict HMAC signature validation on all incoming webhooks from Meta, Google, Razorpay, and Stripe.
4. **Rate Limiting & Circuit Breakers**: Implement per-tenant rate limits to prevent exceeding third-party provider quotas (e.g. YouTube 10k daily units).
