-- Enum de papéis
create type public.app_role as enum ('admin', 'user');

-- Tabela de perfis
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  display_name text,
  is_active boolean not null default true,
  expires_at timestamptz,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_username on public.profiles(username);

alter table public.profiles enable row level security;

-- Tabela de papéis (separada por segurança)
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

-- Função SECURITY DEFINER para checar papel sem recursão de RLS
create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

-- Função para validar conta (ativa e não expirada)
create or replace function public.is_account_valid(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = _user_id
      and is_active = true
      and (expires_at is null or expires_at > now())
  )
$$;

-- Trigger updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Trigger: cria profile + role quando novo auth.user nasce
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _username text;
  _display text;
  _is_admin boolean;
  _expires timestamptz;
begin
  _username := coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1));
  _display := coalesce(new.raw_user_meta_data->>'display_name', _username);
  _is_admin := coalesce((new.raw_user_meta_data->>'is_admin')::boolean, false);
  _expires := nullif(new.raw_user_meta_data->>'expires_at', '')::timestamptz;

  insert into public.profiles (id, username, display_name, expires_at)
  values (new.id, _username, _display, _expires);

  insert into public.user_roles (user_id, role)
  values (new.id, case when _is_admin then 'admin'::app_role else 'user'::app_role end);

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Policies: profiles
create policy "Users view own profile"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

create policy "Admins view all profiles"
  on public.profiles for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create policy "Users update own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id);

create policy "Admins update all profiles"
  on public.profiles for update to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create policy "Admins insert profiles"
  on public.profiles for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins delete profiles"
  on public.profiles for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- Policies: user_roles
create policy "Users view own roles"
  on public.user_roles for select to authenticated
  using (auth.uid() = user_id);

create policy "Admins view all roles"
  on public.user_roles for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create policy "Admins manage roles insert"
  on public.user_roles for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins manage roles update"
  on public.user_roles for update to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create policy "Admins manage roles delete"
  on public.user_roles for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'));