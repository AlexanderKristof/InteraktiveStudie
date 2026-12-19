-- MiTudi – 📒 Tanári napló (Supabase), 1–2. kör: fiókok, szerepek, meghívókódok; órák, jelenlét, feljegyzések, módosítási napló.
--
-- MIT CSINÁL?
--   Létrehozza a tanári napló tábláit, jogosultsági szabályait (RLS) és szerverfüggvényeit. A napló a tanár KIEGÉSZÍTŐ
--   eszköze a hivatalos (KRÉTA) napló mellett – nem hivatalos nyilvántartás.
--   - Belépés: e-mail + jelszó (Supabase Auth). A NÉVTELEN (anonymous) munkamenet a naplóban SEMMIT nem lát és nem ír
--     (a párbajszoba / osztályterem névtelen munkamenete is 'authenticated' szerepű, ezért ezt külön kiszűrjük).
--   - Szerepek osztályonként: osztályfőnök (az osztály tulajdonosa), szaktanár (meghívókóddal csatlakozik, csak a saját
--     tantárgyait írja), szülő és diák (meghívókóddal kapcsolódik EGY diákhoz; csak azt az egy diákot látja, csak olvas).
--   - Meghívókód: 12 karakter (kb. 60 bit véletlen), lejárati idővel és felhasználási számmal; sikertelen próbálkozásból
--     felhasználónként óránként legfeljebb 20 (utána 'tul_sok_proba').
--   - Óra: dátum, óraszám (1–10), tantárgy, téma; jelenlét diákonként (jelen / hiányzik / késik + perc, igazolás állapota);
--     feljegyzések (felszerelés, házi feladat, felmentés, dicséret, figyelmeztetés, egyéb + szabad szöveg).
--   - Módosítási napló (naplo_audit): ki, mikor, mit módosított – csak az osztály tanárai látják.
--   - Az osztály törlése MINDEN hozzá tartozó adatot töröl (diákok, órák, jelenlét, feljegyzések, kapcsolatok, kódok, napló).
--     Egy diák törlése az ő adatait (jelenlét, feljegyzések, kapcsolatok, a róla szóló naplósorok) is törli.
--
-- MIKOR FUTTASD?
--   Bármikor; a többi MiTudi-SQL-től (szobak*, osztaly*, heti*) független, azokat nem módosítja.
--   A js/naplo.js (#/naplo) csak ezzel működik. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.
--   Utána: Authentication → Sign In / Providers → Email bekapcsolva; ajánlott a „Confirm email”;
--   Authentication → URL Configuration: Site URL = https://mitudi.hu, Redirect URLs: https://mitudi.hu/** .
--
-- ELŐKÉSZÍTÉS A KÉSŐBBI KÖRÖKHÖZ (hogy ne kelljen átírni):
--   3. kör (jegyek, átlagok): új tábla (pl. naplo_grades: class_id, student_id, subject_id, date, value, weight …) –
--      ugyanazokkal a jogosultsági segédekkel (naplo_can_write_subject, naplo_is_teacher, naplo_sees_student) és
--      ugyanazzal a módosításinapló-triggerrel (naplo_audit_trg), mint a naplo_notes.
--   4. kör (üzenetek, szülői igazolás): a naplo_profiles megjelenítendő nevei (a tanárok egymást, a szülők az osztály
--      tanárait láthatják – naplo_shares_class); a naplo_attendance.justification 'varakozik' állapota fogadja majd a
--      szülő beküldött igazolását (külön táblában, a jelenléti sorra hivatkozva).
--   5. kör (naptár, kimutatás, értesítés): a jelenlét és a feljegyzés sorában is ott a dátum és a tantárgy (a trigger
--      tölti az órából), így időszakos kimutatás egyetlen táblából, join nélkül lekérdezhető.

begin;

-- ============================================================ segédfüggvények (identitás, szövegtisztítás)

-- a belépett, NEM névtelen felhasználó azonosítója (névtelen munkamenetre null → minden szabály tilt)
create or replace function public.naplo_uid() returns uuid
  language sql stable set search_path = '' as $$
  select case when coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then null else auth.uid() end
$$;

-- nevek, szövegek: vezérlő, láthatatlan és irányváltó jelek nélkül, egy szóközzel, levágva
create or replace function public.naplo_clean(p text, maxlen int) returns text
  language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(
           regexp_replace(coalesce(p, ''), '[[:cntrl:]<>\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'),
           '\s+', ' ', 'g')), maxlen)
$$;
-- többsoros megjegyzés: a sortörés megmarad, a többi vezérlőjel nem
create or replace function public.naplo_clean_body(p text, maxlen int) returns text
  language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(
           regexp_replace(coalesce(p, ''), '[\u0000-\u0009\u000B-\u001F\u007F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'),
           '\n{3,}', E'\n\n', 'g')), maxlen)
$$;

-- ============================================================ táblák

-- a felhasználó megjelenítendő neve (a tanárok egymást, a módosítási naplóban és később az üzeneteknél)
create table if not exists public.naplo_profiles (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 80),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.naplo_classes (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 60),          -- pl. „9.B”
  school_year text check (school_year ~ '^[0-9]{4}/[0-9]{4}$'),                  -- pl. „2026/2027”
  school      text check (char_length(school) <= 120),
  owner_id    uuid not null references auth.users(id) on delete cascade,         -- osztályfőnök
  archived    boolean not null default false,                                    -- archivált: csak olvasható
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists naplo_classes_owner_idx on public.naplo_classes(owner_id);

