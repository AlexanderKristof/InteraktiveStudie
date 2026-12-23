/* Irodalmi kalauz: Katona József – Bánk bán (saját összefoglaló) */
(window.STUDIE.irodalom = window.STUDIE.irodalom || []).push({
  id: 'bank-ban', sorrend: 90, cim: 'Bánk bán', rovidCim: 'Bánk bán',
  ev: 'megjelent 1821, bemutató 1833', evSzam: 1821, mufaj: 'tragédia (dráma)',
  evfolyam: '9–10. évfolyam · kötelező', szakasz: '912', ikon: '⚔️', szin: '#742a2a', vedett: false,
  rovid: 'A király távollétében az ország nádora, Bánk egyszerre szembesül a nép nyomorával, az elégedetlen urak összeesküvésével és felesége meggyalázásával – és tragikus tettre szánja el magát.',
  tagolasMegj: 'A dráma egy előversengésből és öt szakaszból (felvonásból) áll.',
  tartalom: [
    { c: 'Előversengés', cim: 'Az összeesküvők', t: 'Endre király hadjáraton van, az országot felesége, a merániai Gertrudis királyné és az idegen udvar irányítja. Az elégedetlen magyar urak Petur bán vezetésével összeesküvést szőnek. Gertrudis öccse, Ottó, szemet vetett Bánk feleségére, Melindára; a ravasz lovag, Biberach segíteni ígér neki.' },
    { c: 'I. szakasz', cim: 'A mulatság', t: 'A királyi udvarban mulatság zajlik. Bánk, a nádor, országjáró útjáról tér vissza, és Biberachtól megtudja, hogy Ottó Melindát ostromolja. Petur a békétlenek gyűlésére hívja. Bánk vívódik: a haza ügye és a családja becsülete egyszerre nyomja.' },
    { c: 'II. szakasz', cim: 'A békétlenek', t: 'Bánk elmegy a békétlenek gyűlésére, és meghallja, milyen gyűlölet él az idegen udvarral szemben. Petur egyenesen a királyné ellen lázít, Bánk azonban a törvényes rend mellett szól, és csillapítja őket.' },
    { c: 'III. szakasz', cim: 'Tiborc panasza', t: 'Tiborc, az öreg paraszt elpanaszolja Bánknak a nép nyomorát, az adókat, az urak és az idegenek kegyetlenségét. Bánk megtudja, hogy Ottó, Biberach szereivel, Melindát elkábítva meggyalázta. Bánk Melindát és kisfiukat, Somát Tiborcra bízza, hogy vigye biztonságba.' },
    { c: 'IV. szakasz', cim: 'Szemtől szemben', t: 'Bánk kérdőre vonja Gertrudist. A szóváltás elfajul, a királyné tőrt ránt, Bánk pedig leszúrja. A felkelők kitörnek, Ottó elmenekül; Biberachot Ottó halálosan megsebzi.' },
    { c: 'V. szakasz', cim: 'A király visszatér', t: 'Endre király hazatér, és felesége holttestét találja. Bánk vállalja tettét. Megérkezik Tiborc is: Melinda a menekülés közben életét vesztette. Bánk felesége holtteste mellett teljesen összeomlik – a dráma a tragédiák halmozódásával zárul.' }
  ],
  szereplok: [
    { id: 'bank', n: 'Bánk bán', rn: 'Bánk', e: '⚖️', fo: true, cs: 0, r: 'Magyarország nádora', le: 'A király helyettese, becsületes és törvénytisztelő főúr, akit a magánélet és a közügy egyszerre sújt.', sp: 'Megöli a királynét, majd felesége halálát is el kell viselnie.' },
    { id: 'melinda', n: 'Melinda', e: '🕊️', fo: true, cs: 0, r: 'Bánk felesége', le: 'Ártatlan, tiszta lelkű asszony, aki férjéhez hű.', sp: 'Ottó meggyalázza; megtébolyodik, és a menekülés során meghal.' },
    { id: 'soma', n: 'Soma', e: '👶', cs: 0, r: 'Bánk és Melinda kisfia', le: 'Kisgyermek, akit Bánk Tiborcra bíz.' },
    { id: 'gertrudis', n: 'Gertrudis királyné', rn: 'Gertrudis', e: '👑', fo: true, cs: 1, r: 'II. Endre felesége, merániai hercegnő', le: 'Erős akaratú, gőgös uralkodónő, aki idegen rokonait helyezi előtérbe.' },
    { id: 'endre', n: 'II. Endre király', rn: 'Endre', e: '🏹', cs: 1, r: 'Magyarország királya', le: 'Hadjáraton van; csak a dráma végén tér haza.' },
    { id: 'otto', n: 'Ottó', e: '🐺', cs: 1, r: 'Gertrudis öccse', le: 'Gyáva, kéjsóvár herceg, aki Melindát akarja megszerezni.' },
    { id: 'biberach', n: 'Biberach', e: '🦎', cs: 3, r: 'lézengő lovag', le: 'Cinikus, számító kalandor, aki mindig a saját hasznát keresi.' },
    { id: 'petur', n: 'Petur bán', rn: 'Petur', e: '🔥', cs: 2, r: 'a békétlenek vezére', le: 'Indulatos, de hazafias főúr, a merániak elleni összeesküvés feje.' },
    { id: 'tiborc', n: 'Tiborc', e: '🌾', cs: 2, r: 'öreg paraszt', le: 'A szegény nép szószólója, Bánk hűséges embere.' },
    { id: 'mikhal', n: 'Mikhál és Simon bán', rn: 'Mikhál, Simon', e: '🛡️', cs: 0, r: 'Melinda bátyjai', le: 'Melinda bátyjai, akik húguk becsületét féltik.' },
    { id: 'izidora', n: 'Izidóra', e: '💔', cs: 3, r: 'udvarhölgy', le: 'Ottóba szerelmes, akit Ottó kihasznál, majd elhagy.' }
  ],
  kapcsolatok: [
    ['bank', 'melinda', 'szerelem', 'Házastársak, mély szeretetben.', 'házastárs'],
    ['bank', 'soma', 'rokon', 'Apja.', 'apja'],
    ['melinda', 'soma', 'rokon', 'Anyja.', 'anyja'],
    ['melinda', 'mikhal', 'rokon', 'Bátyjai.', 'bátyjai'],
    ['gertrudis', 'endre', 'szerelem', 'Házastársak.', 'házastárs'],
    ['gertrudis', 'otto', 'rokon', 'Öccse, akit pártfogol.', 'öccse'],
    ['otto', 'melinda', 'ellenseg', 'Erőszakosan közeledik hozzá, és meggyalázza.', 'meggyalázója'],
    ['otto', 'biberach', 'egyeb', 'Biberach segíti szereivel, majd Ottó leszúrja.', 'cinkosa'],
    ['biberach', 'bank', 'egyeb', 'Biberach figyelmezteti Bánkot Ottó szándékára.', 'hírhozó'],
    ['bank', 'gertrudis', 'ellenseg', 'Bánk kérdőre vonja, és megöli.', 'megöli'],
    ['bank', 'petur', 'barat', 'Petur be akarja vonni Bánkot az összeesküvésbe; Bánk csillapítja.', 'régi szövetséges'],
    ['petur', 'gertrudis', 'ellenseg', 'A békétlenek az idegen királyné ellen szövetkeznek.', 'összeesküvés'],
    ['bank', 'tiborc', 'barat', 'Tiborc elmondja a nép panaszát, és rá bízza Bánk a családját.', 'hű embere'],
    ['bank', 'endre', 'egyeb', 'A király távollétében Bánk az ország nádora.', 'nádora'],
    ['izidora', 'otto', 'szerelem', 'Viszonzatlan szerelem.', 'viszonzatlan']
  ],
  idovonal: [
    { t: 'Az összeesküvés', l: 'Előversengés', le: 'Petur és a békétlenek a merániak ellen szövetkeznek; Ottó és Biberach terve.', k: 0 },
    { t: 'Bánk hazatér', l: 'I. szakasz', le: 'Biberachtól megtudja, hogy Ottó Melindát ostromolja.', k: 1 },
    { t: 'A békétlenek gyűlése', l: 'II. szakasz', le: 'Bánk a törvényes rend mellett szól.', k: 2 },
    { t: 'Tiborc panasza', l: 'III. szakasz', le: 'A nép nyomora Bánk elé tárul.', k: 3 },
    { t: 'A gyalázat', l: 'III. szakasz', le: 'Ottó elkábítja és meggyalázza Melindát.', k: 3 },
    { t: 'Bánk és Gertrudis', l: 'IV. szakasz', le: 'A szóváltásban a királyné tőrt ránt, Bánk leszúrja.', k: 4 },
    { t: 'Biberach halála', l: 'IV. szakasz', le: 'Ottó halálosan megsebzi cinkosát.', k: 4 },
    { t: 'A király hazatér', l: 'V. szakasz', le: 'Endre felesége holttestét találja.', k: 5 },
    { t: 'Melinda halála', l: 'V. szakasz', le: 'Tiborc hírt hoz: Melinda meghalt. Bánk összeomlik.', k: 5 }
  ],
  helyszinek: [
    { n: 'A királyi palota', le: 'Az idegen udvar mulatságainak és az intrikáknak a színhelye.' },
    { n: 'A békétlenek gyűlése', le: 'Titkos összejövetel, ahol az elégedetlenség szóhoz jut.' },
    { n: 'A Tisza partja', le: 'A menekülés útja, ahol Melinda tragédiája beteljesedik.' }
  ],
  temak: [
    { n: 'Közügy és magánélet', le: 'Bánk egyszerre nádor és férj: a két szerep összeütközése tragédiához vezet.' },
    { n: 'Hatalom és igazságosság', le: 'Az idegen udvar önkénye, a nép nyomora és a törvényes rend kérdése.' },
    { n: 'Nemzeti sérelem', le: 'A magyar urak és az idegen udvar ellentéte.' },
    { n: 'Bűn és felelősség', le: 'Kit terhel a felelősség: Bánkot, Gertrudist, Ottót, Biberachot?' }
  ],
  motivumok: [
    { n: 'A tőr', le: 'Gertrudis ránt tőrt – a tragédia sorsszerű és véletlenszerű egyszerre.' },
    { n: 'Tiborc', le: 'A nép hangja, a társadalmi igazság szószólója.' },
    { n: 'Az őrület', le: 'Melinda megtébolyodása a meggyalázott ártatlanság tragédiája.' }
  ],
  ertelmezes: {
    iskolai: [
      'Milyen kötelességek között kell Bánknak választania?',
      'Mit tudunk meg Tiborc panaszából a korabeli nép helyzetéről?',
      'Ki felelős a tragédiáért? Gyűjts érveket több szereplő mellett és ellen!',
      'Hogyan változik Bánk a dráma folyamán?'
    ],
    hatter: 'Katona József 1815-ben egy erdélyi drámapályázatra írta első változatát, majd 1819-ben átdolgozta; 1821-ben jelent meg nyomtatásban. A korabeli közönség nem figyelt fel rá: először 1833-ban Kassán mutatták be, a pesti Nemzeti Színházban 1845-ben. A dráma a 13. századi eseményekből (Gertrudis királyné 1213-as meggyilkolása) indul ki, de a reformkor előtti nemzeti és társadalmi kérdéseket is felveti. Erkel Ferenc operát írt belőle (1861).',
    poetika: 'Műfaja **tragédia**, öt szakaszban, előversengéssel. Verselése **rímtelen ötödfeles jambus** (blank verse), Shakespeare drámáinak mintájára. Nyelve sűrű, szaggatott, sokszor nehezen érthető – ez a lelki feszültséget is kifejezi.\n\nA konfliktus többrétegű: a magánéleti (Melinda), a politikai (a békétlenek) és a társadalmi (Tiborc) szál Bánk alakjában fut össze.',
    recepcio: 'A 19. század közepétől a magyar nemzeti dráma alapművének tekintik. Nyelvének nehézsége miatt Illyés Gyula 20. századi átdolgozása is ismert.'
  },
  szerzo: { n: 'Katona József', el: '1791–1830',
    le: 'Kecskeméten született. Jogot tanult, Pesten színészként és drámaíróként próbálkozott, majd szülővárosában ügyészként dolgozott. A Bánk bán sikerét már nem érte meg.',
    uni: 'Életművében a Bánk bán szinte egyedülálló csúcs; a kortársak visszhangtalansága után a 19. század közepén vált kanonikus nemzeti drámává.' },
  tudtad: [
    'Katona a Bánk bán első változatát egy drámapályázatra írta, de akkor nem keltett feltűnést.',
    'A drámát először nem Pesten, hanem Kassán mutatták be, 1833-ban.',
    'Erkel Ferenc Bánk bán című operája (1861) a magyar nemzeti opera egyik alapműve.',
    'Gertrudis királyné meggyilkolása valós esemény: 1213-ban történt.'
  ],
  kviz: [
    { q: 'Mi Bánk tisztsége a drámában?', options: ['Az ország nádora', 'Erdély vajdája', 'A király kancellárja', 'Pozsony ispánja'], answer: 0, explain: 'A király távollétében ő helyettesíti az uralkodót.' },
    { q: 'Ki Bánk felesége?', options: ['Melinda', 'Gertrudis', 'Izidóra', 'Erzsébet'], answer: 0, explain: 'Melindát Ottó meggyalázza.' },
    { q: 'Ki Gertrudis öccse?', options: ['Ottó', 'Biberach', 'Petur', 'Mikhál'], answer: 0, explain: 'A királyné pártfogolja öccsét.' },
    { q: 'Ki a békétlenek vezetője?', options: ['Petur bán', 'Tiborc', 'Biberach', 'Simon bán'], answer: 0, explain: 'Petur az idegen udvar ellen szervezkedik.' },
    { q: 'Ki panaszolja el Bánknak a nép nyomorát?', options: ['Tiborc', 'Petur', 'Mikhál bán', 'Endre király'], answer: 0, explain: 'Az öreg paraszt a nép szószólója.' },
    { q: 'Ki öli meg Gertrudist?', options: ['Bánk', 'Petur', 'Tiborc', 'Ottó'], answer: 0, explain: 'A szóváltás után, miután a királyné tőrt rántott.' },
    { q: 'Hol volt Endre király a dráma cselekménye idején?', options: ['Hadjáraton, az országon kívül', 'Otthon, a visegrádi palotában', 'Bécsben, tárgyalásokon', 'Erdélyben, vadászaton'], answer: 0, explain: 'Csak az utolsó szakaszban tér haza.' },
    { q: 'Milyen versformában írta Katona a Bánk bánt?', options: ['Rímtelen ötödfeles jambusban', 'Páros rímű felező tizenkettesben', 'Hexameterben', 'Prózában'], answer: 0, explain: 'Shakespeare nyomán a blank verse formát választotta.' },
    { q: 'Melyik városban mutatták be először a drámát?', options: ['Kassán', 'Pesten', 'Kecskeméten', 'Kolozsváron'], answer: 0, explain: '1833-ban Kassán; Pesten csak 1845-ben.' },
    { q: 'Ki írt operát a Bánk bánból?', options: ['Erkel Ferenc', 'Liszt Ferenc', 'Bartók Béla', 'Kodály Zoltán'], answer: 0, explain: 'Erkel operáját 1861-ben mutatták be.' }
  ],
  lk: ['tortenelem/kozepkor', 'magyar/irodalom-alapok'],
  iv: 'Kölcsey Ferenc: Himnusz'
});
