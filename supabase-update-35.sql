-- =============================================================
--  Wiwang Law – Update 35: Glücksrad und Spielautomat entfernt
--
--  Voraussetzung: Update 32. Kann gefahrlos mehrfach ausgeführt werden.
--  Erst ausführen, wenn die Website ohne Rad und Automat live ist.
--  Entfernt nur die beiden Spielfunktionen. Glitzer, Sammlung, Gutscheine
--  und Statistik aller Accounts bleiben unverändert.
--  Wird Update 32 später erneut ausgeführt, danach auch dieses Update.
-- =============================================================

drop function if exists public.kawaii_rad();
drop function if exists public.kawaii_automat(integer);
