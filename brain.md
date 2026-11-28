# SBH Marketing Command Center — Project Brain

> **Document type:** Master project specification / source of truth for AI coding agents  
> **Project status:** Active Core Modules Deployed (Dashboard, Campaigns, Content Studio, Inbox, Reviews, Tasks, Approvals, Offline Camps, Hoardings, Print Ads, AI Assistant, Businesses, Users RBAC, Audit Trails)  
> **Owner:** SBH Group of Hospitals  
> **Working name:** SBH Marketing Command Center  
> **Primary goal:** Build a secure, multi-business, AI-assisted marketing operations platform for digital marketing, reputation management, campaigns, tasks, offline marketing, reporting, and automation.

---

## 1. Product vision

Build one internal platform that gives SBH leadership and marketing teams a unified view and control surface for all marketing activities across SBH businesses.

The Director should be able to open one dashboard and answer:
- What marketing campaigns are active right now?
- Which businesses and channels are performing?
- What is the advertising spend, lead count, and cost per lead?
- Which WhatsApp campaigns are running, and how are they progressing?
- How many Google reviews are unanswered or negative?
- Which comments or complaints need immediate attention?
- What posts are scheduled, published, failed, or awaiting approval?
- Which tasks are pending, overdue, or escalated?
- Which camps, hoardings, and newspaper ads are planned, active, completed, or missing proof?
- What should the team prioritize today?

This is an operations and decision-support system—not just a chart dashboard.

### Product principles
1. Multi-business from day one.
2. API-first; use official APIs and documented provider integrations.
3. Secure by default: authentication, permissions, Row Level Security (RLS), audit trails.
4. AI-assisted but human-controlled for sensitive/public actions.
5. No fake production metrics or pretend integrations.
6. Modular code and incremental delivery.
7. Every task, campaign, approval, integration and automated action must have a status and history.
8. Mobile-responsive, desktop-first management experience.
9. Keep project documentation and this brain file current.
10. Build for future business units without redesigning the database.

---

## 2. Business scope

Initial business units (editable master data; do not hardcode as the only possible businesses):
- SBH Women Hospital
- SBH Eye Hospital
- SBH Skin Clinic
- SBH Medibeauty / Salon
- Additional businesses/branches may be created later.

Every business-specific record must have a `business_id` wherever appropriate. The Director and authorized users can view multiple businesses; other users only see their assigned business data.

### Business selection
- All Businesses
- SBH Women Hospital
- SBH Eye Hospital
- SBH Skin Clinic
- SBH Medibeauty / Salon
- Future businesses

The selected business filter should be consistently available across modules. “All Businesses” is allowed only for users authorized for all selected businesses.

---

## 3. Platforms and external services

Potential integrations:
- Instagram
- Facebook
- YouTube
- LinkedIn
- X
- Threads
- Google Business Profile (multiple profiles)
- Meta Marketing/Ads
- WhatsApp API provider (existing vendor/CEOitBox, subject to API access)
- Email delivery provider
- OpenAI API

Do not assume that a provider API supports all desired capabilities. Before building each integration, verify official documentation, current scopes, review/approval requirements, account eligibility, rate limits, webhook availability, supported operations, metrics, restrictions, and cost. Document capability gaps and provide an approved manual fallback.

Never use unauthorized scraping, unofficial APIs, credential sharing, or browser automation to circumvent platform restrictions.

---

## 4. Recommended technology stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- TanStack Query
- Recharts
- Lucide React
- Zod for validation
- React Hook Form for forms (recommended)

### Backend and data
- Supabase
- PostgreSQL
- Supabase Auth
- Supabase Storage
- Supabase Edge Functions
- Realtime only for suitable live updates
- Row Level Security (RLS)
- Supabase-supported queues and scheduling for background work where appropriate

### AI
- OpenAI API accessed through trusted server-side functions only
- AI prompts, policies, schemas and output validation should be versioned
- Log usage/cost and avoid passing sensitive data unnecessarily

### Source control
- Git
- Private GitHub repository
- Pull-request/feature branch workflow
- Database migrations stored in Git

### Deployment
- Cloudflare Pages for frontend
- Cloudflare DNS for subdomain
- Cloudflare security features where suitable
- Supabase remains managed backend/database
- Use separate development/staging/production configuration

Do not add a separate Node backend, worker service, or queue system unless a concrete requirement justifies it. Prefer the simplest supported architecture that meets reliability needs.

---

## 5. High-level architecture

```text
Users
  |
  v
Cloudflare DNS / HTTPS / Security
  |
  v
Cloudflare Pages (React + TypeScript frontend)
  |
  v
Supabase Auth + API client
  |
  +--> PostgreSQL (RLS-protected)
  +--> Storage (private buckets and signed URLs)
  +--> Edge Functions (trusted server-side logic)
  +--> Realtime (where appropriate)
  +--> Queue / scheduled jobs (provider-supported)
           |
           +--> Meta APIs
           +--> Google APIs
           +--> YouTube API
           +--> LinkedIn/X/Threads APIs
           +--> WhatsApp provider
           +--> OpenAI
           +--> Email provider
```

### Architecture boundaries
- Frontend renders UI and calls authorized APIs; it must not contain secrets or privileged logic.
- Database stores durable records, relationships, snapshots, statuses and audit history.
- Edge Functions handle secrets, integrations, authorization checks, webhooks, AI calls and public actions.
- Background jobs handle recurring sync, scheduled publishing, reminders, escalations and report generation.
- External adapters isolate vendor-specific code from business modules.
- Audit logs record sensitive actions and automation outcomes.

---

## 6. Frontend structure

Suggested structure (adjust only with documented reason):

