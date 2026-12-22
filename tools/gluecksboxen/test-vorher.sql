-- Spielstände, wie sie vor Update 36 entstehen (müssen danach unverändert da sein)
create schema if not exists t;
create or replace function t.als(p uuid) returns void language sql security definer as $$ select set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, false) $$;
create or replace function t.ok(b boolean, txt text) returns void language plpgsql as $$ begin if b is not true then raise exception 'FEHLGESCHLAGEN: %', txt; end if; raise notice 'ok  %', txt; end $$;
create or replace function t.fehler(sql text, erwartet text) returns void language plpgsql as $$
begin execute sql; raise exception 'FEHLGESCHLAGEN (kein Fehler): %', sql;
exception when others then
  if sqlerrm like 'FEHLGESCHLAGEN%' then raise; end if;
  if sqlerrm not ilike '%' || erwartet || '%' then raise exception 'FEHLGESCHLAGEN falscher Fehler: % -> %', sql, sqlerrm; end if;
  raise notice 'ok  Fehler wie erwartet: %', sqlerrm; end $$;
grant usage on schema t to authenticated, anon;
grant execute on all functions in schema t to authenticated, anon;
create or replace function t.konto(p_id uuid, p_name text) returns void language plpgsql as $$
begin
  insert into auth.users (instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
  values ('00000000-0000-0000-0000-000000000000',p_id,'authenticated','authenticated',p_name || '@test.invalid','',now(),'{"provider":"email","providers":["email"]}','{}',now(),now());
  insert into public.profiles (user_id, anzeigename, rang_id) values (p_id, p_name, (select id from public.raenge order by id limit 1));
end $$;
select t.konto('aaaaaaaa-0000-0000-0000-000000000001', 'Anna');
select t.konto('aaaaaaaa-0000-0000-0000-000000000002', 'Ben');
select t.konto(('cccccccc-0000-0000-0000-0000000000' || lpad(n::text, 2, '0'))::uuid, 'Test ' || n) from generate_series(1, 12) n;
insert into public.kawaii_schatz (user_id, umgestellt, glitzer, besitz, aus, gutscheine, stats, mitleid, willkommen)
values ('aaaaaaaa-0000-0000-0000-000000000001', true, 4321, '{"st-erdbeere": 3, "de-ozean": 1, "hu-krone": 2}', '{"design": "de-ozean", "hut": "hu-krone"}', '{"holz": 2, "bonbon": 1}', '{"boxen": 77, "bester": "hu-krone"}', 12, true);
insert into public.kawaii_schatz (user_id, umgestellt, glitzer, willkommen) select id, true, 1000000, true from auth.users where id::text like 'cccccccc%' on conflict do nothing;