create table if not exists public.naplo_teachers (
  class_id  uuid not null references public.naplo_classes(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  role      text not null check (role in ('of', 'szaktanar')),                   -- of = osztályfőnök (tulajdonos)
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);
create index if not exists naplo_teachers_user_idx on public.naplo_teachers(user_id);

create table if not exists public.naplo_subjects (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.naplo_classes(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 60),
  teacher_id uuid references auth.users(id) on delete set null,                  -- aki tanítja (írhatja)
  created_at timestamptz not null default now(),
  unique (id, class_id)
);
create unique index if not exists naplo_subjects_name_uq on public.naplo_subjects(class_id, lower(name));

create table if not exists public.naplo_students (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.naplo_classes(id) on delete cascade,
  full_name  text not null check (char_length(full_name) between 2 and 100),
  active     boolean not null default true,                                     -- false: már nem jár az osztályba
  created_at timestamptz not null default now(),
  unique (id, class_id)
);
create index if not exists naplo_students_class_idx on public.naplo_students(class_id);

-- szülő / diák kapcsolata egy diákkal (meghívókóddal jön létre)
create table if not exists public.naplo_links (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null,
  class_id   uuid not null,
  user_id    uuid not null references auth.users(id) on delete cascade,
  kind       text not null check (kind in ('szulo', 'diak')),
  created_at timestamptz not null default now(),
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade,
  unique (student_id, user_id)
);
create unique index if not exists naplo_links_diak_uq on public.naplo_links(student_id) where kind = 'diak';
create index if not exists naplo_links_user_idx on public.naplo_links(user_id);
create index if not exists naplo_links_class_idx on public.naplo_links(class_id);

create table if not exists public.naplo_invites (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{12}$'),
  class_id   uuid not null references public.naplo_classes(id) on delete cascade,
  kind       text not null check (kind in ('tanar', 'szulo', 'diak')),
  student_id uuid,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  max_uses   int not null default 1 check (max_uses between 1 and 5),
  uses       int not null default 0 check (uses >= 0 and uses <= max_uses),
  revoked    boolean not null default false,
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade,
  check ((kind = 'tanar') = (student_id is null))
);
create index if not exists naplo_invites_class_idx on public.naplo_invites(class_id);

create table if not exists public.naplo_redeem_fails (
  user_id uuid not null,
  at      timestamptz not null default now()
);
create index if not exists naplo_redeem_fails_idx on public.naplo_redeem_fails(user_id, at);

create table if not exists public.naplo_lessons (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.naplo_classes(id) on delete cascade,
  subject_id uuid not null,
  date       date not null check (date between date '2000-01-01' and date '2100-12-31'),
  period     smallint not null check (period between 1 and 10),
  topic      text check (char_length(topic) <= 200),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  -- a tantárgy ugyanabból az osztályból való; a tantárgy nem törölhető, amíg órája van (az osztály törlésekor igen)
  foreign key (subject_id, class_id) references public.naplo_subjects(id, class_id),
  unique (id, class_id),
  unique (class_id, subject_id, date, period)
);
create index if not exists naplo_lessons_class_date_idx on public.naplo_lessons(class_id, date desc, period);

create table if not exists public.naplo_attendance (
  lesson_id     uuid not null,
  class_id      uuid not null,
  student_id    uuid not null,
  subject_id    uuid,                 -- az órából (trigger tölti) – időszakos / tantárgyi kimutatáshoz
  date          date,                 -- az órából (trigger tölti)
  status        text not null default 'jelen' check (status in ('jelen', 'hianyzik', 'keses')),
  late_minutes  smallint check (late_minutes between 1 and 90),
  justification text check (justification in ('igazolatlan', 'igazolt', 'varakozik')),
  updated_by    uuid references auth.users(id) on delete set null,
  updated_at    timestamptz not null default now(),
  primary key (lesson_id, student_id),
  foreign key (lesson_id, class_id) references public.naplo_lessons(id, class_id) on delete cascade,
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade,
  check ((status = 'keses') = (late_minutes is not null)),
  check ((status = 'jelen') = (justification is null))
);
create index if not exists naplo_attendance_student_idx on public.naplo_attendance(student_id, date);
create index if not exists naplo_attendance_class_date_idx on public.naplo_attendance(class_id, date);

create table if not exists public.naplo_notes (
  id         uuid primary key default gen_random_uuid(),
  lesson_id  uuid not null,
  class_id   uuid not null,
  student_id uuid not null,
  subject_id uuid,                    -- az órából (trigger tölti)
  date       date,                    -- az órából (trigger tölti)
  kind       text not null check (kind in ('felszereles', 'hazi', 'felmentes', 'dicseret', 'figyelmeztetes', 'egyeb')),
  body       text not null default '' check (char_length(body) <= 500),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  foreign key (lesson_id, class_id) references public.naplo_lessons(id, class_id) on delete cascade,
  foreign key (student_id, class_id) references public.naplo_students(id, class_id) on delete cascade,
  unique (lesson_id, student_id, kind)
);
create index if not exists naplo_notes_student_idx on public.naplo_notes(student_id, date);
create index if not exists naplo_notes_class_date_idx on public.naplo_notes(class_id, date);

-- módosítási napló: ki, mikor, mit (régi és új érték) – csak az osztály tanárai látják
create table if not exists public.naplo_audit (
  id         bigint generated always as identity primary key,
  class_id   uuid not null references public.naplo_classes(id) on delete cascade,
  student_id uuid references public.naplo_students(id) on delete cascade,   -- a diák törlésekor a róla szóló sorok is törlődnek
  lesson_id  uuid,
  tbl        text not null,
  op         text not null check (op in ('INSERT', 'UPDATE', 'DELETE')),
  old_row    jsonb,
  new_row    jsonb,
  actor      uuid,
  at         timestamptz not null default now()
);
create index if not exists naplo_audit_class_idx on public.naplo_audit(class_id, at desc);
create index if not exists naplo_audit_lesson_idx on public.naplo_audit(lesson_id);

-- ============================================================ jogosultsági segédek (security definer: az RLS-ből hívva sem rekurzív)

create or replace function public.naplo_is_teacher(p_class uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_teachers t where t.class_id = p_class and t.user_id = public.naplo_uid())
$$;
create or replace function public.naplo_is_owner(p_class uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_classes c where c.id = p_class and c.owner_id = public.naplo_uid())
$$;
-- tanára-e a megadott felhasználó az osztálynak (tantárgy kiosztásához)
create or replace function public.naplo_teacher_of(p_class uuid, p_user uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_teachers t where t.class_id = p_class and t.user_id = p_user)
$$;
-- írhatja-e a tantárgy óráit: az osztályfőnök, vagy a tantárgy tanára, ha még tanára az osztálynak; archivált osztályba senki
create or replace function public.naplo_can_write_subject(p_subject uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.naplo_subjects s
      join public.naplo_classes c on c.id = s.class_id
      join public.naplo_teachers t on t.class_id = s.class_id and t.user_id = public.naplo_uid()
     where s.id = p_subject and not c.archived
       and (c.owner_id = t.user_id or s.teacher_id = t.user_id))
$$;
create or replace function public.naplo_can_write_lesson(p_lesson uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select coalesce((select public.naplo_can_write_subject(l.subject_id) from public.naplo_lessons l where l.id = p_lesson), false)
$$;
-- szülőként / diákként kapcsolódik-e a diákhoz
create or replace function public.naplo_sees_student(p_student uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_links k where k.student_id = p_student and k.user_id = public.naplo_uid())
$$;
create or replace function public.naplo_linked_class(p_class uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_links k where k.class_id = p_class and k.user_id = public.naplo_uid())
$$;
-- láthatja-e a másik felhasználó nevét: ugyanannak az osztálynak tanárai, vagy a szülő/diák az osztálya tanárait
create or replace function public.naplo_shares_class(p_user uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_teachers a join public.naplo_teachers b on b.class_id = a.class_id
                  where a.user_id = public.naplo_uid() and b.user_id = p_user)
      or exists (select 1 from public.naplo_links k join public.naplo_teachers b on b.class_id = k.class_id
                  where k.user_id = public.naplo_uid() and b.user_id = p_user)
$$;

-- ============================================================ triggerek

-- szövegek tisztítása, időbélyegek
create or replace function public.naplo_profiles_trg() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.display_name := public.naplo_clean(new.display_name, 80);
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_profiles_trg on public.naplo_profiles;
create trigger naplo_profiles_trg before insert or update on public.naplo_profiles
  for each row execute function public.naplo_profiles_trg();

create or replace function public.naplo_classes_trg() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.name := public.naplo_clean(new.name, 60);
  new.school := nullif(public.naplo_clean(new.school, 120), '');
  if tg_op = 'UPDATE' then new.owner_id := old.owner_id; new.created_at := old.created_at; end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_classes_trg on public.naplo_classes;
create trigger naplo_classes_trg before insert or update on public.naplo_classes
  for each row execute function public.naplo_classes_trg();

create or replace function public.naplo_subjects_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  new.name := public.naplo_clean(new.name, 60);
  if tg_op = 'UPDATE' then new.class_id := old.class_id; end if;
  if tg_op = 'INSERT' and (select count(*) from public.naplo_subjects s where s.class_id = new.class_id) >= 40 then
    raise exception 'tul_sok_tantargy' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists naplo_subjects_trg on public.naplo_subjects;
create trigger naplo_subjects_trg before insert or update on public.naplo_subjects
  for each row execute function public.naplo_subjects_trg();

create or replace function public.naplo_students_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  new.full_name := public.naplo_clean(new.full_name, 100);
  if tg_op = 'UPDATE' then new.class_id := old.class_id; end if;
  if tg_op = 'INSERT' and (select count(*) from public.naplo_students s where s.class_id = new.class_id) >= 80 then
    raise exception 'tul_sok_diak' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists naplo_students_trg on public.naplo_students;
create trigger naplo_students_trg before insert or update on public.naplo_students
  for each row execute function public.naplo_students_trg();

-- óra: ki rögzítette / módosította (nem hamisítható), az osztály nem változhat
create or replace function public.naplo_lessons_trg() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.topic := nullif(public.naplo_clean(new.topic, 200), '');
  if tg_op = 'INSERT' then
    new.created_by := public.naplo_uid(); new.created_at := now();
  else
    new.class_id := old.class_id; new.created_by := old.created_by; new.created_at := old.created_at;
  end if;
  new.updated_by := public.naplo_uid(); new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_lessons_trg on public.naplo_lessons;
create trigger naplo_lessons_trg before insert or update on public.naplo_lessons
  for each row execute function public.naplo_lessons_trg();

-- az óra dátumának / tantárgyának változása a jelenléti és feljegyzés-sorokba is átmegy
create or replace function public.naplo_lessons_after_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if new.date is distinct from old.date or new.subject_id is distinct from old.subject_id then
    update public.naplo_attendance a set date = new.date, subject_id = new.subject_id where a.lesson_id = new.id;
    update public.naplo_notes n set date = new.date, subject_id = new.subject_id where n.lesson_id = new.id;
  end if;
  return null;
end $$;
drop trigger if exists naplo_lessons_after_trg on public.naplo_lessons;
create trigger naplo_lessons_after_trg after update on public.naplo_lessons
  for each row execute function public.naplo_lessons_after_trg();

-- jelenlét: dátum + tantárgy az órából, következetes állapot (jelen → nincs perc, nincs igazolás; hiányzás → alapból „igazolásra vár”)
create or replace function public.naplo_attendance_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare l record;
begin
  if tg_op = 'UPDATE' then new.lesson_id := old.lesson_id; new.student_id := old.student_id; new.class_id := old.class_id; end if;
  select x.date, x.subject_id into l from public.naplo_lessons x where x.id = new.lesson_id;
  new.date := l.date; new.subject_id := l.subject_id;
  if new.status = 'jelen' then new.late_minutes := null; new.justification := null;
  else
    if new.status = 'hianyzik' then new.late_minutes := null; end if;
    if new.justification is null then new.justification := 'varakozik'; end if;
  end if;
  new.updated_by := coalesce(public.naplo_uid(), new.updated_by); new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_attendance_trg on public.naplo_attendance;
create trigger naplo_attendance_trg before insert or update on public.naplo_attendance
  for each row execute function public.naplo_attendance_trg();

create or replace function public.naplo_notes_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare l record;
begin
  if tg_op = 'UPDATE' then
    new.lesson_id := old.lesson_id; new.student_id := old.student_id; new.class_id := old.class_id; new.kind := old.kind;
    new.created_by := old.created_by; new.created_at := old.created_at;
  else
    new.created_by := public.naplo_uid(); new.created_at := now();
  end if;
  select x.date, x.subject_id into l from public.naplo_lessons x where x.id = new.lesson_id;
  new.date := l.date; new.subject_id := l.subject_id;
  new.body := public.naplo_clean_body(new.body, 500);
  new.updated_by := coalesce(public.naplo_uid(), new.updated_by); new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_notes_trg on public.naplo_notes;
create trigger naplo_notes_trg before insert or update on public.naplo_notes
  for each row execute function public.naplo_notes_trg();

-- módosítási napló (órák, jelenlét, feljegyzések). Nem naplózza: a „jelen” jelenlét beszúrását (zaj), a csak
-- időbélyeges vagy az órából átvett dátum/tantárgy-változást, és a törölt osztály / diák miatti kaszkádtörlést.
create or replace function public.naplo_audit_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare o jsonb; n jsonb; c uuid; st uuid; ls uuid; ign text[];
begin
  if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then n := to_jsonb(new); end if;
  ign := case when tg_table_name = 'naplo_lessons' then array['updated_at', 'updated_by']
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
drop trigger if exists naplo_audit_trg on public.naplo_lessons;
create trigger naplo_audit_trg after insert or update or delete on public.naplo_lessons
  for each row execute function public.naplo_audit_trg();
drop trigger if exists naplo_audit_trg on public.naplo_attendance;
create trigger naplo_audit_trg after insert or update or delete on public.naplo_attendance
  for each row execute function public.naplo_audit_trg();
drop trigger if exists naplo_audit_trg on public.naplo_notes;
create trigger naplo_audit_trg after insert or update or delete on public.naplo_notes
  for each row execute function public.naplo_audit_trg();

-- ============================================================ RLS

alter table public.naplo_profiles     enable row level security;
alter table public.naplo_classes      enable row level security;
alter table public.naplo_teachers     enable row level security;
alter table public.naplo_subjects     enable row level security;
alter table public.naplo_students     enable row level security;
alter table public.naplo_links        enable row level security;
alter table public.naplo_invites      enable row level security;
alter table public.naplo_redeem_fails enable row level security;
alter table public.naplo_lessons      enable row level security;
alter table public.naplo_attendance   enable row level security;
alter table public.naplo_notes        enable row level security;
alter table public.naplo_audit        enable row level security;

-- profil: a saját; és akivel közös osztálya van (tanártárs, illetve a gyerek tanárai)
drop policy if exists naplo_profiles_read on public.naplo_profiles;
create policy naplo_profiles_read on public.naplo_profiles for select to authenticated
  using (user_id = (select public.naplo_uid()) or public.naplo_shares_class(user_id));
drop policy if exists naplo_profiles_ins on public.naplo_profiles;
create policy naplo_profiles_ins on public.naplo_profiles for insert to authenticated
  with check (user_id = (select public.naplo_uid()));
drop policy if exists naplo_profiles_upd on public.naplo_profiles;
create policy naplo_profiles_upd on public.naplo_profiles for update to authenticated
  using (user_id = (select public.naplo_uid())) with check (user_id = (select public.naplo_uid()));

-- osztály: tanárai és a kapcsolódó szülők/diákok látják; csak az osztályfőnök módosítja / törli (létrehozás: RPC)
drop policy if exists naplo_classes_read on public.naplo_classes;
create policy naplo_classes_read on public.naplo_classes for select to authenticated
  using (public.naplo_is_teacher(id) or public.naplo_linked_class(id));
drop policy if exists naplo_classes_upd on public.naplo_classes;
create policy naplo_classes_upd on public.naplo_classes for update to authenticated
  using (owner_id = (select public.naplo_uid())) with check (owner_id = (select public.naplo_uid()));
drop policy if exists naplo_classes_del on public.naplo_classes;
create policy naplo_classes_del on public.naplo_classes for delete to authenticated
  using (owner_id = (select public.naplo_uid()));

-- tanárok: az osztály tanárai látják; az osztályfőnök eltávolíthat szaktanárt, a szaktanár kiléphet (csatlakozás: RPC)
drop policy if exists naplo_teachers_read on public.naplo_teachers;
create policy naplo_teachers_read on public.naplo_teachers for select to authenticated
  using (public.naplo_is_teacher(class_id));
drop policy if exists naplo_teachers_del on public.naplo_teachers;
create policy naplo_teachers_del on public.naplo_teachers for delete to authenticated
  using (role = 'szaktanar' and (user_id = (select public.naplo_uid()) or public.naplo_is_owner(class_id)));

-- tantárgy: tanárok és kapcsolódók látják; osztályfőnök bárkinek (az osztály tanárai közül) kioszthat;
-- szaktanár csak magának vehet fel / a sajátját módosíthatja, törölheti
drop policy if exists naplo_subjects_read on public.naplo_subjects;
create policy naplo_subjects_read on public.naplo_subjects for select to authenticated
  using (public.naplo_is_teacher(class_id) or public.naplo_linked_class(class_id));
drop policy if exists naplo_subjects_ins on public.naplo_subjects;
create policy naplo_subjects_ins on public.naplo_subjects for insert to authenticated
  with check (
    (public.naplo_is_owner(class_id) and (teacher_id is null or public.naplo_teacher_of(class_id, teacher_id)))
    or (public.naplo_is_teacher(class_id) and teacher_id = (select public.naplo_uid())));
drop policy if exists naplo_subjects_upd on public.naplo_subjects;
create policy naplo_subjects_upd on public.naplo_subjects for update to authenticated
  using (public.naplo_is_owner(class_id) or (teacher_id = (select public.naplo_uid()) and public.naplo_is_teacher(class_id)))
  with check (
    (public.naplo_is_owner(class_id) and (teacher_id is null or public.naplo_teacher_of(class_id, teacher_id)))
    or (public.naplo_is_teacher(class_id) and teacher_id = (select public.naplo_uid())));
drop policy if exists naplo_subjects_del on public.naplo_subjects;
create policy naplo_subjects_del on public.naplo_subjects for delete to authenticated
  using (public.naplo_is_owner(class_id) or (teacher_id = (select public.naplo_uid()) and public.naplo_is_teacher(class_id)));

-- diák: az osztály tanárai mind; szülő/diák csak a sajátját; írni csak az osztályfőnök (archivált osztályba nem vehet fel)
drop policy if exists naplo_students_read on public.naplo_students;
create policy naplo_students_read on public.naplo_students for select to authenticated
  using (public.naplo_is_teacher(class_id) or public.naplo_sees_student(id));
drop policy if exists naplo_students_ins on public.naplo_students;
create policy naplo_students_ins on public.naplo_students for insert to authenticated
  with check (public.naplo_is_owner(class_id)
              and not exists (select 1 from public.naplo_classes c where c.id = class_id and c.archived));
drop policy if exists naplo_students_upd on public.naplo_students;
create policy naplo_students_upd on public.naplo_students for update to authenticated
  using (public.naplo_is_owner(class_id)) with check (public.naplo_is_owner(class_id));
drop policy if exists naplo_students_del on public.naplo_students;
create policy naplo_students_del on public.naplo_students for delete to authenticated
  using (public.naplo_is_owner(class_id));

-- kapcsolat: a saját, illetve az osztály tanárai látják; törölni a saját vagy az osztályfőnök (létrehozás: RPC)
drop policy if exists naplo_links_read on public.naplo_links;
create policy naplo_links_read on public.naplo_links for select to authenticated
  using (user_id = (select public.naplo_uid()) or public.naplo_is_teacher(class_id));
drop policy if exists naplo_links_del on public.naplo_links;
create policy naplo_links_del on public.naplo_links for delete to authenticated
  using (user_id = (select public.naplo_uid()) or public.naplo_is_owner(class_id));

-- meghívókód: az osztályfőnök látja / visszavonja / törli (létrehozás, beváltás: RPC)
drop policy if exists naplo_invites_read on public.naplo_invites;
create policy naplo_invites_read on public.naplo_invites for select to authenticated
  using (public.naplo_is_owner(class_id));
drop policy if exists naplo_invites_upd on public.naplo_invites;
create policy naplo_invites_upd on public.naplo_invites for update to authenticated
  using (public.naplo_is_owner(class_id)) with check (public.naplo_is_owner(class_id));
drop policy if exists naplo_invites_del on public.naplo_invites;
create policy naplo_invites_del on public.naplo_invites for delete to authenticated
  using (public.naplo_is_owner(class_id));

-- óra: tanárok és kapcsolódók látják (dátum, tantárgy, téma); írni a tantárgy tanára és az osztályfőnök
drop policy if exists naplo_lessons_read on public.naplo_lessons;
create policy naplo_lessons_read on public.naplo_lessons for select to authenticated
  using (public.naplo_is_teacher(class_id) or public.naplo_linked_class(class_id));
drop policy if exists naplo_lessons_ins on public.naplo_lessons;
create policy naplo_lessons_ins on public.naplo_lessons for insert to authenticated
  with check (public.naplo_can_write_subject(subject_id));
drop policy if exists naplo_lessons_upd on public.naplo_lessons;
create policy naplo_lessons_upd on public.naplo_lessons for update to authenticated
  using (public.naplo_can_write_subject(subject_id)) with check (public.naplo_can_write_subject(subject_id));
drop policy if exists naplo_lessons_del on public.naplo_lessons;
create policy naplo_lessons_del on public.naplo_lessons for delete to authenticated
  using (public.naplo_can_write_subject(subject_id));

-- jelenlét és feljegyzés: tanárok mind; szülő/diák csak a saját gyerekéét / sajátját; írni aki az órát írhatja
drop policy if exists naplo_attendance_read on public.naplo_attendance;
create policy naplo_attendance_read on public.naplo_attendance for select to authenticated
  using (public.naplo_is_teacher(class_id) or public.naplo_sees_student(student_id));
drop policy if exists naplo_attendance_ins on public.naplo_attendance;
create policy naplo_attendance_ins on public.naplo_attendance for insert to authenticated
  with check (public.naplo_can_write_lesson(lesson_id));
drop policy if exists naplo_attendance_upd on public.naplo_attendance;
create policy naplo_attendance_upd on public.naplo_attendance for update to authenticated
  using (public.naplo_can_write_lesson(lesson_id)) with check (public.naplo_can_write_lesson(lesson_id));
drop policy if exists naplo_attendance_del on public.naplo_attendance;
create policy naplo_attendance_del on public.naplo_attendance for delete to authenticated
  using (public.naplo_can_write_lesson(lesson_id));

drop policy if exists naplo_notes_read on public.naplo_notes;
create policy naplo_notes_read on public.naplo_notes for select to authenticated
  using (public.naplo_is_teacher(class_id) or public.naplo_sees_student(student_id));
drop policy if exists naplo_notes_ins on public.naplo_notes;
create policy naplo_notes_ins on public.naplo_notes for insert to authenticated
  with check (public.naplo_can_write_lesson(lesson_id));
drop policy if exists naplo_notes_upd on public.naplo_notes;
create policy naplo_notes_upd on public.naplo_notes for update to authenticated
  using (public.naplo_can_write_lesson(lesson_id)) with check (public.naplo_can_write_lesson(lesson_id));
drop policy if exists naplo_notes_del on public.naplo_notes;
create policy naplo_notes_del on public.naplo_notes for delete to authenticated
  using (public.naplo_can_write_lesson(lesson_id));

-- módosítási napló: csak az osztály tanárai olvassák; írni csak a trigger
drop policy if exists naplo_audit_read on public.naplo_audit;
create policy naplo_audit_read on public.naplo_audit for select to authenticated
  using (public.naplo_is_teacher(class_id));

-- ============================================================ jogok: anon semmi; authenticated csak a szükséges oszlopok

revoke all on public.naplo_profiles, public.naplo_classes, public.naplo_teachers, public.naplo_subjects,
              public.naplo_students, public.naplo_links, public.naplo_invites, public.naplo_redeem_fails,
              public.naplo_lessons, public.naplo_attendance, public.naplo_notes, public.naplo_audit
  from anon, authenticated;
grant select on public.naplo_profiles, public.naplo_classes, public.naplo_teachers, public.naplo_subjects,
                public.naplo_students, public.naplo_links, public.naplo_invites,
                public.naplo_lessons, public.naplo_attendance, public.naplo_notes, public.naplo_audit
  to authenticated;
grant insert (user_id, display_name), update (display_name) on public.naplo_profiles to authenticated;
grant update (name, school_year, school, archived), delete on public.naplo_classes to authenticated;
grant delete on public.naplo_teachers to authenticated;
grant insert (class_id, name, teacher_id), update (name, teacher_id), delete on public.naplo_subjects to authenticated;
grant insert (class_id, full_name), update (full_name, active), delete on public.naplo_students to authenticated;
grant delete on public.naplo_links to authenticated;
grant update (revoked), delete on public.naplo_invites to authenticated;
grant insert (class_id, subject_id, date, period, topic), update (subject_id, date, period, topic), delete
  on public.naplo_lessons to authenticated;
grant insert (lesson_id, class_id, student_id, status, late_minutes, justification),
      update (status, late_minutes, justification), delete on public.naplo_attendance to authenticated;
grant insert (lesson_id, class_id, student_id, kind, body), update (body), delete on public.naplo_notes to authenticated;

-- ============================================================ szerverfüggvények (RPC)

-- új osztály: a hívó lesz az osztályfőnök (tulajdonos); felhasználónként legfeljebb 30 saját osztály
create or replace function public.naplo_class_create(p_name text, p_year text default null, p_school text default null)
  returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); cid uuid;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if not exists (select 1 from public.naplo_profiles p where p.user_id = uid) then
    raise exception 'nincs_profil' using errcode = 'P0001';
  end if;
  if (select count(*) from public.naplo_classes c where c.owner_id = uid) >= 30 then
    raise exception 'tul_sok_osztaly' using errcode = 'P0001';
  end if;
  insert into public.naplo_classes (name, school_year, school, owner_id)
    values (p_name, nullif(btrim(coalesce(p_year, '')), ''), p_school, uid) returning id into cid;
  insert into public.naplo_teachers (class_id, user_id, role) values (cid, uid, 'of');
  return cid;
end $$;

-- véletlen kód: 12 karakter a 32 jeles ábécéből (nincs 0/O, 1/I) – egy UUID 12 teljesen véletlen bájtjából (60 bit)
create or replace function public.naplo_new_code() returns text
  language plpgsql volatile set search_path = '' as $$
declare a constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; b bytea; r text := ''; i int;
begin
  b := uuid_send(gen_random_uuid());
  foreach i in array array[0, 1, 2, 3, 4, 5, 10, 11, 12, 13, 14, 15] loop
    r := r || substr(a, (get_byte(b, i) % 32) + 1, 1);
  end loop;
  return r;
end $$;

-- meghívókód készítése (csak az osztályfőnök): 'tanar' (szaktanár), 'szulo' vagy 'diak' (egy diákhoz)
create or replace function public.naplo_invite_create(p_class uuid, p_kind text, p_student uuid default null,
                                                      p_days int default 14, p_uses int default 1)
  returns table (id uuid, code text, expires_at timestamptz, max_uses int)
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); c text; iid uuid; tries int := 0;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if not public.naplo_is_owner(p_class) then raise exception 'nincs_jog' using errcode = '42501'; end if;
  if exists (select 1 from public.naplo_classes x where x.id = p_class and x.archived) then
    raise exception 'archivalt' using errcode = 'P0001';
  end if;
  if p_kind not in ('tanar', 'szulo', 'diak') then raise exception 'hibas_tipus' using errcode = 'P0001'; end if;
  if p_kind = 'tanar' then p_student := null;
  elsif p_student is null or not exists (select 1 from public.naplo_students s where s.id = p_student and s.class_id = p_class) then
    raise exception 'nincs_diak' using errcode = 'P0001';
  end if;
  if (select count(*) from public.naplo_invites v where v.class_id = p_class and not v.revoked
        and v.uses < v.max_uses and v.expires_at > now()) >= 200 then
    raise exception 'tul_sok_kod' using errcode = 'P0001';
  end if;
  loop
    c := public.naplo_new_code();
    begin
      insert into public.naplo_invites (code, class_id, kind, student_id, created_by, expires_at, max_uses)
        values (c, p_class, p_kind, p_student, uid,
                now() + make_interval(days => greatest(1, least(coalesce(p_days, 14), 30))),
                greatest(1, least(coalesce(p_uses, 1), case when p_kind = 'szulo' then 2 when p_kind = 'diak' then 1 else 5 end)))
        returning naplo_invites.id into iid;
      exit;
    exception when unique_violation then
      tries := tries + 1;
      if tries > 5 then raise; end if;
    end;
  end loop;
  return query select v.id, v.code, v.expires_at, v.max_uses from public.naplo_invites v where v.id = iid;
