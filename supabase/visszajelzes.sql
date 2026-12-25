-- MiTudi – 💬 ÍRJ NEKÜNK: üzenetek a fiókból a főadminnak (Supabase).
--
-- MIT CSINÁL?
--   A 👤 Fiók menüben (és a Tanári naplóban) van egy „💬 Írj nekünk” oldal (#/naplo/uzenet): a belépett felhasználó
--   hosszú, levélszerű üzenetet írhat (ötlet, hiba, kérdés, dicséret – legfeljebb 8000 karakter). Az üzenet:
--   - bekerül a mitudi_feedback táblába, és a Főadmin oldalon (#/naplo/admin → 💬 Üzenetek) olvasható;
--   - a naplo-ertesito Edge Function a következő negyedórás futásban LEVÉLBEN is elküldi a főadmin(ok)nak
--     (naplo_admin_emails – a mitudi.hibak@gmail.com), „Válasz” gombbal közvetlenül a küldő címére.
--   CSAK a weboldalon át lehet írni: a küldő megerősített e-mail-című, nem névtelen fiókkal belépett felhasználó.
--   Korlát: felhasználónként 2 percenként 1, naponta 5 üzenet; összesen naponta 300. A tábla közvetlenül nem
--   olvasható/írható (RLS szabály nélkül): csak az alábbi függvényeken át.
--   A küldő a saját üzeneteinek listáját (tárgy, dátum, állapot) látja. Fióktörléskor az üzenetei is törlődnek.
--
-- MIKOR FUTTASD?
--   A naplo.sql … naplo-7.sql UTÁN (naplo_uid, naplo_is_admin, naplo_admin_emails kell hozzá). Többször is futtatható.
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.
--   Utána: az Edge Function frissítése (supabase/functions/naplo-ertesito/README.md, „💬 Írj nekünk” rész) – enélkül
--   az üzenetek a Főadmin oldalon megvannak, csak levél nem megy róluk.

begin;

create table if not exists public.mitudi_feedback (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  topic       text not null default 'egyeb' check (topic in ('otlet', 'hiba', 'kerdes', 'dicseret', 'tanari', 'egyeb')),
  subject     text not null check (char_length(subject) between 1 and 120),
  body        text not null check (char_length(body) between 10 and 8000),
  page        text check (char_length(page) <= 200),
  status      text not null default 'uj' check (status in ('uj', 'olvasott', 'kesz')),
  mail_admin  boolean not null default true,
  created_at  timestamptz not null default now()
);
create index if not exists mitudi_feedback_user_idx on public.mitudi_feedback(user_id, created_at desc);
create index if not exists mitudi_feedback_status_idx on public.mitudi_feedback(status, created_at desc);
create index if not exists mitudi_feedback_mail_idx on public.mitudi_feedback(created_at) where mail_admin;

create table if not exists public.mitudi_feedback_mail_log (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  day        date not null,
  fid        uuid not null,
  status     text not null default 'folyamatban' check (status in ('folyamatban', 'elkuldve', 'hiba')),
  done_at    timestamptz
);
create index if not exists mitudi_feedback_mail_log_day_idx on public.mitudi_feedback_mail_log(day, status);

alter table public.mitudi_feedback enable row level security;
alter table public.mitudi_feedback_mail_log enable row level security;
revoke all on public.mitudi_feedback, public.mitudi_feedback_mail_log from public, anon, authenticated;

-- ============================================================ beküldés (belépett, megerősített, nem névtelen fiók)

create or replace function public.mitudi_feedback_send(p_topic text, p_subject text, p_body text, p_page text default null)
  returns uuid language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); td date := (now() at time zone 'Europe/Budapest')::date;
        s text; b text; t text; nid uuid;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if not exists (select 1 from auth.users u where u.id = uid and coalesce(u.is_anonymous, false) = false
                   and u.email is not null and u.email <> '' and u.email_confirmed_at is not null) then
    raise exception 'nincs_megerositett_cim' using errcode = 'P0001';
  end if;
  -- vezérlőjelek ki (a sortörés marad), szélek levágva
  s := btrim(regexp_replace(coalesce(p_subject, ''), '[\u0001-\u001f\u007f]', ' ', 'g'));
  b := btrim(regexp_replace(coalesce(p_body, ''), '[\u0001-\u0009\u000b-\u001f\u007f]', '', 'g'));
  t := case when p_topic in ('otlet', 'hiba', 'kerdes', 'dicseret', 'tanari', 'egyeb') then p_topic else 'egyeb' end;
  if char_length(s) < 1 or char_length(s) > 120 then raise exception 'rossz_targy' using errcode = 'P0001'; end if;
  if char_length(b) < 10 or char_length(b) > 8000 then raise exception 'rossz_szoveg' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('mitudi_feedback:' || uid::text));
  if exists (select 1 from public.mitudi_feedback f where f.user_id = uid and f.created_at > now() - interval '2 minutes') then
    raise exception 'tul_gyors' using errcode = 'P0001';
  end if;
  if (select count(*) from public.mitudi_feedback f where f.user_id = uid
        and (f.created_at at time zone 'Europe/Budapest')::date = td) >= 5 then
    raise exception 'napi_limit' using errcode = 'P0001';
  end if;
  if (select count(*) from public.mitudi_feedback f where f.created_at > now() - interval '24 hours') >= 300 then
    raise exception 'napi_limit' using errcode = 'P0001';
  end if;
  insert into public.mitudi_feedback (user_id, topic, subject, body, page)
  values (uid, t, s, b, nullif(left(btrim(coalesce(p_page, '')), 200), ''))
  returning id into nid;
  return nid;
