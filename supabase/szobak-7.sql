-- MiTudi – online párbajszobák, 7. rész: 🎓 LOBBIMESTER MÓD (kivetítős, Kahoot-szerű osztálykvíz).
--
-- MIT CSINÁL?
--   1) mitudi_room_closed (a kliens js/szobak.js timeline() párja) lobbimester-szobában (rooms.settings.lm = 1):
--        - kézi léptetés (settings.man ≠ 0): a q. kérdés kezdete = max(started_at + settings.st[q], az előző kérdés vége);
--          amíg az st[q] nincs beírva, a q. kérdés nem indul (eredményjelzés / várakozás a lobbimesterre);
--        - automatikus léptetés: az eredményjelzés settings.rv másodperc (3–30, alapból 8) az 5 helyett;
--        - „⏭ Idő vége most”: settings.ce[q] (ms a started_at-tól) – a q. kérdés határideje legfeljebb ennyi.
--      Minden más (gondolkodási idő, after_first, mindenki beküldött, 2 kihagyás, jelenlét) változatlan; a nem
--      lobbimester-szobák pontosan úgy működnek, mint eddig. A megoldás így továbbra is CSAK a kör lezárása után jön a
--      mitudi_room_keys-ből (a gazdának is – ő lobbimester módban nem játékos, de a mitudi_room_member gazdaként tagnak veszi).
--   2) Létszámkorlát: lobbimester-szobában legfeljebb 100 játékos (a gazda nem játszik), máshol továbbra is 50.
--   3) mitudi_room_peek: a lezárt szoba végeredményéhez legfeljebb 100 játékos beküldése jön (eddig 50).
--   4) mitudi_room_lm(): verziójelző – a kliens ebből tudja, hogy lobbimester-szoba nyitható.
--
-- MIKOR FUTTASD?
--   Bármikor (a mostani kliens nem használja a lobbimester-mezőket, nem zavarja). Az új kliens lobbimester-szobát
--   csak a lefuttatása után nyit (addig barátságos üzenetet ír).
--   Előfeltétel: szobak.sql … szobak-6.sql. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

