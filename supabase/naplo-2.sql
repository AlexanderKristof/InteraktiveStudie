-- MiTudi – 📒 Tanári napló (Supabase), 3. kör: JEGYEK ÉS ÁTLAGOK.
--
-- MIT CSINÁL?
--   A naplo.sql-re épülő kiegészítés: osztályzatok (1–5, súllyal és típussal), szöveges értékelés (alsó tagozat),
--   félévi / év végi jegy, valamint „jegyoszlop” (pl. egy dolgozat az egész osztálynak) a tömeges beíráshoz.
--   - naplo_grade_columns: egy közös számonkérés (dátum, típus, súly, téma) egy osztály egy tantárgyában.
--   - naplo_grades: egy jegy. Osztály + tantárgy + diák (összetett idegen kulcsokkal: nem keveredhet osztály);
--     kind: 'evkozi' (évközi) | 'felevi' (félévi) | 'evvegi' (év végi); érték: value 1–5 VAGY text_grade
--     ('kivalo' = kiválóan megfelelt, 'jol' = jól megfelelt, 'megfelelt', 'felzarkozas' = felzárkózásra szorul);
--     category (csak évközinél): felelet, dolgozat, témazáró, házi feladat, órai munka, projekt, gyakorlati, egyéb;
--     weight (súly %): 50 / 100 / 150 / 200 / 300. Az oszlopba tartozó jegy dátuma, típusa, súlya és témája
--     MINDIG az oszlopé (a trigger másolja; az oszlop módosítása a jegyekre is átmegy).
--   - Ki írhat? Aki a tantárgy óráit is írhatja (naplo_can_write_subject): a tantárgy tanára és az osztályfőnök;
--     archivált osztályba senki. Ki olvashat? Az osztály tanárai mind; a szülő / diák csak a saját diákja jegyeit
--     (naplo_sees_student); a névtelen munkamenet és az anon szerep semmit.
--   - Módosítási napló: minden jegy és oszlop beírása / módosítása / törlése a naplo_audit táblába kerül
--     (a naplo_audit_trg triggerrel). Az osztály vagy a diák törlésekor a jegyek is törlődnek (kaszkád), és – mint a
--     2. körben – a törölt osztály / diák miatti kaszkádtörlést nem naplózza.
--   - naplo_grades_save(p jsonb): egy oszlop (vagy a félévi / év végi jegyek) mentése az egész osztálynak, EGY
--     lépésben, a hívó jogaival – minden vagy semmi (mint a naplo_lesson_save).
--
-- MIKOR FUTTASD?
--   A naplo.sql UTÁN (az kell hozzá). Többször is futtatható (idempotens). A js/naplo.js „Jegyek” és „Átlagok” füle
--   csak ezzel működik; nélküle a napló többi része változatlanul megy.
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.
--   FONTOS: ez a fájl a naplo.sql naplo_audit_trg függvényét kibővíti (a jegyeknél a dátum / súly változását is
--   naplózza). Ha később a naplo.sql-t újra lefuttatod, utána ezt is futtasd le újra.
--
-- ELŐKÉSZÍTÉS A KÉSŐBBI KÖRÖKHÖZ:
--   4. kör (üzenetek, szülői felület): a jegy sorában ott a created_by (ki adta) – a szülő a tanár nevét a
--     naplo_shares_class alapján láthatja; értesítéshez a created_at szerint lehet „új jegyek” listát készíteni.
--   5. kör (kimutatás): a jegyek egy táblából, join nélkül lekérdezhetők (osztály, tantárgy, diák, dátum, súly, típus).

begin;

-- ============================================================ táblák

