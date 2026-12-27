-- MiTudi tanári napló – 20. lépés: 📊 Értékelő táblázat (kategóriák → alkategóriák → diákonként érték)
--
-- Futtatás: Supabase → SQL Editor → az egész fájl → Run. Előfeltétel: naplo.sql (és a többi naplo-*.sql).
-- Többször is lefuttatható (idempotens). A naplo-19.sql nélkül is lefut.
-- Nélküle is működik a napló: az értékelő táblázat ilyenkor csak az adott gép böngészőjében tárolódik (a tanárnál),
-- más gépen és a szülőknél nem látszik – a felület ezt ki is írja.
--
-- 1) naplo_matrix: a tanár SAJÁT értékelő táblázata egy osztályban (tanévenként egy).
--    - id, class_id, subject_id (nem kötelező; az osztály tantárgya), owner_id (= naplo_uid(), a trigger tölti),
--      school_year ('2026/2027'), name (1–120 karakter), structure (jsonb, legfeljebb 20 000 bájt):
--        { "v": 1, "nk": 7, "cats": [ { "k": "c1", "n": "Ének", "c": "#1565c0",
--            "subs": [ { "k": "s1", "n": "Szolmizálás", "m": "s" }, … ] }, … ],
--          "per": [ { "k": "felev", "n": "Félév" }, { "k": "evvege", "n": "Év vége" }, { "k": "p3", "n": "1. negyedév" } ] }
--        (m: g = jegy 1–5, s = szöveges skála – K/J/M/F vagy kiv/jó/mgf/gyt/nfm –, t = rövid szöveg),
--      visible_to_parents (alap: false – „a szülők is lássák”), created_at, updated_at, updated_by.
--    - Egy tanárnak osztályonként és tanévenként egy táblázata lehet (unique).
--    - Olvasni: az osztály tanárai; a szülő / diák csak akkor, ha visible_to_parents (és a gyereke az osztályba jár).
--    - Írni / törölni: csak a tulajdonosa, ha még tanára az osztálynak, és az osztály nem archivált.
-- 2) naplo_matrix_cells: egy cella = egy diák egy alkategóriája egy időszakban.
--    - PK (matrix_id, student_id, period, sub_key); class_id (a trigger a táblázatból tölti), value (1–200 karakter),
--      updated_by, updated_at. Legfeljebb 20 000 cella táblázatonként.
--    - Olvasni: az osztály tanárai; a szülő / diák csak a SAJÁT gyereke sorát, és csak ha a táblázat látható nekik.
--    - Írni: a táblázat tulajdonosa (nem archivált osztályban, ha még tanára).
--    - Ha egy alkategória kikerül a szerkezetből, az értékei megmaradnak (a szerkezet visszavonásával visszajönnek).
-- 3) Módosítási napló (naplo_audit): mindkét tábla minden írása bekerül (régi és új érték, ki, mikor) – így a
--    „🕘 Műveleteim” más gépről is mutatja és visszavonhatóvá teszi. A táblázat / osztály / diák törlésének
--    kaszkádját (a cellák tömeges törlését) nem naplózza.

begin;

-- ============================================================ 1) táblázatok

create table if not exists public.naplo_matrix (
  id                  uuid primary key default gen_random_uuid(),
  class_id            uuid not null references public.naplo_classes(id) on delete cascade,
  subject_id          uuid references public.naplo_subjects(id) on delete set null,
  owner_id            uuid not null references auth.users(id) on delete cascade,
  school_year         text not null check (school_year ~ '^\d{4}/\d{4}$'),
  name                text not null check (char_length(name) between 1 and 120),
  structure           jsonb not null default '{}'::jsonb check (jsonb_typeof(structure) = 'object' and octet_length(structure::text) <= 20000),
  visible_to_parents  boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  updated_by          uuid references auth.users(id) on delete set null,
  unique (class_id, owner_id, school_year)
);
create index if not exists naplo_matrix_class_idx on public.naplo_matrix(class_id);

create table if not exists public.naplo_matrix_cells (
  matrix_id   uuid not null references public.naplo_matrix(id) on delete cascade,
  class_id    uuid not null references public.naplo_classes(id) on delete cascade,
  student_id  uuid not null,
  period      text not null check (period ~ '^[a-z0-9_]{1,20}$'),
  sub_key     text not null check (sub_key ~ '^[a-z0-9_]{1,24}$'),
  value       text not null check (char_length(value) between 1 and 200),
  updated_by  uuid references auth.users(id) on delete set null,
  updated_at  timestamptz not null default now(),
  primary key (matrix_id, student_id, period, sub_key),
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade
);
create index if not exists naplo_matrix_cells_class_idx on public.naplo_matrix_cells(class_id);
create index if not exists naplo_matrix_cells_student_idx on public.naplo_matrix_cells(student_id);

