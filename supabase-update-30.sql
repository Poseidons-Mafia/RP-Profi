-- =============================================================
--  Wiwang Law – Update 30: Büro-Aufträge an Nigel über Discord
--
--  Diesen ganzen Text in Supabase unter "SQL Editor" einfügen und
--  auf "Run" klicken. Voraussetzung: Updates 2 bis 29.
--  Kann gefahrlos mehrfach ausgeführt werden.
--
--  Pingt der Admin Nigel auf Discord, kann Nigel jetzt auch alles
--  erledigen, was er auf der Website im Modus „Organisatorisch“ kann
--  (Akteneinträge, Termine, Aufgaben, Pinnwand, Discord-Nachrichten,
--  Nachschlagen). Die Arbeit läuft über das Claude-Abo in GitHub.
--
--  Dafür bekommt jeder Discord-Auftrag einen Einmal-Schlüssel:
--    * discord-nigel erzeugt ihn, speichert hier nur den SHA-256-Hash
--      und gibt den Schlüssel an GitHub weiter,
--    * ki-assistent lässt mit diesem Schlüssel nur die Büro-Werkzeuge zu,
--      mit den Rechten des Auftraggebers, nur bis zum Ablauf und nur
--      bis zu einer Höchstzahl von Aktionen je Auftrag.
-- =============================================================

alter table public.discord_nigel_auftraege
  add column if not exists buero_schluessel text,               -- SHA-256 (hex) des Einmal-Schlüssels
  add column if not exists buero_bis        timestamptz,        -- danach ungültig
  add column if not exists buero_aufrufe    integer not null default 0,
  add column if not exists buero_aktionen   integer not null default 0,  -- schreibende Aktionen
  add column if not exists buero_discord    integer not null default 0;  -- Discord-Nachrichten

-- Prüft den Schlüssel und zählt den Aufruf (atomar).
-- p_art: 'lesen' | 'schreiben' | 'discord'
-- Ergebnis: {"ok": true, "discord_id": "…"} oder {"ok": false, "grund": "ungueltig" | "grenze"}
create or replace function public.discord_nigel_buero(
  p_nachricht text, p_hash text, p_art text,
  p_max_aufrufe integer, p_max_aktionen integer, p_max_discord integer)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_discord text;
begin
  if coalesce(p_nachricht, '') = '' or coalesce(p_hash, '') = '' then
    return jsonb_build_object('ok', false, 'grund', 'ungueltig');
  end if;
  if not exists (select 1 from public.discord_nigel_auftraege a
                  where a.nachricht_id = p_nachricht and a.buero_schluessel = p_hash and a.buero_bis > now()) then
    return jsonb_build_object('ok', false, 'grund', 'ungueltig');
  end if;
  update public.discord_nigel_auftraege a
     set buero_aufrufe  = a.buero_aufrufe + 1,
         buero_aktionen = a.buero_aktionen + case when p_art = 'schreiben' then 1 else 0 end,
         buero_discord  = a.buero_discord  + case when p_art = 'discord'   then 1 else 0 end
   where a.nachricht_id = p_nachricht and a.buero_schluessel = p_hash and a.buero_bis > now()
     and a.buero_aufrufe < p_max_aufrufe
     and (p_art <> 'schreiben' or a.buero_aktionen < p_max_aktionen)
     and (p_art <> 'discord'   or a.buero_discord  < p_max_discord)
  returning a.discord_id into v_discord;
  if v_discord is null then
    return jsonb_build_object('ok', false, 'grund', 'grenze');
  end if;
  return jsonb_build_object('ok', true, 'discord_id', v_discord);
end $$;
revoke execute on function public.discord_nigel_buero(text, text, text, integer, integer, integer) from public, anon, authenticated;
grant  execute on function public.discord_nigel_buero(text, text, text, integer, integer, integer) to service_role;
