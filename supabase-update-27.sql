-- =============================================================
--  Update 27: Neue Rechte-Stufe „Nigel verwalten“ (ki_verwalten)
--  Stufen bei Nigel jetzt: Sehen → Verwenden → Verwalten.
--  „Verwalten“ darf alles an Nigel einstellen, was die ganze Kanzlei
--  betrifft – vor allem das Echtgeld:
--    * Kanzlei-Deckel (einstellungen.ki_budget_monat)
--    * Grundwert je Rang (raenge.ki_budget_monat)
--    * Abweichung je Mitglied (profiles.ki_budget_offset)
--    * Kanzlei-Vorgaben (einstellungen.daten -> 'nigel', inkl. Max. Kosten pro Anfrage)
--    * Kanzlei-Vorlagen (ki_vorlagen ohne user_id)
--    * Verbrauch aller Mitglieder lesen (ki_nutzung)
--  Bisher durfte das Geld nur der Admin, Vorgaben/Vorlagen „Kanzlei-Einstellungen bearbeiten“.
--  Kein Rang bekommt die Stufe automatisch – der Admin vergibt sie
--  unter Personal → Ränge & Berechtigungen.
-- =============================================================

-- ---------- Verbrauch aller lesen ----------
drop policy if exists "Lesen" on public.ki_nutzung;
create policy "Lesen" on public.ki_nutzung for select
  using (user_id = auth.uid() or public.hat_recht('ki_verwalten'));

-- ---------- Kanzlei-Einstellungen: Deckel und Nigel-Vorgaben ----------
drop policy if exists "Ändern" on public.einstellungen;
create policy "Ändern" on public.einstellungen for update
  using (public.hat_recht('einstellungen_schreiben') or public.hat_recht('ki_verwalten'))
  with check (public.hat_recht('einstellungen_schreiben') or public.hat_recht('ki_verwalten'));

-- Wer was ändern darf: Deckel und Nigel-Vorgaben nur „Nigel verwalten“,
-- alles andere nur „Kanzlei-Einstellungen bearbeiten“
create or replace function public.einstellungen_ki_budget_schutz()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_nigel_geaendert boolean;
  v_rest_geaendert boolean;
begin
  if coalesce(current_setting('request.jwt.claims', true), '') = '' or public.is_admin() then
    return new;
  end if;
  v_nigel_geaendert := new.ki_budget_monat is distinct from old.ki_budget_monat
    or (coalesce(new.daten, '{}'::jsonb) -> 'nigel') is distinct from (coalesce(old.daten, '{}'::jsonb) -> 'nigel');
  v_rest_geaendert := (to_jsonb(new) - 'ki_budget_monat' - 'daten' - 'updated_at')
                        is distinct from (to_jsonb(old) - 'ki_budget_monat' - 'daten' - 'updated_at')
    or (coalesce(new.daten, '{}'::jsonb) - 'nigel') is distinct from (coalesce(old.daten, '{}'::jsonb) - 'nigel');
  if v_nigel_geaendert and not public.hat_recht('ki_verwalten') then
    raise exception 'KI-Budget und Nigels Kanzlei-Vorgaben darf nur ändern, wer „Nigel verwalten“ darf';
  end if;
  if v_rest_geaendert and not public.hat_recht('einstellungen_schreiben') then
    raise exception 'Keine Berechtigung für die Kanzlei-Einstellungen';
  end if;
  return new;
end $function$;

-- ---------- Abweichung je Mitglied ----------
create or replace function public.profil_ki_limit_schutz()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
begin
  if coalesce(current_setting('request.jwt.claims', true), '') = '' or public.hat_recht('ki_verwalten') then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.ki_budget_offset := 0;
  elsif new.ki_budget_offset is distinct from old.ki_budget_offset then
    raise exception 'Das KI-Budget eines Mitglieds darf nur ändern, wer „Nigel verwalten“ darf';
  end if;
  return new;
end $function$;

-- Profile anderer darf sonst nur „Personal verwalten“ ändern – deshalb eine eigene Funktion
create or replace function public.ki_budget_offset_setzen(p_user_id uuid, p_betrag numeric)
 returns void
 language plpgsql
 security definer
 set search_path to ''
as $function$
begin
  if not public.hat_recht('ki_verwalten') then raise exception 'Keine Berechtigung'; end if;
  if p_betrag is null or p_betrag < -1000 or p_betrag > 1000 then raise exception 'Betrag von -1000 bis 1000 Dollar'; end if;
  update public.profiles set ki_budget_offset = round(p_betrag, 2) where user_id = p_user_id;
  if not found then raise exception 'Mitglied nicht gefunden'; end if;
end $function$;

-- ---------- Grundwert je Rang (Ränge selbst darf weiter nur der Admin ändern) ----------
create or replace function public.ki_rang_budget_setzen(p_rang_id uuid, p_betrag numeric)
 returns void
 language plpgsql
 security definer
 set search_path to ''
as $function$
begin
  if not public.hat_recht('ki_verwalten') then raise exception 'Keine Berechtigung'; end if;
  if p_betrag is null or p_betrag < 0 or p_betrag > 1000 then raise exception 'Betrag von 0 bis 1000 Dollar'; end if;
  update public.raenge set ki_budget_monat = round(p_betrag, 2) where id = p_rang_id;
  if not found then raise exception 'Rang nicht gefunden'; end if;
end $function$;

revoke all on function public.ki_budget_offset_setzen(uuid, numeric) from public, anon;
revoke all on function public.ki_rang_budget_setzen(uuid, numeric) from public, anon;
grant execute on function public.ki_budget_offset_setzen(uuid, numeric) to authenticated;
grant execute on function public.ki_rang_budget_setzen(uuid, numeric) to authenticated;

-- ---------- Kanzlei-Vorlagen für Nigel ----------
drop policy if exists "Anlegen" on public.ki_vorlagen;
create policy "Anlegen" on public.ki_vorlagen for insert
  with check (public.hat_recht('ki_assistent') and (user_id = auth.uid() or (user_id is null and public.hat_recht('ki_verwalten'))));
drop policy if exists "Ändern" on public.ki_vorlagen;
create policy "Ändern" on public.ki_vorlagen for update
  using (user_id = auth.uid() or (user_id is null and public.hat_recht('ki_verwalten')))
  with check (user_id = auth.uid() or (user_id is null and public.hat_recht('ki_verwalten')));
drop policy if exists "Löschen" on public.ki_vorlagen;
create policy "Löschen" on public.ki_vorlagen for delete
  using (user_id = auth.uid() or (user_id is null and public.hat_recht('ki_verwalten')));
