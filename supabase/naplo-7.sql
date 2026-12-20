-- MiTudi – 📒 Tanári napló (Supabase), 8. kör: 🍎 TANÁRI JOGOSULTSÁG KÉRÉSE és 🛡 FŐADMIN.
--
-- MIT CSINÁL?
--   Eddig a Tanári naplóban bárki létrehozhatott osztályt, és bárki beválthatott szaktanári meghívót. Mostantól a TANÁRI
--   részhez jóváhagyott tanári jogosultság kell, amelyet a főadmin ad meg:
--   - FŐADMIN: az a belépett (nem névtelen) felhasználó, akinek az e-mail-címe szerepel a naplo_admin_emails táblában
--     (alapból: mitudi.hibak@gmail.com) ÉS az e-mail-címét megerősítette (auth.users.email_confirmed_at nem üres).
--     Más adminszint nincs. A főadmin magától tanár is.
--   - naplo_teacher_requests: felhasználónként EGY sor – teljes név, iskola (településsel), tantárgy(ak), rövid
--     megjegyzés (nem kötelező), állapot: 'pending' (elbírálásra vár) | 'approved' (jóváhagyva) | 'rejected'
--     (elutasítva) | 'revoked' (visszavonva), indoklás, időpontok, és két jelző az e-mail-értesítőnek.
--     Csak a saját függvényein keresztül érhető el (RLS bekapcsolva, szabály és közvetlen jog nélkül). A kérelmet CSAK a
--     főadmin látja (és a kérelmező a saját állapotát). A fiók törlésekor a sor is törlődik (kaszkád az auth.users-re).
--   - naplo_is_admin(), naplo_is_approved_teacher(): jogosultsági segédek. (A naplo_is_teacher(osztály) név már
--     foglalt – az „ennek az osztálynak tanára-e”; ezért kapta az új a naplo_is_approved_teacher nevet.)
--   - MEGLÉVŐ TANÁROK: aki a futtatáskor osztályt birtokol vagy tanít (naplo_classes.owner_id / naplo_teachers),
--     automatikusan jóváhagyott tanár lesz (grandfathered = true). Újrafuttatáskor a már meglévő sorokhoz nem nyúl
--     (egy visszavont tanár így nem kapja vissza a jogot).
--   - KAPU a tanári belépési pontokon:
--       naplo_class_create  – új osztály csak jóváhagyott tanárnak ('nem_tanar');
--       naplo_invite_redeem – szaktanári ('tanar') kód beváltásához jóváhagyott tanár kell: ilyenkor status =
--                             'nem_tanar' (a kód NEM fogy el, és nem számít hibás próbának). Szülői és diák kód
--                             beváltása VÁLTOZATLAN, jóváhagyás nélkül működik;
--       naplo_teachers BEFORE INSERT trigger – akkor is véd, ha a naplo.sql-t később újra lefuttatod (az visszaírná a
--                             két függvény régi, kapu nélküli változatát; ilyenkor ezt a fájlt is futtasd újra).
--   - VISSZAVONÁS: a visszavont tanár új osztályt nem hozhat létre, és új szaktanári meghívót nem fogadhat el. A MEGLÉVŐ
--     osztályaihoz NEM nyúlunk: amit eddig tanított / birtokolt, azt továbbra is eléri (ha onnan is el kell távolítani,
--     azt az osztályfőnök teheti meg a Tanárok fülön, a saját osztályát pedig ő törölheti).
--   - RPC-k (authenticated; névtelen munkamenet a naplo_uid() miatt semmit nem kap, anon szerep semmit nem hívhat):
--       naplo_teacher_request(név, iskola, tantárgyak, megjegyzés) – saját kérelem beküldése / módosítása
--           (hossz-ellenőrzés, megerősített e-mail-cím kell, naponta legfeljebb 5 beküldés);
--       naplo_my_teacher_status() – { teacher, admin, request: {…} | null, pending (csak főadminnak) };
--       naplo_admin_requests() – minden kérelem (függő, jóváhagyott, elutasított, visszavont) e-mail-címmel – CSAK főadmin;
--       naplo_admin_decide(kérelem, jóváhagy?, indoklás) – CSAK főadmin;
--       naplo_admin_revoke(felhasználó, indoklás) – CSAK főadmin.
--   - E-MAIL (a meglévő naplo-ertesito Edge Function küldi, Gmailen át, 15 percenként):
--       a főadminnak: új kérelem érkezett – név, iskola, link a #/naplo/admin oldalra (egy futásban EGY összesítő levél);
--       a kérelmezőnek: jóváhagyva / elutasítva / visszavonva, a (nem kötelező) indoklással.
--     naplo_teacher_mail_claim / naplo_teacher_mail_done: lefoglalás és lezárás, ugyanúgy, mint a naplo-5.sql-ben –
--     CSAK a service_role hívhatja. Korlát: naponta legfeljebb 60 ilyen levél, és a napló értesítőivel együtt
--     legfeljebb 450 (a Gmail kb. 500-at enged). A naplo_teacher_mail_log csak azonosítókat és állapotot tárol
--     (tartalmat nem), 90 nap után törlődik.
--
-- MIKOR FUTTASD?
--   A naplo.sql … naplo-6.sql UTÁN. Többször is futtatható (idempotens). Ha a naplo.sql-t később újra lefuttatod,
--   utána ezt is futtasd újra (a naplo.sql visszaírná a naplo_class_create / naplo_invite_redeem régi változatát).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.
--   ELŐTTE: regisztrálj a Tanári naplóban a mitudi.hibak@gmail.com címmel, és erősítsd meg a címet (a levélben lévő
--   linkkel). A sorrend nem kötelező: a főadmin jog a megerősítés pillanatától él.
--   Utána: az Edge Function frissítése (supabase/functions/naplo-ertesito/README.md, „Tanári kérelmek” rész).

