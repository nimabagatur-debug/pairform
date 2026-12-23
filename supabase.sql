create table if not exists public.pairform_snapshots (
 scope text not null check (scope in ('challenge','classic')),
 rev integer not null,
 payload text not null,
 saved bigint not null,
 primary key(scope,rev)
);
alter table public.pairform_snapshots enable row level security;
revoke all on table public.pairform_snapshots from anon, authenticated;
grant select,insert on table public.pairform_snapshots to service_role;
