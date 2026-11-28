# Database Schema Blueprint

> Primary Reference: [brain.md Section 8](../brain.md#8-database-blueprint)

The database schema is organized into modular relational domains protected by PostgreSQL Row Level Security (RLS):

---

## 1. Core Identity & Multi-Tenancy
- `organizations`: Root enterprise entity (SBH Group of Hospitals).
- `businesses`: Individual operating units (`SBH Women Hospital`, `SBH Eye Hospital`, `SBH Skin Clinic`, `SBH Medibeauty`).
- `profiles`: User identity profiles linked to `auth.users.id`.
- `roles` & `permissions`: Granular role-based capability mapping.
- `user_business_access`: Explicit many-to-many user-to-business assignment.

---

## 2. Marketing Operations & Campaigns
- `campaigns`: Master parent records spanning digital, offline, and seasonal initiatives.
- `campaign_channels`: Channel distribution links.
- `campaign_leads`: Captured inbound inquiries and patient interest.

---

## 3. Social & Content Engine
- `platform_accounts`: Connected external business accounts (FB, IG, YouTube, LinkedIn, X, Threads).
- `content_posts`: Unified content drafts with multi-platform variations.
- `publishing_jobs`: Scheduled publication queue with retry state machines.

---

## 4. Reputation & Inbox
- `reviews`: Google Business reviews with rating, sentiment, and AI response drafts.
- `social_messages`: Unified inbox comments and Direct Messages.
- `review_responses`: Drafted, approved, and submitted customer replies.

---

## 5. Offline Activations
- `marketing_camps`: Free medical checkup camps, venue specs, and doctor allocations.
- `hoardings`: Outdoor media sites, vendor contracts, proof photos, and expiry timers.
- `newspaper_ads`: Print publications, booking rates, and clipping verifications.

---

## 6. Task Management & Escalations
- `tasks`: Action items with assignees, strict deadlines, checklist, and proof requirements.
- `task_escalations`: Automatic audit log of SLA breaches escalating to Marketing Head/Director.
- `approvals`: Multi-tier approval requests for campaigns, budgets, and public content.