end $$;

-- a saját üzeneteim (szöveg nélkül – az a küldőnél úgyis megvan; tárgy, dátum, állapot)
create or replace function public.mitudi_feedback_mine()
  returns table (id uuid, topic text, subject text, status text, created_at timestamptz)
  language sql stable security definer set search_path = '' as $$
  select f.id, f.topic, f.subject, f.status, f.created_at from public.mitudi_feedback f
   where f.user_id = public.naplo_uid() order by f.created_at desc limit 30
$$;

-- ============================================================ főadmin

create or replace function public.mitudi_feedback_admin_list(p_status text default null)
  returns table (id uuid, user_id uuid, email text, name text, topic text, subject text, body text, page text,
                 status text, created_at timestamptz)
  language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.naplo_is_admin() then raise exception 'nincs_jog' using errcode = '42501'; end if;
  return query
    select f.id, f.user_id, u.email::text,
           coalesce(nullif(u.raw_user_meta_data ->> 'display_name', ''), nullif(u.raw_user_meta_data ->> 'name', ''), '')::text,
           f.topic, f.subject, f.body, f.page, f.status, f.created_at
      from public.mitudi_feedback f left join auth.users u on u.id = f.user_id
     where p_status is null or f.status = p_status
     order by f.created_at desc limit 300;
end $$;

create or replace function public.mitudi_feedback_admin_set(p_id uuid, p_status text)
  returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.naplo_is_admin() then raise exception 'nincs_jog' using errcode = '42501'; end if;
  if p_status not in ('uj', 'olvasott', 'kesz') then raise exception 'rossz_allapot' using errcode = 'P0001'; end if;
  update public.mitudi_feedback f set status = p_status where f.id = p_id;
  return found;
end $$;

create or replace function public.mitudi_feedback_admin_delete(p_id uuid)
  returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.naplo_is_admin() then raise exception 'nincs_jog' using errcode = '42501'; end if;
  delete from public.mitudi_feedback f where f.id = p_id;
  return found;
end $$;

-- ============================================================ levél a főadminnak (csak a service_role: Edge Function)

create or replace function public.mitudi_feedback_mail_claim(p_limit int default 20, p_global_cap int default 100)
  returns table (r_log bigint, r_to text, r_data jsonb)
  language plpgsql volatile security definer set search_path = '' as $$
