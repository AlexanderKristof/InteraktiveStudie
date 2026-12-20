/* Egyszerű magyarázatok (iskolai szint): Operációs rendszerek. */
STUDIE.addSimple('operacios-rendszerek', {
  _course: 'Az operációs rendszer (például a Windows, a macOS, a Linux vagy a telefonodon az Android) az a program, amely a gép „házmestere”: eldönti, melyik alkalmazás mikor használhatja a processzort, mennyi memóriát kap, és hová kerülnek a fájljai. Nélküle minden programnak magának kellene értenie a lemezhez, a képernyőhöz és a billentyűzethez. A kurzusban megnézzük, hogyan tud egy gép látszólag egyszerre sok programot futtatni, hogyan nem zavarják egymást, és mi történik, ha elfogy a memória.',

  'os-szerep': 'Az operációs rendszer a hardver és a programok között álló „házmester”, amely elosztja a gép erőforrásait, és egyszerű eszközöket ad a programoknak.\n\nOlyan, mint egy iskola titkársága: beosztja, melyik osztály mikor melyik termet használja, és a diákoknak nem kell tudniuk, hol van a kazánház. A programok is csak annyit mondanak: „nyisd meg ezt a fájlt”, és az operációs rendszer elintézi a többit.',

  'kernel-user-mod': 'A processzornak két üzemmódja van: a „főnöki” kernelmódban mindent szabad, a „vendég” felhasználói módban a veszélyes utasítások tilosak.\n\nOlyan, mint egy étterem: a vendég a teremben ülhet és rendelhet, de a konyhába nem mehet be. Ha valamit szeretne, szól a pincérnek. A programok is felhasználói módban futnak, és ha egy tiltott dolgot próbálnak, a processzor megállítja őket – így egy hibás program nem tudja tönkretenni az egész gépet.',

  'rendszerhivas': 'A rendszerhívás az a „csengő”, amellyel egy program az operációs rendszertől szolgáltatást kér, például egy fájl beolvasását.\n\nOlyan, mint a könyvtárban a pult: nem mehetsz be a raktárba, de elkérheted a könyvet. A könyvtáros ellenőrzi, hogy jogosult vagy-e rá, kihozza, majd visszaadja. Minden fájlművelet, internetkapcsolat vagy új program indítása így történik.',

  'megszakitas': 'A megszakítás egy jelzés, amellyel egy eszköz (például a billentyűzet vagy az időzítő) azonnal magára vonja a processzor figyelmét.\n\nOlyan, mint amikor tanulás közben megszólal a csengő: abbahagyod, kinyitod az ajtót, aztán ott folytatod, ahol tartottál. Az óra rendszeresen „csenget” a processzornak, így az operációs rendszer akkor is visszakapja az irányítást, ha egy program sosem állna le magától.',

  'kernel-architektura': 'A kernel felépítése lehet egyetlen nagy egység (monolitikus), vagy egy kicsi mag, amely köré külön kis programok épülnek (mikrokernel).\n\nA monolitikus kernel olyan, mint egy nagy étterem egyetlen konyhával: minden gyors, de ha a konyhában tűz üt ki, az egész bezár. A mikrokernel olyan, mint egy ételudvar külön standokkal: ha az egyik bezár, a többi működik, de a standok közötti „üzengetés” lassabb.',

  'folyamat': 'A folyamat egy éppen futó program, saját memóriával és saját „munkaasztallal”.\n\nA program olyan, mint egy recept a szakácskönyvben, a folyamat pedig az, amikor valaki épp főz belőle. Ugyanabból a receptből egyszerre többen is főzhetnek, mindenki a saját konyhájában. A folyamatok így nem keverik össze egymás hozzávalóit.',

  'pcb': 'A folyamatleíró egy „adatlap”, amelyben az operációs rendszer minden fontos dolgot feljegyez egy futó programról.\n\nOlyan, mint egy könyvjelző és egy jegyzetlap egyben: ha egy programot meg kell állítani, ide írják fel, hol tartott, mi volt a „fejében” (a processzor regisztereiben), és milyen fájlokat használ. Így később pontosan ott folytatható, ahol abbamaradt.',

  'folyamatallapot': 'Egy futó program több állapotban lehet: épp fut, futásra kész és sorára vár, vagy valamire (például egy fájlra) várakozik.\n\nOlyan, mint egy orvosi rendelő: aki bent van, az „fut”; aki a váróteremben ül, az „kész”; aki leletre vár a laborból, az „várakozik”. Aki megkapta a leletet, nem megy rögtön be az orvoshoz, hanem visszaül a váróba, amíg szólítják.',

  'kontextusvaltas': 'A környezetváltás az, amikor a processzor átvált egyik programról a másikra: elmenti az egyiket, és betölti a másikat.\n\nOlyan, mint amikor két házi feladat között váltasz: becsukod a matekfüzetet egy könyvjelzővel, és előveszed a nyelvtant. Ez a váltás maga időbe kerül, és közben egyik feladattal sem haladsz. Ezért nem jó túl gyakran váltogatni.',

  'fork-exec': 'Unix-rendszerekben új programot úgy indítunk, hogy a futó program előbb lemásolja magát (fork), majd a másolat átalakul az új programmá (exec).\n\nOlyan, mint amikor egy sejt kettéosztódik, és az egyik új sejt aztán egészen más feladatot kap. A szülő folyamat közben megvárhatja, amíg a „gyereke” befejezi a munkát. Ha nem figyel rá, „zombi” folyamat marad utána.',

  'szal': 'A szál egy programon belüli önálló „munkás”: egy programnak több szála is lehet, és ezek ugyanazon az adaton dolgoznak.\n\nOlyan, mint egy konyhában több szakács: közös a hűtő és a pult (a memória), de mindenkinek saját jegyzete van arról, hol tart. Így gyorsabban kész lehet a vacsora, de vigyázniuk kell, hogy ne nyúljanak egyszerre ugyanahhoz a tálhoz.',

  'konkurencia-parhuzamossag': 'Konkurencia az, amikor több feladat „folyamatban van” egyszerre; párhuzamosság az, amikor tényleg ugyanabban a pillanatban zajlanak.\n\nEgy zsonglőr egyszerre három labdával dolgozik, de a kezében egyszerre csak egyet-kettőt fog: ez konkurencia. Ha három zsonglőr dobál egymás mellett, az párhuzamosság. Egy egymagos gép csak az elsőre képes, több mag kell a másodikhoz.',

  'ipc': 'A folyamatok közötti kommunikáció az, ahogyan az egymástól elzárt programok adatot cserélnek: vagy egy közös „táblára” írnak, vagy üzeneteket küldenek egymásnak.\n\nA közös memória olyan, mint egy közös faliújság: gyors, de figyelni kell, hogy ketten ne írjanak egyszerre ugyanoda. Az üzenetküldés olyan, mint a levelezés: lassabb, mert a postás (az operációs rendszer) viszi át, cserébe rendezettebb.',

  'csovezetek': 'A csővezeték egy egyirányú „cső”, amelynek az egyik végén egy program adatot tölt bele, a másik végén egy másik program kiveszi.\n\nOlyan, mint egy futószalag két munkás között: az egyik rápakol, a másik leveszi, ugyanabban a sorrendben. Ha a szalag megtelik, az első vár; ha üres, a második vár. Így lehet egyszerű programokat összekapcsolni egy nagyobb feladathoz.',

  'utemezesi-metrikak': 'Az ütemező dönti el, hogy a sorban álló programok közül melyik kapja meg a processzort; a jóságát különböző idők mérésével ítéljük meg.\n\nOlyan, mint egy bolt pénztárosa: fontos, hogy átlagosan mennyit állnak a vevők a sorban, mennyi idő alatt jut sorra valaki először, és hány vevőt szolgál ki óránként. Ezek a célok néha ütköznek egymással, ezért nincs mindenben legjobb megoldás.',

  'fcfs': 'Az FCFS ütemezés a legegyszerűbb: aki előbb jött, az előbb kerül sorra, és addig marad, amíg végez.\n\nOlyan, mint egy hagyományos sor a postán. Igazságos, de ha előtted valaki húsz csomagot ad fel, neked is ki kell várnod, pedig csak egy bélyeget akartál venni.',

  'sjf-srtf': 'Az SJF ütemezés mindig a legrövidebb munkát veszi előre; az SRTF még egy éppen futó hosszú munkát is félbeszakít, ha rövidebb érkezik.\n\nOlyan, mint amikor a pénztárnál előreengeded azt, akinek csak egy kiflije van: így átlagosan mindenki kevesebbet vár. A gond az, hogy előre nem mindig tudjuk, kinek mennyi dolga lesz, és a hosszú munkák akár örökké várhatnak.',

  'round-robin': 'A round-robin ütemezésnél mindenki sorban kap egy rövid időszeletet, aztán visszaáll a sor végére.\n\nOlyan, mint amikor egy társasjátékban mindenki egy kört léphet, aztán a következő jön. Senkinek sem kell sokat várnia, hogy egyáltalán sorra kerüljön, de egy hosszú feladat sok apró részletben készül el. Ha túl rövid a kör, az örökös váltogatás viszi el az időt.',

  'prioritasos-utemezes': 'A prioritásos ütemezésnél a fontosabb programok előbb kerülnek sorra, mint a kevésbé fontosak.\n\nOlyan, mint a kórházi sürgősségi osztály: a súlyos sérült előbb kerül sorra, mint akinek csak a bokája fáj. Hogy a kevésbé sürgős betegek se várjanak örökké, a várakozással egyre „fontosabbá” válnak: ezt hívják öregítésnek.',

  'mlfq': 'A többszintű visszacsatolt sorok ütemezője figyeli, hogyan viselkednek a programok, és ennek alapján sorolja őket gyorsabb vagy lassabb sorokba.\n\nOlyan, mint egy úszóedzés sávjai: aki rövid távokat úszik gyorsan, a gyors sávban marad, aki hosszan és lassan, azt átteszik a lassú sávba. Időnként mindenki visszakerül a gyors sávba, hogy senki ne ragadjon ott örökre.',

  'cfs': 'A Linux ütemezője igyekszik a processzort igazságosan, a programok súlya szerinti arányban elosztani.\n\nOlyan, mint amikor egy tortát a vendégek között úgy osztanak el, hogy mindenki a neki járó arányban kapjon. Az ütemező számon tartja, ki mennyit „evett” már, és mindig az kap a következő falatból, aki eddig a legkevesebbet kapta.',

  'kritikus-szakasz': 'A kritikus szakasz a programnak az a része, ahol egy közös dologhoz nyúl, ezért egyszerre csak egy szál lehet benne.\n\nOlyan, mint egy egyszemélyes öltözőfülke: amíg valaki bent van, a többiek kint várnak. A jó szabályok szerint senki sem várhat a végtelenségig, és ha üres a fülke, valakinek be is kell jutnia.',

  'adatverseny': 'Adatverseny akkor van, ha két szál ugyanazt a memóriát használja egyszerre, legalább az egyik ír bele, és semmilyen szabály nem rendezi a sorrendjüket.\n\nOlyan, mint amikor ketten egyszerre írnak ugyanarra a táblára ugyanabba a sorba: az eredmény olvashatatlan krix-krax lehet. Az egyik legalattomosabb hiba, mert néha minden jól megy, néha nem.',

  'versenyhelyzet': 'Versenyhelyzet az, amikor a program eredménye attól függ, hogy a szálak milyen sorrendben érnek célba, és van rossz sorrend is.\n\nKét barátod megnézi a hűtőt, látja, hogy nincs tej, és mindketten elmennek venni: a végén két liter lesz otthon. Mindketten „rendesen” megnézték a hűtőt, a hiba az, hogy a megnézés és a vásárlás között a másik is ugyanezt tette.',

  'peterson': 'A Peterson-algoritmus egy ügyes szabály arra, hogy két szál zár nélkül, csak két közös jelzővel felváltva és biztonságosan használhasson egy közös dolgot.\n\nOlyan, mint amikor két ember egy szűk ajtónál mindketten jelzik, hogy át akarnak menni, de udvariasan a másikat engedik előre: aki utoljára mondta, hogy „csak utánad”, az vár. A mai gépeken csak extra óvintézkedésekkel működik, mert a processzor átrendezheti a lépéseket.',

  'atomi-muvelet': 'Az atomi művelet olyan lépés, amelyet senki nem tud félbeszakítani: vagy egészen megtörténik, vagy egyáltalán nem.\n\nOlyan, mint amikor a boltban egy mozdulattal elveszed az utolsó doboz tejet a polcról: senki nem tudja közben ugyanazt a dobozt megfogni. A processzor ilyen oszthatatlan utasításokat kínál, és ezekre épülnek a zárak.',

  'mutex': 'A mutex egy zár, amelyet egyszerre csak egy szál tarthat a kezében, és csak az nyithatja ki, aki bezárta.\n\nOlyan, mint a mosdó kulcsa a benzinkúton: aki elkérte, az mehet be, és neki kell visszaadnia. Amíg nála van, a többiek várnak. Ez biztosítja, hogy egy közös adathoz egyszerre csak egy szál nyúljon.',

  'szemafor': 'A szemafor egy számláló, amely megmondja, hány szál mehet még be; ha nulla, a következő vár, amíg valaki ki nem jön.\n\nOlyan, mint egy parkolóház kijelzője: mutatja, hány hely szabad. Aki behajt, csökkenti, aki kihajt, növeli a számot. A mutexszel ellentétben itt bárki „visszaadhat” egy helyet, ezért jelzésre is használható.',

  'monitor': 'A monitor egy olyan „őrzött szoba” a programban, amelybe egyszerre csak egy szál léphet be, és ahol a szálak egy adott feltételre várva el is aludhatnak.\n\nOlyan, mint egy ügyfélszolgálati iroda egy ügyintézővel: egyszerre egy ügyfél van bent. Ha az ügyfélnek egy iratra kell várnia, kimegy a folyosóra, és akkor szólítják vissza, ha megjött. Visszatérve viszont újra meg kell néznie, tényleg ott van-e az irat.',

  'holtpont': 'Holtpont az, amikor programok úgy várnak egymásra, hogy egyikük sem tud továbblépni soha.\n\nKépzelj el egy kereszteződést, ahol négy autó egyszerre érkezik, és mindegyik a jobbról jövőt engedné el: senki sem indul. Ehhez négy feltétel kell egyszerre: a dolgok nem megoszthatók, mindenki tart valamit és vár másra, senkitől sem lehet elvenni, és a várakozás körbeér.',

  'bankar': 'A bankáralgoritmus csak akkor ad oda egy erőforrást, ha utána is biztosan van olyan sorrend, amelyben mindenki befejezheti a munkáját.\n\nOlyan, mint egy óvatos bankár, aki csak akkor ad hitelt, ha akkor is minden ügyfelét ki tudja szolgálni, amikor mindegyik a maximális összeget kéri. Ehhez előre tudnia kell, ki legfeljebb mennyit fog kérni.',

  'eheztetes': 'Éheztetés az, amikor egy program a végtelenségig nem jut sorra, miközben a többiek vígan haladnak.\n\nOlyan, mint amikor a menzán mindig előreengednek valakit, és te sosem jutsz a pulthoz. Az élőpont pedig az, amikor két ember a folyosón egyszerre lép ugyanarra az oldalra kitérni, újra és újra: mozognak, mégsem jutnak tovább.',

  'prioritasinverzio': 'Prioritásinverzió az, amikor egy fontos program egy kevésbé fontosra vár, és közben egy közepesen fontos mindkettőt feltartja.\n\nOlyan, mint amikor a mentőautó egy szűk utcában egy lassú traktor mögött áll, és a traktort közben egy csapat biciklista sem engedi haladni. A megoldás: amíg a traktor útban van, ő is „kék lámpát” kap, hogy gyorsan kiálljon.',

  'cimforditas': 'A programok nem a memória valódi címeit látják, hanem saját „kitalált” címeket, amelyeket a hardver minden lépésnél valódi címre fordít.\n\nOlyan, mint egy szálloda: a vendég a „7-es szoba” névvel hivatkozik a szobájára, és a recepció tudja, hogy ez valójában a 3. emelet melyik ajtaja. A vendég nem tud véletlenül bemenni egy másik vendég szobájába.',

  'lapozas': 'A lapozás során a program memóriáját egyforma kis darabokra (lapokra) vágjuk, és ezek bárhová kerülhetnek a valódi memóriában.\n\nOlyan, mint egy könyv, amelynek a lapjait egy gyűrűs mappába bárhová befűzheted, mert egy tartalomjegyzék megmondja, melyik lap hol van. Így nem kell egy nagy, összefüggő üres helyet keresni.',

  'laptabla': 'A laptábla az a „tartalomjegyzék”, amely megmondja, hogy a program melyik lapja a valódi memória melyik helyén van.\n\nMinden sorában ott van a hely száma, és néhány jelző is: például hogy a lap egyáltalán bent van-e a memóriában, szabad-e írni, és használták-e mostanában. Ha egy lap nincs bent, a gép szól az operációs rendszernek, hogy hozza be.',

  'tobbszintu-laptabla': 'A többszintű laptábla egy „tartalomjegyzékek tartalomjegyzéke”, hogy ne kelljen óriási táblát tárolni a használaton kívüli részekhez.\n\nOlyan, mint egy lexikon: van egy kötetjegyzék, és csak azokhoz a kötetekhez kell részletes tartalomjegyzék, amelyeket tényleg megvettél. Cserébe a keresés egy-két lépéssel hosszabb.',

  'tlb': 'A TLB egy kicsi, villámgyors jegyzetfüzet a processzorban, amelyben a legutóbb lefordított címek vannak.\n\nOlyan, mint amikor a leggyakrabban hívott telefonszámokat fejből tudod, és nem kell minden alkalommal a telefonkönyvben keresned. Mivel a programok sokszor ugyanazokat a helyeket használják, a legtöbb fordítás innen gyorsan megvan.',

  'szegmentalas': 'A szegmentálásnál a program memóriáját értelmes, különböző méretű részekre osztjuk: kódra, adatokra, veremre.\n\nOlyan, mint egy iskolatáska rekeszekkel: külön rekesz a tolltartónak, a füzeteknek és az uzsonnának. Mindegyik rekesznek megvan a mérete, és ha túlnyúlsz rajta, a gép megállít. Hátránya, hogy a különböző méretű rekeszek között kihasználatlan rések maradnak.',

  'toredezettseg': 'A tördelődés az, amikor a memóriában van szabad hely, de rossz formában: vagy kis, szétszórt darabokban, vagy kiosztott, de kihasználatlan részekben.\n\nOlyan, mint egy parkoló, ahol összesen tíz autónak lenne hely, de mindenhol csak egy-egy szabad hely van szétszórva, így egy busz nem fér be. A belső tördelődés pedig olyan, mint amikor egy kis cipőt egy nagy dobozban tárolsz.',

  'virtualis-memoria': 'A virtuális memória azt a látszatot kelti minden programnak, hogy saját, nagy memóriája van, és csak a ténylegesen használt részek vannak bent a valódi memóriában.\n\nOlyan, mint egy kis íróasztal és egy nagy szekrény: az asztalon csak azok a könyvek vannak, amelyekből épp tanulsz, a többi a szekrényben. Ez jól működik, amíg nem kell folyton fordulni a szekrényhez.',

  'laphiba': 'Laphiba akkor történik, amikor egy program olyan lapot akar használni, amely épp nincs a memóriában; ilyenkor az operációs rendszer behozza.\n\nOlyan, mint amikor tanulás közben kell egy könyv, ami a szekrényben van: fel kell állnod érte, ez sokkal lassabb, mint az asztalról elvenni. Nem hiba a szó rossz értelmében, csak egy lassú kitérő.',

  'lapcsere': 'Ha a memória megtelt, és egy új lapnak kell hely, a lapcserélő dönti el, melyik lapot tegyük vissza a „szekrénybe”.\n\nOlyan, mint amikor az asztalodon nincs több hely: visszateheted azt a könyvet, amelyet legrégebben tettél ki, vagy azt, amelyet legrégebben használtál. Érdekesség: az első módszernél előfordulhat, hogy nagyobb asztal mellett is többször kell felállnod – ezt egy magyar kutatóról, Bélády Lászlóról nevezték el.',

  'clock': 'A Clock algoritmus körbejár a lapokon, mint egy óramutató, és csak azt a lapot dobja ki, amelyet mostanában nem használtak; aki használatban volt, kap még egy esélyt.\n\nOlyan, mint egy tanár, aki körbejár a padok között: akinél épp nyitva van a könyv, azt most békén hagyja, de becsukja a könyvét; ha a következő körre sem nyitotta ki újra, azt viszi el.',

  'vergodes': 'Vergődés az, amikor a gép szinte csak lapok cserélgetésével foglalkozik, és alig marad ideje a tényleges munkára.\n\nOlyan, mint amikor egy apró asztalon öt tantárgyból próbálsz egyszerre tanulni: folyton cserélgeted a könyveket, és közben egy sort sem olvasol el. A megoldás: egyszerre kevesebb tantárgy.',

  'munkahalmaz': 'A munkahalmaz azoknak a lapoknak a köre, amelyeket egy program az utóbbi időben használt, vagyis amelyekre most épp szüksége van.\n\nOlyan, mint a mai órarendedhez szükséges könyvek: nem az összes könyved, csak azok, amelyek ma kellenek. Ha ezek elférnek a táskádban, minden rendben van; ha nem, folyton hazaszaladnál.',

  'fajlrendszer': 'A fájlrendszer az a rendszer, amely meghatározza, hogyan tárolja a gép a fájlokat és mappákat a háttértáron, és hogyan találja meg őket.\n\nOlyan, mint egy könyvtár katalógusa és polcrendje: a könyveket kis egységekbe rendezi, nyilvántartja, hol van szabad hely, és név alapján bármit gyorsan megtalál.',

  'inode': 'Az inode egy fájl „személyi lapja”: rajta van a mérete, a tulajdonosa, a jogai, és hogy a lemez mely darabjain található a tartalma – csak a neve nincs rajta.\n\nA nevet a mappa tárolja, egy mutatóval az inode-ra. Ezért lehet egy fájlnak több neve is, és ezért gyors az átnevezés: csak a mappában lévő cetlit kell átírni.',

  'konyvtar': 'A könyvtár (mappa) egy névjegyzék, amely megmondja, melyik név melyik fájlhoz tartozik; a linkek pedig további nevek vagy hivatkozások ugyanarra a fájlra.\n\nA kemény link olyan, mintha egy embernek két teljes értékű neve lenne. A szimbolikus link olyan, mint egy cetli: „lásd ott és ott”. Ha a cetlin szereplő fájl eltűnik, a cetli üres hivatkozás marad.',

  'naplozas': 'A naplózó fájlrendszer minden nagyobb módosítás előtt feljegyzi egy naplóba, mit fog csinálni, így áramszünet után is rendet tud rakni.\n\nOlyan, mint amikor bútorátrendezés előtt felírod a tervet egy papírra: ha közben elmegy az áram, a papír alapján tudod, mit fejezz be vagy mit hagyj abba. Így a fájlrendszer nem marad zűrzavaros állapotban.',

  'lemezutemezes': 'A lemezütemezés dönti el, milyen sorrendben olvassa a merevlemez a kért adatokat, hogy az olvasófejnek minél kevesebbet kelljen mozognia.\n\nOlyan, mint egy lift: nem cikázik össze-vissza a kérések sorrendjében, hanem felfelé menet mindenkit felvesz, aztán lefelé. A modern, mozgó alkatrész nélküli SSD-knél ez sokkal kevésbé számít.',

  'raid': 'A RAID több lemezt fog össze egy nagy, gyorsabb vagy biztonságosabb egységgé, hogy egy lemez meghibásodása se okozzon adatvesztést.\n\nOlyan, mint amikor egy fontos jegyzetet két füzetbe is leírsz, vagy úgy, hogy egy elveszett oldal a többiből visszaszámolható legyen. Fontos: ha véletlenül kitörölsz valamit, az minden példányból eltűnik, ezért a RAID nem helyettesíti a biztonsági mentést.',

  'virtualizacio': 'A virtualizáció egy gépen több „kitalált” számítógépet futtat, mindegyikben saját operációs rendszerrel.\n\nOlyan, mint egy nagy ház, amelyet több különálló lakásra osztottak: mindegyik lakásnak saját bejárata és kulcsa van, de közös az épület. A „házmester” (a hypervisor) osztja el az áramot, a vizet és a helyet a lakások között.',

  'kontener': 'A konténer egy elzárt „rekesz” a gépen, amelyben egy program úgy fut, mintha egyedül lenne, de közben az operációs rendszer magját a többiekkel közösen használja.\n\nOlyan, mint egy kollégiumi szoba: saját ajtó, saját bútorok, de a konyha és a vízvezeték közös. Gyorsabban „berendezhető”, mint egy külön lakás (virtuális gép), de kevésbé elszigetelt.',

  'hozzaferes-vezerles': 'A hozzáférés-vezérlés dönti el, hogy ki mit tehet meg egy fájllal vagy eszközzel: olvashatja, módosíthatja vagy futtathatja.\n\nOlyan, mint egy iskola kulcsrendszere: a tanár minden tanterembe bemehet, a diák csak a saját osztályába, a karbantartó a kazánházba is. A számítógép minden ajtónyitásnál ellenőrzi, van-e hozzá kulcsod.',

  'legkisebb-jogosultsag': 'A legkisebb jogosultság elve szerint minden program és felhasználó csak annyi jogot kapjon, amennyi a feladatához feltétlenül kell.\n\nOlyan, mint amikor a virágot locsoló szomszédnak csak a lakáskulcsot adod oda, a széfét nem. Ha a kulcs rossz kezekbe kerül, a kár így sokkal kisebb.'
});