```text
src/
  app/
    App.tsx
    router.tsx
    providers.tsx
    guards/
      AuthGuard.tsx
      PermissionGuard.tsx
  layouts/
    MainLayout.tsx
    Sidebar.tsx
    Topbar.tsx
    PageContainer.tsx
    MobileLayout.tsx
  components/
    ui/
    cards/
    charts/
    tables/
    forms/
    filters/
    dialogs/
    badges/
    common/
  modules/
    dashboard/
    businesses/
    users/
    social/
    publishing/
    inbox/
    reviews/
    meta-ads/
    whatsapp/
    campaigns/
    offline-marketing/
    camps/
    hoardings/
    newspaper-ads/
    tasks/
    calendar/
    approvals/
    analytics/
    reports/
    ai-assistant/
    notifications/
    settings/
  services/
    supabase/
    api/
    integrations/
    ai/
  hooks/
  contexts/
  types/
  schemas/
  utils/
  constants/
  styles/
  assets/
```

### Frontend standards
- TypeScript strict mode; avoid `any`.
- Reusable components and design tokens.
- API/service code separated from components.
- Zod validation for user input and API payloads.
- React Hook Form for complex forms.
- TanStack Query for server state, caching, mutation and invalidation.
- Pagination for large datasets.
- Server-authoritative permissions; UI permission checks are convenience only.
- Consistent loading, error, empty, success, offline and retry states.
- Responsive desktop/tablet/mobile layouts.
- Accessible labels, keyboard navigation and focus handling.
- No inert buttons or fake workflows.
- No hardcoded production metrics.
- Business selector, date filters and status filters reused consistently.
- Use optimistic updates only where rollback/error handling is reliable.

### Design direction & exact tokens
Clean, modern enterprise healthcare SaaS aesthetic:
- **Primary Brand:** `#7065f0` (`bg-[#7065f0]`, `text-[#7065f0]`)
- **Primary Hover:** `#5e52e4` (`hover:bg-[#5e52e4]`)
- **Primary Tint (Soft):** `#eff0fe` (`bg-[#eff0fe]`)
- **Footer Gradient:** `linear-gradient(90deg, #3a57e8 0%, #7065f0 50%, #5e52e4 100%)`
- **Page Background:** `#f8fafc` / `#f4f5fa` (`bg-slate-50` / `bg-[#f4f5fa]`)
- **Card Background:** `#ffffff` (`fluent-card`, `border-[#f0f1f8]`)
- **Dark Heading Text:** `#232d42` / `#0f172a` (`text-[#232d42]` / `text-slate-900`)
- **Muted Text:** `#8a92a6` / `#64748b` (`text-slate-500` / `text-[#8a92a6]`)
- **Accent Teal:** `#3bb7b8` (`bg-teal-50 text-[#3bb7b8]`)

#### Metric Cards Pastel Gradients:
- **Purple Card:** `linear-gradient(135deg, #8a7ff5 0%, #a497fc 100%)`
- **Teal Card:** `linear-gradient(135deg, #5ec4c7 0%, #80e3e6 100%)`
- **Coral Card:** `linear-gradient(135deg, #f9a69b 0%, #fcbeb1 100%)`
- **Mint Card:** `linear-gradient(135deg, #68dba0 0%, #91efb6 100%)`

#### Typography:
- Font family: `Plus Jakarta Sans`, system-ui, -apple-system, sans-serif
- Main Titles / Headings: `font-black text-slate-900 tracking-tight` (Font weight 800 or 900)
- Subtitles: `text-xs font-semibold text-slate-500 uppercase tracking-wider`
- Button Labels: `text-xs font-bold tracking-wide rounded-xl shadow-xs`
- Status Badges / Chips: `text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg`

#### Enterprise Fixed Footer (`HospitalFooter.tsx`):
- Pinned to bottom (`z-2000`, fixed footer with `pb-10` / `pb-12` main wrapper padding)
- Branded for **SBH Group Of Hospitals** and **Architected by Naman Mishra**
- Responsive layout supporting dual desktop and mobile viewport configurations

---

## 7. Main modules and requirements

### 7.1 Director Dashboard
KPI cards:
- Marketing spend
- Meta Ads spend
- Leads
- Cost per lead
- Reach and impressions
- Engagement
- WhatsApp campaigns
- Google reviews and average rating
- Pending tasks
- Overdue tasks
- Escalations

Sections:
- Business-wise performance comparison
- Active campaigns
- Platform performance
- Social publishing status
- Reputation/review status
- Task status and escalation queue
- Upcoming calendar
- Critical alert center
- AI daily summary

Filters:
- Business
- Date range
- Platform
- Campaign

All values must be sourced from real data or clearly labeled demo/mock data.

### 7.2 Social accounts
Account management for supported platforms:
- Business mapping
- Platform
- Account name and external ID
- Account URL
- Connection status
- Permission/scopes
- Token reference (never raw secret in frontend)
- Last sync
- Last error
- Connected by
- Disconnect/reconnect controls with authorization

### 7.3 Content studio and publishing
Create one content item and generate platform variants:
- Instagram
- Facebook
- YouTube
- LinkedIn
- X
- Threads

Content fields:
- Business
- Campaign
- Topic/title
- Type (post, reel, video, carousel, story where supported)
- Caption/body
- Media
- Hashtags
- CTA
- Platform variants
- Schedule
- Approval status

Workflow:
Draft -> Review -> Approval (when required) -> Scheduled -> Publishing -> Published/Failed.

Publishing requirements:
- Provider capability check
- Per-platform status and error
- Retry rules
- Duplicate publishing prevention
- External post ID and URL
- Publish history
- Metrics sync
- No false “published” state before provider confirms
- Manual publishing fallback clearly marked

### 7.4 Unified social inbox
Sources where APIs permit:
- Instagram comments/messages
- Facebook comments/messages
- YouTube comments
- Google reviews
- Future channels

