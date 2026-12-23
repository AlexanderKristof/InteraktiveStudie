/* Irodalmi kalauz: Kosztolányi Dezső – Édes Anna (saját összefoglaló) */
(window.STUDIE.irodalom = window.STUDIE.irodalom || []).push({
  id: 'edes-anna', sorrend: 110, cim: 'Édes Anna', rovidCim: 'Édes Anna',
  ev: '1926', evSzam: 1926, mufaj: 'regény (lélektani)',
  evfolyam: '11. évfolyam · kötelező', szakasz: '912', ikon: '🔪', szin: '#553c9a', vedett: false,
  rovid: 'Egy csendes, szorgalmas, mintacselédnek tartott falusi lány egy éjszaka megöli gazdáit. Miért? A regény erre keres választ – és nem ad egyszerű feleletet.',
  tagolasMegj: 'A regény fejezeteit öt szakaszba csoportosítottuk.',
  tartalom: [
    { c: '1. szakasz', cim: 'Egy korszak vége', t: 'Budapest, 1919 nyara. A Tanácsköztársaság bukik, vezetője elmenekül. Vizy Kornél, a miniszteri tanácsos, aki a forradalom idején meghúzta magát, újra felemelkedik. Felesége, Vizyné Angéla rossz idegállapotban van: régen elvesztették kislányukat, és a cselédekkel sem elégedett soha.' },
    { c: '2. szakasz', cim: 'Az új cseléd', t: 'A házmester, Ficsor, aki Vizyék kegyét keresi, ajánl egy új cselédet: rokonát, a falusi Édes Annát. Hosszas huzavona után Anna megérkezik. Csendes, szorgalmas, alázatos; mindent elvégez, és Vizyné büszkén mutogatja a mintacselédet.' },
    { c: '3. szakasz', cim: 'Jancsi', t: 'Vizyné unokaöccse, a léha Patikárius Jancsi a háznál élősködik. Elcsábítja Annát, majd könnyedén magára hagyja. Anna terhes lesz, és a gyermeket el kell vetetni. Vizyné ezalatt mindent ellenőriz, Anna minden lépését szabályozza, és meghiúsítja, hogy Anna férjhez menjen egy tisztességes kérőhöz.' },
    { c: '4. szakasz', cim: 'Az éjszaka', t: 'Vizyék estélyt adnak. Anna egész éjjel kiszolgál, majd a vendégek távozása után a hálószobában késsel megöli Vizynét és Vizyt.' },
    { c: '5. szakasz', cim: 'A tárgyalás és utóhang', t: 'A bíróságon senki sem érti, miért tette. Anna maga sem tud magyarázatot adni. Egyedül a szomszéd orvos, Moviszter doktor áll ki mellette: szerinte Annát nem kezelték emberként, csak gépként. Anna börtönbüntetést kap. Az utolsó fejezetben a szomszédok beszélgetnek az esetről, és maga Kosztolányi is feltűnik egy pillanatra.' }
  ],
  szereplok: [
    { id: 'anna', n: 'Édes Anna', rn: 'Anna', e: '🧺', fo: true, cs: 0, r: 'falusi cselédlány', le: 'Csendes, szorgalmas, szinte szótlan lány, akinek belső világát senki sem kérdezi.', sp: 'Egy éjszaka megöli gazdáit; tettét maga sem tudja megmagyarázni.' },
    { id: 'vizyne', n: 'Vizyné (Angéla)', rn: 'Vizyné', e: '🗝️', fo: true, cs: 1, r: 'a ház úrnője', le: 'Ideges, gyanakvó, uralkodni vágyó asszony, aki gyermeke elvesztése óta nem talál nyugalmat.' },
    { id: 'vizy', n: 'Vizy Kornél', rn: 'Vizy Kornél', e: '🎩', cs: 1, r: 'miniszteri tanácsos', le: 'Köpönyegforgató hivatalnok, aki a rendszerváltásokat mindig túléli.' },
    { id: 'piroska', n: 'Piroska', e: '🕯️', cs: 1, r: 'Vizyék elhunyt kislánya', le: 'Kisgyerekként halt meg; emléke beárnyékolja a házat.' },
    { id: 'jancsi', n: 'Patikárius Jancsi', rn: 'Jancsi', e: '🎭', cs: 1, r: 'Vizyné unokaöccse', le: 'Léha, felelőtlen fiatalember, aki csak a szórakozást keresi.' },
    { id: 'ficsor', n: 'Ficsor', e: '🧹', cs: 2, r: 'a ház házmestere', le: 'Törtető, alakoskodó ember, aki a forradalomban vörös volt, utána a Vizyék kegyét keresi.' },
    { id: 'moviszter', n: 'Moviszter Miklós doktor', rn: 'Moviszter', e: '🩺', cs: 3, r: 'orvos, a szomszéd', le: 'Beteges, jóságos, keresztényi lelkületű orvos – az emberség hangja a regényben.' },
    { id: 'katica', n: 'Katica', e: '🧾', cs: 2, r: 'az előző cseléd', le: 'Vizyné elbocsátja; jelzi, milyen nehéz megfelelni az úrnőnek.' }
  ],
  kapcsolatok: [
    ['anna', 'vizyne', 'egyeb', 'Cseléd és úrnő; Vizyné tárgyként, gépként kezeli Annát.', 'úrnője'],
    ['vizyne', 'vizy', 'szerelem', 'Házastársak, hidegen egymás mellett.', 'házastárs'],
    ['vizyne', 'piroska', 'rokon', 'Elhunyt kislányuk.', 'kislánya'],
    ['vizy', 'piroska', 'rokon', 'Elhunyt kislányuk.', 'kislánya'],
    ['vizyne', 'jancsi', 'rokon', 'Unokaöccse.', 'unokaöccse'],
    ['jancsi', 'anna', 'egyeb', 'Elcsábítja, majd magára hagyja.', 'elcsábítja'],
    ['ficsor', 'anna', 'rokon', 'Rokona, ő szerzi neki a helyet.', 'rokona'],
    ['ficsor', 'vizy', 'egyeb', 'A ház házmestere, aki behízelgi magát.', 'házmester'],
    ['moviszter', 'anna', 'barat', 'A tárgyaláson egyedül ő áll ki mellette.', 'kiáll mellette'],
    ['moviszter', 'vizy', 'egyeb', 'Szomszédok és ismerősök.', 'szomszéd'],
    ['vizyne', 'katica', 'ellenseg', 'Elbocsátja.', 'elbocsátja'],
    ['anna', 'vizy', 'ellenseg', 'Az éjszakai tett áldozata.', 'áldozata']
  ],
  idovonal: [
    { t: 'A Tanácsköztársaság bukása', l: '1919 nyara', le: 'Vizy Kornél ismét felemelkedik.', k: 0 },
    { t: 'Ficsor ajánlata', le: 'A házmester rokonát, Annát ajánlja cselédnek.', k: 1 },
    { t: 'Anna megérkezik', le: 'A mintacseléd mindent elvégez, szinte némán.', k: 1 },
    { t: 'Jancsi', le: 'Az unokaöcs elcsábítja, majd elhagyja Annát.', k: 2 },
    { t: 'A meghiúsított házasság', le: 'Vizyné nem engedi, hogy Anna férjhez menjen.', k: 2 },
    { t: 'Az estély', le: 'Anna egész éjjel kiszolgál.', k: 3 },
    { t: 'A gyilkosság', le: 'Anna megöli Vizynét és Vizyt.', k: 3 },
    { t: 'A tárgyalás', le: 'Moviszter doktor egyedül áll ki Anna emberségéért.', k: 4 },
    { t: 'Utóhang', le: 'A szomszédok beszélgetése; feltűnik maga az író is.', k: 4 }
  ],
  helyszinek: [
    { n: 'Vizyék lakása', le: 'Budai polgári lakás a Krisztinavárosban: a zárt, rideg háztartás, amelyben Anna él.' },
    { n: 'A konyha és a cselédszoba', le: 'Anna szűk világa, ahová senki sem néz be igazán.' },
    { n: 'A bíróság', le: 'Itt kérdezik meg először, ki is Anna – de már késő.' }
  ],
  temak: [
    { n: 'Úr és cseléd', le: 'A társadalmi különbség embertelensége: Annát nem tekintik egyenrangú embernek.' },
    { n: 'A megismerhetetlen lélek', le: 'A tett okai rejtve maradnak – Anna sem tudja megfogalmazni.' },
    { n: 'Elidegenedés', le: 'Mindenki magányos a regényben: a házaspár, a cseléd, a szomszédok.' },
    { n: 'Politika és erkölcs', le: 'A rendszerváltások köpönyegforgatói a háttérben.' }
  ],
  motivumok: [
    { n: 'A kés', le: 'A konyhai eszköz, amely egyszerre a munka és a tett eszköze.' },
    { n: 'A név', le: 'Édes Anna neve maga is ironikus: édes, kedves – amilyennek látni akarják.' },
    { n: 'A gép', le: 'Anna tökéletesen működik, mint egy gép – éppen ez az embertelen.' }
  ],
  ertelmezes: {
    iskolai: [
      'Miért öli meg Anna a gazdáit? Gyűjts több lehetséges okot!',
      'Kinek a felelőssége, ami történt?',
      'Mit képvisel Moviszter doktor a regényben?',
      'Hogyan bánnak Annával a regény szereplői? Ki látja őt emberként?'
    ],
    hatter: 'A regény 1926-ban jelent meg, előbb folytatásokban a **Nyugatban**. Kosztolányi a Tanácsköztársaság bukása utáni Budapestet ábrázolja, és ezzel a korszak politikai köpönyegforgatására is reflektál. A cselédkérdés korabeli társadalmi probléma volt. A regény a lélektani irányzatok (pl. a pszichoanalízis) iránti érdeklődés idején született.',
    poetika: 'Műfaja **lélektani regény**: a tett indítékai nem egy okra vezethetők vissza, hanem rejtett lelki folyamatokra. Az elbeszélő többnyire tárgyilagos, de váltogatja a nézőpontokat; Anna belső világa szándékosan homályban marad. A keretet a politikai nyitány és a szomszédok beszélgetésének epilógusa adja, amelyben az író is megjelenik – ez az önreflexió a modern próza jellegzetes eszköze.',
    recepcio: 'A regényből 1958-ban film készült Fábri Zoltán rendezésében. Kosztolányi 1936-ban halt meg, így művei 2007 óta közkincsnek számítanak.'
  },
  szerzo: { n: 'Kosztolányi Dezső', el: '1885–1936',
    le: 'Szabadkán született. Költő, író, újságíró és műfordító, a Nyugat első nemzedékének kiemelkedő alakja (A szegény kisgyermek panaszai, Pacsirta, Esti Kornél, Hajnali részegség).',
    uni: 'Prózája a lélektani realizmus és a nyelvi játékosság csúcsa; a magyar nyelv szépségének és a nyelvművelésnek is elkötelezett híve volt.' },
  tudtad: [
    'A regény utolsó fejezetében Kosztolányi önmagát is szerepelteti: a szomszédok róla beszélnek.',
    'Moviszter doktor alakjában sokan az író saját világnézetét látják.',
    'A regény a Nyugatban jelent meg először, folytatásokban.',
    'Kosztolányi 1936-ban halt meg, ezért művei 2007 óta közkincsek.'
  ],
  kviz: [
    { q: 'Milyen történelmi esemény idején kezdődik a regény?', options: ['A Tanácsköztársaság bukásakor, 1919-ben', 'Az első világháború kitörésekor, 1914-ben', 'Az 1848-as forradalom idején', 'A második világháború végén'], answer: 0, explain: 'A nyitány a Tanácsköztársaság bukását ábrázolja.' },
    { q: 'Ki ajánlja Annát cselédnek Vizyékhez?', options: ['Ficsor, a házmester', 'Moviszter doktor', 'Patikárius Jancsi', 'Drumáné, a szomszéd'], answer: 0, explain: 'Ficsor Anna rokona.' },
    { q: 'Mi Vizy Kornél foglalkozása?', options: ['Miniszteri tanácsos', 'Orvos', 'Egyetemi magántanár', 'Gyáros'], answer: 0, explain: 'Köpönyegforgató hivatalnok.' },
    { q: 'Ki csábítja el Annát?', options: ['Patikárius Jancsi', 'Ficsor, a házmester', 'Vizy Kornél', 'Moviszter doktor'], answer: 0, explain: 'Vizyné léha unokaöccse.' },
    { q: 'Ki áll ki egyedül Anna mellett a tárgyaláson?', options: ['Moviszter doktor', 'Ficsor', 'Patikárius Jancsi', 'A plébános'], answer: 0, explain: 'Szerinte Annát nem kezelték emberként.' },
    { q: 'Mikor követi el Anna a gyilkosságot?', options: ['Egy estély éjszakáján', 'Vasárnap délelőtt, mise idején', 'Karácsony estéjén, ajándékozás közben', 'Rögtön a megérkezése napján'], answer: 0, explain: 'Egész éjjel kiszolgált, aztán a hálószobában tette.' },
    { q: 'Ki volt Piroska?', options: ['Vizyék korán elhunyt kislánya', 'Vizyék előző, elbocsátott cselédje', 'Anna falun maradt húga', 'Ficsor házmester felesége'], answer: 0, explain: 'Emléke beárnyékolja Vizyné életét.' },
    { q: 'Ki tűnik fel a regény utolsó fejezetében, a szomszédok beszélgetésében?', options: ['Kosztolányi Dezső', 'Esti Kornél', 'Babits Mihály', 'Tersánszky Józsi Jenő'], answer: 0, explain: 'Az író önreflexív gesztusa.' },
    { q: 'Melyik folyóiratban jelent meg először a regény?', options: ['A Nyugatban', 'A Kortársban', 'A Pesti Hírlapban', 'A Holnapban'], answer: 0, explain: '1926-ban, folytatásokban.' },
    { q: 'Melyik városban született Kosztolányi Dezső?', options: ['Szabadkán', 'Budapesten', 'Debrecenben', 'Kecskeméten'], answer: 0, explain: 'A mai Szerbia területén, 1885-ben.' }
  ],
  lk: ['tortenelem/huszadik-szazad', 'magyar/irodalom-alapok'],
  iv: 'A Tanácsköztársaság'
});
