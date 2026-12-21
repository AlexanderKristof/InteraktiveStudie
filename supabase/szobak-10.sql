-- MiTudi online szoba – 10. kiegészítés
--   1) saját emoji a játékoslistában (players.emo)
--   2) ⏭ időzített eredményjelzésnél a gazda / lobbimester azonnal továbbléptethet (settings.st[q+1]) – az idővonal
--      (mitudi_room_tl) ugyanazt számolja, mint a kliens timeline()-ja
-- Előfeltétel: szobak.sql … szobak-9.sql. Többször is futtatható.
-- Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;
--
-- players.emo: a játékos által választott ikon (pl. 🦊). Üres = alapértelmezés (a gazdánál 👑, a többieknél 🙂).
-- A kliens csak a saját sorát írhatja (a meglévő RLS-szabály szerint), és csak egy rövid ikont; a kliens ráadásul
-- csak a saját listájában szereplő emojikat jeleníti meg, minden mást az alapértelmezésre cserél.

alter table public.players add column if not exists emo text;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'players_emo_chk') then
    alter table public.players add constraint players_emo_chk
      check (emo is null or (char_length(emo) between 1 and 8 and emo !~ '[[:space:]<>&"''\\]'));
  end if;
end $$;

grant update (emo) on public.players to authenticated;

-- ============================================================ idővonal: átléptetés időzített eredményjelzésnél
create or replace function public.mitudi_room_tl(p_code text, out k int, out endat bigint)
  language plpgsql stable security definer set search_path = '' as $$
declare
  r public.rooms%rowtype;
  REVEAL constant bigint := 5000; GRACE constant bigint := 1000; SKEW constant bigint := 1000; MANMAX constant bigint := 120000; LEAVEG constant bigint := 10000;
  tn bigint := floor(extract(epoch from clock_timestamp()) * 1000)::bigint;
  n int; q int; s bigint; t0 bigint; tt bigint; xx bigint; dl bigint; lim bigint; fst bigint; lst bigint; en bigint; mx bigint;
  ids uuid[]; uids uuid[]; bases bigint[]; anss jsonb[]; miss int[]; here boolean[]; ct bigint[]; lv bigint[];
  np int; j int; hj int; a bigint; anyhere boolean; allok boolean; nwho int; hg boolean; cp bigint;
  lm boolean; gen boolean; man boolean; rvm bigint; num numeric; stv jsonb; cev jsonb; ns bigint;
begin
  k := 0; endat := null;
  select * into r from public.rooms where code = p_code;
  if not found or r.status = 'lobby' or r.started_at is null then return; end if;
  n := case when jsonb_typeof(r.questions) = 'array' then jsonb_array_length(r.questions) else 0 end;
  if r.status = 'finished' then k := n; return; end if;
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
         array_agg(p.user_id order by p.joined_at, p.id),
         array_agg(floor(extract(epoch from coalesce(p.game_at, p.joined_at)) * 1000)::bigint order by p.joined_at, p.id),
         array_agg(p.answers order by p.joined_at, p.id)
    into ids, uids, bases, anss
    from public.players p where p.room_code = r.code and p.game = r.game;
  np := coalesce(array_length(ids, 1), 0);
  hj := case when np > 0 and r.host_id is not null then array_position(uids, r.host_id) else null end;   -- 👑 a gazda sora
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
    -- 🚪 kilépés a kérdés közben (a kliens leftAt()-ja)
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
    if allok then en := greatest(lst, mx); elsif tn >= dl + GRACE then en := dl + GRACE; else k := q; return; end if;
    -- a kihagyások számlálása (érvényes beküldés: nullázás; jelen volt, de nem küldött: +1)
    for j in 1 .. np loop
      if ct[j] is not null and ct[j] <= lim then miss[j] := 0;
      elsif public.mitudi_room_present(anss[j], bases[j], s) then miss[j] := miss[j] + 1; end if;
    end loop;
    if tn < en then k := q; return; end if;
    if man and (lm or q < n - 1) then
      if q < n - 1 then
        if lm then
          if jsonb_typeof(stv -> (q + 1)) = 'number' then
            ns := greatest(t0 + floor((stv -> (q + 1) #>> '{}')::numeric)::bigint, en);
          else
            k := q + 1; return;                                  -- a lobbimester „▶ Következő kérdés” gombjára vár
          end if;
        else
          -- 👑 a gazda jelen van-e (a kliens timeline() hg-je)
          hg := false;
          if hj is null then hg := true;
          elsif not public.mitudi_room_present(anss[hj], bases[hj], en) then hg := true;
          elsif miss[hj] >= 2 and coalesce(jsonb_typeof(stv -> q), '') <> 'number' then hg := true;
          end if;
          cp := en + case when hg then rvm else MANMAX end;     -- legfeljebb 2 percig (a gazda nélkül rv mp-ig) tartható vissza
          -- …ha az eredményjelzés közben lép ki (g ≥ vége, és 10 mp-en belül nem jön vissza): legfeljebb max(vége + rv, g + 10 mp)
          if not hg and hj is not null then
            select min((e ->> 't')::bigint) into a
              from jsonb_array_elements(case when jsonb_typeof(anss[hj]) = 'array' then anss[hj] else '[]'::jsonb end) e
             where jsonb_typeof(e) = 'object' and (e ->> 'q') = '-2' and (e ->> 't') ~ '^[0-9]+$'
               and (e ->> 't')::bigint >= en and (e ->> 't')::bigint < en + MANMAX and (e ->> 't')::bigint + LEAVEG <= tn
               and not exists (
                 select 1 from jsonb_array_elements(anss[hj]) f
                  where jsonb_typeof(f) = 'object' and (f ->> 'q') = '-1' and (f ->> 't') ~ '^[0-9]+$'
                    and (f ->> 't')::bigint > (e ->> 't')::bigint and (f ->> 't')::bigint <= (e ->> 't')::bigint + LEAVEG);
            if a is not null then cp := least(cp, greatest(en + rvm, a + LEAVEG)); end if;
          end if;
          if jsonb_typeof(stv -> (q + 1)) = 'number' then
            ns := least(greatest(t0 + floor((stv -> (q + 1) #>> '{}')::numeric)::bigint, en), cp);
          elsif tn >= cp then
            ns := cp;
          else
            k := q + 1; return;                                  -- eredményjelzés: várakozás a „▶ Tovább” gombra
          end if;
        end if;
        s := ns;
      else
        s := en + rvm;                                           -- 🎓 lobbimester, utolsó kérdés: a meccs vége az eredményjelzés után
      end if;
    else
      -- ⏭ időzített eredményjelzés: a gazda / lobbimester átléptetheti (st[q+1]) – legkorábban a kérdés végén, legkésőbb rv után
      if gen and q < n - 1 and jsonb_typeof(stv -> (q + 1)) = 'number' then
        s := least(greatest(t0 + floor((stv -> (q + 1) #>> '{}')::numeric)::bigint, en), en + rvm);
      else
        s := en + rvm;
      end if;
    end if;
  end loop;
  k := n; endat := s;
end $$;
revoke execute on function public.mitudi_room_tl(text) from public, anon, authenticated;

-- verziójelző: 10 = van emo oszlop
create or replace function public.mitudi_room_lm() returns int
  language sql immutable set search_path = '' as $$ select 10 $$;
revoke execute on function public.mitudi_room_lm() from public, anon;
grant execute on function public.mitudi_room_lm() to authenticated;

commit;