-- ============================================================ JS-szerű szám a beállításokból (a kliens +érték-ének párja)
-- szám → önmaga; true/false → 1/0; számot tartalmazó szöveg → a szám; üres szöveg → 0; minden más (hiányzó, null,
-- nem szám) → null (a kliensben NaN / „nincs megadva”).
create or replace function public.mitudi_js_num(v jsonb) returns numeric
  language sql immutable set search_path = '' as $$
  select case jsonb_typeof(v)
    when 'number' then (v #>> '{}')::numeric
    when 'boolean' then case when (v #>> '{}')::boolean then 1 else 0 end
    when 'string' then case
      when btrim(v #>> '{}') = '' then 0
      when btrim(v #>> '{}') ~ '^[+-]?([0-9]+(\.[0-9]*)?|\.[0-9]+)([eE][+-]?[0-9]+)?$' then btrim(v #>> '{}')::numeric
      else null end
    else null end
$$;

-- ============================================================ 1) a lezárt körök száma (a kliens timeline() párja)
create or replace function public.mitudi_room_closed(p_code text) returns int
  language plpgsql stable security definer set search_path = '' as $$
declare
  r public.rooms%rowtype;
  REVEAL constant bigint := 5000; GRACE constant bigint := 1000; SKEW constant bigint := 1000;
  tn bigint := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
  n int; q int; s bigint; t0 bigint; tt bigint; xx bigint; dl bigint; lim bigint; fst bigint; lst bigint; en bigint; mx bigint;
  ids uuid[]; bases bigint[]; anss jsonb[]; miss int[]; here boolean[]; ct bigint[];
  np int; j int; a bigint; anyhere boolean; allok boolean; nwho int;
  lm boolean; man boolean; rvm bigint; num numeric; stv jsonb; cev jsonb;
begin
  select * into r from public.rooms where code = p_code;
  if not found or r.status = 'lobby' or r.started_at is null then return 0; end if;
  n := case when jsonb_typeof(r.questions) = 'array' then jsonb_array_length(r.questions) else 0 end;
  if r.status = 'finished' then return n; end if;
  t0 := floor(extract(epoch from r.started_at) * 1000)::bigint;
  s := t0;
  xx := coalesce(r.after_first, 0)::bigint * 1000;
  -- 🎓 lobbimester (a kliens normCfg() szabályai szerint)
  lm := jsonb_typeof(r.settings) = 'object' and public.mitudi_js_num(r.settings -> 'lm') = 1;
  man := false; rvm := REVEAL;
  if lm then
    if r.settings -> 'man' is null or jsonb_typeof(r.settings -> 'man') = 'null' then man := true;
    else num := public.mitudi_js_num(r.settings -> 'man'); man := num is not null and num <> 0; end if;
    num := floor(public.mitudi_js_num(r.settings -> 'rv') + 0.5);          -- Math.round
    rvm := (case when num is null or num = 0 then 8 else greatest(3, least(30, num)) end)::bigint * 1000;
    stv := case when jsonb_typeof(r.settings -> 'st') = 'array' then r.settings -> 'st' else '[]'::jsonb end;
    cev := case when jsonb_typeof(r.settings -> 'ce') = 'array' then r.settings -> 'ce' else '[]'::jsonb end;
  end if;
  select array_agg(p.id order by p.joined_at, p.id),
         array_agg(floor(extract(epoch from coalesce(p.game_at, p.joined_at)) * 1000)::bigint order by p.joined_at, p.id),
         array_agg(p.answers order by p.joined_at, p.id)
    into ids, bases, anss
    from public.players p where p.room_code = r.code and p.game = r.game;
  np := coalesce(array_length(ids, 1), 0);
  miss := array_fill(0, array[greatest(np, 1)]);
  for q in 0 .. n - 1 loop
    tt := floor(coalesce(nullif(case when (r.questions -> q ->> 'sec') ~ '^[0-9]+(\.[0-9]+)?$' then (r.questions -> q ->> 'sec')::numeric end, 0),
                         r.seconds::numeric) * 1000)::bigint;
    here := array_fill(false, array[greatest(np, 1)]);
    ct := array_fill(null::bigint, array[greatest(np, 1)]);
    fst := null; anyhere := false;
    for j in 1 .. np loop
      here[j] := miss[j] < 2 and public.mitudi_room_present(anss[j], bases[j], s);
      if here[j] then anyhere := true; end if;
      -- az első beküldés erre a kérdésre (a kliens subOf()-ja), ha az ablakba esik
      select (e ->> 't')::bigint into a
        from jsonb_array_elements(case when jsonb_typeof(anss[j]) = 'array' then anss[j] else '[]'::jsonb end) with ordinality x(e, o)
       where jsonb_typeof(e) = 'object' and (e ->> 'q') ~ '^-?[0-9]+$' and (e ->> 'q')::int = q and (e ->> 't') ~ '^[0-9]+$'
       order by x.o limit 1;
      if a is not null and a >= s - SKEW and a <= s + tt + GRACE then
        ct[j] := a;
        if fst is null or ct[j] < fst then fst := ct[j]; end if;
      end if;
    end loop;
    dl := s + tt;
    if xx > 0 and fst is not null then dl := least(dl, greatest(fst, s) + xx); end if;
    -- 🎓 „⏭ Idő vége most”: ce[q]
    if lm and jsonb_typeof(cev -> q) = 'number' then
      dl := least(dl, greatest(s, t0 + floor((cev -> q #>> '{}')::numeric)::bigint));
    end if;
    lim := dl + GRACE;
    -- kire várunk: a jelenlévőkre; ha nincs ilyen, azokra, akik beküldtek
    nwho := 0; allok := true; mx := s;
    for j in 1 .. np loop
      if (anyhere and here[j]) or (not anyhere and ct[j] is not null) then
        nwho := nwho + 1;
        if ct[j] is null or ct[j] > lim then allok := false; else mx := greatest(mx, ct[j]); end if;
      end if;
    end loop;
    allok := allok and nwho > 0;
    if allok then lim := mx; end if;
    lst := s;
    for j in 1 .. np loop
      if ct[j] is not null and ct[j] <= lim then lst := greatest(lst, ct[j]); end if;
    end loop;
    if allok then en := lst; elsif tn >= dl + GRACE then en := dl + GRACE; else return q; end if;
    -- a kihagyások számlálása (érvényes beküldés: nullázás; jelen volt, de nem küldött: +1)
    for j in 1 .. np loop
      if ct[j] is not null and ct[j] <= lim then miss[j] := 0;
      elsif public.mitudi_room_present(anss[j], bases[j], s) then miss[j] := miss[j] + 1; end if;
    end loop;
    if tn < en then return q; end if;
    if man then
      -- 🎓 kézi léptetés: a következő kérdés csak a lobbimester „▶ Következő kérdés” gombja (st[q+1]) után indul
      if q < n - 1 then
        if jsonb_typeof(stv -> (q + 1)) <> 'number' or stv -> (q + 1) is null then return q + 1; end if;
        s := greatest(t0 + floor((stv -> (q + 1) #>> '{}')::numeric)::bigint, en);
      end if;
    else
      s := en + rvm;
    end if;
  end loop;
  return n;
end $$;
revoke execute on function public.mitudi_room_closed(text) from public, anon, authenticated;

-- ============================================================ 2) létszámkorlát: lobbimester-szobában 100, máshol 50
-- (a szobak-4.sql őr-triggere, csak a korlát változik)
create or replace function public.mitudi_players_guard() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare
  n_old int; n_new int; arr jsonb; el jsonb; i int; rg int; nq int; nd int; mxp int;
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
        arr := arr || jsonb_build_array(jsonb_build_object(
          'q', (el ->> 'q')::int,
          'k', (el ->> 'k')::int,
          't', floor(extract(epoch from clock_timestamp()) * 1000)::bigint));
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

-- ============================================================ 3) mitudi_room_peek: lezárt szobánál legfeljebb 100 játékos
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
           case when r.status = 'finished' then
             public.mitudi_q_merge(r.questions, (select rk.keys from public.room_keys rk where rk.room_code = r.code and rk.game = r.game))
           else null end,
           case when r.status = 'finished' then (
             select coalesce(jsonb_agg(jsonb_build_object('n', b.rn, 'nick', b.nick, 'score', b.score, 'correct', b.correct,
                      'answered', b.answered, 'finished', b.finished, 'answers', b.answers, 'joined_at', b.joined_at,
                      'game_at', b.game_at, 'game', b.game) order by b.rn), '[]'::jsonb)
             from (select row_number() over (order by p.joined_at, p.id) as rn, p.* from public.players p
                   where p.room_code = r.code and p.game = r.game order by p.joined_at, p.id limit 100) b)
           else null end
    from public.rooms r where r.code = upper(btrim(coalesce(p_code, '')));
  if not found then insert into public.room_peek_fails(user_id) values (uid); end if;
end $$;
revoke execute on function public.mitudi_room_peek(text) from public, anon;
grant execute on function public.mitudi_room_peek(text) to authenticated;

-- ============================================================ 4) verziójelző
create or replace function public.mitudi_room_lm() returns int
  language sql immutable set search_path = '' as $$ select 7 $$;
revoke execute on function public.mitudi_room_lm() from public, anon;
grant execute on function public.mitudi_room_lm() to authenticated;
revoke execute on function public.mitudi_js_num(jsonb) from public, anon, authenticated;

commit;

notify pgrst, 'reload schema';
