-- MiTudi – 👥 Tanulószoba (a korábbi „Osztályterem”), 5. rész: A CSOPORTTÍPUS MEGSZÜNTETÉSE.
--
-- MIT CSINÁL?
--   A „👥 Baráti csoport / 🏫 Tanári osztályterem” megkülönböztetés (osztaly-4.sql) megszűnik: minden Tanulószoba
--   egyforma, bárki létrehozhatja. (A tanári rész a Tanári naplóban van, jóváhagyott tanári jogosultsággal –
--   supabase/naplo-7.sql.) A felület neve „Osztályterem” helyett „Tanulószoba”; a táblák és azonosítók nem változnak.
--   1) minden csoport: kind = 'barati', teacher_name = null (az oszlopok maradnak – ártalmatlanok, a régi kliens is
--      olvashatja őket; a mitudi_class_lookup továbbra is visszaadja őket, mindig 'barati' / null értékkel);
--   2) törli a tanári jel és a jelölés függvényeit (mitudi_teacher_token, mitudi_class_set_kind) és a táblájukat
--      (class_teacher_tokens, class_verifications – ez utóbbiban volt a jelölő tanár napló-azonosítója);
--   3) a napi takarító (mitudi_cleanup, torles.sql) új változata már nem hivatkozik a törölt class_teacher_tokens
--      táblára (a torles.sql is frissült; ha újra lefuttatod, az is ezt a változatot írja be).
--
-- MIKOR FUTTASD?
--   Az osztaly.sql … osztaly-4.sql UTÁN (a torles.sql előtt vagy után – mindkét sorrend jó). Az osztaly-4.sql-t ezután
--   NE futtasd újra. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

-- ============================================================ 1) minden csoport egyforma
update public.classes set kind = 'barati', teacher_name = null where kind is distinct from 'barati' or teacher_name is not null;

-- ============================================================ 2) a tanári jel és a jelölés megszűnik
drop function if exists public.mitudi_class_set_kind(uuid, text);
drop function if exists public.mitudi_teacher_token();
drop table if exists public.class_teacher_tokens;
drop table if exists public.class_verifications;

-- ============================================================ 3) a napi takarító – a tanári jelek nélkül
-- (csak akkor írjuk át, ha a torles.sql már lefutott; ha nem, a torles.sql frissített változata hozza létre)
do $do$
begin
  if to_regprocedure('public.mitudi_cleanup()') is not null then
    execute $f$
create or replace function public.mitudi_cleanup() returns jsonb
  language plpgsql volatile security definer set search_path = '' as $$
declare n_rooms int; n_fails int; n_peek int;
begin
  delete from public.rooms r
   where greatest(r.created_at, coalesce(r.started_at, r.created_at)) < now() - interval '30 days';
  get diagnostics n_rooms = row_count;

  delete from public.room_peek_fails f where f.at < now() - interval '1 day';
  get diagnostics n_peek = row_count;

  delete from public.class_lookup_fails f where f.at < now() - interval '1 day';
  get diagnostics n_fails = row_count;

  return jsonb_build_object('rooms', n_rooms, 'room_peek_fails', n_peek, 'class_lookup_fails', n_fails);
end $$;
$f$;
    execute 'revoke all on function public.mitudi_cleanup() from public, anon, authenticated';
  end if;
end $do$;

commit;

notify pgrst, 'reload schema';
