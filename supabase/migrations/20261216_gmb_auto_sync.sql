-- Every 2 minutes, call gmb-auto-sync. The shared secret is generated here and never leaves the database
-- and the Edge Function (service role).
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

CREATE TABLE IF NOT EXISTS public.internal_cron (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  secret text NOT NULL DEFAULT encode(extensions.gen_random_bytes(32), 'hex')
);
ALTER TABLE public.internal_cron ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.internal_cron FROM anon, authenticated;
INSERT INTO public.internal_cron (id) VALUES (true) ON CONFLICT (id) DO NOTHING;

SELECT cron.schedule(
  'gmb-auto-sync',
  '*/2 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://fdpkflazswamyvcfrvbm.supabase.co/functions/v1/gmb-auto-sync',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (SELECT secret FROM public.internal_cron)),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);