begin;

-- ============================================================ táblák

create table if not exists public.naplo_admin_emails (
  email text primary key check (email = lower(btrim(email)) and position('@' in email) > 1)
);
insert into public.naplo_admin_emails (email) values ('mitudi.hibak@gmail.com') on conflict (email) do nothing;

create table if not exists public.naplo_teacher_requests (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null unique references auth.users(id) on delete cascade,
  full_name     text not null check (char_length(full_name) between 1 and 80),
  school        text not null default '' check (char_length(school) <= 160),
  subjects      text not null default '' check (char_length(subjects) <= 200),
  note          text check (char_length(note) <= 500),
  status        text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'revoked')),
  reason        text check (char_length(reason) <= 500),
  grandfathered boolean not null default false,          -- a bevezetéskor már tanár volt (automatikus jóváhagyás)
  created_at    timestamptz not null default now(),      -- az első kérelem
  updated_at    timestamptz not null default now(),      -- az utolsó beküldés / módosítás
  decided_at    timestamptz,
  decided_by    uuid references auth.users(id) on delete set null,
  submit_day    date,                                     -- a napi beküldésszámláló napja
  submit_count  smallint not null default 0,
  mail_admin    boolean not null default false,           -- értesíteni kell a főadmint (új kérelem)
  mail_user     boolean not null default false            -- értesíteni kell a kérelmezőt (döntés)
);
create index if not exists naplo_teacher_requests_status_idx on public.naplo_teacher_requests(status, updated_at desc);
create index if not exists naplo_teacher_requests_mail_idx on public.naplo_teacher_requests(id) where mail_admin or mail_user;

create table if not exists public.naplo_teacher_mail_log (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  day        date not null,                                -- budapesti nap (a napi korláthoz)
  kind       text not null check (kind in ('admin', 'dontes')),
  ids        uuid[] not null,                              -- a levélben szereplő kérelmek azonosítói
  st         text,                                         -- döntésnél: a közölt állapot
  status     text not null default 'folyamatban' check (status in ('folyamatban', 'elkuldve', 'hiba')),
  done_at    timestamptz
);
create index if not exists naplo_teacher_mail_log_day_idx on public.naplo_teacher_mail_log(day, status);

alter table public.naplo_admin_emails     enable row level security;
alter table public.naplo_teacher_requests enable row level security;
alter table public.naplo_teacher_mail_log enable row level security;
-- szabály nincs: a táblákat csak az alábbi (security definer) függvények érik el
revoke all on public.naplo_admin_emails, public.naplo_teacher_requests, public.naplo_teacher_mail_log
  from public, anon, authenticated;

