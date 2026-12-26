-- MiTudi – 📒 Tanári napló, 16. kör: ⭐ SAJÁT PONTOK (a tanár saját pontozási rendszere, pl. 🐌 csiga).
--
-- Futtatás: Supabase → SQL Editor → az egész fájl → Run. Előfeltétel: naplo.sql … naplo-15.sql.
-- Többször is lefuttatható (idempotens). Ha ez a fájl még nincs futtatva, a felület enélkül is működik: a saját pontok
-- a tanár böngészőjében (helyben) tárolódnak, és csak nála látszanak (a szülők / diákok és a többi tanár nem látja őket).
--
-- A saját pontok MEGHATÁROZÁSA (név, ikon, szín, „mit jelent nálam”, jelleg, látják-e a szülők) a tanár sablonjában van
-- (naplo_templates.data → "pts": [{ "id": "p_…", "l", "i", "c", "d", "s": "+" | "-" | "0", "v": bool, "lv": bool }]).
-- Ebben a táblában csak a KIOSZTOTT pontok vannak – a sablon stabil azonosítójával (point_key = "p_…"). Ha a tanár a pontot
-- a sablonból törli, a kiosztott pontok megmaradnak, és „(törölt pont)” felirattal látszanak.
-- A szöveges minősítés számértéke („KT = 5 …”) és a súlyok is a sablonban vannak – ehhez nem kell SQL.
--
-- naplo_points – egy sor = egy kiosztott pont
--   - id, class_id, student_id (az osztály diákja), subject_id (tantárgy; csak az osztályfőnök adhat tantárgy nélkül),
--     lesson_id (ha élő órán adták; az óra törlésekor null lesz), point_key ('p_' + 2–16 kisbetű / számjegy),
--     date (alapból ma), private (true: a szülő / diák nem látja – a sablon „látják-e a szülők” beállítása szerint),
--     created_by (a trigger tölti: naplo_uid()), created_at.
--   - Olvasni: az osztály tanárai mind; a kapcsolt szülő / diák a saját diákjáét, ha nem private.
--   - Adni: aki a tantárgyat írhatja (naplo_can_write_subject: a tantárgy tanára és az osztályfőnök); archivált osztályba
--     senki. Percenként legfeljebb 120 pont felhasználónként ('tul_sok_pont').
--   - Módosítani csak a private oszlopot lehet, csak a saját pontjaiban (a sablon láthatóság-váltásakor a kliens igazítja).
--   - Törölni (−1, visszavonás): a saját pontját; az osztályfőnök az osztály bármely pontját.
--   - A pont nem jegy: az átlagba nem számít, és nem kerül a módosítási naplóba.

begin;

create table if not exists public.naplo_points (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.naplo_classes(id) on delete cascade,
  student_id  uuid not null,
  subject_id  uuid references public.naplo_subjects(id) on delete set null,
  lesson_id   uuid references public.naplo_lessons(id) on delete set null,
  point_key   text not null check (point_key ~ '^p_[a-z0-9]{2,16}$'),
  date        date not null default current_date,
  private     boolean not null default false,
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade
);
create index if not exists naplo_points_class_date_idx on public.naplo_points(class_id, date);
create index if not exists naplo_points_student_idx on public.naplo_points(student_id, date);
create index if not exists naplo_points_lesson_idx on public.naplo_points(lesson_id);
create index if not exists naplo_points_creator_idx on public.naplo_points(created_by, created_at);

-- adhat-e pontot a belépett felhasználó: tantárgynál aki írhatja; tantárgy nélkül csak az osztályfőnök; archivált osztályba senki
create or replace function public.naplo_points_can_write(p_class uuid, p_subject uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_classes c where c.id = p_class and not c.archived)
     and case when p_subject is null then public.naplo_is_owner(p_class)
              else exists (select 1 from public.naplo_subjects s where s.id = p_subject and s.class_id = p_class)
                   and public.naplo_can_write_subject(p_subject) end
$$;

create or replace function public.naplo_points_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); l record;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if tg_op = 'UPDATE' then
    -- csak a láthatóság változhat (és a törölt óra / tantárgy hivatkozása nullázódhat – az idegen kulcs „on delete set null”-ja)
    new.id := old.id; new.class_id := old.class_id; new.student_id := old.student_id;
    new.subject_id := case when new.subject_id is null then null else old.subject_id end;
    new.lesson_id := case when new.lesson_id is null then null else old.lesson_id end;
    new.point_key := old.point_key; new.date := old.date;
    new.created_by := old.created_by; new.created_at := old.created_at;
    return new;
  end if;
  new.created_by := uid; new.created_at := now();
  new.date := coalesce(new.date, current_date);
  if new.lesson_id is not null then
    select x.class_id, x.subject_id, x.date into l from public.naplo_lessons x where x.id = new.lesson_id;
    if not found or l.class_id <> new.class_id then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
    new.subject_id := coalesce(new.subject_id, l.subject_id);
    if new.subject_id <> l.subject_id then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  end if;
  if new.date < date '2000-01-01' or new.date > current_date + 7 then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('naplo_points:' || uid::text));
  if (select count(*) from public.naplo_points p where p.created_by = uid and p.created_at > now() - interval '1 minute') >= 120 then
    raise exception 'tul_sok_pont' using errcode = 'P0001', hint = 'Túl sok pont rövid idő alatt – várj egy percet.';
  end if;
  return new;
end $$;
drop trigger if exists naplo_points_trg on public.naplo_points;
create trigger naplo_points_trg before insert or update on public.naplo_points
  for each row execute function public.naplo_points_trg();

-- ============================================================ jogok (RLS)

alter table public.naplo_points enable row level security;
revoke all on public.naplo_points from anon, public, authenticated;
grant select, delete on public.naplo_points to authenticated;
grant insert (class_id, student_id, subject_id, lesson_id, point_key, date, private), update (private) on public.naplo_points to authenticated;

drop policy if exists naplo_points_read on public.naplo_points;
create policy naplo_points_read on public.naplo_points for select to authenticated
  using (public.naplo_is_teacher(class_id) or (not private and public.naplo_sees_student(student_id)));
drop policy if exists naplo_points_ins on public.naplo_points;
create policy naplo_points_ins on public.naplo_points for insert to authenticated
  with check (created_by = public.naplo_uid() and public.naplo_points_can_write(class_id, subject_id));
drop policy if exists naplo_points_upd on public.naplo_points;
create policy naplo_points_upd on public.naplo_points for update to authenticated
  using (created_by = public.naplo_uid()) with check (created_by = public.naplo_uid());
drop policy if exists naplo_points_del on public.naplo_points;
create policy naplo_points_del on public.naplo_points for delete to authenticated
  using ((created_by = public.naplo_uid() or public.naplo_is_owner(class_id))
         and exists (select 1 from public.naplo_classes c where c.id = naplo_points.class_id and not c.archived));

-- ============================================================ függvényjogok

revoke execute on function public.naplo_points_trg() from public, anon, authenticated;
revoke execute on function public.naplo_points_can_write(uuid, uuid) from public, anon;
grant execute on function public.naplo_points_can_write(uuid, uuid) to authenticated;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';

-- Ellenőrzés:
--   select count(*) from public.naplo_points;   (0 sor, hiba nélkül)
