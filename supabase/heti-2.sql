-- MiTudi – 🏆 Heti kihívás, 2. rész: szigorúbb becenév, minimális játékidő, ranglista-nézet a felhasználó-azonosító nélkül.
--
-- MIT CSINÁL?
--   1) Becenév: nem lehet benne láthatatlan / irányváltó jel, és nem kezdődhet / végződhet szóközzel
--      (a meglévő sorokat megtisztítja; ha a név így 2 karakternél rövidebb lenne, „Játékos” lesz belőle).
--   2) time_ms >= 4000: 10 kérdést 4 mp alatt ember nem old meg – ez a gépi beküldést fogja meg.
--      NOT VALID: a régi sorokat nem ellenőrzi, csak az újakat.
--   3) public.heti_lista nézet: a ranglista a user_id NÉLKÜL, helyette egy „me” mező (igaz = a saját sorod).
--      A kliens innen olvasson; így a nyilvános ranglistáról nem gyűjthetők a névtelen felhasználók azonosítói.
--
-- MIKOR FUTTASD?
--   MOST is futtatható: a mostani (élő) js/hetikihivas.js-t NEM töri el – a user_id oszlop olvasási jogát itt még
--   NEM vonjuk vissza (a mostani kliens még a heti_eredmenyek.user_id-t olvassa).
--   A visszavonás a supabase/heti-3.sql-ben van: azt CSAK akkor futtasd, amikor már az a js/hetikihivas.js él,
--   amelyik a heti_lista nézetből olvas (különben a ranglista 42501 „permission denied” hibát kap).
--   Előfeltétel: supabase/heti.sql. Többször is futtatható (idempotens).
--   Futtatás: Supabase → SQL Editor → New query → ezt a teljes fájlt bemásolni → Run.

begin;

-- ============================================================ 1) becenév
-- U+00AD lágy kötőjel, U+200B–U+200F nulla szélességű és irányjelek, U+202A–U+202E irányváltók,
-- U+2060–U+2069 szóösszekötő és izolálók, U+FEFF BOM
update public.heti_eredmenyek
  set nick = case
    when char_length(left(btrim(regexp_replace(regexp_replace(nick, '[[:cntrl:]<>\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'), '\s+', ' ', 'g')), 20)) >= 2
      then left(btrim(regexp_replace(regexp_replace(nick, '[[:cntrl:]<>\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'), '\s+', ' ', 'g')), 20)
    else 'Játékos' end
  where nick <> btrim(nick) or char_length(nick) > 20 or nick ~ '[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]';
alter table public.heti_eredmenyek drop constraint if exists heti_nick_szigoru;
alter table public.heti_eredmenyek add constraint heti_nick_szigoru check (
  char_length(nick) between 2 and 20
  and nick = btrim(nick)
  and nick !~ '[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]');

-- ============================================================ 2) minimális játékidő (csak az új sorokra)
alter table public.heti_eredmenyek drop constraint if exists heti_ido_min;
alter table public.heti_eredmenyek add constraint heti_ido_min check (time_ms >= 4000) not valid;

-- ============================================================ 3) ranglista-nézet user_id nélkül
-- A nézet a tulajdonosa jogaival fut (nem security_invoker), így a heti-3.sql utáni oszlopszintű jog mellett is
-- olvassa a user_id-t – de csak a „me” mezőt adja ki belőle. Az auth.uid() a HÍVÓ munkamenetét adja.
create or replace view public.heti_lista as
  select e.id, e.week, e.level, e.nick, e.score, e.correct, e.time_ms, e.created_at,
         coalesce(e.user_id = auth.uid(), false) as me
  from public.heti_eredmenyek e;
comment on view public.heti_lista is 'Heti kihívás ranglista: user_id nélkül, me = a hívó saját sora.';
revoke all on public.heti_lista from anon, authenticated;
grant select on public.heti_lista to anon, authenticated;

commit;

-- A PostgREST sémagyorsítótár frissítése (az új nézet azonnal elérhető legyen).
notify pgrst, 'reload schema';