-- ============================================================ jogosultsági segédek

-- főadmin-e a belépett felhasználó: megerősített e-mail-cím az adminlistán
create or replace function public.naplo_is_admin() returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users u join public.naplo_admin_emails a on a.email = lower(btrim(u.email))
                  where u.id = public.naplo_uid() and u.email_confirmed_at is not null)
$$;
-- jóváhagyott tanár-e a megadott felhasználó (vagy főadmin) – a triggerhez, felhasználó szerint
create or replace function public.naplo_teacher_ok(p_user uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select p_user is not null and (
    exists (select 1 from public.naplo_teacher_requests r where r.user_id = p_user and r.status = 'approved')
    or exists (select 1 from auth.users u join public.naplo_admin_emails a on a.email = lower(btrim(u.email))
                where u.id = p_user and u.email_confirmed_at is not null))
$$;
create or replace function public.naplo_is_approved_teacher() returns boolean
  language sql stable security definer set search_path = '' as $$
  select public.naplo_teacher_ok(public.naplo_uid())
$$;

-- ============================================================ meglévő tanárok: automatikus jóváhagyás

insert into public.naplo_teacher_requests (user_id, full_name, school, subjects, status, grandfathered, decided_at)
select x.user_id,
       left(coalesce(nullif(btrim(p.display_name), ''), '–'), 80),
       left(coalesce((select c.school from public.naplo_classes c where c.owner_id = x.user_id and c.school is not null
                       order by c.created_at limit 1), ''), 160),
       '', 'approved', true, now()
  from (select c.owner_id as user_id from public.naplo_classes c
        union select t.user_id from public.naplo_teachers t) x
  join auth.users u on u.id = x.user_id
  left join public.naplo_profiles p on p.user_id = x.user_id
on conflict (user_id) do nothing;

-- ============================================================ kapu: tanári sor csak jóváhagyott tanárnak

create or replace function public.naplo_teachers_gate_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if not public.naplo_teacher_ok(new.user_id) then
    raise exception 'nem_tanar' using errcode = 'P0001', hint = 'Ehhez jóváhagyott tanári jogosultság kell.';
  end if;
  return new;
end $$;
drop trigger if exists naplo_teachers_gate_trg on public.naplo_teachers;
create trigger naplo_teachers_gate_trg before insert on public.naplo_teachers
  for each row execute function public.naplo_teachers_gate_trg();

-- új osztály: a naplo.sql változata + a tanári jog ellenőrzése
create or replace function public.naplo_class_create(p_name text, p_year text default null, p_school text default null)
  returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); cid uuid;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if not public.naplo_is_approved_teacher() then
    raise exception 'nem_tanar' using errcode = 'P0001', hint = 'Osztályt jóváhagyott tanári jogosultsággal hozhatsz létre.';
  end if;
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

-- meghívókód beváltása: a naplo.sql változata + szaktanári kódhoz jóváhagyott tanár kell (status 'nem_tanar';
-- a kód nem fogy el). Szülői / diák kód: változatlan.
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
  if v.kind = 'tanar' and not public.naplo_is_approved_teacher() then
    return query select 'nem_tanar'::text, v.kind, null::uuid, null::uuid, null::text, null::text;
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

-- ============================================================ kérelem (a felhasználó)

