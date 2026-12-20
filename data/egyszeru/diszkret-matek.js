/* Egyszerű magyarázatok iskolai nézethez: Diszkrét matematika. */
STUDIE.addSimple('diszkret-matek', {
  _course: 'A diszkrét matematika a **megszámolható dolgok** matematikája: egész számok, véges halmazok, pontokból és vonalakból álló hálózatok, igaz–hamis állítások. Erre épül a számítógép működése, a titkosítás, amely a bankkártyádat védi, és az útvonaltervező is, amely megkeresi a legrövidebb utat. A kurzus után tudni fogod, hogyan lehet valamit **biztosan bebizonyítani**, hogyan számold össze ügyesen a lehetőségeket, és hogyan írhatók le a hálózatok gráfokkal.',

  'iteletlogika': 'Az ítéletlogika igaz vagy hamis állításokkal számol, és megmondja, mikor igaz egy „és”, „vagy”, „ha…, akkor” kapcsolattal összerakott mondat.\n\nPéldául „esik az eső **és** fúj a szél” csak akkor igaz, ha mindkettő igaz. Egy táblázatban (**igazságtábla**) végig lehet nézni az összes esetet. A számítógép belül pontosan így „gondolkodik”: 0-kkal és 1-ekkel.',

  'implikacio': 'Az implikáció egy „ha…, akkor…” állítás, és fontos tudni, hogy a megfordítása nem mindig igaz.\n\n„Ha egy szám osztható 4-gyel, akkor páros” – ez igaz. De „ha egy szám páros, akkor osztható 4-gyel” már **hamis**: a 6 páros, mégsem osztható 4-gyel. Ugyanakkor a „ha páratlan, akkor nem osztható 4-gyel” mindig ugyanannyira igaz, mint az eredeti.',

  'kvantorok': 'A kvantorok azt fejezik ki, hogy valami **mindenkire** igaz, vagy **legalább egy** esetre.\n\nA „minden diák levizsgázott” tagadása nem az, hogy „senki sem vizsgázott le”, hanem az, hogy „van legalább egy diák, aki nem vizsgázott le”. Ezt a kis különbséget sokan elrontják, pedig a matematikában és a programozásban is nagyon fontos.',

  'logikai-ekvivalencia': 'Két állítás logikailag egyenértékű, ha minden esetben ugyanaz az igazságértékük, csak másképp vannak megfogalmazva.\n\nPéldául „nem igaz, hogy esik és fúj” ugyanazt jelenti, mint „nem esik, **vagy** nem fúj”. Ez a De Morgan-szabály: tagadáskor az „és”-ből „vagy” lesz. Az ilyen átalakításokkal egyszerűbbé tehetők a bonyolult feltételek, például egy program „if” utasításában.',

  'teljes-indukcio': 'A teljes indukció olyan bizonyítás, amely egy állítást az összes természetes számra egyszerre lát be, mint egy dominósor eldőlését.\n\nHa az **első dominó** eldől, és **minden dominó** magával rántja a következőt, akkor mind eldől. Ugyanígy: ha az állítás igaz 1-re, és minden számra igaz voltából következik a következőre is, akkor minden számra igaz. Mindkét rész kell – ha az első dominó nem dől el, semmi sem történik.',

  'eros-indukcio': 'Az erős indukció olyan dominósor, ahol egy dominót nem csak az előtte álló dönthet el, hanem bármelyik korábbi is.\n\nPéldául 4 és 5 forintos érmékkel minden összeg kifizethető 12 forinttól felfelé: ha a 12, 13, 14 és 15 megy, akkor minden nagyobb összeg is, mert csak hozzáteszünk egy négyest egy 4-gyel kisebb összeghez. Ilyenkor **több kezdő esetet** is ellenőrizni kell.',

  'indirekt-bizonyitas': 'Az indirekt bizonyításnál feltesszük, hogy az állítás nem igaz, és megmutatjuk, hogy ez képtelenséghez vezet.\n\nOlyan, mint egy nyomozás, ahol a gyanúsított alibije ellentmond önmagának. Így látható be például, hogy a **√2 nem írható fel törtként**, vagy hogy **végtelen sok prímszám van**. Ha a feltevés ellentmondáshoz vezet, akkor az eredeti állításnak igaznak kell lennie.',

  'ellenpelda': 'Az ellenpélda egyetlen eset, amely megmutatja, hogy egy „mindig igaz” állítás mégsem igaz mindig.\n\nAz n² + n + 41 képlet n = 0, 1, 2, …, 39-re mindig prímszámot ad – de n = 40-re 1681 = 41 · 41 jön ki. **Egy rossz eset elég** a cáfolathoz, viszont akárhány jó példa sem bizonyít be egy általános állítást.',

  'halmazmuveletek': 'A halmazműveletek megmondják, hogyan lehet halmazokat egyesíteni, közös részüket venni vagy egyiket a másikból elvenni.\n\nHa A = {1, 2, 3, 4} és B = {3, 4, 5}, akkor az **unió** (bármelyikben benne van) {1, 2, 3, 4, 5}, a **metszet** (mindkettőben benne van) {3, 4}. Olyan ez, mint két baráti kör: kik vannak legalább az egyikben, és kik vannak mindkettőben.',

  'hatvanyhalmaz': 'A hatványhalmaz egy halmaz összes részhalmazának gyűjteménye, az üres halmazt és az egészet is beleértve.\n\nHa egy pizzára 3 féle feltét kerülhet (sonka, gomba, kukorica), akkor minden feltétről külön eldöntöd, kéred-e: ez **2 · 2 · 2 = 8** féle pizza, a feltét nélkülit is beleszámolva. n dologból mindig 2ⁿ részhalmaz készíthető.',

  'relacio': 'A reláció azt írja le, hogy egy halmaz elemei között milyen kapcsolat áll fenn: kik vannak egymással „viszonyban”.\n\nPéldául „x ismeri y-t”, „x kisebb, mint y” vagy „x osztója y-nak”. Megvizsgálhatjuk, hogy a kapcsolat **kölcsönös-e** (ha én ismerlek, te is ismersz-e engem), vagy hogy **továbbadódik-e** (ha a < b és b < c, akkor a < c).',

  'ekvivalenciarelacio': 'Az ekvivalenciareláció olyan kapcsolat, amely a dolgokat egymást nem fedő csoportokba osztja aszerint, hogy „egyformák-e” valamilyen szempontból.\n\nPéldául „ugyanabban a hónapban születtek”: így egy osztály tanulói 12 csoportba sorolhatók, és mindenki pontosan egy csoportba kerül. Hasonlóan a számokat aszerint is csoportosíthatjuk, hogy **3-mal osztva** mennyi a maradékuk.',

  'reszbenrendezes': 'A részbenrendezés olyan sorrend, amelyben nem kell minden két dolgot összehasonlítani tudni.\n\nPéldául a „ezt előbb kell elvégezni, mint azt” kapcsolat: az alapozást előbb kell megcsinálni, mint a falat, de a festés és a villanyszerelés között nincs kötelező sorrend. Az ilyen kapcsolatokat egy **lépcsőzetes ábrával** (Hasse-diagrammal) szokás lerajzolni.',

  'fuggveny': 'A függvény olyan szabály, amely minden bemenethez pontosan egy kimenetet rendel.\n\nOlyan, mint egy automata: minden gombhoz pontosan egy termék tartozik. Ha két gomb sosem ad ugyanolyan terméket, a függvény **injektív**; ha minden termék elérhető valamelyik gombbal, **szürjektív**; ha mindkettő igaz, **bijektív** – ekkor a terméktől visszafelé is megmondható a gomb.',

  'szamossag': 'A számosság azt mondja meg, hány eleme van egy halmaznak – végtelen halmazokra is van értelme.\n\nKét halmaz egyformán nagy, ha az elemeik **párba állíthatók**. Meglepő módon a páros számok ugyanannyian vannak, mint az összes természetes szám (minden n-hez a 2n tartozik). A valós számok viszont **„többen” vannak**: őket nem lehet sorszámmal ellátva felsorolni.',

  'szorzatszabaly': 'A szorzási szabály szerint, ha egy döntést két lépésben hozunk meg, a lehetőségek száma a két lépés lehetőségeinek szorzata.\n\nHa 3 póló és 4 nadrág közül választasz, **3 · 4 = 12** féle öltözet van. Ha viszont csak egyet választasz – vagy egy pólót, vagy egy nadrágot –, akkor a lehetőségeket össze kell adni: 3 + 4 = 7.',

  'permutacio': 'A permutáció dolgok sorba rendezése: n különböző dolog n! = 1 · 2 · … · n féle sorrendbe rakható.\n\n3 könyv a polcon 3 · 2 · 1 = 6 féle sorrendben állhat. Ha vannak egyforma elemek – például a MATEMATIKA szó betűi –, akkor kevesebb a különböző sorrend, mert az egyforma betűk cseréje nem látszik.',

  'variacio': 'A variáció azt számolja, hányféleképpen lehet néhány dolgot kiválasztani úgy, hogy a sorrend is számít.\n\n8 futó közül az aranyérmes 8-féle, az ezüstérmes már csak 7-féle, a bronzérmes 6-féle lehet: **8 · 7 · 6 = 336** dobogó. Ha ugyanaz a dolog többször is választható (mint egy kód számjegyei), akkor minden helyre ugyanannyi lehetőség marad.',

  'kombinacio': 'A kombináció azt számolja, hányféleképpen választható ki néhány dolog úgy, hogy a sorrend nem számít.\n\nAz ötöslottón 90 számból 5-öt húznak, és mindegy, milyen sorrendben: így **43 949 268** különböző szelvény lehetséges. Ezért olyan kicsi az esély a főnyereményre.',

  'ismetleses-kombinacio': 'Az ismétléses kombináció azt számolja, hányféleképpen választható ki valamennyi darab néhány fajtából, ha egy fajtából többet is vehetünk.\n\nHa a cukrászdában 3 féle sütiből 5 darabot veszel, **21** féle kosarat állíthatsz össze. Egy trükkel számolható: képzeld el az 5 sütit sorban, és 2 elválasztó vonallal osztod fajtákra őket.',

  'binomialis-tetel': 'A binomiális tétel megmondja, hogyan bontható ki egy kéttagú összeg hatványa, például (a + b)⁴, anélkül hogy sokszor be kellene szorozni.\n\nAz együtthatók a Pascal-háromszögből olvashatók ki: (a + b)² = a² + **2**ab + b², (a + b)³ = a³ + **3**a²b + **3**ab² + b³. Az együttható azt mutatja, hányféleképpen jöhet ki az adott tag a beszorzáskor.',

  'pascal-haromszog': 'A Pascal-háromszög olyan számháromszög, amelyben minden szám a felette álló két szám összege.\n\nA széleken 1-esek állnak, belül pedig 1, 2, 1; 1, 3, 3, 1; 1, 4, 6, 4, 1… következik. A számok azt is megmutatják, hányféleképpen választható ki néhány dolog egy csoportból, és minden sor összege **a 2 egy hatványa**.',

  'szitaformula': 'A szitaformula segít megszámolni, hány elem van legalább egy csoportban, ha a csoportok átfedik egymást.\n\nHa egy osztályban 15-en focizni, 10-en úszni járnak, és 4-en mindkettőre, akkor nem 25, hanem **15 + 10 − 4 = 21** tanuló sportol, mert a 4 „kétsportost” különben kétszer számolnánk. Több csoportnál felváltva vonunk le és adunk hozzá.',

  'skatulyaelv': 'A skatulyaelv szerint, ha több tárgy van, mint doboz, akkor valamelyik dobozba legalább két tárgy kerül.\n\nHa 13 ember van egy szobában, közülük kettő **biztosan** ugyanabban a hónapban született, mert csak 12 hónap van. Az elv egyszerű, mégis meglepő dolgokat lehet vele bizonyítani – csak azt nem mondja meg, melyik dobozban van a kettő.',

  'linearis-rekurzio': 'A rekurzió olyan szabály, amely egy sorozat minden tagját a korábbi tagokból számolja ki.\n\nPéldául a Hanoi tornyai játékban n korong áthelyezéséhez kétszer kell n − 1 korongot áthelyezni, plusz egy lépés: így 1, 3, 7, 15, … lépés kell, azaz **2ⁿ − 1**. Az ilyen szabályokhoz sokszor egy egyszerű, közvetlen képlet is található.',

  'fibonacci': 'A Fibonacci-sorozatban minden szám az előző kettő összege: 0, 1, 1, 2, 3, 5, 8, 13, 21, …\n\nEredetileg nyulak szaporodását modellezte, de a természetben is felbukkan, például a napraforgó magjainak spiráljaiban. Két szomszédos tag hányadosa egyre közelebb kerül az **aranymetszés** arányához, kb. 1,618-hoz.',

  'generatorfuggveny': 'A generátorfüggvény egy számsorozatot egyetlen „hosszú polinomba” csomagol, így a sorozattal algebrai úton lehet számolni.\n\nOlyan, mint egy ruhásszekrény, ahol minden polcra egy számot teszünk: a polc sorszáma az x kitevője, a polcon lévő szám az együtthatója. Így például kiszámolható, hányféleképpen fizethetsz ki **10 forintot** 1, 2 és 5 forintosokkal (10-féleképpen).',

  'oszthatosag': 'Az oszthatóság azt jelenti, hogy egy szám maradék nélkül megvan egy másikban, a maradékos osztás pedig megmondja, mennyi marad, ha nem.\n\n17 almát 5 gyereknek szétosztva mindenki 3-at kap, és **2 marad**: 17 = 3 · 5 + 2. A maradék mindig kisebb az osztónál, és sosem negatív. Erre épül a „mennyi az idő 100 óra múlva?” típusú számolás is.',

  'primszam': 'A prímszám olyan 1-nél nagyobb egész szám, amely csak 1-gyel és önmagával osztható, például 2, 3, 5, 7, 11.\n\nA prímek a számok „építőkockái”: minden egész szám (1-nél nagyobb) **egyféleképpen** bontható fel prímek szorzatára, például 360 = 2 · 2 · 2 · 3 · 3 · 5. Prímszámból végtelen sok van – ezt már az ókori görögök bebizonyították.',

  'lnko-euklidesz': 'A legnagyobb közös osztó az a legnagyobb szám, amely két számot is maradék nélkül oszt; az euklideszi algoritmus gyorsan kiszámolja.\n\nHa egy 252 cm és egy 198 cm hosszú szalagot egyforma, lehető leghosszabb darabokra akarsz vágni, a darab **18 cm** lesz. Az algoritmus ismételt maradékos osztással dolgozik, és nagyon nagy számokra is gyors.',

  'bezout': 'A Bézout-azonosság szerint két szám legnagyobb közös osztója mindig kirakható a két szám egész számú többszöröseinek összegéből.\n\nHa csak 252 és 198 grammos súlyaid vannak egy kétkarú mérlegen, akkor (mindkét serpenyőt használva) pontosan **18 grammot** ki tudsz mérni: 4 · 252 − 5 · 198 = 18. Ennél kisebb pozitív mennyiséget viszont nem.',

  'kongruencia': 'A kongruencia azt jelenti, hogy két szám ugyanazt a maradékot adja egy adott számmal osztva.\n\nAz óra is így működik: 15 óra és 3 óra ugyanazt mutatja a 12 órás számlapon, mert **12-vel osztva ugyanaz a maradékuk**. Ezzel a „maradékos számolással” könnyen kiszámolható például egy óriási hatvány utolsó számjegye is.',

  'linearis-kongruencia': 'A lineáris kongruencia olyan „maradékos egyenlet”, mint a 6x ≡ 4 (mod 10), ahol azt keressük, melyik x-re ad a 6x 10-zel osztva 4 maradékot.\n\nNéha több megoldás is van (itt x = 4 és x = 9), néha egy sem: a 6x ≡ 3 (mod 10) nem oldható meg, mert 6x mindig páros, így **10-zel osztva sem adhat páratlan maradékot**.',

  'modularis-inverz': 'A moduláris inverz olyan szám, amellyel szorozva a maradék 1 lesz – ez a „maradékos számolás” osztása.\n\nModulo 26 a 7 inverze a 15, mert 7 · 15 = 105, ami 26-tal osztva 1 maradékot ad. Ilyen szám csak akkor létezik, ha a két számnak **nincs közös osztója** 1-en kívül. A titkosítás visszafejtéséhez éppen ilyen inverzre van szükség.',

  'euler-fi': 'Az Euler-féle φ függvény megszámolja, hány szám van 1 és n között, amelynek n-nel nincs közös osztója (1-en kívül).\n\nPéldául 10-hez az 1, 3, 7 és 9 ilyen, tehát **φ(10) = 4**. Prímszámnál minden kisebb szám ilyen, így φ(7) = 6. Ez a szám fontos szerepet játszik az RSA titkosításban.',

  'kis-fermat': 'A kis Fermat-tétel szerint, ha p prímszám, és a nem osztható p-vel, akkor a-t (p − 1)-edik hatványra emelve a maradék p-vel osztva mindig 1.\n\nPéldául 3⁶ = 729, és 729 hetes maradéka 1. Ezzel óriási hatványok maradéka is gyorsan kiszámolható. Vigyázat: ha egy szám átmegy ezen a próbán, attól még **nem biztos**, hogy prím.',

  'euler-fermat': 'Az Euler–Fermat-tétel a kis Fermat-tétel általánosítása: ha a-nak és m-nek nincs közös osztója, akkor a^φ(m) maradéka m-mel osztva 1.\n\nEzért ismétlődnek a hatványok utolsó számjegyei: a 7 hatványai 7, 9, 3, 1, 7, 9, 3, 1… – **négyesével** ismétlődnek, mert φ(10) = 4. Ezen a tételen alapul az interneten használt RSA titkosítás is.',

  'kinai-maradektetel': 'A kínai maradéktétel szerint, ha ismerjük egy szám maradékait néhány olyan számmal osztva, amelyeknek nincs közös osztójuk, akkor a szám maradéka a szorzatukkal osztva is egyértelműen kiderül.\n\nEgy ősi kínai fejtörő: melyik szám ad 3-mal osztva 2, 5-tel osztva 3, 7-tel osztva 2 maradékot? A válasz a **23** (és minden 105-tel nagyobb szám). Ha a modulusoknak van közös osztójuk, a feladat ellentmondásos is lehet.',

  'graf': 'A gráf pontokból (csúcsokból) és az őket összekötő vonalakból (élekből) álló hálózat.\n\nGráf a metrótérkép, a közösségi háló (emberek és barátságok), az internet (gépek és kábelek) vagy egy település úthálózata. A gráfelmélet azt vizsgálja, milyen tulajdonságai vannak ezeknek a hálózatoknak, például **hogyan lehet eljutni** egyik pontból a másikba.',

  'fokszam': 'Egy csúcs fokszáma azt mondja meg, hány él indul ki belőle – például hány barátja van valakinek egy közösségi hálón.\n\nHa mindenki összeadja a barátai számát, az eredmény a barátságok számának **pontosan kétszerese**, mert minden barátságot ketten számolnak. Ezért nem lehet például, hogy egy 7 fős társaságban mindenkinek pontosan 3 barátja legyen.',

  'osszefuggoseg': 'Egy gráf összefüggő, ha bármely csúcsából bármely másikba el lehet jutni az élek mentén.\n\nEgy úthálózat akkor összefüggő, ha **minden városból minden városba** el lehet autózni. Ha a hálózat szigetekre szakad, a szigeteket komponenseknek hívjuk. Az útvonaltervezők és a hálózatok tervezői folyton ezt vizsgálják.',

  'euler-kor': 'Az Euler-kör olyan bejárás, amely a gráf minden élén pontosan egyszer halad végig, és oda érkezik vissza, ahonnan indult.\n\nEz a „rajzold meg egy vonallal, a ceruza felemelése nélkül” feladvány. A szabály egyszerű: ha **minden csúcsba páros sok él fut**, akkor körbe lehet járni; ha pontosan kettőbe páratlan, akkor az egyikből indulva a másikba érkezünk. Euler 1736-ban így oldotta meg a königsbergi hidak rejtvényét.',

  'hamilton-kor': 'A Hamilton-kör olyan körút, amely a gráf minden csúcsát pontosan egyszer látogatja meg, és visszatér a kiindulópontba.\n\nPéldául egy futár, aki minden címre egyszer megy el, majd hazatér. Meglepő módon erre **nincs egyszerű szabály** – nagy hálózatoknál még a számítógépnek is nagyon nehéz eldönteni, van-e ilyen kör. Csak olyan feltételeket ismerünk, amelyek teljesülése esetén biztosan van.',

  'fa': 'A fa olyan összefüggő gráf, amelyben nincs kör, vagyis bármely két pontja között pontosan egy út vezet.\n\nIlyen a családfa vagy a számítógépen a mappák szerkezete. Egy n pontú fának mindig **pontosan n − 1 éle** van: ha egy élet elveszel, szétesik, ha egyet hozzáadsz, kör keletkezik.',

  'cayley-tetel': 'A Cayley-tétel megmondja, hány különböző fa rajzolható n megszámozott pontra: pontosan nⁿ⁻² darab.\n\n4 megszámozott ponttal 4² = **16** különböző fa készíthető. A bizonyítás egy ügyes kódolással megy: minden fához egy rövid számsor (Prüfer-kód) tartozik, és minden számsorhoz pontosan egy fa.',

  'paros-graf': 'A páros gráf csúcsai két csoportra oszthatók úgy, hogy él csak a két csoport között fut, csoporton belül nem.\n\nPéldául diákok és szakkörök: él köti össze a diákot azzal a szakkörrel, ahová jár. Egy gráf pontosan akkor páros, ha **nincs benne páratlan hosszú kör** – ezt két színnel való kiszínezéssel könnyű ellenőrizni.',

  'konig-tetel': 'A párosítás olyan élek kiválasztása egy gráfban, amelyeknek nincs közös végpontja – mint amikor párokba állítjuk az embereket.\n\nKőnig Dénes magyar matematikus tétele szerint páros gráfban a **legtöbb pár** száma pontosan annyi, mint ahány csúcs **minimálisan** kell ahhoz, hogy minden élnek legalább az egyik végét kiválasszuk. Ezen alapul a híres „magyar módszer” is.',

  'hall-tetel': 'A Hall-tétel megmondja, mikor lehet mindenkinek párt (vagy feladatot) találni úgy, hogy senki ne maradjon ki.\n\nHa diákokat kell szakkörökhöz rendelni, és bármely diákcsoportnak **legalább annyi** szakkör tetszik összesen, ahányan vannak, akkor mindenki kaphat külön szakkört. Ha viszont két diáknak csak ugyanaz az egy szakkör tetszik, az nem megy.',

  'sikgraf': 'A síkgráf olyan gráf, amely papírra rajzolható úgy, hogy az élei ne keresztezzék egymást.\n\nAz ilyen rajzokra igaz Euler képlete: **csúcsok − élek + tartományok = 2** (a rajzon kívüli végtelen tartományt is számolva). Egy kockánál 8 − 12 + 6 = 2. Ennek fontos szerepe van például az áramköri lapok tervezésénél, ahol a vezetékek nem keresztezhetik egymást.',

  'kuratowski': 'A Kuratowski-tétel megmondja, pontosan mikor rajzolható le egy gráf keresztezés nélkül: akkor, ha nincs benne két „tiltott” alakzat egyike sem.\n\nAz egyik az 5 pont, mindegyik mindegyikkel összekötve; a másik a „három ház, három közmű” feladat, ahol 3 házat kell vízzel, gázzal és árammal összekötni. Ez utóbbi **papíron lehetetlen** keresztezés nélkül.',

  'grafszinezes': 'A gráfszínezés azt jelenti, hogy a csúcsokat úgy festjük ki, hogy két összekötött csúcs ne kapjon azonos színt.\n\nA térképeknél ez az, hogy a szomszédos országok különböző színűek legyenek. A híres **négyszíntétel** szerint bármilyen síkbeli térképhez elég 4 szín – ezt csak 1976-ban, számítógép segítségével sikerült bebizonyítani. Színezéssel tervezhetők a vizsgaidőpontok is, hogy senkinek ne ütközzön két vizsgája.',

  'boole-algebra': 'A Boole-algebra az a „számolás”, amelyben csak két érték van, 0 és 1 (hamis és igaz), és a műveletek az „és”, a „vagy” és a „nem”.\n\nEz a számítógépek nyelve: minden processzor ilyen műveletek milliárdjait végzi másodpercenként. Ugyanezek a szabályok érvényesek a halmazokra is, ahol a „vagy” az unió, az „és” a metszet.',

  'boole-fuggveny': 'A Boole-függvény olyan szabály, amely néhány igen/nem bemenethez egy igen/nem kimenetet rendel.\n\nPéldául a „többségi szavazás” három bemenetre: az eredmény igen, ha **legalább kettő** igen. Minden ilyen függvény felírható „és”, „vagy” és „nem” műveletekkel, és ebből építhető meg a megfelelő elektronikus áramkör.',

  'teljes-rendszer': 'Egy műveletkészlet teljes, ha belőle minden logikai művelet összerakható.\n\nMeglepő, de **egyetlen művelet** is elég lehet: a NAND („nem és”) kapuból bármilyen digitális áramkör megépíthető. Ezért gyártanak olyan chipeket, amelyek csak ilyen kapukat tartalmaznak. Az „és” meg a „vagy” együtt viszont nem elég, mert belőlük a tagadás nem állítható elő.'
});
