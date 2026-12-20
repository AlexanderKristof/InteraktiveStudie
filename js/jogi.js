/* MiTudi – bizalmi oldalak: 🔒 Adatvédelem (#/adatvedelem), ✉️ Kapcsolat (#/kapcsolat), 📜 Felhasználási feltételek (#/feltetelek).
 * Közérthetően, szülőknek és tanároknak, a gyerekeknek külön „röviden” dobozzal.
 * A tények forrása a kód: js/stat.js (GoatCounter, 'nostat' kapcsoló, Do Not Track), js/szobak.js · js/hetikihivas.js ·
 * js/osztaly.js (👥 Tanulószoba – Supabase, névtelen munkamenet), js/naplo.js + supabase/naplo.sql (tanári napló: e-mailes fiók, valódi
 * diáknevek, ki mit lát, kaszkádtörlés), supabase/*.sql (mit tárol, ki látja, törlés), LICENSE (MIT + CC BY 4.0).
 * Ha ezek változnak, ezt az oldalt is frissíteni kell (FRISSITVE dátum). */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  /* ====== KITÖLTENDŐ / CSERÉLHETŐ ADATOK ====== */
  /* Üzemeltető neve (magánszemély esetén a teljes név, vállalkozásnál a cégnév). Üresen hagyva általános szöveg jelenik meg. */
  var UZEMELTETO = '';
  /* A Supabase-projekt adatközpontja (Supabase → Project Settings → General → Region), pl. 'Frankfurt, Németország (EU)'. Üresen nem írunk helyet. */
  var SB_HELY = '';
  var EMAIL = 'mitudi.hibak@gmail.com';
  var FRISSITVE = '2026. december 20.';
  /* ============================================ */

  function uzemelteto() { return UZEMELTETO ? esc(UZEMELTETO) : S.t('a MiTudi fejlesztője (magánszemély)'); }
  function mail(subject) { return 'mailto:' + EMAIL + (subject ? '?subject=' + encodeURIComponent(subject) : ''); }
  function mailLink(subject) { return '<a href="' + mail(subject) + '">' + EMAIL + '</a>'; }
  function crumbs(t) { return '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><span>' + t + '</span></nav>'; }
  function others(cur) {
    var l = [['adatvedelem', S.t('🔒 Adatvédelem')], ['feltetelek', S.t('📜 Felhasználási feltételek')], ['kapcsolat', S.t('✉️ Kapcsolat')], ['nevjegy', S.t('ℹ️ Névjegy')]];
    return '<p class="jg-more">' + l.filter(function (x) { return x[0] !== cur; }).map(function (x) { return '<a class="chip" href="#/' + x[0] + '">' + x[1] + '</a>'; }).join(' ') + '</p>';
  }
  function updated() { return '<p class="muted jg-upd">' + S.t('Utoljára frissítve: {d}', { d: FRISSITVE }) + '</p>'; }

  /* ---------- 🔒 Adatvédelem ---------- */
  function pageAdat(main) {
    var sbHely = SB_HELY ? ' ' + S.t('Az adatközpont helye: {h}.', { h: esc(SB_HELY) }) : '';
    main.innerHTML = crumbs(S.t('Adatvédelem')) + '<article class="lesson-body jg">' +
      '<h1>' + S.t('🔒 Adatvédelem – közérthetően') + '</h1>' +
      '<p class="jg-lead">' + S.t('Ez az oldal elmondja, milyen adat keletkezik, amikor a MiTudit használod, hol marad, ki látja, és hogyan törölheted. Szülőknek és tanároknak írtuk, de a gyerekeknek is van egy rövid változat.') + '</p>' +

      '<section class="card pad jg-kids" aria-labelledby="jg-kids-h"><h2 id="jg-kids-h">' + S.t('🧒 Gyerekeknek röviden') + '</h2><ul>' +
      '<li>' + S.t('Nem kell regisztrálnod, és nem kérjük a neved, a címed vagy a telefonszámod.') + '</li>' +
      '<li>' + S.t('A haladásod és a jegyzeteid csak a te eszközödön vannak. Mi nem látjuk őket.') + '</li>' +
      '<li>' + S.t('Az online párbajban, a heti kihívásban és a tanulószobában becenevet használsz. Mások látják – ezért ne a teljes neved legyen!') + '</li>' +
      '<li>' + S.t('A tanárod a tanári naplóban a valódi nevedet használhatja (például hogy hiányoztál, dicséretet vagy milyen jegyet kaptál). Ezt csak a tanáraid, a szüleid és – ha kapsz kódot – te látod.') + '</li>' +
      '<li>' + S.t('Ha valaki csúnyát ír, vagy valami furcsa, szólj egy felnőttnek (szülőnek, tanárnak).') + '</li>' +
      '</ul></section>' +

      '<h2>' + S.t('Ki üzemelteti?') + '</h2>' +
      '<p>' + S.t('Üzemeltető:') + ' <b>' + uzemelteto() + '</b>. ' + S.t('Elérhetőség:') + ' ' + mailLink(S.t('Adatvédelem')) + '. ' + S.t('Adatvédelmi kérdéssel, adattörlési kéréssel is ide írj.') + '</p>' +

      '<h2>' + S.t('💾 Ami csak a te eszközödön marad') + '</h2>' +
      S.md(S.t('A haladásod (elvégzett leckék, kvízeredmények, napi sorozat, kitűzők), a **jegyzeteid**, a beállításaid (téma, szint, nyelv) és a szülői felület napi naplója **a böngésződ helyi tárolójában** (localStorage) van ezen az eszközön. Ezeket **nem küldjük el sehova**, mi sem látjuk őket.\n\nHa a haladásodat másik eszközre viszed (fájlba mentés vagy átviteli link / QR-kód), az adat a fájlban vagy a linkben utazik – szerverre akkor sem kerül. Az átviteli linket ezért csak annak küldd el, akire rábíznád a haladásodat.\n\nAz alkalmazás offline működéséhez a böngésző a MiTudi fájljait is elmenti (gyorsítótár); ez csak tananyag, személyes adat nincs benne.')) +
      '<p class="row jg-row"><a class="btn" href="#/haladas">' + S.t('📈 Haladásom és mentés') + '</a><button type="button" class="btn" id="jg-wipe">' + S.t('🗑 Minden MiTudi-adat törlése ezen az eszközön') + '</button></p>' +
      '<p class="muted">' + S.t('A törlés előtt érdemes fájlba menteni a haladást (Haladásom és mentés oldal). A böngésző beállításaiban a „webhelyadatok törlése” ugyanezt teszi.') + '</p>' +

      '<h2>' + S.t('📊 Látogatásszámlálás (GoatCounter)') + '</h2>' +
      S.md(S.t('A **mitudi.hu** oldalon a GoatCounter nevű, adatvédelmet tisztelő szolgáltatással számoljuk, hányan és mely oldalakat nézik meg. **Nincs süti**, nincs hirdetés, nincs felhasználói profil.\n\n- Ami bekerül: az oldal neve (a cím lekérdezési része nélkül, így a haladásod vagy az átviteli link adata soha), az oldal címe, hogy melyik oldalról érkeztél, a böngésző és az operációs rendszer típusa, a képernyő mérete és a hozzávetőleges ország.\n- Ami nem: név, e-mail-cím, IP-cím (a GoatCounter nem tárolja), a haladásod, a jegyzeteid, a válaszaid.\n\nKikapcsolás: az alábbi kapcsolóval ezen az eszközön. Ha a böngésződben be van kapcsolva a „ne kövess” (Do Not Track vagy Global Privacy Control) jelzés, a számlálás magától sem fut. A letöltött, offline változat és a saját gépről megnyitott fájl nem számol semmit.')) +
      (S.statPanel ? S.statPanel() : '') +

      '<h2>' + S.t('🌐 Online funkciók: párbajszoba, heti kihívás, tanulószoba') + '</h2>' +
      S.md(S.t('Ez a három funkció internetet használ, és a Supabase nevű felhőszolgáltatás adatbázisában tárol adatot. Csak akkor működnek, ha megnyitod őket – a többi oldal nem küld ide semmit.\n\n- **Belépés fiók nélkül:** az első használatkor a böngésző kap egy véletlen, névtelen azonosítót. Nincs e-mail-cím, jelszó vagy telefonszám. Az azonosító a böngésződben marad; ha törlöd az adatokat, újat kapsz.\n- **Becenév:** te választod. Ne a teljes neved legyen, és ne legyen sértő.\n- **🌐 Online párbajszoba (#/szoba):** a szoba neve, témája, a kérdések, a becenevek, a válaszok és a pontszámok. A szobában játszók látják egymás becenevét és pontját; a szoba kódjának ismeretében bárki megnézheti, ezért nyilvánosnak tekintendő. Lobbimester módban a kérdések a lobbimester saját paklijából vagy összeállításából is jöhetnek – ezek is a szobában tárolódnak.\n- **🏆 Heti kihívás (#/heti):** becenév, szint, pontszám, helyes válaszok száma és idő. A ranglista nyilvános.\n- **👥 Tanulószoba (#/tanuloszoba, korábbi neve: Osztályterem):** a tanulószoba neve, a tagok beceneve és eredményei (pl. teszt, lecke, játék). A tagok látják egymás eredményeit. A tag bármikor kiléphet – ilyenkor a tagsága és az eredményei törlődnek –, a küldést szüneteltetheti, és a saját eredményeit törölheti; a létrehozó eltávolíthat tagot.')) +
      '<p>' + S.t('Meddig marad meg? A párbajszobák (a becenevekkel, válaszokkal és pontokkal együtt) a létrehozásuk után 30 nappal automatikusan törlődnek. A heti eredmények és a tanulószobák nem törlődnek automatikusan: a tanulószobából a tag bármikor kiléphet (az eredményei ilyenkor törlődnek). Ha törölni szeretnéd a becenevedet vagy eredményedet, írj nekünk, és töröljük – add meg a becenevet és a szoba kódját, illetve a hetet vagy a tanulószoba nevét:') + ' ' + mailLink(S.t('Adattörlési kérés')) + '.' + sbHely + '</p>' +

      '<h2 id="naplo">' + S.t('📒 Tanári napló') + '</h2>' +
      S.md(S.t('A tanári napló (#/naplo) a tanár **kiegészítő, nem hivatalos** nyilvántartása a hivatalos iskolai napló (KRÉTA) mellett – azt nem helyettesíti. A többi online funkciótól eltérően itt **e-mail-címmel és jelszóval** kell belépni, és a diákok **valódi nevükkel** szerepelnek.\n\n- **Fiók:** e-mail-cím, jelszó (a Supabase belépési rendszere kezeli; a jelszót nem tároljuk olvasható formában) és a megadott név. A regisztrációhoz és az elfelejtett jelszóhoz a rendszer e-mailt küld.\n- **Amit a tanár rögzít:** az osztály neve, tanéve és (ha megadja) az iskola neve; a diákok teljes neve; a tantárgyak; az órák dátuma, óraszáma és témája; a jelenlét (jelen, hiányzik, késik és hány percet, valamint az igazolás állapota: igazolásra vár / igazolt / igazolatlan); a feljegyzések (felszerelés, házi feladat, felmentés, dicséret, figyelmeztetés, egyéb) a hozzájuk írt megjegyzéssel; a **jegyek** (osztályzat 1–5 vagy alsó tagozatos szöveges értékelés, dátum, típus – pl. felelet, dolgozat, témazáró –, súly, téma, valamint a félévi és az év végi jegy). Az átlagokat, a javasolt jegyet és a bukásveszély jelzését a böngésző számolja a jegyekből – ezek csak tájékoztató becslések, a jegyet mindig a tanár adja.\n- **Módosítási napló:** a rendszer feljegyzi, ki és mikor rögzítette, módosította vagy törölte az órát, a jelenlétet, a feljegyzést és a jegyet (a régi és az új értékkel). Ezt csak az osztály tanárai látják.\n- **Ki mit lát?** Az osztály tanárai (osztályfőnök és a meghívott szaktanárok) az osztály minden diákjának adatait látják; a szaktanár csak a saját tantárgyának óráit és jegyeit írhatja. A **szülő** és a **diák** csak meghívókóddal kapcsolódhat, és csak az adott diák mulasztásait, feljegyzéseit és jegyeit, az osztály óráinak dátumát, tantárgyát és témáját, valamint az osztály tanárainak nevét látja – más diák adatát nem. Ezt nem csak a felület, hanem az adatbázis jogosultsági szabályai is ellenőrzik. Fiók nélkül senki nem lát semmit.\n- **Üzenetek:** a tanár írhat egy diák szüleinek, körüzenetet az egész osztály szüleinek (a válaszadás tiltható), az osztályfőnök és a szaktanár pedig egymásnak. Tároljuk az üzenet szövegét, a feladót, az időpontot, a szerkesztés idejét, és hogy ki mikor olvasta el. Az üzenetet csak a beszélgetés résztvevői látják (a diák alapból nem látja a szüleinek szóló üzenetet, csak ha a tanár kifejezetten neki is szánja); a körüzenetet küldő tanár látja, hány szülő olvasta. Az üzenet 10 percig szerkeszthető, 24 óráig visszavonható – visszavonáskor a szövege törlődik, csak a „visszavonva” jelölés marad. Az üzenetek szövege **nem** kerül a módosítási naplóba. A tanár ehhez látja az osztály szüleinek és diákfiókjainak nevét, a szülők pedig a gyermekük tanárainak nevét.\n- **Szülői igazolás:** a szülő igazolást küldhet a gyermeke hiányzásáról (az órák vagy egy időszak, az ok kategóriája – betegség, családi ok, orvosi vizsgálat, egyéb – és rövid szöveg). Ezt csak a szülők és az osztályfőnök látják, a szaktanár és a diák nem. Az osztályfőnök elfogadja vagy indoklással elutasítja; elfogadáskor az érintett hiányzások „igazolt” állapotba kerülnek. A szülő által igazolható napok számát az iskola házirendje határozza meg (gyakori érték: 3 nap/tanév) – a napló ezt csak jelzi, nem tiltja. Az igazolásba se kerüljön diagnózis: elég például „betegség, orvosi igazolás leadva”. A módosítási napló az igazolásnak csak az állapotát és dátumait jegyzi fel, a szövegét nem.\n- **E-mail-értesítés (csak ha bekapcsolod):** alapból ki van kapcsolva; a „👤 Fiókom → 🔔 E-mail-értesítések” részben te kapcsolhatod be (negyedóránként legfeljebb egy, vagy naponta egy összefoglaló levél). A levél a fiókod e-mail-címére megy, és **csak darabszámokat** tartalmaz az osztály nevével (pl. „9.B: 2 új üzenet, 1 elfogadott igazolás, 1 új naptáresemény”) – üzenetszöveg, igazolási ok, jegy, feljegyzés, a gyermek vagy a tanár neve **nem** kerül bele. A jegyekről, feljegyzésekről és hiányzásokról szóló értesítés külön is kikapcsolt alapból (érzékeny adat). Ehhez tároljuk a beállításodat (gyakoriság, témák, a legutóbbi levél ideje) és egy tartalom nélküli küldési naplót (kinek, mikor, hány tétel); a küldési napló 90 nap után magától törlődik. A leveleket a MiTudi Gmail-fiókja küldi: így a Google (Gmail) **adatfeldolgozóként** megkapja a címzett e-mail-címét és a levél fenti tartalmát. Leiratkozás bármikor: a levél alján lévő linkkel egy kattintással, vagy a beállításban. A fiókod törlésekor a beállítás és a küldési napló is törlődik.\n- **A tanár és az iskola felelőssége:** a diákok adatait a tanár viszi fel, ezért neki (illetve az iskolájának) kell gondoskodnia arról, hogy ehhez jogalapja legyen (például az iskola engedélye, a szülők tájékoztatása, szükség esetén hozzájárulásuk). Ha bizonytalan vagy, kérdezd az iskola adatvédelmi tisztviselőjét. Csak a szükséges adatot írd be: a megjegyzésbe ne kerüljön egészségügyi vagy más különleges adat (felmentésnél elég például: „orvosi igazolással”).\n- **Törlés:** a tanár bármikor törölheti egy diák összes adatát, illetve az egész osztályt – az osztály törlésekor **minden** hozzá tartozó adat (diákok, órák, jelenlét, feljegyzések, jegyek, szülői és diák kapcsolatok, meghívókódok, üzenetek, igazolások, módosítási napló) végleg törlődik. A szülő és a diák maga is bonthatja a kapcsolatát. A fiókod törlését e-mailben kérheted; ekkor a fiókod, a neved és azok az osztályok is törlődnek, amelyeknek osztályfőnöke vagy.\n- **Meddig marad meg?** Nincs automatikus törlés: az adatok addig maradnak, amíg a tanár törli őket (javasoljuk, hogy a tanév végén, ha már nincs rájuk szükség, töröld az osztályt). A törölt adat a tárhelyszolgáltató esetleges biztonsági mentéseiből a mentések lejártakor tűnik el.\n- **Belépés a böngészőben:** a napló belépése külön tárolódik a párbajszoba névtelen azonosítójától. Közös vagy iskolai gépen mindig jelentkezz ki.\n\nAz adatokat semmi másra nem használjuk, nem adjuk el és nem adjuk tovább.')) +
      S.md(S.t('**🍎 Tanári jogosultság kérése:** osztályt létrehozni és szaktanári meghívót elfogadni csak jóváhagyott tanár tud. Aki ezt kéri, megadja a **teljes nevét**, az **iskolája nevét a településsel**, a **tantárgyait** és (ha akarja) egy **rövid megjegyzést**. A kérelmet a fiókod e-mail-címével együtt **csak a MiTudi főadminja** (a mitudi.hibak@gmail.com fiók tulajdonosa) látja – a többi felhasználó, a szülők és a diákok nem; te a saját kérelmed állapotát látod. Tároljuk az állapotot (elbírálásra vár, jóváhagyva, elutasítva, visszavonva), a főadmin indoklását és az időpontokat. **E-mailek:** új kérelemnél a főadmin rövid levelet kap a kérelmező nevével és iskolájával; a döntésről (jóváhagyás, elutasítás, visszavonás) te kapsz levelet az indoklással. Ezeket is a MiTudi Gmail-fiókja küldi (a Google adatfeldolgozóként megkapja a címzett címét és a levél tartalmát); a küldésről tartalom nélküli napló készül, amely 90 nap után törlődik. **Meddig marad meg?** Amíg a fiókod megvan; a fiókod törlésekor a kérelem is törlődik. A korábban már tanító tanárok kérelem nélkül, automatikusan kaptak jóváhagyott tanári jogot (ehhez a már megadott nevüket és – ha volt – az osztályuk iskolanevét használtuk). Visszavonás után a meglévő osztályaidat továbbra is eléred, de újat nem hozhatsz létre.')) +
      S.md(S.t('**🔔 Értesítések a fejlécben (csengő):** a csengő tételeit a szerver a fenti naplóadatokból számolja ki, minden belépéskor újra (ugyanazzal a jogosultsággal: mindenki csak azt látja, amit a naplóban is). Külön csak azt tároljuk, hogy mit jelöltél olvasottnak (a „Mind olvasott” időpontját és az egyenként megnyitott tételek azonosítóját, tartalom nélkül) – így kilépés után és másik eszközön is megmarad. Az egyenkénti jelölések 60 nap után maguktól törlődnek, a fiókod törlésekor pedig mind.')) +

      '<h2>' + S.t('📴 Offline változat') + '</h2>' +
      '<p>' + S.t('A letöltött egyfájlos változat (mitudi-offline.html) és a saját gépről megnyitott mappa semmit nem küld: nincs számlálás, és az online funkciók sem indulnak el.') + '</p>' +

      '<h2>' + S.t('🔊 Felolvasás, e-mail, külső oldalak') + '</h2>' +
      S.md(S.t('- **Felolvasás:** a böngésző saját hangját használjuk. Egyes böngészők természetes hangjai (pl. Microsoft Edge, Google Chrome online hangjai) a felolvasott szöveget a böngésző gyártójának szolgáltatásával alakítják hanggá; ez a böngésző beállításain múlik.\n- **E-mail:** ha írsz nekünk (pl. a „Hibát jelzek” gombbal), az e-mail-címedet és a leveledet csak a válaszhoz és a hiba javításához használjuk, nem adjuk tovább.\n- **Külső hivatkozások:** a leckékben más weboldalakra is mutathat link. Azokra már az ő adatvédelmi szabályaik vonatkoznak.')) +

      '<h2>' + S.t('🤖 Mesterséges intelligenciával készült tartalom') + '</h2>' +
      '<p>' + S.t('A MiTudi tartalmát mesterséges intelligencia (MI) segítségével készítjük és ellenőrizzük. Az MI és az ember is tévedhet: ha hibát találsz, jelezd az oldal alján a „Hibát jelzek” gombbal vagy e-mailben, és kijavítjuk. Az MI-nek nem adjuk át a te adataidat – a tartalom előre elkészül, a használatod nem kerül hozzá.') + '</p>' +

      '<h2>' + S.t('⚖️ Jogaid') + '</h2>' +
      '<p>' + S.t('Kérheted, hogy megmondjuk, milyen adatot tárolunk rólad, és kérheted a törlését vagy javítását. Gyerek helyett a szülő is kérheti. Ha úgy érzed, hogy nem kezeltük jól az adataidat, panaszt tehetsz a Nemzeti Adatvédelmi és Információszabadság Hatóságnál (NAIH).') + '</p>' +
      others('adatvedelem') + updated() + '</article>';

    if (S.bindStatPanel) S.bindStatPanel(main);
    main.querySelector('#jg-wipe').addEventListener('click', function () {
      if (!confirm(S.t('Biztosan törlöd az összes MiTudi-adatot ezen az eszközön? A haladásod, a jegyzeteid, a beállításaid és az online becenevedhez tartozó belépés és a tanári napló belépése is törlődik (a naplóban tárolt adatok a szerveren maradnak). Ez nem vonható vissza.'))) return;
      var n = 0;
      try {
        var keys = [];
        for (var i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
        keys.forEach(function (k) { if (k && (k.indexOf('tudasmuhely.') === 0 || k.indexOf('mitudi-szoba-auth') === 0 || k.indexOf('mitudi-naplo-auth') === 0)) { localStorage.removeItem(k); n++; } });
      } catch (e) { /* nincs tárolás */ }
      alert(S.t('Kész: {n} tárolt elem törölve. Az oldal most újraindul.', { n: n }));
      location.hash = '#/'; location.reload();
    });
    return true;
  }

  /* ---------- 📜 Felhasználási feltételek ---------- */
  function pageFelt(main) {
    main.innerHTML = crumbs(S.t('Felhasználási feltételek')) + '<article class="lesson-body jg">' +
      '<h1>' + S.t('📜 Felhasználási feltételek') + '</h1>' +
      '<section class="card pad jg-kids"><h2>' + S.t('🧒 Röviden') + '</h2><p>' + S.t('A MiTudi ingyenes, és tanulásra való. Ami itt van, az segít megérteni a dolgokat, de fontos döntés előtt kérdezz meg egy felnőttet vagy szakembert. A párbajban és a tanulószobában légy kedves a többiekkel.') + '</p></section>' +
      S.md(S.t('**Ingyenes, oktatási célú.** A MiTudi ingyenes, regisztráció és reklám nélkül használható tanulóoldal. Nem vállalunk garanciát arra, hogy mindig, hibátlanul elérhető; a funkciók és a tartalom változhatnak.\n\n**Tájékoztató jellegű tartalom.** A leckék, kvízek és szimulációk tanulást segítenek, de **nem helyettesítenek szakmai, orvosi, jogi, pénzügyi vagy adótanácsot**. Az egészséget, pénzt, jogi ügyet érintő döntés előtt kérdezz szakembert. Szakmai gyakorlatot (pl. villanyszerelés, gázszerelés, hegesztés, gépek kezelése) csak a vonatkozó előírások szerint, oktató vagy szakember felügyelete mellett végezz. A tartalmat MI segítségével készítjük és ellenőrizzük – ha hibát látsz, jelezd.\n\n**Szerzői jog.** A MiTudi tartalma saját készítésű. A programkód MIT-licenc, a tananyag (leckék, kérdések, magyarázatok) Creative Commons Nevezd meg! 4.0 (CC BY 4.0) licenc alatt szabadon felhasználható, másolható és átdolgozható – iskolában is –, ha feltünteted a forrást: „MiTudi, https://mitudi.hu/”. A márkanév és a kabalafigura nem része ennek az engedélynek. Ha úgy látod, hogy valamelyik tartalom sérti a jogaidat, írj nekünk, és megvizsgáljuk.\n\n**Illem az online részeken.** A párbajszobában, a heti kihívásban és a tanulószobában:\n\n- ne használj sértő, trágár vagy más nevét viselő becenevet, és ne add meg a teljes neved, címed, telefonszámod;\n- ne zavard szándékosan a játékot (csalás, a szoba elárasztása);\n- a sértő beceneveket és a szabályt sértő eredményeket előzetes értesítés nélkül törölhetjük.\n\n**Felelősség.** Az oldalt a tőlünk telhető gondossággal készítjük, de az esetleges hibákért és a tartalom alapján hozott döntésekért nem vállalunk felelősséget, a jogszabályok által megengedett mértékig.')) +
      '<p>' + S.t('Az adatkezelésről az Adatvédelem oldalon olvashatsz. Kérdés esetén:') + ' ' + mailLink(S.t('Felhasználási feltételek')) + '</p>' +
      others('feltetelek') + updated() + '</article>';
    return true;
  }

  /* ---------- ✉️ Kapcsolat ---------- */
  function pageKapcs(main) {
    main.innerHTML = crumbs(S.t('Kapcsolat')) + '<article class="lesson-body jg">' +
      '<h1>' + S.t('✉️ Kapcsolat') + '</h1>' +
      '<section class="card pad jg-mail"><p class="jg-big">' + mailLink('MiTudi') + '</p>' +
      '<p>' + S.t('Ezen a címen érsz el minket kérdéssel, ötlettel, hibajelzéssel, adatvédelmi vagy törlési kéréssel. Minden levelet elolvasunk; a válasz ideje változó.') + '</p>' +
      '<p class="row jg-row"><a class="btn primary" href="' + mail('MiTudi') + '">' + S.t('✉️ Levél írása') + '</a></p></section>' +

      '<h2>' + S.t('🐞 Hibát találtál?') + '</h2>' +
      '<p>' + S.t('Minden oldal alján van egy „✉️ Hibát jelzek” gomb: előre kitöltött levelet nyit az adott oldal címével és linkjével, így pontosan tudjuk, hol a hiba. Írd le röviden, mi a gond, és ha tudod, mi lenne a helyes.') + '</p>' +
      '<p class="muted">' + S.t('Tipp: a levelezőprogramod nem nyílik meg? Másold ki a fenti e-mail-címet, és írd bele a hibás oldal címét.') + '</p>' +

      '<h2>' + S.t('👩‍🏫 Tanároknak és iskoláknak') + '</h2>' +
      S.md(S.t('A MiTudi ingyenesen használható órán és otthoni feladatnak is, regisztráció nélkül. A **Tanároknak** oldalon dolgozat-összeállító, megosztható dolgozatlink és ötletek vannak; a **Tanulószoba** fiók nélkül, becenévvel gyűjti a diákok eredményeit. A tananyag CC BY 4.0 licenc alatt szabadon felhasználható. Az egyfájlos offline változat internet nélkül, iskolai gépeken is fut.\n\nTémajavaslatot, tantervi visszajelzést vagy együttműködési ötletet is szívesen fogadunk e-mailben.')) +
      '<p class="row jg-row"><a class="btn" href="#/tanaroknak">' + S.t('👩‍🏫 Tanároknak') + '</a><a class="btn" href="#/tanuloszoba">' + S.t('👥 Tanulószoba') + '</a><a class="btn" href="#/naplo">' + S.t('📒 Tanári napló') + '</a><a class="btn" href="#/nevjegy">' + S.t('⬇ Letöltés offline') + '</a></p>' +

      '<h2>' + S.t('👪 Szülőknek') + '</h2>' +
      '<p>' + S.t('Ha a gyereked online becenevét vagy eredményét törölni szeretnéd, vagy aggaszt valami a párbajszobában, írj nekünk a becenévvel és a szoba kódjával. A Szülői felületen (ugyanazon az eszközön) azt is láthatod, mit gyakorolt a gyerek.') + '</p>' +
      '<p class="row jg-row"><a class="btn" href="#/szulo">' + S.t('👪 Szülői felület') + '</a><a class="btn" href="#/adatvedelem">' + S.t('🔒 Adatvédelem') + '</a></p>' +
      '<p class="muted">' + S.t('Üzemeltető:') + ' ' + uzemelteto() + '.</p>' +
      others('kapcsolat') + '</article>';
    return true;
  }

  S.addRoute('adatvedelem', { title: S.t('Adatvédelem'), nav: '', page: function (main) { return pageAdat(main); } });
  S.addRoute('feltetelek', { title: S.t('Felhasználási feltételek'), nav: '', page: function (main) { return pageFelt(main); } });
  S.addRoute('kapcsolat', { title: S.t('Kapcsolat'), nav: '', page: function (main) { return pageKapcs(main); } });
})();
