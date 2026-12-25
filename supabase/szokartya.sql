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
--   Belépés vagy tanári jog nélkül az oldal a gyűjteményeket csak az adott eszközön tárolja.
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

commit;
