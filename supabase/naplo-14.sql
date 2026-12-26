-- MiTudi – 📒 Tanári napló, 14. kör: 📷 KÉP AZ ÜZENETEKBEN és 🅼 MÁSODIK SZÖVEGES MINŐSÍTÉSI SKÁLA (kiv / jó / mgf / gyt / nfm).
--
-- Futtatás: Supabase → SQL Editor → az egész fájl → Run. Előfeltétel: naplo.sql … naplo-7.sql, naplo-9.sql,
-- naplo-10.sql és naplo-11.sql (a naplo-8.sql, naplo-12.sql, naplo-13.sql nem kell hozzá). Többször is lefuttatható
-- (idempotens). Ha ez a fájl még nincs futtatva, a felület enélkül is működik: üzenetet ugyanúgy lehet küldeni, csak
-- képet nem (a 📎 gomb ezt jelzi), és a tantárgyaknál csak a törvényi négyszintű skála (KT / JT / MT / FSZ) választható.
--
-- 1) 📷 KÉP AZ ÜZENETBEN (naplo_message_images): a tanár, a szülő (és ahol írhat, bárki, aki az üzenetet küldi)
--    a SAJÁT üzenetéhez legfeljebb 4 képet csatolhat. A képet a böngésző kicsinyíti (hosszabb oldal ≤ 1600 px) és
--    tömöríti (WebP, ennek híján JPEG; cél ≈ 350 KB), ide már a kész kép kerül base64 szövegként (data).
--    - Olvasni PONTOSAN az olvashatja, aki az üzenetet: ugyanaz a naplo_thread_sees() segédfüggvény, mint a
--      naplo_messages olvasási szabályánál (nincs párhuzamos láthatósági logika).
--    - Írni (insert) csak az üzenet szerzője, az elküldéstől számított 10 percen belül, ha a beszélgetésbe most is
--      írhat (naplo_thread_can_post: archivált osztályba senki), és üzenetenként legfeljebb 4 képet ('tul_sok_kep').
--      A thread_id / class_id / created_by / created_at / bytes oszlopot a trigger tölti ki (a kliens nem adhatja meg).
--    - Ellenőrzés: mime image/webp | image/jpeg | image/png, és a fájl eleje (aláírása) is ennek felel meg
--      ('hibas_kep'); a kép legfeljebb 500 KB ('tul_nagy_kep'); szélesség / magasság 1–4096 px.
--    - Módosítani nem lehet; törölni sem külön: az üzenet visszavonásakor (naplo_message_retract) a képei is
--      törlődnek, az üzenet / beszélgetés / osztály törlésekor pedig a kaszkád viszi.
--    - A lista gyors marad: a kliens először csak a képek adatait kéri (id, méret, darabszám), a data oszlopot csak
--      akkor, amikor a bélyegkép a képernyőre ér.
--    - E-mail-értesítő (naplo_notify_collect, naplo-11.sql): képet NEM küld, csak megemlíti: „📷 1 kép” (új 'kp' kulcs,
--      a levél újdonság-számába nem számít bele). A naplo-ertesito Edge Function új változata írja ki; a régi
--      változat a 'kp' kulcsot egyszerűen figyelmen kívül hagyja.
--
-- 2) 🅼 MÁSODIK SZÖVEGES SKÁLA (a KRÉTA „minősítés” skálája, legjobbtól lefelé):
--      kiv – Kiválóan megfelelt · jó – Jól megfelelt · mgf – Megfelelt · gyt – Gyengén teljesített · nfm – Nem felelt meg
--    - naplo_subjects.text_scale: 'nkt4' (alap: a törvényi KT / JT / MT / FSZ) vagy 'mf5' (az új, ötszintű).
--      Tantárgyanként választható (📚 Tantárgyak fül); írhatja, aki a tantárgy nevét (a meglévő RLS).
--    - naplo_grades.text_grade új kulcsai: m_kiv, m_jo, m_mgf, m_gyt, m_nfm (a meglévő 'megfelelt' kulccsal nem
--      ütköznek). A régi kulcsok és a piros / fekete pont változatlanok. Az átlagba egyik szöveges skála sem számít.
--    - 🔒 Évfolyamszabály (naplo_grades_evf_trg, naplo-11.sql) – a döntés:
--        * évközi jegy: mindkét szöveges skála minden évfolyamon adható (a meglévő szabályok szerint);
--        * 1–2. évfolyam félévi / év végi minősítés: a törvényi négyszintű skála mindig jó; az új skála csak akkor,
--          ha a tantárgy text_scale-je 'mf5' (a tanár így döntött) – különben 'evfolyam_szabaly';
--        * 3. évfolyamtól: nincs új megkötés (évközben, félévkor és év végén is adható, mint eddig a szöveges).
--      Mint eddig: csak az ÚJ vagy MÓDOSÍTOTT értéket ellenőrzi (a skála visszaváltása nem rontja el a régi jegyeket).
--
-- FONTOS: ha a naplo-10.sql-t ÚJRA lefuttatod, az visszaállítja a text_grade régi ellenőrzését – utána ezt a fájlt is
-- futtasd le újra (ha már van új skálás jegy, a naplo-10.sql újrafuttatása hibát ad; ilyenkor elég ez a fájl).

