-- MiTudi – 📒 Tanári napló (Supabase), 4. kör: ÜZENETEK és SZÜLŐI IGAZOLÁS.
--
-- MIT CSINÁL?
--   A naplo.sql-re és a naplo-2.sql-re épülő kiegészítés.
--   - Üzenetek: beszélgetések (naplo_threads) és üzenetek (naplo_messages), olvasottság (naplo_thread_reads).
--     Háromféle beszélgetés:
--       'diak'    – egy tanár ↔ egy diák szülei (a diákhoz kötve). Indíthatja a tanár vagy a szülő (a szülő az osztály
--                   bármelyik tanárának írhat). A diák CSAK akkor látja, ha a tanár így küldte („a diák is lássa”);
--                   a szülő által indított beszélgetést a diák soha nem látja.
--       'osztaly' – körüzenet / hirdetmény: egy tanár → az osztály összes (aktív) diákjának szülei (kérésre a diákok is).
--                   A szülő a körüzenetre – ha a tanár engedi („a szülők válaszolhatnak”) – NEM a közös szálba válaszol
--                   (azt a többi szülő is látná), hanem egy új, csak a tanárral közös beszélgetést nyit (reply_to).
--                   Az osztály tanárai mind látják (olvasottsági kimutatással: hány szülő olvasta a legutóbbi üzenetet).
--       'tanari'  – két tanár (pl. osztályfőnök ↔ szaktanár) ugyanabban az osztályban.
--     Más beszélgetését senki nem látja: a 'diak' szálat csak a benne részt vevő tanár (és nem az osztály többi tanára),
--     illetve a diák szülei látják. Aki már nem tanára az osztálynak, az a szálait sem látja.
--     Korlátok: tárgy legfeljebb 120, üzenet legfeljebb 2000 karakter; felhasználónként óránként legfeljebb 30 üzenet,
--     tanáronként naponta legfeljebb 20 körüzenet; a saját üzenet 10 percig módosítható („szerkesztve” jelöléssel),
--     24 óráig visszavonható (a szövege törlődik, „visszavonva” jelölés marad); archivált osztályba nem lehet írni.
--     Az üzenetek szövege NEM kerül a módosítási naplóba (naplo_audit), mert azt az osztály minden tanára látja –
--     a magánlevelezés így nem szivárog ki; a szerkesztést / visszavonást az üzenet saját jelölése mutatja.
--   - Szülői igazolás (naplo_excuses): a szülő a gyereke hiányzásaira / késéseire igazolást küld – kiválasztott
--     jelenléti sorokra VAGY egy dátumtartományra (legfeljebb 32 nap, legfeljebb 30 nappal előre) –, ok-kategóriával
--     (betegség, családi ok, orvosi vizsgálat, egyéb) és rövid szöveggel. Állapot: beküldve → elfogadva / elutasítva
--     (tanári indoklással), illetve a szülő visszavonhatja, amíg nincs elbírálva.
--     Elbírálni CSAK az osztályfőnök tudja (naplo_excuse_decide, egy lépésben): elfogadáskor az érintett hiányzások és
--     késések igazolása 'igazolt' lesz (a jelenlét módosítási naplójában ott a nyoma, ki tette). Dátumtartományos
--     igazolás esetén a később rögzített, a tartományba eső hiányzás is magától 'igazolt' lesz.
--     Keret: naplo_classes.excuse_days (alapértelmezés 3 tanítási nap / tanév; 0–30, a Beállításokban állítható).
--     A keret túllépését a felület JELZI, de nem tiltja (a szülői igazolás keretét az iskola házirendje határozza meg).
--     Az igazolás „napjai” (days): kiválasztott óráknál a különböző dátumok száma, tartománynál a hétköznapok száma.
--     Ki látja? Az osztályfőnök és a diák szülei. A szaktanár és a diák nem (ők a hiányzás igazolt állapotát látják).
--     A módosítási naplóba az igazolás állapotváltozása kerül (az ok és a szöveg NÉLKÜL, mert azt minden tanár látja).
--   - A naplo_shares_class bővül: a tanár látja az osztálya szüleinek / diákfiókjainak a nevét (üzenetek, olvasottság),
--     és ugyanannak a diáknak a két szülője is látja egymás nevét.
--   - Minden írás szerverfüggvényen (RPC) át történik; a táblákra a belépett felhasználó csak olvasási jogot kap,
--     a névtelen munkamenet és az anon szerep semmit. Az osztály / diák törlésekor minden kapcsolódó beszélgetés,
--     üzenet, olvasottság és igazolás is törlődik (kaszkád).
--
-- MIKOR FUTTASD?
--   A naplo.sql és a naplo-2.sql UTÁN. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.
--   FONTOS – futtatási sorrend: ez a fájl a naplo.sql naplo_shares_class függvényét bővíti. Ha később a naplo.sql-t
--   újra lefuttatod, utána a naplo-2.sql-t, majd EZT is futtasd le újra (sorrend: naplo.sql → naplo-2.sql → naplo-3.sql).
--
-- ELŐKÉSZÍTÉS AZ 5. KÖRHÖZ (naptár, kimutatások, e-mail-értesítés):
--   - Értesítőlevélhez: a naplo_messages / naplo_excuses új soraira adatbázis-webhook (Database Webhooks) → Edge Function,
--     amely a címzetteket a naplo_thread_sees logikája szerint (szolgáltatói kulccsal, a szerveren) gyűjti ki, és
--     összevont (pl. óránkénti) levelet küld. A naplo_thread_reads.read_at alapján a már elolvasottról nem kell levél.
--   - Kimutatás: a naplo_excuses (date_from, date_to, days, status, reason) egy táblából lekérdezhető.

