-- Apply once after the original schema. Also included in the new schema.sql.
begin;
create table public.hq_entries(
 id uuid primary key default gen_random_uuid(),
 day date not null default current_date,
 category text not null check(category in ('Analytics','Marketing','Money','Issues','Reviews','Automations')),
 metric text not null check(length(trim(metric)) between 1 and 70),
 source text not null check(length(trim(source)) between 1 and 120),
 amount bigint not null default 1 check(amount between 0 and 9999999999),
 note text default '' check(length(note)<=2000),
 ref text unique default gen_random_uuid()::text,
 updated timestamptz default now()
);
alter table public.hq_entries enable row level security;
revoke all on public.hq_entries from anon,authenticated,public;
grant select,insert,update on public.hq_entries to authenticated;
create policy founder_entries on public.hq_entries for all to authenticated using(public.founder()) with check(public.founder());
create function trinket.activity() returns trigger language plpgsql security definer set search_path='' as $$
begin
if tg_table_name='people' then
 insert into public.hq_entries(metric,source,category) values ('Participants joined','Pilot','Analytics');
elsif tg_op='INSERT' then
 insert into public.hq_entries(metric,source,category) values ('Groups created','Pilot','Analytics');
elsif new.locked and not old.locked then
 insert into public.hq_entries(metric,source,category) values ('Groups drawn','Pilot','Analytics');
end if;
return new;
end;$$;
create trigger activity_rooms after insert or update of locked on trinket.rooms for each row execute function trinket.activity();
create trigger activity_people after insert on trinket.people for each row execute function trinket.activity();
commit;
