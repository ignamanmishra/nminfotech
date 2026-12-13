-- Rate limiting for "forgot password" codes. Only hashes are kept, never the email or IP itself.
-- The code itself is created, stored and checked by Supabase Auth, not here.
create table if not exists public.password_otp_requests (
  id bigint generated always as identity primary key,
  email_hash text not null,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists password_otp_requests_email_idx on public.password_otp_requests (email_hash, created_at);
create index if not exists password_otp_requests_ip_idx on public.password_otp_requests (ip_hash, created_at);
create index if not exists password_otp_requests_time_idx on public.password_otp_requests (created_at);

-- Used only by the password-otp Edge Function with the service role; browsers get no access.
alter table public.password_otp_requests enable row level security;
revoke all on public.password_otp_requests from anon, authenticated;
