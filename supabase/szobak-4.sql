-- MiTudi – online párbajszobák, 4. rész: szerveroldali védelem (biztonsági javítások), visszafelé kompatibilisen.
--
-- MIT CSINÁL?
--   1) players beszúrás: a kliens csak a room_code, nick, game oszlopot adhatja meg; az id, joined_at, updated_at,
--      score, answered, correct, finished, answers értékét a trigger kényszeríti (nem lehet előre dátumozott belépés,
--      választott id vagy kezdőpontszám). A becenév láthatatlan / irányváltó jelek nélkül tárolódik.
--      Szobánként legfeljebb 50 játékos (a kliens MAXP értéke) – a visszatérő játékost nem érinti.
--   2) rooms beszúrás: a kliens csak a code, title, topic, questions, seconds, after_first, settings oszlopot adhatja meg
--      (status / started_at / game / next_code / created_at nem hamisítható létrehozáskor).
--   3) players.score / answered / correct: a mostani kliens még ÍRJA ezeket (push(), resetMine()), ezért a jog marad,
--      de a trigger korlátozza: answered ≤ a beküldött különböző kérdések száma, correct ≤ answered,
--      score ≤ answered × 1000 (egy kör legfeljebb 1000 pontot ér). Így a „999 999 pont” csalás nem megy.
--      A teljes visszavonás a szobak-5.sql-ben van (csak kliens-frissítés után).
--   4) players.nick: a kliens belépés után nem nevez át – az átnevezési jogot visszavonjuk (cleanNick megkerülése ellen).
--   5) players.game_at: mikor lépett a játékos a sora szerinti játszmába (beszúráskor és visszavágó-nullázáskor a
--      szerver állítja). A kliens ebből tudja, hogy a későn (játék közben) visszatérő játékos a korábbi kérdésekben nem
--      vett részt (1. kritikus hiba: visszatérő játékos átírja az idővonalat). A régi kliens nem használja, nem zavarja.
--   6) mitudi_room_peek(code): biztonságos „kukucskáló” RPC a belépő nézetnek (cím, téma, állapot, létszám,
--      beállítások; lezárt szobánál a kérdéssor és a beküldések user_id nélkül, a végeredmény kiszámításához) –
--      a szobak-5.sql olvasás-szűkítése után a nem tagok ebből látják a szobát.
--      Csak belépett (névtelen) munkamenettel hívható, óránként legfeljebb 60 nem létező kóddal (kódpróbálgatás ellen).
--
-- MIKOR FUTTASD?
--   MOST is futtatható: a mostani (élő) js/szobak.js-t NEM töri el (a beszúrás csak room_code, nick, game mezőt küld;
--   a frissítés nick nélküli; a beolvasás változatlan).
--   Előfeltétel: szobak.sql, szobak-2.sql, szobak-3.sql. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

-- ============================================================ 5) players.game_at (előbb az oszlop, a trigger használja)
alter table public.players add column if not exists game_at timestamptz;
update public.players set game_at = joined_at where game_at is null;
alter table public.players alter column game_at set default now();
alter table public.players alter column game_at set not null;

-- ============================================================ becenév-tisztító (az osztaly-2.sql mitudi_clean_nick-jével azonos szabály)
create or replace function public.mitudi_room_nick(p text) returns text
  language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(
           regexp_replace(coalesce(p, ''), '[[:cntrl:]<>\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'),
           '\s+', ' ', 'g')), 24)
$$;

-- ============================================================ 1) + 3) + 5) őr-trigger (a szobak-3.sql változatának bővítése)
-- security definer: a szobak-5.sql olvasás-szűkítése után a még nem tag belépő is lássa a szoba játszmáját és létszámát
create or replace function public.mitudi_players_guard() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare
  n_old int; n_new int; arr jsonb; el jsonb; i int; rg int; nq int; nd int;
begin
  if tg_op = 'INSERT' then
    -- a kliens nem választhat id-t, időpontot, pontot
    new.id := gen_random_uuid();
    new.joined_at := now();
    new.updated_at := now();
    new.game_at := now();
    new.score := 0; new.answered := 0; new.correct := 0; new.finished := false;
    new.answers := '[]'::jsonb;
    new.nick := public.mitudi_room_nick(new.nick);
    if new.nick = '' then new.nick := 'Játékos'; end if;
    select r.game into rg from public.rooms r where r.code = new.room_code;
    if new.game is null or new.game < 0 or new.game > coalesce(rg, 0) then new.game := coalesce(rg, 0); end if;
    -- létszámkorlát (a visszatérő játékos beszúrása a unique (room_code, user_id) miatt amúgy is 23505-tel áll meg)
    if not exists (select 1 from public.players p where p.room_code = new.room_code and p.user_id = new.user_id)
       and (select count(*) from public.players p where p.room_code = new.room_code) >= 50 then
      raise exception 'szoba_tele' using errcode = 'P0001', hint = 'A szobában legfeljebb 50 játékos lehet.';
    end if;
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
      new.game_at := now();                 -- ettől kezdve vesz részt a játszmában
    end if;
  end if;
  if new.game is not distinct from old.game then new.game_at := old.game_at; end if;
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

  -- 3) a kliens által írt összesítők korlátozása: legfeljebb annyi megválaszolt kör, ahány KÜLÖNBÖZŐ létező
  --    kérdésre beküldés van; helyes ≤ megválaszolt; kör/legfeljebb 1000 pont
  select coalesce(jsonb_array_length(case when jsonb_typeof(r.questions) = 'array' then r.questions else '[]'::jsonb end), 0)
    into nq from public.rooms r where r.code = new.room_code;
  select count(distinct (x ->> 'q')) into nd
    from jsonb_array_elements(arr) x
    where jsonb_typeof(x) = 'object' and (x ->> 'q') ~ '^[0-9]+$' and (x ->> 'q')::int < coalesce(nq, 0);
  new.answered := greatest(0, least(coalesce(new.answered, 0), nd));
  new.correct  := greatest(0, least(coalesce(new.correct, 0), new.answered));
  new.score    := greatest(0, least(coalesce(new.score, 0), new.answered * 1000));
  return new;
