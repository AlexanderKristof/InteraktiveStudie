/* Irodalmi kalauz: Arany János – Toldi (saját összefoglaló) */
(window.STUDIE.irodalom = window.STUDIE.irodalom || []).push({
  id: 'toldi', sorrend: 20, cim: 'Toldi', rovidCim: 'Toldi',
  ev: '1846 (díjat nyert 1847-ben)', evSzam: 1846, mufaj: 'elbeszélő költemény',
  evfolyam: '5–6. évfolyam · kötelező', szakasz: '56', ikon: '💪', szin: '#b7791f', vedett: false,
  rovid: 'A hatalmas erejű Toldi Miklóst bátyja szolgasorban tartja. Egy véletlen gyilkosság után bujdosni kényszerül, de a király színe előtt bajvívásban bizonyítja, hogy igazi vitéz.',
  tagolasMegj: 'Az Előhang után a mű 12 énekből áll; a könnyebb áttekintésért néhol több éneket összevontunk.',
  tartalom: [
    { c: 'Előhang és I. ének', cim: 'A nyári mezőn', t: 'Tikkasztó nyári délután a pusztán: Toldi Miklós a béresekkel dolgozik. Arra vonul Laczfi nádor seregével, és utat kérdez Buda felé. Miklós egy kézzel emeli fel a nehéz szekérrudat, és azzal mutatja meg az irányt. A vitézek láttán fájón érzi: ő is ilyen szeretne lenni, de bátyja parasztsorban tartja.' },
    { c: 'II–III. ének', cim: 'György és a malomkő', t: 'Hazaérkezik Toldi György, a király udvarában forgolódó báty, katonáival. Lenézi és megalázza öccsét, az anyjuk szomorúan nézi a testvérek ellenségeskedését.\n\nGyörgy legényei csúfolják és dobálják Miklóst; ő dühében egy malomkövet hajít közéjük, és az egyiküket megöli. Akarata ellenére gyilkos lett: menekülnie kell.' },
    { c: 'IV–VI. ének', cim: 'Bujdosás', t: 'Miklós a nádasban rejtőzik, és önmagával vívódik. Éjszaka farkasok támadnak rá, de végez velük. Az öreg szolga, Bence felkeresi és élelmet visz neki.\n\nMiklós titokban hazalopózik, hogy elbúcsúzzon anyjától, majd útnak indul a király városa felé, hogy vitéz legyen.' },
    { c: 'VII–IX. ének', cim: 'Pesten', t: 'Pesten Miklós megfékez egy, a vágóhídról elszabadult, megvadult bikát. A pesti temetőben egy özvegy asszonnyal találkozik, akinek két fiát egy idegen, cseh vitéz ölte meg párviadalban; Miklós megígéri, hogy bosszút áll értük.\n\nGyörgy közben a királytól öccse birtokrészét kéri, mondván, hogy Miklós gyilkos és bujdosó. Bence anyja üzenetével és pénzével megtalálja Miklóst.' },
    { c: 'X–XI. ének', cim: 'A bajvívás', t: 'A cseh vitéz senkit sem talál, aki kiállna ellene. Miklós ismeretlen vitézként, sisakja alatt elrejtett arccal megy ki a Duna szigetére, és legyőzi a cseh bajnokot. A cseh kegyelmet kér, de alattomosan rátámad – ekkor Miklós végez vele.' },
    { c: 'XII. ének', cim: 'A király előtt', t: 'Nagy Lajos király színe elé viszik az ismeretlen győztest. Miklós felfedi kilétét, és bevallja tettét. A király megbocsát neki, és vitézei közé fogadja; György kapzsi terve kudarcot vall, és szégyenben marad.' }
  ],
  szereplok: [
    { id: 'miklos', n: 'Toldi Miklós', rn: 'Miklós', e: '💪', fo: true, cs: 0, r: 'főhős, a fiatalabb Toldi-fiú', le: 'Hatalmas erejű, jószívű, de hirtelen haragú ifjú. Vitéz szeretne lenni, bátyja azonban béresként tartja otthon.', sp: 'A cseh vitéz legyőzésével kivívja a király kegyét.' },
    { id: 'gyorgy', n: 'Toldi György', rn: 'György', e: '🦊', cs: 2, r: 'Miklós bátyja', le: 'Az udvarban forgolódó, irigy és kapzsi báty, aki öccse örökségére pályázik.', sp: 'Ármánykodása lelepleződik, a király előtt szégyenben marad.' },
    { id: 'anya', n: 'Miklós anyja', rn: 'anyja', e: '👩', cs: 0, r: 'özvegy anya', le: 'Mindkét fiát szereti, de Miklóst különösen félti. Fájdalommal nézi a testvérek viszályát.' },
    { id: 'bence', n: 'Bence', e: '🧓', cs: 1, r: 'a család öreg szolgája', le: 'Hű, gondoskodó öreg cseléd, aki Miklós mellett áll a bajban is.' },
    { id: 'laczfi', n: 'Laczfi nádor', rn: 'Laczfi', e: '🛡️', cs: 1, r: 'az ország nádora', le: 'Seregével vonul el a puszta mellett, és megcsodálja Miklós erejét.' },
    { id: 'lajos', n: 'Nagy Lajos király', rn: 'Lajos király', e: '👑', cs: 1, r: 'Magyarország királya', le: 'Igazságos uralkodó, aki megbecsüli a vitézséget.' },
    { id: 'cseh', n: 'a cseh vitéz', rn: 'cseh vitéz', e: '⚔️', cs: 3, r: 'idegen bajnok', le: 'Gőgös párbajhős, aki sorra legyőzi a magyar vitézeket.' },
    { id: 'ozvegy', n: 'az özvegy asszony', rn: 'özvegy', e: '🕯️', cs: 4, r: 'gyászoló anya', le: 'A pesti temetőben siratja két fiát, akiket a cseh vitéz ölt meg.' },
    { id: 'legenyek', n: 'György legényei', rn: 'legények', e: '🗡️', cs: 3, r: 'katonák', le: 'György kísérői; csúfolják és dobálják Miklóst.' }
  ],
  kapcsolatok: [
    ['miklos', 'gyorgy', 'rokon', 'Testvérek, de György lenézi, megalázza és ki akarja forgatni öccsét az örökségéből.', 'bátyja'],
    ['miklos', 'anya', 'rokon', 'Anya és fia; mély, kölcsönös szeretet köti össze őket.', 'anyja'],
    ['gyorgy', 'anya', 'rokon', 'Az idősebbik fiú.', 'anyja'],
    ['miklos', 'bence', 'barat', 'A hű szolga élelmet visz a bujdosónak, és anyja üzenetét is elviszi hozzá.', 'hű szolgája'],
    ['miklos', 'laczfi', 'egyeb', 'A nádor utat kérdez; Miklós egy kézzel emelt szekérrúddal mutatja az irányt.', 'útbaigazítja'],
    ['gyorgy', 'legenyek', 'egyeb', 'György katonái.', 'katonái'],
    ['miklos', 'legenyek', 'ellenseg', 'Csúfolják; a malomkő az egyiküket halálra sújtja.', 'csúfolják'],
    ['gyorgy', 'lajos', 'egyeb', 'Az udvarban szolgál; a királytól kéri öccse birtokát.', 'udvaronca'],
    ['ozvegy', 'cseh', 'ellenseg', 'A cseh vitéz megölte két fiát.', 'megölte fiait'],
    ['miklos', 'ozvegy', 'barat', 'Megígéri, hogy bosszút áll a fiaiért.', 'bosszút áll érte'],
    ['miklos', 'cseh', 'ellenseg', 'A Duna szigetén megvívnak; Miklós győz.', 'bajvívás'],
    ['miklos', 'lajos', 'barat', 'A király megbocsát neki, és vitézei közé fogadja.', 'kegyeibe fogadja']
  ],
  idovonal: [
    { t: 'Laczfi serege', l: 'I. ének', le: 'Miklós a szekérrúddal mutat utat a nádornak, és vitézi pályáról álmodik.', k: 0 },
    { t: 'György hazaér', l: 'II. ének', le: 'A báty megalázza Miklóst a saját házában.', k: 1 },
    { t: 'A malomkő', l: 'III. ének', le: 'A csúfolódó legények közé hajított kő egyiküket megöli; Miklós menekül.', k: 1 },
    { t: 'A nádasban', l: 'IV–V. ének', le: 'Bujdosás, vívódás, éjjel a farkasok; Bence élelmet hoz.', k: 2 },
    { t: 'Búcsú az anyától', l: 'VI. ének', le: 'Titokban hazalopózik, elbúcsúzik, majd útnak indul.', k: 2 },
    { t: 'A megvadult bika', l: 'VII–IX. ének', le: 'Pesten megfékezi a vágóhídról elszabadult bikát.', k: 3 },
    { t: 'Az özvegy a temetőben', l: 'VII–IX. ének', le: 'Megtudja, hogy a cseh vitéz ölte meg az asszony fiait, és bosszút fogad.', k: 3 },
    { t: 'György a királynál', l: 'VII–IX. ének', le: 'György öccse birtokát kéri a királytól.', k: 3 },
    { t: 'Bajvívás a szigeten', l: 'X–XI. ének', le: 'Ismeretlen vitézként legyőzi a cseh bajnokot.', k: 4 },
    { t: 'A király ítél', l: 'XII. ének', le: 'Lajos király megbocsát Miklósnak és vitézzé fogadja; György szégyenben marad.', k: 5 }
  ],
  helyszinek: [
    { n: 'A puszta és a Toldi-ház', le: 'A nyári alföldi táj, a béresek világa – Miklós itt érzi magát bezártnak.' },
    { n: 'A nádas', le: 'A bujdosás helye, ahol Miklós egyedül marad a lelkiismeretével.' },
    { n: 'Pest (vágóhíd, temető)', le: 'A nagyváros, ahol Miklós először mutatja meg erejét idegenek előtt.' },
    { n: 'A Duna szigete', le: 'A bajvívás helyszíne Buda és Pest között.' },
    { n: 'Buda, a királyi udvar', le: 'Itt dől el Miklós sorsa a király ítéletével.' }
  ],
  temak: [
    { n: 'Erő és erkölcs', le: 'Az erő önmagában veszélyes (a malomkő), értéke akkor van, ha jó ügyet szolgál.' },
    { n: 'Testvérviszály', le: 'György irigysége és kapzsisága szembeállítja a két testvért.' },
    { n: 'Bűn, bűnhődés, megbocsátás', le: 'Miklós vállalja tettét, vezekel érte, és a király megbocsát.' },
    { n: 'Anyai szeretet', le: 'Az anya és fia kapcsolata a mű legmélyebb érzelmi szála.' },
    { n: 'A tehetség útja', le: 'A rangján alul tartott ifjú kitörése a megérdemelt helyére.' }
  ],
  motivumok: [
    { n: 'A szekérrúd', le: 'Az erő első bemutatása – és a vágy jele: Miklós a sereg után néz.' },
    { n: 'A malomkő', le: 'Az ellenőrizetlen erő tragédiája.' },
    { n: 'A farkasok és a bika', le: 'A vadállatok legyőzése a hős erejét és bátorságát mutatja.' },
    { n: 'Az ismeretlen vitéz', le: 'A rejtett arcú hős népmesei és lovagi motívum: tettei előbb beszélnek, mint a neve.' }
  ],
  ertelmezes: {
    iskolai: [
      'Mi a különbség György és Miklós jelleme között? Gyűjts melléknevet mindkettőjükre!',
      'Bűnös-e Miklós a legény halálában? Hogyan viselkedik utána?',
      'Hogyan jelenik meg Miklós ereje a farkasok, a bika és a cseh vitéz legyőzésében?',
      'Figyeld meg az első ének tájleírását: milyen érzékekre hat (látás, hallás, hőség)?'
    ],
    hatter: 'Arany a **Kisfaludy Társaság** 1846-os pályázatára írta, amely népies, történeti hősről szóló elbeszélő költeményt kért. A mű 1847-ben díjat nyert; Petőfi lelkes verses levélben köszöntötte a szerzőt, és ebből életre szóló barátság lett. Forrása **Ilosvai Selymes Péter** 16. századi históriája Toldi Miklósról, aki valós, 14. századi személy volt Nagy Lajos korában.\n\nA Toldi egy trilógia első része: később a Toldi estéje és a Toldi szerelme is elkészült.',
    poetika: 'Műfaja **elbeszélő költemény**: Előhang és 12 ének. Verselése **felező tizenkettes**, nyolcsoros versszakokban, **páros rímekkel**. Arany elbeszélése tömör és képszerű: a tájleírások a lelkiállapotot is tükrözik, a népi nyelv és szólások pedig hitelesítik a világot.\n\nA szerkezet drámai ívű: a bűn – bujdosás – próbák – bajvívás sor fokozatosan emeli a hőst a király elé.',
    recepcio: 'A Toldi a magyar epikus költészet egyik alapműve; Arany ezzel vált országosan ismertté. Számtalan illusztrált kiadása, rajzfilm- és színpadi feldolgozása készült.'
  },
  szerzo: { n: 'Arany János', el: '1817–1882',
    le: 'Nagyszalontán született, szegény családban. Tanító, jegyző, később tanár és szerkesztő lett, majd a Magyar Tudományos Akadémia titkára. A magyar irodalom egyik legnagyobb epikus költője és nyelvművésze.',
    uni: 'Balladái (pl. a Szondi két apródja, A walesi bárdok) és a Toldi-trilógia mellett jelentős műfordító (Shakespeare, Arisztophanész). Kései ciklusa, az Őszikék a magyar líra egyik csúcsa.' },
  tudtad: [
    'Toldi Miklós valóban élt: a 14. században, Nagy Lajos király korában volt katona.',
    'Arany a pályázat révén ismerkedett meg Petőfivel – barátságuk a magyar irodalom egyik leghíresebb barátsága lett.',
    'A Toldi egy trilógia első része: a Toldi estéje az öreg hős haláláról, a Toldi szerelme a középső korszakáról szól.',
    'A mű első sorai a magyar tájköltészet egyik legismertebb nyári képét festik meg a tikkadt pusztáról.'
  ],
  kviz: [
    { q: 'Mivel mutat utat Toldi Miklós Laczfi nádor seregének?', options: ['Egy kézzel feltartott nehéz szekérrúddal', 'Egy lándzsával', 'A kardjával, magasra emelve mutatja az irányt', 'Egy faággal'], answer: 0, explain: 'Ezzel az erőmutatvánnyal kezdődik a mű.' },
    { q: 'Ki Toldi Miklós bátyja?', options: ['Toldi György', 'Toldi Lőrinc', 'Laczfi Endre', 'Toldi Bence'], answer: 0, explain: 'György irigy és kapzsi; az udvarban forgolódik.' },
    { q: 'Mivel öli meg Miklós véletlenül György egyik legényét?', options: ['Egy elhajított malomkővel', 'A szekérrúddal', 'Egy hosszú, nehéz vasvillával', 'Puszta ököllel'], answer: 0, explain: 'A csúfolódás feldühítette, a malomkő egyiküket halálra sújtotta.' },
    { q: 'Hol rejtőzik el Miklós a gyilkosság után?', options: ['A nádasban', 'A templomban', 'Egy barlangban', 'A pesti temetőben'], answer: 0, explain: 'A nádasban bujdosik, ide visz neki élelmet Bence.' },
    { q: 'Ki Bence a műben?', options: ['A Toldi család öreg, hű szolgája', 'György egyik katonája', 'A király hírnöke', 'Az özvegyasszony egyik életben maradt fia'], answer: 0, explain: 'Bence hűségesen kitart Miklós mellett.' },
    { q: 'Milyen állatot fékez meg Miklós Pesten?', options: ['Egy megvadult bikát', 'Egy medvét', 'Egy elszabadult lovat', 'Egy oroszlánt'], answer: 0, explain: 'A vágóhídról szabadult el a bika.' },
    { q: 'Kinek a fiait ölte meg a cseh vitéz?', options: ['Az özvegy asszonyét, akivel Miklós a temetőben találkozik', 'Laczfi nádorét, akinek seregét Miklós a Rákos mezején megtalálja', 'Bencéét', 'Miklós anyjáét'], answer: 0, explain: 'Az asszony két fiát gyászolja; Miklós bosszút ígér.' },
    { q: 'Ki uralkodik Magyarországon a Toldi történetében?', options: ['Nagy Lajos', 'Mátyás király', 'Szent István', 'IV. Béla'], answer: 0, explain: 'A történet a 14. században, Nagy Lajos korában játszódik.' },
    { q: 'Melyik 16. századi szerző históriája volt Arany forrása?', options: ['Ilosvai Selymes Péter', 'Tinódi Lantos Sebestyén', 'Balassi Bálint', 'Zrínyi Miklós'], answer: 0, explain: 'Ilosvai Selymes Péter írt históriát Toldi Miklósról.' },
    { q: 'Hány énekből áll a Toldi (az Előhangot nem számítva)?', options: ['12', '10', '15', '27'], answer: 0, explain: 'Előhang és 12 ének.' }
  ],
  lk: ['magyar/petofi-arany', 'magyar/irodalom-alapok'],
  iv: 'Az MTA alapítása – kezdődik a reformkor'
});
