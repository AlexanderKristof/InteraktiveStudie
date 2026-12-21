-- MiTudi online szoba – 11. kiegészítés: SZÖVEGES VÁLASZOK (🤥 Blöffölő, 💯 Száz emberből)
--
-- MIT CSINÁL?
--   1) A players.answers őr-triggere (mitudi_players_guard) eddig minden új beküldésből csak a { q, k, t } mezőket tartotta
--      meg. Mostantól a szöveges válasz (v) is megmarad:
--        - csak ha a beküldött elemben a "v" szöveg (JSON string);
--        - normalizálva: a vezérlőkarakterek (sortörés, tabulátor stb.) szóközzé válnak, az egymás utáni szóközökből
--          egy lesz, elöl-hátul nincs szóköz, és legfeljebb 60 karakter marad belőle;
--        - ha így üres marad, a "v" mező nem kerül be. A "k" továbbra is kötelező egész szám (szövegnél a kliens 0-t küld),
--          a "t" továbbra is a szerver ideje.
--      A trigger minden más viselkedése szó szerint ugyanaz, mint a supabase/szobak-7.sql-ben.
--   2) mitudi_room_lm() = 11 – ebből tudja a kliens, hogy a két új játékmód indítható (addig a módválasztóban letiltja).
--
-- Méret: a players.answers legfeljebb 250 elem (szobak-8.sql); 250 × 60 karakter (UTF-8-ban legfeljebb ~250 bájt / elem)
-- bőven belefér egy sorba (a Postgres a nagy jsonb-t magától tömöríti / TOAST-olja), külön korlát nem kell.
-- Az idővonal (mitudi_room_tl, szobak-10.sql) és a megoldás-kiadás (mitudi_room_keys) nem a válasz típusán múlik –
-- nem változnak. (A kliens a szöveges módokban a „ha valaki már válaszolt” korai lezárást kikapcsolja: after_first = 0.)
--
-- MIKOR FUTTASD?
--   Bármikor a szobak-10.sql után (a régi kliens nem küld "v" mezőt, nem zavarja).
--   Előfeltétel: szobak.sql … szobak-10.sql. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

-- ============================================================ 1) őr-trigger: a szöveges válasz (v) megtartása
create or replace function public.mitudi_players_guard() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare
  n_old int; n_new int; arr jsonb; el jsonb; i int; rg int; nq int; nd int; mxp int; vv text;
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
    select r.game, case when jsonb_typeof(r.settings) = 'object' and public.mitudi_js_num(r.settings -> 'lm') = 1 then 100 else 50 end
      into rg, mxp from public.rooms r where r.code = new.room_code;
    if new.game is null or new.game < 0 or new.game > coalesce(rg, 0) then new.game := coalesce(rg, 0); end if;
    -- létszámkorlát (a visszatérő játékos beszúrása a unique (room_code, user_id) miatt amúgy is 23505-tel áll meg)
    if not exists (select 1 from public.players p where p.room_code = new.room_code and p.user_id = new.user_id)
       and (select count(*) from public.players p where p.room_code = new.room_code) >= coalesce(mxp, 50) then
      raise exception 'szoba_tele' using errcode = 'P0001', hint = 'A szoba betelt.';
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
        -- ✍️ szöveges válasz: vezérlőkarakterek → szóköz, szóközök összevonva, trim, legfeljebb 60 karakter
        vv := null;
        if jsonb_typeof(el -> 'v') = 'string' then
          vv := regexp_replace(el ->> 'v', '[[:cntrl:]]', ' ', 'g');
          vv := btrim(regexp_replace(vv, '[[:space:]]+', ' ', 'g'));
          vv := btrim(left(vv, 60));
          if vv = '' then vv := null; end if;
        end if;
        arr := arr || jsonb_build_array(jsonb_build_object(
          'q', (el ->> 'q')::int,
          'k', (el ->> 'k')::int,
          't', floor(extract(epoch from clock_timestamp()) * 1000)::bigint)
          || case when vv is not null then jsonb_build_object('v', vv) else '{}'::jsonb end);
      end if;
    end loop;
  end if;
  new.answers := arr;

  -- a kliens által írt összesítők korlátozása (a szobak-5.sql óta nem is írhatók; a régi sémák kedvéért marad)
  select coalesce(jsonb_array_length(case when jsonb_typeof(r.questions) = 'array' then r.questions else '[]'::jsonb end), 0)
    into nq from public.rooms r where r.code = new.room_code;
  select count(distinct (x ->> 'q')) into nd
    from jsonb_array_elements(arr) x
    where jsonb_typeof(x) = 'object' and (x ->> 'q') ~ '^[0-9]+$' and (x ->> 'q')::int < coalesce(nq, 0);
  new.answered := greatest(0, least(coalesce(new.answered, 0), nd));
  new.correct  := greatest(0, least(coalesce(new.correct, 0), new.answered));
  new.score    := greatest(0, least(coalesce(new.score, 0), new.answered * 3000));
  return new;
end $$;
drop trigger if exists players_guard on public.players;
create trigger players_guard before insert or update on public.players for each row execute function public.mitudi_players_guard();

-- ============================================================ 2) verziójelző: 11 = a szöveges válasz (v) megmarad
create or replace function public.mitudi_room_lm() returns int
  language sql immutable set search_path = '' as $$ select 11 $$;
revoke execute on function public.mitudi_room_lm() from public, anon;
grant execute on function public.mitudi_room_lm() to authenticated;

commit;

notify pgrst, 'reload schema';
