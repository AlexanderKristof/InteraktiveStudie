-- MiTudi – 📒 Tanári napló, 15. kör: 🎨 SAJÁT BEÁLLÍTÁSOK / SABLONOK (jegytípusok neve, ikonja, színe, alapsúlya;
-- a szöveges skálák színe és „mit jelent nálam” leírása; piros / fekete pont; feljegyzéstípusok; „Így értékelek”).
--
-- Futtatás: Supabase → SQL Editor → az egész fájl → Run. Előfeltétel: naplo.sql és naplo-7.sql (jóváhagyott tanár).
-- Többször is lefuttatható (idempotens). Ha ez a fájl még nincs futtatva, a felület enélkül is működik: a sablonok
-- a tanár böngészőjében (helyben) tárolódnak és csak nála látszanak; a szöveges másolás és a fájlba mentés is megy.
-- A szülők / diákok és a többi tanár csak a szerverre mentett, osztályhoz rendelt sablont látják.
--
-- 1) naplo_templates – a tanár saját sablonjai (a beépített „🏫 Alap (MiTudi)” sablon a programban van).
--    - id, owner_id (= naplo_uid(), a trigger tölti), name (1–60 karakter), data (jsonb objektum, legfeljebb 20 KB),
--      is_default (a tanár alapértelmezett sablonja – tanáronként legfeljebb egy; egy új alapértelmezett a régit
--      magától kikapcsolja), created_at, updated_at.
--    - A data szerkezete (a kliens ellenőrzi és alakítja; a szerver csak a méretet és a típust nézi):
--        { "v": 1, "cats": { "felelet": { "l": felirat, "i": ikon, "c": "#rrggbb", "w": 50–300, "h": rejtett }, … },
--          "ts": { "nkt4": { "kivalo": { "c": szín, "d": leírás }, … }, "mf5": { … } }, "def": "nkt4" | "mf5",
--          "pont": { "piros_pont": { "c", "d" }, "fekete_pont": { … } }, "notes": { "hazi": { "l", "i", "c" }, … },
--          "info": { "on": bool, "t": „Így értékelek” szöveg (≤ 2000 karakter) } }
--      A jegyek / feljegyzések adatbázis-kulcsai NEM változnak: a sablon csak a megjelenést adja.
--    - Írni csak a tulajdonos; újat létrehozni csak jóváhagyott tanár (naplo_is_approved_teacher), legfeljebb
--      30 sablont ('tul_sok_sablon').
--    - Olvasni: a tulajdonos; és az osztály tagjai (tanárok, kapcsolt szülők / diákok), ha
--        a) a sablon az adott osztályhoz hozzá van rendelve (naplo_template_assign), vagy
--        b) a sablon a tulajdonos alapértelmezett sablonja, és a tulajdonos ennek az osztálynak tanára
--           (ha a tanár nem rendelt sablont az osztályhoz, az alapértelmezett szerint látszanak a jegyei).
--
-- 2) naplo_template_assign – melyik tanár melyik osztályban melyik sablonját használja (tanár + osztály szint).
--    - (teacher_id, class_id) egyedi (elsődleges kulcs), template_id, updated_at.
--    - Írni csak a saját sorát (teacher_id = naplo_uid()), csak olyan osztályhoz, ahol tanít, és csak a SAJÁT
--      sablonját rendelheti hozzá. Olvasni az osztály tagjai.
--    - Ha egy osztályban több tanár tanít, mindegyik jegyei / feljegyzései a saját sablonja szerint jelennek meg
--      (a tantárgy tanára, ennek híján a jegy beírója szerint).
--
-- 3) naplo_template_shares – 📤 megosztó kód (pl. KX7M-2QPA): a sablon pillanatképe, hogy egy másik profilba
--    (másik tanárhoz vagy a saját másik fiókba) egyetlen kóddal / QR-kóddal átvehető legyen.
--    - code: 8 karakter a 32 jeles ábécéből (nincs 0/O, 1/I), template_id, name, data (pillanatkép), created_by,
--      created_at, expires_at (alapból +30 nap), uses.
--    - Létrehozni: naplo_template_share(p_template) – csak a sablon tulajdonosa; ugyanarra a változatlan sablonra a
--      még érvényes kódot adja vissza. Legfeljebb 50 érvényes kód felhasználónként ('tul_sok_kod').
--    - Beváltani: naplo_template_redeem(p_code) – bármely bejelentkezett, JÓVÁHAGYOTT tanár; visszaadja a pillanatképet
--      (a kliens új, saját sablonként menti). Válasz: { "status": "ok" | "ervenytelen" | "lejart" | "nem_tanar", … }.
--      Korlát: óránként legfeljebb 30 próbálkozás felhasználónként ('tul_sok_proba').
--    - A saját kódjait a tulajdonos látja és visszavonhatja (törlés); más közvetlenül nem olvashatja a táblát.

