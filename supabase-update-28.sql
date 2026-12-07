-- =============================================================
--  Update 28: Nigel auf Discord ansprechen
--  Wer Nigel auf dem Discord-Server mit @ erwähnt (gern als Antwort auf
--  eine Nachricht), gibt ihm einen Auftrag. Die Edge Function
--  "discord-nigel" sucht alle 20 Sekunden neue Erwähnungen und lässt
--  Nigel sie im Modus „Organisatorisch“ erledigen.
--
--  Dieses Update legt an:
--    * discord_nigel_kanaele   – bis zu welcher Nachricht je Kanal gelesen wurde
--    * discord_nigel_auftraege – jeder Auftrag genau einmal (mit Nigels Antwort)
--    * einen zufälligen Schlüssel im Vault, mit dem sich der Zeitplan
--      bei der Edge Function ausweist
--    * den Zeitplan (pg_cron + pg_net), alle 20 Sekunden
--  Mehrfaches Ausführen ist unschädlich.
--  Abschalten: select cron.unschedule('discord-nigel');
-- =============================================================

create table if not exists public.discord_nigel_kanaele (
  kanal_id          text primary key,
  letzte_nachricht  text not null,
  aktualisiert      timestamptz not null default now()
);

create table if not exists public.discord_nigel_auftraege (
  nachricht_id    text primary key,          -- Discord-Nachricht mit dem Auftrag
  kanal_id        text not null,
  discord_id      text not null,             -- wer Nigel angesprochen hat
  auftrag         text,
  status          text not null default 'neu' check (status in ('neu', 'fertig', 'fehler', 'abgelehnt')),
  antwort_id      text,                      -- Nigels Antwort (für Rückfragen per Antwort)
  charakter_user  uuid,                      -- in wessen Namen Nigel gearbeitet hat
  kosten          numeric,
  fehler          text,
  created_at      timestamptz not null default now(),
  erledigt_am     timestamptz
);
create index if not exists discord_nigel_auftraege_antwort on public.discord_nigel_auftraege (antwort_id);

-- Nur die Edge Function (Service-Schlüssel) greift darauf zu
alter table public.discord_nigel_kanaele   enable row level security;
alter table public.discord_nigel_auftraege enable row level security;
revoke all on public.discord_nigel_kanaele, public.discord_nigel_auftraege from anon, authenticated;

-- ---------- Schlüssel für den Zeitplan ----------
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'discord_nigel_schluessel') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'discord_nigel_schluessel',
      'Zeitplan → Edge Function discord-nigel');
  end if;
end $$;

create or replace function public.discord_nigel_schluessel_ok(p_schluessel text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce(p_schluessel, '') <> '' and exists (
    select 1 from vault.decrypted_secrets where name = 'discord_nigel_schluessel' and decrypted_secret = p_schluessel);
$$;
revoke execute on function public.discord_nigel_schluessel_ok(text) from public, anon, authenticated;
grant  execute on function public.discord_nigel_schluessel_ok(text) to service_role;

-- ---------- Zeitplan: alle 20 Sekunden nachsehen ----------
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

select cron.schedule('discord-nigel', '20 seconds', $job$
  select net.http_post(
    url := 'https://btpgnraeumxortphkpgz.supabase.co/functions/v1/discord-nigel',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-nigel-schluessel', (select decrypted_secret from vault.decrypted_secrets where name = 'discord_nigel_schluessel')),
    body := '{}'::jsonb,
    timeout_milliseconds := 10000);
$job$);
