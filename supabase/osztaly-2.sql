-- MiTudi – 🏫 Osztályterem, 2. rész: szerveroldali védelem (biztonsági javítások).
--
-- MIT CSINÁL?
--   1) class_events.href: csak belső, ártalmatlan hash-link (#/…) lehet – a régi, nem ilyen sorokban null lesz (XSS ellen).
--   2) class_events.payload: a kliens által számként kezelt mezők (rank, players, best, stars) csak számok lehetnek,
--      a payload.room csak szobakód (4–8 nagybetű / szám) lehet.
--   3) mitudi_clean_nick: a becenévből a láthatatlan és irányváltó jeleket is kiszűri (megszemélyesítés ellen);
--      a meglévő beceneveket is megtisztítja (ütközésnél sorszámot kap a név).
--   4) Kódpróbálgatás fékezése: a mitudi_class_lookup / mitudi_class_join csak belépett (névtelen) munkamenettel hívható,
--      és munkamenetenként óránként legfeljebb 30 SIKERTELEN kódot enged (utána 'tul_sok_proba' hiba).
--      A mitudi_class_join nem létező kódra mostantól nem hibát dob, hanem ÜRES eredményt ad (így a sikertelen
--      próba naplózása nem görgetődik vissza). A mostani kliens a joint csak sikeres lookup után hívja, így ez nem érinti.
--   5) Index az időszakszűrős lekérdezéshez (class_id, happened_at).
--
-- MIKOR FUTTASD?
--   MOST is futtatható: a mostani (élő) js/osztaly.js-sel kompatibilis (a kliens belépés előtt ensureAuth-ot hív,
--   a beküldött href-ek belső linkek, a számmezők számok). Az új js/osztaly.js a hibás sorokat a beküldés előtt kiszűri.
--   Előfeltétel: supabase/osztaly.sql. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

-- ============================================================ 1) href: csak belső link
update public.class_events set href = null
  where href is not null and (href !~ '^#/' or href ~ '[[:space:]"''<>\\]');
alter table public.class_events drop constraint if exists class_events_href_belso;
alter table public.class_events add constraint class_events_href_belso
  check (href is null or (href ~ '^#/' and href !~ '[[:space:]"''<>\\]'));

-- ============================================================ 2) payload: számok és szobakód
-- (a hibás mezőket a meglévő sorokból kivesszük, a sor maga megmarad)
update public.class_events set payload = payload - 'rank' - 'players' - 'best' - 'stars'
  where coalesce(jsonb_typeof(payload -> 'rank'), 'number') <> 'number'
     or coalesce(jsonb_typeof(payload -> 'players'), 'number') <> 'number'
     or coalesce(jsonb_typeof(payload -> 'best'), 'number') <> 'number'
     or coalesce(jsonb_typeof(payload -> 'stars'), 'number') <> 'number';
update public.class_events set payload = payload - 'room'
  where payload ? 'room' and (jsonb_typeof(payload -> 'room') <> 'string' or (payload ->> 'room') !~ '^[A-Z0-9]{4,8}$');
alter table public.class_events drop constraint if exists class_events_payload_szamok;
alter table public.class_events add constraint class_events_payload_szamok check (
      coalesce(jsonb_typeof(payload -> 'rank'), 'number') = 'number'
  and coalesce(jsonb_typeof(payload -> 'players'), 'number') = 'number'
  and coalesce(jsonb_typeof(payload -> 'best'), 'number') = 'number'
  and coalesce(jsonb_typeof(payload -> 'stars'), 'number') = 'number'
  and coalesce(jsonb_typeof(payload -> 'room'), 'string') = 'string'
  and coalesce(payload ->> 'room', 'AAAAA') ~ '^[A-Z0-9]{4,8}$');