Each item:
- Business
- Platform/account
- External message/review ID
- Author reference
- Text
- Parent post/video reference
- Language
- Received time
- Sentiment
- Intent
- Priority
- Assignment
- Status
- AI draft
- Final reply
- Reply/approval history

Filters:
All, unread, unanswered, positive, neutral, negative, high priority, critical, spam, escalated, assigned to me, business, platform.

AI categories:
Sentiment: positive, neutral, negative, mixed.
Intent: appreciation, general inquiry, appointment inquiry, service inquiry, pricing inquiry, complaint, medical concern, spam, other.
Priority: low, normal, high, critical.

Reply policy:
- Appreciation: suggested simple response; auto-reply only if explicit policy enables it.
- General inquiry: answer only using approved business information.
- Appointment/service inquiry: use verified contact/process information.
- Pricing: use verified current approved prices; otherwise direct to authorized contact.
- Medical questions: no diagnosis or treatment advice; safe response and human handoff.
- Negative review or complaint: human approval.
- Serious allegations, privacy concerns, threats or urgent safety concerns: immediate escalation.
- Spam: mark/ignore according to policy.

Prevent duplicate replies, webhook duplicates and auto-reply loops. Preserve conversation history and audit trail.

### 7.5 Google Business reviews and reputation
Manage multiple profiles, subject to Google API eligibility:
- Profiles and connection status
- Total reviews
- New reviews
- Rating distribution
- Average rating
- Unanswered reviews
- Negative reviews
- Reply rate
- Response time
- AI sentiment and priority
- Assignment and escalation
- Draft/approved/published response
- Response history

No fabricated reviews, deceptive incentives or identical mass replies. Respect Google policy and API limits.

### 7.6 Meta Ads
Read and report:
- Accounts
- Campaigns
- Ad sets
- Ads
- Creative references
- Status
- Objective
- Daily/lifetime budget
- Spend
- Impressions
- Reach
- Clicks
- CTR
- CPC
- CPM
- Leads/conversions
- CPL
- Frequency
- Date trends

AI insights may flag spend/CPL/CTR changes, underperformance, budget utilization, frequency or creative fatigue signals. AI must not automatically alter budgets, targeting, pause campaigns or publish ads without an explicit authorized approval workflow.

### 7.7 WhatsApp campaigns
Integration with existing WhatsApp provider/CEOitBox only after official API access and vendor capability verification.

Campaign:
- Business
- Name
- Objective
- Approved template/content
- Audience reference
- Recipient count
- Consent/eligibility
- Schedule
- Start/end
- Provider
- Created/approved by
- Status

Metrics where provider supports:
- Queued
- Sent
- Delivered
- Failed
- Read
- Replies
- Leads
- Opt-outs
- Cost

Controls:
- Draft
- Review
- Approve
- Schedule
- Start
- Pause
- Resume
- Stop
- Report

Use consent, template, opt-out, provider and applicable messaging requirements. Do not expose full recipient phone numbers unnecessarily. Sending requires authorization and approved audience/message.

### 7.8 Campaign master
Campaign is a parent entity for digital and offline activities:
- Name
- Business
- Campaign type
- Objective
- Description
- Owner
- Start/end
- Planned budget
- Actual spend
- Audience
- Status
- Channels
- Creatives
- Leads
- Results
- Report

Campaign types: awareness, lead generation, brand, service promotion, seasonal, health awareness, event, camp, referral, other.

### 7.9 Camps and events
Fields:
- Name, business, campaign, type
- Location/address and optional map coordinates
- Date/time
- Coordinator
- Doctor/team
- Expected/actual attendance
- Patient count (aggregate only, avoid unnecessary identifiable details)
- Leads and follow-up aggregate
- Expenses
- Photos/proof
- Report
- Status

Workflow: Planning -> Approval -> Team assignment -> Promotion -> Execution -> Attendance/lead capture -> Follow-up -> Report -> Complete.

### 7.10 Hoardings
Fields:
- Business/campaign
- Location/address/coordinates
- Vendor
- Size/type
- Dates
- Monthly/total cost
- Artwork and approval
- Installation status
- Proof photo
- Contract/payment
- Renewal/expiry

Alerts: installation due, missing proof, contract/expiry, renewal, payment reminder.

### 7.11 Newspaper ads
Fields:
- Newspaper
- Edition/city
- Business/campaign
- Ad type/size
- Booking date
- Publication date
- Rate
- Vendor
- Artwork/approval
- Payment
- Proof/clipping
- Status

Alerts: publication reminder, missing proof/clipping, booking confirmation, payment status.

### 7.12 Task management and delegation
Task:
- Title/description
- Business
- Campaign
- Department
- Assigned user
- Assigned by
- Reviewer
- Priority
- Start/due
- Checklist
- Attachments
- Proof required
- Status
- Completion date
- Delay reason
- Revised due date
- Comments
- Escalation history

Statuses: new, assigned, in progress, on hold, pending review, completed, rejected, overdue, cancelled.

Task accountability:
- Reminder before due
- Final reminder per configurable policy
- Due date missed => overdue and escalation
- Explanation does not close task
- Revised due date recorded, not overwriting original due date
- Re-missed revised deadline => re-escalation
- Required proof => pending verification until proof approved
- Critical/repeated overdue => manager/Director escalation
- Completion requires correct status and proof when required

Email escalation includes task, business, owner, original due date, overdue duration, progress, reason, action needed and revised due date if any.

### 7.13 Marketing calendar
Unified calendar events:
- Social posts/reels/videos
- Ads
- WhatsApp
- Google Business posts
- Camps/events
- Hoardings
- Newspaper ads
- Tasks/deadlines
- Approvals

Views: day/week/month/timeline. Filters: business, platform, campaign, owner, activity type, status. Rescheduling must be permission-based, with conflict checks and history.