begin;

-- ============================================================ 1) 📷 képek az üzenetekben

create table if not exists public.naplo_message_images (
  id         uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.naplo_messages(id) on delete cascade,
  thread_id  uuid not null,
  class_id   uuid not null,
  mime       text not null check (mime in ('image/webp', 'image/jpeg', 'image/png')),
  data       text not null check (char_length(data) between 8 and 700000),   -- base64, „data:” előtag nélkül
  bytes      int not null default 0 check (bytes between 0 and 512000),      -- a kép mérete (≤ 500 KB)
  width      smallint not null check (width between 1 and 4096),
  height     smallint not null check (height between 1 and 4096),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (thread_id, class_id) references public.naplo_threads(id, class_id) on delete cascade
);
create index if not exists naplo_message_images_msg_idx on public.naplo_message_images(message_id);
create index if not exists naplo_message_images_thread_idx on public.naplo_message_images(thread_id, created_at);

-- beszúrás: a szerző, 10 percen belül, legfeljebb 4 kép / üzenet; az üzenetből tölti ki a beszélgetést és az osztályt
create or replace function public.naplo_message_images_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); m record; b bytea;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  -- az üzenet sora zárolva: két egyszerre küldött kép se lépje túl a 4-es korlátot
  select x.id, x.thread_id, x.class_id, x.author_id, x.created_at, x.retracted into m
    from public.naplo_messages x where x.id = new.message_id for update;
  if not found or m.author_id is distinct from uid or not public.naplo_thread_can_post(m.thread_id) then
    raise exception 'nincs_jog' using errcode = '42501';
  end if;
  if m.retracted then raise exception 'visszavonva' using errcode = 'P0001'; end if;
  if m.created_at < now() - interval '10 minutes' then raise exception 'lejart_kep' using errcode = 'P0001'; end if;
  if (select count(*) from public.naplo_message_images i where i.message_id = m.id) >= 4 then
    raise exception 'tul_sok_kep' using errcode = 'P0001', hint = 'Üzenetenként legfeljebb 4 kép csatolható.';
  end if;
  begin
    b := decode(new.data, 'base64');
  exception when others then
    raise exception 'hibas_kep' using errcode = 'P0001';
  end;
  if octet_length(b) > 512000 then raise exception 'tul_nagy_kep' using errcode = 'P0001', hint = 'Egy kép legfeljebb 500 KB lehet.'; end if;
  if not ((new.mime = 'image/webp' and substring(b from 1 for 4) = '\x52494646'::bytea and substring(b from 9 for 4) = '\x57454250'::bytea)
       or (new.mime = 'image/jpeg' and substring(b from 1 for 3) = '\xffd8ff'::bytea)
       or (new.mime = 'image/png' and substring(b from 1 for 8) = '\x89504e470d0a1a0a'::bytea)) then
    raise exception 'hibas_kep' using errcode = 'P0001';
  end if;
  new.thread_id := m.thread_id; new.class_id := m.class_id; new.created_by := uid; new.created_at := now();
  new.bytes := octet_length(b);
  return new;
end $$;
drop trigger if exists naplo_message_images_trg on public.naplo_message_images;
create trigger naplo_message_images_trg before insert on public.naplo_message_images
  for each row execute function public.naplo_message_images_trg();

