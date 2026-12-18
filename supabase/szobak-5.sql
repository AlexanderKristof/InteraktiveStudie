-- MiTudi – online párbajszobák, 5. rész: olvasás csak tagoknak + az összesítő pontok írásjogának visszavonása.
--
-- MIT CSINÁL?
--   1) A rooms és a players táblát csak a szoba tagjai (akiknek van sora a szobában) és a gazda olvashatják;
--      névtelen (anon) szerep semmit sem olvashat közvetlenül. Így a szobák, becenevek, beküldések nem listázhatók
--      ki tömegesen az anon kulccsal. A nem tagok a belépő nézethez a mitudi_room_peek(code) RPC-t használják
--      (szobak-4.sql). A saját sor mindig látszik (a beszúrás visszaolvasásához).
--   2) A players.score / answered / correct / finished oszlopot a kliens nem írhatja többé (a pontokat mindenki a
--      beküldésekből – players.answers – számolja); csak az answers és a game írható.
--
-- MIKOR FUTTASD?
--   CSAK a js/szobak.js frissítése UTÁN! A mostani (élő) kliens ettől ELROMLIK:
--     - belépés ELŐTT (meghívó link, „Belépés kóddal”) közvetlenül olvassa a rooms és players táblát – nem tagként
--       üres választ kapna („Nincs ilyen szoba”);
--     - a push() és a resetMine() score / answered / correct / finished mezőt is küld – 42501 hibát kapna.
--   Előfeltétel: szobak.sql … szobak-4.sql, és élesben az a js/szobak.js, amelyik
--     (a) belépés előtt (nem tagként) a mitudi_room_peek RPC-t hívja a rooms / players helyett,
--     (b) a „Szobáim” listában a nem tag szobáknál nem számít a rooms olvasására,
--     (c) a players frissítésekor csak { answers } / { game, answers: [] } mezőt küld.
--   (Érdemes a kliens kiadása után 1–2 napot várni, hogy a böngészők / a service worker frissüljenek.)
--   Többször is futtatható (idempotens).
--   Visszavonás vészhelyzetben: a szobak.sql rooms_read / players_read szabályai (using (true)) és
--   grant select on public.rooms, public.players to anon, authenticated;
--   grant update (score, answered, correct, finished, answers, game) on public.players to authenticated;

begin;

-- ============================================================ 1) olvasás csak tagoknak
drop policy if exists rooms_read on public.rooms;
create policy rooms_read on public.rooms for select to authenticated
  using (host_id = auth.uid() or public.mitudi_room_member(code));
drop policy if exists players_read on public.players;
create policy players_read on public.players for select to authenticated
  using (user_id = auth.uid() or public.mitudi_room_member(room_code));
revoke select on public.rooms, public.players from anon;
grant select on public.rooms, public.players to authenticated;

-- ============================================================ 2) összesítők írásjoga
revoke update on public.players from authenticated;
grant update (answers, game) on public.players to authenticated;

commit;

notify pgrst, 'reload schema';