-- ============================================================ jogosultsági segédek

-- a táblázat írható-e a bejelentkezett felhasználónak: a tulajdonosa, még tanára az osztálynak, nem archivált
create or replace function public.naplo_matrix_can_write(p_matrix uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.naplo_matrix m
      join public.naplo_classes c on c.id = m.class_id
      join public.naplo_teachers t on t.class_id = m.class_id and t.user_id = public.naplo_uid()
     where m.id = p_matrix and m.owner_id = public.naplo_uid() and not c.archived)
$$;
-- láthatja-e a szülő / diák a táblázatot (a tanárok a naplo_is_teacher-rel)
create or replace function public.naplo_matrix_family(p_matrix uuid, p_student uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_matrix m where m.id = p_matrix and m.visible_to_parents)
     and public.naplo_sees_student(p_student)
$$;

-- ============================================================ triggerek (tisztítás, kötelező mezők)

create or replace function public.naplo_matrix_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  new.name := public.naplo_clean(new.name, 120);
  if coalesce(new.name, '') = '' then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  if new.structure -> 'cats' is not null and (jsonb_typeof(new.structure -> 'cats') <> 'array' or jsonb_array_length(new.structure -> 'cats') > 12) then
    raise exception 'hibas_adat' using errcode = 'P0001';
  end if;
  if new.subject_id is not null and not exists (select 1 from public.naplo_subjects s where s.id = new.subject_id and s.class_id = new.class_id) then
    raise exception 'hibas_adat' using errcode = 'P0001';
  end if;
  if tg_op = 'INSERT' then
    new.owner_id := public.naplo_uid();
    if new.owner_id is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
    new.created_at := now();
  else
    new.owner_id := old.owner_id; new.class_id := old.class_id; new.school_year := old.school_year; new.created_at := old.created_at;
  end if;
  new.updated_at := now(); new.updated_by := public.naplo_uid();
  return new;
end $$;
drop trigger if exists naplo_matrix_trg on public.naplo_matrix;
create trigger naplo_matrix_trg before insert or update on public.naplo_matrix
  for each row execute function public.naplo_matrix_trg();

create or replace function public.naplo_matrix_cells_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  new.value := public.naplo_clean(new.value, 200);
  if coalesce(new.value, '') = '' then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  if tg_op = 'INSERT' then
    select m.class_id into new.class_id from public.naplo_matrix m where m.id = new.matrix_id;
    if new.class_id is null then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
    perform pg_advisory_xact_lock(hashtext('naplo_matrix_cells:' || new.matrix_id::text));
    if (select count(*) from public.naplo_matrix_cells x where x.matrix_id = new.matrix_id) >= 20000 then
      raise exception 'tul_sok_cella' using errcode = 'P0001';
    end if;
  else
    new.matrix_id := old.matrix_id; new.class_id := old.class_id; new.student_id := old.student_id;
    new.period := old.period; new.sub_key := old.sub_key;
  end if;
  new.updated_at := now(); new.updated_by := public.naplo_uid();
  return new;
end $$;
drop trigger if exists naplo_matrix_cells_trg on public.naplo_matrix_cells;
create trigger naplo_matrix_cells_trg before insert or update on public.naplo_matrix_cells
  for each row execute function public.naplo_matrix_cells_trg();

-- ============================================================ RLS és jogok

alter table public.naplo_matrix enable row level security;
alter table public.naplo_matrix_cells enable row level security;
revoke all on public.naplo_matrix from anon, public, authenticated;
revoke all on public.naplo_matrix_cells from anon, public, authenticated;
grant select, delete on public.naplo_matrix to authenticated;
grant insert (class_id, subject_id, school_year, name, structure, visible_to_parents) on public.naplo_matrix to authenticated;
grant update (subject_id, name, structure, visible_to_parents) on public.naplo_matrix to authenticated;
grant select, delete on public.naplo_matrix_cells to authenticated;
grant insert (matrix_id, class_id, student_id, period, sub_key, value) on public.naplo_matrix_cells to authenticated;
grant update (value) on public.naplo_matrix_cells to authenticated;

drop policy if exists naplo_matrix_read on public.naplo_matrix;
create policy naplo_matrix_read on public.naplo_matrix for select to authenticated
  using (public.naplo_is_teacher(class_id) or (visible_to_parents and public.naplo_linked_class(class_id)));
