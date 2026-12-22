-- =============================================================
--  Wiwang Law – Datenbank-Update 37
--  Glitzer aufladen (Glücksboxen → Konten) funktioniert wieder.
--  Ursache: Die Funktion leerte eine Hilfstabelle mit „delete“ ohne
--  „where“. Das lehnt Supabase bei Aufrufen über die Website ab
--  („DELETE requires a WHERE clause“). Jetzt ohne Hilfstabelle.
--  Gefahrlos mehrfach ausführbar.
-- =============================================================
create or replace function public.kawaii_aufladen(p_user uuid, p_betrag integer, p_grund text)
returns integer language plpgsql security definer set search_path = ''
as $$
declare v_anzahl integer; v_ziele uuid[];
begin
  if not public.hat_recht('glitzer_schreiben') then raise exception 'Keine Berechtigung, Glitzer aufzuladen.'; end if;
  if coalesce(p_betrag, 0) = 0 or abs(p_betrag::bigint) > 1000000 then raise exception 'Bitte einen Betrag bis 1.000.000 Glitzer eingeben (nicht 0).'; end if;
  if p_user is null then
    select array_agg(pr.user_id) into v_ziele from public.profiles pr where coalesce(pr.status, 'Aktiv') <> 'Ausgeschieden';
  else
    v_ziele := array[p_user];
  end if;
  insert into public.kawaii_schatz (user_id, umgestellt) select z.id, true from unnest(v_ziele) as z(id) on conflict (user_id) do nothing;
  update public.kawaii_schatz s set glitzer = least(100000000, greatest(0, s.glitzer + p_betrag)),
         stats = case when p_betrag > 0 then public.kawaii_stat(s.stats, 'verdient', p_betrag) else s.stats end,
         aktualisiert = now()
   where s.user_id = any (v_ziele);
  insert into public.kawaii_glitzer_buchungen (user_id, betrag, grund, von)
  select z.id, p_betrag, left(coalesce(p_grund, ''), 200), auth.uid() from unnest(v_ziele) as z(id);
  get diagnostics v_anzahl = row_count;
  return v_anzahl;
end $$;
revoke execute on function public.kawaii_aufladen(uuid, integer, text) from public, anon;
grant  execute on function public.kawaii_aufladen(uuid, integer, text) to authenticated;