create or replace function public.naplo_teacher_request(p_full_name text, p_school text, p_subjects text, p_note text default null)
  returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); n text; s text; t text; nt text; r public.naplo_teacher_requests%rowtype;
        td date := (now() at time zone 'Europe/Budapest')::date;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if not exists (select 1 from auth.users u where u.id = uid and u.email_confirmed_at is not null) then
    raise exception 'nincs_igazolva' using errcode = 'P0001', hint = 'Előbb erősítsd meg az e-mail-címedet.';
  end if;
  n := public.naplo_clean(p_full_name, 200); s := public.naplo_clean(p_school, 400);
  t := public.naplo_clean(p_subjects, 400); nt := nullif(public.naplo_clean_body(p_note, 1000), '');
  if char_length(n) < 2 or char_length(s) < 3 or char_length(t) < 2 then
    raise exception 'hianyos_kerelem' using errcode = 'P0001', hint = 'Add meg a neved, az iskolát (településsel) és a tantárgyaidat.';
  end if;
  if char_length(n) > 80 or char_length(s) > 160 or char_length(t) > 200 or char_length(coalesce(nt, '')) > 500 then
    raise exception 'tul_hosszu' using errcode = 'P0001';
  end if;
  select * into r from public.naplo_teacher_requests x where x.user_id = uid for update;
  if found and r.status = 'approved' then
    raise exception 'mar_tanar' using errcode = 'P0001';
  end if;
  if found and r.submit_day is not distinct from td and r.submit_count >= 5 then
    raise exception 'tul_sok_kerelem' using errcode = 'P0001', hint = 'Naponta legfeljebb 5-ször küldheted be.';
  end if;
  if not found then
    insert into public.naplo_teacher_requests (user_id, full_name, school, subjects, note, status, submit_day, submit_count, mail_admin)
      values (uid, n, s, t, nt, 'pending', td, 1, true);
  else
    update public.naplo_teacher_requests x
       set full_name = n, school = s, subjects = t, note = nt, updated_at = now(),
           mail_admin = x.mail_admin or x.status <> 'pending',  -- új (újra beküldött) kérelemről szól; módosításról nem
           status = 'pending', reason = null, decided_at = null, decided_by = null, mail_user = false,
           submit_count = case when x.submit_day is not distinct from td then x.submit_count + 1 else 1 end, submit_day = td
     where x.user_id = uid;
  end if;
  return public.naplo_my_teacher_status();
end $$;

create or replace function public.naplo_my_teacher_status() returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); adm boolean; r public.naplo_teacher_requests%rowtype;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  adm := public.naplo_is_admin();
  select * into r from public.naplo_teacher_requests x where x.user_id = uid;
  return jsonb_build_object(
    'teacher', adm or (found and r.status = 'approved'),
    'admin', adm,
    'request', case when r.id is null then null else jsonb_build_object(
       'status', r.status, 'full_name', r.full_name, 'school', r.school, 'subjects', r.subjects, 'note', r.note,
       'reason', r.reason, 'grandfathered', r.grandfathered, 'created_at', r.created_at, 'updated_at', r.updated_at,
       'decided_at', r.decided_at) end,
    'pending', case when adm then (select count(*) from public.naplo_teacher_requests x where x.status = 'pending') else null end);
end $$;

-- ============================================================ főadmin

create or replace function public.naplo_admin_requests()
  returns table (id uuid, user_id uuid, email text, full_name text, school text, subjects text, note text, status text,
                 reason text, grandfathered boolean, created_at timestamptz, updated_at timestamptz, decided_at timestamptz,
                 classes int)
  language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.naplo_is_admin() then raise exception 'nincs_jog' using errcode = '42501'; end if;
  return query
    select r.id, r.user_id, u.email::text, r.full_name, r.school, r.subjects, r.note, r.status, r.reason, r.grandfathered,
           r.created_at, r.updated_at, r.decided_at,
           (select count(*)::int from public.naplo_teachers t where t.user_id = r.user_id)
      from public.naplo_teacher_requests r
      left join auth.users u on u.id = r.user_id
     order by (r.status = 'pending') desc, r.updated_at desc
     limit 2000;
end $$;

create or replace function public.naplo_admin_decide(p_id uuid, p_approve boolean, p_reason text default null)
  returns text language plpgsql volatile security definer set search_path = '' as $$
declare r public.naplo_teacher_requests%rowtype; rs text := nullif(public.naplo_clean_body(p_reason, 1000), '');
begin
  if not public.naplo_is_admin() then raise exception 'nincs_jog' using errcode = '42501'; end if;
  if char_length(coalesce(rs, '')) > 500 then raise exception 'tul_hosszu' using errcode = 'P0001'; end if;
  select * into r from public.naplo_teacher_requests x where x.id = p_id for update;
  if not found then raise exception 'nincs_kerelem' using errcode = 'P0001'; end if;
  -- jóváhagyni bármely nem jóváhagyott kérelmet lehet; elutasítani csak a függőt
  if (coalesce(p_approve, false) and r.status = 'approved') or (not coalesce(p_approve, false) and r.status <> 'pending') then
    raise exception 'mar_elbiralt' using errcode = 'P0001';
  end if;
  update public.naplo_teacher_requests x
     set status = case when p_approve then 'approved' else 'rejected' end, reason = rs,
         decided_at = now(), decided_by = public.naplo_uid(), mail_user = true, mail_admin = false
   where x.id = p_id;
  return case when p_approve then 'approved' else 'rejected' end;
