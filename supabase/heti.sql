-- MiTudi – 🏆 Heti kihívás ranglistája (Supabase)
-- Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run. Többször is futtatható.
-- Előfeltétel: ugyanaz, mint a párbajszobáknál (supabase/szobak.sql) – Authentication → „Allow anonymous sign-ins” BEKAPCSOLVA.
-- A kliens: js/hetikihivas.js (#/heti). Amíg ez nincs lefuttatva, az oldal helyi módban működik.

create table if not exists public.heti_eredmenyek (
  id          bigint generated always as identity primary key,
  week        text not null check (week ~ '^[0-9]{4}-W[0-9]{2}$'),            -- ISO hét, Europe/Budapest, pl. 2026-W51
  level       text not null check (level in ('alt', 'koz', 'uni')),
  user_id     uuid not null default auth.uid(),
  nick        text not null check (char_length(btrim(nick)) between 2 and 20 and nick !~ '[<>[:cntrl:]]'),
  score       int  not null check (score between 0 and 10000 and score % 10 = 0),
  correct     int  not null check (correct between 0 and 10),
  time_ms     int  not null check (time_ms between 0 and 3600000),
  created_at  timestamptz not null default now(),
  -- egy hét egy szintjén egyszer: ez az „éles” eredmény
  unique (week, level, user_id),
  -- helyes válaszonként legfeljebb 1000 pont, és minden helyes válasz legalább 600-at ér
  check (score <= correct * 1000 and score >= correct * 600)
);
create index if not exists heti_rang_idx on public.heti_eredmenyek (week, level, score desc, time_ms asc);

alter table public.heti_eredmenyek enable row level security;

-- Olvasás: mindenki (a ranglista nyilvános; csak becenév és pontszám van benne).
drop policy if exists heti_read on public.heti_eredmenyek;
create policy heti_read on public.heti_eredmenyek for select to anon, authenticated using (true);

-- Beszúrás: csak a saját (névtelenül belépett) munkamenet nevében, és csak az AKTUÁLIS hétre
-- (egy óra türelmi idővel a hétfő éjféli váltás körül). Módosítás és törlés nincs.
drop policy if exists heti_insert on public.heti_eredmenyek;
create policy heti_insert on public.heti_eredmenyek for insert to authenticated with check (
  user_id = auth.uid()
  and week in (
    to_char(now() at time zone 'Europe/Budapest', 'IYYY-"W"IW'),
    to_char((now() - interval '1 hour') at time zone 'Europe/Budapest', 'IYYY-"W"IW')
  )
);

revoke all on public.heti_eredmenyek from anon, authenticated;
grant select on public.heti_eredmenyek to anon, authenticated;
grant insert (week, level, nick, score, correct, time_ms) on public.heti_eredmenyek to authenticated;
