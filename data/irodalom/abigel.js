/* Irodalmi kalauz: Szabó Magda – Abigél (saját összefoglaló; a mű szerzői jogi védelem alatt áll, ezért nincs idézet) */
(window.STUDIE.irodalom = window.STUDIE.irodalom || []).push({
  id: 'abigel', sorrend: 50, cim: 'Abigél', rovidCim: 'Abigél',
  ev: '1970', evSzam: 1970, mufaj: 'ifjúsági regény',
  evfolyam: '5–6. évfolyam · kötelező', szakasz: '56', ikon: '🗿', szin: '#7b4fc9', vedett: true,
  rovid: 'A második világháború idején egy pesti tábornok lánya egy szigorú vidéki leányiskolába kerül. Ott tanul meg bízni, hallgatni és felelősséget vállalni – miközben egy titokzatos segítő, „Abigél” vigyáz rá.',
  tagolasMegj: 'A regényt öt szakaszban foglaltuk össze saját szavainkkal.',
  tartalom: [
    { c: '1. szakasz', cim: 'Érkezés a Matulába', t: 'Vitay Georgina (Gina) kényelmes, szabad budapesti életet él, amikor tábornok apja váratlanul egy vidéki református leánynevelő intézetbe, a „Matulába” viszi. Az apa nem mondja meg, miért. A szigorú rend, az egyenruha, a levelezés tilalma és a bezártság kétségbe ejti Ginát.' },
    { c: '2. szakasz', cim: 'Kiközösítve', t: 'Gina egy félreértés és egy meggondolatlan lépése miatt magára haragítja osztálytársait, akik kiközösítik. A kertben áll egy régi szobor, amelyet a lányok Abigélnek hívnak: a hagyomány szerint aki bajban van, titokban üzenetet hagyhat neki, és Abigél segít.' },
    { c: '3. szakasz', cim: 'Az igazság', t: 'Gina szökni próbál, de a kísérlet kudarcba fullad. Apja ekkor elárulja neki az igazat: a háborúból való kiugrásért dolgozik, ezért a lánya élete veszélyben van, és el kell rejteni. Gina megérti, hogy a hallgatás most az ő felelőssége. Ettől kezdve felnőttként viselkedik, és visszanyeri társai bizalmát.' },
    { c: '4. szakasz', cim: 'Veszély', t: 'A háború egyre közelebb jön. Egy fiatal tiszt, akiben Gina korábban megbízott, megjelenik az iskolában, és el akarja vinni – kiderül, hogy rossz szándékkal. Abigél titokzatos segítsége ismét megmenti Ginát.' },
    { c: '5. szakasz', cim: 'Abigél titka', t: 'Ginát az ellenállás emberei biztonságba menekítik a Matulából. A búcsú előtt kiderül, ki volt Abigél: az a tanár, akit mindenki a legkevésbé tartott hősnek – Kőnig tanár úr. Gina más emberként hagyja el az iskolát, mint ahogy érkezett.' }
  ],
  szereplok: [
    { id: 'gina', n: 'Vitay Georgina (Gina)', rn: 'Gina', e: '👧', fo: true, cs: 0, r: 'főhős, kamasz lány', le: 'Elkényeztetett, szókimondó, de becsületes pesti lány, aki a Matulában felnő.' },
    { id: 'apa', n: 'Vitay tábornok', rn: 'Gina apja', e: '🎖️', cs: 0, r: 'Gina apja', le: 'Magas rangú katonatiszt, aki titokban veszélyes ügyön dolgozik.', sp: 'A háborúból való kiugrásért, az ellenállás oldalán tevékenykedik; ezért kell elrejtenie a lányát.' },
    { id: 'torma', n: 'Torma Gedeon', rn: 'Torma Gedeon', e: '📖', cs: 1, r: 'az intézet igazgatója', le: 'Tekintélyes, szigorú, de igazságos igazgató, aki ismeri Gina helyzetét.' },
    { id: 'konig', n: 'Kőnig tanár úr', rn: 'Kőnig', e: '🎻', fo: true, cs: 1, r: 'tanár', le: 'Látszólag gyenge, nevetséges, engedékeny tanár, akit a lányok nem vesznek komolyan.', sp: 'Valójában ő Abigél, a lányok titkos segítője, aki bátran dolgozik az ellenállásban.' },
    { id: 'zsuzsanna', n: 'Zsuzsánna testvér', rn: 'Zsuzsánna', e: '📏', cs: 1, r: 'tanárnő', le: 'Szigorú, következetes tanárnő, akitől a lányok tartanak.', sp: 'Kőnig tanár úr régóta szereti, de a veszély miatt távolságot tart tőle.' },
    { id: 'mici', n: 'Horn Mici', rn: 'Horn Mici', e: '🎂', cs: 2, r: 'látogató', le: 'Harsány, vidám hölgy, aki az igazgató névnapjára rengeteg süteménnyel érkezik, és felforgatja a szürke hétköznapokat.' },
    { id: 'osztaly', n: 'az osztálytársak', rn: 'osztálytársak', e: '👭', cs: 2, r: 'Gina osztálya', le: 'Összetartó lányközösség, saját szabályokkal és titkokkal; előbb kiközösítik, később befogadják Ginát.' },
    { id: 'tiszt', n: 'a fiatal tiszt', rn: 'a tiszt', e: '🎩', cs: 3, r: 'Gina régi ismerőse', le: 'Rokonszenves fiatalember, akiben Gina megbízott.', sp: 'A Matulában megjelenve el akarja vinni Ginát – rossz szándékkal.' },
    { id: 'abigelszobor', n: 'Abigél szobra', rn: 'Abigél szobra', e: '🗿', cs: 4, r: 'a kerti szobor', le: 'Régi nőalakos szobor az intézet kertjében; a lányok hagyománya szerint üzenetet lehet hagyni neki.' }
  ],
  kapcsolatok: [
    ['gina', 'apa', 'rokon', 'Apja, aki a lánya biztonsága érdekében a Matulába viszi.', 'apja'],
    ['gina', 'osztaly', 'barat', 'Előbb kiközösítik, később befogadják és megvédik.', 'osztálytársai'],
    ['gina', 'torma', 'egyeb', 'Az igazgató tudja, miért van Gina az intézetben.', 'igazgatója'],
    ['gina', 'konig', 'egyeb', 'Tanára – és titokban a segítője.', 'tanára'],
    ['konig', 'zsuzsanna', 'szerelem', 'Kőnig régóta szereti, de nem mutatja ki.', 'titkos szerelem'],
    ['gina', 'zsuzsanna', 'egyeb', 'Szigorú tanárnője.', 'tanárnője'],
    ['konig', 'abigelszobor', 'egyeb', 'A szobor mögött ő áll: ő „Abigél”.', 'ő Abigél'],
    ['gina', 'abigelszobor', 'egyeb', 'Bajban Abigélhez fordul.', 'üzen neki'],
    ['apa', 'torma', 'barat', 'Rábízza a lányát.', 'rábízza Ginát'],
    ['torma', 'mici', 'egyeb', 'Horn Mici az igazgató névnapjára érkezik.', 'névnapi vendég'],
    ['tiszt', 'gina', 'ellenseg', 'El akarja vinni Ginát az iskolából – rossz szándékkal.', 'veszélyt jelent'],
    ['konig', 'tiszt', 'ellenseg', 'Abigél segítsége meghiúsítja a tervét.', 'meghiúsítja']
  ],
  idovonal: [
    { t: 'A Matula kapujában', le: 'Gina apja magyarázat nélkül a vidéki intézetben hagyja lányát.', k: 0 },
    { t: 'Szigorú rend', le: 'Egyenruha, házirend, levelezési tilalom – Gina lázad.', k: 0 },
    { t: 'Kiközösítés', le: 'Egy meggondolatlan lépés miatt az osztály kiközösíti.', k: 1 },
    { t: 'Abigél legendája', le: 'Gina megismeri a kerti szobor titkát.', k: 1 },
    { t: 'Szökési kísérlet', le: 'Gina el akar szökni, de nem sikerül.', k: 2 },
    { t: 'Az apa vallomása', le: 'Gina megtudja, miért kell elrejtőznie.', k: 2 },
    { t: 'Újra az osztályban', le: 'Gina visszanyeri társai bizalmát.', k: 2 },
    { t: 'A tiszt látogatása', le: 'Valaki el akarja vinni Ginát; Abigél közbelép.', k: 3 },
    { t: 'Menekítés', le: 'Ginát biztonságba viszik; kiderül, ki Abigél.', k: 4 }
  ],
  helyszinek: [
    { n: 'A Matula', le: 'A református leánynevelő intézet beceneve: zárt, szigorú világ, amely a háború idején menedék is.' },
    { n: 'Árkod', le: 'Kitalált alföldi kisváros, az intézet otthona.' },
    { n: 'A kert és Abigél szobra', le: 'A lányok titkainak és reményeinek helye.' },
    { n: 'Budapest', le: 'Gina korábbi, szabad élete – a háború miatt elérhetetlenné válik.' }
  ],
  temak: [
    { n: 'Felnövés', le: 'Gina megtanulja, hogy a felelősség néha hallgatást és lemondást jelent.' },
    { n: 'Közösség és kirekesztés', le: 'Milyen kirekesztve lenni, és mit jelent valóban egy közösség tagjává válni.' },
    { n: 'Látszat és valóság', le: 'A legkevésbé hősnek látszó ember a legbátrabb; a megnyerő idegenben nem lehet megbízni.' },
    { n: 'Háború és erkölcs', le: 'A második világháború veszélyei között a jóság csendes, titkos tettekben él.' }
  ],
  motivumok: [
    { n: 'Abigél szobra', le: 'A remény, a titkos segítség és a gondoskodó felnőtt jelképe.' },
    { n: 'Az egyenruha', le: 'A beilleszkedés és a személyes szabadság elvesztésének jele.' },
    { n: 'A titok', le: 'Szinte mindenki titkot őriz: Gina, az apja, a tanárok, a lányok.' },
    { n: 'A kapu', le: 'A bezártság és a védelem kettős jelképe.' }
  ],
  ertelmezes: {
    iskolai: [
      'Hogyan változik Gina a regény elejétől a végéig?',
      'Miért nem mondja meg az apa rögtön az igazat? Helyesen dönt?',
      'Mit tanít a regény arról, hogy ne a látszat alapján ítéljünk meg valakit?',
      'Milyen szabályai vannak az osztály közösségének? Mit gondolsz róluk?'
    ],
    hatter: 'Szabó Magda 1970-ben írta a regényt, amely a második világháború utolsó szakaszában, 1943–1944-ben játszódik. A Matula alakjában a szerző saját debreceni, református iskolai élményei is megjelennek. A mű a háborús évekről úgy beszél a fiatal olvasóknak, hogy közben erkölcsi kérdéseket (bátorság, hallgatás, kiállás) állít középpontba.\n\nAz 1978-as tévésorozat országos népszerűséget hozott a regénynek.',
    poetika: 'Műfaja **ifjúsági regény** – lányregény, kalandregény és nevelődési regény (a főhős belső fejlődése) egyszerre. Az elbeszélés Gina nézőpontjához tapad, ezért az olvasó vele együtt fedezi fel a titkokat. A feszültséget a rejtély (ki Abigél?) tartja fenn a megfejtésig.',
    recepcio: 'A regény a legnépszerűbb magyar ifjúsági könyvek közé tartozik; tévésorozat és színpadi (zenés) feldolgozás is készült belőle.'
  },
  szerzo: { n: 'Szabó Magda', el: '1917–2007',
    le: 'Debrecenben született, tanárként is dolgozott. A 20. századi magyar próza egyik legolvasottabb szerzője: Az ajtó, a Für Elise, a Régimódi történet és ifjúsági regényei (Abigél, Tündér Lala) is tőle valók.',
    uni: 'Az ajtó számos nyelven megjelent, és nemzetközi elismerést hozott; műveinek központi kérdése a lélektani igazság, a családi múlt és a protestáns erkölcsiség.' },
  tudtad: [
    'A Matula mintájául részben a debreceni református Dóczy leánynevelő intézet szolgált, ahová Szabó Magda maga is járt.',
    'Az 1978-as tévésorozatot ma is sokan nézik; nagy szerepe volt abban, hogy a regény ennyire ismert lett.',
    'Szabó Magda 2007-ben halt meg, ezért művei még szerzői jogi védelem alatt állnak – ezért itt sem idézünk belőlük.',
    'Az író saját iskolai élményei is beépültek a regénybe.'
  ],
  kviz: [
    { q: 'Mi Gina teljes neve a regényben?', options: ['Vitay Georgina', 'Torma Georgina', 'Kőnig Georgina', 'Horn Georgina'], answer: 0, explain: 'Gina Vitay tábornok lánya.' },
    { q: 'Mi a Matula?', options: ['A vidéki református leánynevelő intézet beceneve', 'Gina budapesti iskolájának gúnyneve a diákok között', 'Az igazgató kutyája', 'A tanári kar szigorú házirendjének neve'], answer: 0, explain: 'Árkodon működő zárt leányintézet.' },
    { q: 'Ki Abigél a lányok hagyománya szerint?', options: ['Egy kerti szobor, amelynek bajban üzenni lehet', 'Az igazgató felesége', 'Egy titokzatos osztálytárs, aki álnéven segít', 'Egy régi diáklány szelleme, aki éjjel a folyosón jár'], answer: 0, explain: 'A szoborhoz fordulnak, aki segítséget kér.' },
    { q: 'Miért viszi Gina apja a lányát a Matulába?', options: ['Hogy elrejtse, mert maga veszélyes ügyön dolgozik', 'Büntetésből, mert az iskolában rosszul tanult és lázadozott', 'Mert ő maga hosszabb időre külföldre költözik', 'Mert Gina beteg'], answer: 0, explain: 'Az apa a háborúból való kiugrásért dolgozik; lánya élete veszélyben van.' },
    { q: 'Melyik háború idején játszódik a regény?', options: ['A második világháború idején', 'Az első világháború idején', 'Az 1848–49-es szabadságharc idején', 'A török háborúk idején'], answer: 0, explain: '1943–1944-ben játszódik.' },
    { q: 'Ki a Matula igazgatója?', options: ['Torma Gedeon', 'Kőnig tanár úr', 'Vitay tábornok', 'Horn Mici'], answer: 0, explain: 'A tekintélyes igazgató ismeri Gina helyzetét.' },
    { q: 'Kiről derül ki a regény végén, hogy ő Abigél?', options: ['Kőnig tanár úrról', 'Torma Gedeonról', 'Zsuzsánna testvérről', 'Horn Miciről'], answer: 0, explain: 'A látszólag gyenge tanár a legbátrabb segítő.' },
    { q: 'Mit tesznek az osztálytársak Ginával egy meggondolatlan lépése után?', options: ['Kiközösítik', 'Megválasztják osztálytitkárnak', 'Feljelentik az igazgatónál', 'Segítenek neki megszökni'], answer: 0, explain: 'Csak később nyeri vissza a bizalmukat.' },
    { q: 'Melyik évben jelent meg az Abigél?', options: ['1970', '1945', '1956', '1989'], answer: 0, explain: 'Szabó Magda 1970-ben adta ki.' },
    { q: 'Melyik városban született Szabó Magda?', options: ['Debrecenben', 'Budapesten', 'Szegeden', 'Nyíregyházán'], answer: 0, explain: 'A debreceni református iskolai élmények a regényben is megjelennek.' }
  ],
  lk: ['tortenelem/huszadik-szazad', 'magyar/irodalom-alapok'],
  iv: 'Német megszállás'
});
