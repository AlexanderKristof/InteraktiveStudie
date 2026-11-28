/* 📅 Szezonális tartalom: ünnepek, évfordulók, világnapok és évszakok (#/naptar, #/naptar/<id>).
 * A dátum alapján a kezdőlapra kártya kerül (S.seasonalCard()): rövid ismertető, 3 link a meglévő tartalomra
 * (lecke, „Tudtad?” tény, idővonal-esemény, képes füzet) és egy 3 kérdéses mini-kvíz.
 * Dátumok: 'HH-NN' vagy 'HH-NN..HH-NN'; mozgó ünnepek: húsvét (Gergely-naptári számítás), „május első vasárnapja”,
 * advent, Nobel-hét; napfordulók és napéjegyenlőségek csillagászati számítással (Meeus, magyar idő szerint).
 * Linkek: 'l:tantárgy/lecke', 'e:idővonal-esemény-id', 'f:tény-id', 'k:füzet-id'. Kvíz: [kérdés, [helyes, rossz, rossz, rossz], magyarázat]. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  var D = [
    { id: 'ujev', ico: '🎆', t: 'Újév', w: '01-01',
      d: 'Kezdődik az új év! A naptárunkat Gergely-naptárnak hívják: 1582-ben vezették be XIII. Gergely pápa rendeletére. Négyévente szökőév van, ilyenkor február 29 napos.',
      u: 'A Gergely-féle reform 1582-ben tíz napot hagyott ki (október 4. után október 15. következett), és finomította a szökőévszabályt: a százzal osztható évek csak akkor szökőévek, ha 400-zal is oszthatók. Így az átlagos naptári év 365,2425 nap, közel a tropikus évhez.',
      l: ['e:m45-a-julian-naptar', 'f:oktoberi-forradalom-november', 'l:foldrajz/terkep', 'l:csillagaszat/egbolt'],
      q: [['Hány napos egy szökőév?', ['366', '365', '364', '360'], 'Szökőévben február 29 napos, így az év 366 napos.'],
        ['Melyik év NEM volt szökőév a Gergely-naptár szerint?', ['1900', '2000', '2024', '1600'], 'A százzal osztható évek csak akkor szökőévek, ha 400-zal is oszthatók: 1900 nem az, 2000 és 1600 igen.'],
        ['Melyik pápa rendeletére vezették be 1582-ben a ma használt naptárt?', ['XIII. Gergely', 'II. Szilveszter', 'XXIII. János', 'II. János Pál'], 'Róla kapta a nevét a Gergely-naptár.']] },
    { id: 'kultura', ico: '🎼', t: 'A magyar kultúra napja', w: '01-22',
      d: 'Kölcsey Ferenc 1823. január 22-én fejezte be a Himnusz kéziratát. Ezért ezen a napon a magyar kultúrát ünnepeljük: verseket, zenét, könyveket, népművészetet.',
      u: 'A Himnusz alcíme „a magyar nép zivataros századaiból”; Erkel Ferenc 1844-ben pályázaton nyert zenéjével vált közismertté. Ünnepként 1989 óta tartjuk, és csak az 1989-es alkotmánymódosítás rögzítette nemzeti himnuszként.',
      l: ['e:1823-kolcsey-ferenc-himnusz', 'f:himnusz-1989', 'l:magyar/irodalom-alapok', 'e:1836-vorosmarty-mihaly-szozat'],
      q: [['Ki írta a Himnuszt?', ['Kölcsey Ferenc', 'Vörösmarty Mihály', 'Petőfi Sándor', 'Arany János'], 'Kölcsey Ferenc 1823-ban írta.'],
        ['Ki szerezte a Himnusz zenéjét?', ['Erkel Ferenc', 'Liszt Ferenc', 'Kodály Zoltán', 'Bartók Béla'], 'Erkel Ferenc zenéje 1844-ben nyert pályázatot.'],
        ['Melyik évben fejezte be Kölcsey a Himnusz kéziratát?', ['1823', '1848', '1836', '1867'], 'A kézirat dátuma: 1823. január 22.']] },
    { id: 'holokauszt', ico: '🕯️', t: 'A holokauszt nemzetközi emléknapja', w: '01-27',
      d: 'Ezen a napon a holokauszt áldozataira emlékezünk. 1945. január 27-én szabadították fel az auschwitz-birkenaui tábort. Emlékezni azért fontos, hogy ilyen soha többé ne történhessen meg.',
      u: 'Az ENSZ Közgyűlése 2005-ben nyilvánította emléknappá. Magyarországon április 16-án is emlékezünk: 1944-ben ezen a napon kezdődött a gettósítás. A magyarországi deportálások 1944 május–júliusában zajlottak, a meggyilkoltak száma több százezer.',
      l: ['e:1944-a-magyarorszagi-holokauszt', 'l:tortenelem/huszadik-szazad', 'e:1942-a-wannsee-i-konferencia', 'l:tori-alap/huszadik-szazad'],
      q: [['Melyik tábort szabadította fel a szovjet hadsereg 1945. január 27-én?', ['Auschwitz-Birkenau', 'Dachau', 'Buchenwald', 'Bergen-Belsen'], 'Ennek emlékére lett január 27. a nemzetközi emléknap.'],
        ['Melyik nemzetközi szervezet nyilvánította január 27-ét a holokauszt nemzetközi emléknapjává?', ['az ENSZ', 'a NATO', 'a Nemzetközi Olimpiai Bizottság', 'a Vöröskereszt'], 'Az ENSZ Közgyűlése 2005-ben.'],
        ['Melyik napon emlékezünk Magyarországon a holokauszt magyarországi áldozataira?', ['április 16-án', 'március 15-én', 'október 23-án', 'augusztus 20-án'], '1944. április 16-án kezdődött a gettósítás.']] },
    { id: 'vizes-elohelyek', ico: '🦆', t: 'A vizes élőhelyek világnapja', w: '02-02',
      d: 'A mocsarak, lápok, nádasok és tavak sok állatnak és növénynek adnak otthont, és úgy tárolják a vizet, mint egy szivacs. 1971. február 2-án írták alá a védelmükről szóló egyezményt.',
      u: 'A ramszari egyezmény (Irán, 1971) az első nemzetközi természetvédelmi egyezmények egyike; Magyarország is tagja. A vizes élőhelyek a szénmegkötésben és az árvízvédelemben is kulcsszerepűek.',
      l: ['l:bio-alap/okologia', 'l:foldrajz/vizburok', 'f:goda-11-nap', 'k:allatok'],
      q: [['Melyik városban írták alá 1971-ben a vizes élőhelyek védelméről szóló egyezményt?', ['Ramszarban', 'Genfben', 'Párizsban', 'Kiotóban'], 'Ezért hívják ramszari egyezménynek.'],
        ['Melyik NEM vizes élőhely?', ['a homoksivatag', 'a láp', 'a mocsár', 'a nádas'], 'A sivatagban szinte nincs víz.'],
        ['Miért fontosak a vizes élőhelyek?', ['Sok élőlénynek adnak otthont, és tárolják a vizet', 'Mert ott terem a legtöbb búza', 'Mert ott nincs élet', 'Mert sós a vizük'], 'Úgy tárolják a vizet, mint egy szivacs, és rengeteg madár, hal, rovar él bennük.']] },
    { id: 'nok-tudomany', ico: '🔬', t: 'Nők és lányok a tudományban', w: '02-11',
      d: 'Ezen a napon a tudós nőket ünnepeljük. Marie Curie két Nobel-díjat is kapott, Karikó Katalin pedig 2023-ban orvosi Nobel-díjat. A tudomány mindenkié!',
      u: 'Az ENSZ 2015-ben nyilvánította a nemzetközi nappá. Marie Curie 1903-ban fizikai, 1911-ben kémiai Nobel-díjat kapott (a radioaktivitás kutatásáért, illetve a polónium és a rádium felfedezéséért); Karikó Katalin Drew Weissmannal a módosított mRNS-ért részesült a díjban.',
      l: ['e:2023-kariko-katalin-es-krausz-feren', 'l:fizika/atom', 'l:kemia/atom-periodusos', 'f:mi-nobel-2024'],
      q: [['Ki kapott két különböző tudományterületen (fizika, kémia) Nobel-díjat?', ['Marie Curie', 'Lise Meitner', 'Rosalind Franklin', 'Ada Lovelace'], '1903-ban fizikai, 1911-ben kémiai Nobel-díjat kapott.'],
        ['Melyik elemet fedezte fel Marie Curie a férjével?', ['a polóniumot', 'az oxigént', 'a héliumot', 'a vasat'], 'A polóniumot és a rádiumot fedezték fel.'],
        ['Melyik magyar kutatónő kapott 2023-ban orvosi Nobel-díjat?', ['Karikó Katalin', 'Szabó Magda', 'Polgár Judit', 'Egerszegi Krisztina'], 'Az mRNS-alapú vakcinák alapjainak kidolgozásáért.']] },
    { id: 'darwin', ico: '🐢', t: 'Darwin-nap', w: '02-12',
      d: 'Charles Darwin 1809. február 12-én született. Rájött, hogy az élőlények lassan, nagyon sok nemzedék alatt változnak, és a környezetükhöz jobban illők maradnak fenn.',
      u: 'A fajok eredete 1859-ben jelent meg. A természetes szelekció elméletét Alfred Russel Wallace tőle függetlenül is megfogalmazta; a modern szintézis a 20. században kapcsolta össze a genetikával.',
      l: ['e:1859-darwin-a-fajok-eredete', 'l:biologia/evolucio-okologia', 'l:bio-alap/rendszerezes', 'k:allatok'],
      q: [['Melyik könyvében írta le Darwin a természetes kiválasztódás elméletét?', ['A fajok eredete', 'Principia', 'Hitel', 'A csillagok hírnöke'], 'A fajok eredete 1859-ben jelent meg.'],
        ['Melyik szigetcsoporton figyelte meg Darwin a pintyeket és az óriásteknősöket?', ['a Galápagos-szigeteken', 'a Kanári-szigeteken', 'Hawaiin', 'az Azori-szigeteken'], 'A Beagle hajóval járt ott.'],
        ['Mit jelent a természetes kiválasztódás?', ['A környezethez jobban illő élőlények több utódot hagynak', 'Az ember kiválasztja a legszebb állatokat', 'Minden élőlény egyforma marad', 'Az állatok maguk döntik el, hogyan változnak'], 'Nemzedékről nemzedékre így változik egy faj.']] },
    { id: 'anyanyelv', ico: '🗣️', t: 'Az anyanyelv nemzetközi napja', w: '02-21',
      d: 'Az anyanyelvünk az a nyelv, amelyen először megtanultunk beszélni. A magyar nyelv nagyon régi: a Halotti beszéd több mint 800 éves!',
      u: 'Az UNESCO 1999-ben hirdette meg, 2000 óta tartják; a dátum a bangladesi nyelvi mozgalom 1952-es áldozataira emlékeztet. A magyar az uráli nyelvcsalád finnugor ágához tartozik.',
      l: ['f:halotti-beszed', 'e:1193-a-halotti-beszed', 'l:magyar/hangok', 'l:magyar/helyesiras'],
      q: [['Melyik a legrégebbi összefüggő magyar nyelvű szövegünk?', ['a Halotti beszéd', 'az Ómagyar Mária-siralom', 'a Himnusz', 'a Toldi'], 'A 12. század végén írták le.'],
        ['Hány magánhangzó van a magyar ábécében?', ['14', '5', '9', '12'], 'a, á, e, é, i, í, o, ó, ö, ő, u, ú, ü, ű – összesen 14.'],
        ['Melyik nyelvcsaládba tartozik a magyar?', ['az uráli (finnugor) nyelvcsaládba', 'az indoeurópai nyelvcsaládba', 'a török nyelvcsaládba', 'a szláv nyelvcsaládba'], 'Legközelebbi rokonai a hanti és a manysi.']] },
    { id: 'kommunizmus', ico: '🕯️', t: 'A kommunizmus áldozatainak emléknapja', w: '02-25',
      d: 'Ezen a napon azokra emlékezünk, akiket a kommunista diktatúra idején bebörtönöztek, elhurcoltak vagy megöltek. 1947. február 25-én tartóztatták le Kovács Bélát, a legnagyobb párt főtitkárát.',
      u: 'Az Országgyűlés döntése alapján 2000 óta emléknap. Kovács Béla (Független Kisgazdapárt) letartóztatása a szovjet hatóságok részéről a többpártrendszer felszámolásának jelképe lett; a teljes hatalomátvétel 1948–49-ben zajlott le.',
      l: ['e:1948-kommunista-hatalomatvetel', 'l:tortenelem/huszadik-szazad', 'e:1956-az-1956-os-forradalom-es-szaba', 'l:allampolgari/allam-demokracia'],
      q: [['Kit tartóztattak le a szovjet hatóságok 1947. február 25-én?', ['Kovács Bélát', 'Nagy Imrét', 'Rákosi Mátyást', 'Kossuth Lajost'], 'A Független Kisgazdapárt főtitkárát.'],
        ['Melyik évben tört ki Magyarországon a forradalom a kommunista diktatúra ellen?', ['1956-ban', '1848-ban', '1989-ben', '1945-ben'], '1956. október 23-án.'],
        ['Melyik évben tartották a rendszerváltás első szabad országgyűlési választását?', ['1990-ben', '1989-ben', '1956-ban', '2004-ben'], '1990 tavaszán.']] },
    { id: 'nonap', ico: '💐', t: 'Nemzetközi nőnap', w: '03-08',
      d: 'Március 8-án a nőket köszöntjük, és arra emlékezünk, hogy hosszú küzdelem kellett az egyenlő jogokért: hogy a nők is tanulhassanak, szavazhassanak, és ugyanannyit keressenek.',
      u: 'A nap a 20. század eleji munkásnő-mozgalmakból nőtt ki; az ENSZ az 1970-es évek óta ünnepli. Témái ma: egyenlő bérezés, a nők elleni erőszak megszüntetése, részvétel a döntéshozatalban.',
      l: ['l:allampolgari/jogok', 'e:1945-megalakul-az-ensz', 'f:kajak-kozak-hat-arany', 'l:tori-alap/huszadik-szazad'],
      q: [['Melyik napon van a nemzetközi nőnap?', ['március 8-án', 'május 1-jén', 'március 15-én', 'június 1-jén'], 'Minden évben március 8-án.'],
        ['Melyik magyar kajakozó nyert egyetlen olimpián egyesben, kettesben és négyesben is aranyat?', ['Kozák Danuta', 'Egerszegi Krisztina', 'Hosszú Katinka', 'Szilágyi Áron'], 'Erre előtte egyetlen nő sem volt képes.'],
        ['Melyik nemzetközi szervezet tartja számon világnapként a nőnapot?', ['az ENSZ', 'a FIFA', 'a NATO', 'az OPEC'], 'Az ENSZ az 1970-es évek óta ünnepli.']] },
    { id: 'pi', ico: '🥧', t: 'Pi-nap', w: '03-14',
      d: 'Az amerikai dátumírásban március 14. így néz ki: 3/14 – ez a π első számjegyei! A π azt mutatja meg, hányszor hosszabb egy kör kerülete az átmérőjénél: kb. 3,14-szer. Ezen a napon született Einstein is.',
      u: 'A π irracionális és transzcendens szám (Lindemann, 1882), ezért a kör négyszögesítése körzővel és vonalzóval lehetetlen. Albert Einstein 1879. március 14-én született; az UNESCO 2019-ben a matematika nemzetközi napjává is nyilvánította.',
      l: ['l:mat-alap/meres-geometria', 'e:1905-einstein-relativitaselmelete', 'f:gps-relativitas', 'l:matematika/pitagorasz'],
      q: [['Mennyi a π értéke két tizedesjegyre kerekítve?', ['3,14', '3,41', '2,71', '1,62'], 'π ≈ 3,14159…'],
        ['Hogyan számoljuk ki a kör kerületét, ha a sugara r?', ['K = 2 · r · π', 'K = r² · π', 'K = 4 · r', 'K = r · r'], 'Az r² · π a kör területe.'],
        ['Melyik híres tudós született 1879. március 14-én?', ['Albert Einstein', 'Isaac Newton', 'Marie Curie', 'Galileo Galilei'], 'A relativitáselmélet megalkotója.']] },
    { id: 'marcius15', ico: '🇭🇺', t: 'Nemzeti ünnep – 1848. március 15.', w: '03-15',
      d: '1848. március 15-én Pesten forradalom tört ki. A márciusi ifjak kinyomtatták a 12 pontot és Petőfi Nemzeti dalát – cenzúra nélkül! Kokárdát tűzünk: piros, fehér, zöld.',
      u: 'A pesti forradalom a „népek tavasza” része volt; a pozsonyi diéta ezután fogadta el az áprilisi törvényeket (jobbágyfelszabadítás, felelős kormány, közteherviselés). A szabadságharc 1849 nyaráig tartott.',
      l: ['e:1848-forradalom-pesten', 'f:marcius-15-nyomda', 'l:tortenelem/forradalom-1848', 'l:magyar/petofi-arany'],
      q: [['Melyik verset szavalta el Petőfi Sándor 1848. március 15-én?', ['a Nemzeti dalt', 'a Szózatot', 'a Himnuszt', 'a Toldit'], '„Talpra magyar, hí a haza!”'],
        ['Hány pontból állt a márciusi ifjak követeléseinek listája?', ['12', '10', '15', '21'], 'A „12 pont” első követelése a sajtószabadság volt.'],
        ['Melyik nyomdában nyomtatták ki a 12 pontot és a Nemzeti dalt?', ['Landerer és Heckenast nyomdájában', 'Gutenberg nyomdájában', 'Hess András nyomdájában', 'a vizsolyi nyomdában'], 'Cenzúra nélkül, a nép nevében.']] },
    { id: 'tavaszi-ej', ico: '🌱', t: 'Tavaszi napéjegyenlőség', w: 'astro:0',
      d: 'Ma a nappal és az éjszaka nagyjából egyforma hosszú. Kezdődik a csillagászati tavasz: innentől a nappalok hosszabbak, mint az éjszakák.',
      u: 'A napéjegyenlőség az a pillanat, amikor a Nap látszólagos útja (az ekliptika) átmetszi az égi egyenlítőt. Az évszakokat a Föld forgástengelyének kb. 23,4°-os ferdesége okozza, nem a Nap–Föld távolság változása.',
      l: ['l:termeszet/fold-naprendszer', 'l:csillagaszat/egbolt', 'f:klima-legzo-gorbe', 'k:idojaras'],
      q: [['Mi igaz a napéjegyenlőség napján?', ['A nappal és az éjszaka közel egyforma hosszú', 'Ez az év leghosszabb nappala', 'Ez az év legrövidebb nappala', 'Ilyenkor mindig napfogyatkozás van'], 'Innen kapta a nevét.'],
        ['Mi okozza az évszakok váltakozását?', ['A Föld forgástengelyének ferdesége', 'Az, hogy a Föld hol közelebb, hol messzebb van a Naptól', 'A Hold vonzása', 'A szelek iránya'], 'A ferde tengely miatt hol az északi, hol a déli félteke kap több napfényt.'],
        ['Melyik hónapban van a tavaszi napéjegyenlőség az északi féltekén?', ['márciusban', 'áprilisban', 'februárban', 'júniusban'], 'Március 20-a körül.']] },
    { id: 'viz', ico: '💧', t: 'A víz világnapja', w: '03-22',
      d: 'Víz nélkül nincs élet. A Föld nagy részét víz borítja, de ennek csak kis része iható édesvíz – ezért vigyázzunk rá: zárjuk el a csapot fogmosás közben!',
      u: 'Az ENSZ 1993 óta tartja. A Föld vízkészletének kb. 97%-a sós; az édesvíz nagy része jégben és felszín alatti vízben van, a folyók és tavak vize a teljes készletnek csak töredéke.',
      l: ['l:foldrajz/vizburok', 'f:csopogo-csap', 'l:haztartas/energiatakarekossag', 'k:oceanok'],
      q: [['Kb. mekkora része édesvíz a Föld teljes vízkészletének?', ['kb. 3%', 'kb. 50%', 'kb. 30%', 'kb. 97%'], 'A többi, kb. 97% sós tengervíz.'],
        ['Mi a víz kémiai képlete?', ['H₂O', 'CO₂', 'O₂', 'NaCl'], 'Két hidrogén- és egy oxigénatom.'],
        ['Hány °C-on forr a tiszta víz tengerszinti légnyomáson?', ['100 °C-on', '50 °C-on', '0 °C-on', '200 °C-on'], '0 °C-on fagy, 100 °C-on forr.']] },
    { id: 'meteo', ico: '⛅', t: 'A meteorológiai világnap', w: '03-23',
      d: 'Az időjárás-jelentés mögött rengeteg mérés van: hőmérséklet, légnyomás, szél, csapadék. Ma a meteorológusokat ünnepeljük, akik megmondják, kell-e esernyő.',
      u: 'A Meteorológiai Világszervezet (WMO) egyezménye 1950. március 23-án lépett hatályba. A modern előrejelzés numerikus modelleken alapul: a légkör fizikai egyenleteit szuperszámítógépek oldják meg.',
      l: ['l:foldrajz/legkor', 'k:idojaras', 'f:villam-tavolsag-szamolas', 'l:klima/bizonyitekok'],
      q: [['Mivel mérjük a légnyomást?', ['barométerrel', 'hőmérővel', 'csapadékmérővel', 'szélkakassal'], 'A barométer mutatja a légnyomás változását.'],
        ['Ha a villám után 3 másodperccel hallod a dörgést, kb. milyen messze csapott le?', ['kb. 1 km-re', 'kb. 100 m-re', 'kb. 10 km-re', 'kb. 3 km-re'], 'A hang kb. 340 m/s sebességű, 3 másodperc alatt kb. 1 km-t tesz meg.'],
        ['Melyik felhőből lesz zivatar?', ['a zivatarfelhőből (cumulonimbus)', 'a pehelyfelhőből (cirrus)', 'a fátyolfelhőből (cirrostratus)', 'a bárányfelhőből (altocumulus)'], 'A tornyosuló, üllő alakú zivatarfelhő hoz villámot és záport.']] },
    { id: 'gyermekkonyv', ico: '📚', t: 'A gyermekkönyvek nemzetközi napja', w: '04-02',
      d: 'Hans Christian Andersen, a híres meseíró 1805. április 2-án született. Ezen a napon a gyerekkönyveket ünnepeljük – olvass ma egy jó mesét!',
      u: 'A napot az IBBY (Gyermekkönyvek Nemzetközi Szövetsége) kezdeményezte 1967-ben; ugyancsak az IBBY adja a Hans Christian Andersen-díjat, a gyermekirodalom legrangosabb nemzetközi elismerését.',
      l: ['l:magyar/irodalom-alapok', 'e:1450-gutenberg-konyvnyomtatasa', 'e:1473-az-elso-magyarorszagi-nyomtato', 'k:allatok'],
      q: [['Ki írta A rút kiskacsa című mesét?', ['Hans Christian Andersen', 'a Grimm testvérek', 'Benedek Elek', 'Charles Perrault'], 'Andersen dán meseíró.'],
        ['Melyik országban született Andersen?', ['Dániában', 'Németországban', 'Svédországban', 'Franciaországban'], 'Odensében született.'],
        ['Melyik mesét írta Andersen?', ['A kis hableány', 'Hamupipőke', 'Piroska és a farkas', 'Hófehérke'], 'A többit a Grimm testvérek és Perrault gyűjtötte, írta le.']] },
    { id: 'kolteszet', ico: '✍️', t: 'A magyar költészet napja', w: '04-11',
      d: 'József Attila 1905. április 11-én született. Ezen a napon verseket olvasunk, mondunk és hallgatunk. Tudsz fejből egy verset?',
      u: '1964 óta ünnepeljük. József Attila a 20. századi magyar líra egyik legnagyobb alakja; a nap célja a költészet egészének – a régi és a kortárs verseknek – a népszerűsítése.',
      l: ['l:magyar/irodalom-alapok', 'l:magyar/petofi-arany', 'f:petofi-arany-baratsag', 'e:1908-a-nyugat-folyoirat'],
      q: [['Kinek a születésnapján ünnepeljük a magyar költészet napját?', ['József Attila', 'Petőfi Sándor', 'Ady Endre', 'Radnóti Miklós'], 'József Attila 1905. április 11-én született.'],
        ['Mi a rím?', ['A verssorok végének hangzásbeli egyezése', 'A vers címe', 'A vers első szava', 'A versszakok száma'], 'Pl. „ház – száz”.'],
        ['Melyik művel nyerte meg Arany János a Kisfaludy Társaság pályázatát?', ['a Toldival', 'a Nemzeti dallal', 'a Szózattal', 'a Himnusszal'], 'Petőfi ekkor írt neki lelkes levelet – így kezdődött barátságuk.']] },
    { id: 'urhajozas', ico: '🚀', t: 'Az űrhajózás napja', w: '04-12',
      d: '1961. április 12-én Jurij Gagarin lett az első ember, aki kijutott a világűrbe. Egyszer megkerülte a Földet, kb. 108 perc alatt.',
      u: 'A Vosztok–1 repülése után 1980-ban Farkas Bertalan lett az első magyar űrhajós (Szojuz–36), 2025-ben pedig Kapu Tibor a második. Az ENSZ 2011 óta április 12-ét az emberes űrrepülés nemzetközi napjaként tartja számon.',
      l: ['e:1961-gagarin-es-a-berlini-fal', 'l:csillagaszat/raketak', 'f:ur-kapu-tibor-45-ev', 'k:ur-bolygok'],
      q: [['Ki volt az első ember a világűrben?', ['Jurij Gagarin', 'Neil Armstrong', 'Farkas Bertalan', 'Buzz Aldrin'], '1961. április 12-én.'],
        ['Melyik évben jutott ki először ember a világűrbe?', ['1961-ben', '1957-ben', '1969-ben', '1980-ban'], '1957-ben a Szputnyik, 1969-ben a holdra szállás volt.'],
        ['Ki volt az első magyar űrhajós?', ['Farkas Bertalan', 'Kapu Tibor', 'Neumann János', 'Bíró László'], '1980-ban repült.']] },
    { id: 'fold', ico: '🌍', t: 'A Föld napja', w: '04-22',
      d: 'Ma a bolygónkat ünnepeljük. Kis dolgokkal is sokat tehetsz: szelektíven gyűjtöd a szemetet, lekapcsolod a villanyt, biciklivel vagy gyalog mész.',
      u: 'Az első Föld napját 1970-ben tartották az Egyesült Államokban, ma közel 200 országban rendeznek programokat. A 2015-ös párizsi klímaegyezmény célja a felmelegedés 2 °C alatt – lehetőleg 1,5 °C-on – tartása.',
      l: ['l:klima/mit-tehetsz', 'f:fa-levegobol', 'e:2015-a-parizsi-klimaegyezmeny', 'l:klima/hulladek'],
      q: [['Melyik évben tartották az első Föld napját?', ['1970-ben', '1945-ben', '1992-ben', '2015-ben'], 'Az Egyesült Államokban indult.'],
        ['Melyik a legjelentősebb, ember okozta üvegházhatású gáz?', ['a szén-dioxid', 'az oxigén', 'a nitrogén', 'az argon'], 'Főleg a szén, kőolaj, földgáz elégetéséből származik.'],
        ['Honnan származik egy fa tömegének nagy része?', ['a levegő szén-dioxidjából', 'a talajból', 'az esővízben oldott ásványokból', 'a napfény anyagából'], 'A fotoszintézis során a fa a levegő szén-dioxidjából épít.']] },
    { id: 'konyv', ico: '📖', t: 'A könyv és a szerzői jog világnapja', w: '04-23',
      d: 'Ma a könyveket és az írókat ünnepeljük. Április 23-án hunyt el két híres író: Shakespeare és Cervantes is, 1616-ban.',
      u: 'Az UNESCO 1995-ben nyilvánította világnappá. (Valójában a két író nem ugyanazon a napon halt meg: Angliában ekkor még a Julián-naptárt használták.) A szerzői jog az alkotó munkáját védi: a művet engedély nélkül nem szabad lemásolni.',
      l: ['e:1450-gutenberg-konyvnyomtatasa', 'e:1600-shakespeare-hamlet', 'e:1473-az-elso-magyarorszagi-nyomtato', 'l:magyar/irodalom-alapok'],
      q: [['Ki vezette be Európában a mozgatható betűs könyvnyomtatást?', ['Johannes Gutenberg', 'Hess András', 'Thomas Edison', 'Bíró László'], '1450 körül, Mainzban.'],
        ['Ki írta a Hamletet?', ['William Shakespeare', 'Miguel de Cervantes', 'Molière', 'Goethe'], 'Shakespeare angol drámaíró.'],
        ['Ki írta a Don Quijotét?', ['Miguel de Cervantes', 'William Shakespeare', 'Dante', 'Victor Hugo'], 'Cervantes spanyol író.']] },
    { id: 'husvet', ico: '🐣', t: 'Húsvét', w: 'easter:-2:1',
      d: 'A húsvét a keresztények legnagyobb ünnepe: Jézus feltámadására emlékeznek. Népszokás a tojásfestés és a locsolás. A húsvét minden évben más napra esik!',
      u: 'A húsvétvasárnap a tavaszi napéjegyenlőség (egyházi szabály szerint március 21.) utáni első holdtölte utáni vasárnap – ezért a Gergely-naptárban március 22. és április 25. közé esik. A számítás neve computus.',
      l: ['l:csillagaszat/hold', 'e:30-jezus-kereszthalala', 'l:tori-alap/kozepkor', 'k:allatok'],
      q: [['Mitől függ, hogy melyik napra esik a húsvét?', ['a tavaszi holdtölte idejétől', 'a hónap első hétfőjétől', 'az iskolai szünettől', 'a Nap–Föld távolságtól'], 'A tavaszi napéjegyenlőség utáni első holdtölte utáni vasárnap.'],
        ['Legkorábban melyik napra eshet a húsvétvasárnap?', ['március 22-re', 'március 1-jére', 'április 1-jére', 'március 15-re'], 'A legkésőbbi lehetséges nap április 25.'],
        ['Legkésőbb melyik napra eshet a húsvétvasárnap?', ['április 25-re', 'május 31-re', 'április 30-ra', 'május 1-jére'], 'A legkorábbi lehetséges nap március 22.']] },
    { id: 'majus1', ico: '🛠️', t: 'A munka ünnepe', w: '05-01',
      d: 'Május 1-jén a dolgozó embereket ünnepeljük. Sok helyen majálist tartanak. Tudtad? Aki még nincs 18 éves, de dolgozik, annak több szabadság jár.',
      u: 'A nap az 1886-os chicagói munkástüntetések emlékéhez kötődik (nyolcórás munkanap). A magyar Munka Törvénykönyve szerint a fiatal munkavállalót évi öt nap pótszabadság illeti meg, és nem rendelhető el számára rendkívüli munkaidő.',
      l: ['f:fe-fiatal-pot', 'l:felnott-elet/munkaszerzodes', 'e:1913-a-futoszalag', 'l:tori-alap/huszadik-szazad'],
      q: [['Hány nap pótszabadság jár évente a 18 év alatti munkavállalónak Magyarországon?', ['5 nap', '1 nap', '10 nap', 'semennyi'], 'A Munka Törvénykönyve szerint évi öt munkanap.'],
        ['Ki vezette be 1913-ban az autógyártásban a futószalagot?', ['Henry Ford', 'Thomas Edison', 'Karl Benz', 'James Watt'], 'A Ford T-modell gyártásánál.'],
        ['Melyik napon van a munka ünnepe?', ['május 1-jén', 'május 10-én', 'október 1-jén', 'március 8-án'], 'Magyarországon munkaszüneti nap.']] },
    { id: 'anyak-napja', ico: '💐', t: 'Anyák napja', w: 'nth:5:0:1',
      d: 'Magyarországon május első vasárnapján köszöntjük az édesanyákat és a nagymamákat – virággal, verssel, rajzzal, egy öleléssel.',
      u: 'A modern ünnep az Egyesült Államokból indult (Anna Jarvis, 1908); Magyarországon a két világháború között honosodott meg. Sok országban más napon tartják: az USA-ban május második vasárnapján.',
      l: ['k:emberi-test', 'l:termeszet/emberi-test', 'l:biologia/genetika', 'f:foramen-ovale'],
      q: [['Mikor van Magyarországon anyák napja?', ['május első vasárnapján', 'május utolsó vasárnapján', 'március 8-án', 'május 10-én'], 'Május utolsó vasárnapja a gyereknap.'],
        ['Hány kromoszóma van egy ember testi sejtjében?', ['46', '23', '48', '64'], '23 pár: a felét az anyától, a felét az apától kapjuk.'],
        ['Melyik szervünk pumpálja a vért?', ['a szív', 'a tüdő', 'a máj', 'a vese'], 'A szív egy izmos pumpa.']] },
    { id: 'europa-nap', ico: '🇪🇺', t: 'Európa-nap', w: '05-09',
      d: '1950. május 9-én Robert Schuman francia külügyminiszter azt javasolta, hogy az európai országok működjenek együtt, és soha többé ne háborúzzanak egymással. Ebből lett az Európai Unió.',
      u: 'A Schuman-nyilatkozatból jött létre az Európai Szén- és Acélközösség (1951), majd a római szerződések (1957) után a Közös Piac; a maastrichti szerződéssel 1993-ban létrejött az Európai Unió. Magyarország 2004. május 1-jén csatlakozott.',
      l: ['l:allampolgari/europai-unio', 'e:1957-a-romai-szerzodesek', 'e:2004-magyarorszag-az-eu-tagja', 'e:1993-letrejon-az-europai-unio'],
      q: [['Melyik évben lett Magyarország az Európai Unió tagja?', ['2004-ben', '1999-ben', '1993-ban', '2010-ben'], '2004. május 1-jén.'],
        ['Melyik francia külügyminiszter nyilatkozatára emlékezünk május 9-én?', ['Robert Schuman', 'Charles de Gaulle', 'Napóleon', 'Victor Hugo'], 'A Schuman-nyilatkozat 1950-ben hangzott el.'],
        ['Hány csillag van az Európai Unió zászlaján?', ['12', '27', '15', '50'], 'A 12 csillag a teljességet jelképezi, nem a tagországok számát.']] },
    { id: 'madarak-fak', ico: '🐦', t: 'Madarak és fák napja', w: '05-10',
      d: 'Magyarországon 1906 óta tartjuk ezt a napot: ilyenkor madárodút készítünk, fát ültetünk, és megfigyeljük, milyen madarak élnek körülöttünk.',
      u: 'Herman Ottó és az állatvédő egyesület kezdeményezésére, Chernel István szervezésében, Apponyi Albert miniszteri rendeletével vezették be az iskolákban 1906-ban; előzménye a mezőgazdaságra hasznos madarak védelméről szóló 1902-es párizsi egyezmény.',
      l: ['l:bio-alap/allatok', 'f:goda-11-nap', 'f:fa-levegobol', 'k:allatok'],
      q: [['Melyik évben tartották először Magyarországon a madarak és fák napját?', ['1906-ban', '1848-ban', '1956-ban', '2000-ben'], 'Több mint száz éves hagyomány.'],
        ['Melyik madár költözik ősszel melegebb vidékre?', ['a fehér gólya', 'a házi veréb', 'a széncinege', 'a szarka'], 'A gólya Afrikában telel, a többi itt marad télen is.'],
        ['Melyik napon van a madarak és fák napja?', ['május 10-én', 'április 22-én', 'október 4-én', 'március 21-én'], 'Minden évben május 10-én.']] },
    { id: 'mehek', ico: '🐝', t: 'A méhek világnapja', w: '05-20',
      d: 'A méhek beporozzák a virágokat: virágport visznek egyikről a másikra, így lesz gyümölcs és mag. Nélkülük kevesebb alma, cseresznye és tök teremne.',
      u: 'Az ENSZ 2017-ben Szlovénia javaslatára nyilvánította világnappá; május 20. Anton Janša, a modern méhészet egyik úttörőjének születésnapja. A beporzók hanyatlását a vegyszerek, az élőhelyvesztés és a betegségek okozzák.',
      l: ['f:meh-uv-latas', 'f:mez-nem-romlik', 'l:termeszet/novenyek', 'l:klima/biodiverzitas'],
      q: [['Mit látnak a méhek, amit mi nem?', ['az ultraibolya fényt', 'a hőt', 'a hangot', 'a mágneses mezőt'], 'A virágokon UV-mintázatok mutatják nekik az utat a nektárhoz.'],
        ['Mi a beporzás?', ['A virágpor átjutása egyik virágról a másikra', 'A virág locsolása', 'A méz elkészítése', 'A kaptár takarítása'], 'Ebből fejlődik a termés és a mag.'],
        ['Hány lába van egy méhnek?', ['6', '8', '4', '10'], 'A méh rovar, és minden rovarnak 6 lába van.']] },
    { id: 'gyereknap', ico: '🎈', t: 'Gyereknap', w: 'last:5:0',
      d: 'Magyarországon május utolsó vasárnapján van a gyereknap. Ilyenkor játék, móka és sok program vár – például egy kör a Rubik-kockával?',
      u: 'Sok országban június 1-jén tartják. A gyermekek jogairól szóló ENSZ-egyezményt 1989. november 20-án fogadták el – ezt a gyermekjogok világnapján ünnepeljük.',
      l: ['f:rubik-kocka-allasok', 'e:1974-a-rubik-kocka', 'l:allampolgari/jogok', 'k:dinoszauruszok'],
      q: [['Mikor van Magyarországon a gyereknap?', ['május utolsó vasárnapján', 'május első vasárnapján', 'november 20-án', 'december 6-án'], 'Május első vasárnapja az anyák napja.'],
        ['Melyik évben találta fel Rubik Ernő a bűvös kockát?', ['1974-ben', '1956-ban', '1990-ben', '1969-ben'], 'Eredetileg térlátás-fejlesztő eszköznek szánta.'],
        ['A Rubik-kocka bármelyik állásából legfeljebb hány lépésben kirakható?', ['20', '100', '43', '6'], 'Ezt 2010-ben számítógépekkel bizonyították („Isten száma”).']] },
    { id: 'osszetartozas', ico: '🤝', t: 'A nemzeti összetartozás napja', w: '06-04',
      d: '1920. június 4-én írták alá a trianoni békeszerződést. Az ország területének nagy része más államokhoz került, és sok magyar a határokon túlra került. Ma az összetartozásra emlékezünk.',
      u: 'Az Országgyűlés 2010-ben nyilvánította emléknappá. A szerződés az első világháborút lezáró párizsi békék része; Magyarország területe kb. kétharmadával, népessége kb. 60%-kal csökkent, kb. 3 millió magyar került az új határokon kívülre.',
      l: ['e:1920-a-trianoni-bekeszerzodes', 'l:tortenelem/huszadik-szazad', 'l:foldrajz/magyarorszag', 'e:1918-veget-er-az-elso-vilaghaboru'],
      q: [['Melyik évben írták alá a trianoni békeszerződést?', ['1920-ban', '1918-ban', '1945-ben', '1867-ben'], '1920. június 4-én.'],
        ['Melyik háborút lezáró békeszerződések egyike a trianoni?', ['az első világháborúé', 'a második világháborúé', 'a napóleoni háborúké', 'a harmincéves háborúé'], 'Az első világháború 1914–1918 között zajlott.'],
        ['Hol írták alá a szerződést?', ['a versailles-i Nagy-Trianon-kastélyban', 'Bécsben, a Hofburgban', 'Budapesten, a Parlamentben', 'Londonban'], 'A kastély a Párizs melletti Versailles parkjában áll.']] },
    { id: 'kornyezet', ico: '🌳', t: 'A környezetvédelmi világnap', w: '06-05',
      d: 'Ma a természet védelmére figyelünk. Tudtad? A napelem hideg, napos tavaszi napon akár jobban termel, mint a legnagyobb kánikulában!',
      u: 'Az ENSZ 1972-es stockholmi környezetvédelmi konferenciájához kötődik, 1973 óta tartják. A klímavédelem két pillére: a kibocsátás csökkentése (mitigáció) és az alkalmazkodás.',
      l: ['l:klima/megoldasok', 'f:napelem-hidegben-jobb', 'l:kem-alap/mindennapok', 'l:klima/hulladek'],
      q: [['Melyik megújuló energiaforrás?', ['a napenergia', 'a földgáz', 'a kőszén', 'a kőolaj'], 'A napenergia nem fogy el.'],
        ['Mi a komposzt?', ['Lebomlott növényi hulladékból készült, tápanyagban gazdag föld', 'Egy fajta műanyag', 'Egy vegyszer a rovarok ellen', 'Egy tisztítószer'], 'A konyhai és kerti zöldhulladékból lesz.'],
        ['Melyik városban tartották 1972-ben az első nagy ENSZ környezetvédelmi konferenciát?', ['Stockholmban', 'Párizsban', 'Kiotóban', 'Budapesten'], 'Ehhez kötődik a környezetvédelmi világnap.']] },
    { id: 'oceanok', ico: '🌊', t: 'Az óceánok világnapja', w: '06-08',
      d: 'Az óceánok borítják a Föld felszínének több mint kétharmadát. Itt él a valaha élt legnagyobb állat, a kék bálna is.',
      u: 'Az óceánok nyelik el az üvegházhatás okozta többlethő több mint 90%-át és a kibocsátott szén-dioxid jelentős részét; ez utóbbi a tengervíz savasodásához vezet. Az ENSZ 2008 óta ünnepli a napot.',
      l: ['k:oceanok', 'l:foldrajz/vizburok', 'f:klima-ocean-ho', 'f:kekballna-sziv'],
      q: [['Melyik a Föld legnagyobb óceánja?', ['a Csendes-óceán', 'az Atlanti-óceán', 'az Indiai-óceán', 'a Déli-óceán'], 'Nagyobb, mint az összes szárazföld együtt.'],
        ['Hol van a Föld óceánjainak legmélyebb pontja?', ['a Mariana-árokban', 'a Földközi-tengerben', 'a Balatonban', 'az Északi-tengerben'], 'Közel 11 km mély.'],
        ['Melyik a valaha élt legnagyobb állat?', ['a kék bálna', 'az afrikai elefánt', 'a fehér cápa', 'a Tyrannosaurus rex'], 'Akár 30 méter hosszú is lehet.']] },
    { id: 'nyari-napfordulo', ico: '☀️', t: 'Nyári napforduló', w: 'astro:1',
      d: 'Ma van az év leghosszabb nappala és legrövidebb éjszakája. Kezdődik a csillagászati nyár. Innentől a nappalok lassan rövidülni kezdenek.',
      u: 'A napfordulókor a Nap delelési magassága szélsőértéket ér el: Budapesten nyáron kb. 66°, télen kb. 19°. A nyári napfordulón a Nap a Ráktérítő fölött delel merőlegesen.',
      l: ['l:termeszet/fold-naprendszer', 'l:csillagaszat/nap-csillagok', 'f:ur-iss-16-napkelte', 'k:ur-bolygok'],
      q: [['Melyik napon a leghosszabb a nappal az északi féltekén?', ['a nyári napfordulón', 'a téli napfordulón', 'a tavaszi napéjegyenlőségen', 'újév napján'], 'Június 21-e körül.'],
        ['Mennyi idő alatt kerüli meg a Föld a Napot?', ['kb. egy év (365 nap) alatt', 'egy nap alatt', 'egy hónap alatt', 'tíz év alatt'], 'Egy nap alatt a tengelye körül fordul meg.'],
        ['Kb. hány napkeltét lát naponta a Nemzetközi Űrállomás legénysége?', ['kb. 16-ot', '1-et', '2-t', 'kb. 100-at'], 'Kb. 90 perc alatt kerülik meg a Földet.']] },
    { id: 'holdraszallas', ico: '🌕', t: 'A holdra szállás évfordulója', w: '07-20',
      d: '1969. július 20-án szállt le az Apollo–11 holdkompja a Holdon. Neil Armstrong lépett elsőként a Hold felszínére: „Kis lépés egy embernek, de hatalmas ugrás az emberiségnek.”',
      u: 'A leszállás július 20-án este (UTC) történt, Armstrong első lépése már július 21-én hajnalban (közép-európai idő szerint). Az Apollo-program 1969–1972 között hat sikeres leszállással összesen 12 embert juttatott a Holdra.',
      l: ['e:1969-ember-a-holdon', 'l:csillagaszat/hold', 'f:kalapacs-es-toll', 'f:telefon-apollo'],
      q: [['Ki lépett elsőként a Holdra?', ['Neil Armstrong', 'Buzz Aldrin', 'Jurij Gagarin', 'Michael Collins'], 'Aldrin másodikként lépett ki; Collins a holdkörüli pályán maradt.'],
        ['Melyik űrprogram juttatott embert a Holdra?', ['az Apollo', 'a Vosztok', 'a Szputnyik', 'a Hubble'], 'Az Apollo–11 volt az első.'],
        ['Kb. mennyi idő alatt megy végig a Hold a fázisain (újholdtól újholdig)?', ['kb. 29,5 nap alatt', '7 nap alatt', '365 nap alatt', '1 nap alatt'], 'Ezért kb. egy hónap.']] },
    { id: 'aug20', ico: '👑', t: 'Nemzeti ünnep – Szent István és az államalapítás', w: '08-20',
      d: 'Augusztus 20-án államalapító Szent István királyunkat ünnepeljük. Ez az új kenyér ünnepe is, este pedig tűzijáték van.',
      u: 'I. Istvánt 1000 karácsonyán vagy 1001. január 1-jén koronázták; augusztus 20-a az 1083-as szentté avatásához (ereklyéinek felemeléséhez) kötődik. Nevéhez fűződik a vármegyerendszer és az egyházszervezet kiépítése.',
      l: ['e:1000-istvan-kirallya-koronazasa', 'l:tortenelem/honfoglalas', 'f:istvan-koronazas-datum', 'f:szent-korona-fort-knox'],
      q: [['Ki volt az első magyar király?', ['I. (Szent) István', 'Géza fejedelem', 'Árpád', 'Szent László'], 'Géza és Árpád fejedelmek voltak, nem királyok.'],
        ['Mit ünneplünk még augusztus 20-án?', ['az új kenyér ünnepét', 'a szüretet', 'a farsangot', 'a húsvétot'], 'Az aratás utáni első kenyeret szentelik meg.'],
        ['Kit győzött le István 997-ben, hogy megszilárdítsa a hatalmát?', ['Koppányt', 'Attilát', 'Mátyást', 'Dózsa Györgyöt'], 'Koppány a régi trónöröklési rend szerint tartott igényt a hatalomra.']] },
    { id: 'tanevkezdes', ico: '🎒', t: 'Tanévkezdés', w: '09-01..09-07',
      d: 'Kezdődik az iskola! Egy jó tanulási trükk: ne csak olvasd újra az anyagot, hanem kérdezd ki magad – így sokkal jobban megjegyzed.',
      u: 'A tanuláskutatás két legerősebb eredménye a felidézéses gyakorlás (testing effect) és az elosztott ismétlés (spacing): a rövid, ismételt, egyre ritkuló önellenőrzés tartósabb tudást ad, mint a tömbösített újraolvasás.',
      l: ['f:haztartas-teszteles-hatas', 'l:tanari/tanulas-tudomanya', 'l:magyar/helyesiras', 'e:1465-az-academia-istropolitana'],
      q: [['Melyik tanulási mód segít jobban megjegyezni az anyagot?', ['ha kikérdezed magad', 'ha csak újraolvasod', 'ha csak aláhúzod', 'ha hangosan zenét hallgatsz közben'], 'A felidézés erősíti az emléket.'],
        ['Mi az okos (elosztott) ismétlés lényege?', ['Egyre hosszabb szünetekkel ismételsz', 'Mindent egy éjszaka alatt tanulsz meg', 'Soha nem ismételsz', 'Csak a dolgozat reggelén tanulsz'], 'Pl. 1, 3, 7, 16 nap múlva.'],
        ['Melyik a helyes írásmód?', ['lyuk', 'juk', 'lyúk', 'jukk'], 'A „lyuk” szót ly-nal írjuk.']] },
    { id: 'irastudas', ico: '✏️', t: 'Az írástudás világnapja', w: '09-08',
      d: 'Olvasni és írni tudni szupererő! Az írást több mint 5000 éve találták fel. Az UNESCO ezen a napon arra figyelmeztet, hogy még ma is sok felnőtt nem tud olvasni.',
      u: 'Az UNESCO 1966-ban hirdette meg. Az írás Mezopotámiában (ékírás) és Egyiptomban (hieroglifák) Kr. e. 3200 körül jelent meg; a föníciai betűírásból származik a görög, abból a latin ábécé.',
      l: ['e:m3200-az-iras-szuletese', 'e:m1050-a-foniciai-betuiras', 'f:halotti-beszed', 'l:tori-alap/oskor-civilizaciok'],
      q: [['Hol alakult ki az ékírás?', ['Mezopotámiában', 'Kínában', 'Görögországban', 'Amerikában'], 'A sumerek agyagtáblákra nyomták a jeleket.'],
        ['Melyik nép betűírásából származik a görög és a latin ábécé?', ['a föníciaiakéból', 'az egyiptomiakéból', 'a kínaiakéból', 'a majákéból'], 'A föníciai írás csak mássalhangzókat jelölt.'],
        ['Mi a rovásírás?', ['Régi magyar írás, amelyet gyakran fába róttak', 'Egy kódolt üzenet a számítógépen', 'Egy kínai írásjel', 'A gyorsírás másik neve'], 'Jobbról balra írták.']] },
    { id: 'oszi-ej', ico: '🍂', t: 'Őszi napéjegyenlőség', w: 'astro:2',
      d: 'Ma ismét egyforma hosszú a nappal és az éjszaka. Kezdődik a csillagászati ősz: a fák levelei lassan sárgulnak, pirosodnak.',
      u: 'Ősszel a lombhullató fák lebontják a klorofillt, így láthatóvá válnak a karotinoidok (sárga, narancs); a piros színt antocianinok adják. A légkör CO₂-szintje az északi félteke őszén és telén emelkedik, mert kevesebb a fotoszintézis.',
      l: ['l:termeszet/novenyek', 'f:klima-legzo-gorbe', 'l:termeszet/fold-naprendszer', 'l:bio-alap/novenyek'],
      q: [['Miért sárgulnak ősszel a falevelek?', ['Lebomlik a zöld klorofill, és előtűnnek a sárga színanyagok', 'Mert a fák befestik őket', 'Mert megfagynak', 'Mert a Nap sárgább lesz'], 'A sárga festékanyag nyáron is benne van, csak a zöld eltakarja.'],
        ['Melyik évszak kezdődik csillagászatilag a szeptemberi napéjegyenlőségkor az északi féltekén?', ['az ősz', 'a tél', 'a nyár', 'a tavasz'], 'Szeptember 22–23. körül.'],
        ['Hogyan változik a levegő szén-dioxid-tartalma ősszel és télen?', ['nő', 'csökken', 'nem változik', 'eltűnik'], 'Kevesebb a levél, kevesebb a fotoszintézis.']] },
    { id: 'nyelvek-napja', ico: '🗺️', t: 'Az európai nyelvek napja', w: '09-26',
      d: 'Európában több mint 200 nyelvet beszélnek! Ma tanulj meg egy köszönést egy új nyelven – például: Bonjour! Hola! Guten Tag!',
      u: 'Az Európa Tanács 2001-ben, az Európai Nyelvek Évében indította el. Az EU-nak 24 hivatalos nyelve van; az uniós cél, hogy mindenki az anyanyelvén kívül még két nyelven kommunikálni tudjon.',
      l: ['l:angol/koszones', 'f:a-an-kiejtes', 'f:im-lovin-it', 'l:angol/szokincs'],
      q: [['Hogyan mondják angolul azt, hogy „köszönöm”?', ['thank you', 'please', 'sorry', 'hello'], 'A „please” azt jelenti: kérem.'],
        ['Melyik nyelven köszönnek így: „Bonjour”?', ['franciául', 'spanyolul', 'olaszul', 'németül'], 'Jelentése: jó napot.'],
        ['Hogyan mondják németül azt, hogy „jó napot”?', ['Guten Tag', 'Buenos días', 'Bonjour', 'Good morning'], 'A „Buenos días” spanyol, a „Good morning” angol.']] },
    { id: 'nepmese', ico: '🧚', t: 'A magyar népmese napja', w: '09-30',
      d: 'Benedek Elek, a „nagy mesemondó” 1859. szeptember 30-án született. Ma meséket mondunk és olvasunk – a legkisebb királyfi mindig győz!',
      u: 'A Magyar Olvasástársaság kezdeményezésére 2005 óta tartjuk. A népmese szájhagyományban él, ezért sok változata van; a 20. század elején Bartók és Kodály fonográffal gyűjtötte a népdalokat.',
      l: ['e:1906-bartok-es-kodaly-nepdalgyujtes', 'f:bartok-fonograf', 'l:magyar/irodalom-alapok', 'k:lovagok-varak'],
      q: [['Kinek a születésnapján ünnepeljük a magyar népmese napját?', ['Benedek Eleknek', 'Andersennek', 'Arany Jánosnak', 'Petőfi Sándornak'], '1859. szeptember 30-án született Kisbaconban.'],
        ['A népmesékben jellemzően melyik testvér arat sikert?', ['a legkisebb', 'a legidősebb', 'a középső', 'egyik sem'], 'Ő a legbátrabb és a legjószívűbb.'],
        ['Mivel rögzítették Bartók és Kodály a falusi emberek énekét?', ['fonográffal', 'mobiltelefonnal', 'videokamerával', 'számítógéppel'], 'Viaszhengerekre vették fel a dalokat.']] },
    { id: 'zene', ico: '🎵', t: 'A zene világnapja', w: '10-01',
      d: 'Ma a zenét ünnepeljük! Énekelj, dobolj, hallgass meg egy új dalt. Tudtad? A „dó” hangot régen „ut”-nak hívták.',
      u: 'A Nemzetközi Zenei Tanács 1975-ben, Yehudi Menuhin hegedűművész kezdeményezésére hirdette meg. A szolmizációs szótagok egy középkori himnusz (Ut queant laxis) sorkezdeteiből származnak – Guido d’Arezzo nyomán (11. század).',
      l: ['l:enek-zene/zenetortenet', 'l:enek-zene/hangszerek', 'f:szolmizacio-ut', 'e:1906-bartok-es-kodaly-nepdalgyujtes'],
      q: [['Melyik hegedűművész kezdeményezte a zene világnapját?', ['Yehudi Menuhin', 'Bartók Béla', 'Wolfgang Amadeus Mozart', 'Liszt Ferenc'], '1975-ben.'],
        ['Melyik NEM szolmizációs szótag?', ['ka', 'dó', 'ré', 'mi'], 'A szolmizáció: dó, ré, mi, fá, szó, lá, ti.'],
        ['Hány húrja van egy hegedűnek?', ['4', '6', '3', '12'], 'A gitárnak van általában 6.']] },
    { id: 'allatok-napja', ico: '🐾', t: 'Az állatok világnapja', w: '10-04',
      d: 'Ma az állatokat ünnepeljük. Gondoskodj a kedvencedről, tölts fel egy madáritatót, vagy tanulj meg valami újat egy állatról!',
      u: 'A dátum Assisi Szent Ferenc ünnepe, aki az állatok védőszentje. Az állatvédelem alapelve, hogy az állat érző lény: szükségletei (élelem, víz, mozgás, fajra jellemző viselkedés) kielégítése a gazdája felelőssége.',
      l: ['k:allatok', 'l:termeszet/allatok', 'f:vandorsolyom-zuhanas', 'f:macska-szem-vilagit'],
      q: [['Melyik állat a leggyorsabb zuhanórepülésben?', ['a vándorsólyom', 'a házi veréb', 'a galamb', 'a fecske'], 'Zuhanás közben 300 km/h-nál is gyorsabb.'],
        ['Melyik emlős?', ['a delfin', 'a cápa', 'a pingvin', 'a krokodil'], 'A delfin tüdővel lélegzik, és a kicsinyeit szoptatja.'],
        ['Miért világít a macska szeme a sötétben?', ['Mert a retinája mögött fényvisszaverő réteg van', 'Mert áram van benne', 'Mert lámpa van a fejében', 'Mert foszfort eszik'], 'Ez a réteg visszaveri a fényt, így sötétben is jobban lát.']] },
    { id: 'vilagur-het', ico: '🛰️', t: 'A világűr hete', w: '10-04..10-10',
      d: '1957. október 4-én lőtték fel az első mesterséges holdat, a Szputnyik–1-et. Ezen a héten a világűrt és az űrkutatást ünnepeljük.',
      u: 'Az ENSZ 1999-ben nyilvánította világűr-héttá az október 4–10. közötti időszakot: a Szputnyik–1 felbocsátása (1957. okt. 4.) és a világűrszerződés hatálybalépése (1967. okt. 10.) közé.',
      l: ['e:1957-a-szputnyik-1', 'l:csillagaszat/szondak-tavcsovek', 'f:ur-artemis2-rekord', 'k:ur-bolygok'],
      q: [['Mi volt az első mesterséges hold?', ['a Szputnyik–1', 'az Apollo–11', 'a Hubble-űrtávcső', 'a Nemzetközi Űrállomás'], '1957. október 4-én bocsátották fel.'],
        ['Melyik a Naprendszer legnagyobb bolygója?', ['a Jupiter', 'a Szaturnusz', 'a Föld', 'a Neptunusz'], 'Több mint 1300 Föld férne el benne.'],
        ['Hány bolygója van a Naprendszernek?', ['8', '9', '7', '12'], 'A Plútót 2006 óta törpebolygónak tekintik.']] },
    { id: 'nobel-het', ico: '🏅', t: 'A Nobel-díjak hete', w: 'nobel',
      d: 'Október elején hirdetik ki, kik kapják az idei Nobel-díjakat: orvosi, fizikai, kémiai, irodalmi és békedíj, valamint közgazdasági díj. Magyar tudósok is kaptak már!',
      u: 'A kihirdetések hagyományosan október első teljes hetének hétfőjén az élettani-orvosi díjjal kezdődnek, és a következő hétfőn a közgazdasági díjjal zárulnak. Szent-Györgyi Albert 1937-ben a C-vitaminért, Karikó Katalin és Krausz Ferenc 2023-ban kapott díjat.',
      l: ['e:1937-szent-gyorgyi-albert-nobel-dij', 'e:2023-kariko-katalin-es-krausz-feren', 'f:mi-nobel-2024', 'l:biologia/genetika'],
      q: [['Ki alapította a Nobel-díjat?', ['Alfred Nobel', 'Albert Einstein', 'Thomas Edison', 'Marie Curie'], 'Végrendeletében hagyta vagyonát a díjakra.'],
        ['Mit talált fel Alfred Nobel?', ['a dinamitot', 'a telefont', 'az izzólámpát', 'a rádiót'], 'Ebből szerzett vagyonából alapította a díjakat.'],
        ['Melyik vitamin kutatásáért kapott Nobel-díjat Szent-Györgyi Albert?', ['a C-vitaminért', 'a D-vitaminért', 'az A-vitaminért', 'a B12-vitaminért'], 'Szegedi paprikából vonta ki nagy mennyiségben.']] },
    { id: 'arad', ico: '🕯️', t: 'Az aradi vértanúk emléknapja', w: '10-06',
      d: '1849. október 6-án, a szabadságharc leverése után Aradon 13 honvéd tisztet végeztek ki. Ugyanezen a napon Pesten Batthyány Lajost, az első magyar miniszterelnököt is.',
      u: 'A fegyverletétel 1849. augusztus 13-án Világosnál történt az orosz csapatok előtt. A megtorlást Haynau táborszernagy irányította; október 6. nemzeti gyásznap.',
      l: ['e:1849-vilagos-es-az-aradi-vertanuk', 'l:tortenelem/forradalom-1848', 'e:1849-a-fuggetlensegi-nyilatkozat', 'f:petofi-26-eves'],
      q: [['Hány honvéd tisztet végeztek ki Aradon 1849. október 6-án?', ['13', '12', '7', '48'], 'Ők az aradi vértanúk.'],
        ['Kit végeztek ki ugyanezen a napon Pesten?', ['Batthyány Lajost', 'Kossuth Lajost', 'Széchenyi Istvánt', 'Deák Ferencet'], 'Az első felelős magyar kormány miniszterelnökét.'],
        ['Hol tette le a fegyvert a honvédsereg fő ereje 1849. augusztus 13-án?', ['Világosnál', 'Mohácsnál', 'Isaszegnél', 'Nándorfehérvárnál'], 'Az orosz csapatok előtt.']] },
    { id: 'oktober23', ico: '🇭🇺', t: 'Nemzeti ünnep – 1956. október 23.', w: '10-23',
      d: '1956. október 23-án Budapesten a diákok és a munkások szabadságot és függetlenséget követeltek. A tüntetésből forradalom lett. A lyukas zászló lett a jelképe.',
      u: 'A forradalmat a szovjet csapatok november 4-én leverték; Nagy Imre miniszterelnököt 1958-ban kivégezték. 1989. október 23-án ezen a napon kiáltották ki a Magyar Köztársaságot.',
      l: ['e:1956-az-1956-os-forradalom-es-szaba', 'l:tortenelem/huszadik-szazad', 'e:1989-a-rendszervaltas-eve', 'l:tori-alap/huszadik-szazad'],
      q: [['Melyik évben tört ki a forradalom október 23-án?', ['1956-ban', '1848-ban', '1989-ben', '1945-ben'], '1956. október 23-án.'],
        ['Kinek a hatalmas szobrát döntötték le a tüntetők október 23-án este?', ['Sztálinét', 'Kossuth Lajosét', 'Szent Istvánét', 'Petőfi Sándorét'], 'A Városliget szélén álló Sztálin-szobrot.'],
        ['Mi történt 1989. október 23-án?', ['Kikiáltották a Magyar Köztársaságot', 'Magyarország az EU tagja lett', 'Bevezették a forintot', 'Megalakult az ENSZ'], 'Ezért kettős ünnep ez a nap.']] },
    { id: 'reformacio', ico: '📜', t: 'A reformáció napja', w: '10-31',
      d: '1517. október 31-én Luther Márton közzétette 95 tételét, amelyekben bírálta az egyház egyes szokásait. Ebből indult el a reformáció.',
      u: 'A reformáció a könyvnyomtatásnak köszönhetően gyorsan terjedt. Magyarországon különösen erős volt; Károli Gáspár teljes magyar Bibliafordítása 1590-ben jelent meg Vizsolyban, és az anyanyelvi írásbeliség egyik alapja lett.',
      l: ['e:1517-luther-es-a-reformacio', 'l:tori-alap/felfedezesek', 'e:1590-a-vizsolyi-biblia', 'e:1450-gutenberg-konyvnyomtatasa'],
      q: [['Hány tételt tett közzé Luther Márton 1517-ben?', ['95', '12', '10', '100'], 'A „95 tétel” főleg a búcsúcédulák árusítását bírálta.'],
        ['Ki fordította le magyarra a teljes Bibliát, amely 1590-ben Vizsolyban jelent meg?', ['Károli Gáspár', 'Luther Márton', 'Kölcsey Ferenc', 'Pázmány Péter'], 'Ez a Vizsolyi Biblia.'],
        ['Melyik találmány segítette a reformáció gyors terjedését?', ['a könyvnyomtatás', 'a telefon', 'a gőzgép', 'a távcső'], 'A röpiratok gyorsan, sok példányban terjedtek.']] },
    { id: 'mindenszentek', ico: '🕯️', t: 'Mindenszentek és halottak napja', w: '11-01..11-02',
      d: 'November 1-je mindenszentek, november 2-a halottak napja. Ilyenkor gyertyát gyújtunk elhunyt szeretteinkért, és emlékezünk rájuk.',
      u: 'A legrégebbi összefüggő magyar nyelvű szövegünk, a Halotti beszéd (1192–1195 körül) éppen egy temetési beszéd: „Látjátok, feleim, szümtükhel, mik vogymuk…”.',
      l: ['f:halotti-beszed', 'e:1193-a-halotti-beszed', 'l:magyar/irodalom-alapok', 'l:magyar/hangok'],
      q: [['Melyik napon van a halottak napja?', ['november 2-án', 'november 1-jén', 'október 31-én', 'december 24-én'], 'November 1. mindenszentek.'],
        ['Hogyan kezdődik a Halotti beszéd?', ['„Látjátok, feleim, szümtükhel…”', '„Isten, áldd meg a magyart…”', '„Talpra magyar, hí a haza!”', '„Hazádnak rendületlenül…”'], 'Ez a legrégebbi összefüggő magyar szövegünk.'],
        ['Mikor írták le a Halotti beszédet?', ['a 12. század végén', 'a 15. században', 'a 18. században', 'a 20. században'], '1192–1195 körül.']] },
    { id: 'tudomany', ico: '🔭', t: 'A magyar tudomány ünnepe', w: '11-03',
      d: '1825. november 3-án Széchenyi István felajánlotta birtokai egy évi jövedelmét egy tudós társaság, a mai Magyar Tudományos Akadémia alapítására. Ma a tudományt ünnepeljük.',
      u: 'A november a tudomány hónapja: november 10. az UNESCO tudomány világnapja (a békéért és a fejlődésért). Magyar feltalálók és tudósok: Neumann János (számítógép-architektúra), Bíró László József (golyóstoll), Rubik Ernő (bűvös kocka).',
      l: ['e:1825-az-mta-alapitasa-kezdodik-a-re', 'e:1945-neumann-janos-es-a-modern-szam', 'f:biro-golyostoll', 'k:feltalalasok'],
      q: [['Ki ajánlotta fel 1825-ben birtokai egy évi jövedelmét az Akadémia alapítására?', ['Széchenyi István', 'Kossuth Lajos', 'Deák Ferenc', 'Wesselényi Miklós'], 'Őt nevezzük „a legnagyobb magyarnak”.'],
        ['Mit talált fel Bíró László József?', ['a golyóstollat', 'a gyufát', 'a dinamót', 'a Rubik-kockát'], 'Angliában ma is „biro” a golyóstoll neve.'],
        ['Melyik magyar tudós nevéhez fűződik a modern számítógép felépítésének elve?', ['Neumann János', 'Kempelen Farkas', 'Jedlik Ányos', 'Bolyai János'], 'Ez a Neumann-elv.']] },
    { id: 'magyar-nyelv', ico: '🔤', t: 'A magyar nyelv napja', w: '11-13',
      d: '1844. november 13-án lett a magyar az ország hivatalos nyelve. Előtte a hivatalokban latinul írtak! Ma a magyar nyelvet ünnepeljük.',
      u: 'Az 1844. évi II. törvénycikk tette a magyart államnyelvvé (a törvényhozás, a hivatalok és az iskolák nyelvévé). A napot az Országgyűlés 2011-ben nyilvánította a magyar nyelv napjává. Előzménye II. József 1784-es német nyelvrendelete elleni tiltakozás volt.',
      l: ['e:1784-ii-jozsef-nyelvrendelete', 'l:magyar/szofajok', 'l:magyar/helyesiras', 'f:halotti-beszed'],
      q: [['Mit mondott ki az 1844. évi II. törvénycikk?', ['A magyar lett az ország hivatalos nyelve', 'Bevezették a forintot', 'Eltörölték a jobbágyságot', 'Megalapították az Akadémiát'], 'Előtte a latin volt a hivatalos nyelv.'],
        ['Milyen nyelvet akart II. József hivatalossá tenni 1784-ben?', ['a németet', 'a latint', 'a magyart', 'a franciát'], 'A rendelet nagy ellenállást váltott ki.'],
        ['Melyik szó ige?', ['fut', 'asztal', 'piros', 'gyorsan'], 'Az ige cselekvést, történést, létezést fejez ki.']] },
    { id: 'gyermekjogok', ico: '🧒', t: 'A gyermekjogok világnapja', w: '11-20',
      d: 'Minden gyereknek joga van tanulni, játszani, egészségesnek lenni, biztonságban élni, és elmondani a véleményét. Ezt egy nemzetközi egyezmény rögzíti.',
      u: 'Az ENSZ 1989. november 20-án fogadta el a gyermek jogairól szóló egyezményt (Magyarországon az 1991. évi LXIV. törvény hirdette ki). Alapelvei: a megkülönböztetés tilalma, a gyermek mindenek felett álló érdeke, az élethez való jog, a gyermek véleményének figyelembevétele.',
      l: ['l:allampolgari/jogok', 'e:1945-megalakul-az-ensz', 'f:fe-fiatal-pot', 'l:edzo/edzo-szerepe'],
      q: [['Melyik évben fogadta el az ENSZ a gyermek jogairól szóló egyezményt?', ['1989-ben', '1945-ben', '2000-ben', '1956-ban'], '1989. november 20-án.'],
        ['Kit véd a gyermekjogi egyezmény?', ['a 18 év alattiakat', 'csak az óvodásokat', 'csak a felnőtteket', 'csak a sportolókat'], 'Az egyezmény szerint gyermek a 18 év alatti személy.'],
        ['Melyik NEM gyermeki jog az egyezmény szerint?', ['jog arra, hogy 12 évesen autót vezess', 'jog az oktatáshoz', 'jog az egészséghez', 'jog a véleményed elmondásához'], 'Autót vezetni csak jogosítvánnyal, felnőttként lehet.']] },
    { id: 'advent', ico: '🕯️', t: 'Advent', w: 'advent',
      d: 'Az advent a karácsonyra való várakozás ideje. Az adventi koszorún négy gyertya van: minden vasárnap eggyel többet gyújtunk meg.',
      u: 'Az advent (latin adventus: eljövetel) a karácsony előtti negyedik vasárnappal kezdődik, ezért november 27. és december 3. közé esik az első vasárnapja; ezzel indul a nyugati egyházi év.',
      l: ['f:karacsonyi-fegyverszunet', 'k:idojaras', 'l:csillagaszat/egbolt', 'e:30-jezus-kereszthalala'],
      q: [['Hány gyertya van az adventi koszorún?', ['4', '3', '7', '12'], 'Advent négy vasárnapjának megfelelően.'],
        ['Mit jelent a latin „adventus” szó?', ['eljövetel', 'búcsú', 'ajándék', 'hó'], 'Karácsony, Jézus születésének várására utal.'],
        ['Melyik ünnepre készülünk adventben?', ['a karácsonyra', 'a húsvétra', 'a pünkösdre', 'a szilveszterre'], 'Az advent négy hete a karácsony előtti várakozás.']] },
    { id: 'mikulas', ico: '🎅', t: 'Mikulás – Szent Miklós napja', w: '12-06',
      d: 'December 6-án jön a Mikulás! A szokás Szent Miklós püspökre emlékeztet, aki titokban segítette a szegényeket. Kitisztítottad a csizmádat?',
      u: 'Myrai Szent Miklós a 4. században élt Kis-Ázsiában (a mai Törökország területén). Alakjából a holland Sinterklaas közvetítésével lett az amerikai Santa Claus.',
      l: ['k:idojaras', 'f:fagyott-cso-repedes', 'l:fiz-alap/hotan', 'l:foldrajz/legkor'],
      q: [['Melyik város püspöke volt Szent Miklós?', ['Myra', 'Róma', 'Esztergom', 'Betlehem'], 'Myra Kis-Ázsiában, a mai Törökország területén volt.'],
        ['Hány °C-on fagy meg a tiszta víz tengerszinti légnyomáson?', ['0 °C-on', '100 °C-on', '–10 °C-on', '4 °C-on'], 'Ezért esik hó, ha elég hideg van.'],
        ['Jellemzően hány ága van egy hópehelynek?', ['6', '4', '5', '8'], 'A vízmolekulák hatszöges kristályrácsba rendeződnek.']] },
    { id: 'dec10', ico: '⚖️', t: 'Nobel-díj-átadás és az emberi jogok napja', w: '12-10',
      d: 'December 10-én adják át a Nobel-díjakat, Alfred Nobel halálának évfordulóján. Ugyanez a nap az emberi jogok napja is.',
      u: 'Nobel 1896. december 10-én halt meg, az első díjakat 1901-ben adták át; a békedíjat Oslóban, a többit Stockholmban. Az ENSZ Közgyűlése 1948. december 10-én fogadta el az Emberi Jogok Egyetemes Nyilatkozatát.',
      l: ['e:1945-megalakul-az-ensz', 'l:allampolgari/jogok', 'e:2023-kariko-katalin-es-krausz-feren', 'f:mi-nobel-2024'],
      q: [['Melyik évben adták át először a Nobel-díjakat?', ['1901-ben', '1896-ban', '1945-ben', '1848-ban'], 'Nobel 1896-ban halt meg.'],
        ['Melyik városban adják át a Nobel-békedíjat?', ['Oslóban', 'Stockholmban', 'Genfben', 'Bécsben'], 'A többi díjat Stockholmban.'],
        ['Melyik évben fogadták el az Emberi Jogok Egyetemes Nyilatkozatát?', ['1948-ban', '1989-ben', '1918-ban', '2000-ben'], 'Az ENSZ Közgyűlése 1948. december 10-én.']] },
    { id: 'teli-napfordulo', ico: '❄️', t: 'Téli napforduló', w: 'astro:3',
      d: 'Ma van az év leghosszabb éjszakája és legrövidebb nappala. Kezdődik a csillagászati tél – de holnaptól már hosszabbodnak a nappalok!',
      u: 'A téli napfordulón a Nap a Baktérítő fölött delel merőlegesen; a déli féltekén ekkor van a nyár. A Föld napközelben (perihélium) január elején jár – ez is mutatja, hogy az évszakokat a tengelyferdeség okozza.',
      l: ['l:termeszet/fold-naprendszer', 'l:csillagaszat/egbolt', 'f:ur-csillagosegbolt-park', 'k:idojaras'],
      q: [['Melyik napon a leghosszabb az éjszaka az északi féltekén?', ['a téli napfordulón', 'a nyári napfordulón', 'az őszi napéjegyenlőségen', 'húsvétkor'], 'December 21–22. körül.'],
        ['Melyik féltekén van nyár a decemberi napfordulókor?', ['a déli féltekén', 'az északi féltekén', 'mindkettőn', 'egyiken sem'], 'Ausztráliában nyáron, strandon karácsonyoznak.'],
        ['Melyik volt az első nemzetközileg elismert magyar csillagoségbolt-park?', ['a Zselic', 'a Hortobágy', 'a Bükk', 'a Margitsziget'], 'A Zselic 2009-ben kapta meg a címet.']] },
    { id: 'karacsony', ico: '🎄', t: 'Karácsony', w: '12-24..12-26',
      d: 'Boldog karácsonyt! A keresztények Jézus születését ünneplik. Feldíszítjük a fenyőfát, ajándékot adunk, és együtt van a család.',
      u: 'Karácsony december 25-e, a szenteste december 24-e. Érdekesség: 1914 karácsonyán az első világháború nyugati frontján a katonák helyenként spontán fegyverszünetet kötöttek, és együtt énekeltek.',
      l: ['f:karacsonyi-fegyverszunet', 'e:1914-kitor-az-elso-vilaghaboru', 'f:istvan-koronazas-datum', 'k:idojaras'],
      q: [['Melyik háborúban kötöttek a katonák 1914 karácsonyán spontán fegyverszünetet?', ['az első világháborúban', 'a második világháborúban', 'a napóleoni háborúkban', 'a török háborúkban'], 'A nyugati fronton együtt énekeltek.'],
        ['Mikor koronázhatták Szent Istvánt királlyá?', ['1000 karácsonyán vagy 1001. január 1-jén', '1848. március 15-én', '896-ban', '1526-ban'], 'A pontos nap nem ismert.'],
        ['Melyik napon van szenteste?', ['december 24-én', 'december 6-án', 'december 31-én', 'január 6-án'], 'Karácsony első napja december 25.']] },
    { id: 'szilveszter', ico: '🎇', t: 'Szilveszter', w: '12-31',
      d: 'Az év utolsó napja: éjfélkor koccintunk, és köszöntjük az újévet. A tűzijáték színeit különféle fémsók adják.',
      u: 'A nap nevét I. Szilveszter pápáról kapta. Az újévet a Földön nem egyszerre köszöntik: a 360°-ot elméletben 24, egyenként 15°-os időzónára osztották.',
      l: ['l:foldrajz/terkep', 'e:m45-a-julian-naptar', 'l:kem-alap/kemiai-valtozasok', 'f:oktoberi-forradalom-november'],
      q: [['Hány fokonként követik egymást elméletben az időzónák?', ['15', '10', '24', '30'], '360° : 24 óra = 15° óránként.'],
        ['Mi adja a tűzijáték színeit?', ['különféle fémsók', 'ételfesték', 'víz', 'cukor'], 'Pl. a stroncium pirosat, a réz kéket ad.'],
        ['Kinek a névnapja december 31.?', ['Szilveszternek', 'Istvánnak', 'Miklósnak', 'Gergelynek'], 'I. Szilveszter pápáról kapta a nevét.']] },
    /* ---- évszakok (ha az adott héten nincs más) ---- */
    { id: 'tavasz', ico: '🌷', t: 'Tavasz', w: '03-01..05-31', season: 1,
      d: 'Tavasz van! Kinyílnak a virágok, visszajönnek a költöző madarak, és egyre hosszabbak a nappalok.',
      u: 'A meteorológiai tavasz március 1-jétől május 31-ig tart (a statisztikák kedvéért egész hónapokból áll), a csillagászati tavasz a márciusi napéjegyenlőségtől a júniusi napfordulóig.',
      l: ['l:termeszet/novenyek', 'l:bio-alap/novenyek', 'f:napelem-hidegben-jobb', 'k:idojaras'],
      q: [['Mely hónapok alkotják a meteorológiai tavaszt?', ['március, április, május', 'február, március, április', 'április, május, június', 'március, április'], 'A meteorológiai évszakok egész hónapokból állnak.'],
        ['Melyik virág nyílik a legkorábban, gyakran még a hóban?', ['a hóvirág', 'a napraforgó', 'a pipacs', 'a rózsa'], 'Februárban–márciusban már nyílik.'],
        ['Mire van szükségük a növényeknek a fotoszintézishez?', ['fényre, vízre és szén-dioxidra', 'csak sötétségre', 'csak oxigénre', 'cukorra és sóra'], 'Ezekből készítenek szőlőcukrot.']] },
    { id: 'nyar', ico: '🏖️', t: 'Nyár', w: '06-01..08-31', season: 1,
      d: 'Nyár van: szünidő, strand, fagyi! Kánikulában igyál sok vizet, és kerüld a déli tűző napot.',
      u: 'A meteorológiai nyár június 1-jétől augusztus 31-ig tart. Hőségben a szervezet izzadással hűti magát; a folyadék- és sópótlás elmaradása hőkimerüléshez, súlyos esetben hőgutához vezethet.',
      l: ['f:klima-balaton', 'l:foldrajz/magyarorszag', 'l:sport/taplalkozas', 'k:oceanok'],
      q: [['Mely hónapok alkotják a meteorológiai nyarat?', ['június, július, augusztus', 'május, június, július', 'július, augusztus, szeptember', 'június, július'], 'Június 1-jétől augusztus 31-ig.'],
        ['Miért kell kánikulában sok vizet inni?', ['Mert izzadással sok vizet veszítünk', 'Mert a víz meleg', 'Mert nyáron nem eszünk', 'Mert a víz hizlal'], 'Az izzadás hűti a testet, de vizet visz el.'],
        ['Kb. milyen mély átlagosan a Balaton?', ['kb. 3 méter', 'kb. 30 méter', 'kb. 300 méter', 'kb. 50 centiméter'], 'Ezért melegszik fel nyáron gyorsan.']] },
    { id: 'osz', ico: '🍁', t: 'Ősz', w: '09-01..11-30', season: 1,
      d: 'Ősz van! Színesek a falevelek, érik a szőlő és a dió, a gólyák és a fecskék elrepülnek melegebb vidékre.',
      u: 'A meteorológiai ősz szeptember 1-jétől november 30-ig tart. A lombhullatás a vízvesztést csökkenti: télen a fagyott talajból a fa nem tudna elég vizet felvenni a levelek párologtatásához.',
      l: ['l:termeszet/novenyek', 'f:fa-levegobol', 'k:allatok', 'l:bio-alap/okologia'],
      q: [['Mely hónapok alkotják a meteorológiai őszt?', ['szeptember, október, november', 'augusztus, szeptember, október', 'október, november, december', 'szeptember, október'], 'Szeptember 1-jétől november 30-ig.'],
        ['Miért hullatják le leveleiket ősszel a lombhullató fák?', ['Így télen kevesebb vizet veszítenek', 'Mert a levelek túl nehezek', 'Mert a szél letépi mindet', 'Mert a fák elpusztulnak'], 'A levelek sok vizet párologtatnak.'],
        ['Melyik madár költözik el tőlünk ősszel?', ['a füsti fecske', 'a házi veréb', 'a széncinege', 'a szarka'], 'Afrikában telel.']] },
    { id: 'tel', ico: '⛄', t: 'Tél', w: '12-01..02-29', season: 1,
      d: 'Tél van! Hideg, néha hó, rövid nappalok. Az állatok közül van, amelyik téli álmot alszik, és van, amelyik bundát növeszt.',
      u: 'A meteorológiai tél december 1-jétől február végéig tart. A víz fagyáskor kb. 9%-kal kitágul – ezért reped a fagyott vízcső, és ezért úszik a jég a víz tetején.',
      l: ['k:idojaras', 'f:fagyott-cso-repedes', 'l:fiz-alap/hotan', 'l:termeszet/anyagok'],
      q: [['Mely hónapok alkotják a meteorológiai telet?', ['december, január, február', 'november, december, január', 'január, február, március', 'december, január'], 'December 1-jétől február végéig.'],
        ['Melyik állat alszik téli álmot?', ['a sün', 'a veréb', 'a róka', 'a szarvas'], 'A sün testhőmérséklete télen nagyon lecsökken.'],
        ['Miért repedhet meg a vízcső fagyban?', ['Mert a víz megfagyva kitágul', 'Mert a jég összehúzódik', 'Mert a hideg megolvasztja a csövet', 'Mert a hó ránehezedik'], 'A jég nagyobb helyet foglal, mint a víz.']] }
  ];

  /* ---------------- dátumszámítás ---------------- */
  function ymd(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function mk(y, m, d) { return new Date(y, m - 1, d); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function lastDay(y, m) { return new Date(y, m, 0).getDate(); }
  function md(y, s) { var p = s.split('-'); return mk(y, +p[0], Math.min(+p[1], lastDay(y, +p[0]))); }
  S.easterDate = function (y) { /* névtelen gregorián algoritmus */
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return mk(y, mo, da);
  };
  function nthWeekday(y, m, wd, n) { var d = mk(y, m, 1); while (d.getDay() !== wd) d = addDays(d, 1); return addDays(d, 7 * (n - 1)); }
  function lastWeekday(y, m, wd) { var d = mk(y, m, lastDay(y, m)); while (d.getDay() !== wd) d = addDays(d, -1); return d; }
  /* Napfordulók, napéjegyenlőségek (Meeus: Astronomical Algorithms, 27. fejezet), magyar idő szerint. */
  var PT = [[485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186], [182, 27.85, 445267.112], [156, 73.14, 45036.886], [136, 171.52, 22518.443],
    [77, 222.54, 65928.934], [74, 296.72, 3034.906], [70, 243.58, 9037.513], [58, 119.81, 33718.147], [52, 297.17, 150.678], [50, 21.02, 2281.226],
    [45, 247.54, 29929.562], [44, 325.15, 31555.956], [29, 60.93, 4443.417], [18, 155.12, 67555.328], [17, 288.79, 4562.452], [16, 198.04, 62894.029],
    [14, 199.76, 31436.921], [12, 95.39, 14577.848], [12, 287.11, 31931.756], [12, 320.81, 34777.259], [9, 227.73, 1222.114], [8, 15.45, 16859.074]];
  var J0 = [[2451623.80984, 365242.37404, 0.05169, -0.00411, -0.00057], [2451716.56767, 365241.62603, 0.00325, 0.00888, -0.00030],
    [2451810.21715, 365242.01767, -0.11575, 0.00337, 0.00078], [2451900.05952, 365242.74049, -0.06223, -0.00823, 0.00032]];
  S.astroEvent = function (y, k) { /* k: 0 márc., 1 jún., 2 szept., 3 dec. → { utc: ms, date: helyi naptári nap } */
    var Y = (y - 2000) / 1000, c = J0[k], rad = Math.PI / 180;
    var jde0 = c[0] + c[1] * Y + c[2] * Y * Y + c[3] * Y * Y * Y + c[4] * Y * Y * Y * Y;
    var T = (jde0 - 2451545.0) / 36525, W = (35999.373 * T - 2.47) * rad, dl = 1 + 0.0334 * Math.cos(W) + 0.0007 * Math.cos(2 * W), s = 0;
    PT.forEach(function (p) { s += p[0] * Math.cos((p[1] + p[2] * T) * rad); });
    var utc = ((jde0 + 0.00001 * s / dl) - 2440587.5) * 86400000 - 69000; /* TT → UTC: kb. 69 mp */
    var u = new Date(utc), um = u.getUTCMonth() + 1;
    /* nyári időszámítás: március utolsó vasárnapja 01:00 UTC – október utolsó vasárnapja 01:00 UTC */
    function lastSunUtc(m) { var d = new Date(Date.UTC(y, m, 0, 1)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d.getTime(); }
    var off = (utc >= lastSunUtc(3) && utc < lastSunUtc(10)) ? 2 : 1, lt = new Date(utc + off * 3600000);
    return { utc: utc, date: mk(lt.getUTCFullYear(), lt.getUTCMonth() + 1, lt.getUTCDate()), month: um };
  };
  /* Az adott év (y) előfordulása: { from, to } helyi dátumokkal. */
  function occ(it, y) {
    var w = it.w, a, b, m;
    if ((m = w.match(/^(\d\d-\d\d)(?:\.\.(\d\d-\d\d))?$/))) {
      a = md(y, m[1]); b = m[2] ? md(y, m[2]) : a;
      if (b < a) b = md(y + 1, m[2]);
      return { from: a, to: b };
    }
    if ((m = w.match(/^easter:(-?\d+):(-?\d+)$/))) { var e = S.easterDate(y); return { from: addDays(e, +m[1]), to: addDays(e, +m[2]) }; }
    if ((m = w.match(/^nth:(\d+):(\d):(\d)$/))) { a = nthWeekday(y, +m[1], +m[2], +m[3]); return { from: a, to: a }; }
    if ((m = w.match(/^last:(\d+):(\d)$/))) { a = lastWeekday(y, +m[1], +m[2]); return { from: a, to: a }; }
    if ((m = w.match(/^astro:(\d)$/))) { a = S.astroEvent(y, +m[1]).date; return { from: a, to: a }; }
    if (w === 'advent') { a = mk(y, 12, 25); a = addDays(a, -((a.getDay() || 7) + 21)); return { from: a, to: mk(y, 12, 23) }; }
    if (w === 'nobel') { a = nthWeekday(y, 10, 1, 1); return { from: a, to: addDays(a, 7) }; }
    return null;
  }
  S.seasonalOcc = occ;
  S.seasonalItems = D;
  function within(it, d) {
    var k = ymd(d);
    return [d.getFullYear() - 1, d.getFullYear()].some(function (y) { var o = occ(it, y); return o && ymd(o.from) <= k && k <= ymd(o.to); });
  }
  function nextOcc(it, d) { var o = occ(it, d.getFullYear()); if (!o || ymd(o.to) < ymd(d)) o = occ(it, d.getFullYear() + 1); return o; }
  /* Mai és heti kiválasztás: { today: [...], week: [{ it, o }...], season } */
  S.seasonalPick = function (d) {
    d = d || new Date(); d = mk(d.getFullYear(), d.getMonth() + 1, d.getDate());
    var spec = D.filter(function (x) { return !x.season; });
    var today = spec.filter(function (x) { return within(x, d); }).sort(function (a, b) {
      var oa = nextOcc(a, d), ob = nextOcc(b, d); /* az egynapos előre, a hosszabb időszak hátra */
      return (ymd(oa.to) - ymd(oa.from)) - (ymd(ob.to) - ymd(ob.from));
    });
    var end = ymd(addDays(d, 6)), week = spec.filter(function (x) { return today.indexOf(x) < 0; }).map(function (x) { return { it: x, o: nextOcc(x, addDays(d, 1)) }; })
      .filter(function (z) { return z.o && ymd(z.o.from) > ymd(d) && ymd(z.o.from) <= end; }).sort(function (a, b) { return a.o.from - b.o.from; });
    var season = D.filter(function (x) { return x.season && within(x, d); })[0];
    return { today: today, week: week, season: season, date: d };
  };

  /* ---------------- linkek ---------------- */
  var evPrepared = false;
  function events() {
    var ev = (S.idovonal && S.idovonal.esemenyek) || [];
    if (!evPrepared && ev.length && !ev[0].id) { /* ugyanaz az azonosító, mint a js/idovonal.js-ben */
      var seen = {};
      ev.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (e) {
        var id = (e.y < 0 ? 'm' + Math.round(-e.y) : String(Math.floor(e.y))) + '-' + S.norm(e.t).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
        while (seen[id]) id += 'x';
        seen[id] = 1; e._szzId = id;
      });
    }
    evPrepared = true;
    return ev;
  }
  S.seasonalLink = function (spec) {
    var t = spec.slice(0, 1), v = spec.slice(2), x;
    if (t === 'l') {
      var p = v.split('/'), s = (S.subjects || []).filter(function (z) { return z.id === p[0]; })[0], l = s && s.lessons.filter(function (z) { return z.id === p[1]; })[0];
      return l ? { ico: s.icon || '📘', kind: 'Lecke', label: l.title, href: '#/lecke/' + s.id + '/' + l.id } : null;
    }
    if (t === 'e') {
      x = events().filter(function (e) { return (e.id || e._szzId) === v; })[0];
      return x ? { ico: '🕰️', kind: 'Idővonal', label: (x.l || (x.y < 0 ? 'Kr. e. ' + Math.round(-x.y) : Math.floor(x.y))) + ' – ' + x.t, href: '#/idovonal?e=' + v } : null;
    }
    if (t === 'f') {
      x = (S.facts || []).filter(function (f) { return f.id === v; })[0];
      return x ? { ico: '💡', kind: 'Tudtad?', label: 'Tudtad, hogy ' + String(x.q).replace(/\*\*/g, ''), href: '#/tudtad?f=' + encodeURIComponent(v) } : null;
    }
    if (t === 'k') {
      x = (S.fuzetek || []).filter(function (f) { return f.id === v; })[0];
      return x ? { ico: x.icon || '📖', kind: 'Képes füzet', label: x.title, href: '#/fuzetek/' + v } : null;
    }
    return null;
  };
  function links(it, n) {
    var out = [], kinds = {};
    /* először különböző fajtákból, aztán a maradék */
    it.l.forEach(function (sp) { var x = S.seasonalLink(sp); if (x && !kinds[x.kind] && out.length < n) { kinds[x.kind] = 1; out.push(x); } });
    it.l.forEach(function (sp) { var x = S.seasonalLink(sp); if (x && out.indexOf(x) < 0 && out.length < n && !out.some(function (o) { return o.href === x.href; })) out.push(x); });
    return out;
  }
  function linksHtml(it, n) {
    return links(it, n).map(function (x) { return '<a class="szz-link" href="' + esc(x.href) + '"><span class="szz-li">' + x.ico + '</span><span><small>' + esc(x.kind) + '</small>' + esc(x.label.length > 110 ? x.label.slice(0, 107) + '…' : x.label) + '</span></a>'; }).join('');
  }

  /* ---------------- mini-kvíz ---------------- */
  function hashStr(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }
  function order(q) { var o = [0, 1, 2, 3], h = hashStr(q[0]); for (var i = 3; i > 0; i--) { var j = (h + i * 7) % (i + 1), t = o[i]; o[i] = o[j]; o[j] = t; } return o; }
  function quizHtml(it) {
    return '<div class="szz-quiz" data-szz-quiz="' + esc(it.id) + '">' + it.q.map(function (q, qi) {
      return '<div class="szz-q" data-qi="' + qi + '"><p class="szz-qt"><b>' + (qi + 1) + '.</b> ' + esc(q[0]) + '</p><div class="szz-opts">' +
        order(q).map(function (k) { return '<button type="button" class="szz-opt" data-k="' + k + '">' + esc(q[1][k]) + '</button>'; }).join('') +
        '</div><p class="szz-ex" hidden></p></div>';
    }).join('') + '<p class="szz-score" role="status" hidden></p></div>';
  }
  var bound = false;
  function bindQuiz() {
    if (bound || typeof document === 'undefined') return; bound = true;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.szz-opt'); if (!b) return;
      var qd = b.closest('.szz-q'), box = b.closest('[data-szz-quiz]');
      if (!qd || !box || qd.classList.contains('done')) return;
      var it = D.filter(function (x) { return x.id === box.dataset.szzQuiz; })[0]; if (!it) return;
      var q = it.q[+qd.dataset.qi], k = +b.dataset.k, ok = k === 0;
      qd.classList.add('done', ok ? 'ok' : 'bad');
      qd.querySelectorAll('.szz-opt').forEach(function (o) { o.disabled = true; if (+o.dataset.k === 0) o.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      var ex = qd.querySelector('.szz-ex'); ex.hidden = false; ex.innerHTML = (ok ? '✅ <b>Helyes!</b> ' : '❌ <b>A helyes válasz:</b> ' + esc(q[1][0]) + '. ') + esc(q[2] || '');
      var all = box.querySelectorAll('.szz-q'), done = box.querySelectorAll('.szz-q.done'), good = box.querySelectorAll('.szz-q.ok').length;
      if (done.length === all.length) {
        var sc = box.querySelector('.szz-score'); sc.hidden = false;
        sc.innerHTML = (good === all.length ? '🏆 ' : good ? '👍 ' : '💪 ') + '<b>' + good + ' / ' + all.length + '</b> helyes · <b>' + (good * 1000).toLocaleString('hu-HU') + ' pont</b>' + (good === all.length ? ' – hibátlan!' : '');
        var best = S.store.get('szezon.kviz', {}); if (!best[it.id] || best[it.id] < good) { best[it.id] = good; S.store.set('szezon.kviz', best); }
      }
    });
  }

  /* ---------------- megjelenítés ---------------- */
  var HU_M = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
  var HU_D = ['vasárnap', 'hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat'];
  function fmtDay(d) { return HU_M[d.getMonth()] + ' ' + d.getDate() + '.'; }
  function fmtOcc(o) {
    if (!o) return '';
    if (ymd(o.from) === ymd(o.to)) return fmtDay(o.from) + ' (' + HU_D[o.from.getDay()] + ')';
    return o.from.getMonth() === o.to.getMonth() ? HU_M[o.from.getMonth()] + ' ' + o.from.getDate() + '–' + o.to.getDate() + '.' : fmtDay(o.from) + ' – ' + fmtDay(o.to);
  }
  function text(it) { return S.level === 'egyetem' ? it.d + ' ' + it.u : it.d; }

  S.seasonalCard = function (date) {
    var p = S.seasonalPick(date), main = p.today[0], label, other;
    if (main) { label = '📅 Ma · ' + fmtDay(p.date); other = p.today.slice(1).map(function (x) { return { it: x }; }).concat(p.week); }
    else if (p.week.length) { main = p.week[0].it; label = '📅 Ezen a héten · ' + fmtOcc(p.week[0].o); other = p.week.slice(1); }
    else { main = p.season; label = '📅 ' + fmtDay(p.date) + ' · ' + (main ? main.t : ''); other = []; }
    if (!main) return '';
    bindQuiz();
    if (S.need && !S.lazyReady) S.need(function () { /* a „Tudtad?” tények később töltődnek be */
      [].forEach.call(document.querySelectorAll('[data-szz-links]'), function (el) { var it = D.filter(function (x) { return x.id === el.dataset.szzLinks; })[0]; if (it) el.innerHTML = linksHtml(it, 3); });
    });
    return '<section class="card szz-card"><div class="szz-top"><span class="szz-ico" aria-hidden="true">' + main.ico + '</span><div><small class="szz-when">' + esc(label) + '</small>' +
      '<h2><a href="#/naptar/' + main.id + '">' + esc(main.t) + '</a></h2></div></div><p class="szz-txt">' + esc(text(main)) + '</p>' +
      '<div class="szz-links" data-szz-links="' + main.id + '">' + linksHtml(main, 3) + '</div>' +
      '<details class="szz-det"><summary>🧠 Mini-kvíz: 3 kérdés a témához</summary>' + quizHtml(main) + '</details>' +
      '<div class="szz-foot">' + other.slice(0, 4).map(function (z) { return '<a class="chip" href="#/naptar/' + z.it.id + '">' + z.it.ico + ' ' + esc(z.it.t) + (z.o ? ' · ' + esc(fmtDay(z.o.from)) : '') + '</a>'; }).join('') +
      '<a class="chip szz-all" href="#/naptar">🗓️ Az egész év</a></div></section>';
  };

  if (!S.addRoute) return;

  function yearView(main, y) {
    var now = new Date(), tk = ymd(now), best = S.store.get('szezon.kviz', {});
    var rows = D.filter(function (x) { return !x.season; }).map(function (x) { return { it: x, o: occ(x, y) }; }).sort(function (a, b) { return a.o.from - b.o.from || a.o.to - b.o.to; });
    var months = HU_M.map(function (m, mi) {
      var r = rows.filter(function (z) { return z.o.from.getMonth() === mi && z.o.from.getFullYear() === y; });
      var se = D.filter(function (x) { return x.season && within(x, mk(y, mi + 1, 15)); })[0];
      return '<section class="card pad szz-month' + (now.getFullYear() === y && now.getMonth() === mi ? ' now' : '') + '"><h2>' + m.charAt(0).toUpperCase() + m.slice(1) + (se ? ' <span class="muted szz-sea">' + se.ico + ' ' + esc(se.t.toLowerCase()) + '</span>' : '') + '</h2>' +
        (r.length ? '<ul class="szz-days">' + r.map(function (z) {
          var on = ymd(z.o.from) <= tk && tk <= ymd(z.o.to);
          return '<li class="' + (on ? 'on' : '') + '"><a href="#/naptar/' + z.it.id + '?ev=' + y + '"><span class="szz-d">' + esc(fmtOcc(z.o).replace(/ \(.*\)$/, '')) + '</span><span class="szz-n">' + z.it.ico + ' ' + esc(z.it.t) + (on ? ' <b class="szz-now">MA</b>' : '') + (best[z.it.id] === 3 ? ' <span title="Hibátlan kvíz">🏆</span>' : '') + '</span></a></li>';
        }).join('') + '</ul>' : '<p class="muted">Ebben a hónapban nincs kiemelt nap.</p>') + '</section>';
    }).join('');
    var nSpec = rows.length, nAll = D.length;
    main.innerHTML = '<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><span>Naptár</span></nav>' +
      '<h1>🗓️ Ünnepek, évfordulók, világnapok – ' + y + '</h1><p class="lead">' + nSpec + ' jeles nap és időszak' + (nAll - nSpec ? ' + ' + (nAll - nSpec) + ' évszak' : '') + '. Mindegyikhez rövid ismertető, kapcsolódó lecke, érdekesség és egy 3 kérdéses mini-kvíz tartozik. A mozgó ünnepek (húsvét, anyák napja, advent…) és a napfordulók dátumát a program évről évre kiszámolja.</p>' +
      '<p class="row szz-yr"><a class="btn sm" href="#/naptar?ev=' + (y - 1) + '">← ' + (y - 1) + '</a>' + (y !== now.getFullYear() ? '<a class="btn sm" href="#/naptar">Idei év</a>' : '') + '<a class="btn sm" href="#/naptar?ev=' + (y + 1) + '">' + (y + 1) + ' →</a></p>' +
      (y === now.getFullYear() ? S.seasonalCard() : '') + '<div class="szz-year">' + months + '</div>';
    return true;
  }
  function detail(main, it, y) {
    var o = occ(it, y), best = S.store.get('szezon.kviz', {});
    bindQuiz();
    main.innerHTML = '<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><a href="#/naptar">Naptár</a><span>›</span><span>' + esc(it.t) + '</span></nav>' +
      '<div class="szz-dhead"><span class="szz-ico big" aria-hidden="true">' + it.ico + '</span><div><h1>' + esc(it.t) + '</h1><p class="muted">' + (it.season ? 'Évszak · ' : '') + esc(fmtOcc(o)) + ' ' + y + '</p></div></div>' +
      '<div class="card pad"><p class="szz-txt">' + esc(it.d) + '</p>' + (S.level === 'egyetem' ? '<p class="szz-uni">🎓 ' + esc(it.u) + '</p>' : '<details class="szz-more"><summary>🎓 Bővebben (egyetemi szint)</summary><p>' + esc(it.u) + '</p></details>') + '</div>' +
      '<h2>🔗 Kapcsolódó tartalom</h2><div class="szz-links wide" data-szz-links="' + it.id + '">' + linksHtml(it, 6) + '</div>' +
      '<h2>🧠 Mini-kvíz' + (best[it.id] === 3 ? ' <small class="muted">🏆 már hibátlanul megoldottad</small>' : '') + '</h2><div class="card pad">' + quizHtml(it) + '</div>' +
      '<p><a class="btn" href="#/naptar?ev=' + y + '">🗓️ Vissza a naptárhoz</a></p>';
    if (S.need && !S.lazyReady) S.need(function () { var el = main.querySelector('[data-szz-links]'); if (el) el.innerHTML = linksHtml(it, 6); });
    return true;
  }
  S.addRoute('naptar', { title: 'Naptár: jeles napok', nav: '', page: function (main, rest, params) {
    var y = params && +params.ev > 1900 && +params.ev < 2200 ? +params.ev : new Date().getFullYear();
    if (rest[0]) { var it = D.filter(function (x) { return x.id === rest[0]; })[0]; return it ? detail(main, it, y) : false; }
    return yearView(main, y);
  } });
})();
