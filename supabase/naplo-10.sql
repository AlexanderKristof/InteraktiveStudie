-- MiTudi – 📒 Tanári napló, 10. kör: 👥 tantárgyi csoportok és korhű (Nkt. 54. §) értékelés.
--
-- Futtatás: Supabase → SQL Editor → az egész fájl → Run. Előfeltétel: naplo.sql és naplo-2.sql (jegyek).
-- Többször is lefuttatható (idempotens).
--
-- 1) 👥 Tantárgyi csoportok (naplo_subject_students): nem minden diák jár minden órára (pl. csoportbontás, fakultáció).
--    Szabály: ha egy tantárgyhoz NINCS sor ebben a táblában, az egész osztály jár rá (a régi viselkedés); ha van, csak a
--    felsorolt diákok. Egy tantárgynál legfeljebb 80 diák. Méret: soronként kb. 100 bájt, egy osztály egésze pár KB.
--    Ki láthatja: az osztály tanárai. Ki módosíthatja: az osztályfőnök és a tantárgy tanára; archivált osztályban senki.
--    Egy diák vagy tantárgy törlésekor a sorai is törlődnek.
--
-- 2) 🔴 Piros pont / ⚫ fekete pont (alsó tagozat, főleg 1. évfolyam): a naplo_grades.text_grade két új értéke
--    ('piros_pont', 'fekete_pont') – CSAK évközi (kind = 'evkozi') jegynél. Az átlagba nem számít bele (ahogy a szöveges
--    minősítés sem). A szöveges minősítés kulcsai (kivalo, jol, megfelelt, felzarkozas) nem változnak; a felületen most
--    a hivatalos szöveg látszik: kiválóan / jól / megfelelően teljesített, felzárkóztatásra szorul.
--    A naplo_grades_save függvényt nem kell módosítani (a text_grade értékét változatlanul adja tovább, a szabályt a
--    tábla ellenőrzése érvényesíti).

begin;

-- ============================================================ 👥 tantárgyi csoportok

create table if not exists public.naplo_subject_students (
  class_id    uuid not null references public.naplo_classes(id) on delete cascade,
  subject_id  uuid not null,
  student_id  uuid not null,
  created_at  timestamptz not null default now(),
  created_by  uuid references auth.users(id) on delete set null,
  primary key (subject_id, student_id),
  foreign key (subject_id, class_id) references public.naplo_subjects(id, class_id) on delete cascade,
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade
);
create index if not exists naplo_subject_students_class_idx on public.naplo_subject_students(class_id);
create index if not exists naplo_subject_students_student_idx on public.naplo_subject_students(student_id);

-- ki vette fel (nem hamisítható), mikor; legfeljebb 80 diák tantárgyanként
create or replace function public.naplo_subject_students_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.naplo_subject_students x where x.subject_id = new.subject_id) >= 80 then
    raise exception 'tul_sok_csoporttag' using errcode = 'P0001';
  end if;
  new.created_by := public.naplo_uid(); new.created_at := now();
  return new;
end $$;
drop trigger if exists naplo_subject_students_trg on public.naplo_subject_students;
create trigger naplo_subject_students_trg before insert on public.naplo_subject_students
  for each row execute function public.naplo_subject_students_trg();

alter table public.naplo_subject_students enable row level security;
revoke all on public.naplo_subject_students from anon, public;
revoke all on public.naplo_subject_students from authenticated;
grant select, delete on public.naplo_subject_students to authenticated;
grant insert (class_id, subject_id, student_id) on public.naplo_subject_students to authenticated;

drop policy if exists naplo_subject_students_read on public.naplo_subject_students;
create policy naplo_subject_students_read on public.naplo_subject_students for select to authenticated
  using (public.naplo_is_teacher(class_id));
-- naplo_can_write_subject: az osztályfőnök vagy a tantárgy tanára, és az osztály nem archivált
drop policy if exists naplo_subject_students_ins on public.naplo_subject_students;
create policy naplo_subject_students_ins on public.naplo_subject_students for insert to authenticated
  with check (public.naplo_can_write_subject(subject_id));
drop policy if exists naplo_subject_students_del on public.naplo_subject_students;
create policy naplo_subject_students_del on public.naplo_subject_students for delete to authenticated
  using (public.naplo_can_write_subject(subject_id));

revoke execute on function public.naplo_subject_students_trg() from public, anon, authenticated;

-- ============================================================ 🔴 piros pont / ⚫ fekete pont

-- a naplo-2.sql oszlopszintű ellenőrzésének (automatikus neve: naplo_grades_text_grade_check) bővítése
alter table public.naplo_grades drop constraint if exists naplo_grades_text_grade_check;
alter table public.naplo_grades add constraint naplo_grades_text_grade_check
  check (text_grade in ('kivalo', 'jol', 'megfelelt', 'felzarkozas', 'piros_pont', 'fekete_pont'));
-- pont csak évközi jegy lehet (félévi / év végi jegy: osztályzat vagy szöveges minősítés)
alter table public.naplo_grades drop constraint if exists naplo_grades_pont_evkozi_chk;
alter table public.naplo_grades add constraint naplo_grades_pont_evkozi_chk
  check (kind = 'evkozi' or text_grade is null or text_grade not in ('piros_pont', 'fekete_pont'));

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';

-- Ellenőrzés: select count(*) from public.naplo_subject_students;   (0 sor, hiba nélkül)
