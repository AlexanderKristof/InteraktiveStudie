-- MiTudi – 📒 Tanári napló, 11. kör: 👥 üzenet egy tantárgyi csoport szüleinek és 🔒 évfolyamszabály az adatbázisban.
--
-- Futtatás: Supabase → SQL Editor → az egész fájl → Run. Előfeltétel: naplo.sql … naplo-7.sql, naplo-9.sql és
-- naplo-10.sql (a naplo-8.sql nem kell hozzá). Többször is lefuttatható (idempotens).
--
-- 1) 👥 CSOPORTÜZENET (naplo_threads.kind = 'csoport'): egy tanár → egy tantárgyi csoport (naplo-10.sql,
--    naplo_subject_students) diákjainak szülei (kérésre a diákok is). Ugyanúgy működik, mint a körüzenet ('osztaly'):
--    a szülő – ha a tanár engedi – csak a tanárnak válaszolhat (külön, kettejük közti beszélgetésben); az osztály
--    tanárai mind látják (olvasottsági kimutatással); a tanárnak a kollégák csoportüzenete nem „olvasatlan”.
--    - Küldheti: az osztályfőnök vagy a tantárgy tanára (naplo_can_write_subject); archivált osztályba senki.
--      A napi 20-as korlát a körüzenetekkel közös.
--    - A címzettek a KÜLDÉS PILLANATÁBAN rögzülnek (naplo_thread_students): a csoport akkor aktív diákjai. Ha később
--      valaki bekerül a csoportba, a régi csoportüzenetet nem kapja meg; ha kikerül, a régit továbbra is látja.
--      (Így a csoport módosítása nem írja át utólag, ki mit olvashatott.) Legfeljebb 80 diák (a csoport korlátja).
--    - Ha a tantárgynak nincs csoportja (az egész osztály jár rá), csoportüzenet nem küldhető ('nincs_csoport') –
--      ilyenkor a körüzenet ugyanazt tudja.
--    - naplo_thread_students olvasása: az osztály tanárai mindet, a szülő / diák csak a SAJÁT gyermeke sorát (így a
--      többi címzett nem derül ki). Írni csak a naplo_thread_create függvény tud.
--    - Módosul: naplo_thread_sees, naplo_thread_can_post, naplo_thread_create, naplo_unread (naplo-3.sql),
--      naplo_notify_collect (naplo-5.sql: e-mail-értesítés) és naplo_inbox (naplo-6.sql: csengő) – a 'csoport'
--      ugyanott és ugyanúgy számít, mint az 'osztaly', csak a rögzített címzettekre.
--      A naplo_unread a csoportüzenetnél a diák azonosítóját is visszaadja (a szülő gyermekét), hogy a jelvény a
--      megfelelő gyermeknél jelenjen meg.
--
-- 2) 🔒 ÉVFOLYAMSZABÁLY (Nkt. 54. §) a naplo_grades táblán (trigger, tehát a naplo_grades_save RPC-n át is):
--    az évfolyam az osztály nevének elején álló szám ('1.A', '1. b', '2/c', '10.B' → 1, 1, 2, 10; 1–13 között;
--    ha nincs szám: nincs korlátozás) – ugyanaz a szabály, mint a kliens gradeYear() függvénye.
--      1. évfolyam: osztályzat (1–5) semmilyen jegyfajtánál; félévkor / év végén csak a 4 szöveges minősítés
--                   (évközben szöveges értékelés vagy piros / fekete pont).
--      2. évfolyam: félévkor csak szöveges minősítés; piros / fekete pont nem adható.
--      3.+ évfolyam: piros / fekete pont nem adható.
--    Hiba: 'evfolyam_szabaly' (P0001). A szabály csak az ÚJ vagy MÓDOSÍTOTT értékre vonatkozik:
--      - módosításkor csak akkor ellenőriz, ha a jegy értéke (value / text_grade) változik (pl. oszlop dátuma, súlya
--        változhat a régi jegyeken);
--      - mentéskor (naplo_grades_save: a teljes lista újraküldése) a változatlanul újraküldött régi jegy nem bukik el;
--      - az osztály átnevezése (pl. 1.A → 2.A új tanévben) a meglévő jegyekhez nem nyúl, így nem okoz hibát.
--    A felület jelzi a szabálynak nem megfelelő régi jegyeket, és egy kattintással átírhatók.

begin;

-- ============================================================ 👥 csoportüzenet: tábla és oszlop

