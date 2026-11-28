-- MiTudi – 🏫 Osztályterem (Supabase)
-- Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run. Többször is futtatható.
-- Előfeltétel: Authentication → „Allow anonymous sign-ins” BEKAPCSOLVA (a tagok fiók nélkül, névtelen munkamenettel lépnek be).
-- Független a szobak.sql / szobak-2.sql fájloktól (azok a párbajszobákhoz kellenek).
--
-- Táblák:
--   classes        – az osztálytermek (belépési kód, név, gazda, lezárt / archivált állapot)
--   class_members  – a tagok (osztályonként egy sor felhasználónként, becenévvel)
--   class_events   – az eredményesemények (teszt, lecke, játék, párbaj …), amelyeket a tagok kliense küld
-- Jogosultság (RLS):
--   - tagság nélkül csak a belépéshez szükséges adat kérdezhető le, és csak kód alapján (mitudi_class_lookup RPC);
--   - a tag olvashatja az osztálya tagjait és eseményeit; csak SAJÁT eseményt írhat, csak a saját osztályaiba;
--   - a gazda átnevezheti / lezárhatja / archiválhatja az osztályt, új kódot kérhet, eltávolíthat tagot;
--   - a tag kiléphet (a saját tagsági sora törlésével – az eseményei is törlődnek), és törölheti a saját eseményeit.
-- Létrehozás és belépés csak RPC-n át (a kódot a szerver generálja, a korlátokat a szerver ellenőrzi).

-- ============================================================ táblák

create table if not exists public.classes (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique check (code ~ '^[A-Z0-9]{5,8}$'),
  name        text not null check (char_length(btrim(name)) between 1 and 60),
  host_id     uuid not null default auth.uid(),
  locked      boolean not null default false,          -- belépés lezárva (a meglévő tagok maradnak)
  archived    boolean not null default false,          -- archivált: csak olvasható, új esemény / belépés nincs
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists classes_host_idx on public.classes(host_id);

create table if not exists public.class_members (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.classes(id) on delete cascade,
  user_id     uuid not null default auth.uid(),
  nick        text not null check (char_length(btrim(nick)) between 1 and 24),
  joined_at   timestamptz not null default now(),
  unique (class_id, user_id)
);
create unique index if not exists class_members_nick_uq on public.class_members(class_id, lower(nick));
create index if not exists class_members_user_idx on public.class_members(user_id);

create table if not exists public.class_events (
  id          bigint generated always as identity primary key,
  class_id    uuid not null references public.classes(id) on delete cascade,
  member_id   uuid not null references public.class_members(id) on delete cascade,
  user_id     uuid not null default auth.uid(),
  client_id   text not null check (client_id ~ '^[A-Za-z0-9_-]{6,40}$'),   -- a kliens azonosítója: offline újraküldésnél nincs duplikátum
  type        text not null check (type ~ '^[a-z_]{2,20}$'),               -- teszt, kviz, lecke, igazhamis, lepesek, szoba, parbaj, ismetles, szabadulo …
  subject     text check (char_length(subject) <= 80),
  topic       text check (char_length(topic) <= 120),
  level       text check (level in ('iskolai', 'egyetem')),
  score       int  not null default 0 check (score between 0 and 100000),
  correct     int  check (correct between 0 and 1000),
  total       int  check (total between 0 and 1000),
  ms          int  check (ms between 0 and 86400000),
  href        text check (char_length(href) <= 300),
  label       text check (char_length(label) <= 160),
  payload     jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 4000),
  happened_at timestamptz not null default now(),        -- mikor történt (offline sorból később érkezhet; a szerver korlátozza)
  created_at  timestamptz not null default now(),        -- mikor érkezett (szerveridő)
  unique (member_id, client_id),
  check (correct is null or total is null or correct <= total)
);
create index if not exists class_events_class_idx  on public.class_events(class_id, id);
create index if not exists class_events_member_idx on public.class_events(member_id, created_at);

-- ============================================================ segédfüggvények (RLS-hez; security definer, hogy ne legyen rekurzió)

create or replace function public.mitudi_is_member(cid uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.class_members m where m.class_id = cid and m.user_id = auth.uid())
$$;
create or replace function public.mitudi_is_host(cid uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.classes c where c.id = cid and c.host_id = auth.uid())
$$;
create or replace function public.mitudi_can_post(cid uuid, mid uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.class_members m join public.classes c on c.id = m.class_id
                 where m.id = mid and m.class_id = cid and m.user_id = auth.uid() and not c.archived)