end $$;

-- meghívókód beváltása. Érvénytelen / lejárt / elfogyott kódra NEM hibát ad, hanem status = 'ervenytelen' (így a
-- sikertelen próba naplózása megmarad); felhasználónként óránként 20 sikertelen próba után 'tul_sok_proba' hiba.
-- status: 'ok' | 'ervenytelen' | 'mar_kapcsolva' (már tanár / már kapcsolódik) | 'foglalt' (a diáknak már van diákfiókja)
create or replace function public.naplo_invite_redeem(p_code text)
  returns table (status text, kind text, class_id uuid, student_id uuid, class_name text, student_name text)
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); c text; v public.naplo_invites%rowtype; cname text; sname text;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if not exists (select 1 from public.naplo_profiles p where p.user_id = uid) then
    raise exception 'nincs_profil' using errcode = 'P0001';
  end if;
  delete from public.naplo_redeem_fails f where f.user_id = uid and f.at < now() - interval '1 day';
  if (select count(*) from public.naplo_redeem_fails f where f.user_id = uid and f.at > now() - interval '1 hour') >= 20 then
    raise exception 'tul_sok_proba' using errcode = 'P0001', hint = 'Túl sok sikertelen kódpróba – próbáld újra egy óra múlva.';
  end if;
  c := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  select * into v from public.naplo_invites x where x.code = c for update;
  -- aki már kapcsolódik (pl. a saját, már beváltott kódját írja be újra), az nem „próbálgat”
  if found and not v.revoked then
    if (v.kind = 'tanar' and exists (select 1 from public.naplo_teachers t where t.class_id = v.class_id and t.user_id = uid))
       or (v.kind <> 'tanar' and exists (select 1 from public.naplo_links k where k.student_id = v.student_id and k.user_id = uid)) then
      return query select 'mar_kapcsolva'::text, v.kind, v.class_id, v.student_id,
        (select x.name from public.naplo_classes x where x.id = v.class_id),
        (select s.full_name from public.naplo_students s where s.id = v.student_id);
      return;
    end if;
  end if;
  if not found or v.revoked or v.expires_at <= now() or v.uses >= v.max_uses
     or exists (select 1 from public.naplo_classes x where x.id = v.class_id and x.archived) then
    insert into public.naplo_redeem_fails (user_id) values (uid);
    return query select 'ervenytelen'::text, null::text, null::uuid, null::uuid, null::text, null::text;
    return;
  end if;
  select x.name into cname from public.naplo_classes x where x.id = v.class_id;
  if v.kind = 'tanar' then
    insert into public.naplo_teachers (class_id, user_id, role) values (v.class_id, uid, 'szaktanar');
  else
    select s.full_name into sname from public.naplo_students s where s.id = v.student_id;
    if v.kind = 'diak' and exists (select 1 from public.naplo_links k where k.student_id = v.student_id and k.kind = 'diak') then
      return query select 'foglalt'::text, v.kind, v.class_id, v.student_id, cname, sname; return;
    end if;
    insert into public.naplo_links (student_id, class_id, user_id, kind) values (v.student_id, v.class_id, uid, v.kind);
  end if;
  update public.naplo_invites x set uses = x.uses + 1 where x.id = v.id;
  return query select 'ok'::text, v.kind, v.class_id, v.student_id, cname, sname;
