-- Google/Gmail users: unique username from email, born inactive (admin activates).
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
  _username := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)), '[^a-z0-9._-]', '', 'g'));
  if _username = '' then _username := 'usuario'; end if;
  if exists (select 1 from public.profiles where username = _username and id <> new.id) then
    _username := _username || '.' || substr(new.id::text, 1, 6);
  end if;
  _display := coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'display_name', _username);
  insert into public.profiles (id, username, display_name, is_active, expires_at)
  values (new.id, _username, _display, false, null)
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role)
  values (new.id, 'user'::app_role)
  on conflict do nothing;
  return new;
end;
$$;