### 7.14 Approval center
Approval types:
- Social content
- Creative/media
- Ads/campaign
- Budget change
- WhatsApp send
- Review reply
- Sensitive inbox reply
- Camp/event
- Hoarding
- Newspaper ad
- AI content

Fields:
- Request type/entity
- Business
- Requester
- Approver
- Version
- Submitted time
- Status
- Decision/rejection/change reason
- Decision time

Status: draft, submitted, approved, rejected, changes requested. If an approved item is materially edited, invalidate approval and request a new approval.

### 7.15 Analytics and reporting
Date periods: today, yesterday, last 7 days, last 30 days, current/previous month, quarter, year, custom.

Reports:
- Social: posts, reach, impressions, engagement, likes/comments/shares/saves/follower change
- Ads: spend, reach, impressions, clicks, CTR, CPC, CPM, leads, CPL, conversions
- WhatsApp: campaign counts, recipients, send/delivery/read/reply/fail/opt-out
- Reputation: reviews, rating, sentiment, unanswered, response rate/time
- Offline: camps, attendance, leads, expenses, hoarding activity, newspaper ads/proofs
- Tasks: assigned/completed/pending/overdue/escalated, on-time %, completion time
- Business comparison
- Platform comparison
- Campaign comparison

Exports: CSV/Excel and PDF when implemented. Reports must include business, period, source freshness, filters and definitions. Do not compare metrics with incompatible definitions.

### 7.16 AI assistant and daily brief
Natural-language questions using only authorized data:
- Marketing spend by business/date
- Campaign performance
- Pending/negative reviews
- Overdue tasks
- Upcoming calendar
- Content calendar suggestions
- Performance summaries
- Report explanations

AI can read approved data, draft content/replies, summarize, recommend, and prepare tasks/approval requests. It cannot silently publish, send bulk messages, change ad budgets, delete records or change permissions.

Daily Director Brief:
- Yesterday summary
- Spend and leads
- Campaign status
- Reputation alerts
- Pending approvals
- Overdue/critical tasks
- Upcoming events
- Scheduled content
- API/integration health
- AI recommendations

### 7.17 Notifications
Types: task assigned/due/overdue/escalated, approval request/decision, negative review, critical comment, campaign start/end/failure, post failure, API disconnection, camp reminder, hoarding expiry, newspaper proof missing.

Channels: in-app and email first; WhatsApp notifications only if authorized and provider-supported. Notifications should be deduplicated and user preferences respected.

### 7.18 Settings and administration
- Organization
- Businesses
- Users
- Roles
- Permissions
- Platform connections
- AI settings
- Automation rules
- Email settings
- Notification preferences
- Audit log
- Data retention
- Integration health
- Feature flags

---

## 8. Database blueprint

Use UUID primary keys and timestamps consistently. Use foreign keys and indexes. Store provider external IDs with unique constraints scoped appropriately. Use soft deletion only where justified. All business-specific tables should have organization/business scope and RLS.

### Core tables
- `organizations`
- `businesses`
- `profiles`
- `roles`
- `permissions`
- `role_permissions`
- `user_business_access`

### Integrations
- `platform_accounts`
- `integration_connections`
- `integration_sync_logs`
- `webhook_events`

### Content
- `content_posts`
- `content_platform_variants`
- `content_assets`
- `publishing_jobs`
- `publishing_logs`

### Inbox and reputation
- `social_messages`
- `social_replies`
- `inbox_assignments`
- `reviews`
- `review_responses`

### Campaigns and ads
- `campaigns`
- `campaign_channels`
- `campaign_leads`
- `meta_campaigns`
- `ad_metrics`

### WhatsApp
- `whatsapp_campaigns`
- `whatsapp_templates`
- `whatsapp_events`

### Offline marketing
- `marketing_camps`
- `camp_attendance`
- `hoardings`
- `newspaper_ads`
- `marketing_expenses`

### Tasks and workflows
- `tasks`
- `task_checklists`
- `task_attachments`
- `task_comments`
- `task_escalations`
- `approvals`

### Reporting and automation
- `analytics_snapshots`
- `report_runs`
- `automation_rules`
- `automation_runs`
- `notification_logs`
- `ai_usage_logs`
- `audit_logs`

### Standard columns (where applicable)
- `id uuid primary key`
- `organization_id uuid`
- `business_id uuid`
- `created_at timestamptz`
- `updated_at timestamptz`
- `created_by uuid`
- `updated_by uuid`

Do not blindly add every standard column to every table; model relationships intentionally.

### Key data design rules
- Provider IDs should not replace internal UUIDs.
- External IDs need appropriate unique constraints to prevent duplicate imports.
- Webhook ingestion must be idempotent.
- Keep daily metrics snapshots for historical comparison.
- Keep original task due date and revised due dates separately.
- Keep approval version history.
- Store raw provider payload only when necessary, access-controlled, minimized and subject to retention.
- Do not store unnecessary patient health information.
- Create indexes for business, status, date, owner and external-ID lookup patterns.
- Avoid giant JSON blobs for fields that need filtering/reporting; use JSON for provider metadata only when appropriate.

---

## 9. Security, privacy and authorization

### Authentication
- Supabase Auth
- Email/password initially (MFA may be required for privileged roles)
- Password reset
- Session management
- Account deactivation
- Secure sign-out

### RBAC
Suggested roles:
- Super Admin
- Director
- Marketing Head
- Marketing Manager
- Marketing Executive
- Social Media Manager
- Camp Coordinator
- Business Manager
- Viewer

Roles are templates; permissions and business assignments are the actual access controls.

