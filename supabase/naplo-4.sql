-- MiTudi – 📒 Tanári napló (Supabase), 5. kör: NAPTÁR és KIMUTATÁSOK.
--
-- MIT CSINÁL?
--   A naplo.sql, naplo-2.sql és naplo-3.sql-re épülő kiegészítés. Meglévő függvényt, táblát NEM módosít (csak újakat
--   hoz létre), így a korábbi fájlok újrafuttatása után ezt nem kell feltétlenül újra futtatni – de nem is árt.
--   - naplo_events: az osztály naptárának eseményei. Dátum (több napos eseménynél utolsó nap is), opcionális kezdés /
--     befejezés idő (csak egynapos eseménynél), típus, cím, leírás, opcionálisan tantárgy (ugyanabból az osztályból –
--     összetett idegen kulccsal), láthatóság:
--       'tanarok' – csak az osztály tanárai;  'szulok' – tanárok és szülők;  'mindenki' – a diákfiókok is.
--     Típusok: dolgozat, témazáró, szóbeli felelés, házi feladat határidő, kirándulás, szülői értekezlet, fogadóóra,
--     ünnepség, tanítási szünet, egyéb.
--   - Ki írhat? (szigorú, a naplo_can_write_event dönti el, archivált osztályba senki)
--       Osztályfőnök: bármilyen eseményt (az osztály naptára az ő felelőssége: kirándulás, szülői értekezlet, szünet …).
--       Szaktanár: CSAK számonkérést és határidőt (dolgozat, témazáró, szóbeli felelés, házi feladat határidő), és CSAK a
--         saját tantárgyához kötve. Indok: a szaktanár az osztály életét érintő közös eseményeket (kirándulás, értekezlet,
--         szünet) nem írhatja át; a tantárgy nélküli számonkérés pedig nem követhető vissza (kié? melyik órán?), és a
--         kolléga tantárgyába sem írhat. A szaktanár a saját tantárgyához kötött számonkérést akkor is módosíthatja,
--         ha azt az osztályfőnök vette fel – és fordítva (a módosítási naplóban látszik, ki tette).
--       Szülő, diák: soha (csak olvas).
--   - Ki olvashat? Az osztály tanárai mindent; a szülő a saját gyereke osztályának 'szulok' és 'mindenki' eseményeit; a
--     diákfiók csak a 'mindenki' eseményeket. Idegen osztályét senki. A névtelen munkamenet és az anon szerep semmit.
--   - Korlátok: osztályonként legfeljebb 1500 esemény; felhasználónként óránként legfeljebb 60 új esemény
--     ('tul_sok_esemeny'). Cím legfeljebb 120, leírás 1000 karakter; több napos esemény legfeljebb 62 napos.
--   - Módosítási napló: minden esemény felvétele / módosítása / törlése a naplo_audit táblába kerül (saját triggerrel:
--     naplo_events_audit_trg). Az osztály törlésekor az események is törlődnek (kaszkád, naplózás nélkül), a tantárgy
--     törlésekor a hozzá kötött események is.
--   - Dupla dolgozat: a felület FIGYELMEZTET (nem tilt), ha egy napra már legalább 2 dolgozat / témazáró van kiírva –
--     a tanár minden eseményt lát, ehhez a (class_id, date) index elég.
--   - Kimutatások (összesítő szerverfüggvények, security definer, jogosultság-ellenőrzéssel; egy-egy jsonb értéket adnak
--     vissza, így a PostgREST 1000 soros korlátja sem vágja le őket):
--       naplo_stats_attendance(osztály, tól, ig) → diákonként és tantárgyanként: órák száma, hiányzás (igazolt /
--         igazolatlan / igazolásra vár), késés (db, perc); tantárgyanként a megtartott órák száma.
--       naplo_stats_notes(osztály, tól, ig)      → diákonként, tantárgyanként, kategóriánként a feljegyzések száma.
--       naplo_stats_grades(osztály, tól, ig)     → diákonként, tantárgyanként az évközi osztályzatok száma, súlyozott
--         összege és eloszlása (1–5); a szöveges értékelés nem számít bele.
--     Ki mit kap? Osztályfőnök: az egész osztályt, minden tantárgyat. Szaktanár: csak a saját tantárgyait (amelyeknek ő a
--     tanára). Szülő / diák: csak a saját diákja sorait. Más: 'nincs_jog'. Az időszak legfeljebb 400 nap ('hibas_idoszak').
--     (A jelenlét RLS-e szerint a szaktanár az osztály minden jelenléti sorát látja – a kimutatás ennél szigorúbb.)
--
-- MIKOR FUTTASD?
--   A naplo.sql, naplo-2.sql és naplo-3.sql UTÁN (futtatási sorrend: naplo.sql → naplo-2.sql → naplo-3.sql → naplo-4.sql).
--   Többször is futtatható (idempotens). A js/naplo.js „🗓 Naptár” és „📊 Kimutatások” füle csak ezzel működik;
--   nélküle a napló többi része változatlanul megy.
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.
--
-- ELŐKÉSZÍTÉS A KÖVETKEZŐ KÖRHÖZ (e-mail-értesítés):
--   - A naplo_events új / módosított 'szulok' vagy 'mindenki' soraira adatbázis-webhook → Edge Function, amely a
--     címzetteket (az osztály szülői / diákfiókjai) szolgáltatói kulccsal gyűjti ki, és összevont levelet küld
--     (pl. „holnap dolgozat”). A created_at / updated_at alapján a már kiküldöttről nem kell újra levél.