end $$;
drop trigger if exists players_guard on public.players;
create trigger players_guard before insert or update on public.players for each row execute function public.mitudi_players_guard();

-- ============================================================ 1) + 2) + 4) oszlopszintű jogok
revoke insert on public.players from authenticated;
grant insert (room_code, nick, game) on public.players to authenticated;
-- csak a nick jogát vesszük el (a szobak-3.sql oszlopszintű jogai közül), így a fájl a szobak-5.sql UTÁN újrafuttatva
-- sem adja vissza a score / answered / correct / finished írásjogát
revoke update (nick) on public.players from authenticated;
revoke insert on public.rooms from authenticated;
grant insert (code, title, topic, questions, seconds, after_first, settings) on public.rooms to authenticated;

-- ============================================================ 6) mitudi_room_peek: a szoba nyilvános adatai kód alapján
create table if not exists public.room_peek_fails (
  user_id uuid not null,
  at      timestamptz not null default now()
);
create index if not exists room_peek_fails_idx on public.room_peek_fails(user_id, at);
alter table public.room_peek_fails enable row level security;
revoke all on public.room_peek_fails from anon, authenticated;

create or replace function public.mitudi_room_peek(p_code text)
  returns table (code text, title text, topic text, status text, seconds int, after_first int, settings jsonb, game int,
                 created_at timestamptz, started_at timestamptz, next_code text, n_questions int, players int,
                 is_member boolean, is_host boolean, questions jsonb, results jsonb)
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  delete from public.room_peek_fails f where f.user_id = uid and f.at < now() - interval '1 day';
  if (select count(*) from public.room_peek_fails f where f.user_id = uid and f.at > now() - interval '1 hour') >= 60 then
    raise exception 'tul_sok_proba' using errcode = 'P0001', hint = 'Túl sok nem létező szobakód – próbáld újra egy óra múlva.';
  end if;
  return query
    select r.code, r.title, r.topic, r.status, r.seconds, r.after_first, r.settings, r.game,
           r.created_at, r.started_at, r.next_code,
           case when jsonb_typeof(r.questions) = 'array' then jsonb_array_length(r.questions) else 0 end,
           (select count(*)::int from public.players p where p.room_code = r.code),
           exists (select 1 from public.players p where p.room_code = r.code and p.user_id = uid),
           r.host_id = uid,
           -- lezárt szobánál a végeredmény kiszámításához szükséges adatok (ahogy eddig is látszott a linken):
           -- a kérdéssor és a játszma játékosainak beküldései – user_id és players.id NÉLKÜL
           case when r.status = 'finished' then r.questions else null end,
           case when r.status = 'finished' then (
             select coalesce(jsonb_agg(jsonb_build_object('n', b.rn, 'nick', b.nick, 'score', b.score, 'correct', b.correct,
                      'answered', b.answered, 'finished', b.finished, 'answers', b.answers, 'joined_at', b.joined_at,
                      'game_at', b.game_at, 'game', b.game) order by b.rn), '[]'::jsonb)
             from (select row_number() over (order by p.joined_at, p.id) as rn, p.* from public.players p
                   where p.room_code = r.code and p.game = r.game order by p.joined_at, p.id limit 50) b)
           else null end
    from public.rooms r where r.code = upper(btrim(coalesce(p_code, '')));
  if not found then insert into public.room_peek_fails(user_id) values (uid); end if;
end $$;
revoke execute on function public.mitudi_room_peek(text) from public, anon;
grant execute on function public.mitudi_room_peek(text) to authenticated;

-- tagság-segéd (a szobak-5.sql RLS-e használja; itt csak létrehozzuk, hogy a kliens-frissítés előtt is meglegyen)
create or replace function public.mitudi_room_member(p_code text) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.players p where p.room_code = p_code and p.user_id = auth.uid())
      or exists (select 1 from public.rooms r where r.code = p_code and r.host_id = auth.uid())
$$;
revoke execute on function public.mitudi_room_member(text) from public, anon;
grant execute on function public.mitudi_room_member(text) to authenticated;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';