begin;

-- ============================================================ osztály-beállítás: szülői igazolás keret

alter table public.naplo_classes add column if not exists excuse_days smallint not null default 3;
do $$ begin
  alter table public.naplo_classes add constraint naplo_classes_excuse_days_chk check (excuse_days between 0 and 30);
exception when duplicate_object then null; end $$;

-- ============================================================ táblák

create table if not exists public.naplo_threads (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.naplo_classes(id) on delete cascade,
  kind       text not null check (kind in ('diak', 'osztaly', 'tanari')),
  student_id uuid,                                                   -- csak 'diak'
  teacher_id uuid references auth.users(id) on delete set null,      -- a részt vevő / küldő tanár
  peer_id    uuid references auth.users(id) on delete set null,      -- csak 'tanari': a másik tanár
  subject    text not null check (char_length(subject) between 1 and 120),
  to_student boolean not null default false,                         -- a diák(ok) is látják
  replies    boolean not null default true,                          -- 'osztaly': a szülők válaszolhatnak
  reply_to   uuid references public.naplo_threads(id) on delete set null,  -- szülői válasz egy körüzenetre
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  last_at    timestamptz not null default now(),
  last_by    uuid,
  msg_count  int not null default 0,
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade,
  unique (id, class_id),
  check ((kind = 'diak') = (student_id is not null)),
  check (kind = 'tanari' or peer_id is null)
);
create index if not exists naplo_threads_class_idx on public.naplo_threads(class_id, last_at desc);
create index if not exists naplo_threads_student_idx on public.naplo_threads(student_id);
create index if not exists naplo_threads_teacher_idx on public.naplo_threads(teacher_id);
create index if not exists naplo_threads_peer_idx on public.naplo_threads(peer_id);

create table if not exists public.naplo_messages (
  id         uuid primary key default gen_random_uuid(),
  thread_id  uuid not null,
  class_id   uuid not null,
  author_id  uuid references auth.users(id) on delete set null,
  body       text not null default '' check (char_length(body) <= 2000),
  created_at timestamptz not null default now(),
  edited_at  timestamptz,
  retracted  boolean not null default false,
  foreign key (thread_id, class_id) references public.naplo_threads(id, class_id) on delete cascade
);
create index if not exists naplo_messages_thread_idx on public.naplo_messages(thread_id, created_at);
create index if not exists naplo_messages_author_idx on public.naplo_messages(author_id, created_at);

