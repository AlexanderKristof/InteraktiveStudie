-- MiTudi – online párbajszobák, 3. rész: beállítások a lobbiban + visszavágó UGYANABBAN a szobában.
-- A szobak.sql és a szobak-2.sql UTÁN kell futtatni. Többször is futtatható (idempotens).
-- Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.
-- Amíg nincs lefuttatva, a js/szobak.js a régi módon működik: a módosított beállítás / visszavágó új szobakódot kap,
-- de a játékosok automatikusan átkerülnek (rooms.next_code).

-- 1) A szoba beállításai (játékmód, kérdésforrás/szint, körök, idő, Dühöngő-fajták) – a gazda a lobbiban módosíthatja,
--    a vendégek élőben látják; a kérdéssor (rooms.questions) az indításkor készül belőle.
alter table public.rooms add column if not exists settings jsonb;
do $$ begin
  alter table public.rooms add constraint rooms_settings_chk check (settings is null or (jsonb_typeof(settings) = 'object' and pg_column_size(settings) <= 8192));
exception when duplicate_object then null; end $$;

-- 2) Játszma-számláló: a visszavágókor a gazda növeli, és a szobát visszaállítja 'lobby' állapotba.
alter table public.rooms add column if not exists game int not null default 0 check (game >= 0);
-- A játékos sorában: melyik játszmához tartoznak a beküldései. Ha kisebb, mint a szobáé, a kliens nullázza a saját sorát.
alter table public.players add column if not exists game int not null default 0 check (game >= 0);

-- 3) Őr-trigger (a szobak-2.sql változatának bővítése): a korábbi beküldések továbbra sem írhatók át,
--    KIVÉVE ha a játékos a szoba új játszmájára lép (players.game nő, legfeljebb a rooms.game értékéig) – ekkor a lista kiürül.
create or replace function public.mitudi_players_guard() returns trigger
  language plpgsql set search_path = '' as $$
declare
  n_old int; n_new int; arr jsonb; el jsonb; i int; rg int;
begin
  if tg_op = 'INSERT' then
    new.answers := '[]'::jsonb;
    select r.game into rg from public.rooms r where r.code = new.room_code;
    if new.game is null or new.game < 0 or new.game > coalesce(rg, 0) then new.game := coalesce(rg, 0); end if;
    return new;
  end if;
  new.updated_at := now();
  arr := old.answers;
  if new.game is distinct from old.game then
    select r.game into rg from public.rooms r where r.code = new.room_code;
    if new.game is null or new.game < old.game or new.game > coalesce(rg, 0) then
      new.game := old.game;                 -- visszafelé vagy előre ugrani nem lehet
    else
      arr := '[]'::jsonb;                   -- új játszma: tiszta lap
    end if;
  end if;
  n_old := jsonb_array_length(arr);
  n_new := jsonb_array_length(new.answers);
  if n_new > n_old then
    for i in n_old .. n_new - 1 loop
      el := new.answers -> i;
      if jsonb_typeof(el) = 'object' then
        arr := arr || jsonb_build_array(jsonb_build_object(
          'q', (el ->> 'q')::int,
          'k', (el ->> 'k')::int,
          't', floor(extract(epoch from clock_timestamp()) * 1000)::bigint));
      end if;
    end loop;
  end if;
  new.answers := arr;
  return new;
end $$;
drop trigger if exists players_guard on public.players;
create trigger players_guard before insert or update on public.players for each row execute function public.mitudi_players_guard();

-- 4) Oszlopszintű írásjog (az RLS továbbra is csak a gazdának engedi a szoba, a játékosnak a saját sora módosítását).
revoke update on public.players from authenticated;
grant update (nick, score, answered, correct, finished, answers, game) on public.players to authenticated;
revoke update on public.rooms from authenticated;
grant update (title, status, started_at, next_code, topic, questions, seconds, after_first, settings, game) on public.rooms to authenticated;

-- 5) A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';