create table if not exists public.naplo_grade_columns (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.naplo_classes(id) on delete cascade,
  subject_id uuid not null,
  date       date not null check (date between date '2000-01-01' and date '2100-12-31'),
  category   text not null check (category in ('felelet', 'dolgozat', 'temazaro', 'hazi', 'orai', 'projekt', 'gyakorlati', 'egyeb')),
  weight     smallint not null default 100 check (weight in (50, 100, 150, 200, 300)),
  topic      text check (char_length(topic) <= 200),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  -- a tantárgy ugyanabból az osztályból való; a tantárgy nem törölhető, amíg jegyoszlopa van (az osztály törlésekor igen)
  foreign key (subject_id, class_id) references public.naplo_subjects(id, class_id),
  unique (id, class_id, subject_id)
);
create index if not exists naplo_grade_columns_cs_idx on public.naplo_grade_columns(class_id, subject_id, date);

create table if not exists public.naplo_grades (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.naplo_classes(id) on delete cascade,
  subject_id uuid not null,
  student_id uuid not null,
  column_id  uuid,                                  -- a közös jegyoszlop (ha tömegesen írták be)
  date       date not null check (date between date '2000-01-01' and date '2100-12-31'),
  kind       text not null default 'evkozi' check (kind in ('evkozi', 'felevi', 'evvegi')),
  category   text check (category in ('felelet', 'dolgozat', 'temazaro', 'hazi', 'orai', 'projekt', 'gyakorlati', 'egyeb')),
  value      smallint check (value between 1 and 5),
  text_grade text check (text_grade in ('kivalo', 'jol', 'megfelelt', 'felzarkozas')),
  weight     smallint not null default 100 check (weight in (50, 100, 150, 200, 300)),
  topic      text check (char_length(topic) <= 200),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  foreign key (subject_id, class_id) references public.naplo_subjects(id, class_id),
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade,
  foreign key (column_id, class_id, subject_id) references public.naplo_grade_columns(id, class_id, subject_id) on delete cascade,
  unique (column_id, student_id),
  check (num_nonnulls(value, text_grade) = 1),                 -- vagy osztályzat, vagy szöveges értékelés
  check ((kind = 'evkozi') = (category is not null)),          -- típus csak évközi jegynél
  check (kind = 'evkozi' or column_id is null)                 -- félévi / év végi jegy nem oszlopban van
);
create index if not exists naplo_grades_cs_idx on public.naplo_grades(class_id, subject_id, date);
create index if not exists naplo_grades_student_idx on public.naplo_grades(student_id, date);
create index if not exists naplo_grades_column_idx on public.naplo_grades(column_id);
-- diákonként, tantárgyanként egy félévi és egy év végi jegy
create unique index if not exists naplo_grades_term_uq on public.naplo_grades(student_id, subject_id, kind) where kind <> 'evkozi';

-- ============================================================ triggerek

-- oszlop: szöveg tisztítása, ki rögzítette (nem hamisítható), az osztály és a tantárgy nem változhat; korlát
create or replace function public.naplo_grade_columns_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  new.topic := nullif(public.naplo_clean(new.topic, 200), '');
  if tg_op = 'INSERT' then
    if (select count(*) from public.naplo_grade_columns g where g.class_id = new.class_id and g.subject_id = new.subject_id) >= 300 then
      raise exception 'tul_sok_jegy' using errcode = 'P0001';
    end if;
    new.created_by := public.naplo_uid(); new.created_at := now();
  else
    new.class_id := old.class_id; new.subject_id := old.subject_id;
    new.created_by := old.created_by; new.created_at := old.created_at;
  end if;
  new.updated_by := coalesce(public.naplo_uid(), new.updated_by); new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_grade_columns_trg on public.naplo_grade_columns;
create trigger naplo_grade_columns_trg before insert or update on public.naplo_grade_columns
  for each row execute function public.naplo_grade_columns_trg();

-- az oszlop dátuma, típusa, súlya, témája a hozzá tartozó jegyekbe is átmegy
create or replace function public.naplo_grade_columns_after_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if (new.date, new.category, new.weight, new.topic) is distinct from (old.date, old.category, old.weight, old.topic) then
    update public.naplo_grades g set date = new.date, category = new.category, weight = new.weight, topic = new.topic
     where g.column_id = new.id;
  end if;
  return null;