### Permission examples
- `dashboard.view`
- `businesses.view`
- `businesses.manage`
- `users.manage`
- `social.accounts.view`
- `social.posts.create`
- `social.posts.edit`
- `social.posts.publish`
- `social.posts.approve`
- `inbox.view`
- `inbox.assign`
- `inbox.reply`
- `reviews.view`
- `reviews.reply`
- `reviews.approve`
- `ads.view`
- `ads.manage`
- `ads.budget.manage`
- `whatsapp.view`
- `whatsapp.create`
- `whatsapp.send`
- `tasks.create`
- `tasks.assign`
- `tasks.complete`
- `tasks.approve`
- `reports.view`
- `reports.export`
- `settings.manage`

### RLS rules
- Enable RLS on every sensitive table.
- Check organization membership.
- Check business access.
- Restrict rows by user business assignments and permission.
- Service-role operations are server-side only and must be narrowly scoped.
- Never assume hidden UI means secured data.
- Test cross-business access denial explicitly.

### Secrets
- No secrets in frontend or Git.
- No service-role key in `VITE_*`.
- Use Supabase secrets/Vault or a suitable secure secrets store.
- Rotate keys if exposed.
- `.env` is ignored.
- `.env.example` has placeholders only.

### Privacy
- Marketing database should not hold clinical records.
- Avoid collecting patient data unless a documented business need and approval exists.
- Mask phone numbers in UI where full numbers are not needed.
- Restrict lead data access.
- Do not include patient-identifiable information in AI prompts or logs unless specifically authorized, necessary and protected.
- Retention/deletion policies must be defined with organization approval.

---

## 10. Backend, API and integration conventions

### API principles
- Validate request schemas.
- Authenticate every private request.
- Authorize organization, business and operation.
- Apply rate limits where appropriate.
- Return predictable response/error formats.
- Paginate large lists.
- Use idempotency for sends, publishing and webhook processing.
- Log correlation/reference IDs.
- Avoid exposing raw provider errors or secrets.
- Use audit logging for sensitive actions.

### Integration adapter pattern
Keep provider-specific code isolated:
- Meta adapter
- Google Business adapter
- YouTube adapter
- LinkedIn adapter
- X adapter
- Threads adapter
- WhatsApp provider adapter
- Email adapter

The application modules should call adapters through a consistent interface, not contain provider-specific API details everywhere.

### Webhooks
- Verify signatures/authorization.
- Validate payload.
- Deduplicate by provider event ID or idempotency key.
- Store event status.
- Process safely.
- Retry transient errors.
- Avoid replay attacks.
- Never trust webhook payload without validation.

### Background job requirements
- Scheduling
- Queue
- Retry with backoff
- Timeout
- Idempotency
- Job status
- Failure log
- Dead-letter/failed state
- Admin retry
- Rate-limit awareness
- Monitoring

Jobs:
- Sync social comments/messages
- Sync Google reviews
- Sync Meta metrics
- Sync WhatsApp status
- Publish scheduled posts
- Generate AI drafts
- Send notifications
- Check task deadlines
- Escalate tasks
- Check hoarding expiry
- Check newspaper proof
- Camp reminders
- Daily/weekly/monthly report jobs

Use Supabase-supported scheduled/queue mechanisms where feasible. Add Cloudflare Workers or a separate worker only when a documented need exists.

---

## 11. AI architecture and safety

AI calls must be server-side. Each AI feature should have:
- Prompt/version
- Model configuration
- Input schema
- Output schema
- Validation
- Authorized business context
- Usage/cost logging
- Error handling
- Human approval policy

AI features:
- Caption generator
- Platform content variants
- Hashtag suggestions
- Comment sentiment/intent
- Review classification
- Reply draft
- Campaign insights
- Report summary
- Director daily brief
- Marketing assistant

### Approved knowledge base
Maintain verified data for:
- Business names and descriptions
- Departments/services
- Addresses/contact channels
- Doctors (approved public information)
- Hours
- Offers (validity and terms)
- FAQs
- Approved pricing, if relevant and current
- Campaign messaging
- Communication policies
- Medical disclaimer

AI must not invent doctors, services, pricing, timings, policies or performance data.

### AI safety
- No diagnosis or individualized medical advice.
- No fabricated facts.
- No sensitive patient data unless formally authorized and necessary.
- Human approval for complaints, medical concerns, negative reviews and sensitive replies.
- Public actions require explicit workflow authorization.
- AI recommendations are not actions.
- Log relevant AI usage without storing excessive sensitive prompt data.

---

## 12. Automation and escalation rules

### Task reminders
Configurable reminder schedule, initially:
- Reminder before due date (e.g. 24 hours)
- Optional final reminder before deadline
- Deadline missed => mark overdue and trigger escalation

Exact timings configurable in settings; do not hardcode business policy.

### Escalation
- Task owner
- Manager/Marketing Head
- Director for critical/repeated overdue according to rules

Keep original due date, revised date, reason and escalation history. A delay explanation does not automatically close or suppress escalation.

### Other automations
- Scheduled post publishing
- Failed publish alert
- Review sync
- Critical review alert
- WhatsApp campaign status sync
- API connection health alert
- Camp reminders
- Hoarding expiry/renewal
- Newspaper publication proof reminder
- Approval reminder
- Daily Director brief
- Weekly report
- Monthly report

Automation must have:
- Enable/disable switch
- Scope (business)
- Trigger
- Conditions
- Actions
- Audit/run history
- Failure state
- Retry policy
- Owner

---

## 13. Analytics and KPI definitions

Do not mix incompatible platform definitions. Document each metric, source, time zone and attribution.

KPI groups:
- Social content volume and engagement
- Reach and impressions
- Followers/subscribers
- Ads spend, clicks, CTR, CPC, CPM, leads, CPL, conversion
- WhatsApp send/delivery/read/reply/opt-out
- Google review count, rating, sentiment, unanswered and reply rate
- Camps: planned/actual attendance, leads, expense
- Hoardings: active/expired, cost, proof status
- Newspaper: planned/published, expense, proof status
- Tasks: completion, on-time, overdue, escalation
- Campaign budget vs actual

