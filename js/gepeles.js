/* Gépelés-tanuló – tízujjas gépírás magyar (QWERTZ, 102 billentyűs) kiosztáson.
 *   Oldal:  #/gepeles  (leckék)  ·  #/gepeles/<leckeId>  ·  #/gepeles/szabad (saját szöveg)  ·  #/gepeles/gyenge  ·  #/gepeles/statisztika
 * Kiosztás (xkb „hu”, 102 billentyű): a számsor 0 1 … 9 ö ü ó; felső sor q w e r t z u i o p ő ú; alapsor a s d f g h j k l é á ű;
 * alsó sor í y x c v b n m , . -  (Shift: § ' " + ! % / = ( ) Ö Ü Ó, illetve ? : _ ).
 * Tárolás: 'gepeles' → { pont, db, lec: { id: { lpm, acc, stars, db } }, miss: { betű: db }, hit: { betű: db }, hist: [ … ] } */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  /* ================= billentyűzet ================= */
  var ROWS = [
    [['0', '§'], ['1', "'"], ['2', '"'], ['3', '+'], ['4', '!'], ['5', '%'], ['6', '/'], ['7', '='], ['8', '('], ['9', ')'], ['ö', 'Ö'], ['ü', 'Ü'], ['ó', 'Ó']],
    [['q', 'Q'], ['w', 'W'], ['e', 'E'], ['r', 'R'], ['t', 'T'], ['z', 'Z'], ['u', 'U'], ['i', 'I'], ['o', 'O'], ['p', 'P'], ['ő', 'Ő'], ['ú', 'Ú']],
    [['a', 'A'], ['s', 'S'], ['d', 'D'], ['f', 'F'], ['g', 'G'], ['h', 'H'], ['j', 'J'], ['k', 'K'], ['l', 'L'], ['é', 'É'], ['á', 'Á'], ['ű', 'Ű']],
    [['í', 'Í'], ['y', 'Y'], ['x', 'X'], ['c', 'C'], ['v', 'V'], ['b', 'B'], ['n', 'N'], ['m', 'M'], [',', '?'], ['.', ':'], ['-', '_']]
  ];
  var FING = [
    ['L5', 'L5', 'L4', 'L3', 'L2', 'L2', 'R2', 'R2', 'R3', 'R4', 'R5', 'R5', 'R5'],
    ['L5', 'L4', 'L3', 'L2', 'L2', 'R2', 'R2', 'R3', 'R4', 'R5', 'R5', 'R5'],
    ['L5', 'L4', 'L3', 'L2', 'L2', 'R2', 'R2', 'R3', 'R4', 'R5', 'R5', 'R5'],
    ['L5', 'L5', 'L4', 'L3', 'L2', 'L2', 'R2', 'R2', 'R3', 'R4', 'R5']
  ];
  var FNAME = { L5: 'bal kisujj', L4: S.t('bal gyűrűsujj'), L3: S.t('bal középső ujj'), L2: S.t('bal mutatóujj'), R2: S.t('jobb mutatóujj'), R3: S.t('jobb középső ujj'), R4: S.t('jobb gyűrűsujj'), R5: 'jobb kisujj', T: S.t('hüvelykujj') };
  var CH = { ' ': { k: 'space', sh: false, f: 'T' } }; /* karakter → { k: billentyű, sh: kell-e Shift, f: ujj } */
  ROWS.forEach(function (row, r) { row.forEach(function (p, i) { var f = FING[r][i]; CH[p[0]] = { k: p[0], sh: false, f: f }; CH[p[1]] = { k: p[0], sh: true, f: f }; }); });
  function keyLabel(c) { return c === ' ' ? S.t('szóköz') : c; }

  /* ================= szókincs és szövegek (saját) ================= */
  var WORDS = ('fa fal falak had hal halak dal sas lakk kakas haj jaj sakk adj hadd kajak haladj kés fék jég kék dél fél lé hé szél' +
    ' ad akad adag dagad salak kalap lap dalol' +
    ' el ki ide le kel fej fejel jel jelek les lesel hegy hegyek ide is ilyen kis kifli hidegek' +
    ' rak ruha keres kereset sereg ura sarok erdei szeder rege' +
    ' tud tudja tea tej test tested zseb zaj zene zug zuhany ezer tiszta tetszik szeret szereti szakad haza' +
    ' ott olt orr okos olaj ok tojik oda dolog szoros toll fok fokos sor sors sport posta papa pap kapu kapa park pipa lapos poros' +
    ' van vagy mi mit milyen mama kalapom nevet vas ma most mozi vizet mese meseket bab bor borsot nap nem nyak kincs cica cukor ceruza' +
    ' vicc taxi xilofon fix index lexikon watt mondat jaj' +
    ' ír írni ív víz vízi hír hírek kísér' +
    ' ág ágy áll alma almát kár zár ház házak hát tál nyár szár ár év lány fiú tanár kártya állat' +
    ' fű tű műsor gyűrű betű keserű egyszerű fűz szűk' +
    ' tő nő kő ő őz erő idő három erős föld öt őt ük üt fül főz tör tőr új úr út kút húsz múlt fúj ól óra jó ló hó tó kór kóla hús húr' +
    ' tanul iskola könyv füzet ablak ajtó asztal szék kenyér tükör kert virág madár levél barát család anya apa testvér nagymama este reggel délben' +
    ' gyorsan lassan szép nagy kicsi piros zöld kék sárga fehér fekete meleg hideg vidám okos ügyes fáradt boldog' +
    ' megy jön lát hall olvas ír számol rajzol énekel fut úszik játszik főz eszik iszik alszik').split(/\s+/);
  WORDS = WORDS.filter(function (w, i) { return w && WORDS.indexOf(w) === i; });
  var KOTO = ['ide-oda', 'fekete-fehér', 'kék-zöld', 'piros-fehér', 'oda-vissza', 'le-fel', 'ki-be', 'testi-lelki', 'magyar-angol'];
  var NEVEK = ['Anna', 'Béla', 'Dóra', 'Eszter', 'Gábor', 'Hanna', 'Ilona', 'Kati', 'László', 'Márk', 'Noémi', 'Péter', 'Réka', 'Tamás', 'Zsófi',
    'Pécs', 'Győr', 'Eger', 'Szeged', 'Debrecen', 'Budapest', 'Tisza', 'Duna', 'Balaton', 'Mátra'];
  var MONDAT = {
    m1: ['Ma reggel esett az eső.', 'A macska az ablakban ül.', 'Holnap kirándulni megyünk.', 'Szeretek könyvet olvasni.', 'A busz hét órakor indul.', 'Péter a kertben dolgozik.',
      'Az ebéd már az asztalon van.', 'Télen hideg van, nyáron meleg.', 'A Duna Budapesten is átfolyik.', 'Ez a feladat nem is olyan nehéz.', 'Anna zöld sálat kötött.', 'Délután focizni megyünk a parkba.'],
    m2: ['Lassan járj, tovább érsz.', 'Ki korán kel, aranyat lel.', 'Sok kicsi sokra megy.', 'Addig üsd a vasat, amíg meleg.', 'Aki mer, az nyer.', 'Ajándék lónak ne nézd a fogát.',
      'Jó pap holtig tanul.', 'Ki mint vet, úgy arat.', 'Nem esik messze az alma a fájától.', 'Többet ésszel, mint erővel.', 'Lassú víz partot mos.', 'Mindenki a maga szerencséjének kovácsa.'],
    m3: ['A tízujjas gépírás lényege, hogy minden billentyűt mindig ugyanazzal az ujjaddal ütsz le. Eleinte lassú, de néhány hét gyakorlás után már nem kell a billentyűzetet nézned.',
      'Az ékezetes betűk a magyar írás fontos részei. Az ő és az ű hosszú magánhangzó, ezért nem írhatunk helyettük ö vagy ü betűt: az öt és az őt, vagy a tör és a tőr mást jelent.',
      'Gyakorolj inkább naponta tíz percet, mint hetente egyszer egy órát. A pontosság fontosabb a sebességnél: ha hibátlanul gépelsz, a gyorsaság magától jön.',
      'A billentyűzet középső sorában, az f és a j betűn kis kiemelkedés van. Ezt tapintással is érzed, így tudod, hol a helye a mutatóujjaidnak, és nem kell lenézned.'],
    szamszo: ['A vonat 8 óra 15 perckor indul a 3. vágányról.', 'Egy évben 12 hónap és 365 vagy 366 nap van.', 'A kosárban 7 alma és 12 szilva van.', 'A szobám 4 méter széles és 5 méter hosszú.',
      'A 2. emeleten lakunk, a 24-es ajtó mögött.', 'Egy óra 60 percből, egy perc 60 másodpercből áll.', 'Az osztályunkba 28 tanuló jár.', 'A víz 100 fokon forr, 0 fokon fagy meg.']
  };
  var SZABAD_MINTA = [
    ['Mese', 'Egyszer volt, hol nem volt, volt egyszer egy kis egér. Minden reggel elment a mezőre, és egy szem búzát vitt haza a kamrájába. Amikor beköszöntött a tél, neki volt a legtöbb élelme az egész erdőben.'],
    ['Tudomány', 'A Föld nagyjából egy év alatt kerüli meg a Napot, és körülbelül egy nap alatt fordul meg a tengelye körül. A tengely ferdesége miatt váltakoznak az évszakok.'],
    ['Pangramma', 'Árvíztűrő tükörfúrógép. Ebben a két szóban a magyar ábécé összes ékezetes magánhangzója szerepel: á, í, ű, ő, ü, ö, ú, ó és é.']
  ];

  /* leckék: [id, cím, új billentyűk] – a billentyűk halmozódnak */
  var GROUPS = [
    ['alap', S.t('🏠 Alapsor'), [['fj', S.t('f és j – a tapintópontok'), 'fj'], ['dk', S.t('d és k'), 'dk'], ['sl', S.t('s és l'), 'sl'], ['ae', S.t('a és é'), 'aé'], ['gh', S.t('g és h'), 'gh'], ['alapszo', S.t('Alapsor – szavak'), '']]],
    ['felso', S.t('⬆️ Felső sor'), [['ei', S.t('e és i'), 'ei'], ['ru', S.t('r és u'), 'ru'], ['tz', S.t('t és z'), 'tz'], ['wo', S.t('w és o'), 'wo'], ['qp', S.t('q és p'), 'qp'], ['felsoszo', S.t('Felső sor – szavak'), '']]],
    ['also', S.t('⬇️ Alsó sor'), [['vm', S.t('v és m'), 'vm'], ['bn', S.t('b és n'), 'bn'], ['cvesszo', S.t('c és vessző'), 'c,'], ['xpont', S.t('x és pont'), 'x.'], ['ykot', S.t('y és kötőjel'), 'y-'], ['ihosszu', 'í', 'í'], ['alsoszo', S.t('Alsó sor – szavak'), '']]],
    ['ekezet', S.t('✨ Ékezetes betűk'), [['aau', S.t('á és ű'), 'áű'], ['ouh', S.t('ő és ú'), 'őú'], ['oszam', S.t('ö, ü és ó (a számsorban)'), 'öüó'], ['ekezetszo', S.t('Ékezetek – szavak'), '']]],
    ['nagy', S.t('🔠 Nagybetűk'), [['shift', S.t('Shift – nagybetűk'), 'S'], ['nagyszo', S.t('Nevek és mondatkezdés'), '']]],
    ['szam', S.t('🔢 Számok és jelek'), [['szam1', '1 2 3 4 5', '12345'], ['szam2', '6 7 8 9 0', '67890'], ['jelek', S.t('! ? : és idézőjel'), '!?:"'], ['szamszo', S.t('Számok mondatokban'), '']]],
    ['mondat', S.t('📝 Mondatok'), [['m1', S.t('Rövid mondatok'), ''], ['m2', S.t('Közmondások'), ''], ['m3', S.t('Hosszabb szöveg'), '']]]
  ];
  var LESSONS = [], allow = '', shiftOn = false;
  GROUPS.forEach(function (g) {
    g[2].forEach(function (l) {
      var nk = l[2] === 'S' ? '' : l[2];
      if (l[2] === 'S') shiftOn = true;
      allow += nk;
      LESSONS.push({ id: l[0], cim: l[1], uj: l[2] === 'S' ? [] : nk.split(''), allow: allow, shift: shiftOn || l[2] === 'S', group: g[0], gcim: g[1], shiftLesson: l[2] === 'S' });
    });
  });
  function lessonById(id) { return LESSONS.filter(function (l) { return l.id === id; })[0]; }
  function nextLesson(id) { for (var i = 0; i < LESSONS.length - 1; i++) if (LESSONS[i].id === id) return LESSONS[i + 1]; return null; }

  function rng(seed) { var a = seed >>> 0 || 1; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pick(a, R) { return a[Math.floor(R() * a.length)]; }
  function shuffle(a, R) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function okWord(w, set) { for (var i = 0; i < w.length; i++) if (set.indexOf(w.charAt(i)) < 0) return false; return true; }
  function targetLen() { return S.level === 'egyetem' ? 200 : 120; }
  function cut(parts, sep, max) { var s = ''; for (var i = 0; i < parts.length; i++) { var n = s ? s + sep + parts[i] : parts[i]; if (n.length > max && s) break; s = n; } return s; }

  /* Gyakorlószöveg egy leckéhez (csak a már tanult billentyűkkel). */
  function genText(L, R) {
    var max = targetLen(), set = L.allow, i;
    if (MONDAT[L.id]) { var ms = shuffle(MONDAT[L.id].slice(), R); return L.id === 'm3' ? ms[0] : cut(ms, ' ', max); }
    var parts = [];
    /* 1. ráhangoló sor az új billentyűkkel */
    var nk = L.uj.filter(function (c) { return /[a-záéíóöőúüű]/.test(c); });
    if (L.id === 'szam1' || L.id === 'szam2') {
      var ds = L.uj;
      for (i = 0; i < 10; i++) { var len = 2 + Math.floor(R() * 3), g = ''; for (var k = 0; k < len; k++) g += pick(ds, R); parts.push(g); }
      var w0 = WORDS.filter(function (w) { return w.length <= 5; });
      for (i = 0; i < 4; i++) parts.push(pick(ds, R) + pick(ds, R) + ' ' + pick(w0, R));
      return cut(shuffle(parts, R), ' ', max);
    }
    if (L.id === 'jelek') {
      var base = WORDS.filter(function (w) { return w.length >= 3 && w.length <= 6; });
      var tpl = [function (a, b) { return cap(a) + '! ' + cap(b) + '?'; }, function (a, b) { return cap(a) + ': ' + b + '.'; }, function (a) { return '"' + cap(a) + '!"'; }, function (a, b) { return 'Mi ez? ' + cap(a) + ' ' + b + '.'; }];
      for (i = 0; i < 8; i++) parts.push(pick(tpl, R)(pick(base, R), pick(base, R)));
      return cut(parts, ' ', max);
    }
    if (L.id === 'szamszo') return cut(shuffle(MONDAT.szamszo.slice(), R), ' ', max);
    if (L.shiftLesson || L.id === 'nagyszo') {
      var nw = shuffle(NEVEK.slice(), R), ws = WORDS.filter(function (w) { return okWord(w, set); });
      for (i = 0; i < 12; i++) parts.push(i % 2 ? nw[i % nw.length] : (L.id === 'nagyszo' ? cap(pick(ws, R)) + ' ' + pick(ws, R) + '.' : cap(pick(ws, R))));
      return cut(parts, ' ', max);
    }
    if (nk.length) {
      var home = 'fjdksl'.split('').filter(function (c) { return set.indexOf(c) >= 0 && nk.indexOf(c) < 0; });
      nk.forEach(function (c) { parts.push(c + c + c); });
      parts.push(nk.join('') + nk.slice().reverse().join(''));
      for (i = 0; i < 3; i++) { var c1 = pick(nk, R), h1 = home.length ? pick(home, R) : pick(nk, R); parts.push(c1 + h1 + c1); parts.push(h1 + c1 + h1); }
    } else if (L.uj.length) {
      /* írásjel: vessző, pont, kötőjel */
      L.uj.forEach(function (c) { if (!/[a-záéíóöőúüű]/.test(c)) parts.push(c); });
    }
    var pool = WORDS.filter(function (w) { return okWord(w, set); }), fav = pool.filter(function (w) { return L.uj.some(function (c) { return w.indexOf(c) >= 0; }); });
    var words = [];
    for (i = 0; i < 18; i++) {
      var src = fav.length && (R() < 0.6 || !pool.length) ? fav : pool;
      if (src.length) words.push(pick(src, R));
      else { var w = ''; for (var j = 0; j < 3; j++) w += pick(set.split(''), R); words.push(w); }
    }
    /* írásjelek beszúrása, ha már tanultuk őket */
    if (set.indexOf(',') >= 0 || set.indexOf('.') >= 0 || set.indexOf('-') >= 0) {
      words = words.map(function (w, k) {
        if (set.indexOf('.') >= 0 && k % 6 === 5) return w + '.';
        if (set.indexOf(',') >= 0 && k % 4 === 2) return w + ',';
        if (set.indexOf('-') >= 0 && k % 7 === 3) { var hy = KOTO.filter(function (x) { return okWord(x, set + '-'); }); if (hy.length) return pick(hy, R); }
        return w;
      });
    }
    var drill = parts.join(' ');
    return (drill ? drill + ' ' : '') + cut(words, ' ', Math.max(40, max - drill.length - 1));
  }
  function cap(w) { return w.charAt(0).toUpperCase() + w.slice(1); }
  /* gyenge billentyűk gyakorlása */
  function weakKeys(d, k) {
    return Object.keys(d.miss || {}).filter(function (c) { return CH[c] && c !== ' '; }).map(function (c) {
      var m = d.miss[c], h = (d.hit && d.hit[c]) || 0; return { c: c, m: m, n: h, r: m / Math.max(1, h + m) };
    }).filter(function (x) { return x.m >= 2; }).sort(function (a, b) { return b.r - a.r || b.m - a.m; }).slice(0, k || 6);
  }
  function genWeak(keys, R) {
    var cs = keys.map(function (x) { return x.c.toLowerCase(); }), parts = [];
    cs.forEach(function (c) { parts.push(c + c + c); });
    var pool = WORDS.filter(function (w) { return cs.some(function (c) { return w.indexOf(c) >= 0; }); });
    for (var i = 0; i < 16 && pool.length; i++) parts.push(pick(pool, R));
    return cut(parts, ' ', targetLen() + 40);
  }
  /* saját szöveg tisztítása: tipográfiai jelek → billentyűzeten elérhetők */
  function clean(t) {
    return String(t || '').replace(/[„”“″]/g, '"').replace(/[’‘‚´`]/g, "'").replace(/[–—]/g, '-').replace(/…/g, '...').replace(/[ \t\r\n]+/g, ' ')
      .replace(/ {2,}/g, ' ').trim().slice(0, 2000);
  }

  /* ================= tárolás ================= */
  function db() { var d = S.store.get('gepeles', null) || {}; d.pont = d.pont || 0; d.db = d.db || 0; d.lec = d.lec || {}; d.miss = d.miss || {}; d.hit = d.hit || {}; d.hist = d.hist || []; return d; }
  function pts(x) { if (!(x > 0)) return 0; return Math.max(100, Math.min(10000, Math.round(x / 10) * 10)); }
  function fmtN(n) { var s = String(Math.round(n)); return s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s; }
  function fmtT(ms) { var s = Math.round(ms / 1000), m = Math.floor(s / 60); return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function pct(x) { return Math.round(x * 1000) / 10 + '%'; }

  /* ================= képernyő-billentyűzet ================= */
  function keyboardHtml() {
    var h = '<div class="gir-kb" aria-hidden="true">';
    ROWS.forEach(function (row, r) {
      h += '<div class="gir-row gir-r' + r + '">';
      if (r === 1) h += '<span class="gir-k gir-wide gir-mod">Tab</span>';
      if (r === 2) h += '<span class="gir-k gir-wide2 gir-mod">Caps</span>';
      if (r === 3) h += '<span class="gir-k gir-shift gir-mod gir-f-L5" data-k="shiftL">⇧ Shift</span>';
      row.forEach(function (p, i) {
        h += '<span class="gir-k gir-f-' + FING[r][i] + (r === 2 && (p[0] === 'f' || p[0] === 'j') ? ' gir-bump' : '') + '" data-k="' + esc(p[0]) + '"><small>' + esc(p[1] !== p[0].toUpperCase() ? p[1] : '') + '</small>' + esc(p[0]) + '</span>';
      });
      if (r === 0) h += '<span class="gir-k gir-wide gir-mod">⌫</span>';
      if (r === 1) h += '<span class="gir-k gir-mod gir-enter">↵</span>';
      if (r === 2) h += '<span class="gir-k gir-mod gir-enter2"></span>';
      if (r === 3) h += '<span class="gir-k gir-shift gir-shiftR gir-mod gir-f-R5" data-k="shiftR">⇧ Shift</span>';
      h += '</div>';
    });
    return h + S.t('<div class="gir-row gir-r4"><span class="gir-k gir-space gir-f-T" data-k="space">szóköz</span></div></div>');
  }
  function legendHtml() {
    return '<div class="gir-legend">' + ['L5', 'L4', 'L3', 'L2', 'R2', 'R3', 'R4', 'R5', 'T'].map(function (f) { return '<span><i class="gir-f-' + f + '"></i>' + FNAME[f] + '</span>'; }).join('') + '</div>';
  }
  function coarse() { try { return !!((window.matchMedia && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window && window.innerWidth < 900)); } catch (e) { return false; } }
  function phoneNote() { return coarse() ? S.t('<div class="note gir-phone"><b class="t">📱 Telefonon vagy?</b><p>A tízujjas gépírást fizikai billentyűzettel lehet igazán gyakorolni. Telefonon is kipróbálhatod (a képernyő-billentyűzet gombjaira koppintva vagy a saját billentyűzeteddel), de a legjobban számítógépen vagy tableten, csatlakoztatott billentyűzettel működik.</p></div>') : ''; }
  function crumbs(last) { return S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span>') + (last ? S.t('<a href="#/gepeles">Gépelés</a><span>›</span><span>') + esc(last) + '</span>' : S.t('<span>Gépelés</span>')) + '</nav>'; }

  /* ================= gépelő motor ================= */
  function trainer(main, o) {
    /* o: { id, cim, text, lesson, again() } */
    var text = o.text, N = text.length;
    main.innerHTML = crumbs(o.cim) + '<h1>⌨️ ' + esc(o.cim) + '</h1>' + phoneNote() +
      S.t('<div class="gir-stats" aria-live="off"><span>⏱ <b id="gir-t">0:00</b></span><span>⚡ <b id="gir-lpm">0</b> leütés/perc</span><span>📝 <b id="gir-wpm">0</b> szó/perc</span><span>🎯 <b id="gir-acc">100%</b></span><span>❌ <b id="gir-err">0</b></span></div>') +
      '<div class="gir-box card" id="gir-box" tabindex="-1"><div class="gir-text" id="gir-text">' + text.split('').map(function (c, i) { return '<span data-i="' + i + '"' + (c === ' ' ? ' class="sp"' : '') + '>' + esc(c) + '</span>'; }).join('') + '</div>' +
      S.t('<textarea id="gir-cap" class="gir-cap" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Gépelés ide"></textarea>') +
      S.t('<div class="gir-start" id="gir-start">👆 Kattints ide, tedd az ujjaidat az alapsorra (a s d f – j k l é), és kezdj gépelni!</div></div>') +
      '<p class="gir-next" id="gir-next" aria-live="polite"></p><div id="gir-warn"></div>' + keyboardHtml() + legendHtml() +
      S.t('<p class="row"><button type="button" class="btn" id="gir-restart">🔁 Újrakezdés</button><a class="btn" href="#/gepeles">📋 Leckék</a></p><div id="gir-res"></div>');
    var box = main.querySelector('#gir-box'), cap = main.querySelector('#gir-cap'), spans = main.querySelectorAll('#gir-text span'), kb = main.querySelector('.gir-kb');
    var G = { pos: 0, keys: 0, errs: 0, errAt: {}, t0: 0, done: false, miss: {}, hit: {}, composing: false, qwertyWarn: false };
    function kEl(k) { return kb.querySelector('[data-k="' + (k === ' ' ? 'space' : k).replace(/"/g, '\\"') + '"]'); }
    function mark() {
      kb.querySelectorAll('.next').forEach(function (x) { x.classList.remove('next'); });
      if (G.done) { main.querySelector('#gir-next').textContent = ''; return; }
      var c = text.charAt(G.pos), m = CH[c], nx = main.querySelector('#gir-next');
      if (spans[G.pos]) { spans[G.pos].classList.add('cur'); keepVisible(spans[G.pos]); }
      if (m) {
        var el = kEl(m.k); if (el) el.classList.add('next');
        var shSide = m.sh ? (m.f.charAt(0) === 'L' ? 'R' : 'L') : '';
        if (shSide) { var se = kEl(shSide === 'L' ? 'shiftL' : 'shiftR'); if (se) se.classList.add('next'); }
        nx.innerHTML = S.t('Következő: <kbd>') + esc(keyLabel(c)) + '</kbd> – ' + FNAME[m.f] + (shSide ? ' + ' + (shSide === 'L' ? 'bal' : 'jobb') + ' Shift (' + (shSide === 'L' ? 'bal' : 'jobb') + ' kisujj)' : '');
      } else nx.innerHTML = S.t('Következő: <kbd>') + esc(c) + S.t('</kbd> – ez a jel AltGr-rel vagy más módon írható be');
    }
    function keepVisible(sp) {
      var bt = box.querySelector('.gir-text'), top = sp.offsetTop - bt.offsetTop;
      if (top > bt.scrollTop + bt.clientHeight - 40 || top < bt.scrollTop) bt.scrollTop = Math.max(0, top - 30);
    }
    function stats() {
      var ms = G.t0 ? Date.now() - G.t0 : 0, min = ms / 60000, lpm = (min > 0.02 || (G.done && min > 0)) ? G.pos / min : 0, acc = G.keys ? (G.keys - G.errs) / G.keys : 1;
      return { ms: ms, lpm: lpm, wpm: lpm / 5, acc: acc };
    }
    function show() {
      var s = stats();
      main.querySelector('#gir-t').textContent = fmtT(s.ms);
      main.querySelector('#gir-lpm').textContent = Math.round(s.lpm);
      main.querySelector('#gir-wpm').textContent = Math.round(s.wpm);
      main.querySelector('#gir-acc').textContent = pct(s.acc);
      main.querySelector('#gir-err').textContent = G.errs;
    }
    function flash(k, good) { var el = kEl(k); if (!el) return; el.classList.remove('hitok', 'hitbad'); void el.offsetWidth; el.classList.add(good ? 'hitok' : 'hitbad'); }
    function press(ch) {
      if (G.done) return;
      if (!G.t0) { G.t0 = Date.now(); main.querySelector('#gir-start').hidden = true; }
      var want = text.charAt(G.pos), m = CH[want], lc = want.toLowerCase();
      G.keys++;
      if (ch === want) {
        spans[G.pos].classList.remove('cur'); spans[G.pos].classList.add(G.errAt[G.pos] ? 'fixed' : 'ok');
        G.hit[lc] = (G.hit[lc] || 0) + 1;
        if (m) flash(m.k, true);
        G.pos++;
        if (G.pos >= N) return end();
      } else {
        G.errs++; G.errAt[G.pos] = 1; spans[G.pos].classList.add('err');
        G.miss[lc] = (G.miss[lc] || 0) + 1;
        var mm = CH[ch]; if (mm) flash(mm.k, false);
      }
      mark(); show();
    }
    cap.addEventListener('compositionstart', function () { G.composing = true; });
    cap.addEventListener('compositionend', function (e) { G.composing = false; var v = e.data || cap.value; cap.value = ''; for (var i = 0; i < v.length; i++) press(v.charAt(i)); });
    cap.addEventListener('input', function () {
      if (G.composing) return;
      var v = cap.value; cap.value = '';
      for (var i = 0; i < v.length; i++) press(v.charAt(i) === '\n' ? ' ' : v.charAt(i));
    });
    cap.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' || e.key === 'Backspace' || e.key === 'Enter') e.preventDefault();
      /* angol (QWERTY) kiosztás felismerése: a fizikai Y helyén z-nek kellene lennie */
      if (!G.qwertyWarn && ((e.code === 'KeyY' && e.key === 'y') || (e.code === 'KeyZ' && e.key === 'z') || (e.code === 'Semicolon' && e.key === ';'))) {
        G.qwertyWarn = true;
        main.querySelector('#gir-warn').innerHTML = S.t('<div class="note warn"><b class="t">⚠️ Nem magyar kiosztás?</b><p>Úgy tűnik, a gépeden most angol (QWERTY) billentyűzetkiosztás van beállítva (a z és az y helyet cserél, és nincsenek ékezetes betűk). Állítsd át a rendszerben magyarra (Windows: Win + szóköz, macOS: a menüsor beviteli forrásai, Linux: a billentyűzet-beállítások).</p></div>');
      }
    });
    box.addEventListener('click', function () { cap.focus(); });
    kb.addEventListener('click', function (e) {
      var el = e.target.closest('.gir-k'); if (!el || !el.dataset.k) return;
      var k = el.dataset.k, want = text.charAt(G.pos);
      if (/^shift/.test(k)) return;
      if (k === 'space') press(' ');
      else { var m = CH[want]; press(m && m.k === k ? want : k); }
    });
    main.querySelector('#gir-restart').addEventListener('click', function () { o.again ? o.again() : trainer(main, o); });
    var timer = setInterval(function () { if (!document.body.contains(box)) { clearInterval(timer); return; } if (G.t0 && !G.done) show(); }, 500);
    function end() {
      G.done = true; clearInterval(timer); mark(); show();
      var s = stats(), d = db(), L = o.lesson, raw = N * s.acc * s.acc * (1 + Math.min(s.lpm, 600) / 150) * 1.5, p = pts(raw);
      var target = L && (L.group === 'mondat' || L.group === 'szam') ? 100 : 60;
      var stars = 1 + (s.acc >= 0.93 ? 1 : 0) + (s.acc >= 0.97 && s.lpm >= target ? 1 : 0);
      Object.keys(G.miss).forEach(function (c) { d.miss[c] = (d.miss[c] || 0) + G.miss[c]; });
      Object.keys(G.hit).forEach(function (c) { d.hit[c] = (d.hit[c] || 0) + G.hit[c]; });
      var rec = d.lec[o.id] || { lpm: 0, acc: 0, stars: 0, db: 0 }, newBest = s.lpm > rec.lpm && rec.db > 0;
      rec.db++; rec.lpm = Math.max(rec.lpm, Math.round(s.lpm)); rec.acc = Math.max(rec.acc, Math.round(s.acc * 1000) / 1000); rec.stars = Math.max(rec.stars, stars);
      d.lec[o.id] = rec; d.pont += p; d.db++;
      d.hist.push({ t: Date.now(), id: o.id, lpm: Math.round(s.lpm), acc: Math.round(s.acc * 1000) / 1000, n: N });
      if (d.hist.length > 60) d.hist = d.hist.slice(-60);
      S.store.set('gepeles', d);
      if (S.classEvent && p > 0) S.classEvent({ type: 'gepeles', gid: 'gepeles', tid: o.id, sn: S.t('⌨️ Gépelés'), tn: o.cim, score: p, correct: N, total: G.keys, ms: s.ms,
        label: '⌨️ ' + o.cim + ' – ' + Math.round(s.lpm) + S.t(' leütés/perc, ') + pct(s.acc), href: '#/gepeles' + (L ? '/' + L.id : '') });
      var bad = Object.keys(G.miss).sort(function (a, b) { return G.miss[b] - G.miss[a]; }).slice(0, 5);
      var nx = L ? nextLesson(L.id) : null;
      main.querySelector('#gir-res').innerHTML = '<div class="card pad gir-result" role="status"><div class="gir-big">' + '★★★'.slice(0, stars) + '<span class="gir-dim">' + '★★★'.slice(stars) + '</span> +' + fmtN(p) + S.t(' pont</div>') +
        '<div class="gir-rgrid"><div><b>' + Math.round(s.lpm) + S.t('</b><small>leütés/perc</small></div><div><b>') + Math.round(s.wpm) + S.t('</b><small>szó/perc</small></div><div><b>') + pct(s.acc) + S.t('</b><small>pontosság</small></div><div><b>') + fmtT(s.ms) + S.t('</b><small>idő</small></div></div>') +
        (newBest ? S.t('<p class="gir-rec">🏆 Új sebességrekord ebben a leckében!</p>') : '') +
        (bad.length ? S.t('<p>Ezeknél hibáztál a legtöbbet: ') + bad.map(function (c) { return '<kbd>' + esc(keyLabel(c)) + '</kbd> ×' + G.miss[c]; }).join(' ') + '</p>' : S.t('<p>🎯 Hibátlan! Szuper!</p>')) +
        S.t('<p class="muted">⭐ = teljesítve · ⭐⭐ = legalább 93% pontosság · ⭐⭐⭐ = legalább 97% pontosság és ') + target + S.t(' leütés/perc.</p>') +
        S.t('<p class="row"><button type="button" class="btn" id="gir-again">🔁 Még egyszer</button>') + (nx ? '<a class="btn primary" href="#/gepeles/' + nx.id + S.t('">Következő: ') + esc(nx.cim) + ' ➜</a>' : '') + S.t('<a class="btn" href="#/gepeles/statisztika">📊 Statisztika</a></p></div>');
      main.querySelector('#gir-again').addEventListener('click', function () { o.again ? o.again() : trainer(main, o); });
    }
    mark(); show();
    setTimeout(function () { if (!coarse()) cap.focus({ preventScroll: true }); }, 50);
    return true;
  }

  /* ================= oldalak ================= */
  function hub(main) {
    var d = db(), weak = weakKeys(d, 5), last = d.hist.slice(-1)[0];
    var rec = LESSONS.filter(function (l) { return !(d.lec[l.id] && d.lec[l.id].stars); })[0] || LESSONS[LESSONS.length - 1];
    main.innerHTML = crumbs('') + S.t('<h1>⌨️ Gépelés-tanuló</h1><p class="lead">Tízujjas gépírás magyar billentyűzeten – lépésről lépésre: alapsor, felső és alsó sor, ékezetek, nagybetűk, számok, végül egész mondatok.</p>') + phoneNote() +
      S.t('<div class="card pad gir-top"><div><b>Összes pontod: ') + fmtN(d.pont) + '</b><br><small class="muted">' + d.db + S.t(' gyakorlás') + (last ? S.t(' · legutóbb ') + last.lpm + S.t(' leütés/perc, ') + pct(last.acc) : '') + '</small></div>' +
      '<div class="row"><a class="btn primary" href="#/gepeles/' + rec.id + S.t('">▶ Folytatás: ') + esc(rec.cim) + S.t('</a><a class="btn" href="#/gepeles/szabad">✍️ Saját szöveg</a>') + (weak.length ? S.t('<a class="btn" href="#/gepeles/gyenge">🎯 Gyenge billentyűk</a>') : '') + '<a class="btn" href="#/gepeles/statisztika">📊 Statisztika</a></div></div>' +
      GROUPS.map(function (g) {
        return '<h2 class="gir-gh">' + g[1] + '</h2><div class="learn-grid gir-lessons">' + LESSONS.filter(function (l) { return l.group === g[0]; }).map(function (l) {
          var r = d.lec[l.id];
          return '<a class="card pad gir-lesson' + (l === rec ? ' rec' : '') + '" href="#/gepeles/' + l.id + '"><b>' + esc(l.cim) + '</b>' + (l.uj.length ? '<span class="gir-keys">' + l.uj.map(function (c) { return '<kbd>' + esc(c) + '</kbd>'; }).join('') + '</span>' : '') +
            '<small class="muted">' + (r ? '★★★'.slice(0, r.stars) + '<span class="gir-dim">' + '★★★'.slice(r.stars) + '</span> · ' + r.lpm + S.t(' leütés/perc · ') + pct(r.acc) : S.t('Még nem gyakoroltad')) + '</small></a>';
        }).join('') + '</div>';
      }).join('') +
      S.t('<div class="card pad gir-how"><h2>Így ülj és így tartsd a kezed</h2><ul><li>Bal kéz: <kbd>a</kbd> <kbd>s</kbd> <kbd>d</kbd> <kbd>f</kbd>, jobb kéz: <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd> <kbd>é</kbd> – ez az alapsor. Az <kbd>f</kbd> és a <kbd>j</kbd> kis kiemelkedését tapintással is megtalálod.</li>') +
      S.t('<li>Minden billentyűt mindig ugyanazzal az ujjaddal üss le – a színek mutatják, melyikkel. Ütés után az ujj visszatér az alapsorra.</li><li>A szóközt hüvelykujjal ütöd. Nagybetűnél a <b>másik</b> kéz kisujja nyomja a Shiftet.</li>') +
      S.t('<li>Ne nézz le a billentyűzetre – inkább a képernyőn kiemelt billentyűt figyeld. Előbb a pontosság, aztán a sebesség!</li></ul>') + legendHtml() + keyboardHtml() + '</div>' +
      (S.level === 'egyetem' ? S.t('<details class="card pad gir-uni"><summary>🎓 Mérés és ergonómia</summary><p>A sebességet <b>leütés/percben</b> mérjük: minden helyesen beírt karakter (a szóköz is) egy leütés. A <b>szó/perc</b> értéket a szokásos megállapodás szerint 5 leütés = 1 szó alapon számoljuk, így különböző hosszú szavakból álló szövegek is összevethetők. A pontosság a helyes leütések aránya az összes leütéshez képest; a hibát itt nem kell törölni, a helyes billentyűt kell leütnöd. Ergonómiai szempontból a csukló legyen egyenes, a könyök nagyjából derékszögben, a képernyő felső széle szemmagasságban; óránként tarts rövid szünetet.</p><p>A program a magyar 102 billentyűs QWERTZ kiosztást mutatja (pl. a <kbd>0</kbd> a számsor elején, az <kbd>í</kbd> a bal Shift mellett, az <kbd>ű</kbd> az <kbd>á</kbd> mellett). Kisebb, 101 billentyűs (ANSI) billentyűzeteken az <kbd>í</kbd> a számsor bal szélére, az <kbd>ű</kbd> az Enter fölé kerülhet.</p></details>') : '');
    return true;
  }
  function pageSzabad(main) {
    var saved = S.store.get('gepeles.sajat', '');
    main.innerHTML = crumbs(S.t('Saját szöveg')) + S.t('<h1>✍️ Szabad gyakorlás</h1><p class="lead">Másold be vagy írd be a saját szövegedet (például egy leckét, amit tanulnod kell), és gépeld le! Legfeljebb 2000 karakter.</p>') + phoneNote() +
      S.t('<div class="card pad"><textarea id="gir-own" class="gir-own" rows="6" maxlength="4000" placeholder="Ide írd vagy másold be a szöveget…">') + esc(saved) + '</textarea>' +
      S.t('<p class="row"><button type="button" class="btn primary" id="gir-go">▶ Gépelés indítása</button><span class="muted" id="gir-cnt"></span></p>') +
      S.t('<p class="muted">Vagy válassz mintaszöveget: ') + SZABAD_MINTA.map(function (m, i) { return '<button type="button" class="chip" data-m="' + i + '">' + esc(m[0]) + '</button>'; }).join(' ') + '</p>' +
      S.t('<p class="muted"><small>A „ és ” idézőjelet, a gondolatjelet és a hármaspontot a program billentyűzeten elérhető jelekre cseréli (" - ...).</small></p></div>');
    var ta = main.querySelector('#gir-own'), cnt = main.querySelector('#gir-cnt');
    function upd() { cnt.textContent = clean(ta.value).length + S.t(' karakter'); }
    ta.addEventListener('input', upd); upd();
    main.querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { ta.value = SZABAD_MINTA[+b.dataset.m][1]; upd(); }); });
    main.querySelector('#gir-go').addEventListener('click', function () {
      var t = clean(ta.value);
      if (t.length < 5) { cnt.textContent = S.t('Írj be legalább néhány szót!'); return; }
      S.store.set('gepeles.sajat', ta.value.slice(0, 4000));
      trainer(main, { id: 'sajat', cim: S.t('Saját szöveg'), text: t, again: function () { pageSzabad(main); } });
    });
    return true;
  }
  function pageStat(main) {
    var d = db(), keys = Object.keys(CH).filter(function (c) { return c === c.toLowerCase() && c !== ' '; });
    var rows = weakKeys(d, 12);
    main.innerHTML = crumbs(S.t('Statisztika')) + S.t('<h1>📊 Gépelési statisztika</h1>') +
      S.t('<div class="card pad"><h2>Hibás billentyűk</h2>') + (rows.length ? S.t('<p class="muted">A pirosabb billentyűnél gyakrabban hibáztál (hibák aránya az összes leütéshez képest).</p>') : S.t('<p class="muted">Még nincs elég adat – gyakorolj egy kicsit!</p>')) +
      '<div id="gir-heat">' + keyboardHtml() + '</div>' +
      (rows.length ? S.t('<table class="gir-tab"><thead><tr><th>Billentyű</th><th>Hibák</th><th>Helyes</th><th>Hibaarány</th><th>Ujj</th></tr></thead><tbody>') + rows.map(function (x) {
        return '<tr><td><kbd>' + esc(keyLabel(x.c)) + '</kbd></td><td>' + x.m + '</td><td>' + x.n + '</td><td>' + pct(x.r) + '</td><td>' + FNAME[CH[x.c].f] + '</td></tr>';
      }).join('') + S.t('</tbody></table><p class="row"><a class="btn primary" href="#/gepeles/gyenge">🎯 Gyakorlás a gyenge billentyűkkel</a></p>') : '') + '</div>' +
      S.t('<div class="card pad"><h2>Legutóbbi gyakorlások</h2>') + (d.hist.length ? '<div class="gir-hist">' + d.hist.slice(-20).map(function (h) {
        var mx = Math.max.apply(null, d.hist.slice(-20).map(function (x) { return x.lpm; })) || 1;
        return '<div class="gir-bar" title="' + h.lpm + S.t(' leütés/perc, ') + pct(h.acc) + '"><i style="height:' + Math.max(4, Math.round(h.lpm / mx * 100)) + '%"></i><small>' + h.lpm + '</small></div>';
      }).join('') + S.t('</div><p class="muted">Oszlopok: leütés/perc, időrendben (a legutóbbi 20).</p>') : S.t('<p class="muted">Még nincs gyakorlás.</p>')) +
      S.t('<p class="row"><button type="button" class="btn" id="gir-reset">🗑 Hibastatisztika törlése</button></p></div>');
    keys.forEach(function (c) {
      var el = main.querySelector('#gir-heat [data-k="' + c.replace(/"/g, '\\"') + '"]'); if (!el) return;
      var m = d.miss[c] || 0, h = d.hit[c] || 0, r = m / Math.max(1, m + h);
      if (m + h) { el.style.setProperty('--heat', Math.min(1, r * 4).toFixed(2)); el.classList.add('gir-heat'); el.title = m + S.t(' hiba / ') + (m + h) + S.t(' leütés'); }
    });
    main.querySelector('#gir-reset').addEventListener('click', function () { if (!confirm(S.t('Biztosan törlöd a hibastatisztikát?'))) return; var x = db(); x.miss = {}; x.hit = {}; S.store.set('gepeles', x); pageStat(main); });
    return true;
  }

  S.addRoute('gepeles', { title: S.t('Gépelés-tanuló'), nav: '', page: function (main, rest) {
    var id = rest && rest[0];
    if (!id) return hub(main);
    if (id === 'szabad') return pageSzabad(main);
    if (id === 'statisztika') return pageStat(main);
    if (id === 'gyenge') {
      var wk = weakKeys(db(), 6);
      if (!wk.length) { main.innerHTML = crumbs(S.t('Gyenge billentyűk')) + S.t('<h1>🎯 Gyenge billentyűk</h1><p>Még nincs elég adat. Gyakorolj néhány leckét, és itt a leggyakrabban elhibázott billentyűidre kapsz külön gyakorlatot.</p><p><a class="btn primary" href="#/gepeles">📋 Leckék</a></p>'); return true; }
      var runW = function () { trainer(main, { id: 'gyenge', cim: S.t('Gyenge billentyűk: ') + wk.map(function (x) { return x.c; }).join(' '), text: genWeak(wk, rng(Date.now())), again: runW }); return true; };
      return runW();
    }
    var L = lessonById(id);
    if (!L) return false;
    var run = function () { return trainer(main, { id: L.id, cim: L.cim, text: genText(L, rng(Date.now() ^ L.id.length)), lesson: L, again: run }); };
    return run();
  } });

  /* node-os ellenőrzéshez */
  S.gepeles = { ROWS: ROWS, CH: CH, LESSONS: LESSONS, genText: genText, clean: clean, rng: rng, WORDS: WORDS };
})();