-- ============================================================ 3) becenév: láthatatlan / irányváltó jelek nélkül
-- U+00AD lágy kötőjel, U+200B–U+200F nulla szélességű és irányjelek, U+202A–U+202E irányváltók,
-- U+2060–U+2069 szóösszekötő és izolálók, U+FEFF BOM; vezérlőkarakterek és < > is.
create or replace function public.mitudi_clean_nick(p text) returns text
  language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(
           regexp_replace(coalesce(p, ''), '[[:cntrl:]<>\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'),
           '\s+', ' ', 'g')), 24)
$$;

-- a meglévő becenevek megtisztítása (a class_members_nick trigger a mitudi_clean_nick-et hívja);
-- ha a tisztított név ütközik vagy üres lenne, sorszámot kap
do $$
declare r record; base text; i int;
begin
  for r in select m.id, m.nick from public.class_members m where m.nick is distinct from public.mitudi_clean_nick(m.nick) loop
    base := public.mitudi_clean_nick(r.nick);
    if base = '' then base := 'Tag'; end if;
    i := 1;
    loop
      begin
        update public.class_members set nick = case when i = 1 then base else left(base, 20) || ' ' || i end where id = r.id;
        exit;
      exception when unique_violation then
        i := i + 1;
        if i > 50 then raise; end if;
      end;
    end loop;
  end loop;
end $$;

-- ============================================================ 4) kódpróbálgatás fékezése
create table if not exists public.class_lookup_fails (
  user_id uuid not null,
  at      timestamptz not null default now()
);
create index if not exists class_lookup_fails_idx on public.class_lookup_fails(user_id, at);
alter table public.class_lookup_fails enable row level security;
revoke all on public.class_lookup_fails from anon, authenticated;

-- belső segéd: hány sikertelen próba volt az elmúlt órában (a régieket közben törli)
create or replace function public.mitudi_class_fail_check(uid uuid) returns void
  language plpgsql volatile security definer set search_path = '' as $$
begin
  delete from public.class_lookup_fails f where f.user_id = uid and f.at < now() - interval '1 day';
  if (select count(*) from public.class_lookup_fails f where f.user_id = uid and f.at > now() - interval '1 hour') >= 30 then
    raise exception 'tul_sok_proba' using errcode = 'P0001', hint = 'Túl sok sikertelen kódpróba – próbáld újra egy óra múlva.';
  end if;
end $$;
revoke execute on function public.mitudi_class_fail_check(uuid) from public, anon, authenticated;

create or replace function public.mitudi_class_lookup(p_code text)
  returns table (id uuid, code text, name text, locked boolean, archived boolean, members int, is_member boolean, is_host boolean)
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  perform public.mitudi_class_fail_check(uid);
  return query select c.id, c.code, c.name, c.locked, c.archived,
         (select count(*)::int from public.class_members m where m.class_id = c.id),
         exists (select 1 from public.class_members m where m.class_id = c.id and m.user_id = uid),
         c.host_id = uid
    from public.classes c where c.code = upper(btrim(coalesce(p_code, '')));
  if not found then insert into public.class_lookup_fails(user_id) values (uid); end if;
end $$;

-- belépés: nem létező kódra ÜRES eredmény (nem hiba), hogy a sikertelen próba naplózása megmaradjon
create or replace function public.mitudi_class_join(p_code text, p_nick text)
  returns table (class_id uuid, member_id uuid, name text, is_host boolean)
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := auth.uid(); nk text := public.mitudi_clean_nick(p_nick); cl public.classes%rowtype; mid uuid;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  perform public.mitudi_class_fail_check(uid);
  select * into cl from public.classes x where x.code = upper(btrim(coalesce(p_code, '')));
  if not found then insert into public.class_lookup_fails(user_id) values (uid); return; end if;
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

revoke execute on function public.mitudi_class_lookup(text), public.mitudi_class_join(text, text) from public, anon;
grant execute on function public.mitudi_class_lookup(text), public.mitudi_class_join(text, text) to authenticated;

-- ============================================================ 5) index az időszakszűrőhöz (#/osztaly/KOD: „Ez a hét / Ez a hónap”)
create index if not exists class_events_class_happened_idx on public.class_events(class_id, happened_at desc);

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';
