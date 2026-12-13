-- The Gmail address each company verified for alert emails.
-- Holds an encrypted token, so only Edge Functions (service role) may touch it.
CREATE TABLE IF NOT EXISTS public.org_email_senders (
  organization_id uuid PRIMARY KEY REFERENCES public.organizations(id) ON DELETE CASCADE,
  email text NOT NULL,
  refresh_token_ciphertext text NOT NULL,
  refresh_token_iv text NOT NULL,
  refresh_token_tag text NOT NULL,
  connected_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.org_email_senders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.org_email_senders FROM anon, authenticated;
