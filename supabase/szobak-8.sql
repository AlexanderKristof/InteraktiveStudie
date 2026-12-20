-- MiTudi – online párbajszobák, 8. rész: ⏱ ÁLLÍTHATÓ EREDMÉNYJELZÉS, 👑 GAZDA-LÉPTETÉS, KILÉPŐK, 100 KÉRDÉS.
--
-- MIT CSINÁL?
--   1) mitudi_room_closed (a kliens js/szobak.js timeline() párja – a kettő CSAK EGYÜTT módosítható!):
--        a lobbimester-szobák rv / man / st / ce szabályai mostantól MINDEN olyan szobára érvényesek, amelynek
--        rooms.settings-ében van „rv” (az új kliens minden új szobába beírja):
--        - eredményjelzés: settings.rv másodperc (3–30; klasszikus szobában alapból 10, lobbimesternél 8);
--        - 👑 kézi léptetés klasszikus szobában (settings.man ≠ 0, a gazda is játékos): a q+1. kérdés kezdete =
--          min(max(started_at + st[q+1], a q. kérdés vége), a q. kérdés vége + 120 mp) – ha a gazda nem lép tovább
--          (pl. kiesett), 2 perc után magától jön a következő; az utolsó kérdés után rv mp, és vége;
--          lobbimester-szobában változatlan (ott a lobbimester „🏁 Eredmények” gombja zár);
--        - „⏭ Idő vége most” (settings.ce) is minden ilyen szobában;
--        - 🚪 a kérdés közben KILÉPŐ játékosra ({q:-2} jelölő, és 10 mp-en belül nem jött vissza) nem várunk:
--          ha mindenki más beküldött, a kör lezárul (a vége = a legkésőbbi beküldés / kilépés + 10 mp).
--      Az „rv” nélküli (régi) szobák pontosan úgy működnek, mint eddig (5 mp eredményjelzés, nincs kilépő-szabály).
--   2) players.answers: legfeljebb 250 elem (eddig 60) – így a 100 kérdéses meccs + jelenlét-jelölők is elférnek.
--   3) mitudi_room_lm() = 8: verziójelző – a kliens ebből tudja, hogy a fenti újdonságok (és az 50-nél több kérdés)
--      használhatók. Amíg ez a fájl nincs lefuttatva, az új kliens a régi módon (5 mp, legfeljebb 50 kérdés) nyit szobát.
--
-- MIKOR FUTTASD?
--   Bármikor. Előfeltétel: szobak.sql … szobak-7.sql. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

-- ============================================================ 1) a lezárt körök száma (a kliens timeline() párja)
create or replace function public.mitudi_room_closed(p_code text) returns int
  language plpgsql stable security definer set search_path = '' as $$
declare
  r public.rooms%rowtype;
  REVEAL constant bigint := 5000; GRACE constant bigint := 1000; SKEW constant bigint := 1000; MANMAX constant bigint := 120000; LEAVEG constant bigint := 10000;
  tn bigint := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
  n int; q int; s bigint; t0 bigint; tt bigint; xx bigint; dl bigint; lim bigint; fst bigint; lst bigint; en bigint; mx bigint;
  ids uuid[]; bases bigint[]; anss jsonb[]; miss int[]; here boolean[]; ct bigint[]; lv bigint[];
  np int; j int; a bigint; anyhere boolean; allok boolean; nwho int;
  lm boolean; gen boolean; man boolean; rvm bigint; num numeric; stv jsonb; cev jsonb; ns bigint;