alter table public.naplo_threads add column if not exists subject_id uuid references public.naplo_subjects(id) on delete set null;
alter table public.naplo_threads drop constraint if exists naplo_threads_kind_check;
alter table public.naplo_threads add constraint naplo_threads_kind_check check (kind in ('diak', 'osztaly', 'tanari', 'csoport'));
alter table public.naplo_threads drop constraint if exists naplo_threads_subject_chk;
alter table public.naplo_threads add constraint naplo_threads_subject_chk check (kind = 'csoport' or subject_id is null);
create index if not exists naplo_threads_subject_idx on public.naplo_threads(subject_id);

create table if not exists public.naplo_thread_students (
  thread_id  uuid not null,
  class_id   uuid not null,
  student_id uuid not null,
  primary key (thread_id, student_id),
  foreign key (thread_id, class_id) references public.naplo_threads(id, class_id) on delete cascade,
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade
);
create index if not exists naplo_thread_students_student_idx on public.naplo_thread_students(student_id);

alter table public.naplo_thread_students enable row level security;
revoke all on public.naplo_thread_students from public, anon, authenticated;
grant select on public.naplo_thread_students to authenticated;
drop policy if exists naplo_thread_students_read on public.naplo_thread_students;
create policy naplo_thread_students_read on public.naplo_thread_students for select to authenticated
  using (public.naplo_is_teacher(class_id) or public.naplo_sees_student(student_id));

-- ============================================================ 👥 jogosultsági segédek (a naplo-3.sql függvényei, 'csoport'-tal)

create or replace function public.naplo_thread_sees(p_thread uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.naplo_threads t
     where t.id = p_thread and public.naplo_uid() is not null and (
       (t.kind = 'diak' and (
          (t.teacher_id = public.naplo_uid() and public.naplo_is_teacher(t.class_id))
          or exists (select 1 from public.naplo_links k where k.student_id = t.student_id and k.user_id = public.naplo_uid()
                      and (k.kind = 'szulo' or t.to_student))))
       or (t.kind = 'osztaly' and (
          public.naplo_is_teacher(t.class_id)
          or exists (select 1 from public.naplo_links k join public.naplo_students s on s.id = k.student_id
                      where k.class_id = t.class_id and k.user_id = public.naplo_uid() and s.active
                        and (k.kind = 'szulo' or t.to_student))))
       or (t.kind = 'csoport' and (
          public.naplo_is_teacher(t.class_id)
          or exists (select 1 from public.naplo_thread_students ts
                       join public.naplo_links k on k.student_id = ts.student_id
                       join public.naplo_students s on s.id = ts.student_id
                      where ts.thread_id = t.id and k.user_id = public.naplo_uid() and s.active
                        and (k.kind = 'szulo' or t.to_student))))
       or (t.kind = 'tanari' and public.naplo_uid() in (t.teacher_id, t.peer_id) and public.naplo_is_teacher(t.class_id))))
$$;

create or replace function public.naplo_thread_can_post(p_thread uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.naplo_threads t join public.naplo_classes c on c.id = t.class_id
     where t.id = p_thread and not c.archived and public.naplo_uid() is not null and (
       (t.kind = 'diak' and ((t.teacher_id = public.naplo_uid() and public.naplo_is_teacher(t.class_id))
                             or public.naplo_is_parent_of(t.student_id)))
       or (t.kind in ('osztaly', 'csoport') and t.teacher_id = public.naplo_uid() and public.naplo_is_teacher(t.class_id))
       or (t.kind = 'tanari' and public.naplo_uid() in (t.teacher_id, t.peer_id) and public.naplo_is_teacher(t.class_id))))
$$;