### Data freshness
Show:
- Last sync time
- Source/provider
- Data freshness indicator
- Integration error if stale

Metrics unavailable from an API must be labeled unavailable, not estimated as real.

---

## 14. File storage

Suggested private buckets:
- `marketing-assets`
- `campaign-assets`
- `social-content`
- `camp-proofs`
- `hoarding-proofs`
- `newspaper-proofs`
- `task-proofs`
- `report-exports`

Storage rules:
- Business access checks
- Signed URLs for private files
- File size/type limits
- Upload validation
- Malware scanning strategy where feasible
- Retention policy
- Metadata
- No public bucket for sensitive files by default

Proof requirements may include post URL, screenshot, camp photos, attendance report, newspaper clipping, hoarding installation proof or task attachment.

---

## 15. Testing strategy

### Unit tests
- KPI calculations
- Date/time utilities
- Validation
- Permissions
- Status transitions
- Escalation logic
- Metric transformations

### Component tests
- Forms
- Filters
- Tables
- KPI cards
- Dialogs
- Business selector
- Status badges

### Integration tests
- Auth
- RLS
- Database operations
- Storage permissions
- Edge Functions
- Provider adapters
- Webhook processing

### End-to-end tests
- Login/logout
- Business selection
- Create/assign/complete task
- Proof submission
- Approval workflow
- Create content
- Schedule content
- Publish (mock provider in CI)
- Review response approval
- Report filters/export

### Security tests
- Cross-business access denied
- Unassigned user denied
- Invalid/expired session
- Permission escalation blocked
- Secret exposure check
- Storage access denial
- Webhook signature failure
- Duplicate event prevention

### Quality gates
Before a feature is marked complete:
- Type check passes
- Lint passes
- Unit tests pass
- Relevant integration tests pass
- Build passes
- UI manually reviewed at desktop/mobile
- Error/loading/empty states verified
- Permission/RLS behavior verified
- Documentation updated

---

## 16. GitHub and repository

Private repository recommended:
`sbh-marketing-command-center`

### Branches
Initially:
- `main`
- `feature/<short-name>`
- `fix/<short-name>`

Later add `develop` and release branches if team workflow needs them.

### Git rules
- Do not commit `.env`.
- Commit migrations.
- Commit documentation.
- Do not commit secrets or private patient information.
- Review changes before merging.
- Avoid force-pushing shared branches.
- Meaningful commits.

Examples:
```bash
git add .
git commit -m "feat: build director dashboard shell"
git push
```

### CI
GitHub Actions may run:
- Install dependencies
- Type check
- Lint
- Tests
- Production build

Do not deploy production if required checks fail.

---

## 17. Cloudflare deployment

### Frontend
- Cloudflare Pages
- GitHub integration
- Build command: `npm run build`
- Build output: `dist`
- Preview deployments for non-production branches where available
- Production deploy from approved branch only

### Domain
Use a separate subdomain of the existing domain, such as:
- `marketing.example.com`
- `commandcenter.example.com`

The actual domain must be confirmed by the owner. Do not change the main website DNS or configuration without review. Verify records and rollback plan before adding the subdomain.

### Environment separation
- Local development
- Staging/test
- Production

Each should have appropriate Supabase project/credentials where practical. Never mix test data and live production data.

### Deployment checklist
- Build passes
- Environment variables configured
- HTTPS
- DNS verified
- Auth redirect URLs configured
- CORS settings correct
- Security headers
- Error monitoring
- Smoke tests
- Rollback procedure
- Database migrations reviewed
- Backups verified

---

## 18. Backup, recovery, monitoring and operations

### Backups
- Confirm Supabase backup plan and retention for chosen plan.
- Periodically export important data if required by organization policy.
- Back up configuration and migration history in Git.
- Test restoration—not just backup creation.
- Define recovery point and recovery time expectations.

### Monitoring
Track:
- Frontend errors
- Edge Function failures
- API provider failures
- Webhook processing failures
- Job failures
- Queue backlog
- Sync freshness
- Database performance
- AI usage/cost
- Email delivery
- Publishing failure rate

### Admin operations
Provide:
- Integration health page
- Sync status
- Last successful sync
- Recent errors
- Failed jobs
- Retry controls (permission-gated)
- Automation run history
- Audit log search

---

## 19. Development roadmap and acceptance gates

Build incrementally; do not attempt all modules in one generation.

### Phase 0 — Planning and repo
Deliver:
- Brain file
- README
- Architecture docs
- GitHub private repo
- Folder structure
- Project setup
- `.env.example`
- Initial commit

Gate: clean local install and build.

### Phase 1 — Foundation
Deliver:
- Vite/React/TypeScript
- Tailwind
- Routing
- Design tokens
- Main layout/sidebar/topbar
- Supabase client
- Environment validation
- Error boundaries
- Basic test/lint/build

Gate: app runs locally, build succeeds.

### Phase 2 — Auth and RBAC
Deliver:
- Login/logout
- Profile
- User admin
- Role/permission definitions
- Business access
- Protected routes
- RLS
- Audit baseline

Gate: cross-business access tests pass.

### Phase 3 — Business masters and Director dashboard
Deliver:
- Business master
- Business selector
- Mock data mode (clearly marked)
- KPI cards
- Charts
- Active campaign section
- Tasks/alerts
- Date filters

Gate: dashboard usable and filters consistent.

### Phase 4 — Task management
Deliver:
- Create/edit/assign tasks
- Checklist
- Comments
- Attachments/proof
- Status lifecycle
- Reminders
- Overdue logic
- Escalation
- Email
- History

Gate: task workflow and escalation tests pass.