end $$;
drop trigger if exists naplo_grade_columns_after_trg on public.naplo_grade_columns;
create trigger naplo_grade_columns_after_trg after update on public.naplo_grade_columns
  for each row execute function public.naplo_grade_columns_after_trg();

-- jegy: oszlopból jövő adatok, következetes mezők, ki adta (nem hamisítható), a „ki, kinek, miből” nem változhat
create or replace function public.naplo_grades_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare col record;
begin
  if tg_op = 'UPDATE' then
    new.class_id := old.class_id; new.subject_id := old.subject_id; new.student_id := old.student_id;
    new.column_id := old.column_id; new.kind := old.kind;
    new.created_by := old.created_by; new.created_at := old.created_at;
  else
    if (select count(*) from public.naplo_grades g where g.student_id = new.student_id and g.subject_id = new.subject_id) >= 400 then
      raise exception 'tul_sok_jegy' using errcode = 'P0001';
    end if;
    new.created_by := public.naplo_uid(); new.created_at := now();
  end if;
  if new.column_id is not null then
    select x.date, x.category, x.weight, x.topic into col from public.naplo_grade_columns x where x.id = new.column_id;
    if found then
      new.kind := 'evkozi'; new.date := col.date; new.category := col.category; new.weight := col.weight; new.topic := col.topic;
    end if;
  end if;
  if new.kind <> 'evkozi' then new.category := null; new.weight := 100; end if;
  new.topic := nullif(public.naplo_clean(new.topic, 200), '');
  new.updated_by := coalesce(public.naplo_uid(), new.updated_by); new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_grades_trg on public.naplo_grades;
create trigger naplo_grades_trg before insert or update on public.naplo_grades
  for each row execute function public.naplo_grades_trg();

-- módosítási napló – a naplo.sql függvényének bővítése (a régi táblákra ugyanúgy működik):
-- jegyoszlopnál a dátum változása is számít; oszlopba tartozó jegynél az oszlopból átvett mezők (dátum, típus, súly,
-- téma) változását nem naplózza külön (azt az oszlop sora mutatja), az önálló jegynél igen.
create or replace function public.naplo_audit_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare o jsonb; n jsonb; c uuid; st uuid; ls uuid; ign text[];
begin
  if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then n := to_jsonb(new); end if;
  ign := case when tg_table_name in ('naplo_lessons', 'naplo_grade_columns') then array['updated_at', 'updated_by']
              when tg_table_name = 'naplo_grades' then
                case when coalesce(n, o) ->> 'column_id' is not null
                     then array['updated_at', 'updated_by', 'date', 'category', 'weight', 'topic']
                     else array['updated_at', 'updated_by'] end
              else array['updated_at', 'updated_by', 'date', 'subject_id'] end;
  if tg_op = 'UPDATE' and (o - ign) = (n - ign) then return null; end if;
  if tg_op = 'INSERT' and tg_table_name = 'naplo_attendance' and n ->> 'status' = 'jelen' then return null; end if;
  c := (coalesce(n, o) ->> 'class_id')::uuid;
  st := (coalesce(n, o) ->> 'student_id')::uuid;
  ls := (case when tg_table_name = 'naplo_lessons' then coalesce(n, o) ->> 'id' else coalesce(n, o) ->> 'lesson_id' end)::uuid;
  if not exists (select 1 from public.naplo_classes x where x.id = c) then return null; end if;
  if st is not null and not exists (select 1 from public.naplo_students x where x.id = st) then return null; end if;
  insert into public.naplo_audit (class_id, student_id, lesson_id, tbl, op, old_row, new_row, actor)
    values (c, st, ls, tg_table_name, tg_op, o, n, auth.uid());
  return null;
end $$;
drop trigger if exists naplo_audit_trg on public.naplo_grade_columns;
create trigger naplo_audit_trg after insert or update or delete on public.naplo_grade_columns
  for each row execute function public.naplo_audit_trg();
drop trigger if exists naplo_audit_trg on public.naplo_grades;
create trigger naplo_audit_trg after insert or update or delete on public.naplo_grades
  for each row execute function public.naplo_audit_trg();

-- ============================================================ RLS