-- ============================================================ 👥 új beszélgetés (a naplo-3.sql függvénye, 'csoport'-tal)
-- p: { class_id, kind: 'diak'|'osztaly'|'csoport'|'tanari', student_id (diak), subject_id (csoport),
--      peer_id (tanari: a kolléga; diak + szülő: a tanár), reply_to (szülői válasz kör- / csoportüzenetre),
--      subject, body, to_student, replies }
create or replace function public.naplo_thread_create(p jsonb)
  returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); cid uuid; k text := p ->> 'kind'; sid uuid; peer uuid; rt uuid; sub uuid;
        subj text; body text; tch uuid; tos boolean := coalesce((p ->> 'to_student')::boolean, false);
        rep boolean := coalesce((p ->> 'replies')::boolean, true); tid uuid; r record;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  cid := nullif(p ->> 'class_id', '')::uuid; sid := nullif(p ->> 'student_id', '')::uuid;
  peer := nullif(p ->> 'peer_id', '')::uuid; rt := nullif(p ->> 'reply_to', '')::uuid;
  sub := nullif(p ->> 'subject_id', '')::uuid;
  if char_length(coalesce(p ->> 'body', '')) > 2000 or char_length(coalesce(p ->> 'subject', '')) > 120 then
    raise exception 'tul_hosszu' using errcode = 'P0001';
  end if;
  subj := public.naplo_clean(p ->> 'subject', 120); body := public.naplo_clean_body(p ->> 'body', 2000);
  if subj = '' or body = '' then raise exception 'ures_uzenet' using errcode = 'P0001'; end if;
  if cid is null or not (public.naplo_is_teacher(cid) or public.naplo_linked_class(cid)) then
    raise exception 'nincs_jog' using errcode = '42501';
  end if;
  if exists (select 1 from public.naplo_classes c where c.id = cid and c.archived) then
    raise exception 'archivalt' using errcode = 'P0001';
  end if;
  perform public.naplo_msg_rate();
  if k = 'diak' then
    if sid is null or not exists (select 1 from public.naplo_students s where s.id = sid and s.class_id = cid) then
      raise exception 'nincs_diak' using errcode = 'P0001';
    end if;
    if public.naplo_is_teacher(cid) and rt is null and peer is null then
      tch := uid;                                         -- tanár ír a diák szüleinek
    elsif public.naplo_is_parent_of(sid) then
      tos := false;                                       -- a szülő által indított beszélgetést a diák nem látja
      if rt is not null then
        select * into r from public.naplo_threads t where t.id = rt and t.class_id = cid and t.kind in ('osztaly', 'csoport');
        if not found or not r.replies or r.teacher_id is null or not public.naplo_thread_sees(rt) then
          raise exception 'nem_valaszolhato' using errcode = 'P0001';
        end if;
        tch := r.teacher_id;
      else
        tch := peer;
      end if;
      if tch is null or not public.naplo_teacher_of(cid, tch) then raise exception 'nincs_tanar' using errcode = 'P0001'; end if;
    else
      raise exception 'nincs_jog' using errcode = '42501';
    end if;
    peer := null; sub := null;
    if tch = uid then rt := null; end if;
  elsif k in ('osztaly', 'csoport') then
    if not public.naplo_is_teacher(cid) then raise exception 'nincs_jog' using errcode = '42501'; end if;
    if k = 'csoport' then
      -- csak az osztályfőnök vagy a tantárgy tanára, és csak ha a tantárgynak van csoportja
      if sub is null or not exists (select 1 from public.naplo_subjects s where s.id = sub and s.class_id = cid)
         or not public.naplo_can_write_subject(sub) then
        raise exception 'nincs_jog' using errcode = '42501';
      end if;
      if not exists (select 1 from public.naplo_subject_students x join public.naplo_students s on s.id = x.student_id
                      where x.subject_id = sub and s.active) then
        raise exception 'nincs_csoport' using errcode = 'P0001';
      end if;
    else
      sub := null;
    end if;
    if (select count(*) from public.naplo_threads t where t.created_by = uid and t.kind in ('osztaly', 'csoport')
          and t.created_at > now() - interval '1 day') >= 20 then
      raise exception 'tul_sok_uzenet' using errcode = 'P0001';
    end if;
    tch := uid; sid := null; peer := null; rt := null;
  elsif k = 'tanari' then
    if not public.naplo_is_teacher(cid) then raise exception 'nincs_jog' using errcode = '42501'; end if;
    if peer is null or peer = uid or not public.naplo_teacher_of(cid, peer) then
      raise exception 'nincs_tanar' using errcode = 'P0001';
    end if;
    tch := uid; sid := null; tos := false; rt := null; sub := null;
  else
    raise exception 'hibas_adat' using errcode = 'P0001';
  end if;
  insert into public.naplo_threads (class_id, kind, student_id, subject_id, teacher_id, peer_id, subject, to_student, replies,
                                    reply_to, created_by, created_at, last_at, last_by, msg_count)
    values (cid, k, sid, sub, tch, peer, subj, tos, case when k in ('osztaly', 'csoport') then rep else true end, rt, uid,
            now(), now(), uid, 1)
    returning id into tid;
  if k = 'csoport' then
    insert into public.naplo_thread_students (thread_id, class_id, student_id)
      select tid, cid, x.student_id from public.naplo_subject_students x join public.naplo_students s on s.id = x.student_id
       where x.subject_id = sub and s.active;
  end if;
  insert into public.naplo_messages (thread_id, class_id, author_id, body) values (tid, cid, uid, body);
  insert into public.naplo_thread_reads (thread_id, user_id, read_at) values (tid, uid, now())
    on conflict (thread_id, user_id) do update set read_at = excluded.read_at;
  return tid;