declare td date := (now() at time zone 'Europe/Budapest')::date; left_ int; got int := 0; lid bigint; a record; x record;
begin
  if not pg_try_advisory_xact_lock(hashtext('mitudi_feedback_mail_claim')) then return; end if;
  delete from public.mitudi_feedback_mail_log l where l.created_at < now() - interval '90 days';
  left_ := least(
    greatest(least(coalesce(p_global_cap, 100), 150)
             - (select count(*) from public.mitudi_feedback_mail_log l where l.day = td and l.status in ('folyamatban', 'elkuldve'))::int, 0),
    -- a Gmail közös keretéből (a napló és a tanári kérelmek leveleivel együtt legfeljebb 450 naponta)
    greatest(450 - (select count(*) from public.mitudi_feedback_mail_log l where l.day = td and l.status in ('folyamatban', 'elkuldve'))::int
                 - coalesce((select count(*) from public.naplo_notify_log l where l.day = td and l.status in ('folyamatban', 'elkuldve'))::int, 0)
                 - coalesce((select count(*) from public.naplo_teacher_mail_log l where l.day = td and l.status in ('folyamatban', 'elkuldve'))::int, 0), 0));
  if left_ <= 0 or coalesce(p_limit, 0) <= 0 then return; end if;
  for x in
    select f.id, f.topic, f.subject, f.body, f.page, f.created_at, u.email,
           coalesce(nullif(u.raw_user_meta_data ->> 'display_name', ''), nullif(u.raw_user_meta_data ->> 'name', ''), '') nm
      from public.mitudi_feedback f join auth.users u on u.id = f.user_id
     where f.mail_admin
     order by f.created_at
     limit 100
     for update of f skip locked
  loop
    exit when left_ <= 0 or got >= p_limit;
    update public.mitudi_feedback f set mail_admin = false where f.id = x.id;
    for a in select e.email from public.naplo_admin_emails e order by e.email loop
      exit when left_ <= 0 or got >= p_limit;
      insert into public.mitudi_feedback_mail_log (day, fid) values (td, x.id) returning id into lid;
      left_ := left_ - 1; got := got + 1;
      r_log := lid; r_to := a.email;
      r_data := jsonb_build_object('id', x.id, 'topic', x.topic, 'subject', x.subject, 'body', x.body, 'page', x.page,
                                   'email', x.email, 'name', x.nm, 'created_at', x.created_at);
      return next;
    end loop;
  end loop;
end $$;

create or replace function public.mitudi_feedback_mail_done(p_log bigint, p_ok boolean)
  returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare l record;
begin
  select * into l from public.mitudi_feedback_mail_log x where x.id = p_log for update;
  if not found or l.status <> 'folyamatban' then return false; end if;
  update public.mitudi_feedback_mail_log x set status = case when coalesce(p_ok, false) then 'elkuldve' else 'hiba' end, done_at = now()
   where x.id = p_log;
  -- hiba: a következő futás újra próbálja (legfeljebb 3-szor)
  if not coalesce(p_ok, false) and (select count(*) from public.mitudi_feedback_mail_log x where x.fid = l.fid and x.status = 'hiba') < 3 then
    update public.mitudi_feedback f set mail_admin = true where f.id = l.fid;
  end if;
  return true;
end $$;

-- ============================================================ függvényjogok

revoke execute on function public.mitudi_feedback_send(text, text, text, text), public.mitudi_feedback_mine(),
  public.mitudi_feedback_admin_list(text), public.mitudi_feedback_admin_set(uuid, text), public.mitudi_feedback_admin_delete(uuid),
  public.mitudi_feedback_mail_claim(int, int), public.mitudi_feedback_mail_done(bigint, boolean)
  from public, anon;
revoke execute on function public.mitudi_feedback_mail_claim(int, int), public.mitudi_feedback_mail_done(bigint, boolean)
  from authenticated;
grant execute on function public.mitudi_feedback_send(text, text, text, text), public.mitudi_feedback_mine(),
  public.mitudi_feedback_admin_list(text), public.mitudi_feedback_admin_set(uuid, text), public.mitudi_feedback_admin_delete(uuid)
  to authenticated;
grant execute on function public.mitudi_feedback_mail_claim(int, int), public.mitudi_feedback_mail_done(bigint, boolean)
  to service_role;

commit;

notify pgrst, 'reload schema';
