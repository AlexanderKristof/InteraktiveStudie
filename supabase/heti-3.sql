-- MiTudi – 🏆 Heti kihívás, 3. rész: a user_id oszlop elrejtése a nyilvános táblából.
--
-- MIT CSINÁL?
--   A heti_eredmenyek táblából a user_id oszlopot sem a névtelen (anon), sem a belépett (authenticated) szerep
--   nem olvashatja többé közvetlenül; a többi oszlop olvasható marad. A „ki vagyok én a ranglistán” kérdésre
--   a heti-2.sql heti_lista nézete válaszol (me mező).
--
-- MIKOR FUTTASD?
--   CSAK a kliens frissítése UTÁN! Előfeltétel:
--     - lefutott a supabase/heti-2.sql (heti_lista nézet), és
--     - élesben már az a js/hetikihivas.js van, amelyik a ranglistát és a saját helyezést a heti_lista nézetből
--       olvassa, és sehol sem kér user_id-t a heti_eredmenyek táblából.
--   Ha a régi kliens még él, a ranglistája ettől 42501 („permission denied for table heti_eredmenyek”) hibát kap.
--   (Érdemes a kliens kiadása után 1–2 napot várni, hogy a böngészők / a service worker frissüljenek.)
--   Többször is futtatható (idempotens).
--   Visszavonás vészhelyzetben: grant select on public.heti_eredmenyek to anon, authenticated;

begin;
revoke select on public.heti_eredmenyek from anon, authenticated;
grant select (id, week, level, nick, score, correct, time_ms, created_at) on public.heti_eredmenyek to anon, authenticated;
commit;

notify pgrst, 'reload schema';