end $$;

-- óra mentése egy lépésben (óra + jelenlét + feljegyzések), a hívó jogaival (RLS) – minden vagy semmi.
-- p: { id?, class_id, subject_id, date, period, topic,
--      attendance: [{ student_id, status, late_minutes, justification }],
--      notes: [{ student_id, kind, body }] }   – a notes a teljes lista: ami nincs benne, az az órából törlődik.
create or replace function public.naplo_lesson_save(p jsonb)
  returns uuid language plpgsql volatile security invoker set search_path = '' as $$
declare lid uuid := nullif(p ->> 'id', '')::uuid; cid uuid := (p ->> 'class_id')::uuid; r jsonb;
begin
  if public.naplo_uid() is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if jsonb_typeof(coalesce(p -> 'attendance', '[]')) <> 'array' or jsonb_typeof(coalesce(p -> 'notes', '[]')) <> 'array'
     or jsonb_array_length(coalesce(p -> 'attendance', '[]')) > 100 or jsonb_array_length(coalesce(p -> 'notes', '[]')) > 600 then
    raise exception 'hibas_adat' using errcode = 'P0001';
  end if;
  if lid is null then
    insert into public.naplo_lessons (class_id, subject_id, date, period, topic)
      values (cid, (p ->> 'subject_id')::uuid, (p ->> 'date')::date, (p ->> 'period')::smallint, p ->> 'topic')
      returning id into lid;
  else
    update public.naplo_lessons l set subject_id = (p ->> 'subject_id')::uuid, date = (p ->> 'date')::date,
           period = (p ->> 'period')::smallint, topic = p ->> 'topic'
     where l.id = lid and l.class_id = cid
       and (l.subject_id, l.date, l.period, coalesce(l.topic, '')) is distinct from
           ((p ->> 'subject_id')::uuid, (p ->> 'date')::date, (p ->> 'period')::smallint, coalesce(public.naplo_clean(p ->> 'topic', 200), ''));
    if not exists (select 1 from public.naplo_lessons l where l.id = lid and l.class_id = cid)
       or not public.naplo_can_write_lesson(lid) then
      raise exception 'nincs_jog' using errcode = '42501';
    end if;
  end if;
  for r in select * from jsonb_array_elements(coalesce(p -> 'attendance', '[]')) loop
    insert into public.naplo_attendance as a (lesson_id, class_id, student_id, status, late_minutes, justification)
      values (lid, cid, (r ->> 'student_id')::uuid, coalesce(r ->> 'status', 'jelen'),
              nullif(r ->> 'late_minutes', '')::smallint, nullif(r ->> 'justification', ''))
      on conflict (lesson_id, student_id) do update
        set status = excluded.status, late_minutes = excluded.late_minutes,
            -- igazolás: ha a kliens nem küldi, a meglévő marad (a trigger csak üres hiányzásnál tesz „igazolásra vár”-t)
            justification = coalesce(nullif(r ->> 'justification', ''), a.justification)
        where (a.status, a.late_minutes, a.justification) is distinct from
              (excluded.status, excluded.late_minutes, coalesce(nullif(r ->> 'justification', ''), a.justification));
  end loop;
  delete from public.naplo_notes n
   where n.lesson_id = lid
     and not exists (select 1 from jsonb_array_elements(coalesce(p -> 'notes', '[]')) x
                      where (x ->> 'student_id')::uuid = n.student_id and x ->> 'kind' = n.kind);
  for r in select * from jsonb_array_elements(coalesce(p -> 'notes', '[]')) loop
    insert into public.naplo_notes as n (lesson_id, class_id, student_id, kind, body)
      values (lid, cid, (r ->> 'student_id')::uuid, r ->> 'kind', coalesce(r ->> 'body', ''))
      on conflict (lesson_id, student_id, kind) do update set body = excluded.body
        where n.body is distinct from public.naplo_clean_body(excluded.body, 500);
  end loop;
  return lid;
