/* MiTudi – 📘 Tanári napló – súgó (#/naplosugo).
 * Lépésről lépésre: mi a napló, tanároknak, szülőknek, diákoknak, GYIK / hibaelhárítás.
 * A tények forrása a kód: js/naplo.js (gombfeliratok SZÓ SZERINT onnan), supabase/naplo.sql (meghívókód: 14 nap,
 * szülői kód 2×, diák- és tanári kód 1×, óránként legfeljebb 20 hibás kódpróbálkozás), supabase/naplo-2.sql (jegyek).
 * Ha a napló felülete változik, ezt az oldalt is frissíteni kell.
 * Az üzenetek és a szülői igazolás leírása a soon() dobozban és a tanári „Üzenetek, igazolások” lépésekben van.
 * Az e-mail-értesítés (supabase/naplo-5.sql, korlátok: címzettenként 6, összesen 300 levél / nap) a „🔔 E-mail-értesítés” részben. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  /* gombfelirat kiemelve (a napló saját S.t()-kulcsával, így angolul is egyezik) */
  function b(label) { return '<kbd class="ns-b">' + esc(label) + '</kbd>'; }
  function p(txt, vars) { return '<p>' + S.t(txt, vars) + '</p>'; }
  function ul(items) { return '<ul class="ns-ul">' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  /* számozott lépéskártyák: [[cím, törzs-HTML], …] */
  function steps(list) {
    return '<ol class="ns-steps">' + list.map(function (s, i) {
      return '<li class="card ns-step"><span class="ns-num" aria-hidden="true">' + (i + 1) + '</span><div class="ns-sb"><h4>' + s[0] + '</h4>' + s[1] + '</div></li>';
    }).join('') + '</ol>';
  }
  function tip(txt, kind) { return '<p class="ns-tip' + (kind ? ' ' + kind : '') + '">' + txt + '</p>'; }
  function sec(id, title, body) {
    return '<section class="ns-sec" aria-labelledby="' + id + '"><h2 id="' + id + '" tabindex="-1">' + title + '</h2>' + body +
      '<p class="ns-up"><button type="button" class="btn ns-go" data-go="ns-toc">' + S.t('⬆ Vissza a tartalomhoz') + '</button></p></section>';
  }
  function faq(q, a) { return '<details class="card ns-faq"><summary>' + q + '</summary><div class="ns-fa">' + a + '</div></details>'; }

  /* ---------- 4. KÖR UTÁN FRISSÍTENDŐ: üzenetek, szülői igazolás ---------- */
  function soon() {
    return '<aside class="ns-soon" id="ns-soon" aria-label="' + esc(S.t('Üzenetek és igazolás')) + '"><b>' + S.t('✉️ Üzenetek és 📨 igazolás') + '</b>' +
      ul([S.t('<b>Üzenetek:</b> a „✉️ Üzenetek” fülön írhatsz a gyermeked tanárainak, és itt látod a tanár üzeneteit és körüzeneteit is. Ha egy körüzenetre lehet válaszolni, a válaszodat csak a küldő tanár látja.'),
        S.t('<b>Igazolás beküldése:</b> a kezdőlapon a gyermeked kártyáján vagy az „📨 Igazolások” fülön válaszd ki az órákat (vagy egy dátumtartományt), az okot (betegség, családi ok, orvosi vizsgálat, egyéb) és küldd be. Az osztályfőnök elfogadja vagy indoklással elutasítja; amíg nem döntött, visszavonhatod.'),
        S.t('<b>Igazolási keret:</b> a szülő tanévenként néhány napot igazolhat (az iskola házirendje szerint, alapból 3 nap). A napló figyelmeztet, ha túllépnéd – a döntés az osztályfőnöké.')]) +
      '<p class="muted">' + S.t('Ez a napló kiegészítő: a hivatalos igazolást az iskola kérésére a hivatalos csatornán (KRÉTA, ellenőrző) is add le.') + '</p></aside>';
  }

  function page(main) {
    var toc = [
      ['ns-mi', S.t('📒 Mi ez a napló?')],
      ['ns-tanar', S.t('👩‍🏫 Tanároknak')],
      ['ns-szulo', S.t('👪 Szülőknek')],
      ['ns-diak', S.t('🎒 Diákoknak')],
      ['ns-ertesites', S.t('🔔 E-mail-értesítés')],
      ['ns-gyik', S.t('❓ Gyakori kérdések, hibaelhárítás')]
    ];
    var start = '<a class="btn primary ns-start" href="#/naplo">' + S.t('📒 Kezdd itt: a napló megnyitása') + '</a>';

    /* ===== 1. Mi ez? ===== */
    var s1 = p('A <b>Tanári napló</b> a tanár saját, <b>kiegészítő</b> nyilvántartása a hivatalos iskolai napló (KRÉTA) mellett. <b>Nem hivatalos napló</b>, és nem helyettesíti a KRÉTA-t: amit a jogszabály vagy az iskola a hivatalos naplóba kér, azt továbbra is oda kell beírni.') +
      '<div class="ns-two"><div class="card pad ns-yes"><h3>' + S.t('✔ Mire jó?') + '</h3>' + ul([
        S.t('órák rögzítése egy kattintásos jelenléttel (jelen, hiányzik, késik + hány perc)'),
        S.t('feljegyzések megjegyzéssel, például „felszerelés – tolla hiányzott”, dicséret, figyelmeztetés'),
        S.t('jegyek súlyozással, közös jegy az egész osztálynak, félévi és év végi javaslat'),
        S.t('átlagok, jegyeloszlás, bukásveszély jelzése'),
        S.t('diáklap (egy diák minden adata egy helyen) és havi mulasztási összesítő, CSV-letöltéssel'),
        S.t('csak olvasható nézet a szülőknek és a diákoknak – mindenki csak a saját gyerekét, illetve saját magát látja')
      ]) + '</div><div class="card pad ns-no"><h3>' + S.t('✖ Mire NEM való?') + '</h3>' + ul([
        S.t('hivatalos bizonyítvány, törzslap, hivatalos félévi értesítő kiállítására'),
        S.t('hivatalos igazolás leadására (az a KRÉTA-ban vagy az ellenőrzőben történik)'),
        S.t('egészségügyi vagy más érzékeny adat tárolására – felmentésnél elég ennyi: „orvosi igazolással”')
      ]) + '</div></div>' +
      '<div class="card pad ns-priv"><h3>' + S.t('🔒 Adatvédelem röviden') + '</h3>' + ul([
        S.t('A naplóba e-mail-címmel és jelszóval kell belépni, a diákok valódi nevükkel szerepelnek.'),
        S.t('Az osztály tanárai az osztály adatait látják; a szülő és a diák csak meghívókóddal kapcsolódhat, és csak az adott diák adatait látja. Ezt az adatbázis is ellenőrzi, nem csak a felület.'),
        S.t('A diákok adatait a tanár viszi fel – ehhez az iskola engedélye és a szülők tájékoztatása szükséges lehet. Ha bizonytalan vagy, kérdezd az iskola adatvédelmi tisztviselőjét.'),
        S.t('Az adatokat semmi másra nem használjuk, nem adjuk el és nem adjuk tovább.')
      ]) + '<p><a class="chip" href="#/adatvedelem">' + S.t('🔒 A teljes adatvédelmi tájékoztató') + '</a></p></div>' +
      tip(S.t('🌐 A naplóhoz internet kell. A letöltött, offline változatban és a saját gépről megnyitott fájlban nem működik – ott a {b} gombbal juthatsz el a weboldalra.', { b: b(S.t('🌐 mitudi.hu megnyitása')) }));

    /* ===== 2. Tanároknak ===== */
    var s2 = '<h3 id="ns-t-start" tabindex="-1">' + S.t('🚀 Az első lépések') + '</h3>' + steps([
      [S.t('Regisztrálj'), p('Nyisd meg a naplót, és válaszd a {a} fület. Add meg a neved (ezt látják a tanártársak és a szülők), az e-mail-címed és egy jelszót: <b>legalább 8 karakter, legyen benne betű és szám is</b>. Írd be a jelszót még egyszer, jelöld be, hogy elolvastad az adatvédelmi tájékoztatót, majd kattints a {b} gombra.', { a: b(S.t('✨ Regisztráció')), b: b(S.t('✨ Fiók létrehozása')) })],
      [S.t('Erősítsd meg az e-mail-címed'), p('Kapsz egy levelet egy megerősítő linkkel. Kattints rá – <b>abban a böngészőben nyisd meg, ahol a regisztrációt kezdted</b> (pl. ne a telefonon, ha a gépen regisztráltál). Utána a {a} fülön lépj be.', { a: b(S.t('🔑 Belépés')) }) + tip(S.t('Nem jött meg a levél? Nézd meg a levélszemét (spam) mappát is – lásd a Gyakori kérdéseknél.'))],
      [S.t('Kérj tanári jogosultságot'), p('Osztályt létrehozni és szaktanári meghívót elfogadni csak <b>jóváhagyott tanár</b> tud. A napló kezdőlapján a {a} részben add meg a teljes neved, az iskolát a településsel és a tantárgyaidat, majd küldd be. A MiTudi főadminja elbírálja, és a döntésről e-mailt kapsz. (Szülőként vagy diákként ez nem kell.)', { a: b(S.t('🍎 Tanári jogosultság kérése')) })],
      [S.t('Hozz létre egy osztályt'), p('A napló kezdőlapján a {a} részben add meg az osztály nevét (pl. 9.B), a tanévet (így: 2026/2027) és – ha szeretnéd – az iskola nevét, majd kattints a {b} gombra. Ezzel te leszel az osztály <b>osztályfőnöke</b> a naplóban.', { a: b(S.t('➕ Új osztály (osztályfőnökként)')), b: b(S.t('➕ Létrehozás')) })],
      [S.t('Vedd fel a diákokat'), p('A {a} fülön nyisd ki a {b} részt. <b>Egy sorba egy nevet</b> írj – akár egy táblázatból is bemásolhatod az egész névsort. Végül: {c}. A diákoknak nem kell fiók.', { a: b(S.t('👥 Diákok')), b: b(S.t('➕ Diákok felvétele')), c: b(S.t('➕ Felvétel')) })],
      [S.t('Add hozzá a tantárgyakat'), p('A {a} fülön a {b} részben írd be a tantárgy nevét (pl. Matematika), válaszd ki, ki tanítja, és kattints a {c} gombra. Egy tantárgy óráit és jegyeit a tanára és az osztályfőnök írhatja.', { a: b(S.t('📚 Tantárgyak')), b: b(S.t('➕ Új tantárgy')), c: b(S.t('➕ Hozzáadás')) })],
      [S.t('Hívd meg a szaktanárokat (ha kell)'), p('A {a} fülön a {b} résznél kattints a {c} gombra. A {d} gombbal kimásolhatod a kész meghívó szöveget (benne a link és a kód), és elküldheted a kollégának. A kód <b>14 napig érvényes, és egyszer használható</b>.', { a: b(S.t('👩‍🏫 Tanárok')), b: b(S.t('✉️ Szaktanár meghívása')), c: b(S.t('✉️ Kód készítése')), d: b(S.t('📋 Szöveg másolása')) }) +
        p('A szaktanár saját e-mailes fiókot regisztrál, majd a napló kezdőlapján a {a} részben beírja a kódot, és a {b} gombra kattint. Ezután <b>a saját tantárgyait</b> írhatja, a többit csak olvassa. Ha a tantárgynál még nincs ő megadva tanárként, a {c} fülön állítsd be.', { a: b(S.t('🔑 Meghívókód beváltása')), b: b(S.t('✔ Beváltás')), c: b(S.t('📚 Tantárgyak')) })]
    ]) +

      '<h3 id="ns-t-ora" tabindex="-1">' + S.t('🗓 Óra rögzítése: jelenlét és feljegyzések') + '</h3>' + steps([
      [S.t('Új óra'), p('Az {a} fülön kattints a {b} gombra. Add meg a dátumot, hányadik óra (1–10.), a tantárgyat és – ha szeretnéd – az óra témáját.', { a: b(S.t('🕐 Órák')), b: b(S.t('➕ Új óra rögzítése')) })],
      [S.t('Jelenlét'), p('Alapból mindenki {a}. Csak a kivételeket kell megjelölnöd: {b} vagy {c}. Késésnél írd be, hány percet késett (1–90). Hiányzásnál és késésnél kiválaszthatod az igazolás állapotát: {d}, {e} vagy {f}. Ha közben elrontottad, a {g} gomb mindenkit visszaállít jelenlévőre.', { a: b('✔ ' + S.t('Jelen')), b: b('✖ ' + S.t('Hiányzik')), c: b('⏱ ' + S.t('Késik')), d: b(S.t('Igazolásra vár')), e: b(S.t('Igazolt')), f: b(S.t('Igazolatlan')), g: b(S.t('✔ Mindenki jelen')) })],
      [S.t('Feljegyzések'), p('A diák neve alatt hat gomb van: {a} {b} {c} {d} {e} {f}. Ha rákattintasz egyre, megjelenik mellette egy szövegmező a megjegyzésnek, például: <i>„felszerelés – tolla hiányzott”</i>, <i>„a 3. feladat nincs kész”</i>, <i>„kiváló kiselőadás”</i>. A gombra újra kattintva a feljegyzés eltűnik.', { a: b(S.t('🎒 Felszerelés hiányzik')), b: b(S.t('📓 Házi feladat hiányzik')), c: b(S.t('🩺 Felmentés')), d: b(S.t('⭐ Dicséret')), e: b(S.t('⚠️ Figyelmeztetés')), f: b(S.t('✏️ Egyéb')) })],
      [S.t('Mentés'), p('Kattints a {a} gombra. Ha nem mentettél, és elnavigálnál, a napló rákérdez. Egy napra, óraszámra és tantárgyra csak egy óra lehet – ha már van, nyisd meg azt, és módosítsd. Egy órát később is szerkeszthetsz, vagy a {b} gombbal törölhetsz.', { a: b(S.t('💾 Mentés')), b: b(S.t('🗑 Óra törlése')) })]
    ]) +
      tip(S.t('💡 Igazolás utólag: nyisd meg újra az órát, vagy a diák {a} lapján az idővonalon a hiányzás mellett állítsd át az igazolás állapotát.', { a: b(S.t('📄 Diáklap')) })) +

      '<h3 id="ns-t-diak" tabindex="-1">' + S.t('📄 Diáklap és havi összesítő') + '</h3>' +
      ul([S.t('<b>Diáklap:</b> a {a} fülön a diák neve melletti {b} gombbal nyílik. Két nézete van: {c} és {d}. Fent választhatsz időszakot (ez a tanév, ez a hónap, utolsó 30 nap, minden vagy egyedi). Az összesítő megmutatja a hiányzott órákat (ebből igazolt, igazolatlan, vár), a késéseket és a feljegyzéseket; alatta az idővonal.', { a: b(S.t('👥 Diákok')), b: b(S.t('📄 Diáklap')), c: b(S.t('📅 Mulasztások, feljegyzések')), d: b(S.t('🔢 Jegyek és átlagok')) }),
        S.t('<b>Havi összesítő:</b> a {a} fülön egy hónap minden diákja egy táblázatban (hiányzott óra, ebből igazolt / igazolatlan / igazolásra vár, késések, feljegyzések). A {b} gombbal letöltheted, és megnyithatod Excelben vagy más táblázatkezelőben.', { a: b(S.t('🧮 Havi összesítő')), b: b(S.t('⬇ CSV letöltése')) })]) +

      '<h3 id="ns-t-jegy" tabindex="-1">' + S.t('🔢 Jegyek') + '</h3>' + steps([
      [S.t('Közös jegy az egész osztálynak'), p('A {a} fülön válaszd ki a tantárgyat, majd kattints az {b} gombra (pl. egy dolgozathoz). Add meg a beírás dátumát, a típust, a súlyt és – ha szeretnéd – a témát. Utána minden diák sorába beírhatod a jegyét.', { a: b(S.t('🔢 Jegyek')), b: b(S.t('➕ Új jegy az egész osztálynak')) }) +
        tip(S.t('⌨️ Gyors beírás gépen: kattints egy diák sorába, és nyomd meg az 1–5 billentyűt – a következő diákra ugrik.'))],
      [S.t('Egyéni jegy'), p('Egy diáknak külön jegyet (pl. feleletet) a neve melletti <b>＋</b> gombbal adhatsz. Egy meglévő jegyre kattintva módosíthatod vagy törölheted.')],
      [S.t('Típus és súly'), p('Típusok: felelet, dolgozat, témazáró, házi feladat, órai munka, projekt, gyakorlati, egyéb. A súly azt mutatja, mennyit ér a jegy az átlagban: 50% (fél jegy), 100% (normál), 150%, 200% (dupla), 300% (tripla). A 200%-os jegy kétszer annyit számít, mint egy normál jegy.') +
        p('Alsó tagozaton osztályzat helyett {a} is adható (kiválóan megfelelt, jól megfelelt, megfelelt, felzárkózásra szorul); ez nem számít bele az átlagba.', { a: b(S.t('💬 Szöveges értékelés (alsó tagozat)')) })],
      [S.t('Félévi és év végi jegy'), p('A {a} vagy a {b} gombbal nyílik. A napló minden diáknak <b>javasol</b> egy jegyet az évközi jegyek súlyozott átlagából (félévkor az 1. félév, azaz január 31-ig adott jegyekből). A {c} gomb beírja a javaslatokat az üres helyekre – nézd át őket, majd ments.', { a: b(S.t('🎓 Félévi jegyek')), b: b(S.t('🏁 Év végi jegyek')), c: b(S.t('✨ Javasolt jegyek az üres helyekre')) }) +
        tip(S.t('⚖️ <b>Határeset:</b> ha az átlag x,45 és x,55 között van (pl. 3,48), a napló jelzi. Ilyenkor érdemes mérlegelni (pl. órai munka, fejlődés). A jegyet mindig te döntöd el – a javaslat csak segítség.'), 'warn')]
    ]) +

      '<h3 id="ns-t-atlag" tabindex="-1">' + S.t('📈 Átlagok') + '</h3>' +
      ul([S.t('Az {a} fülön az osztály összes diákjának tantárgyi átlaga látszik egy táblázatban. Időszak: 1. félév, 2. félév vagy egész tanév.', { a: b(S.t('📈 Átlagok')) }),
        S.t('Színek: a kerekített átlag szerint (5 zöld … 1 piros). ↗ javul, ↘ romlik: az utolsó 3 jegy átlaga legalább fél jeggyel jobb vagy rosszabb a korábbiakénál.'),
        S.t('<b>Bukásveszély:</b> ha a tantárgyi átlag 2,00 alatt van, vagy sok az elégtelen (legalább 3, vagy a jegyek harmada). Ezeket a diákokat a napló külön kiemeli.'),
        S.t('A táblázat a {a} gombbal letölthető.', { a: b(S.t('⬇ CSV')) })]) +

      '<h3 id="ns-t-naptar" tabindex="-1">' + S.t('🗓 Naptár: dolgozatok, határidők, események') + '</h3>' + steps([
      [S.t('A naptár nézetei'), p('A {a} fülön havi rácsot látsz (a mai nap kiemelve); a {b} és a {c} gomb között válthatsz, a ‹ › nyilakkal lapozhatsz, a {d} gomb visszavisz a mai naphoz. Telefonon a naptár magától lista nézetben nyílik. Egy napra kattintva alul megjelenik a nap minden eseménye.', { a: b(S.t('🗓 Naptár')), b: b(S.t('Hét')), c: b(S.t('Lista')), d: b(S.t('Ma')) }) +
        p('A {a} és a {b} kapcsolóval halványan a megtartott órákat és a közös jegyoszlopokat is ráteheted a naptárra.', { a: b(S.t('tanítási órák')), b: b(S.t('beírt jegyek')) })],
      [S.t('Új esemény'), p('Kattints az {a} gombra (vagy egy nap paneljén az {b} gombra). Válaszd ki a típust (dolgozat, témazáró, szóbeli felelés, házi feladat határidő, kirándulás, szülői értekezlet, fogadóóra, ünnepség, tanítási szünet, egyéb), adj címet, dátumot – több napos eseménynél az utolsó napot is –, ha kell, kezdési és befejezési időt, tantárgyat és leírást.', { a: b(S.t('➕ Új esemény')), b: b(S.t('➕ Új esemény erre a napra')) })],
      [S.t('Ki látja?'), p('Minden eseménynél beállítod, ki látja: {a} (🔒), {b} vagy {c}. A szülői értekezlet és a fogadóóra alapból csak a tanároknak és a szülőknek szól.', { a: b(S.t('Csak a tanárok')), b: b(S.t('Tanárok és szülők')), c: b(S.t('Mindenki (a diákok is)')) })],
      [S.t('Ki szerkesztheti?'), p('Az osztályfőnök bármilyen eseményt felvehet, módosíthat és törölhet. A szaktanár csak a <b>saját tantárgyához</b> írhat ki dolgozatot, témazárót, szóbeli felelést vagy házi feladat határidőt; a többi eseményt csak olvassa. Minden változás bekerül a módosítási naplóba.')],
      [S.t('Két dolgozat egy napon?'), p('Ha arra a napra már van legalább két dolgozat vagy témazáró, a napló figyelmeztet (a rácson ⚠️ jelzi a 3 vagy több számonkérést). Ez csak figyelmeztetés, a mentést nem tiltja – egyeztess a kollégákkal a házirend szerint.')],
      [S.t('Exportálás a saját naptáradba'), p('Az {a} gomb letölt egy .ics fájlt az egész tanév általad látható eseményeivel. Ezt a Google Naptár, az Outlook és az iPhone Naptár is be tudja olvasni (importálás). Ez egyszeri másolat: ha később változik a naptár, töltsd le újra.', { a: b(S.t('📆 Exportálás (.ics)')) })]
    ]) +

      '<h3 id="ns-t-kimut" tabindex="-1">' + S.t('📊 Kimutatások') + '</h3>' +
      ul([S.t('A {a} fülön választhatsz időszakot: ez a hónap, előző hónap, ez a félév, ez a tanév vagy egyéni (legfeljebb 400 nap).', { a: b(S.t('📊 Kimutatások')) }),
        S.t('<b>Mulasztások diákonként:</b> hiányzott órák (igazolt, igazolatlan, igazolásra vár), késések percben, jelenléti arány. A diák nevére kattintva a diáklapja nyílik.'),
        S.t('<b>Jelzés</b> (csak osztályfőnöknek): a tanév igazolatlan óráit figyeli (1, 10, 30, 50 óra). Ez csak tájékoztató; a hivatalos teendő (értesítés, KRÉTA) az iskoláé, a pontos szabályt a hatályos jogszabály és a házirend adja meg.'),
        S.t('Ezen kívül: hiányzás tantárgyanként, feljegyzések kategóriánként, a szülői igazolások statisztikája (elfogadott, elutasított, átlagos elbírálási idő) és jegystatisztika (átlagok, jegyeloszlás) – oszlopdiagrammal.'),
        S.t('<b>Szaktanárként</b> csak a saját tantárgyaid adatait látod.'),
        S.t('Minden táblázat letölthető a {a} gombbal; a {b} gomb nyomtatható (PDF-be menthető) változatot ad.', { a: b(S.t('⬇ CSV')), b: b(S.t('🖨 Nyomtatás')) })]) +

      '<h3 id="ns-t-uzenet" tabindex="-1">' + S.t('✉️ Üzenetek és 📨 igazolások') + '</h3>' + ul([
        S.t('<b>Üzenetek fül:</b> az „✉️ Új üzenet” gombbal írhatsz egy diák szüleinek (bejelölheted, hogy a diák is lássa), körüzenetet küldhetsz az egész osztály szüleinek, vagy írhatsz egy kollégának. Körüzenetnél látod, hány szülő olvasta, és kik nem.'),
        S.t('Az üzenet 10 percig javítható, 24 óráig visszavonható. Óránként legfeljebb 30 üzenet, naponta legfeljebb 20 körüzenet küldhető.'),
        S.t('<b>Igazolások fül</b> (osztályfőnöknek): itt jelennek meg a szülők által beküldött igazolások az érintett órákkal. Elfogadáskor a hiányzások egy lépésben „igazolt”-ra váltanak; elutasításnál indoklást kell írni.'),
        S.t('A szülői igazolási keret (alapból 3 nap tanévenként) a ⚙️ Beállításokban állítható. A napló túllépéskor csak figyelmeztet.'),
        S.t('A napló kezdőlapján egy jelvény mutatja az olvasatlan üzenetek és az elbírálandó igazolások számát.')
      ]) +
      '<h3 id="ns-t-egyeb" tabindex="-1">' + S.t('🛠 Napló, archiválás, törlés, jelszó') + '</h3>' +
      ul([S.t('<b>Módosítási napló:</b> a {a} fülön az utolsó 300 módosítás: ki, mikor, mit rögzített vagy változtatott (a régi és az új értékkel). Csak az osztály tanárai látják.', { a: b(S.t('🕘 Módosítások')) }),
        S.t('<b>Ha egy diák elment az osztályból:</b> a {a} fülön a neve mellett {b} → {c}. Az adatai megmaradnak, és bármikor visszaveheted. A {d} végleges – ehhez be kell írnod a diák nevét.', { a: b(S.t('👥 Diákok')), b: b(S.t('⋯ Továbbiak')), c: b(S.t('🚪 Már nem jár ide')), d: b(S.t('🗑 Törlés minden adatával')) }),
        S.t('<b>Archiválás</b> (pl. a tanév végén): a {a} fülön a {b} résznél. Az archivált osztály csak olvasható, és bármikor visszaállítható a {c} gombbal.', { a: b(S.t('⚙️ Beállítások')), b: b(S.t('🗄 Archiválás')), c: b(S.t('↩ Visszaállítás')) }),
        S.t('<b>Az osztály törlése</b> a {a} fülön: {b}. Ez VÉGLEGES: minden diák, óra, jelenlét, feljegyzés, jegy, kapcsolat, meghívókód és a módosítási napló is törlődik. Előtte érdemes letölteni a havi összesítőket (CSV). Az osztály beállításait csak az osztályfőnök módosíthatja.', { a: b(S.t('⚙️ Beállítások')), b: b(S.t('🗑 Osztály végleges törlése')) }),
        S.t('<b>Jelszócsere:</b> a napló kezdőlapján {a} → {b}. Biztonsági okból ehhez <b>friss belépés</b> kell: ha hibát kapsz, jelentkezz ki ({c}), lépj be újra, és próbáld meg ismét.', { a: b(S.t('👤 Fiókom')), b: b(S.t('🔑 Jelszó módosítása')), c: b(S.t('🚪 Kijelentkezés')) }),
        S.t('<b>Fióktörlés:</b> írj nekünk a {a} oldalon. A saját osztályaidat te magad is törölheted a Beállításokban.', { a: '<a href="#/kapcsolat">' + S.t('✉️ Kapcsolat') + '</a>' })]) +
      tip(S.t('🔐 Közös vagy iskolai gépen mindig jelentkezz ki a {a} gombbal.', { a: b(S.t('🚪 Kijelentkezés')) }));

    /* ===== 3. Szülőknek ===== */
    var s3 = steps([
      [S.t('Kérj meghívót az osztályfőnöktől'), p('Az osztályfőnök a naplóban a {a} gombbal készít meghívót a gyermekedhez. Egy linket és egy 12 jegyű kódot kapsz (a kötőjelek nem számítanak). A kód <b>14 napig érvényes</b>, és <b>két szülő</b> is használhatja – mindkettő a saját fiókjával.', { a: b(S.t('👪 Szülői kód')) })],
      [S.t('Regisztrálj'), p('Nyisd meg a meghívóban kapott linket, és a {a} fülön hozz létre fiókot (neved, e-mail-címed, jelszó: legalább 8 karakter, betűvel és számmal). A megerősítő levelet <b>ugyanabban a böngészőben</b> nyisd meg. A link a kódot megjegyzi, így a belépés után már ki lesz töltve.', { a: b(S.t('✨ Regisztráció')) })],
      [S.t('Váltsd be a kódot'), p('Belépés után a napló kezdőlapján a {a} részben ellenőrizd vagy írd be a kódot, és kattints a {b} gombra. Több gyermekhez is kapcsolódhatsz – mindegyikhez külön kód kell.', { a: b(S.t('🔑 Meghívókód beváltása')), b: b(S.t('✔ Beváltás')) })],
      [S.t('Nézd meg a gyermeked adatait'), p('A napló kezdőlapján a {a} részben látod a legfrissebb híreket (ha több gyermeked van, fent a nevükre kattintva válthatsz). A gyermeked részletes oldalán két nézet van: {b} és {c}.',{ a: b(S.t('👪 Gyermekeim')), b: b(S.t('📅 Mulasztások, feljegyzések')), c: b(S.t('🔢 Jegyek és átlagok')) })]
    ]) +
      '<div class="card pad"><h3>' + S.t('👀 Mit látsz?') + '</h3>' + ul([
        S.t('<b>Csak a saját gyermekedet</b> – más diák nevét, jegyét, hiányzását nem.'),
        S.t('a hiányzásait és késéseit (az igazolás állapotával), a tanári feljegyzéseket a megjegyzéssel, a jegyeit és az átlagait'),
        S.t('az osztály óráinak dátumát, tantárgyát és témáját, valamint az osztály tanárainak nevét'),
        S.t('a {a} (dolgozatok, határidők, szülői értekezlet, fogadóóra – amit a tanár a szülőknek is láthatóvá tett): a gyermeked kártyáján a következő 14 nap, a {b} fülön az egész hónap, és .ics fájlként a saját naptáradba is letöltheted', { a: b(S.t('🗓 Naptárt')), b: b(S.t('🗓 Naptár')) }),
        S.t('<b>{a}</b> – egy tantárgynál kiválaszthatod, milyen jegyet szeretne a gyermeked, és a napló kiszámolja, hány jó jegy kellene hozzá. A „Ha most zárnánk” csak becslés: a félévi és az év végi jegyet a tanár adja.', { a: S.t('🎯 Mi kell a jobb jegyhez?') })
      ]) + p('A nézet <b>csak olvasható</b>: nem tudsz benne módosítani semmit.') + '</div>' +
      soon() +
      '<div class="card pad"><h3>' + S.t('🔗 Kapcsolat bontása') + '</h3>' + p('Ha már nem szeretnéd látni a gyermeked adatait (vagy tévedésből kapcsolódtál), a gyermeked oldalának alján nyisd ki a {a} részt, és kattints a gombra. Új kóddal később újra kapcsolódhatsz. Az osztályfőnök is bonthatja a kapcsolatot.', { a: b(S.t('🔗 Kapcsolat bontása')) }) + '</div>';

    /* ===== 4. Diákoknak ===== */
    var s4 = p('A diáknak <b>nem kötelező</b> fiók – a tanár a diák nélkül is vezeti a naplót. Ha szeretnéd látni a saját adataidat:') +
      steps([
        [S.t('Kérj diákkódot'), p('Az osztályfőnök a {a} gombbal készít neked kódot. Ez <b>14 napig érvényes</b>, és <b>egyszer</b> használható (egy diákfiók kapcsolódhat hozzád).', { a: b(S.t('🎒 Diákkód')) })],
        [S.t('Regisztrálj és váltsd be'), p('Ugyanúgy, mint a szülők: saját e-mail-címmel regisztrálsz, megerősíted, belépsz, majd a {a} részben beírod a kódot → {b}.', { a: b(S.t('🔑 Meghívókód beváltása')), b: b(S.t('✔ Beváltás')) })],
        [S.t('Nézd meg a naplód'), p('A napló kezdőlapján a {a} résznél a saját hiányzásaidat, késéseidet, a rólad írt feljegyzéseket, a jegyeidet és az átlagaidat látod – más diákét nem. Itt is van {b}: kiszámolja, hány jó jegy kell a célodhoz. 💪', { a: b(S.t('🎒 Saját naplóm')), b: b(S.t('🎯 Mi kell a jobb jegyhez?')) })]
      ]);

    /* ===== 5. E-mail-értesítés (supabase/naplo-5.sql + Edge Function) ===== */
    var s6 = p('Ha szeretnéd, a napló <b>rövid összefoglaló levelet</b> küld az újdonságokról – így nem kell folyton benézned. <b>Alapból ki van kapcsolva</b>: csak az kap levelet, aki maga kéri.') +
      steps([
        [S.t('Bekapcsolás'), p('A napló kezdőlapján nyisd le a {a} részt, és keresd a {b} blokkot. Válaszd ki, mikor kérsz levelet ({c} vagy {d}), jelöld be a témákat, majd {e}. Szülőként és tanárként a kezdőlapon egy ajánló kártya is megjelenik: a {f} gombbal egy kattintással bekapcsolhatod.', { a: b(S.t('👤 Fiókom')), b: b(S.t('🔔 E-mail-értesítések')), c: b(S.t('⚡ Hamar')), d: b(S.t('📅 Naponta egyszer')), e: b(S.t('✔ Mentés')), f: b(S.t('✔ Igen, kérem')) })],
        [S.t('Miről jön levél?'), ul([S.t('<b>Szülőnek:</b> új üzenet vagy körüzenet a tanártól, elbírált igazolás (elfogadva / elutasítva), új naptáresemény a következő 2 hétből. Kérhetsz levelet az új jegyről, feljegyzésről és a rögzített hiányzásról is – ezek alapból ki vannak kapcsolva.'),
          S.t('<b>Tanárnak:</b> új üzenet szülőtől vagy kollégától; osztályfőnöknek az új beküldött igazolás is.'),
          S.t('<b>Diáknak:</b> a neki is szóló üzenetek és az új naptáresemények.')])],
        [S.t('Mi van a levélben?'), p('<b>Csak darabszámok</b> az osztály nevével, például: „9.B: 2 új üzenet, 1 elfogadott igazolás”, és egy gomb a naplóhoz. Az üzenet szövege, a jegy, a feljegyzés, a gyermek vagy a tanár neve <b>nem</b> kerül a levélbe – ezeket belépés után a naplóban látod. Ha egy üzenetet a levél előtt már elolvastál a naplóban, arról nem jön levél.')],
        [S.t('Leiratkozás'), p('Minden levél alján ott a {a} link: egy kattintás, és nem kapsz több levelet. A beállításban a {b} választásával is kikapcsolhatod.', { a: b(S.t('Leiratkozás egy kattintással')), b: b(S.t('🔕 Kikapcsolva')) })]
      ]) +
      tip(S.t('🔒 Ha a postafiókodat más is olvassa (pl. közös családi e-mail), a jegyekről, feljegyzésekről és hiányzásokról szóló értesítést inkább hagyd kikapcsolva.')) +
      /* 🔔 csengő a fejlécben (supabase/naplo-6.sql) */
      '<h3 id="ns-csengo">' + S.t('🔔 Értesítések a fejlécben (csengő)') + '</h3>' +
      p('Belépés után a fejlécben, a 👤 gomb mellett egy <b>csengő</b> is megjelenik. A piros szám az olvasatlan újdonságokat mutatja; kattintásra lenyílik a lista az <b>elmúlt 30 nap</b> eseményeivel, és mindegyik tétel a megfelelő napló-oldalra visz (beszélgetés, igazolás, naptár, jegyek).') +
      ul([S.t('<b>Szülőnek:</b> új üzenet és körüzenet, elbírált igazolás, új vagy módosult esemény a következő 2 hétből, új jegy, új feljegyzés, rögzített hiányzás vagy késés – csak a saját gyermeke(i)ről.'),
        S.t('<b>Tanárnak:</b> új üzenet szülőtől vagy kollégától, osztályfőnöknek az új beküldött igazolás, és ha egy kolléga új eseményt vesz fel az osztály naptárába.'),
        S.t('<b>Diáknak:</b> a neki is szóló üzenetek, az új jegyei és az új naptáresemények.'),
        S.t('<b>Olvasottság:</b> amit megnyitsz, olvasott lesz; a {a} gomb mindet olvasottnak jelöli. Ezt a fiókodhoz mentjük, ezért kilépés után és másik eszközön is megmarad. Ha egy beszélgetést megnyitsz, a csengőben is olvasott lesz – a {a} viszont a beszélgetést nem jelöli olvasottnak (a tanár ugyanis látja, ki olvasta el az üzenetét).', { a: b(S.t('✔ Mind olvasott')) }),
        S.t('<b>Élő frissítés:</b> a csengő pár percenként magától frissül; egy nyitott beszélgetésben az új üzenet néhány másodpercen belül, oldalfrissítés nélkül megjelenik, a beírt (még el nem küldött) szöveged pedig megmarad.')]);

    /* ===== 6. GYIK ===== */
    var s5 = faq(S.t('📭 Nem jött meg a megerősítő (vagy jelszó-) levél.'),
        ul([S.t('Nézd meg a <b>levélszemét (spam)</b> és a „Promóciók” mappát is.'),
          S.t('Várj <b>néhány percet</b> – a levél néha késik.'),
          S.t('Ellenőrizd, jól írtad-e az e-mail-címet.'),
          S.t('A szerver <b>óránként csak korlátozott számú levelet</b> küldhet ki. Ha sokan regisztrálnak egyszerre, vagy sokszor kérsz új levelet, várj egy órát, és próbáld újra.')])) +
      faq(S.t('🔗 „A link nem érvényes” vagy „lejárt” üzenetet kapok.'),
        ul([S.t('A levélben kapott linket <b>abban a böngészőben</b> kell megnyitni, ahol a regisztrációt vagy a jelszókérést indítottad. Ha például a gépen regisztráltál, de a telefonon nyitottad meg a levelet, másold át a linket a gép böngészőjébe.'),
          S.t('Ha a regisztrációt erősítetted meg, az valószínűleg már sikerült – próbálj egyszerűen belépni.'),
          S.t('A link egyszer használható, és egy idő után lejár. Kérj újat (pl. {a}).', { a: b(S.t('❓ Elfelejtett jelszó')) })])) +
      faq(S.t('🔑 Elfelejtettem a jelszavam.'),
        p('A napló belépő oldalán válaszd a {a} fület, add meg az e-mail-címed, és kattints a {b} gombra. A levélben lévő linket ugyanebben a böngészőben nyisd meg, add meg kétszer az új jelszót, majd {c}.', { a: b(S.t('❓ Elfelejtett jelszó')), b: b(S.t('✉️ Link küldése')), c: b(S.t('✔ Jelszó mentése')) })) +
      faq(S.t('🎟 A meghívókód nem érvényes.'),
        ul([S.t('A kód 12 betű és szám; a kötőjelek és a kis- vagy nagybetű nem számít. Nézd meg, nincs-e elírás (pl. 0 és O).'),
          S.t('Minden kód <b>14 napig</b> érvényes. A <b>szülői kód kétszer</b> (két szülő), a <b>diákkód</b> és a <b>tanári kód egyszer</b> használható.'),
          S.t('Az osztályfőnök vissza is vonhatja a kódot, és archivált osztályhoz nem lehet kódot beváltani.'),
          S.t('Ilyenkor kérj új kódot a tanártól – ő egy kattintással készít újat.')])) +
      faq(S.t('⏳ „Túl sok próbálkozás” üzenetet kapok.'),
        p('Biztonsági okból rövid idő alatt csak korlátozott számú belépési vagy levélkérési próbálkozás engedett, a meghívókódból pedig óránként legfeljebb 20 hibás beírás. Várj egy kicsit (legfeljebb egy órát), és próbáld újra.')) +
      faq(S.t('📴 Offline vagy a letöltött fájlból nem működik.'),
        p('A napló adatai a szerveren vannak, ezért <b>internet kell</b> hozzá. A letöltött, offline változatban és a saját gépről (file://) megnyitott fájlban a napló nem indul el – a {a} gombbal megnyithatod a weboldalt. A MiTudi többi része offline is működik.', { a: b(S.t('🌐 mitudi.hu megnyitása')) })) +
      faq(S.t('🗑 Mi történik törléskor?'),
        ul([S.t('<b>Óra törlése:</b> az óra a jelenléttel és a feljegyzésekkel együtt törlődik; a módosítási naplóban nyoma marad.'),
          S.t('<b>Diák törlése</b> („Törlés minden adatával”): a diák minden jelenléti adata, feljegyzése, jegye és szülői / diák kapcsolata végleg törlődik. Ha csak elment, használd inkább a „Már nem jár ide” gombot.'),
          S.t('<b>Osztály törlése:</b> MINDEN hozzá tartozó adat végleg törlődik (diákok, órák, jelenlét, feljegyzések, jegyek, kapcsolatok, kódok, módosítási napló). Nem vonható vissza.'),
          S.t('<b>Kapcsolat bontása</b> (szülő vagy diák): csak a hozzáférés szűnik meg, a napló adatai megmaradnak.'),
          S.t('<b>Szaktanár kilépése</b> ({a}): az általa rögzített órák megmaradnak, de többé nem látja az osztályt.', { a: S.t('🚪 Kilépek az osztályból') })])) +
      faq(S.t('🔔 Nem jön az e-mail-értesítő.'),
        ul([S.t('Nézd meg, be van-e kapcsolva: {a} → {b} – a gyakoriság ne {c} legyen, és legyen bejelölve legalább egy téma.', { a: b(S.t('👤 Fiókom')), b: b(S.t('🔔 E-mail-értesítések')), c: b(S.t('🔕 Kikapcsolva')) }),
          S.t('Levél csak akkor jön, ha <b>van újdonság</b>. Ha az üzenetet közben már elolvastad a naplóban, arról nem küldünk levelet.'),
          S.t('A „Hamar” beállításnál a levél <b>negyedórán belül</b>, a „Naponta egyszer” beállításnál a választott időpont után érkezik (és csak ha aznap volt újdonság).'),
          S.t('Nézd meg a <b>levélszemét (spam)</b> és a „Promóciók” mappát is. A feladó: mitudi.hibak@gmail.com – érdemes felvenni a névjegyeid közé.'),
          S.t('Biztonsági okból egy címzett naponta legfeljebb 6, a napló összesen naponta legfeljebb 300 értesítőt küld. Ha ez betelt, a többi újdonság a másnapi levélben jön.'),
          S.t('Ha a beállításoknál „még nincs beállítva a szerveren” üzenetet látsz, az értesítést a napló üzemeltetője még nem kapcsolta be – szólj nekünk a Kapcsolat oldalon.')])) +
      faq(S.t('✏️ Nem tudom módosítani az órát vagy a jegyet.'),
        p('Egy tantárgy óráit és jegyeit csak a tantárgy tanára és az osztályfőnök írhatja – a többi tanár csak olvassa. Archivált osztályba senki nem írhat (a {a} fülön visszaállítható).', { a: b(S.t('⚙️ Beállítások')) })) +
      '<p class="muted ns-more">' + S.t('Nem találtad a választ? Írj nekünk:') + ' <a href="#/kapcsolat">' + S.t('✉️ Kapcsolat') + '</a></p>';

    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><a href="#/naplo">' + S.t('Tanári napló') + '</a><span>›</span><span>' + S.t('Súgó') + '</span></nav>' +
      '<article class="ns">' +
      '<section class="learn-hero ns-hero"><h1>' + S.t('📘 Tanári napló – súgó') + '</h1><p class="lead">' + S.t('Lépésről lépésre: hogyan kezdd el, hogyan rögzíts órát, jegyet, és hogyan kapcsolódnak a szülők és a diákok. Ha elakadsz, a végén a gyakori kérdéseknél keresd a választ.') + '</p>' +
      '<p class="ns-herob">' + start + '</p></section>' +
      '<nav class="card pad ns-toc" id="ns-toc" tabindex="-1" aria-label="' + esc(S.t('Tartalom')) + '"><h2>' + S.t('📑 Tartalom') + '</h2><div class="ns-tocb">' +
      toc.map(function (x) { return '<button type="button" class="btn ns-go" data-go="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="ns-tocsub"><span class="muted">' + S.t('Tanároknak:') + '</span> ' + [['ns-t-start', S.t('🚀 Első lépések')], ['ns-t-ora', S.t('🗓 Óra')], ['ns-t-diak', S.t('📄 Diáklap')], ['ns-t-jegy', S.t('🔢 Jegyek')], ['ns-t-atlag', S.t('📈 Átlagok')], ['ns-t-naptar', S.t('🗓 Naptár')], ['ns-t-kimut', S.t('📊 Kimutatások')], ['ns-t-uzenet', S.t('✉️ Üzenetek, igazolások')], ['ns-t-egyeb', S.t('🛠 Archiválás, törlés, jelszó')]]
        .map(function (x) { return '<button type="button" class="chip ns-go" data-go="' + x[0] + '">' + x[1] + '</button>'; }).join(' ') + '</div></nav>' +
      sec('ns-mi', toc[0][1], s1) + sec('ns-tanar', toc[1][1], s2) + sec('ns-szulo', toc[2][1], s3) + sec('ns-diak', toc[3][1], s4) + sec('ns-ertesites', toc[4][1], s6) + sec('ns-gyik', toc[5][1], s5) +
      '<p class="ns-end">' + start + '</p></article>';

    main.querySelector('.ns').addEventListener('click', function (ev) {
      var t = ev.target.closest && ev.target.closest('.ns-go'); if (!t) return;
      var el = document.getElementById(t.getAttribute('data-go')); if (!el) return;
      var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      try { el.focus({ preventScroll: true }); } catch (e) { /* régi böngésző */ }
    });
    return true;
  }

  S.addRoute('naplosugo', { title: S.t('Tanári napló – súgó'), nav: '', page: function (main) { return page(main); } });
})();
