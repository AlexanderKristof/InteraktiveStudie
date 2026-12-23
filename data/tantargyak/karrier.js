/* Tantárgy: Karrier és soft skillek – kommunikáció, előadás, tárgyalás, konfliktus, csapat és vezetés,
 * időgazdálkodás, visszajelzés, kapcsolatépítés, bértárgyalás, karriertervezés.
 * Interaktív elemek: js/karrier-widgets.js (kar-interju, kar-helyzet, kar-eisenhower, kar-prezi); önálló oldal: #/karrier.
 * Nem ismétli a Felnőtt élet tantárgy önéletrajz-, interjú- és munkaszerződés-anyagát, a pályaorientációt (#/palya)
 * és a pszichológia leckéit – ezekre linkel. Tényellenőrzés: 2026. november. */
STUDIE.addSubject({
  id: 'karrier',
  stage: 'elet',
  title: 'Karrier és soft skillek',
  icon: '💼',
  color: '#b5651d',
  description: 'Kommunikáció és aktív hallgatás, prezentáció, tárgyalás, konfliktuskezelés, csapatmunka és vezetés, időgazdálkodás, visszajelzés, networking, bértárgyalás és karriertervezés – interjú-szimulátorral és helyzetgyakorlatokkal.',
  intro: 'A munkahelyen a szakmai tudás csak az egyik fele a sikernek. A másik fele az, **hogyan dolgozol együtt másokkal**: hogyan kérdezel, hogyan mondasz nemet, hogyan kezeled a vitát, hogyan adsz elő, és hogyan kérsz fizetésemelést. Ezeket **soft skilleknek** (puha készségeknek) hívják – és jó hír, hogy **tanulhatók**, akárcsak egy szakma.\n\nA leckékben sok a gyakorlás: **interjú-szimulátor**, **helyzetgyakorlatok** (mit tennél, ha…?), **Eisenhower-mátrix** és **prezentáció-időzítő**. Ezeket egy helyen is megtalálod a [[#/karrier|Karrier-műhelyben]].\n\nAz önéletrajzról, a motivációs levélről és a munkaszerződésről a Felnőtt élet tantárgy szól: [[#/lecke/felnott-elet/allaskereses|Álláskeresés]], [[#/lecke/felnott-elet/munkaszerzodes|Munkaszerződés]]. Ha még azt keresed, milyen pálya illik hozzád: [[#/palya|Pályaorientáció]].',
  lessons: [
    /* ------------------------------------------------------------------ 1 */
    {
      id: 'kommunikacio',
      title: 'Kommunikáció és aktív hallgatás',
      level: 1, minutes: 15,
      summary: 'Hogyan hallgass úgy, hogy a másik tényleg úgy érezze, megértetted – és hogyan mondd el a magadét világosan, akár írásban is.',
      tags: ['kommunikáció', 'aktív hallgatás', 'visszatükrözés', 'nyitott kérdés', 'zárt kérdés', 'én-üzenet', 'testbeszéd', 'Mehrabian', '7-38-55', 'e-mail', 'asszertív', 'soft skill'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A legtöbb munkahelyi gond nem azért van, mert valaki rosszindulatú, hanem mert **félreértettük egymást**. Ebben a leckében két dolgot gyakorolunk: hogyan **hallgass** jól, és hogyan **mondd el** érthetően, amit szeretnél.'
        },
        {
          title: 'Aktív hallgatás: nem csak várni, hogy te jöjj',
          text: 'Beszélgetés közben sokszor nem figyelünk, hanem **a saját válaszunkat fogalmazzuk**. Az aktív hallgatás ennek az ellentéte:\n\n1. **Figyelj teljesen:** tedd le a telefont, nézz a másikra.\n2. **Ne vágj közbe**, és ne ugorj rögtön a tanácsadásra.\n3. **Kérdezz nyitott kérdéssel:** „Mi történt pontosan?”, „Hogyan látod?” (A zárt kérdésre csak igen/nem a válasz: „Jól vagy?”)\n4. **Tükrözz vissza** a saját szavaiddal: „Ha jól értem, az zavar, hogy az utolsó pillanatban kaptad meg a feladatot.”\n5. **Nevezd meg az érzést**, ha látod: „Ez elég bosszantó lehetett.”\n\nA visszatükrözés két dolgot tesz: a másik **érzi, hogy figyelsz**, és ha félreértettél, **azonnal kijavíthat**.',
          tip: 'Próbáld ki ma egy beszélgetésben: mielőtt válaszolsz, foglald össze egy mondatban, amit a másik mondott. Meglepően sokat változtat.'
        },
        {
          title: 'Világosan beszélni: én-üzenet és konkrét kérés',
          text: 'Ha valami zavar, a **te-üzenet** („Te mindig elkésel!”) támadásnak hat, és a másik védekezni kezd. Az **én-üzenet** a saját nézőpontodból beszél:\n\n- **Mi történt** (tény, nem minősítés): „Az utóbbi három megbeszélésen negyedórát vártunk…”\n- **Milyen hatása volt rád**: „…és emiatt nem fértünk bele az időbe.”\n- **Mit kérsz**: „Megkérhetlek, hogy ha késel, írj egy üzenetet?”\n\nAz **asszertív** (magabiztos, de tiszteletteljes) kommunikáció a passzív („hagyjuk, nem érdekes”) és az agresszív („mert te egy…”) között van. A kapcsolatokban és határokban ugyanez működik: lásd a [[#/lecke/pszichologia/kapcsolatok-hatarok|Kapcsolatok, határok]] leckét.'
        },
        {
          title: 'Testbeszéd – és egy híres mítosz',
          text: 'A testbeszéd (tekintet, testtartás, hangszín) tényleg sokat számít, főleg az **érzelmek** átadásában. Gyakran hallani, hogy „a kommunikáció 7%-a szó, 38%-a hang és 55%-a testbeszéd”. Ez **félreértés**: Albert Mehrabian 1967-es kísérletei arról szóltak, mit gondolunk valaki **érzéseiről**, ha a szava és a hangja **ellentmond** egymásnak – egyetlen szavakkal, nem valódi beszélgetésekkel. Maga Mehrabian is hangsúlyozta, hogy ez nem minden kommunikációra érvényes.\n\nA tanulság: ha a szavad és a testbeszéded nem egyezik (pl. mosolyogva mondasz kritikát), a másik inkább a nem szavas jelzésnek hisz. De **a tartalom igenis számít**.'
        },
        {
          title: 'Írásban: e-mail és csevegő',
          text: 'Írásban nincs hangsúly és arckifejezés, ezért egy rövid üzenet **ridegebbnek** tűnik, mint ahogy szántad. Néhány szabály:\n\n- **Tárgysor**, ami elmondja a lényeget: „Kérés: a jelentés 2. táblázata péntekig”.\n- **A lényeg az elején**, utána a részletek.\n- **Egy üzenet = egy téma.**\n- Konkrét kérés, határidővel: „Kérlek, péntek 12-ig küldd el.”\n- Ha érzelmes vagy félreérthető a téma, inkább **beszéljetek** (hívás, személyesen).\n\nGyakorold a helyzetgyakorlatokban:',
          widget: { type: 'kar-helyzet', options: { cats: ['kommunikacio', 'kollega'] } }
        }
      ],
      quiz: [
        { q: 'Melyik az aktív hallgatás egyik eszköze?', options: ['A másik szavainak visszatükrözése a saját szavainkkal', 'Közbevágás és a mondat befejezése, hogy gyorsabban haladjunk', 'Azonnali tanácsadás', 'Telefonozás, közben bólogatás'], answer: 0, explain: 'A visszatükrözés megmutatja, hogy figyelsz, és lehetőséget ad a félreértés kijavítására.' },
        { q: 'Melyik egy jó én-üzenet?', options: ['„Te mindig elkésel, ez így nem mehet tovább, elegem van!”', '„Három megbeszélésen negyedórát vártunk. Kérlek, szólj, ha késel.”', '„Mindenki szerint megbízhatatlan vagy, ezt jó, ha tudod, mert itt mindenki ezt mondja.”', '„Hagyjuk, nem érdekes, úgysem fogsz megváltozni soha.”'], answer: 1, explain: 'Tény + hatás + konkrét kérés, minősítés nélkül.' },
        { q: 'Mire vonatkoztak valójában Mehrabian 1967-es eredményei (a „7-38-55”)?', options: ['Minden emberi kommunikációra, minden helyzetben, írásban is', 'Csak az e-mailekre és az írásos üzenetekre', 'Az érzések megítélésére, ha a szó és a hang ellentmond', 'Az álláshirdetések szövegének hatására'], answer: 2, explain: 'A kísérletek szűk helyzetet vizsgáltak; az általánosítás félreértés.' }
      ]
    },
    /* ------------------------------------------------------------------ 2 */
    {
      id: 'prezentacio',
      title: 'Prezentáció és nyilvános beszéd',
      level: 1, minutes: 15,
      summary: 'Felépítés, diák, gyakorlás stopperrel és a lámpaláz kezelése – prezentáció-időzítővel.',
      tags: ['prezentáció', 'nyilvános beszéd', 'előadás', 'diák', 'lámpaláz', 'felépítés', 'gyakorlás', 'beszédtempó', 'kérdések', 'PowerPoint'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Kiselőadás az iskolában, egy projekt bemutatása a munkahelyen, felszólalás egy szülői értekezleten – előbb-utóbb mindenkinek kell beszélnie mások előtt. Ebben a leckében egy **egyszerű, megbízható receptet** kapsz, és egy időzítőt a gyakorláshoz.'
        },
        {
          title: 'A felépítés: nyitás – 3 fő gondolat – zárás',
          text: '1. **Nyitás (kb. 10%):** egy kérdés, egy meglepő tény vagy egy rövid történet, aztán: „Ma arról beszélek, hogy… és a végére tudni fogjátok, hogy…”\n2. **Törzs (kb. 80%):** legfeljebb **3 fő gondolat**. Mindegyikhez egy példa, kép vagy szám. A hallgatók ennél többet ritkán jegyeznek meg.\n3. **Zárás (kb. 10%):** összefoglalás 1–3 pontban, és mit tegyenek / mit vigyenek haza. Utána: „Köszönöm, várom a kérdéseket.”\n\nA „mondd el, mit fogsz mondani – mondd el – mondd el, mit mondtál” szabály unalmasnak hangzik, de a hallgatónak **nincs „visszalapozás”**: az ismétlés segít követni.',
          tip: 'Írd le a beszéded lényegét egyetlen mondatban. Ha nem megy, még nem tudod, mit akarsz mondani.'
        },
        {
          title: 'Diák, amik segítenek (és nem zavarnak)',
          text: '- **Egy dia = egy gondolat.** A cím legyen állítás: „A buszjáratok fele késik csúcsidőben”, nem csak „Késések”.\n- **Kevés szöveg, nagy betű.** Ha a dián teljes mondatok vannak, a közönség olvas, és nem rád figyel.\n- **Kép, ábra, egy kiemelt szám** – a szöveges felsorolás helyett.\n- **Ne olvasd fel** a diát. A dia a közönségnek szól, a jegyzet neked.\n- Legyen **B-terv**: PDF pendrive-on vagy a telefonodon, ha a technika cserben hagy.'
        },
        {
          title: 'Gyakorlás és időzítés',
          text: 'A fejben „elmondott” előadás mindig rövidebbnek tűnik, mint a valóságban. Ezért:\n\n- Gyakorolj **hangosan**, legalább kétszer, **stopperrel**.\n- Nyugodt tempóban sokan nagyjából **130 szót** mondanak percenként – ez csak irányszám, mérd le a saját tempódat!\n- Hagyj kb. **10% tartalékot** a kérdésekre és a meglepetésekre.\n- Ha kevés az idő, **húzz a tartalomból**, ne beszélj gyorsabban.\n\nTervezd meg diánként az időt, és gyakorolj:',
          widget: { type: 'kar-prezi' }
        },
        {
          title: 'Lámpaláz: barát, nem ellenség',
          text: 'Szapora szívverés, remegő kéz, száraz száj – ez a test **„készenléti” reakciója** (bővebben: [[#/lecke/pszichologia/stressz|Stressz]] lecke). Teljesen normális, és a tapasztalt előadók is érzik.\n\n- **Készülj fel jól** – a lámpaláz nagy része a bizonytalanságból jön.\n- Előtte **lassú, hosszú kilégzés** pár percig.\n- Az első mondatot tudd **fejből** – utána beindulsz.\n- Nézz **barátságos arcokra** a közönségben.\n- Ha elrontasz valamit: egy levegő, és folytasd. A közönség általában **drukkol neked**, nem a hibáidat számolja.',
          warn: 'Ha a szorongás annyira erős, hogy hetekig nem alszol miatta, vagy minden helyzetet elkerülsz, érdemes iskolapszichológussal vagy más szakemberrel beszélni. Ez kezelhető.'
        }
      ],
      quiz: [
        { q: 'Hány fő gondolatot érdemes egy rövid előadásba tenni?', options: ['Legfeljebb kb. 3-at', 'Legalább 10-et', 'Pontosan 1-et, példák nélkül', 'Ahányat csak lehet'], answer: 0, explain: 'A hallgatók néhány fő gondolatot tudnak megjegyezni; a többi elvész.' },
        { q: 'Miért ne olvasd fel a diákat?', options: ['Mert a szabályzat tiltja', 'Mert a közönség gyorsabban olvas, és nem rád figyel', 'Mert a diákon egyáltalán nem lehet szöveg, csak kép', 'Mert így túl rövid lesz az előadás'], answer: 1, explain: 'A dia a közönségnek szóló segítség, nem a te súgód.' },
        { q: 'Mit érdemes tenni, ha a próbán túl hosszúnak bizonyult az előadás?', options: ['Gyorsabban beszélni', 'Kihagyni a zárást', 'Húzni a tartalomból, és stopperrel újra gyakorolni', 'Nem foglalkozni vele, majd a moderátor siettet, ha kell'], answer: 2, explain: 'A gyorsabb beszéd érthetetlen lesz; a tartalom rövidítése a jó megoldás.' }
      ]
    },
    /* ------------------------------------------------------------------ 3 */
    {
      id: 'targyalas',
      title: 'Tárgyalás: érdekek, pozíciók, BATNA',
      level: 2, minutes: 18,
      summary: 'Mi a különbség aközött, amit valaki kér, és amire valójában szüksége van – és miért erősebb az, akinek jó alternatívája van.',
      tags: ['tárgyalás', 'érdek', 'pozíció', 'BATNA', 'alternatíva', 'Harvard-módszer', 'Fisher', 'Ury', 'win-win', 'horgonyzás', 'első ajánlat', 'kompromisszum'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Tárgyalni nemcsak üzletemberek szoktak. Tárgyalsz, amikor a testvéreddel megbeszélitek, ki mikor használja a gépet, amikor albérletet keresel, vagy amikor a főnököddel a szabadságodat egyezteted. Ebben a leckében a **Harvard-módszer** alapjait tanulod meg.'
        },
        {
          title: 'Pozíció kontra érdek',
          text: 'A **pozíció** az, amit valaki **mond, hogy akar**. Az **érdek** az, **amiért** akarja.\n\nKlasszikus példa: két ember egy narancson vitatkozik. Mindkettő az egészet akarja (pozíció). Ha megkérdezik, **miért**, kiderül: az egyiknek a leve kell, a másiknak a héja a sütihez (érdek). Ha csak a pozíciókat nézik, kettévágják – így mindkettő a felét kapja annak, amire szüksége van.\n\n**A jó tárgyaló kérdez:** „Miért fontos ez neked?”, „Mi lenne neked a jó megoldás?” Az érdekek mögött gyakran több megoldás is van, mint a pozíciók mögött.',
          tip: 'Munkahelyi példa: a kolléga azt mondja, „pénteken nem maradhatok bent” (pozíció). Az érdeke: időben elérni a vonatot. Lehet, hogy egy csütörtöki hosszabb nap is jó neki.'
        },
        {
          title: 'A Harvard-módszer négy elve',
          text: 'Roger **Fisher** és William **Ury** 1981-es könyve (magyarul „A sikeres tárgyalás alapjai” címmel is megjelent) a Harvard Egyetem tárgyalási kutatócsoportjának munkájára épül. Négy elve:\n\n1. **Válaszd szét az embert és a problémát.** Lehetsz kemény a kérdésben és kedves az emberrel.\n2. **Az érdekekre figyelj, ne a pozíciókra.**\n3. **Keress több lehetőséget**, mielőtt döntötök (ötleteljetek együtt).\n4. **Ragaszkodj objektív mércéhez:** piaci ár, szabály, szakértői vélemény – ne az döntsön, ki a hangosabb.'
        },
        {
          title: 'BATNA: a legjobb alternatívád',
          text: 'A **BATNA** (Best Alternative To a Negotiated Agreement) a legjobb lehetőséged arra az esetre, ha **nem jön létre megállapodás**. Például: ha az egyik albérlet tulajdonosa nem enged az árból, mi a következő legjobb lakás a listádon?\n\n- **Minél jobb a BATNA-d, annál erősebb vagy** – nyugodtan mondhatsz nemet egy rossz ajánlatra.\n- **Előre** gondold végig, és ha lehet, **javítsd** (pl. kérj több árajánlatot).\n- Gondold végig a **másik fél** BATNA-ját is: neki mi lenne, ha nem egyeztek meg veled?\n- **Ne blöffölj** a BATNA-ddal („Elmegyek máshová!”), ha nincs mögötte semmi.'
        },
        {
          title: 'Az első szám ereje – és a gyakorlás',
          text: 'Az elsőként kimondott szám **horgonyként** hat: a tárgyalás gyakran körülötte mozog. Ezért érdemes **felkészülten, objektív adatra építve** te mondani az első számot – vagy ha a másik mond egy szélsőségeset, nyugodtan visszautasítani, és új alapot javasolni.\n\nA bértárgyalásról külön lecke szól: [[#/lecke/karrier/bertargyalas|Fizetésemelés és bértárgyalás]]. Most gyakorolj:',
          widget: { type: 'kar-helyzet', options: { cats: ['ber', 'fonok'] } }
        }
      ],
      quiz: [
        { q: 'Mi a különbség a pozíció és az érdek között?', options: ['Nincs különbség, a kettő ugyanaz', 'A pozíció az, amit akar; az érdek az, amiért akarja', 'Az érdek mindig pénzben mérhető', 'A pozíció az asztalnál elfoglalt ülőhely, az érdek pedig a rang'], answer: 1, explain: 'Az érdekek feltárása több megoldást nyit meg, mint a pozíciók ütköztetése.' },
        { q: 'Mit jelent a BATNA?', options: ['A tárgyalás végső, utolsó ajánlata', 'Egy agresszív tárgyalási trükk', 'A legjobb alternatíva, ha nincs megállapodás', 'A tárgyalásban részt vevő felek és tanúk száma'], answer: 2, explain: 'Best Alternative To a Negotiated Agreement – minél jobb, annál erősebb a helyzeted.' },
        { q: 'Melyik a Harvard-módszer egyik elve?', options: ['Ragaszkodj objektív mércéhez', 'Mindig te kiabálj a leghangosabban', 'Soha ne kérdezz', 'Az első ajánlatot mindig fogadd el'], answer: 0, explain: 'A piaci ár, szabály vagy szakértői vélemény igazságosabb döntést ad, mint az erőfitogtatás.' }
      ]
    },
    /* ------------------------------------------------------------------ 4 */
    {
      id: 'konfliktus',
      title: 'Konfliktuskezelés a munkahelyen',
      level: 1, minutes: 15,
      summary: 'Öt konfliktuskezelési stílus, a nehéz beszélgetés lépései, és mikor kell a vitát „feljebb vinni”.',
      tags: ['konfliktus', 'konfliktuskezelés', 'Thomas–Kilmann', 'elkerülés', 'alkalmazkodás', 'versengés', 'kompromisszum', 'együttműködés', 'nehéz beszélgetés', 'eszkaláció', 'mediáció', 'zaklatás'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Ahol emberek dolgoznak együtt, ott lesz konfliktus – ez **nem hiba**, hanem természetes. A kérdés az, hogy a vita **a problémáról** szól-e, vagy **egymás ellen**. Ebben a leckében megtanulod, milyen stílusok közül választhatsz, és hogyan vezess le egy nehéz beszélgetést.'
        },
        {
          title: 'Öt stílus – mindegyiknek megvan a helye',
          text: 'Kenneth **Thomas** és Ralph **Kilmann** 1974-es modellje két kérdés mentén írja le a konfliktuskezelést: mennyire figyelsz **a saját céljaidra**, és mennyire **a másikéra**.\n\n- **Versengés** (én nyerek): vészhelyzetben, biztonsági kérdésben jogos – máskor rombol.\n- **Alkalmazkodás** (te nyersz): ha neked nem fontos, a másiknak nagyon – vagy ha hibáztál.\n- **Elkerülés** (most nem foglalkozunk vele): apróságnál, vagy ha mindenki túl dühös – de a visszatérő gondot nem oldja meg.\n- **Kompromisszum** (mindketten engedünk): gyors, „félúton” megoldás, ha nincs idő többre.\n- **Együttműködés** (mindketten nyerünk): a legtöbb időt kéri, de a fontos, tartós ügyekben a legjobb – az érdekek feltárásával (lásd [[#/lecke/karrier/targyalas|Tárgyalás]]).\n\nA legtöbben egy-két stílust használunk „automatikusan”. Érdemes tudatosan választani.'
        },
        {
          title: 'A nehéz beszélgetés öt lépése',
          text: '1. **Hűts le.** Erős düh közben ne kezdj bele. „Beszéljünk erről holnap reggel?”\n2. **Négyszemközt**, nyugodt helyen.\n3. **Tényekkel és én-üzenettel nyiss:** „Kétszer is úgy került a jelentés a főnökhöz, hogy az én részem nem volt benne. Ez rosszul esett.”\n4. **Kérdezz és hallgass:** „Te hogy látod?” – lehet, hogy olyat tudsz meg, amiről nem tudtál.\n5. **Állapodjatok meg a jövőről**, konkrétan: ki, mit, mikortól. Ha kell, írd le egy rövid üzenetben.',
          tip: 'Nem kell „megnyerni” a beszélgetést. Az a cél, hogy legközelebb jobban működjön a közös munka.'
        },
        {
          title: 'Mikor vidd feljebb?',
          text: 'Előbb általában az érintettel próbálj beszélni. **Vezetőhöz, HR-hez** (vagy szakszervezeti képviselőhöz, munkavédelmi képviselőhöz) fordulj, ha:\n\n- a közvetlen beszélgetés **nem vezetett eredményre**,\n- a munkát vagy a **biztonságot** veszélyezteti,\n- **zaklatásról, megalázásról, fenyegetésről vagy hátrányos megkülönböztetésről** van szó – ilyenkor **nem kell** előbb „megbeszélned” az elkövetővel.\n\nÍrd fel az eseteket (mikor, mi történt, ki látta). Ez segít, ha később bizonyítani kell. A munkavállalói jogaidról: [[#/lecke/felnott-elet/munkaszerzodes|Munkaszerződés és munkajog]]. A határok kijelöléséről és a bántalmazás felismeréséről: [[#/lecke/pszichologia/kapcsolatok-hatarok|Kapcsolatok, határok]].'
        },
        {
          title: 'Gyakorold!',
          text: 'Kolléga, ügyfél, félreértés – válassz és nézd meg, mi történik:',
          widget: { type: 'kar-helyzet', options: { cats: ['kollega', 'ugyfel'] } }
        }
      ],
      quiz: [
        { q: 'Melyik konfliktuskezelési stílus a legjobb egy fontos, tartós ügyben, ha van rá idő?', options: ['Elkerülés (a téma halogatása)', 'Együttműködés (mindkét fél érdekeinek feltárása)', 'Versengés (a saját érdek erőből)', 'Alkalmazkodás (engedés a másiknak a béke kedvéért)'], answer: 1, explain: 'Az együttműködés több időt kér, de tartós, mindkét félnek jó megoldást adhat.' },
        { q: 'Mi a nehéz beszélgetés jó első lépése, ha valaki nagyon dühös?', options: ['Azonnal mindent elmondani', 'E-mailt írni az egész osztálynak', 'Lehűlni, és később, négyszemközt beszélni', 'Soha többé nem szólni a kollégához, és kerülni őt'], answer: 2, explain: 'Erős érzelem közben nehéz tisztán gondolkodni és hallgatni.' },
        { q: 'Mikor NEM kell előbb az érintettel megbeszélni a problémát, mielőtt valaki vezetőhöz vagy HR-hez fordul?', options: ['Ha zaklatásról, megalázásról vagy fenyegetésről van szó', 'Ha a kolléga rendszeresen hangosan telefonál a közös irodában', 'Ha más a véleménye a közös projektről', 'Ha reggel nem köszönt vissza'], answer: 0, explain: 'Zaklatás, fenyegetés esetén jogod van közvetlenül segítséget kérni.' }
      ]
    },
    /* ------------------------------------------------------------------ 5 */
    {
      id: 'csapat-vezetes',
      title: 'Csapatmunka és a vezetés alapjai',
      level: 1, minutes: 18,
      summary: 'Hogyan fejlődik egy csapat, mitől működik jól (pszichológiai biztonság), és mit csinál egy jó vezető – akkor is, ha nincs „főnök” titulusa.',
      tags: ['csapatmunka', 'csapat', 'Tuckman', 'alakulás', 'viharzás', 'normák', 'teljesítés', 'pszichológiai biztonság', 'Project Aristotle', 'vezetés', 'vezetési stílus', 'helyzetfüggő vezetés', 'delegálás', 'egyéni beszélgetés'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Csoportmunka az iskolában, sportcsapat, munkahelyi projekt – mindegyik csapat. Ebben a leckében megnézzük, **milyen szakaszokon megy át** egy csapat, **mitől lesz jó**, és mit jelent **vezetni** – akár egy kiselőadás erejéig.'
        },
        {
          title: 'A csapat életszakaszai (Tuckman)',
          text: 'Bruce **Tuckman** amerikai pszichológus 1965-ben írta le, hogy a csoportok jellemzően négy szakaszon mennek át (1977-ben egy ötödikkel bővítette):\n\n1. **Alakulás:** udvariasság, bizonytalanság – ki kicsoda, mi a feladat?\n2. **Viharzás:** előjönnek a viták a szerepekről és a módszerekről. **Ez normális**, nem a csapat kudarca!\n3. **Normák kialakulása:** megszületnek a közös szabályok és a bizalom.\n4. **Teljesítés:** a csapat összeszokott, hatékonyan dolgozik.\n5. **Lezárás:** a projekt vége – érdemes értékelni és megünnepelni.\n\nA szakaszok nem mindig ilyen tisztán követik egymást, de segít tudni, hogy a „viharos” időszak után jöhet a jobb.'
        },
        {
          title: 'Mitől jó egy csapat? – pszichológiai biztonság',
          text: 'A Google több mint 180 csapatát vizsgáló kutatása (**Project Aristotle**) azt találta, hogy nem az számít leginkább, **kik** vannak a csapatban, hanem **hogyan dolgoznak együtt**. Az első helyen a **pszichológiai biztonság** állt: merhetsz-e kérdezni, hibát bevallani, ötletet mondani anélkül, hogy kinevetnének vagy büntetnének. (A fogalmat Amy Edmondson kutató 1999-ben vezette be.) További fontos tényezők: a **megbízhatóság**, a **világos célok és szerepek**, és hogy a munkának **értelme** van.\n\nMit tehetsz te, csapattagként?\n\n- **Tartsd be, amit vállaltál** – vagy szólj időben, ha nem megy.\n- **Kérdezz rá**, ha valami nem világos.\n- **Vond be** a csendesebbeket.\n- **Ismerd el** mások munkáját, nyilvánosan is.'
        },
        {
          title: 'A vezetés alapjai',
          text: 'A vezetés nem titulus, hanem **viselkedés**: segíteni egy csapatot, hogy elérje a célját. Egy jó vezető:\n\n- **Világos célt** ad: mit, miért és mikorra.\n- **Delegál:** feladatot ÉS hozzá döntési jogot ad, aztán nem veszi vissza.\n- **Rendszeresen beszél** mindenkivel négyszemközt (rövid egyéni beszélgetések).\n- **Dicsér nyilvánosan, kritizál négyszemközt.**\n- **Hozzáigazítja a stílusát** az emberhez és a helyzethez: egy kezdőnek pontos utasítás és sok segítség kell, egy tapasztalt kollégának inkább önállóság. Ezt hívják **helyzetfüggő vezetésnek** (Hersey és Blanchard modellje).\n\nGyakori kezdő hiba: **mindent egyedül megcsinálni**, mert „úgy gyorsabb”. Rövid távon igen – hosszú távon a csapat nem fejlődik, a vezető pedig kiég.',
          tip: 'Új vezetőként az első hetekben többet kérdezz és hallgass, mint amennyit változtatsz.'
        },
        {
          title: 'Gyakorold!',
          text: 'Csendes csapattag, hibás anyag, új vezetői szerep:',
          widget: { type: 'kar-helyzet', options: { cats: ['csapat', 'vezetes'] } }
        }
      ],
      quiz: [
        { q: 'Tuckman modelljében melyik szakaszban jellemzőek a viták a szerepekről?', options: ['Alakulás', 'Teljesítés', 'Lezárás', 'Viharzás'], answer: 3, explain: 'A viharzás normális szakasz; utána alakulnak ki a közös normák.' },
        { q: 'Mit jelent a pszichológiai biztonság egy csapatban?', options: ['Hogy mindenkinek határozatlan idejű szerződése van a cégnél, így nem rúghatják ki', 'Lehet kérdezni, hibát bevallani, ötletet mondani megszégyenítés nélkül', 'Hogy a csapatban soha, semmilyen vita nem fordul elő', 'Hogy egy pszichológus is dolgozik a csapat tagjai között'], answer: 1, explain: 'A Project Aristotle szerint ez volt a jól működő csapatok legfontosabb jellemzője.' },
        { q: 'Mit jelent a jó delegálás?', options: ['A feladat mellé döntési jogot is adni, és nem visszavenni', 'Minden feladatot egyedül megcsinálni', 'Csak a kellemetlen feladatokat továbbadni', 'Feladatot adni, de minden lépést előírni és folyamatosan ellenőrizni'], answer: 0, explain: 'A delegálás bizalom: felelősség és hozzá tartozó döntési jog.' }
      ]
    },
    /* ------------------------------------------------------------------ 6 */
    {
      id: 'idogazdalkodas',
      title: 'Időgazdálkodás és prioritások',
      level: 1, minutes: 15,
      summary: 'Eisenhower-mátrix (sürgős vagy fontos?), időblokkok, Pomodoro és a halogatás csapdái – húzható feladatokkal.',
      tags: ['időgazdálkodás', 'idő', 'prioritás', 'Eisenhower-mátrix', 'sürgős', 'fontos', 'Pomodoro', 'időblokk', 'teendőlista', 'halogatás', 'multitasking', 'határidő', 'nemet mondani'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Mindenkinek ugyanannyi órája van egy napban – mégis van, aki többre jut. A titok ritkán a „több munka”, inkább az, hogy **jó dolgokon** dolgozik, **jó sorrendben**, **zavartalanul**.'
        },
        {
          title: 'Sürgős vagy fontos? – az Eisenhower-mátrix',
          text: 'Dwight D. Eisenhower amerikai elnök egy 1954-es beszédében arról beszélt, hogy a sürgős problémák ritkán fontosak, a fontosak pedig ritkán sürgősek. Erre épül a négy negyedes mátrix (Stephen Covey 1989-es könyve tette világhírűvé):\n\n- **Sürgős és fontos → csináld most:** holnapi dolgozat, ma lejáró határidő.\n- **Fontos, de nem sürgős → tervezd be:** tanulás előre, egészség, nyelvtanulás, kapcsolatok. **Ide kellene a legtöbb idő**, de mivel nem „szól”, könnyű elhanyagolni – és később sürgős lesz belőle.\n- **Sürgős, de nem fontos → add át, vagy intézd röviden:** megszakítások, mások kérései.\n- **Se nem sürgős, se nem fontos → hagyd el:** céltalan görgetés.\n\nPróbáld ki:',
          widget: { type: 'kar-eisenhower', options: { set: 'diak' } }
        },
        {
          title: 'Időblokkok és Pomodoro',
          text: '- **Időblokk:** a fontos feladatnak foglalj **időpontot** a naptáradban, mintha egy találkozó lenne: „kedd 16–17: történelem-projekt”.\n- **Pomodoro-technika:** 25 perc teljes figyelem, utána 5 perc szünet; négy kör után hosszabb szünet. Francesco **Cirillo** olasz egyetemistaként találta ki az 1980-as évek végén, és egy **paradicsom alakú** konyhai időzítőről nevezte el (pomodoro = paradicsom). Próbáld ki a [[#/tanulas/pomodoro|fókuszidőzítőt]]!\n- **„Békát az elején”:** a legnehezebb feladatot csináld a nap elején, amikor a legfrissebb vagy.\n- **Két perc szabály:** ami két perc alatt elintézhető, azt csináld meg azonnal, ne írd fel.',
          tip: 'A teendőlista akkor működik, ha kicsi lépésekből áll. Nem „projekt”, hanem „3 forrás megkeresése a projekthez”.'
        },
        {
          title: 'A multitasking csapdája és a halogatás',
          text: 'Az agy nem igazán tud két figyelmet igénylő feladatot egyszerre végezni: **váltogat** közöttük, és minden váltásnak ára van – lassabb leszel és többet hibázol (bővebben: [[#/lecke/pszichologia/figyelem-telefon|Figyelem és telefon]]). Tanulás vagy munka közben a telefon legyen **másik szobában** vagy legalább némítva, képernyővel lefelé.\n\nA **halogatás** ritkán lustaság – többnyire egy kellemetlen érzés (unalom, félelem a kudarctól) elkerülése. A megoldás: nagyon kicsi első lépés és egy rövid időkeret. Erről részletesen: [[#/lecke/pszichologia/motivacio-halogatas|Motiváció és halogatás]].'
        },
        {
          title: 'Nemet mondani – udvariasan',
          text: 'Ha mindenre igent mondasz, a fontos dolgaidra nem marad idő. Néhány mondat, ami segít:\n\n- „Most nem fér bele, de **jövő héten** szívesen segítek.”\n- „Ezt meg tudom csinálni, de akkor **melyik feladatom csússzon**?” (főnöknek)\n- „Ebben nem tudok segíteni, de **Anna** jobban ért hozzá.”\n\nGyakorold a határidős helyzeteket:',
          widget: { type: 'kar-helyzet', options: { cats: ['ido', 'fonok'] } }
        }
      ],
      quiz: [
        { q: 'Az Eisenhower-mátrix melyik negyedébe tartozik a rendszeres nyelvtanulás?', options: ['Sürgős és fontos', 'Fontos, de nem sürgős', 'Sürgős, de nem fontos', 'Se nem sürgős, se nem fontos'], answer: 1, explain: 'Hosszú távon fontos, de soha nem „ég” – ezért tudatosan be kell tervezni.' },
        { q: 'Mi a Pomodoro-technika alapja?', options: ['Rövid, teljes figyelmű munkaszakaszok (pl. 25 perc) és szünetek', 'Egész napos, megszakítás nélküli munka, szünetek nélkül, a lendületért', 'Egyszerre több feladat párhuzamos végzése a gyorsaságért', 'Csak reggel szabad tanulni, este és délután soha'], answer: 0, explain: 'A rövid fókuszszakaszok és a szünetek segítik a figyelmet.' },
        { q: 'Miért lassít a multitasking figyelmet igénylő feladatoknál?', options: ['Mert az agy két helyen dolgozik egyszerre, és túlmelegszik, kifárad', 'Nem lassít, sőt kifejezetten gyorsít', 'A feladatváltásnak ára van: lassabbak leszünk, többet hibázunk', 'Mert túl sok energiát fogyaszt a telefon'], answer: 2, explain: 'Az agy váltogat a feladatok között; minden váltás időbe és pontosságba kerül.' }
      ]
    },
    /* ------------------------------------------------------------------ 7 */
    {
      id: 'visszajelzes',
      title: 'Visszajelzés adása és fogadása',
      level: 1, minutes: 15,
      summary: 'Hogyan adj építő visszajelzést (SBI-modell), hogyan fogadd a kritikát védekezés nélkül, és hogyan kérj visszajelzést.',
      tags: ['visszajelzés', 'feedback', 'kritika', 'dicséret', 'SBI', 'helyzet–viselkedés–hatás', 'szendvics-módszer', 'építő kritika', 'teljesítményértékelés', 'fejlődés'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Visszajelzés nélkül nem tudod, hol tartasz – mint amikor sötétben próbálsz célba dobni. Mégis sokan félnek adni is, kapni is. Ebben a leckében megtanulod, hogyan legyen a visszajelzés **hasznos és nem bántó**.'
        },
        {
          title: 'Visszajelzést adni: SBI-modell',
          text: 'Az **SBI** egy egyszerű, széles körben tanított szerkezet (helyzet – viselkedés – hatás):\n\n- **Helyzet (Situation):** mikor, hol? „A tegnapi ügyfél-megbeszélésen…”\n- **Viselkedés (Behavior):** mit **láttál vagy hallottál** – tény, nem minősítés. „…kétszer közbevágtál, amikor az ügyfél a gondját mondta…”\n- **Hatás (Impact):** mi lett a következménye. „…és szerintem emiatt ingerült lett.”\n\nUtána **kérdezz**: „Te hogy láttad?”, és beszéljétek meg, mi legyen legközelebb.\n\nKerüld a **személyre szóló minősítést** („Bunkó voltál”), és az **általánosítást** („Te mindig…”).',
          tip: 'Dicsérni is lehet SBI-vel! A konkrét dicséret („A tegnapi prezentációban a grafikonod nagyon érthetővé tette a számokat”) sokkal többet ér, mint egy „Ügyes voltál”.'
        },
        {
          title: 'A „szendvics” – és miért nem mindig jó',
          text: 'Sokan tanulják a **szendvics-módszert**: dicséret – kritika – dicséret. Jó szándékú, de van két gond vele:\n\n- A hallgató megtanulja, hogy a dicséret után „jön a de”, és **nem hisz a dicséretnek**.\n- A kritika **elveszhet** a két dicséret között.\n\nJobb: **őszintén és külön** dicsérni, amikor van miért, és a kritikát **tényszerűen, egyenesen, négyszemközt** elmondani, egy kis javaslattal a jövőre.'
        },
        {
          title: 'Visszajelzést fogadni',
          text: 'A kritika fáj – ez természetes. Ami segít:\n\n1. **Hallgasd végig**, ne vágj közbe, ne védekezz azonnal.\n2. **Kérdezz rá** a részletekre: „Mondanál egy példát?”, „Mit csináljak másképp?”\n3. **Köszönd meg** – akkor is, ha nem értesz egyet. Valaki vette a fáradságot.\n4. **Gondold át** később, nyugodtan. Nem minden visszajelzés igaz, de szinte mindegyikben van valami hasznos.\n5. **Választhatsz:** mit fogadsz el belőle, és mit nem.\n\nA visszajelzést **kérni is lehet**: „Mit csináljak többet, mit kevesebbet, mit tartsak meg?” – így könnyebb a másiknak is.'
        },
        {
          title: 'Gyakorold!',
          text: 'Főnöki kritika, hiányzó visszajelzés, késő kolléga:',
          widget: { type: 'kar-helyzet', options: { cats: ['fonok', 'vezetes'] } }
        }
      ],
      quiz: [
        { q: 'Mit jelent az SBI-modellben a „B” (Behavior)?', options: ['A konkrét, megfigyelt viselkedést', 'A másik ember jellemét, személyiségét', 'A bónuszt', 'A vezető véleményét a személyről'], answer: 0, explain: 'Tényt mondunk („kétszer közbevágtál”), nem minősítést („bunkó voltál”).' },
        { q: 'Mi a szendvics-módszer egyik hátránya?', options: ['Túl rövid, ezért nem hat', 'Csak írásban használható, szóban nem, ezért lassú', 'A munkahelyi szabályok tiltják', 'A hallgató „várja a de-t”, és a kritika elveszhet'], answer: 3, explain: 'Jobb külön, őszintén dicsérni, és a kritikát tényszerűen elmondani.' },
        { q: 'Mi az első teendő, ha valaki kritikát kap?', options: ['Azonnal visszavágni ugyanazzal', 'Végighallgatni, és rákérdezni a részletekre', 'Megsértődni, és hallgatni', 'Elmondani, hogy a másik is hibázott, és ő kezdte'], answer: 1, explain: 'A végighallgatás és a rákérdezés segít megérteni, mit vár a másik.' }
      ]
    },
    /* ------------------------------------------------------------------ 8 */
    {
      id: 'networking',
      title: 'Networking és LinkedIn',
      level: 1, minutes: 14,
      summary: 'Miért segítenek az ismerősök ismerősei az álláskeresésben, hogyan kezdj kapcsolatot erőltetés nélkül, és mitől jó egy szakmai profil.',
      tags: ['networking', 'kapcsolatépítés', 'kapcsolati háló', 'LinkedIn', 'gyenge kötések', 'Granovetter', 'mentor', 'információs beszélgetés', 'elevator pitch', 'bemutatkozás', 'szakmai profil', 'rejtett álláspiac'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A „networking” sokaknak műmosolyt és névjegykártya-osztogatást jelent. Valójában egyszerűbb és emberibb: **kapcsolatok építése és ápolása** olyanokkal, akikkel kölcsönösen segíthetitek egymást. A profilépítés technikai részéről (profilkép, címsor) a [[#/lecke/felnott-elet/allaskereses|Álláskeresés]] lecke szól – itt a kapcsolatokról lesz szó.'
        },
        {
          title: 'A gyenge kötések ereje',
          text: 'Mark **Granovetter** amerikai szociológus 1973-ban írta le, hogy az új információk (például egy állásról) gyakran nem a legjobb barátainktól érkeznek – ők nagyjából ugyanazt tudják, amit mi –, hanem a **„gyenge kötésektől”**: régi osztálytársaktól, ismerősök ismerőseitől, egykori kollégáktól. 2022-ben egy LinkedIn-adatokon végzett, több mint 20 millió felhasználót érintő kísérlet is megerősítette, hogy az állásváltásban a **közepesen gyenge** kapcsolatok segítettek a legtöbbet.\n\nA tanulság: **ne csak a szűk körödet** tájékoztasd, ha munkát keresel, és ápold a „laza” kapcsolataidat is.'
        },
        {
          title: 'Hogyan kezdj kapcsolatot – erőltetés nélkül?',
          text: '- **Adj előbb, mint kérsz:** ossz meg egy hasznos cikket, gratulálj egy sikerhez, segíts, ha tudsz.\n- **Információs beszélgetés:** kérj meg valakit egy 15–20 perces beszélgetésre a munkájáról. Nem állást kérsz, hanem **tanácsot**: „Hogyan jutottál el ide? Mit tanulnék a helyedben?”\n- **Készíts egy 30 másodperces bemutatkozást** (angolul „elevator pitch”): ki vagy, mit tudsz, mit keresel.\n- **Kövesd vissza:** egy beszélgetés után köszönd meg röviden, és ha a tanácsát megfogadtad, később írd meg, mi lett belőle. Ez az, amire emlékezni fognak.',
          tip: 'Sablonüzenet helyett írj személyeset: „Láttam az előadásodat a szakmai napon, a raktári automatizálásról szóló rész nagyon érdekelt. Tudnál 15 percet szánni rá, hogy elmondd, hogyan kerültél erre a területre?”'
        },
        {
          title: 'Szakmai profil (LinkedIn és társai)',
          text: 'A **LinkedIn** a legnagyobb szakmai közösségi oldal; sok toborzó itt keres jelölteket. Néhány szabály:\n\n- **Címsor:** ne csak „diák”, hanem mit tudsz és mi érdekel: „Logisztikai technikus tanuló | targoncavizsga | angol B1”.\n- **Bemutatkozás:** 3–4 mondat, első személyben, konkrétumokkal.\n- **Tapasztalat:** diákmunka, önkéntesség, projektek, versenyek – **eredménnyel**.\n- **Aktivitás:** egy-egy szakmai bejegyzés, hozzászólás többet ér, mint 500 ismeretlen kapcsolat.\n- **Ne ossz meg** bizalmas céges információt, és gondold végig, mi látszik rólad a többi közösségi oldalon.',
          warn: 'Óvatosan a „túl szép” ajánlatokkal: ha egy ismeretlen előre pénzt kér, vagy a bankszámládat akarja használni, az csalás lehet.'
        }
      ],
      quiz: [
        { q: 'Mit állít a „gyenge kötések ereje” (Granovetter, 1973)?', options: ['Hogy csak a legjobb barátaink segítenek', 'Új információ (pl. állás) gyakran laza ismeretségeken jön', 'Hogy a kapcsolatok egyáltalán nem számítanak, csak a képzettség', 'Hogy a LinkedIn a legjobb közösségi oldal'], answer: 1, explain: 'A laza ismerősök más körökben mozognak, ezért új információt hozhatnak.' },
        { q: 'Mi az információs beszélgetés célja?', options: ['Tanácsot és tapasztalatot kérni valakitől a munkájáról', 'Azonnal állást vagy ajánlást kérni a beszélgetőtárstól', 'Eladni neki egy terméket vagy szolgáltatást', 'Panaszkodni a jelenlegi munkahelyről'], answer: 0, explain: 'Nem állást kérsz, hanem tanulsz – ebből később lehet lehetőség is.' },
        { q: 'Melyik jó LinkedIn-címsor egy tanulónak?', options: ['„Diák vagyok, tanulok, szabad vagyok”', '„Munkát keresek, bármi jöhet, mindegy”', '„Logisztikai technikus tanuló | targoncavizsga | angol B1”', 'Üresen hagyni a címsort, hogy titokzatos és érdekes maradjon a profil'], answer: 2, explain: 'Konkrétan megmutatja, mit tudsz és milyen terület érdekel.' }
      ]
    },
    /* ------------------------------------------------------------------ 9 */
    {
      id: 'bertargyalas',
      title: 'Fizetésemelés és bértárgyalás',
      level: 2, minutes: 16,
      summary: 'Hogyan készülj fel, mikor és hogyan kérj, mit mondj a „Mennyit szeretne keresni?” kérdésre – és mi mindenről lehet még tárgyalni a bér mellett.',
      tags: ['bértárgyalás', 'fizetésemelés', 'bér', 'fizetés', 'bérigény', 'bruttó', 'nettó', 'bérsáv', 'piaci bér', 'ellenajánlat', 'cafeteria', 'juttatás', 'horgony'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Sokan kínosnak érzik a pénzről beszélni, ezért inkább **nem kérnek**. Pedig a bértárgyalás a munka normális része – és az induló béred a későbbi emeléseid **alapja** is. Ez a lecke a [[#/lecke/karrier/targyalas|Tárgyalás]] lecke elveit alkalmazza a fizetésre.'
        },
        {
          title: 'Felkészülés: tudd, mennyit érsz',
          text: '1. **Nézz utána a piaci béreknek:** bérfelmérések, álláshirdetések bérsávjai, szakmai ismerősök. Az EU 2023-as bérátláthatósági irányelve szerint a jelentkezőknek a kiválasztás során tájékoztatást kell kapniuk a kezdő bérről vagy bérsávról; a magyar átültetés 2026 őszén még folyamatban volt, ezért nézd meg a friss szabályokat.\n2. **Gyűjtsd össze az eredményeidet**, számokkal: „fél év alatt két új feladatkört vettem át”, „az én javaslatomra 20%-kal rövidült a…”.\n3. **Határozz meg három számot:** az **ideálisat**, a **reálisat**, és az **alsó határt**, ami alatt nem fogadod el (ez függ a BATNA-dtól).\n4. **Bruttó vagy nettó?** Mindig tisztázd! A munkáltató többnyire **bruttó havi** összegben gondolkodik. Hogy ebből mennyi lesz a kezedben: [[#/lecke/penz-mindennap/berpapir|A bérpapír: bruttóból nettó]].'
        },
        {
          title: '„Mennyit szeretne keresni?” – az interjún',
          text: '- **Ne mondd, hogy „mindegy”**: ezzel feladod a tárgyalást.\n- Mondj egy **sávot**, piaci adatra építve, a reális értéked a sáv **alsó felénél** legyen (mert a másik fél többnyire az alsó végét hallja meg).\n- **Indokold** röviden: „A hasonló pozíciók hirdetései alapján bruttó … és … forint közötti sávban gondolkodom.”\n- Ha még korai, visszakérdezhetsz: „Mekkora a pozícióra tervezett bérsáv?”\n- Ha ajánlatot kapsz: **köszönd meg**, kérj **gondolkodási időt**, és ha alacsony, tegyél **udvarias, megindokolt ellenajánlatot**. Egy udvarias ellenajánlat miatt ritkán vonják vissza az ajánlatot.'
        },
        {
          title: 'Fizetésemelés kérése',
          text: '- **Időzítés:** az éves értékelés vagy a költségvetés tervezése előtt, egy sikeres projekt után – nem a folyosón, nem egy rossz hét közepén. **Kérj időpontot.**\n- **Érvelj a hozzájárulásoddal**, ne a kiadásaiddal („drága lett az albérlet” – ez igaz lehet, de a cégnek a munkád értéke az érv).\n- **Kérj konkrét összeget.**\n- Ha a válasz „most nincs keret”: kérdezd meg, **mikor lesz**, és **mi kellene** hozzá; kérj **időpontot** a visszatérésre, és **írásban** foglald össze a megállapodást.\n- **Ha a bér nem mozdul**, más is lehet tárgyalás tárgya: képzés, rugalmas munkaidő, home office, több szabadság, cafeteria, új feladatkör vagy cím.',
          warn: 'Ne fenyegess felmondással, ha nem gondolod komolyan, és nincs másik ajánlatod. Ha a blöff kiderül, a hitelességed elvész.'
        },
        {
          title: 'Gyakorold!',
          text: 'Emelés, alacsony ajánlat, a bérigény-kérdés:',
          widget: { type: 'kar-helyzet', options: { cats: ['ber'] } }
        }
      ],
      quiz: [
        { q: 'Mit érdemes tenni, ha az interjún a bérigényről kérdeznek?', options: ['Azt mondani, hogy „mindegy, bármennyi jó nekem”', 'Piaci adatra épülő sávot mondani, és tisztázni, hogy bruttóról van szó', 'Egy nagyon magas számot mondani, mindenféle indoklás nélkül, alkupozícióként', 'Nem válaszolni, és gyorsan más témára terelni'], answer: 1, explain: 'A megalapozott sáv felkészültséget mutat, és jó horgony a tárgyalásban.' },
        { q: 'Melyik a legerősebb érv egy fizetésemelés-kérésnél?', options: ['Hogy drága lett az albérlet, a rezsi és a bérlet', 'Hogy a kollégád ugyanazért többet keres nálad', 'A konkrét, számokkal alátámasztott eredményeid és új feladataid', 'Hogy régóta, évek óta nem kaptál semmilyen emelést, pedig lojális vagy'], answer: 2, explain: 'A munkáltatónak a hozzájárulásod értéke a meggyőző érv.' },
        { q: 'A főnök azt mondja, most nincs keret emelésre. Mi a legjobb lépés?', options: ['Megkérdezni, mikor lesz és mi kell hozzá, és később visszatérni rá', 'Azonnal, sértődötten felmondani, és elmenni a cégtől egy versenytárshoz', 'Soha többé nem hozni szóba a témát a főnöknek', 'Panaszkodni a kollégáknak a főnökről és a cégről'], answer: 0, explain: 'A „most nem” nem „soha” – egy konkrét időpont és feltétel előre visz.' }
      ]
    },
    /* ------------------------------------------------------------------ 10 */
    {
      id: 'karriertervezes',
      title: 'Karriertervezés, átképzés és interjú-gyakorlás',
      level: 1, minutes: 18,
      summary: 'Hogyan tervezz előre úgy, hogy közben rugalmas maradj, hogyan válts pályát, és gyakorold az állásinterjút a szimulátorral.',
      tags: ['karrier', 'karriertervezés', 'pályaváltás', 'átképzés', 'továbbképzés', 'egész életen át tartó tanulás', 'felnőttképzés', 'átvihető készségek', 'T-alakú', 'interjú', 'állásinterjú', 'STAR', 'interjú-szimulátor'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Ma ritka, hogy valaki egész életében ugyanazt a munkát végezze ugyanannál a cégnél. Ez ijesztőnek tűnhet, de lehetőség is: **többször is újratervezheted** a pályádat. Ebben a leckében egy egyszerű tervezési módszert kapsz, és gyakorolhatod az állásinterjút. Ha még az elején tartasz: [[#/palya|Pályaorientáció – milyen pálya illik hozzád?]]'
        },
        {
          title: 'Karrierterv – iránytű, nem menetrend',
          text: 'Egy jó karrierterv nem 30 évre előre megírt menetrend, hanem **irány és következő lépések**:\n\n1. **Hol vagyok most?** Mit tudok, mit szeretek csinálni, mi fontos nekem (pénz, biztonság, szabadság, emberek, alkotás)?\n2. **Merre szeretnék menni 3–5 év alatt?** Nem kell pontos cím – elég egy terület vagy szerep.\n3. **Mi hiányzik hozzá?** Tudás, gyakorlat, bizonyítvány, nyelv, kapcsolatok.\n4. **Mi a következő 1–3 lépés?** Konkrétan, határidővel: „március végéig elvégzem az alap Excel-tanfolyamot”.\n5. **Évente nézd át**, és igazíts rajta.\n\nHasznos kép a **„T-alakú” szakember**: egy területen mély tudás (a T szára), mellette széles alapok és együttműködési készségek (a T teteje).'
        },
        {
          title: 'Átvihető készségek és átképzés',
          text: 'Pályaváltáskor nem nulláról indulsz. Az **átvihető készségek** bárhol hasznosak: kommunikáció, ügyfélkezelés, szervezés, problémamegoldás, digitális alapok, nyelvtudás. Egy bolti eladó például ügyfélszolgálaton, egy szakács logisztikában is kamatoztathatja a nyomás alatti szervezést.\n\n**Hogyan tanulj újat felnőttként?**\n\n- **Felnőttképzés:** szakképesítések, részszakmák, rövidebb tanfolyamok.\n- **Esti vagy levelező** középiskolai és felsőfokú képzés.\n- **Munka melletti** online tanulás – ingyenes kurzusok is vannak.\n- **Állami és munkahelyi támogatás:** érdeklődj a kormányhivatal foglalkoztatási osztályán és a munkáltatódnál (a programok és feltételek változnak, mindig a friss tájékoztatót nézd).\n\nVáltás előtt **próbáld ki kicsiben**: információs beszélgetés valakivel, aki ezt csinálja, egy hétvégi tanfolyam, önkéntes munka vagy részmunkaidő.',
          tip: 'Az egész életen át tartó tanulás nem „még egy diploma”, hanem rendszeres, kis lépés: heti egy-két óra elég, ha kitartó vagy.'
        },
        {
          title: 'Állásinterjú-szimulátor',
          text: 'Az önéletrajzról, a motivációs levélről és az interjúra való felkészülésről a [[#/lecke/felnott-elet/allaskereses|Álláskeresés]] lecke szól. Itt **gyakorolhatsz**: válassz pozíciót, és válaszolj 10 tipikus kérdésre – szabad szöveggel vagy a felkínált lehetőségek közül. A helyzetes kérdésekre használd a **STAR-módszert**: **helyzet – feladat – cselekvés – eredmény**.',
          widget: { type: 'kar-interju' }
        },
        {
          title: 'Ha nem sikerül elsőre',
          text: 'Elutasítást mindenki kap – a tapasztalt szakemberek is. Ami segít:\n\n- **Kérj visszajelzést** röviden és udvariasan: „Köszönöm a lehetőséget. Elmondaná, min dolgozzak a következő interjúig?” Nem mindig válaszolnak, de ha igen, aranyat ér.\n- **Ne vedd személyesnek**: sokszor nem rólad szólt, hanem egy belső jelöltről vagy egy pontosabb illeszkedésről.\n- **Számold a próbálkozásokat**, ne csak a sikereket – az álláskeresés részben számjáték.\n- Figyelj a **lelki egészségedre**: rendszeres napirend, mozgás, emberek. Ha nagyon megvisel: [[#/lecke/pszichologia/segitsegkeres|Mikor és hol kérj segítséget?]]'
        }
      ],
      quiz: [
        { q: 'Mit jelent a „T-alakú” szakember?', options: ['Aki csak egyetlen dologhoz ért, máshoz nem', 'Aki mindenhez ért egy kicsit, de semmihez sem mélyen, és gyakran vált', 'Egy területen mély tudás, mellette széles alapok és együttműködés', 'Aki T betűvel kezdődő szakmában dolgozik'], answer: 2, explain: 'A T szára a mély szaktudás, a teteje a széles, átvihető készségek.' },
        { q: 'Mit jelent a STAR-módszer az interjún?', options: ['Helyzet – feladat – cselekvés – eredmény szerkezetű válasz', 'Mindig mosolyogni, és végig folyamatos szemkontaktust tartani', 'Csak a sikereidről beszélni, a hibákról nem', 'Egy csillagászati témájú beugró kérdés'], answer: 0, explain: 'Situation, Task, Action, Result – így lesz a helyzetes válaszod konkrét és követhető.' },
        { q: 'Mi a jó első lépés egy pályaváltás előtt?', options: ['Azonnal felmondani a mostani munkahelyen', 'Kipróbálni kicsiben: beszélgetés, rövid tanfolyam, önkéntesség', 'Semmit sem tenni, a lehetőség majd jön magától', 'Csak az ismerősök és a család véleményére hallgatni, és kivárni, mi lesz'], answer: 1, explain: 'A kis próbák kockázat nélkül mutatják meg, tényleg neked való-e.' }
      ]
    }
  ]
});
