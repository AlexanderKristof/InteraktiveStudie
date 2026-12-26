-- MiTudi – 🖼️ Képes szókártyák: GYŰJTEMÉNYEK OSZTÁLYHOZ RENDELÉSE (Supabase).
--
-- MIT CSINÁL?
--   A tanár a ⭐ gyűjteményeit (és ezzel a bennük lévő beépített és SAJÁT, feltöltött képes kártyáit) egy vagy több
--   olyan naplós osztályához rendelheti, ahol tanít. Az osztály diákjai és szülei (akik meghívókóddal csatlakoztak)
--   a Képes szókártyák oldalán, „🏫 Az osztályom kártyái” részben látják ezeket a gyűjteményeket, és gyakorolhatnak
--   velük (kártyák hanggal, kivetítő, kvíz, nyomtatás) – csak olvasni tudják őket.
--   - szokartya_gyujtemeny_osztaly: kapcsolótábla (gyűjtemény, osztály, a gyűjtemény tulajdonosa, időpont).
--     Hozzárendelni / levenni csak a gyűjtemény tulajdonosa tudja, és csak olyan osztályhoz, amelynek tanára
--     (naplo_teachers). Archivált osztályhoz nem rendelhető új gyűjtemény. Egy gyűjtemény legfeljebb 20 osztályhoz,
--     egy osztályhoz legfeljebb 200 gyűjtemény rendelhető. Módosítás nincs, csak hozzáadás és törlés.
--   - Ki látja a hozzárendelést és a gyűjteményt? A tulajdonos; az osztály tanárai; az osztály diákjai és szülei
--     (naplo_links, aktív diák). Ha a tulajdonos már nem tanára az osztálynak, a hozzárendelés a többieknek nem látszik.
--   - Saját kártyák (szokartya_sajat): a fentiek CSAK azokat látják, amelyek egy nekik látható, hozzárendelt
--     gyűjteményben benne vannak ('sajat/<id>'), és a gyűjtemény tulajdonosa a kártya tulajdonosa is.
--   - A meglévő szabályok (szokartya.sql) nem változnak: írni továbbra is csak a tulajdonos tud; a két táblán egy-egy
--     ÚJ, csak olvasási szabály jön hozzá. A névtelen munkamenet (naplo_uid() = null) semmit nem lát.
--   - Az osztály vagy a gyűjtemény törlésekor a hozzárendelés is törlődik (kaszkád).
--
-- MIKOR FUTTASD?
--   A naplo.sql … naplo-7.sql és a szokartya.sql UTÁN. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