create table if not exists public.naplo_thread_reads (
  thread_id uuid not null references public.naplo_threads(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  read_at   timestamptz not null default now(),
  primary key (thread_id, user_id)
);
create index if not exists naplo_thread_reads_user_idx on public.naplo_thread_reads(user_id);

create table if not exists public.naplo_excuses (
  id            uuid primary key default gen_random_uuid(),
  class_id      uuid not null references public.naplo_classes(id) on delete cascade,
  student_id    uuid not null,
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now(),
  date_from     date not null,
  date_to       date not null,
  lesson_ids    uuid[],                                             -- kiválasztott órák (null: a teljes tartomány)
  reason        text not null check (reason in ('betegseg', 'csaladi', 'orvosi', 'egyeb')),
  note          text not null default '' check (char_length(note) <= 500),
  days          smallint not null default 0 check (days between 0 and 60),
  status        text not null default 'bekuldve' check (status in ('bekuldve', 'elfogadva', 'elutasitva', 'visszavonva')),
  decided_by    uuid references auth.users(id) on delete set null,
  decided_at    timestamptz,
  decision_note text check (char_length(decision_note) <= 300),
  updated_at    timestamptz not null default now(),
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade,
  check (date_to >= date_from and date_to - date_from <= 31),
  check (date_from >= date '2000-01-01' and date_to <= date '2100-12-31'),
  check (lesson_ids is null or cardinality(lesson_ids) between 1 and 60)
);
create index if not exists naplo_excuses_class_idx on public.naplo_excuses(class_id, status, created_at desc);
create index if not exists naplo_excuses_student_idx on public.naplo_excuses(student_id, date_from);
create index if not exists naplo_excuses_creator_idx on public.naplo_excuses(created_by, created_at);

-- ============================================================ jogosultsági segédek

-- láthatja-e a másik felhasználó nevét – a naplo.sql függvényének bővítése:
-- tanártárs; a szülő / diák az osztálya tanárait; ÚJ: a tanár az osztálya szüleit / diákfiókjait, és ugyanannak a
-- diáknak a szülei (diákfiókja) egymást
create or replace function public.naplo_shares_class(p_user uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_teachers a join public.naplo_teachers b on b.class_id = a.class_id
                  where a.user_id = public.naplo_uid() and b.user_id = p_user)
      or exists (select 1 from public.naplo_links k join public.naplo_teachers b on b.class_id = k.class_id
                  where k.user_id = public.naplo_uid() and b.user_id = p_user)
      or exists (select 1 from public.naplo_teachers a join public.naplo_links k on k.class_id = a.class_id
                  where a.user_id = public.naplo_uid() and k.user_id = p_user)
      or exists (select 1 from public.naplo_links a join public.naplo_links b on b.student_id = a.student_id
                  where a.user_id = public.naplo_uid() and b.user_id = p_user)
$$;

-- szülője-e (nem diákfiókja) a diáknak
create or replace function public.naplo_is_parent_of(p_student uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_links k where k.student_id = p_student and k.user_id = public.naplo_uid() and k.kind = 'szulo')
$$;

-- láthatja-e a beszélgetést (és az üzeneteit)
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
       or (t.kind = 'tanari' and public.naplo_uid() in (t.teacher_id, t.peer_id) and public.naplo_is_teacher(t.class_id))))
$$;

-- írhat-e a beszélgetésbe (archivált osztályba senki; a diák soha; körüzenetbe csak a küldő tanár)
create or replace function public.naplo_thread_can_post(p_thread uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.naplo_threads t join public.naplo_classes c on c.id = t.class_id
     where t.id = p_thread and not c.archived and public.naplo_uid() is not null and (
       (t.kind = 'diak' and ((t.teacher_id = public.naplo_uid() and public.naplo_is_teacher(t.class_id))
                             or public.naplo_is_parent_of(t.student_id)))
       or (t.kind = 'osztaly' and t.teacher_id = public.naplo_uid() and public.naplo_is_teacher(t.class_id))
       or (t.kind = 'tanari' and public.naplo_uid() in (t.teacher_id, t.peer_id) and public.naplo_is_teacher(t.class_id))))
$$;

