-- =============================================================
--  Wiwang Law – Update 23: Nigel (iFruit-Handy) im Portal der StA
--
--  Diesen ganzen Text in Supabase unter "SQL Editor" einfügen und
--  auf "Run" klicken. Voraussetzung: Updates 2 bis 22.
--  Kann gefahrlos mehrfach ausgeführt werden.
--
--  Neu:
--  • Der Zugang der Staatsanwaltschaft bekommt eine abgespeckte Form des
--    iFruit-Handys. Nigel beantwortet dort nur Fragen zu den Akten, die
--    die StA im Portal sieht (dieselben Daten wie sta_daten()).
--  • Die KI dafür ist die kostenlose Gemini-API (Secret GEMINI_API_KEY
--    der Edge Function "ki-assistent"), nicht das Kanzlei-Budget.
--  • Limit: 100 Nachrichten pro Tag (deutsche Zeit) und StA-Zugang.
--    Das Limit wird im Portal nicht angezeigt; ist es erreicht, bittet
--    Nigel höflich, es morgen erneut zu versuchen.
--  • sta_ki_nutzung zählt die beantworteten Fragen (nur Zeitpunkt und
--    der im Portal angegebene Name – keine Inhalte).
-- =============================================================

create table if not exists public.sta_ki_nutzung (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  zeit       timestamptz not null default now(),
  verfasser  text
);
create index if not exists sta_ki_nutzung_user_zeit on public.sta_ki_nutzung (user_id, zeit desc);
alter table public.sta_ki_nutzung enable row level security;
revoke all on public.sta_ki_nutzung from anon, authenticated;

-- Beginn des heutigen Tages (deutsche Zeit)
create or replace function public._sta_ki_tagesbeginn()
returns timestamptz language sql stable set search_path = ''
as $$ select date_trunc('day', now() at time zone 'Europe/Berlin') at time zone 'Europe/Berlin'; $$;
revoke execute on function public._sta_ki_tagesbeginn() from public, anon, authenticated;

-- Darf der angemeldete StA-Zugang heute noch fragen? (Limit 100 pro Tag)
create or replace function public.sta_ki_frei()
returns boolean language plpgsql stable security definer set search_path = ''
as $$
declare
  z public.sta_zugaenge := public._sta_konto();
begin
  if z.user_id is null then raise exception 'Kein Zugang der Staatsanwaltschaft'; end if;
  return (select count(*) from public.sta_ki_nutzung n
           where n.user_id = z.user_id and n.zeit >= public._sta_ki_tagesbeginn()) < 100;
end $$;
revoke execute on function public.sta_ki_frei() from public, anon;
grant  execute on function public.sta_ki_frei() to authenticated;

-- Beantwortete Frage zählen (ruft die Edge Function nach einer erfolgreichen Antwort auf)
create or replace function public.sta_ki_zaehlen(p_name text default null)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  z public.sta_zugaenge := public._sta_konto();
begin
  if z.user_id is null then raise exception 'Kein Zugang der Staatsanwaltschaft'; end if;
  insert into public.sta_ki_nutzung (user_id, verfasser)
  values (z.user_id, nullif(left(trim(coalesce(p_name, '')), 60), ''));
  -- Alte Zählungen braucht niemand mehr
  delete from public.sta_ki_nutzung where zeit < now() - interval '60 days';
end $$;
revoke execute on function public.sta_ki_zaehlen(text) from public, anon;
grant  execute on function public.sta_ki_zaehlen(text) to authenticated;

-- Zur Kontrolle
select to_regclass('public.sta_ki_nutzung') as tabelle,
       (select count(*) from public.sta_zugaenge) as sta_zugaenge;
