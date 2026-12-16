begin;
alter table public.library_items
 add column if not exists download_limit integer check (download_limit > 0),
 add column if not exists code_used bigint not null default 0 check (code_used >= 0);

-- The same conditional UPDATE checks the current version and consumes a use.
-- A concurrent save leaves code_used untouched unless the code/limit is reset.
create or replace function public.library_bump(item uuid,expected uuid)
returns boolean language sql set search_path = '' as $$
 with changed as (
  update public.library_items set count=count+1,
    code_used=case when access='locked' and download_limit is not null
                   then code_used+1 else code_used end
  where id=item and version=expected and published
    and (access='open' or download_limit is null or code_used<download_limit)
  returning id
 ) select exists(select 1 from changed)
$$;
notify pgrst, 'reload schema';
commit;
