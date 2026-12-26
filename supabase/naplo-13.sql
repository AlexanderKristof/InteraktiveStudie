-- MiTudi – 📒 Tanári napló, 13. kör: ▶️ ÉLŐ ÓRA („Óra indítása”) – az óra tényleges kezdése és vége.
--
-- Futtatás: Supabase → SQL Editor → az egész fájl → Run. Előfeltétel: naplo.sql és naplo-2.sql (jegyek).
-- Többször is lefuttatható (idempotens). Ha ez a fájl még nincs futtatva, a felület enélkül is működik: az élő óra
-- ugyanúgy indítható (jelenlét, feljegyzés, jegy azonnal mentődik), csak az indítás időpontját a böngésző jegyzi meg
-- (más eszközön nem látszik „folyamatban”), a naptárban az óra az óraszáma szerint jelenik meg, és a jegy nem kötődik
-- az órához (csak a dátumához).
--
-- 1) naplo_lessons.started_at / ended_at (timestamptz, nem kötelező): mikor indította el a tanár az órát a
--    „▶️ Óra indítása” gombbal, és mikor fejezte be („⏹️ Óra befejezése”). Utólag módosítható („🕒 Időpont
--    módosítása”, „óra pótlása” múltbeli időponttal). A period (1–10) továbbra is kötelező: a kliens a tanár
--    csengetési rendje alapján becsüli, és ütközésnél a nap következő szabad óraszámát választja.
--    - Szabály: ended_at csak started_at mellett, és started_at ≤ ended_at ≤ started_at + 12 óra.
--    - „Folyamatban” = started_at van, ended_at nincs (a kezdőlap a tanár MAI ilyen óráját mutatja).
--    - Ha az óra dátumát a régi módon (az óraszerkesztő dátummezőjével) írják át, a kezdés / befejezés ugyanannyi
--      nappal tolódik (budapesti idő szerint), hogy a naptárban ugyanazon a napon maradjon.
--    - Írni ugyanaz írhatja, aki az órát (a meglévő RLS: a tantárgy tanára és az osztályfőnök); új jog nincs.
--
-- 2) naplo_grades.lesson_id (uuid, nem kötelező): az élő órán adott jegy / pont ehhez az órához kötődik.
--    - Csak ugyanannak az osztálynak és tantárgynak az órája lehet ('hibas_adat'); beszúráskor adható meg, utólag
--      nem írható át (csak a rendszer nullázza, ha az óra tantárgya megváltozik). Az óra törlésekor a jegy MEGMARAD
--      (lesson_id = null).
--    - Az óra dátumának változásakor a hozzá kötött (nem oszlopba tartozó) jegyek dátuma is vele mozog.
--
-- FONTOS: a naplo.sql / naplo-2.sql függvényeit ez a fájl nem írja felül; ha azokat újra lefuttatod, ezt nem kell.

begin;

-- ============================================================ 1) kezdés és befejezés az órán

alter table public.naplo_lessons add column if not exists started_at timestamptz;
alter table public.naplo_lessons add column if not exists ended_at timestamptz;
alter table public.naplo_lessons drop constraint if exists naplo_lessons_live_chk;
alter table public.naplo_lessons add constraint naplo_lessons_live_chk check (
  (ended_at is null or started_at is not null)
  and (started_at is null or started_at between timestamptz '2000-01-01' and timestamptz '2100-12-31')
  and (ended_at is null or (ended_at >= started_at and ended_at <= started_at + interval '12 hours')));
-- a tanár futó órái (kezdőlap: „🔴 Folyamatban”) és a naptár időrendje
create index if not exists naplo_lessons_running_idx on public.naplo_lessons(created_by, started_at desc)
  where started_at is not null and ended_at is null;
create index if not exists naplo_lessons_started_idx on public.naplo_lessons(class_id, started_at)
  where started_at is not null;

-- dátumváltozáskor (ha a kezdést nem írták át ugyanabban a lépésben) a kezdés / befejezés is ugyanannyi nappal tolódik
create or replace function public.naplo_lessons_time_trg() returns trigger
  language plpgsql set search_path = '' as $$
declare dd int;
begin
  if new.date is distinct from old.date and new.started_at is not null
     and new.started_at is not distinct from old.started_at then
    dd := new.date - (old.started_at at time zone 'Europe/Budapest')::date;
    if dd <> 0 then
      new.started_at := new.started_at + make_interval(days => dd);
      if new.ended_at is not null and new.ended_at is not distinct from old.ended_at then
        new.ended_at := new.ended_at + make_interval(days => dd);
      end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists naplo_lessons_time_trg on public.naplo_lessons;
create trigger naplo_lessons_time_trg before update on public.naplo_lessons
  for each row execute function public.naplo_lessons_time_trg();

grant insert (started_at, ended_at), update (started_at, ended_at) on public.naplo_lessons to authenticated;

-- ============================================================ 2) a jegy órához kötése

alter table public.naplo_grades add column if not exists lesson_id uuid;
alter table public.naplo_grades drop constraint if exists naplo_grades_lesson_fk;
alter table public.naplo_grades add constraint naplo_grades_lesson_fk
  foreign key (lesson_id) references public.naplo_lessons(id) on delete set null;
create index if not exists naplo_grades_lesson_idx on public.naplo_grades(lesson_id) where lesson_id is not null;

create or replace function public.naplo_grades_lesson_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    -- utólag csak nullázni lehet (a rendszer teszi, ha az óra tantárgya megváltozik)
    if new.lesson_id is not null then new.lesson_id := old.lesson_id; end if;
    return new;
  end if;
  if new.lesson_id is not null and not exists (
       select 1 from public.naplo_lessons l
        where l.id = new.lesson_id and l.class_id = new.class_id and l.subject_id = new.subject_id) then
    raise exception 'hibas_adat' using errcode = 'P0001';
  end if;
  if new.lesson_id is not null and new.kind <> 'evkozi' then new.lesson_id := null; end if;
  return new;
end $$;
drop trigger if exists naplo_grades_lesson_trg on public.naplo_grades;
create trigger naplo_grades_lesson_trg before insert or update on public.naplo_grades
  for each row execute function public.naplo_grades_lesson_trg();

-- az óra dátuma a hozzá kötött önálló jegyekbe is átmegy; tantárgyváltáskor a kötés megszűnik (a jegy marad)
create or replace function public.naplo_lessons_grades_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if new.subject_id is distinct from old.subject_id then
    update public.naplo_grades g set lesson_id = null where g.lesson_id = new.id;
  elsif new.date is distinct from old.date then
    update public.naplo_grades g set date = new.date where g.lesson_id = new.id and g.column_id is null;
  end if;
  return null;
end $$;
drop trigger if exists naplo_lessons_grades_trg on public.naplo_lessons;
create trigger naplo_lessons_grades_trg after update on public.naplo_lessons
  for each row execute function public.naplo_lessons_grades_trg();

grant insert (lesson_id) on public.naplo_grades to authenticated;

-- ============================================================ függvényjogok

revoke execute on function public.naplo_lessons_time_trg(), public.naplo_grades_lesson_trg(), public.naplo_lessons_grades_trg()
  from public, anon, authenticated;

commit;

-- Ellenőrzés: select started_at, ended_at from public.naplo_lessons limit 1;   (hiba nélkül)
--             select lesson_id from public.naplo_grades limit 1;
