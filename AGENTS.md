# SBH Marketing Command Center — Agent Operational Guidelines (AGENTS.md)

> **Source of Truth:** [brain.md](./brain.md)  
> This file outlines operational rules, behavioral bounds, and quality gates for AI coding agents and human engineers working on the **SBH Marketing Command Center**.

---

## 1. Prime Directive & Source of Truth

1. **Always read `brain.md` first** before initiating any design, coding, or migration task. `brain.md` contains the master architecture, security models, business rules, and multi-phase roadmap.
2. **Phase Boundary Enforcement:** Work strictly within the current approved phase. Do NOT leap into future phases (e.g. attempting production API integrations before database RLS and baseline UI workflows are validated).
3. **Inspect Before Edit:** Always inspect existing code, files, dependencies, and configuration before editing or creating new files. Never perform blind overwrites or delete files without inspection.

---

## 2. Security & Zero-Trust Policies

1. **No Secrets in Code or Frontend:**
   - Never place service-role keys, private API keys, or provider secrets into frontend files, Git commits, or `.env.example`.
   - Frontend variables must be limited to public/publishable values prefixed with `VITE_`.
   - Server-side secrets belong in Supabase Edge Function Secrets or secure secret vaults.
2. **No Fake Production Data:**
   - Any development or placeholder data must be explicitly labeled `DEMO DATA` or `MOCK`.
   - Never fabricate production analytics, fake customer reviews, or pretend integration metrics.
3. **Human-in-the-Loop for Sensitive Actions:**
   - AI draft replies, campaign publishing, ad budget modifications, and bulk messaging strictly require human approval workflows.
4. **Data Isolation (RLS):**
   - Every multi-tenant business query must respect `business_id` scoping and Supabase Row Level Security (RLS).
   - "All Businesses" view is strictly reserved for authorized global roles (e.g., Director, Super Admin).

---

## 3. Engineering & Code Standards

1. **TypeScript Strict Mode:** No `any`. Explicit interfaces and Zod schemas for all data boundaries.
2. **Component Architecture:**
   - Modular, reusable, well-named components under `src/components/` and `src/modules/`.
   - Clear separation between UI layout, domain components, and backend/API services (`src/services/`).
3. **State Management:**
   - Server state, caching, and mutation via `@tanstack/react-query`.
   - Global client context via React Context (e.g., `BusinessContext`).
4. **Resilience & UX Standards:**
   - Every screen, query, and mutation must implement:
     - Loading skeleton or spinner
     - Empty state with clear call-to-action
     - Error state with recovery / retry option
     - Responsive behavior on desktop, tablet, and mobile viewport.

---

## 4. Operational Guardrails & Stop Conditions

Stop immediately and request clarification or explicit approval if:
- A task requires credentials or secrets.
- An operation could cause destructive changes to database schema or production data.
- An operation triggers external provider charges (ad spend, SMS/WhatsApp delivery).
- A requested change conflicts with `brain.md` specifications or violates tenant security boundaries.

---

## 5. Post-Task Reporting Format

After completing any task, provide a structured status report:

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