begin;

-- ============================================================ tábla

create table if not exists public.naplo_events (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.naplo_classes(id) on delete cascade,
  subject_id  uuid,                                                     -- nem kötelező (szaktanárnál kötelező: szabály)
  date        date not null check (date between date '2000-01-01' and date '2100-12-31'),
  date_to     date,                                                     -- több napos esemény utolsó napja
  start_time  time,
  end_time    time,
  kind        text not null check (kind in ('dolgozat', 'temazaro', 'szobeli', 'hazi', 'kirandulas', 'szuloi',
                                            'fogadoora', 'unnepseg', 'szunet', 'egyeb')),
  title       text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  visibility  text not null default 'mindenki' check (visibility in ('tanarok', 'szulok', 'mindenki')),
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_by  uuid references auth.users(id) on delete set null,
  updated_at  timestamptz not null default now(),
  -- a tantárgy ugyanabból az osztályból való; a tantárgy törlésekor a hozzá kötött események is törlődnek
  foreign key (subject_id, class_id) references public.naplo_subjects(id, class_id) on delete cascade,
  check (date_to is null or (date_to > date and date_to - date <= 62)),
  check (date_to is null or (start_time is null and end_time is null)),  -- idő csak egynapos eseménynél
  check (end_time is null or (start_time is not null and end_time > start_time))
);
create index if not exists naplo_events_class_date_idx on public.naplo_events(class_id, date);
create index if not exists naplo_events_subject_idx on public.naplo_events(subject_id);
create index if not exists naplo_events_creator_idx on public.naplo_events(created_by, created_at);

-- ============================================================ jogosultsági segédek

-- írhatja-e az eseményt (a régi és az új sorra is ellenőrizzük): osztályfőnök bármit; szaktanár csak számonkérést /
-- határidőt a saját tantárgyához; archivált osztályba senki
create or replace function public.naplo_can_write_event(p_class uuid, p_subject uuid, p_kind text) returns boolean
  language sql stable security definer set search_path = '' as $$
  select public.naplo_uid() is not null and (
    exists (select 1 from public.naplo_classes c
             where c.id = p_class and not c.archived and c.owner_id = public.naplo_uid()
               and public.naplo_is_teacher(p_class))
    or (p_kind in ('dolgozat', 'temazaro', 'szobeli', 'hazi') and p_subject is not null
        and exists (select 1 from public.naplo_subjects s where s.id = p_subject and s.class_id = p_class)
        and public.naplo_can_write_subject(p_subject)))
