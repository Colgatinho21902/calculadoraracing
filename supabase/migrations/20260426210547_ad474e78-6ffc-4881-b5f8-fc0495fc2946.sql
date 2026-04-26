create table public.access_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  username text,
  event text not null,
  ip_address text,
  user_agent text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index idx_access_logs_created_at on public.access_logs(created_at desc);
create index idx_access_logs_user_id on public.access_logs(user_id);
create index idx_access_logs_event on public.access_logs(event);

alter table public.access_logs enable row level security;

create policy "Admins view all access logs"
  on public.access_logs for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- Usuários autenticados podem inserir o próprio log de login
-- (a edge function admin usa service role e ignora RLS para os demais eventos)
create policy "Users insert own access log"
  on public.access_logs for insert to authenticated
  with check (auth.uid() = user_id);