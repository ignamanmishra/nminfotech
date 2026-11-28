# SBH Marketing Command Center

Enterprise multi-business marketing operations, digital reputation management, campaign orchestration, and decision-support intelligence platform for **SBH Group of Hospitals**.

---

## Overview

The **SBH Marketing Command Center** provides a single unified operational dashboard for hospital leadership and marketing teams across all SBH healthcare and wellness business units:
- **SBH Women Hospital**
- **SBH Eye Hospital**
- **SBH Skin Clinic**
- **SBH Medibeauty / Salon**
- *Extensible for future hospital branches & specialized centers*

---

## Key Capabilities (Multi-Phase Roadmap)

- 🎯 **Executive Director Dashboard:** Cross-business KPI aggregation, real-time campaign spend, CPL, lead velocity, and operational alerts.
- 📱 **Omnichannel Content Studio:** Unified content drafting, platform adaptation (Instagram, Facebook, YouTube, LinkedIn, X, Threads), and multi-tier approval workflows.
- 💬 **Unified Social & Review Inbox:** Centralized review responses, sentiment analysis, AI-assisted draft responses, and critical escalation triage.
- 📈 **Performance & Meta Ads Intelligence:** Real-time ad spend, CTR, conversion tracking, budget alerts, and audit trails.
- ⛺ **Offline Marketing & Activations:** Rural/urban health camps, hoarding contracts & proof validation, newspaper clipping verifications, and doctor team coordination.
- 📋 **Task Delegation & Escalation Matrix:** SLA-based accountability, automatic overdue escalation to Director/Management, and verified proof-of-work closures.
- 🤖 **Guardrailed AI Marketing Intelligence:** Context-aware summaries, campaign drafting, and daily briefs with strict patient privacy and zero medical advice boundaries.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS v4, React Router v6 |
| **Data Fetching & State** | TanStack Query v5, React Context |
| **Data Visualization** | Recharts, Lucide React Icons |
| **Validation & Forms** | Zod, React Hook Form |
| **Backend & Database** | Supabase (PostgreSQL, Row Level Security, Auth, Edge Functions, Storage) |
| **Deployment** | Cloudflare Pages with Cloudflare DNS |

---

## Getting Started

### Prerequisites
- Node.js (v20+ LTS recommended, tested on v26+)
- npm (v10+ recommended)
- Git

### Installation
1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd "AI Automation"
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` with your Supabase credentials (in development, mock data fallback is active by default).*

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Build for production:
   ```bash
   npm run build
   ```

---

## Project Structure

```text
src/
├── app/               # App bootstrap, router, providers, auth guards
├── components/        # Reusable enterprise UI primitives (cards, badges, buttons, dialogs)
├── constants/         # Business definitions, system constants, color tokens
├── contexts/          # React contexts (BusinessContext, AuthContext)
├── hooks/             # Custom utility and data hooks
├── layouts/           # Enterprise dashboard layout (Sidebar, Topbar, PageContainer)
├── modules/           # Feature modules (dashboard, tasks, campaigns, social, reviews, etc.)
├── schemas/           # Zod validation schemas
├── services/          # Supabase client, API adapters, integration clients
├── styles/            # Global styles and Tailwind tokens
├── types/             # Domain and platform TypeScript definitions
└── utils/             # Environment validation, formatting, classnames
```

---

## Documentation

- [Project Brain & Source of Truth](./brain.md)
- [Agent Operational Guidelines](./AGENTS.md)
- [Architecture Blueprint](./docs/architecture.md)
- [Setup & Environment Guide](./docs/setup.md)
- [Database Schema Blueprint](./docs/database-schema.md)
