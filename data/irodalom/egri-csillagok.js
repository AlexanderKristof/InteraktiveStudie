/* Irodalmi kalauz: Gárdonyi Géza – Egri csillagok (saját összefoglaló) */
(window.STUDIE.irodalom = window.STUDIE.irodalom || []).push({
  id: 'egri-csillagok', sorrend: 30, cim: 'Egri csillagok', rovidCim: 'Egri csillagok',
  ev: '1899 (folytatásokban), könyvként 1901', evSzam: 1899, mufaj: 'történelmi regény',
  evfolyam: '5–6. évfolyam · kötelező', szakasz: '56', ikon: '🏰', szin: '#9b2c2c', vedett: false,
  rovid: 'Bornemissza Gergely és Cecey Éva története a gyerekkortól az 1552-es egri ostromig, ahol maroknyi védő állja a hatalmas török sereg rohamait.',
  tagolasMegj: 'A regény öt részből áll; a részcímek Gárdonyi címei.',
  tartalom: [
    { c: 'I. rész', cim: 'Hol termett a vitéz?', t: 'Két gyerek, az árva Bornemissza Gergely és a kis Cecey Éva a patakparton játszik, amikor egy török csapat, Jumurdzsák portyázói elfogják őket. Gergely bátorsága és Dobó István közbelépése menti meg őket. Gergely közben megszerzi Jumurdzsák talizmánját, egy gyűrűt – a török ettől fogva üldözi.\n\nGergelyt Török Bálint, a hatalmas főúr veszi a házába, ahol fiával, Török Jancsival együtt nevelkedik.' },
    { c: 'II. rész', cim: 'Oda van a nagy ország', t: '1541: a török szultán, Szulejmán csellel elfoglalja Budát, Török Bálintot pedig foglyul ejti. A felnőtt Gergely és Éva szerelme ezalatt beteljesül, és összeházasodnak.' },
    { c: 'III. rész', cim: 'Rab oroszlán', t: 'Gergely és társai álruhában Konstantinápolyba utaznak, hogy kiszabadítsák a Héttoronyban raboskodó Török Bálintot. A vállalkozás veszélyes, és a „rab oroszlánt” nem sikerül hazahozniuk; Gergelyék nagy nehezen menekülnek meg.' },
    { c: 'IV. rész', cim: 'Eger veszedelme', t: '1552: Jumurdzsák elrabolja Gergely és Éva kisfiát, Jancsikát, hogy visszaszerezze a talizmánt. A török sereg Eger alá vonul. Éva férfiruhában indul Egerbe, hogy figyelmeztesse férjét és fiát keresse.\n\nDobó István kapitány és alig kétezer védő készül az ostromra; Gergely leleményes fegyvereket szerkeszt.' },
    { c: 'V. rész', cim: 'Holdfogyatkozás', t: 'Hetekig tartó ostrom, ágyúzás, aknaharc és rohamok. A falakon a nők is harcolnak. Egy tiszt árulást szervez, de lelepleződik. Az utolsó, legnagyobb roham is megtörik, és a török sereg elvonul. Jumurdzsák életét veszti, a család újra együtt lehet.' }
  ],
  szereplok: [
    { id: 'gergely', n: 'Bornemissza Gergely', rn: 'Gergely', e: '🛡️', fo: true, cs: 0, r: 'főhős, az egri hadnagy', le: 'Árva gyerekként okos és bátor, felnőve tudós és katona egyszerre. Leleményes fegyvereivel Eger védelmének egyik hőse.' },
    { id: 'eva', n: 'Cecey Éva (Vicuska)', rn: 'Éva', e: '🌸', fo: true, cs: 0, r: 'Gergely szerelme, később felesége', le: 'Bátor, eszes lány, aki a veszélytől sem riad vissza.', sp: 'Férfiruhában jut be az ostromlott Egerbe, és a védők közt harcol.' },
    { id: 'cecey', n: 'Cecey Péter', rn: 'Cecey', e: '👴', cs: 0, r: 'Éva apja', le: 'Öreg nemes, aki a törököktől elszenvedett sérelmeit nem tudja feledni.' },
    { id: 'jancsika', n: 'Bornemissza Jancsika', rn: 'Jancsika', e: '👦', cs: 0, r: 'Gergely és Éva kisfia', le: 'Kisgyerek, akit Jumurdzsák elrabol a talizmán miatt.' },
    { id: 'dobo', n: 'Dobó István', rn: 'Dobó', e: '🏰', cs: 1, r: 'Eger várkapitánya', le: 'Higgadt, határozott vezető; ő menti meg a gyerekeket az első részben, később Eger védelmét irányítja.' },
    { id: 'mekcsey', n: 'Mekcsey István', rn: 'Mekcsey', e: '⚔️', cs: 1, r: 'Dobó kapitánytársa', le: 'Bátor katona, Gergely barátja és bajtársa.' },
    { id: 'gabor', n: 'Gábor pap', e: '📜', cs: 1, r: 'Gergely nevelője', le: 'Tudós pap, aki a gyerek Gergelyt neveli és tanítja.' },
    { id: 'torokbalint', n: 'Török Bálint', e: '🦁', cs: 1, r: 'főúr, Gergely pártfogója', le: 'Hatalmas, büszke magyar főúr – a „rab oroszlán”.', sp: 'A törökök csellel elfogják, és Konstantinápolyban hal meg fogságban.' },
    { id: 'torokjancsi', n: 'Török Jancsi', e: '🤝', cs: 1, r: 'Török Bálint fia', le: 'Gergely gyerekkori barátja.' },
    { id: 'jumurdzsak', n: 'Jumurdzsák', e: '🌙', cs: 3, r: 'török vitéz, a fő ellenfél', le: 'Félszemű, kegyetlen török harcos, aki egész életén át keresi elveszett talizmánját.', sp: 'Az egri ostrom alatt életét veszti.' },
    { id: 'hegedus', n: 'Hegedűs hadnagy', rn: 'Hegedűs', e: '🐍', cs: 3, r: 'áruló tiszt', le: 'Az ostrom alatt titokban a vár feladását szervezi.', sp: 'Árulása lelepleződik, és kivégzik.' },
    { id: 'szulejman', n: 'Szulejmán szultán', rn: 'Szulejmán', e: '👑', cs: 3, r: 'az Oszmán Birodalom uralkodója', le: 'Csellel szerzi meg Budát 1541-ben.' },
    { id: 'toroksereg', n: 'az ostromló török sereg', rn: 'török sereg', e: '🏹', cs: 3, r: 'Ahmed és Ali pasa hada', le: 'A védők sokszorosát kitevő sereg, amely 1552 őszén Eger alá vonul.' }
  ],
  kapcsolatok: [
    ['gergely', 'eva', 'szerelem', 'Gyerekkori barátság, majd szerelem és házasság.', 'házastárs'],
    ['gergely', 'jancsika', 'rokon', 'Apja.', 'apja'],
    ['eva', 'jancsika', 'rokon', 'Anyja.', 'anyja'],
    ['eva', 'cecey', 'rokon', 'Apja.', 'apja'],
    ['gergely', 'gabor', 'egyeb', 'A pap neveli és tanítja a gyermek Gergelyt.', 'nevelője'],
    ['gergely', 'dobo', 'barat', 'Dobó gyerekként megmenti; később Gergely Dobó tisztjeként védi Egert.', 'parancsnoka'],
    ['gergely', 'mekcsey', 'barat', 'Barátok és bajtársak.', 'bajtárs'],
    ['dobo', 'mekcsey', 'barat', 'Együtt irányítják Eger védelmét.', 'kapitánytárs'],
    ['gergely', 'torokbalint', 'egyeb', 'Török Bálint udvarában nevelkedik.', 'pártfogója'],
    ['torokbalint', 'torokjancsi', 'rokon', 'Apja.', 'apja'],
    ['gergely', 'torokjancsi', 'barat', 'Együtt nevelkednek.', 'barátja'],
    ['szulejman', 'torokbalint', 'ellenseg', 'Csellel foglyul ejti.', 'foglyul ejti'],
    ['gergely', 'jumurdzsak', 'ellenseg', 'Gergely gyerekként elveszi a talizmánját; a török egész életében üldözi érte.', 'ősellenség'],
    ['jumurdzsak', 'jancsika', 'ellenseg', 'Elrabolja a kisfiút a talizmánért.', 'elrabolja'],
    ['dobo', 'hegedus', 'ellenseg', 'Az áruló tisztet Dobó ítéli el.', 'áruló'],
    ['dobo', 'toroksereg', 'ellenseg', 'Eger ostroma 1552-ben.', 'ostrom'],
    ['jumurdzsak', 'toroksereg', 'egyeb', 'Az ostromló sereg harcosa.', 'harcosa']
  ],
  idovonal: [
    { t: 'Elrabolt gyerekek', l: 'I. rész', le: 'Jumurdzsák portyázói elfogják Gergelyt és Évát; Dobó kiszabadítja őket.', k: 0 },
    { t: 'A talizmán', l: 'I. rész', le: 'Gergely megszerzi Jumurdzsák gyűrűjét – ezzel kezdődik egy életre szóló ellenségeskedés.', k: 0 },
    { t: 'Török Bálint házában', l: 'I. rész', le: 'Gergely a főúr udvarában nevelkedik.', k: 0 },
    { t: 'Buda eleste', l: 'II. rész · 1541', le: 'Szulejmán csellel elfoglalja Budát, Török Bálint fogságba esik.', k: 1 },
    { t: 'Házasság', l: 'II. rész', le: 'Gergely és Éva összeházasodik.', k: 1 },
    { t: 'Konstantinápolyban', l: 'III. rész', le: 'Álruhás mentőakció Török Bálintért – sikertelenül.', k: 2 },
    { t: 'Jancsikát elrabolják', l: 'IV. rész · 1552', le: 'Jumurdzsák elrabolja a kisfiút.', k: 3 },
    { t: 'Éva útja Egerbe', l: 'IV. rész', le: 'Férfiruhában indul az ostromlott várba.', k: 3 },
    { t: 'Az ostrom', l: 'V. rész', le: 'Ágyúzás, aknaharc, rohamok; a nők is harcolnak.', k: 4 },
    { t: 'Az árulás', l: 'V. rész', le: 'Hegedűs hadnagy titkos tervét leleplezik.', k: 4 },
    { t: 'Az utolsó roham', l: 'V. rész · 1552 ősze', le: 'A legnagyobb roham is megtörik; a török sereg elvonul.', k: 4 }
  ],
  helyszinek: [
    { n: 'A Cecey-birtok és a patakpart', le: 'A gyerekkor világa, ahol a történet indul.' },
    { n: 'Buda', le: 'Az ország fővárosa, amelyet 1541-ben csellel foglal el a török.' },
    { n: 'Konstantinápoly, Héttorony', le: 'Az Oszmán Birodalom fővárosa és hírhedt börtöne.' },
    { n: 'Eger vára', le: 'A regény csúcspontja: a vár, amelyet a túlerővel szemben is megvédenek.' }
  ],
  temak: [
    { n: 'Hazaszeretet és hősiesség', le: 'A kis létszámú védősereg kitartása a túlerővel szemben.' },
    { n: 'Szerelem és család', le: 'Gergely és Éva kapcsolata a gyerekkortól a közös küzdelemig.' },
    { n: 'Ész és leleményesség', le: 'Gergely tudása, találmányai legalább annyit érnek, mint a kard.' },
    { n: 'Hűség és árulás', le: 'A védők összetartása és az áruló bukása.' }
  ],
  motivumok: [
    { n: 'A talizmán (gyűrű)', le: 'Az egész regényen átívelő tárgy, amely Jumurdzsák és Gergely sorsát összeköti.' },
    { n: 'A csillagok', le: 'A cím az egri hősökre utal, akik csillagként ragyognak a sötét időkben.' },
    { n: 'A hold', le: 'A török félhold jelképe; az utolsó rész címe (Holdfogyatkozás) a török erő megtörését sugallja.' },
    { n: 'Álruha', le: 'Gergely és Éva is álruhában teszi meg legbátrabb útjait.' }
  ],
  ertelmezes: {
    iskolai: [
      'Miért fontos, hogy a regény Gergely gyerekkorával kezdődik?',
      'Gyűjtsd össze, milyen leleményes eszközökkel védekeznek az egriek!',
      'Hogyan mutatja be Gárdonyi a török szereplőket? Csak gonoszak?',
      'Mit jelenthet a cím: kik az egri csillagok?'
    ],
    hatter: 'Gárdonyi a millennium után, a nemzeti múlt iránti fokozott érdeklődés idején írta. A regény 1899-ben folytatásokban jelent meg, majd 1901-ben könyvként. Az író alaposan tanulmányozta a forrásokat, köztük **Tinódi Lantos Sebestyén** egykorú énekét Eger veszedelméről, és bejárta a helyszíneket.\n\nAz 1552-es egri ostrom valós esemény: Dobó István és Mekcsey István vezetésével a védők visszaverték a sokszoros túlerőt.',
    poetika: 'Műfaja **történelmi regény**, az ifjúsági kalandregény jegyeivel. Öt részből áll; az első rész gyerekkori kalandja előkészíti az egész cselekményt (a talizmán-szál). A szerkezet a nagy történelmi eseményeket (Buda eleste, Eger ostroma) a magánélet szálaival fonja össze.\n\nAz elbeszélő mindentudó, gyakran vált nézőpontot; a csatajelenetek dinamikusak, a nyelv régies elemekkel színezett.',
    recepcio: 'A regény a magyar ifjúsági irodalom egyik legolvasottabb műve. 1968-ban Várkonyi Zoltán rendezésében nagy sikerű film készült belőle.'
  },
  szerzo: { n: 'Gárdonyi Géza', el: '1863–1922',
    le: 'Agárdon született (eredeti neve Ziegler Géza). Tanító, majd újságíró lett, élete második felében Egerben élt. Az Egri csillagok mellett ismert regénye A láthatatlan ember és az Isten rabjai.',
    uni: 'Prózájára a lírai hangvétel, a lélektani érdeklődés és a népi élet ábrázolása jellemző (Göre Gábor-történetek). Egerben, a várban temették el.' },
  tudtad: [
    'Gárdonyi sírja az egri várban van; sírfelirata röviden ennyi: **Csak a teste**.',
    'A regény alapjául szolgáló ostrom 1552 őszén több mint öt hétig tartott.',
    'Az egri nők hősiessége már a korabeli beszámolókban is szerepelt.',
    'A regényből 1968-ban készült film a magyar filmtörténet egyik legnézettebb alkotása.'
  ],
  kviz: [
    { q: 'Melyik évben zajlik a regényben Eger ostroma?', options: ['1552', '1526', '1541', '1566'], answer: 0, explain: '1541 Buda eleste, 1552 Eger ostroma.' },
    { q: 'Ki volt Eger várkapitánya az ostrom idején?', options: ['Dobó István', 'Zrínyi Miklós', 'Török Bálint', 'Hunyadi János'], answer: 0, explain: 'Dobó István Mekcsey Istvánnal együtt irányította a védelmet.' },
    { q: 'Mit vesz el a gyerek Gergely Jumurdzsáktól?', options: ['A talizmánját, egy gyűrűt', 'A kardját, egy szablyát', 'A lovát, egy arab mént', 'A térképét, egy pergament'], answer: 0, explain: 'A talizmán miatt üldözi Jumurdzsák egész életén át.' },
    { q: 'Ki a „rab oroszlán” a regény harmadik részében?', options: ['Török Bálint', 'Dobó István', 'Mekcsey István', 'Cecey Péter'], answer: 0, explain: 'A büszke főurat a törökök Konstantinápolyban tartják fogva.' },
    { q: 'Melyik városba utazik Gergely Török Bálint kiszabadításáért?', options: ['Konstantinápolyba', 'Bécsbe', 'Budára', 'a szultáni Drinápolyba'], answer: 0, explain: 'A Héttoronyban raboskodó főurat próbálják kiszabadítani.' },
    { q: 'Kit rabol el Jumurdzsák a negyedik részben?', options: ['Gergely és Éva kisfiát, Jancsikát', 'Cecey Évát, Gergely feleségét', 'Török Bálint fiát, Jancsit', 'Mekcsey Istvánt, Gergely barátját'], answer: 0, explain: 'A talizmánt akarja visszaszerezni.' },
    { q: 'Hogyan jut be Éva az ostromlott Egerbe?', options: ['Férfiruhába öltözve', 'Török foglyként', 'Apácaruhában', 'Egy szekérbe rejtőzve, a király követeként'], answer: 0, explain: 'Férfiruhában teszi meg a veszélyes utat.' },
    { q: 'Mi a regény ötödik részének címe?', options: ['Holdfogyatkozás', 'Eger veszedelme', 'Rab oroszlán', 'Hol termett a vitéz?'], answer: 0, explain: 'A cím a török félhold, a török erő megtörésére utal.' },
    { q: 'Hogyan ér véget az 1552-es ostrom a regényben?', options: ['A török sereg elvonul, a vár megmarad', 'A vár elesik', 'A védők megadják magukat', 'A király felmentő serege szétveri a törököket'], answer: 0, explain: 'A maroknyi védő visszaverte a túlerőt.' },
    { q: 'Hol temették el Gárdonyi Gézát?', options: ['Az egri várban', 'A Kerepesi temetőben', 'Agárdon', 'Konstantinápolyban'], answer: 0, explain: 'Sírfelirata: „Csak a teste”.' }
  ],
  lk: ['tortenelem/torok-kor', 'magyar/irodalom-alapok'],
  iv: 'Eger ostroma'
});
