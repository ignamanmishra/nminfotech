# NM INFOTECH AUTOMATION CLOUD — TRANSACTIONAL & AUTH EMAIL SPECIFICATION

## 1. Architecture (No Node.js Migration)
- **Supabase Auth + Custom SMTP:** Handles `confirm_email`, `password_reset`, and `email_change` via a verified custom SMTP provider (Resend / AWS SES / Postmark / ZeptoMail).
- **Supabase Edge Function (`send-saas-email`):** Handles business & lifecycle transactional emails using `VERIFIED_SENDER`, `ALLOWED_TEMPLATES`, JWT + org-membership checks, rate limiting (30/hr/user), and `email_outbox` delivery logs.

## 2. DNS & Deliverability Checklist
- Configure **SPF**, **DKIM**, and **DMARC** on the verified sending domain (`auth.<domain>` / `notify.<domain>`).
- Disable link click-tracking on Auth emails so Supabase `ConfirmationURL` links are never rewritten.

## 3. 16 Branded Templates (`ALLOWED_TEMPLATES`)
1. `confirm_email`
2. `welcome_activated`
3. `password_reset`
4. `team_invitation`
5. `membership_accepted`
6. `security_signin_alert`
7. `email_change`
8. `subscription_started`
9. `payment_receipt`
10. `payment_failed`
11. `renewal_reminder`
12. `trial_ending`
13. `ai_credit_warning`
14. `workflow_attention`
15. `support_ticket_update`
16. `scheduled_report_ready`