begin;

-- ============================================================ 1) sablonok

create table if not exists public.naplo_templates (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 60),
  data        jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 20480),
  is_default  boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists naplo_templates_owner_idx on public.naplo_templates(owner_id);
create unique index if not exists naplo_templates_default_uq on public.naplo_templates(owner_id) where is_default;

create or replace function public.naplo_templates_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  new.name := public.naplo_clean(new.name, 60);
  if coalesce(new.name, '') = '' then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  if tg_op = 'INSERT' then
    new.owner_id := public.naplo_uid();
    if new.owner_id is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
    if not public.naplo_is_approved_teacher() then raise exception 'nem_tanar' using errcode = '42501'; end if;
    perform pg_advisory_xact_lock(hashtext('naplo_templates:' || new.owner_id::text));
    if (select count(*) from public.naplo_templates t where t.owner_id = new.owner_id) >= 30 then
      raise exception 'tul_sok_sablon' using errcode = 'P0001', hint = 'Legfeljebb 30 saját sablonod lehet.';
    end if;
    new.created_at := now();
  else
    new.owner_id := old.owner_id; new.created_at := old.created_at;
  end if;
  -- egy tanárnak egy alapértelmezett sablonja van: az új kikapcsolja a régit
  if new.is_default and (tg_op = 'INSERT' or not old.is_default) then
    update public.naplo_templates t set is_default = false where t.owner_id = new.owner_id and t.is_default and t.id <> new.id;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_templates_trg on public.naplo_templates;
create trigger naplo_templates_trg before insert or update on public.naplo_templates
  for each row execute function public.naplo_templates_trg();

-- ============================================================ 2) hozzárendelés (tanár + osztály → sablon)

create table if not exists public.naplo_template_assign (
  teacher_id  uuid not null references auth.users(id) on delete cascade,
  class_id    uuid not null references public.naplo_classes(id) on delete cascade,
  template_id uuid not null references public.naplo_templates(id) on delete cascade,
  updated_at  timestamptz not null default now(),
  primary key (teacher_id, class_id)
);
create index if not exists naplo_template_assign_class_idx on public.naplo_template_assign(class_id);
create index if not exists naplo_template_assign_tpl_idx on public.naplo_template_assign(template_id);

create or replace function public.naplo_template_assign_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid();
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if tg_op = 'INSERT' then new.teacher_id := uid;
  else new.teacher_id := old.teacher_id; new.class_id := old.class_id; end if;
  if new.teacher_id <> uid or not public.naplo_is_teacher(new.class_id) then
    raise exception 'nincs_jog' using errcode = '42501';
  end if;
  if not exists (select 1 from public.naplo_templates t where t.id = new.template_id and t.owner_id = uid) then
    raise exception 'nincs_jog' using errcode = '42501', hint = 'Csak a saját sablonodat rendelheted hozzá.';
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_template_assign_trg on public.naplo_template_assign;
create trigger naplo_template_assign_trg before insert or update on public.naplo_template_assign
  for each row execute function public.naplo_template_assign_trg();

-- tagja-e a belépett felhasználó az osztálynak (tanár, vagy kapcsolt szülő / diák)
create or replace function public.naplo_class_member(p_class uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select public.naplo_is_teacher(p_class) or public.naplo_linked_class(p_class)
$$;

-- láthatja-e a belépett felhasználó a sablont (a tulajdonoson kívül): hozzárendelés vagy alapértelmezett
create or replace function public.naplo_template_sees(p_template uuid, p_owner uuid, p_default boolean) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.naplo_template_assign a
                  where a.template_id = p_template and public.naplo_class_member(a.class_id))
      or (p_default and exists (select 1 from public.naplo_teachers t
                                 where t.user_id = p_owner and public.naplo_class_member(t.class_id)))
