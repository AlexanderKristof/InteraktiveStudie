/* 💼 Karrier és soft skillek – interaktív elemek (a tantárgy: data/tantargyak/karrier.js).
 * Leckében:  widget: { type: 'kar-interju', options: { pos: 'elado' } }      – interjú-szimulátor (szabad szöveges VAGY választós mód)
 *            widget: { type: 'kar-helyzet', options: { cats: ['kollega'] } } – elágazó helyzetgyakorlatok (választás → következmény → magyarázat)
 *            widget: { type: 'kar-eisenhower', options: { set: 'diak' } }   – Eisenhower-mátrix húzható feladatokkal
 *            widget: { type: 'kar-prezi' }                                  – prezentáció-időzítő (diánkénti idő, gyakorló stopper, tippek)
 * Önálló oldal: #/karrier (áttekintés), #/karrier/interju, #/karrier/helyzetek, #/karrier/eisenhower, #/karrier/prezentacio
 * Pontozás: kerek, nagy számok (kérdésenként / helyzetenként legfeljebb 1000 pont).
 * Tárolás (S.store): karrier.interju (legjobb eredmény pozíciónként), karrier.helyzet (megoldott helyzetek),
 *                    karrier.eisen (saját feladatok), karrier.prezi (diaterv). */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  function head(t, h) { return '<div class="w-title">' + esc(t) + '</div>' + (h ? '<p class="w-help">' + S.inline(h) + '</p>' : ''); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uni() { return S.level === 'egyetem'; }
  function alive(el) { return document.body.contains(el); }
  function pts(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function has(txt, list) { for (var i = 0; i < list.length; i++) if (txt.indexOf(list[i]) >= 0) return true; return false; }

  /* =====================================================================
   * 1) INTERJÚ-SZIMULÁTOR
   * Kérdés: { q, c: mért kompetencia, why: mit akar megtudni, star: viselkedéses (STAR) kérdés-e,
   *           kw: [ { l: szempont, k: [ékezet nélküli szótövek] } ], o: [ [válasz, pont, visszajelzés] ×3 ], m: mintaválasz }
   * ===================================================================== */
  var Q = {
    bemutatkozas: { q: 'Meséljen egy kicsit magáról!', c: 'önbemutatás, kommunikáció', why: 'Nem az életrajzodra kíváncsi, hanem arra, hogy **röviden és lényegre törően** össze tudod-e kötni a tanulmányaidat és a tapasztalatodat ezzel az állással.',
      kw: [{ l: 'tanulmányok', k: ['tanul', 'iskol', 'vegz', 'szakon', 'egyetem', 'kepzes', 'erettsegi', 'osztaly'] },
        { l: 'tapasztalat', k: ['dolgoz', 'munka', 'gyakorlat', 'nyari', 'diakmunk', 'tapasztalat', 'onkentes'] },
        { l: 'miért ez az állás', k: ['allas', 'pozicio', 'munkakor', 'jelentkez', 'erdekel', 'ide ', 'onoknel', 'nalatok', 'ez a munka'] }],
      o: [['Most végzem a szakmai képzést, és két nyáron diákmunkában dolgoztam ügyfelekkel. Ott jöttem rá, hogy szeretek emberekkel foglalkozni és gyorsan tanulok – ezért jelentkeztem erre az állásra.', 1000, 'Rövid, és mindhárom fontos elem benne van: tanulmány, tapasztalat, és hogy miért ez az állás.'],
        ['Szeretek focizni, sorozatokat nézni és utazni. Tavaly voltam Horvátországban, nagyon jó volt.', 300, 'Kedves, de nem kapcsolódik az álláshoz. A hobbi legfeljebb egy mondat legyen a végén.'],
        ['Hát… nem tudom, mit mondjak. Minden benne van az önéletrajzomban.', 100, 'Ez érdektelenséget sugall. Készülj fel egy 1 perces bemutatkozással!']],
      m: '„Idén végzek a kereskedelmi szakon. Két nyáron egy pékségben dolgoztam a pult mögött, ahol reggelente akár száz vásárlót is kiszolgáltam, és megtanultam nyugodtan maradni sorban állásnál is. Azért jelentkeztem önökhöz, mert szeretnék egy nagyobb boltban is kipróbálni magam, és tetszik, hogy itt betanítást is adnak.”' },
    miertmi: { q: 'Miért szeretne éppen nálunk dolgozni?', c: 'motiváció, felkészültség', why: 'Azt nézi, **utánanéztél-e a cégnek**, és hogy tudatosan választottál-e – vagy csak bárhova jelentkeztél.',
      kw: [{ l: 'tudsz a cégről', k: ['ceg', 'termek', 'bolt', 'ugyfel', 'ertek', 'hallottam', 'olvastam', 'weboldal', 'szolgaltatas', 'hirdetes'] },
        { l: 'mit tanulnál / mi érdekel', k: ['fejlod', 'tanul', 'tapasztalat', 'erdekel', 'szeretnek', 'szakm', 'lehetoseg'] },
        { l: 'mit adnál te', k: ['segit', 'hozzajarul', 'tudok', 'kepes', 'erossegem', 'hasznos', 'hasznara'] }],
      o: [['Utánanéztem a cégnek: tetszik, hogy sokat adnak a betanításra és az ügyfélélményre. Én pontos és megbízható vagyok, ezzel szerintem a csapat hasznára lehetek.', 1000, 'Konkrét (utánanézett), és azt is megmutatja, mit tud hozzátenni.'],
        ['Mert közel van a lakásomhoz, és most éppen munkát keresek.', 500, 'Őszinte, és a közelség valóban előny – de egészítsd ki azzal, mi tetszik a cégben és mit adsz te.'],
        ['Mert máshol nem vettek fel.', 100, 'Lehet, hogy igaz, de ezzel azt üzened, hogy nem ez a cég érdekel.']],
      m: '„Olvastam a honlapjukon, hogy sok helyi termelőtől vásárolnak, és hogy a vásárlói értékeléseik kiemelik a kedves kiszolgálást. Én is erre törekszem: a diákmunkámban többször megdicsértek a türelmemért. Szeretnék egy olyan helyen tanulni, ahol a minőség fontos.”' },
    erosseg: { q: 'Mi az erőssége, és min dolgozik még?', c: 'önismeret', why: 'Az **önismeretedre** kíváncsi: tudsz-e egy valódi erősséget **példával** alátámasztani, és van-e terved a fejlődésre.',
      kw: [{ l: 'konkrét erősség', k: ['pontos', 'megbizhat', 'kitarto', 'gyors', 'segitokesz', 'kommunik', 'szervez', 'turelm', 'precíz', 'precizen', 'szorgalm'] },
        { l: 'példa', k: ['peldaul', 'amikor', 'egyszer', 'peldakent', 'legutobb', 'projekt'] },
        { l: 'fejlesztendő + mit teszel érte', k: ['fejleszt', 'dolgozom', 'gyakorl', 'tanulom', 'javit', 'most mar', 'probalom', 'tanfolyam'] }],
      o: [['Megbízható vagyok: az iskolai projektünkben én figyeltem a határidőkre, és mind tartottuk. A nyilvános beszédben még fejlődnöm kell, ezért most jelentkeztem egy előadói szakkörre.', 1000, 'Erősség példával + valódi fejlesztendő terület + konkrét lépés. Ez a legjobb szerkezet.'],
        ['Maximalista vagyok, ez a gyengeségem is.', 300, 'Ez nagyon elcsépelt válasz, a kérdezők sokszor hallják. Mondj valódi, nem végzetes fejlesztendő területet!'],
        ['Nincs gyengeségem.', 100, 'Ezt senki sem hiszi el – és azt sugallja, hogy nem ismered magad.']],
      m: '„Az erősségem a pontosság: a nyári munkámban én vezettem a pénztári elszámolást, és egyszer sem volt eltérés. Fejlődnöm kell abban, hogy ne akarjak mindent egyedül megoldani – most már tudatosan szólok, ha segítség kell, és ez meggyorsította a munkát.”' },
    hiba: { q: 'Meséljen egy helyzetről, amikor hibázott! Mit tett utána?', c: 'felelősségvállalás, tanulás', star: true, why: 'Nem az érdekli, hibázol-e (mindenki hibázik), hanem hogy **vállalod-e**, **kijavítod-e**, és **tanulsz-e** belőle.',
      kw: [{ l: 'konkrét helyzet', k: ['amikor', 'egyszer', 'alkalommal', 'tavaly', 'helyzet', 'nyaron', 'projekt'] },
        { l: 'vállalod a hibát', k: ['hibaz', 'elrontottam', 'tevedtem', 'en voltam', 'felelos', 'hibam', 'elfelejtettem', 'elnez'] },
        { l: 'javítás', k: ['szoltam', 'javitottam', 'bocsanat', 'megoldottam', 'kijavit', 'elnezest', 'potoltam'] },
        { l: 'tanulság', k: ['azota', 'tanultam', 'megtanultam', 'most mar', 'tanulsag', 'legkozelebb'] }],
      o: [['A nyári munkámban egyszer rossz napra írtam be egy rendelést. Amint észrevettem, szóltam a vezetőmnek, felhívtam az ügyfelet, és elnézést kértem. Azóta minden rendelést visszaolvasok, mielőtt elmentem.', 1000, 'Teljes STAR: helyzet, mit tettél, eredmény és tanulság.'],
        ['Egyszer elkéstem egy határidővel, de nem volt nagy ügy, senki nem szólt érte.', 300, 'Van benne helyzet, de hiányzik, hogy mit tettél, és mit tanultál.'],
        ['Nem szoktam hibázni, és ha mégis, az általában a többiek miatt van.', 100, 'Másokra mutogatni a legrosszabb, amit itt tehetsz.']],
      m: '„Tavaly egy iskolai csoportmunkában én feleltem a forrásokért, és elfelejtettem elmenteni a végleges változatot (helyzet, feladat). Amikor kiderült, rögtön szóltam a többieknek, és aznap este újraírtam a hiányzó részt (cselekvés). Időben beadtuk, és jó jegyet kaptunk; azóta mindent felhőbe mentek és verziózok (eredmény, tanulság).”' },
    kerdes: { q: 'Végül: van kérdése felénk?', c: 'érdeklődés, elköteleződés', why: 'Az interjú kétirányú. Egy jó kérdés **érdeklődést** mutat – a „Nincs kérdésem” viszont érdektelennek tűnhet.',
      kw: [{ l: 'a munkáról', k: ['atlagos nap', 'feladat', 'betanit', 'mentor', 'csapat', 'kivel', 'munkakor', 'beosztas'] },
        { l: 'elvárás vagy fejlődés', k: ['elvar', 'mer', 'ertekel', 'fejlod', 'kepzes', 'kovetkezo lepes', 'sikeres', 'jol teljesit'] }],
      o: [['Igen: hogyan néz ki egy átlagos nap ebben a munkakörben, és mi alapján mondják majd fél év múlva, hogy jól teljesítek?', 1000, 'Érdeklődő, a munkára fókuszál, és neked is hasznos információt ad.'],
        ['Mennyi a szabadság, és mikor mehetek el először?', 300, 'A szabadság jogos kérdés, de első kérdésnek rossz benyomást kelt. Inkább az ajánlatnál tisztázd.'],
        ['Nincs, köszönöm.', 100, 'Ez érdektelenséget sugall. Mindig készülj legalább két kérdéssel!']],
      m: '„Két kérdésem lenne: milyen betanítás van az első hetekben, és mik a kiválasztás következő lépései?”' },

    /* ---- bolti eladó ---- */
    e1: { q: 'Mit tesz, ha egy vásárló dühösen visszahoz egy hibás terméket?', c: 'ügyfélkezelés, stressztűrés', why: 'Azt nézi, **nyugodt maradsz-e**, megérted-e a vásárlót, és **ismered-e a szabályokat** (csere, javítás, vezető bevonása).',
      kw: [{ l: 'nyugalom, meghallgatás', k: ['nyugod', 'meghallgat', 'figyel', 'hagyom', 'elmondani', 'higgadt'] },
        { l: 'megértés', k: ['megert', 'sajnal', 'elnezest', 'bocsanat', 'kellemetlen'] },
        { l: 'megoldás a szabályok szerint', k: ['csere', 'visszateri', 'javit', 'szabaly', 'garancia', 'jotallas', 'szavatossag', 'vezeto', 'megold', 'blokk', 'nyugta'] }],
      o: [['Nyugodtan meghallgatom, elnézést kérek a kellemetlenségért, megnézem a terméket és a blokkot, és a bolt szabályai szerint cserét vagy javítást ajánlok. Ha nem tudok dönteni, hívom a vezetőt.', 1000, 'Nyugalom, megértés és szabályos megoldás – pont ez kell.'],
        ['Azonnal hívom a vezetőt, hogy ő intézze.', 500, 'A vezető bevonása néha jó, de előbb próbáld meg te kezelni a helyzetet.'],
        ['Megmondom neki, hogy biztos ő rontotta el.', 100, 'Vádaskodással csak eszkalálod a konfliktust.']],
      m: '„Először hagyom, hogy elmondja, mi történt, és jelzem, hogy értem, mennyire bosszantó ez. Megkérem a blokkot, megnézem a hibát, és a bolt szabályai szerint felajánlom a cserét vagy a javítást. Ha olyat kér, amiről nem dönthetek, udvariasan szólok a vezetőnek.”' },
    e2: { q: 'Meséljen egy helyzetről, amikor nagyon sok dolga volt egyszerre!', c: 'terhelhetőség, prioritások', star: true, why: 'Kíváncsi, hogyan **állítasz sorrendet** nyomás alatt, és megőrzöd-e a nyugalmad.',
      kw: [{ l: 'konkrét helyzet', k: ['amikor', 'egyszer', 'alkalommal', 'tavaly', 'nyaron', 'karacsony', 'helyzet'] },
        { l: 'sorrend, prioritás', k: ['eloszor', 'sorrend', 'fontos', 'prioritas', 'kozben', 'utana', 'surgos'] },
        { l: 'eredmény', k: ['sikerult', 'vegul', 'eredmeny', 'idoben', 'elegedett', 'megoldod', 'lett'] }],
      o: [['Karácsony előtt egyedül maradtam a pultnál, hosszú sorral. Először a fizetőket szolgáltam ki, közben szóltam a raktárban lévő kollégának, hogy jöjjön segíteni. Negyedóra alatt eltűnt a sor, és senki sem panaszkodott.', 1000, 'Helyzet, sorrend, cselekvés és eredmény – kerek STAR-történet.'],
        ['Ilyenkor nagyon stresszes vagyok, de túlélem.', 300, 'Őszinte, de nincs benne konkrét példa és megoldás.'],
        ['Nekem sosem szokott sok dolgom lenni.', 100, 'Ez inkább azt sugallja, hogy nem bírod a terhelést, vagy kitérsz a kérdés elől.']],
      m: '„Egy szombaton két kolléga is beteg lett, és ketten maradtunk a boltban (helyzet). Megbeszéltük, hogy én viszem a kasszát, ő a polcfeltöltést és a kérdéseket (feladat, cselekvés). Óránként cseréltünk, hogy egyikünk se fáradjon el. Zárásra minden kész lett, és a vezetőnk megköszönte (eredmény).”' },
    e3: { q: 'Hogyan ajánlana terméket egy bizonytalan vásárlónak?', c: 'értékesítés, kommunikáció', why: 'Azt nézi, **kérdezel-e** a vásárló igényeiről, mielőtt ajánlasz, és **nem erőlteted-e** a vásárlást.',
      kw: [{ l: 'kérdezel az igényről', k: ['kerdez', 'mire', 'igeny', 'mit keres', 'mire hasznal', 'kinek', 'mennyit szanna'] },
        { l: 'ajánlasz, összehasonlítasz', k: ['ajanl', 'mutat', 'javasol', 'osszehasonlit', 'elony', 'kiprobal'] },
        { l: 'nem erőlteted', k: ['nem eroltet', 'dont', 'nyugodtan', 'gondolja at', 'nem kell', 'ido'] }],
      o: [['Megkérdezem, mire használná és mennyit szánna rá, aztán mutatok két-három megfelelő terméket, elmondom a különbségeket, és hagyom, hogy nyugodtan döntsön.', 1000, 'Igényfeltárás → célzott ajánlat → szabad döntés. Így lesz elégedett, visszatérő vásárló.'],
        ['A legdrágább terméket ajánlom, mert az biztos jó.', 300, 'A drágább nem mindig illik az igényhez; a vásárló becsapva érezheti magát.'],
        ['Mondom neki, hogy döntse el ő, ez nem az én dolgom.', 100, 'Az eladó dolga pont az, hogy segítsen dönteni.']],
      m: '„Először kérdezek: mire, milyen gyakran használná, és mekkora összegben gondolkodik. Utána két-három lehetőséget mutatok, és egyszerűen elmondom, miben különböznek. Ha még bizonytalan, nyugodtan átgondolhatja – inkább jöjjön vissza elégedetten.”' },
    e4: { q: 'Hogyan viszonyul a hétvégi és a műszakos munkához?', c: 'rugalmasság, őszinteség', why: 'Tisztázni szeretné, **vállalod-e** a beosztást, és hogy **őszintén megmondod-e**, ha valamikor nem érsz rá.',
      kw: [{ l: 'rugalmasság', k: ['rugalmas', 'vallal', 'hetvege', 'muszak', 'beosztas', 'nem gond', 'meg tudom oldani'] },
        { l: 'őszinte keretek', k: ['elore', 'jelez', 'kiveve', 'iskola', 'vizsga', 'szerda', 'csutortok', 'egyeztet'] }],
      o: [['Vállalom a hétvégi műszakokat is. Egyetlen kivétel a szerda délután, mert akkor iskolai gyakorlatom van – ezt előre jelzem, hogy be lehessen vele tervezni.', 1000, 'Rugalmas és őszinte: a vezető tervezni tud veled.'],
        ['Bármikor tudok jönni, semmi gond! (Pedig hetente kétszer edzésem van.)', 300, 'Ha most mindent megígérsz, később kellemetlen lesz lemondani. Inkább mondd el előre a kereteidet.'],
        ['Hétvégén nem dolgozom, az az én időm.', 100, 'Lehet jogos igény, de egy boltban ez gyakran kizáró ok. Ilyen esetben eleve hétköznapi állást keress.']],
      m: '„A műszakos munka nem gond, a hétvégéket is vállalom. Annyit jeleznék előre, hogy a vizsgaidőszakban két napra szabadságot kérnék – ezt hetekkel korábban egyeztetném.”' },
    e5: { q: 'Mit tesz, ha azt látja, hogy valaki lop a boltból?', c: 'szabálykövetés, biztonság', why: 'Arra kíváncsi, hogy **ismered-e a bolt szabályait**, és hogy **nem sodrod-e magad veszélybe**.',
      kw: [{ l: 'saját biztonság', k: ['nem kerul', 'veszely', 'nem rohan', 'biztonsag', 'nem fogom le', 'nem allok ele', 'nem kovetem'] },
        { l: 'jelzés', k: ['szolok', 'jelzem', 'vezeto', 'biztonsagi', 'or ', 'orseg', 'kollega'] },
        { l: 'szabályok', k: ['szabaly', 'eloiras', 'rendor', 'protokoll', 'betanit'] }],
      o: [['Nem rohanok utána és nem fogom le: a bolt szabályai szerint azonnal szólok a biztonsági őrnek vagy a vezetőnek, és megjegyzem, amit láttam.', 1000, 'Biztonság első, és a szabályos út: jelzés a felelősnek.'],
        ['Utánafutok, és lefogom, amíg jön a rendőrség.', 100, 'Ezzel veszélybe sodorhatod magad és másokat; ezt a bolti dolgozótól nem várják el.'],
        ['Úgy teszek, mintha nem láttam volna.', 300, 'Nem veszélyes, de a munkáltató elvárja, hogy jelezd – ezért vannak a szabályok.']],
      m: '„Először is nem tennék semmi olyat, ami veszélyes – nem állnék elé, és nem fognám le. A betanításon megtanult módon szólnék a biztonsági őrnek vagy a vezetőnek, és megjegyezném, mit láttam, hogy pontosan el tudjam mondani.”' },

    /* ---- irodai asszisztens ---- */
    i1: { q: 'Hogyan dönt, ha egyszerre három kolléga kér tőle sürgős feladatot?', c: 'prioritások, kommunikáció', why: 'Azt nézi, hogy **tisztázod-e a határidőket**, **sorrendet állítasz-e**, és **szólsz-e**, ha valami nem fér bele.',
      kw: [{ l: 'tisztázás', k: ['megkerdez', 'hatarido', 'tisztaz', 'mikorra', 'mennyire surgos', 'rakerdez'] },
        { l: 'sorrend', k: ['prioritas', 'sorrend', 'fontos', 'surgos', 'eisenhower', 'eloszor', 'lista'] },
        { l: 'jelzés, egyeztetés', k: ['szolok', 'jelez', 'visszajelez', 'egyeztet', 'vezeto', 'kozlom', 'tajekoztat'] }],
      o: [['Mindhárom kollégától megkérdezem, pontosan mikorra kell. Sorrendet állítok, és mindenkinek megírom, mikorra várható. Ha ütközés van, a vezetőmmel egyeztetem a sorrendet.', 1000, 'Tisztáz, priorizál, kommunikál – ez a profi asszisztens.'],
        ['Azzal kezdem, aki a leghangosabban kéri.', 300, 'A hangerő nem egyenlő a fontossággal; a csendesebb kolléga feladata is lehet a legsürgősebb.'],
        ['Mindhármat elkezdem egyszerre, valahogy majd elkészülnek.', 100, 'A párhuzamos kapkodás lassít és hibákhoz vezet.']],
      m: '„Megkérdezném mindhármukat, mi a valódi határidő, és mi történik, ha csúszik. Ez alapján sorrendet állítanék, és visszaírnék nekik, ki mikorra számíthat a kész anyagra. Ha két feladat is ugyanarra az órára kell, a vezetőmet kérném, hogy döntsön.”' },
    i2: { q: 'Milyen irodai programokat ismer, és milyen szinten?', c: 'digitális készségek', why: 'Nem felsorolást vár, hanem **példát**: mit csináltál már az adott programmal, és mennyire tanulsz gyorsan.',
      kw: [{ l: 'programok', k: ['word', 'excel', 'outlook', 'google', 'tablazat', 'szovegszerk', 'levelez', 'powerpoint', 'docs', 'sheets', 'teams'] },
        { l: 'szint és példa', k: ['keszitettem', 'hasznalom', 'hasznaltam', 'peldaul', 'szint', 'keplet', 'kimutatas', 'szur', 'sablon'] },
        { l: 'tanulási hajlandóság', k: ['tanul', 'megtanul', 'gyorsan', 'utananez', 'tanfolyam', 'video'] }],
      o: [['Szövegszerkesztőben magabiztos vagyok. Táblázatkezelőben szűrést, egyszerű képleteket és diagramot használok – a diákönkormányzat költségvetését is így vezettem. Új programot gyorsan megtanulok.', 1000, 'Konkrét szintek, valódi példa és tanulási hajlandóság.'],
        ['Mindent ismerek, ami a számítógépen van.', 300, 'Túl általános; egy próbafeladaton könnyen kiderülhet, mi igaz belőle.'],
        ['Nem nagyon használok számítógépet, csak telefont.', 100, 'Irodai munkánál ez nagy hátrány – ha így van, mondd el, mit teszel azért, hogy megtanuld.']],
      m: '„Szövegszerkesztőben stílusokkal és sablonokkal dolgozom. Táblázatkezelőben szűrök, sorba rendezek, és egyszerű képleteket használok – például az iskolai rendezvényünk jelentkezőit és befizetéseit így tartottam nyilván. Amit nem ismerek, azt oktatóvideókból gyorsan megtanulom.”' },
    i3: { q: 'Meséljen egy esetről, amikor nagyon pontosan kellett dolgoznia!', c: 'pontosság, megbízhatóság', star: true, why: 'Kíváncsi, hogy **hogyan ellenőrzöd** a munkádat, és van-e erre bevált módszered.',
      kw: [{ l: 'konkrét helyzet', k: ['amikor', 'egyszer', 'alkalommal', 'tavaly', 'helyzet', 'projekt', 'nyaron'] },
        { l: 'ellenőrzés', k: ['ellenoriz', 'pontos', 'atnez', 'hiba', 'ketszer', 'visszaolvas', 'osszevet'] },
        { l: 'eredmény', k: ['sikerult', 'vegul', 'eredmeny', 'hibatlan', 'elegedett', 'egyezett', 'lett'] }],
      o: [['Tavaly egy osztálykirándulás befizetéseit kellett nyilvántartanom 30 diáknál. Minden befizetést táblázatba vezettem, hetente összevetettem a bankszámlával, és a végén fillérre egyezett.', 1000, 'Szám, módszer, eredmény: hihető és ellenőrizhető történet.'],
        ['Én mindig nagyon pontos vagyok.', 300, 'Állítás bizonyíték nélkül. Mondj egy konkrét példát!'],
        ['Nem szeretem a pepecselést, inkább a gyorsaság a lényeg.', 100, 'Egy asszisztensi állásnál ez kifejezetten rossz jel.']],
      m: '„A gyakorlatomon egy 200 soros címlistát kellett egységesíteni (helyzet, feladat). Először kiszűrtem az ismétlődéseket, aztán tíz soronként visszaolvastam az eredetivel (cselekvés). A kiküldött levelek közül egy sem jött vissza hibás cím miatt (eredmény).”' },
    i4: { q: 'Hogyan beszél egy ingerült telefonálóval?', c: 'ügyfélkommunikáció', why: 'Azt nézi, **nyugodt maradsz-e**, és hogy a hívó **megoldást** vagy legalább **pontos következő lépést** kap-e.',
      kw: [{ l: 'nyugalom', k: ['nyugod', 'meghallgat', 'higgadt', 'nem vagok', 'kedves', 'udvarias'] },
        { l: 'megértés', k: ['megert', 'sajnal', 'elnezest', 'ertem'] },
        { l: 'következő lépés', k: ['feljegyz', 'visszahiv', 'tovabbit', 'kollega', 'megold', 'ugyintez', 'hatarido', 'mikor'] }],
      o: [['Nyugodtan meghallgatom, jelzem, hogy értem a problémáját, feljegyzem az adatait, és megmondom, ki és mikor hívja vissza – utána ezt el is intézem.', 1000, 'Meghallgatás, megértés, pontos következő lépés – és be is tartod.'],
        ['Megkérem, hogy ne kiabáljon, különben leteszem.', 300, 'Határt húzni szabad, de előbb próbáld lecsillapítani; a fenyegetés ritkán segít.'],
        ['Átkapcsolom valakihez, aztán már nem az én dolgom.', 100, 'A hívót „ide-oda dobálni” a legrosszabb ügyfélélmény.']],
      m: '„Hagyom, hogy elmondja, és közben jegyzetelek. Visszamondom röviden, mit értettem, és elnézést kérek a kellemetlenségért. Ha én nem tudom megoldani, megmondom, ki fogja visszahívni és mikor – és utána rá is kérdezek a kollégánál.”' },
    i5: { q: 'Mit tesz, ha bizalmas adatokat lát egy közös asztalon felejtve?', c: 'adatvédelem, diszkréció', why: 'A **diszkréciódat** és az **adatvédelmi tudatosságodat** méri.',
      kw: [{ l: 'adatvédelem', k: ['bizalmas', 'adat', 'titok', 'gdpr', 'adatved', 'szemelyes'] },
        { l: 'cselekvés', k: ['elteszem', 'lefordit', 'elzar', 'szolok', 'jelez', 'visszaad', 'tulajdonos', 'zarom'] },
        { l: 'nem terjeszted', k: ['nem mondom el', 'nem olvas', 'senkinek', 'nem nezem', 'nem fotoz'] }],
      o: [['Nem olvasom el, lefordítom vagy elteszem, és szólok annak, akié, vagy a vezetőnek. Senkinek nem beszélek róla.', 1000, 'Pontosan: véded az adatot, jelzed, és diszkrét maradsz.'],
        ['Belenézek, hátha fontos, aztán visszateszem.', 100, 'A bizalmas adatba belenézni már önmagában is gond lehet.'],
        ['Otthagyom, nem az enyém.', 300, 'Nem nézel bele, ami jó – de így más még láthatja. Egy egyszerű jelzés sokat segít.']],
      m: '„Nem olvasnám el. Lefordítanám vagy egy mappába tenném, és szólnék a kollégának, akié – ha nem tudom, kié, akkor a vezetőmnek. Senkinek nem mondanám el, mit láttam rajta.”' },

    /* ---- informatikus ---- */
    t1: { q: 'Meséljen egy informatikai projektjéről, amire büszke!', c: 'szakmai tudás, eredményorientáltság', star: true, why: 'Kíváncsi, **mit csináltál te** (nem a csapat), milyen eszközökkel, és **mi lett az eredmény**.',
      kw: [{ l: 'helyzet, cél', k: ['amikor', 'projekt', 'cel', 'feladat', 'iskola', 'verseny', 'egyszer', 'szakdolgozat'] },
        { l: 'technológia', k: ['python', 'java', 'javascript', 'html', 'sql', 'git', 'linux', 'halozat', 'adatbazis', 'program', 'kod', 'app', 'weboldal', 'szerver', 'c#', 'php'] },
        { l: 'a te szereped', k: ['en ', 'csinaltam', 'feladatom', 'irtam', 'keszitettem', 'terveztem', 'megoldottam'] },
        { l: 'eredmény', k: ['mukod', 'hasznal', 'felhasznalo', 'eredmeny', 'gyorsabb', '%', 'helyezes', 'sikerult', 'lett'] }],
      o: [['Az iskolai büfének készítettem egy előrendelő weboldalt (HTML, JavaScript, egy kis adatbázis). Én terveztem és programoztam, a társam tesztelt. Most hetente kb. 150 rendelés megy rajta, és rövidebb lett a sor.', 1000, 'Cél, eszközök, a saját szereped és mérhető eredmény – erős STAR.'],
        ['Sok mindent csináltam, főleg játszani szeretek számítógépen.', 100, 'A játék nem projekt. Mondj valamit, amit te hoztál létre!'],
        ['Csináltunk egy weboldalt a csapattal, jó lett.', 300, 'Nem derül ki, mi volt a te részed, és mi lett az eredmény.']],
      m: '„A szakmai vizsgára egy raktárkezelő programot írtam Pythonban, SQLite adatbázissal (helyzet). A feladatom az volt, hogy a vonalkódos beolvasás gyors legyen (feladat). Átírtam a keresést indexelt lekérdezésre, és teszteket írtam hozzá (cselekvés). A beolvasás kb. tízszer gyorsabb lett, és a vizsgán maximális pontot kaptam rá (eredmény).”' },
    t2: { q: 'Hogyan magyarázná el egy nem informatikus kollégának, miért kell erős jelszó?', c: 'kommunikáció laikusokkal', why: 'Az informatikusnak sokszor kell **szakszavak nélkül**, türelmesen magyaráznia. Ezt teszteli.',
      kw: [{ l: 'hétköznapi hasonlat', k: ['mint ', 'kulcs', 'zar', 'ajto', 'kepzel', 'olyan', 'hasonl'] },
        { l: 'konkrét tanács', k: ['hosszu', 'jelszokezelo', 'ketlepcsos', 'ketfaktoros', 'kulonbozo', 'mondat', 'egyedi'] },
        { l: 'egyszerűen, türelmesen', k: ['egyszeru', 'turelm', 'nem bonyolit', 'megmutat', 'segitek', 'beallit'] }],
      o: [['A jelszó olyan, mint a lakáskulcs: ha mindenhol ugyanazt használod, egy elveszett kulccsal minden ajtó nyílik. Javaslom a hosszú jelmondatot, a jelszókezelőt és a kétlépcsős azonosítást – és szívesen segítek beállítani.', 1000, 'Érthető hasonlat, konkrét tanács és segítőkészség.'],
        ['Elmondom neki a brute force és a szótáras támadás matematikáját.', 300, 'Szakmailag igaz, de egy laikusnak ez nem segít – és nem is fogja megjegyezni.'],
        ['Azt mondom: „Mert így szól a szabály, és kész.”', 100, 'A magyarázat nélküli szabályt az emberek kijátsszák.']],
      m: '„Elmondanám, hogy ha a csalók egy oldalról megszerzik a jelszavát, a többi oldalon is kipróbálják – ezért egy jelszó olyan, mint egy kulcs, ami minden ajtót nyit. Megmutatnám, hogyan lehet egy hosszú, könnyen megjegyezhető jelmondatot választani, és együtt beállítanánk a kétlépcsős azonosítást.”' },
    t3: { q: 'Mit csinál, ha elakad egy hibával, és nem találja a megoldást?', c: 'problémamegoldás, önállóság', why: 'A jó válasz egyensúly: **először önállóan próbálkozol** (rendszeresen), de **nem ülsz napokig** rajta egyedül.',
      kw: [{ l: 'önálló próbálkozás', k: ['dokumentacio', 'keres', 'log', 'naplo', 'reprodukal', 'debug', 'hibauzenet', 'kiprobal', 'lepesenkent'] },
        { l: 'időben segítséget kérsz', k: ['kerdez', 'kollega', 'segitseg', 'ido utan', 'egy ora', 'mentor', 'senior'] },
        { l: 'dokumentálod', k: ['leirom', 'jegyzet', 'dokumental', 'megoszt', 'jegy', 'ticket'] }],
      o: [['Előbb reprodukálom a hibát, elolvasom a hibaüzenetet és a naplót, utánanézek a dokumentációban. Ha kb. egy óra után sem megy, összefoglalom, mit próbáltam, és megkérdezek egy tapasztaltabb kollégát. A megoldást leírom, hogy legközelebb gyorsabb legyen.', 1000, 'Rendszeres hibakeresés, időkorlát, segítségkérés és dokumentálás.'],
        ['Addig próbálkozom egyedül, amíg meg nem oldom, akár napokig.', 300, 'A kitartás érték, de napokig elakadni drága a cégnek. Kérj segítséget időben!'],
        ['Rögtön szólok valakinek, hogy oldja meg helyettem.', 100, 'Előbb próbálkozz te – és ha kérdezel, mondd el, mit próbáltál már.']],
      m: '„Először megpróbálom megbízhatóan előidézni a hibát, és elolvasom a hibaüzenetet meg a naplófájlt. Utánanézek a dokumentációban, és kisebb részekre bontom a problémát. Ha egy-két óra után sem jutok előre, megmutatom egy kollégának, mit próbáltam. A végén leírom a megoldást a csapat tudástárába.”' },
    t4: { q: 'Hogyan tartja naprakészen a tudását?', c: 'tanulási képesség', why: 'Az informatika gyorsan változik. Arra kíváncsi, **rendszeresen tanulsz-e**, és **ki is próbálod-e**, amit tanulsz.',
      kw: [{ l: 'források', k: ['dokumentacio', 'kurzus', 'tanfolyam', 'cikk', 'blog', 'video', 'konyv', 'podcast', 'meetup', 'konferencia', 'hirlevel'] },
        { l: 'gyakorlat', k: ['projekt', 'kiprobal', 'gyakorol', 'github', 'sajat', 'otthon', 'labor'] },
        { l: 'rendszeresség', k: ['hetente', 'rendszeres', 'minden nap', 'folyamatos', 'naponta', 'havonta'] }],
      o: [['Hetente olvasok szakmai híreket és dokumentációt, és minden új dolgot kipróbálok egy kis saját projektben. Most éppen egy felhős tanfolyamot végzek.', 1000, 'Források, gyakorlat és rendszeresség – hiteles.'],
        ['Néha nézek videókat, ha eszembe jut.', 300, 'Jobb a semminél, de rendszertelen, és nincs gyakorlat.'],
        ['Amit az iskolában tanultam, az elég.', 100, 'Az informatikában a tudás néhány év alatt elavulhat.']],
      m: '„Hetente egy-két órát szánok rá: követek pár szakmai hírlevelet, és ha új eszközről olvasok, kipróbálom egy kis saját projektben, amit a kódtárhelyemre is feltöltök. Most egy hálózati alapokról szóló online tanfolyamot végzek.”' },
    t5: { q: 'Mesélje el, mikor nem értett egyet egy csapattársával!', c: 'együttműködés, érvelés', star: true, why: 'Azt nézi, **érvekkel, adatokkal** vitatkozol-e, **meghallgatod-e** a másikat, és el tudtok-e jutni közös döntésig.',
      kw: [{ l: 'konkrét helyzet', k: ['amikor', 'egyszer', 'projekt', 'alkalommal', 'helyzet', 'verseny'] },
        { l: 'érvek, adatok', k: ['ervel', 'adat', 'megmutattam', 'teszt', 'bizonyit', 'elmagyar', 'merest', 'meres'] },
        { l: 'meghallgatás, kompromisszum', k: ['meghallgat', 'kompromisszum', 'kozos', 'egyeztet', 'elfogad', 'mindket', 'igaza'] },
        { l: 'eredmény', k: ['vegul', 'eredmeny', 'sikerult', 'lett', 'dontottunk', 'mukod'] }],
      o: [['Egy versenyprojektben a társam más keretrendszert akart, mint én. Meghallgattam az érveit, aztán mindkettővel készítettünk egy egyórás próbát, és megmértük, melyik gyorsabb. Az ő javaslata nyert, és így is döntöttünk.', 1000, 'Tisztelettudó, adatalapú, és elfogadod, ha a másiknak van igaza – remek.'],
        ['Addig érveltem, amíg fel nem adta.', 300, 'Nyertél, de a kapcsolat sérülhetett – és lehet, hogy nem a jobb megoldás nyert.'],
        ['Én mindig egyetértek mindenkivel, hogy ne legyen vita.', 100, 'A konfliktuskerülés miatt rossz döntések születhetnek.']],
      m: '„Egy iskolai projektben vitánk volt, hogy saját szervert vagy felhőt használjunk (helyzet). Leírtuk mindkét megoldás költségét és munkaigényét egy táblázatba (cselekvés). Kiderült, hogy a felhő gyorsabb nekünk, pedig én a szervert akartam – elfogadtam. A projekt időben elkészült (eredmény).”' },

    /* ---- szakmunkás ---- */
    m1: { q: 'Mit tesz, ha munka közben balesetveszélyt észlel?', c: 'munkavédelem', why: 'A szakmunkánál a **biztonság az első**. Azt nézi, **leállsz-e**, **szólsz-e**, és ismered-e a szabályokat.',
      kw: [{ l: 'megállsz', k: ['leallit', 'megallok', 'abbahagy', 'nem folytatom', 'felfuggeszt', 'aramtalanit'] },
        { l: 'jelzed', k: ['szolok', 'jelzem', 'muvezeto', 'vezeto', 'kollega', 'bejelent'] },
        { l: 'szabály, védőeszköz', k: ['vedo', 'munkavedelem', 'eloiras', 'szabaly', 'kesztyu', 'szemuveg', 'lezar', 'kihelyez', 'tabla'] }],
      o: [['Azonnal leállítom a munkát, ha kell, áramtalanítok vagy elkerítem a területet, és szólok a művezetőnek. Csak akkor folytatom, ha a veszély megszűnt.', 1000, 'Leállás, biztosítás, jelzés – pontosan így kell.'],
        ['Óvatosan befejezem, aztán szólok.', 300, 'A „csak még ezt befejezem” sok baleset oka. Előbb a biztonság!'],
        ['Nem szólok, nehogy azt higgyék, hogy félős vagyok.', 100, 'A veszély elhallgatása életveszélyes lehet – magadra és másokra is.']],
      m: '„Abbahagynám a munkát, és ha lehet, biztonságossá tenném a helyet – például áramtalanítanék vagy elkeríteném. Szólnék a művezetőnek, és csak akkor folytatnám, ha a hibát elhárították. Ha másokat is érint, őket is figyelmeztetném.”' },
    m2: { q: 'Meséljen egy munkáról, amire szakmailag büszke!', c: 'szakmai igényesség', star: true, why: 'Kíváncsi, **mit csináltál te**, **mennyire figyelsz a minőségre**, és mi lett a végeredmény.',
      kw: [{ l: 'helyzet', k: ['amikor', 'egyszer', 'gyakorlat', 'vizsga', 'munka', 'tavaly', 'megrendel'] },
        { l: 'saját munka', k: ['en ', 'csinaltam', 'szereltem', 'keszitettem', 'javitottam', 'epitettem', 'hegesztettem', 'beallitottam'] },
        { l: 'minőség', k: ['pontos', 'minoseg', 'ellenoriz', 'mert', 'hibatlan', 'szabvany', 'atvet'] },
        { l: 'eredmény', k: ['elegedett', 'ugyfel', 'mukod', 'hatarido', 'dicseret', 'lett', 'sikerult'] }],
      o: [['A gyakorlaton egy régi családi ház elektromos hálózatának felújításában vettem részt. Én kötöttem be a konyhai áramköröket, a végén mértünk, és minden érték rendben volt. A tulajdonos azóta is minket ajánl.', 1000, 'Konkrét feladat, saját szerep, ellenőrzés és elégedett ügyfél.'],
        ['Mindent jól csinálok, amit rám bíznak.', 300, 'Állítás példa nélkül; egy jó történet sokkal meggyőzőbb.'],
        ['Nem nagyon szoktam ilyeneken gondolkodni.', 100, 'Ezzel elszalasztod a lehetőséget, hogy megmutasd a tudásod.']],
      m: '„A szakmai vizsgamunkámként egy tömörfa éjjeliszekrényt készítettem (helyzet, feladat). Én terveztem a csapolásokat, és minden lépés után méréssel ellenőriztem a derékszöget (cselekvés). A vizsgabizottság kiemelte a pontos illesztéseket, és azóta a tanműhelyben mintadarabként használják (eredmény).”' },
    m3: { q: 'Hogyan beszél az ügyféllel, ha a javítás drágább lesz a vártnál?', c: 'ügyfélkommunikáció, korrektség', why: 'A **korrektségedet** teszteli: **előre szólsz-e**, el tudod-e **magyarázni**, és hagysz-e **döntést** az ügyfélnek.',
      kw: [{ l: 'előre szólsz', k: ['elore', 'mielott', 'azonnal', 'rogton', 'szolok', 'jelzem'] },
        { l: 'elmagyarázod', k: ['elmagyaraz', 'ok', 'miert', 'megmutat', 'foto', 'kep', 'hiba'] },
        { l: 'döntési lehetőség', k: ['dont', 'valaszt', 'lehetoseg', 'ajanlat', 'irasban', 'arajanlat', 'jovahagy'] }],
      o: [['Mielőtt folytatnám, felhívom, megmutatom a hibát (akár fotón), elmagyarázom, miért kerül többe, és új árajánlatot adok – ő dönti el, hogy folytassuk-e.', 1000, 'Korrekt és átlátható: az ügyfél nem kap meglepetést a számlán.'],
        ['Megcsinálom, és a végén kiszámlázom a többletet.', 100, 'Meglepetés-számla = dühös ügyfél és rossz hírnév.'],
        ['Szólok neki, hogy drágább lesz, de nem magyarázom el, miért.', 500, 'Jó, hogy előre szólsz, de a magyarázat építi a bizalmat.']],
      m: '„Amint kiderül, hogy több a munka, megállok, és felhívom az ügyfelet. Küldök egy fotót a hibáról, egyszerűen elmagyarázom, mi a gond, és két lehetőséget mondok, árral együtt. Csak a jóváhagyása után folytatom, és az új árat írásban is elküldöm.”' },
    m4: { q: 'Mit csinál, ha olyan feladatot kap, amit még sosem csinált?', c: 'tanulási képesség, biztonság', why: 'Azt nézi, hogy **kérdezel-e**, **utánanézel-e**, és **nem kockáztatsz-e** feleslegesen.',
      kw: [{ l: 'kérdezel', k: ['kerdez', 'megkerdez', 'mester', 'kollega', 'muvezeto', 'tapasztalt'] },
        { l: 'utánanézel', k: ['utananez', 'leiras', 'utmutato', 'rajz', 'gepkonyv', 'dokumentacio', 'szerelesi', 'video'] },
        { l: 'óvatosság', k: ['biztonsag', 'ovatos', 'nem kockaztat', 'ellenoriz', 'lepesenkent', 'lassan'] }],
      o: [['Elolvasom a leírást vagy a rajzot, megkérdezem a tapasztaltabb kollégát, és ha lehet, először felügyelet mellett csinálom. Lépésenként ellenőrzöm magam.', 1000, 'Felkészülés, segítségkérés, biztonság – így tanul egy jó szakember.'],
        ['Megcsinálom, ahogy gondolom, majd kiderül.', 100, 'Ismeretlen feladatnál a próbálgatás drága vagy veszélyes lehet.'],
        ['Visszaadom, mert nem az én dolgom.', 300, 'Néha jogos (ha nincs hozzá képesítésed), de általában a tanulás az elvárás.']],
      m: '„Megnézném a szerelési útmutatót és a rajzot, és megkérdezném a mestert, mire figyeljek. Az első darabot mellette csinálnám, és minden lépés után ellenőrizném. Ha olyan feladat, amihez külön képesítés kell, azt jelezném.”' },
    m5: { q: 'Hogyan viszonyul a pontossághoz és a határidőkhöz?', c: 'megbízhatóság', why: 'A megbízhatóságod érdekli – és az, hogy **szólsz-e időben**, ha mégis csúszna valami.',
      kw: [{ l: 'pontosság', k: ['pontos', 'idoben', 'hatarido', 'kesik', 'keses', 'reggel'] },
        { l: 'időben jelzed, ha csúszik', k: ['jelzem', 'szolok', 'elore', 'ha csuszik', 'keses eseten', 'telefonal', 'ertesit'] },
        { l: 'példa', k: ['peldaul', 'amikor', 'egyszer', 'gyakorlat', 'nyaron'] }],
      o: [['Fontos nekem: a gyakorlaton egyszer sem késtem. Ha mégis csúszna valami – például hiányzik egy alkatrész –, azonnal szólok, hogy át lehessen tervezni.', 1000, 'Állítás + bizonyíték + mit teszel, ha gond van.'],
        ['Általában pontos vagyok, néha kések pár percet.', 300, 'Őszinte, de mondd el azt is, mit teszel ellene.'],
        ['A határidő csak ajánlás, a lényeg, hogy jó legyen.', 100, 'A munkahelyen a határidőre mások is építenek.']],
      m: '„A tanműhelyben két év alatt egyszer sem késtem, mert mindig egy busszal korábban indulok. Ha egy munka csúszik – például késik az anyag –, rögtön szólok a művezetőnek, és megmondom, mikorra tudom vállalni.”' },

    /* ---- gyakornok ---- */
    g1: { q: 'Miért éppen ezt a gyakornoki helyet választotta?', c: 'motiváció', why: 'Kíváncsi, **mit szeretnél tanulni**, és **mit adnál cserébe** – a gyakornokság is kétirányú.',
      kw: [{ l: 'cég vagy terület', k: ['ceg', 'terulet', 'szakm', 'termek', 'projekt', 'olvastam', 'hallottam'] },
        { l: 'tanulási cél', k: ['tanul', 'tapasztalat', 'megismer', 'gyakorlat', 'fejlod', 'kiprobal'] },
        { l: 'mit adsz', k: ['segit', 'hozzajarul', 'tudok', 'erossegem', 'kepes', 'lelkes', 'hasznos'] }],
      o: [['A szakdolgozatomat is ebből a témából írom, és olvastam a cég fenntarthatósági projektjeiről. Szeretném a gyakorlatban látni, hogyan működik, és a táblázatkezelési tudásommal hasznos tudnék lenni.', 1000, 'Kapcsolódás a tanulmányokhoz, tájékozottság és felajánlott tudás.'],
        ['Kötelező gyakorlat kell az iskolához.', 300, 'Igaz lehet, de így bárhová mehettél volna. Mondd el, miért pont ide!'],
        ['Jól néz ki az önéletrajzban.', 100, 'Ezzel azt üzened, hogy csak a papír érdekel.']],
      m: '„A tanulmányaim alatt a logisztika érdekelt a legjobban, és olvastam, hogy önök most vezetnek be egy új raktárirányítási rendszert. Szeretném látni, hogyan működik ez a valóságban. Cserébe pontos vagyok, és jól kezelem a táblázatokat – az adatrendezésben szívesen segítenék.”' },
    g2: { q: 'Meséljen egy csoportmunkáról az iskolából vagy az egyetemről!', c: 'csapatmunka', star: true, why: 'A **szerepedre** és az **együttműködésedre** kíváncsi – és arra, hogy mit tettél, ha gond volt.',
      kw: [{ l: 'helyzet', k: ['amikor', 'projekt', 'csoport', 'egyszer', 'feladat', 'verseny', 'kiselőadas', 'eloadas'] },
        { l: 'a te szereped', k: ['feladatom', 'szerepem', 'en ', 'felelos', 'en voltam', 'vallaltam'] },
        { l: 'együttműködés', k: ['egyutt', 'csapat', 'megbesz', 'egyeztet', 'segitett', 'felosztottuk', 'mindenki'] },
        { l: 'eredmény', k: ['vegul', 'eredmeny', 'sikerult', 'lett', 'jegy', 'helyezes', 'idoben'] }],
      o: [['Négyen készítettünk egy kiselőadást. Én osztottam fel a részeket és tartottam a határidőket egy közös táblázatban. Amikor az egyik társunk lebetegedett, átvettem a részét. Ötöst kaptunk.', 1000, 'Konkrét szerep, együttműködés, gondkezelés és eredmény.'],
        ['Én csináltam az egészet, a többiek nem csináltak semmit.', 300, 'Lehet, hogy igaz, de panaszkodásnak hangzik. Mondd el, mit tettél, hogy a többiek is dolgozzanak!'],
        ['Nem szeretem a csoportmunkát, egyedül jobb vagyok.', 100, 'Szinte minden munkahelyen csapatban kell dolgozni.']],
      m: '„Az egyetemen egy piackutatási projektben öten voltunk (helyzet). Én vállaltam az adatelemzést és a határidők követését (feladat). Heti negyedórás megbeszéléseket javasoltam, ahol mindenki elmondta, hol tart (cselekvés). Időben leadtuk, és a csoportunk kapta a legjobb értékelést (eredmény).”' },
    g3: { q: 'Hogyan osztja be az idejét, ha a gyakornokság mellett vizsgái is lesznek?', c: 'időgazdálkodás', why: 'Azt nézi, **tervezel-e előre**, és **időben szólsz-e**, ha ütközés lesz.',
      kw: [{ l: 'tervezés', k: ['terv', 'naptar', 'beoszt', 'hetente', 'lista', 'prioritas', 'eisenhower', 'pomodoro', 'elore'] },
        { l: 'egyeztetés', k: ['jelez', 'szolok', 'egyeztet', 'megbeszel', 'vezeto', 'mentor'] },
        { l: 'egyensúly', k: ['pihen', 'alvas', 'egyensuly', 'sport', 'szunet'] }],
      o: [['A félév elején beírom a naptárba a vizsgaidőszakot, és a mentorommal előre megbeszélem, mikor kérnék szabadnapot. Hetente tervezek, és a pihenést is beütemezem.', 1000, 'Előre tervez, egyeztet, és figyel a terhelhetőségére is.'],
        ['Majd meglátom, valahogy megoldom.', 300, 'A „valahogy” vizsgaidőszakban általában éjszakázást jelent.'],
        ['A vizsgák idejére egyszerűen nem jövök be.', 100, 'Szólás nélkül eltűnni a legrosszabb – a szabadnapot előre egyeztetni kell.']],
      m: '„Amint megvan a vizsgarend, jelzem a mentoromnak, melyik napokon nem tudok bejönni, és felajánlom, hogy előtte vagy utána bepótolom. Hétfőn mindig megtervezem a hetem, és a tanulást is blokkokban írom be a naptáramba.”' },
    g4: { q: 'Mit tesz, ha nem érti pontosan a kapott feladatot?', c: 'kommunikáció, önállóság', why: 'Kíváncsi, **mersz-e kérdezni**, és hogy **pontosítod-e**, mit várnak – mielőtt órákat dolgozol rossz irányba.',
      kw: [{ l: 'rákérdezel', k: ['kerdez', 'rakerdez', 'tisztaz', 'megkerdez'] },
        { l: 'összefoglalod, jegyzetelsz', k: ['osszefoglal', 'visszamond', 'jol ertem', 'jegyzet', 'leir', 'pelda'] },
        { l: 'előbb próbálkozol', k: ['utananez', 'probal', 'eloszor', 'atnez', 'korabbi'] }],
      o: [['Rögtön rákérdezek, és a végén visszamondom: „Jól értem, hogy péntekig egy kétoldalas összefoglalót vártok, ezekből az adatokból?” A választ le is jegyzem.', 1000, 'Kérdezel, pontosítasz és jegyzetelsz – sok félreértést előzöl meg.'],
        ['Nem kérdezek, nehogy butának tűnjek – kitalálom.', 100, 'A kérdezés nem butaság. A rossz irányba végzett munka sokkal rosszabb benyomást kelt.'],
        ['Megkérdezem egy másik gyakornokot.', 500, 'Jó első lépés lehet, de a feladatot adótól kapod a pontos választ.']],
      m: '„Először átnézem, amit kaptam, és felírom, mi nem világos. Aztán megkérdezem a feladat adóját, és a végén összefoglalom egy mondatban, hogy jól értem-e: mit, milyen formában és mikorra kér.”' },
    g5: { q: 'Hol látja magát öt év múlva?', c: 'célok, elköteleződés', why: 'Nem jóslatot vár, hanem azt, hogy **van-e irányod**, és ez **kapcsolódik-e** a céghez vagy a szakmához.',
      kw: [{ l: 'irány, cél', k: ['szeretnek', 'cel', 'szakm', 'terulet', 'szakerto', 'iranyit', 'vezet'] },
        { l: 'fejlődés', k: ['tanul', 'fejlod', 'tapasztalat', 'kepzes', 'nyelv', 'vizsga', 'diploma'] },
        { l: 'kapcsolódás', k: ['itt', 'ceg', 'ilyen', 'terulet', 'csapat', 'onoknel'] }],
      o: [['Szeretnék ezen a területen önálló szakemberré válni, aki már kisebb projekteket is visz. Ehhez a gyakornokság után itt szeretnék tovább tanulni, ha lehetőség lesz rá.', 1000, 'Van irány, fejlődési terv, és kapcsolódik a céghez.'],
        ['Az ön székében.', 300, 'Viccesnek tűnhet, de sokan rosszul fogadják – és nem mond semmit a valódi terveidről.'],
        ['Fogalmam sincs, majd meglátjuk.', 100, 'Nem kell pontos terv, de egy irány mutatja, hogy gondolkodtál a jövődön.']],
      m: '„Szeretnék a logisztikában elmélyülni, és öt év múlva már egy kisebb csapat munkáját is szervezni. Ehhez letenném a szakmai angol nyelvvizsgát, és szívesen maradnék egy olyan cégnél, ahol van előrelépési lehetőség – akár itt.”' }
  };

  var POS = [
    { id: 'elado', icon: '🛒', title: 'Bolti eladó', qs: ['bemutatkozas', 'miertmi', 'e1', 'e2', 'e3', 'e4', 'e5', 'erosseg', 'hiba', 'kerdes'] },
    { id: 'iroda', icon: '🗂️', title: 'Irodai asszisztens', qs: ['bemutatkozas', 'miertmi', 'i1', 'i2', 'i3', 'i4', 'i5', 'erosseg', 'hiba', 'kerdes'] },
    { id: 'it', icon: '💻', title: 'Informatikus (pályakezdő)', qs: ['bemutatkozas', 'miertmi', 't1', 't2', 't3', 't4', 't5', 'erosseg', 'hiba', 'kerdes'] },
    { id: 'szakma', icon: '🔧', title: 'Szakmunkás (pl. villanyszerelő, asztalos)', qs: ['bemutatkozas', 'miertmi', 'm1', 'm2', 'm3', 'm4', 'm5', 'erosseg', 'hiba', 'kerdes'] },
    { id: 'gyak', icon: '🎓', title: 'Gyakornok', qs: ['bemutatkozas', 'g1', 'g2', 'g3', 'g4', 'g5', 'erosseg', 'hiba', 'miertmi', 'kerdes'] }
  ];
  S.karrierInterview = { questions: Q, positions: POS };

  /* STAR-elemek felismerése (ékezet nélküli szövegben) */
  var STAR = [
    ['S', 'Helyzet', ['amikor', 'egyszer', 'alkalommal', 'tavaly', 'nyaron', 'elozo munkahely', 'iskolaban', 'egyetemen', 'projekt', 'helyzet', 'gyakorlaton', 'versenyen', 'egy napon']],
    ['T', 'Feladat', ['feladatom', 'feladat', 'az volt a cel', 'celunk', 'kellett', 'felelos', 'az en dolgom', 'megbiztak', 'vallaltam', 'szerepem']],
    ['A', 'Cselekvés', ['megoldottam', 'szoltam', 'elkeszitettem', 'megbeszeltem', 'javitottam', 'atneztem', 'osszeallitottam', 'kertem', 'felhivtam', 'csinaltam', 'dontottem', 'javasoltam']],
    ['R', 'Eredmény', ['eredmeny', 'vegul', 'sikerult', 'azota', 'lett', 'megoldodott', 'elegedett', 'dicser', 'tanultam', 'tanulsag', 'idoben', 'kaptunk', 'kaptam', '%']]
  ];
  var RED = ['utalom', 'hulye', 'idiota', 'nem tudom', 'mindegy', 'nincs gyengesegem', 'csak a penz', 'a penz miatt', 'lusta vagyok', 'nem erdekel', 'szar', 'kurva', 'bassz', 'a fonokom egy'];

  function rateText(qq, raw) {
    var t = ' ' + S.norm(raw).replace(/\s+/g, ' ') + ' ';
    var words = raw.trim() ? raw.trim().split(/\s+/).length : 0;
    var hit = qq.kw.map(function (g) { return has(t, g.k); });
    var kw = hit.filter(Boolean).length / qq.kw.length;
    var len = words < 8 ? 0.1 : words < 20 ? 0.5 : words <= 180 ? 1 : words <= 260 ? 0.7 : 0.4;
    var star = null, starScore = 0;
    if (qq.star) {
      star = STAR.map(function (s) {
        var ok = has(t, s[2]);
        if (!ok && s[0] === 'A') ok = /\w{2,}(tam|tem)\b/.test(t); /* egyes szám első személyű múlt idő: „megcsináltam”, „beszéltem” */
        if (!ok && s[0] === 'R') ok = /\d/.test(t);
        return ok;
      });
      starScore = star.filter(Boolean).length / 4;
    }
    var flags = RED.filter(function (r) { return t.indexOf(r) >= 0; });
    var sc = qq.star ? 0.5 * kw + 0.3 * starScore + 0.2 * len : 0.75 * kw + 0.25 * len;
    sc = Math.max(0, sc - 0.2 * flags.length);
    if (words < 4) sc = Math.min(sc, 0.1);
    return { score: Math.round(sc * 20) * 50, hit: hit, star: star, words: words, flags: flags, len: len };
  }
  S.karrierRate = rateText;

  S.addWidget('kar-interju', function (el, o) {
    o = o || {};
    var best = S.store.get('karrier.interju', {});
    var st = { pos: o.pos || null, mode: S.store.get('karrier.interju.mod', 'szoveg'), i: 0, res: [], order: [] };

    function setup() {
      el.innerHTML = head('🎤 Interjú-szimulátor', 'Válassz pozíciót és módot. **10 tipikus kérdést** kapsz sorban; mindegyikre legfeljebb **1000 pont** jár. Szöveges módban a válaszod **kulcsszavak** és (helyzetes kérdésnél) a **STAR-szerkezet** alapján értékeljük – ez gépi becslés, nem ítélet. Minden kérdés után mintaválaszt is látsz.') +
        '<div class="kar-lbl">1. Pozíció</div><div class="kar-pos">' + POS.map(function (p) {
          return '<button type="button" class="kar-posbtn' + (st.pos === p.id ? ' on' : '') + '" data-p="' + p.id + '"><span class="kar-pi">' + p.icon + '</span><span>' + esc(p.title) + '</span>' +
            (best[p.id] != null ? '<small>Legjobb: ' + pts(best[p.id]) + ' pont</small>' : '') + '</button>';
        }).join('') + '</div>' +
        '<div class="kar-lbl">2. Válaszadás módja</div><div class="seg" id="ki-mode"><button type="button" data-m="szoveg"' + (st.mode === 'szoveg' ? ' class="on"' : '') + '>✍️ Saját szöveg</button><button type="button" data-m="valaszt"' + (st.mode === 'valaszt' ? ' class="on"' : '') + '>☑️ Választás 3 lehetőségből</button></div>' +
        '<p class="kar-row"><button type="button" class="btn primary" id="ki-go"' + (st.pos ? '' : ' disabled') + '>▶ Interjú indítása</button></p>';
      el.querySelectorAll('.kar-posbtn').forEach(function (b) { b.addEventListener('click', function () { st.pos = b.dataset.p; setup(); }); });
      el.querySelectorAll('#ki-mode button').forEach(function (b) { b.addEventListener('click', function () { st.mode = b.dataset.m; S.store.set('karrier.interju.mod', st.mode); setup(); }); });
      el.querySelector('#ki-go').addEventListener('click', function () {
        var p = POS.filter(function (x) { return x.id === st.pos; })[0]; if (!p) return;
        st.order = p.qs.slice(); st.i = 0; st.res = []; ask();
      });
    }
    function bar() {
      var n = st.order.length, sum = st.res.reduce(function (a, r) { return a + r.p; }, 0);
      return '<div class="kar-prog"><span>' + (st.i + 1) + '. kérdés / ' + n + '</span><span class="kar-score">' + pts(sum) + ' pont</span></div><div class="kar-pbar"><i style="width:' + (st.i / n * 100) + '%"></i></div>';
    }
    function ask() {
      var qq = Q[st.order[st.i]];
      var p = POS.filter(function (x) { return x.id === st.pos; })[0];
      el.innerHTML = head('🎤 Interjú: ' + p.icon + ' ' + p.title) + bar() +
        '<div class="kar-bubble"><span class="kar-who">👔 Kérdező</span><p>' + esc(qq.q) + '</p></div>' +
        (uni() ? '<p class="kar-small">Mért kompetencia: <b>' + esc(qq.c) + '</b>' + (qq.star ? ' · viselkedéses kérdés (múltbeli példát vár)' : '') + '</p>' : (qq.star ? '<p class="kar-small">⭐ Ez <b>helyzetes</b> kérdés: mesélj egy valódi esetet a STAR-szerkezettel!</p>' : '')) +
        '<details class="kar-hint"><summary>💡 Mit akar megtudni a kérdező?</summary><p>' + S.inline(qq.why) + '</p>' +
        (qq.star ? '<p><b>STAR:</b> <b>S</b> – helyzet (mikor, hol?), <b>T</b> – feladat (mi volt a dolgod?), <b>A</b> – cselekvés (mit tettél TE?), <b>R</b> – eredmény (mi lett, mit tanultál?)</p>' : '') +
        '<p>Szempontok: ' + qq.kw.map(function (g) { return '<span class="kar-tag">' + esc(g.l) + '</span>'; }).join(' ') + '</p></details>' +
        (st.mode === 'szoveg'
          ? '<label class="kar-lbl" for="ki-txt">A te válaszod</label><textarea id="ki-txt" class="kar-ta" rows="6" placeholder="Írd le úgy, ahogy elmondanád… (kb. 3–8 mondat)"></textarea>' +
            '<div class="kar-small" id="ki-wc">0 szó</div><p class="kar-row"><button type="button" class="btn primary" id="ki-ok">Értékeld</button><button type="button" class="btn" id="ki-skip">Kihagyom (0 pont)</button></p>'
          : '<div class="kar-opts">' + shuffle(qq.o.map(function (x, k) { return k; })).map(function (k) {
            return '<button type="button" class="kar-opt" data-k="' + k + '">' + esc(qq.o[k][0]) + '</button>'; }).join('') + '</div>') +
        '<div id="ki-fb" aria-live="polite"></div>';
      if (st.mode === 'szoveg') {
        var ta = el.querySelector('#ki-txt');
        ta.addEventListener('input', function () { var w = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; el.querySelector('#ki-wc').textContent = w + ' szó'; });
        el.querySelector('#ki-ok').addEventListener('click', function () {
          if (!ta.value.trim()) { ta.focus(); el.querySelector('#ki-wc').textContent = 'Írj legalább néhány mondatot – vagy válaszd a „Kihagyom” gombot.'; return; }
          feedbackText(qq, ta.value);
        });
        el.querySelector('#ki-skip').addEventListener('click', function () { done(qq, 0, '<p>Kihagytad – nézd meg a mintaválaszt, és legközelebb próbáld meg!</p>'); });
      } else {
        el.querySelectorAll('.kar-opt').forEach(function (b) {
          b.addEventListener('click', function () {
            var k = +b.dataset.k, x = qq.o[k];
            el.querySelectorAll('.kar-opt').forEach(function (bb) {
              bb.disabled = true; var kk = +bb.dataset.k, s = qq.o[kk][1];
              bb.classList.add(s >= 1000 ? 'kar-good' : s >= 500 ? 'kar-mid' : 'kar-bad');
              if (kk === k) bb.classList.add('kar-picked');
            });
            done(qq, x[1], '<p class="kar-verdict ' + (x[1] >= 1000 ? 'kar-v-ok' : x[1] >= 500 ? 'kar-v-mid' : 'kar-v-bad') + '">' + (x[1] >= 1000 ? '✅ ' : x[1] >= 500 ? '🟡 ' : '❌ ') + '+' + pts(x[1]) + ' pont</p><p>' + S.inline(x[2]) + '</p>');
          });
        });
      }
    }
    function feedbackText(qq, raw) {
      var r = rateText(qq, raw);
      el.querySelector('#ki-txt').disabled = true; el.querySelector('#ki-ok').remove(); el.querySelector('#ki-skip').remove();
      var h = '<p class="kar-verdict ' + (r.score >= 700 ? 'kar-v-ok' : r.score >= 400 ? 'kar-v-mid' : 'kar-v-bad') + '">' + (r.score >= 700 ? '✅ Erős válasz' : r.score >= 400 ? '🟡 Jó irány, de hiányos' : '❌ Ezen még dolgozz') + ' · +' + pts(r.score) + ' pont</p>' +
        '<div class="kar-lbl">Tartalmi szempontok</div><ul class="kar-check">' + qq.kw.map(function (g, i) { return '<li class="' + (r.hit[i] ? 'ok' : 'no') + '">' + (r.hit[i] ? '✔ ' : '✗ ') + esc(g.l) + '</li>'; }).join('') + '</ul>';
      if (r.star) h += '<div class="kar-lbl">STAR-szerkezet</div><div class="kar-star">' + STAR.map(function (s, i) { return '<span class="' + (r.star[i] ? 'ok' : 'no') + '" title="' + esc(s[1]) + '"><b>' + s[0] + '</b> ' + esc(s[1]) + '</span>'; }).join('') + '</div>';
      var tips = [];
      if (r.words < 20) tips.push('Nagyon rövid (' + r.words + ' szó). Egy interjúválasz általában 3–8 mondat.');
      if (r.words > 220) tips.push('Elég hosszú (' + r.words + ' szó). Szóban ez 1,5 percnél is több lehet – próbáld tömöríteni.');
      if (r.star && !r.star[0]) tips.push('Kezdj konkrét helyzettel: „Tavaly nyáron, amikor…”');
      if (r.star && !r.star[2]) tips.push('Mondd el, mit tettél **te** – egyes szám első személyben („szóltam”, „megoldottam”).');
      if (r.star && !r.star[3]) tips.push('Zárd eredménnyel vagy tanulsággal – ha lehet, számmal („negyedóra alatt”, „30 diák”).');
      if (r.flags.length) tips.push('Kerüld ezeket: „' + r.flags.join('”, „') + '” – negatív vagy bizonytalan benyomást keltenek.');
      if (!tips.length) tips.push('Szép! Szóban is próbáld el hangosan, kb. 1 perc alatt.');
      h += '<div class="kar-lbl">Tippek</div><ul class="kar-tips">' + tips.map(function (x) { return '<li>' + S.inline(x) + '</li>'; }).join('') + '</ul>' +
        '<p class="kar-small">A gépi értékelés csak kulcsszavakat és szerkezetet néz; egy valódi kérdező a hangnemet és a hitelességet is figyeli.</p>';
      done(qq, r.score, h);
    }
    function done(qq, p, fbHtml) {
      st.res.push({ id: st.order[st.i], p: p });
      var last = st.i === st.order.length - 1;
      el.querySelector('#ki-fb').innerHTML = '<div class="kar-fb">' + fbHtml + '<details class="kar-sample" open><summary>📝 Mintaválasz</summary><p>' + esc(qq.m) + '</p></details>' +
        '<p class="kar-row"><button type="button" class="btn primary" id="ki-next">' + (last ? 'Összefoglaló →' : 'Következő kérdés →') + '</button></p></div>';
      el.querySelector('#ki-next').addEventListener('click', function () { if (last) summary(); else { st.i++; ask(); el.scrollIntoView({ block: 'nearest' }); } });
    }
    function summary() {
      var sum = st.res.reduce(function (a, r) { return a + r.p; }, 0), max = st.res.length * 1000, pct = Math.round(sum / max * 100);
      var p = POS.filter(function (x) { return x.id === st.pos; })[0];
      var b = S.store.get('karrier.interju', {}); var rec = b[st.pos] == null || sum > b[st.pos];
      if (rec) { b[st.pos] = sum; S.store.set('karrier.interju', b); best = b; }
      var strong = st.res.filter(function (r) { return r.p >= 700; }), weak = st.res.filter(function (r) { return r.p < 500; });
      var msg = pct >= 80 ? 'Kiválóan felkészültél – így könnyen behívnak a második körbe!' : pct >= 55 ? 'Jó alap. Gyakorold még a gyengébb kérdéseket hangosan!' : 'Érdemes még gyakorolni: nézd át a mintaválaszokat, és próbáld újra.';
      el.innerHTML = head('📋 Az interjú összefoglalója – ' + p.icon + ' ' + p.title) +
        '<div class="kar-total"><b>' + pts(sum) + '</b> / ' + pts(max) + ' pont<span>' + (rec ? '🏆 Új saját rekord!' : 'Legjobb eredményed: ' + pts(best[st.pos]) + ' pont') + '</span></div><p>' + esc(msg) + '</p>' +
        '<ol class="kar-sum">' + st.res.map(function (r) {
          return '<li><span>' + esc(Q[r.id].q) + '</span><span class="kar-mini"><i style="width:' + (r.p / 10) + '%" class="' + (r.p >= 700 ? 'ok' : r.p >= 400 ? 'mid' : 'bad') + '"></i></span><b>' + pts(r.p) + '</b></li>'; }).join('') + '</ol>' +
        (strong.length ? '<p><b>💪 Erősségeid:</b> ' + strong.map(function (r) { return esc(Q[r.id].c); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ') + '</p>' : '') +
        (weak.length ? '<p><b>🎯 Gyakorold még:</b> ' + weak.map(function (r) { return esc(Q[r.id].c); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ') + '</p>' : '') +
        '<div class="note tip"><b class="t">Három szabály minden interjúra</b><ol><li><b>Konkrétan:</b> példák és számok az általános jelzők („precíz, csapatjátékos”) helyett.</li><li><b>STAR</b> a helyzetes kérdésekre: helyzet → feladat → amit TE tettél → eredmény.</li><li><b>Kérdezz te is</b> a végén – és küldj rövid köszönő e-mailt utána.</li></ol></div>' +
        (uni() ? '<p class="kar-small">Egyetemi kiegészítés: a strukturált (azonos kérdéssorú, előre rögzített értékelési szempontú) interjú a kutatások szerint jobban előrejelzi a munkahelyi teljesítményt, mint a kötetlen beszélgetés – ezért kérdeznek sok helyen ilyen „sablonosan”.</p>' : '') +
        '<p>Az önéletrajzról és a motivációs levélről: <a href="#/lecke/felnott-elet/allaskereses">Álláskeresés</a> lecke.</p>' +
        '<p class="kar-row"><button type="button" class="btn primary" id="ki-again">↻ Újra ezzel a pozícióval</button><button type="button" class="btn" id="ki-other">Másik pozíció / mód</button></p>';
      el.querySelector('#ki-again').addEventListener('click', function () { st.i = 0; st.res = []; ask(); });
      el.querySelector('#ki-other').addEventListener('click', setup);
    }
    setup();
  });

  /* =====================================================================
   * 2) HELYZETGYAKORLATOK – elágazó történetek
   * { id, cat, icon, title, text, ch: [ { t, s: pont, out: következmény, why: magyarázat, u?: egyetemi kiegészítés, next?: { text, ch } } ] }
   * ===================================================================== */
  var CATS = [['kollega', '🤝 Kollégák, konfliktus'], ['fonok', '👔 Főnök, visszajelzés'], ['ugyfel', '🧾 Ügyfelek, panasz'], ['ber', '💰 Bér és ajánlat'], ['csapat', '👥 Csapatmunka'], ['vezetes', '🧭 Vezetés'], ['ido', '⏱️ Idő és határidők'], ['kommunikacio', '💬 Kommunikáció']];
  var SC = [
    { id: 'otlet', cat: 'kollega', icon: '💡', title: 'Az „ellopott” ötlet', text: 'A csapatmegbeszélésen Márk úgy mutatja be az ötletedet, mintha az övé lenne. A főnök megdicséri. Mit teszel?',
      ch: [{ t: 'Ott helyben, mindenki előtt rászólsz: „Ez az én ötletem volt, te csak lenyúltad!”', s: 100, out: 'Kínos csend. A főnök azt látja, hogy vitatkoztok, és Márk megsértődik. Az ötlet érdeme elsikkad.', why: 'A nyilvános vádaskodás **védekezést** vált ki. Lehet, hogy igazad van, de rossz a módszer: a többiek a jelenetre emlékeznek, nem a tartalomra.' },
        { t: 'Megvárod a megbeszélés végét, és négyszemközt, nyugodtan beszélsz vele: „Rosszul esett, hogy a közös ötletem a te nevedben hangzott el.”', s: 1000, out: 'Márk meglepődik, aztán azt mondja: „De hát közösen beszéltük át a kávézóban, szerintem közös volt!” Mit válaszolsz?', why: 'Az **én-üzenet** (mit éreztél, mi történt) nem vádol, ezért a másik is tud reagálni. Négyszemközt mindkettőtöknek könnyebb.',
          next: { text: 'Márk szerint az ötlet közös volt. Mit mondasz?', ch: [
            { t: 'Elismered, hogy együtt fejlesztettétek tovább, és megállapodtok: legközelebb ketten mutatjátok be. Erről küldesz neki egy rövid, barátságos összefoglalót.', s: 1000, out: 'Márk egyetért. A következő megbeszélésen közösen mutatjátok be a folytatást – a főnök mindkettőtöket megdicséri.', why: 'Az **érdeketek** közös (elismerés, jó munka), csak a **pozíciótok** (kié az ötlet) ütközött. A megállapodás a jövőre vonatkozik – ez a konfliktus legjobb kimenete.' },
            { t: 'Megfenyegeted, hogy szólsz a főnöknek, ha még egyszer előfordul.', s: 300, out: 'Márk feszült lesz, és ezután kevesebbet oszt meg veled.', why: 'A fenyegetés rövid távon „győzelem”, hosszú távon rombolja az együttműködést.' },
            { t: 'Inkább ráhagyod, és nem beszélsz róla többet.', s: 300, out: 'A következő hetekben többször is bosszant a dolog, de nem szólsz.', why: 'A kimondatlan sérelem gyűlik. Az elkerülés kis ügyekben rendben van, de ha visszatérő, beszélj róla.' }] } },
        { t: 'Nem szólsz semmit, de a következő hetekben kerülöd Márkot, és nem osztasz meg vele semmit.', s: 300, out: 'Márk nem érti, mi a baj. A csapat légköre romlik, és a közös munka is lassul.', why: 'A **sértődött visszahúzódás** (passzív agresszió) a konfliktust nem oldja meg, csak elnyújtja.' }] },
    { id: 'hangos', cat: 'kollega', icon: '📞', title: 'A hangos kolléga', text: 'A nyitott irodában Zsófi naponta többször hangosan telefonál, és nem tudsz koncentrálni. Mit teszel?',
      ch: [{ t: 'A csoportchatbe írsz egy célzást: „Van, aki szerint ez egy telefonközpont…”', s: 100, out: 'Zsófi magára veszi, megsértődik, és a többiek is kínosan érzik magukat.', why: 'A **nyilvános célozgatás** megszégyenít, és nem mondja meg, mit kérsz pontosan.' },
        { t: 'Odamész hozzá, és barátságosan elmondod, hogy a telefonok miatt nehezen tudsz figyelni. Megkérdezed, használhatná-e a kis tárgyalót a hosszabb hívásokhoz.', s: 1000, out: 'Zsófi nem is vette észre, hogy zavar. Megköszöni, hogy szóltál, és a hosszabb hívásokhoz átmegy a tárgyalóba.', why: 'Konkrét viselkedés + hatás + javasolt megoldás. A legtöbb ember nem rosszindulatú – egyszerűen nem tudja, hogy zavar.' },
        { t: 'Felveszed a fülhallgatót, és hónapokig tűrsz szó nélkül.', s: 500, out: 'Többé-kevésbé működik, de esténként fáradt és ingerült vagy.', why: 'Rövid távon jó megoldás, hosszú távon a kimondatlan feszültség gyűlik. Egy kedves kérés többnyire gyorsabban segít.' }] },
    { id: 'potyautas', cat: 'kollega', icon: '🧩', title: 'Aki nem csinálja meg a részét', text: 'Holnap határidő, és a társad még el sem kezdte a közös anyag rá eső részét. Mit teszel?',
      ch: [{ t: 'Szó nélkül megcsinálod helyette egész éjjel.', s: 300, out: 'Kész lesz, de kimerült vagy, és a társad legközelebb is erre számít.', why: 'Megmented a határidőt, de a problémát nem oldod meg – és nem derül ki, ki mit csinált.' },
        { t: 'Felhívod, megkérdezed, mi a helyzet, és együtt eldöntitek, mi fér bele. Ha nem megy, közösen, időben szóltok a vezetőnek.', s: 1000, out: 'Kiderül, hogy a társad nem értette pontosan a feladatot. Kettéosztjátok a maradékot, és a vezető egy napot ad a csiszolásra.', why: 'Először **kérdezz**, ne feltételezz rosszat. A határidő-csúszást **időben** jelezni profi viselkedés.' },
        { t: 'Rögtön a főnökhöz mész panaszkodni, anélkül hogy a társaddal beszéltél volna.', s: 300, out: 'A főnök megkérdezi, beszéltél-e vele. A társad megtudja, és elárulva érzi magát.', why: 'A **„feljebb vitel”** helyes lépés lehet, de csak azután, hogy közvetlenül próbáltad megoldani.' }] },
    { id: 'kritika', cat: 'fonok', icon: '📄', title: 'Kritika mindenki előtt', text: 'A főnököd a csapatmegbeszélésen azt mondja: „A jelentésed hiányos volt, ez így nem mehet ki.” Mit teszel?',
      ch: [{ t: 'Visszavágsz: „Ön sem adott meg minden adatot időben!”', s: 100, out: 'A megbeszélés vitába fordul. A főnök védekezni kezd, és a helyzet elmérgesedik.', why: 'Még ha igazad is van, nyilvánosan visszavágni **arcvesztéssel** fenyeget mindkettőtöket.' },
        { t: 'Nyugodtan megköszönöd, megkérdezed, mi hiányzik, és jelzed, hogy utána szívesen átbeszélnéd négyszemközt.', s: 1000, out: 'Négyszemközt kiderül, hogy két táblázat hiányzott – és hogy az adatokat te is csak tegnap kaptad meg. Mit mondasz?', why: 'A visszajelzés **fogadása**: meghallgatás, rákérdezés, nem azonnali védekezés. A részleteket jobb négyszemközt tisztázni.',
          next: { text: 'Kiderült, hogy az adatok késve érkeztek hozzád. Mit mondasz a főnöknek?', ch: [
            { t: 'Tényszerűen elmondod, hogy az adatok tegnap érkeztek, és javaslod: legközelebb két nappal korábban kérnéd őket, és egy ellenőrzőlistát is készítesz a jelentéshez.', s: 1000, out: 'A főnök elfogadja, és megkéri a másik osztályt a korábbi adatküldésre. A következő jelentésed hibátlan.', why: 'Tények + **megoldási javaslat** a jövőre: nem mentegetőzés, hanem közös problémamegoldás.' },
            { t: 'Ígéred, hogy soha többé nem fordul elő, és nem mondod el, hogy késtek az adatok.', s: 300, out: 'A következő hónapban ugyanez történik, mert az ok nem változott.', why: 'Ha nem mondod el a valódi okot, a hiba megismétlődik.' },
            { t: 'Hallgatsz, és megsértődsz.', s: 300, out: 'A főnök nem tudja, mi a gond, és ő is feszültebb veled.', why: 'A sértődés érthető érzés, de a helyzeten nem változtat.' }] } },
        { t: 'Szó nélkül kimész, és este felmondólevelet fogalmazol.', s: 300, out: 'Egy rossz pillanat miatt majdnem elhamarkodott döntést hozol.', why: 'Egy kritika nem a személyed elutasítása. Erős érzelem közben ne dönts nagy dolgokról – aludj rá egyet.' }] },
    { id: 'nincsvissza', cat: 'fonok', icon: '❓', title: 'Soha nincs visszajelzés', text: 'Három hónapja dolgozol az új helyeden, de a vezetőd soha nem mondja meg, jól csinálod-e. Mit teszel?',
      ch: [{ t: 'Vársz, majd biztosan szól, ha baj van.', s: 300, out: 'A próbaidő végén derül ki, hogy pár dolgot másképp vártak volna.', why: 'Sok vezető elfoglalt, és nem ad magától visszajelzést. A hallgatás nem mindig jelenti azt, hogy minden rendben.' },
        { t: 'Kérsz egy rövid beszélgetést, és konkrétan kérdezel: „Mit csináljak többet, mit kevesebbet, és mit tartsak meg?”', s: 1000, out: 'A vezető örül a kérdésnek, két hasznos tanácsot ad, és megállapodtok egy havi rövid egyeztetésben.', why: 'A visszajelzést **kérni is lehet**. A konkrét kérdés könnyebbé teszi a választ.' },
        { t: 'A kollégáktól próbálod kifürkészni, mit mond rólad a főnök.', s: 100, out: 'Pletykák keringenek rólad, és a vezető is hallja, hogy „kérdezősködsz”.', why: 'A közvetett információ torz, és bizalmatlanságot kelt. Kérdezd meg közvetlenül.' }] },
    { id: 'tulsok', cat: 'fonok', icon: '📚', title: 'Még egy sürgős feladat', text: 'A főnököd egy újabb „sürgős” feladatot ad, pedig a heted már teljesen tele van. Mit teszel?',
      ch: [{ t: 'Igent mondasz, és megpróbálsz mindent megcsinálni, akár éjszaka is.', s: 300, out: 'Két határidőt elcsúsztatsz, és a főnök meglepődik, hogy nem szóltál.', why: 'Az automatikus igen kedvesnek tűnik, de a vezetőnek a **valós kapacitásodról** kell tudnia.' },
        { t: 'Megmutatod a feladatlistádat, és megkérdezed: „Ez melyik elé kerüljön? Mit tolhatok későbbre?”', s: 1000, out: 'A főnök átnézi, és az egyik régebbi feladatot átadja egy kollégának. Minden időben elkészül.', why: 'Nem nemet mondasz, hanem **döntést kérsz a prioritásokról** – ez a vezető dolga. Lásd: Eisenhower-mátrix.' },
        { t: 'Röviden közlöd: „Nem érek rá.”', s: 100, out: 'A főnök meglepődik, és együttműködésképtelennek gondol.', why: 'A határhúzás jogos, de magyarázat és alternatíva nélkül elutasításnak hat.' }] },
    { id: 'duhos', cat: 'ugyfel', icon: '😠', title: 'A dühös vásárló', text: 'Egy vásárló kiabálva visszahoz egy hibás kávéfőzőt. A sorban mások is várnak. Mit teszel?',
      ch: [{ t: 'Visszaszólsz, hogy ne kiabáljon veled.', s: 100, out: 'A vásárló még hangosabb lesz, és a többiek is felfigyelnek.', why: 'A dühre adott dühös válasz **eszkalál**. Előbb a másikat kell lecsillapítani.' },
        { t: 'Meghallgatod, elnézést kérsz a kellemetlenségért, megnézed a terméket és a blokkot, és a szabályok szerint cserét ajánlasz.', s: 1000, out: 'Kicsit megnyugszik, de ragaszkodik hozzá, hogy a pénzét kapja vissza – ami ebben az esetben nem jár neki, mert a hiba javítható. Mit teszel?', why: 'Meghallgatás → megértés → megoldás. Az elnézéskérés a kellemetlenségért nem beismerés, hanem empátia.',
          next: { text: 'A vásárló a pénzét követeli, de a szabályok szerint előbb javítás vagy csere jár. Mit teszel?', ch: [
            { t: 'Nyugodtan elmagyarázod a lehetőségeit (csere, javítás), és ha továbbra is ragaszkodik, udvariasan hívod a vezetőt.', s: 1000, out: 'A vezető megerősíti, amit mondtál; a vásárló végül a cserét választja, és megköszöni a türelmed.', why: 'A **szabályokat** kedvesen, de határozottan képviseled; a vezető bevonása itt a helyes lépés.' },
            { t: 'Hogy legyen vége, a szabályt megszegve visszaadod a pénzt.', s: 300, out: 'A vásárló elmegy, de a pénztár este nem egyezik, és a vezetőd számonkér.', why: 'A gyors békéért ne lépd át a jogosultságodat.' },
            { t: '„Ez nem az én problémám” – mondod, és a következő vásárlóhoz fordulsz.', s: 100, out: 'A vásárló panaszt tesz, és rossz értékelést ír a boltról.', why: 'Az ügyfél faképnél hagyása a legrosszabb élmény.' }] } },
        { t: 'Azonnal, szó nélkül hívod a vezetőt.', s: 500, out: 'A vezető megoldja, de megkérdezi, miért nem próbáltad meg te először.', why: 'A vezető bevonása néha szükséges, de az első lépés a meghallgatás.' }] },
    { id: 'ertekeles', cat: 'ugyfel', icon: '⭐', title: 'Egycsillagos értékelés', text: 'Egy ügyfél dühös értékelést ír a cég oldalára a hosszú várakozás miatt. Te kezeled a cég közösségi oldalát. Mit teszel?',
      ch: [{ t: 'Visszaírsz, hogy ő is késett, és amúgy is mindenki elégedett.', s: 100, out: 'A vita nyilvános lesz, és mások is beszállnak – a cég ellen.', why: 'A nyilvános vitát mindenki látja. A válaszod a többi olvasónak szól.' },
        { t: 'Röviden, udvariasan válaszolsz, elnézést kérsz a várakozásért, és felajánlod, hogy üzenetben megbeszélitek a megoldást.', s: 1000, out: 'Az ügyfél üzenetben válaszol, megoldjátok a gondot, és később módosítja az értékelését.', why: 'Nyilvános elismerés + **privát megoldás**. A leendő ügyfelek azt látják, hogy a cég törődik a panaszokkal.' },
        { t: 'Nem válaszolsz, hátha elfelejtődik.', s: 300, out: 'Az értékelés ott marad válasz nélkül, és mások is hasonlót írnak.', why: 'A válasz nélküli panasz azt üzeni, hogy a cég nem figyel.' }] },
    { id: 'sajathiba', cat: 'ugyfel', icon: '📅', title: 'A te hibád volt', text: 'Rossz napra írtad be egy ügyfél időpontját, és hiába jött be. Mérges. Mit teszel?',
      ch: [{ t: 'A rendszerre fogod: „Biztos a program hibázott.”', s: 100, out: 'Az ügyfél nem hiszi el, és a kollégád is meglepődik – ő tudja, hogy te rögzítetted.', why: 'A hiba elkenése rombolja a bizalmat – és ha kiderül, még rosszabb.' },
        { t: 'Elismered a hibát, elnézést kérsz, azonnal új időpontot ajánlasz (ha lehet, kedvezményt is), és utána megnézed, hogyan előzhető meg.', s: 1000, out: 'Az ügyfél megenyhül, elfogadja az új időpontot. Bevezeted, hogy rögzítés után visszaolvasod az időpontot.', why: 'A **felelősségvállalás + jóvátétel + megelőzés** a hibakezelés három lépése. A korrekt hibakezelés növelheti is a bizalmat.' },
        { t: 'Elnézést kérsz, de mást nem ajánlasz.', s: 500, out: 'Az ügyfél elmegy, de bizonytalan, visszajön-e.', why: 'Az elnézéskérés jó, de konkrét jóvátétel nélkül félmegoldás.' }] },
    { id: 'emeles', cat: 'ber', icon: '📈', title: 'Fizetésemelést kérnél', text: 'Egy éve dolgozol a cégnél, és fél éve két új feladatot is rád bíztak. Úgy érzed, többet érdemelnél. Mit teszel?',
      ch: [{ t: 'A folyosón odaszólsz a főnöknek: „Kéne már egy kis emelés.”', s: 100, out: 'A főnök annyit mond, „majd meglátjuk”, és elfelejti.', why: 'Rossz időpont, nincs érv, nincs konkrét kérés – ezt könnyű elengedni a fül mellett.' },
        { t: 'Időpontot kérsz, előkészíted az eredményeid listáját és a piaci bérsávot, és egy konkrét összeget kérsz.', s: 1000, out: 'A főnök meghallgat, elismeri az eredményeidet, de azt mondja: „Most nincs rá keret.” Mit teszel?', why: '**Felkészülés:** eredmények (számokkal), piaci adat, konkrét kérés. Így tárgyalási helyzet lesz belőle, nem panasz.',
          u: 'Tárgyalási szempontból: a piaci bérsáv a „független mérce”, a konkrét szám pedig **horgony**. A BATNA-d (legjobb alternatívád) itt az, hogy maradsz a mostani béreden, vagy van-e másik ajánlatod.',
          next: { text: 'A főnök szerint most nincs keret. Mit teszel?', ch: [
            { t: 'Megkérdezed, mikor lesz és mi kellene hozzá, kérsz egy konkrét időpontot a felülvizsgálatra, és rákérdezel más lehetőségekre (képzés, rugalmas munkaidő).', s: 1000, out: 'Megállapodtok egy három hónap múlva esedékes felülvizsgálatban, és addig fizetett képzést kapsz. Ezt e-mailben összefoglalod.', why: 'Az **érdekre** fókuszálsz (elismerés, fejlődés), nem csak egy pozícióra (X forint most). Az írásos összefoglaló védi a megállapodást.' },
            { t: 'Megfenyegeted, hogy felmondasz, pedig nincs másik ajánlatod.', s: 100, out: 'A főnök azt mondja: „Sajnálom, ha így döntesz.” Kínos helyzetbe kerülsz.', why: 'Blöffölni a BATNA-ddal veszélyes: ha nem tudod vállalni, elveszted a hitelességed.' },
            { t: 'Elfogadod, és többé nem hozod szóba.', s: 300, out: 'Egy év múlva ugyanannyit keresel.', why: 'A „most nem” nem azt jelenti, hogy „soha”. Kérj időpontot a visszatérésre.' }] } },
        { t: 'Nem kérsz semmit, reméled, hogy majd maguktól észreveszik.', s: 300, out: 'Az év végi értékelésnél csak inflációkövető emelést kapsz.', why: 'A munkáltatók ritkán emelnek kérés nélkül jelentősen – a tárgyalás a munka része.' }] },
    { id: 'ajanlat', cat: 'ber', icon: '✉️', title: 'Alacsony állásajánlat', text: 'Megkapod az állásajánlatot, de a bér alacsonyabb, mint amire a piaci adatok alapján számítottál. Mit teszel?',
      ch: [{ t: 'Azonnal elfogadod, nehogy visszavonják.', s: 300, out: 'Megkapod az állást, de később megtudod, hogy az új kollégák többet kaptak, mert alkudtak.', why: 'Egy udvarias ellenajánlat miatt ritkán vonják vissza az ajánlatot. Az induló bér a későbbi emelések alapja is.' },
        { t: 'Megköszönöd, kérsz egy-két nap gondolkodási időt, majd udvariasan, piaci adattal és érvekkel ellenajánlatot teszel.', s: 1000, out: 'A cég a kért és az ajánlott összeg közé emeli az ajánlatot, és egy fél év utáni bérfelülvizsgálatot is beleír.', why: 'Megköszönés → idő → **érvelt ellenajánlat**. Ha a bér nem mozdul, más elemekről is lehet tárgyalni (cafeteria, home office, képzés, kezdési dátum).' },
        { t: 'Sértődötten visszautasítod: „Ennyiért nem dolgozom.”', s: 100, out: 'A cég megköszöni, és a következő jelöltnek ajánlja fel az állást.', why: 'Az érzelmi reakció lezárja a tárgyalást, mielőtt elkezdődne.' }] },
    { id: 'elsoszam', cat: 'ber', icon: '🔢', title: '„Mennyit szeretne keresni?”', text: 'Az interjún megkérdezik a bérigényedet. Mit válaszolsz?',
      ch: [{ t: '„Mindegy, bármennyi jó.”', s: 100, out: 'A cég a sáv legalját ajánlja.', why: 'Ezzel feladod a tárgyalási pozíciódat, és felkészületlennek is tűnhetsz.' },
        { t: 'Előzetes utánajárás alapján egy sávot mondasz bruttó havi összegben, a sáv felső részéhez közelebb, rövid indoklással.', s: 1000, out: 'A kérdező bólint: „Ez belefér a keretünkbe.” A végső ajánlat a sávod közepe körül lesz.', why: 'A jól megalapozott első szám **horgonyként** hat a tárgyalásra. Mindig tisztázd, hogy **bruttó** vagy **nettó** összegről beszéltek!' },
        { t: 'Utánajárás nélkül a piaci bér duplájat mondod.', s: 300, out: 'A kérdező meglepődik, és megkérdezi, mire alapozod. Nem tudsz válaszolni.', why: 'A túl magas, indokolatlan szám hiteltelenné tesz. A horgony csak akkor működik, ha hihető.' }] },
    { id: 'csendes', cat: 'csapat', icon: '🤫', title: 'A csendes csapattag', text: 'A heti megbeszéléseken Bence soha nem szól hozzá, pedig tudod, hogy jó ötletei vannak. Te vezeted a megbeszélést. Mit teszel?',
      ch: [{ t: 'Nem foglalkozol vele, ő tudja, ha mondani akar valamit.', s: 300, out: 'Bence ötletei továbbra is kimaradnak.', why: 'A csendesebb emberek sokszor nem szólnak közbe egy hangos csoportban – nem az ötletek hiánya miatt.' },
        { t: 'Előre elküldöd a témákat, és a megbeszélésen név szerint, barátságosan megkérdezed a véleményét.', s: 1000, out: 'Bence felkészülten érkezik, és az egyik javaslatát el is fogadja a csapat.', why: 'A **pszichológiai biztonság** és a bevonás kulcs: előre küldött kérdés, kedves meghívás, nem kényszerítés.' },
        { t: 'Mindenki előtt megjegyzed: „Bence, te sosem mondasz semmit.”', s: 100, out: 'Bence elpirul, és még kevésbé mer megszólalni.', why: 'A nyilvános megszégyenítés pont a pszichológiai biztonságot rombolja.' }] },
    { id: 'hibacsapat', cat: 'csapat', icon: '🐞', title: 'Hiba az elküldött anyagban', text: 'Észreveszed, hogy az ügyfélnek tegnap elküldött anyagban egy általad számolt adat hibás. Más még nem vette észre. Mit teszel?',
      ch: [{ t: 'Hallgatsz, hátha senki nem veszi észre.', s: 100, out: 'Két hét múlva az ügyfél veszi észre, és a cég kínos helyzetbe kerül.', why: 'A rejtett hiba később mindig drágább – és a bizalmat is jobban rombolja.' },
        { t: 'Azonnal szólsz a vezetődnek, kijavítod, és javaslod, hogyan lehet legközelebb megelőzni (pl. kétszemélyes ellenőrzés).', s: 1000, out: 'A vezető megköszöni a gyors jelzést, az ügyfél még aznap megkapja a javított anyagot.', why: 'A gyorsan jelzett hiba **kicsi hiba**. A jó csapatban a hiba bevallása nem büntetést, hanem tanulást hoz.' },
        { t: 'Csendben kijavítod a saját példányodban, és reméled, hogy az ügyfél a régit nem nézi meg.', s: 300, out: 'Az ügyfél a hibás változattal dolgozik tovább.', why: 'Félmegoldás: a hibás adat ott maradt, ahol kárt okozhat.' }] },
    { id: 'ujvezeto', cat: 'vezetes', icon: '🧭', title: 'Volt kollégáid vezetője lettél', text: 'Előléptettek: a csapat vezetője lettél, ahol eddig te is beosztott voltál. Mit teszel az első héten?',
      ch: [{ t: 'Azonnal mindent megváltoztatsz, hogy látsszon, ki a főnök.', s: 100, out: 'A csapat ellenáll, és a régi barátaid is elhidegülnek.', why: 'A gyors, megbeszélés nélküli változtatás bizalmatlanságot szül. Előbb hallgass, aztán változtass.' },
        { t: 'Mindenkivel leülsz négyszemközt, meghallgatod, mi működik és mi nem, és tisztázod a közös célokat és az elvárásokat.', s: 1000, out: 'A csapat értékeli, hogy meghallgatták. Két jó ötletet azonnal be is vezettek.', why: 'Az **egyéni beszélgetések** és a világos keretek adják az új vezető hitelét. A barátság maradhat, de a szerepek tiszták legyenek.' },
        { t: 'Úgy teszel, mintha semmi sem változott volna, és mindenben haverkodsz.', s: 300, out: 'Amikor egy nehéz döntést kell meghoznod, senki sem veszi komolyan.', why: 'A vezetői szerep más felelősséggel jár; ezt érdemes nyíltan kimondani.' }] },
    { id: 'keses', cat: 'vezetes', icon: '⏰', title: 'A rendszeresen késő csapattag', text: 'Csapatvezető vagy. Petra hetek óta 20–30 percet késik reggelente. Mit teszel?',
      ch: [{ t: 'A csoportchatben mindenki előtt megszólod.', s: 100, out: 'Petra megszégyenülve érzi magát, a csapat feszült lesz.', why: 'Dicsérni nyilvánosan, kritizálni **négyszemközt** érdemes.' },
        { t: 'Négyszemközt, tényszerűen elmondod, mit láttál, és milyen hatása van (helyzet–viselkedés–hatás), majd megkérdezed, mi a helyzet.', s: 1000, out: 'Petra elmondja, hogy reggelente egy beteg rokonát látja el. Mit teszel?', why: 'Az **SBI-modell** (helyzet–viselkedés–hatás) a tényekre fókuszál, nem a személyre. A kérdés teret ad a magyarázatnak.',
          next: { text: 'Kiderült, hogy Petra egy beteg rokont ápol reggelente. Mit teszel?', ch: [
            { t: 'Megnézed a lehetőségeket (rugalmas kezdés, HR-szabályok), és megállapodtok egy új kezdési időben és abban, hogyan jelez, ha gond van.', s: 1000, out: 'Petra fél órával később kezd és később végez. A késések megszűnnek, és hálás a megértésért.', why: 'Az érdek (a munka elkészüljön, a csapat számíthasson rá) teljesül, és a megoldás az élethelyzetéhez igazodik.' },
            { t: 'Azt mondod: a magánélet nem tartozik ide, szabály az szabály.', s: 300, out: 'Petra próbál pontos lenni, de kimerül, és pár hónap múlva felmond.', why: 'A merev szabálykövetés elveszítheti a jó munkatársat, pedig lett volna megoldás.' },
            { t: 'A csapatnak is elmondod, mi van Petrával, hogy megértsék.', s: 100, out: 'Petra dühös, hogy a magánügyét a tudta nélkül kiteregetted.', why: 'A személyes, egészségügyi információ **bizalmas** – csak az érintett engedélyével oszd meg.' }] } },
        { t: 'Nem szólsz, hátha magától megoldódik.', s: 300, out: 'A többiek is elkezdenek később jönni, mert „úgyis lehet”.', why: 'A vezetői hallgatás is üzenet: azt jelenti, hogy ez elfogadható.' }] },
    { id: 'hatarido', cat: 'ido', icon: '🗓️', title: 'Határidő-dömping', text: 'Ugyanarra a hétre esik három határidő: egy beadandó, egy munkahelyi jelentés és egy pályázat. Mit teszel?',
      ch: [{ t: 'A legkönnyebbel kezdesz, mert az gyorsan sikerélményt ad.', s: 300, out: 'Az első kész, de a nehezebbekre nem marad elég idő.', why: 'A könnyű feladat csábító, de a sorrendet a **határidő és a fontosság** döntse el, ne a kedv.' },
        { t: 'Felírod mindhármat, megbecsülöd, mennyi idő kell, a naptárba blokkokat teszel, és ha nem fér bele, időben határidő-módosítást kérsz.', s: 1000, out: 'A pályázatra egy nap halasztást kapsz, a másik kettő időben elkészül.', why: 'Lista → időbecslés → **időblokkok** → időben jelzés. A halasztást a határidő ELŐTT kell kérni, nem utána.' },
        { t: 'Az utolsó éjszakán csinálod meg mindet egyszerre.', s: 100, out: 'Mindhárom elkészül, de kapkodva, hibákkal, és két napig kimerült vagy.', why: 'A halogatás és az éjszakázás rontja a minőséget és a következő napok teljesítményét is.' }] },
    { id: 'email', cat: 'kommunikacio', icon: '📧', title: 'A félreértett e-mail', text: 'Egy rövid, sietős e-mailedet („Ez így nem jó, javítsd.”) a kollégád bántónak érezte. Mit teszel?',
      ch: [{ t: '„Nem az én bajom, ha valaki félreérti.”', s: 100, out: 'A kollégád ezután kerül, és a közös munka döcögni kezd.', why: 'Az írott üzenetből hiányzik a hangsúly és az arckifejezés, ezért könnyen ridegebbnek hat, mint ahogy szántuk.' },
        { t: 'Odamész vagy felhívod, elmondod, mit akartál mondani, elnézést kérsz, ha rosszul esett, és konkrétan elmondod, mit kellene javítani.', s: 1000, out: 'A kollégád megkönnyebbül, és a javított anyag még aznap elkészül.', why: 'Érzelmes, félreérthető helyzetben a **személyes vagy hangos beszélgetés** jobb, mint az újabb e-mail. A konkrét kérés („a 2. táblázatban…”) segít.' },
        { t: 'Írsz egy hosszú e-mailt, amelyben részletesen megmagyarázod, miért voltál igazából kedves.', s: 500, out: 'A kollégád elolvassa, de továbbra is feszült.', why: 'Jó szándék, de a magyarázkodó e-mail könnyen újabb félreértést szül.' }] }
  ];
  S.karrierScenarios = SC;

  function maxPts(ch) { return Math.max.apply(null, ch.map(function (c) { return c.s + (c.next ? maxPts(c.next.ch) : 0); })); }

  S.addWidget('kar-helyzet', function (el, o) {
    o = o || {};
    var cats = o.cats && o.cats.length ? o.cats : null;
    var list = SC.filter(function (s) { return !cats || cats.indexOf(s.cat) >= 0; });
    var filter = '';
    function saved() { return S.store.get('karrier.helyzet', {}); }
    function menu() {
      var sv = saved(), shown = list.filter(function (s) { return !filter || s.cat === filter; });
      var total = list.reduce(function (a, s) { return a + (sv[s.id] || 0); }, 0), max = list.reduce(function (a, s) { return a + maxPts(s.ch); }, 0);
      var usedCats = CATS.filter(function (c) { return list.some(function (s) { return s.cat === c[0]; }); });
      el.innerHTML = head('🎭 Helyzetgyakorlatok', 'Valós munkahelyi helyzetek. Válassz, nézd meg a **következményt** és a **magyarázatot** – néhány történet a döntésed után tovább is ágazik. A legjobb döntés **1000 pontot** ér.') +
        '<div class="kar-prog"><span>' + list.length + ' helyzet</span><span class="kar-score">' + pts(total) + ' / ' + pts(max) + ' pont</span></div>' +
        (usedCats.length > 1 ? '<div class="chips kar-cats"><button type="button" class="chip' + (filter ? '' : ' on') + '" data-c="">Mind</button>' + usedCats.map(function (c) { return '<button type="button" class="chip' + (filter === c[0] ? ' on' : '') + '" data-c="' + c[0] + '">' + esc(c[1]) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="kar-sclist">' + shown.map(function (s) {
          var got = sv[s.id], mx = maxPts(s.ch);
          return '<button type="button" class="kar-scbtn" data-id="' + s.id + '"><span class="kar-pi">' + s.icon + '</span><span class="kar-sct"><b>' + esc(s.title) + '</b><small>' + esc((CATS.filter(function (c) { return c[0] === s.cat; })[0] || ['', ''])[1]) + (s.ch.some(function (c) { return c.next; }) ? ' · elágazó' : '') + '</small></span>' +
            '<span class="kar-scst">' + (got != null ? (got >= mx ? '🏆 ' : '✔ ') + pts(got) : '▶') + '</span></button>';
        }).join('') + '</div>';
      el.querySelectorAll('.kar-cats .chip').forEach(function (b) { b.addEventListener('click', function () { filter = b.dataset.c; menu(); }); });
      el.querySelectorAll('.kar-scbtn').forEach(function (b) { b.addEventListener('click', function () { play(SC.filter(function (s) { return s.id === b.dataset.id; })[0]); }); });
    }
    function play(sc) {
      var acc = 0, mx = maxPts(sc.ch), path = [];
      function node(n, first) {
        var box = document.createElement('div');
        box.className = 'kar-node';
        box.innerHTML = '<div class="kar-bubble"><span class="kar-who">' + (first ? sc.icon + ' Helyzet' : '↪ Folytatás') + '</span><p>' + esc(n.text) + '</p></div>' +
          '<div class="kar-opts">' + shuffle(n.ch.map(function (c, k) { return k; })).map(function (k) { return '<button type="button" class="kar-opt" data-k="' + k + '">' + esc(n.ch[k].t) + '</button>'; }).join('') + '</div><div class="kar-out" aria-live="polite"></div>';
        el.querySelector('.kar-story').appendChild(box);
        box.querySelectorAll('.kar-opt').forEach(function (b) {
          b.addEventListener('click', function () {
            var c = n.ch[+b.dataset.k]; acc += c.s; path.push(c.s);
            box.querySelectorAll('.kar-opt').forEach(function (bb) { bb.disabled = true; var s = n.ch[+bb.dataset.k].s; bb.classList.add(s >= 1000 ? 'kar-good' : s >= 500 ? 'kar-mid' : 'kar-bad'); });
            b.classList.add('kar-picked');
            var cls = c.s >= 1000 ? 'kar-v-ok' : c.s >= 500 ? 'kar-v-mid' : 'kar-v-bad';
            box.querySelector('.kar-out').innerHTML = '<div class="kar-fb"><p class="kar-verdict ' + cls + '">' + (c.s >= 1000 ? '✅ Jó döntés' : c.s >= 500 ? '🟡 Elfogadható' : '❌ Rossz irány') + ' · +' + pts(c.s) + ' pont</p>' +
              '<p><b>Mi történik:</b> ' + esc(c.out) + '</p><p><b>Miért?</b> ' + S.inline(c.why) + '</p>' + (c.u && uni() ? '<p class="kar-small">🎓 ' + S.inline(c.u) + '</p>' : '') + '</div>';
            if (c.next) node(c.next, false); else finish();
            var nodes = el.querySelectorAll('.kar-node'); (c.next ? nodes[nodes.length - 1] : box.querySelector('.kar-out')).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          });
        });
      }
      function finish() {
        var sv = saved(); var rec = sv[sc.id] == null || acc > sv[sc.id];
        if (rec) { sv[sc.id] = acc; S.store.set('karrier.helyzet', sv); }
        var f = document.createElement('div'); f.className = 'kar-end';
        f.innerHTML = '<div class="kar-total"><b>' + pts(acc) + '</b> / ' + pts(mx) + ' pont<span>' + (acc >= mx ? '🏆 A legjobb utat választottad!' : 'Próbáld újra – van ennél jobb út is.') + '</span></div>' +
          '<p class="kar-row"><button type="button" class="btn" data-a="re">↻ Újra</button><button type="button" class="btn primary" data-a="next">Következő helyzet →</button><button type="button" class="btn" data-a="list">☰ Lista</button></p>';
        el.querySelector('.kar-story').appendChild(f);
        f.querySelector('[data-a="re"]').addEventListener('click', function () { play(sc); });
        f.querySelector('[data-a="list"]').addEventListener('click', menu);
        f.querySelector('[data-a="next"]').addEventListener('click', function () { var i = list.indexOf(sc); play(list[(i + 1) % list.length]); });
      }
      el.innerHTML = head(sc.icon + ' ' + sc.title) + '<p class="kar-row"><button type="button" class="btn" id="kh-back">← Vissza a listához</button></p><div class="kar-story"></div>';
      el.querySelector('#kh-back').addEventListener('click', menu);
      node({ text: sc.text, ch: sc.ch }, true);
    }
    menu();
  });

  /* =====================================================================
   * 3) EISENHOWER-MÁTRIX – húzható feladatok
   * ===================================================================== */
  var QUAD = [
    { k: '1', t: 'Sürgős és fontos', a: '🔥 Csináld most', d: 'Válság, közeli határidő.' },
    { k: '2', t: 'Fontos, de nem sürgős', a: '📅 Tervezd be', d: 'Fejlődés, egészség, megelőzés – ide kell a legtöbb idő!' },
    { k: '3', t: 'Sürgős, de nem fontos', a: '↪ Add át vagy intézd röviden', d: 'Mások sürgetése, megszakítások.' },
    { k: '4', t: 'Se nem sürgős, se nem fontos', a: '🗑️ Hagyd el', d: 'Időrablók.' }
  ];
  var ESETS = {
    diak: { title: '🎒 Diák', tasks: [
      ['Tanulás a holnapi matekdolgozatra', '1', 'Holnap van, és a jegyed múlik rajta: sürgős és fontos.'],
      ['Ma éjfélig be kell adni a jelentkezést a nyári táborba', '1', 'Ma lejár, és fontos neked.'],
      ['A két hét múlva esedékes projektmunka elkezdése', '2', 'Fontos, de még nem sürgős – ha most betervezed, nem lesz belőle éjszakázás.'],
      ['Napi 15 perc nyelvtanulás', '2', 'Hosszú távon nagyon fontos, de soha nem „sürgős” – ezért könnyű elhanyagolni.'],
      ['Elég alvás és heti háromszori mozgás', '2', 'Az egészség a klasszikus „fontos, nem sürgős” feladat.'],
      ['Gyors válasz a csoportchatben, hogy kinek mi jó péntekre', '3', 'Valaki sürgeti, de két perc alatt elintézhető, vagy ráér később – ne szakítsa meg a tanulást.'],
      ['Egy ismerős kér, hogy most azonnal nézd meg a videóját', '3', 'Másnak sürgős, neked nem fontos: később is megnézheted.'],
      ['Céltalan görgetés a közösségi médiában', '4', 'Klasszikus időrabló – nem sürgős, nem fontos.'],
      ['Egy reklámlevél végigolvasása', '4', 'Nyugodtan hagyd el.']] },
    munka: { title: '💼 Munkahely', tasks: [
      ['Leállt az ügyfelek által használt webes rendszer', '1', 'Azonnali beavatkozás kell, nagy a kár: sürgős és fontos.'],
      ['Holnap reggel lejáró árajánlat elkészítése', '1', 'Közeli határidő, fontos ügyfél.'],
      ['A következő negyedév tervének elkészítése', '2', 'Fontos, de van rá idő – ha nem tervezed be, a végén sürgős lesz.'],
      ['Szakmai képzés, új program megtanulása', '2', 'Fejlődés: fontos, sosem sürgős.'],
      ['Mentorbeszélgetés egy új kollégával', '2', 'Hosszú távon megtérül, de soha nem „ég”.'],
      ['Rutinmegbeszélés, ahol nem kell döntened', '3', 'Időben kötött, de a te jelenléted nem fontos: kérj összefoglalót, vagy delegáld.'],
      ['Egy sürgős adatkérés, amit egy kollégád is el tud intézni', '3', 'Sürgős, de nem neked kell csinálnod: add át.'],
      ['Irodai pletyka a kávégépnél', '4', 'Időrabló.'],
      ['Régi fájlok rendezgetése halogatásként', '4', 'Hasznosnak tűnik, de most csak elkerülöd vele a valódi munkát.']] }
  };
  S.addWidget('kar-eisenhower', function (el, o) {
    o = o || {};
    var set = ESETS[o.set] ? o.set : 'diak';
    var place = {}, sel = null, checked = false, drag = null;
    function custom() { return S.store.get('karrier.eisen', { tasks: [] }); }
    function tasks() {
      if (set === 'sajat') return custom().tasks.map(function (x, i) { return [x.t, null, '', 'c' + i]; });
      return ESETS[set].tasks.map(function (x, i) { return [x[0], x[1], x[2], set + i]; });
    }
    function render() {
      var T = tasks();
      if (set === 'sajat') { var c = custom(); c.tasks.forEach(function (x, i) { if (x.q) place['c' + i] = x.q; }); }
      var pool = T.filter(function (x) { return !place[x[3]]; });
      var right = 0, placed = 0;
      T.forEach(function (x) { if (place[x[3]]) { placed++; if (x[1] && place[x[3]] === x[1]) right++; } });
      el.innerHTML = head('🗂️ Eisenhower-mátrix', '**Húzd** a feladatokat a megfelelő negyedbe (vagy koppints egy feladatra, aztán a negyedre). Két kérdés: **sürgős-e** (most kell?) és **fontos-e** (a céljaidhoz visz?). A „Csináld most” feladatokhoz jól jön a [[#/tanulas/pomodoro|fókuszidőzítő (Pomodoro)]].') +
        '<div class="seg kar-sets">' + Object.keys(ESETS).map(function (k) { return '<button type="button" data-s="' + k + '"' + (set === k ? ' class="on"' : '') + '>' + esc(ESETS[k].title) + '</button>'; }).join('') + '<button type="button" data-s="sajat"' + (set === 'sajat' ? ' class="on"' : '') + '>✏️ Saját lista</button></div>' +
        (set === 'sajat' ? '<form class="kar-add"><input id="ke-new" maxlength="80" placeholder="Új feladat (pl. „Fogorvosi időpont foglalása”)" aria-label="Új feladat"><button class="btn primary" type="submit">+ Hozzáad</button>' + (T.length ? '<button class="btn" type="button" id="ke-clear">Lista törlése</button>' : '') + '</form>' : '') +
        '<div class="kar-pool" data-q="0" aria-label="Még be nem sorolt feladatok"><div class="kar-ql">📥 Besorolandó (' + pool.length + ')</div>' + pool.map(chip).join('') + (pool.length ? '' : '<span class="kar-small">Minden feladat a helyén.</span>') + '</div>' +
        '<div class="kar-axis"><span></span><span>⚡ Sürgős</span><span>🐢 Nem sürgős</span></div>' +
        '<div class="kar-matrix"><div class="kar-ax-side">⭐ Fontos</div>' + [QUAD[0], QUAD[1]].map(qbox).join('') + '<div class="kar-ax-side">◌ Nem fontos</div>' + [QUAD[2], QUAD[3]].map(qbox).join('') + '</div>' +
        (set !== 'sajat' ? '<p class="kar-row"><button type="button" class="btn primary" id="ke-check"' + (placed ? '' : ' disabled') + '>Ellenőrzés</button><button type="button" class="btn" id="ke-reset">↻ Újrakezdés</button></p>' : '<p class="kar-row"><button type="button" class="btn" id="ke-reset">↻ Mind vissza</button></p>') +
        '<div id="ke-res" aria-live="polite"></div>' +
        (uni() ? '<p class="kar-small">🎓 A mátrixot Eisenhower amerikai elnök egy 1954-es beszédére hivatkozva Stephen Covey tette népszerűvé (1989). Korlátja, hogy a „fontos” szubjektív, és a feladatok megítélése idővel változik – a negyedeket ezért hetente érdemes újranézni.</p>' : '');
      function chip(x) {
        var st = '';
        if (checked && x[1] && place[x[3]]) st = place[x[3]] === x[1] ? ' kar-ok' : ' kar-no';
        return '<button type="button" class="kar-task' + st + (sel === x[3] ? ' sel' : '') + '" data-id="' + x[3] + '">' + esc(x[0]) + '</button>';
      }
      function qbox(q) {
        var inq = T.filter(function (x) { return place[x[3]] === q.k; });
        return '<div class="kar-q kar-q' + q.k + '" data-q="' + q.k + '" role="button" tabindex="0" aria-label="' + esc(q.t + ' – ' + q.a) + '"><div class="kar-ql"><b>' + esc(q.a) + '</b><small>' + esc(q.t) + ' · ' + esc(q.d) + '</small></div>' + inq.map(chip).join('') + '</div>';
      }
      bind(T, right, placed);
    }
    function move(id, q) {
      if (q === '0') delete place[id]; else place[id] = q;
      if (set === 'sajat') { var c = custom(), i = +id.slice(1); if (c.tasks[i]) { c.tasks[i].q = q === '0' ? null : q; S.store.set('karrier.eisen', c); } }
      sel = null; checked = false; render();
    }
    function bind(T) {
      el.querySelectorAll('.kar-sets button').forEach(function (b) { b.addEventListener('click', function () { set = b.dataset.s; place = {}; sel = null; checked = false; render(); }); });
      var f = el.querySelector('.kar-add');
      if (f) f.addEventListener('submit', function (e) {
        e.preventDefault(); var v = el.querySelector('#ke-new').value.trim(); if (!v) return;
        var c = custom(); if (c.tasks.length >= 30) return; c.tasks.push({ t: v, q: null }); S.store.set('karrier.eisen', c); render(); el.querySelector('#ke-new').focus();
      });
      var cl = el.querySelector('#ke-clear'); if (cl) cl.addEventListener('click', function () { S.store.set('karrier.eisen', { tasks: [] }); place = {}; render(); });
      el.querySelector('#ke-reset').addEventListener('click', function () {
        if (set === 'sajat') { var c = custom(); c.tasks.forEach(function (x) { x.q = null; }); S.store.set('karrier.eisen', c); }
        place = {}; sel = null; checked = false; render();
      });
      var ck = el.querySelector('#ke-check');
      if (ck) ck.addEventListener('click', function () {
        checked = true; var res = T.filter(function (x) { return place[x[3]]; });
        var right = res.filter(function (x) { return place[x[3]] === x[1]; }).length;
        render();
        var wrong = res.filter(function (x) { return place[x[3]] !== x[1]; });
        el.querySelector('#ke-res').innerHTML = '<div class="kar-fb"><div class="kar-total"><b>' + pts(right * 1000) + '</b> / ' + pts(T.length * 1000) + ' pont<span>' + right + ' / ' + T.length + ' feladat a helyén' + (res.length < T.length ? ' (' + (T.length - res.length) + ' még besorolatlan)' : '') + '</span></div>' +
          (wrong.length ? '<ul class="kar-tips">' + wrong.map(function (x) { var q = QUAD.filter(function (z) { return z.k === x[1]; })[0]; return '<li><b>' + esc(x[0]) + '</b> → ' + esc(q.a) + ': ' + esc(x[2]) + '</li>'; }).join('') + '</ul>' : (res.length === T.length ? '<p>🏆 Hibátlan! Most próbáld ki a saját feladataiddal is.</p>' : '')) +
          '<p class="kar-small">A besorolás néha vita tárgya – a lényeg, hogy a 2. negyedre (fontos, nem sürgős) tudatosan szánj időt, mert az nem fog „szólni”.</p></div>';
      });
      el.querySelectorAll('.kar-task').forEach(function (b) {
        b.addEventListener('click', function (e) { if (b.dataset.dragged) { delete b.dataset.dragged; return; } e.stopPropagation(); sel = sel === b.dataset.id ? null : b.dataset.id; render(); var nb = el.querySelector('.kar-task.sel'); if (nb) nb.focus(); });
        b.addEventListener('pointerdown', function (e) { startDrag(e, b); });
      });
      el.querySelectorAll('.kar-q, .kar-pool').forEach(function (q) {
        q.addEventListener('click', function () { if (sel) move(sel, q.dataset.q); });
        q.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && sel && e.target === q) { e.preventDefault(); move(sel, q.dataset.q); } });
        if (sel) q.classList.add('kar-target');
      });
    }
    function startDrag(e, b) {
      if (e.button != null && e.button !== 0) return;
      var x0 = e.clientX, y0 = e.clientY, ghost = null, over = null;
      function mv(ev) {
        var dx = ev.clientX - x0, dy = ev.clientY - y0;
        if (!ghost) {
          if (Math.abs(dx) + Math.abs(dy) < 8) return;
          ghost = b.cloneNode(true); ghost.className = 'kar-task kar-ghost'; ghost.style.width = b.offsetWidth + 'px';
          document.body.appendChild(ghost); b.classList.add('kar-dragging');
        }
        ev.preventDefault();
        ghost.style.left = (ev.clientX - b.offsetWidth / 2) + 'px'; ghost.style.top = (ev.clientY - 18) + 'px';
        var t = document.elementFromPoint(ev.clientX, ev.clientY), q = t && t.closest && t.closest('.kar-q, .kar-pool');
        if (q && !el.contains(q)) q = null;
        if (over !== q) { if (over) over.classList.remove('kar-over'); over = q; if (over) over.classList.add('kar-over'); }
      }
      function up() {
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
        if (!ghost) return;
        ghost.remove(); b.classList.remove('kar-dragging'); b.dataset.dragged = '1';
        if (over) move(b.dataset.id, over.dataset.q);
      }
      document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    }
    render();
  });

  /* =====================================================================
   * 4) PREZENTÁCIÓ-IDŐZÍTŐ
   * ===================================================================== */
  var TIPS = [
    'Az első 30 másodpercben mondd el, **miről lesz szó és miért érdekes** a hallgatóknak.',
    'Egy dia = egy fő gondolat. A dián kulcsszavak legyenek, ne teljes mondatok, amiket felolvasol.',
    'Gyakorold **hangosan**, legalább kétszer, stopperrel – fejben mindig rövidebbnek tűnik.',
    'Tervezz be kb. 10% tartalékot: a kérdések és a technika mindig visz el időt.',
    'Lassíts: izgalomban mindenki gyorsabban beszél. Egy rövid szünet a fontos mondat után erősít.',
    'Nézz a közönségre, ne a diára. Válassz ki 3–4 barátságos arcot a teremben.',
    'A végén foglald össze 1–3 pontban, mit vigyenek haza – és mondd ki: „Köszönöm, várom a kérdéseket.”',
    'A lámpaláz normális: a szapora szívverés ugyanaz a test, ami a jó teljesítményhez energiát ad. Lassú kilégzés segít.',
    'Ha elakadsz, nézz a dia kulcsszavára, vegyél egy levegőt, és folytasd – a hallgatók ritkán veszik észre.',
    'Számokat kerekítve és összehasonlítva mondj („minden harmadik diák”), ne tizedesjegyekkel.'
  ];
  S.addWidget('kar-prezi', function (el) {
    var plan = S.store.get('karrier.prezi', null);
    if (!plan || !plan.slides || !plan.slides.length) plan = { total: 5, slides: [{ t: 'Nyitás: ki vagyok, miről lesz szó', s: 30 }, { t: '1. fő gondolat', s: 75 }, { t: '2. fő gondolat', s: 75 }, { t: '3. fő gondolat', s: 75 }, { t: 'Összefoglalás és kérdések', s: 45 }] };
    var run = null, tipI = Math.floor(Math.random() * TIPS.length);
    function save() { S.store.set('karrier.prezi', plan); }
    function sumPlan() { return plan.slides.reduce(function (a, s) { return a + (+s.s || 0); }, 0); }
    function mmss(sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
    function editor() {
      if (run && run.timer) clearInterval(run.timer); run = null;
      var sp = sumPlan(), tot = plan.total * 60, diff = sp - tot;
      el.innerHTML = head('⏱️ Prezentáció-időzítő', 'Tervezd meg, **melyik diára mennyi idő jut**, aztán gyakorolj a stopperrel. A végén diánként látod, hol csúsztál el.') +
        '<div class="kar-pz-top"><label class="kar-f"><span>Teljes idő (perc)</span><input type="number" id="kp-total" min="1" max="120" value="' + plan.total + '"></label>' +
        '<button type="button" class="btn" id="kp-even">⚖️ Egyenletes elosztás</button><button type="button" class="btn" id="kp-add">+ Dia</button></div>' +
        '<div class="kar-slides">' + plan.slides.map(function (s, i) {
          return '<div class="kar-slide"><span class="kar-sn">' + (i + 1) + '.</span><input class="kar-st" data-i="' + i + '" value="' + esc(s.t) + '" maxlength="60" aria-label="' + (i + 1) + '. dia címe">' +
            '<label class="kar-sec"><input type="number" class="kar-ss" data-i="' + i + '" min="5" max="1800" step="5" value="' + s.s + '" aria-label="' + (i + 1) + '. dia ideje másodpercben"><span>mp</span></label>' +
            '<button type="button" class="kar-x" data-i="' + i + '" aria-label="' + (i + 1) + '. dia törlése"' + (plan.slides.length < 2 ? ' disabled' : '') + '>✕</button></div>';
        }).join('') + '</div>' +
        '<p class="kar-plan ' + (Math.abs(diff) <= 10 ? 'ok' : diff > 0 ? 'over' : 'under') + '">Tervezett összesen: <b>' + mmss(sp) + '</b> / ' + mmss(tot) + (Math.abs(diff) <= 10 ? ' ✔ rendben' : diff > 0 ? ' – ' + mmss(diff) + '-cel túl hosszú!' : ' – még ' + mmss(-diff) + ' tartalék') + '</p>' +
        '<details class="kar-hint"><summary>🗣️ Beszédidő-becslő</summary><p>Írd vagy másold be a szövegedet: nagyjából <b>130 szó/perc</b> nyugodt beszédtempóval számolunk (ez személyenként és nyelvenként változik – mérd le magad!).</p><textarea id="kp-txt" class="kar-ta" rows="4" placeholder="A beszéded szövege…"></textarea><p id="kp-est" class="kar-small">0 szó ≈ 0:00</p></details>' +
        '<p class="kar-row"><button type="button" class="btn primary" id="kp-go">▶ Gyakorlás indítása</button></p>' +
        '<div class="note tip"><b class="t">Tipp</b><p id="kp-tip">' + S.inline(TIPS[tipI]) + '</p><button type="button" class="linkish" id="kp-nexttip">Másik tipp →</button></div>' +
        (uni() ? '<p class="kar-small">🎓 Egy ismert ökölszabály (Guy Kawasaki „10/20/30”): legfeljebb 10 dia, 20 perc, 30 pontos betűméret. Nem törvény, de jól mutatja: a kevesebb dia és a nagyobb betű szinte mindig jobb.</p>' : '');
      el.querySelector('#kp-total').addEventListener('change', function () { var v = Math.max(1, Math.min(120, +this.value || 5)); plan.total = v; save(); editor(); });
      el.querySelector('#kp-even').addEventListener('click', function () {
        var n = plan.slides.length, each = Math.max(5, Math.floor(plan.total * 60 / n / 5) * 5);
        plan.slides.forEach(function (s) { s.s = each; }); save(); editor();
      });
      el.querySelector('#kp-add').addEventListener('click', function () { if (plan.slides.length >= 40) return; plan.slides.push({ t: (plan.slides.length + 1) + '. dia', s: 60 }); save(); editor(); });
      el.querySelectorAll('.kar-st').forEach(function (inp) { inp.addEventListener('input', function () { plan.slides[+inp.dataset.i].t = inp.value; save(); }); });
      el.querySelectorAll('.kar-ss').forEach(function (inp) { inp.addEventListener('change', function () { plan.slides[+inp.dataset.i].s = Math.max(5, Math.min(1800, +inp.value || 30)); save(); editor(); }); });
      el.querySelectorAll('.kar-x').forEach(function (b) { b.addEventListener('click', function () { if (plan.slides.length < 2) return; plan.slides.splice(+b.dataset.i, 1); save(); editor(); }); });
      var txt = el.querySelector('#kp-txt');
      txt.addEventListener('input', function () { var w = txt.value.trim() ? txt.value.trim().split(/\s+/).length : 0; el.querySelector('#kp-est').innerHTML = w + ' szó ≈ <b>' + mmss(w / 130 * 60) + '</b> beszédidő'; });
      el.querySelector('#kp-nexttip').addEventListener('click', function () { tipI = (tipI + 1) % TIPS.length; el.querySelector('#kp-tip').innerHTML = S.inline(TIPS[tipI]); });
      el.querySelector('#kp-go').addEventListener('click', practice);
    }
    function practice() {
      run = { i: 0, t0: Date.now(), s0: Date.now(), times: [], paused: false, pAt: 0, timer: null };
      el.innerHTML = head('⏱️ Gyakorlás') +
        '<div class="kar-run"><div class="kar-cur"><small id="kp-n"></small><b id="kp-title"></b></div>' +
        '<div class="kar-clock" id="kp-clock">0:00</div><div class="kar-pbar kar-big"><i id="kp-bar"></i></div><div class="kar-small" id="kp-left"></div>' +
        '<div class="kar-tot">Összesen: <b id="kp-tot">0:00</b> / ' + mmss(plan.total * 60) + '</div></div>' +
        '<p class="kar-row kar-ctrl"><button type="button" class="btn primary" id="kp-next">Következő dia ▶</button><button type="button" class="btn" id="kp-pause">⏸ Szünet</button><button type="button" class="btn" id="kp-stop">■ Befejezés</button></p>' +
        '<p class="kar-small">Billentyű: <b>Szóköz</b> vagy <b>→</b> = következő dia, <b>P</b> = szünet. Telefonon a gombokat használd.</p>';
      function now() { return run.paused ? run.pAt : Date.now(); }
      function tick() {
        if (!alive(el)) { clearInterval(run.timer); document.removeEventListener('keydown', key); return; }
        var s = plan.slides[run.i], el1 = (now() - run.s0) / 1000, tot = (now() - run.t0) / 1000, r = el1 / s.s;
        el.querySelector('#kp-n').textContent = (run.i + 1) + '. dia / ' + plan.slides.length;
        el.querySelector('#kp-title').textContent = s.t;
        var c = el.querySelector('#kp-clock'); c.textContent = mmss(el1); c.className = 'kar-clock ' + (r < 0.8 ? 'ok' : r <= 1 ? 'mid' : 'bad');
        var bar = el.querySelector('#kp-bar'); bar.style.width = Math.min(100, r * 100) + '%'; bar.className = r < 0.8 ? 'ok' : r <= 1 ? 'mid' : 'bad';
        el.querySelector('#kp-left').textContent = r <= 1 ? 'Még ' + mmss(s.s - el1) + ' erre a diára' : '⚠ ' + mmss(el1 - s.s) + '-cel túllépted ezt a diát';
        var t = el.querySelector('#kp-tot'); t.textContent = mmss(tot); t.className = tot > plan.total * 60 ? 'bad' : '';
      }
      function next() {
        if (run.paused) pause();
        run.times.push((Date.now() - run.s0) / 1000);
        if (run.i >= plan.slides.length - 1) return finish();
        run.i++; run.s0 = Date.now(); tick();
        if (run.i === plan.slides.length - 1) el.querySelector('#kp-next').textContent = 'Kész ✔';
      }
      function pause() {
        if (!run.paused) { run.paused = true; run.pAt = Date.now(); el.querySelector('#kp-pause').textContent = '▶ Folytatás'; }
        else { var d = Date.now() - run.pAt; run.t0 += d; run.s0 += d; run.paused = false; el.querySelector('#kp-pause').textContent = '⏸ Szünet'; }
      }
      function key(e) {
        if (!alive(el)) { document.removeEventListener('keydown', key); return; }
        var tag = (e.target && e.target.tagName) || '';
        if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
        if (e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); next(); }
        else if (e.key === 'p' || e.key === 'P') pause();
      }
      function finish() {
        clearInterval(run.timer); document.removeEventListener('keydown', key);
        var total = run.times.reduce(function (a, b) { return a + b; }, 0), planned = sumPlan();
        el.innerHTML = head('📊 A gyakorlás eredménye') +
          '<div class="kar-total"><b>' + mmss(total) + '</b> / ' + mmss(plan.total * 60) + '<span>' + (total <= plan.total * 60 ? (total >= plan.total * 60 * 0.8 ? '✔ Időben vagy!' : 'Időben, de jócskán rövidebb – lehet, hogy túl gyorsan beszéltél?') : '⚠ ' + mmss(total - plan.total * 60) + '-cel túllépted az időkeretet') + '</span></div>' +
          '<div class="kar-tbl-wrap"><table class="kar-tbl"><thead><tr><th>Dia</th><th>Terv</th><th>Valós</th><th>Eltérés</th></tr></thead><tbody>' + plan.slides.map(function (s, i) {
            var a = run.times[i] || 0, d = a - s.s;
            return '<tr><td>' + (i + 1) + '. ' + esc(s.t) + '</td><td>' + mmss(s.s) + '</td><td>' + (run.times[i] != null ? mmss(a) : '–') + '</td><td class="' + (run.times[i] == null ? '' : Math.abs(d) <= s.s * 0.15 ? 'ok' : d > 0 ? 'bad' : 'mid') + '">' + (run.times[i] == null ? '–' : (d >= 0 ? '+' : '−') + mmss(Math.abs(d))) + '</td></tr>';
          }).join('') + '</tbody><tfoot><tr><td>Összesen</td><td>' + mmss(planned) + '</td><td>' + mmss(total) + '</td><td>' + (total - planned >= 0 ? '+' : '−') + mmss(Math.abs(total - planned)) + '</td></tr></tfoot></table></div>' +
          '<p class="kar-small">Zöld: a tervhez képest legfeljebb 15% eltérés. Ahol sokat csúsztál, ott vagy húzz a tartalomból, vagy adj több időt a diának – és vegyél el máshonnan.</p>' +
          '<p class="kar-row"><button type="button" class="btn primary" id="kp-again">↻ Újra gyakorlom</button><button type="button" class="btn" id="kp-edit">✏️ Terv módosítása</button></p>';
        el.querySelector('#kp-again').addEventListener('click', practice);
        el.querySelector('#kp-edit').addEventListener('click', editor);
      }
      el.querySelector('#kp-next').addEventListener('click', next);
      el.querySelector('#kp-pause').addEventListener('click', pause);
      el.querySelector('#kp-stop').addEventListener('click', function () { if (run.paused) pause(); run.times.push((Date.now() - run.s0) / 1000); finish(); });
      document.addEventListener('keydown', key);
      if (plan.slides.length === 1) el.querySelector('#kp-next').textContent = 'Kész ✔';
      tick(); run.timer = setInterval(tick, 250);
    }
    editor();
  });

  /* =====================================================================
   * Önálló oldal: #/karrier
   * ===================================================================== */
  var TOOLS = [
    ['interju', '🎤', 'Interjú-szimulátor', '5 pozíció, 10–10 kérdés, saját szöveges vagy választós válasz, visszajelzés és mintaválasz.', 'kar-interju'],
    ['helyzetek', '🎭', 'Helyzetgyakorlatok', SC.length + ' elágazó munkahelyi helyzet: kolléga, főnök, ügyfél, bértárgyalás, vezetés.', 'kar-helyzet'],
    ['eisenhower', '🗂️', 'Eisenhower-mátrix', 'Húzd a feladatokat a sürgős–fontos negyedekbe – mintalistával vagy a saját feladataiddal.', 'kar-eisenhower'],
    ['prezentacio', '⏱️', 'Prezentáció-időzítő', 'Diánkénti időterv, gyakorló stopper, eltérés-táblázat és előadói tippek.', 'kar-prezi']
  ];
  S.addRoute('karrier', { title: 'Karrier-műhely', nav: '', page: function (main, rest) {
    var sub = (rest && rest[0]) || '';
    var tool = TOOLS.filter(function (t) { return t[0] === sub; })[0];
    var crumbs = '<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span>' + (tool ? '<a href="#/karrier">Karrier-műhely</a><span>›</span><span>' + esc(tool[2]) + '</span>' : '<span>Karrier-műhely</span>') + '</nav>';
    if (tool) {
      main.innerHTML = crumbs + '<h1>' + tool[1] + ' ' + esc(tool[2]) + '</h1><div class="widget card kar-page" id="kar-w"></div>' +
        '<p class="kar-row"><a class="btn" href="#/karrier">← Vissza a Karrier-műhelybe</a><a class="btn" href="#/tantargy/karrier">💼 A tantárgy leckéi</a></p>';
      S.widgets[tool[4]](main.querySelector('#kar-w'), {});
      return;
    }
    var subj = S.subjects.filter(function (s) { return s.id === 'karrier'; })[0];
    main.innerHTML = crumbs + '<h1>💼 Karrier-műhely</h1><p class="lead">Gyakorold, amit a munka világában tényleg kérdeznek és várnak: interjú, nehéz beszélgetések, prioritások és előadás. Minden eszköz offline működik, és az eredményeid csak ezen az eszközön maradnak.</p>' +
      '<div class="kar-hub">' + TOOLS.map(function (t) {
        return '<a class="card kar-hubcard" href="#/karrier/' + t[0] + '"><span class="kar-hubi">' + t[1] + '</span><b>' + esc(t[2]) + '</b><span>' + esc(t[3]) + '</span></a>';
      }).join('') + '</div>' +
      (subj ? '<h2>📚 Tananyag</h2><p>A tantárgy ' + subj.lessons.length + ' leckéje: <a href="#/tantargy/karrier">' + esc(subj.title) + '</a></p><ul class="kar-lessons">' + subj.lessons.map(function (l) { return '<li><a href="#/lecke/karrier/' + l.id + '">' + esc(l.title) + '</a></li>'; }).join('') + '</ul>' : '') +
      '<h2>🔗 Kapcsolódó</h2><ul class="kar-lessons"><li><a href="#/lecke/felnott-elet/allaskereses">Álláskeresés: önéletrajz, motivációs levél, interjú</a></li><li><a href="#/lecke/felnott-elet/munkaszerzodes">Munkaszerződés és munkajog alapjai</a></li><li><a href="#/palya">🧭 Pályaorientáció – milyen pálya illik hozzád?</a></li><li><a href="#/tanulas/pomodoro">⏱️ Fókuszidőzítő (Pomodoro)</a></li><li><a href="#/tantargy/pszichologia">🧠 Pszichológia és mentális egészség</a></li></ul>';
  } });
})();
