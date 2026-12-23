/* MiTudi – 🎯 „Keresd meg a rajzon!” (rajzkereső) – a Dühöngő „part” játékfajtája (js/duhongo.js, js/szobak.js).
 * A kérdés: „Melyik a(z) <alkatrész>?” – fent egymás mellett több külön alkatrész-rajz (a „Mi miből áll?” modellek
 * – S.models, data/modellek/ – parts[].svg darabjai, egyenként a saját befoglaló dobozukra skálázva, feliratok nélkül),
 * és rá kell bökni a helyesre. A kártyák nagyíthatók (🔍 nagy előnézet: ＋/−, húzás) és forgathatók (↻ 90°-onként).
 *
 * Nehézség (lv): 1 = könnyű (3 lehetőség, egymástól nagyon különböző alkatrészek), 2 = közepes (4, vegyes),
 * 3 = nehéz (6, a célhoz méretben/alakban leginkább hasonló alkatrészek). Minden lehetőség a célalkatrész modelljéből
 * jön (így a név egyértelmű, és a kör végén a szobában mindenki látja, melyik alkatrész mi). Egyetemi szinten a
 * tudományos (latin) név is a kérdésbe kerül.
 *
 * Rossz feladványok kiszűrése – automatikus mérés a valódi rajzon (egy láthatatlan, a képernyő sarkába tett SVG-n):
 *   · befoglaló doboz: a LÁTHATÓ elemek (átlátszó „kattintófelületek” nélkül) getBBox-a + a vonalvastagság fele;
 *   · kitöltöttség: a dobozra feszített rajz 16×16-os rácsán hány pontban van látható festék (elementFromPoint);
 *   · ki: túl apró (a doboz < a rajz 5%-a), túl vékony (oldalarány < 0,12), üres (kitöltöttség < 12%), egyetlen
 *     vonal / kitöltés nélküli, ritka vonalrajz; halvány (a világos háttértől alig eltérő festék < 10%); szétszórt apró
 *     darabok (a legnagyobb összefüggő folt < a rács 4%-a, vagy ritka rajzban < 12%); két szinte azonos kinézetű (a 16×16-os alakrács egyezése tükrözéssel,
 *     forgatással is ≥ 80%, hasonló oldalarány és szín) vagy csak oldalban/méretben különböző nevű (bal/jobb, felső/alsó,
 *     kis/nagy …) alkatrész nem kerül egy kérdésbe.
 * Ezen felül csak a kézzel válogatott, sziluettjéről felismerhető alkatrészek (OK2D) játszhatnak – ld. lent.
 *
 * A kérdés minden adata a kérdésobjektumban van (a szoba gazdája generálja, mindenki ugyanazt kapja):
 *   { y: 'part', v: 2, lv, m: modell, p: a célalkatrész indexe, n: neve, sci, q, o: [{ p: alkatrész-index, b: [x, y, w, h] }],
 *     a: a helyes kártya indexe, i: magyarázat, s }
 * Válasz (players.answers k): a választott kártya indexe (0–5). Értékelés: { c: 0|1, ok, h: kártyaindex, uv: { k } }.
 *
 * S.rajzkereso = { make(used, cfg), body(x, chosen, locked, rev), mount(root, x, chosen, rev, opts), ready(x, sel),
 *   encode(x, sel), decode(x, k), grade(x, k), ans(x, g), fb(x, my, plus, late), measure(m), level(cfg), HINT } */