$$;
-- 6 karakteres kód a 0/O és 1/I nélküli ábécéből, erős véletlenből (gen_random_uuid bájtjai; 256 osztható 32-vel → egyenletes)
create or replace function public.mitudi_class_code() returns text
  language plpgsql volatile set search_path = '' as $$
declare
  alpha constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  h text; c text; i int; n int := 0;
begin
  loop
    h := replace(pg_catalog.gen_random_uuid()::text, '-', ''); c := '';
    for i in 0 .. 5 loop
      c := c || substr(alpha, (('x' || substr(h, i * 2 + 1, 2))::bit(8)::int % 32) + 1, 1);
    end loop;
    exit when not exists (select 1 from public.classes x where x.code = c);
    n := n + 1;
    if n > 20 then raise exception 'kod_hiba'; end if;
  end loop;
  return c;
end $$;
revoke execute on function public.mitudi_class_code() from public, anon, authenticated;

create or replace function public.mitudi_clean_nick(p text) returns text
  language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(regexp_replace(coalesce(p, ''), '[[:cntrl:]<>]', '', 'g'), '\s+', ' ', 'g')), 24)
$$;

-- ============================================================ triggerek (szerveridő, korlátok)

create or replace function public.mitudi_class_events_guard() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  new.user_id := auth.uid();
  new.created_at := now();
  new.happened_at := least(now(), greatest(coalesce(new.happened_at, now()), now() - interval '30 days'));
  -- napi korlát tagonként (spam ellen): 24 óra alatt legfeljebb 400 esemény
  select count(*) into n from public.class_events e where e.member_id = new.member_id and e.created_at > now() - interval '1 day';
  if n >= 400 then raise exception 'napi_limit' using errcode = 'P0001', hint = 'Ma már túl sok eredmény érkezett ettől a tagtól.'; end if;
  return new;
end $$;
drop trigger if exists class_events_guard on public.class_events;
create trigger class_events_guard before insert on public.class_events for each row execute function public.mitudi_class_events_guard();

create or replace function public.mitudi_classes_touch() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  new.name := left(btrim(new.name), 60);
  return new;
end $$;
drop trigger if exists classes_touch on public.classes;
create trigger classes_touch before update on public.classes for each row execute function public.mitudi_classes_touch();

create or replace function public.mitudi_members_nick() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.nick := public.mitudi_clean_nick(new.nick);
  return new;
end $$;
drop trigger if exists class_members_nick on public.class_members;
create trigger class_members_nick before insert or update on public.class_members for each row execute function public.mitudi_members_nick();

-- ============================================================ RPC: keresés kód alapján, létrehozás, belépés, új kód

-- Tagság nélkül is hívható: csak a belépéshez szükséges adatokat adja vissza, és csak a pontos kódra.
create or replace function public.mitudi_class_lookup(p_code text)
  returns table (id uuid, code text, name text, locked boolean, archived boolean, members int, is_member boolean, is_host boolean)
  language sql stable security definer set search_path = '' as $$
  select c.id, c.code, c.name, c.locked, c.archived,
         (select count(*)::int from public.class_members m where m.class_id = c.id),
         exists (select 1 from public.class_members m where m.class_id = c.id and m.user_id = auth.uid()),
         c.host_id = auth.uid()
  from public.classes c where c.code = upper(btrim(p_code))
$$;

create or replace function public.mitudi_class_create(p_name text, p_nick text)
  returns table (class_id uuid, code text, member_id uuid)
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := auth.uid(); nm text := left(btrim(coalesce(p_name, '')), 60); nk text := public.mitudi_clean_nick(p_nick); c text; cid uuid; mid uuid;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if nm = '' then raise exception 'ures_nev' using errcode = 'P0001'; end if;
  if nk = '' then raise exception 'ures_becenev' using errcode = 'P0001'; end if;
  if (select count(*) from public.classes x where x.host_id = uid and x.created_at > now() - interval '1 day') >= 20 then
    raise exception 'tul_sok_osztaly' using errcode = 'P0001';
  end if;
  c := public.mitudi_class_code();
  insert into public.classes (code, name, host_id) values (c, nm, uid) returning id into cid;
  insert into public.class_members (class_id, user_id, nick) values (cid, uid, nk) returning id into mid;
  return query select cid, c, mid;
end $$;