end $$;

-- olvasatlan üzenetek beszélgetésenként (a hívó jogaival). A tanár a kollégái kör- és csoportüzeneteit nem kapja
-- „olvasatlan”-ként. Csoportüzenetnél a student_id a hívó (látható) gyermeke a címzettek közül (név szerint az első).
create or replace function public.naplo_unread()
  returns table (thread_id uuid, class_id uuid, student_id uuid, kind text, unread int)
  language sql stable security invoker set search_path = '' as $$
  select t.id, t.class_id,
         case when t.kind = 'csoport' then (select ts.student_id from public.naplo_thread_students ts
                                              join public.naplo_links k on k.student_id = ts.student_id and k.user_id = public.naplo_uid()
                                              join public.naplo_students s on s.id = ts.student_id
                                             where ts.thread_id = t.id order by s.full_name, s.id limit 1)
              else t.student_id end,
         t.kind, count(m.id)::int
    from public.naplo_threads t
    join public.naplo_messages m on m.thread_id = t.id
    left join public.naplo_thread_reads r on r.thread_id = t.id and r.user_id = public.naplo_uid()
   where m.author_id is distinct from public.naplo_uid() and not m.retracted
     and m.created_at > coalesce(r.read_at, '-infinity'::timestamptz)
     and not (t.kind in ('osztaly', 'csoport') and public.naplo_is_teacher(t.class_id))
   group by t.id, t.class_id, t.student_id, t.kind
$$;

-- ============================================================ 👥 e-mail-értesítő (naplo-5.sql) és csengő (naplo-6.sql)
-- A két függvény a naplo-5.sql / naplo-6.sql változata, egyetlen bővítéssel: a 'csoport' beszélgetés is számít
-- (a rögzített címzettek szüleinek / diákjainak, mint a körüzenet). A jogaik nem változnak.

create or replace function public.naplo_notify_collect(p_user uuid, p_from timestamptz, p_to timestamptz,
    p_uzenet boolean default true, p_igazolas boolean default true, p_esemeny boolean default true,
    p_jegy boolean default false, p_feljegyzes boolean default false, p_hianyzas boolean default false)
  returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare res jsonb; td date := (now() at time zone 'Europe/Budapest')::date;