begin
  select * into r from public.rooms where code = p_code;
  if not found or r.status = 'lobby' or r.started_at is null then return 0; end if;
  n := case when jsonb_typeof(r.questions) = 'array' then jsonb_array_length(r.questions) else 0 end;
  if r.status = 'finished' then return n; end if;
  t0 := floor(extract(epoch from r.started_at) * 1000)::bigint;
  s := t0;
  xx := coalesce(r.after_first, 0)::bigint * 1000;
  -- a léptetés szabályai (a kliens paceOf() függvénye ugyanígy olvassa)
  lm := jsonb_typeof(r.settings) = 'object' and public.mitudi_js_num(r.settings -> 'lm') = 1;
  gen := lm or (jsonb_typeof(r.settings) = 'object' and r.settings -> 'rv' is not null and jsonb_typeof(r.settings -> 'rv') <> 'null'
                and public.mitudi_js_num(r.settings -> 'rv') is not null);
  man := false; rvm := REVEAL;
  if gen then
    if lm then
      if r.settings -> 'man' is null or jsonb_typeof(r.settings -> 'man') = 'null' then man := true;
      else num := public.mitudi_js_num(r.settings -> 'man'); man := num is not null and num <> 0; end if;
      num := floor(public.mitudi_js_num(r.settings -> 'rv') + 0.5);          -- Math.round
      rvm := (case when num is null or num = 0 then 8 else greatest(3, least(30, num)) end)::bigint * 1000;
    else
      num := public.mitudi_js_num(r.settings -> 'man'); man := num is not null and num <> 0;
      num := floor(public.mitudi_js_num(r.settings -> 'rv') + 0.5);
      rvm := (case when num = 0 then 10 else greatest(3, least(30, num)) end)::bigint * 1000;
    end if;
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
    lv := array_fill(null::bigint, array[greatest(np, 1)]);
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
    -- „⏭ Idő vége most”: ce[q]
    if gen and jsonb_typeof(cev -> q) = 'number' then
      dl := least(dl, greatest(s, t0 + floor((cev -> q #>> '{}')::numeric)::bigint));
    end if;
    lim := dl + GRACE;
    -- 🚪 kilépés a kérdés közben: az első {q:-2} jelölő g (g >= s), amely után LEAVEG ms-on belül nem jött visszatérés ({q:-1});
    --    a játékos g + LEAVEG-kor számít késznek, ha ez a határidőn (+ GRACE) belül van, és már elmúlt (a kliens leftAt()-jával egyezően)
    if gen then
      for j in 1 .. np loop
        select min((e ->> 't')::bigint) + LEAVEG into a
          from jsonb_array_elements(case when jsonb_typeof(anss[j]) = 'array' then anss[j] else '[]'::jsonb end) e
         where jsonb_typeof(e) = 'object' and (e ->> 'q') = '-2' and (e ->> 't') ~ '^[0-9]+$'
           and (e ->> 't')::bigint >= s and (e ->> 't')::bigint + LEAVEG <= lim and (e ->> 't')::bigint + LEAVEG <= tn
           and not exists (
             select 1 from jsonb_array_elements(anss[j]) f
              where jsonb_typeof(f) = 'object' and (f ->> 'q') = '-1' and (f ->> 't') ~ '^[0-9]+$'
                and (f ->> 't')::bigint > (e ->> 't')::bigint and (f ->> 't')::bigint <= (e ->> 't')::bigint + LEAVEG);
        lv[j] := a;
      end loop;
    end if;
    -- kire várunk: a jelenlévőkre; ha nincs ilyen, azokra, akik beküldtek
    nwho := 0; allok := true; mx := s;
    for j in 1 .. np loop
      if (anyhere and here[j]) or (not anyhere and ct[j] is not null) then
        nwho := nwho + 1;
        if ct[j] is not null and ct[j] <= lim then mx := greatest(mx, ct[j]);
        elsif lv[j] is not null then mx := greatest(mx, lv[j]);
        else allok := false; end if;
      end if;
    end loop;
    allok := allok and nwho > 0;
    if allok then lim := mx; end if;
    lst := s;
    for j in 1 .. np loop
      if ct[j] is not null and ct[j] <= lim then lst := greatest(lst, ct[j]); end if;
    end loop;
    if allok then en := greatest(lst, mx); elsif tn >= dl + GRACE then en := dl + GRACE; else return q; end if;
    -- a kihagyások számlálása (érvényes beküldés: nullázás; jelen volt, de nem küldött: +1)
    for j in 1 .. np loop
      if ct[j] is not null and ct[j] <= lim then miss[j] := 0;
      elsif public.mitudi_room_present(anss[j], bases[j], s) then miss[j] := miss[j] + 1; end if;
    end loop;
    if tn < en then return q; end if;
    if man and (lm or q < n - 1) then
      if q < n - 1 then
        if jsonb_typeof(stv -> (q + 1)) = 'number' then
          ns := greatest(t0 + floor((stv -> (q + 1) #>> '{}')::numeric)::bigint, en);
          if not lm then ns := least(ns, en + MANMAX); end if;   -- 👑 a gazda legfeljebb 2 percig tarthatja vissza
        elsif not lm and tn >= en + MANMAX then
          ns := en + MANMAX;
        else
          return q + 1;                                         -- eredményjelzés: várakozás a „▶ Tovább” gombra
        end if;
        s := ns;
      end if;
    else
      s := en + rvm;
    end if;
  end loop;
  return n;
end $$;
revoke execute on function public.mitudi_room_closed(text) from public, anon, authenticated;

-- ============================================================ 2) legfeljebb 250 beküldés / jelölő játékosonként
alter table public.players drop constraint if exists players_answers_chk;
alter table public.players add constraint players_answers_chk check (jsonb_typeof(answers) = 'array' and jsonb_array_length(answers) <= 250);

-- ============================================================ 3) verziójelző
create or replace function public.mitudi_room_lm() returns int
  language sql immutable set search_path = '' as $$ select 8 $$;
revoke execute on function public.mitudi_room_lm() from public, anon;
grant execute on function public.mitudi_room_lm() to authenticated;

commit;

notify pgrst, 'reload schema';