end $$;

create or replace function public.naplo_admin_revoke(p_user uuid, p_reason text default null)
  returns text language plpgsql volatile security definer set search_path = '' as $$
declare rs text := nullif(public.naplo_clean_body(p_reason, 1000), '');
begin
  if not public.naplo_is_admin() then raise exception 'nincs_jog' using errcode = '42501'; end if;
  if char_length(coalesce(rs, '')) > 500 then raise exception 'tul_hosszu' using errcode = 'P0001'; end if;
  update public.naplo_teacher_requests x
     set status = 'revoked', reason = rs, decided_at = now(), decided_by = public.naplo_uid(), mail_user = true, mail_admin = false
   where x.user_id = p_user and x.status = 'approved';
  if not found then raise exception 'nincs_kerelem' using errcode = 'P0001'; end if;
  return 'revoked';
end $$;

-- ============================================================ e-mail: lefoglalás és lezárás (CSAK service_role)

-- Visszaad: levelenként egy sort. r_kind = 'admin' (a főadminnak: az új kérelmek neve és iskolája, legfeljebb 20,
-- r_data = { n, items: [{ name, school }] }) vagy 'dontes' (a kérelmezőnek: r_data = { name, status, reason }).
-- A jelzőket egy tranzakcióban, zár alatt törli (nincs dupla levél); hiba esetén a naplo_teacher_mail_done visszaállítja.
create or replace function public.naplo_teacher_mail_claim(p_limit int default 20, p_global_cap int default 60)
  returns table (r_log bigint, r_kind text, r_to text, r_data jsonb)
  language plpgsql volatile security definer set search_path = '' as $$
declare td date := (now() at time zone 'Europe/Budapest')::date; left_ int; got int := 0;
        ids uuid[]; d jsonb; lid bigint; a record; x record;
begin
  if not pg_try_advisory_xact_lock(hashtext('naplo_teacher_mail_claim')) then return; end if;
  delete from public.naplo_teacher_mail_log l where l.created_at < now() - interval '90 days';
  -- elavult jelzők: a már nem függő kérelemről nem megy „új kérelem” levél
  update public.naplo_teacher_requests r set mail_admin = false where r.mail_admin and r.status <> 'pending';
  left_ := least(
    greatest(least(coalesce(p_global_cap, 60), 100)
             - (select count(*) from public.naplo_teacher_mail_log l where l.day = td and l.status in ('folyamatban', 'elkuldve'))::int, 0),
    -- a Gmail közös keretéből (a napló értesítőivel együtt legfeljebb 450 levél naponta)
    greatest(450 - (select count(*) from public.naplo_teacher_mail_log l where l.day = td and l.status in ('folyamatban', 'elkuldve'))::int
                 - coalesce((select count(*) from public.naplo_notify_log l where l.day = td and l.status in ('folyamatban', 'elkuldve'))::int, 0), 0));
  if left_ <= 0 or coalesce(p_limit, 0) <= 0 then return; end if;

  -- 1) a főadminnak: egy összesítő levél az új kérelmekről
  select array_agg(r.id order by r.updated_at) into ids from public.naplo_teacher_requests r where r.mail_admin and r.status = 'pending';
  if ids is not null then
    select jsonb_build_object('n', count(*), 'items', coalesce(jsonb_agg(jsonb_build_object('name', q.full_name, 'school', q.school)
             order by q.updated_at) filter (where q.rn <= 20), '[]'::jsonb))
      into d
      from (select r.full_name, r.school, r.updated_at, row_number() over (order by r.updated_at) rn
              from public.naplo_teacher_requests r where r.id = any(ids)) q;
    update public.naplo_teacher_requests r set mail_admin = false where r.id = any(ids);
    for a in select e.email from public.naplo_admin_emails e order by e.email loop
      exit when left_ <= 0 or got >= p_limit;
      insert into public.naplo_teacher_mail_log (day, kind, ids) values (td, 'admin', ids) returning id into lid;
      left_ := left_ - 1; got := got + 1;
      r_log := lid; r_kind := 'admin'; r_to := a.email; r_data := d;
      return next;
    end loop;
  end if;

  -- 2) a kérelmezőknek: a döntés (csak megerősített e-mail-címre)
  for x in
    select r.id, r.full_name, r.status, r.reason, u.email
      from public.naplo_teacher_requests r join auth.users u on u.id = r.user_id
     where r.mail_user and r.status in ('approved', 'rejected', 'revoked')
       and u.email is not null and u.email <> '' and u.email_confirmed_at is not null
     order by r.decided_at
     limit 200
     for update of r skip locked
  loop
    exit when left_ <= 0 or got >= p_limit;
    insert into public.naplo_teacher_mail_log (day, kind, ids, st) values (td, 'dontes', array[x.id], x.status) returning id into lid;
    update public.naplo_teacher_requests r set mail_user = false where r.id = x.id;
    left_ := left_ - 1; got := got + 1;
    r_log := lid; r_kind := 'dontes'; r_to := x.email;
    r_data := jsonb_build_object('name', x.full_name, 'status', x.status, 'reason', x.reason);
    return next;
  end loop;
  -- akinek nincs megerősített címe, annak nem megy levél (a jelző törlődik)
  update public.naplo_teacher_requests r set mail_user = false
   where r.mail_user and (r.status = 'pending' or not exists (select 1 from auth.users u where u.id = r.user_id
                                and u.email is not null and u.email <> '' and u.email_confirmed_at is not null));
