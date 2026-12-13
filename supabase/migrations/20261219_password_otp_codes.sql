-- Our own 6-digit reset code. Only a keyed hash is stored; a code expires and allows a few tries.
alter table public.password_otp_requests
  add column if not exists code_hash text,
  add column if not exists expires_at timestamptz,
  add column if not exists attempts integer not null default 0,
  add column if not exists used_at timestamptz;
