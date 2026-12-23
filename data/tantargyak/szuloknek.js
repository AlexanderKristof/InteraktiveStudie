/* Tantárgy: Szülőknek – gyereknevelés tudományosan.
 * Kutatásokon és hivatalos ajánlásokon alapul, nem moralizál, NEM diagnosztizál, és nem helyettesíti a védőnőt, orvost, szakembert.
 * A gyerekek / kamaszok saját lelki témáit a Pszichológia tantárgy dolgozza fel (data/tantargyak/pszichologia.js) – itt arra linkelünk.
 * Ellenőrzött adatok (2026. november):
 *   - WHO 2019 (5 év alattiak mozgása, ülő életmódja, alvása), WHO 2020 (5–17 évesek mozgása);
 *   - AASM 2016 konszenzus (alvásigény korosztályonként); AAP 2026. januári digitálismédia-irányelv (nincs merev percszám);
 *   - Nkt.: óvodakötelezettség 3 éves kortól napi 4 órában; tankötelezettség abban az évben, amelynek aug. 31-ig 6 éves lesz;
 *     halasztás az Oktatási Hivatalnál (január közepéig, a pontos határidőt évente közlik); beiratkozás 2026-ban ápr. 23–24.;
 *     központi írásbeli felvételi 2027. jan. 23. (jelentkezés 2026. dec. 1-ig);
 *   - 245/2024. (VIII. 8.) Korm. rendelet: okoseszköz-korlátozás az iskolákban 2024. szept. 1-től (részletek a házirendben);
 *   - testi fenyítés tilalma a családban: Gyvt., 2005-től hatályos;
 *   - Kék Vonal 116-111 (gyerekeknek, fiataloknak), 116-000 (eltűnt gyermek ügye, a gyerekért aggódó felnőttek), Lelki Elsősegély 116-123,
 *     orvosi ügyelet 1830, segélyhívó 112; NMHH Internet Hotline (jogellenes / kiskorúakra káros online tartalom bejelentése). */
