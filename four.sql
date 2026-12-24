create table if not exists public.pairform_four (
 scope text not null check (scope in ('four')),
 rev integer not null,
 payload text not null,
 saved bigint not null,
 primary key(scope,rev)
);
alter table public.pairform_four enable row level security;
revoke all on table public.pairform_four from anon, authenticated;
grant select,insert on table public.pairform_four to service_role;
