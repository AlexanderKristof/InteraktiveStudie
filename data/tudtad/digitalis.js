/* Tudtad? – Digitális készségek (táblázat, e-mail, jelszó, biztonság). Formátum: js/tudtad.js */
STUDIE.addFacts([
  {
    id: 'dg-pontosvesszo', cat: 'informatika',
    q: 'a **magyar Excelben pontosvessző** választja el a függvény részeit, az angolban viszont vessző?',
    why: 'Magyarországon a **tizedesjel a vessző** (2,5), ezért a vessző nem lehet egyben elválasztójel is – így lett az elválasztó a pontosvessző: `=SZUM(A1;B1)`. Az angol nyelvű Excelben a tizedesjel a pont (2.5), az elválasztó a vessző: `=SUM(A1,B1)`.\n\nEzért nem működik elsőre egy angol nyelvű videóból kimásolt képlet. A **függvénynevek is lefordítva** szerepelnek: SUM = SZUM, AVERAGE = ÁTLAG, IF = HA, COUNT = DARAB, VLOOKUP = FKERES. A Google Táblázatokban viszont általában az angol függvényneveket kell használni.',
    links: ['lecke:digitalis/tablazat-alapok']
  },
  {
    id: 'dg-visicalc', cat: 'informatika',
    q: 'az első **táblázatkezelő program** személyi számítógépre, a **VisiCalc**, 1979-ben jelent meg – és sokan csak miatta vettek számítógépet?',
    why: 'A VisiCalcot Dan Bricklin és Bob Frankston írta az **Apple II** gépre. Addig a könyvelők papíron, ceruzával és radírral számolták újra a táblázatokat, ha egyetlen szám megváltozott. A VisiCalc ezt **egy pillanat alatt** megcsinálta.\n\nEz volt az egyik első „**gyilkos alkalmazás**”: olyan program, amely miatt az emberek megvették a hozzá való gépet. A mai Excel, LibreOffice Calc és Google Táblázatok ugyanerre az ötletre épülnek: cellák, képletek, automatikus újraszámolás.',
    links: ['lecke:digitalis/tablazat-alapok', 'lecke:informatika/szamitogep']
  },
  {
    id: 'dg-kukac', cat: 'informatika',
    q: 'az e-mail-címekben a **@ jelet** 1971-ben választották ki – mert szinte semmire nem használták?',
    why: 'Az első hálózati e-mailt **Ray Tomlinson** amerikai mérnök küldte 1971-ben, két egymás melletti számítógép között. Kellett egy jel, amely elválasztja a felhasználó nevét a gép nevétől – és ami biztosan nem szerepel senki nevében. Így esett a választás a billentyűzeten ritkán használt **@** jelre (angolul „at”, vagyis „-nál, -nél”).\n\nMagyarul **kukacnak** hívjuk, más nyelveken majomfarok, csiga, elefántormány vagy akár strudel is a neve.',
    links: ['lecke:digitalis/email']
  },
  {
    id: 'dg-spam-konzerv', cat: 'informatika',
    q: 'a kéretlen levél neve, a **spam**, egy **konzervhúsról** kapta a nevét?',
    why: 'A SPAM egy amerikai **sonkakonzerv** márkaneve. A brit **Monty Python** komikuscsoport 1970-es jelenetében egy kávézóban minden ételben SPAM van, és a vendégek egyre hangosabban, megállás nélkül éneklik: „Spam, spam, spam…”, amíg semmi mást nem lehet hallani.\n\nAz internet korai felhasználói erről nevezték el azokat a tömeges, kéretlen üzeneteket, amelyek ugyanígy „elnyomnak” minden mást. A magyar megfelelője a **levélszemét**.',
    links: ['lecke:digitalis/email']
  },
  {
    id: 'dg-123456', cat: 'informatika',
    q: 'évek óta a **„123456”** az egyik leggyakoribb jelszó a világon – és gépi próbálgatással **egy pillanat alatt** kitalálható?',
    why: 'Az ellopott jelszó-adatbázisok elemzései szerint a lista élén évről évre ugyanazok állnak: `123456`, `password`, `qwerty`, `111111` – magyar nyelvterületen a `jelszo` és a `szeretlek` is gyakori.\n\nA támadók **ezekkel kezdik** a próbálgatást, ezért egy ilyen jelszó szinte azonnal elbukik. A hossz sokkal többet számít, mint a bonyolultság: egy 4–5 véletlen szóból álló **jelmondat** (például „Kerti-törpe-pizzát-süt-este”) a mai gépekkel is évszázadok alatt sem törhető fel próbálgatással.\n\nA „P@ssw0rd!” típusú betűcserék sem segítenek sokat, mert ezeket a mintákat a programok is ismerik; a lehetséges kombinációk száma viszont a **hossztól** hatványozottan nő. Érdemes minden oldalra **más** jelszót használni (jelszókezelővel), és ahol lehet, bekapcsolni a **kétlépcsős azonosítást**.',
    links: ['lecke:digitalis/jelszavak', 'lecke:informatika/adatbiztonsag', 'lecke:rendszeruzem/biztonsag']
  },
  {
    id: 'dg-qwertz', cat: 'informatika',
    q: 'a magyar billentyűzeten a **Z és az Y helyet cserél** az angolhoz képest – ezért hívják QWERTZ-nek?',
    why: 'Az angol billentyűzet bal felső betűsora **QWERTY**, a magyar (és a német) **QWERTZ**: a magyarban sokkal gyakoribb a **z** betű (sz, zs, -hoz, -ről…), ezért az kényelmesebb helyre, a középső sorba került, az y pedig lent, a bal sarokba.\n\nEzért van, hogy angol billentyűzetre váltva a gép hirtelen „y”-t ír „z” helyett. A jelszavak között a `qwertz` és a `yxcvbnm` is gyakori – és ezért gyenge.',
    links: ['lecke:digitalis/jelszavak']
  },
  {
    id: 'dg-bcc', cat: 'informatika',
    q: 'ha egy körlevélben mindenki címét a „Címzett” mezőbe írod, **mindenki megkapja mindenki e-mail-címét** – ezért való a titkos másolat?',
    why: 'A **Címzett** és a **Másolat (Cc)** mezőben lévő címeket minden címzett látja. Egy 50 fős körlevélben így 50 ember e-mail-címe kerül ki mindenkihez – és ha bármelyiküknél egy kártevő ellopja a leveleket, a csalók mind az 50 címet megkapják.\n\nA **Titkos másolat (Bcc)** mezőbe írt címeket a többiek **nem látják**. Egy egyesület, iskola vagy cég számára a címek közszemlére tétele **adatvédelmi hiba** is lehet.',
    links: ['lecke:digitalis/email']
  }
]);