alter table public.naplo_grade_columns enable row level security;
alter table public.naplo_grades        enable row level security;

-- oszlop: csak az osztály tanárai látják (a szülő / diák a jegy sorában mindent megkap); írni aki a tantárgyat írhatja
drop policy if exists naplo_grade_columns_read on public.naplo_grade_columns;
create policy naplo_grade_columns_read on public.naplo_grade_columns for select to authenticated
  using (public.naplo_is_teacher(class_id));
drop policy if exists naplo_grade_columns_ins on public.naplo_grade_columns;
create policy naplo_grade_columns_ins on public.naplo_grade_columns for insert to authenticated
  with check (public.naplo_can_write_subject(subject_id));
drop policy if exists naplo_grade_columns_upd on public.naplo_grade_columns;
create policy naplo_grade_columns_upd on public.naplo_grade_columns for update to authenticated
  using (public.naplo_can_write_subject(subject_id)) with check (public.naplo_can_write_subject(subject_id));
drop policy if exists naplo_grade_columns_del on public.naplo_grade_columns;
create policy naplo_grade_columns_del on public.naplo_grade_columns for delete to authenticated
  using (public.naplo_can_write_subject(subject_id));

-- jegy: tanárok mind; szülő / diák csak a saját diákjáét; írni a tantárgy tanára és az osztályfőnök
drop policy if exists naplo_grades_read on public.naplo_grades;
create policy naplo_grades_read on public.naplo_grades for select to authenticated
  using (public.naplo_is_teacher(class_id) or public.naplo_sees_student(student_id));
drop policy if exists naplo_grades_ins on public.naplo_grades;
create policy naplo_grades_ins on public.naplo_grades for insert to authenticated
  with check (public.naplo_can_write_subject(subject_id));
drop policy if exists naplo_grades_upd on public.naplo_grades;
create policy naplo_grades_upd on public.naplo_grades for update to authenticated
  using (public.naplo_can_write_subject(subject_id)) with check (public.naplo_can_write_subject(subject_id));
drop policy if exists naplo_grades_del on public.naplo_grades;
create policy naplo_grades_del on public.naplo_grades for delete to authenticated
  using (public.naplo_can_write_subject(subject_id));

-- ============================================================ jogok: anon semmi; authenticated csak a szükséges oszlopok

revoke all on public.naplo_grade_columns, public.naplo_grades from anon, authenticated;
grant select on public.naplo_grade_columns, public.naplo_grades to authenticated;
grant insert (class_id, subject_id, date, category, weight, topic), update (date, category, weight, topic), delete
  on public.naplo_grade_columns to authenticated;
grant insert (class_id, subject_id, student_id, column_id, date, kind, category, value, text_grade, weight, topic),
      update (date, category, value, text_grade, weight, topic), delete
  on public.naplo_grades to authenticated;

-- ============================================================ szerverfüggvény (RPC)

-- jegyoszlop VAGY félévi / év végi jegyek mentése az egész osztálynak egy lépésben, a hívó jogaival – minden vagy semmi.
-- p: { class_id, subject_id, kind: 'evkozi' | 'felevi' | 'evvegi',
--      column: { id?, date, category, weight, topic }      (csak 'evkozi'-nél – kötelező)
--      date: 'ÉÉÉÉ-HH-NN'                                   (csak félévi / év végi jegynél, nem kötelező: ma)
--      grades: [{ student_id, value | text_grade }] }       – a teljes lista: aki nincs benne, annak a jegye törlődik
-- Visszaad: az oszlop azonosítója (félévi / év végi jegynél null).
create or replace function public.naplo_grades_save(p jsonb)
  returns uuid language plpgsql volatile security invoker set search_path = '' as $$
declare cid uuid := (p ->> 'class_id')::uuid; sid uuid := (p ->> 'subject_id')::uuid;
        k text := coalesce(p ->> 'kind', 'evkozi'); col jsonb := p -> 'column'; colid uuid; r jsonb; gs jsonb;