end $$;

-- ============================================================ függvényjogok

revoke execute on function public.naplo_uid(), public.naplo_clean(text, int), public.naplo_clean_body(text, int),
  public.naplo_is_teacher(uuid), public.naplo_is_owner(uuid), public.naplo_teacher_of(uuid, uuid),
  public.naplo_can_write_subject(uuid), public.naplo_can_write_lesson(uuid), public.naplo_sees_student(uuid),
  public.naplo_linked_class(uuid), public.naplo_shares_class(uuid), public.naplo_new_code(),
  public.naplo_class_create(text, text, text), public.naplo_invite_create(uuid, text, uuid, int, int),
  public.naplo_invite_redeem(text), public.naplo_lesson_save(jsonb),
  public.naplo_profiles_trg(), public.naplo_classes_trg(), public.naplo_subjects_trg(), public.naplo_students_trg(),
  public.naplo_lessons_trg(), public.naplo_lessons_after_trg(), public.naplo_attendance_trg(), public.naplo_notes_trg(),
  public.naplo_audit_trg()
  from public, anon;
revoke execute on function public.naplo_new_code(),
  public.naplo_profiles_trg(), public.naplo_classes_trg(), public.naplo_subjects_trg(), public.naplo_students_trg(),
  public.naplo_lessons_trg(), public.naplo_lessons_after_trg(), public.naplo_attendance_trg(), public.naplo_notes_trg(),
  public.naplo_audit_trg()
  from authenticated;
-- a szabályokban (RLS) és a triggerekben használt segédeket a belépett szerep futtatja
grant execute on function public.naplo_uid(), public.naplo_clean(text, int), public.naplo_clean_body(text, int),
  public.naplo_is_teacher(uuid), public.naplo_is_owner(uuid), public.naplo_teacher_of(uuid, uuid),
  public.naplo_can_write_subject(uuid), public.naplo_can_write_lesson(uuid), public.naplo_sees_student(uuid),
  public.naplo_linked_class(uuid), public.naplo_shares_class(uuid),
  public.naplo_class_create(text, text, text), public.naplo_invite_create(uuid, text, uuid, int, int),
  public.naplo_invite_redeem(text), public.naplo_lesson_save(jsonb)
  to authenticated;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';
