-- MiTudi – 📒 Tanári napló (Supabase), 6. kör: E-MAIL-ÉRTESÍTÉS (összefoglaló levelek).
--
-- MIT CSINÁL?
--   A naplo.sql … naplo-4.sql-re épülő kiegészítés. Meglévő táblát és függvényt NEM módosít (csak néhány indexet ad a
--   meglévő táblákhoz, hogy az „újdonságok az utolsó levél óta” lekérdezés gyors legyen).
--   - naplo_notify_prefs: felhasználónként az értesítési beállítás. Alapból KI (adatvédelem: csak az kap levelet, aki
--     maga kéri). Gyakoriság: '15perc' (legfeljebb negyedóránként egy összefoglaló), 'napi' (naponta egy levél a
--     választott órától – budapesti idő szerint), 'ki'. Kategóriák (c_*): üzenet, igazolás, naptáresemény (alapból BE,
--     ha valaki bekapcsolja az értesítést); jegy, feljegyzés, hiányzás (alapból KI – érzékeny adat).
--     Mindenki csak a SAJÁT sorát látja és írja (RLS); a technikai mezőket (since_at, számlálók) nem írhatja.
--   - naplo_notify_log: értesítési napló – kinek, mikor, hány tétel, milyen állapotban (TARTALOM NÉLKÜL).
--     Csak a szerver (service_role) látja; 90 nap után a gyűjtő függvény magától törli.
--   - Gyűjtés (naplo_notify_claim): az Edge Function (supabase/functions/naplo-ertesito) hívja 15 percenként, a
--     szolgáltatói (service_role) kulccsal. Címzettenként összeszámolja az utolsó levél óta történt újdonságokat –
--     PONTOSAN azokat, amelyeket a felhasználó a naplóban is láthat:
--       szülő:  új üzenet / körüzenet a tanártól (amit még nem olvasott el), elbírált igazolás (elfogadva / elutasítva),
--               új naptáresemény a gyermeke osztályában (csak a neki látható, a következő 14 napba eső), opcionálisan
--               új jegy, új feljegyzés, rögzített hiányzás / késés;
--       tanár:  új üzenet szülőtől / kollégától (a saját beszélgetéseiben), új beküldött igazolás (csak osztályfőnök);
--       diák:   a neki szóló üzenetek (amit a tanár „a diák is lássa” jelöléssel küldött).
--     Visszaad: címzettenként EGY sort (e-mail-cím, név, osztályonkénti DARABSZÁMOK – üzenetszöveg, jegy, feljegyzés,
--     gyermeknév NEM), és egyúttal LEFOGLALJA a küldést (a „mióta” jelző előrelép, a napi számláló nő, a naplóba
--     'folyamatban' sor kerül) – egy tranzakcióban, globális zárral: két párhuzamos futás sem küld dupla levelet.
--     Ha a levél nem ment el, az Edge Function a naplo_notify_done(…, false) hívással visszaadja a lefoglalást
--     (a tételek a következő levélbe kerülnek).
--   - Korlátok (a Gmail napi kb. 500 levelet enged – ebből az Auth-levelek is fogynak!): globálisan legfeljebb
--     p_global_cap (alap: 300, plafon 450) értesítő naponta; címzettenként legfeljebb p_user_cap (alap: 6) levél
--     naponta; a '15perc' gyakoriságnál két levél között legalább 14 perc. Ha a korlát betelt, a tételek megmaradnak,
--     és a következő (másnapi) levélbe kerülnek.
--   - Leiratkozás: naplo_notify_unsubscribe(felhasználó) – az Edge Function hívja a levélben lévő, aláírt
--     leiratkozó link alapján (a felület „🔔 E-mail-értesítések” blokkjában is kikapcsolható).
--   - Fiók törlésekor a beállítás és a napló is törlődik (kaszkád az auth.users-re).
--   - Jogok: a gyűjtő / lezáró / leiratkoztató függvényt CSAK a service_role hívhatja (anon, authenticated, public
--     nem); a beállítástáblát az anon szerep semmilyen formában nem éri el.
--
-- MIKOR FUTTASD?
--   A naplo.sql, naplo-2.sql, naplo-3.sql és naplo-4.sql UTÁN. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.
--   Utána: az Edge Function telepítése és az időzítés (lásd supabase/functions/naplo-ertesito/README.md).
--   Ha a naplo.sql … naplo-4.sql valamelyikét később újra lefuttatod, ezt NEM kell újra futtatni (de nem is árt).