begin
  with x(class_id, k, n) as (
    -- üzenetek: amit a címzett lát, nem ő írta, nincs visszavonva, és még nem olvasta el
    select t.class_id, 'uz', count(*)
      from public.naplo_messages m
      join public.naplo_threads t on t.id = m.thread_id
      left join public.naplo_thread_reads r on r.thread_id = t.id and r.user_id = p_user
     where p_uzenet and m.created_at > p_from and m.created_at <= p_to
       and m.author_id is distinct from p_user and not m.retracted
       and m.created_at > coalesce(r.read_at, '-infinity'::timestamptz)
       and ((t.kind = 'diak' and (
              (t.teacher_id = p_user and exists (select 1 from public.naplo_teachers h where h.class_id = t.class_id and h.user_id = p_user))
              or exists (select 1 from public.naplo_links k where k.student_id = t.student_id and k.user_id = p_user
                          and (k.kind = 'szulo' or t.to_student))))
         or (t.kind = 'osztaly'
              -- a tanár a kollégák körüzeneteiről nem kap értesítést (naplo_unread: nem neki szólnak)
              and not exists (select 1 from public.naplo_teachers h where h.class_id = t.class_id and h.user_id = p_user)
              and exists (select 1 from public.naplo_links k join public.naplo_students s on s.id = k.student_id
                           where k.class_id = t.class_id and k.user_id = p_user and s.active
                             and (k.kind = 'szulo' or t.to_student)))
         or (t.kind = 'csoport'
              -- 👥 csoportüzenet (naplo-11.sql): mint a körüzenet, de csak a rögzített címzettek szüleinek / diákjainak
              and not exists (select 1 from public.naplo_teachers h where h.class_id = t.class_id and h.user_id = p_user)
              and exists (select 1 from public.naplo_thread_students ts
                            join public.naplo_links k on k.student_id = ts.student_id
                            join public.naplo_students s on s.id = ts.student_id
                           where ts.thread_id = t.id and k.user_id = p_user and s.active
                             and (k.kind = 'szulo' or t.to_student)))
         or (t.kind = 'tanari' and p_user in (t.teacher_id, t.peer_id)
              and exists (select 1 from public.naplo_teachers h where h.class_id = t.class_id and h.user_id = p_user)))
     group by t.class_id
    union all
    -- szülő: elbírált igazolás (a gyermeke igazolásai – a két szülő ugyanazt látja)
    select e.class_id, case when e.status = 'elfogadva' then 'ie' else 'ir' end, count(*)
      from public.naplo_excuses e
     where p_igazolas and e.decided_at > p_from and e.decided_at <= p_to and e.status in ('elfogadva', 'elutasitva')
       and exists (select 1 from public.naplo_links k where k.student_id = e.student_id and k.user_id = p_user and k.kind = 'szulo')
     group by e.class_id, e.status
    union all
    -- osztályfőnök: új, még elbírálatlan igazolás
    select e.class_id, 'ib', count(*)
      from public.naplo_excuses e join public.naplo_classes c on c.id = e.class_id
     where p_igazolas and e.created_at > p_from and e.created_at <= p_to and e.status = 'bekuldve'
       and c.owner_id = p_user
       and exists (select 1 from public.naplo_teachers h where h.class_id = e.class_id and h.user_id = p_user)
     group by e.class_id
    union all
    -- szülő / diák: új esemény, amely neki látható és a következő 14 napba esik (a tanár nem kap ilyet)
    select v.class_id, 'es', count(*)
      from public.naplo_events v
     where p_esemeny and v.created_at > p_from and v.created_at <= p_to
       and coalesce(v.date_to, v.date) >= td and v.date <= td + 14
       and v.created_by is distinct from p_user
       and ((v.visibility in ('szulok', 'mindenki') and exists (select 1 from public.naplo_links k
              where k.class_id = v.class_id and k.user_id = p_user and k.kind = 'szulo'))
         or (v.visibility = 'mindenki' and exists (select 1 from public.naplo_links k
              where k.class_id = v.class_id and k.user_id = p_user and k.kind = 'diak')))
     group by v.class_id
    union all
    -- szülő: új jegy (opcionális)
    select g.class_id, 'je', count(*)
      from public.naplo_grades g
     where p_jegy and g.created_at > p_from and g.created_at <= p_to
       and exists (select 1 from public.naplo_links k where k.student_id = g.student_id and k.user_id = p_user and k.kind = 'szulo')
     group by g.class_id
    union all
    -- szülő: új feljegyzés (opcionális)
    select n.class_id, 'fe', count(*)
      from public.naplo_notes n
     where p_feljegyzes and n.created_at > p_from and n.created_at <= p_to
       and exists (select 1 from public.naplo_links k where k.student_id = n.student_id and k.user_id = p_user and k.kind = 'szulo')
     group by n.class_id
    union all
    -- szülő: rögzített hiányzás / késés (opcionális) – a módosítási naplóból: új nem-„jelen” sor, vagy „jelen”-ből változott
    select a.class_id, 'hi', count(*)
      from public.naplo_audit a
     where p_hianyzas and a.tbl = 'naplo_attendance' and a.at > p_from and a.at <= p_to
       and a.new_row ->> 'status' in ('hianyzik', 'keses')
       and (a.op = 'INSERT' or (a.op = 'UPDATE' and a.old_row ->> 'status' = 'jelen'))
       and exists (select 1 from public.naplo_links k where k.student_id = a.student_id and k.user_id = p_user and k.kind = 'szulo')
     group by a.class_id
  ), per as (
    select c.name as o, x.class_id,
           jsonb_strip_nulls(jsonb_build_object('o', c.name,
             'uz', nullif(sum(x.n) filter (where x.k = 'uz'), 0), 'ie', nullif(sum(x.n) filter (where x.k = 'ie'), 0),
             'ir', nullif(sum(x.n) filter (where x.k = 'ir'), 0), 'ib', nullif(sum(x.n) filter (where x.k = 'ib'), 0),
             'es', nullif(sum(x.n) filter (where x.k = 'es'), 0), 'je', nullif(sum(x.n) filter (where x.k = 'je'), 0),
             'fe', nullif(sum(x.n) filter (where x.k = 'fe'), 0), 'hi', nullif(sum(x.n) filter (where x.k = 'hi'), 0))) as j,
           sum(x.n) as tot
      from x join public.naplo_classes c on c.id = x.class_id
     group by c.name, x.class_id
  )
  select jsonb_build_object('n', coalesce(sum(per.tot), 0)::int,
                            'classes', coalesce(jsonb_agg(per.j order by per.o, per.class_id), '[]'::jsonb))
    into res from per;
  return res;
end $$;