create or replace function public.mitudi_class_join(p_code text, p_nick text)
  returns table (class_id uuid, member_id uuid, name text, is_host boolean)
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := auth.uid(); nk text := public.mitudi_clean_nick(p_nick); cl public.classes%rowtype; mid uuid;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  select * into cl from public.classes x where x.code = upper(btrim(p_code));
  if not found then raise exception 'nincs_ilyen' using errcode = 'P0001'; end if;
  select m.id into mid from public.class_members m where m.class_id = cl.id and m.user_id = uid;
  if mid is not null then return query select cl.id, mid, cl.name, cl.host_id = uid; return; end if;
  if cl.archived then raise exception 'archivalt' using errcode = 'P0001'; end if;
  if cl.locked and cl.host_id <> uid then raise exception 'lezart' using errcode = 'P0001'; end if;
  if nk = '' then raise exception 'ures_becenev' using errcode = 'P0001'; end if;
  if (select count(*) from public.class_members m where m.class_id = cl.id) >= 500 then raise exception 'tele' using errcode = 'P0001'; end if;
  if exists (select 1 from public.class_members m where m.class_id = cl.id and lower(m.nick) = lower(nk)) then
    raise exception 'foglalt_becenev' using errcode = 'P0001';
  end if;
  insert into public.class_members (class_id, user_id, nick) values (cl.id, uid, nk) returning id into mid;
  return query select cl.id, mid, cl.name, cl.host_id = uid;
end $$;

-- Új belépési kód (csak a gazda): a régi kód azonnal érvénytelen, a tagok maradnak.
create or replace function public.mitudi_class_new_code(p_class uuid) returns text
  language plpgsql volatile security definer set search_path = '' as $$
declare c text;
begin
  if not exists (select 1 from public.classes x where x.id = p_class and x.host_id = auth.uid()) then
    raise exception 'nem_gazda' using errcode = '42501';
  end if;
  c := public.mitudi_class_code();
  update public.classes set code = c where id = p_class;
  return c;
end $$;

revoke execute on function public.mitudi_class_lookup(text), public.mitudi_class_create(text, text),
  public.mitudi_class_join(text, text), public.mitudi_class_new_code(uuid) from public;
grant execute on function public.mitudi_class_lookup(text) to anon, authenticated;
grant execute on function public.mitudi_class_create(text, text), public.mitudi_class_join(text, text),
  public.mitudi_class_new_code(uuid) to authenticated;
grant execute on function public.mitudi_is_member(uuid), public.mitudi_is_host(uuid), public.mitudi_can_post(uuid, uuid) to authenticated;

-- ============================================================ RLS

alter table public.classes       enable row level security;
alter table public.class_members enable row level security;
alter table public.class_events  enable row level security;

drop policy if exists classes_read on public.classes;
create policy classes_read on public.classes for select to authenticated
  using (host_id = auth.uid() or public.mitudi_is_member(id));
drop policy if exists classes_update on public.classes;
create policy classes_update on public.classes for update to authenticated
  using (host_id = auth.uid()) with check (host_id = auth.uid());

drop policy if exists class_members_read on public.class_members;
create policy class_members_read on public.class_members for select to authenticated
  using (public.mitudi_is_member(class_id) or public.mitudi_is_host(class_id));
drop policy if exists class_members_update on public.class_members;
create policy class_members_update on public.class_members for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists class_members_delete on public.class_members;
create policy class_members_delete on public.class_members for delete to authenticated
  using (user_id = auth.uid() or public.mitudi_is_host(class_id));

drop policy if exists class_events_read on public.class_events;
create policy class_events_read on public.class_events for select to authenticated
  using (public.mitudi_is_member(class_id) or public.mitudi_is_host(class_id));
drop policy if exists class_events_insert on public.class_events;
create policy class_events_insert on public.class_events for insert to authenticated
  with check (user_id = auth.uid() and public.mitudi_can_post(class_id, member_id));
drop policy if exists class_events_delete on public.class_events;
create policy class_events_delete on public.class_events for delete to authenticated
  using (user_id = auth.uid());

-- Tábla- és oszlopszintű jogok: létrehozás / belépés csak RPC-n át; a gazda nem cserélheti a gazdát / kódot közvetlenül;
-- a tag csak a becenevét módosíthatja; az eseményeket nem lehet utólag átírni.
revoke all on public.classes, public.class_members, public.class_events from anon, authenticated;
grant select on public.classes, public.class_members, public.class_events to authenticated;
grant update (name, locked, archived) on public.classes to authenticated;
grant update (nick) on public.class_members to authenticated;
grant delete on public.class_members, public.class_events to authenticated;
grant insert (class_id, member_id, client_id, type, subject, topic, level, score, correct, total, ms, href, label, payload, happened_at)
  on public.class_events to authenticated;

-- ============================================================ Realtime (élő frissítés)

do $$ begin
  begin alter publication supabase_realtime add table public.classes;       exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.class_members; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.class_events;  exception when duplicate_object then null; end;
end $$;

notify pgrst, 'reload schema';