$$;

-- láthatja-e az eseményt: tanár mindent; szülő a 'szulok' / 'mindenki' eseményt; diákfiók csak a 'mindenki' eseményt
create or replace function public.naplo_event_sees(p_class uuid, p_visibility text) returns boolean
  language sql stable security definer set search_path = '' as $$
  select public.naplo_uid() is not null and (
    public.naplo_is_teacher(p_class)
    or (p_visibility in ('szulok', 'mindenki') and exists (select 1 from public.naplo_links k
          where k.class_id = p_class and k.user_id = public.naplo_uid() and k.kind = 'szulo'))
    or (p_visibility = 'mindenki' and exists (select 1 from public.naplo_links k
          where k.class_id = p_class and k.user_id = public.naplo_uid() and k.kind = 'diak')))
$$;

-- ============================================================ triggerek

-- szöveg tisztítása, ki rögzítette (nem hamisítható), az osztály nem változhat; darabszám- és sebességkorlát
create or replace function public.naplo_events_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  new.title := public.naplo_clean(new.title, 120);
  new.description := public.naplo_clean_body(new.description, 1000);
  if new.date_to is not null and new.date_to <= new.date then new.date_to := null; end if;
  if tg_op = 'INSERT' then
    if (select count(*) from public.naplo_events e where e.class_id = new.class_id) >= 1500 then
      raise exception 'tul_sok_esemeny' using errcode = 'P0001', hint = 'Egy osztályban legfeljebb 1500 esemény lehet.';
    end if;
    if public.naplo_uid() is not null and (select count(*) from public.naplo_events e
          where e.created_by = public.naplo_uid() and e.created_at > now() - interval '1 hour') >= 60 then
      raise exception 'tul_sok_esemeny' using errcode = 'P0001', hint = 'Óránként legfeljebb 60 új esemény.';
    end if;
    new.created_by := public.naplo_uid(); new.created_at := now();
  else
    new.class_id := old.class_id; new.created_by := old.created_by; new.created_at := old.created_at;
  end if;
  new.updated_by := coalesce(public.naplo_uid(), new.updated_by); new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_events_trg on public.naplo_events;
create trigger naplo_events_trg before insert or update on public.naplo_events
  for each row execute function public.naplo_events_trg();

-- módosítási napló (a meglévő naplo_audit_trg-t NEM módosítjuk, hogy a korábbi fájlok újrafuttatása ne rontsa el);
-- a csak időbélyeges változást és a törölt osztály miatti kaszkádtörlést nem naplózza
create or replace function public.naplo_events_audit_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare o jsonb; n jsonb; c uuid; ign text[] := array['updated_at', 'updated_by'];
begin
  if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then n := to_jsonb(new); end if;
  if tg_op = 'UPDATE' and (o - ign) = (n - ign) then return null; end if;
  c := (coalesce(n, o) ->> 'class_id')::uuid;
  if not exists (select 1 from public.naplo_classes x where x.id = c) then return null; end if;
  insert into public.naplo_audit (class_id, student_id, lesson_id, tbl, op, old_row, new_row, actor)
    values (c, null, null, tg_table_name, tg_op, o, n, auth.uid());
  return null;
end $$;
drop trigger if exists naplo_events_audit_trg on public.naplo_events;
create trigger naplo_events_audit_trg after insert or update or delete on public.naplo_events
  for each row execute function public.naplo_events_audit_trg();

-- ============================================================ RLS

alter table public.naplo_events enable row level security;

drop policy if exists naplo_events_read on public.naplo_events;
create policy naplo_events_read on public.naplo_events for select to authenticated
  using (public.naplo_event_sees(class_id, visibility));
