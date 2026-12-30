-- Run once on a fresh Supabase staging project.
begin;
create schema trinket;
revoke all on schema trinket from public, anon, authenticated;
create table trinket.owners(id uuid primary key references auth.users on delete cascade);
create table trinket.rooms(id uuid primary key default gen_random_uuid(), host uuid not null references auth.users, title text not null check(length(trim(title)) between 1 and 60), cap int not null check(cap in(25,40,50)), locked boolean default false not null);
create table trinket.people(room uuid references trinket.rooms, person uuid references auth.users, nickname text not null check(length(trim(nickname)) between 1 and 30), clue text not null check(length(trim(clue)) between 1 and 200), recipient uuid, primary key(room,person), unique(room,recipient), check(person<>recipient),foreign key(room,recipient) references trinket.people(room,person));
create function public.founder() returns boolean language sql stable security definer set search_path='' as $$
select coalesce(auth.jwt()->>'aal'='aal2',false) and exists(select from trinket.owners where id=auth.uid());
$$;
create table public.contacts(id uuid primary key default gen_random_uuid(), label text not null check(length(trim(label)) between 1 and 100), kind text not null, stage text not null, followup date, notes text, created_at timestamptz default now());
alter table public.contacts enable row level security;
revoke all on public.contacts from anon, authenticated, public;
grant select, insert, update on public.contacts to authenticated;
create policy founder_access on public.contacts for all to authenticated using(public.founder()) with check(public.founder());
create function public.swap(action text, code uuid default null, title text default null, budget int default null, nickname text default null, clue text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); r trinket.rooms; ids uuid[]; n int;
begin
if me is null or auth.jwt()->>'aal' is distinct from 'aal2' then raise exception 'Verify your authenticator first'; end if;
if action='create' then
insert into trinket.rooms(host,title,cap) values(me,title,budget) returning id into code;
end if;
if action in ('create','join','draw') then
select * into r from trinket.rooms where id=code for update;
if not found or r.locked then raise exception 'Unavailable or already drawn'; end if;
if action='draw' then
if me<>r.host then raise exception 'Host only'; end if;
select array_agg(person order by gen_random_uuid()) into ids from trinket.people where room=code;
n:=cardinality(ids);
if n<3 then raise exception 'At least three people required'; end if;
for i in 1..n loop
update trinket.people set recipient=ids[1+i%n] where room=code and person=ids[i];
end loop;
update trinket.rooms set locked=true where id=code;
else
if (select count(*) from trinket.people where room=code)>=12 then raise exception 'Group full'; end if;
insert into trinket.people(room,person,nickname,clue) values(code,me,nickname,clue);
end if;
end if;
return (select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'title',x.title,'budget',x.cap,'host',x.host=me,'count',(select count(*) from trinket.people y where y.room=x.id),'recipient',z.nickname,'clue',z.clue)),'[]') from trinket.rooms x join trinket.people p on x.id=p.room and p.person=me left join trinket.people z on z.room=x.id and z.person=p.recipient);
end;$$;
revoke all on function public.swap(text,uuid,text,int,text,text),public.founder() from public,anon;
grant execute on function public.swap(text,uuid,text,int,text,text),public.founder() to authenticated;
commit;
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