begin
  if public.naplo_uid() is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  gs := coalesce(p -> 'grades', '[]');
  if jsonb_typeof(gs) <> 'array' or jsonb_array_length(gs) > 100 or k not in ('evkozi', 'felevi', 'evvegi')
     or (k = 'evkozi') <> (jsonb_typeof(col) is not distinct from 'object') then
    raise exception 'hibas_adat' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.naplo_subjects s where s.id = sid and s.class_id = cid)
     or not public.naplo_can_write_subject(sid) then
    raise exception 'nincs_jog' using errcode = '42501';
  end if;
  if k = 'evkozi' then
    colid := nullif(col ->> 'id', '')::uuid;
    if colid is null then
      insert into public.naplo_grade_columns (class_id, subject_id, date, category, weight, topic)
        values (cid, sid, (col ->> 'date')::date, col ->> 'category', coalesce((col ->> 'weight')::smallint, 100), col ->> 'topic')
        returning id into colid;
    else
      update public.naplo_grade_columns g set date = (col ->> 'date')::date, category = col ->> 'category',
             weight = coalesce((col ->> 'weight')::smallint, 100), topic = col ->> 'topic'
       where g.id = colid and g.class_id = cid and g.subject_id = sid
         and (g.date, g.category, g.weight, coalesce(g.topic, '')) is distinct from
             ((col ->> 'date')::date, col ->> 'category', coalesce((col ->> 'weight')::smallint, 100),
              coalesce(public.naplo_clean(col ->> 'topic', 200), ''));
      if not exists (select 1 from public.naplo_grade_columns g where g.id = colid and g.class_id = cid and g.subject_id = sid) then
        raise exception 'nincs_jog' using errcode = '42501';
      end if;
    end if;
    delete from public.naplo_grades g
     where g.column_id = colid
       and not exists (select 1 from jsonb_array_elements(gs) x where (x ->> 'student_id')::uuid = g.student_id);
    for r in select * from jsonb_array_elements(gs) loop
      insert into public.naplo_grades as g (class_id, subject_id, student_id, column_id, date, kind, category, value, text_grade, weight)
        values (cid, sid, (r ->> 'student_id')::uuid, colid, (col ->> 'date')::date, 'evkozi', col ->> 'category',
                nullif(r ->> 'value', '')::smallint, nullif(r ->> 'text_grade', ''), coalesce((col ->> 'weight')::smallint, 100))
        on conflict (column_id, student_id) do update set value = excluded.value, text_grade = excluded.text_grade
          where (g.value, g.text_grade) is distinct from (excluded.value, excluded.text_grade);
    end loop;
  else
    delete from public.naplo_grades g
     where g.class_id = cid and g.subject_id = sid and g.kind = k
       and not exists (select 1 from jsonb_array_elements(gs) x where (x ->> 'student_id')::uuid = g.student_id);
    for r in select * from jsonb_array_elements(gs) loop
      insert into public.naplo_grades as g (class_id, subject_id, student_id, date, kind, value, text_grade)
        values (cid, sid, (r ->> 'student_id')::uuid, coalesce(nullif(p ->> 'date', '')::date, current_date), k,
                nullif(r ->> 'value', '')::smallint, nullif(r ->> 'text_grade', ''))
        on conflict (student_id, subject_id, kind) where kind <> 'evkozi' do update
          set value = excluded.value, text_grade = excluded.text_grade, date = excluded.date
          where (g.value, g.text_grade) is distinct from (excluded.value, excluded.text_grade);
    end loop;
  end if;
  return colid;
end $$;

-- ============================================================ függvényjogok

revoke execute on function public.naplo_grades_save(jsonb), public.naplo_grade_columns_trg(),
  public.naplo_grade_columns_after_trg(), public.naplo_grades_trg(), public.naplo_audit_trg()
  from public, anon;
revoke execute on function public.naplo_grade_columns_trg(), public.naplo_grade_columns_after_trg(),
  public.naplo_grades_trg(), public.naplo_audit_trg()
  from authenticated;
grant execute on function public.naplo_grades_save(jsonb) to authenticated;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';
