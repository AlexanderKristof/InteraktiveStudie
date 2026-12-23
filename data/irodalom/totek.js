/* Irodalmi kalauz: Örkény István – Tóték (saját összefoglaló; a mű szerzői jogi védelem alatt áll, ezért nincs idézet) */
(window.STUDIE.irodalom = window.STUDIE.irodalom || []).push({
  id: 'totek', sorrend: 120, cim: 'Tóték', rovidCim: 'Tóték',
  ev: 'kisregény 1966, dráma 1967', evSzam: 1967, mufaj: 'groteszk dráma (tragikomédia)',
  evfolyam: '9–12. évfolyam · kötelező', szakasz: '912', ikon: '📦', szin: '#4a5568', vedett: true,
  rovid: 'Egy hegyi falu tűzoltóparancsnokának családja vendégül látja fiuk frontparancsnokát, az őrnagyot – és mindent megtesznek a kedvéért, egyre abszurdabb módon, míg a megalázott apa végül fellázad.',
  tagolasMegj: 'A cselekményt saját szavainkkal öt szakaszban foglaltuk össze; a dráma két részből áll.',
  tartalom: [
    { c: '1. szakasz', cim: 'Várakozás', t: 'A második világháború idején egy mátrai faluban, Mátraszentannán él Tót Lajos tűzoltóparancsnok feleségével, Mariskával és lányukkal, Ágikával. Fiuk, Gyula a keleti fronton szolgál. Levélben értesülnek, hogy Gyula parancsnoka, az őrnagy, hozzájuk jön pihenni. A család abban a hitben, hogy ezzel Gyulát védik, mindent elkövet, hogy a vendég jól érezze magát. (Az olvasó már tudja: Gyula közben elesett, de a hír nem jut el hozzájuk.)' },
    { c: '2. szakasz', cim: 'Az őrnagy', t: 'Megérkezik az őrnagy: a front miatt idegileg megviselt, álmatlan, kiszámíthatatlan ember. A család igyekszik alkalmazkodni minden kívánságához, szokásához és szeszélyéhez.' },
    { c: '3. szakasz', cim: 'Dobozolás', t: 'Az őrnagy éjszakánként dobozokat hajtogat, és a családnak is vele kell dolgoznia. Tót Lajos egyre fáradtabb, ingerültebb. Az őrnagy számára zavaró apróságok miatt Tótnak sorra le kell mondania saját szokásairól, testtartásáról, méltóságáról – a család mégis biztatja, hogy tűrjön, Gyula érdekében.' },
    { c: '4. szakasz', cim: 'A megaláztatás', t: 'Tót egyre képtelenebb helyzetekbe kényszerül, a falu pedig értetlenül figyeli a különös vendéget. Tót egyre nehezebben tűri, de a család és a körülmények mindig visszaterelik. Mire az őrnagy szabadsága lejár, és távozik, Tót teljesen megtört.' },
    { c: '5. szakasz', cim: 'A lázadás', t: 'Az őrnagy váratlanul visszatér, hogy tovább maradjon. Ekkor Tót Lajos, aki addig mindent eltűrt, végső, groteszk és erőszakos lázadással szabadul meg kínzójától. A mű tragikomikus vége egyszerre megrendítő és nevetséges.' }
  ],
  szereplok: [
    { id: 'tot', n: 'Tót Lajos', rn: 'Tót Lajos', e: '🚒', fo: true, cs: 0, r: 'tűzoltóparancsnok, a családapa', le: 'Egyszerű, szokásaihoz ragaszkodó falusi ember, akit a család a fia érdekében megaláztatások tűrésére biztat.', sp: 'A végén fellázad, és erőszakosan végez az őrnaggyal.' },
    { id: 'mariska', n: 'Tótné (Mariska)', rn: 'Mariska', e: '🍲', cs: 0, r: 'Tót felesége', le: 'Gondoskodó anya, aki mindent megtesz a fia védelmében – akár férje méltósága árán is.' },
    { id: 'agika', n: 'Ágika', e: '👧', cs: 0, r: 'Tóték lánya', le: 'Fiatal lány, aki szüleivel együtt igyekszik kedvében járni a vendégnek.' },
    { id: 'gyula', n: 'Tót Gyula', rn: 'Gyula', e: '🪖', cs: 0, r: 'Tóték fia, katona', le: 'A keleti fronton szolgál – a darabban csak levelekben és emlegetve van jelen.', sp: 'Már elesett, de családja nem tud róla.' },
    { id: 'ornagy', n: 'az őrnagy', rn: 'őrnagy', e: '🎖️', fo: true, cs: 3, r: 'Gyula frontparancsnoka', le: 'A front borzalmaitól megviselt, idegbeteg katonatiszt, aki a vendéglátó családot is a saját rendjéhez igazítja.' },
    { id: 'postas', n: 'a postás', rn: 'postás', e: '✉️', cs: 2, r: 'a falu postása', le: 'Különc falusi ember, akinek a hírek kézbesítése körüli furcsaságai miatt a rossz hírek nem érnek célba.' },
    { id: 'falu', n: 'a falu lakói', rn: 'a falu', e: '🏘️', cs: 2, r: 'mátraszentannaiak', le: 'Figyelik, kommentálják és utánozzák a Tót-házban zajló eseményeket.' }
  ],
  kapcsolatok: [
    ['tot', 'mariska', 'szerelem', 'Házastársak.', 'házastárs'],
    ['tot', 'agika', 'rokon', 'Apja.', 'apja'],
    ['tot', 'gyula', 'rokon', 'Apja.', 'apja'],
    ['mariska', 'gyula', 'rokon', 'Anyja – minden áldozatot érte hoz.', 'anyja'],
    ['mariska', 'agika', 'rokon', 'Anyja.', 'anyja'],
    ['ornagy', 'gyula', 'egyeb', 'Gyula frontparancsnoka.', 'parancsnoka'],
    ['ornagy', 'tot', 'ellenseg', 'Vendég és vendéglátó – az őrnagy egyre jobban uralma alá vonja és megalázza Tótot.', 'megalázza'],
    ['ornagy', 'mariska', 'egyeb', 'Mariska mindenben a kedvét keresi.', 'vendégük'],
    ['postas', 'gyula', 'egyeb', 'A Gyula haláláról szóló hír nem jut el a családhoz.', 'a hír'],
    ['falu', 'tot', 'egyeb', 'A falu figyeli Tót megaláztatását.', 'figyelik']
  ],
  idovonal: [
    { t: 'A levél', le: 'Tóték megtudják, hogy fiuk parancsnoka hozzájuk jön.', k: 0 },
    { t: 'Ami a hírből kimarad', le: 'Az olvasó tudja: Gyula már elesett.', k: 0 },
    { t: 'Megérkezik az őrnagy', le: 'A család minden kívánságát lesi.', k: 1 },
    { t: 'Éjszakai dobozolás', le: 'Mindenkinek dobozokat kell hajtogatnia.', k: 2 },
    { t: 'Tót lemond önmagáról', le: 'Sorra fel kell adnia szokásait és méltóságát.', k: 2 },
    { t: 'A falu szeme előtt', le: 'Tót egyre nehezebben tűri a megaláztatást.', k: 3 },
    { t: 'Az őrnagy távozik', le: 'Tót megtörve marad.', k: 3 },
    { t: 'A visszatérés', le: 'Az őrnagy váratlanul visszajön.', k: 4 },
    { t: 'A végső lázadás', le: 'Tót groteszk tettel szabadul meg kínzójától.', k: 4 }
  ],
  helyszinek: [
    { n: 'Mátraszentanna', le: 'Kis mátrai falu, messze a fronttól – a háború mégis betör a mindennapokba.' },
    { n: 'A Tót-ház', le: 'A család otthona, amely az őrnagy érkezésével a megaláztatás színterévé válik.' },
    { n: 'A front (a háttérben)', le: 'Csak emlegetve jelenik meg, de mindent meghatároz.' }
  ],
  temak: [
    { n: 'Hatalom és alávetettség', le: 'Hogyan lesz egy vendégből zsarnok, és hogyan válnak az emberek önként kiszolgálóvá?' },
    { n: 'Az emberi méltóság', le: 'Meddig lehet tűrni, és mi történik, ha valakitől mindent elvesznek?' },
    { n: 'A háború lélektana', le: 'A front borzalmai az őrnagyot és közvetve a családot is eltorzítják.' },
    { n: 'Hiábavaló áldozat', le: 'A család Gyuláért tűr – az olvasó tudja, hogy hiába.' }
  ],
  motivumok: [
    { n: 'A doboz', le: 'Az értelmetlen, gépies munka és a bezártság jelképe.' },
    { n: 'A tűzoltóság', le: 'Tót rangja és önbecsülése, amelyet fokozatosan elveszít.' },
    { n: 'A levél', le: 'A hírek, amelyek eljutnak – és amelyek nem.' }
  ],
  ertelmezes: {
    iskolai: [
      'Miért tűr Tót Lajos ilyen sokáig? Mit gondolsz a család viselkedéséről?',
      'Miért fontos, hogy az olvasó tudja: Gyula már nem él?',
      'Min nevetünk a darabban, és mikor fagy ránk a nevetés?',
      'Hogyan változik Tót a mű elejétől a végéig?'
    ],
    hatter: 'Örkény a második világháborút katonaként, majd szovjet hadifogságban élte át. A Tóték kisregényként 1966-ban, drámaként 1967-ben jelent meg, és a magyar színházi nyelv megújításának egyik kulcsműve lett. A mű az 1960-as évek magyar irodalmában a diktatúrák lélektanáról is áttételesen beszél: a kiszolgáltatottság és az önkéntes alávetés mechanizmusairól. 1969-ben Fábri Zoltán rendezett belőle filmet (Isten hozta, őrnagy úr!).',
    poetika: 'Műfaja **groteszk dráma** (tragikomédia): a komikus és a tragikus elemek elválaszthatatlanul keverednek. A **groteszk** lényege, hogy a hétköznapi helyzetek a végletekig fokozva abszurddá válnak, és a nevetés egyszerre félelmet is kelt. Az **abszurd dráma** hatása érződik, de Örkény világa a valóságból indul.\n\nA dramaturgiai irónia (az olvasó többet tud, mint a szereplők) végig fenntartja a feszültséget.',
    recepcio: 'A darabot számos országban bemutatták, és a magyar dráma egyik legtöbbet játszott alkotása. Örkény egypercesei mellett a Tóték és a Macskajáték a legismertebb művei.'
  },
  szerzo: { n: 'Örkény István', el: '1912–1979',
    le: 'Budapesten született. Gyógyszerészetet és vegyészetet tanult, a második világháborúban munkaszolgálatosként a frontra került, majd hadifogságba esett. A groteszk magyar mestere: Egyperces novellák, Tóték, Macskajáték, Pisti a vérzivatarban.',
    uni: 'Életműve a groteszk és az abszurd közép-európai változatának egyik legfontosabb példája; egypercesei a rövidpróza műfaját újították meg.' },
  tudtad: [
    'A Tóték előbb kisregény volt, és csak utána lett belőle dráma.',
    'A belőle készült filmet (Isten hozta, őrnagy úr!, 1969) Fábri Zoltán rendezte.',
    'Örkény István 1979-ben halt meg, ezért művei még szerzői jogi védelem alatt állnak – ezért itt sem idézünk belőlük.',
    'Örkény Egyperces novellái – rövid, csattanós, groteszk írások – a műfaj legismertebb magyar példái.'
  ],
  kviz: [
    { q: 'Mi Tót Lajos foglalkozása, illetve tisztsége a faluban?', options: ['Tűzoltóparancsnok', 'Községi bíró és postamester', 'Polgármester', 'Plébános'], answer: 0, explain: 'A tűzoltóság Tót büszkesége.' },
    { q: 'Ki érkezik Tótékhoz vendégségbe?', options: ['Fiuk frontparancsnoka, az őrnagy', 'Egy orosz tiszt', 'Gyula maga, sebesülten szabadságra', 'A megyei főispán'], answer: 0, explain: 'A család azt reméli, ezzel Gyulát védi.' },
    { q: 'Hol szolgál Tót Gyula?', options: ['A keleti fronton', 'Budapesten, a minisztériumban', 'Az olasz fronton', 'A falu tűzoltóságán'], answer: 0, explain: 'A második világháború keleti frontján.' },
    { q: 'Mit tud az olvasó, amit a Tót család nem?', options: ['Hogy Gyula már elesett', 'Hogy az őrnagy Gyula apja', 'Hogy Ágika férjhez ment', 'Hogy a háború már véget ért'], answer: 0, explain: 'A hír nem jut el a családhoz – ez a dramaturgiai irónia alapja.' },
    { q: 'Milyen éjszakai munkába vonja be az őrnagy a családot?', options: ['Dobozok hajtogatásába', 'Kötésbe', 'Levelek másolásába a frontra', 'Kenyérsütésbe'], answer: 0, explain: 'A dobozolás az értelmetlen, gépies munka jelképe.' },
    { q: 'Melyik faluban játszódik a történet?', options: ['Mátraszentannán', 'Szentkirályszabadján', 'Nagyfaluban', 'Árkodon'], answer: 0, explain: 'Kis mátrai falu, távol a fronttól.' },
    { q: 'Mi a Tóték műfaja drámaként?', options: ['Groteszk dráma (tragikomédia)', 'Történelmi tragédia (verses dráma)', 'Romantikus vígjáték', 'Népszínmű'], answer: 0, explain: 'A komikus és a tragikus elválaszthatatlanul keveredik.' },
    { q: 'Ki Tót Lajos felesége?', options: ['Mariska', 'Ágika', 'Iluska', 'Melinda'], answer: 0, explain: 'Ágika a lányuk.' },
    { q: 'Mi a Tóték alapján készült film címe?', options: ['Isten hozta, őrnagy úr!', 'Macskajáték', 'A tanú', 'A Pál utcai fiúk című film'], answer: 0, explain: 'Fábri Zoltán rendezte 1969-ben.' },
    { q: 'Melyik műfaj fűződik még szorosan Örkény nevéhez?', options: ['Az egyperces novella', 'A verses történelmi eposz', 'A ballada', 'A szonett'], answer: 0, explain: 'Az Egyperces novellák a rövidpróza megújítói.' }
  ],
  lk: ['tortenelem/huszadik-szazad', 'magyar/irodalom-alapok'],
  iv: 'Magyarország belép a háborúba'
});