-- visszavont üzenet: a képei is törlődnek (a szöveghez hasonlóan)
create or replace function public.naplo_messages_img_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if new.retracted and not old.retracted then
    delete from public.naplo_message_images i where i.message_id = new.id;
  end if;
  return null;
end $$;
drop trigger if exists naplo_messages_img_trg on public.naplo_messages;
create trigger naplo_messages_img_trg after update of retracted on public.naplo_messages
  for each row execute function public.naplo_messages_img_trg();

alter table public.naplo_message_images enable row level security;
revoke all on public.naplo_message_images from public, anon, authenticated;
grant select, insert (message_id, mime, data, width, height) on public.naplo_message_images to authenticated;
-- olvasás: aki az üzenetet látja (ugyanaz a segédfüggvény, mint a naplo_messages_read szabálynál)
drop policy if exists naplo_message_images_read on public.naplo_message_images;
create policy naplo_message_images_read on public.naplo_message_images for select to authenticated
  using (public.naplo_thread_sees(thread_id));
-- írás: a többit a trigger ellenőrzi (szerző, 10 perc, 4 kép, formátum, méret)
drop policy if exists naplo_message_images_ins on public.naplo_message_images;
create policy naplo_message_images_ins on public.naplo_message_images for insert to authenticated
  with check (created_by = (select public.naplo_uid()) and public.naplo_thread_can_post(thread_id));

-- 📧 e-mail-értesítő: a naplo-11.sql változata, egyetlen bővítéssel – az olvasatlan üzenetek képeinek száma ('kp')
create or replace function public.naplo_notify_collect(p_user uuid, p_from timestamptz, p_to timestamptz,
    p_uzenet boolean default true, p_igazolas boolean default true, p_esemeny boolean default true,
    p_jegy boolean default false, p_feljegyzes boolean default false, p_hianyzas boolean default false)
  returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare res jsonb; td date := (now() at time zone 'Europe/Budapest')::date;
begin
  with um as (
    -- üzenetek: amit a címzett lát, nem ő írta, nincs visszavonva, és még nem olvasta el (a naplo-11.sql feltételei)
    select m.id, t.class_id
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
         or (t.kind = 'csoport'
              -- 👥 csoportüzenet (naplo-11.sql): mint a körüzenet, de csak a rögzített címzettek szüleinek / diákjainak
              and not exists (select 1 from public.naplo_teachers h where h.class_id = t.class_id and h.user_id = p_user)
              and exists (select 1 from public.naplo_thread_students ts
                            join public.naplo_links k on k.student_id = ts.student_id
                            join public.naplo_students s on s.id = ts.student_id
                           where ts.thread_id = t.id and k.user_id = p_user and s.active
                             and (k.kind = 'szulo' or t.to_student)))
         or (t.kind = 'tanari' and p_user in (t.teacher_id, t.peer_id)
              and exists (select 1 from public.naplo_teachers h where h.class_id = t.class_id and h.user_id = p_user)))
  ), x(class_id, k, n) as (
    select um.class_id, 'uz', count(*) from um group by um.class_id
    union all
    -- 📷 ÚJ (naplo-14.sql): a fenti üzenetekhez csatolt képek száma – a levélben csak említjük („📷 1 kép”), képet nem küldünk
    select um.class_id, 'kp', count(*) from um join public.naplo_message_images i on i.message_id = um.id group by um.class_id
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
             'fe', nullif(sum(x.n) filter (where x.k = 'fe'), 0), 'hi', nullif(sum(x.n) filter (where x.k = 'hi'), 0),
             'kp', nullif(sum(x.n) filter (where x.k = 'kp'), 0))) as j,
           coalesce(sum(x.n) filter (where x.k <> 'kp'), 0) as tot
      from x join public.naplo_classes c on c.id = x.class_id
     group by c.name, x.class_id
  )
  select jsonb_build_object('n', coalesce(sum(per.tot), 0)::int,
                            'classes', coalesce(jsonb_agg(per.j order by per.o, per.class_id), '[]'::jsonb))
    into res from per;
  return res;
end $$;


-- ============================================================ 2) 🅼 második szöveges skála

alter table public.naplo_subjects add column if not exists text_scale text not null default 'nkt4';
alter table public.naplo_subjects drop constraint if exists naplo_subjects_text_scale_chk;
alter table public.naplo_subjects add constraint naplo_subjects_text_scale_chk check (text_scale in ('nkt4', 'mf5'));
grant update (text_scale) on public.naplo_subjects to authenticated;

