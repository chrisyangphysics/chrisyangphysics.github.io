begin;
-- Install in a dedicated project. Only the server-side library function accesses these tables.
insert into storage.buckets (id,name,public,file_size_limit)
values ('utopia-library','utopia-library',false,10485760);

create table public.library_items (
 id uuid primary key, version uuid not null, object uuid unique not null,
 title text not null, subject text not null check(subject in ('0','1','2','3','4')),
 stage text not null check(stage in ('ig','as','a2','sl','hl')), chapter text not null,
 kind text not null, ext text not null, size integer not null check(size between 1 and 10485760),
 access text not null check(access in ('open','locked')), secret text,
 published boolean not null default false, count bigint not null default 0,
 created_at timestamptz not null default now(),
 check((access='locked')=(secret is not null))
);
create table public.library_limits (
 scope text primary key, until_at timestamptz not null, hits integer not null
);
create table public.library_sessions (
 fingerprint text primary key, owner_id uuid not null references auth.users(id) on delete cascade,
 expires timestamptz not null default now()+interval '1 hour'
);
alter table public.library_items enable row level security;
alter table public.library_limits enable row level security;
alter table public.library_sessions enable row level security;
revoke all on public.library_items,public.library_limits,public.library_sessions from public,anon,authenticated;
grant select,insert,update,delete on public.library_items,public.library_limits,public.library_sessions to service_role;
create function public.library_allow(scope_key text, max_hits integer)
returns boolean language sql set search_path = '' as $$
 insert into public.library_limits as l values (scope_key,now()+interval '1 minute',1)
 on conflict(scope) do update set
 hits=case when l.until_at<=now() then 1 else l.hits+1 end,
 until_at=case when l.until_at<=now() then now()+interval '1 minute' else l.until_at end
 returning hits<=max_hits
$$;
create function public.library_bump(item uuid,expected uuid)
returns boolean language sql set search_path = '' as $$
 with changed as (
  update public.library_items set count=count+1
  where id=item and version=expected and published returning id
 ) select exists(select 1 from changed)
$$;
revoke all on function public.library_allow(text,integer),public.library_bump(uuid,uuid) from public,anon,authenticated;
grant execute on function public.library_allow(text,integer),public.library_bump(uuid,uuid) to service_role;
commit;
