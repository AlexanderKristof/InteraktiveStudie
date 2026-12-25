-- MiTudi – javítások (2026-12): 👥 Tanulószoba offline eredményei + 📒 napló igazolás-határ.
--
-- MIT CSINÁL?
--   1) mitudi_class_events_guard (az osztaly-3.sql változata, két módosítással):
--        - az ismétlés-szűrő (30 mp-en belüli azonos fajta + tantárgy + téma = 0 pont) a TÉNYLEGES idő (happened_at)
--          szerint számol, nem a beérkezés (created_at) szerint. Eddig az internet nélkül gyűjtött, egyszerre feltöltött
--          eredmények közül csak az első kapott pontot (egy kötegben minden sor beérkezési ideje azonos).
--        - az óránkénti 30 000 pontos keret is a tényleges idő szerint (± 1 óra) számol; a napi 100 000-es keret marad
--          a beérkezés szerint (visszaélés ellen).
--   2) naplo_excuse_submit (a naplo-3.sql változata): a „legfeljebb 30 nappal előre” határ a budapesti dátum szerint
--        (eddig UTC – éjfél után 1–2 óráig a pontosan +30. nap hibát adott).
--
-- MIKOR FUTTASD?
--   Bármikor, az osztaly-3.sql és a naplo-3.sql után. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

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
       and abs(extract(epoch from (e.happened_at - new.happened_at))) < 30) then
    new.score := 0;
  end if;
  -- 4) pontkeret
  if new.score > 0 then
    select coalesce(sum(e.score) filter (where abs(extract(epoch from (e.happened_at - new.happened_at))) < 3600), 0), coalesce(sum(e.score), 0)
      into used_h, used_d
      from public.class_events e where e.member_id = new.member_id and e.created_at > now() - interval '1 day';
    new.score := greatest(0, least(new.score::bigint, 30000 - used_h, 100000 - used_d))::int;
  end if;
  return new;
end $$;

create or replace function public.naplo_excuse_submit(p jsonb)
  returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); sid uuid; cid uuid; lids uuid[]; df date; dt date; d int; rs text; nt text; eid uuid;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  sid := nullif(p ->> 'student_id', '')::uuid;
  select s.class_id into cid from public.naplo_students s where s.id = sid;
  if cid is null or not public.naplo_is_parent_of(sid) then raise exception 'nincs_jog' using errcode = '42501'; end if;
  if exists (select 1 from public.naplo_classes c where c.id = cid and c.archived) then
    raise exception 'archivalt' using errcode = 'P0001';
  end if;
  rs := p ->> 'reason';
  if rs is null or rs not in ('betegseg', 'csaladi', 'orvosi', 'egyeb') then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  if char_length(coalesce(p ->> 'note', '')) > 500 then raise exception 'tul_hosszu' using errcode = 'P0001'; end if;
  nt := public.naplo_clean_body(p ->> 'note', 500);
  if rs = 'egyeb' and nt = '' then raise exception 'indoklas_kell' using errcode = 'P0001'; end if;
  if jsonb_typeof(p -> 'lesson_ids') = 'array' and jsonb_array_length(p -> 'lesson_ids') > 0 then
    if jsonb_array_length(p -> 'lesson_ids') > 60 then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
    select array_agg(distinct x.v::uuid) into lids from jsonb_array_elements_text(p -> 'lesson_ids') as x(v);
    if (select count(*) from public.naplo_attendance a where a.student_id = sid and a.class_id = cid
          and a.lesson_id = any(lids) and a.status <> 'jelen') <> cardinality(lids) then
      raise exception 'hibas_ora' using errcode = 'P0001';
    end if;
    select min(a.date), max(a.date), count(distinct a.date) into df, dt, d
      from public.naplo_attendance a where a.student_id = sid and a.lesson_id = any(lids);
    if dt - df > 31 then raise exception 'hibas_idoszak' using errcode = 'P0001'; end if;
  else
    df := nullif(p ->> 'date_from', '')::date; dt := nullif(p ->> 'date_to', '')::date;
    if df is null or dt is null or dt < df or dt - df > 31 or dt > (now() at time zone 'Europe/Budapest')::date + 30 or df < date '2000-01-01' then
      raise exception 'hibas_idoszak' using errcode = 'P0001';
    end if;
    select count(*) into d from generate_series(df, dt, interval '1 day') g where extract(isodow from g) < 6;
    lids := null;
  end if;
  if (select count(*) from public.naplo_excuses e where e.created_by = uid and e.created_at > now() - interval '1 day') >= 10
     or (select count(*) from public.naplo_excuses e where e.student_id = sid and e.status = 'bekuldve') >= 20 then
    raise exception 'tul_sok_igazolas' using errcode = 'P0001';
  end if;
  insert into public.naplo_excuses (class_id, student_id, created_by, date_from, date_to, lesson_ids, reason, note, days)
    values (cid, sid, uid, df, dt, lids, rs, nt, least(d, 60)) returning id into eid;
  return eid;
end $$;

commit;