create or replace function public.naplo_inbox(p_limit int default 50)
  returns table (r_key text, r_kind text, r_at timestamptz, r_class uuid, r_class_name text, r_student uuid,
                 r_student_name text, r_ref uuid, r_view text, r_title text, r_info text, r_extra text, r_n int, r_read boolean)
  language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid();
        since timestamptz := now() - interval '30 days';
        td date := (now() at time zone 'Europe/Budapest')::date;
        seen timestamptz;
        lim int := least(greatest(coalesce(p_limit, 50), 1), 100);
begin
  if uid is null then return; end if;
  select s.seen_at into seen from public.naplo_inbox_state s where s.user_id = uid;
  return query
  with mt as (   -- osztályok, ahol tanár
    select h.class_id, h.joined_at, h.role from public.naplo_teachers h where h.user_id = uid
  ), ml as (     -- kapcsolódó diákok (szülő / diák)
    select k.student_id, k.class_id, k.kind, k.created_at from public.naplo_links k where k.user_id = uid
  ), th as (     -- látható beszélgetések (mint naplo_notify_collect / naplo_unread)
    select t.*, exists (select 1 from mt where mt.class_id = t.class_id) as amt
      from public.naplo_threads t
     where t.last_at > since
       and ((t.kind = 'diak' and (
              (t.teacher_id = uid and exists (select 1 from mt where mt.class_id = t.class_id))
              or exists (select 1 from ml where ml.student_id = t.student_id and (ml.kind = 'szulo' or t.to_student))))
         or (t.kind = 'osztaly'
              and not exists (select 1 from mt where mt.class_id = t.class_id)
              and exists (select 1 from ml join public.naplo_students s on s.id = ml.student_id
                           where ml.class_id = t.class_id and s.active and (ml.kind = 'szulo' or t.to_student)))
         or (t.kind = 'csoport'
              -- 👥 csoportüzenet (naplo-11.sql): csak a rögzített címzettek
              and not exists (select 1 from mt where mt.class_id = t.class_id)
              and exists (select 1 from public.naplo_thread_students ts join ml on ml.student_id = ts.student_id
                            join public.naplo_students s on s.id = ts.student_id
                           where ts.thread_id = t.id and s.active and (ml.kind = 'szulo' or t.to_student)))
         or (t.kind = 'tanari' and uid in (t.teacher_id, t.peer_id) and exists (select 1 from mt where mt.class_id = t.class_id)))
  ), lm as (
    select th.id, max(m.created_at) as last_in,
           count(*) filter (where m.created_at > coalesce(r.read_at, '-infinity'::timestamptz))::int as unread,
           (array_agg(m.author_id order by m.created_at desc))[1] as last_author,
           max(r.read_at) as read_at
      from th
      join public.naplo_messages m on m.thread_id = th.id
      left join public.naplo_thread_reads r on r.thread_id = th.id and r.user_id = uid
     where m.created_at > since and m.author_id is distinct from uid and not m.retracted
     group by th.id
  ), items as (
    -- ✉️ üzenetek: beszélgetésenként egy tétel (az utolsó beérkezett üzenet idejével)
    select 'uz:' || th.id || ':' || floor(extract(epoch from lm.last_in) * 1000)::bigint as k, 'uz'::text as kind, lm.last_in as at,
           th.class_id as cid,
           case when th.kind = 'diak' then th.student_id
                when th.kind = 'osztaly' then (select ml.student_id from ml join public.naplo_students s on s.id = ml.student_id
                                                where ml.class_id = th.class_id and s.active and (ml.kind = 'szulo' or th.to_student)
                                                order by s.full_name, s.id limit 1)
                when th.kind = 'csoport' then (select ml.student_id from ml
                                                 join public.naplo_thread_students ts on ts.student_id = ml.student_id and ts.thread_id = th.id
                                                 join public.naplo_students s on s.id = ml.student_id
                                                where s.active and (ml.kind = 'szulo' or th.to_student)
                                                order by s.full_name, s.id limit 1) end as sid,
           th.id as ref,
           case when th.kind = 'tanari' or (th.kind = 'diak' and th.teacher_id = uid and th.amt) then 't' else 'k' end as vw,
           th.subject as title, (select p.display_name from public.naplo_profiles p where p.user_id = lm.last_author) as info,
           th.kind as extra, lm.unread as n,
           (lm.read_at is not null and lm.read_at >= lm.last_in) as thr_read
      from th join lm on lm.id = th.id
    union all
    -- 📨 szülő: elbírált igazolás
    select 'ig:' || e.id || ':' || e.status, case when e.status = 'elfogadva' then 'ie' else 'ir' end, e.decided_at,
           e.class_id, e.student_id, e.id, 'k', null, e.date_from::text || '/' || e.date_to::text, null, 0, false
      from public.naplo_excuses e
     where e.decided_at > since and e.status in ('elfogadva', 'elutasitva')
       and exists (select 1 from ml where ml.student_id = e.student_id and ml.kind = 'szulo')
    union all
    -- 📨 osztályfőnök: új, még elbírálatlan igazolás
    select 'ib:' || e.id, 'ib', e.created_at, e.class_id, e.student_id, e.id, 't', null,
           e.date_from::text || '/' || e.date_to::text, null, 0, false
      from public.naplo_excuses e join public.naplo_classes c on c.id = e.class_id
     where e.created_at > since and e.status = 'bekuldve' and c.owner_id = uid
       and exists (select 1 from mt where mt.class_id = e.class_id)
    union all
    -- 🗓 szülő / diák: új vagy módosult, neki látható esemény a következő 14 napban
    select 'es:' || v.id || ':' || floor(extract(epoch from v.updated_at) * 1000)::bigint,
           case when v.updated_at > v.created_at + interval '1 minute' then 'em' else 'es' end, v.updated_at,
           v.class_id,
           (select ml.student_id from ml join public.naplo_students s on s.id = ml.student_id
             where ml.class_id = v.class_id and (ml.kind = 'szulo' or v.visibility = 'mindenki') order by s.full_name, s.id limit 1),
           v.id, 'k', v.title, v.kind, v.date::text, 0, false
      from public.naplo_events v
     where v.updated_at > since
       and coalesce(v.date_to, v.date) >= td and v.date <= td + 14
       and not exists (select 1 from mt where mt.class_id = v.class_id)
       and (case when v.updated_at > v.created_at + interval '1 minute' then v.updated_by else v.created_by end) is distinct from uid
       and exists (select 1 from ml where ml.class_id = v.class_id and v.updated_at > ml.created_at
                    and ((ml.kind = 'szulo' and v.visibility in ('szulok', 'mindenki')) or (ml.kind = 'diak' and v.visibility = 'mindenki')))
    union all
    -- 🗓 tanár: kolléga által felvett / módosított esemény az osztályában (a következő 14 napban)
    select 'es:' || v.id || ':' || floor(extract(epoch from v.updated_at) * 1000)::bigint,
           case when v.updated_at > v.created_at + interval '1 minute' then 'em' else 'es' end, v.updated_at,
           v.class_id, null::uuid, v.id, 't', v.title, v.kind, v.date::text, 0, false
      from public.naplo_events v join mt on mt.class_id = v.class_id
     where v.updated_at > since and v.updated_at > mt.joined_at
       and coalesce(v.date_to, v.date) >= td and v.date <= td + 14
       and (case when v.updated_at > v.created_at + interval '1 minute' then v.updated_by else v.created_by end) is distinct from uid
    union all
    -- 🔢 szülő / diák: új jegy (a kapcsolódás után)
    select 'je:' || g.id, 'je', g.created_at, g.class_id, g.student_id, g.id, 'k',
           (select s.name from public.naplo_subjects s where s.id = g.subject_id), g.kind, null, 0, false
      from public.naplo_grades g
     where g.created_at > since
       and exists (select 1 from ml where ml.student_id = g.student_id and g.created_at > ml.created_at)
    union all
    -- 📝 szülő: új feljegyzés
    select 'fe:' || n.id, 'fe', n.created_at, n.class_id, n.student_id, n.id, 'k',
           (select s.name from public.naplo_subjects s where s.id = n.subject_id), n.kind, n.date::text, 0, false
      from public.naplo_notes n
     where n.created_at > since
       and exists (select 1 from ml where ml.student_id = n.student_id and ml.kind = 'szulo' and n.created_at > ml.created_at)
    union all
    -- 🕐 szülő: rögzített hiányzás / késés (a módosítási naplóból; csak ha most is hiányzás / késés)
    select 'hi:' || a.id, 'hi', a.at, a.class_id, a.student_id, a.lesson_id, 'k',
           (select s.name from public.naplo_lessons l join public.naplo_subjects s on s.id = l.subject_id where l.id = a.lesson_id),
           a.new_row ->> 'status', a.new_row ->> 'date', 0, false
      from public.naplo_audit a
     where a.tbl = 'naplo_attendance' and a.at > since
       and a.new_row ->> 'status' in ('hianyzik', 'keses')
       and (a.op = 'INSERT' or (a.op = 'UPDATE' and a.old_row ->> 'status' = 'jelen'))
       and exists (select 1 from ml where ml.student_id = a.student_id and ml.kind = 'szulo' and a.at > ml.created_at)
       and exists (select 1 from public.naplo_attendance x where x.lesson_id = a.lesson_id and x.student_id = a.student_id
                    and x.status <> 'jelen')
  )
  select i.k, i.kind, i.at, i.cid, c.name, i.sid, st.full_name, i.ref, i.vw, i.title, i.info, i.extra, i.n,
         (i.thr_read or (seen is not null and i.at <= seen)
          or exists (select 1 from public.naplo_inbox_read r where r.user_id = uid and r.item_key = i.k))
    from items i
    join public.naplo_classes c on c.id = i.cid
    left join public.naplo_students st on st.id = i.sid
   order by i.at desc, i.k
   limit lim;
