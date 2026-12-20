-- MiTudi – online párbajszobák, 6. rész: VÁLASZVÉDELEM (a helyes válasz nem olvasható ki a lobbiban / játék közben).
--
-- MIT CSINÁL?
--   1) room_keys tábla: a kérdések megoldása (a, map/part esetén p, real, x, i, d) szobánként és játszmánként.
--      Közvetlenül senki sem olvashatja (nincs jog, RLS bekapcsolva).
--   2) rooms trigger: beszúráskor / frissítéskor a rooms.questions-ből KIVESZI a megoldást, és a room_keys-be teszi.
--      Így a lobbiban, a Realtime-üzenetekben és a közvetlen olvasásban csak a kérdés, az opciók és a rajz/térkép adatai
--      látszanak. (A gazda gépe a kérdéssor összeállításakor látja a megoldást – ő a kvízmester.)
--   3) mitudi_room_keys(code): a szoba tagjainak kérdésenként kiadja a megoldást, de CSAK a kör lezárása után.
--      A lezárást a szerver ugyanazzal a szabállyal számolja, mint a kliens (js/szobak.js timeline()): gondolkodási idő,
--      „ha valaki már válaszolt, legfeljebb after_first mp”, mindenki beküldött, 2 kihagyott kérdés után nem várunk,
--      kilépés-jelölő ({q:-2}) / visszatérés ({q:-1}). Lezárt (finished) szobában minden megoldás kiadható.
--   4) mitudi_room_peek: lezárt szobánál a kérdéssor a megoldással együtt jön (a végeredmény-nézethez), mint eddig.
--   5) A még nem lezárt meglévő szobák kérdéseiből is kiveszi a megoldást (egyszeri frissítés).
--
-- MIKOR FUTTASD?
--   A js/szobak.js v68-as (vagy újabb) kiadása UTÁN – az új kliens a megoldást az RPC-ből kéri, a régi (gyorsítótárból
--   futó) kliens viszont a kérdésben várja. Érdemes a kiadás után néhány órát várni, hogy a böngészők frissüljenek.
--   Előfeltétel: szobak.sql … szobak-5.sql. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

-- ============================================================ 1) megoldások táblája
create table if not exists public.room_keys (
  room_code  text not null,
  game       int  not null default 0,
  keys       jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  primary key (room_code, game)
);
alter table public.room_keys enable row level security;
revoke all on public.room_keys from anon, authenticated;

-- ============================================================ megoldás-mezők szétválasztása
-- egy kérdés titkos mezői: a, real, x, i, d; térképnél és rajzos kérdésnél a p (a célpont / célalkatrész) is
create or replace function public.mitudi_q_secret(q jsonb) returns jsonb
  language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(q) <> 'object' then null else
    (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) from jsonb_each(q) e
      where e.key in ('a', 'real', 'x', 'i', 'd') or (e.key = 'p' and coalesce(q ->> 'y', 'mc') in ('map', 'part')))
  end
$$;
create or replace function public.mitudi_q_public(q jsonb) returns jsonb
  language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(q) <> 'object' then q else
    q - 'a' - 'real' - 'x' - 'i' - 'd' - (case when coalesce(q ->> 'y', 'mc') in ('map', 'part') then 'p' else '' end)
  end
$$;
-- a megoldások visszafésülése (lezárt szoba végeredmény-nézetéhez)
create or replace function public.mitudi_q_merge(qs jsonb, ks jsonb) returns jsonb
  language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(qs) <> 'array' or jsonb_typeof(ks) <> 'array' then qs else
    (select coalesce(jsonb_agg(case when jsonb_typeof(q.v) = 'object' and jsonb_typeof(ks -> (q.i - 1)::int) = 'object'
                                    then q.v || (ks -> (q.i - 1)::int) else q.v end order by q.i), '[]'::jsonb)
       from jsonb_array_elements(qs) with ordinality q(v, i))
  end
$$;

-- ============================================================ 2) rooms trigger: a megoldás nem kerül a rooms.questions-be
create or replace function public.mitudi_rooms_keys_guard() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare ks jsonb;
begin
  if jsonb_typeof(new.questions) = 'array'
     and exists (select 1 from jsonb_array_elements(new.questions) q
                 where jsonb_typeof(q) = 'object' and public.mitudi_q_secret(q) <> '{}'::jsonb) then
    select coalesce(jsonb_agg(public.mitudi_q_secret(q.v) order by q.i), '[]'::jsonb),
           coalesce(jsonb_agg(public.mitudi_q_public(q.v) order by q.i), '[]'::jsonb)
      into ks, new.questions
      from jsonb_array_elements(new.questions) with ordinality q(v, i);
    insert into public.room_keys(room_code, game, keys) values (new.code, coalesce(new.game, 0), ks)
      on conflict (room_code, game) do update set keys = excluded.keys, created_at = now();
  end if;
  return new;