-- látja-e a beszélgetést tanárként (olvasottsági kimutatás)
create or replace function public.naplo_thread_staff(p_thread uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select public.naplo_thread_sees(p_thread)
     and exists (select 1 from public.naplo_threads t where t.id = p_thread and public.naplo_is_teacher(t.class_id))
$$;

-- sebességkorlát: óránként legfeljebb 30 üzenet felhasználónként
create or replace function public.naplo_msg_rate() returns void
  language plpgsql volatile security definer set search_path = '' as $$
begin
  if (select count(*) from public.naplo_messages m where m.author_id = public.naplo_uid() and m.created_at > now() - interval '1 hour') >= 30 then
    raise exception 'tul_sok_uzenet' using errcode = 'P0001', hint = 'Óránként legfeljebb 30 üzenet küldhető.';
  end if;
end $$;

-- ============================================================ triggerek

-- igazolás: módosítási napló az állapotváltozásról (az ok és a szöveg nélkül – a naplót minden tanár látja)
create or replace function public.naplo_excuses_audit_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare o jsonb; n jsonb; r record; strip text[] := array['note', 'reason', 'decision_note', 'updated_at'];
begin
  r := coalesce(new, old);
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then return null; end if;
  if not exists (select 1 from public.naplo_classes x where x.id = r.class_id) then return null; end if;
  if not exists (select 1 from public.naplo_students x where x.id = r.student_id) then return null; end if;
  if tg_op <> 'INSERT' then o := to_jsonb(old) - strip; end if;
  if tg_op <> 'DELETE' then n := to_jsonb(new) - strip; end if;
  insert into public.naplo_audit (class_id, student_id, lesson_id, tbl, op, old_row, new_row, actor)
    values (r.class_id, r.student_id, null, tg_table_name, tg_op, o, n, auth.uid());
  return null;
end $$;
drop trigger if exists naplo_excuses_audit_trg on public.naplo_excuses;
create trigger naplo_excuses_audit_trg after insert or update or delete on public.naplo_excuses
  for each row execute function public.naplo_excuses_audit_trg();

-- jelenlét: ha a később rögzített hiányzás / késés egy már elfogadott, dátumtartományos szülői igazolásba esik,
-- magától 'igazolt' lesz. (A név miatt a naplo_attendance_trg UTÁN fut, amely a dátumot és az alapértéket tölti.)
create or replace function public.naplo_attendance_xcuse_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if new.status <> 'jelen' and new.justification = 'varakozik' and new.date is not null
     and (tg_op = 'INSERT' or old.status = 'jelen' or old.date is distinct from new.date)
     and exists (select 1 from public.naplo_excuses e
                  where e.student_id = new.student_id and e.status = 'elfogadva' and e.lesson_ids is null
                    and new.date between e.date_from and e.date_to) then
    new.justification := 'igazolt';
  end if;
  return new;
end $$;
drop trigger if exists naplo_attendance_xcuse_trg on public.naplo_attendance;
create trigger naplo_attendance_xcuse_trg before insert or update on public.naplo_attendance
  for each row execute function public.naplo_attendance_xcuse_trg();

-- ============================================================ RLS

alter table public.naplo_threads      enable row level security;
alter table public.naplo_messages     enable row level security;
alter table public.naplo_thread_reads enable row level security;
alter table public.naplo_excuses      enable row level security;

drop policy if exists naplo_threads_read on public.naplo_threads;
create policy naplo_threads_read on public.naplo_threads for select to authenticated
  using (public.naplo_thread_sees(id));
drop policy if exists naplo_messages_read on public.naplo_messages;
create policy naplo_messages_read on public.naplo_messages for select to authenticated
  using (public.naplo_thread_sees(thread_id));
-- olvasottság: a saját; a beszélgetést látó tanár a többiekét is (pl. hány szülő olvasta a körüzenetet)
drop policy if exists naplo_thread_reads_read on public.naplo_thread_reads;
create policy naplo_thread_reads_read on public.naplo_thread_reads for select to authenticated
  using (user_id = (select public.naplo_uid()) or public.naplo_thread_staff(thread_id));
-- igazolás: az osztályfőnök és a diák szülei
drop policy if exists naplo_excuses_read on public.naplo_excuses;
create policy naplo_excuses_read on public.naplo_excuses for select to authenticated
  using (public.naplo_is_owner(class_id) or public.naplo_is_parent_of(student_id));

-- ============================================================ jogok: anon semmi; authenticated csak olvas (írás: RPC)

revoke all on public.naplo_threads, public.naplo_messages, public.naplo_thread_reads, public.naplo_excuses
  from anon, authenticated;
grant select on public.naplo_threads, public.naplo_messages, public.naplo_thread_reads, public.naplo_excuses to authenticated;
-- a keretet az osztályfőnök állítja (az osztály módosítási szabálya szerint)
grant update (excuse_days) on public.naplo_classes to authenticated;

-- ============================================================ szerverfüggvények (RPC)

-- új beszélgetés az első üzenettel, egy lépésben.
-- p: { class_id, kind: 'diak'|'osztaly'|'tanari', student_id (diak), peer_id (tanari: a kolléga; diak + szülő: a tanár),
--      reply_to (szülői válasz körüzenetre), subject, body, to_student, replies }
create or replace function public.naplo_thread_create(p jsonb)
  returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); cid uuid; k text := p ->> 'kind'; sid uuid; peer uuid; rt uuid;
        subj text; body text; tch uuid; tos boolean := coalesce((p ->> 'to_student')::boolean, false);
        rep boolean := coalesce((p ->> 'replies')::boolean, true); tid uuid; r record;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  cid := nullif(p ->> 'class_id', '')::uuid; sid := nullif(p ->> 'student_id', '')::uuid;
  peer := nullif(p ->> 'peer_id', '')::uuid; rt := nullif(p ->> 'reply_to', '')::uuid;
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
        select * into r from public.naplo_threads t where t.id = rt and t.class_id = cid and t.kind = 'osztaly';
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
    peer := null;
    if tch = uid then rt := null; end if;
  elsif k = 'osztaly' then
    if not public.naplo_is_teacher(cid) then raise exception 'nincs_jog' using errcode = '42501'; end if;
    if (select count(*) from public.naplo_threads t where t.created_by = uid and t.kind = 'osztaly'
          and t.created_at > now() - interval '1 day') >= 20 then
      raise exception 'tul_sok_uzenet' using errcode = 'P0001';
    end if;
    tch := uid; sid := null; peer := null; rt := null;
  elsif k = 'tanari' then
    if not public.naplo_is_teacher(cid) then raise exception 'nincs_jog' using errcode = '42501'; end if;
    if peer is null or peer = uid or not public.naplo_teacher_of(cid, peer) then
      raise exception 'nincs_tanar' using errcode = 'P0001';
    end if;
    tch := uid; sid := null; tos := false; rt := null;
  else
    raise exception 'hibas_adat' using errcode = 'P0001';
  end if;
  insert into public.naplo_threads (class_id, kind, student_id, teacher_id, peer_id, subject, to_student, replies, reply_to,
                                    created_by, created_at, last_at, last_by, msg_count)
    values (cid, k, sid, tch, peer, subj, tos, case when k = 'osztaly' then rep else true end, rt, uid, now(), now(), uid, 1)
    returning id into tid;
  insert into public.naplo_messages (thread_id, class_id, author_id, body) values (tid, cid, uid, body);
  insert into public.naplo_thread_reads (thread_id, user_id, read_at) values (tid, uid, now())
    on conflict (thread_id, user_id) do update set read_at = excluded.read_at;
  return tid;
