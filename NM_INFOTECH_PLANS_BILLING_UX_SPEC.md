# NM INFOTECH AUTOMATION CLOUD — PLANS & BILLING UX SPECIFICATION

## 1. Customer Billing Routes
- `/pricing`: Backend-driven plan catalog (`fetchPlans()`), monthly/annual toggle, feature comparison, and plan selection CTA.
- `/subscription`: Active plan summary, `cancel_at_period_end` non-destructive cancellation option, entitlement quota bars, and links to `/checkout` and `/billing/usage`.
- `/billing` & `/billing/invoices`: GST-ready invoice table from Supabase `invoices` with print receipt action.
- `/billing/usage`: Monthly metered consumption across AI credits, published posts, workflows, and team seats (`usage_ledger`).
- `/checkout` & `/checkout/result`: Plan/cycle selection, coupon validation, 18% GST breakdown, GSTIN input, Razorpay order initialization (`razorpay-create-order`), and webhook-verified outcome screen.

## 2. Safeguards
- No client-side payment confirmation; subscriptions activate strictly after signed Razorpay webhook (`razorpay-webhook`).
- Cancellation sets `cancel_at_period_end = true` and never deletes customer data.
