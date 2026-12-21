-- MiTudi – 🔒 Újdonságok csak a főadminnak (a naplo-7.sql UTÁN).
--
-- MIT CSINÁL?
--   Az Újdonságok bejegyzései a data/hirek.js-ben titkosítva vannak; a feloldó kulcs EZ a tábla (mitudi_titok, 'hirek' sor).
--   A táblát senki nem olvashatja közvetlenül (RLS bekapcsolva, szabály és jog nélkül); a mitudi_hirek_kulcs() RPC a kulcsot
--   CSAK a főadminnak adja ki (naplo_is_admin(): megerősített mitudi.hibak@gmail.com fiók), mindenki másnak null.
--
-- FONTOS: a tárolóban lévő változatban a kulcs helyén csak egy jelölő áll. A futtatandó, kulccsal kitöltött változatot
--   a tools/hirek.js init készíti, és azt NEM szabad a (nyilvános) tárolóba tenni.
--   Futtatás: Supabase → SQL Editor → New query → a kulcsos fájl teljes tartalma → Run. Többször is futtatható.

begin;

create table if not exists public.mitudi_titok (
  k text primary key,
  v text not null
);
alter table public.mitudi_titok enable row level security;
revoke all on public.mitudi_titok from public, anon, authenticated;

create or replace function public.mitudi_hirek_kulcs() returns text
  language sql stable security definer set search_path = '' as $$
  select case when public.naplo_is_admin() then (select v from public.mitudi_titok where k = 'hirek') end
$$;
revoke all on function public.mitudi_hirek_kulcs() from public, anon;
grant execute on function public.mitudi_hirek_kulcs() to authenticated;

-- @@KULCS@@

commit;