end $$;

create or replace function public.naplo_teacher_mail_done(p_log bigint, p_ok boolean)
  returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare l record;
begin
  select * into l from public.naplo_teacher_mail_log x where x.id = p_log for update;
  if not found or l.status <> 'folyamatban' then return false; end if;
  if coalesce(p_ok, false) then
    update public.naplo_teacher_mail_log x set status = 'elkuldve', done_at = now() where x.id = p_log;
  else
    update public.naplo_teacher_mail_log x set status = 'hiba', done_at = now() where x.id = p_log;
    -- a lefoglalás visszaadása (csak ha azóta nem változott)
    if l.kind = 'admin' then
      update public.naplo_teacher_requests r set mail_admin = true where r.id = any(l.ids) and r.status = 'pending';
    else
      update public.naplo_teacher_requests r set mail_user = true where r.id = any(l.ids) and r.status = l.st;
    end if;
  end if;
  return true;
end $$;

-- ============================================================ függvényjogok

revoke execute on function public.naplo_is_admin(), public.naplo_teacher_ok(uuid), public.naplo_is_approved_teacher(),
  public.naplo_teachers_gate_trg(), public.naplo_class_create(text, text, text), public.naplo_invite_redeem(text),
  public.naplo_teacher_request(text, text, text, text), public.naplo_my_teacher_status(),
  public.naplo_admin_requests(), public.naplo_admin_decide(uuid, boolean, text), public.naplo_admin_revoke(uuid, text),
  public.naplo_teacher_mail_claim(int, int), public.naplo_teacher_mail_done(bigint, boolean)
  from public, anon;
revoke execute on function public.naplo_teacher_ok(uuid), public.naplo_teachers_gate_trg(),
  public.naplo_teacher_mail_claim(int, int), public.naplo_teacher_mail_done(bigint, boolean)
  from authenticated;
grant execute on function public.naplo_is_admin(), public.naplo_is_approved_teacher(),
  public.naplo_class_create(text, text, text), public.naplo_invite_redeem(text),
  public.naplo_teacher_request(text, text, text, text), public.naplo_my_teacher_status(),
  public.naplo_admin_requests(), public.naplo_admin_decide(uuid, boolean, text), public.naplo_admin_revoke(uuid, text)
  to authenticated;
grant execute on function public.naplo_teacher_mail_claim(int, int), public.naplo_teacher_mail_done(bigint, boolean)
  to service_role;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';
