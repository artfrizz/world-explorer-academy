-- Run once in the Supabase SQL editor. No administrative key belongs in the app.
create table if not exists public.academy_profiles (
 owner uuid primary key references auth.users(id) on delete cascade,
 progress jsonb not null default '{}'::jsonb,
 revision bigint not null default 0,
 updated_at timestamptz not null default now()
);
create table if not exists public.academy_operations (
 owner uuid not null references auth.users(id) on delete cascade,
 id uuid not null,
 payload jsonb not null,
 created_at timestamptz not null default now(),
 primary key(owner,id)
);
create table if not exists public.academy_snapshots (
 owner uuid not null references auth.users(id) on delete cascade,
 revision bigint not null,
 progress jsonb not null,
 created_at timestamptz not null default now(),
 primary key(owner,revision)
);
alter table public.academy_profiles enable row level security;
alter table public.academy_operations enable row level security;
alter table public.academy_snapshots enable row level security;
create policy own_profile on public.academy_profiles for select to authenticated using(owner=auth.uid());
create policy own_operations on public.academy_operations for select to authenticated using(owner=auth.uid());
create policy own_snapshots on public.academy_snapshots for select to authenticated using(owner=auth.uid());
grant select on public.academy_profiles,public.academy_operations,public.academy_snapshots to authenticated;
revoke insert,update,delete,truncate,references,trigger on public.academy_profiles,public.academy_operations,public.academy_snapshots from authenticated;
revoke all on public.academy_profiles,public.academy_operations,public.academy_snapshots from anon;

create or replace function public.academy_sync(op_id uuid, payload jsonb)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=auth.uid(); p jsonb; incoming jsonb; r bigint; k text; v jsonb; n bigint; old_stamp numeric; new_stamp numeric;
begin
 if u is null then raise exception 'authentication required'; end if;
 if op_id is null or jsonb_typeof(payload) is distinct from 'object' or octet_length(payload::text)>2000000 then raise exception 'invalid payload'; end if;
 if payload->>'mode' is null or payload->>'mode' not in ('baseline','delta') then raise exception 'invalid mode';end if;
 insert into academy_profiles(owner) values(u) on conflict do nothing;
 select progress,revision into p,r from academy_profiles where owner=u for update;
 if exists(select 1 from academy_operations where owner=u and id=op_id) then
  if (select o.payload from academy_operations o where o.owner=u and o.id=op_id)<>payload then raise exception 'operation ID reused'; end if;
  return jsonb_build_object('progress',p,'revision',r);
 end if;
 incoming:=payload->'progress';
 if incoming is null or incoming->>'schemaVersion' is distinct from '2' or jsonb_typeof(incoming->'words') is distinct from 'object' or jsonb_typeof(incoming->'completed') is distinct from 'array' then raise exception 'unsupported progress'; end if;
 if p<>'{}'::jsonb and p->>'schemaVersion' is distinct from '2' then raise exception 'newer server schema: update the game';end if;
 foreach k in array array['xp','totalCorrect','reviewRuns'] loop
  if jsonb_typeof(incoming->k) is distinct from 'number' or (incoming->>k)::numeric<0 or (incoming->>k)::numeric<>trunc((incoming->>k)::numeric) then raise exception 'invalid counter';end if;
 end loop;
 if p='{}'::jsonb then p:=incoming;
 else
  for k,v in select * from jsonb_each(incoming) loop
   if not p ? k then p:=jsonb_set(p,array[k],v); end if;
  end loop;
  foreach k in array array['xp','totalCorrect','reviewRuns'] loop
   if payload->>'mode'='delta' then
    n:=coalesce((payload->'delta'->>k)::bigint,0);if n<0 or n>1000000 then raise exception 'invalid delta'; end if;
    p:=jsonb_set(p,array[k],to_jsonb(coalesce((p->>k)::bigint,0)+n));
   else p:=jsonb_set(p,array[k],to_jsonb(greatest(coalesce((p->>k)::bigint,0),coalesce((incoming->>k)::bigint,0)))); end if;
  end loop;
  foreach k in array array['completed','unlockedCountryCodes'] loop
   p:=jsonb_set(p,array[k],(select coalesce(jsonb_agg(value),'[]') from (select distinct value from jsonb_array_elements(coalesce(p->k,'[]')||coalesce(incoming->k,'[]'))) q));
  end loop;
  foreach k in array array['unlockedCountries','streakDays'] loop
   p:=jsonb_set(p,array[k],to_jsonb(greatest(coalesce((p->>k)::bigint,0),coalesce((incoming->>k)::bigint,0))));
  end loop;
  p:=jsonb_set(p,'{lastDate}',to_jsonb(greatest(coalesce(p->>'lastDate',''),coalesce(incoming->>'lastDate',''))));
  for k,v in select * from jsonb_each(incoming->'words') loop
   old_stamp:=coalesce((p->'words'->k->>'updatedAt')::numeric,0);new_stamp:=coalesce((v->>'updatedAt')::numeric,0);
   if not (coalesce(p->'words','{}') ? k) or new_stamp>old_stamp or (new_stamp=0 and old_stamp=0 and coalesce((v->>'mastery')::int,0)>coalesce((p->'words'->k->>'mastery')::int,0)) then p:=jsonb_set(p,array['words',k],v); end if;
  end loop;
  p:=jsonb_set(p,'{errorCounts}',coalesce(p->'errorCounts','{}'));
  for k,v in select * from jsonb_each(coalesce(incoming->'errorCounts','{}')) loop
   if payload->>'mode'='delta' then n:=coalesce((payload->'errors'->>k)::bigint,0);if n<0 or n>1000000 then raise exception 'invalid errors';end if;n:=coalesce((p->'errorCounts'->>k)::bigint,0)+n;
   else n:=greatest(coalesce((p->'errorCounts'->>k)::bigint,0),(v::text)::bigint);end if;
   p:=jsonb_set(p,array['errorCounts',k],to_jsonb(n));
  end loop;
 end if;
 r:=r+1;
 insert into academy_operations(owner,id,payload) values(u,op_id,payload);
 update academy_profiles set progress=p,revision=r,updated_at=now() where owner=u;
 insert into academy_snapshots(owner,revision,progress) values(u,r,p);
 delete from academy_snapshots where owner=u and revision<r-99;
 return jsonb_build_object('progress',p,'revision',r);
end $$;
revoke all on function public.academy_sync(uuid,jsonb) from public,anon;
grant execute on function public.academy_sync(uuid,jsonb) to authenticated;
