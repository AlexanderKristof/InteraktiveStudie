-- MiTudi – 📒 Tanári napló (Supabase), 7. kör: 🔔 ÉRTESÍTÉSI KÖZPONT (a fejléc csengője).
--
-- MIT CSINÁL?
--   A naplo.sql … naplo-5.sql-re épülő kiegészítés. Meglévő táblát és függvényt NEM módosít.
--   - A csengő tételeit a szerver SZÁMOLJA a meglévő naplóadatokból (nincs külön „értesítés” tábla, amit írni kellene):
--     naplo_inbox(p_limit) – az utolsó 30 nap újdonságai a belépett felhasználónak, legfeljebb 50 (max. 100) tétel,
--     időrendben (legújabb elöl). A láthatóság PONTOSAN az e-mail-értesítő (naplo-5.sql, naplo_notify_collect) és a
--     napló szabályait követi (naplo_thread_sees, naplo_unread, naplo_excuses_read, naplo_event_sees):
--       szülő:  új üzenet / körüzenet (szálanként egy tétel), elbírált igazolás (elfogadva / elutasítva), új vagy
--               módosult esemény (neki látható, a következő 14 napba eső), új jegy, új feljegyzés, rögzített hiányzás /
--               késés (ha azóta nem javították „jelen”-re);
--       tanár:  új üzenet szülőtől / kollégától (a saját beszélgetéseiben), új beküldött igazolás (csak osztályfőnök),
--               új vagy módosult esemény az osztályában, amelyet egy KOLLÉGA vett fel (a következő 14 napban);
--       diák:   a neki is szóló üzenetek, új jegy, új / módosult esemény (csak a „mindenki” láthatóságú).
--     Csak a kapcsolódás (meghívókód beváltása) / csatlakozás UTÁNI jegy, feljegyzés, hiányzás, esemény számít újnak.
--     Visszaad: a tételhez minimálisan kellő adatot (osztály, diák neve, szál tárgya, esemény címe, tantárgy neve …),
--     üzenetszöveget, jegyértéket, feljegyzésszöveget NEM.
--   - OLVASOTTSÁG a SZERVEREN (kilépés, másik eszköz, böngészőtörlés után is megmarad):
--       naplo_inbox_state (user_id, seen_at): „Mind olvasott” – minden e pillanat előtti tétel olvasott;
--       naplo_inbox_read (user_id, item_key, read_at): egy-egy tétel olvasottra jelölése (60 nap után törlődik).
--     Az üzenetek olvasottsága ezen felül a meglévő naplo_thread_reads-ből jön: ha a felhasználó megnyitja a szálat,
--     a csengőben is olvasott lesz. FORDÍTVA NEM: a csengő „Mind olvasott” gombja NEM jelöli olvasottnak a szálat,
--     mert a szál olvasottságát a tanár is látja („Olvasta: 3 / 5 szülő”) – a csengő nem állíthatja hamisan, hogy a
--     szülő elolvasta az üzenetet. Új üzenet a szálban → új tétel (újra olvasatlan).
--   - naplo_inbox_mark(p_keys, p_all): olvasottnak jelölés (legfeljebb 100 kulcs egyszerre; felhasználónként legfeljebb
--     1000 egyedi jelölés marad meg).
--   - Mindkét táblát csak a függvények érik el (RLS bekapcsolva, szabály nélkül; az anon és az authenticated szerep
--     közvetlenül semmit nem lát / ír). Fiók törlésekor a sorok is törlődnek (kaszkád az auth.users-re).
--   - Jogok: a két függvény security definer, search_path = '', CSAK az authenticated szerep hívhatja; névtelen
--     munkamenet (is_anonymous) a naplo_uid() miatt semmit nem kap.
--   - Az élő üzenetfrissítés (nyitott szálban az új üzenet magától megjelenik) a meglévő RLS-es lekérdezésekkel,
--     lekérdezéssel (polling) működik – ehhez NEM kell Realtime-publikáció és új jog.
--
-- MIKOR FUTTASD?
--   A naplo.sql … naplo-5.sql UTÁN. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.
--   Amíg nincs lefuttatva, a csengő a panelben jelzi, hogy a szerveroldali rész még hiányzik (a napló többi része működik).

begin;

-- ============================================================ táblák

create table if not exists public.naplo_inbox_state (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  seen_at    timestamptz not null default now(),     -- „Mind olvasott”: eddig minden olvasott
  updated_at timestamptz not null default now()
);

