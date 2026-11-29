-- Disposable test users and all changes are rolled back, including successful tests.
begin;
insert into auth.users(id) values('10000000-0000-4000-8000-000000000001'),('10000000-0000-4000-8000-000000000002');
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
do $$
declare baseline jsonb:='{"mode":"baseline","progress":{"schemaVersion":2,"xp":100,"totalCorrect":1,"reviewRuns":0,"completed":[1001],"words":{},"errorCounts":{},"unlockedCountries":1,"unlockedCountryCodes":["GB"],"streakDays":1,"lastDate":"2026-11-30"}}'; delta jsonb; result jsonb; failed boolean:=false;
begin
 result:=public.academy_sync('20000000-0000-4000-8000-000000000001',baseline);
 if (result->'progress'->>'xp')::int<>100 then raise exception 'baseline failed';end if;
 result:=public.academy_sync('20000000-0000-4000-8000-000000000001',baseline);
 if (result->>'revision')::int<>1 then raise exception 'duplicate counted';end if;
 delta:=jsonb_set(baseline,'{mode}','"delta"')||'{"delta":{"xp":10,"totalCorrect":1,"reviewRuns":0},"errors":{}}';
 result:=public.academy_sync('20000000-0000-4000-8000-000000000002',delta);
 result:=public.academy_sync('20000000-0000-4000-8000-000000000002',delta);
 if (result->'progress'->>'xp')::int<>110 then raise exception 'retry doubled XP';end if;
 begin perform public.academy_sync('20000000-0000-4000-8000-000000000002',baseline);exception when others then failed:=true;end;
 if not failed then raise exception 'ID collision not rejected';end if;
 if (select count(*) from public.academy_snapshots where owner=auth.uid())<>2 then raise exception 'snapshots failed';end if;
 -- Independent second device: another UUID adds exactly once.
 result:=public.academy_sync('20000000-0000-4000-8000-000000000003',delta);
 if (result->'progress'->>'xp')::int<>120 then raise exception 'second device delta lost';end if;
 -- Re-import of the old baseline must never lower or double XP.
 result:=public.academy_sync('20000000-0000-4000-8000-000000000004',baseline);
 if (result->'progress'->>'xp')::int<>120 then raise exception 'baseline import damaged XP';end if;
 failed:=false;
 begin perform public.academy_sync('20000000-0000-4000-8000-000000000005',jsonb_set(delta,'{delta,xp}','-1'));exception when others then failed:=true;end;
 if not failed then raise exception 'negative delta accepted';end if;
 failed:=false;
 begin perform public.academy_sync('20000000-0000-4000-8000-000000000006',jsonb_set(baseline,'{progress,schemaVersion}','99'));exception when others then failed:=true;end;
 if not failed then raise exception 'future schema accepted';end if;
 failed:=false;
 begin perform public.academy_sync('20000000-0000-4000-8000-000000000007','{}');exception when others then failed:=true;end;
 if not failed then raise exception 'malformed operation accepted';end if;
 if (select revision from public.academy_profiles where owner=auth.uid())<>4 then raise exception 'rejected operation changed revision';end if;
end $$;
set local role authenticated;
do $$begin
 if (select count(*) from public.academy_profiles)<>1 then raise exception 'own profile unreadable';end if;
end $$;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
do $$begin
 if (select count(*) from public.academy_profiles)<>0 then raise exception 'RLS leaks another profile';end if;
 if (select count(*) from public.academy_snapshots)<>0 then raise exception 'RLS leaks snapshots';end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','',true);
do $$declare failed boolean:=false;begin
 begin perform public.academy_sync('20000000-0000-4000-8000-000000000008','{}');exception when others then failed:=true;end;
 if not failed then raise exception 'unauthenticated write accepted';end if;
end $$;
rollback;
select 'PASS: baseline, retry, two-device deltas, re-import, collision, snapshots, RLS, invalid payload, future schema, negative delta, anonymous write; all test data rolled back' as result;