end $$;

-- ============================================================ 🔒 évfolyamszabály (Nkt. 54. §)

-- évfolyam az osztály nevéből ('1.A', '1. b', '2/c', '10.B' → 1, 1, 2, 10); ha nem állapítható meg: 0 (nincs korlát).
-- Ugyanaz, mint a kliens gradeYear() függvénye: /^\s*(\d{1,2})(?!\d)/, és csak 1–13 számít.
create or replace function public.naplo_class_year(p_name text) returns int
  language sql immutable set search_path = '' as $$
  select case when n between 1 and 13 then n else 0 end
    from (select coalesce(substring(coalesce(p_name, '') from '^\s*(\d{1,2})(?!\d)')::int, 0) as n) x
$$;

-- új / módosított jegy ellenőrzése. A naplo_grades_trg UTÁN fut (a triggerek név szerinti sorrendben futnak: a
-- 'naplo_grades_trg' tölti ki az oszlopból jövő jegyfajtát), ezért kezdődik a neve 'naplo_grades_zz'-vel.
create or replace function public.naplo_grades_evf_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare y int; pont boolean;
begin
  -- módosítás: csak ha az érték változik (oszlop dátuma, súlya, témája, osztály átnevezése: nincs ellenőrzés)
  if tg_op = 'UPDATE' and (new.value, new.text_grade) is not distinct from (old.value, old.text_grade) then return new; end if;
  -- beszúrás: a naplo_grades_save a teljes listát újraküldi (insert … on conflict); a változatlan régi jegy nem bukik el
  if tg_op = 'INSERT' and (
       (new.column_id is not null and exists (select 1 from public.naplo_grades g
          where g.column_id = new.column_id and g.student_id = new.student_id
            and (g.value, g.text_grade) is not distinct from (new.value, new.text_grade)))
    or (new.kind <> 'evkozi' and exists (select 1 from public.naplo_grades g
          where g.student_id = new.student_id and g.subject_id = new.subject_id and g.kind = new.kind
            and (g.value, g.text_grade) is not distinct from (new.value, new.text_grade)))) then
    return new;
  end if;
  y := public.naplo_class_year((select c.name from public.naplo_classes c where c.id = new.class_id));
  if y = 0 then return new; end if;
  pont := new.text_grade in ('piros_pont', 'fekete_pont');
  if (y = 1 and (new.value is not null or (new.kind <> 'evkozi' and pont)))
     or (y = 2 and ((new.kind = 'felevi' and new.value is not null) or pont))
     or (y >= 3 and pont) then
    raise exception 'evfolyam_szabaly' using errcode = 'P0001',
      detail = 'evfolyam=' || y || ', fajta=' || new.kind,
      hint = case when y = 1 then '1. évfolyamon osztályzat nem adható: évközben szöveges értékelés vagy piros / fekete pont, félévkor és év végén szöveges minősítés.'
                  when y = 2 and pont then 'Piros / fekete pont csak 1. évfolyamon adható.'
                  when y = 2 then '2. évfolyamon félévkor csak szöveges minősítés adható.'
                  else 'Piros / fekete pont csak 1. évfolyamon adható.' end;
  end if;
  return new;
end $$;
drop trigger if exists naplo_grades_zz_evf_trg on public.naplo_grades;
create trigger naplo_grades_zz_evf_trg before insert or update on public.naplo_grades
  for each row execute function public.naplo_grades_evf_trg();

-- ============================================================ függvényjogok (a módosított függvények jogai nem változnak)

revoke execute on function public.naplo_grades_evf_trg() from public, anon, authenticated;
revoke execute on function public.naplo_class_year(text) from public, anon;
grant execute on function public.naplo_class_year(text) to authenticated;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';

-- Ellenőrzés:
--   select public.naplo_class_year('1.A'), public.naplo_class_year('10.B'), public.naplo_class_year('Kisbocsok');  → 1, 10, 0
--   select count(*) from public.naplo_thread_students;   (0 sor, hiba nélkül)