drop policy if exists naplo_matrix_ins on public.naplo_matrix;
create policy naplo_matrix_ins on public.naplo_matrix for insert to authenticated
  with check (owner_id = public.naplo_uid() and public.naplo_is_teacher(class_id)
              and exists (select 1 from public.naplo_classes c where c.id = class_id and not c.archived));
drop policy if exists naplo_matrix_upd on public.naplo_matrix;
create policy naplo_matrix_upd on public.naplo_matrix for update to authenticated
  using (public.naplo_matrix_can_write(id)) with check (owner_id = public.naplo_uid());
drop policy if exists naplo_matrix_del on public.naplo_matrix;
create policy naplo_matrix_del on public.naplo_matrix for delete to authenticated
  using (public.naplo_matrix_can_write(id));

drop policy if exists naplo_matrix_cells_read on public.naplo_matrix_cells;
create policy naplo_matrix_cells_read on public.naplo_matrix_cells for select to authenticated
  using (public.naplo_is_teacher(class_id) or public.naplo_matrix_family(matrix_id, student_id));
drop policy if exists naplo_matrix_cells_ins on public.naplo_matrix_cells;
create policy naplo_matrix_cells_ins on public.naplo_matrix_cells for insert to authenticated
  with check (public.naplo_matrix_can_write(matrix_id));
drop policy if exists naplo_matrix_cells_upd on public.naplo_matrix_cells;
create policy naplo_matrix_cells_upd on public.naplo_matrix_cells for update to authenticated
  using (public.naplo_matrix_can_write(matrix_id)) with check (public.naplo_matrix_can_write(matrix_id));
drop policy if exists naplo_matrix_cells_del on public.naplo_matrix_cells;
create policy naplo_matrix_cells_del on public.naplo_matrix_cells for delete to authenticated
  using (public.naplo_matrix_can_write(matrix_id));

-- ============================================================ 3) módosítási napló (a naplo_audit_trg / naplo_audit2_trg mintájára)

create or replace function public.naplo_matrix_audit_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare o jsonb; n jsonb; c uuid; st uuid; ign text[] := array['updated_at', 'updated_by', 'created_at'];
begin
  if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then n := to_jsonb(new); end if;
  if tg_op = 'UPDATE' and (o - ign) = (n - ign) then return null; end if;
  c := (coalesce(n, o) ->> 'class_id')::uuid;
  -- az osztály törlésének kaszkádja: nincs mit naplózni
  if c is null or not exists (select 1 from public.naplo_classes x where x.id = c) then return null; end if;
  if tg_table_name = 'naplo_matrix_cells' then
    -- a táblázat törlésének kaszkádja (a cellák): nem naplózzuk egyenként
    if not exists (select 1 from public.naplo_matrix m where m.id = (coalesce(n, o) ->> 'matrix_id')::uuid) then return null; end if;
    st := (coalesce(n, o) ->> 'student_id')::uuid;
    -- a diák törlésének kaszkádja: nem naplózzuk
    if not exists (select 1 from public.naplo_students x where x.id = st) then return null; end if;
  end if;
  insert into public.naplo_audit (class_id, student_id, lesson_id, tbl, op, old_row, new_row, actor)
    values (c, st, null, tg_table_name, tg_op, o, n, auth.uid());
  return null;
end $$;
drop trigger if exists naplo_matrix_audit_trg on public.naplo_matrix;
create trigger naplo_matrix_audit_trg after insert or update or delete on public.naplo_matrix
  for each row execute function public.naplo_matrix_audit_trg();
drop trigger if exists naplo_matrix_audit_trg on public.naplo_matrix_cells;
create trigger naplo_matrix_audit_trg after insert or update or delete on public.naplo_matrix_cells
  for each row execute function public.naplo_matrix_audit_trg();

revoke all on function public.naplo_matrix_trg() from public, anon, authenticated;
revoke all on function public.naplo_matrix_cells_trg() from public, anon, authenticated;
revoke all on function public.naplo_matrix_audit_trg() from public, anon, authenticated;
revoke all on function public.naplo_matrix_can_write(uuid) from public, anon;
grant execute on function public.naplo_matrix_can_write(uuid) to authenticated;
revoke all on function public.naplo_matrix_family(uuid, uuid) from public, anon;
grant execute on function public.naplo_matrix_family(uuid, uuid) to authenticated;

commit;

-- Ellenőrzés: select count(*) from public.naplo_matrix;          (0 sor, hiba nélkül)
--             select count(*) from public.naplo_matrix_cells;    (0 sor, hiba nélkül)