create table if not exists public.naplo_inbox_read (
  user_id  uuid not null references auth.users(id) on delete cascade,
  item_key text not null check (char_length(item_key) between 3 and 80),
  read_at  timestamptz not null default now(),
  primary key (user_id, item_key)
);
create index if not exists naplo_inbox_read_at_idx on public.naplo_inbox_read(read_at);

-- a „mi történt az utolsó 30 napban” lekérdezésekhez (a többi index a naplo-5.sql-ben már megvan)
create index if not exists naplo_events_updated_idx on public.naplo_events(updated_at);
create index if not exists naplo_threads_last_idx on public.naplo_threads(last_at);

alter table public.naplo_inbox_state enable row level security;
alter table public.naplo_inbox_read  enable row level security;
-- nincs szabály: csak a security definer függvények érik el
revoke all on public.naplo_inbox_state, public.naplo_inbox_read from public, anon, authenticated;

-- ============================================================ tételek

-- A hívó újdonságai az utolsó 30 napból (legújabb elöl).
--   r_key   egyedi kulcs (olvasottsághoz), pl. 'uz:<szál>:<utolsó üzenet ideje>', 'je:<jegy>'
--   r_kind  uz = üzenet; ie / ir = elfogadott / elutasított igazolás (szülő); ib = beküldött igazolás (osztályfőnök);
--           es / em = új / módosult esemény; je = új jegy; fe = új feljegyzés; hi = hiányzás / késés
--   r_view  't' = tanári nézetbe visz (#/naplo/o/<osztály>/…), 'k' = szülői / diák nézetbe (#/naplo/d/<diák>/…)
--   r_title szál tárgya / esemény címe / tantárgy neve;  r_info: küldő neve / dátum(ok) / feljegyzés típusa / állapot
--   r_extra szál típusa (diak, osztaly, tanari) / esemény típusa / esemény napja;  r_n: olvasatlan üzenetek száma
create or replace function public.naplo_inbox(p_limit int default 50)
  returns table (r_key text, r_kind text, r_at timestamptz, r_class uuid, r_class_name text, r_student uuid,
                 r_student_name text, r_ref uuid, r_view text, r_title text, r_info text, r_extra text, r_n int, r_read boolean)
  language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid();
        since timestamptz := now() - interval '30 days';
        td date := (now() at time zone 'Europe/Budapest')::date;
        seen timestamptz;
        lim int := least(greatest(coalesce(p_limit, 50), 1), 100);
begin
  if uid is null then return; end if;
  select s.seen_at into seen from public.naplo_inbox_state s where s.user_id = uid;
  return query
  with mt as (   -- osztályok, ahol tanár
    select h.class_id, h.joined_at, h.role from public.naplo_teachers h where h.user_id = uid
  ), ml as (     -- kapcsolódó diákok (szülő / diák)
    select k.student_id, k.class_id, k.kind, k.created_at from public.naplo_links k where k.user_id = uid
  ), th as (     -- látható beszélgetések (mint naplo_notify_collect / naplo_unread)
    select t.*, exists (select 1 from mt where mt.class_id = t.class_id) as amt
      from public.naplo_threads t
     where t.last_at > since
       and ((t.kind = 'diak' and (
              (t.teacher_id = uid and exists (select 1 from mt where mt.class_id = t.class_id))
              or exists (select 1 from ml where ml.student_id = t.student_id and (ml.kind = 'szulo' or t.to_student))))
         or (t.kind = 'osztaly'
              and not exists (select 1 from mt where mt.class_id = t.class_id)
              and exists (select 1 from ml join public.naplo_students s on s.id = ml.student_id
                           where ml.class_id = t.class_id and s.active and (ml.kind = 'szulo' or t.to_student)))
         or (t.kind = 'tanari' and uid in (t.teacher_id, t.peer_id) and exists (select 1 from mt where mt.class_id = t.class_id)))
  ), lm as (
    select th.id, max(m.created_at) as last_in,
           count(*) filter (where m.created_at > coalesce(r.read_at, '-infinity'::timestamptz))::int as unread,
           (array_agg(m.author_id order by m.created_at desc))[1] as last_author,
           max(r.read_at) as read_at
      from th
      join public.naplo_messages m on m.thread_id = th.id
      left join public.naplo_thread_reads r on r.thread_id = th.id and r.user_id = uid
     where m.created_at > since and m.author_id is distinct from uid and not m.retracted
     group by th.id
  ), items as (
    -- ✉️ üzenetek: beszélgetésenként egy tétel (az utolsó beérkezett üzenet idejével)
    select 'uz:' || th.id || ':' || floor(extract(epoch from lm.last_in) * 1000)::bigint as k, 'uz'::text as kind, lm.last_in as at,
           th.class_id as cid,
           case when th.kind = 'diak' then th.student_id
                when th.kind = 'osztaly' then (select ml.student_id from ml join public.naplo_students s on s.id = ml.student_id
                                                where ml.class_id = th.class_id and s.active and (ml.kind = 'szulo' or th.to_student)
                                                order by s.full_name, s.id limit 1) end as sid,
           th.id as ref,
           case when th.kind = 'tanari' or (th.kind = 'diak' and th.teacher_id = uid and th.amt) then 't' else 'k' end as vw,
           th.subject as title, (select p.display_name from public.naplo_profiles p where p.user_id = lm.last_author) as info,
           th.kind as extra, lm.unread as n,
           (lm.read_at is not null and lm.read_at >= lm.last_in) as thr_read
      from th join lm on lm.id = th.id
    union all
    -- 📨 szülő: elbírált igazolás
    select 'ig:' || e.id || ':' || e.status, case when e.status = 'elfogadva' then 'ie' else 'ir' end, e.decided_at,
           e.class_id, e.student_id, e.id, 'k', null, e.date_from::text || '/' || e.date_to::text, null, 0, false
      from public.naplo_excuses e
     where e.decided_at > since and e.status in ('elfogadva', 'elutasitva')
       and exists (select 1 from ml where ml.student_id = e.student_id and ml.kind = 'szulo')
    union all
    -- 📨 osztályfőnök: új, még elbírálatlan igazolás
    select 'ib:' || e.id, 'ib', e.created_at, e.class_id, e.student_id, e.id, 't', null,
           e.date_from::text || '/' || e.date_to::text, null, 0, false
      from public.naplo_excuses e join public.naplo_classes c on c.id = e.class_id
     where e.created_at > since and e.status = 'bekuldve' and c.owner_id = uid
       and exists (select 1 from mt where mt.class_id = e.class_id)
    union all
    -- 🗓 szülő / diák: új vagy módosult, neki látható esemény a következő 14 napban
    select 'es:' || v.id || ':' || floor(extract(epoch from v.updated_at) * 1000)::bigint,
           case when v.updated_at > v.created_at + interval '1 minute' then 'em' else 'es' end, v.updated_at,
           v.class_id,
           (select ml.student_id from ml join public.naplo_students s on s.id = ml.student_id
             where ml.class_id = v.class_id and (ml.kind = 'szulo' or v.visibility = 'mindenki') order by s.full_name, s.id limit 1),
           v.id, 'k', v.title, v.kind, v.date::text, 0, false
      from public.naplo_events v
     where v.updated_at > since
       and coalesce(v.date_to, v.date) >= td and v.date <= td + 14
       and not exists (select 1 from mt where mt.class_id = v.class_id)
       and (case when v.updated_at > v.created_at + interval '1 minute' then v.updated_by else v.created_by end) is distinct from uid
       and exists (select 1 from ml where ml.class_id = v.class_id and v.updated_at > ml.created_at
                    and ((ml.kind = 'szulo' and v.visibility in ('szulok', 'mindenki')) or (ml.kind = 'diak' and v.visibility = 'mindenki')))
    union all
    -- 🗓 tanár: kolléga által felvett / módosított esemény az osztályában (a következő 14 napban)
    select 'es:' || v.id || ':' || floor(extract(epoch from v.updated_at) * 1000)::bigint,
           case when v.updated_at > v.created_at + interval '1 minute' then 'em' else 'es' end, v.updated_at,
           v.class_id, null::uuid, v.id, 't', v.title, v.kind, v.date::text, 0, false
      from public.naplo_events v join mt on mt.class_id = v.class_id
     where v.updated_at > since and v.updated_at > mt.joined_at
       and coalesce(v.date_to, v.date) >= td and v.date <= td + 14
       and (case when v.updated_at > v.created_at + interval '1 minute' then v.updated_by else v.created_by end) is distinct from uid
    union all
    -- 🔢 szülő / diák: új jegy (a kapcsolódás után)
    select 'je:' || g.id, 'je', g.created_at, g.class_id, g.student_id, g.id, 'k',
           (select s.name from public.naplo_subjects s where s.id = g.subject_id), g.kind, null, 0, false
      from public.naplo_grades g
     where g.created_at > since
       and exists (select 1 from ml where ml.student_id = g.student_id and g.created_at > ml.created_at)
    union all
    -- 📝 szülő: új feljegyzés
    select 'fe:' || n.id, 'fe', n.created_at, n.class_id, n.student_id, n.id, 'k',
           (select s.name from public.naplo_subjects s where s.id = n.subject_id), n.kind, n.date::text, 0, false
      from public.naplo_notes n
     where n.created_at > since
       and exists (select 1 from ml where ml.student_id = n.student_id and ml.kind = 'szulo' and n.created_at > ml.created_at)
    union all
    -- 🕐 szülő: rögzített hiányzás / késés (a módosítási naplóból; csak ha most is hiányzás / késés)
    select 'hi:' || a.id, 'hi', a.at, a.class_id, a.student_id, a.lesson_id, 'k',
           (select s.name from public.naplo_lessons l join public.naplo_subjects s on s.id = l.subject_id where l.id = a.lesson_id),
           a.new_row ->> 'status', a.new_row ->> 'date', 0, false
      from public.naplo_audit a
     where a.tbl = 'naplo_attendance' and a.at > since
       and a.new_row ->> 'status' in ('hianyzik', 'keses')
       and (a.op = 'INSERT' or (a.op = 'UPDATE' and a.old_row ->> 'status' = 'jelen'))
       and exists (select 1 from ml where ml.student_id = a.student_id and ml.kind = 'szulo' and a.at > ml.created_at)
       and exists (select 1 from public.naplo_attendance x where x.lesson_id = a.lesson_id and x.student_id = a.student_id
                    and x.status <> 'jelen')
  )
  select i.k, i.kind, i.at, i.cid, c.name, i.sid, st.full_name, i.ref, i.vw, i.title, i.info, i.extra, i.n,
         (i.thr_read or (seen is not null and i.at <= seen)
          or exists (select 1 from public.naplo_inbox_read r where r.user_id = uid and r.item_key = i.k))
    from items i
    join public.naplo_classes c on c.id = i.cid
    left join public.naplo_students st on st.id = i.sid
   order by i.at desc, i.k
   limit lim;
end $$;

-- olvasottnak jelölés: p_all = minden eddigi tétel; különben a megadott kulcsok (legfeljebb 100).
-- A beszélgetések olvasottságát (naplo_thread_reads) szándékosan NEM érinti (lásd fent). Visszaad: hány jelölés.
create or replace function public.naplo_inbox_mark(p_keys text[] default null, p_all boolean default false)
  returns int language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); n int := 0;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  -- takarítás: a 60 napnál régebbi jelölések már semmihez nem kellenek (a tételek 30 naposak)
  delete from public.naplo_inbox_read r where r.user_id = uid and r.read_at < now() - interval '60 days';
  if coalesce(p_all, false) then
    insert into public.naplo_inbox_state (user_id, seen_at, updated_at) values (uid, now(), now())
      on conflict (user_id) do update set seen_at = excluded.seen_at, updated_at = excluded.updated_at;
    delete from public.naplo_inbox_read r where r.user_id = uid;   -- a „mind olvasott” időpont mindet lefedi
    return 1;
  end if;
  if p_keys is null or cardinality(p_keys) = 0 then return 0; end if;
  if cardinality(p_keys) > 100 then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  insert into public.naplo_inbox_read (user_id, item_key, read_at)
    select uid, k, now() from (select distinct unnest(p_keys) as k) x
     where k ~ '^[a-z]{2}:[0-9a-f-]{36}(:[0-9a-z]{1,20})?$'
    on conflict (user_id, item_key) do update set read_at = excluded.read_at;
  get diagnostics n = row_count;
  -- felhasználónként legfeljebb 1000 jelölés (a legrégebbiek törlődnek)
  delete from public.naplo_inbox_read r where r.user_id = uid and r.item_key in (
    select x.item_key from public.naplo_inbox_read x where x.user_id = uid order by x.read_at desc, x.item_key offset 1000);
  return n;
end $$;

-- ============================================================ függvényjogok: csak a belépett szerep

revoke execute on function public.naplo_inbox(int), public.naplo_inbox_mark(text[], boolean) from public, anon;
grant execute on function public.naplo_inbox(int), public.naplo_inbox_mark(text[], boolean) to authenticated;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';