drop policy if exists naplo_events_ins on public.naplo_events;
create policy naplo_events_ins on public.naplo_events for insert to authenticated
  with check (public.naplo_can_write_event(class_id, subject_id, kind));
drop policy if exists naplo_events_upd on public.naplo_events;
create policy naplo_events_upd on public.naplo_events for update to authenticated
  using (public.naplo_can_write_event(class_id, subject_id, kind))
  with check (public.naplo_can_write_event(class_id, subject_id, kind));
drop policy if exists naplo_events_del on public.naplo_events;
create policy naplo_events_del on public.naplo_events for delete to authenticated
  using (public.naplo_can_write_event(class_id, subject_id, kind));

-- ============================================================ jogok: anon semmi; authenticated csak a szükséges oszlopok

revoke all on public.naplo_events from anon, authenticated;
grant select on public.naplo_events to authenticated;
grant insert (class_id, subject_id, date, date_to, start_time, end_time, kind, title, description, visibility),
      update (subject_id, date, date_to, start_time, end_time, kind, title, description, visibility), delete
  on public.naplo_events to authenticated;

-- ============================================================ kimutatások (RPC)

-- közös ellenőrzés: belépett-e, köze van-e az osztályhoz, jó-e az időszak. Visszaad: 'of' | 'tanar' | 'kapcsolt'.
create or replace function public.naplo_stats_check(p_class uuid, p_from date, p_to date) returns text
  language plpgsql stable security definer set search_path = '' as $$
begin
  if public.naplo_uid() is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 400 then
    raise exception 'hibas_idoszak' using errcode = 'P0001';
  end if;
  if public.naplo_is_owner(p_class) and public.naplo_is_teacher(p_class) then return 'of'; end if;
  if public.naplo_is_teacher(p_class) then return 'tanar'; end if;
  if public.naplo_linked_class(p_class) then return 'kapcsolt'; end if;
  raise exception 'nincs_jog' using errcode = '42501';
end $$;

-- látja-e a kimutatásban a sort: osztályfőnök mindet; szaktanár a saját tantárgyáét; szülő / diák a saját diákjáét
create or replace function public.naplo_stats_row(p_role text, p_subject uuid, p_student uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select p_role = 'of'
      or (p_role = 'tanar' and exists (select 1 from public.naplo_subjects s
                                        where s.id = p_subject and s.teacher_id = public.naplo_uid()))
      or exists (select 1 from public.naplo_links k where k.student_id = p_student and k.user_id = public.naplo_uid())
$$;

-- mulasztás: { rows: [{ s, t, n, h, ig, il, va, k, km }], lessons: [{ t, n }] }
--   s = diák, t = tantárgy, n = órák (jelenléti sorok), h = hiányzott óra, ig / il / va = ebből igazolt / igazolatlan /
--   igazolásra vár, k = késések száma, km = késés perc összesen; lessons: tantárgyanként a megtartott órák száma
create or replace function public.naplo_stats_attendance(p_class uuid, p_from date, p_to date) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare r text := public.naplo_stats_check(p_class, p_from, p_to); res jsonb;
begin
  with a as (
    select x.* from public.naplo_attendance x
     where x.class_id = p_class and x.date between p_from and p_to
       and public.naplo_stats_row(r, x.subject_id, x.student_id))
  select jsonb_build_object(
    'rows', coalesce((select jsonb_agg(jsonb_build_object('s', g.student_id, 't', g.subject_id, 'n', g.n, 'h', g.h,
                        'ig', g.ig, 'il', g.il, 'va', g.va, 'k', g.k, 'km', g.km) order by g.student_id, g.subject_id)
                      from (select a.student_id, a.subject_id, count(*) as n,
                                   count(*) filter (where a.status = 'hianyzik') as h,
                                   count(*) filter (where a.status = 'hianyzik' and a.justification = 'igazolt') as ig,
                                   count(*) filter (where a.status = 'hianyzik' and a.justification = 'igazolatlan') as il,
                                   count(*) filter (where a.status = 'hianyzik' and coalesce(a.justification, 'varakozik') = 'varakozik') as va,
                                   count(*) filter (where a.status = 'keses') as k,
                                   coalesce(sum(a.late_minutes) filter (where a.status = 'keses'), 0) as km
                              from a group by a.student_id, a.subject_id) g), '[]'::jsonb),
    'lessons', coalesce((select jsonb_agg(jsonb_build_object('t', l.subject_id, 'n', l.n) order by l.subject_id)
                         from (select a.subject_id, count(distinct a.lesson_id) as n from a group by a.subject_id) l), '[]'::jsonb))
    into res;
  return res;
end $$;

-- feljegyzések: [{ s, t, k, n }] – diák, tantárgy, kategória, darab
create or replace function public.naplo_stats_notes(p_class uuid, p_from date, p_to date) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare r text := public.naplo_stats_check(p_class, p_from, p_to);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('s', g.student_id, 't', g.subject_id, 'k', g.kind, 'n', g.n)
                                    order by g.student_id, g.subject_id, g.kind)
                     from (select x.student_id, x.subject_id, x.kind, count(*) as n
                             from public.naplo_notes x
                            where x.class_id = p_class and x.date between p_from and p_to
                              and public.naplo_stats_row(r, x.subject_id, x.student_id)
                            group by x.student_id, x.subject_id, x.kind) g), '[]'::jsonb);
