# Setup & Local Development Guide

## Prerequisites

- **Node.js**: Version 20 LTS or later (verified compatible with Node 26.x)
- **npm**: Version 10 or later
- **Git**: Configured with user email/name

---

## Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Configure Supabase credentials:
   - `VITE_SUPABASE_URL`: Your Supabase Project URL (`https://<project-ref>.supabase.co`)
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase publishable anonymous key
   - `VITE_APP_ENV`: `development`
   - `VITE_ENABLE_MOCK_DATA`: Set to `true` when testing without live backend database connections.

---

## Available Commands

- `npm run dev`: Launch Vite local development server with HMR.
- `npm run build`: Perform TypeScript type-checking (`tsc -b`) and bundle production assets with Vite (`dist/`).
- `npm run preview`: Serve the built `dist/` directory locally.
- `npm run lint`: Verify coding standards.