end $$;
drop trigger if exists rooms_keys_guard on public.rooms;
create trigger rooms_keys_guard before insert or update on public.rooms for each row execute function public.mitudi_rooms_keys_guard();

create or replace function public.mitudi_rooms_keys_cleanup() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  delete from public.room_keys k where k.room_code = old.code;
  return old;
end $$;
drop trigger if exists rooms_keys_cleanup on public.rooms;
create trigger rooms_keys_cleanup after delete on public.rooms for each row execute function public.mitudi_rooms_keys_cleanup();

-- ============================================================ 3) a lezárt körök száma (a kliens timeline() párja)
-- jelen van-e a játékos az s időpontban (belépés = game_at; {q:-1} = visszatért, {q:-2} = kilépett)
create or replace function public.mitudi_room_present(ans jsonb, base bigint, s bigint) returns boolean
  language sql immutable set search_path = '' as $$
  select coalesce((
    select z.v from (
      select base as t, 1 as v, 0::bigint as o where base is not null
      union all
      select (e ->> 't')::bigint, case when (e ->> 'q') = '-1' then 1 else 0 end, x.o
        from jsonb_array_elements(case when jsonb_typeof(ans) = 'array' then ans else '[]'::jsonb end) with ordinality x(e, o)
       where jsonb_typeof(e) = 'object' and (e ->> 'q') in ('-1', '-2') and (e ->> 't') ~ '^[0-9]+$'
    ) z where z.t <= s order by z.t desc, z.o desc limit 1), 0) = 1
$$;

create or replace function public.mitudi_room_closed(p_code text) returns int
  language plpgsql stable security definer set search_path = '' as $$
declare
  r public.rooms%rowtype;
  REVEAL constant bigint := 5000; GRACE constant bigint := 1000; SKEW constant bigint := 1000;
  tn bigint := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
  n int; q int; s bigint; tt bigint; xx bigint; dl bigint; lim bigint; fst bigint; lst bigint; en bigint; mx bigint;
  ids uuid[]; bases bigint[]; anss jsonb[]; miss int[]; here boolean[]; ct bigint[];
  np int; j int; a bigint; anyhere boolean; allok boolean; nwho int;
begin
  select * into r from public.rooms where code = p_code;
  if not found or r.status = 'lobby' or r.started_at is null then return 0; end if;
  n := case when jsonb_typeof(r.questions) = 'array' then jsonb_array_length(r.questions) else 0 end;
  if r.status = 'finished' then return n; end if;
  s := floor(extract(epoch from r.started_at) * 1000)::bigint;
  xx := coalesce(r.after_first, 0)::bigint * 1000;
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
    s := en + REVEAL;
  end loop;
  return n;
end $$;
revoke execute on function public.mitudi_room_closed(text) from public, anon, authenticated;

create or replace function public.mitudi_room_keys(p_code text) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := auth.uid(); c text := upper(btrim(coalesce(p_code, ''))); r public.rooms%rowtype; k int; ks jsonb;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  select * into r from public.rooms where code = c;
  if not found then return jsonb_build_object('r', 0, 'k', '[]'::jsonb); end if;
  if r.status <> 'finished' and not public.mitudi_room_member(c) then raise exception 'nem_tag' using errcode = '42501'; end if;
  k := public.mitudi_room_closed(c);
  select rk.keys into ks from public.room_keys rk where rk.room_code = c and rk.game = r.game;
  if ks is null or jsonb_typeof(ks) <> 'array' then return jsonb_build_object('r', k, 'k', '[]'::jsonb); end if;
  return jsonb_build_object('r', k, 'k',
    (select coalesce(jsonb_agg(x.v order by x.i), '[]'::jsonb) from jsonb_array_elements(ks) with ordinality x(v, i) where x.i <= k));
end $$;
revoke execute on function public.mitudi_room_keys(text) from public, anon;
grant execute on function public.mitudi_room_keys(text) to authenticated;

-- ============================================================ 4) mitudi_room_peek: lezárt szobánál a megoldással együtt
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
                   where p.room_code = r.code and p.game = r.game order by p.joined_at, p.id limit 50) b)
           else null end
    from public.rooms r where r.code = upper(btrim(coalesce(p_code, '')));
  if not found then insert into public.room_peek_fails(user_id) values (uid); end if;
end $$;
revoke execute on function public.mitudi_room_peek(text) from public, anon;
grant execute on function public.mitudi_room_peek(text) to authenticated;

-- ============================================================ 5) a meglévő, még nem lezárt szobák kérdéseiből is ki
update public.rooms set questions = questions where status <> 'finished';

commit;

notify pgrst, 'reload schema';