begin;

-- ============================================================ táblák

create table if not exists public.naplo_notify_prefs (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  freq         text not null default 'ki' check (freq in ('15perc', 'napi', 'ki')),
  daily_hour   smallint not null default 16 check (daily_hour between 6 and 21),   -- 'napi': ettől az órától (Budapest)
  c_uzenet     boolean not null default true,     -- új üzenet / körüzenet
  c_igazolas   boolean not null default true,     -- szülő: elbírált igazolás; osztályfőnök: beküldött igazolás
  c_esemeny    boolean not null default true,     -- szülő / diák: új naptáresemény (következő 14 nap)
  c_jegy       boolean not null default false,    -- szülő: új jegy (érzékeny – alapból ki)
  c_feljegyzes boolean not null default false,    -- szülő: új feljegyzés (érzékeny – alapból ki)
  c_hianyzas   boolean not null default false,    -- szülő: rögzített hiányzás / késés (érzékeny – alapból ki)
  since_at     timestamptz not null default now(), -- eddig az időpontig már feldolgoztuk az újdonságokat
  last_sent_at timestamptz,                        -- az utolsó elküldött (lefoglalt) levél ideje
  last_daily   date,                               -- 'napi': melyik napon volt már feldolgozva (Budapest)
  day          date,                               -- a napi számláló napja (Budapest)
  day_count    smallint not null default 0,        -- aznap hány levél ment ennek a címzettnek
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists naplo_notify_prefs_active_idx on public.naplo_notify_prefs(since_at) where freq <> 'ki';

create table if not exists public.naplo_notify_log (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  day         date not null,                                  -- budapesti nap (a napi globális korláthoz)
  window_from timestamptz not null,                           -- a levélbe foglalt időszak
  window_to   timestamptz not null,
  items       int not null default 0,                         -- hány tétel (darabszám, tartalom nélkül)
  status      text not null default 'folyamatban' check (status in ('folyamatban', 'elkuldve', 'hiba')),
  done_at     timestamptz
);
create index if not exists naplo_notify_log_day_idx on public.naplo_notify_log(day, status);
create index if not exists naplo_notify_log_user_idx on public.naplo_notify_log(user_id, created_at desc);
create index if not exists naplo_notify_log_created_idx on public.naplo_notify_log(created_at);

-- a „mi történt X óta” lekérdezésekhez (rövid időablak – index nélkül a teljes táblát olvasná)
create index if not exists naplo_messages_created_idx on public.naplo_messages(created_at);
create index if not exists naplo_excuses_decided_idx on public.naplo_excuses(decided_at) where decided_at is not null;
create index if not exists naplo_excuses_created_idx on public.naplo_excuses(created_at);
create index if not exists naplo_events_created_idx on public.naplo_events(created_at);
create index if not exists naplo_grades_created_idx on public.naplo_grades(created_at);
create index if not exists naplo_notes_created_idx on public.naplo_notes(created_at);
create index if not exists naplo_audit_tbl_at_idx on public.naplo_audit(tbl, at);

-- ============================================================ trigger: technikai mezők

-- létrehozáskor és bekapcsoláskor a „mióta” jelző MOST-ra áll (a régi eseményekről nem jön levélözön);
-- a felhasználó a technikai mezőket amúgy sem írhatja (oszlopjog), ez a service_role-ra is érvényes szabály
create or replace function public.naplo_notify_prefs_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.since_at := now(); new.last_sent_at := null; new.last_daily := null; new.day := null; new.day_count := 0;
    new.created_at := now();
  else
    new.user_id := old.user_id; new.created_at := old.created_at;
    if old.freq = 'ki' and new.freq <> 'ki' then new.since_at := now(); end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_notify_prefs_trg on public.naplo_notify_prefs;
create trigger naplo_notify_prefs_trg before insert or update on public.naplo_notify_prefs
  for each row execute function public.naplo_notify_prefs_trg();

-- ============================================================ RLS és jogok

alter table public.naplo_notify_prefs enable row level security;
alter table public.naplo_notify_log   enable row level security;

drop policy if exists naplo_notify_prefs_read on public.naplo_notify_prefs;
create policy naplo_notify_prefs_read on public.naplo_notify_prefs for select to authenticated
  using (user_id = (select public.naplo_uid()));
drop policy if exists naplo_notify_prefs_ins on public.naplo_notify_prefs;
create policy naplo_notify_prefs_ins on public.naplo_notify_prefs for insert to authenticated
  with check (user_id = (select public.naplo_uid()));
drop policy if exists naplo_notify_prefs_upd on public.naplo_notify_prefs;
create policy naplo_notify_prefs_upd on public.naplo_notify_prefs for update to authenticated
  using (user_id = (select public.naplo_uid())) with check (user_id = (select public.naplo_uid()));
drop policy if exists naplo_notify_prefs_del on public.naplo_notify_prefs;
create policy naplo_notify_prefs_del on public.naplo_notify_prefs for delete to authenticated
  using (user_id = (select public.naplo_uid()));
-- a naplóra nincs szabály: a belépett felhasználó sem látja (csak a service_role, amely megkerüli az RLS-t)

revoke all on public.naplo_notify_prefs, public.naplo_notify_log from anon, authenticated;
grant select, delete on public.naplo_notify_prefs to authenticated;
grant insert (user_id, freq, daily_hour, c_uzenet, c_igazolas, c_esemeny, c_jegy, c_feljegyzes, c_hianyzas),
      update (freq, daily_hour, c_uzenet, c_igazolas, c_esemeny, c_jegy, c_feljegyzes, c_hianyzas)
  on public.naplo_notify_prefs to authenticated;

-- ============================================================ gyűjtés (csak a szerver hívhatja)

-- egy címzett újdonságai a (p_from, p_to] időszakban, osztályonként, a beállított kategóriák szerint.
-- Visszaad: { "n": összes tétel, "classes": [{ "o": "9.B", "uz": 2, "ie": 1, "ir": 0, "ib": 0, "es": 1, "je": 0, "fe": 0, "hi": 0 }] }
--   uz = új üzenet; ie / ir = elfogadott / elutasított igazolás (szülő); ib = beküldött igazolás (osztályfőnök);
--   es = új esemény; je = új jegy; fe = új feljegyzés; hi = rögzített hiányzás / késés. A nulla értékű kulcs elmarad.
-- A láthatóság PONTOSAN a naplo-3.sql / naplo-4.sql szabályait követi (naplo_thread_sees, naplo_unread,
-- naplo_excuses_read, naplo_event_sees), csak a hívó helyett a megadott felhasználóra.
create or replace function public.naplo_notify_collect(p_user uuid, p_from timestamptz, p_to timestamptz,
    p_uzenet boolean default true, p_igazolas boolean default true, p_esemeny boolean default true,
    p_jegy boolean default false, p_feljegyzes boolean default false, p_hianyzas boolean default false)
  returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare res jsonb; td date := (now() at time zone 'Europe/Budapest')::date;
begin
  with x(class_id, k, n) as (
    -- üzenetek: amit a címzett lát, nem ő írta, nincs visszavonva, és még nem olvasta el
    select t.class_id, 'uz', count(*)
      from public.naplo_messages m
      join public.naplo_threads t on t.id = m.thread_id
      left join public.naplo_thread_reads r on r.thread_id = t.id and r.user_id = p_user
     where p_uzenet and m.created_at > p_from and m.created_at <= p_to
       and m.author_id is distinct from p_user and not m.retracted
       and m.created_at > coalesce(r.read_at, '-infinity'::timestamptz)
       and ((t.kind = 'diak' and (
              (t.teacher_id = p_user and exists (select 1 from public.naplo_teachers h where h.class_id = t.class_id and h.user_id = p_user))
              or exists (select 1 from public.naplo_links k where k.student_id = t.student_id and k.user_id = p_user
                          and (k.kind = 'szulo' or t.to_student))))
         or (t.kind = 'osztaly'
              -- a tanár a kollégák körüzeneteiről nem kap értesítést (naplo_unread: nem neki szólnak)
              and not exists (select 1 from public.naplo_teachers h where h.class_id = t.class_id and h.user_id = p_user)
              and exists (select 1 from public.naplo_links k join public.naplo_students s on s.id = k.student_id
                           where k.class_id = t.class_id and k.user_id = p_user and s.active
                             and (k.kind = 'szulo' or t.to_student)))
         or (t.kind = 'tanari' and p_user in (t.teacher_id, t.peer_id)
              and exists (select 1 from public.naplo_teachers h where h.class_id = t.class_id and h.user_id = p_user)))
     group by t.class_id
    union all
    -- szülő: elbírált igazolás (a gyermeke igazolásai – a két szülő ugyanazt látja)
    select e.class_id, case when e.status = 'elfogadva' then 'ie' else 'ir' end, count(*)
      from public.naplo_excuses e
     where p_igazolas and e.decided_at > p_from and e.decided_at <= p_to and e.status in ('elfogadva', 'elutasitva')
       and exists (select 1 from public.naplo_links k where k.student_id = e.student_id and k.user_id = p_user and k.kind = 'szulo')
     group by e.class_id, e.status
    union all
    -- osztályfőnök: új, még elbírálatlan igazolás
    select e.class_id, 'ib', count(*)
      from public.naplo_excuses e join public.naplo_classes c on c.id = e.class_id
     where p_igazolas and e.created_at > p_from and e.created_at <= p_to and e.status = 'bekuldve'
       and c.owner_id = p_user
       and exists (select 1 from public.naplo_teachers h where h.class_id = e.class_id and h.user_id = p_user)
     group by e.class_id
    union all
    -- szülő / diák: új esemény, amely neki látható és a következő 14 napba esik (a tanár nem kap ilyet)
    select v.class_id, 'es', count(*)
      from public.naplo_events v
     where p_esemeny and v.created_at > p_from and v.created_at <= p_to
       and coalesce(v.date_to, v.date) >= td and v.date <= td + 14
       and v.created_by is distinct from p_user
       and ((v.visibility in ('szulok', 'mindenki') and exists (select 1 from public.naplo_links k
              where k.class_id = v.class_id and k.user_id = p_user and k.kind = 'szulo'))
         or (v.visibility = 'mindenki' and exists (select 1 from public.naplo_links k
              where k.class_id = v.class_id and k.user_id = p_user and k.kind = 'diak')))
     group by v.class_id
    union all
    -- szülő: új jegy (opcionális)
    select g.class_id, 'je', count(*)
      from public.naplo_grades g
     where p_jegy and g.created_at > p_from and g.created_at <= p_to
       and exists (select 1 from public.naplo_links k where k.student_id = g.student_id and k.user_id = p_user and k.kind = 'szulo')
     group by g.class_id
    union all
    -- szülő: új feljegyzés (opcionális)
    select n.class_id, 'fe', count(*)
      from public.naplo_notes n
     where p_feljegyzes and n.created_at > p_from and n.created_at <= p_to
       and exists (select 1 from public.naplo_links k where k.student_id = n.student_id and k.user_id = p_user and k.kind = 'szulo')
     group by n.class_id
    union all
    -- szülő: rögzített hiányzás / késés (opcionális) – a módosítási naplóból: új nem-„jelen” sor, vagy „jelen”-ből változott
    select a.class_id, 'hi', count(*)
      from public.naplo_audit a
     where p_hianyzas and a.tbl = 'naplo_attendance' and a.at > p_from and a.at <= p_to
       and a.new_row ->> 'status' in ('hianyzik', 'keses')
       and (a.op = 'INSERT' or (a.op = 'UPDATE' and a.old_row ->> 'status' = 'jelen'))
       and exists (select 1 from public.naplo_links k where k.student_id = a.student_id and k.user_id = p_user and k.kind = 'szulo')
     group by a.class_id
  ), per as (
    select c.name as o, x.class_id,
           jsonb_strip_nulls(jsonb_build_object('o', c.name,
             'uz', nullif(sum(x.n) filter (where x.k = 'uz'), 0), 'ie', nullif(sum(x.n) filter (where x.k = 'ie'), 0),
             'ir', nullif(sum(x.n) filter (where x.k = 'ir'), 0), 'ib', nullif(sum(x.n) filter (where x.k = 'ib'), 0),
             'es', nullif(sum(x.n) filter (where x.k = 'es'), 0), 'je', nullif(sum(x.n) filter (where x.k = 'je'), 0),
             'fe', nullif(sum(x.n) filter (where x.k = 'fe'), 0), 'hi', nullif(sum(x.n) filter (where x.k = 'hi'), 0))) as j,
           sum(x.n) as tot
      from x join public.naplo_classes c on c.id = x.class_id
     group by c.name, x.class_id
  )
  select jsonb_build_object('n', coalesce(sum(per.tot), 0)::int,
                            'classes', coalesce(jsonb_agg(per.j order by per.o, per.class_id), '[]'::jsonb))
    into res from per;
  return res;
end $$;

-- a küldendő levelek kigyűjtése ÉS lefoglalása egy lépésben (lásd fent). Egyszerre csak egy futás dolgozhat
-- (tranzakciós tanácsadó zár); a többi azonnal üres eredményt kap. A legfrissebb 1 percet kihagyja (a még le nem zárt
-- tranzakciók sorai a következő körbe kerülnek), így semmi nem csúszik ki a „mióta” ablakból.
create or replace function public.naplo_notify_claim(p_limit int default 25, p_global_cap int default 300, p_user_cap int default 6)
  returns table (r_log bigint, r_user uuid, r_email text, r_name text, r_freq text, r_items int, r_data jsonb)
  language plpgsql volatile security definer set search_path = '' as $$
declare upto timestamptz := now() - interval '1 minute';
        td date := (now() at time zone 'Europe/Budapest')::date;
        hr int := extract(hour from now() at time zone 'Europe/Budapest')::int;
        left_ int; got int := 0; p record; d jsonb; n int; lid bigint;
begin
  if not pg_try_advisory_xact_lock(hashtext('naplo_notify_claim')) then return; end if;
  -- 90 napnál régebbi naplósorok törlése (adattakarékosság)
  delete from public.naplo_notify_log l where l.created_at < now() - interval '90 days';
  left_ := greatest(least(coalesce(p_global_cap, 300), 450)
                    - (select count(*) from public.naplo_notify_log l where l.day = td and l.status in ('folyamatban', 'elkuldve'))::int, 0);
  if left_ <= 0 or coalesce(p_limit, 0) <= 0 then return; end if;
  for p in
    select s.*, u.email as em, coalesce(f.display_name, '') as dn
      from public.naplo_notify_prefs s
      join auth.users u on u.id = s.user_id
      left join public.naplo_profiles f on f.user_id = s.user_id
     where s.freq <> 'ki' and s.since_at < upto
       and u.email is not null and u.email <> '' and u.email_confirmed_at is not null
       and ((s.freq = '15perc' and (s.last_sent_at is null or s.last_sent_at < now() - interval '14 minutes'))
         or (s.freq = 'napi' and hr >= s.daily_hour and s.last_daily is distinct from td))
       and not (s.day is not distinct from td and s.day_count >= greatest(coalesce(p_user_cap, 6), 1))
     order by s.since_at
     limit 500
     for update of s skip locked
  loop
    d := public.naplo_notify_collect(p.user_id, p.since_at, upto, p.c_uzenet, p.c_igazolas, p.c_esemeny,
                                     p.c_jegy, p.c_feljegyzes, p.c_hianyzas);
    n := coalesce((d ->> 'n')::int, 0);
    if n = 0 then
      -- nincs újdonság: csak az ablak lép előre (napi módban az aznapi feldolgozás is kész)
      update public.naplo_notify_prefs s set since_at = upto,
             last_daily = case when s.freq = 'napi' then td else s.last_daily end
       where s.user_id = p.user_id;
      continue;
    end if;
    exit when left_ <= 0 or got >= p_limit;
    insert into public.naplo_notify_log (user_id, day, window_from, window_to, items, status)
      values (p.user_id, td, p.since_at, upto, n, 'folyamatban') returning id into lid;
    update public.naplo_notify_prefs s set since_at = upto, last_sent_at = now(),
           last_daily = case when s.freq = 'napi' then td else s.last_daily end,
           day_count = case when s.day is not distinct from td then s.day_count + 1 else 1 end, day = td
     where s.user_id = p.user_id;
    left_ := left_ - 1; got := got + 1;
    r_log := lid; r_user := p.user_id; r_email := p.em; r_name := p.dn; r_freq := p.freq; r_items := n; r_data := d;
    return next;
  end loop;
end $$;

-- a lefoglalt levél lezárása: elküldve, vagy hiba esetén visszaadja a lefoglalást (a tételek a következő levélbe
-- kerülnek). Csak 'folyamatban' sort zár le (kétszeri hívás ártalmatlan). Visszaad: lezárta-e.
create or replace function public.naplo_notify_done(p_log bigint, p_ok boolean)
  returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare l record;
begin
  select * into l from public.naplo_notify_log x where x.id = p_log for update;
  if not found or l.status <> 'folyamatban' then return false; end if;
  if coalesce(p_ok, false) then
    update public.naplo_notify_log x set status = 'elkuldve', done_at = now() where x.id = p_log;
  else
    update public.naplo_notify_log x set status = 'hiba', done_at = now() where x.id = p_log;
    -- csak akkor léptetjük vissza, ha azóta nem volt újabb lefoglalás
    update public.naplo_notify_prefs s set since_at = l.window_from,
           day_count = case when s.day is not distinct from l.day then greatest(s.day_count - 1, 0) else s.day_count end,
           last_daily = case when s.freq = 'napi' and s.last_daily is not distinct from l.day then null else s.last_daily end
     where s.user_id = l.user_id and s.since_at = l.window_to;
  end if;
  return true;
end $$;

-- leiratkozás (a levélben lévő, aláírt link alapján – az aláírást az Edge Function ellenőrzi)
create or replace function public.naplo_notify_unsubscribe(p_user uuid)
  returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  update public.naplo_notify_prefs s set freq = 'ki' where s.user_id = p_user and s.freq <> 'ki';
  return exists (select 1 from auth.users u where u.id = p_user);
end $$;

-- ============================================================ függvényjogok: CSAK a service_role

revoke execute on function public.naplo_notify_prefs_trg(),
  public.naplo_notify_collect(uuid, timestamptz, timestamptz, boolean, boolean, boolean, boolean, boolean, boolean),
  public.naplo_notify_claim(int, int, int), public.naplo_notify_done(bigint, boolean), public.naplo_notify_unsubscribe(uuid)
  from public, anon, authenticated;
grant execute on function
  public.naplo_notify_collect(uuid, timestamptz, timestamptz, boolean, boolean, boolean, boolean, boolean, boolean),
  public.naplo_notify_claim(int, int, int), public.naplo_notify_done(bigint, boolean), public.naplo_notify_unsubscribe(uuid)
  to service_role;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';
