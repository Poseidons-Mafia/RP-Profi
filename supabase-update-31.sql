-- =============================================================
--  Wiwang Law – Update 31: Discord-Rollen nur noch über die Website
--
--  Diesen ganzen Text in Supabase unter "SQL Editor" einfügen und
--  auf "Run" klicken. Voraussetzung: Updates 2 bis 30.
--  Kann gefahrlos mehrfach ausgeführt werden.
--
--  Die Zugangsrollen „Kanzlei“ und „Leitung“ auf dem Discord-Server
--  hängen ab jetzt an zwei Rechten des Rangs (Personal → Ränge &
--  Berechtigungen → Spalte „Discord-Server“):
--    discord_kanzlei  → Rolle „Kanzlei“
--    discord_leitung  → zusätzlich Rolle „Leitung“
--  Übertragen werden sie mit dem Knopf „Discord abgleichen“
--  (Edge Function discord-rollen).
--
--  Startwerte wie bisher auf Discord: Alle Ränge bekommen „Kanzlei“,
--  Chairman, Vice Chairman und Partner zusätzlich „Leitung“.
--  Ränge, die schon ein Discord-Recht haben, bleiben unverändert.
-- =============================================================

update public.raenge
   set berechtigungen = berechtigungen || case when name in ('Chairman', 'Vice Chairman', 'Partner')
                                              then '["discord_kanzlei", "discord_leitung"]'::jsonb
                                              else '["discord_kanzlei"]'::jsonb end
 where not (berechtigungen ? 'discord_kanzlei' or berechtigungen ? 'discord_leitung');
