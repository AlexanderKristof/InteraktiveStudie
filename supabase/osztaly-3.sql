-- MiTudi – 🏫 Osztályterem, 3. rész: A PONTOT A SZERVER SZÁMOLJA / KORLÁTOZZA (hamisított pontok ellen).
--
-- MIT CSINÁL?
--   Eddig az eredményesemény pontja (class_events.score) kész értékként jött a klienstől, így egy ügyes tag
--   egy perc alatt százezres pontot küldhetett be. Mostantól a beszúráskor futó őr-trigger:
--   1) Ahol a pont a helyes válaszokból következik, a szerver SZÁMOLJA (a kliens értékét figyelmen kívül hagyja):
--        teszt, kviz, ismetles, lepesek: 100 / helyes válasz (+200 hibátlanért, legalább 5 kérdésnél), legfeljebb 100 kérdés
--        lecke: 300 (ugyanaz a lecke tagonként csak egyszer ér pontot)
--        igazhamis: 30 / helyes + 50 × legjobb sorozat (≤ helyes), legfeljebb 150 válasz
--        szoba: 100 / helyes (≤ 50 kérdés) + helyezési bónusz (1. 300, 2. 200, 3. 100, ha legalább 2 játékos volt)
--        szabadulo: 500 + 250 × csillag (0–3) · parbaj: 0
--   2) Ahol a játék saját pontot ad, ott felső határ van: fuzet ≤ 200 / helyes (≤ 1200), projekt ≤ 2000,
--      agytorna ≤ 10 000, terkep ≤ 1000 / kérdés (≤ 50 kérdés), gepeles ≤ 5000, jatek ≤ 300 + 150 / helyes,
--      kvizest ≤ 1000 / helyes (≤ 20 000); minden más ≤ 1000.
--   3) Ismétlés-szűrő: ugyanaz a tag, ugyanaz a fajta és téma 30 másodpercen belül újra → 0 pont (az esemény megmarad).
--   4) Pontkeret tagonként: óránként legfeljebb 30 000, 24 óra alatt legfeljebb 100 000 pont – a keret felett
--      az esemény 0 (vagy a maradék) ponttal kerül be. A korábbi 400 esemény / nap korlát marad.
--   A tanulási eredmény (helyes / összes) változatlanul megjelenik; csak a pont lesz megbízható.
--
-- MIKOR FUTTASD?
--   Bármikor (a mostani kliens változatlanul működik vele). Előfeltétel: osztaly.sql, osztaly-2.sql. Többször is futtatható.
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

create index if not exists class_events_member_created_idx on public.class_events(member_id, created_at desc);

create or replace function public.mitudi_class_points(p_type text, p_score int, p_correct int, p_total int, p_payload jsonb)
  returns int language plpgsql immutable set search_path = '' as $$
declare
  c int := greatest(0, coalesce(p_correct, 0));
  t int := greatest(0, coalesce(p_total, 0));
  s int := greatest(0, coalesce(p_score, 0));
  pl jsonb := case when jsonb_typeof(p_payload) = 'object' then p_payload else '{}'::jsonb end;
  best int; rk int; np int; st int;
begin
  if p_total is not null and c > t then c := t; end if;
  case p_type
    when 'teszt', 'kviz', 'ismetles', 'lepesek' then
      t := least(t, 100); c := least(c, t);
      return c * 100 + case when t >= 5 and c = t then 200 else 0 end;
    when 'lecke' then return 300;
    when 'igazhamis' then
      c := least(c, 150);
      best := case when (pl ->> 'best') ~ '^[0-9]{1,4}$' then (pl ->> 'best')::int else 0 end;
      return c * 30 + least(best, c) * 50;
    when 'szoba' then
      c := least(c, 50);
      rk := case when (pl ->> 'rank') ~ '^[0-9]{1,3}$' then (pl ->> 'rank')::int else 0 end;
      np := case when (pl ->> 'players') ~ '^[0-9]{1,3}$' then (pl ->> 'players')::int else 0 end;
      return c * 100 + case when np > 1 then case rk when 1 then 300 when 2 then 200 when 3 then 100 else 0 end else 0 end;
    when 'szabadulo' then
      st := case when (pl ->> 'stars') ~ '^[0-9]{1,2}$' then least((pl ->> 'stars')::int, 3) else 0 end;
      return 500 + st * 250;
    when 'parbaj' then return 0;
    when 'fuzet' then return least(s, least(c, 6) * 200);
    when 'projekt' then return least(s, 2000);
    when 'agytorna' then return least(s, 10000);
    when 'terkep' then return least(s, least(t, 50) * 1000);
    when 'gepeles' then return least(s, 5000);
    when 'jatek' then return least(s, 300 + least(c, 60) * 150);
    when 'kvizest' then return least(s, c * 1000, 20000);
    else return least(s, 1000);
  end case;
end $$;

create or replace function public.mitudi_class_events_guard() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare n int; used_h bigint; used_d bigint;
begin
  new.user_id := auth.uid();
  new.created_at := now();
  new.happened_at := least(now(), greatest(coalesce(new.happened_at, now()), now() - interval '30 days'));
  -- napi korlát tagonként (spam ellen): 24 óra alatt legfeljebb 400 esemény
  select count(*) into n from public.class_events e where e.member_id = new.member_id and e.created_at > now() - interval '1 day';
  if n >= 400 then raise exception 'napi_limit' using errcode = 'P0001', hint = 'Ma már túl sok eredmény érkezett ettől a tagtól.'; end if;

  -- 1) + 2) a pont a szerver szabálya szerint
  if new.correct is not null and new.total is not null and new.correct > new.total then new.correct := new.total; end if;
  new.score := public.mitudi_class_points(new.type, new.score, new.correct, new.total, new.payload);

  -- ugyanaz a lecke csak egyszer ér pontot
  if new.type = 'lecke' and exists (select 1 from public.class_events e where e.member_id = new.member_id and e.type = 'lecke'
       and e.subject is not distinct from new.subject and e.topic is not distinct from new.topic and e.score > 0) then
    new.score := 0;
  end if;
  -- 3) ismétlés-szűrő
  if new.score > 0 and exists (select 1 from public.class_events e where e.member_id = new.member_id and e.type = new.type
       and e.subject is not distinct from new.subject and e.topic is not distinct from new.topic
       and e.created_at > now() - interval '30 seconds') then
    new.score := 0;
  end if;
  -- 4) pontkeret
  if new.score > 0 then
    select coalesce(sum(e.score) filter (where e.created_at > now() - interval '1 hour'), 0), coalesce(sum(e.score), 0)
      into used_h, used_d
      from public.class_events e where e.member_id = new.member_id and e.created_at > now() - interval '1 day';
    new.score := greatest(0, least(new.score::bigint, 30000 - used_h, 100000 - used_d))::int;
  end if;
  return new;
end $$;
drop trigger if exists class_events_guard on public.class_events;
create trigger class_events_guard before insert on public.class_events for each row execute function public.mitudi_class_events_guard();

-- a pont utólag sem írható át (frissítési jog eddig sem volt; biztos, ami biztos)
revoke update on public.class_events from anon, authenticated;

commit;

notify pgrst, 'reload schema';