create table if not exists public.szokartya_gyujtemeny_osztaly (
  gyujtemeny_id uuid not null references public.szokartya_gyujtemeny (id) on delete cascade,
  class_id uuid not null references public.naplo_classes (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (gyujtemeny_id, class_id)
);
create index if not exists szokartya_gyo_class on public.szokartya_gyujtemeny_osztaly (class_id);
create index if not exists szokartya_gyo_owner on public.szokartya_gyujtemeny_osztaly (owner_id);

-- ============================================================ segédfüggvények (security definer: az RLS-ből hívva sem rekurzív)

-- tagja-e a belépett felhasználó az osztálynak: tanára, vagy kapcsolódó szülő / diák (aktív diákhoz)
create or replace function public.szokartya_osztaly_tagja(p_class uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select public.naplo_uid() is not null and (
    exists (select 1 from public.naplo_teachers t where t.class_id = p_class and t.user_id = public.naplo_uid())
    or exists (select 1 from public.naplo_links k join public.naplo_students s on s.id = k.student_id and s.class_id = k.class_id
                where k.class_id = p_class and k.user_id = public.naplo_uid() and s.active))
$$;
-- látja-e a gyűjteményt egy osztályhoz rendelés révén (a tulajdonos még tanára az osztálynak)
create or replace function public.szokartya_gy_osztalyban(p_gy uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.szokartya_gyujtemeny_osztaly o
                  where o.gyujtemeny_id = p_gy
                    and public.naplo_teacher_of(o.class_id, o.owner_id)
                    and public.szokartya_osztaly_tagja(o.class_id))
$$;
-- látja-e a saját kártyát: benne van a tulajdonosa egyik, neki látható, osztályhoz rendelt gyűjteményében
create or replace function public.szokartya_saj_osztalyban(p_id uuid, p_owner uuid) returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.szokartya_gyujtemeny_osztaly o
                   join public.szokartya_gyujtemeny g on g.id = o.gyujtemeny_id and g.owner_id = o.owner_id
                  where o.owner_id = p_owner
                    and g.cards @> array['sajat/' || p_id::text]
                    and public.naplo_teacher_of(o.class_id, o.owner_id)
                    and public.szokartya_osztaly_tagja(o.class_id))
$$;

-- ============================================================ hozzárendelés: ellenőrzés és korlátok
create or replace function public.szokartya_gyo_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare v_owner uuid; v_n int;
begin
  select g.owner_id into v_owner from public.szokartya_gyujtemeny g where g.id = new.gyujtemeny_id;
  if v_owner is null or v_owner is distinct from public.naplo_uid() then
    raise exception 'nem_sajat_gyujtemeny' using errcode = 'P0001';
  end if;
  if not public.naplo_teacher_of(new.class_id, v_owner) then
    raise exception 'nem_tanara' using errcode = 'P0001', hint = 'Csak olyan osztályhoz rendelhető, ahol tanítasz.';
  end if;
  if exists (select 1 from public.naplo_classes c where c.id = new.class_id and c.archived) then
    raise exception 'archivalt_osztaly' using errcode = 'P0001';
  end if;
  new.owner_id := v_owner;
  new.created_at := now();
  perform pg_advisory_xact_lock(hashtext('szokartya_gyo:' || new.gyujtemeny_id::text));
  select count(*) into v_n from public.szokartya_gyujtemeny_osztaly where gyujtemeny_id = new.gyujtemeny_id;
  if v_n >= 20 then raise exception 'tul_sok_osztaly' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('szokartya_gyo_c:' || new.class_id::text));
  select count(*) into v_n from public.szokartya_gyujtemeny_osztaly where class_id = new.class_id;
  if v_n >= 200 then raise exception 'tul_sok_gyujtemeny_osztalyban' using errcode = 'P0001'; end if;
  return new;
end $$;
drop trigger if exists szokartya_gyo_trg on public.szokartya_gyujtemeny_osztaly;
create trigger szokartya_gyo_trg before insert on public.szokartya_gyujtemeny_osztaly
  for each row execute function public.szokartya_gyo_trg();

alter table public.szokartya_gyujtemeny_osztaly enable row level security;
drop policy if exists szgo_select on public.szokartya_gyujtemeny_osztaly;
drop policy if exists szgo_insert on public.szokartya_gyujtemeny_osztaly;
drop policy if exists szgo_delete on public.szokartya_gyujtemeny_osztaly;
create policy szgo_select on public.szokartya_gyujtemeny_osztaly for select to authenticated
  using (owner_id = (select public.naplo_uid())
         or (public.naplo_teacher_of(class_id, owner_id) and public.szokartya_osztaly_tagja(class_id)));
create policy szgo_insert on public.szokartya_gyujtemeny_osztaly for insert to authenticated
  with check (owner_id = (select public.naplo_uid()) and public.naplo_is_teacher(class_id));
create policy szgo_delete on public.szokartya_gyujtemeny_osztaly for delete to authenticated
  using (owner_id = (select public.naplo_uid()));

revoke all on public.szokartya_gyujtemeny_osztaly from anon, public;
grant select, insert, delete on public.szokartya_gyujtemeny_osztaly to authenticated;

-- ============================================================ olvasás a hozzárendelt osztály tagjainak (új, csak select szabályok)
drop policy if exists szk_select_osztaly on public.szokartya_gyujtemeny;
create policy szk_select_osztaly on public.szokartya_gyujtemeny for select to authenticated
  using (public.szokartya_gy_osztalyban(id));
drop policy if exists szs_select_osztaly on public.szokartya_sajat;
create policy szs_select_osztaly on public.szokartya_sajat for select to authenticated
  using (public.szokartya_saj_osztalyban(id, owner_id));

revoke all on function public.szokartya_gyo_trg() from public, anon, authenticated;
revoke all on function public.szokartya_osztaly_tagja(uuid) from public, anon;
revoke all on function public.szokartya_gy_osztalyban(uuid) from public, anon;
revoke all on function public.szokartya_saj_osztalyban(uuid, uuid) from public, anon;
grant execute on function public.szokartya_osztaly_tagja(uuid) to authenticated;
grant execute on function public.szokartya_gy_osztalyban(uuid) to authenticated;
grant execute on function public.szokartya_saj_osztalyban(uuid, uuid) to authenticated;

commit;