end $$;

-- üzenet küldése egy meglévő beszélgetésbe
create or replace function public.naplo_message_send(p_thread uuid, p_body text)
  returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); b text; cid uuid; mid uuid;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if char_length(coalesce(p_body, '')) > 2000 then raise exception 'tul_hosszu' using errcode = 'P0001'; end if;
  b := public.naplo_clean_body(p_body, 2000);
  if b = '' then raise exception 'ures_uzenet' using errcode = 'P0001'; end if;
  select t.class_id into cid from public.naplo_threads t where t.id = p_thread;
  if not public.naplo_thread_can_post(p_thread) then
    if public.naplo_thread_sees(p_thread) and exists (select 1 from public.naplo_classes c where c.id = cid and c.archived) then
      raise exception 'archivalt' using errcode = 'P0001';
    end if;
    raise exception 'nincs_jog' using errcode = '42501';
  end if;
  perform public.naplo_msg_rate();
  insert into public.naplo_messages (thread_id, class_id, author_id, body) values (p_thread, cid, uid, b) returning id into mid;
  update public.naplo_threads t set last_at = now(), last_by = uid, msg_count = t.msg_count + 1 where t.id = p_thread;
  insert into public.naplo_thread_reads (thread_id, user_id, read_at) values (p_thread, uid, now())
    on conflict (thread_id, user_id) do update set read_at = excluded.read_at;
  return mid;
end $$;