### Phase 5 — Campaigns and calendar
Deliver:
- Campaign master
- Budget and objective
- Channel mapping
- Unified calendar
- Event/task links
- Filters

Gate: create and track campaigns without external API.

### Phase 6 — Content studio
Deliver:
- Content drafts
- Media
- Platform variants
- AI drafts (secure endpoint)
- Approval
- Scheduling
- Mock publishing adapter
- History and failure states

Gate: content workflow works in mock mode and no false real publishing.

### Phase 7 — Google reviews and inbox
Deliver:
- Integration feasibility documented
- Account/profile connection
- Sync
- Review/message inbox
- AI classification
- Draft reply
- Assignment
- Approval
- Escalation
- Reply history

Gate: mock adapter tests; production connection only after access review.

### Phase 8 — Meta Ads
Deliver:
- API capability/permission checklist
- Connection
- Campaign sync
- Daily metrics
- Charts
- AI insights
- Budget-change approval workflow

Gate: data source and sync freshness visible.

### Phase 9 — WhatsApp provider
Deliver:
- Vendor API documentation
- Connection test
- Templates
- Campaign draft
- Audience validation
- Approval
- Send/schedule only if API and policies allow
- Status webhooks
- Reports
- Opt-out controls

Gate: test recipient/provider environment first; production sending requires authorization.

### Phase 10 — Offline marketing
Deliver:
- Camps
- Attendance/aggregate leads
- Hoardings
- Newspaper ads
- Expenses
- Proof uploads
- Reminders
- Reports

Gate: CRUD, validation, proof and expiry logic work.

### Phase 11 — Analytics/reporting
Deliver:
- Metric definitions
- Daily snapshots
- Business/platform/campaign comparisons
- Period filters
- Reports
- Exports
- Data freshness

Gate: reconcile reports with source data.

### Phase 12 — AI assistant
Deliver:
- Secure AI service
- Approved knowledge base
- Tools with authorization
- Natural language query support for safe data
- Daily brief
- Usage/cost logs
- Safety and approval policies

Gate: permission isolation and hallucination safeguards tested.

### Phase 13 — Automation
Deliver:
- Job scheduling/queue
- Retry/backoff
- Idempotency
- Notifications
- Publishing jobs
- Review sync
- Task escalation
- Expiry/proof reminders
- Daily/weekly/monthly briefs
- Admin run history

Gate: failure/retry and duplicate processing tests.

### Phase 14 — Production readiness
Deliver:
- Full test suite
- Security review
- RLS audit
- Integration review
- Performance review
- Backup/restore test
- Monitoring
- Cloudflare deployment
- Subdomain
- Admin onboarding
- User training
- Launch checklist

Gate: production acceptance sign-off.

---

## 20. Definition of done for every feature

A feature is not complete merely because its UI exists.

Each feature must:
1. Match documented requirements.
2. Have a working UI and appropriate responsive layout.
3. Have validated input.
4. Have authorized data access.
5. Have backend implementation where needed.
6. Have database migrations where needed.
7. Have RLS and permissions reviewed.
8. Have loading, empty, error and success states.
9. Have tests appropriate to risk.
10. Have audit history for sensitive actions.
11. Have no fake production data.
12. Have documentation updated.
13. Have a build passing.
14. Have a clear limitation list if incomplete.
15. Have a Git commit after review.

---

## 21. AI coding agent operating instructions

The coding agent must treat this document as the project source of truth.

### Before each task
1. Read `brain.md`.
2. Read `AGENTS.md`.
3. Inspect current repository and relevant files.
4. Identify current phase and acceptance criteria.
5. List intended changes.
6. Do not modify unrelated modules.

### During implementation
- Work only on the selected task/phase.
- Reuse existing patterns.
- Do not replace working files without understanding them.
- Do not invent APIs or claim provider support without verification.
- Do not expose credentials.
- Do not weaken RLS or security for convenience.
- Do not create placeholder buttons that do nothing.
- Use mock adapters only when explicitly in mock/development mode.
- Do not silently omit requested requirements.
- Ask a concise question only when a critical decision is blocked; otherwise use documented defaults and record assumptions.

### After implementation
1. Run relevant tests.
2. Run type check/lint.
3. Run build.
4. Inspect changed files.
5. Check security and permissions.
6. Update docs and brain file if architecture/requirements changed.
7. Report exact outcome.
8. Identify next task; do not begin another phase automatically.

### Required task report
```text
TASK:
PHASE:

IMPLEMENTED:
FILES CREATED:
FILES MODIFIED:
DATABASE/MIGRATION:
API/INTEGRATION:
TESTS:
BUILD:
SECURITY CHECK:
KNOWN LIMITATIONS:
DOCUMENTATION UPDATED:
NEXT RECOMMENDED TASK:
```

### Stop conditions
Stop and report if:
- Secrets or credentials are required.
- Production data could be changed.
- An API action could publish/send/charge/spend.
- A migration is destructive.
- Required provider access is unavailable.
- Security policy would be weakened.
- The requested feature conflicts with documented architecture.

Never execute destructive production actions without explicit approval.

---

## 22. `AGENTS.md` operational rules

Create a concise agent rule file that points to this brain and enforces:
- Read brain first
- Current phase only
- Inspect before edit
- Small changes
- No secrets
- No production writes without approval
- Tests/build
- Documentation
- Task report
- Do not claim completion without evidence

The full product specification belongs in `brain.md`; agent behavior rules belong in `AGENTS.md`.

---

## 23. Initial project setup checklist

Local Windows 11 setup:

