/* Irodalmi kalauz: Mikszáth Kálmán – Szent Péter esernyője (saját összefoglaló) */
(window.STUDIE.irodalom = window.STUDIE.irodalom || []).push({
  id: 'szent-peter-esernyoje', sorrend: 70, cim: 'Szent Péter esernyője', rovidCim: 'Szent Péter esernyője',
  ev: '1895', evSzam: 1895, mufaj: 'regény',
  evfolyam: '7–8. évfolyam · kötelező (A két koldusdiák helyett választható)', szakasz: '78', ikon: '☂️', szin: '#2c7a7b', vedett: false,
  rovid: 'Egy kopott piros esernyő csodát tesz egy szegény falu életében – és egy fiatal ügyvéd, aki a benne elrejtett örökséget keresi, végül a szerelmet találja meg.',
  tagolasMegj: 'A regény két, egymásba fonódó szálát öt szakaszban foglaltuk össze.',
  tartalom: [
    { c: '1. szakasz', cim: 'A csoda Glogován', t: 'Bélyi János, a szegény glogovai pap magához veszi árván maradt kishúgát, Veronkát. Egy esős napon a kicsit a szabad ég alatt hagyják, és valaki egy nagy, piros esernyőt nyit fölé. Az öreg Adameczné úgy hiszi, és szerte is híreszteli: maga Szent Péter hozta az esernyőt. A faluban csodának tartják, az esernyő ereklye lesz, és Glogova élete jobbra fordul.' },
    { c: '2. szakasz', cim: 'Gregorics Pál titka', t: 'A másik szál Besztercebányán indul. A különc Gregorics Pál nem vehette feleségül szeretőjét, Wibra Annát; fiuk, Wibra Gyuri, a törvény szerint nem az ő gyermeke. Gregorics attól tart, hogy rokonai elveszik a fiától, amit rá akar hagyni, ezért vagyonát titokban egy tárgyban rejti el – és élete végéig el nem válik egy piros esernyőtől.' },
    { c: '3. szakasz', cim: 'Az örökség nyomában', t: 'Gregorics halála után a rokonok hiába kutatják a pénzt. Gyuri, aki közben ügyvéd lett, rájön, hogy a vagyon az esernyő nyelében lehetett. Nyomozni kezd, hová került az esernyő, és a szálak Glogovára vezetnek.' },
    { c: '4. szakasz', cim: 'Veronka', t: 'Gyuri megismerkedik a felnőtt, kedves és okos Veronkával, és beleszeret. Közben egyre közelebb jut az esernyőhöz, de vívódik: a lány és a pénz közé került.' },
    { c: '5. szakasz', cim: 'A nyél', t: 'Kiderül, hogy az esernyő nyele már nem az eredeti, a vagyon tehát elveszett. Gyuri mégsem bánja: feleségül veszi Veronkát. A regény végén a szerelem többet ér az elveszett örökségnél.' }
  ],
  szereplok: [
    { id: 'gyuri', n: 'Wibra Gyuri', rn: 'Gyuri', e: '⚖️', fo: true, cs: 0, r: 'fiatal ügyvéd', le: 'Okos, szorgalmas, becsületes fiatalember, Gregorics Pál törvénytelen fia.' },
    { id: 'veronka', n: 'Bélyi Veronka', rn: 'Veronka', e: '🌼', fo: true, cs: 1, r: 'a pap húga', le: 'Csecsemőként kerül bátyjához; felnőve kedves, értelmes, vidám lány.' },
    { id: 'belyi', n: 'Bélyi János', rn: 'Bélyi János', e: '⛪', cs: 1, r: 'glogovai pap', le: 'Szegény, jóságos plébános, aki önfeláldozóan neveli húgát.' },
    { id: 'gregorics', n: 'Gregorics Pál', rn: 'Gregorics', e: '☂️', cs: 0, r: 'Gyuri apja', le: 'Különc, gazdag úr, aki fia jövőjét akarja biztosítani a kapzsi rokonok ellenében.' },
    { id: 'anna', n: 'Wibra Anna', rn: 'Wibra Anna', e: '👩', cs: 0, r: 'Gyuri anyja', le: 'Gregorics Pál élettársa, Gyuri édesanyja.' },
    { id: 'rokonok', n: 'Gregorics rokonai', rn: 'a rokonok', e: '💰', cs: 3, r: 'örökösök', le: 'Kapzsi testvérek és rokonok, akik Gregorics vagyonára vadásznak.' },
    { id: 'adameczne', n: 'Adameczné', e: '👵', cs: 2, r: 'glogovai öregasszony', le: 'Ő hiszi és terjeszti, hogy az esernyőt Szent Péter hozta.' },
    { id: 'falu', n: 'a glogovaiak', rn: 'a falu', e: '🏘️', cs: 2, r: 'a falu népe', le: 'Szegény falusiak, akik a csodában reményt találnak.' }
  ],
  kapcsolatok: [
    ['gyuri', 'veronka', 'szerelem', 'Gyuri beleszeret, és feleségül veszi.', 'szerelem'],
    ['veronka', 'belyi', 'rokon', 'Bátyja, aki felneveli.', 'bátyja'],
    ['gyuri', 'gregorics', 'rokon', 'Gregorics Pál Gyuri apja, bár a törvény szerint nem az.', 'apja'],
    ['gyuri', 'anna', 'rokon', 'Anyja.', 'anyja'],
    ['gregorics', 'anna', 'szerelem', 'Élettársak, akik nem házasodhattak össze.', 'élettárs'],
    ['gregorics', 'rokonok', 'rokon', 'Testvérei és rokonai, akikben nem bízik.', 'rokonai'],
    ['gyuri', 'rokonok', 'ellenseg', 'Versengés az örökségért.', 'vetélytársak'],
    ['adameczne', 'veronka', 'egyeb', 'Ő talál rá az esernyő alatt a kislányra, és csodát hirdet.', 'csodát hirdet'],
    ['belyi', 'falu', 'egyeb', 'A falu papja.', 'papjuk'],
    ['adameczne', 'falu', 'egyeb', 'A falu egyik öregasszonya.', 'közéjük tartozik']
  ],
  idovonal: [
    { t: 'Veronka Glogovára kerül', le: 'A szegény pap magához veszi árva húgát.', k: 0 },
    { t: 'Az esernyő', le: 'Esőben valaki piros esernyőt nyit a gyermek fölé.', k: 0 },
    { t: 'Csoda!', le: 'Adameczné Szent Péter ajándékának hirdeti; Glogova sorsa jobbra fordul.', k: 0 },
    { t: 'Gregorics Pál terve', le: 'Vagyonát titokban elrejti, hogy fia örökölje.', k: 1 },
    { t: 'Gregorics halála', le: 'A rokonok hiába keresik a pénzt.', k: 2 },
    { t: 'Gyuri nyomoz', le: 'Rájön, hogy a vagyon az esernyő nyelében volt.', k: 2 },
    { t: 'Találkozás Veronkával', le: 'Gyuri beleszeret a pap húgába.', k: 3 },
    { t: 'A nyél titka', le: 'A nyél már nem az eredeti – a pénz elveszett.', k: 4 },
    { t: 'Esküvő', le: 'Gyuri a szerelmet választja.', k: 4 }
  ],
  helyszinek: [
    { n: 'Glogova', le: 'Szegény felvidéki hegyi falu, ahol a csoda megtörténik.' },
    { n: 'Besztercebánya', le: 'Felvidéki város, Gregorics és Gyuri világa.' },
    { n: 'A Felvidék', le: 'A mai Szlovákia területén fekvő vidék, Mikszáth szülőföldje és sok művének színtere.' }
  ],
  temak: [
    { n: 'Hit és csoda', le: 'A csoda valójában emberi véletlen, de a hit valóban jobbá teszi a falu életét.' },
    { n: 'Pénz és szerelem', le: 'Gyuri választása: az örökség helyett a szerelem.' },
    { n: 'A kisemberek világa', le: 'Mikszáth megértő humorral ábrázolja a szegény falusiakat és a különc urakat.' }
  ],
  motivumok: [
    { n: 'A piros esernyő', le: 'Egyszerre ereklye, kincsesláda és a két szál összekötője.' },
    { n: 'A nyél', le: 'A rejtett érték és az elveszett lehetőség jelképe.' },
    { n: 'A legenda', le: 'Ahogy a szóbeszéd csodává formálja a véletlent.' }
  ],
  ertelmezes: {
    iskolai: [
      'Hogyan kapcsolódik össze a regény két története?',
      'Valódi csoda volt-e Szent Péter esernyője? Számít-e ez a falunak?',
      'Miért mond le Gyuri végül a vagyonról?',
      'Keress humoros részeket! Min mosolyog az elbeszélő?'
    ],
    hatter: 'Mikszáth 1895-ben adta ki a regényt, pályája csúcsán. A Felvidék, szülőföldje világa sok művében megjelenik. A mű a romantikus anekdotázó hagyományt a realista lélekrajzzal ötvözi, és az író egyik legnépszerűbb regénye lett.',
    poetika: 'A szerkezet **két szálú**: a glogovai legenda és Gregorics–Gyuri története külön indul, majd az esernyő révén összeér. Mikszáth elbeszélője **anekdotázó**, gyakran kiszól az olvasóhoz, kommentál és ironizál; a népi hiedelemvilágot és a kisvárosi szokásokat humorral, de szeretettel ábrázolja.',
    recepcio: 'A regényt több nyelvre lefordították, és több filmfeldolgozás is készült belőle.'
  },
  szerzo: { n: 'Mikszáth Kálmán', el: '1847–1910',
    le: 'Szklabonyán született, a Felvidéken. Újságíró, országgyűlési képviselő és a magyar próza egyik legnagyobb mesélője (A két koldusdiák, A jó palócok, Különös házasság, Beszterce ostroma).',
    uni: 'Művészete az anekdota hagyományából nő ki, de a késői művekben egyre erősebb a dzsentrivilág kritikája és a lélektani realizmus.' },
  tudtad: [
    'Mikszáth a palócok földjén nőtt fel – A jó palócok című novelláskötete tette híressé.',
    'A regényben szereplő Glogova kitalált falu, de a felvidéki környezet valós.',
    'A regény két külön kezdődő szála csak a mű közepén ér össze.'
  ],
  kviz: [
    { q: 'Ki hozta a falu hite szerint az esernyőt Veronka fölé?', options: ['Szent Péter', 'Szent Pál', 'Gregorics Pál', 'Bélyi János'], answer: 0, explain: 'Adameczné hirdette, hogy Szent Péter hozta.' },
    { q: 'Mi Bélyi János foglalkozása?', options: ['Falusi pap', 'Városi ügyvéd', 'Falusi tanító', 'Gabonakereskedő'], answer: 0, explain: 'Glogova szegény plébánosa.' },
    { q: 'Ki Veronka bátyja?', options: ['Bélyi János', 'Wibra Gyuri', 'Gregorics Pál', 'Gregorics Gáspár'], answer: 0, explain: 'A pap neveli fel árván maradt húgát.' },
    { q: 'Hol rejtette el Gregorics Pál a vagyonát?', options: ['Az esernyő nyelében', 'A templom oltára alatt', 'Egy bankban', 'A kertben elásva'], answer: 0, explain: 'Ezért nem vált meg soha az esernyőtől.' },
    { q: 'Ki Wibra Gyuri apja?', options: ['Gregorics Pál', 'Bélyi János', 'Mikszáth Kálmán', 'Az egyik glogovai gazda'], answer: 0, explain: 'Törvénytelen fiúként nem viselhette apja nevét.' },
    { q: 'Mi Wibra Gyuri foglalkozása?', options: ['Ügyvéd', 'Pap', 'Orvos', 'Katona'], answer: 0, explain: 'Fiatal ügyvédként nyomoz az esernyő után.' },
    { q: 'Milyen színű az esernyő?', options: ['Piros', 'Fekete', 'Kék', 'Zöld'], answer: 0, explain: 'A piros esernyő a regény központi tárgya.' },
    { q: 'Miért nem jut hozzá Gyuri az örökséghez?', options: ['Mert az esernyő nyele már nem az eredeti', 'Mert a rokonok előbb megtalálták a pénzt', 'Mert az esernyő a tűzben elégett', 'Mert Bélyi János nem adja oda neki'], answer: 0, explain: 'A vagyon a régi nyéllel együtt elveszett.' },
    { q: 'Hogyan ér véget Gyuri és Veronka története?', options: ['Összeházasodnak', 'Gyuri elhagyja Veronkát', 'Veronka zárdába vonul', 'Gyuri visszatér Besztercebányára egyedül'], answer: 0, explain: 'Gyuri a szerelmet választja a pénz helyett.' },
    { q: 'Hol született Mikszáth Kálmán?', options: ['Szklabonyán', 'Kecskeméten', 'Nagyszalontán', 'Kiskőrösön'], answer: 0, explain: 'A felvidéki Szklabonyán, 1847-ben.' }
  ],
  lk: ['magyar/irodalom-alapok'],
  iv: 'A kiegyezés'
});