-- a naplo-10.sql ellenőrzésének bővítése az 5 új kulccsal
alter table public.naplo_grades drop constraint if exists naplo_grades_text_grade_check;
alter table public.naplo_grades add constraint naplo_grades_text_grade_check
  check (text_grade in ('kivalo', 'jol', 'megfelelt', 'felzarkozas', 'piros_pont', 'fekete_pont',
                        'm_kiv', 'm_jo', 'm_mgf', 'm_gyt', 'm_nfm'));

-- 🔒 évfolyamszabály: a naplo-11.sql függvénye, egy új ággal (1–2. évfolyam félévi / év végi: az új skála csak 'mf5'
-- tantárgynál). A trigger neve és sorrendje nem változik.
create or replace function public.naplo_grades_evf_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare y int; pont boolean;
begin
  -- módosítás: csak ha az érték változik (oszlop dátuma, súlya, témája, osztály átnevezése: nincs ellenőrzés)
  if tg_op = 'UPDATE' and (new.value, new.text_grade) is not distinct from (old.value, old.text_grade) then return new; end if;
  -- beszúrás: a naplo_grades_save a teljes listát újraküldi (insert … on conflict); a változatlan régi jegy nem bukik el
  if tg_op = 'INSERT' and (
       (new.column_id is not null and exists (select 1 from public.naplo_grades g
          where g.column_id = new.column_id and g.student_id = new.student_id
            and (g.value, g.text_grade) is not distinct from (new.value, new.text_grade)))
    or (new.kind <> 'evkozi' and exists (select 1 from public.naplo_grades g
          where g.student_id = new.student_id and g.subject_id = new.subject_id and g.kind = new.kind
            and (g.value, g.text_grade) is not distinct from (new.value, new.text_grade)))) then
    return new;
  end if;
  y := public.naplo_class_year((select c.name from public.naplo_classes c where c.id = new.class_id));
  if y = 0 then return new; end if;
  pont := new.text_grade in ('piros_pont', 'fekete_pont');
  if (y = 1 and (new.value is not null or (new.kind <> 'evkozi' and pont)))
     or (y = 2 and ((new.kind = 'felevi' and new.value is not null) or pont))
     or (y >= 3 and pont) then
    raise exception 'evfolyam_szabaly' using errcode = 'P0001',
      detail = 'evfolyam=' || y || ', fajta=' || new.kind,
      hint = case when y = 1 then '1. évfolyamon osztályzat nem adható: évközben szöveges értékelés vagy piros / fekete pont, félévkor és év végén szöveges minősítés.'
                  when y = 2 and pont then 'Piros / fekete pont csak 1. évfolyamon adható.'
                  when y = 2 then '2. évfolyamon félévkor csak szöveges minősítés adható.'
                  else 'Piros / fekete pont csak 1. évfolyamon adható.' end;
  end if;
  -- 🅼 naplo-14.sql: 1–2. évfolyamon félévkor / év végén a kiv / jó / mgf / gyt / nfm skála csak az ezt használó tantárgynál
  if y <= 2 and new.kind <> 'evkozi' and new.text_grade like 'm\_%'
     and coalesce((select s.text_scale from public.naplo_subjects s where s.id = new.subject_id), 'nkt4') <> 'mf5' then
    raise exception 'evfolyam_szabaly' using errcode = 'P0001',
      detail = 'evfolyam=' || y || ', fajta=' || new.kind || ', skala',
      hint = '1–2. évfolyamon a félévi / év végi minősítés a törvényi négyszintű skála (KT / JT / MT / FSZ); a kiv / jó / mgf / gyt / nfm skála csak akkor, ha a tantárgynál ez van beállítva.';
  end if;
  return new;
end $$;

-- ============================================================ függvényjogok

revoke execute on function public.naplo_message_images_trg(), public.naplo_messages_img_trg(), public.naplo_grades_evf_trg()
  from public, anon, authenticated;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';

-- Ellenőrzés:
--   select count(*) from public.naplo_message_images;              (0 sor, hiba nélkül)
--   select text_scale, count(*) from public.naplo_subjects group by 1;  ('nkt4' minden régi tantárgynál)