end $$;

-- jegyek (csak évközi osztályzat): [{ s, t, n, ws, w, d: [db1, db2, db3, db4, db5] }]
--   ws = Σ(jegy × súly), w = Σ súly → súlyozott átlag = ws / w
create or replace function public.naplo_stats_grades(p_class uuid, p_from date, p_to date) returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare r text := public.naplo_stats_check(p_class, p_from, p_to);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('s', g.student_id, 't', g.subject_id, 'n', g.n, 'ws', g.ws, 'w', g.w,
                                    'd', jsonb_build_array(g.d1, g.d2, g.d3, g.d4, g.d5)) order by g.student_id, g.subject_id)
                     from (select x.student_id, x.subject_id, count(*) as n, sum(x.value * x.weight) as ws, sum(x.weight) as w,
                                  count(*) filter (where x.value = 1) as d1, count(*) filter (where x.value = 2) as d2,
                                  count(*) filter (where x.value = 3) as d3, count(*) filter (where x.value = 4) as d4,
                                  count(*) filter (where x.value = 5) as d5
                             from public.naplo_grades x
                            where x.class_id = p_class and x.date between p_from and p_to
                              and x.kind = 'evkozi' and x.value is not null
                              and public.naplo_stats_row(r, x.subject_id, x.student_id)
                            group by x.student_id, x.subject_id) g), '[]'::jsonb);
end $$;

-- ============================================================ függvényjogok

revoke execute on function public.naplo_can_write_event(uuid, uuid, text), public.naplo_event_sees(uuid, text),
  public.naplo_events_trg(), public.naplo_events_audit_trg(),
  public.naplo_stats_check(uuid, date, date), public.naplo_stats_row(text, uuid, uuid),
  public.naplo_stats_attendance(uuid, date, date), public.naplo_stats_notes(uuid, date, date), public.naplo_stats_grades(uuid, date, date)
  from public, anon;
revoke execute on function public.naplo_events_trg(), public.naplo_events_audit_trg(),
  public.naplo_stats_check(uuid, date, date), public.naplo_stats_row(text, uuid, uuid)
  from authenticated;
-- a szabályokban (RLS) használt segédeket és a kimutatásokat a belépett szerep futtatja
grant execute on function public.naplo_can_write_event(uuid, uuid, text), public.naplo_event_sees(uuid, text),
  public.naplo_stats_attendance(uuid, date, date), public.naplo_stats_notes(uuid, date, date), public.naplo_stats_grades(uuid, date, date)
  to authenticated;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';
