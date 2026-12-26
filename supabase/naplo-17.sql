-- MiTudi tanári napló – 17. lépés: tanári meghívó tantárgyakkal
-- Futtatás: a Supabase SQL Editorban a naplo-16.sql UTÁN (többször is futtatható, idempotens).
-- Nélküle a napló a mai módon működik: a meghívott szaktanár a csatlakozás után a Tantárgyak fülön kapja meg a tantárgyát.
--
-- 1) naplo_invites.subjects (uuid[], nem kötelező): a szaktanári ('tanar') kódhoz az osztályfőnök megadhatja, melyik
--    tantárgy(ak)at kapja a meghívott tanár. Csak a naplo_invite_subjects() függvénnyel írható (az osztályfőnök, a saját
--    osztálya tantárgyaival, csak még fel nem használt szaktanári kódnál).
-- 2) beváltáskor (a naplo_invite_redeem a kód „uses” értékét növeli) egy trigger a megjelölt tantárgyakat a beváltó
--    tanárhoz rendeli – de csak azokat, amelyeknek még nincs tanára (másét nem veszi el).

alter table public.naplo_invites add column if not exists subjects uuid[];
alter table public.naplo_invites drop constraint if exists naplo_invites_subjects_chk;
alter table public.naplo_invites add constraint naplo_invites_subjects_chk
  check (subjects is null or (kind = 'tanar' and cardinality(subjects) between 1 and 40));

create or replace function public.naplo_invite_subjects(p_invite uuid, p_subjects uuid[])
  returns uuid[] language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); v public.naplo_invites%rowtype; s uuid[];
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  select * into v from public.naplo_invites x where x.id = p_invite for update;
  if not found or v.kind <> 'tanar' or v.uses > 0 or v.revoked
     or not exists (select 1 from public.naplo_classes c where c.id = v.class_id and c.owner_id = uid and not c.archived) then
    raise exception 'nincs_jog' using errcode = '42501';
  end if;
  select array_agg(distinct x.id) into s from public.naplo_subjects x where x.class_id = v.class_id and x.id = any(coalesce(p_subjects, '{}'::uuid[]));
  update public.naplo_invites x set subjects = case when cardinality(s) > 0 then s else null end where x.id = v.id;
  return s;
end $$;

create or replace function public.naplo_invite_subj_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid();
begin
  if new.kind = 'tanar' and new.subjects is not null and new.uses > old.uses and uid is not null
     and exists (select 1 from public.naplo_teachers t where t.class_id = new.class_id and t.user_id = uid) then
    update public.naplo_subjects s set teacher_id = uid
     where s.class_id = new.class_id and s.id = any(new.subjects) and s.teacher_id is null;
  end if;
  return new;
end $$;
drop trigger if exists naplo_invite_subj_trg on public.naplo_invites;
create trigger naplo_invite_subj_trg after update of uses on public.naplo_invites
  for each row execute function public.naplo_invite_subj_trg();

revoke execute on function public.naplo_invite_subjects(uuid, uuid[]), public.naplo_invite_subj_trg() from public, anon;
grant execute on function public.naplo_invite_subjects(uuid, uuid[]) to authenticated;