-- saját üzenet módosítása (az elküldés után 10 percig)
create or replace function public.naplo_message_edit(p_id uuid, p_body text)
  returns void language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); m record; b text;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  select * into m from public.naplo_messages x where x.id = p_id for update;
  if not found or m.author_id is distinct from uid or not public.naplo_thread_can_post(m.thread_id) then
    raise exception 'nincs_jog' using errcode = '42501';
  end if;
  if m.retracted then raise exception 'visszavonva' using errcode = 'P0001'; end if;
  if m.created_at < now() - interval '10 minutes' then raise exception 'lejart_szerkesztes' using errcode = 'P0001'; end if;
  if char_length(coalesce(p_body, '')) > 2000 then raise exception 'tul_hosszu' using errcode = 'P0001'; end if;
  b := public.naplo_clean_body(p_body, 2000);
  if b = '' then raise exception 'ures_uzenet' using errcode = 'P0001'; end if;
  if b is distinct from m.body then
    update public.naplo_messages x set body = b, edited_at = now() where x.id = p_id;
  end if;
end $$;

-- saját üzenet visszavonása (24 óráig): a szöveg törlődik, „visszavonva” jelölés marad
create or replace function public.naplo_message_retract(p_id uuid)
  returns void language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); m record;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  select * into m from public.naplo_messages x where x.id = p_id for update;
  if not found or m.author_id is distinct from uid or not public.naplo_thread_can_post(m.thread_id) then
    raise exception 'nincs_jog' using errcode = '42501';
  end if;
  if m.retracted then return; end if;
  if m.created_at < now() - interval '24 hours' then raise exception 'lejart_visszavonas' using errcode = 'P0001'; end if;
  update public.naplo_messages x set body = '', retracted = true, edited_at = now() where x.id = p_id;
end $$;

-- olvasottnak jelölés (a beszélgetés megnyitásakor)
create or replace function public.naplo_thread_mark_read(p_thread uuid)
  returns void language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid();
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if not public.naplo_thread_sees(p_thread) then raise exception 'nincs_jog' using errcode = '42501'; end if;
  insert into public.naplo_thread_reads (thread_id, user_id, read_at) values (p_thread, uid, now())
    on conflict (thread_id, user_id) do update set read_at = excluded.read_at;
end $$;

-- olvasatlan üzenetek beszélgetésenként (a hívó jogaival: csak a látható beszélgetések).
-- A tanár a kollégái körüzeneteit nem kapja „olvasatlan”-ként (azok nem neki szólnak).
create or replace function public.naplo_unread()
  returns table (thread_id uuid, class_id uuid, student_id uuid, kind text, unread int)
  language sql stable security invoker set search_path = '' as $$
  select t.id, t.class_id, t.student_id, t.kind, count(m.id)::int
    from public.naplo_threads t
    join public.naplo_messages m on m.thread_id = t.id
    left join public.naplo_thread_reads r on r.thread_id = t.id and r.user_id = public.naplo_uid()
   where m.author_id is distinct from public.naplo_uid() and not m.retracted
     and m.created_at > coalesce(r.read_at, '-infinity'::timestamptz)
     and not (t.kind = 'osztaly' and public.naplo_is_teacher(t.class_id))
   group by t.id, t.class_id, t.student_id, t.kind
$$;

-- az osztály tanárai névvel és tantárgyakkal (a szülő ebből választ címzettet; a szülő a naplo_teachers táblát nem látja)
create or replace function public.naplo_class_contacts(p_class uuid)
  returns table (user_id uuid, display_name text, role text, subjects text)
  language plpgsql stable security definer set search_path = '' as $$
begin
  if public.naplo_uid() is null or not (public.naplo_is_teacher(p_class) or public.naplo_linked_class(p_class)) then
    raise exception 'nincs_jog' using errcode = '42501';
  end if;
  return query
    select t.user_id, coalesce(p.display_name, ''), t.role,
           coalesce((select string_agg(s.name, ', ' order by s.name) from public.naplo_subjects s
                      where s.class_id = p_class and s.teacher_id = t.user_id), '')
      from public.naplo_teachers t left join public.naplo_profiles p on p.user_id = t.user_id
     where t.class_id = p_class
     order by (t.role = 'of') desc, p.display_name;
end $$;

-- szülői igazolás beküldése.
-- p: { student_id, reason, note, lesson_ids: [..] }  VAGY  { student_id, reason, note, date_from, date_to }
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
    if df is null or dt is null or dt < df or dt - df > 31 or dt > current_date + 30 or df < date '2000-01-01' then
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