$$;

-- ============================================================ 3) megosztó kódok

create table if not exists public.naplo_template_shares (
  code        text primary key check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  template_id uuid references public.naplo_templates(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 60),
  data        jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 20480),
  created_by  uuid not null references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '30 days',
  uses        int not null default 0
);
create index if not exists naplo_template_shares_owner_idx on public.naplo_template_shares(created_by, expires_at);
create index if not exists naplo_template_shares_tpl_idx on public.naplo_template_shares(template_id);

create table if not exists public.naplo_template_redeem_log (
  user_id uuid not null,
  at      timestamptz not null default now()
);
create index if not exists naplo_template_redeem_log_idx on public.naplo_template_redeem_log(user_id, at);

-- 8 jeles kód (nincs 0/O, 1/I)
create or replace function public.naplo_template_code() returns text
  language plpgsql volatile set search_path = '' as $$
declare a constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; b bytea; r text := ''; i int;
begin
  b := uuid_send(gen_random_uuid());
  foreach i in array array[0, 1, 2, 3, 4, 5, 10, 11] loop
    r := r || substr(a, (get_byte(b, i) % 32) + 1, 1);
  end loop;
  return r;
end $$;

-- megosztó kód készítése a saját sablonhoz (változatlan sablonra a még érvényes kódot adja vissza)
create or replace function public.naplo_template_share(p_template uuid)
  returns table (code text, expires_at timestamptz)
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); t public.naplo_templates%rowtype; c text; n int := 0;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  select * into t from public.naplo_templates x where x.id = p_template and x.owner_id = uid;
  if not found then raise exception 'nincs_jog' using errcode = '42501'; end if;
  delete from public.naplo_template_shares s where s.created_by = uid and s.expires_at < now() - interval '30 days';
  return query select s.code, s.expires_at from public.naplo_template_shares s
    where s.template_id = t.id and s.created_by = uid and s.expires_at > now() + interval '7 days'
      and s.data = t.data and s.name = t.name
    order by s.expires_at desc limit 1;
  if found then return; end if;
  perform pg_advisory_xact_lock(hashtext('naplo_template_shares:' || uid::text));
  if (select count(*) from public.naplo_template_shares s where s.created_by = uid and s.expires_at > now()) >= 50 then
    raise exception 'tul_sok_kod' using errcode = 'P0001', hint = 'Legfeljebb 50 érvényes megosztó kódod lehet – vonj vissza néhányat.';
  end if;
  loop
    c := public.naplo_template_code();
    begin
      insert into public.naplo_template_shares (code, template_id, name, data, created_by) values (c, t.id, t.name, t.data, uid);
      exit;
    exception when unique_violation then
      n := n + 1; if n > 5 then raise; end if;
    end;
  end loop;
  return query select s.code, s.expires_at from public.naplo_template_shares s where s.code = c;
end $$;

-- megosztó kód beváltása: a pillanatkép (a kliens új, saját sablonként menti)
create or replace function public.naplo_template_redeem(p_code text) returns jsonb
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); c text; s public.naplo_template_shares%rowtype;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if not public.naplo_is_approved_teacher() then return jsonb_build_object('status', 'nem_tanar'); end if;
  delete from public.naplo_template_redeem_log l where l.user_id = uid and l.at < now() - interval '1 day';
  if (select count(*) from public.naplo_template_redeem_log l where l.user_id = uid and l.at > now() - interval '1 hour') >= 30 then
    raise exception 'tul_sok_proba' using errcode = 'P0001', hint = 'Túl sok kódpróba – próbáld újra egy óra múlva.';
  end if;
  insert into public.naplo_template_redeem_log (user_id) values (uid);
  c := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  select * into s from public.naplo_template_shares x where x.code = c;
  if not found then return jsonb_build_object('status', 'ervenytelen'); end if;
  if s.expires_at <= now() then return jsonb_build_object('status', 'lejart', 'expires_at', s.expires_at); end if;
  update public.naplo_template_shares x set uses = x.uses + 1 where x.code = c;
  return jsonb_build_object('status', 'ok', 'name', s.name, 'data', s.data, 'expires_at', s.expires_at,
    'own', s.created_by = uid);