1. Verify Node.js LTS and npm.
2. Verify Git.
3. Create project directory, e.g. `D:\SBH_MARKETING_COMMAND_CENTER`.
4. Initialize React + Vite + TypeScript.
5. Install approved dependencies.
6. Configure Tailwind.
7. Create the folder structure.
8. Create `.gitignore`.
9. Create `.env.example`; keep real `.env` private.
10. Create Supabase project.
11. Create Supabase client and environment validation.
12. Create README, brain.md, AGENTS.md and docs.
13. Run local development server.
14. Run lint/type check/build.
15. Initialize private GitHub repo.
16. Push initial commit.
17. Connect Cloudflare Pages after the local build is stable.

Do not paste passwords, tokens, service-role keys, OAuth secrets or private patient data into chat or AI prompts.

---

## 24. Recommended initial dependencies

Review package compatibility before installing/upgrading:
- `react`
- `react-dom`
- `typescript`
- `vite`
- `react-router-dom`
- `@supabase/supabase-js`
- `@tanstack/react-query`
- `recharts`
- `lucide-react`
- `tailwindcss`
- `@tailwindcss/vite`
- `zod`
- `react-hook-form`
- `@hookform/resolvers`
- Date utilities (choose one, e.g. `date-fns`)

Testing/dev tools may include:
- Vitest
- React Testing Library
- Playwright
- ESLint
- Prettier

Avoid unnecessary libraries and confirm their maintenance/compatibility.

---

## 25. Initial navigation proposal

```text
Overview
  └── Director Dashboard

Marketing
  ├── Campaigns
  ├── Content Studio
  ├── Publishing Calendar
  ├── Social Accounts
  ├── Meta Ads
  └── WhatsApp Campaigns

Engagement
  ├── Unified Inbox
  └── Google Reviews

Offline
  ├── Camps & Events
  ├── Hoardings
  └── Newspaper Ads

Operations
  ├── Tasks & Delegation
  ├── Approvals
  └── Notifications

Insights
  ├── Analytics
  ├── Reports
  └── AI Assistant

Administration
  ├── Businesses
  ├── Users & Roles
  ├── Integrations
  ├── Automation
  ├── Settings
  └── Audit Logs
```

Navigation items must be permission-aware.

---

## 26. Environment variables

Frontend variables are public at build/runtime in the browser and must contain only publishable values.

Example `.env.example`:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Server-side secrets are configured in Supabase Edge Function secrets or another approved secret store:
- OpenAI key
- Meta client secret
- Google client secret
- WhatsApp provider API key
- Email provider key

Do not prefix server secrets with `VITE_`. Never commit real values.

---

## 27. Initial acceptance checklist

### Foundation
- [x] App starts locally
- [x] Build passes
- [x] Type check passes
- [x] Lint passes
- [x] Git initialized
- [ ] Private repository remote linked
- [x] `.env` ignored
- [x] Supabase client works (with development fallback)

### Security
- [x] Auth works (Local RBAC session + Supabase Auth client configured)
- [x] RLS enabled (Master SQL migration with RLS policies created in supabase/migrations/20261128_initial_schema.sql)
- [x] Business access verified (User business access scoping active)
- [x] Roles/permissions verified (9 roles + 36 granular permissions mapped)
- [x] No secrets in frontend
- [x] Audit log for sensitive actions (audit_logs table schema ready)

### UX
- [x] Desktop layout
- [x] Mobile layout
- [x] Loading states
- [x] Empty states
- [x] Error states
- [x] Navigation works
- [x] Buttons perform actions
- [x] Filters work (Business selector context active)

### Integrations
- [ ] API feasibility documented
- [ ] Connections are clearly labeled
- [ ] Sync timestamps displayed
- [ ] Failed sync visible
- [x] Mock data labeled (DEMO DATA banner and badges active)

### Operations
- [ ] Backups
- [ ] Restore procedure
- [ ] Monitoring
- [ ] Deployment rollback
- [ ] Documentation
- [ ] User training

---

## 28. First task for the coding agent

Do not implement the entire system immediately.

### Phase 0 / Task 1
Inspect the current workspace and report:
- Existing files
- Installed Node/npm/Git versions
- Current project status
- Whether the directory is empty or an existing app
- Potential conflicts
- Missing prerequisites

Do not delete or overwrite anything during this inspection.

### Phase 0 / Task 2
After inspection, set up the project foundation:
- Vite + React + TypeScript
- Tailwind
- Router
- Supabase client placeholder configuration
- TanStack Query
- Reusable design tokens
- Main application layout
- Sidebar/topbar
- Business selector (mock businesses clearly labeled)
- Empty dashboard skeleton
- Environment validation
- README
- `.env.example`
- `.gitignore`
- `AGENTS.md`
- `docs/` baseline

### Task 2 acceptance
- Local server starts
- Build passes
- No TypeScript errors
- No secrets
- Responsive layout
- No fake production data
- Initial commit ready

Only after Task 2 passes should the agent proceed to authentication and business access.

---

## 29. Long-term product roadmap

Future possible modules, only after the core platform is stable:
- Lead source attribution and marketing funnel
- Campaign ROI analysis (only where reliable conversion data is available)
- Creative library and asset approval
- Brand guideline enforcement
- AI content calendar
- AI campaign anomaly detection
- Vendor and offline marketing expense management
- QR campaign tracking
- Landing-page builder or campaign landing-page integration
- Referral tracking
- UTM builder and link tracking
- Team productivity and workload
- Scheduled executive reports
- Mobile/PWA experience
- Additional branches/business units

These are future enhancements, not Phase 1 requirements. Keep architecture extensible but avoid building speculative complexity now.

---

## 30. Final guiding rule

Build a secure, reliable, maintainable SBH Marketing Command Center in small verified increments. Prioritize foundation, data security, multi-business access, task accountability and core dashboards before complex external integrations.

**Never trade security, accurate data, maintainability or platform compliance for speed.**

When unsure, inspect the repository, check official provider documentation, document the assumption, and ask for approval only when a critical decision or risky action is blocked.
