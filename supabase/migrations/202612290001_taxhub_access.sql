create schema if not exists taxhub_private;
revoke all on schema taxhub_private from public, anon, authenticated;

create table taxhub_private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
revoke all on table taxhub_private.admins from public, anon, authenticated;

create table public.taxhub_saved_records (
  owner_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('favorites','quotes','offers','scenarios','filing','moving','savings')),
  records jsonb not null check (jsonb_typeof(records) = 'object' and octet_length(records::text) <= 340000),
  version integer not null check (version > 0),
  primary key (owner_id,category)
);

alter table public.taxhub_saved_records enable row level security;
revoke all on table public.taxhub_saved_records from public, anon, authenticated;
grant select, insert on public.taxhub_saved_records to authenticated;
grant update (records,version) on public.taxhub_saved_records to authenticated;

create policy read_own_records on public.taxhub_saved_records for select to authenticated
  using ((select auth.uid()) = owner_id and (select auth.jwt()->>'is_anonymous') is distinct from 'true');
create policy create_own_records on public.taxhub_saved_records for insert to authenticated
  with check ((select auth.uid()) = owner_id and (select auth.jwt()->>'is_anonymous') is distinct from 'true');
create policy update_own_records on public.taxhub_saved_records for update to authenticated
  using ((select auth.uid()) = owner_id and (select auth.jwt()->>'is_anonymous') is distinct from 'true')
  with check ((select auth.uid()) = owner_id and (select auth.jwt()->>'is_anonymous') is distinct from 'true');

create function public.taxhub_is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$
    select exists(
      select 1 from taxhub_private.admins
      where user_id = auth.uid() and auth.jwt()->>'is_anonymous' is distinct from 'true'
    );
  $$;
revoke all on function public.taxhub_is_admin() from public, anon, authenticated;
grant execute on function public.taxhub_is_admin() to authenticated;

create function public.taxhub_set_admin(target uuid, enabled boolean) returns void
  language plpgsql security definer set search_path = ''
  as $$
  begin
    -- Serialize role changes so two admins cannot concurrently remove one another.
    perform pg_catalog.pg_advisory_xact_lock(21867,1);
    if not public.taxhub_is_admin() then
      raise exception 'Administrator access is required' using errcode = '42501';
    end if;
    if target is null or target = auth.uid() or enabled is null then
      raise exception 'Select another member' using errcode = '22023';
    end if;
    if enabled then
      insert into taxhub_private.admins(user_id) values (target) on conflict do nothing;
    else
      delete from taxhub_private.admins where user_id = target;
    end if;
  end;
  $$;
revoke all on function public.taxhub_set_admin(uuid,boolean) from public, anon, authenticated;
grant execute on function public.taxhub_set_admin(uuid,boolean) to authenticated;