(function () {
  'use strict';
  var S = window.STUDIE;
  var NS = 'http://www.w3.org/2000/svg';
  var N_BY_LV = { 1: 3, 2: 4, 3: 6 };
  var G = 16; /* alakrács */
  var LIM = { rel: 0.05, ar: 0.12, dens: 0.12, ink: 0.1, big: 0.04, dup: 0.8 };

  /* 🖼️ Kézzel válogatott, „2D-ben felismerhető” alkatrészek (modell-azonosító → az alkatrészek id-i, szóközzel elválasztva).
   * Csak olyan kivágott rajz kerülhet a kérdésbe, amelyet egy átlagos diák / felnőtt felirat és környezet nélkül, pusztán
   * a lapos sziluettje, jellegzetes kinézete alapján felismer és megkülönböztet a modell többi részétől (fogaskerék, csont,
   * kerék, szárny, tüdő, propeller …). NEM kerül be: amit szinte térben kellene „összerakni” fejben (izometrikus / perspektivikus
   * dobozok, lemezek, metszetek – pl. a klíma beltéri háza, kondenzátora, elpárologtatója, inverteres vezérlése), az általános
   * hasábok, csövek, rétegek, absztrakt tartományok, a csak az összeállításban értelmes darabok, és ami a modell egy másik
   * részére hasonlít. A táblázatból kimaradt modell (vagy a 3-nál kevesebb jó részű) egyáltalán nem szerepel a játékban;
   * a felsorolt rész is csak akkor, ha az automatikus szűrőn (measure) is átmegy. Egy szint (3/4/6 lehetőség) csak azokat a
   * modelleket használja, amelyekben legalább ennyi engedélyezett rész van. A kulcs az alkatrész id-je (a sorrend változhat). */
  var OK2D = {
    agy: 'kisagy agytorzs hipofizis kergestest', alaplap: 'socket ram m2 cmos',
    atomeromu: 'kontenment futoelemek szabalyozorudak turbina generator hutotorony', benzinmotor: 'belt valves pistons crank',
    csontvaz: 'koponya gerinc mellkas vallov medence combcsont labszar labfej',
    emesztorendszer: 'gyomor maj epeholyag hasnyalmirigy nyombel vekonybel bolyhok vastagbel',
    'f1-auto': 'monocoque gumik halo hatso-szarny', ful: 'fulkagylo kalapacs ullo kengyel csiga ivjaratok',
    gitar: 'hangolo fogolap hanglyuk fedolap', gozmozdony: 'tuzszekreny fustszekreny kerekek fulke szerkocsi',
    halozat: 'tuzfal router switch ap adatkozpont', helikopter: 'farokrotor farok kabin ciklikus pedalok',
    holegballon: 'burok egofej propan kosar', karora: 'szamlap kerekmu hajszalrugo billego rugohaz gatlokerek',
    kerekpar: 'villa kormany nyereg hajtokar lanckerekek', level: 'oszlopos szivacsos kloroplasztisz klorofill sejtfal',
    madar: 'evezotollak kormanytollak csor sziv', markolo: 'lanctalp fulke gem kanal', meh: 'szarny potroh lep kaptar kasztok',
    mikroszkop: 'okular objektiv durva allvany', muhold: 'akku lendkerek antenna palya', okostelefon: 'kijelzo kamera hatlap',
    raketa: 'hasznos-teher burkolat masodik-hajtomu', repulogep: 'torzs pilotafulke szarny fuggoleges hajtomu', sejt: 'mag der ser golgi',
    tengeralattjaro: 'kulso torony periszkop csavar', tudo: 'legcso jobbtudo baltudo bordak alveolus',
    tuzoltoauto: 'fulke viztartaly letra jelzes sugarcso', varrogep: 'tu talp orso cerna vaz', vese: 'kereg hugyholyag glomerulus proximalis henle',
    vitorlashajo: 'hajotest tokesuly kormany arboc orrvitorla', vizeromu: 'gat gephaz trafo hallepcso', vulkan: 'krater retegek hamufelho'
  };
  var okSet = {};
  function okIds(m) {
    if (!okSet[m.id]) { var o = {}; String(OK2D[m.id] || '').split(' ').forEach(function (k) { if (k) o[k] = 1; }); okSet[m.id] = o; }
    return okSet[m.id];
  }
  function allowed(m, i) { var p = m.parts[i]; return !!(p && p.id && okIds(m)[p.id]); }
  function nAllowed(m) { var n = 0; (m.parts || []).forEach(function (p, i) { if (allowed(m, i)) n++; }); return n; }

  function esc(s) { return S.esc(String(s == null ? '' : s)); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuf(a) { return S.shuffle ? S.shuffle(a.slice()) : a.slice().sort(function () { return Math.random() - 0.5; }); }
  function plain(s) { return String(s || '').replace(/\[\[[^|\]]+\|(.+?)\]\]/g, '$1').replace(/\*\*|__|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim(); }
  function firstSentences(s, max) {
    s = plain(s); if (s.length <= max) return s;
    var cut = s.slice(0, max), dot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
    return dot > 60 ? cut.slice(0, dot + 1) : cut.replace(/\s+\S*$/, '') + '…';
  }
  function vbOf(m) { var v = String((m && m.viewBox) || '0 0 600 420').split(/[\s,]+/).map(Number); return { x: v[0] || 0, y: v[1] || 0, w: v[2] || 600, h: v[3] || 420 }; }
  function noText(s) { return String(s || '').replace(/<text\b[\s\S]*?<\/text>/g, '').replace(/<title\b[\s\S]*?<\/title>/g, ''); }

  /* ---------------------------------------------------------------- szint */
  /* a Dühöngő-beállítás szintje: 'altalanos' | 'kozep' | 'egyetem' (vagy 'konnyu' | 'kozepes' | 'nehez', 1–3); alapból közepes.
   * A Családi kvíz nehézségét (N:1|2|3|L) a js/duhongo.js make() körönként számként adja át (cfg.lv: 1–3) – az erősebb a spec szintjénél. */
  function level(cfg) {
    var v = cfg && (cfg.szint != null ? cfg.szint : cfg.lvl != null ? cfg.lvl : cfg.level != null ? cfg.level : cfg.lv);
    if ((v == null || v === '') && cfg && S.szintek && S.szintek.parse && typeof cfg.k === 'string') v = S.szintek.parse(cfg.k).lv; /* a kérdések forrása (js/szintek.js spec) */
    if ((v == null || v === '' || v === 'x') && cfg && cfg.pool && cfg.pool.length && S.szintek && S.szintek.levelOf) { /* … vagy a kérdésbank tantárgyainak szintje */
      var cnt = {}; cfg.pool.forEach(function (it) { var l = S.szintek.levelOf(it.g); cnt[l] = (cnt[l] || 0) + 1; });
      v = (cnt.alt || 0) >= 0.8 * cfg.pool.length ? 'alt' : (cnt.uni || 0) >= 0.8 * cfg.pool.length ? 'uni' : '';
    }
    if (v == null || v === '') return 2;
    if (typeof v === 'number') return Math.max(1, Math.min(3, Math.round(v)));
    v = String(v).toLowerCase();
    if (/^(1|alt|alap|konny|könny|easy|elem|prim)/.test(v)) return 1;
    if (/^(3|egy|uni|nehez|nehéz|hard)/.test(v)) return 3;
    return 2;
  }

  /* ---------------------------------------------------------------- rajzdarabok */
  var DEF_RE = /<(linearGradient|radialGradient|pattern|clipPath|mask|filter|marker|symbol)\b[^>]*\/>|<(linearGradient|radialGradient|pattern|clipPath|mask|filter|marker|symbol)\b[\s\S]*?<\/\2>/g;
  var defsCache = {};
  /* a modell összes definíciója (színátmenetek, maszkok …) – a backdropból, az overlay-ből és a részekből */
  function defsOf(m) {
    if (defsCache[m.id] != null) return defsCache[m.id];
    var src = String(m.backdrop || '') + String(m.overlay || ''), out = [];
    src.replace(/<defs\b[^>]*>([\s\S]*?)<\/defs>/g, function (a, inner) { out.push(inner); return ''; })
      .replace(DEF_RE, function (a) { out.push(a); return ''; });
    return (defsCache[m.id] = noText(out.join('')));
  }
  /* azonosítók előtaggal, hogy több kártya (és több modell) definíciói ne ütközzenek */
  function prefixIds(s, pre) {
    return s.replace(/\bid="([^"]+)"/g, 'id="' + pre + '$1"').replace(/url\(\s*['"]?#([^)'"]+)['"]?\s*\)/g, 'url(#' + pre + '$1)')
      .replace(/\b((?:xlink:)?href)="#([^"]+)"/g, '$1="#' + pre + '$2"');
  }
  function partInner(m, i, pre) { return prefixIds('<defs>' + defsOf(m) + '</defs>' + noText(m.parts[i].svg), pre); }

  /* ---------------------------------------------------------------- mérés */
  var mcache = {};
  var SKIP = /^(defs|clippath|mask|pattern|marker|symbol|lineargradient|radialgradient|filter|style|title|desc|metadata|stop)$/i;
  var SHAPES = 'path,rect,circle,ellipse,line,polyline,polygon,image';
  function zero(v) { return v === 'none' || v === 'transparent' || /rgba\([^)]*,\s*0(\.0+)?\s*\)$/.test(v); }
  function inSkip(el, root) { for (var e = el.parentNode; e && e !== root; e = e.parentNode) if (e.tagName && SKIP.test(e.tagName)) return true; return false; }
  function hidden(el, root) {
    for (var e = el; e && e !== root; e = e.parentNode) {
      if (!e.tagName) continue;
      var cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return true;
    }
    return false;
  }
  function alphaOf(el, root) { var a = 1; for (var e = el; e && e !== root; e = e.parentNode) if (e.tagName) a *= +getComputedStyle(e).opacity; return a; }
  /* a legnagyobb összefüggő (4-szomszédos) foltrész mérete a rácson */
  function biggest(g) {
    var seen = [], best = 0;
    for (var s0 = 0; s0 < g.length; s0++) {
      if (!g[s0] || seen[s0]) continue;
      var st = [s0], n = 0; seen[s0] = 1;
      while (st.length) {
        var c = st.pop(), r = Math.floor(c / G), q = c % G; n++;
        [[r - 1, q], [r + 1, q], [r, q - 1], [r, q + 1]].forEach(function (d) { var j = d[0] * G + d[1]; if (d[0] >= 0 && d[0] < G && d[1] >= 0 && d[1] < G && g[j] && !seen[j]) { seen[j] = 1; st.push(j); } });
      }
      if (n > best) best = n;
    }
    return best;
  }
  function rgbOf(v, svg) {
    var mm = /url\(\s*["']?#([^)"']+)/.exec(v || '');
    if (mm) { /* színátmenet: a megállók átlaga */
      var gr = svg.querySelector('[id="' + mm[1] + '"]'), sts = gr ? gr.querySelectorAll('stop') : [], acc = [0, 0, 0, 0], n = 0;
      [].forEach.call(sts, function (st) { var cs = getComputedStyle(st), q = rgbOf(cs.stopColor, svg); if (q) { for (var j = 0; j < 4; j++) acc[j] += j === 3 ? q[3] * (+cs.stopOpacity) : q[j]; n++; } });
      return n ? acc.map(function (x) { return x / n; }) : null;
    }
    var c = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/.exec(v || '');
    return c ? [+c[1], +c[2], +c[3], c[4] != null ? +c[4] : 1] : null;
  }
  /* egy modell minden alkatrészének mérése (gyorsítótárazva): { parts: [{ ok, why, bb, rel, ar, dens, grid, col, els }] } */
  function measure(m) {
    if (mcache[m.id]) return mcache[m.id];
    if (typeof document === 'undefined' || !document.body || !document.elementFromPoint) return null;
    var B = vbOf(m), W = 96, host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:0;top:0;width:' + W + 'px;height:' + W + 'px;opacity:0;z-index:2147483647;overflow:hidden;pointer-events:auto';
    document.body.appendChild(host);
    var res = [];
    try {
      m.parts.forEach(function (p, i) {
        var r = { i: i, ok: false, why: '' };
        res.push(r);
        host.innerHTML = '<svg xmlns="' + NS + '" width="' + W + '" height="' + W + '" viewBox="' + B.x + ' ' + B.y + ' ' + B.w + ' ' + B.h + '" style="display:block;width:' + W + 'px;height:' + W + 'px">' + partInner(m, i, 'rkm' + i + '-') + '</svg>';
        var svg = host.firstChild, inv = svg.getScreenCTM().inverse(), x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, els = 0, filled = 0, kinds = {};
        [].forEach.call(svg.querySelectorAll(SHAPES), function (el) {
          el.style.pointerEvents = 'none';
          if (inSkip(el, svg) || hidden(el, svg)) return;
          var cs = getComputedStyle(el), fv = !zero(cs.fill) && +cs.fillOpacity > 0 && el.tagName !== 'line' && el.tagName !== 'polyline',
            sw = parseFloat(cs.strokeWidth) || 0, sv = !zero(cs.stroke) && +cs.strokeOpacity > 0 && sw > 0;
          if (el.tagName === 'polyline' && !zero(cs.fill)) fv = true;
          if (el.tagName === 'image') fv = true;
          if (!fv && !sv) return;
          var bb; try { bb = el.getBBox(); } catch (e) { return; }
          if (!bb || (bb.width <= 0 && bb.height <= 0)) return;
          var M = inv.multiply(el.getScreenCTM()), pad = sv ? sw / 2 : 0, sc = Math.sqrt(Math.abs(M.a * M.d - M.b * M.c)) || 1;
          [[bb.x - pad, bb.y - pad], [bb.x + bb.width + pad, bb.y - pad], [bb.x - pad, bb.y + bb.height + pad], [bb.x + bb.width + pad, bb.y + bb.height + pad]].forEach(function (c) {
            var X = M.a * c[0] + M.c * c[1] + M.e, Y = M.b * c[0] + M.d * c[1] + M.f;
            if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
          });
          el.style.pointerEvents = fv && sv ? 'visiblePainted' : fv ? 'visibleFill' : 'visibleStroke';
          el._rkc = rgbOf(fv ? cs.fill : cs.stroke, svg);
          el._rka = alphaOf(el, svg) * (fv ? +cs.fillOpacity : +cs.strokeOpacity);
          el._rks = !fv;
          els++; if (fv) filled++; kinds[el.tagName] = 1;
          void sc;
        });
        r.els = els; r.filled = filled;
        if (!els || !isFinite(x0)) { r.why = 'üres'; return; }
        x0 = Math.max(B.x, x0); y0 = Math.max(B.y, y0); x1 = Math.min(B.x + B.w, x1); y1 = Math.min(B.y + B.h, y1);
        var bw = x1 - x0, bh = y1 - y0;
        r.bb = [x0, y0, bw, bh];
        r.rel = Math.max(bw / B.w, bh / B.h);
        r.ar = Math.min(bw, bh) / Math.max(bw, bh, 1e-6);
        r.wh = bw / Math.max(bh, 1e-6);
        /* a dobozra feszített rajz rácsa */
        svg.setAttribute('viewBox', x0 + ' ' + y0 + ' ' + Math.max(bw, 1e-3) + ' ' + Math.max(bh, 1e-3));
        svg.setAttribute('preserveAspectRatio', 'none');
        var grid = [], hit = 0, cr = 0, cg = 0, cb = 0, cn = 0, ink = 0, strk = 0, rect = svg.getBoundingClientRect();
        for (var a = 0; a < G; a++) for (var b = 0; b < G; b++) {
          var px = rect.left + (b + 0.5) * W / G, py = rect.top + (a + 0.5) * W / G, e = document.elementFromPoint(px, py), on = !!(e && e !== svg && svg.contains(e));
          grid.push(on ? 1 : 0);
          if (on) {
            hit++; if (e._rks) strk++;
            var c = e._rkc; if (c) { cr += c[0]; cg += c[1]; cb += c[2]; cn++; }
            /* „festék”: az egymáson lévő rétegek együttes fedése × a világos háttértől való színeltérés */
            var stack = document.elementsFromPoint ? document.elementsFromPoint(px, py) : [e], clear = 1;
            for (var z = 0; z < stack.length && clear > 0.02; z++) {
              var el2 = stack[z]; if (el2 === svg || !svg.contains(el2)) continue;
              var c2 = el2._rkc, k2 = c2 ? c2[3] * Math.min(1, Math.sqrt((c2[0] - 241) * (c2[0] - 241) + (c2[1] - 244) * (c2[1] - 244) + (c2[2] - 250) * (c2[2] - 250)) / 70) : 1;
              clear *= 1 - (el2._rka == null ? 1 : el2._rka) * k2;
            }
            ink += 1 - clear;
          }
        }
        r.grid = grid; r.dens = hit / (G * G); r.col = cn ? [cr / cn, cg / cn, cb / cn] : [128, 128, 128];
        r.ink = ink / (G * G); r.strk = hit ? strk / hit : 0; r.big = biggest(grid) / (G * G);
        if (r.rel < LIM.rel) r.why = 'apró';
        else if (r.ar < LIM.ar) r.why = 'vékony';
        else if (r.dens < LIM.dens) r.why = 'üres';
        else if (r.ink < LIM.ink) r.why = 'halvány';
        else if (r.big < LIM.big || (r.big < 0.12 && r.dens < 0.25)) r.why = 'szórt';
        else if ((!filled && (els < 2 || r.dens < 0.25)) || (r.dens < 0.2 && r.strk > 0.7)) r.why = 'vonal';
        else r.ok = true;
      });
    } finally { document.body.removeChild(host); }
    var names = {};
    m.parts.forEach(function (p) { var k = plain(p.name).toLowerCase(); names[k] = (names[k] || 0) + 1; });
    res.forEach(function (r) { if (r.ok && names[plain(m.parts[r.i].name).toLowerCase()] > 1) { r.ok = false; r.why = 'névismétlés'; } });
    return (mcache[m.id] = { parts: res });
  }

  /* ---------------------------------------------------------------- hasonlóság */
  /* a 16×16-os rács 8 szimmetriája (forgatás, tükrözés): [rács, oldalcsere?] */
  function syms(g) {
    var out = [], t;
    for (var s = 0; s < 8; s++) {
      t = [];
      for (var a = 0; a < G; a++) for (var b = 0; b < G; b++) {
        var r = a, c = b;
        if (s & 4) { var tmp = r; r = c; c = tmp; }
        if (s & 1) r = G - 1 - r;
        if (s & 2) c = G - 1 - c;
        t.push(g[r * G + c]);
      }
      out.push([t, !!(s & 4)]);
    }
    return out;
  }
  function iou(a, b) { var i = 0, u = 0; for (var k = 0; k < a.length; k++) { if (a[k] && b[k]) i++; if (a[k] || b[k]) u++; } return u ? i / u : 1; }
  /* alak-hasonlóság (0–1): a legjobban illeszkedő szimmetria rácsegyezése × oldalarány-egyezés */
  function shapeSim(A, B) {
    var best = 0;
    if (!A._sy) A._sy = syms(A.grid);
    A._sy.forEach(function (sg) {
      var wh = sg[1] ? 1 / A.wh : A.wh, arS = Math.min(wh, B.wh) / Math.max(wh, B.wh);
      var v = iou(sg[0], B.grid) * (0.4 + 0.6 * arS);
      if (v > best) best = v;
    });
    return best;
  }
  function colDist(A, B) { var d = 0; for (var k = 0; k < 3; k++) d += (A.col[k] - B.col[k]) * (A.col[k] - B.col[k]); return Math.sqrt(d); }
  function sim(A, B) { /* nehéz szinthez: alak + méret */
    var sz = Math.min(A.rel, B.rel) / Math.max(A.rel, B.rel);
    return 0.7 * shapeSim(A, B) + 0.3 * sz;
  }
  function nearDup(A, B) {
    var s = shapeSim(A, B);
    return s >= 0.88 || (s >= LIM.dup && colDist(A, B) < 70);
  }
  /* csak oldalban / helyzetben / méretben különböző nevek (a kártyán ez nem látszik) */
  var SIDE = /(^|[\s(,–-])(bal|jobb|felső|alsó|első|hátsó|elülső|külső|belső|nagy|kis|kicsi|kisebb|nagyobb|primer|szekunder|bemeneti|kimeneti|be|ki|fel|le|left|right|upper|lower|top|bottom|front|rear|back|inner|outer|inlet|outlet|input|output|primary|secondary|first|second|big|small|large|little|high|low|hot|cold|meleg|hideg|forró)(-|\s|$)/g;
  function core(n) {
    var s = ' ' + plain(n).toLowerCase().replace(/\([^)]*\)/g, ' ') + ' ', prev;
    do { prev = s; s = s.replace(SIDE, ' '); } while (s !== prev);
    s = s.replace(/\b(nagy|kis|alacsony|magas|low|high)(?=[a-záéíóöőúüű]{4})/g, '');
    return s.replace(/[^a-z0-9áéíóöőúüű]+/g, ' ').trim();
  }
  /* ugyanaz a fajta alkatrész más jelzővel („befolyó tömlő” / „leeresztő tömlő”): a kártyán csak két tömlő látszik –
   * élő tesztben két szinte azonos tömlőrajz közül kellett választani */
  var KIND = /(tömlő|tömlők|cső|csöve|csövek|vezeték|kábel|huzal|csavar|anya|alátét|rugó|tömítés|szelep|bilincs|szíj|lapát|fogaskerék|hose|pipe|tube|cable|wire|screw|bolt|nut|washer|spring|valve|seal|clamp|belt|gear)$/;
  function kindOf(n) { var w = core(n).split(' '), l = w[w.length - 1] || '', m = l.match(KIND); return m ? m[1].replace(/^(csöve|csövek)$/, 'cső').replace(/^tömlők$/, 'tömlő') : ''; }
  function nameClash(a, b) {
    var x = core(a), y = core(b);
    if (!x || !y || x === y) return true;
    var ka = kindOf(a); return !!ka && ka === kindOf(b);
  }
  function compatible(m, M, i, j) {
    return !nearDup(M.parts[i], M.parts[j]) && !nameClash(m.parts[i].name, m.parts[j].name);
  }

  /* ---------------------------------------------------------------- generálás */
  function sciOf(p) {
    var s = plain(p.sci || p.latin || '');
    return s && s.toLowerCase() !== plain(p.name).toLowerCase() ? s : '';
  }
  function article(w) { w = String(w).replace(/^[^0-9A-Za-zÀ-ž]+/, ''); return /^[aáeéiíoóöőuúüű]/i.test(w) ? 'az' : /^[0-9]/.test(w) ? 'a(z)' : 'a'; }
  function pickOptions(m, M, t, lv, n) {
    var pool = M.parts.filter(function (r) { return r.ok && r.i !== t && allowed(m, r.i) && compatible(m, M, t, r.i); }).map(function (r) { return { i: r.i, s: sim(M.parts[t], r) }; });
    if (pool.length < n - 1) return null;
    pool = shuf(pool);
    if (lv === 1) pool.sort(function (a, b) { return a.s - b.s; });
    else if (lv === 3) pool.sort(function (a, b) { return b.s - a.s; });
    var chosen = [t];
    /* könnyű / nehéz: a sorrend elejéről, kis véletlennel; közepes: véletlen sorrend */
    var win = lv === 2 ? pool.length : Math.min(pool.length, n + 2);
    for (var guard = 0; chosen.length < n && guard < 3; guard++) {
      var cand = pool.slice(0, win);
      if (lv !== 2) cand = shuf(cand).sort(function (a, b) { return lv === 1 ? (a.s - b.s) + (Math.random() - 0.5) * 0.15 : (b.s - a.s) + (Math.random() - 0.5) * 0.15; });
      cand.forEach(function (c) {
        if (chosen.length >= n || chosen.indexOf(c.i) >= 0) return;
        if (!chosen.every(function (j) { return compatible(m, M, j, c.i); })) return;
        if (lv === 1 && !chosen.every(function (j) { return sim(M.parts[j], M.parts[c.i]) < 0.62; })) return;
        chosen.push(c.i);
      });
      win = pool.length;
    }
    return chosen.length === n ? chosen : null;
  }
  function make(used, cfg) {
    used = used || {};
    var lv = level(cfg), n = N_BY_LV[lv];
    var ids = shuf(Object.keys(S.models || {}).filter(function (k) { var m = S.models[k]; return S.isTr(m) && m.parts && nAllowed(m) >= n; }));
    ids.sort(function (a, b) { return (used[a] ? 1 : 0) - (used[b] ? 1 : 0); });
    for (var t = 0; t < ids.length && t < 12; t++) {
      var m = S.models[ids[t]], M = measure(m); if (!M) return null;
      if (M.parts.filter(function (r) { return r.ok && allowed(m, r.i); }).length < n) continue;
      var targets = shuf(M.parts.filter(function (r) { return r.ok && allowed(m, r.i); }).map(function (r) { return r.i; }));
      for (var k = 0; k < targets.length && k < 6; k++) {
        var opt = pickOptions(m, M, targets[k], lv, n); if (!opt) continue;
        var ti = targets[k], p = m.parts[ti], order = shuf(opt), nm = plain(p.name), sci = lv === 3 ? sciOf(p) : '';
        used[m.id] = 1;
        var mt = (m.icon ? m.icon + ' ' : '') + plain(m.title);
        return { y: 'part', v: 2, lv: lv, m: m.id, p: ti, n: nm, sci: sci,
          q: S.t('{m} – melyik {a} **{x}**?', { m: mt, a: article(nm), x: nm }) + (sci ? ' ' + S.t('(latinul: {x})', { x: sci }) : ''),
          o: order.map(function (i) { var b = M.parts[i].bb; return { p: i, b: b.map(function (v) { return Math.round(v * 10) / 10; }) }; }),
          a: order.indexOf(ti), i: firstSentences(p.what, 280), s: '🎯 ' + plain(m.title) };
      }
    }
    return null;
  }

  /* ---------------------------------------------------------------- kirajzolás */
  var LET = 'ABCDEF';
  /* négyzetes nézet a doboz köré (így a 90°-os forgatás mindig belefér) */
  function sq(b) { var s = Math.max(b[2], b[3]) * 1.12 || 1; return { x: b[0] + b[2] / 2 - s / 2, y: b[1] + b[3] / 2 - s / 2, s: s, cx: b[0] + b[2] / 2, cy: b[1] + b[3] / 2 }; }
  var uid = 0;
  function cardSvg(m, o, rot, cls) {
    var v = sq(o.b), pre = 'rk' + (++uid) + '-';
    return '<svg xmlns="' + NS + '" class="rk-svg' + (cls ? ' ' + cls : '') + '" viewBox="' + v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ' ' + v.s.toFixed(1) + ' ' + v.s.toFixed(1) + '" focusable="false" aria-hidden="true">' +
      '<g class="rk-rg" transform="rotate(' + (rot || 0) + ' ' + v.cx.toFixed(1) + ' ' + v.cy.toFixed(1) + ')">' + partInner(m, o.p, pre) + '</g></svg>';
  }
  function valid(x) { var m = x && S.models && S.models[x.m]; return !!(m && x.o && x.o.length && x.o.every(function (o) { return m.parts[o.p] && o.b; })); }
  function body(x, chosen, locked, rev) {
    if (!valid(x)) return '<p class="szb-fb bad">' + S.t('Ez a rajz ezen a gépen nem érhető el – frissítsd az oldalt.') + '</p>';
    var m = S.models[x.m];
    return '<div class="rk" data-n="' + x.o.length + '"><div class="rk-grid rk-n' + x.o.length + '" role="group" aria-label="' + esc(S.t('Válaszlehetőségek')) + '">' + x.o.map(function (o, k) {
      var cls = rev ? (k === x.a ? ' ok' : chosen === k ? ' bad' : ' dim') : chosen === k ? ' sel' : '';
      return '<div class="rk-card' + cls + '" data-k="' + k + '">' +
        '<button type="button" class="rk-pick" data-k="' + k + '" aria-pressed="' + (chosen === k) + '" aria-label="' + esc(S.t('{l} rajz', { l: LET.charAt(k) })) + '"' + (locked ? ' aria-disabled="true"' : '') + '>' +
          '<span class="szb-l rk-l">' + LET.charAt(k) + '</span>' + cardSvg(m, o, 0) + '</button>' +
        '<span class="rk-cb"><button type="button" class="rk-rot" data-k="' + k + '" title="' + esc(S.t('Forgatás 90°-kal')) + '" aria-label="' + esc(S.t('{l} rajz forgatása', { l: LET.charAt(k) })) + '">↻</button>' +
          '<button type="button" class="rk-zoom" data-k="' + k + '" title="' + esc(S.t('Nagy előnézet')) + '" aria-label="' + esc(S.t('{l} rajz nagyítása', { l: LET.charAt(k) })) + '">🔍</button></span>' +
        (rev ? '<span class="rk-nm">' + esc(plain(m.parts[o.p].name)) + '</span><span class="rk-who" data-k="' + k + '"></span>' : '') + '</div>';
    }).join('') + '</div></div>';
  }
  /* opts: { pick: function (k) – kijelölés (a hívó ellenőrzi, lehet-e még), others: [{ k, nick, cls }] – a kör végén mások választásai } */
  function mount(root, x, chosen, rev, opts) {
    opts = opts || {};
    var host = root && (root.classList && root.classList.contains('rk') ? root : root.querySelector('.rk'));
    if (!host || !valid(x)) return null;
    var m = S.models[x.m], rot = x.o.map(function () { return 0; }), cur = chosen, live = !rev && typeof opts.pick === 'function';
    function setRot(k) {
      var card = host.querySelector('.rk-card[data-k="' + k + '"] .rk-svg');
      if (card) card.style.transform = 'rotate(' + rot[k] + 'deg)';
    }
    function pick(k) {
      if (!live) return;
      opts.pick(k); cur = k;
      [].forEach.call(host.querySelectorAll('.rk-card'), function (c) { var on = +c.getAttribute('data-k') === k; c.classList.toggle('sel', on); var b = c.querySelector('.rk-pick'); if (b) b.setAttribute('aria-pressed', String(on)); });
    }
    [].forEach.call(host.querySelectorAll('.rk-pick'), function (b) { b.addEventListener('click', function () { if (b.getAttribute('aria-disabled') !== 'true') pick(+b.getAttribute('data-k')); }); });
    [].forEach.call(host.querySelectorAll('.rk-rot'), function (b) { b.addEventListener('click', function () { var k = +b.getAttribute('data-k'); rot[k] += 90; setRot(k); }); });
    [].forEach.call(host.querySelectorAll('.rk-zoom'), function (b) { b.addEventListener('click', function () { zoom(+b.getAttribute('data-k')); }); });
    if (rev && opts.others) opts.others.forEach(function (w) {
      var el = host.querySelector('.rk-who[data-k="' + w.k + '"]'); if (!el) return;
      var s = document.createElement('span'); s.className = 'rk-nick'; s.innerHTML = '<i class="szbd-dot ' + esc(w.cls || '') + '"></i>' + esc(w.nick || ''); el.appendChild(s);
    });
    /* 🔍 nagy előnézet: ＋/− (és Ctrl+görgő, csípés helyett húzás), ↻, ⟲, „Ezt jelölöm ki” */
    function zoom(k) {
      var o = x.o[k], v = sq(o.b), z = 1, cx = v.cx, cy = v.cy, back = document.activeElement;
      var dlg = document.createElement('div');
      dlg.className = 'rk-zm'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', S.t('{l} rajz nagyítása', { l: LET.charAt(k) }));
      dlg.innerHTML = '<div class="rk-zbox card"><div class="rk-ztools"><span class="szb-l rk-l">' + LET.charAt(k) + '</span>' +
        '<button type="button" class="btn" data-a="out" aria-label="' + esc(S.t('Kicsinyítés')) + '">−</button><button type="button" class="btn" data-a="in" aria-label="' + esc(S.t('Nagyítás')) + '">＋</button>' +
        '<button type="button" class="btn" data-a="rot" aria-label="' + esc(S.t('Forgatás 90°-kal')) + '">↻</button><button type="button" class="btn" data-a="0" aria-label="' + esc(S.t('Teljes nézet')) + '">⟲</button>' +
        '<button type="button" class="btn rk-x" data-a="x" aria-label="' + esc(S.t('Bezárás')) + '">✕</button></div>' +
        '<div class="rk-zstage">' + cardSvg(m, o, rot[k], 'rk-zsvg') + '</div>' +
        (live ? '<p class="rk-zfoot"><button type="button" class="btn primary" data-a="pick">' + S.t('✓ Ezt jelölöm ki') + '</button><small class="muted">' + S.t('Nagyítva húzással mozgathatod a rajzot.') + '</small></p>' : '<p class="rk-zfoot"><small class="muted">' + S.t('Nagyítva húzással mozgathatod a rajzot.') + '</small></p>') + '</div>';
      document.body.appendChild(dlg);
      var svg = dlg.querySelector('svg'), g = svg.querySelector('.rk-rg'), drag = null;
      function apply() {
        var s = v.s / z; cx = Math.max(v.x + s / 2, Math.min(v.x + v.s - s / 2, cx)); cy = Math.max(v.y + s / 2, Math.min(v.y + v.s - s / 2, cy));
        svg.setAttribute('viewBox', (cx - s / 2).toFixed(2) + ' ' + (cy - s / 2).toFixed(2) + ' ' + s.toFixed(2) + ' ' + s.toFixed(2));
        g.setAttribute('transform', 'rotate(' + rot[k] + ' ' + v.cx.toFixed(1) + ' ' + v.cy.toFixed(1) + ')');
        svg.classList.toggle('zoomed', z > 1.01);
      }
      function close() {
        document.removeEventListener('keydown', onKey, true);
        if (dlg.parentNode) dlg.parentNode.removeChild(dlg);
        setRot(k);
        if (back && back.focus) try { back.focus(); } catch (e) { /* már nincs */ }
      }
      function act(a) {
        if (a === 'in') z = Math.min(6, z * 1.5); else if (a === 'out') z = Math.max(1, z / 1.5);
        else if (a === '0') { z = 1; cx = v.cx; cy = v.cy; } else if (a === 'rot') rot[k] += 90;
        else if (a === 'x') return close(); else if (a === 'pick') { pick(k); return close(); }
        apply();
      }
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
        else if (e.key === '+' || e.key === '=') act('in'); else if (e.key === '-') act('out'); else if (e.key === 'r' || e.key === 'R') act('rot');
      }
      document.addEventListener('keydown', onKey, true);
      dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); var b = e.target.closest && e.target.closest('[data-a]'); if (b) act(b.getAttribute('data-a')); });
      svg.addEventListener('wheel', function (e) { e.preventDefault(); act(e.deltaY > 0 ? 'out' : 'in'); }, { passive: false });
      svg.addEventListener('pointerdown', function (e) { if (z <= 1.01) return; drag = { x: e.clientX, y: e.clientY, cx: cx, cy: cy, id: e.pointerId }; try { svg.setPointerCapture(e.pointerId); } catch (er) { /* nem támogatott */ } });
      svg.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var f = (v.s / z) / (svg.getBoundingClientRect().width || 1);
        cx = drag.cx - (e.clientX - drag.x) * f; cy = drag.cy - (e.clientY - drag.y) * f; apply();
      });
      svg.addEventListener('pointerup', function () { drag = null; });
      svg.addEventListener('pointercancel', function () { drag = null; });
      apply();
      var first = dlg.querySelector('[data-a="in"]'); if (first) first.focus();
    }
    host._q = x; host._zoom = zoom; /* (tesztekhez) */
    return { zoom: zoom, rotate: function (k) { rot[k] += 90; setRot(k); }, get: function () { return cur; } };
  }

  /* ---------------------------------------------------------------- válasz, értékelés */
  function ready(x, sel) { return typeof sel === 'number' && sel >= 0 && sel < ((x && x.o) || []).length; }
  function encode(x, sel) { return Math.max(0, sel | 0); }
  function decode(x, k) { k = +k; return isFinite(k) && k >= 0 ? Math.round(k) : null; }
  function grade(x, k) {
    var v = decode(x, k);
    if (v == null || !x || !x.o || v >= x.o.length) return { c: 0, ok: false, h: -1 };
    var ok = v === x.a;
    return { c: ok ? 1 : 0, ok: ok, h: v, uv: { k: v } };
  }
  function nameAt(x, k) { var m = S.models && S.models[x.m], o = x.o && x.o[k]; return m && o && m.parts[o.p] ? plain(m.parts[o.p].name) : ''; }
  /* a „ki mit választott” sor a kör végén */
  function ans(x, g) {
    if (!g || g.h < 0) return '—';
    return '<b>' + LET.charAt(g.h) + '</b> ' + (g.ok ? '✅' : '❌ <small class="muted">' + esc(nameAt(x, g.h)) + '</small>');
  }
  /* visszajelzés a kör végén (my: a saját értékelt válaszom vagy null, plus: „+750 pont” html, late: késés szövege) */
  function fb(x, my, plus, late) {
    var right = '<b>' + LET.charAt(x.a) + '</b> – ' + esc(nameAt(x, x.a) || x.n || '');
    if (my && my.g.ok) return '<p class="szb-fb ok">' + S.t('🎯 Eltaláltad!') + (plus || '') + '</p>';
    if (my) return '<p class="szb-fb bad">' + S.t('❌ Nem ez az.') + ' ' + S.t('Ezt választottad: {x}.', { x: '<b>' + LET.charAt(my.g.h) + '</b> – ' + esc(nameAt(x, my.g.h)) }) + ' ' + S.t('A helyes: {x}.', { x: right }) + '</p>';
    return '<p class="szb-fb bad">' + (late || '') + ' ' + S.t('A helyes: {x}.', { x: right }) + '</p>';
  }
  var HINT = S.t('Bökj arra a rajzra, amelyik szerinted a megnevezett alkatrész (↻ forgatja, 🔍 nagyítja), majd véglegesítsd.');

  S.rajzkereso = { make: make, body: body, mount: mount, ready: ready, encode: encode, decode: decode, grade: grade, ans: ans, fb: fb,
    measure: measure, level: level, sim: sim, nearDup: nearDup, core: core, cardSvg: cardSvg, HINT: HINT, N: N_BY_LV, LIM: LIM, OK2D: OK2D, allowed: allowed };
})();
