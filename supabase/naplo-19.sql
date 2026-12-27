-- MiTudi tanári napló – 19. lépés: 🕘 Műveleteim – a saját műveletek MÁS GÉPRŐL is láthatók és visszavonhatók
-- Futtatás: a Supabase SQL Editorban a naplo-16.sql (és ha megvan, a naplo-17/18.sql) UTÁN. Többször is futtatható
-- (idempotens). A naplo-18.sql-től független: nélküle is lefut.
-- Nélküle is működik a napló: a „🕘 Műveleteim” lista ilyenkor a jegyekre, közös jegyekre, órákra, jelenlétre és
-- feljegyzésekre (ezeket a módosítási napló eddig is rögzítette) a szerverről, minden másra az adott gép böngészőjéből
-- dolgozik (ott az utolsó ~500 művelet tartósan megmarad).
--
-- 1) A módosítási naplóba (naplo_audit: régi és új érték, ki, mikor) mostantól ezek is bekerülnek:
--    - naplo_points (⭐ saját pontok: adás, elvétel, láthatóság),
--    - naplo_evaluations (📝 szöveges értékelés: mentés, módosítás, áthelyezés, törlés),
--    - naplo_students (👤 felvétel, átnevezés, „már nem jár ide”, törlés – a diák törlése után is megmarad a sor,
--      student_id = null, hogy a diák visszaállítható legyen),
--    - naplo_subjects (📚 felvétel, átnevezés, 🤝 átadás, törlés),
--    - naplo_subject_students (👥 csoporttagság).
--    Ugyanúgy, mint eddig: az osztály / a diák törlése miatti kaszkádtörlést nem naplózza, és a csak időbélyeges
--    változást sem. Olvasni továbbra is csak az osztály tanárai olvashatják (naplo_audit_read).
--    (A régebbi fájlok naplo_audit_trg függvényét NEM módosítjuk – külön függvény, hogy azok újrafuttatása ne rontsa el.)
-- 2) Index a „saját műveleteim” lekérdezéshez (actor, at).
-- 3) 🔍 Hiányzó dolgozatok: a „Nem kell (felmentett / hiányzott)” jelölés (naplo_grade_skips) – így minden gépen és a
--    tantárgy minden tanáránál megmarad. Nélküle a jelölés csak az adott gép böngészőjében tárolódik.
--    Olvasni az osztály tanárai, írni / törölni aki a tantárgyat írhatja (nem archivált osztályban).
-- Ami hiányzik (pl. naplo-16.sql nélkül a naplo_points tábla), azt csendben kihagyja.

begin;

create index if not exists naplo_audit_actor_idx on public.naplo_audit(actor, at desc);

create or replace function public.naplo_audit2_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare o jsonb; n jsonb; c uuid; st uuid; ls uuid; ign text[] := array['updated_at', 'updated_by', 'created_at'];
begin
  if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then n := to_jsonb(new); end if;
  if tg_op = 'UPDATE' and (o - ign) = (n - ign) then return null; end if;
  c := (coalesce(n, o) ->> 'class_id')::uuid;
  -- az osztály törlésének kaszkádja: nincs mit naplózni
  if c is null or not exists (select 1 from public.naplo_classes x where x.id = c) then return null; end if;
  if tg_table_name = 'naplo_students' then
    st := null;   -- a diák sora a törlése után is megmarad a naplóban (a visszaállításhoz)
  else
    st := (coalesce(n, o) ->> 'student_id')::uuid;
    -- a diák törlésének kaszkádja: nem naplózzuk (mint a naplo_audit_trg)
    if st is not null and not exists (select 1 from public.naplo_students x where x.id = st) then return null; end if;
  end if;
  ls := (coalesce(n, o) ->> 'lesson_id')::uuid;
  if ls is not null and not exists (select 1 from public.naplo_lessons x where x.id = ls) then ls := null; end if;
  insert into public.naplo_audit (class_id, student_id, lesson_id, tbl, op, old_row, new_row, actor)
    values (c, st, ls, tg_table_name, tg_op, o, n, auth.uid());
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['naplo_points', 'naplo_evaluations', 'naplo_students', 'naplo_subjects', 'naplo_subject_students'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop trigger if exists naplo_audit2_trg on public.%I', t);
      execute format('create trigger naplo_audit2_trg after insert or update or delete on public.%I for each row execute function public.naplo_audit2_trg()', t);
    end if;
  end loop;
end $$;

revoke execute on function public.naplo_audit2_trg() from public, anon, authenticated;

-- ============================================================ 🔍 „nem kell” jelölés a hiányzó dolgozatoknál
create table if not exists public.naplo_grade_skips (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.naplo_classes(id) on delete cascade,
  subject_id  uuid not null references public.naplo_subjects(id) on delete cascade,
  student_id  uuid not null,
  skey        text not null check (skey ~ '^(c:[0-9a-f-]{36}|n:(1|2|ev):[a-z]{3,12}:[0-9]{1,3})$'),
  created_by  uuid default auth.uid() references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  unique (subject_id, student_id, skey),
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade
);
create index if not exists naplo_grade_skips_class_idx on public.naplo_grade_skips(class_id);
alter table public.naplo_grade_skips enable row level security;

create or replace function public.naplo_skip_can_write(p_class uuid, p_subject uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_classes c where c.id = p_class and not c.archived)
     and exists (select 1 from public.naplo_subjects s where s.id = p_subject and s.class_id = p_class)
     and public.naplo_can_write_subject(p_subject)
$$;

revoke all on public.naplo_grade_skips from anon, public, authenticated;
grant select, delete on public.naplo_grade_skips to authenticated;
grant insert (class_id, subject_id, student_id, skey) on public.naplo_grade_skips to authenticated;

drop policy if exists naplo_grade_skips_read on public.naplo_grade_skips;
create policy naplo_grade_skips_read on public.naplo_grade_skips for select to authenticated
  using (public.naplo_is_teacher(class_id));
drop policy if exists naplo_grade_skips_ins on public.naplo_grade_skips;
create policy naplo_grade_skips_ins on public.naplo_grade_skips for insert to authenticated
  with check (created_by = public.naplo_uid() and public.naplo_skip_can_write(class_id, subject_id));
drop policy if exists naplo_grade_skips_del on public.naplo_grade_skips;
create policy naplo_grade_skips_del on public.naplo_grade_skips for delete to authenticated
  using (public.naplo_skip_can_write(class_id, subject_id));

revoke execute on function public.naplo_skip_can_write(uuid, uuid) from public, anon;
grant execute on function public.naplo_skip_can_write(uuid, uuid) to authenticated;

commit;
