# NM INFOTECH AUTOMATION CLOUD — PUBLIC, AUTH & ONBOARDING UX SPECIFICATION

## 1. Auth & Public Journey Routes
- `/login`: Split-screen / centered card with email, password reveal toggle, `/forgot-password`, `/register`, and `crypto.getRandomValues` security CAPTCHA.
- `/register` & `CompanyRegistrationModal` ("Get Started" CTA): Company name, work email, password + confirm, country, timezone, industry, optional website, required Terms/Privacy consent, optional marketing consent.
- `/verify-email`: Masked email display, 60-second resend cooldown via `supabase.auth.resend`, change email, sign-in link.
- `/auth/callback`: Exchanges Supabase Auth confirmation code/session (`exchangeCodeForSession`) and routes to `/onboarding`. Distinct from `/oauth/callback` (provider OAuth only).
- `/forgot-password` & `/reset-password`: Uses `supabase.auth.resetPasswordForEmail` and `supabase.auth.updateUser`.
- `/invite/:token`: Loads `organization_invitations` by token and accepts workspace membership.
- `/onboarding`: 7-step Onboarding Wizard (1. Company Profile, 2. Workspace & Brand, 3. Invite Team, 4. Connect Channels with skip, 5. Primary Goals, 6. Plan & Limits, 7. First Action).
