/* Szakmai szimulátorok.
 * Útvonalak:  #/szakmasim  ·  #/szakmasim/villany  (villanyszerelői mérés multiméterrel)
 *             #/szakmasim/obd  (OBD-II hibakód-olvasó, döntési fa)  ·  #/szakmasim/vitalis  (ápolói vitális paraméterek, NEWS2)
 * Oktatási szimulációk: egyszerűsített modellek, nem helyettesítik a szakmai képzést, a gyártói utasítást vagy a klinikai protokollt.
 * Ha az osztályterem elérhető (S.classEvent), minden eset végén eseményt küld. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  function uni() { return S.level === 'egyetem'; }
  function crumbs(last) {
    return S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span>') + (last ? S.t('<a href="#/szakmasim">Szakmai szimulátorok</a><span>›</span><span>') + esc(last) + '</span>' : S.t('<span>Szakmai szimulátorok</span>')) + '</nav>';
  }
  function r10(x) { return Math.max(0, Math.round(x / 10) * 10); }
  function fmtN(n) { return Math.round(n).toLocaleString(S.locale || 'hu-HU'); }
  function done(key, id, pts) {
    var d = S.store.get('szakmasim', {}); d[key] = d[key] || {};
    var prev = d[key][id] || 0; if (pts > prev) d[key][id] = pts; S.store.set('szakmasim', d);
    return prev;
  }
  function best(key) { return (S.store.get('szakmasim', {}) || {})[key] || {}; }
  function ev(o) { if (S.classEvent && o.score > 0) S.classEvent(o); }
  function trouble(id) { var t = S.troubles && S.troubles[id]; return t && t.lessons && t.lessons[0] ? '<a class="chip" href="#/lecke/' + t.lessons[0] + S.t('">🛠️ Hibakereső: ') + esc(t.title) + '</a>' : ''; }

  /* ======================================================================
   * (a) VILLANYSZERELŐI MÉRÉS – egyszerű csomóponti potenciálszámítás
   * ====================================================================== */
  var PTS = {
    L1: [120, 140, S.t('L1 – a kismegszakító kimenete')], NS: [190, 222, S.t('N sín (elosztó)')], PES: [190, 272, S.t('PE sín (elosztó)')],
    K1: [290, 60, S.t('Kapcsoló bemenete')], K2: [350, 60, S.t('Kapcsoló kimenete')], LL: [430, 60, S.t('Lámpa L kapcsa')], LN: [510, 60, S.t('Lámpa N kapcsa')],
    AL: [345, 240, S.t('Dugalj L kapocs')], AN: [345, 265, S.t('Dugalj N kapocs')], APE: [345, 290, S.t('Dugalj PE kapocs')]
  };
  var CLAMPS = [['br', S.t('L vezeték a kismegszakító után')], ['wAN', S.t('Dugalj N vezetéke')], ['wAPE', S.t('Dugalj PE vezetéke')], ['wLN', S.t('Lámpa N vezetéke')]];
  var RLAMP = 529, RKET = 26.45;
  function baseEdges(st) {
    var e = [
      { id: 'bond', a: 'NS', b: 'PES', r: 0.01 },
      { id: 'wAL', a: 'L1', b: 'AL', r: 0.2 }, { id: 'wAN', a: 'NS', b: 'AN', r: 0.2 }, { id: 'wAPE', a: 'PES', b: 'APE', r: 0.2 },
      { id: 'wK1', a: 'L1', b: 'K1', r: 0.2 }, { id: 'wK2', a: 'K2', b: 'LL', r: 0.2 }, { id: 'lamp', a: 'LL', b: 'LN', r: RLAMP }, { id: 'wLN', a: 'LN', b: 'NS', r: 0.2 }
    ];
    if (st.br && st.fi) e.push({ id: 'br', a: 'LS', b: 'L1', r: 0.01 });
    if (st.sw) e.push({ id: 'sw', a: 'K1', b: 'K2', r: 0.01 });
    if (st.ket) e.push({ id: 'ket', a: 'AL', b: 'AN', r: RKET });
    return e;
  }
  function solve(edges, fixed) {
    var nodes = {}; edges.forEach(function (x) { nodes[x.a] = 1; nodes[x.b] = 1; }); Object.keys(fixed).forEach(function (k) { nodes[k] = 1; });
    var un = Object.keys(nodes).filter(function (k) { return !(k in fixed); }), idx = {}, n = un.length, i, j, k;
    un.forEach(function (k2, q) { idx[k2] = q; });
    var M = []; for (i = 0; i < n; i++) { M.push([]); for (j = 0; j <= n; j++) M[i].push(0); M[i][i] = 1e-12; }
    edges.forEach(function (x) {
      if (!isFinite(x.r)) return;
      var g = 1 / x.r, ia = idx[x.a], ib = idx[x.b];
      if (ia != null) { M[ia][ia] += g; if (ib != null) M[ia][ib] -= g; else M[ia][n] += g * fixed[x.b]; }
      if (ib != null) { M[ib][ib] += g; if (ia != null) M[ib][ia] -= g; else M[ib][n] += g * fixed[x.a]; }
    });
    for (i = 0; i < n; i++) {
      var p = i; for (k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
      var t = M[i]; M[i] = M[p]; M[p] = t;
      for (k = i + 1; k < n; k++) { var f = M[k][i] / M[i][i]; if (!f) continue; for (j = i; j <= n; j++) M[k][j] -= f * M[i][j]; }
    }
    var x = new Array(n);
    for (i = n - 1; i >= 0; i--) { var s = M[i][n]; for (j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
    var V = Object.assign({}, fixed); un.forEach(function (k2) { V[k2] = x[idx[k2]]; });
    return V;
  }
  function curOf(edges, V, id) { var e = edges.filter(function (x) { return x.id === id; })[0]; return e && isFinite(e.r) ? Math.abs((V[e.a] || 0) - (V[e.b] || 0)) / e.r : 0; }
  var FAULTS = [['n-dugalj', S.t('Szakadt (laza) N vezeték a dugaljnál')], ['pe-dugalj', S.t('Szakadt védővezető (PE) a dugaljnál')], ['izzo', S.t('Kiégett fényforrás (izzó)')], ['kapcsolo', S.t('Hibás, nem záró lámpakapcsoló')],
    ['lampa-vezetek', S.t('Szakadt / laza vezeték a kapcsoló és a lámpa között')], ['zarlat', S.t('Zárlat (L–N) a dugaljkörben')], ['szigeteles', S.t('Szigetelési hiba (L–PE) a dugaljkörben')], ['kismegszakito', S.t('Hibás kismegszakító')]];
  function setR(e, id, r) { e.forEach(function (x) { if (x.id === id) x.r = r; }); return e; }
  var VCASES = [
    { id: 'n', title: S.t('A vízforraló nem működik'), sym: S.t('A konyhai dugaljba dugott vízforraló nem melegít, a lámpa ugyanazon a körön rendben világít. A kismegszakító bekapcsolva.'), st: { br: 1, fi: 1, sw: 1, ket: 1 }, mod: function (e) { return setR(e, 'wAN', Infinity); }, ok: 'n-dugalj',
      ex: S.t('Feszültség alatt a dugaljban **L–PE között 230 V**, de **L–N között ~0 V** – az N kapocs „lóg”. Feszültségmentesítés után – a vízforralót kihúzva, hogy ne mérj „körbe” rajta keresztül – az N kapocs és az N sín között **szakadást (OL)** mérsz. Javítás: a laza N bekötés meghúzása, a sérült ér cseréje.') },
    { id: 'pe', title: S.t('Gyanús védőérintkező'), sym: S.t('Felülvizsgálatot végzel. A dugaljban minden fogyasztó működik, de ellenőrizned kell a védővezetőt is.'), st: { br: 1, fi: 1, sw: 1, ket: 0 }, mod: function (e) { return setR(e, 'wAPE', Infinity); }, ok: 'pe-dugalj',
      ex: S.t('A dugaljban **L–N = 230 V**, de **L–PE ~0 V**: a védőérintkező nincs összekötve a PE sínnel. Feszültségmentes állapotban a PE kapocs és a PE sín között **OL**. Ez életveszélyes hiba: egy fémházas készülék testzárlatakor nem old le a védelem. A valós felülvizsgálatot erre jogosult szakember, szabványos műszerekkel végzi.') },
    { id: 'izzo', title: S.t('Nem ég a lámpa (1)'), sym: S.t('A szobában a lámpa nem világít, pedig a kapcsoló bekapcsolt állásban van. A dugalj működik.'), st: { br: 1, fi: 1, sw: 1, ket: 0 }, mod: function (e) { return setR(e, 'lamp', Infinity); }, ok: 'izzo',
      ex: S.t('A lámpa kapcsain (LL–LN) **230 V** van, mégsem világít → maga a fényforrás hibás. Feszültségmentesen a lámpa két kapcsa között **OL** (szakadt izzószál).') },
    { id: 'kapcs', title: S.t('Nem ég a lámpa (2)'), sym: S.t('A lámpa nem világít. Az izzót már kicserélték egy biztosan jóra, de így sem világít. A dugalj működik.'), st: { br: 1, fi: 1, sw: 1, ket: 0 }, mod: function (e) { return e.filter(function (x) { return x.id !== 'sw'; }); }, ok: 'kapcsolo',
      ex: S.t('Bekapcsolt kapcsolónál a **kapcsoló két kapcsa (K1–K2) között 230 V** mérhető – ez azt jelenti, hogy a kapcsoló nyitva van. Jó, zárt kapcsolón ~0 V esik. Feszültségmentesen a bekapcsolt kapcsolón **OL** (nincs folytonosság).') },
    { id: 'vez', title: S.t('Nem ég a lámpa (3)'), sym: S.t('A lámpa nem világít, az izzó új, a kapcsoló a mérések szerint rendben lehet. A dugalj működik.'), st: { br: 1, fi: 1, sw: 1, ket: 0 }, mod: function (e) { return setR(e, 'wK2', Infinity); }, ok: 'lampa-vezetek',
      ex: S.t('A kapcsoló kimenetén (K2–N) **230 V** van, a lámpa L kapcsán (LL–N) viszont **~0 V**. A hiba a kettő közötti vezetékben (laza kötés, szakadt ér) van. Feszültségmentesen K2–LL között **OL**.') },
    { id: 'zarlat', title: S.t('Leold a kismegszakító'), sym: S.t('A kör kismegszakítója bekapcsoláskor azonnal leold – akkor is, ha a dugaljból mindent kihúztak.'), st: { br: 0, fi: 1, sw: 0, ket: 0 }, mod: function (e) { e.push({ id: 'short', a: 'AL', b: 'AN', r: 0.05 }); return e; }, ok: 'zarlat',
      ex: S.t('Feszültségmentes körön az **L–N ellenállás nagyon kicsi (~0,5 Ω)**, pedig semmi sincs bedugva és a lámpa kikapcsolt. A dugalj L–N kapcsán is ~0,5 Ω → zárlat a dugaljkörben (pl. becsípődött vezeték). A kismegszakító nem hibás: épp a dolgát végzi.') },
    { id: 'fi', title: S.t('Leold az áramvédő (FI)'), sym: S.t('Bekapcsoláskor nem a kismegszakító, hanem az áramvédő kapcsoló (FI) old le. Semmi sincs a dugaljba dugva.'), st: { br: 0, fi: 1, sw: 0, ket: 0 }, mod: function (e) { e.push({ id: 'leak', a: 'AL', b: 'APE', r: 2000 }); return e; }, ok: 'szigeteles',
      ex: S.t('Feszültségmentes körön **L–PE között kb. 2 kΩ** mérhető (egészséges körön OL). Ezen át bekapcsoláskor kb. 115 mA folyna a védővezetőbe – ezt érzékeli a 30 mA-es FI. A valós szigetelésvizsgálat szigetelésellenállás-mérővel (pl. 500 V-os vizsgálófeszültséggel) történik; a multiméter csak a durva hibát mutatja.') }
  ];
  function circuitSvg(st, sel, V, powered) {
    var lampOn = powered && V && Math.abs((V.LL || 0) - (V.LN || 0)) > 150;
    var o = S.t('<svg class="ss-circ" viewBox="0 0 560 320" role="img" aria-label="Kapcsolási rajz: elosztó, lámpakör kapcsolóval és dugalj">') +
      S.t('<rect x="10" y="20" width="195" height="290" rx="10" class="ss-box"/><text x="22" y="40" class="ss-t">Elosztó</text>') +
      '<rect x="40" y="56" width="70" height="34" rx="5" class="ss-dev' + (st.fi ? ' on' : ' off') + S.t('"/><text x="75" y="78" text-anchor="middle" class="ss-t s">FI 30 mA</text>') +
      '<rect x="40" y="120" width="70" height="40" rx="5" class="ss-dev' + (st.br && st.fi ? ' on' : ' off') + '"/><text x="75" y="145" text-anchor="middle" class="ss-t s">B16 ' + (st.br ? 'BE' : 'KI') + '</text>' +
      '<path d="M75 20 L75 56 M75 90 L75 120" class="ss-w l"/><path d="M110 140 L120 140" class="ss-w l"/>' +
      S.t('<rect x="30" y="216" width="170" height="12" rx="3" class="ss-bar n"/><text x="36" y="211" class="ss-t s">N sín</text>') +
      S.t('<rect x="30" y="266" width="170" height="12" rx="3" class="ss-bar pe"/><text x="36" y="261" class="ss-t s">PE sín</text>') +
      '<path d="M120 140 L300 140 L300 240 L345 240" class="ss-w l"/><path d="M250 140 L250 60 L290 60" class="ss-w l"/>' +
      '<path d="M200 222 L280 222 L280 265 L345 265" class="ss-w n"/><path d="M200 272 L200 290 L345 290" class="ss-w pe"/>' +
      '<path d="M350 60 L430 60" class="ss-w l"/><path d="M510 60 L540 60 L540 12 L215 12 L215 222 L200 222" class="ss-w n"/>' +
      '<path d="M290 60 L' + (st.sw ? '350 60' : '343 40') + S.t('" class="ss-w sw"/><text x="320" y="88" text-anchor="middle" class="ss-t s">kapcsoló ') + (st.sw ? 'BE' : 'KI') + '</text>' +
      '<circle cx="470" cy="60" r="24" class="ss-lamp' + (lampOn ? ' on' : '') + '"/><path d="M453 43 L487 77 M487 43 L453 77" class="ss-w x"/><path d="M430 60 L446 60 M494 60 L510 60" class="ss-w l"/>' +
      '<rect x="345" y="222" width="110" height="86" rx="10" class="ss-sock"/><circle cx="420" cy="265" r="26" class="ss-face"/><circle cx="410" cy="265" r="4" class="ss-hole"/><circle cx="430" cy="265" r="4" class="ss-hole"/><rect x="417" y="238" width="6" height="8" class="ss-pe"/><rect x="417" y="284" width="6" height="8" class="ss-pe"/>' +
      (st.ket ? S.t('<text x="420" y="318" text-anchor="middle" class="ss-t s">☕ vízforraló bedugva</text>') : '');
    Object.keys(PTS).forEach(function (k) {
      var p = PTS[k], cls = sel.r === k ? ' red' : sel.b === k ? ' blk' : '';
      o += '<g class="ss-pt' + cls + '" data-pt="' + k + '" tabindex="0" role="button" aria-label="' + esc(p[2]) + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="11"/>' + (k.charAt(0) === 'A' ? '<text x="' + (p[0] + 15) + '" y="' + (p[1] + 4) + '" text-anchor="start"' : '<text x="' + p[0] + '" y="' + (p[1] - 15) + '" text-anchor="middle"') + ' class="ss-t s">' + k + '</text></g>';
    });
    return o + '</svg>';
  }
  function meterSvg(mode, txt) {
    var ang = { V: -60, R: -20, C: 20, A: 60 }[mode] || 0;
    return S.t('<svg class="ss-meter" viewBox="0 0 160 230" role="img" aria-label="Multiméter"><rect x="6" y="6" width="148" height="218" rx="18" fill="#f2b705" stroke="#8a6500" stroke-width="3"/>') +
      '<rect x="20" y="20" width="120" height="50" rx="6" fill="#b9c7a6" stroke="#333"/><text x="132" y="56" text-anchor="end" font-size="22" font-family="ui-monospace,monospace" font-weight="700" fill="#111">' + esc(txt) + '</text>' +
      '<circle cx="80" cy="140" r="38" fill="#222"/><g transform="rotate(' + ang + ' 80 140)"><rect x="76" y="104" width="8" height="30" rx="3" fill="#eee"/></g>' +
      '<text x="38" y="100" font-size="12" fill="#111" font-weight="700">V~</text><text x="66" y="94" font-size="12" fill="#111" font-weight="700">Ω</text><text x="92" y="94" font-size="12" fill="#111" font-weight="700">🔊</text><text x="114" y="100" font-size="12" fill="#111" font-weight="700">A</text>' +
      '<circle cx="50" cy="200" r="9" fill="#111"/><circle cx="110" cy="200" r="9" fill="#c00"/><text x="50" y="222" text-anchor="middle" font-size="9" fill="#111">COM</text><text x="110" y="222" text-anchor="middle" font-size="9" fill="#111">VΩ</text></svg>';
  }
  function fmtR(r) {
    if (!isFinite(r) || r > 2e6) return 'OL';
    if (r < 10) return S.fmt(r, 2) + ' Ω';
    if (r < 1000) return S.fmt(r, 0) + ' Ω';
    return S.fmt(r / 1000, 1) + ' kΩ';
  }
  function pageVillany(main, cid) {
    var c = VCASES.filter(function (x) { return x.id === cid; })[0];
    if (!c) {
      var b = best('villany');
      main.innerHTML = crumbs(S.t('Villanyszerelői mérés')) + S.t('<h1>🔌 Villanyszerelői mérés</h1><p class="lead">Rajzolt multiméterrel keresd meg a hibát egy lakás áramkörében: válaszd ki a mérési módot és a mérőpontokat, olvasd le a kijelzőt, majd mondd meg, mi a hiba.</p>') + safety() +
        '<div class="learn-grid">' + VCASES.map(function (x, i) { return '<a class="card learn-tile" href="#/szakmasim/villany/' + x.id + '"><span class="ico">' + (b[x.id] ? '✅' : '⚡') + '</span><b>' + (i + 1) + '. ' + esc(x.title) + '</b><small>' + esc(x.sym.slice(0, 90)) + '…' + (b[x.id] ? S.t(' · legjobb: ') + fmtN(b[x.id]) + S.t(' pont') : '') + '</small></a>'; }).join('') + '</div>' +
        S.t('<h2>📚 Kapcsolódó</h2><div class="chips"><a class="chip" href="#/tantargy/villanyszereles">⚡ Villanyszerelés tananyag</a><a class="chip" href="#/vizsga/villanyszereles">📝 Vizsgafelkészítő</a>') + trouble('fi-old-le') + trouble('kismegszakito-old-le') + trouble('lampa-nem-eg') + '</div>';
      return true;
    }
    var st = Object.assign({}, c.st), mode = 'V', sel = { r: null, b: null }, act = 'r', clamp = 'br', reading = '- - - -', pts = 1000, nMeas = 0, verified = false, log = [], over = false, tries = 0, msg = '';
    function edges() { return c.mod(baseEdges(st)); }
    function powered() { return !!(st.br && st.fi); }
    function checkTrip(first) {
      if (!powered()) return '';
      var e = edges(), V = solve(e, { LS: 230, NS: 0 });
      if (curOf(e, V, 'br') > 20) { st.br = 0; return S.t('⚡ A kismegszakító azonnal leoldott! (túláram/zárlat)'); }
      if (curOf(e, V, 'bond') > 0.03) { st.fi = 0; return S.t('⚡ Az áramvédő kapcsoló (FI) leoldott! (hibaáram a védővezető felé)'); }
      return first ? '' : '';
    }
    function measure() {
      var e = edges(), txt;
      if (mode === 'A') {
        var V0 = solve(e, { LS: 230, NS: 0 }), I = powered() ? curOf(e, V0, clamp) : 0;
        txt = S.fmt(I, 2) + ' A'; log.unshift(S.t('Lakatfogó: ') + CLAMPS.filter(function (x) { return x[0] === clamp; })[0][1] + ' → <b>' + txt + '</b>');
        nMeas++; return txt;
      }
      if (!sel.r || !sel.b || sel.r === sel.b) { msg = S.t('Válassz két különböző mérőpontot (piros és fekete mérőzsinór)!'); return reading; }
      nMeas++;
      if (mode === 'V') {
        var e2 = e.concat([{ id: 'meter', a: sel.r, b: sel.b, r: 1e7 }]), V = solve(e2, { LS: 230, NS: 0 }), u = Math.abs(V[sel.r] - V[sel.b]);
        txt = (u < 0.5 ? '0,0' : S.fmt(u, u < 10 ? 1 : 0)) + ' V';
        if (!powered()) verified = true;
      } else {
        if (powered()) { pts -= 200; msg = S.t('⛔ Feszültség alatt álló körön ellenállást / folytonosságot mérni tilos! (−200 pont) A műszer tönkremehet, és veszélyes. Előbb kapcsold le a kismegszakítót, és ellenőrizd a feszültségmentességet.'); log.unshift(S.t('<span class="ss-bad">⛔ Ellenállásmérés feszültség alatt</span>')); return '!!!'; }
        if (!verified) { pts -= 100; msg = S.t('⚠️ Lekapcsoltad a kört, de nem ellenőrizted a feszültségmentességet (V~ mérés)! (−100 pont) Az 5 biztonsági szabály 3. lépése kötelező.'); verified = true; }
        var V2 = solve(e.filter(function (x) { return x.id !== 'br'; }), (function () { var f = {}; f[sel.r] = 1; f[sel.b] = 0; return f; })());
        var I2 = 0; e.forEach(function (x) { if (x.id === 'br' || !isFinite(x.r)) return; if (x.a === sel.r) I2 += (1 - V2[x.b]) / x.r; if (x.b === sel.r) I2 += (1 - V2[x.a]) / x.r; });
        var R = I2 > 1e-9 ? 1 / I2 : Infinity;
        txt = mode === 'C' ? (R < 30 ? '🔊 ' + fmtR(R) : 'OL') : fmtR(R);
      }
      log.unshift((mode === 'V' ? 'V~' : mode === 'R' ? 'Ω' : '🔊') + ' ' + sel.r + ' ↔ ' + sel.b + ' → <b>' + txt + '</b>' + (powered() ? '' : S.t(' <small class="muted">(lekapcsolt kör)</small>')));
      return txt;
    }
    function paint() {
      var V = powered() ? solve(edges(), { LS: 230, NS: 0 }) : null;
      main.innerHTML = crumbs(S.t('Villanyszerelői mérés')) + '<h1>🔌 ' + esc(c.title) + S.t('</h1><div class="note"><b class="t">A panasz</b><p>') + esc(c.sym) + '</p></div>' +
        '<div class="ss-lab"><div class="card pad ss-circwrap"><div class="ss-scroll">' + circuitSvg(st, sel, V, powered()) + '</div>' +
        '<div class="row ss-sw"><button type="button" class="btn sm' + (st.br ? ' on' : '') + S.t('" id="ss-br">Kismegszakító: ') + (st.br ? 'BE' : 'KI') + '</button>' +
        (!st.fi ? S.t('<button type="button" class="btn sm" id="ss-fi">FI visszakapcsolása</button>') : '') +
        '<button type="button" class="btn sm' + (st.sw ? ' on' : '') + S.t('" id="ss-swb">Lámpakapcsoló: ') + (st.sw ? 'BE' : 'KI') + '</button>' +
        '<button type="button" class="btn sm' + (st.ket ? ' on' : '') + S.t('" id="ss-ket">Vízforraló: ') + (st.ket ? 'bedugva' : S.t('kihúzva')) + '</button></div></div>' +
        '<div class="card pad ss-meterwrap">' + meterSvg(mode, reading) +
        S.t('<div class="ss-modes" role="group" aria-label="Mérési mód">') + [['V', S.t('V~ feszültség')], ['R', S.t('Ω ellenállás')], ['C', S.t('🔊 folytonosság')], ['A', S.t('A lakatfogó')]].map(function (m) {
          return '<button type="button" class="btn sm' + (mode === m[0] ? ' on' : '') + '" data-mode="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
        (mode === 'A' ? S.t('<label class="ss-lbl">Melyik vezetékre teszed a fogót?<select id="ss-clamp">') + CLAMPS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === clamp ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>'
          : '<div class="ss-probe">' + ['r', 'b'].map(function (w) { return '<label class="ss-lbl">' + (w === 'r' ? S.t('🔴 Piros zsinór') : S.t('⚫ Fekete zsinór')) + '<select data-sel="' + w + S.t('"><option value="">– válassz –</option>') + Object.keys(PTS).map(function (k) { return '<option value="' + k + '"' + (sel[w] === k ? ' selected' : '') + '>' + k + ' – ' + esc(PTS[k][2]) + '</option>'; }).join('') + '</select></label>'; }).join('') + S.t('</div><p class="muted ss-small">Választhatsz a listából, vagy koppints a mérőpontra a rajzon (most a ') + (act === 'r' ? 'piros' : 'fekete') + S.t(' zsinór következik).</p>')) +
        S.t('<p><button type="button" class="btn primary" id="ss-meas">📏 Mérés</button></p>') + (msg ? '<div class="note warn ss-msg" role="alert"><p>' + msg + '</p></div>' : '') + '</div></div>' +
        S.t('<div class="ss-cols"><div class="card pad"><h3>📋 Mérési napló</h3>') + (log.length ? '<ol class="ss-log">' + log.slice(0, 12).map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol>' : S.t('<p class="muted">Még nem mértél.</p>')) + S.t('<p class="muted ss-small">Pontok: ') + fmtN(Math.max(0, pts)) + S.t(' · mérések: ') + nMeas + S.t(' (az első 8 ingyenes, utána −20 pont/mérés)</p></div>') +
        S.t('<div class="card pad"><h3>🔎 Mi a hiba?</h3>') + (over ? '' : '<div class="ss-diag">' + FAULTS.map(function (f) { return '<button type="button" class="btn sm" data-f="' + f[0] + '">' + esc(f[1]) + '</button>'; }).join('') + '</div>') + '<div id="ss-res"></div></div></div>' +
        S.t('<details class="card pad"><summary><b>📖 Mérőpontok</b></summary><ul>') + Object.keys(PTS).map(function (k) { return '<li><b>' + k + '</b> – ' + esc(PTS[k][2]) + '</li>'; }).join('') + '</ul>' +
        (uni() ? S.t('<p class="muted">A szimulátor csomóponti potenciálok módszerével számol (egyenáramú helyettesítés effektív értékekkel, 10 MΩ belső ellenállású voltmérő, lámpa ≈ 529 Ω, vízforraló ≈ 26 Ω, vezetékszakaszok 0,2 Ω). A „szellemfeszültség” (kapacitív csatolás) és az izzó hideg ellenállása nincs modellezve.</p>') : '') + '</details>' +
        S.t('<p><a class="btn" href="#/szakmasim/villany">← Másik eset</a></p>');
      bind();
    }
    function bind() {
      main.querySelectorAll('[data-pt]').forEach(function (g) {
        function pick() { sel[act] = g.dataset.pt; act = act === 'r' ? 'b' : 'r'; msg = ''; paint(); }
        g.addEventListener('click', pick);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      });
      main.querySelectorAll('[data-mode]').forEach(function (b) { b.addEventListener('click', function () { mode = b.dataset.mode; reading = '- - - -'; msg = ''; paint(); }); });
      main.querySelectorAll('[data-sel]').forEach(function (x) { x.addEventListener('change', function () { sel[x.dataset.sel] = x.value || null; act = x.dataset.sel === 'r' ? 'b' : 'r'; msg = ''; paint(); }); });
      var cl = main.querySelector('#ss-clamp'); if (cl) cl.addEventListener('change', function () { clamp = cl.value; });
      main.querySelector('#ss-br').addEventListener('click', function () { st.br = st.br ? 0 : 1; if (!st.br) verified = false; msg = checkTrip(); if (st.br === 0 && !msg) verified = false; reading = '- - - -'; paint(); });
      var fi = main.querySelector('#ss-fi'); if (fi) fi.addEventListener('click', function () { st.fi = 1; msg = checkTrip(); paint(); });
      main.querySelector('#ss-swb').addEventListener('click', function () { st.sw = st.sw ? 0 : 1; msg = checkTrip(); paint(); });
      main.querySelector('#ss-ket').addEventListener('click', function () { st.ket = st.ket ? 0 : 1; msg = checkTrip(); paint(); });
      main.querySelector('#ss-meas').addEventListener('click', function () { msg = ''; reading = measure(); if (nMeas > 8) pts -= 20; paint(); });
      main.querySelectorAll('[data-f]').forEach(function (b) {
        b.addEventListener('click', function () {
          tries++;
          var res = main.querySelector('#ss-res');
          if (b.dataset.f !== c.ok) { pts -= 300; b.disabled = true; res.innerHTML = S.t('<div class="vf-fb bad" role="status"><b>❌ Nem ez a hiba.</b> Mérj még (−300 pont). Tipp: hasonlítsd össze az L–N, L–PE és N–PE feszültséget, vagy lekapcsolt állapotban a szakaszok ellenállását.</div>'); return; }
          over = true;
          var p = r10(Math.max(nMeas ? 100 : 0, pts)), prev = done('villany', c.id, p);
          res.innerHTML = S.t('<div class="vf-fb ok" role="status"><b>✅ Megtaláltad: ') + esc(FAULTS.filter(function (f) { return f[0] === c.ok; })[0][1]) + '</b><div class="vf-exp">' + S.md(c.ex) + '</div><p class="ss-score">🏅 ' + fmtN(p) + S.t(' pont') + (prev && p > prev ? S.t(' · új rekord!') : '') + '</p></div>';
          main.querySelectorAll('[data-f]').forEach(function (x) { x.disabled = true; });
          ev({ type: 'szimulator', gid: 'villanyszereles', tid: 'szakmasim-villany-' + c.id, sn: S.t('🔌 Villanyszerelői mérés'), tn: c.title, score: p, correct: 1, total: tries, label: S.t('🔌 Mérés: ') + c.title + ' – ' + p + S.t(' pont'), href: '#/szakmasim/villany/' + c.id });
        });
      });
    }
    checkTrip(true);
    paint();
    return true;
  }
  function safety() {
    return S.t('<div class="note warn"><b class="t">⚠️ Az 5 biztonsági szabály (MSZ EN 50110-1 szerint)</b><ol class="ss-five"><li>Leválasztás (lekapcsolás)</li><li>Visszakapcsolás elleni biztosítás</li><li>A feszültségmentesség megállapítása (kétpólusú feszültségvizsgálóval)</li><li>Földelés és rövidrezárás (ahol előírt)</li><li>A szomszédos, feszültség alatt álló részek letakarása, elkerítése</li></ol><p>Ez oktatási szimuláció. Hálózati (230 V-os) áramkörön csak képzett, jogosult szakember dolgozhat! Ellenállást és folytonosságot csak feszültségmentes körön szabad mérni.</p></div>');
  }

  /* ======================================================================
   * (b) OBD-II AUTÓDIAGNOSZTIKA – tünet → kód → ellenőrzés → javítás
   * ====================================================================== */
  var OBD = [
    { code: 'P0301', title: S.t('Rázós alapjárat'), sym: S.t('Alapjáraton rázkódik a motor, gyorsításkor rángat. A motorhiba-lámpa időnként villog.'), ff: [[S.t('Fordulatszám'), S.t('780 1/min')], [S.t('Hűtőfolyadék'), '88 °C'], [S.t('Terhelés'), '24%'], [S.t('Égéskimaradás-számláló (1. henger)'), 'magas']],
      steps: [
        { q: S.t('Mit jelent a P0301 kód?'), o: [[S.t('Égéskimaradás az 1. hengerben'), 1, S.t('Igen. A P030x kódoknál az utolsó számjegy a henger sorszáma (P0300: véletlenszerű, több hengeres).')], [S.t('Az 1. hengersor keveréke túl szegény'), 0, S.t('Az a P0171.')], [S.t('Az 1. lambdaszonda fűtése hibás'), 0, S.t('Az a P0135 körüli kódcsalád.')], [S.t('A motor túlmelegedett'), 0, S.t('Nem, ez égéskimaradást jelent.')]] },
        { q: S.t('Mit ellenőrzöl először?'), o: [[S.t('Felcserélem az 1. henger gyújtótekercsét egy másik hengerével, törlöm a kódot, és figyelem, vándorol-e a hiba'), 1, S.t('Lelet: az égéskimaradás a 3. hengerre vándorolt – a tekerccsel együtt. A tekercs hibás.')], [S.t('Azonnal kicserélem a katalizátort'), 0, S.t('Drága és felesleges: nem a katalizátor okozza az égéskimaradást (de a tartós égéskimaradás tönkreteheti!).')], [S.t('Mind a négy befecskendezőt kicserélem'), 0, S.t('Előbb diagnosztizálni kell – a „csereberés” pénzpocsékolás.')], [S.t('Törlöm a kódot, és megvárom, visszajön-e'), 0, S.t('A kódtörlés nem javítás; a villogó lámpa súlyos égéskimaradást jelez.')]] },
        { q: S.t('Mi a javítás?'), o: [[S.t('A hibás gyújtótekercs cseréje, a gyújtógyertyák állapotának ellenőrzése, majd próbaút'), 1, S.t('Helyes. A gyertyát is érdemes megnézni, mert a kopott gyertya is terheli a tekercset.')], [S.t('Hengerfejcsere'), 0, S.t('Túlzás: semmi sem utal mechanikai hibára (ehhez kompresszióméréssel győződnél meg).')], [S.t('A lambdaszonda cseréje'), 0, S.t('Nem a szonda okozza az égéskimaradást.')], [S.t('Csak a kód törlése'), 0, S.t('A hiba megmarad.')]] }
      ], note: S.t('A villogó motorhiba-lámpa olyan súlyos égéskimaradást jelez, amely a katalizátort károsíthatja: a motort kímélni kell, és mielőbb javítani.') },
    { code: 'P0171', title: S.t('Szegény keverék'), sym: S.t('Egyenetlen alapjárat, a motortérből halk sziszegés hallatszik. Az élő adatokban a hosszú távú keverékkorrekció +18%.'), ff: [[S.t('Fordulatszám'), S.t('820 1/min')], [S.t('Rövid távú korrekció'), '+9%'], [S.t('Hosszú távú korrekció (1. sor)'), '+18%'], [S.t('Hűtőfolyadék'), '90 °C']],
      steps: [
        { q: S.t('Mit jelent a P0171 kód?'), o: [[S.t('Túl szegény a keverék (1. hengersor)'), 1, S.t('Igen: a vezérlő a megengedettnél jobban dúsít, mégis sok az oxigén.')], [S.t('Túl dús a keverék'), 0, S.t('Az a P0172.')], [S.t('Égéskimaradás az 1. hengerben'), 0, S.t('Az a P0301.')], [S.t('Hibás a fékkapcsoló'), 0, S.t('Nincs köze hozzá.')]] },
        { q: S.t('Mit ellenőrzöl először?'), o: [[S.t('Szívóoldali (fals) levegőt keresek: vákuumcsövek, tömítések – pl. füstgenerátorral'), 1, S.t('Lelet: repedt vákuumcső a szívócsőnél – innen jön a sziszegés.')], [S.t('Azonnal kicserélem a lambdaszondát'), 0, S.t('A szonda csak jelzi a sok oxigént – nem biztos, hogy hibás.')], [S.t('Kicserélem a katalizátort'), 0, S.t('Nincs köze a szegény keverékhez.')], [S.t('Kicserélem a gyújtógyertyákat'), 0, S.t('Nem ez a legvalószínűbb ok.')]] },
        { q: S.t('Mi a javítás?'), o: [[S.t('A repedt vákuumcső cseréje, utána a keverékkorrekció ellenőrzése élő adatokkal'), 1, S.t('Helyes: a korrekcióknak a javítás után a 0% közelébe kell visszatérniük.')], [S.t('A befecskendezők cseréje'), 0, S.t('Felesleges, ha a hiba a fals levegő.')], [S.t('A motorvezérlő cseréje'), 0, S.t('A vezérlő jól dolgozik: épp ő jelezte a hibát.')], [S.t('Kódtörlés'), 0, S.t('A hiba megmarad.')]] }
      ] },
    { code: 'P0420', title: S.t('Katalizátorhiba-gyanú'), sym: S.t('Nincs érezhető tünet, de világít a motorhiba-lámpa. Az élő adatok szerint a katalizátor utáni lambdaszonda jele ugyanúgy ingadozik, mint az előtte lévőé.'), ff: [[S.t('Fordulatszám'), S.t('2100 1/min')], [S.t('Sebesség'), '86 km/h'], [S.t('Hűtőfolyadék'), '91 °C'], [S.t('Más hibakód'), 'nincs']],
      steps: [
        { q: S.t('Mit jelent a P0420 kód?'), o: [[S.t('A katalizátor hatásfoka a küszöbérték alatt van (1. hengersor)'), 1, 'Igen.'], [S.t('A katalizátor túlmelegedett'), 0, S.t('Nem ezt jelenti.')], [S.t('A kipufogó dob lyukas'), 0, S.t('Okozhat ilyen kódot, de nem ez a jelentése.')], [S.t('Kevés a motorolaj'), 0, S.t('Nincs köze hozzá.')]] },
        { q: S.t('Mit vizsgálsz először?'), o: [[S.t('Kizárom a motorhibákat (egyéb kód, égéskimaradás, keverékhiba), és ellenőrzöm a kipufogó tömítettségét a szondák környékén'), 1, S.t('Lelet: nincs más kód, nincs égéskimaradás, a kipufogó tömör.')], [S.t('Azonnal katalizátort cserélek'), 0, S.t('Drága lépés: előbb a többi lehetséges okot kell kizárni.')], [S.t('Kicserélem a légszűrőt'), 0, S.t('Ez nem a valószínű ok.')], [S.t('Kiszerelem a katalizátor utáni szondát'), 0, S.t('Ez szabálytalan, és nem javítás.')]] },
        { q: S.t('Mit jelent, hogy a katalizátor utáni szonda jele együtt ingadozik az előtte lévővel?'), o: [[S.t('A katalizátor nem tárol elég oxigént – a hatásfoka csökkent'), 1, S.t('Igen. Jó katalizátor után a jel nyugodt, kiegyenlített.')], [S.t('A katalizátor tökéletesen működik'), 0, S.t('Épp ellenkezőleg.')], [S.t('A szonda túl hideg'), 0, S.t('Üzemmeleg motornál mértünk.')], [S.t('A motor túl dúsan jár'), 0, S.t('Arra más jelek (és kód) utalnának.')]] },
        { q: S.t('Mi a javítás?'), o: [[S.t('A katalizátor cseréje jóváhagyott (megfelelő típusú) egységre, majd ellenőrző ciklus'), 1, S.t('Helyes.')], [S.t('A katalizátor kiszerelése'), 0, S.t('Szabálytalan és környezetszennyező.')], [S.t('Csak a kód törlése'), 0, S.t('A kód újra megjelenik.')], [S.t('Adalék a tankba, és kész'), 0, S.t('Nem javítja a tönkrement katalizátort.')]] }
      ] },
    { code: 'P0128', title: S.t('Lassan melegszik a motor'), sym: S.t('Télen gyenge a fűtés, a hőmérő ritkán éri el az üzemi hőfokot, megnőtt a fogyasztás.'), ff: [[S.t('Hűtőfolyadék 20 perc menet után'), '62 °C'], [S.t('Külső hőmérséklet'), '2 °C'], [S.t('Sebesség'), '70 km/h']],
      steps: [
        { q: S.t('Mit jelent a P0128 kód?'), o: [[S.t('A hűtőfolyadék hőmérséklete a termosztát szabályozási hőmérséklete alatt marad'), 1, S.t('Igen – jellemzően nyitva ragadt termosztátra utal.')], [S.t('A motor túlmelegedett'), 0, S.t('Épp ellenkezőleg.')], [S.t('Kevés az olaj'), 0, S.t('Nincs köze hozzá.')], [S.t('Hibás a klímakompresszor'), 0, S.t('Nincs köze hozzá.')]] },
        { q: S.t('Mit ellenőrzöl először?'), o: [[S.t('Hidegindítás után figyelem a hűtő felső csövét: ha a motorral együtt azonnal langyosodik, a termosztát nyitva ragadt'), 1, S.t('Lelet: a felső cső már 2 perc után langyos – a termosztát nem zár.')], [S.t('Kicserélem a vízpumpát'), 0, S.t('A vízpumpa hibája inkább túlmelegedést okozna.')], [S.t('Kicserélem a hűtőt'), 0, S.t('A hűtő nem okoz lassú melegedést.')], [S.t('Rögtön a hőmérséklet-jeladót cserélem'), 0, S.t('Lehetséges ok, de előbb a termosztátot érdemes vizsgálni, illetve a jeladó értékét külső méréssel összevetni.')]] },
        { q: S.t('Mi a javítás?'), o: [[S.t('A termosztát cseréje, hűtőfolyadék pótlása és a rendszer légtelenítése'), 1, S.t('Helyes.')], [S.t('Hűtőmaszk letakarása kartonnal'), 0, S.t('Nem javítás.')], [S.t('Csak kódtörlés'), 0, S.t('A kód visszatér.')], [S.t('A motorvezérlő cseréje'), 0, 'Felesleges.']] }
      ] },
    { code: 'P0335', title: S.t('Nem indul a motor'), sym: S.t('Indítózáskor a motor forog, de nem indul be. Az utóbbi napokban menet közben kétszer leállt.'), ff: [[S.t('Fordulatszám indítózás közben'), S.t('0 1/min')], [S.t('Akkumulátor-feszültség indítózáskor'), '10,4 V'], [S.t('Hűtőfolyadék'), '18 °C']],
      steps: [
        { q: S.t('Mit jelent a P0335 kód?'), o: [[S.t('A főtengely-helyzetjeladó „A” áramkörének hibája'), 1, S.t('Igen. Jel nélkül a vezérlő nem tudja, mikor gyújtson és fecskendezzen.')], [S.t('A vezérműtengely-jeladó hibája'), 0, S.t('Az a P0340 körüli kódcsalád.')], [S.t('Az indítómotor hibája'), 0, S.t('Az indító forgatja a motort – az működik.')], [S.t('Üres az üzemanyagtartály'), 0, S.t('Arra nincs ilyen kód.')]] },
        { q: S.t('Mit ellenőrzöl először?'), o: [[S.t('A jeladó csatlakozóját és vezetékét (sérülés, korrózió), majd a jelét indítózás közben (pl. oszcilloszkóppal)'), 1, S.t('Lelet: a csatlakozó laza és korrodált, a jel szakadozik.')], [S.t('Kicserélem az üzemanyag-szivattyút'), 0, S.t('A „0 1/min” indítózás közben a jeladó felé mutat.')], [S.t('Kicserélem a gyújtógyertyákat'), 0, S.t('Nem ez a valószínű ok.')], [S.t('Új akkumulátort teszek bele'), 0, S.t('A 10,4 V indítózáskor elfogadható – a motor forog.')]] },
        { q: S.t('Mi a javítás?'), o: [[S.t('A csatlakozó tisztítása, javítása (szükség esetén a jeladó cseréje), majd a fordulatszámjel ellenőrzése indítózáskor'), 1, S.t('Helyes.')], [S.t('A motorvezérlő cseréje'), 0, S.t('Előbb a jeladót és a vezetékezést kell rendbe tenni.')], [S.t('Kódtörlés'), 0, S.t('Nem segít.')], [S.t('Az indítómotor cseréje'), 0, S.t('Az indítómotor rendben van.')]] }
      ] },
    { code: 'P0562', title: S.t('Gyenge fények, nehéz indítás'), sym: S.t('Ég az akkumulátor-töltésjelző, a fényszórók gyengén világítanak, reggel nehezen indul.'), ff: [[S.t('Rendszerfeszültség (járó motor)'), '12,1 V'], [S.t('Fordulatszám'), S.t('850 1/min')], [S.t('Fogyasztók'), S.t('fényszóró, ventilátor')]],
      steps: [
        { q: S.t('Mit jelent a P0562 kód?'), o: [[S.t('Alacsony a rendszerfeszültség'), 1, 'Igen.'], [S.t('Magas a rendszerfeszültség'), 0, S.t('Az a P0563.')], [S.t('Hibás a fékrendszer'), 0, S.t('Nincs köze hozzá.')], [S.t('A légzsák kikapcsolt'), 0, S.t('Nincs köze hozzá.')]] },
        { q: S.t('Mit mérsz először?'), o: [[S.t('A töltőfeszültséget járó motornál az akkumulátor pólusain (egészséges rendszernél jellemzően kb. 13,8–14,7 V)'), 1, S.t('Lelet: 12,1 V járó motornál – a generátor nem tölt.')], [S.t('A guminyomást'), 0, S.t('Nincs köze hozzá.')], [S.t('Az olajszintet'), 0, S.t('Nincs köze hozzá.')], [S.t('Rögtön új akkumulátort veszek'), 0, S.t('Ha a generátor nem tölt, az új akkumulátor is lemerül.')]] },
        { q: S.t('Mit ellenőrzöl még a generátor cseréje előtt?'), o: [[S.t('Az ékszíj állapotát, feszességét és a generátor csatlakozóit, testkábelét'), 1, S.t('Lelet: az ékszíj és a csatlakozók rendben vannak.')], [S.t('A légszűrőt'), 0, S.t('Nincs köze hozzá.')], [S.t('A fékfolyadékot'), 0, S.t('Nincs köze hozzá.')], [S.t('Semmit'), 0, S.t('Egy laza szíj vagy rossz csatlakozó olcsóbb hiba lenne.')]] },
        { q: S.t('Mi a javítás?'), o: [[S.t('A generátor (vagy feszültségszabályzója) javítása, cseréje, majd az akkumulátor állapotának ellenőrzése és feltöltése'), 1, S.t('Helyes.')], [S.t('Csak az akkumulátor cseréje'), 0, S.t('A hiba megmarad.')], [S.t('A biztosítékok kicserélése'), 0, S.t('Nem ez a hiba.')], [S.t('Kódtörlés'), 0, S.t('Nem segít.')]] }
      ] },
    { code: 'P0442', title: S.t('Motorlámpa tankolás után'), sym: S.t('Nincs érezhető tünet. A motorhiba-lámpa nem sokkal egy tankolás után gyulladt ki.'), ff: [[S.t('Üzemanyagszint'), '85%'], [S.t('Hűtőfolyadék'), '86 °C'], [S.t('Más hibakód'), 'nincs']],
      steps: [
        { q: S.t('Mit jelent a P0442 kód?'), o: [[S.t('Kis szivárgás a párolgásiemisszió-szabályozó (EVAP) rendszerben'), 1, S.t('Igen. A rendszer az üzemanyaggőzt tartja vissza.')], [S.t('Nagy szivárgás az EVAP rendszerben'), 0, S.t('Az a P0455.')], [S.t('Az üzemanyag-szivattyú hibája'), 0, S.t('Nem ezt jelenti.')], [S.t('Hibás a katalizátor'), 0, S.t('Az a P0420.')]] },
        { q: S.t('Mit ellenőrzöl először?'), o: [[S.t('A tanksapkát: zár-e rendesen, ép-e a tömítése'), 1, S.t('Lelet: a tanksapka tömítése repedt.')], [S.t('Kicserélem a tankot'), 0, S.t('Túlzás: a legegyszerűbb okkal kell kezdeni.')], [S.t('Kicserélem az aktívszén-tartályt'), 0, S.t('Lehetséges ok, de nem ezzel kezdünk.')], [S.t('Kicserélem a katalizátort'), 0, S.t('Nincs köze hozzá.')]] },
        { q: S.t('Mi a javítás?'), o: [[S.t('A tanksapka cseréje, a kód törlése, majd ellenőrző ciklus (több menetciklus is kellhet)'), 1, S.t('Helyes.')], [S.t('Semmi, a lámpa nem fontos'), 0, S.t('A gőzszivárgás környezetszennyező, és elfedhet más hibát.')], [S.t('Csak kódtörlés'), 0, S.t('A kód visszatér.')], [S.t('A tank feltöltése teljesen'), 0, S.t('Nem javítás.')]] }
      ] },
    { code: 'P0101', title: S.t('Gyenge gyorsulás'), sym: S.t('Az autó gyengén gyorsul, megnőtt a fogyasztás. A légszűrőt nemrég cserélték.'), ff: [[S.t('Fordulatszám'), S.t('3000 1/min')], [S.t('Légtömeg (mért)'), S.t('a várhatónál jóval kevesebb')], [S.t('Fojtószelep'), '45%']],
      steps: [
        { q: S.t('Mit jelent a P0101 kód?'), o: [[S.t('A légtömegmérő (MAF) jele nem a várható tartományban van (tartomány/teljesítmény)'), 1, 'Igen.'], [S.t('Az MAF áramköre teljesen szakadt'), 0, S.t('Arra inkább a P0102 (alacsony bemenet) utalna.')], [S.t('A turbó túlnyomása magas'), 0, S.t('Nem ezt jelenti.')], [S.t('Hibás az ABS-jeladó'), 0, S.t('Az C-kód lenne (futómű).')]] },
        { q: S.t('Mit ellenőrzöl először?'), o: [[S.t('A légszűrőházat és a szívócsövet (szivárgás a MAF után), majd élő adatokban összevetem a mért légtömeget a várhatóval'), 1, S.t('Lelet: a szívóoldal tömör, a légszűrő jól ül; a MAF minden fordulaton keveset mér, a mérőelem szennyezett.')], [S.t('Kicserélem a turbót'), 0, S.t('Drága, és semmi sem utal rá.')], [S.t('Kicserélem a kuplungot'), 0, S.t('Nincs köze hozzá.')], [S.t('Kódtörlés'), 0, S.t('Nem javítás.')]] },
        { q: S.t('Mi a javítás?'), o: [[S.t('A MAF tisztítása erre való tisztítószerrel vagy cseréje, utána élő adatos ellenőrzés'), 1, S.t('Helyes. A mérőelemhez kézzel hozzányúlni tilos.')], [S.t('A légszűrő eltávolítása'), 0, S.t('Szűrő nélkül a por tönkreteszi a motort és a MAF-ot.')], [S.t('A gyújtógyertyák cseréje'), 0, S.t('Nem ez a hiba.')], [S.t('Semmi'), 0, S.t('A hiba megmarad.')]] }
      ] },
    { code: 'P0113', title: S.t('Furcsa szívólevegő-hőmérséklet'), sym: S.t('Hidegindításkor néha nehezen indul, és fekete füstöt ereget. Kánikula van, de az élő adat szerint a szívólevegő −40 °C.'), ff: [[S.t('Szívólevegő-hőmérséklet'), '−40 °C'], [S.t('Külső hőmérséklet'), '31 °C'], [S.t('Hűtőfolyadék'), '92 °C']],
      steps: [
        { q: S.t('Mit jelent a P0113 kód?'), o: [[S.t('A szívólevegő-hőmérséklet jeladó áramkörében magas a bemenő jel'), 1, 'Igen.'], [S.t('Túl meleg a szívólevegő'), 0, S.t('A kód az áramkör jelére utal, nem a levegőre.')], [S.t('Hibás a klíma'), 0, S.t('Nincs köze hozzá.')], [S.t('Alacsony a hűtőfolyadék szintje'), 0, S.t('Nincs köze hozzá.')]] },
        { q: S.t('Mit jelent a −40 °C-os érték?'), o: [[S.t('A vezérlő szakadást „lát” (magas feszültség a bemeneten): a jeladó vagy a vezetéke szakadt'), 1, S.t('Igen. A −40 °C a skála vége – ilyen szélsőérték jellemzően áramkörhibát jelez.')], [S.t('Tényleg ilyen hideg a levegő'), 0, S.t('31 °C van kint – ez nem lehetséges.')], [S.t('A jeladó tökéletes'), 0, S.t('Nem valószínű.')], [S.t('A motor túlmelegedett'), 0, S.t('Nincs köze hozzá.')]] },
        { q: S.t('Mit ellenőrzöl?'), o: [[S.t('A jeladó csatlakozóját és vezetékét, és megmérem a jeladó ellenállását'), 1, S.t('Lelet: a csatlakozó kicsúszott, a reteszelés letört.')], [S.t('Kicserélem a motorvezérlőt'), 0, S.t('Előbb a csatlakozót és a vezetéket kell nézni.')], [S.t('Kicserélem a légszűrőt'), 0, S.t('Nem ez a hiba.')], [S.t('Kicserélem a termosztátot'), 0, S.t('Nincs köze hozzá.')]] },
        { q: S.t('Mi a javítás?'), o: [[S.t('A csatlakozó javítása, rögzítése, majd az élő adat ellenőrzése (a külső hőmérséklet közelében kell lennie)'), 1, S.t('Helyes.')], [S.t('Csak kódtörlés'), 0, S.t('A kód visszatér.')], [S.t('A jeladó kiszerelése'), 0, S.t('Nem javítás.')], [S.t('Adalék a tankba'), 0, S.t('Nincs köze hozzá.')]] }
      ] }
  ];
  function scanSvg(code, txt) {
    return S.t('<svg class="ss-scan" viewBox="0 0 220 150" role="img" aria-label="OBD-II hibakód-olvasó"><rect x="6" y="6" width="208" height="138" rx="18" fill="#263238"/><rect x="22" y="20" width="176" height="74" rx="6" fill="#0b2e1f"/>') +
      '<text x="110" y="52" text-anchor="middle" font-size="26" font-family="ui-monospace,monospace" font-weight="700" fill="#5dff9d">' + esc(code || '- - - - -') + '</text>' +
      '<text x="110" y="80" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#a6f5c7">' + esc(txt || '') + '</text>' +
      '<circle cx="60" cy="118" r="11" fill="#455a64"/><circle cx="110" cy="118" r="11" fill="#2e7d32"/><circle cx="160" cy="118" r="11" fill="#455a64"/><path d="M110 144 L110 150" stroke="#263238" stroke-width="10"/></svg>';
  }
  function pageObd(main, code) {
    var c = OBD.filter(function (x) { return x.code === code; })[0];
    if (!c) {
      var b = best('obd');
      main.innerHTML = crumbs(S.t('OBD-II autódiagnosztika')) + S.t('<h1>🚘 OBD-II autódiagnosztika</h1><p class="lead">Tünet → hibakód → ellenőrzés → javítás. Olvasd ki a kódot, értelmezd, és dönts helyesen, mit vizsgálsz és mit javítasz!</p>') +
        S.t('<div class="note"><b class="t">Hogyan épül fel egy hibakód?</b><p>Pl. <code>P0301</code>: az első betű a rendszer (<b>P</b> hajtáslánc, <b>B</b> karosszéria, <b>C</b> futómű, <b>U</b> hálózati kommunikáció). A második karakter <b>0</b>: szabványos (minden gyártónál azonos jelentésű) kód, <b>1</b>: gyártóspecifikus. A harmadik az alrendszer (pl. 1–2: levegő/üzemanyag, 3: gyújtás, égéskimaradás, 4: kiegészítő emisszió, 5: sebesség, alapjárat, 6: vezérlő és kimenetek, 7–8: sebességváltó), az utolsó kettő a konkrét hiba. Itt csak szabványos, általános kódok szerepelnek.</p></div>') +
        S.t('<div class="note warn"><b class="t">⚠️ Fontos</b><p>A kód nem diagnózis, csak kiindulópont – a kódtörlés nem javítás. Oktatási szimuláció; a valós javításhoz mindig a gyártói javítási útmutatót kövesd.</p></div>') +
        '<div class="learn-grid">' + OBD.map(function (x) { return '<a class="card learn-tile" href="#/szakmasim/obd/' + x.code + '"><span class="ico">' + (b[x.code] ? '✅' : '🔧') + '</span><b>' + esc(x.title) + '</b><small>' + esc(x.sym.slice(0, 80)) + '…' + (b[x.code] ? S.t(' · legjobb: ') + fmtN(b[x.code]) + S.t(' pont') : '') + '</small></a>'; }).join('') + '</div>' +
        S.t('<h2>📚 Kapcsolódó</h2><div class="chips"><a class="chip" href="#/lecke/autoszereles/diagnosztika">🚗 Diagnosztika lecke</a><a class="chip" href="#/vizsga/autoszereles">📝 Vizsgafelkészítő</a>') + trouble('auto-nem-indul') + trouble('ev-nem-tolt') + '</div>';
      return true;
    }
    var read = false, step = 0, pts = 1000, wrong = 0, found = [], over = false, fb = '', opts = c.steps.map(function (s) { return S.shuffle(s.o); });
    function paint() {
      var h = crumbs(S.t('OBD-II autódiagnosztika')) + '<h1>🚘 ' + esc(c.title) + S.t('</h1><div class="note"><b class="t">Tünet</b><p>') + esc(c.sym) + '</p></div>' +
        '<div class="ss-obd"><div class="card pad ss-scanwrap">' + scanSvg(read ? c.code : '', read ? S.t('1 hibakód tárolva') : S.t('Csatlakoztasd és olvasd ki')) +
        (read ? S.t('<table class="ss-ff"><caption>Rögzített adatok (freeze frame)</caption>') + c.ff.map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' : S.t('<p><button type="button" class="btn primary" id="ss-read">🔌 Kód kiolvasása</button></p>')) + '</div><div class="card pad">';
      if (!read) h += S.t('<p class="muted">Először olvasd ki a hibakódot az OBD-II csatlakozón keresztül (általában a kormány alatt található).</p>');
      else if (!over) {
        var s = c.steps[step];
        h += '<div class="vf-topic">' + S.t('{n}. lépés / {m}', { n: step + 1, m: c.steps.length }) + '</div><h3>' + esc(s.q) + '</h3><div class="vf-opts">' + opts[step].map(function (o, k) { return '<button type="button" class="vf-opt" data-o="' + k + '">' + esc(o[0]) + '</button>'; }).join('') + '</div>' + fb;
      } else {
        h += S.t('<div class="vf-fb ok" role="status"><b>✅ Kész a javítás!</b>') + (c.note ? '<p>' + esc(c.note) + '</p>' : '') + '<p class="ss-score">🏅 ' + fmtN(r10(Math.max(100, pts))) + S.t(' pont · hibás döntések: ') + wrong + '</p></div>';
      }
      if (found.length) h += S.t('<h4>🧾 Leletek</h4><ul class="ss-log">') + found.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>';
      h += S.t('</div></div><p class="row"><a class="btn" href="#/szakmasim/obd">← Másik eset</a></p>');
      main.innerHTML = h;
      var rb = main.querySelector('#ss-read'); if (rb) rb.addEventListener('click', function () { read = true; paint(); });
      main.querySelectorAll('[data-o]').forEach(function (b) {
        b.addEventListener('click', function () {
          var o = opts[step][+b.dataset.o];
          if (!o[1]) { wrong++; pts -= 250; fb = '<div class="vf-fb bad" role="status"><b>❌ ' + esc(o[2]) + S.t('</b> (−250 pont) Próbáld újra!</div>'); paint(); return; }
          found.push(o[2]); fb = ''; step++;
          if (step >= c.steps.length) {
            over = true;
            var p = r10(Math.max(100, pts)); done('obd', c.code, p);
            ev({ type: 'szimulator', gid: 'autoszereles', tid: 'szakmasim-obd-' + c.code, sn: S.t('🚘 OBD-II diagnosztika'), tn: c.code + ' – ' + c.title, score: p, correct: c.steps.length, total: c.steps.length + wrong, label: '🚘 ' + c.code + S.t(' diagnosztika – ') + p + S.t(' pont'), href: '#/szakmasim/obd/' + c.code });
          }
          paint();
        });
      });
    }
    paint();
    return true;
  }

  /* ======================================================================
   * (c) ÁPOLÓI VITÁLIS PARAMÉTEREK – egyszerűsített NEWS2 (felnőtt, 1. SpO2-skála)
   * ====================================================================== */
  function band(v, list) { for (var i = 0; i < list.length; i++) if (v <= list[i][0]) return list[i][1]; return list[list.length - 1][1]; }
  var NP = {
    rr: { n: S.t('Légzésszám'), u: '/perc', f: function (v) { return band(v, [[8, 3], [11, 1], [20, 0], [24, 2], [999, 3]]); }, norm: '12–20' },
    spo2: { n: S.t('SpO₂ (1. skála)'), u: '%', f: function (v) { return band(v, [[91, 3], [93, 2], [95, 1], [100, 0]]); }, norm: '≥ 96' },
    o2: { n: S.t('Oxigénterápia'), u: '', f: function (v) { return v ? 2 : 0; }, norm: S.t('nincs (levegőn)') },
    sys: { n: S.t('Szisztolés vérnyomás'), u: S.t('Hgmm'), f: function (v) { return band(v, [[90, 3], [100, 2], [110, 1], [219, 0], [999, 3]]); }, norm: '111–219' },
    hr: { n: S.t('Pulzus'), u: '/perc', f: function (v) { return band(v, [[40, 3], [50, 1], [90, 0], [110, 1], [130, 2], [999, 3]]); }, norm: '51–90' },
    cons: { n: S.t('Tudatállapot (ACVPU)'), u: '', f: function (v) { return v === 'A' ? 0 : 3; }, norm: S.t('éber (A)') },
    temp: { n: S.t('Testhőmérséklet'), u: '°C', f: function (v) { return band(v, [[35.0, 3], [36.0, 1], [38.0, 0], [39.0, 1], [99, 2]]); }, norm: '36,1–38,0' }
  };
  var ORDER = ['rr', 'spo2', 'o2', 'sys', 'hr', 'cons', 'temp'];
  var CONS = { A: S.t('éber (A)'), C: S.t('új keletű zavartság (C)'), V: S.t('csak hangra reagál (V)'), P: S.t('csak fájdalomra reagál (P)'), U: S.t('nem reagál (U)') };
  var VIT = [
    { id: 'v1', title: S.t('Műtét utáni 2. nap'), who: S.t('58 éves férfi, epehólyag-műtét után. Jól érzi magát, sétált a folyosón.'), p: { rr: 16, spo2: 97, o2: 0, sys: 128, dia: 78, hr: 76, cons: 'A', temp: 36.7 } },
    { id: 'v2', title: S.t('Lázas, köhögő beteg'), who: S.t('79 éves nő, két napja köhög, ma rosszul érzi magát, keveset ivott.'), p: { rr: 22, spo2: 95, o2: 0, sys: 105, dia: 62, hr: 112, cons: 'A', temp: 38.6 }, extra: S.t('Fertőzés gyanúja + NEWS2 ≥ 5: gondolni kell szepszisre (szepszis-szűrés a helyi protokoll szerint).') },
    { id: 'v3', title: S.t('Hirtelen zavartság'), who: S.t('84 éves férfi, reggel még tájékozott volt, most nem tudja, hol van, és a lánya nevét sem mondja.'), p: { rr: 18, spo2: 96, o2: 0, sys: 132, dia: 80, hr: 84, cons: 'C', temp: 37.0 }, extra: S.t('Egyetlen paraméter is 3 pontot ér: az új keletű zavartság mindig sürgős orvosi értékelést igényel.') },
    { id: 'v4', title: S.t('Nehézlégzés'), who: S.t('66 éves nő, szapora légzéssel ül az ágyban, azt mondja, „nem kap elég levegőt”. Nincs ismert krónikus tüdőbetegsége.'), p: { rr: 21, spo2: 93, o2: 0, sys: 118, dia: 74, hr: 95, cons: 'A', temp: 37.4 } },
    { id: 'v5', title: S.t('Hőemelkedés'), who: S.t('35 éves férfi, térdműtét után, kissé melegnek érzi magát, egyébként jól van.'), p: { rr: 18, spo2: 97, o2: 0, sys: 124, dia: 80, hr: 92, cons: 'A', temp: 38.3 } },
    { id: 'v6', title: S.t('Sápadt beteg műtét után'), who: S.t('61 éves férfi, hasi műtét után 6 órával sápadt, nyugtalan, hideg a keze, a kötése átvérzett.'), p: { rr: 24, spo2: 96, o2: 0, sys: 88, dia: 54, hr: 128, cons: 'A', temp: 36.0 }, extra: S.t('Vérzés és keringési elégtelenség gyanúja: azonnali orvosi beavatkozás kell.') },
    { id: 'v7', title: S.t('Oxigénterápián'), who: S.t('72 éves nő, orrkanülön át 2 l/perc oxigént kap az orvos rendelése szerint. Nyugodt, beszélget.'), p: { rr: 18, spo2: 96, o2: 1, sys: 130, dia: 76, hr: 84, cons: 'A', temp: 37.0 }, extra: S.t('Az oxigénterápia önmagában 2 pontot ér: a beteg csak oxigénnel éri el a jó szaturációt.') },
    { id: 'v8', title: S.t('Lassú pulzus'), who: S.t('77 éves férfi, szédülésre panaszkodik, amikor felül az ágyban.'), p: { rr: 14, spo2: 98, o2: 0, sys: 116, dia: 70, hr: 38, cons: 'A', temp: 36.4 }, extra: S.t('A nagyon lassú pulzus (≤ 40/perc) egymagában is 3 pont: sürgős orvosi értékelés és EKG szükséges lehet.') }
  ];
  function news(p) {
    var parts = {}, tot = 0, red = false;
    ORDER.forEach(function (k) { var s = NP[k].f(p[k]); parts[k] = s; tot += s; if (s === 3) red = true; });
    var lvl = tot >= 7 ? 3 : tot >= 5 ? 2 : red ? 2 : tot >= 1 ? 1 : 0;
    return { parts: parts, tot: tot, red: red, lvl: lvl };
  }
  var LEVELS = [S.t('Rutin észlelés folytatása (legalább 12 óránként), dokumentálás'), S.t('A felelős ápoló értékelése, gyakoribb észlelés (legalább 4–6 óránként)'), S.t('Sürgős orvosi értékelés kérése, legalább óránkénti észlelés'), S.t('Azonnali (sürgősségi) válasz: orvos azonnal, folyamatos monitorozás, szükség esetén magasabb szintű ellátás')];
  var NOTIFY = [S.t('Külön értesítés nem szükséges – dokumentálom, és a következő mérésnél újraértékelem'), S.t('A műszakvezető / felelős ápoló'), S.t('A kezelőorvos (ügyeletes orvos), sürgősen'), S.t('Azonnal az orvos és a sürgősségi (gyors reagálású) csapat')];
  function val(k, p) {
    if (k === 'o2') return p.o2 ? S.t('igen, oxigént kap') : S.t('nem (levegőn)');
    if (k === 'cons') return CONS[p.cons];
    if (k === 'sys') return p.sys + '/' + p.dia + S.t(' Hgmm');
    if (k === 'temp') return S.fmt(p.temp, 1) + ' °C';
    return p[k] + ' ' + NP[k].u;
  }
  function newsTable() {
    return S.t('<table class="ss-news"><caption>NEWS2 pontozás (felnőtt, 1. SpO₂-skála) – egyszerűsített</caption><thead><tr><th>Paraméter</th><th>3</th><th>2</th><th>1</th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead><tbody>') +
      S.t('<tr><th>Légzésszám /perc</th><td>≤ 8</td><td></td><td>9–11</td><td>12–20</td><td></td><td>21–24</td><td>≥ 25</td></tr>') +
      '<tr><th>SpO₂ %</th><td>≤ 91</td><td>92–93</td><td>94–95</td><td>≥ 96</td><td></td><td></td><td></td></tr>' +
      S.t('<tr><th>Levegő vagy oxigén</th><td></td><td>oxigén</td><td></td><td>levegő</td><td></td><td></td><td></td></tr>') +
      S.t('<tr><th>Szisztolés RR Hgmm</th><td>≤ 90</td><td>91–100</td><td>101–110</td><td>111–219</td><td></td><td></td><td>≥ 220</td></tr>') +
      S.t('<tr><th>Pulzus /perc</th><td>≤ 40</td><td></td><td>41–50</td><td>51–90</td><td>91–110</td><td>111–130</td><td>≥ 131</td></tr>') +
      S.t('<tr><th>Tudatállapot</th><td></td><td></td><td></td><td>éber (A)</td><td></td><td></td><td>C, V, P, U</td></tr>') +
      S.t('<tr><th>Hőmérséklet °C</th><td>≤ 35,0</td><td></td><td>35,1–36,0</td><td>36,1–38,0</td><td>38,1–39,0</td><td>≥ 39,1</td><td></td></tr></tbody></table>') +
      S.t('<p class="muted ss-small">Értékelés: 0 – alacsony; 1–4 – alacsony; bármely paraméter 3 pont – alacsony–közepes (sürgős, osztályos válasz); 5–6 – közepes (sürgős válasz); 7 vagy több – magas (sürgősségi válasz). Forrás: Royal College of Physicians, NEWS2 (2017). A 2. SpO₂-skála (pl. ismert hiperkapniás légzési elégtelenség) itt nincs modellezve.</p>');
  }
  function vitWarn() {
    return S.t('<div class="note warn ss-bigwarn" role="note"><b class="t">⚠️ Oktatási szimuláció – NEM klinikai döntéstámogatás!</b><p>Kitalált esetek, egyszerűsített NEWS2 pontozással. Valódi betegellátásban mindig az intézmény protokollja, a klinikai megítélés és az orvos utasítása az irányadó. A NEWS2 16 év feletti, nem várandós felnőttekre készült. Vészhelyzetben: 112.</p></div>');
  }
  function pageVital(main, id) {
    var c = VIT.filter(function (x) { return x.id === id; })[0];
    if (!c) {
      var b = best('vitalis');
      main.innerHTML = crumbs(S.t('Vitális paraméterek')) + S.t('<h1>🩺 Ápolói vitális paraméter esetek</h1><p class="lead">') + (uni() ? S.t('Értékeld a vitális paramétereket a NEWS2 (National Early Warning Score 2) szerint, számold ki a pontszámot, és válaszd ki a megfelelő ellátási szintet és értesítést.') : S.t('Nézd meg a beteg értékeit: melyik rendben van, melyik nem? Számold ki a pontokat, és döntsd el, mit teszel és kinek szólsz.')) + '</p>' + vitWarn() +
        '<div class="learn-grid">' + VIT.map(function (x, i) { return '<a class="card learn-tile" href="#/szakmasim/vitalis/' + x.id + '"><span class="ico">' + (b[x.id] ? '✅' : '🩺') + '</span><b>' + (i + 1) + '. ' + esc(x.title) + '</b><small>' + esc(x.who.slice(0, 80)) + '…' + (b[x.id] ? S.t(' · legjobb: ') + fmtN(b[x.id]) + S.t(' pont') : '') + '</small></a>'; }).join('') + '</div>' +
        '<details class="card pad"' + (uni() ? ' open' : '') + S.t('><summary><b>📋 A NEWS2 táblázat</b></summary>') + newsTable() + '</details>' +
        S.t('<h2>📚 Kapcsolódó</h2><div class="chips"><a class="chip" href="#/lecke/apolas/vitalis">🩺 Vitális paraméterek lecke</a><a class="chip" href="#/vizsga/apolas">📝 Vizsgafelkészítő</a><a class="chip" href="#/tantargy/apolas">📚 Ápolás tananyag</a></div>');
      return true;
    }
    var N = news(c.p), stage = 0, marks = {}, pts = 0, guess = null, lv = null, nt = null, levOpts = S.shuffle([0, 1, 2, 3]), notOpts = S.shuffle([0, 1, 2, 3]);
    function paint() {
      var h = crumbs(S.t('Vitális paraméterek')) + '<h1>🩺 ' + esc(c.title) + '</h1>' + vitWarn() + S.t('<div class="note"><b class="t">A beteg</b><p>') + esc(c.who) + '</p></div>' +
        S.t('<div class="card pad"><h3>1. Normál vagy eltérő?</h3><p class="muted ss-small">Ebben a szimulációban „normál” = a NEWS2 0 pontos sávja.</p><div class="ss-vt">') + ORDER.map(function (k) {
          var s = N.parts[k], m = marks[k], fbk = stage > 0 ? (((s === 0) === (m === 'n')) ? ' ok' : ' bad') : '';
          return '<div class="ss-vrow' + fbk + '"><span class="ss-vn">' + esc(NP[k].n) + '</span><b class="ss-vv">' + esc(val(k, c.p)) + '</b><span class="ss-vb">' +
            '<button type="button" class="btn sm' + (m === 'n' ? ' on' : '') + '" data-m="' + k + '" data-v="n"' + (stage ? ' disabled' : '') + S.t('>Normál</button><button type="button" class="btn sm') + (m === 'e' ? ' on' : '') + '" data-m="' + k + '" data-v="e"' + (stage ? ' disabled' : '') + S.t('>Eltérő</button></span>') +
            (stage > 0 ? '<span class="ss-vs">' + s + S.t(' pont · normál: ') + esc(NP[k].norm) + '</span>' : '') + '</div>'; }).join('') + '</div>' +
        (stage === 0 ? '<p><button type="button" class="btn primary" id="ss-v1"' + (Object.keys(marks).length === ORDER.length ? '' : ' disabled') + S.t('>Ellenőrzés</button></p>') : '') + '</div>';
      if (stage >= 1) h += S.t('<div class="card pad"><h3>2. Mennyi a NEWS2 összpontszám?</h3>') + (stage === 1 ? S.t('<p class="row"><input type="number" id="ss-sum" min="0" max="20" inputmode="numeric" style="width:6em;padding:8px;border-radius:8px;border:1px solid var(--line)"><button type="button" class="btn primary" id="ss-v2">Ellenőrzés</button></p><details><summary>Segítség: a táblázat</summary>') + newsTable() + '</details>'
        : '<p>' + (guess === N.tot ? '✅' : '❌') + S.t(' A te válaszod: <b>') + guess + S.t('</b> · helyesen: <b>') + N.tot + S.t(' pont</b>') + (N.red ? S.t(' (és van 3 pontos paraméter)') : '') + '</p>') + '</div>';
      if (stage >= 2) h += S.t('<div class="card pad"><h3>3. Mit teszel?</h3><div class="vf-opts">') + levOpts.map(function (k) { var cls = stage > 2 ? (k === N.lvl ? ' ok' : k === lv ? ' bad' : '') : ''; return '<button type="button" class="vf-opt' + cls + '" data-l="' + k + '"' + (stage > 2 ? ' disabled' : '') + '>' + esc(LEVELS[k]) + '</button>'; }).join('') + '</div></div>';
      if (stage >= 3) h += S.t('<div class="card pad"><h3>4. Kit értesítesz?</h3><div class="vf-opts">') + notOpts.map(function (k) { var cls = stage > 3 ? (k === N.lvl ? ' ok' : k === nt ? ' bad' : '') : ''; return '<button type="button" class="vf-opt' + cls + '" data-n="' + k + '"' + (stage > 3 ? ' disabled' : '') + '>' + esc(NOTIFY[k]) + '</button>'; }).join('') + '</div></div>';
      if (stage >= 4) {
        var p = r10(pts);
        h += '<div class="card pad vf-result ok" role="status"><div class="vf-big">' + fmtN(p) + S.t(' pont</div><p><b>NEWS2 = ') + N.tot + '</b> → ' + [S.t('alacsony kockázat (0)'), S.t('alacsony kockázat (1–4)'), N.tot >= 5 ? S.t('közepes kockázat (5–6)') : S.t('alacsony–közepes: egy paraméter 3 pontos'), S.t('magas kockázat (≥ 7)')][N.lvl] + '.</p><p>' + esc(LEVELS[N.lvl]) + S.t('. Értesítés: ') + esc(NOTIFY[N.lvl]) + '.</p>' + (c.extra ? '<p>' + esc(c.extra) + '</p>' : '') +
          S.t('<p class="muted ss-small">A valódi ellátásban a döntés mindig a klinikai megítélésen és a helyi protokollon múlik; aggodalom esetén a pontszámtól függetlenül is szólni kell.</p></div>');
      }
      h += S.t('<p class="row"><a class="btn" href="#/szakmasim/vitalis">← Másik eset</a></p>');
      main.innerHTML = h;
      main.querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { marks[b.dataset.m] = b.dataset.v; paint(); }); });
      var b1 = main.querySelector('#ss-v1'); if (b1) b1.addEventListener('click', function () { ORDER.forEach(function (k) { if ((N.parts[k] === 0) === (marks[k] === 'n')) pts += 50; }); stage = 1; paint(); });
      var b2 = main.querySelector('#ss-v2'); if (b2) b2.addEventListener('click', function () {
        var v = parseInt(main.querySelector('#ss-sum').value, 10); if (isNaN(v)) return;
        guess = v; pts += v === N.tot ? 250 : Math.abs(v - N.tot) === 1 ? 100 : 0; stage = 2; paint();
      });
      main.querySelectorAll('[data-l]').forEach(function (b) { b.addEventListener('click', function () { lv = +b.dataset.l; if (lv === N.lvl) pts += 200; stage = 3; paint(); }); });
      main.querySelectorAll('[data-n]').forEach(function (b) {
        b.addEventListener('click', function () {
          nt = +b.dataset.n; if (nt === N.lvl) pts += 200; stage = 4;
          var p = r10(pts); done('vitalis', c.id, p);
          ev({ type: 'szimulator', gid: 'apolas', tid: 'szakmasim-vitalis-' + c.id, sn: S.t('🩺 Vitális paraméter esetek'), tn: c.title, score: p, label: '🩺 ' + c.title + ' – ' + p + S.t(' pont'), href: '#/szakmasim/vitalis/' + c.id });
          paint();
        });
      });
    }
    paint();
    return true;
  }

  /* ======================================================================
   * áttekintő
   * ====================================================================== */
  function pageHub(main) {
    var bv = best('villany'), bo = best('obd'), bt = best('vitalis');
    function cnt(o) { return Object.keys(o).length; }
    main.innerHTML = crumbs() + S.t('<div class="vf-hero ss-hero"><h1>🧰 Szakmai szimulátorok</h1><p class="lead">Gyakorold a szakma „kézzel fogható” részét: mérj, diagnosztizálj, dönts – biztonságosan, a képernyőn.</p></div>') +
      '<div class="learn-grid">' +
      S.t('<a class="card learn-tile" href="#/szakmasim/villany"><span class="ico">🔌</span><b>Villanyszerelői mérés</b><small>Rajzolt multiméter (feszültség, ellenállás, folytonosság, lakatfogó), ') + VCASES.length + S.t(' hibás áramkör. Megoldva: ') + cnt(bv) + '/' + VCASES.length + '</small></a>' +
      S.t('<a class="card learn-tile" href="#/szakmasim/obd"><span class="ico">🚘</span><b>OBD-II autódiagnosztika</b><small>Hibakód-olvasó, tünet → kód → ellenőrzés → javítás, ') + OBD.length + S.t(' eset. Megoldva: ') + cnt(bo) + '/' + OBD.length + '</small></a>' +
      S.t('<a class="card learn-tile" href="#/szakmasim/vitalis"><span class="ico">🩺</span><b>Ápolói vitális paraméterek</b><small>NEWS2 pontozás, ') + VIT.length + S.t(' beteg-eset: normál vagy eltérő, mit teszel, kit értesítesz. Megoldva: ') + cnt(bt) + '/' + VIT.length + '</small></a></div>' +
      S.t('<h2>📚 Kapcsolódó</h2><div class="chips"><a class="chip" href="#/vizsga">📝 Vizsgafelkészítők</a><a class="chip" href="#/tantargy/villanyszereles">⚡ Villanyszerelés</a><a class="chip" href="#/tantargy/autoszereles">🚗 Autószerelés</a><a class="chip" href="#/tantargy/apolas">🩺 Ápolás</a>') +
      trouble('fi-old-le') + trouble('lampa-nem-eg') + trouble('auto-nem-indul') + '</div>';
    return true;
  }

  S.szakmasim = { solve: solve, baseEdges: baseEdges, news: news, VCASES: VCASES, OBD: OBD, VIT: VIT };
  S.addRoute('szakmasim', { title: S.t('Szakmai szimulátorok'), nav: '', page: function (main, rest) {
    var k = rest && rest[0];
    if (k === 'villany') return pageVillany(main, rest[1]);
    if (k === 'obd') return pageObd(main, rest[1]);
    if (k === 'vitalis') return pageVital(main, rest[1]);
    return pageHub(main);
  } });
})();