-- elbírálás (csak az osztályfőnök): elfogadáskor az érintett hiányzások / késések 'igazolt'-ak lesznek – egy lépésben.
-- Elutasításhoz indoklás kell. Visszaadja, hány jelenléti sor lett igazolt.
create or replace function public.naplo_excuse_decide(p_id uuid, p_accept boolean, p_note text default null)
  returns int language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); e record; nt text; n int := 0;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  select * into e from public.naplo_excuses x where x.id = p_id for update;
  if not found or not public.naplo_is_owner(e.class_id) then raise exception 'nincs_jog' using errcode = '42501'; end if;
  if exists (select 1 from public.naplo_classes c where c.id = e.class_id and c.archived) then
    raise exception 'archivalt' using errcode = 'P0001';
  end if;
  if e.status <> 'bekuldve' then raise exception 'mar_elbiralt' using errcode = 'P0001'; end if;
  if char_length(coalesce(p_note, '')) > 300 then raise exception 'tul_hosszu' using errcode = 'P0001'; end if;
  nt := nullif(public.naplo_clean_body(p_note, 300), '');
  if p_accept is null then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  if not p_accept and nt is null then raise exception 'indoklas_kell' using errcode = 'P0001'; end if;
  update public.naplo_excuses x set status = case when p_accept then 'elfogadva' else 'elutasitva' end,
         decided_by = uid, decided_at = now(), decision_note = nt, updated_at = now()
   where x.id = p_id;
  if p_accept then
    update public.naplo_attendance a set justification = 'igazolt'
     where a.student_id = e.student_id and a.class_id = e.class_id and a.status <> 'jelen'
       and a.justification is distinct from 'igazolt'
       and (case when e.lesson_ids is not null then a.lesson_id = any(e.lesson_ids)
                 else a.date between e.date_from and e.date_to end);
    get diagnostics n = row_count;
  end if;
  return n;
end $$;

-- a szülő visszavonja a még el nem bírált igazolást
create or replace function public.naplo_excuse_withdraw(p_id uuid)
  returns void language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); e record;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  select * into e from public.naplo_excuses x where x.id = p_id for update;
  if not found or not public.naplo_is_parent_of(e.student_id) then raise exception 'nincs_jog' using errcode = '42501'; end if;
  if e.status <> 'bekuldve' then raise exception 'mar_elbiralt' using errcode = 'P0001'; end if;
  update public.naplo_excuses x set status = 'visszavonva', updated_at = now() where x.id = p_id;
end $$;

-- ============================================================ függvényjogok

revoke execute on function public.naplo_shares_class(uuid), public.naplo_is_parent_of(uuid), public.naplo_thread_sees(uuid),
  public.naplo_thread_can_post(uuid), public.naplo_thread_staff(uuid), public.naplo_msg_rate(),
  public.naplo_excuses_audit_trg(), public.naplo_attendance_xcuse_trg(),
  public.naplo_thread_create(jsonb), public.naplo_message_send(uuid, text), public.naplo_message_edit(uuid, text),
  public.naplo_message_retract(uuid), public.naplo_thread_mark_read(uuid), public.naplo_unread(),
  public.naplo_class_contacts(uuid), public.naplo_excuse_submit(jsonb), public.naplo_excuse_decide(uuid, boolean, text),
  public.naplo_excuse_withdraw(uuid)
  from public, anon;
revoke execute on function public.naplo_msg_rate(), public.naplo_excuses_audit_trg(), public.naplo_attendance_xcuse_trg()
  from authenticated;
grant execute on function public.naplo_shares_class(uuid), public.naplo_is_parent_of(uuid), public.naplo_thread_sees(uuid),
  public.naplo_thread_can_post(uuid), public.naplo_thread_staff(uuid),
  public.naplo_thread_create(jsonb), public.naplo_message_send(uuid, text), public.naplo_message_edit(uuid, text),
  public.naplo_message_retract(uuid), public.naplo_thread_mark_read(uuid), public.naplo_unread(),
  public.naplo_class_contacts(uuid), public.naplo_excuse_submit(jsonb), public.naplo_excuse_decide(uuid, boolean, text),
  public.naplo_excuse_withdraw(uuid)
  to authenticated;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';
