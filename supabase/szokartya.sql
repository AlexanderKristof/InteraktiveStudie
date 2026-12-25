-- MiTudi – 🖼️ Képes szókártyák: TANÁRI GYŰJTEMÉNYEK (Supabase).
--
-- MIT CSINÁL?
--   A Képes szókártyák oldalon (#/szokartyak) a tanár kártyákat kedvelhet be, és saját, elnevezett gyűjteményekbe
--   rakhatja őket (pl. „3.b – állatok”). Ez a fájl a gyűjtemények tárolását hozza létre a FIÓKBAN, hogy bármelyik
--   gépen belépve meglegyenek.
--   - szokartya_gyujtemeny: gyűjteményenként egy sor – tulajdonos, név (1–60 karakter), a kártyák azonosítói
--     („tema/szo”, pl. 'haziallatok/cow'; legfeljebb 400), időpontok.
--   - Csak a SAJÁT gyűjteményeit látja és módosítja mindenki (RLS). ÚJ gyűjteményt csak jóváhagyott tanár (vagy a
--     főadmin) hozhat létre (supabase/naplo-7.sql: naplo_is_approved_teacher). Egy fiókhoz legfeljebb 60 gyűjtemény.
--     Névtelen munkamenet (naplo_uid() = null) semmit nem lát és nem ír.
--   - A fiók törlésekor a gyűjtemények is törlődnek (kaszkád az auth.users-re).
--   - szokartya_sajat: a tanár SAJÁT kártyái (#/szokartyak/sajat) – angol szó, magyar jelentés, feltöltött kép
--     (a böngésző kicsinyíti: legfeljebb ~90 KB-os WebP/JPEG/PNG „data:” kép), és nem kötelező saját hangfelvétel
--     angolul és/vagy magyarul (legfeljebb ~4 mp). Fiókonként legfeljebb 300 kártya; csak a tulajdonos látja és
--     módosítja; ÚJ kártyát csak jóváhagyott tanár hozhat létre. A saját kártya gyűjteménybe is tehető ('sajat/<id>').
--   Belépés vagy tanári jog nélkül az oldal a gyűjteményeket és a saját kártyákat csak az adott eszközön tárolja.
--
-- MIKOR FUTTASD?
--   A naplo.sql … naplo-7.sql UTÁN (a naplo_uid és a naplo_is_approved_teacher függvény kell hozzá). Többször is
--   futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

create table if not exists public.szokartya_gyujtemeny (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  cards text[] not null default '{}' check (cardinality(cards) <= 400),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists szokartya_gyujtemeny_owner on public.szokartya_gyujtemeny (owner_id, updated_at desc);

-- kártya-azonosítók formája és darabszám-korlát; a tulajdonos nem cserélhető; frissítési idő
create or replace function public.szokartya_gy_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare v_n int;
begin
  if exists (select 1 from unnest(new.cards) c where c !~ '^[a-z0-9-]{1,40}/[a-z0-9-]{1,40}$') then
    raise exception 'rossz_kartya' using errcode = 'P0001';
  end if;
  new.name := btrim(new.name);
  if tg_op = 'INSERT' then
    new.owner_id := public.naplo_uid();
    if new.owner_id is null or not public.naplo_is_approved_teacher() then
      raise exception 'nem_tanar' using errcode = 'P0001', hint = 'Ehhez jóváhagyott tanári jogosultság kell.';
    end if;
    select count(*) into v_n from public.szokartya_gyujtemeny where owner_id = new.owner_id;
    if v_n >= 60 then raise exception 'tul_sok_gyujtemeny' using errcode = 'P0001'; end if;
    new.created_at := now();
  else
    new.owner_id := old.owner_id;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists szokartya_gy_trg on public.szokartya_gyujtemeny;
create trigger szokartya_gy_trg before insert or update on public.szokartya_gyujtemeny
  for each row execute function public.szokartya_gy_trg();

alter table public.szokartya_gyujtemeny enable row level security;
drop policy if exists szk_select on public.szokartya_gyujtemeny;
drop policy if exists szk_insert on public.szokartya_gyujtemeny;
drop policy if exists szk_update on public.szokartya_gyujtemeny;
drop policy if exists szk_delete on public.szokartya_gyujtemeny;
create policy szk_select on public.szokartya_gyujtemeny for select to authenticated using (owner_id = public.naplo_uid());
create policy szk_insert on public.szokartya_gyujtemeny for insert to authenticated with check (public.naplo_is_approved_teacher());
create policy szk_update on public.szokartya_gyujtemeny for update to authenticated using (owner_id = public.naplo_uid()) with check (owner_id = public.naplo_uid());
create policy szk_delete on public.szokartya_gyujtemeny for delete to authenticated using (owner_id = public.naplo_uid());

revoke all on public.szokartya_gyujtemeny from anon, public;
grant select, insert, update, delete on public.szokartya_gyujtemeny to authenticated;
revoke all on function public.szokartya_gy_trg() from public, anon, authenticated;

-- ============================================================ 📸 saját kártyák
create table if not exists public.szokartya_sajat (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  en text not null check (char_length(btrim(en)) between 1 and 80),
  hu text not null check (char_length(btrim(hu)) between 1 and 80),
  img text not null check (char_length(img) <= 120000 and img ~ '^data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$'),
  aud_en text check (aud_en is null or (char_length(aud_en) <= 100000 and aud_en ~ '^data:audio/[a-z0-9.+-]+(;codecs=[a-z0-9.,+-]+)?;base64,[A-Za-z0-9+/]+=*$')),
  aud_hu text check (aud_hu is null or (char_length(aud_hu) <= 100000 and aud_hu ~ '^data:audio/[a-z0-9.+-]+(;codecs=[a-z0-9.,+-]+)?;base64,[A-Za-z0-9+/]+=*$')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists szokartya_sajat_owner on public.szokartya_sajat (owner_id, created_at);

create or replace function public.szokartya_saj_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare v_n int;
begin
  new.en := btrim(regexp_replace(new.en, '[\u0001-\u001f\u007f]', ' ', 'g'));
  new.hu := btrim(regexp_replace(new.hu, '[\u0001-\u001f\u007f]', ' ', 'g'));
  if tg_op = 'INSERT' then
    new.owner_id := public.naplo_uid();
    if new.owner_id is null or not public.naplo_is_approved_teacher() then
      raise exception 'nem_tanar' using errcode = 'P0001', hint = 'Ehhez jóváhagyott tanári jogosultság kell.';
    end if;
    perform pg_advisory_xact_lock(hashtext('szokartya_sajat:' || new.owner_id::text));
    select count(*) into v_n from public.szokartya_sajat where owner_id = new.owner_id;
    if v_n >= 300 then raise exception 'tul_sok_kartya' using errcode = 'P0001'; end if;
    new.created_at := now();
  else
    new.owner_id := old.owner_id;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists szokartya_saj_trg on public.szokartya_sajat;
create trigger szokartya_saj_trg before insert or update on public.szokartya_sajat
  for each row execute function public.szokartya_saj_trg();

alter table public.szokartya_sajat enable row level security;
drop policy if exists szs_select on public.szokartya_sajat;
drop policy if exists szs_insert on public.szokartya_sajat;
drop policy if exists szs_update on public.szokartya_sajat;
drop policy if exists szs_delete on public.szokartya_sajat;
create policy szs_select on public.szokartya_sajat for select to authenticated using (owner_id = public.naplo_uid());
create policy szs_insert on public.szokartya_sajat for insert to authenticated with check (public.naplo_is_approved_teacher());
create policy szs_update on public.szokartya_sajat for update to authenticated using (owner_id = public.naplo_uid()) with check (owner_id = public.naplo_uid());
create policy szs_delete on public.szokartya_sajat for delete to authenticated using (owner_id = public.naplo_uid());

revoke all on public.szokartya_sajat from anon, public;
grant select, insert, update, delete on public.szokartya_sajat to authenticated;
revoke all on function public.szokartya_saj_trg() from public, anon, authenticated;

commit;
