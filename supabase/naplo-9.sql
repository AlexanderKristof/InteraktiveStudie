-- MiTudi – 📒 Tanári napló, 9. kör: 📝 Szöveges értékelések (felmondással vagy kézzel, Excel-export).
--
-- Futtatás: Supabase → SQL Editor → az egész fájl → Run. Előfeltétel: naplo.sql és naplo-2.sql (jegyek).
-- Többször is lefuttatható (idempotens).
--
-- Mit tárol: diákonként, tanévenként és időszakonként (félév / év vége / egyéb) egy szöveges értékelést,
-- tantárgyhoz kötve vagy általánosan (osztályfőnöki értékelés). Szöveg legfeljebb 4000 karakter, plusz egy rövid
-- „szint” mező (pl. „Level 1 → Level 3”). Méret: egy értékelés kb. 0,5–2 KB, egy 30 fős osztály egész éve kb. 100 KB.
--
-- Ki láthatja: az osztály tanárai; a szülő / diák csak a saját diákjáét, és csak ha a tanár „látható”-ra állította.
-- Ki írhatja: az osztályfőnök (bármelyiket), a szaktanár a saját tantárgyáét; archivált osztályba senki.

begin;

create table if not exists public.naplo_evaluations (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.naplo_classes(id) on delete cascade,
  student_id  uuid not null,
  subject_id  uuid,                                    -- null: általános (osztályfőnöki) értékelés
  school_year text not null check (school_year ~ '^\d{4}/\d{4}$'),
  period      text not null check (period in ('felev', 'evvege', 'egyeb')),
  level       text check (char_length(level) <= 60),
  body        text not null check (char_length(body) between 1 and 4000),
  visible     boolean not null default false,          -- a szülő / diák láthatja-e
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_by  uuid references auth.users(id) on delete set null,
  updated_at  timestamptz not null default now(),
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade,
  foreign key (subject_id, class_id) references public.naplo_subjects(id, class_id) on delete cascade
);
create unique index if not exists naplo_evaluations_uq on public.naplo_evaluations
  (student_id, school_year, period, coalesce(subject_id, '00000000-0000-0000-0000-000000000000'::uuid));
create index if not exists naplo_evaluations_class_idx on public.naplo_evaluations(class_id, school_year, period);

-- írhatja-e: osztályfőnök mindent; szaktanár a saját tantárgyát (általánosat nem); archivált osztályba senki
create or replace function public.naplo_can_write_eval(p_class uuid, p_subject uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select case when p_subject is null then exists (
           select 1 from public.naplo_classes c where c.id = p_class and not c.archived and c.owner_id = public.naplo_uid())
         else public.naplo_can_write_subject(p_subject) end
$$;

create or replace function public.naplo_evaluations_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  new.body := public.naplo_clean_body(new.body, 4000);
  new.level := nullif(public.naplo_clean(new.level, 60), '');
  if coalesce(new.body, '') = '' then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  if tg_op = 'INSERT' then
    if (select count(*) from public.naplo_evaluations e where e.class_id = new.class_id) >= 6000 then
      raise exception 'tul_sok_ertekeles' using errcode = 'P0001';
    end if;
    new.created_by := public.naplo_uid(); new.created_at := now();
  else
    new.class_id := old.class_id; new.student_id := old.student_id; new.subject_id := old.subject_id;
    new.created_by := old.created_by; new.created_at := old.created_at;
  end if;
  new.updated_by := public.naplo_uid(); new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_evaluations_trg on public.naplo_evaluations;
create trigger naplo_evaluations_trg before insert or update on public.naplo_evaluations
  for each row execute function public.naplo_evaluations_trg();

alter table public.naplo_evaluations enable row level security;
revoke all on public.naplo_evaluations from anon, public;
grant select, insert, update, delete on public.naplo_evaluations to authenticated;

drop policy if exists naplo_evaluations_read on public.naplo_evaluations;
create policy naplo_evaluations_read on public.naplo_evaluations for select to authenticated
  using (public.naplo_is_teacher(class_id) or (visible and public.naplo_sees_student(student_id)));
drop policy if exists naplo_evaluations_ins on public.naplo_evaluations;
create policy naplo_evaluations_ins on public.naplo_evaluations for insert to authenticated
  with check (public.naplo_can_write_eval(class_id, subject_id));
drop policy if exists naplo_evaluations_upd on public.naplo_evaluations;
create policy naplo_evaluations_upd on public.naplo_evaluations for update to authenticated
  using (public.naplo_can_write_eval(class_id, subject_id)) with check (public.naplo_can_write_eval(class_id, subject_id));
drop policy if exists naplo_evaluations_del on public.naplo_evaluations;
create policy naplo_evaluations_del on public.naplo_evaluations for delete to authenticated
  using (public.naplo_can_write_eval(class_id, subject_id));

revoke all on function public.naplo_can_write_eval(uuid, uuid) from public, anon;
grant execute on function public.naplo_can_write_eval(uuid, uuid) to authenticated;

commit;

-- Ellenőrzés: select count(*) from public.naplo_evaluations;   (0 sor, hiba nélkül)
