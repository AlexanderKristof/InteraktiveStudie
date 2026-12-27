-- MiTudi tanári napló – 18. lépés: a meghívóval az osztályfőnök a SAJÁT tantárgyát is átadhatja
-- Futtatás: a Supabase SQL Editorban a naplo-17.sql UTÁN (többször is futtatható, idempotens).
-- Nélküle a napló a mai módon működik: a meghívóhoz megjelölt saját tantárgyat beváltáskor nem adjuk át
-- (a kliens ezt jelzi, és a Tantárgyak fülön a „🤝 Átadás…” gombbal kézzel odaadható).
--
-- 1) beváltáskor (naplo_invite_redeem → uses nő) a naplo-17 triggere eddig csak a GAZDÁTLAN tantárgyakat adta át.
--    Mostantól azt is, amelynek a tanára a kódot készítő osztályfőnök (épp ezeket akarja átadni). Más tanár tantárgyát
--    továbbra sem veszi el, és csak akkor ad át, ha a kód készítője (még mindig) az osztály osztályfőnöke.
-- 2) naplo_invite_handover_ok(): a kliens ebből tudja, hogy a szerver már ismeri az átadást (true).

create or replace function public.naplo_invite_subj_trg() returns trigger
  language plpgsql security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid();
begin
  if new.kind = 'tanar' and new.subjects is not null and new.uses > old.uses and uid is not null
     and exists (select 1 from public.naplo_teachers t where t.class_id = new.class_id and t.user_id = uid) then
    update public.naplo_subjects s set teacher_id = uid
     where s.class_id = new.class_id and s.id = any(new.subjects)
       and (s.teacher_id is null
            or (s.teacher_id = new.created_by
                and exists (select 1 from public.naplo_classes c where c.id = new.class_id and c.owner_id = new.created_by)));
  end if;
  return new;
end $$;
drop trigger if exists naplo_invite_subj_trg on public.naplo_invites;
create trigger naplo_invite_subj_trg after update of uses on public.naplo_invites
  for each row execute function public.naplo_invite_subj_trg();

create or replace function public.naplo_invite_handover_ok() returns boolean
  language sql stable security invoker set search_path = '' as $$ select true $$;

revoke execute on function public.naplo_invite_subj_trg() from public, anon;
revoke execute on function public.naplo_invite_handover_ok() from public, anon;
grant execute on function public.naplo_invite_handover_ok() to authenticated;