end $$;

-- ============================================================ jogok (RLS)

alter table public.naplo_templates enable row level security;
alter table public.naplo_template_assign enable row level security;
alter table public.naplo_template_shares enable row level security;
alter table public.naplo_template_redeem_log enable row level security;
revoke all on public.naplo_templates, public.naplo_template_assign, public.naplo_template_shares, public.naplo_template_redeem_log from anon, public;
revoke all on public.naplo_template_redeem_log from authenticated;
grant select, insert, update, delete on public.naplo_templates to authenticated;
grant select, insert, update, delete on public.naplo_template_assign to authenticated;
grant select, delete on public.naplo_template_shares to authenticated;

drop policy if exists naplo_templates_read on public.naplo_templates;
create policy naplo_templates_read on public.naplo_templates for select to authenticated
  using (owner_id = public.naplo_uid() or public.naplo_template_sees(id, owner_id, is_default));
drop policy if exists naplo_templates_ins on public.naplo_templates;
create policy naplo_templates_ins on public.naplo_templates for insert to authenticated
  with check (owner_id = public.naplo_uid());
drop policy if exists naplo_templates_upd on public.naplo_templates;
create policy naplo_templates_upd on public.naplo_templates for update to authenticated
  using (owner_id = public.naplo_uid()) with check (owner_id = public.naplo_uid());
drop policy if exists naplo_templates_del on public.naplo_templates;
create policy naplo_templates_del on public.naplo_templates for delete to authenticated
  using (owner_id = public.naplo_uid());

drop policy if exists naplo_template_assign_read on public.naplo_template_assign;
create policy naplo_template_assign_read on public.naplo_template_assign for select to authenticated
  using (teacher_id = public.naplo_uid() or public.naplo_class_member(class_id));
drop policy if exists naplo_template_assign_ins on public.naplo_template_assign;
create policy naplo_template_assign_ins on public.naplo_template_assign for insert to authenticated
  with check (teacher_id = public.naplo_uid() and public.naplo_is_teacher(class_id));
drop policy if exists naplo_template_assign_upd on public.naplo_template_assign;
create policy naplo_template_assign_upd on public.naplo_template_assign for update to authenticated
  using (teacher_id = public.naplo_uid()) with check (teacher_id = public.naplo_uid() and public.naplo_is_teacher(class_id));
drop policy if exists naplo_template_assign_del on public.naplo_template_assign;
create policy naplo_template_assign_del on public.naplo_template_assign for delete to authenticated
  using (teacher_id = public.naplo_uid());

drop policy if exists naplo_template_shares_read on public.naplo_template_shares;
create policy naplo_template_shares_read on public.naplo_template_shares for select to authenticated
  using (created_by = public.naplo_uid());
drop policy if exists naplo_template_shares_del on public.naplo_template_shares;
create policy naplo_template_shares_del on public.naplo_template_shares for delete to authenticated
  using (created_by = public.naplo_uid());

-- ============================================================ függvényjogok

revoke execute on function public.naplo_templates_trg(), public.naplo_template_assign_trg(), public.naplo_template_code()
  from public, anon, authenticated;
revoke execute on function public.naplo_class_member(uuid), public.naplo_template_sees(uuid, uuid, boolean),
  public.naplo_template_share(uuid), public.naplo_template_redeem(text) from public, anon;
grant execute on function public.naplo_class_member(uuid), public.naplo_template_sees(uuid, uuid, boolean),
  public.naplo_template_share(uuid), public.naplo_template_redeem(text) to authenticated;

commit;

-- A PostgREST sémagyorsítótár frissítése.
notify pgrst, 'reload schema';

-- Ellenőrzés:
--   select count(*) from public.naplo_templates;          (0 sor, hiba nélkül)
--   select count(*) from public.naplo_template_assign;    (0 sor)
--   select public.naplo_template_code();                  (pl. KX7M2QPA)
