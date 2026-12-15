-- Security hardening (apply in the Supabase project yimsqrmjxsnkrwiujjgn).
-- Also disable public signup in Auth settings (disable_signup = true) and
-- set password policy: min length 8, lower+upper+digit required.

-- 1) Never trust user-controlled signup metadata for role or validity.
--    New accounts are born inactive; the admin edge function activates them.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _username text;
  _display text;
begin
  _username := lower(coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)));
  _display := coalesce(new.raw_user_meta_data->>'display_name', _username);
  insert into public.profiles (id, username, display_name, is_active, expires_at)
  values (new.id, _username, _display, false, null)
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role)
  values (new.id, 'user'::app_role)
  on conflict do nothing;
  return new;
end;
$$;

alter table public.profiles alter column is_active set default false;

-- 2) Users cannot reactivate/renew themselves or change username.
create or replace function public.prevent_profile_privileged_updates()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.has_role(auth.uid(), 'admin') then
    return new;
  end if;
  if new.is_active is distinct from old.is_active
     or new.expires_at is distinct from old.expires_at
     or new.username is distinct from old.username then
    raise exception 'Campos administrativos só podem ser alterados pelo administrador';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_privileged_updates on public.profiles;
create trigger profiles_prevent_privileged_updates
before update on public.profiles
for each row execute function public.prevent_profile_privileged_updates();

-- 3) access_logs: only known events from the owner.
drop policy if exists "Users insert own access log" on public.access_logs;
create policy "Users insert own access log"
  on public.access_logs for insert to authenticated
  with check (auth.uid() = user_id and event in ('login','logout','calc_open'));

-- 4) Defense in depth: anon gets nothing on app tables.
revoke all on all tables in schema public from anon;
