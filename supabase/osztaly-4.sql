-- MiTudi – 🏫 Osztályterem, 4. rész: TANÁRI OSZTÁLYTEREM és BARÁTI CSOPORT.
--
-- MIT CSINÁL?
--   Eddig bárki – akár egy diák is, névtelenül – nyithatott „9.B fizika” nevű osztálytermet, ami tanárinak látszott.
--   Mostantól minden csoportnak fajtája van:
--     👥 Baráti csoport (alapértelmezés): bárki létrehozhatja, a felület egyértelműen így jelöli.
--     🏫 Tanári osztályterem: csak akkor, ha a létrehozó a Tanári naplóba is be van lépve e-mail-címmel igazolt
--        fiókkal, amelyikhez legalább egy napló-osztály tartozik (osztályfőnökként vagy szaktanárként). A tanár neve
--        (a napló profilneve) megjelenik a csoportban.
--   1) classes.kind ('barati' | 'tanari') és classes.teacher_name – a kliens közvetlenül NEM írhatja (nincs rá jog).
--   2) mitudi_teacher_token(): a Tanári naplóba belépett tanár 10 percig érvényes, egyszer használható jelet kér.
--   3) mitudi_class_set_kind(osztály, jel): a csoport létrehozója a jellel tanárivá teszi a csoportot; jel nélkül
--      visszaállítja baráti csoportra. A tanár napló-azonosítója külön, nem olvasható táblában marad.
--   4) mitudi_class_lookup: a belépő nézet is megkapja a fajtát és a tanár nevét.
--   A meglévő csoportok baráti csoportok lesznek; a tanár a 👑 Kezelés fülön egy kattintással tanárivá teheti.
--
-- MIKOR FUTTASD?
--   Bármikor (a régi kliens nem használja az új oszlopokat). Előfeltétel: osztaly.sql … osztaly-3.sql és naplo.sql.
--   Többször is futtatható. Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

-- ============================================================ 1) fajta és tanárnév
alter table public.classes add column if not exists kind text not null default 'barati';
alter table public.classes add column if not exists teacher_name text;
do $$ begin
  alter table public.classes add constraint classes_kind_chk check (kind in ('barati', 'tanari'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.classes add constraint classes_teacher_chk
    check ((kind = 'barati' and teacher_name is null) or (kind = 'tanari' and char_length(teacher_name) between 2 and 80));
exception when duplicate_object then null; end $$;

create table if not exists public.class_verifications (
  class_id    uuid primary key references public.classes(id) on delete cascade,
  teacher_id  uuid not null,
  verified_at timestamptz not null default now()
);
alter table public.class_verifications enable row level security;
revoke all on public.class_verifications from anon, authenticated;

create table if not exists public.class_teacher_tokens (
  token      text primary key,
  user_id    uuid not null,
  name       text not null,
  expires_at timestamptz not null
);
alter table public.class_teacher_tokens enable row level security;
revoke all on public.class_teacher_tokens from anon, authenticated;

-- ============================================================ 2) tanári jel (a Tanári napló munkamenetéből)
create or replace function public.mitudi_teacher_token() returns jsonb
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := public.naplo_uid(); nm text; tok text;
begin
  if uid is null then raise exception 'nincs_tanari_fiok' using errcode = '42501', hint = 'Lépj be a Tanári naplóba.'; end if;
  if not exists (select 1 from auth.users u where u.id = uid and u.email_confirmed_at is not null) then
    raise exception 'nincs_igazolva' using errcode = 'P0001', hint = 'Előbb erősítsd meg az e-mail-címedet.';
  end if;
  select p.display_name into nm from public.naplo_profiles p where p.user_id = uid;
  if nm is null then raise exception 'nincs_profil' using errcode = 'P0001', hint = 'Add meg a neved a Tanári naplóban.'; end if;
  if not exists (select 1 from public.naplo_classes c where c.owner_id = uid)
     and not exists (select 1 from public.naplo_teachers t where t.user_id = uid) then
    raise exception 'nem_tanar' using errcode = 'P0001', hint = 'Előbb hozz létre egy osztályt a Tanári naplóban, vagy fogadj el egy szaktanári meghívót.';
  end if;
  delete from public.class_teacher_tokens t where t.expires_at < now() or t.user_id = uid;
  tok := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.class_teacher_tokens(token, user_id, name, expires_at) values (tok, uid, left(nm, 80), now() + interval '10 minutes');
  return jsonb_build_object('token', tok, 'name', left(nm, 80));
end $$;
revoke execute on function public.mitudi_teacher_token() from public, anon;
grant execute on function public.mitudi_teacher_token() to authenticated;

-- ============================================================ 3) fajta beállítása (a csoport létrehozója, a saját munkamenetéből)
create or replace function public.mitudi_class_set_kind(p_class uuid, p_token text)
  returns table (kind text, teacher_name text)
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := auth.uid(); tk public.class_teacher_tokens%rowtype;
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  if not exists (select 1 from public.classes c where c.id = p_class and c.host_id = uid) then
    raise exception 'nem_gazda' using errcode = '42501';
  end if;
  if p_token is null or btrim(p_token) = '' then
    update public.classes c set kind = 'barati', teacher_name = null where c.id = p_class;
    delete from public.class_verifications v where v.class_id = p_class;
  else
    delete from public.class_teacher_tokens t where t.token = p_token and t.expires_at >= now() returning * into tk;
    if tk.token is null then raise exception 'lejart_jel' using errcode = 'P0001', hint = 'A tanári igazolás lejárt – próbáld újra.'; end if;
    update public.classes c set kind = 'tanari', teacher_name = tk.name where c.id = p_class;
    insert into public.class_verifications(class_id, teacher_id) values (p_class, tk.user_id)
      on conflict (class_id) do update set teacher_id = excluded.teacher_id, verified_at = now();
  end if;
  return query select c.kind, c.teacher_name from public.classes c where c.id = p_class;
end $$;
revoke execute on function public.mitudi_class_set_kind(uuid, text) from public, anon;
grant execute on function public.mitudi_class_set_kind(uuid, text) to authenticated;

-- átnevezéskor a fajta nem változik; a fajtát / tanárnevet a kliens közvetlenül nem írhatja (a jog csak name, locked, archived)
revoke update on public.classes from authenticated;
grant update (name, locked, archived) on public.classes to authenticated;

-- ============================================================ 4) belépő nézet: fajta és tanárnév
drop function if exists public.mitudi_class_lookup(text);
create function public.mitudi_class_lookup(p_code text)
  returns table (id uuid, code text, name text, locked boolean, archived boolean, members int, is_member boolean, is_host boolean,
                 kind text, teacher_name text)
  language plpgsql volatile security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'nincs_munkamenet' using errcode = '42501'; end if;
  perform public.mitudi_class_fail_check(uid);
  return query select c.id, c.code, c.name, c.locked, c.archived,
         (select count(*)::int from public.class_members m where m.class_id = c.id),
         exists (select 1 from public.class_members m where m.class_id = c.id and m.user_id = uid),
         c.host_id = uid, c.kind, c.teacher_name
    from public.classes c where c.code = upper(btrim(coalesce(p_code, '')));
  if not found then insert into public.class_lookup_fails(user_id) values (uid); end if;
end $$;
revoke execute on function public.mitudi_class_lookup(text) from public, anon;
grant execute on function public.mitudi_class_lookup(text) to authenticated;

commit;

notify pgrst, 'reload schema';
