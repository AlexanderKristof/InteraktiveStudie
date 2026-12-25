-- MiTudi – 📒 Tanári napló, 12. kör: 📋 szempontsoros (rubrikás) szöveges értékelés.
--
-- Futtatás: Supabase → SQL Editor → az egész fájl → Run. Előfeltétel: naplo.sql és naplo-9.sql (értékelések).
-- Többször is lefuttatható (idempotens).
--
-- 1) naplo_evaluations.rubric (jsonb, nem kötelező): a szempontsoros értékelés kattintásai, hogy később
--    visszatölthetők és javíthatók legyenek. Formátum: { "t": sablon-azonosító, "n": a sablon neve,
--    "c": { "0": "kivalo", "1": "jol", … } (kategória sorszáma → szint), "o": felülírt összesítés vagy "" }.
--    Legfeljebb 4000 bájt. Ugyanazok a jogok, mint az értékelés szövegére (naplo-9.sql); a szülő / diák is
--    látja, ha az értékelés „látható” – de ez csak a szövegben is szereplő szinteket tartalmazza.
--    Ha ez a fájl még nincs futtatva, a felület rubric nélkül ment (a választások csak a szövegben maradnak meg).
--
-- 2) naplo_rubrics: a tanár SAJÁT szempontsor-sablonjai (a beépített sablonok a programban vannak).
--    - id, owner_id (= naplo_uid(), a trigger tölti), name (1–120 karakter), grade (1–13 vagy null = bármelyik),
--      subject (≤ 80 karakter vagy null), data (jsonb: { "levels": […], "cats": [ { "name": …, "d": { "kivalo": [mondatok],
--      "jol": […], "megfelelt": […], "felzarkozas": […] } } ] }, legfeljebb 20 000 bájt, 1–12 kategória), created_at, updated_at.
--    - Csak a tulajdonosa látja és írja (RLS). Legfeljebb 50 sablon tanáronként ('tul_sok_sablon').
--    - Méret: egy sablon kb. 2–6 KB.

begin;

-- ============================================================ 1) rubric oszlop az értékeléseken

alter table public.naplo_evaluations add column if not exists rubric jsonb;
alter table public.naplo_evaluations drop constraint if exists naplo_evaluations_rubric_chk;
alter table public.naplo_evaluations add constraint naplo_evaluations_rubric_chk
  check (rubric is null or (jsonb_typeof(rubric) = 'object' and octet_length(rubric::text) <= 4000));

-- ============================================================ 2) saját sablonok

create table if not exists public.naplo_rubrics (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  grade       smallint check (grade between 1 and 13),
  subject     text check (char_length(subject) <= 80),
  data        jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 20000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists naplo_rubrics_owner_idx on public.naplo_rubrics(owner_id);

create or replace function public.naplo_rubrics_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  new.name := public.naplo_clean(new.name, 120);
  new.subject := nullif(public.naplo_clean(new.subject, 80), '');
  if coalesce(new.name, '') = '' then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  if jsonb_typeof(new.data -> 'cats') is distinct from 'array' then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  n := jsonb_array_length(new.data -> 'cats');
  if n < 1 or n > 12 then raise exception 'hibas_adat' using errcode = 'P0001'; end if;
  if tg_op = 'INSERT' then
    new.owner_id := public.naplo_uid();
    if new.owner_id is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
    perform pg_advisory_xact_lock(hashtext('naplo_rubrics:' || new.owner_id::text));
    if (select count(*) from public.naplo_rubrics r where r.owner_id = new.owner_id) >= 50 then
      raise exception 'tul_sok_sablon' using errcode = 'P0001';
    end if;
    new.created_at := now();
  else
    new.owner_id := old.owner_id; new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists naplo_rubrics_trg on public.naplo_rubrics;
create trigger naplo_rubrics_trg before insert or update on public.naplo_rubrics
  for each row execute function public.naplo_rubrics_trg();

alter table public.naplo_rubrics enable row level security;
revoke all on public.naplo_rubrics from anon, public;
grant select, insert, update, delete on public.naplo_rubrics to authenticated;

drop policy if exists naplo_rubrics_read on public.naplo_rubrics;
create policy naplo_rubrics_read on public.naplo_rubrics for select to authenticated
  using (owner_id = public.naplo_uid());
drop policy if exists naplo_rubrics_ins on public.naplo_rubrics;
create policy naplo_rubrics_ins on public.naplo_rubrics for insert to authenticated
  with check (owner_id = public.naplo_uid());
drop policy if exists naplo_rubrics_upd on public.naplo_rubrics;
create policy naplo_rubrics_upd on public.naplo_rubrics for update to authenticated
  using (owner_id = public.naplo_uid()) with check (owner_id = public.naplo_uid());
drop policy if exists naplo_rubrics_del on public.naplo_rubrics;
create policy naplo_rubrics_del on public.naplo_rubrics for delete to authenticated
  using (owner_id = public.naplo_uid());

revoke all on function public.naplo_rubrics_trg() from public, anon, authenticated;

commit;

-- Ellenőrzés: select count(*) from public.naplo_rubrics;   (0 sor, hiba nélkül)
--             select rubric from public.naplo_evaluations limit 1;
