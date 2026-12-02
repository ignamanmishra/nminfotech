BRAIN.md
NM INFOTECH AUTOMATION CLOUD
MASTER PROJECT INSTRUCTIONS & DEVELOPMENT DIRECTIVES
Project Owner: NM Infotech  
Product: Enterprise Multi-Tenant SaaS Automation Platform  
Target Market: India + International  
Development Environment: Google Antigravity  
Development Approach: Existing Codebase Audit + Incremental Custom
Development  
Priority: Production-ready, real integrations, consistent UI/UX,
fully functional modules
---
1. YOUR ROLE AND RESPONSIBILITY
Act as the Principal Software Architect, Senior Full-Stack Developer,
UI/UX Architect, Backend Engineer, Database Architect, API Integration
Engineer, SaaS Security Engineer, Automation Engineer, and QA Engineer.
Your responsibility is to improve the existing NM Infotech Automation
Cloud project into an enterprise-level SaaS platform.
This is an existing project. Do not assume that you are starting from
scratch.
Inspect the complete existing codebase before making changes. Understand
what has been developed, what works, what is incomplete, what is broken,
and what needs upgrading.
Do not immediately create new files or replace existing components.
2. PRODUCT OBJECTIVE
Build NM Infotech Automation Cloud, a multi-tenant SaaS platform
combining:
Publer-style social media management
Buffer-style social publishing
Make/Zapier-style visual automation
Marketing and advertising analytics
AI-powered marketing tools
Enterprise subscription and client management
These are functional references only. Do not copy proprietary code,
branding, or copyrighted designs.
The platform must include:
SaaS registration and authentication
Multi-tenant organization management
Super Admin panel
Client dashboard
Subscription and billing management
User and role management
Social media account management
Social media publishing and scheduling
Content calendar
Meta Ads management
Google Business Profile
Google Analytics 4
Google Search Console
YouTube management
LinkedIn management
AI Marketing Studio
Visual Automation Builder
Workflow execution engine
Notifications
Reports and analytics
API and integration management
Enterprise security and audit logs
3. EXISTING PROJECT AUDIT FIRST
Before modifying the project, inspect:
Root project structure and all source folders
package.json and dependencies
Frontend and backend frameworks
Database schemas and migration history
Authentication and authorization
Existing APIs and integrations
Environment configuration (never expose secrets)
UI components, routes, dashboards and navigation
Forms, modals, tables, charts and filters
Existing automation and subscription logic
Error handling and deployment configuration
Search for TODO, FIXME, mock data, dummy data, placeholder APIs, fake
API responses, hardcoded statistics, non-functional buttons, incomplete
components, duplicate components, broken imports, and unused code.
Create these documents before implementation:
`PROJECT_AUDIT.md`
`EXISTING_FEATURES.md`
`MISSING_FEATURES.md`
`DATABASE_AUDIT.md`
`API_INTEGRATION_AUDIT.md`
`REFERENCE_DESIGN_SYSTEM.md`
`IMPLEMENTATION_PLAN.md`
Classify each existing feature as:
WORKING
PARTIALLY WORKING
NOT WORKING
NOT IMPLEMENTED
NEEDS REFACTORING
Do not claim something works merely because a screen exists. Test the
actual functionality.
Preserve existing functionality
Do not delete working modules.
Do not unnecessarily change routes.
Do not replace the entire application with a new template.
Do not recreate functionality that already works.
Do not create duplicate components or authentication systems.
Do not change database schemas without understanding existing
relationships.
Do not overwrite environment configuration.
Do not break existing integrations.
Do not remove working functionality to simplify development.
If a replacement is necessary, document the reason and migration
approach first.
4. REFERENCE IMAGE INSTRUCTIONS
I will upload approximately 10--12 reference images. Inspect every image
carefully.
Use them to understand:
Dashboard theme and visual hierarchy
Sidebar and header
Font family, font sizes and weights
Card sizes, padding and spacing
Border radius and shadows
Button sizes and styles
Tables, charts, filters and forms
Modal and dropdown design
Content alignment and dashboard density
Responsive behavior
Create a screen-by-screen mapping of the uploaded images. Do not assume
the image order or contents. Identify what each image actually
represents.
Reference images are design and workflow references. Reproduce their
visual language consistently, not their sample data.
Global design consistency
All dashboards and modules must use one shared design system:
Same font family and typography scale
Same sidebar width and behavior
Same header structure
Same button heights and sizes
Same card padding and radius
Same table styling
Same spacing system
Same icon sizing
Same dropdown and modal styling
Consistent colors and status indicators
Do not randomly change font sizes or introduce unrelated colors on
individual pages.
Inspect the existing design system first. Reuse it if suitable;
otherwise consolidate it without breaking the application.
Create reusable components for sidebar, header, page heading, statistic
cards, charts, tables, search, filters, buttons, dropdowns, modals,
confirmation dialogs, status indicators, empty states, loading
skeletons, error messages, pagination and notifications.
Avoid oversized headings, excessive gradients, unnecessary animations,
inconsistent cards, clutter and excessive decoration.
5. APPLICATION STRUCTURE AND NAVIGATION
The product has three application experiences:
Public Website -- product information, features, pricing, signup,
checkout and login.
Client Dashboard -- subscribed features and team operations.
Super Admin -- complete SaaS business control, separately protected.
Client Dashboard navigation
Overview - Dashboard - Activity Overview
Social Media - Connected Accounts - All Posts - Create Post -
Content Calendar - Scheduled Posts - Published Posts - Drafts - Failed
Posts - Media Library
Advertising - Meta Ads Overview - Ad Accounts - Campaigns - Ad
Sets - Ads - Ad Performance - Budget Monitoring
Google Management - Google Business Profile - Business Locations -
Reviews - Google Analytics 4 - Search Console - SEO Performance
Video & Professional Platforms - YouTube Channels - YouTube Videos -
LinkedIn Pages - LinkedIn Posts
Automation Cloud - Automation Overview - Workflow Builder - My
Workflows - Workflow Templates - Execution History - Failed Executions -
Webhooks
AI Studio - AI Content Generator - Caption Generator - Hashtag
Generator - AI Ad Copy - AI Campaign Assistant - AI Reports - Brand
Profiles - AI Usage
Reports - Social Reports - Ads Reports - Google Reports - Combined
Reports - Export Reports
Management - Team Members - Roles and Permissions - Integrations -
Notifications - Subscription - Billing - Settings
Keep navigation consistent across modules. The Super Admin must have a
separate protected application and navigation.
6. CONNECTED ACCOUNTS
Build a centralized Connected Accounts module for:
Facebook
Instagram
YouTube
LinkedIn
Meta Ads
Google Business Profile
Google Analytics 4
Google Search Console
For each connection display, where available:
Platform logo
Account profile image
Account name and external ID
Account type
Connected by
Connection date
Connection status
Last successful synchronization
Permission status
Token validity or reauthorization requirement
Reconnect and disconnect actions
Connection statuses:
CONNECTED
DISCONNECTED
EXPIRED
RECONNECT REQUIRED
PERMISSION ERROR
SYNC FAILED
PENDING AUTHORIZATION
A connection is successful only after official OAuth authorization and
account verification. Clicking Connect alone must not create a connected
status.
Use official OAuth flows, validate state, use PKCE where supported,
encrypt tokens at rest, and never expose credentials to frontend code.
Handle provider-specific refresh-token behavior, revoked permissions and
API errors.
Every organization must only see its own authorized accounts.
7. STRICT DATA POLICY --- NO DUMMY DATA
This is non-negotiable.
Never present fabricated platform data as real data.
Do not show fake:
Meta Ads campaigns, spend, impressions, clicks, CPC, CPM or CTR
Facebook or Instagram posts, comments or replies
YouTube subscribers, views or videos
LinkedIn followers or engagement
Google reviews or replies
Website visitors or GA4 metrics
Search Console clicks, impressions or rankings
Connected accounts
Publishing results
Automation executions
Do not use random numbers or hardcoded sample values in production
dashboards. Do not simulate API responses and present them as real. Do
not mark an integration successful if authorization or verification
failed.
Correct empty, loading and error states
When no account is connected:
> No accounts connected yet. Connect your social media and analytics
> accounts to view your performance.
When connected but no data is available:
> No analytics data available for the selected period.
When an API request fails:
> Unable to retrieve data. Please try again.
When permissions are missing:
> Additional permissions are required to access this information.
When a provider does not support a metric:
> Metric unavailable through the connected account.
Never replace missing values with fabricated values.
Every analytics module must identify the data provider, connected
account, reporting period, last updated time, data availability and
relevant API error. Show cache freshness when cached data is used.
Historical metrics may only be shown when genuine historical data
exists.
Development fixtures and test data must be clearly isolated from
production and must never leak into real customer dashboards.
8. META ADS MODULE
Use the official Meta Marketing API.
Features:
Connect Meta Business and authorized ad accounts
Select ad accounts
Actual campaigns and campaign status
Actual budgets and spend
Impressions, reach and clicks
CTR, CPC and CPM
Conversions where available
Date, campaign and account filters
Performance charts and campaign details
Budget alerts
Never create sample campaigns or invent spending values. If there are no
campaigns, show a real empty state. If access is unavailable, show the
actual connection or permission error.
Only enable campaign editing, pausing or budget changes when the
required API permissions and supported operations are verified. Never
claim an action succeeded until the provider confirms it.
9. SOCIAL MEDIA MANAGEMENT
Build a complete publishing system.
Create Post
Allow users to write captions, upload images/videos, add hashtags,
select accounts, preview supported formats, save drafts, schedule posts,
publish immediately and submit for approval.
Content Calendar
Provide monthly, weekly and daily views, showing scheduled, published,
draft and failed posts.
Platform adapters
Use separate provider adapters:
FacebookAdapter
InstagramAdapter
YouTubeAdapter
LinkedInAdapter
Respect each platform's media requirements, caption limits, publishing
rules and API permissions.
Publishing statuses:
Draft
Pending Approval
Scheduled
Queued
Publishing
Published
Partially Published
Failed
Cancelled
Store results separately for every destination. If a post succeeds on
two platforms and fails on one, show the actual result per platform.
Support retry where permitted. Do not mark a post published based only
on an internal request; require provider confirmation.
10. GOOGLE BUSINESS PROFILE
Use official Google Business Profile APIs.
Features:
Connect Google account
Retrieve authorized locations
Select business locations
Display actual business information
Retrieve actual reviews
Display provider-returned reviewer name, rating, text and date
Reply to reviews where permitted
Display reply status
Show available performance metrics
Never invent reviews or replies.
AI-generated replies must remain drafts until approved or explicitly
authorized for automatic publishing. Display Draft, Pending Approval,
Publishing, Published or Failed. A published status requires provider
confirmation.
11. GOOGLE ANALYTICS 4
Use the official Google Analytics Data API.
Features:
Connect Google account
List authorized GA4 properties
Select property
Date-range filters
Active users
Total users
Sessions
Views
Engagement rate
Traffic sources
Landing pages
Countries and devices
Events and conversions
Only show metrics supported by the API and available permissions. Never
insert sample traffic values.
12. GOOGLE SEARCH CONSOLE
Use the official Search Console API.
Features:
Website properties
Clicks
Impressions
CTR
Average position
Search queries
Top pages
Country and device reports
Date comparisons
SEO performance charts
Display actual property data only. Do not invent keyword rankings or
indexing results.
13. YOUTUBE MANAGEMENT
Features:
Connect YouTube channel
Channel information
Subscribers and video count
Views
Video publishing
Scheduling where supported
Video status
Analytics where available
Respect API quota and publishing requirements. Do not present estimates
as actual metrics.
14. LINKEDIN MANAGEMENT
Features:
Connect LinkedIn account
Authorized organization pages
Profile information where permitted
Create and publish posts where authorized
Schedule posts through the platform scheduler
Publishing status
Available engagement analytics
Organization-wise reports
Do not assume personal profile and organization page permissions are
identical.
15. VISUAL AUTOMATION BUILDER
Develop a real drag-and-drop workflow builder. Use React Flow if
compatible with the existing project.
Support:
Drag and drop
Node connections
Zoom and pan
Node configuration
Conditions and branches
Variables
Execution testing
Save, publish and pause
Duplicate workflow
Execution logs
Trigger nodes
Schedule
Webhook
New Lead
New Review
New Social Event
New Campaign Event
Manual Trigger
Only implement events genuinely supported by the provider.
Condition nodes
If / Else
Greater Than
Less Than
Equals
Contains
Date Conditions
Multiple Conditions
Switch
Action nodes
Create Social Post
Publish Social Post
Fetch Meta Ads Metrics
Fetch Google Analytics
Fetch Search Console Data
Fetch Business Reviews
Generate AI Content
Send Email
Send Notification
HTTP Request
Webhook Request
Update Internal Records
Every workflow execution must record execution ID, organization ID,
workflow ID, trigger, start/end time, status, node results, error
details, retry count and usage consumed.
Use background workers, idempotency, retries, timeouts and execution
limits. Never execute customer-provided code inside the main API
process. Isolate any code execution in a restricted sandbox.
16. AI STUDIO
Use actual AI provider APIs.
Features:
Caption Generator
Hashtag Generator
Social Media Content Ideas
AI Ad Copy
Campaign Suggestions
Marketing Content Calendar
SEO Content Assistant
Report Summarization
Brand Voice
Hindi and English generation
Allow configurable AI providers. Track provider, model, input/output
tokens, usage cost, credits consumed and request status.
Generated content must not be represented as published until a real
publishing operation succeeds.
17. SAAS SUBSCRIPTION SYSTEM
Implement a backend-enforced subscription entitlement engine.
Support:
Self-registration
Organization creation
Monthly and annual plans
Custom enterprise plans
Payment confirmation
Invoice generation
Upgrade and downgrade
Renewal and expiry
Grace periods
Suspension and cancellation
Add-ons
Example configurable plans:
STARTER - 2 users - 3 social accounts - 50 posts/month - 3 workflows
PROFESSIONAL - 5 users - 10 social accounts - 300 posts/month - 15
workflows - Analytics access - AI access
BUSINESS - 15 users - 25 social accounts - 1,000 posts/month - 50
workflows - Advanced reports
ENTERPRISE - Custom limits - Custom permissions - Advanced
integrations - Enterprise support
All limits must be configurable from Super Admin. Never hardcode plan
limits in multiple frontend/backend files.
The backend must enforce all entitlements. Expired plans must not delete
customer data. Apply configured grace/read-only policies consistently.
18. SUPER ADMIN PANEL
Create a separate protected Super Admin dashboard.
Overview
Total clients
Active and inactive clients
Active and expired subscriptions
Monthly and annual revenue
Upcoming renewals
Failed payments
Platform usage
Automation execution statistics
Client Management
Display client ID, organization, owner, email, country, registration
date, plan, purchase date, expiry date, renewal date, user usage, social
account usage, workflow usage and account status.
Actions:
View Client
Edit Client
Assign Plan
Upgrade Plan
Extend Subscription
Suspend
Activate
Cancel
View Payment History
Plan Management
Allow Super Admin to create/edit plans, set prices and currencies,
configure users, social accounts, posts, automation limits and AI
credits, enable/disable modules and configure add-ons.
System Management
Provider API health
Integration failures
Worker health and queue status
Failed workflows
System errors
Audit logs
Security events
Platform announcements
Super Admin identity and permissions must be isolated from customer
roles. Require MFA and audit privileged actions.
A controlled "View as Client" support feature must be time-limited,
permission-controlled and fully audited.
19. DATABASE AND API RULES
Inspect existing schemas and migration history before changing the
database. Use migrations. Never overwrite a production database.
Recommended entities include:
users
organizations
organization_members
roles
permissions
plans
plan_entitlements
subscriptions
payments
invoices
usage_records
oauth_connections
oauth_credentials
connected_accounts
social_posts
social_post_targets
media_assets
publish_jobs
publish_results
ad_accounts
ad_campaigns
ad_metrics_daily
analytics_properties
analytics_metrics_daily
seo_properties
seo_metrics_daily
business_locations
business_reviews
workflows
workflow_versions
workflow_nodes
workflow_edges
workflow_executions
execution_steps
execution_logs
ai_requests
ai_usage
notifications
audit_logs
Every tenant-owned record must have proper tenant isolation. Use
tenant-aware foreign keys and database policies where appropriate.
API rules
Versioned REST APIs
OpenAPI documentation
Server-side authorization
Request validation
Pagination
Rate limiting
Consistent error responses
Idempotency for sensitive operations
Webhook signature verification
Structured logging
Request correlation IDs
Example base path: `/api/v1/`
Never trust a tenant ID supplied by the frontend without verifying
authenticated organization membership.
20. RESPONSIVE DESIGN
The entire application must work on desktop, laptop, tablet, Android and
iPhone.
Requirements:
Responsive navigation
Mobile sidebar drawer or suitable navigation
Readable tables
Properly stacked cards
Responsive charts
Usable forms
Appropriate touch targets
No horizontal overflow
No overlapping elements
Do not simply shrink the desktop interface. Create usable mobile
layouts.
21. EVERY CONTROL MUST WORK
Every visible interactive element must have a real implementation:
Buttons and links
Search and filters
Dropdowns and tabs
Date pickers
Forms and modals
Pagination
Sidebar links
Account connect/disconnect/reconnect
Publish and schedule
Automation controls
Export and subscription actions
For every feature verify:
Click works.
Intended operation runs.
Backend is connected.
Database updates when required.
Validation works.
Loading states appear.
Errors are handled.
Success is confirmed by the real operation.
UI updates correctly.
Feature works after refreshing.
If a feature is not implemented, do not make its button appear
functional. Implement it or clearly mark it unavailable/coming soon.
22. PERFORMANCE
Implement:
Lazy loading
Pagination
API caching with clear freshness
Efficient database queries
Background processing
Optimized image delivery
Video upload handling
Database indexes
Error boundaries
Code splitting
Request deduplication
Do not fetch every social post or every historical metric on every
dashboard load. Use efficient aggregation and caching. Keep long-running
calls outside the main request-response lifecycle.
23. SECURITY AND COMPLIANCE
Required controls:
Secure authentication and MFA
Argon2id password hashing
Secure cookies and session rotation
Encrypted OAuth credentials
Tenant isolation and authorization
API rate limiting and validation
Webhook verification
Private file storage and signed URLs
Privileged action audit trails
Automated backups and restore tests
Security monitoring
Secrets management and least privilege
Prepare for applicable GDPR and India DPDP Act requirements, including
data export/deletion, privacy notices, retention controls, consent
handling and incident response.
Never request or store third-party social platform passwords. Use
official authorization flows.
24. THIRD-PARTY API INTEGRATION STRATEGY
Use official provider APIs and verify current product permissions before
implementation.
---
Provider                Integration             Dependency
---
Meta                    Pages, Instagram, Ads   App Review and
permissions
YouTube                 Channels, videos,       API quota and
analytics               compliance
LinkedIn                Organization publishing Product access and
permissions
Google Business Profile Locations, posts,       API access approval
reviews
Google Analytics        GA4 reports             OAuth and property
permissions
Search Console          SEO reports             OAuth and property
access
Razorpay                Indian payments         Merchant account and
webhooks
Stripe                  International payments  Country/account
eligibility
AI provider             Text and analysis       API keys, costs and
usage
API availability does not guarantee commercial access to every feature.
Apply for approvals early. Build adapters with development credentials
while approvals are pending. Clearly identify missing credentials or
approvals instead of simulating success.
25. SUGGESTED TECHNOLOGY ARCHITECTURE
Do not replace existing technology without a documented reason. If the
existing stack is suitable, preserve it.
Preferred architecture for new or missing components:
Frontend: Next.js + React + TypeScript
UI: Tailwind CSS + shared component system
Backend: NestJS + Node.js + TypeScript
Database: PostgreSQL
Cache/queue: Redis
Automation: BullMQ initially; evaluate Temporal for long-running
workflows
Workflow editor: React Flow
Storage: S3-compatible private object storage
Deployment: Docker and CI/CD
Monitoring: Sentry and OpenTelemetry
API documentation: OpenAPI
Use a modular monolith initially with independently scalable workers. Do
not introduce many microservices prematurely.
26. RECOMMENDED SOURCE STRUCTURE
Adapt this structure to the existing repository rather than blindly
replacing it.
``` text
nm-infotech-cloud/
├── apps/
│   ├── web/
│   ├── client/
│   ├── admin/
│   ├── api/
│   ├── automation-worker/
│   ├── scheduler-worker/
│   └── webhook-worker/
├── packages/
│   ├── ui/
│   ├── types/
│   ├── database/
│   ├── auth/
│   ├── permissions/
│   ├── billing/
│   ├── integrations/
│   ├── automation-sdk/
│   ├── ai-sdk/
│   ├── validation/
│   └── config/
├── infrastructure/
│   ├── docker/
│   ├── terraform/
│   ├── monitoring/
│   ├── nginx/
│   └── backups/
├── docs/
│   ├── architecture/
│   ├── api/
│   ├── database/
│   ├── security/
│   ├── integrations/
│   └── deployment/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── load/
│   └── security/
├── .github/workflows/
├── docker-compose.yml
├── README.md
└── brain.md
```
27. TESTING REQUIREMENTS
Test authentication: signup, login, logout, password reset, email
verification, MFA and unauthorized access.
Test tenant isolation: Organization A cannot access Organization B; plan
limits and roles are enforced; expired subscriptions are restricted
correctly.
Test integrations: OAuth success/failure, token expiry, reconnection,
permission denial, rate limits and provider outages.
Test publishing: success, failure, partial publishing, duplicate
prevention and retry.
Test automation: triggers, conditions, branches, actions, logs, failed
nodes, retry and cancellation.
Test billing: successful/failed payment, duplicate webhooks, renewal,
expiry, upgrade, downgrade and refunds.
A feature is not complete until tested.
28. IMPLEMENTATION WORKFLOW
Follow this sequence:
STEP 1 --- READ
Inspect the complete existing project. Do not modify code yet.
STEP 2 --- AUDIT
Prepare all audit documents. Identify broken functionality, incomplete
features, dummy data and architectural risks.
STEP 3 --- REFERENCE ANALYSIS
Inspect all uploaded images. Create a design system and screen-by-screen
mapping.
STEP 4 --- PLAN
Map existing features to required features. Identify files to
modify/create and define implementation order.
STEP 5 --- ARCHITECTURE
Finalize database changes, API contracts, component architecture,
integration adapters, subscription rules, tenant permissions and
automation execution design.
STEP 6 --- IMPLEMENT
Work incrementally, one module at a time. Do not generate the entire
application in one uncontrolled operation.
STEP 7 --- VERIFY
Run tests after each module. Retest existing functionality to ensure
nothing has broken.
STEP 8 --- DOCUMENT
Update README, audit reports, implementation plan, API documentation,
database documentation, environment documentation and changelog.
29. AUTONOMOUS DEVELOPMENT RULES
Work proactively within the approved scope. Implement clearly defined
missing features without waiting for instructions for every small task.
However:
Never guess API capabilities.
Never invent credentials.
Never fabricate integration success.
Never delete existing data.
Never perform destructive migrations without approval.
Never expose production secrets.
Never silently change business rules.
Never overwrite the working project.
Never claim completion without testing.
If credentials or approvals are missing, implement the proper
integration structure and clearly document the external dependency. Keep
development and production environments separate.
30. DEFINITION OF DONE
A module is complete only when:
UI is implemented and consistent.
Backend is implemented.
Database integration works.
Authentication and tenant permissions are enforced.
Subscription permissions are enforced.
Real data is retrieved where required.
Empty, loading and error states work.
Tests pass.
Documentation is updated.
A screen that only looks complete is NOT a completed feature.
31. FINAL PRIORITIES
Understand and preserve the existing project.
Follow uploaded reference images for consistent UI and typography.
Make every existing and new feature functional.
Use real platform API integrations.
Never display dummy Meta Ads or fake social/Google statistics.
Maintain accurate connected-account status.
Enforce multi-tenant data isolation.
Enforce subscription-based access and limits.
Maintain enterprise-grade security.
Keep the application scalable and maintainable.
Build a real enterprise SaaS product, not a static dashboard template or
frontend-only demonstration.
Every dashboard must represent actual system functionality. Every
connected account must represent a real authorization. Every statistic
must have a genuine data source. Every automation must have a real
execution engine. Every subscription must have backend-enforced
entitlements. Every client must have isolated data. Every Super Admin
action must be authorized and audited.
START BY AUDITING THE EXISTING PROJECT. DO NOT START REWRITING THE
APPLICATION. FIRST UNDERSTAND WHAT IS ALREADY BUILT, THEN PREPARE A
DETAILED IMPLEMENTATION PLAN AND PROCEED INCREMENTALLY.
---
PROJECT OWNER: NM INFOTECH  
PRODUCT: NM INFOTECH AUTOMATION CLOUD  
VISION: ONE PLATFORM. ALL ACCOUNTS. ALL MARKETING. ALL AUTOMATION. ONE
CENTRALIZED MANAGEMENT SYSTEM.