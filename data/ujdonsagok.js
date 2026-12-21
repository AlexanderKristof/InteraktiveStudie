/* Újdonságok (változásnapló). A legfrissebb legyen legfelül. Formátum:
 * STUDIE.addNews({ id, date: 'ÉÉÉÉ-HH-NN', title, plus: [['+840', 'tesztkérdés'], …], items: [['szöveg', '#/link'], …] }) */
(function () {
  var N = STUDIE.addNews;

  N({ id: '2026-12-22-parti-modok', date: '2026-12-22', title: '🎉 4 új családi játékmód, különdíjak és 13 új Családi kvíz-téma',
    plus: [['+4', 'új játékmód a szobában (Ki a legvalószínűbb?, Ráhangolódó, Ki marad állva?, Licitkvíz)'], ['+13', 'új Családi kvíz-téma'], ['+1950', 'új Családi kvíz-kérdés'], ['+540', 'új igaz/hamis állítás'], ['+100', 'új résztéma'], ['+270', 'parti-kérdés a két új szavazós/skálás módhoz'], ['+47', 'új számtipp-kérdés a Dühöngőben'], ['+6', 'különdíj a meccsek végén']],
    items: [
      ['🗳️ Ki a legvalószínűbb? – mindenki titokban rászavaz valakire a szobából („Ki felejti el leggyakrabban, hova tette a telefonját?”); aki a többséggel egyezik, pontot kap', '#/szoba'],
      ['🎚️ Ráhangolódó – 1-től 10-ig jelölsz („Mennyire jó ötlet ananászt tenni a pizzára?”); az nyer, aki a család átlagához a legközelebb van', '#/szoba'],
      ['❤️ Ki marad állva? – gyors igaz/hamis 3 élettel; aki rontott, életet veszít, aki talpon marad, nagy bónuszt kap', '#/szoba'],
      ['💰 Licitkvíz – előbb csak a témát látod, és felteszed a tétet (akár mindent); jó válasznál nyersz, rossznál veszítesz', '#/szoba'],
      ['🏅 Különdíjak minden meccs végén: ⚡ Villámgyors, 🔥 Hibátlan sorozat, 🎯 Mesterlövész, 🤝 Családi hangoló, 💥 Legbátrabb, 🦸 Talpon maradt', '#/szoba'],
      ['🧓 Új Családi kvíz-témák: Generációk harca (szleng és retró), Popkultúra, Régen és ma, Emoji-fejtörő, Tévhitek és rejtélyek, Állatok kontra emberek, Rekordok és extrém világ, Agy és viselkedés, Hétköznapi túlélés és praktikák, Pénz, munka és nagyvilág, Logók és márkák, Street food és ételek eredete, Jövő, sci-fi és technika', '#/szoba']
    ]
  });

  N({ id: '2026-12-21-resztemak-feltoltes', date: '2026-12-21', title: '🧩 Családi kvíz: szétbontott résztémák, +456 új kérdés',
    plus: [['+456', 'új Családi kvíz-kérdés (mind a 13 témában)'], ['+140', 'új igaz/hamis állítás'], ['+5', 'résztéma (pl. Küzdősportok, Időjárás és jelenségek, Fizika, Kémia, Mese, Film és zene)']],
    items: [
      ['🧩 Szétbontottuk az összevont résztémákat: Sportban külön a küzdősportok, a Suliban külön fizika, kémia, művészet és zene, a Kvízestben külön a mese és a film-zene', '#/szoba'],
      ['📚 Minden résztémában legalább 6 könnyű, 6 közepes és 6 nehéz kérdés, valamint legalább 4 igaz/hamis állítás van, így egyetlen résztémával is lehet teljes kört játszani', '#/szoba']
    ]
  });

  N({ id: '2026-12-21-csaladi-resztemak', date: '2026-12-21', title: '🎯 Családi kvíz: résztémák egyenként is választhatók',
    plus: [['+109', 'résztéma a 13 témában (pl. Sport → Labdarúgás, Kosárlabda, Vízi sportok …)'], ['2050', 'kérdés besorolva résztémába'], ['710', 'igaz/hamis állítás besorolva résztémába']],
    items: [
      ['🎯 Szobában a Családi kvíz témáinál a „Résztémák” alatt egyenként válogathatsz – pl. csak foci és kosárlabda a Sportból, csak közlekedés a Hétköznapi tudásból, mellé az egész Történelem', '#/szoba'],
      ['🏷️ A kérdés fölött a résztéma is látszik (pl. ⚽ Sport · Labdarúgás), és a szoba leírásában is ott vannak a kiválasztott résztémák', '#/szoba']
    ]
  });

  N({ id: '2026-12-21-szoba-emoji', date: '2026-12-21', title: '🦊 Saját ikon a szobában, ⏭ átléptethető eredményjelzés, nagyobb igaz/hamis állítás',
    plus: [['+45', 'választható ikon a játékosnév mellé (👑 a gazdáé marad alapból)'], ['+13', 'témaleírás a Családi kvíznél (mi van a témában, hány kérdés)'], ['+1', 'gomb: ⏭ Tovább most – a gazda átléptetheti az eredményjelzést'], ['33', 'modell maradt a „Keresd meg a rajzon!” körben (69-ből) – csak síkban felismerhető alkatrészekkel'], ['154', 'jól felismerhető alkatrészrajz'], ['≈1,5×', 'nagyobb betűvel az igaz/hamis állítás']],
    items: [
      ['🙂 A lobbiban a saját ikonodra bökve másikat választhatsz (állat, arc, tárgy) – a többiek is ezt látják a neved mellett, a ranglistán és a dobogón is', '#/szoba'],
      ['⚖️ Igaz vagy hamis: az állítás nagy, kiemelt sávban, a kérdés alatt jelenik meg (az eredménynél is felül), és rögtön alatta a magyarázat – pl. hogy mit jelent valójában a német „Gift”', '#/szoba'],
      ['⏭ Ha a kérdések között időzített az eredményjelzés, a gazda (vagy a lobbimester) egy gombbal azonnal továbbléptethet', '#/szoba'],
      ['👨‍👩‍👧 Családi kvíz: minden témánál leírás, mi van benne (pl. Sport: foci, olimpia, vízilabda, Forma–1 …)', '#/szoba'],
      ['📱 Telefonon nem ugrik lejjebb a kérdés, amikor valaki más már válaszolt – a „⚡ Siess!” a számláló mellett jelenik meg; a számtippnél üres a beírómező', '#/szoba'],
      ['🎯 Keresd meg a rajzon!: kimaradtak a térben elképzelendő, perspektivikus alkatrészrajzok (pl. a klímaberendezés hőcserélői) – csak az alakjukról felismerhető darabok maradtak', '#/szoba']
    ]
  });

  N({ id: '2026-12-20-szoba-javitasok', date: '2026-12-20', title: '🛠️ Online szoba: logikai hibák javítása (időzítés, kérdések, pontozás)',
    plus: [['50+', 'javított hiba az online szobában (4 átnézésből)'], ['0', 'témán kívüli kérdés a témás Dühöngőben (előtte: 229 tesztmeccsből)'], ['0', 'elárult válasz egy meccsen belül (előtte: 84 / 300 meccs)'], ['10 mp', 'után indul a következő kérdés, ha a léptető gazda kilépett (előtte 2 perc)']],
    items: [
      ['⏱ A gazda „Tovább” gombja már nem írhatja át utólag a korábbi kérdések idejét – a leadott válaszok érvényesek maradnak', '#/szoba'],
      ['👑 Ha a léptető gazda kilép, a játék magától megy tovább, és a szoba a végén akkor is lezárul; a lobbiból kilépőre nem vár a játék', '#/szoba'],
      ['🔥 Dühöngő: csak a választott témából kérdez (kevés kérdésnél rövidebb lesz a meccs), a nehézségi szintet a képes és a vegyes körök is követik', '#/szoba'],
      ['🧩 Nincs több elárult válasz (egy kör évszáma egy másik kör megoldása), dupla tény, eldönthetetlen igaz/hamis vagy átfedő korszak a sorba rendezésben', '#/szoba'],
      ['🎯 Pontosabb pontozás és visszajelzés: döntetlen tippnél kiírja, ki kapta a +100-at; a sorba rendezés részpontja a jó helyek arányát követi', '#/szoba'],
      ['👋 Aki menet közben lép be, nem kap hamis „Nem válaszoltál” üzeneteket, és a kimaradt kérdések nem kerülnek a hibái közé', '#/szoba'],
      ['📋 Kevés kérdésnél figyelmeztet a beállítás, nem lehet két egyforma becenév, és a háttérbe tett alkalmazás csak a már kiválasztott válaszokat küldi el', '#/szoba']
    ]
  });

  N({ id: '2026-12-20-tipp-visszajelzes', date: '2026-12-20', title: '🗺️ Új térképes kör (4 pötty vagy szabad bökés) és pontosabb számtipp-visszajelzés',
    plus: [['4', 'betűjelű pötty a térképen – egy a helyes'], ['3', 'nehézségi szint: 2 hihető pötty · 4 hihető pötty · pötty nélkül'], ['+4', 'új visszajelzés a számtippnél: Pontos tipp! · Nagyon közel! · Te voltál a legközelebb! · 2., 3. … legközelebb'], ['+100', 'pont a legközelebbi tippnek akkor is, ha mindenki messze járt']],
    items: [
      ['🗺️ Dühöngő, térképes kör: könnyűnél és közepesnél 4 pötty (A–D) közül kell kiválasztani a helyeset (bökj a pöttyre vagy a betűre). Könnyű: 2 pötty messze van, 2 között kell dönteni · közepes: mind a 4 a környéken · nehéz: nincs pötty, a helyére kell bökni a térképen', '#/szoba'],
      ['🔢 Számtipp: a messzi tipp már nem „Részben jó” – azt látod, hányadik legközelebb voltál, vagy hogy pontosan eltaláltad', '#/szoba']
    ]
  });

  N({ id: '2026-12-20-csaladi-kviz-bovites', date: '2026-12-20', title: '👨‍👩‍👧 Családi kvíz: +3 téma, átnézett nehézségi szintek',
    plus: [['+550', 'Családi kvíz-kérdés (1500 → 2050)'], ['+3', 'új téma: Suli – érdekesen, Kvízest – vegyes, Szólások, nyelv, furfang'], ['+110', 'igaz/hamis állítás (600 → 710)'], ['95', 'átnézett, javított kérdés'], ['+1', 'nehézség: 📈 Vegyes – könnyűtől egyre nehezebb']],
    items: [
      ['🏫 Suli – érdekesen: matek, nyelvtan, irodalom, fizika, kémia, biológia, földrajz, ének, informatika – érdekes oldalukról (200 kérdés)', '#/szoba'],
      ['🎤 Kvízest – vegyes: mindenből egy kicsit, történelemtől a filmekig (200 kérdés)', '#/szoba'],
      ['💬 Szólások, nyelv, furfang: közmondások, szófejtés, rövidítések, fejtörők (150 kérdés)', '#/szoba'],
      ['🎚 Nehézségi szintek: könnyűnél egy válasz egyértelmű, közepesnél a 4-ből kettő hihető, nehéznél mind a 4 – ehhez igazítva átnéztük a meglévő kérdéseket is', '#/szoba'],
      ['📈 Új „Vegyes” nehézség: minden szintről, a meccs során könnyűtől egyre nehezebb kérdésekkel', '#/szoba']
    ]
  });

  N({ id: '2026-12-20-csaladi-kviz-szoba', date: '2026-12-20', title: '👨‍👩‍👧 Családi kvíz és jobb online szoba',
    plus: [['+1500', 'Családi kvíz-kérdés 10 témában (könnyű / közepes / nehéz)'], ['+600', 'valódi igaz/hamis állítás'], ['660', 'kérdés átfogalmazva általános formára („általában hogyan szokás…”)'], ['10 mp', 'eredményjelzés alapból (5–30 mp vagy a gazda lépteti)'], ['5–100', 'kérdés egy szobameccsben'], ['≈5×', 'gyorsabb belépés a szobába']],
    items: [
      ['👨‍👩‍👧 Családi kvíz: érdekes, előre összeválogatott kérdések történelemből, földrajzból, természetből, tudományból, kultúrából, sportból, gasztronómiából, hétköznapi és magyar érdekességekből – nehéz fokozaton mind a 4 válasz hihető', '#/teszt'],
      ['🌐 Online szoba: kérdésforrás választható – Családi kvíz (akár csak egy témából, pl. csak történelem) vagy Teljes tananyag', '#/szoba'],
      ['⏱ Az eredmény a kérdések között tovább látszik (alapból 10 mp, állítható), vagy a szobafőnök lépteti a Tovább gombbal', '#/szoba'],
      ['🔤 A helyes válasz betűje kiegyensúlyozott (nem lehet ugyanaz kétszer egymás után többször), és a már látott kérdések nem jönnek újra a következő meccsekben', '#/szoba'],
      ['🔥 Dühöngő: a kiválasztott témából kérdez; az igaz/hamis kérdések valódi, érthető állítások', '#/szoba'],
      ['✅ Ha akadozik a net, akkor sem maradsz le arról, hogy eltaláltad-e: felugró üzenet és „Előző kérdés” sor jelzi; a kilépő játékosra a kör nem vár', '#/szoba'],
      ['🚀 A szobához csatlakozó játékosnak már nem kell az egész tananyagot letöltenie (≈23 MB helyett ≈2 MB)', '#/szoba']
    ]
  });

  N({ id: '2026-12-20-egyetem-szakmai-atnezes', date: '2026-12-20', title: '🎓 Egyetemi anyagok szakmai javítása + 4 új alapozó tárgy',
    plus: [['+4', 'új egyetemi tárgy (36 → 40)'], ['+219', 'új szakszó ábrákkal, példával'], ['+50', 'új képlet'], ['227', 'szakmai javítás (pontos tételfeltételek, ellenpéldák)'], ['484', 'képlet teljes alakban a statikus oldalakon is']],
    items: [
      ['🧮 Új: Diszkrét matematika – logika, kombinatorika, számelmélet, gráfelmélet (54 szakszó)', '#/egyetem/diszkret-matek'],
      ['📈 Új: Differenciálegyenletek – Picard–Lindelöf, lineáris rendszerek, fázisportrék, Laplace, PDE-k (54 szakszó)', '#/egyetem/diffegyenletek'],
      ['🖥 Új: Operációs rendszerek – folyamatok, ütemezés, szinkronizáció, memória, fájlrendszerek (56 szakszó)', '#/egyetem/operacios-rendszerek'],
      ['🌐 Új: Számítógép-hálózatok – rétegek, IP-címzés, útválasztás, TCP, DNS, TLS (55 szakszó)', '#/egyetem/halozatok'],
      ['✅ Szakmai átnézés alapján javítva mind a 36 tárgy: hiányzó tételfeltételek, ellenpéldák, pontosabb definíciók (pl. AES utolsó köre, SEPIC, VaR, Stefan–Boltzmann, Hückel-szabály)', '#/egyetem'],
      ['📄 A kurzusok nyomtatható/statikus oldalán is megjelennek a képletek a jelmagyarázattal és a kidolgozott példák', '#/egyetem']
    ]
  });

  N({ id: '2026-12-20-tabla-segitseg-tanuloszoba', date: '2026-12-20', title: '✏️ Tábla és 💡 Segítség a tesztekben, 📚 Tanulószoba, 🛡 tanári jóváhagyás',
    plus: [['+1', 'virtuális tábla a tesztekhez (színek, radír, visszavonás)'], ['+2', 'segítségszint: „Mit kell itt csinálni?” és Felezés'], ['6000+', 'kérdéshez módszer-tipp a leckéből'], ['0', 'elveszett teszt: a megkezdett teszt mindig folytatható'], ['+1', '„Vissza a szobába” gomb az egész oldalon']],
    items: [
      ['✏️ Tábla: a teszt közben levezetheted a számolást – egérrel, ujjal vagy tollal; kérdésenként megmarad a teszt végéig', '#/teszt'],
      ['💡 Segítség gomb (a Beállításokban kikapcsolható): módszer a leckéből – a megoldás nélkül –, majd ha kell, Felezés', '#/teszt'],
      ['📐 Szélesebb tesztnézet: az előző kérdés megoldása és a Tudtad? kényelmesen elfér, nincs üres sáv', '#/teszt'],
      ['▶ A megkezdett teszt nem vész el: ha megnézed a leckét vagy kikattintasz, a Tesztközpontban folytathatod (a lecke- és Tudtad?-linkek új lapon nyílnak)', '#/teszt'],
      ['🌐 Párbajszoba: ha kikattintasz, bárhonnan egy gombbal visszatérsz ugyanoda; a gazdánál és a lobbimesternél a szobakód mindig látszik, és egy kattintással másolható', '#/szoba'],
      ['📚 Az Osztályterem új neve Tanulószoba – így nem keveredik a Tanári napló osztályaival (a régi linkek is működnek)', '#/tanuloszoba'],
      ['🍎 Tanári napló: új osztályt csak jóváhagyott tanár nyithat – a tanári jogot a naplóban lehet kérni', '#/naplo']
    ]
  });

  N({ id: '2026-12-20-verzio-frissites', date: '2026-12-20', title: '🔖 Verziószám a logó mellett, nincs dupla betöltés',
    plus: [['v73', 'a mostani változat – a bal felső sarokban, a MiTudi logó mellett mindig látszik'], ['0', 'automatikus újratöltés frissítéskor']],
    items: [
      ['🔖 A logó mellett látszik, melyik változatot használod (pl. v73) – így látod, hogy már a legfrissebb van-e előtted', '#/ujdonsagok'],
      ['🔄 Új változat érkezésekor az oldal nem töltődik újra magától (eddig ilyenkor a tananyag kétszer töltődött be): alul egy „Frissítés” sáv jelenik meg, te döntöd el, mikor', '#/']
    ]
  });

  N({ id: '2026-12-20-modellek-fuzetek-4', date: '2026-12-20', title: '🐝 Újabb 6 szétszedhető modell és 4 képes füzet',
    plus: [['+6', 'szétszedhető modell (63 → 69)'], ['+67', 'új alkatrész-magyarázat'], ['+48', 'modellkvíz-kérdés'], ['+4', 'képes füzet (32 → 36)'], ['+56', 'füzetoldal'], ['+24', 'füzetkvíz-kérdés'], ['+8', 'matrica']],
    items: [
      ['🫃 Az emésztőrendszer – gyomor, máj, bélbolyhok', '#/felfedezo/emesztorendszer'],
      ['🚜 Traktor – dízelmotor, hidraulika, hárompont-függesztés', '#/felfedezo/traktor'],
      ['⚙️ Vízimalom – vízkerék, áttétel, malomkő', '#/felfedezo/vizimalom'],
      ['🎈 Hőlégballon – miért emelkedik a meleg levegő?', '#/felfedezo/holegballon'],
      ['🐝 A háziméh és a kaptár – királynő, dolgozó, here, beporzás', '#/felfedezo/meh'],
      ['🏙️ Felhőkarcoló – vasbeton mag, acélváz, rezgéscsillapító', '#/felfedezo/felhokarcolo'],
      ['🏜️ Képes füzet: Sivatagok', '#/fuzetek/sivatagok'],
      ['🎊 Képes füzet: Ünnepek és népszokások', '#/fuzetek/unnepek-hagyomanyok'],
      ['🚦 Képes füzet: Biztonságosan az utcán', '#/fuzetek/kozlekedes-biztonsag'],
      ['🦣 Képes füzet: Az őskor', '#/fuzetek/oskor'],
      ['🐞 Javítás: a Tesztközpont témaválasztása azonnal mentődik, és új változat érkezésekor az oldal nem töltődik újra a fejed fölött (eddig egy frissítés visszahozhatta a korábban kivett témákat)', '#/teszt']
    ]
  });

  N({ id: '2026-12-20-lobbimester', date: '2026-12-20', title: '🎓 Lobbimester: kivetítős osztálykvíz, amit a tanár vezet',
    plus: [['+1', 'új szobatípus: 🎓 Lobbimester (a tanár vezet, nem játszik)'], ['100', 'diák egy szobában (eddig 50)'], ['3', 'kérdésforrás: kérdésbank, saját pakli, összeállító kosara'], ['+5', 'új beállítás: idő 5–240 mp, pont/helyes válasz, bónusz, léptetés, eredményjelzés ideje']],
    items: [
      ['📽 Kivetítő nézet: nagy kérdés, négy színes csempe a teljes válaszszöveggel, visszaszámlálás és „ennyien válaszoltak”', '#/szoba'],
      ['📊 Minden kérdés után: helyes válasz, válaszeloszlás, leggyorsabb diák és az első öt – utána a tanár lép tovább (vagy automatikusan megy)', '#/szoba'],
      ['📱 A diákok a saját telefonjukon látják a kérdést és a válaszokat, kérdésenként „+pont · helyezés” visszajelzéssel', '#/szoba'],
      ['✏️ Saját kérdéssor: írd meg a Saját kérdések oldalon, vagy válogass a Kérdés-összeállítóban', '#/sajat']
    ]
  });

  N({ id: '2026-12-20-modellek-fuzetek-3', date: '2026-12-20', title: '🎸 Újabb 6 szétszedhető modell és 4 képes füzet',
    plus: [['+6', 'szétszedhető modell (57 → 63)'], ['+80', 'új alkatrész-magyarázat'], ['+48', 'modellkvíz-kérdés'], ['+4', 'képes füzet (28 → 32)'], ['+56', 'füzetoldal'], ['+24', 'füzetkvíz-kérdés'], ['+8', 'matrica']],
    items: [
      ['🦷 Az emberi fog és a fogazat – zománc, dentin, tejfogak', '#/felfedezo/fog'],
      ['🧵 Varrógép – a hurkos öltés négy lépésben', '#/felfedezo/varrogep'],
      ['🎸 Akusztikus és elektromos gitár – húr, hangszekrény, hangszedő', '#/felfedezo/gitar'],
      ['⛵ Vitorlás hajó – hogyan halad szél ellen?', '#/felfedezo/vitorlashajo'],
      ['🚒 Tűzoltóautó – szivattyú, tömlők, létra', '#/felfedezo/tuzoltoauto'],
      ['🔭 Csillagászati távcső – lencsés és tükrös távcső, nagyítás', '#/felfedezo/tavcso'],
      ['🏞️ Képes füzet: Folyók és tavak – a Duna és a Balaton', '#/fuzetek/folyok-tavak'],
      ['⏰ Képes füzet: Az idő – órák, naptár, évszakok', '#/fuzetek/ido-naptar'],
      ['👑 Képes füzet: Magyar történelem – honfoglalás és királyok', '#/fuzetek/honfoglalas-kiralyok'],
      ['🌲 Képes füzet: Az erdő élete', '#/fuzetek/erdo']
    ]
  });

  N({ id: '2026-12-20-osztaly-biztonsag', date: '2026-12-20', title: '🏫 Osztályterem: tanári és baráti csoport, szerveren számolt pontok',
    plus: [['+2', 'csoporttípus: 👥 Baráti csoport és 🏫 Tanári osztályterem'], ['+1', 'szerveroldali pontszámítás az osztálytermi eredményekhez'], ['30', 'nap után magától törlődik a párbajszoba'], ['+2', 'biztonsági szabály a böngészőnek (CSP, referrer)']],
    items: [
      ['👥 Minden új csoport Baráti csoportként indul; 🏫 Tanári osztályteremmé csak igazolt Tanári naplós tanári fiókkal lehet tenni – a diákok a belépéskor látják, melyik', '#/osztaly'],
      ['🧮 Az osztályterem pontjait a szerver számolja és korlátozza, így kézzel küldött, felfújt pontszám nem kerül a ranglistára', '#/osztaly'],
      ['🗑 A párbajszobák a becenevekkel és pontokkal együtt 30 nap után automatikusan törlődnek', '#/adatvedelem'],
      ['🔒 Szigorúbb biztonsági szabályok: az oldal csak a saját és a szükséges szolgáltatások (Supabase, GoatCounter) szkriptjeit és kapcsolatait engedi', '#/adatvedelem']
    ]
  });

  N({ id: '2026-12-20-szoba-valaszvedelem', date: '2026-12-20', title: '🔒 Párbajszoba: a helyes válasz nem lesheti ki senki előre',
    plus: [['+1', 'szerveroldali válaszvédelem: a megoldás csak a kör végén érkezik'], ['3', 'módon jelzi a kilépést: ✕ gomb, továbblépés, lap bezárása']],
    items: [
      ['🔒 A lobbiban és játék közben a böngészőben nincs ott a helyes válasz – a szerver kérdésenként, a kör lezárása után adja ki', '#/szoba'],
      ['🚪 Ha valaki meccs közben elhagyja a szobát (máshova lép vagy bezárja a lapot), a többieknek nem kell rá várniuk', '#/szoba'],
      ['🏆 A pontozás változatlan: helyes válasz 800 pont + legfeljebb 200 gyorsasági bónusz', '#/szoba']
    ]
  });

  N({ id: '2026-12-20-modellek-fuzetek-2', date: '2026-12-20', title: '🚁 Újabb 6 szétszedhető modell és 4 képes füzet',
    plus: [['+6', 'szétszedhető modell (51 → 57)'], ['+83', 'új alkatrész-magyarázat'], ['+48', 'modellkvíz-kérdés'], ['+4', 'képes füzet (24 → 28)'], ['+72', 'füzetoldal'], ['+24', 'füzetkvíz-kérdés'], ['+8', 'matrica']],
    items: [
      ['🫘 Az emberi vese és a kiválasztás – nefron, Henle-kacs', '#/felfedezo/vese'],
      ['🚁 Helikopter – főrotor, farokrotor, billenőtárcsa', '#/felfedezo/helikopter'],
      ['🚂 Gőzmozdony – kazán, henger, hajtórúd', '#/felfedezo/gozmozdony'],
      ['🎹 Zongora – kalapácsmechanika, húrok', '#/felfedezo/zongora'],
      ['🛰️ Műhold – napelemszárny, antenna, pályák', '#/felfedezo/muhold'],
      ['❄️ Klímaberendezés – kompresszor, hűtőkör, inverter', '#/felfedezo/klima'],
      ['🚒 Képes füzet: Tűzoltók, mentők és rendőrök', '#/fuzetek/tuzoltok-mentok'],
      ['🍲 Képes füzet: Mit eszünk? Ételek és főzés', '#/fuzetek/etelek-fozes'],
      ['🏛️ Képes füzet: Ókori görögök és rómaiak', '#/fuzetek/okori-gorogok-romaiak'],
      ['🌈 Képes füzet: Színek és a fény', '#/fuzetek/szinek-feny']
    ]
  });

  N({ id: '2026-12-20-modellek-fuzetek', date: '2026-12-20', title: '🫁 6 új szétszedhető modell, 4 új képes füzet és csiszolt Tanári napló',
    plus: [['+6', 'szétszedhető modell (45 → 51)'], ['+77', 'új alkatrész-magyarázat'], ['+48', 'modellkvíz-kérdés'], ['+4', 'képes füzet (20 → 24)'], ['+72', 'füzetoldal'], ['+24', 'füzetkvíz-kérdés'], ['+8', 'matrica'], ['+10', 'javítás a naplóban']],
    items: [
      ['🫁 Az emberi tüdő és a légzés – rekeszizom, hörgőfa, léghólyagocskák', '#/felfedezo/tudo'],
      ['📷 Digitális fényképezőgép – objektív, rekesz, zár, képérzékelő', '#/felfedezo/fenykepezogep'],
      ['💧 Vízerőmű és gát – turbina, generátor, hallépcső', '#/felfedezo/vizeromu'],
      ['⚓ Tengeralattjáró – ballaszttartályok, periszkóp, szonár', '#/felfedezo/tengeralattjaro'],
      ['🚜 Hidraulikus markológép – munkahengerek, Pascal-elv', '#/felfedezo/markolo'],
      ['🔬 Fénymikroszkóp – objektív, okulár, nagyítás', '#/felfedezo/mikroszkop'],
      ['🧭 Képes füzet: Nagy felfedezők és hajósok', '#/fuzetek/felfedezok'],
      ['🏗️ Képes füzet: Hogyan épül a ház, a híd és a torony?', '#/fuzetek/epitkezes'],
      ['🦇 Képes füzet: Barlangok és a föld alatti világ', '#/fuzetek/barlangok'],
      ['🪙 Képes füzet: A pénz és a vásárlás', '#/fuzetek/penz-vasarlas'],
      ['🚪 Kilépés a 👤 fiók-menüből; telefonon jobban görgethető fülsor és sok apró javítás a naplóban', '#/naplo']
    ]
  });

  N({ id: '2026-12-20-csengo', date: '2026-12-20', title: '🔔 Csengő a fejlécben és élő üzenetek a Tanári naplóban',
    plus: [['+1', 'értesítési központ: üzenet, igazolás, esemény, jegy, feljegyzés'], ['30', 'nap értesítései egy helyen, minden eszközön'], ['~5 mp', 'alatt megjelenik az új üzenet, frissítés nélkül']],
    items: [
      ['🔔 Csengő bejelentkezve: piros szám az olvasatlanokkal, kattintásra lista, „Mind olvasott” gomb', '#/naplo'],
      ['💾 Az olvasottságot a szerver jegyzi meg – kilépés vagy másik telefon után is megmarad', '#/naplo'],
      ['💬 Nyitott beszélgetésben az új üzenet magától megjelenik; a félig megírt szöveg nem vész el', '#/naplo'],
      ['📘 A súgó kiegészült a csengővel', '#/naplosugo']
    ]
  });

  N({ id: '2026-12-19-fiok-menu', date: '2026-12-19', title: '👤 Új fiók-gomb a fejlécben: belépés és „Ki vagy?” egy helyen',
    plus: [['+1', 'fiók-gomb a fejlécben, a mélységi szint és a téma mellett'], ['7', 'szerep közül választhatsz: általános iskola, középiskola, szakma, egyetem, felnőtt, tanár, szülő']],
    items: [
      ['🔑 Belépés és regisztráció a Tanári naplóba egy kattintással; bejelentkezve a neved és a „📒 Naplóm” gomb', '#/naplo'],
      ['🎒 Ki vagy? – ehhez igazodik a kezdőlap és az ajánlott tantárgyak; szülőként a Szülői felület nyílik', '#/']
    ]
  });

  N({ id: '2026-12-19-naplo-ertesites', date: '2026-12-19', title: '🔔 Tanári napló: e-mail-értesítés szülőknek és tanároknak',
    plus: [['+1', 'összefoglaló e-mail: új üzenet, elbírált igazolás, közelgő esemény'], ['2', 'gyakoriság: negyedóránként vagy naponta egyszer'], ['1', 'kattintásos leiratkozás minden levélben']],
    items: [
      ['🔔 Bekapcsolás és beállítás: 👤 Fiókom → 🔔 E-mail-értesítések (alapból ki van kapcsolva)', '#/naplo'],
      ['🔒 A levélben nincs üzenetszöveg, jegy vagy név – csak hogy valami új történt, és egy gomb a naplóhoz', '#/adatvedelem'],
      ['📘 A súgóban: hogyan működik, és mit tegyél, ha nem jön levél', '#/naplosugo']
    ]
  });

  N({ id: '2026-12-19-naplo-naptar', date: '2026-12-19', title: '🗓 Tanári napló: naptár (dolgozatok, értekezletek) és kimutatások',
    plus: [['+2', 'új fül: 🗓 Naptár és 📊 Kimutatások'], ['10', 'eseménytípus saját színnel és ikonnal'], ['+1', 'letöltés a telefon naptárába (.ics)'], ['6', 'kimutatás CSV-vel és nyomtatható nézettel']],
    items: [
      ['🗓 Havi, heti és lista nézet; figyelmeztetés, ha egy napra már 2 dolgozat jut', '#/naplo'],
      ['👪 Szülőnek: „Közelgő események” a következő 14 napra a gyermek kártyáján', '#/naplo'],
      ['📊 Mulasztások diákonként (igazolt, igazolatlan, késés, jelenlét %), tantárgyanként, feljegyzések, igazolások, jegyek', '#/naplo'],
      ['📘 A súgó kiegészült a naptárral és a kimutatásokkal', '#/naplosugo']
    ]
  });

  N({ id: '2026-12-19-naplo-uzenetek', date: '2026-12-19', title: '✉️ Tanári napló: üzenetek, szülői igazolás, szülői kezdőlap és súgó',
    plus: [['+2', 'új fül: ✉️ Üzenetek és 📨 Igazolások'], ['+1', 'szülői kezdőlap gyermekenkénti kártyával'], ['+1', 'súgóoldal lépésről lépésre, GYIK-kel'], ['9', 'telefonos javítás (kilógó tartalom, kis gombok)']],
    items: [
      ['✉️ Üzenet egy diák szüleinek, körüzenet az egész osztálynak „olvasta: 12/24” kijelzéssel, üzenet kollégának', '#/naplo'],
      ['📨 Szülői igazolás beküldése okkal; az osztályfőnök egy kattintással elfogadja – a hiányzások igazolttá válnak; keret-figyelmeztetés', '#/naplo'],
      ['👪 Szülői kezdőlap: mai nap, heti összesítő, új jegyek és feljegyzések „ÚJ” jelöléssel, igazolásra váró órák', '#/naplo'],
      ['📘 Tanári napló súgó: tanároknak, szülőknek, diákoknak, gyakori kérdések', '#/naplosugo'],
      ['📱 Telefonon szebb: nem lóg ki a Tesztközpont, a leckelista, a Haladásom és a Párbaj; nagyobb kis gombok', '#/teszt']
    ]
  });

  N({ id: '2026-12-19-naplo-jegyek', date: '2026-12-19', title: '🔢 Tanári napló: jegyek, súlyozott átlagok, félévi javaslat és „Mi kell a jobb jegyhez?”',
    plus: [['+2', 'új fül: 🔢 Jegyek és 📈 Átlagok'], ['8', 'jegytípus, súly 50–300%'], ['+1', 'közös jegy az egész osztálynak egy mozdulattal'], ['+1', '„Mi kell a jobb jegyhez?” kalkulátor diáknak és szülőnek']],
    items: [
      ['🔢 Jegyrács tantárgyanként: súlyozott átlag, osztályátlag, jegyeloszlás, bukásveszély és trend jelzése', '#/naplo'],
      ['📝 Dolgozat jegyei egyszerre: billentyűvel 1–5, automatikusan a következő diákra lép; alsósoknak szöveges értékelés is', '#/naplo'],
      ['🎓 Félévi és év végi jegy: javasolt jegy a határesetek jelzésével (pl. 3,45–3,55)', '#/naplo'],
      ['📈 Átlagok: diák × tantárgy táblázat színezéssel és „Figyelj rájuk” listával', '#/naplo'],
      ['🎯 Diák és szülő: jegyek idővonalon, „Ha most zárnánk” becslés és „Mi kell a jobb jegyhez?”', '#/naplo'],
      ['🔑 Jelszó módosítása közvetlenül a „👤 Fiókom” részből', '#/naplo']
    ]
  });

  N({ id: '2026-12-19-tanari-naplo', date: '2026-12-19', title: '📒 Új: Tanári napló a KRÉTA mellé – órák, jelenlét, feljegyzések, szülői nézet',
    plus: [['+1', 'tanári napló valódi névvel, e-mailes belépéssel'], ['4', 'szerep: osztályfőnök, szaktanár, szülő, diák'], ['6', 'feljegyzés-kategória szabad megjegyzéssel'], ['+2', 'CSV-export: diáklap és havi összesítő'], ['3', 'párbajszoba-javítás']],
    items: [
      ['📒 Óra rögzítése egy képernyőn: jelen / hiányzik / késik, igazolás, „Mindenki jelen”, és feljegyzés pl. „felszerelés – tolla hiányzott”', '#/naplo'],
      ['🔑 Meghívókódok: a szaktanár, a szülő és a diák kóddal csatlakozik – mindenki csak azt látja, amihez joga van', '#/naplo'],
      ['🧒 Diáklap időszak- és tantárgyszűréssel, havi összesítő, módosítási napló', '#/naplo'],
      ['👪 Szülői nézet: a saját gyereke hiányzásai és feljegyzései, csak olvasható', '#/naplo'],
      ['🔒 Adatkezelés: mit tárolunk és hogyan törölhető', '#/adatvedelem'],
      ['🌐 Párbajszoba: szobalink megnyitása konzolhiba nélkül, rendezettebb nézet annak, aki nem játszik', '#/szoba']
    ]
  });

  N({ id: '2026-12-18-online-javitasok', date: '2026-12-18', title: '🛡️ Biztonságosabb és igazságosabb online játék: 2 mp-es válaszmódosítás, hibalista, javított párbajszoba és osztályterem',
    plus: [['2 mp', 'a válasz módosítható – ugyanarra koppintva azonnal elküldöd'], ['800 + 200', 'pont: a helyesség számít, a gyorsaság legfeljebb +25%'], ['+1', '„Ezeket rontottad el” lista „Hibásak újra” gombbal'], ['30+', 'online hiba javítva']],
    items: [
      ['✋ Félrekattintás ellen: a kijelölt válasz 2 másodpercig átkoppintható; új kérdés után az első pillanat koppintása nem számít', '#/parbaj'],
      ['❌ Játék végén: ezeket rontottad el, a helyes válasszal és magyarázattal – a hibások a Mai ismétlésbe is bekerülnek', '#/ismetles'],
      ['⚔️ Egy eszközös párbaj: mindkét játékos válaszol minden kérdésre, kérdésenként 30 mp', '#/parbaj'],
      ['🌐 Párbajszoba: nem vész el a válasz rossz hálózatnál, nem kell várni a kilépett játékosra, a visszatérő játékos nem rontja el a meccset, holtverseny jól kezelve', '#/szoba'],
      ['🏆 Heti kihívás: magyar és angol felületen is ugyanaz a 10 kérdés, a hétfordulón befejezett kör is felkerül', '#/heti'],
      ['🏫 Osztályterem: nem vesznek el az eredmények, ha újra be kell lépni; gyorsabb betöltés', '#/osztaly'],
      ['🔄 Átvitel: biztonságosabb felülírás és összefésülés', '#/szinkron']
    ] });

  N({ id: '2026-12-18-kezdolap-bizalom', date: '2026-12-18', title: '🧭 Könnyebb első lépés: „Hányadikos vagy?” választó, szintcímkék, megosztás; 🔒 adatvédelmi oldal; ✕ működő kilépés a párbajban',
    plus: [['+6', 'szint a kezdőlapi választóban'], ['+1', 'nagy „Kezdd itt” gomb'], ['+3', 'új oldal: Adatvédelem, Feltételek, Kapcsolat'], ['365', 'lecke megosztható előnézettel'], ['10', 'lecke nehézségi szintje javítva'], ['+35', 'helyesírási javítás (Ohm-törvény)']],
    items: [
      ['🧭 A kezdőlapon kiválaszthatod, hányadikos vagy, vagy mit tanulsz – az ehhez illő tantárgyak kerülnek előre, és egy „Kezdd itt” gomb azonnal elindít', '#/'],
      ['🏷️ Szintcímke a keresési találatokon, a leckéken és a tantárgykártyákon; a nehézség most alapszint / középszint / haladó', '#/'],
      ['🔗 Megosztás gomb a leckéken: üzenetküldőben címmel és leírással jelenik meg', '#/lecke/fizika/elektromossag'],
      ['🔒 Új Adatvédelem oldal közérthetően (gyerekeknek röviden is), a statisztika itt kikapcsolható, és minden helyi adat egy gombbal törölhető', '#/adatvedelem'],
      ['📜 Felhasználási feltételek és ✉️ Kapcsolat oldal; a láblécben név szerint', '#/kapcsolat'],
      ['⚔️ Párbaj: a Kilépés gomb most minden helyzetben működik, és alapból iskolai kérdések jönnek', '#/parbaj'],
      ['🛡️ Párbajszoba: „Biztonságban játszani” tájékoztató a becenév mellett, és bármikor elhagyható a szoba', '#/szoba'],
      ['📊 A névtelen látogatásszámlálás a Beállításokban is kikapcsolható', '#/beallitasok']
    ] });

  N({ id: '2026-12-16-modellek-fuzetek-heti', date: '2026-12-16', title: '🏆 Heti kihívás ranglistával, 🏆 bajnokság a párbajszobában, 6 új modell és 4 új képes füzet',
    plus: [['+6', 'szétszedhető modell (39 → 45)'], ['+75', 'új alkatrész-magyarázat'], ['+42', 'modellkvíz-kérdés'], ['+4', 'képes füzet (16 → 20)'], ['+70', 'füzetoldal'], ['+20', 'füzetkvíz-kérdés'], ['10 000', 'pont a heti kihívásban'], ['+19', 'kitűző (heti + szoba)']],
    items: [
      ['🏆 Heti kihívás: minden héten mindenki ugyanazt a 10 kérdést kapja – általános iskola, középiskola és egyetem szinten külön –, közös top 20 ranglistával', '#/heti'],
      ['🏆 Bajnokság a párbajszobában: 3 vagy 5 meccs ugyanabban a szobában, állás a lobbiban, a végén díjátadó dobogóval', '#/szoba'],
      ['🏅 Kitűzők a szobameccsekért (első győzelem, hibátlan meccs, bajnok …)', '#/szoba'],
      ['☕ Eszpresszógép – szivattyú, kazán, 9 bar', '#/felfedezo/eszpresszogep'],
      ['⌚ Mechanikus karóra – rugó, fogaskerekek, billegő', '#/felfedezo/karora'],
      ['🚽 WC-öblítőtartály – úszó, töltőszelep, harang, vízzár', '#/felfedezo/wc-tartaly'],
      ['🔊 Hangszóró és hangdoboz – mágnes, tekercs, membrán', '#/felfedezo/hangszoro'],
      ['🛗 Felvonó – kötél, ellensúly, fogókészülék', '#/felfedezo/felvono'],
      ['🕊️ A madár teste – üreges csontok, légzsákok, repülőizmok', '#/felfedezo/madar'],
      ['❄️ Képes füzet: Tél, hó és jég', '#/fuzetek/tel-sarkvidekek'],
      ['🐶 Képes füzet: Háziállatok és kedvencek', '#/fuzetek/haziallatok'],
      ['🤖 Képes füzet: Robotok és számítógépek', '#/fuzetek/robotok-szamitogepek'],
      ['🌷 Képes füzet: Magyarország csodái', '#/fuzetek/magyarorszag'],
      ['💡 Tudtad?: 25 ismétlődő tény összevonva, a kiegészítések megmaradtak', '#/tudtad']
    ] });

  N({ id: '2026-11-30-szoba-eredmeny', date: '2026-11-30', title: '⚔️ Párbajszoba: a kör eredménye jól látható helyen, több idő az eredményre',
    plus: [['+2 mp', 'eredményidő minden kör után (3 → 5 mp)'], ['0', 'görgetés a kapott pontokhoz']],
    items: [
      ['🏅 Minden kör után a kérdés alatt nagyban: eltaláltad-e és hány pontot kaptál, mellette minden ellenfél ✅/❌ jellel és pontszámmal', '#/szoba'],
      ['⏱️ Az eredmény 5 másodpercig látszik a következő kérdés előtt (eddig 3)', '#/szoba']
    ] });

  N({ id: '2026-11-30-menu', date: '2026-11-30', title: '☰ Új felső menü: minden fül látszik, és egy kattintással minden oldal elérhető',
    plus: [['11 / 11', 'menüfül látszik laptopon és nagy képernyőn'], ['+61', 'oldal a ☰ Menü lapon'], ['8', 'témacsoport címmel']],
    items: [
      ['☰ Asztali gépen is van Menü gomb: kinyitva az összes oldal (labor, szoba, idővonal, képletek …) egy helyen', '#/'],
      ['📐 Ami kis ablakban nem fér ki, a Menü gomb alá kerül – semmi nem lóg ki és nem tűnik el; a kereső is szélesebb lett', '#/'],
      ['🗂️ A Menü lap csoportokban, címekkel: kicsiknek → iskolai tananyag → laborok → teszt és vizsga → online és közösen → pálya és szakma → egyetem (mind a 36 kurzus)', '#/']
    ] });

  N({ id: '2026-11-30-szoba-lobbi', date: '2026-11-30', title: '⚔️ Párbajszoba: beállítás a lobbiban, visszavágó ugyanott, szintválasztó; 🎯 új rajzkereső',
    plus: [['+3', 'szint: általános iskola, középiskola, egyetem'], ['+1', 'kattintás a visszavágóhoz – mindenki marad a szobában'], ['3 / 4 / 6', 'rajzkártya szint szerint'], ['322', 'kirakható alkatrész-rajz']],
    items: [
      ['⚙️ A szobában Indítás előtt is átállítható a játékmód, a témák, a Dühöngő-fajták, a körök és az idő – a többiek élőben látják', '#/szoba'],
      ['🔁 Visszavágó ugyanabban a szobában: mindenki automatikusan visszakerül a lobbiba, nem kell újra belépni', '#/szoba'],
      ['🎓 Szint szerinti válogatás: általános iskola, középiskola (minden tantárgyból vegyesen), egyetem (témánként) – a párbajban is', '#/parbaj'],
      ['🎯 Keresd meg a rajzon! – most külön kártyákon jelenik meg 3–6 alkatrész, ki kell választani a megnevezettet; forgatható, nagyítható', '#/szoba']
    ] });

  N({ id: '2026-11-30-angol-modellek', date: '2026-11-30', title: '🇬🇧 Mind a 39 modell angolul, +688 angol Tudtad?, pályák és képletek angolul',
    plus: [['+34', 'teljesen angol modell (összesen 39)'], ['+402', 'angol rajzfelirat'], ['+688', 'angol Tudtad?-tény (összesen 800)'], ['+284', 'angol pálya- és képletleírás'], ['135', 'modellkvíz-kérdés kiegyensúlyozva'], ['13', 'tény pontosítva'], ['+34', 'angol kereshető oldal (összesen 68)']],
    items: [
      ['🧩 Mind a 39 „Mi van benne?” modell angolul: bevezető, alkatrészek, lépések, történet, kvíz, egyetemi nézet – és a rajzok feliratai is', '#/en/felfedezo/kerekpar'],
      ['💡 800 Tudtad?-tény angolul (eddig 112) – a magyar jogról, adózásról szóló 24 tény magyarul marad', '#/en/tudtad'],
      ['🧭 A 46 pálya teljes leírása és a 238 képlet magyarázata angolul, angol tizedesponttal', '#/en/palya'],
      ['✅ 135 modellkvíz-kérdésben a rossz válaszok átírva, hogy a helyes ne legyen árulkodóan a leghosszabb', '#/felfedezo/sziv'],
      ['🔎 Tényellenőrzés: friss klímaadatok (CO₂ 2024-ben kb. 424 ppm, gleccserek, Balaton 2026, áramcsúcs 8180 MW), és javítás a hálózat-, levél-, csontváz-modellben és két sporttényben', '#/tantargy/klima']
    ] });

  N({ id: '2026-11-29-melylink-angol', date: '2026-11-29', title: '⚡ Tízszer gyorsabb közvetlen linkek, 🇬🇧 angol címek és 2142 új angol kérdés',
    plus: [['11×', 'gyorsabban nyílik egy lecke- vagy modell-link lassú 3G-n (147 s → 13 s)'], ['+2142', 'angol tesztkérdés (összesen kb. 3080)'], ['+924', 'angol cím és rövid leírás'], ['+221', 'angol idővonal-esemény'], ['+60', 'angol Tudtad?-tény']],
    items: [
      ['⚡ Egy megosztott lecke-, modell- vagy füzetlink most csak a saját részét tölti le először: 4G-n kb. 1 s alatt megnyílik (eddig 9 s)', '#/lecke/fizika/newton'],
      ['⚡ Az angol kezdőlap lassú 3G-n 23 s helyett 14 s alatt jelenik meg', '#/en/'],
      ['🇬🇧 934 szakmai és 1208 általános angol tesztkérdés – angolul most már szinte minden témakörből van teszt', '#/en/teszt'],
      ['🇬🇧 Angolul a tantárgyak, leckék, modellek és alkatrészeik, kurzusok, útvonalak, füzetek és hibakeresők címei is', '#/en/'],
      ['🇬🇧 Angol idővonal (142 világtörténeti esemény teljes szöveggel), 238 képlet neve, 46 pálya leírása, 60 új Tudtad?-tény', '#/en/idovonal'],
      ['🔊 A felolvasó a lefordított címeket angol kiejtéssel olvassa', '']
    ] });

  N({ id: '2026-11-29-gyors-angol', date: '2026-11-29', title: '⚡ Négyszer gyorsabb indulás, ♿ akadálymentesség, 🇬🇧 angol tesztkérdések',
    plus: [['4,5×', 'gyorsabb kezdőlap telefonon (5,0 s → 1,1 s)'], ['−91%', 'letöltés az első képernyőig'], ['720 → 0', 'akadálymentességi hiba'], ['+942', 'angol tesztkérdés'], ['+5500', 'angol szövegrész']],
    items: [
      ['⚡ A kezdőlap 4G-n kb. 1 másodperc alatt használható (eddig 5), lassú 3G-n 10 s (eddig 75); a tananyag a háttérben töltődik', '#/'],
      ['📴 Offline: az első látogatás után minden lecke, modell és füzet internet nélkül is megnyílik', '#/nevjegy'],
      ['♿ Billentyűzettel és képernyőolvasóval is használható: fókusz, felolvasott visszajelzés, jobb kontraszt, ábraleírások', ''],
      ['🇬🇧 942 angol tesztkérdés 16 tantárgyból – angol nézetben a teszt, párbaj, Dühöngő, kártyák, Igaz vagy hamis és a felkészítő csak angol kérdést ad', '#/en/'],
      ['🇬🇧 Angolul is: jeles napok, pályaválasztás, könyvvizsgálat, szakmai szimulátorok, szabadulószoba (angol szavas zárakkal) és még sok eszköz', '']
    ] });

  N({ id: '2026-11-28-angol-fuzetek', date: '2026-11-28', title: '🇬🇧 Angolul is, 📚 8 új képes füzet, 🧩 6 új szétszedhető modell',
    plus: [['+8', 'képes füzet (összesen 16)'], ['+6', 'szétszedhető modell'], ['+1', 'Dühöngő-játékfajta'], ['+8087', 'angol szövegrész'], ['+34', 'angol kereshető oldal'], ['+1952', 'kvízkérdés javítva']],
    items: [
      ['🇬🇧 Angol nyelv: a felület, 4 tantárgy (matek, fizika, kémia, biológia), 5 modell és 38 eszköz, játék angolul is', '#/en/'],
      ['💾 Angol offline változat is letölthető', '#/nevjegy'],
      ['📚 Új képes füzetek: vulkánok, rovarok, ókori Egyiptom, növények, vonatok-autók-repülők, számok és mérés, hangok és zene, sport és a test', '#/fuzetek'],
      ['🚲 Kerékpár – váz, lánc, váltó, fékek, és mennyit gurulsz egy tekeréssel', '#/felfedezo/kerekpar'],
      ['📡 Mikrohullámú sütő – magnetron, Faraday-kalitka, és miért ne szedd szét soha', '#/felfedezo/mikrohullamu'],
      ['👂 Az emberi fül – dobhártyától a csigáig', '#/felfedezo/ful'],
      ['🌿 Növényi sejt, 🚆 villanymozdony és 🍽️ mosogatógép modell', '#/felfedezo/novenyisejt'],
      ['🔥 Dühöngő: új „Keresd meg a rajzon!” feladat – a modellek rajzán kell rábökni a kért alkatrészre', '#/szoba'],
      ['✅ 1952 kvízkérdésben a rossz válaszok átírva, hogy a helyes ne legyen árulkodóan a leghosszabb – független ellenőrzéssel', '']
    ] });

  N({ id: '2026-11-28-mitudi', date: '2026-11-28', title: '✨ Új név: MiTudi – új logó, kalauz-figura, szebb képes füzetek',
    plus: [['+1', 'új név és logó'], ['+1', 'kalauz-figura'], ['+99', 'újrarajzolt ábra a képes füzetekben'], ['+542', 'kereshető oldal a Google-nek']],
    items: [
      ['A Tudásműhely mostantól MiTudi néven fut (mitudi.hu) – a haladásod, mentéseid és linkjeid megmaradtak', '#/nevjegy'],
      ['Új logó, ikonok és egy barátságos gepárd kalauz, aki a kezdőlapon, a gyerekeknek szóló részekben és az üres oldalakon segít', '#/'],
      ['A 8 képes füzet mind a 99 ábrája újrarajzolva: árnyékolás, textúrák, pontos arányok', '#/fuzetek'],
      ['Minden tantárgy, lecke, modell és kurzus megtalálható a Google-ben is', '']
    ] });

  N({ id: '2026-11-28-hullam2', date: '2026-11-28', title: '🗺️ Térképjáték, 📕 irodalom, 🧫 biológia, 🚗 KRESZ, 🎉 kvízest és még sok más',
    plus: [['+10', 'új oldal'], ['+1', 'online játékmód (Dühöngő, 6 játékfajta)'], ['+214', 'saját KRESZ-kérdés'], ['+150', 'szakmai helyzetfeladat'], ['+12', 'kötelező olvasmány kalauza'], ['+8', 'biológiai szimuláció'], ['+8', 'többhetes projekt'], ['+54', 'jeles nap'], ['+23', 'kérdésjavítás']],
    items: [
      ['🔥 Dühöngő – vegyes online szoba: térképes tipp, számtipp, sorba rendezés, párosítás, igaz/hamis és kvíz vegyesen, élőben a barátaiddal (a párbajszobában „Játékmód: Dühöngő”)', '#/szoba'],
      ['🗺️ Térképjáték: 195 ország, Európa, megyék, folyók, hegyek – „Hol van?”, „Mi ez?”, fővárosok, térképes tipp (pl. hol volt a thermopülai csata?)', '#/terkep'],
      ['📕 Irodalmi kalauz: 12 kötelező olvasmány szereplőhálóval, cselekmény-idővonallal, értelmezéssel és kvízzel', '#/irodalom'],
      ['🧫 Biológiai szimulációk: róka–nyúl populáció, Punnett-tábla és családfák, járványmodell, természetes szelekció', '#/biosim'],
      ['🚗 KRESZ-gyakorló (214 saját kérdés, rajzos táblák és kereszteződések, vizsgamód) és szakmai próbavizsgák 18 szakmához', '#/vizsga'],
      ['🧰 Szakmai szimulátorok: multiméteres hibakeresés, OBD-II autódiagnosztika, ápolói NEWS2 esetek', '#/szakmasim'],
      ['🏕️ Táborok és projektek (8 többhetes projekt, tábor mód) és 🎉 Családi kvízest (2–8 játékos, korosztályos kérdések)', '#/projektek'],
      ['🪄 Jegyzetből kártya, 🗓️ Jeles napok naptára (kezdőlapi „Ma” kártya), 📡 RSS-hírcsatorna', '#/naptar'],
      ['🔍 5454 kérdés átnézve, 23 kétértelmű vagy hibás kérdés javítva', '']
    ] });

  N({ id: '2026-11-28-hullam1', date: '2026-11-28', title: '🎉 Nagy bővítés: kicsiknek, felnőtteknek, szülőknek – 12 új oldal, 4 új tantárgy, 8 képes füzet',
    plus: [['+12', 'új oldal'], ['+4', 'tantárgy'], ['+40', 'lecke'], ['+142', 'leckekvíz-kérdés'], ['+272', 'tesztkérdés'], ['+29', '„Tudtad?” tény'], ['+8', 'képes füzet'], ['+6', 'interaktív mese']],
    items: [
      ['📚 Miért? Hogyan? – 8 lapozható képes füzet (dinoszauruszok, emberi test, űr, lovagok, óceánok, állatok, feltalálások, időjárás), nyomtatható, matricagyűjtéssel', '#/fuzetek'],
      ['🔢 Számolás játszva (szorzótábla, fejszámolás, óra, pénz, pizzatörtek) és 📖 6 interaktív Felfedező mese', '#/szamolas'],
      ['👪 Szülői felület (mit gyakorolt a gyerek, célok, heti jelentés) és Szülőknek tantárgy', '#/szulo'],
      ['🖱️ Digitális készségek tantárgy + mini táblázatkezelő, e-mail-gyakorló, jelszómérő, adathalász-kvíz', '#/digi'],
      ['💼 Pénzügyi terv és háztartás: költségvetés, célok, nyugdíj, hitelek, energiaszámla, napelem, szigetelés', '#/penzterv'],
      ['💼 Karrier és soft skillek: interjú-szimulátor, helyzetgyakorlatok, Eisenhower-mátrix, prezentáció-időzítő', '#/karrier'],
      ['🧩 Agytorna (sudoku, mintázat, memória, téri látás, logika, napi feladvány) és ⌨️ gépelés-tanuló magyar billentyűzettel', '#/agytorna'],
      ['🔍 Kritikus gondolkodás: álhír-felismerő, érvelési hibák, félrevezető grafikonok, reklámtrükkök', '#/kritikus'],
      ['🎵 Zene (zongora, ritmus, hallás, kotta, hangszerek) és 🎨 Rajz (10 lecke lépésenként, rajzvászon)', '#/zene']
    ] });

  N({ id: '2026-11-28-osztaly', date: '2026-11-28', title: '🏫 Osztályterem – közös tanulás, látható eredmények',
    plus: [['+1', 'online osztályterem'], ['+5', 'nézet (ranglista, tantárgyak, tagok, idővonal, párbaj)']],
    items: [
      ['Hozz létre osztálytermet, és hívd meg a többieket kóddal, linkkel vagy QR-kóddal – bármennyien beléphetnek becenévvel, fiók nélkül', '#/osztaly'],
      ['A tagok eredményei automatikusan bekerülnek (tesztek, kvízek, leckék, Igaz vagy hamis, feladatmegoldó, párbajok), és mindenki látja: ranglista, tantárgyankénti bontás szinttel, tagprofil, idővonal', '#/osztaly'],
      ['Osztálytermi párbaj egy gombbal; a létrehozó átnevezhet, lezárhat, új kódot kérhet, tagot távolíthat el', '#/osztaly']
    ] });

  N({ id: '2026-11-28-szobak', date: '2026-11-28', title: '🌐 Online párbajszobák – versenyezz a barátaiddal interneten keresztül!',
    plus: [['+1', 'online játékmód'], ['+1', 'új oldal']],
    items: [
      ['Hozz létre szobát (téma, kérdésszám, gondolkodási idő), és hívd meg a barátaidat linkkel, kóddal vagy QR-kóddal – fiók nélkül, becenévvel', '#/szoba'],
      ['Mindenki ugyanazt a kérdést kapja: kijelölöd, majd „✔ Véglegesítem” – látod, ha a többiek már választottak, és onnan legfeljebb 20 mp-ed marad', '#/szoba'],
      ['Jó válasz 500 pont + gyorsasági bónusz, élő ranglista, dobogó, visszavágó – a szobák és eredmények megmaradnak', '#/szoba']
    ] });

  N({ id: '2026-11-28-teszt-magyarazat', date: '2026-11-28', title: '📝 Teszt: az előző kérdés megoldása kint marad',
    plus: [['+1', 'magyarázó panel']],
    items: [['Azonnali visszajelzés módban a kérdésszámok alatt továbblépés után is látszik az előző kérdés: a te válaszod, a helyes válasz, a „Miért?” magyarázat, link a leckéhez és egy kapcsolódó „💡 Tudtad?” érdekesség.', '#/teszt'], ['Javítva: kosárlabda-kérdés a lapos dobásról (két helyes válasza volt, félrevezető megfogalmazás).', '']] });

  N({ id: '2026-11-28-igazhamis', date: '2026-11-28', title: '⚡ Igaz vagy hamis?: sorozat-pontozás, nagy visszajelzés',
    plus: [['+1', 'játékszabály-javítás']],
    items: [['Egy hibás válasz lenullázza a pontot (a pont a jelenlegi sorozat); a rekord a leghosszabb sorozat.', '#/tanulas/igazhamis'], ['A visszajelzés ugyanannál a kérdésnél jelenik meg: hamis állításnál mindig látod az igazi választ (zölddel, ha eltaláltad, pirossal, ha nem), a helyes gomb kiszíneződik – hibánál pirosan villog. Közben az idő megáll.', '#/tanulas/igazhamis']] });

  N({ id: '2026-11-28-atlathatosag', date: '2026-11-28', title: '🤖 Átláthatóság és ✉️ hibajelzés',
    plus: [['+1', 'hibajelentő gomb minden oldalon'], ['+1', 'nyílt licenc']],
    items: [
      ['Minden oldal alján: a tartalom MI segítségével készült, ezért érdemes kritikusan kezelni. A „✉️ Hibát jelzek” gomb előre kitöltött e-mailt nyit az oldal címével – kijavítjuk!', ''],
      ['Nyílt licenc: a programkód MIT, a tananyag CC BY 4.0 – szabadon felhasználható a forrás megjelölésével', '']
    ] });

  N({ id: '2026-11-27-isa', date: '2026-11-27', title: '📊 Könyvvizsgálat: ISA-standardok, állítások, IFRS-kalkulátorok',
    plus: [['+1', 'egyetemi kurzus (ISA)'], ['+57', 'szakszó'], ['+105', 'tesztkérdés'], ['+11', 'interaktív gyakorló'], ['+7', 'kalkulátor']],
    items: [
      ['Nemzetközi könyvvizsgálati standardok (ISA): 36 standardkártya (ISA 200–720, ISQM 1–2) céllal, követelményekkel, vizsgakérdéssel, gyakori hibával', '#/egyetem/isa'],
      ['Vezetői állítások (assertionök) az ISA 315 szerint, eljárás ↔ állítás tábla 8 mérlegtételre; „Melyik állítás?” (46 helyzet), „Vouching vagy tracing?”', '#/egyetem/isa'],
      ['Lényegesség-kalkulátor (ISA 320), könyvvizsgálói jelentés döntőfa (ISA 700/705/706)', '#/egyetem/isa'],
      ['IFRS-kalkulátorok: IFRS 16 lízing, IFRS 9 ECL, IFRS 15 ügyletiár-felosztás, IAS 36 értékvesztés, IAS 12 halasztott adó, IAS 2; új: IFRS 18', '#/egyetem/msc-ifrs']
    ] });

  N({ id: '2026-11-26-tudomany', date: '2026-11-26', title: '🤖 MI, 🌍 klíma, 🧠 pszichológia, 🔭 csillagászat + képletek, játéktér, molekulák, hangos tanulás',
    plus: [['+4', 'tantárgy'], ['+40', 'lecke'], ['+133', 'leckekvíz-kérdés'], ['+276', 'tesztkérdés'], ['+45', '„Tudtad?” tény'], ['+238', 'képlet kalkulátorral'], ['+16', 'interaktív eszköz'], ['+1', 'szétszedhető modell (rakéta)'], ['+4', 'új oldal']],
    items: [
      ['Mesterséges intelligencia (10 lecke): „Tanítsd a gépet!”, neurálisháló-játszótér, „Következő szó”, „Valódi vagy MI?”', '#/tantargy/mi'],
      ['Környezet és klíma (10 lecke): energiamix-szimulátor, ökológiai lábnyom-kalkulátor, üvegházhatás-modell', '#/tantargy/klima'],
      ['Pszichológia és mentális egészség (10 lecke): segélyvonalak, légzőgyakorlat, hangulatnapló, gondolatcsapda-kvíz, halogatás-tervező', '#/tantargy/pszichologia'],
      ['Csillagászat és űr (10 lecke): mozgó Naprendszer, pályaszimulátor, Hold-fázisok, égbolttérkép, hordozórakéta-modell', '#/tantargy/csillagaszat'],
      ['Képletgyűjtemény: 238 képlet, bármelyik betűt kiszámolja, mértékegység-váltással és lépésekkel', '#/kepletek'],
      ['Fizikai játéktér: homokozó, ferde hajítás célba, ütközések, hídépítő, Newton-bölcső, holdraszállás', '#/jatekter'],
      ['Molekulaépítő: 119 felismert molekula 3D-ben, 32 kihívás, izomerkereső, 41 reakcióegyenlet', '#/molekula'],
      ['Hangos tanulás: minden lecke podcastként, felolvasott kvízzel, lejátszási listákkal', '#/hangos']
    ] });

  N({ id: '2026-11-26-statisztika', date: '2026-11-26', title: '📊 Névtelen látogatásszámlálás',
    plus: [['+1', 'kikapcsolható beállítás']],
    items: [['A weboldal névtelenül, süti nélkül számolja, melyik oldalt hányan nézik meg (a haladásod soha nem kerül bele). Kikapcsolható a Letöltés és használat oldalon.', '#/nevjegy']] });

  N({ id: '2026-11-26-erettsegi', date: '2026-11-26', title: '🎓 Érettségi, 💻 programozás, 🔐 szabadulószoba, 🕰️ idővonal',
    plus: [['+211', 'érettségi-szerű feladat (13 próbasor)'], ['+29', 'programozási feladat'], ['+4', 'szabadulószoba (24 rejtvény)'], ['+221', 'történelmi esemény'], ['+8', 'történelmi térkép'], ['+9', 'új oldal']],
    items: [
      ['Érettségi próbavizsgák: matek, fizika, kémia, biológia, történelem, informatika – időre, pontozással, érdemjeggyel, javítókulccsal, nyomtatható', '#/erettsegi'],
      ['Programozás játszva: 14 robotos pálya + 15 algoritmus-feladat, lépésenkénti futtatás változókkal', '#/kodolas'],
      ['Szabadulószoba: 4 szoba (labor, tengeralattjáró, időgép, könyvtár), a lakatokat tananyaggal nyitod', '#/szabadulo'],
      ['Történelmi idővonal (221 esemény, 4 sáv) és 8 vázlatos térkép (honfoglalás, felfedezések, világháborúk…), „Rakd sorba!” játék', '#/idovonal'],
      ['Gyengepont-térkép és hibanapló: hol hibázol a legtöbbet, és mit gyakorolj', '#/gyengepontok'],
      ['Magyarázd el! – a saját magyarázatodra visszajelzést kapsz (Feynman-technika)', '#/magyarazd'],
      ['Nyomtatható jegyzetfüzet bármely tantárgyból', '#/fuzet'],
      ['Haladás átvitele másik eszközre fiók nélkül: link vagy QR-kód, összefésüléssel', '#/szinkron'],
      ['Új színtémák, magas kontraszt, csökkentett mozgás a Beállításokban', '#/beallitasok']
    ] });

  N({ id: '2026-11-26-szakmak', date: '2026-11-26', title: '🧰 Új szakmák, hétköznapi túlélőtudás, új modellek',
    plus: [['+5', 'tantárgy'], ['+46', 'lecke'], ['+166', 'leckekvíz-kérdés'], ['+326', 'tesztkérdés'], ['+3', 'szétszedhető modell (37 alkatrész)'], ['+30', '„Tudtad?” tény'], ['+20', 'tényjavítás']],
    items: [
      ['Hétköznapi túlélőtudás (14 lecke): elsősegély, háztartási javítások, albérlet, fogyasztóvédelem, csalások…', '#/tantargy/tulelotudas'],
      ['Fodrász és kozmetikus (8 lecke)', '#/tantargy/fodrasz'],
      ['Ápolás és egészségügyi alapok (8 lecke)', '#/tantargy/apolas'],
      ['Logisztika és raktározás (8 lecke)', '#/tantargy/logisztika'],
      ['Pék és cukrász (8 lecke)', '#/tantargy/pek'],
      ['Új modellek: mosógép, drón, 3D nyomtató', '#/felfedezo'],
      ['Tényellenőrzés: 2026-os adó- és támogatási adatok frissítve (pl. Wekerle Plusz, 0%-os gyógyszer-áfa), sportadatok', '']
    ] });

  N({ id: '2026-11-26-muhely', date: '2026-11-26', title: '🛠 Interaktív műhely: feladatmegoldó, labor, párbaj, szimulátorok',
    plus: [['+21', 'lépésenkénti feladattípus'], ['+10', 'labor-kísérlet'], ['+6', 'szétszedhető modell (76 alkatrész)'], ['+3', 'gazdasági szimulátor'], ['+46', 'szakma-profil'], ['+1', 'áramkör-labor'], ['+9', 'új oldal']],
    items: [
      ['Lépésenkénti feladatmegoldó: 21 feladattípus matekból, fizikából, kémiából és pénzügyből, 3 szinten – tippek, lépésenként kibontható megoldás, végtelen új feladat', '#/feladatok'],
      ['Virtuális labor: inga, rugó, fénytörés, lencse, interferencia, titrálás, pH-skála, gáztörvények, úszás, olvadás–forrás', '#/labor'],
      ['Áramkör-labor: építs áramkört telepből, izzóból, LED-ből, kapcsolóból, és mérj', '#/aramkor'],
      ['Új modellek: repülőgép, emberi csontváz, vulkán, hűtőszekrény, robotporszívó, otthoni hálózat és internet', '#/felfedezo'],
      ['Gazdasági szimulátorok: tőzsdejáték, saját vállalkozás, családi költségvetés', '#/szimulatorok'],
      ['Pályaorientáció: érdeklődés-teszt és 46 szakma bemutatása', '#/palya'],
      ['Okos ismétlés: a rosszul megválaszolt kérdések a megfelelő napon visszajönnek', '#/ismetles'],
      ['Párbaj: kvízcsata két játékosnak egy telefonon, vagy kihívó link a barátodnak', '#/parbaj'],
      ['Saját kérdések és kártyák: írd meg, tanuld, nyomtasd, oszd meg linkként', '#/sajat']
    ] });

  N({ id: '2026-11-26-kenyelem', date: '2026-11-26', title: '📱 Telefonos menü, akadálymentesség, gyorsabb betöltés',
    plus: [['+1', 'alsó menüsor telefonon'], ['+5', 'akadálymentességi beállítás'], ['~2,5×', 'gyorsabb első betöltés']],
    items: [
      ['Telefonon alul menüsor (Kezdőlap, Keresés, Teszt, Tanulás, Menü) – mint egy appban', '#/'],
      ['Diszlexiabarát betű, nagyobb sorköz, olvasóvonalzó, egész oldal felolvasása, aláhúzott linkek', '#/beallitasok'],
      ['A kezdőlap azonnal megjelenik, a nagy adatcsomagok a háttérben töltődnek (mobilnet-szimulációban 9,3 s → 3,6 s)', '']
    ] });

  N({ id: '2026-11-25-frissites', date: '2026-11-25', title: '🔄 Mindig a friss változat töltődik be',
    plus: [['+1', 'javítás']],
    items: [['Ha van internet, az oldal mindig a legújabb változatot tölti be (telefonon is); internet nélkül a tárolt változat működik tovább.', '']] });

  N({ id: '2026-11-25-motorsport', date: '2026-11-25', title: '🏁 Motorsport, 👩‍🏫 tanárok, 🏋️ edzők',
    plus: [['+3', 'tantárgy'], ['+27', 'lecke'], ['+840', 'tesztkérdés'], ['+36', '„Tudtad?” tény'], ['+2', 'interaktív eszköz'], ['+3', 'új oldal']],
    items: [
      ['Setup-szimulátor: 25 állítható beállítás egy versenyautón (guminyomás, dőlésszög, szárnyak, rugók…), mindegyiknél előnyök és hátrányok, köridő, egyensúly, gumihő', '#/setup'],
      ['Motorsport-szerelő és versenymérnök tantárgy (9 lecke)', '#/tantargy/motorsport'],
      ['Tanároknak oldal: minden tanári eszköz egy helyen + ötletek az órára', '#/tanaroknak'],
      ['Tanári módszertan és pedagógia tantárgy (9 lecke)', '#/tantargy/tanari'],
      ['Edzőknek oldal edzésterhelés-kalkulátorral (sRPE, ACWR)', '#/edzoknek'],
      ['Edzői ismeretek tantárgy (9 lecke)', '#/tantargy/edzo']
    ] });

  N({ id: '2026-11-25-ujdonsagok', date: '2026-11-25', title: '🆕 Újdonságok oldal',
    plus: [['+1', 'oldal (ez)']],
    items: [['Itt látod mindig, mi került fel legutóbb – közvetlen linkekkel. A menüben és a kezdőlapon jelzés mutatja, ha van még meg nem nézett újdonság.', '#/ujdonsagok']] });

  N({ id: '2026-11-25-kereses', date: '2026-11-25', title: '🔎 Keresés a választólistákban',
    plus: [['+6', 'kereshető lista']],
    items: [
      ['Tesztközpont: keresés tantárgyra, témára és a kérdések szövegében', '#/teszt'],
      ['Vizsgafelkészítő, Kérdés-összeállító, Tanulássegéd: minden választólista fölött kereső', '#/tanulas']
    ] });

  N({ id: '2026-11-25-msc', date: '2026-11-25', title: '🎓 MSc – mesterképzés',
    plus: [['+14', 'MSc-kurzus'], ['+435', 'MSc-szakszó'], ['+302', 'új BSc-szakszó'], ['+1', 'Kérdés-összeállító']],
    items: [
      ['Informatika: Gépi tanulás, Elosztott rendszerek, Kriptográfia és IT-biztonság', '#/egyetem'],
      ['Villamosmérnök: Teljesítményelektronika, Beágyazott rendszerek, Haladó irányítástechnika', '#/egyetem'],
      ['Matematika: Numerikus módszerek, Optimalizálás, Sztochasztikus folyamatok', '#/egyetem'],
      ['Gazdaság: Haladó vállalati pénzügyek, IFRS, Kontrolling', '#/egyetem'],
      ['Élettudomány: Élettan és kórélettan, Molekuláris biológia és farmakológia', '#/egyetem'],
      ['Mind a 21 BSc-kurzus bővült (13–16 új, időtálló fogalom kurzusonként)', '#/egyetem'],
      ['Kérdés-összeállító: keresés az összes kérdés között, kosár, vizsga, nyomtatható dolgozat', '#/osszeallito']
    ] });

  N({ id: '2026-11-25-egyszeru', date: '2026-11-25', title: '🎒 Egyetem egyszerűen + 📚 Tanulássegéd',
    plus: [['+567', 'egyszerű magyarázat'], ['+5', 'tanulási eszköz'], ['+6', 'nyelv'], ['+16', 'B1-egység']],
    items: [
      ['Iskolai nézetben minden egyetemi szakszó elöl egyszerű, szakszó nélküli magyarázatot kap', '#/egyetem'],
      ['Tanulássegéd: írd le fejből, gondolattérkép, Igaz vagy hamis?, fogalomkitaláló, Pomodoro', '#/tanulas'],
      ['Új nyelvek: finn, lengyel, holland, svéd, török, görög; angol és német B1', '#/nyelvek']
    ] });

  N({ id: '2026-11-25-nyelvek2', date: '2026-11-25', title: '🗣️ Kínai, koreai, portugál + Gyengéim gyakorlása',
    plus: [['+3', 'nyelv'], ['+2', 'ismétlő mód'], ['+3', 'kitűző']],
    items: [['Kínai (pinjinnel), koreai (hangullal), portugál; „Gyengéim gyakorlása” és „Vegyes ismétlés”', '#/nyelvek']] });

  N({ id: '2026-11-24-felnott', date: '2026-11-24', title: '🧭 Felnőtt élet + pénzügyi kurzusok',
    plus: [['+3', 'tantárgy'], ['+4', 'egyetemi kurzus'], ['+3', 'kalkulátor'], ['+2', 'tanulási útvonal']],
    items: [
      ['Pénz a mindennapokban (ÁFA, SZJA-bevallás, bérpapír, bank, megtakarítás…)', '#/tantargy/penz-mindennap'],
      ['Hivatalos ügyek és a munka világa', '#/tantargy/felnott-elet'],
      ['Önálló élet és háztartás', '#/tantargy/haztartas'],
      ['Számvitel, Könyvvizsgálat, Vállalati pénzügyek, Adózás', '#/egyetem']
    ] });

  N({ id: '2026-11-24-edzes', date: '2026-11-24', title: '🏋️ Így edzenek a legjobbak',
    plus: [['+111', 'edzéstitok'], ['+1', 'témaszűrő']],
    items: [['Ronaldo, Curry, Phelps, Kipchoge, Verstappen és még sokan – tudományos magyarázattal', '#/sport']] });

  N({ id: '2026-11-24-sport-nyelv', date: '2026-11-24', title: '⚽ Sport és 🗣️ nyelvek',
    plus: [['+1', 'tantárgy (9 lecke)'], ['+193', 'sportos tény'], ['+1', 'F1-modell'], ['+7', 'nyelv']],
    items: [
      ['Sport és tudomány: 17 sportág, kedvenc sportolók keresése', '#/sport'],
      ['Szétszedhető Forma–1-es autó', '#/felfedezo/f1-auto'],
      ['Játékos nyelvtanulás: angol, német, spanyol, francia, olasz, japán, orosz', '#/nyelvek']
    ] });

  N({ id: '2026-11-24-tudtad', date: '2026-11-24', title: '💡 Tudtad? és szakmai réteg',
    plus: [['+321', '„Tudtad?” tény'], ['+100', 'lecke egyetemi/szakmai réteggel']],
    items: [['Meglepő, de igaz tények mindenről, minden leckéhez', '#/tudtad']] });
})();
