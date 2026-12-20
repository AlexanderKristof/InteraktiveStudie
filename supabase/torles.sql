-- MiTudi – automatikus törlés (30 nap) a párbajszobákhoz + a fékező segédtáblák takarítása
-- Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.
-- Előfeltétel: a szobak*.sql, osztaly*.sql fájlok már lefutottak.
--
-- Mit töröl naponta (03:17 UTC-kor, a pg_cron ütemezővel)?
--   - a párbajszobákat, amelyeket 30 napnál régebben hoztak létre / indítottak el
--     (a játékosok, becenevek, pontok és a szerveren őrzött válaszkulcsok vele együtt törlődnek);
--   - a kódpróbálgatást fékező naplót (room_peek_fails, class_lookup_fails) 1 nap után;
--   - a lejárt tanári jeleket (class_teacher_tokens).
-- A heti kihívás és az osztályterem adatait ez NEM érinti (ott a tag / a létrehozó töröl).
-- Ugyanezt kézzel is lefuttathatod:  select public.mitudi_cleanup();

-- 1) a pg_cron bővítmény (Supabase-en: Database → Extensions → pg_cron; ez a sor ugyanazt teszi)
create extension if not exists pg_cron;

-- 2) a takarító függvény
create or replace function public.mitudi_cleanup() returns jsonb
  language plpgsql volatile security definer set search_path = '' as $$
declare n_rooms int; n_fails int; n_peek int; n_tok int;
begin
  delete from public.rooms r
   where greatest(r.created_at, coalesce(r.started_at, r.created_at)) < now() - interval '30 days';
  get diagnostics n_rooms = row_count;

  delete from public.room_peek_fails f where f.at < now() - interval '1 day';
  get diagnostics n_peek = row_count;

  delete from public.class_lookup_fails f where f.at < now() - interval '1 day';
  get diagnostics n_fails = row_count;

  delete from public.class_teacher_tokens t where t.expires_at < now();
  get diagnostics n_tok = row_count;

  return jsonb_build_object('rooms', n_rooms, 'room_peek_fails', n_peek, 'class_lookup_fails', n_fails, 'teacher_tokens', n_tok);
end $$;

revoke all on function public.mitudi_cleanup() from public, anon, authenticated;

-- 3) gyorsabb keresés a dátum szerint
create index if not exists rooms_created_idx on public.rooms(created_at);

-- 4) napi ütemezés (ha már létezik, előbb levesszük, így a fájl újra futtatható)
do $$ begin
  perform cron.unschedule(j.jobid) from cron.job j where j.jobname = 'mitudi-torles';
end $$;
select cron.schedule('mitudi-torles', '17 3 * * *', 'select public.mitudi_cleanup()');

-- 5) azonnali első takarítás (a 30 napnál régebbi szobák most rögtön eltűnnek)
select public.mitudi_cleanup();

-- Ellenőrzés:  select jobname, schedule, active from cron.job;
--              select status, start_time, return_message from cron.job_run_details order by start_time desc limit 5;