STUDIE.addSubject({
  id: 'szuloknek',
  stage: 'elet',
  title: 'Szülőknek',
  icon: '👪',
  color: '#c2577a',
  description: 'Gyereknevelés tudományosan: fejlődési szakaszok, alvás, képernyőidő, tanulás otthon, érzelmek és határok, kamaszkor, online biztonság, mozgás és étkezés, óvoda–iskola, és hogy hova fordulhatsz segítségért.',
  intro: 'Ez a tantárgy **szülőknek, nagyszülőknek, nevelőknek** szól. Azt gyűjtöttük össze, amit a fejlődéslélektan, az alváskutatás, a gyermekgyógyászat és a neveléstudomány ma **viszonylag biztosan** tud – és megmondjuk azt is, ahol a kutatások még vitatkoznak.\n\nNem adunk „tökéletes szülő” receptet, mert ilyen nincs. A gyerekek nagyon különbözőek, és a legtöbb család jól boldogul „elég jó” szülőként is. Amit kínálunk: **támpontokat**, **kérdéseket** és **elérhetőségeket**.\n\n**Fontos:** ez a tananyag **nem diagnosztizál**, és **nem helyettesíti** a védőnőt, a gyermekorvost, a pedagógiai szakszolgálatot vagy más szakembert. Ha aggódsz, kérdezd meg őket – erről szól az utolsó lecke.\n\nKapcsolódó: a gyerekeknek és kamaszoknak szóló [[#/tantargy/pszichologia|Pszichológia és mentális egészség]] tantárgy (érdemes együtt átnézni), és a [[#/szulo|👪 Szülői felület]], ahol láthatod, mit gyakorolt a gyerek ezen az eszközön.',
  lessons: [
    /* ------------------------------------------------------------------ 1 */
    {
      id: 'fejlodesi-szakaszok',
      title: 'Fejlődési szakaszok 0–18 éves korig',
      level: 1, minutes: 15,
      summary: 'Mit szoktak tudni a gyerekek egyes életkorokban, mekkora a „normális” szórás, és mit jelentenek a fejlődési mérföldkövek.',
      tags: ['fejlődés', 'mérföldkő', 'csecsemő', 'kisgyermek', 'óvodás', 'kisiskolás', 'kamasz', 'kötődés', 'Piaget', 'Erikson', 'dackorszak', 'beszédfejlődés', 'mozgásfejlődés', 'végrehajtó funkciók', 'agyfejlődés'],
      models: ['agy'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A gyerekek fejlődése **nagyjából kiszámítható sorrendben**, de **nagyon eltérő tempóban** zajlik. Ebben a leckében korszakonként végignézzük, mi jellemző – és azt is, mikor érdemes szakemberrel beszélni. A felsorolt életkorok **átlagos tájékozódási pontok**, nem vizsgakövetelmények.'
        },
        {
          title: 'Csecsemő- és kisgyermekkor (0–3 év)',
          text: '- **Kötődés:** az első években alakul ki a biztonságos kötődés egy vagy néhány gondozóhoz (Bowlby, Ainsworth kutatásai). Ehhez nem tökéletesség kell, hanem **elég gyakori, érzékeny válasz** a baba jelzéseire – és a félreértések „helyrehozása”.\n- **Mozgás:** a legtöbb baba 1 éves kor körül teszi meg az első önálló lépéseit, de a 9 és 18 hónap közötti kezdés is gyakori.\n- **Beszéd:** az első szavak jellemzően 1 éves kor körül jönnek; 2 éves korra sok gyerek már kétszavas mondatokat mond. A **szókincs ugrásszerűen** nő – főleg attól, hogy beszélnek hozzá és vele, felolvasnak neki.\n- **Dackorszak (kb. 2–3 év):** a gyerek rájön, hogy önálló akarata van, de az érzelemszabályozása még kezdetleges. A dühroham ebben a korban **fejlődési jelenség**, nem nevelési kudarc.',
          tip: 'A védőnő és a gyermekorvos rendszeres szűrővizsgálatokon követi a fejlődést. Ha valami szokatlannak tűnik (pl. a baba nem reagál a hangokra, vagy egy már meglévő készség eltűnik), ne várj a következő alkalomig – kérdezd meg őket.'
        },
        {
          title: 'Óvodás- és kisiskoláskor (3–10 év)',
          text: '- **Játék:** az óvodáskor fő „munkája” a játék, különösen a szerepjáték: így gyakorolja a gyerek a nyelvet, a szabályokat, a mások nézőpontjába helyezkedést.\n- **Végrehajtó funkciók:** a figyelem irányítása, a várakozás, a szabálykövetés és a munkamemória ebben az időszakban fejlődik sokat – ezért nehéz egy 4 évesnek sokáig egy helyben ülni.\n- **Gondolkodás:** Piaget klasszikus leírása szerint kb. 7 éves kortól erősödik a logikus, **konkrét** gondolkodás (pl. megérti, hogy a víz mennyisége nem változik, ha keskenyebb pohárba öntjük). A mai kutatások szerint a szakaszok határai rugalmasabbak, mint Piaget gondolta.\n- **Kisiskoláskor:** fontossá válik a „meg tudom csinálni” élménye (Erikson ezt a szorgalom és a kisebbrendűség közötti feszültségként írta le), és a barátságok.'
        },
        {
          title: 'Serdülőkor (10–18 év)',
          text: 'A pubertás kezdete egyénenként nagyon eltér: lányoknál jellemzően **8 és 13**, fiúknál **9 és 14** éves kor között indul. Az agy jutalmazórendszere korán „felpörög”, a tervezésért és önkontrollért felelős homloklebeny pedig **a húszas évek közepéig** érik. Emiatt a kamaszok különösen fogékonyak az izgalomra és a kortársak véleményére – erről külön lecke szól: [[#/lecke/szuloknek/kamaszkor|Kamaszkor]].'
        },
        {
          title: 'A normális szórás – és mikor kérdezz',
          text: 'Két egészséges gyerek között **hónapokban mérhető** különbség lehet egy-egy készség megjelenésében. Ezért a mérföldkövek táblázatai többnyire azt mutatják, mit tud a gyerekek **nagy többsége** egy adott korra.\n\n**Érdemes szakembert kérdezni, ha:**\n\n- egy már megszerzett készség **eltűnik** (pl. a gyerek nem mond többé szavakat, amelyeket korábban igen);\n- a gyerek **több területen** is jelentősen elmarad a kortársaitól;\n- a gyerek nem néz a szemedbe, nem mutat rá dolgokra, nem reagál a nevére (kisgyermekkorban);\n- egyszerűen **aggódsz** – a szülői megérzés is fontos jelzés.\n\nHogy kit: [[#/lecke/szuloknek/segitseg|Hova forduljunk segítségért?]]',
          warn: 'Ez a lecke nem alkalmas a fejlődés megítélésére. Az eltérés oka lehet egészen ártalmatlan is – ezt csak szakember tudja megállapítani.'
        }
      ],
      quiz: [
        { q: 'Mit mutatnak jellemzően a fejlődési mérföldkövek táblázatai?', options: ['Azt az életkort, amikorra a gyerekek nagy többsége megszerez egy készséget', 'Pontos határidőt, amit minden gyereknek teljesítenie kell, különben fejlesztés kell', 'Az intelligencia várható mértékét az adott életkorban', 'Hogy melyik gyerek lesz tehetséges'], answer: 0, explain: 'A mérföldkövek tájékozódási pontok; az egészséges gyerekek között is hónapos eltérések lehetnek.' },
        { q: 'Mit jelent leginkább a 2–3 éves kori dackorszak?', options: ['Nevelési hibát, mert a szülők túl engedékenyek voltak az első két évben', 'Hogy már van önálló akarata, de az érzelemszabályozása még kezdetleges', 'Egy fejlődési zavar korai jelét, amelyet szakemberrel érdemes kivizsgáltatni', 'Hogy a gyerek szándékosan próbálja ki, meddig mehet el a szülővel szemben'], answer: 1, explain: 'A dühroham ebben a korban fejlődési jelenség.' },
        { q: 'Melyik jelzés miatt érdemes mindenképp szakemberhez fordulni?', options: ['A gyerek a testvérénél két hónappal később kezdett járni', 'A gyerek szeret szerepjátékot játszani', 'Egy már megszerzett készség (pl. a beszéd) eltűnik', 'A gyerek 4 évesen nehezen ül sokáig egy helyben'], answer: 2, explain: 'A készség elvesztése (regresszió) mindig megérdemli a szakember figyelmét. A többi a normális szóráson belül van.' }
      ]
    },
    /* ------------------------------------------------------------------ 2 */
    {
      id: 'alvas-korosztaly',
      title: 'Alvás korosztályonként',
      level: 1, minutes: 12,
      summary: 'Mennyi alvás kell csecsemőnek, óvodásnak, iskolásnak és kamasznak; biztonságos csecsemőalvás; esti rutin; a kamasz belső óra.',
      tags: ['alvás', 'alvásigény', 'csecsemő', 'hirtelen csecsemőhalál', 'SIDS', 'háton altatás', 'esti rutin', 'kamasz', 'cirkadián ritmus', 'melatonin', 'képernyő', 'AASM', 'WHO', 'horkolás'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Az alvás a gyerekek fejlődésének egyik alapja: alvás közben rendeződnek az emlékek, termelődik a növekedési hormon, és „töltődik” az érzelemszabályozás. A kialvatlan gyerek gyakran nem álmos, hanem **ingerlékeny, nyűgös vagy túlpörgött** – ezt könnyű félreérteni.'
        },
        {
          title: 'Mennyi alvás kell? (24 órára, a nappali alvással együtt)',
          text: 'Az amerikai alvásorvosi társaság (AASM, 2016) és a WHO (2019) ajánlásai szerint:\n\n- **0–3 hónap:** 14–17 óra (WHO)\n- **4–12 hónap:** 12–16 óra\n- **1–2 év:** 11–14 óra\n- **3–5 év:** 10–13 óra\n- **6–12 év:** 9–12 óra\n- **13–18 év:** 8–10 óra\n\nEzek **tartományok**: az egyéni igény eltér. Jó jel, ha a gyerek nagyjából magától ébred, és napközben jól működik.'
        },
        {
          title: 'Biztonságos csecsemőalvás',
          text: 'A hirtelen csecsemőhalál (SIDS) kockázata jelentősen csökkent, amióta az ajánlások szerint a babákat **a hátukon** altatják. A fő elvek:\n\n- **Háton** altatás, **kemény, sima** matracon, a baba saját fekhelyén.\n- A kiságyban **ne legyen** párna, vastag takaró, plüss, rácsvédő.\n- A baba közelében **ne dohányozzanak**, és ne legyen túlöltöztetve, túlfűtve a szoba.\n- A szülővel **egy szobában**, de saját fekhelyen alvás ajánlott az első hónapokban.',
          tip: 'A részletekről (pl. pólya, alvózsák, közös alvás kérdése) a védőnő tud személyre szabott tanácsot adni.'
        },
        {
          title: 'Ami segít: rutin, fény, nyugalom',
          text: '- **Állandó esti rutin** (fürdés, fogmosás, mese, ölelés): a kiszámítható sorrend az agynak is jelzi, hogy jön az alvás.\n- **Nagyjából állandó lefekvés és kelés**, hétvégén is.\n- **Reggeli fény, napközbeni mozgás** – a belső órát ez állítja be leginkább.\n- **Képernyő lefekvés előtt:** nem csak a fény, hanem az **izgalmas tartalom** és az idő „elcsúszása” is tolja az elalvást. A gyerekszoba éjszakára legyen lehetőleg eszközmentes (a töltő mehet a konyhába).\n- **Koffein:** kóla, jeges tea, energiaital is tartalmaz; gyerekeknek nem ajánlott.'
        },
        {
          title: 'A kamasz belső óra később jár',
          text: 'Kamaszkorban a melatonin esti termelődése **később** indul, ezért biológiailag természetes, hogy a kamasz később álmos, és reggel nehezebben kel. Ez **nem lustaság**. Gond akkor van, ha a késői elalvás és a korai iskolakezdés miatt tartós alváshiány alakul ki – ilyenkor a reggeli fény, a következetes kelés és az esti eszközszabályok együtt segítenek. A kamaszoknak szóló változat: [[#/lecke/pszichologia/alvas|Alvás: miért nem luxus?]]',
          warn: 'Ha a gyerek rendszeresen és hangosan horkol, alvás közben légzéskimaradása van, vagy hetek óta rosszul alszik és nappal folyton fáradt, beszélj a gyermekorvossal. Altatót, melatonint gyereknek csak orvossal egyeztetve szabad adni.'
        }
      ],
      quiz: [
        { q: 'Az AASM ajánlása szerint 24 óra alatt mennyi alvás kell egy 6–12 éves gyereknek?', options: ['6–7 óra', '9–12 óra', '14–17 óra', '7–8 óra'], answer: 1, explain: 'A 6–12 évesek ajánlott alvásideje 9–12 óra.' },
        { q: 'Melyik a biztonságos csecsemőalvás egyik alapelve?', options: ['Hason altatás a fulladás ellen', 'Puha párna a fej alá', 'Háton altatás kemény, sima matracon', 'Oldalt fektetés, hengerrel kitámasztva'], answer: 2, explain: 'A háton altatás és az üres, kemény fekhely csökkenti a hirtelen csecsemőhalál kockázatát.' },
        { q: 'Miért nehezebb sok kamasznak korán elaludni?', options: ['Mert a belső óra (a melatonin esti termelődése) kamaszkorban később indul', 'Mert a sok cukros ital miatt este túl sok az energiájuk', 'Mert a kamaszoknak kevesebb alvás kell, mint a felnőtteknek, így este nem fáradnak el', 'Mert a növekedési hormon éjjel ébren tartja őket'], answer: 0, explain: 'A cirkadián ritmus kamaszkori eltolódása biológiai jelenség; a kamaszoknak 8–10 óra alvás kellene.' }
      ]
    },
    /* ------------------------------------------------------------------ 3 */
    {
      id: 'kepernyoido',
      title: 'Képernyőidő – árnyaltan',
      level: 2, minutes: 15,
      summary: 'Mit ajánl a WHO és a gyermekorvosi társaság (AAP), mit tudunk biztosan a hatásokról, és hogyan lehet családi médiatervet készíteni.',
      tags: ['képernyőidő', 'digitális média', 'WHO', 'AAP', 'családi médiaterv', 'közös nézés', 'videóhívás', 'alvás', 'közösségi média', 'okostelefon', 'első telefon', 'iskolai telefontilalom', 'kiszorítás'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A képernyőidőről szóló viták gyakran két végletbe csúsznak: „minden képernyő káros” vagy „ez csak a régi pánik új köntösben”. A kutatások ennél **árnyaltabb** képet mutatnak: számít, **mennyi**, de legalább ennyire számít, **mit**, **kivel**, **mikor** és **mi helyett**.'
        },
        {
          title: 'A hivatalos ajánlások',
          text: '**WHO (2019), 5 év alattiak:**\n\n- **1 éves kor alatt:** ülő képernyőhasználat (tévé, videó, játék) **nem ajánlott**.\n- **1 évesen:** ülő képernyőidő nem ajánlott.\n- **2–4 évesen:** legfeljebb **napi 1 óra** – és a kevesebb jobb.\n- Ha a gyerek ül, a **közös olvasás, mesélés** a legjobb választás.\n\n**Amerikai Gyermekgyógyászati Akadémia (AAP), 2026. januári irányelv:** a korábbi merev percszámok helyett a **minőségre és a környezetre** helyezi a hangsúlyt. Fő üzenetei: a kisgyermekek a **valódi, élő interakcióból** tanulnak a legtöbbet; a képernyő ne szorítsa ki az **alvást, a mozgást, a játékot és a családi időt**; legyenek **képernyőmentes** idők és helyek (pl. étkezés, éjszaka a hálószoba); és ha a gyerek nem tud elszakadni az eszköztől, az jelzés, hogy túl sok.'
        },
        {
          title: 'Mit tudunk biztosan – és mit nem?',
          text: '- **Alvás:** a lefekvés előtti és éjszakai eszközhasználat és a rövidebb, rosszabb alvás közötti kapcsolat az egyik legkövetkezetesebb eredmény.\n- **Kiszorítás:** a képernyő sokszor nem önmagában árt, hanem **elveszi az időt** a mozgástól, az alvástól, a beszélgetéstől.\n- **Kisgyermekek és nyelv:** a háttérben szóló tévé csökkenti a szülő–gyerek beszélgetést. A **videóhívás** a nagyszülővel más: ott valódi, kölcsönös interakció van.\n- **Lelki egészség és közösségi média:** a nagy adatbázisokon végzett vizsgálatok átlagosan **kis** összefüggést találnak, de egyes gyerekeknél (pl. akik már szoronganak, vagy testképzavarra hajlamosak) a hatás nagyobb lehet. Az ok-okozat iránya sokszor nem egyértelmű – a tudomány itt még **vitatkozik**.\n- **Tartalom:** egy minőségi, korosztálynak szóló műsor közös nézése és megbeszélése mást jelent, mint a végtelen, automatikusan induló rövidvideó-folyam.'
        },
        {
          title: 'Családi médiaterv – tiltás helyett megállapodás',
          text: 'Működőképesebb, ha a szabályokat **közösen** alakítjátok ki, és a felnőttek is betartják.\n\n- **Hol nincs képernyő?** pl. étkezőasztal, hálószoba éjszaka.\n- **Mikor nincs?** pl. lefekvés előtt 1 órával, házi feladat közben (kivéve, ha ahhoz kell).\n- **Mit nézünk/játszunk?** korhatár-besorolás (pl. PEGI a játékoknál), előre kiválasztott tartalom.\n- **Mi a teendő, ha valami ijesztő vagy kellemetlen történik?** – a gyerek tudja, hogy szólhat, és **nem jár büntetéssel**, ha elmondja.\n- **Felülvizsgálat:** a szabályok a gyerek korával változnak.',
          tip: 'A gyerekek a mintából tanulnak: ha a szülő beszélgetés közben is a telefonját nézi, ezt fogják természetesnek tartani. Kis lépés: étkezésnél mindenki telefonja egy kosárba kerül.'
        },
        {
          title: 'Az első saját telefon és az iskola',
          text: 'Nincs tudományosan „helyes” életkor az első okostelefonhoz. Érdemes inkább azt mérlegelni, **mire kell** (pl. közlekedés, kapcsolattartás), és hogy a gyerek **tud-e már** szabályokat betartani, segítséget kérni. Közbülső lépés lehet egy egyszerűbb telefon, vagy okostelefon kevés alkalmazással és szülői beállításokkal.\n\nMagyarországon **2024. szeptember 1-től** kormányrendelet (245/2024.) korlátozza az okoseszközök használatát a köznevelési intézményekben; a pontos szabályokat (pl. le kell-e adni a telefont) az **iskola házirendje** rögzíti.\n\nKapcsolódó: [[#/lecke/szuloknek/online-biztonsag|A gyerek online biztonsága]] és a kamaszoknak szóló [[#/lecke/pszichologia/figyelem-telefon|Figyelem, telefon és közösségi média]] lecke.'
        }
      ],
      quiz: [
        { q: 'Mennyi ülő képernyőidőt ajánl legfeljebb a WHO 2019-es irányelve 2–4 éves gyerekeknek?', options: ['Napi 3 órát, ha van közben mozgás', 'Napi 1 órát, és a kevesebb jobb', 'Bármennyit, ha oktató tartalom', 'Napi 2 órát, szünetekkel'], answer: 1, explain: 'A WHO szerint 2–4 éveseknek legfeljebb napi 1 óra ülő képernyőidő ajánlott.' },
        { q: 'Mi a lényeges változás az AAP 2026. januári digitálismédia-irányelvében a korábbihoz képest?', options: ['Szigorúbb, korcsoportonként percre pontos napi képernyőidő-korlátot ír elő minden 18 év alatti gyereknek', 'Teljesen betiltja a képernyőt 2 éves kor alatt, utána napi 4 órát enged', 'Csak a közösségi médiára vonatkozik, a tévére és a játékokra nem', 'Merev percszámok helyett a minőségre, a környezetre és arra figyel, mit szorít ki a képernyő'], answer: 3, explain: 'Az új irányelv nem ad merev percszámot; az alvás, a mozgás, a játék és a családi idő védelmét hangsúlyozza.' },
        { q: 'Melyik összefüggést találták a kutatások a legkövetkezetesebben?', options: ['Az esti, lefekvés előtti eszközhasználat rövidebb, rosszabb alvással jár', 'A videójátékok egyértelműen és tartósan agresszívvé teszik a gyerekeket', 'A napi képernyőidő minden gyereknél egyenesen arányos a tanulmányi romlással', 'A képernyő mindig javítja a nyelvi fejlődést'], answer: 0, explain: 'Az alvásra gyakorolt hatás az egyik legjobban dokumentált eredmény.' }
      ]
    },
    /* ------------------------------------------------------------------ 4 */
    {
      id: 'tanulas-otthon',
      title: 'A tanulás támogatása otthon',
      level: 1, minutes: 14,
      summary: 'Házi feladat, dicséret, motiváció, felolvasás és hatékony tanulási módszerek – mit mondanak a kutatások a szülői segítségről.',
      tags: ['tanulás', 'házi feladat', 'dicséret', 'motiváció', 'fejlődési szemlélet', 'growth mindset', 'felolvasás', 'olvasás', 'önállóság', 'felidézés', 'elosztott ismétlés', 'jegyek', 'kudarc', 'dolgozat'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A legtöbb szülő szeretne segíteni a tanulásban – de nem mindegy, hogyan. Egy nagy összefoglaló elemzés (Hill és Tyson, 2009) szerint a középiskolás korban **nem a házi feladatba való közvetlen beavatkozás**, hanem az úgynevezett **„tanulási szocializáció”** függ össze legerősebben a jobb eredményekkel: hogy a szülő **beszél** a tanulás értelméről, a gyerek céljairól, és **elvárásokat, kereteket** ad.'
        },
        {
          title: 'Házi feladat: keret igen, átvétel nem',
          text: '- **Hely és idő:** egy nyugodt, kiszámítható tanulási sarok és időpont többet ér, mint a folyamatos ellenőrzés.\n- **Önállóság:** a gyerek próbálja meg először egyedül; a szülő kérdezzen („Mit kér a feladat?”, „Hol akadtál el?”), és ne diktálja a megoldást.\n- **A hibák a tanulás részei:** ha a szülő kijavítja a hibákat, a tanár nem látja, mit nem ért a gyerek.\n- **A feszültség árt:** ha a közös tanulás rendszeresen veszekedésbe fordul, az a tanulási kedvet rontja. Ilyenkor jobb a tanárral egyeztetni.'
        },
        {
          title: 'Dicséret és motiváció',
          text: 'Klasszikus kísérletek (Mueller és Dweck, 1998) szerint a gyerekek, akiket az **erőfeszítésükért, a módszerükért** dicsértek („Látom, mennyit gyakoroltál”, „Ügyes ötlet volt ábrát rajzolni”), később kitartóbbak voltak a nehéz feladatoknál, mint akiket az **okosságukért** („Milyen okos vagy!”).\n\nA „fejlődési szemlélet” (growth mindset) iskolai programjainak hatása a nagy összefoglaló elemzések szerint **átlagosan kicsi** – tehát nem csodaszer, de a konkrét, a folyamatra vonatkozó visszajelzés ettől még hasznos.\n\nA **jutalmazás** (pénz a jó jegyért) rövid távon működhet, de hosszú távon kiszoríthatja a belső érdeklődést, különösen ha olyan tevékenységért jár, amit a gyerek amúgy is szívesen csinált.',
          tip: 'Érdeklődj a tartalom iránt, ne csak a jegy iránt: „Mi volt ma a legérdekesebb?”, „Elmagyaráznád nekem?” – a magyarázás közben a gyerek maga is jobban megérti az anyagot.'
        },
        {
          title: 'Ami működik: felolvasás, felidézés, elosztott ismétlés',
          text: '- **Felolvasás és beszélgetés:** a kisgyerekkori közös olvasás a szókincs és a későbbi olvasás egyik legjobb előrejelzője. Iskoláskorban se hagyd abba: a közös olvasás, a könyvről való beszélgetés továbbra is sokat ad.\n- **Felidézés:** a fejből való kikérdezés, a saját kérdések megválaszolása tartósabb tudást ad, mint az újraolvasás.\n- **Elosztott ismétlés:** több rövid alkalom napokra elosztva hatékonyabb, mint egy hosszú, dolgozat előtti este.\n\nA részletek gyerekeknek: [[#/lecke/pszichologia/tanulas-emlekezet|Hogyan működik a tanulás és az emlékezet?]] Az app **Okos ismétlés** és **Tesztközpont** funkciói ezekre épülnek; a [[#/szulo|Szülői felületen]] láthatod, mit gyakorolt a gyerek.'
        },
        {
          title: 'Ha nehezen megy a tanulás',
          text: 'Egy rossz jegy vagy egy nehéz félév gyakori, és sokszor átmeneti. Ha viszont a nehézség **tartós**, és a gyerek a sok gyakorlás ellenére is nagyon küzd például az olvasással, írással vagy számolással, érdemes a tanárral beszélni, és szükség esetén a **pedagógiai szakszolgálathoz** fordulni. A szakszolgálat ingyenes, és ha kell, vizsgálatot is végez (pl. tanulási zavar gyanújánál). Erről: [[#/lecke/szuloknek/segitseg|Hova forduljunk segítségért?]]'
        }
      ],
      quiz: [
        { q: 'Hill és Tyson (2009) összefoglaló elemzése szerint középiskolás korban milyen szülői részvétel függ össze legerősebben a jobb tanulmányi eredménnyel?', options: ['A házi feladat rendszeres ellenőrzése és a hibák közös kijavítása este', 'A tanulás értelméről, célokról való beszélgetés és a keretek megadása', 'A jó jegyekért adott pénz vagy más tárgyi jutalom', 'A gyakori iskolalátogatás és a tanórák megfigyelése'], answer: 1, explain: 'A „tanulási szocializáció” (célok, elvárások, a tanulás értelme) mutatta a legerősebb kapcsolatot.' },
        { q: 'Melyik dicséret segít jobban a kitartásban a kutatások szerint?', options: ['„Milyen okos vagy, mindig tudtam, hogy menni fog!”', '„Ügyes vagy, látszik, hogy neked ez a tantárgy egyszerűen jól megy!”', '„Látom, mennyit gyakoroltál, és jó ötlet volt ábrát rajzolni.”', '„Ez neked könnyű, mert tehetséges vagy.”'], answer: 2, explain: 'Az erőfeszítésre és a módszerre vonatkozó dicséret után a gyerekek kitartóbbak voltak (Mueller és Dweck, 1998).' },
        { q: 'Ugyanannyi tanulási idő mellett melyik ad tartósabb tudást?', options: ['Több rövid alkalom napokra elosztva, fejből való felidézéssel', 'Egyetlen hosszú alkalom a dolgozat előtti este, sok ismétléssel', 'A tankönyv többszöri újraolvasása', 'A szöveg kiemelése szövegkiemelővel'], answer: 0, explain: 'Az elosztott ismétlés és a felidézés a legjobban alátámasztott tanulási módszerek közé tartozik.' }
      ]
    },
    /* ------------------------------------------------------------------ 5 */
    {
      id: 'erzelmi-neveles',
      title: 'Érzelmi nevelés és határok',
      level: 2, minutes: 15,
      summary: 'Melegség és következetesség együtt: nevelési stílusok, érzelmek megnevezése, dühroham kezelése, szabályok és következmények, testi fenyítés.',
      tags: ['nevelési stílus', 'mérvadó nevelés', 'Baumrind', 'határok', 'szabályok', 'következmények', 'érzelmek', 'érzelemszabályozás', 'érzelmi coaching', 'dühroham', 'testi fenyítés', 'kiabálás', 'helyrehozás', 'testvérek'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A „szigorú vagy engedékeny?” kérdés rosszul van feltéve. A kutatások szerint a gyerekeknek **egyszerre** van szükségük **melegségre** (szeretet, odafigyelés) és **keretekre** (világos, kiszámítható szabályok). Ez a lecke ennek a kettőnek az egyensúlyáról szól.'
        },
        {
          title: 'Nevelési stílusok: melegség és keret',
          text: 'Diana **Baumrind** amerikai pszichológus az 1960-as évektől két dimenzió mentén írta le a nevelési stílusokat: **mennyire meleg, válaszkész** a szülő, és **mennyire állít elvárásokat**. Ebből négy jellegzetes típus adódik:\n\n- **Mérvadó (meleg + keretek):** szabályok vannak, de megmagyarázva; a gyerek véleménye számít. A kutatások szerint ez jár együtt a legtöbb kedvező kimenettel.\n- **Tekintélyelvű (hideg + szigorú):** „Mert én azt mondtam.”\n- **Engedékeny (meleg + kevés keret):** sok szeretet, de kevés elvárás.\n- **Elhanyagoló (hideg + kevés keret).**\n\nEzek **típusok**, nem címkék: a valódi szülők napról napra mozognak közöttük, és a stílus hatása kultúránként és gyerekenként is eltérhet.'
        },
        {
          title: 'Érzelmek: megnevezni, elfogadni, terelni',
          text: 'John **Gottman** kutatásai nyomán az „érzelmi coaching” lépései:\n\n1. **Vedd észre** az érzelmet – akár a kisebbeket is.\n2. Tekintsd **alkalomnak** a kapcsolódásra és a tanításra.\n3. **Hallgasd meg** és fogadd el: az érzés lehet jogos akkor is, ha a viselkedés nem az.\n4. **Segíts megnevezni:** „Dühös vagy, mert vége lett a játéknak.” A megnevezés már önmagában csillapít.\n5. **Határozd meg a határt, és keressetek megoldást:** „Dühösnek lenni szabad, ütni nem. Mit tehetsz helyette?”\n\nA dühroham közepén a gyerek nem tud tanulni: ilyenkor a **nyugodt jelenlét** és a biztonság a cél; a beszélgetés utána jön. A gyerekek változata: [[#/lecke/pszichologia/erzelmek|Érzelmek: felismerés és szabályozás]].'
        },
        {
          title: 'Szabályok és következmények',
          text: '- **Kevés, világos szabály**, amit előre megbeszéltek – és a felnőttek is betartják.\n- **Következetesség:** ugyanarra a viselkedésre nagyjából ugyanaz a válasz. A kiszámíthatóság biztonságot ad.\n- **Természetes és logikus következmények:** ha a gyerek nem teszi el a biciklit, aznap nem használhatja; a következmény kapcsolódjon a viselkedéshez, legyen arányos és rövid.\n- **A jó viselkedés észrevétele:** a figyelem erős jutalom – ha csak a rosszat vesszük észre, azt erősítjük.\n- **Helyrehozás:** minden szülő kiabál néha. Ami számít, hogy utána **bocsánatot kérsz**, és helyrehozod a kapcsolatot – ezzel a gyerek azt is megtanulja, hogyan kell hibázni.'
        },
        {
          title: 'Testi fenyítés',
          text: 'Gershoff és Grogan-Kaylor 2016-os, sok vizsgálatot összesítő elemzése szerint a fenekelés **nem** javította tartósan a viselkedést, viszont több agresszióval, viselkedési és lelki problémával, rosszabb szülő–gyerek kapcsolattal járt együtt. **Magyarországon 2005 óta törvény tiltja** a gyermekek testi fenyítését, a családban is (gyermekvédelmi törvény).\n\nHa úgy érzed, kifogysz az erőből, és félsz, hogy elveszíted a türelmed, az **nem kudarc**, hanem jelzés: kérj segítséget (családsegítő, védőnő, pedagógiai szakszolgálat nevelési tanácsadása) – lásd [[#/lecke/szuloknek/segitseg|Hova forduljunk segítségért?]]',
          tip: 'Ha érzed, hogy elönt a düh: lépj ki egy percre (ha a gyerek biztonságban van), vegyél néhány lassú, mély lélegzetet, és csak utána reagálj. A szülő érzelemszabályozása a gyereké előtt jár.'
        }
      ],
      quiz: [
        { q: 'Baumrind leírása szerint melyik nevelési stílus jár együtt a legtöbb kedvező kimenettel?', options: ['A tekintélyelvű (hideg és szigorú)', 'Az engedékeny (meleg, kevés keret)', 'Az elhanyagoló (kevés figyelem és keret)', 'A mérvadó (meleg és világos keretek)'], answer: 3, explain: 'A melegség és a magyarázott, következetes keretek együtt jelentik a mérvadó stílust.' },
        { q: 'Mi az érzelmi coaching egyik fő gondolata?', options: ['Az érzés elfogadható akkor is, ha a viselkedés nem: az érzést megnevezzük, a viselkedésnek határt szabunk', 'Minden érzést és minden belőle fakadó viselkedést el kell fogadni, határok nélkül, hogy a gyerek ne sérüljön', 'A negatív érzéseket el kell terelni, hogy a gyerek minél hamarabb megnyugodjon', 'A gyereket dühroham közben kell hosszan kioktatni'], answer: 0, explain: '„Dühösnek lenni szabad, ütni nem.” – az érzés elfogadása és a határ egyszerre van jelen.' },
        { q: 'Mit mutatott Gershoff és Grogan-Kaylor 2016-os összefoglaló elemzése a fenekelésről?', options: ['Rövid távon engedelmességet hozott, hosszabb távon javította a viselkedést', 'Semmilyen összefüggést nem találtak a viselkedéssel', 'Nem javította tartósan a viselkedést, és több problémával járt együtt', 'Csak kamaszoknál volt kedvezőtlen hatása, kisebbeknél nem'], answer: 2, explain: 'A fenekelés több agresszióval és rosszabb kapcsolattal járt együtt; Magyarországon 2005 óta tilos a testi fenyítés.' }
      ]
    },
    /* ------------------------------------------------------------------ 6 */
    {
      id: 'kamaszkor',
      title: 'Kamaszkor: változó agy, változó kapcsolat',
      level: 2, minutes: 14,
      summary: 'Pubertás, a kamasz agy fejlődése, kortársak, kockázatvállalás, kommunikáció és a lelki egészség figyelmeztető jelei.',
      tags: ['kamaszkor', 'serdülőkor', 'pubertás', 'agyfejlődés', 'homloklebeny', 'kortársak', 'kockázatvállalás', 'önállóság', 'kommunikáció', 'hangulat', 'depresszió', 'szorongás', 'önsértés', 'evészavar'],
      models: ['agy'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A kamaszkor nem „betegség”, amin túl kell lenni, hanem egy rendkívül aktív **fejlődési időszak**: a gyerek most tanulja meg, hogyan legyen önálló felnőtt. Ehhez hozzátartozik, hogy vitatkozik, kísérletezik és hibázik – a szülő szerepe pedig az **irányításról** fokozatosan a **támogatásra** és a **tanácsadásra** tolódik.'
        },
        {
          title: 'Mi zajlik az agyban?',
          text: 'Laurence **Steinberg** és mások kutatásai szerint a kamasz agyban két rendszer **eltérő ütemben** érik:\n\n- a **jutalomra, izgalomra** érzékeny hálózatok a pubertással gyorsan aktívabbá válnak;\n- az **önkontrollért, tervezésért** felelős homloklebeny pedig fokozatosan, **a húszas évek közepéig** érik.\n\nEgy ismert kísérletben (Gardner és Steinberg, 2005) a kamaszok egy vezetéses számítógépes játékban **több kockázatot** vállaltak, ha kortársak nézték őket, míg a felnőtteknél ez a hatás sokkal kisebb volt. A kamasz tehát **nem buta** – egyedül, nyugodt helyzetben jól mérlegel –, de izgalmas, társas helyzetben könnyebben ragadja el a pillanat.'
        },
        {
          title: 'Kapcsolat: kevesebb kontroll, több kapcsolódás',
          text: '- **Elérhetőség:** a kamaszok sokszor „mellékesen” beszélnek – autóban, főzés közben, késő este. Az ilyen pillanatok aranyat érnek.\n- **Kérdezz, és hallgass:** a gyors tanácsadás vagy ítélkezés lezárja a beszélgetést. Egy „Ez nehéz lehetett. Mit gondolsz, mit tehetnél?” nyitva tartja.\n- **Tudni, hol van:** a kutatások szerint a kedvező kimenettel nem a titkos ellenőrzés, hanem az jár együtt, hogy a kamasz **magától elmondja**, hol van és mit csinál – ehhez bizalom kell.\n- **Önállóság szakaszosan:** amiben megbízható, abban kapjon több szabadságot.\n- **Az alapok számítanak:** alvás, mozgás, közös étkezések.'
        },
        {
          title: 'Hangulatingadozás vagy több annál?',
          text: 'A kamaszkori hangulatingadozás gyakori. Érdemes figyelni és rákérdezni, ha a változás **tartós (több hét)**, **erős**, és **a mindennapokat is rontja**, például:\n\n- tartós levertség, ingerlékenység, a korábbi kedvelt dolgok elhagyása;\n- visszahúzódás a barátoktól, családtól;\n- jelentős változás az evésben, alvásban, testsúlyban;\n- iskolai teljesítmény hirtelen romlása, iskolakerülés;\n- önsértés jelei, reménytelenségről, halálról szóló megjegyzések.\n\nA kutatások szerint az, ha **egyenesen rákérdezünk** az öngyilkossági gondolatokra, **nem** ülteti el a gondolatot – inkább megkönnyebbülést hozhat.',
          warn: 'Ez a lista nem diagnózis. Ha aggódsz, beszélj a gyerekkel, és kérj tanácsot a gyermekorvostól, iskolapszichológustól. Közvetlen veszélynél hívd a 112-t. A kamasz maga ingyen, névtelenül hívhatja a Kék Vonalat (116-111).'
        },
        {
          title: 'Ajánlott közös olvasnivaló',
          text: 'A kamaszoknak szóló [[#/tantargy/pszichologia|Pszichológia és mentális egészség]] tantárgy leckéi (stressz, önértékelés, kapcsolatok és határok, gondolkodási csapdák) jó beszélgetésindítók lehetnek – nem „kötelező olvasmányként”, hanem ajánlásként. Különösen: [[#/lecke/pszichologia/kapcsolatok-hatarok|Kapcsolatok, konfliktusok, határok]] és [[#/lecke/pszichologia/segitsegkeres|Mikor és hol kérj segítséget?]]'
        }
      ],
      quiz: [
        { q: 'Mit mutatott Gardner és Steinberg 2005-ös kísérlete?', options: ['A kamaszok mindig kockázatkerülők', 'A kamaszok több kockázatot vállaltak, ha kortársak nézték őket', 'A felnőttek több kockázatot vállaltak a kamaszoknál, ha nézték őket', 'A kortársak jelenléte senkire nem hatott'], answer: 1, explain: 'A kortársak jelenléte a kamaszoknál jelentősen növelte a kockázatvállalást, a felnőtteknél sokkal kevésbé.' },
        { q: 'Nagyjából meddig érik az önkontrollért, tervezésért felelős homloklebeny?', options: ['A húszas évek közepéig', 'Az óvodáskor végéig', 'A kamaszkor elejéig, kb. 12 éves korig', 'Születéskor már kész'], answer: 0, explain: 'A homloklebeny érése a húszas évek közepéig tart.' },
        { q: 'Mit mondanak a kutatások arról, ha egy aggódó felnőtt egyenesen rákérdez a kamasz öngyilkossági gondolataira?', options: ['Elülteti a gondolatot a kamaszban, ezért kerülni kell a kérdést', 'Csak akkor segít, ha pszichológus teszi fel, szülőként ártalmas', 'Csak orvos kérdezheti meg', 'Nem növeli a kockázatot, és megkönnyebbülést is hozhat'], answer: 3, explain: 'A rákérdezés nem ülteti el a gondolatot; lehetőséget ad a segítségkérésre.' }
      ]
    },
    /* ------------------------------------------------------------------ 7 */
    {
      id: 'online-biztonsag',
      title: 'A gyerek online biztonsága',
      level: 2, minutes: 15,
      summary: 'Korhatárok, adatvédelem, behálózás (grooming), szextorzió, online zaklatás – megelőzés, beállítások, és mi a teendő, ha baj van.',
      tags: ['online biztonság', 'internet', 'közösségi média', 'korhatár', 'adatvédelem', 'GDPR', 'behálózás', 'grooming', 'szextorzió', 'zsarolás', 'online zaklatás', 'cyberbullying', 'szülői felügyelet', 'Internet Hotline', 'Kék Vonal', 'jelszó'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Az online világ a gyerekeknek nem „virtuális”, hanem a **valódi** társas életük része. A cél ezért nem a teljes elzárás – ami a kortársak között kirekesztést is okozhat –, hanem hogy a gyerek **felismerje a veszélyeket**, és **merjen szólni**, ha baj van.'
        },
        {
          title: 'Korhatárok és adatok',
          text: '- A legtöbb nagy közösségi platform felhasználási feltételei szerint **13 év** a minimális életkor. Ez nem fejlődéslélektani ajánlás, hanem főként adatvédelmi szabály.\n- Az uniós adatvédelmi rendelet (GDPR) szerint az online szolgáltatások adatkezeléséhez egy bizonyos kor alatt **szülői hozzájárulás** kell; ez a korhatár tagállamonként 13 és 16 év között lehet.\n- **Személyes adatok:** a gyerek ne ossza meg nyilvánosan a lakcímét, iskoláját, telefonszámát, és lehetőleg olyan fotót se, amelyből ezek kiderülnek (pl. iskolai egyenruha, házszám).\n- **Szülői „sharenting”:** a szülő által megosztott gyerekfotók is digitális lábnyomot hagynak. Kérdezd meg a nagyobb gyereket, hozzájárul-e.'
        },
        {
          title: 'Behálózás és szextorzió',
          text: '**Behálózás (grooming):** egy felnőtt (vagy idősebb fiatal) bizalmat épít egy gyerekkel, gyakran korosztálynak vagy „megértő barátnak” adva ki magát, majd titoktartást kér, ajándékot ad, és fokozatosan szexuális tartalom felé tereli a beszélgetést. Figyelmeztető jelek: **titkolózás**, új „barát”, akit senki nem ismer, ajándékok, a gyerek hirtelen zárkózottsága.\n\n**Szextorzió:** az elkövető intim képet vagy videót szerez (gyakran megtévesztéssel), majd **zsarol** vele (pénzt vagy újabb képeket követel). A gyerek ilyenkor gyakran rettenetesen szégyelli magát, és nem mer szólni.\n\n**A legfontosabb üzenet a gyereknek, előre:** „Bármi történik az interneten, elmondhatod nekem. **Nem leszek dühös rád**, és együtt megoldjuk.”',
          warn: 'Szextorziónál: ne fizessetek, ne küldjetek újabb képet, ne töröljétek a beszélgetést (bizonyíték), készítsetek képernyőképet, tiltsátok le az elkövetőt, és tegyetek bejelentést a rendőrségen. Segítséget ad a Kék Vonal (116-111, a gyereknek) és a jogellenes tartalom eltávolításában az NMHH Internet Hotline.'
        },
        {
          title: 'Online zaklatás',
          text: 'Az online zaklatás (cyberbullying) annyiban különbözik az iskolaitól, hogy **nem ér véget** az iskola kapujában, és a tartalom gyorsan terjedhet. Ha a gyerek érintett:\n\n- **Hallgasd meg**, és ne vedd el azonnal a telefonját – ettől sok gyerek azért nem szól, mert fél, hogy elveszíti az eszközét.\n- **Ne válaszoljon** a zaklatónak; **mentsétek el** a bizonyítékot (képernyőkép), majd **jelentsétek** a platformon és **tiltsátok le** a zaklatót.\n- Ha iskolatársak érintettek, **vonjátok be az iskolát** (osztályfőnök, iskolapszichológus).\n- Fenyegetés, intim kép terjesztése vagy zsarolás esetén ez már **bűncselekmény** lehet: rendőrség.\n\nA kamaszoknak szóló változat: [[#/lecke/pszichologia/kapcsolatok-hatarok|Kapcsolatok, konfliktusok, határok]].'
        },
        {
          title: 'Gyakorlati beállítások',
          text: '- **Szülői felügyeleti funkciók** (a telefon és a játékkonzol beépített beállításai): életkornak megfelelő tartalom, alkalmazásletöltés jóváhagyása, időkorlát. Kisebb gyereknél hasznosak; kamasznál inkább **megbeszélve**, átláthatóan használd őket – a titkos megfigyelés aláássa a bizalmat.\n- **Adatvédelmi beállítások:** privát profil, ismeretlenek ne írhassanak, helymegosztás kikapcsolva.\n- **Erős, egyedi jelszó** és kétlépcsős azonosítás; a jelszó nem a barátoknak való.\n- **Játékok:** korhatár-besorolás (PEGI), játékon belüli vásárlás jelszóhoz kötése.\n\nRészletesebben az adatbiztonságról: [[#/lecke/informatika/adatbiztonsag|Adatbiztonság és digitális állampolgárság]].'
        }
      ],
      quiz: [
        { q: 'Mi a legtöbb nagy közösségi platform felhasználási feltételeiben szereplő minimális életkor?', options: ['8 év', '18 év', '13 év', 'Nincs korhatár'], answer: 2, explain: 'A legtöbb nagy platform 13 évet ír elő, főként adatvédelmi okból.' },
        { q: 'Mi a teendő, ha valaki intim képpel zsarolja a gyereket (szextorzió)?', options: ['Egyszer fizetni, de csak ha írásban megígérik, hogy a képeket véglegesen törlik', 'A beszélgetést és a képeket azonnal törölni, hogy senki ne lássa őket', 'Titokban tartani, és a zsarolóval tárgyalni, amíg fel nem adja', 'Nem fizetni, bizonyítékot menteni, az elkövetőt letiltani, bejelentést tenni'], answer: 3, explain: 'A fizetés vagy újabb kép általában csak további zsarolást hoz; a bizonyíték a bejelentéshez kell.' },
        { q: 'Miért nem jó ötlet azonnal elvenni a telefont, ha a gyerek online zaklatásról számol be?', options: ['Mert legközelebb nem fog szólni, attól félve, hogy elveszíti az eszközét', 'Mert a telefon elvétele jogszabály szerint a szülőnek sem megengedett', 'Mert a zaklató így megtudja, hogy a gyerek szólt a szüleinek, és bosszút áll', 'Mert a zaklatás magától megszűnik, ha a gyerek nem reagál rá'], answer: 0, explain: 'A cél, hogy a gyerek bizalommal forduljon a szülőhöz; a büntetésnek érzett reakció ezt rontja.' }
      ]
    },
    /* ------------------------------------------------------------------ 8 */
    {
      id: 'mozgas-taplalkozas',
      title: 'Mozgás és táplálkozás',
      level: 1, minutes: 13,
      summary: 'A WHO mozgásajánlásai korosztályonként, kiegyensúlyozott étkezés, cukor, válogatósság, és miért nem jó a testsúly körüli feszültség.',
      tags: ['mozgás', 'testmozgás', 'WHO', 'sport', 'táplálkozás', 'étkezés', 'cukor', 'üdítő', 'válogatósság', 'reggeli', 'családi étkezés', 'testsúly', 'testkép', 'Okostányér', 'szoptatás', 'mindennapos testnevelés'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A mozgás és az étkezés nemcsak a testnek fontos: a rendszeres mozgás javítja az alvást, a hangulatot és a figyelmet is. Ebben a leckében a **hivatalos ajánlásokat** nézzük meg, és azt, hogyan lehet ezeket **nyomás nélkül**, a családi élet részeként megvalósítani.'
        },
        {
          title: 'Mennyi mozgás kell?',
          text: '**WHO (2019), 5 év alattiak:**\n\n- **Csecsemők:** naponta többször aktív játék, különösen a földön; ha még nem mászik, napi legalább 30 perc hason fekvés ébren, több részletben.\n- **1–4 évesek:** napi legalább **180 perc** változatos mozgás; 3–4 évesen ebből legalább 60 perc közepes vagy nagy intenzitású.\n- A kisgyereket **ne tartsuk 1 óránál tovább** egyhuzamban babakocsiban, etetőszékben.\n\n**WHO (2020), 5–17 évesek:**\n\n- napi **átlagosan legalább 60 perc** közepes vagy nagy intenzitású mozgás (főként aerob);\n- hetente legalább **3 napon** intenzív mozgás és izom-, csonterősítő tevékenység;\n- a szabadidős ülés, különösen a képernyő előtti, legyen **korlátozott**.\n\nMagyarországon az iskolákban **mindennapos testnevelés** van; a fittségi állapotot a **NETFIT** méri.',
          tip: 'Nem kell mindennek „edzésnek” lennie: biciklivel iskolába, focizás a parkban, táncolás a nappaliban, kirándulás. A legjobb mozgás az, amit a gyerek szívesen csinál. Gyerekedzésről: [[#/lecke/edzo/gyerekedzes|Gyerek- és utánpótlás-edzés]].'
        },
        {
          title: 'Kiegyensúlyozott étkezés – egyszerűen',
          text: '- **Csecsemőkor:** a WHO szerint az első 6 hónapban a **kizárólagos szoptatás** ajánlott, utána a szoptatás mellett fokozatosan bevezetett szilárd étel. (Ha a szoptatás nem megy, a tápszer biztonságos alternatíva; ebben a védőnő segít.)\n- **Tányérmodell:** a magyar dietetikusok **Okostányér** ajánlása szerint a tányér nagyjából fele zöldség és gyümölcs, a többi teljes értékű gabona, fehérje (hal, hüvelyes, hús, tojás) és tejtermék; inni elsősorban **vizet**.\n- **Cukor:** a WHO szerint a hozzáadott (szabad) cukor a napi energia **10%-a alatt** maradjon, ideálisan 5% alatt. A legnagyobb forrás gyakran az **üdítő, a gyümölcslé és az édesített tejtermék**.\n- **Közös étkezések:** a rendszeres családi étkezés a kutatásokban kedvezőbb étkezési szokásokkal jár együtt – és a beszélgetésre is jó alkalom.'
        },
        {
          title: 'Válogatósság és a „szülő–gyerek munkamegosztás”',
          text: 'A válogatósság, különösen 2–6 éves kor között, **gyakori és többnyire átmeneti**. Az új ízeket sokszor **8–15 alkalommal** is meg kell kóstolni, mire a gyerek elfogadja.\n\nEllyn **Satter** dietetikus „felelősségmegosztási” modellje szerint: a **szülő** dönti el, **mi**, **mikor** és **hol** kerül az asztalra; a **gyerek** dönti el, **eszik-e** és **mennyit**. A kényszerítés, a „még három falat” vagy a desszerttel való jutalmazás hosszabb távon inkább rontja a viszonyt az ételhez.'
        },
        {
          title: 'Testsúly és testkép',
          text: 'A gyerek testsúlyát a gyermekorvos és a védőnő **növekedési görbén** követi; egy-egy mérés önmagában keveset mond. Otthon érdemes a **szokásokra** (mozgás, alvás, étkezés) figyelni, nem a kilókra:\n\n- ne beszéljünk a gyerek (és a saját) testéről **minősítően**, és ne nevezzük az ételeket „jónak” és „rossznak”;\n- a fogyókúra **gyerekeknél nem otthoni feladat** – ha aggódsz a súly miatt, a gyermekorvossal beszélj.',
          warn: 'Ha a gyerek erősen korlátozza az evést, rejtegeti az ételt, falásrohamai vannak, vagy feltűnően sokat foglalkozik a testsúlyával, kérj szakmai segítséget (gyermekorvos). Az evészavarok korai felismerése sokat számít. A kamaszoknak: [[#/lecke/pszichologia/onertekeles-testkep|Önértékelés, összehasonlítás, testkép]].'
        }
      ],
      quiz: [
        { q: 'A WHO 2020-as ajánlása szerint mennyi közepes vagy nagy intenzitású mozgás ajánlott naponta átlagosan az 5–17 éveseknek?', options: ['10 perc', 'Legalább 60 perc', '3 óra', 'Csak hétvégén 2 óra'], answer: 1, explain: 'Az 5–17 éveseknek napi átlagosan legalább 60 perc közepes vagy nagy intenzitású mozgás ajánlott.' },
        { q: 'A WHO szerint a hozzáadott (szabad) cukor a napi energiabevitel legfeljebb hány százaléka legyen?', options: ['30% alatt', '25% alatt, ideálisan 15% alatt', '10% alatt, ideálisan 5% alatt', 'Nincs ilyen ajánlás'], answer: 2, explain: 'A WHO ajánlása: 10% alatt, ideálisan 5% alatt.' },
        { q: 'Satter felelősségmegosztási modellje szerint miről dönt a gyerek?', options: ['Arról, hogy eszik-e a felkínált ételből, és mennyit', 'Arról, hogy mi legyen a vacsora a hét minden napján', 'Arról, hogy mikor és hol legyen az étkezés', 'Semmiről, mindent a szülő dönt el'], answer: 0, explain: 'A szülő dönti el, mi, mikor és hol; a gyerek, hogy eszik-e és mennyit.' }
      ]
    },
    /* ------------------------------------------------------------------ 9 */
    {
      id: 'ovoda-iskola',
      title: 'Óvoda–iskola átmenet és iskolaválasztás',
      level: 2, minutes: 15,
      summary: 'Óvodakötelezettség, iskolakezdés és halasztás, beiratkozás, iskolatípusok, 6 és 8 osztályos gimnázium, középiskolai felvételi – a magyar rendszer.',
      tags: ['óvoda', 'óvodakötelezettség', 'iskolaérettség', 'iskolakezdés', 'tankötelezettség', 'halasztás', 'Oktatási Hivatal', 'beiratkozás', 'körzetes iskola', 'iskolaválasztás', 'gimnázium', 'technikum', 'szakképző iskola', 'központi írásbeli', 'felvételi', 'KIFIR'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A magyar oktatási rendszer szabályai elsőre bonyolultak. Ez a lecke a **legfontosabb lépéseket** foglalja össze az óvodától a középiskoláig. A határidők évente változhatnak: mindig ellenőrizd az **Oktatási Hivatal** (oktatas.hu) és a **tankerület** aktuális közleményeit.',
          warn: 'A lecke 2026 novemberi állapotot tükröz. Jogszabályok és határidők változhatnak – hivatalos ügyben mindig az aktuális közlemény az irányadó.'
        },
        {
          title: 'Óvoda és iskolakezdés',
          text: '- **Óvodakötelezettség:** a gyerek **3 éves korától** legalább **napi 4 órában** óvodai nevelésben vesz részt (felmentést a jogszabály szerinti esetekben lehet kérni).\n- **Tankötelezettség:** a gyerek abban az évben válik tankötelessé, amelynek **augusztus 31-ig betölti a 6. életévét** – ősszel ekkor kezdi az iskolát.\n- **Halasztás („plusz egy év óvoda”):** a szülő kérheti az **Oktatási Hivataltól**, jellemzően **január közepéig** (a pontos határidőt évente közlik). A hivatal szükség esetén a pedagógiai szakszolgálat szakvéleményét is kéri. A halasztás egy alkalommal, egy évre adható.\n- **Korábbi kezdés:** 6 éves kor előtt is lehet, ugyancsak az Oktatási Hivatal engedélyével.\n- **Beiratkozás:** az első évfolyamra **április második felében** kell beíratni (2026-ban április 23–24-én); a pontos időpontot a tankerület hirdeti ki.'
        },
        {
          title: 'Iskolaérettség – mi számít?',
          text: 'Az iskolaérettség nem csak „betűtudás”. Az óvodapedagógusok és a szakemberek több területet néznek: **testi** (pl. finommozgás, kitartás), **értelmi** (figyelem, feladattudat, beszédértés), **érzelmi-szociális** (szabálykövetés, a kudarc elviselése, önálló öltözködés, mosdóhasználat) érettséget.\n\nA korábbi olvasás- vagy írástanítás otthon **nem** teszi iskolaérettebbé a gyereket; sokkal többet ér a **mese, a beszélgetés, a mozgás és a szabályjátékok** (pl. társasjáték, amiben várni kell a sorra).',
          tip: 'Az óvónő véleménye sokat segít a döntésben – kérdezd meg, mit lát a csoportban. Ha bizonytalan vagy, a pedagógiai szakszolgálathoz is fordulhatsz.'
        },
        {
          title: 'Általános iskola választása',
          text: '- **Körzetes iskola:** minden gyereknek van **kötelező felvételt biztosító** általános iskolája (a lakcím alapján); ide biztosan felveszik.\n- **Szabad iskolaválasztás:** a szülő más iskolát is választhat (állami, egyházi, alapítványi), ha ott van hely; a felvételről az igazgató dönt.\n- **Mit érdemes megnézni?** a nyílt napot, az alsós tanítók stílusát, az iskola légkörét, a délutáni ellátást (napközi), a távolságot – egy kisgyereknek a hosszú napi utazás is fárasztó.\n- A **„jó iskola”** ritkán egyetlen rangsorszám kérdése: a gyerek jólléte, a barátok és a tanítóval való kapcsolat sokat számít.'
        },
        {
          title: 'Középiskolai felvételi',
          text: '- **Iskolatípusok:** **gimnázium** (érettségi, főként továbbtanulásra készít), **technikum** (5 év: érettségi és szakma), **szakképző iskola** (3 év: szakma, utána érettségi is szerezhető).\n- **Hat és nyolc osztályos gimnázium:** a 6. ill. a 4. osztály után lehet jelentkezni.\n- **Központi írásbeli** (magyar és matematika): **januárban**. A 2027-es felvételinél a jelentkezési határidő **2026. december 1.**, az írásbeli **2027. január 23.** volt. Ezután jön az iskolák szóbelije (ahol van), majd a **jelentkezési lap** és a rangsorolás.\n- **Választási szempontok:** a gyerek érdeklődése, erősségei, a továbbtanulási tervei; nyílt napok; a diákok véleménye. Fontos, hogy a döntésben **a gyerek is részt vegyen**.\n\nA felvételire való gyakorláshoz az app **Tesztközpontja** és a **Feladatmegoldó** is segít.'
        }
      ],
      quiz: [
        { q: 'A magyar szabályok szerint melyik évben válik tankötelessé a gyerek?', options: ['Amelyikben bármikor betölti a 7. életévét', 'Amelynek augusztus 31-ig betölti a 6. életévét', 'Amelynek december 31-éig betölti a 6. életévét', 'Amikor a szülő úgy dönt'], answer: 1, explain: 'Tanköteles az a gyerek, aki az adott év augusztus 31-ig betölti a 6. életévét.' },
        { q: 'Kitől kell kérni az iskolakezdés halasztását („plusz egy év óvoda”)?', options: ['Az óvodavezetőtől', 'A gyermek háziorvosától', 'A területileg illetékes kormányhivataltól', 'Az Oktatási Hivataltól'], answer: 3, explain: 'A halasztásról az Oktatási Hivatal dönt, szükség esetén a pedagógiai szakszolgálat szakvéleménye alapján.' },
        { q: 'Hány évfolyamos a technikum Magyarországon, és mit ad?', options: ['5 évfolyamos, érettségit és szakmát ad', '3 évfolyamos, csak szakmát ad', '4 évfolyamos, érettségit és szakmát ad', '5 évfolyamos, csak szakmai érettségit ad'], answer: 0, explain: 'A technikum 5 éves, és érettségit, valamint szakmát is ad; a szakképző iskola 3 éves.' }
      ]
    },
    /* ------------------------------------------------------------------ 10 */
    {
      id: 'segitseg',
      title: 'Hova forduljunk segítségért?',
      level: 1, minutes: 11,
      summary: 'Védőnő, gyermekorvos, pedagógiai szakszolgálat, iskolapszichológus, család- és gyermekjóléti szolgálat, segélyvonalak – ki miben segít.',
      tags: ['segítség', 'védőnő', 'gyermekorvos', 'házi gyermekorvos', 'orvosi ügyelet', '1830', 'pedagógiai szakszolgálat', 'nevelési tanácsadás', 'logopédia', 'korai fejlesztés', 'iskolapszichológus', 'családsegítő', 'gyermekjóléti szolgálat', 'Kék Vonal', '116-111', '116-000', '112', 'Internet Hotline'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A segítségkérés **nem gyengeség**, és nem azt jelenti, hogy „rossz szülő” vagy. A legtöbb szolgáltatás **ingyenes**, és éppen arra van, hogy a kisebb gondokat is meg lehessen beszélni, mielőtt nagyobbak lennének. Ez a lecke térkép: **ki miben segít**.'
        },
        {
          title: 'Egészség: védőnő, gyermekorvos, ügyelet',
          text: '- **Területi védőnő:** a várandósságtól a gyerek **6 éves koráig** kíséri a családot: családlátogatás, tanácsadás, szűrővizsgálatok, a fejlődés követése, oltások szervezése. Bátran kérdezhetsz tőle szoptatásról, alvásról, hozzátáplálásról, fejlődésről, és a szülői kimerültségről is.\n- **Iskolavédőnő:** az iskolában szűrővizsgálatokat végez, és a diákok is felkereshetik.\n- **Házi gyermekorvos:** betegség, fejlődési aggodalom, beutalás szakorvoshoz (pl. gyermekpszichiátria, fejlődésneurológia).\n- **Orvosi ügyelet: 1830** – rendelési időn kívül, nem életveszélyes esetben. A diszpécser megmondja, hova menjetek.\n- **Életveszély: 112.**'
        },
        {
          title: 'Nevelés, tanulás, fejlődés: pedagógiai szakszolgálat',
          text: 'A **pedagógiai szakszolgálat** (járásonként, tankerületenként elérhető) **ingyenes**. Fő feladatai:\n\n- **korai fejlesztés** (0–5 év, ha a fejlődésben eltérés van);\n- **nevelési tanácsadás** (pl. viselkedési, beilleszkedési nehézségek, szülői tanácsadás);\n- **logopédia** (beszéd- és nyelvi fejlődés);\n- **iskolapszichológiai, óvodapszichológiai** ellátás;\n- **szakértői bizottsági** vizsgálat (pl. tanulási zavar, sajátos nevelési igény megállapítása, iskolaérettség);\n- **tehetséggondozás**, gyógytestnevelés, konduktív pedagógia.\n\nÁltalában a szülő maga is kérhet időpontot; az óvoda, iskola is javasolhat vizsgálatot.'
        },
        {
          title: 'Család, krízis: gyermekjóléti szolgálat és segélyvonalak',
          text: '- **Család- és Gyermekjóléti Szolgálat** (településenként): anyagi, lakhatási, családi nehézségek, válás, kapcsolati gondok – tanácsadás, ügyintézés, támogatás. Az igénybevétel önkéntes.\n- **Kék Vonal – 116-111:** gyerekeknek és 24 év alatti fiataloknak, **ingyenes, névtelen**, éjjel-nappal hívható. Mondd el a gyereknek, hogy ez a szám létezik!\n- **116-000:** az európai eltűnt gyermekek forródrót, Magyarországon a Kék Vonal működteti; gyerekért aggódó felnőttek is kérhetnek itt tanácsot.\n- **Lelki Elsősegély Telefonszolgálat – 116-123:** felnőtteknek, ingyenes, éjjel-nappal – a szülőnek is, ha neki nehéz.\n- **NMHH Internet Hotline:** jogellenes vagy kiskorúakra káros online tartalom (pl. zaklatás, intim kép) bejelentése, eltávolíttatása.\n- **Rendőrség / 112:** bűncselekmény, közvetlen veszély.',
          tip: 'A gyereknek szóló összefoglaló (pszichológus, pszichiáter, terapeuta különbsége, hogyan segíts egy barátnak): [[#/lecke/pszichologia/segitsegkeres|Mikor és hol kérj segítséget?]]'
        },
        {
          title: 'Hogyan készülj fel egy beszélgetésre?',
          text: '- **Írd le előre**, mit tapasztalsz: mióta, milyen gyakran, milyen helyzetekben. Konkrét példák többet érnek az általános benyomásnál.\n- **Vidd magaddal** a korábbi papírokat (egészségügyi kiskönyv, óvodai vélemény, bizonyítvány).\n- **Kérdezz**, ha valamit nem értesz, és kérd írásban a javaslatot.\n- Ha egy szakember véleményével nem értesz egyet, **második vélemény** is kérhető.\n- A **gyerek** a korának megfelelően tudja, miért mentek – a titkolózás vagy a „büntetésként” beállított vizsgálat szorongást kelt.\n\nA szülő jólléte is számít: a kimerült, magára maradt szülőnek is jár segítség – ez a gyereknek is a legjobb.'
        }
      ],
      quiz: [
        { q: 'Melyik számon hívhatják ingyen, névtelenül, éjjel-nappal a gyerekek és fiatalok a Kék Vonalat?', options: ['104', '107', '1830', '116-111'], answer: 3, explain: 'A Kék Vonal gyerekeknek és fiataloknak szóló száma a 116-111.' },
        { q: 'Kihez fordulhat a szülő elsősorban egy 4 éves gyerek beszédfejlődése miatti aggodalommal az óvodán és a gyermekorvoson kívül?', options: ['A pedagógiai szakszolgálathoz (logopédia)', 'A gyermekjóléti szolgálat családgondozójához', 'Az Internet Hotline-hoz', 'A Lelki Elsősegély Telefonszolgálathoz (116-123)'], answer: 0, explain: 'A pedagógiai szakszolgálat ingyenes logopédiai ellátást és vizsgálatot is nyújt.' },
        { q: 'Melyik számot kell hívni rendelési időn kívül, NEM életveszélyes gyermekbetegség esetén?', options: ['112', '1830', '116-123', '116-111'], answer: 1, explain: 'Az 1830 az egységes orvosi ügyeleti szám; életveszélyben a 112-t kell hívni.' }
      ]
    }
  ]
});
