/* Irodalmi kalauz: Móricz Zsigmond – Légy jó mindhalálig (saját összefoglaló) */
(window.STUDIE.irodalom = window.STUDIE.irodalom || []).push({
  id: 'legy-jo-mindhalalig', sorrend: 60, cim: 'Légy jó mindhalálig', rovidCim: 'Légy jó mindhalálig',
  ev: '1920 (Nyugat), könyvként 1921', evSzam: 1920, mufaj: 'regény (ifjúsági, nevelődési)',
  evfolyam: '7–8. évfolyam · kötelező (a Pillangó helyett választható)', szakasz: '78', ikon: '🎫', szin: '#2b6cb0', vedett: false,
  rovid: 'Nyilas Misi, a debreceni Kollégium szegény kisdiákja egy elveszett lottószelvény miatt gyanúba kerül – és megtapasztalja a felnőttek világának igazságtalanságát.',
  tagolasMegj: 'A regény fejezeteit öt szakaszba csoportosítottuk.',
  tartalom: [
    { c: '1. szakasz', cim: 'A Kollégiumban', t: 'Nyilas Misi szegény falusi családból került a debreceni Református Kollégiumba. Érzékeny, becsületes, képzeletgazdag gyerek, aki próbál megfelelni a szigorú iskola rendjének és a diáktársak íratlan szabályainak. Kis pénzt keres: többek között az öreg Pósalaky úrnak olvassa fel az újságot.' },
    { c: '2. szakasz', cim: 'A reskontó', t: 'Pósalaky úr megbízza Misit, hogy tegye meg a lottószámait, és vegyen szelvényt (reskontót). Misi megveszi, de a szelvény elvész. Amikor a számokat kihúzzák, és kiderül, hogy nyertek, Misi kétségbeesik: senki sem hiszi el, hogy nem ő tette el a nyereményt.' },
    { c: '3. szakasz', cim: 'A levél', t: 'A Doroghy család nagylánya, Bella titokban egy levelet bíz Misire, és ő – a titoktartást becsületbeli ügynek tekintve – kézbesíti. Bella hamarosan megszökik otthonról. A levél és a lottó ügye összekeveredik, és Misire egyre nagyobb gyanú vetül.' },
    { c: '4. szakasz', cim: 'A vizsgálat', t: 'Az iskola vizsgálatot indít. A tanárok kihallgatják, a kisfiú pedig a megaláztatás és a félelem közepette is ragaszkodik az igazsághoz és ahhoz, hogy a rábízott titkot nem árulja el.' },
    { c: '5. szakasz', cim: 'Kiábrándulás', t: 'Az ügy végül tisztázódik, Misi ártatlansága kiderül, de a történtek mély nyomot hagynak benne. Megérti, hogy a felnőttek világa nem olyan igazságos, mint hitte. A gyerekkor ártatlan hite megtört, Misi kissé felnőtt.' }
  ],
  szereplok: [
    { id: 'misi', n: 'Nyilas Misi', rn: 'Misi', e: '🎒', fo: true, cs: 0, r: 'főhős, kollégiumi kisdiák', le: 'Szegény sorsú, érzékeny, becsületes és képzeletgazdag gyerek, aki komolyan veszi a jóságot és az adott szót.' },
    { id: 'szulok', n: 'Misi szülei', rn: 'szülei', e: '🏡', cs: 0, r: 'falusi család', le: 'Szegény, dolgos szülők, akik nagy áldozatot hoznak, hogy fiuk taníttathassák.' },
    { id: 'posalaky', n: 'Pósalaky úr', rn: 'Pósalaky', e: '👓', cs: 1, r: 'öreg úr, akinek Misi felolvas', le: 'Gyengülő szemű idős úr; Misi neki olvassa fel az újságot. Ő bízza meg a lottózással.' },
    { id: 'bella', n: 'Doroghy Bella', rn: 'Bella', e: '💌', cs: 2, r: 'a Doroghy család nagylánya', le: 'Szép, romantikus fiatal lány, aki titkos levelet bíz Misire.', sp: 'Megszökik otthonról, és ez Misit is bajba sodorja.' },
    { id: 'doroghy', n: 'a Doroghy család', rn: 'Doroghyék', e: '🏛️', cs: 2, r: 'debreceni család', le: 'Úri család, ahol Misi is megfordul.' },
    { id: 'orczy', n: 'Orczy', e: '🎩', cs: 3, r: 'osztálytárs', le: 'Jómódú, előkelő fiú, akihez Misi barátsága kötődik.' },
    { id: 'gimesi', n: 'Gimesi', e: '🤝', cs: 3, r: 'osztálytárs', le: 'Misi barátja a diáktársak között.' },
    { id: 'tanarok', n: 'a tanárok és a vizsgálóbizottság', rn: 'tanárok', e: '⚖️', cs: 4, r: 'az iskola vezetése', le: 'A Kollégium tanárai, akik a lottó- és a levélügyben kihallgatják Misit.' }
  ],
  kapcsolatok: [
    ['misi', 'szulok', 'rokon', 'Otthonról, szeretetben, de szegénységben érkezett.', 'szülei'],
    ['misi', 'posalaky', 'egyeb', 'Felolvas neki, és az ő megbízásából veszi a lottószelvényt.', 'felolvas neki'],
    ['misi', 'bella', 'egyeb', 'Titoktartást ígér neki, és kézbesíti a levelét.', 'titkát őrzi'],
    ['bella', 'doroghy', 'rokon', 'A család nagylánya.', 'családja'],
    ['misi', 'doroghy', 'egyeb', 'Misi megfordul a családnál.', 'ismerősei'],
    ['misi', 'orczy', 'barat', 'Barátság a társadalmi különbségek ellenére.', 'barátja'],
    ['misi', 'gimesi', 'barat', 'Diáktárs és barát.', 'barátja'],
    ['tanarok', 'misi', 'ellenseg', 'Gyanúsítják és kihallgatják.', 'gyanúsítják'],
    ['posalaky', 'tanarok', 'egyeb', 'A lottónyeremény ügye a tanárok elé kerül.', 'a lottóügy']
  ],
  idovonal: [
    { t: 'Kisdiák a Kollégiumban', le: 'Misi próbál helytállni a szigorú, idegen világban.', k: 0 },
    { t: 'Felolvasás Pósalakynak', le: 'Misi újságot olvas az öreg úrnak.', k: 0 },
    { t: 'A megbízás', le: 'Pósalaky úr lottószámait Misi teszi meg.', k: 1 },
    { t: 'Elveszett reskontó', le: 'A szelvény elvész – és a számok nyernek.', k: 1 },
    { t: 'Bella levele', le: 'Misi titokban kézbesíti a levelet.', k: 2 },
    { t: 'Bella szökése', le: 'A levél miatt Misi is gyanúba keveredik.', k: 2 },
    { t: 'Kihallgatás', le: 'A tanárok vizsgálatot folytatnak.', k: 3 },
    { t: 'Tisztázás és kiábrándulás', le: 'Misi ártatlansága kiderül, de a világról alkotott képe megváltozik.', k: 4 }
  ],
  helyszinek: [
    { n: 'A debreceni Református Kollégium', le: 'Régi, nagy hírű iskola, szigorú rendjével és diákhagyományaival.' },
    { n: 'Debrecen utcái és házai', le: 'A városi úri világ, amely egyszerre vonzza és elidegeníti a falusi gyereket.' },
    { n: 'Pósalaky úr szobája', le: 'Az újságfelolvasások csendes helye, ahonnan a bonyodalom indul.' }
  ],
  temak: [
    { n: 'A gyermek és a felnőttek világa', le: 'A tiszta gyermeki erkölcs ütközik a felnőttek gyanakvásával és képmutatásával.' },
    { n: 'Becsület és titoktartás', le: 'Misi az adott szavát és mások titkát a saját érdeke elé helyezi.' },
    { n: 'Szegénység', le: 'A pénz hiánya és a pénz körüli gyanú végigkíséri a regényt.' },
    { n: 'Felnőtté válás', le: 'A kiábrándulás egy darab gyerekkor elvesztése.' }
  ],
  motivumok: [
    { n: 'A reskontó (lottószelvény)', le: 'Az elveszett papír, amely a remény és a bűnbak-sors jelképe.' },
    { n: 'A levél', le: 'A titok és a bizalom terhe.' },
    { n: 'A cím', le: 'A cím a bibliai intelmet (légy hű mindhalálig) írja át: a jóság mint életprogram kérdését veti fel egy olyan világban, amely nem jutalmazza.' }
  ],
  ertelmezes: {
    iskolai: [
      'Miért nem védekezik Misi úgy, hogy elárulja Bella titkát?',
      'Igazságosan bánnak-e vele a felnőttek? Mondj példákat!',
      'Mit jelenthet a cím, és hogyan kapcsolódik Misi sorsához?',
      'Milyen érzés lehetett egy falusi gyereknek a városi iskolában?'
    ],
    hatter: 'Móricz Zsigmond maga is a debreceni Református Kollégium diákja volt, így a regényben saját gyerekkori élményei is megjelennek. A mű 1920-ban jelent meg folytatásokban a **Nyugatban**, egy történelmi válságokkal teli évben; az író saját kiábrándultsága is áthatja a gyermekhős csalódását.',
    poetika: 'Műfaja **regény**, a nevelődési (fejlődés-) regény hagyományából: a főhős belső változását követi. Az elbeszélés nagyrészt a gyermek nézőpontjához igazodik, ezért a felnőttek tetteit az ő értelmezésén keresztül látjuk – ez adja a mű feszültségét és iróniáját.\n\nMóricz nyelve plasztikus, élőbeszédszerű; a diáknyelv és a debreceni környezet hitelesen jelenik meg.',
    recepcio: 'A regényből színpadi változat és film (1960) is készült; a kerettanterv ma Móricz Pillangó című regényével együtt kínálja választásra.'
  },
  szerzo: { n: 'Móricz Zsigmond', el: '1879–1942',
    le: 'Tiszacsécsén született. A 20. század első felének egyik legnagyobb magyar prózaírója, a falusi és kisvárosi élet realista ábrázolója (Hét krajcár, Úri muri, Rokonok, Barbárok).',
    uni: 'A Nyugat nemzedékének meghatározó prózaírója, élete végén a Kelet Népe című folyóiratot szerkesztette. Realizmusa lélektani mélységgel és erős szociális érzékenységgel párosul.' },
  tudtad: [
    'Móricz maga is a debreceni Kollégium diákja volt – a regényben sok a saját emlék.',
    'A reskontó a lottószelvény régi neve.',
    'A mű először a Nyugat folyóiratban jelent meg folytatásokban.',
    'Móricz 1942-ben halt meg, így művei 2013 óta közkincsnek számítanak.'
  ],
  kviz: [
    { q: 'Ki a Légy jó mindhalálig főhőse?', options: ['Nyilas Misi', 'Nemecsek Ernő', 'Boka János', 'Bornemissza Gergely'], answer: 0, explain: 'Nyilas Misi a debreceni Kollégium kisdiákja.' },
    { q: 'Melyik iskolában tanul Nyilas Misi?', options: ['A debreceni Református Kollégiumban', 'A sárospataki Református Kollégiumban', 'Egy pesti gimnáziumban', 'A Matulában'], answer: 0, explain: 'A regény Debrecenben játszódik.' },
    { q: 'Kinek olvassa fel Misi az újságot?', options: ['Pósalaky úrnak', 'A Kollégium igazgatójának', 'Doroghy Bellának', 'Orczynak'], answer: 0, explain: 'Az öreg úr bízza meg később a lottózással is.' },
    { q: 'Mi a reskontó?', options: ['A lottószelvény', 'Egy titkos levél', 'A kollégiumi bizonyítvány', 'Egy diákegyesület'], answer: 0, explain: 'Misi elveszíti a szelvényt.' },
    { q: 'Mi történik, miután Misi elveszíti a szelvényt?', options: ['Kiderül, hogy a számok nyertek', 'Kiderül, hogy a szelvény hamis volt', 'Pósalaky úr megbocsát és elfelejti', 'A szelvény a tanárokhoz kerül, és nyernek vele'], answer: 0, explain: 'Ettől kezdve gyanakodnak rá.' },
    { q: 'Ki bíz titkos levelet Misire?', options: ['Doroghy Bella', 'Pósalaky úr', 'Misi édesanyja', 'Gimesi'], answer: 0, explain: 'Bella hamarosan megszökik otthonról.' },
    { q: 'Miért nem tisztázza magát Misi azonnal a levél ügyében?', options: ['Mert megígérte, hogy megőrzi a titkot', 'Mert nem emlékszik semmire', 'Mert pénzt kapott a hallgatásért', 'Mert fél, hogy az igazgató nem hinne neki'], answer: 0, explain: 'A titoktartást becsületbeli ügynek tekinti.' },
    { q: 'Melyik folyóiratban jelent meg először a regény?', options: ['A Nyugatban', 'A Pesti Hírlapban', 'A Tanulók Lapjában', 'A Kortársban'], answer: 0, explain: '1920-ban, folytatásokban.' },
    { q: 'Melyik Móricz-regénnyel együtt kínálja választásra a mai kerettanterv?', options: ['A Pillangóval', 'A Rokonokkal', 'Az Úri murival', 'A Barbárokkal'], answer: 0, explain: 'A 7–8. évfolyamon a Pillangó vagy a Légy jó mindhalálig olvasandó.' },
    { q: 'Hogyan zárul Misi története?', options: ['Kiderül az ártatlansága, de csalódik', 'Kicsapják az iskolából', 'Megnyeri a lottót, és gazdag ember lesz', 'Feleségül veszi Bellát'], answer: 0, explain: 'A tisztázás ellenére a kiábrándulás marad.' }
  ],
  lk: ['magyar/irodalom-alapok'],
  iv: 'A Nyugat folyóirat'
});
