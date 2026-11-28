/* 📖 Irodalmi művek kalauza – kötelező olvasmányok.
 * Művenként: rövid tartalom (spoilervédelemmel), a szereplők kapcsolati hálója (interaktív SVG gráf),
 * kattintható cselekmény-idővonal, helyszínek, témák és motívumok, értelmezés (iskolai / egyetemi szint),
 * a szerző, „Tudtad?” érdekességek és 10 kérdéses kvíz.
 * Az adatok a data/irodalom/<mű>.js fájlokban vannak (lusta betöltés: data-lazy="irodalom"),
 * mindegyik így jelentkezik be:  (STUDIE.irodalom = STUDIE.irodalom || []).push({ … })
 * Útvonalak: #/irodalom  ·  #/irodalom/<mű-azonosító>
 * Szerzői jog: minden szöveg saját összefoglaló; a még védett művekből (pl. Örkény, Szabó Magda) nincs idézet. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  var TIPUS = {
    rokon: { t: 'rokon', c: '#2e9e6b', d: '' },
    barat: { t: 'barát, szövetséges', c: '#3d7be0', d: '' },
    szerelem: { t: 'szerelem, házasság', c: '#d6409f', d: '' },
    ellenseg: { t: 'ellenség, ellenfél', c: '#d64545', d: '7 5' },
    egyeb: { t: 'más kapcsolat', c: '#8a8f9c', d: '2 5' }
  };
  var CSOP = ['#c2417a', '#2357d9', '#b7791f', '#2f855a', '#7b4fc9', '#5f6b7a'];
  var SZAKASZ = [['', 'Mind'], ['56', '5–6. évfolyam'], ['78', '7–8. évfolyam'], ['912', '9–12. évfolyam']];

  function list() { return (S.irodalom || []).slice().sort(function (a, b) { return a.sorrend - b.sorrend; }); }
  function byId(id) { return list().filter(function (m) { return m.id === id; })[0]; }
  function uni() { return S.level === 'egyetem'; }
  function md(t) { return S.md ? S.md(t) : '<p>' + esc(t) + '</p>'; }
  function il(t) { return S.inline ? S.inline(t) : esc(t); }
  function store(k, d) { return S.store.get('irodalom.' + k, d); }
  function save(k, v) { S.store.set('irodalom.' + k, v); }
  function spoilerOn() { return store('spoiler', true) !== false; }

  /* az idővonal (js/idovonal.js) eseményazonosítója – ugyanazzal a képlettel, amellyel ott készül */
  function ivId(y, t) { return (y < 0 ? 'm' + Math.round(-y) : String(Math.floor(y))) + '-' + S.norm(t).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30); }
  function ivLink(m) {
    if (!m.iv) return '';
    var ev = S.idovonal && S.idovonal.esemenyek.filter(function (e) { return e.t === m.iv; })[0];
    if (ev) return '<a class="chip" href="#/idovonal?e=' + encodeURIComponent(ev.id || ivId(ev.y, ev.t)) + '">🕰️ Az idővonalon: ' + esc(ev.t) + '</a>';
    return '';
  }
  function lessonLinks(m) {
    return (m.lk || []).map(function (ref) {
      var p = ref.split('/'), s = S.subjects.filter(function (x) { return x.id === p[0]; })[0];
      var l = s && s.lessons.filter(function (x) { return x.id === p[1]; })[0];
      return l ? '<a class="chip" href="#/lecke/' + p[0] + '/' + p[1] + '">' + (s.icon || '📚') + ' Lecke: ' + esc(l.title) + '</a>' : '';
    }).join('');
  }

  /* ================= HUB ================= */
  function hub(main, params) {
    var all = list(), read = store('olvasott', {}), best = store('kviz', {});
    var nRead = all.filter(function (m) { return read[m.id]; }).length;
    var pts = all.reduce(function (s, m) { return s + (best[m.id] || 0); }, 0);
    var sz = params.sz || store('szakasz', '');
    var nChar = all.reduce(function (s, m) { return s + m.szereplok.length; }, 0);
    main.innerHTML = '<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><span>Irodalmi kalauz</span></nav>' +
      '<h1>📖 Irodalmi művek kalauza</h1>' +
      '<p class="lead">' + (uni()
        ? all.length + ' kötelező olvasmány a magyar irodalomból: tartalom, ' + nChar + ' szereplő kapcsolati hálója, cselekmény-idővonal, valamint irodalomtörténeti háttér és poétikai elemzés.'
        : all.length + ' kötelező olvasmány, érthetően: miről szól, ki kicsoda (' + nChar + ' szereplő kapcsolati hálóban), mi történik egymás után, és min érdemes elgondolkodni.') + '</p>' +
      '<div class="ir-stats"><div class="card pad"><b>' + nRead + ' / ' + all.length + '</b><span>elolvasott mű</span></div>' +
      '<div class="card pad"><b>' + S.fmt(pts, 0) + '</b><span>kvízpont (művenként legfeljebb 1000)</span></div></div>' +
      '<div class="chips ir-filter" role="group" aria-label="Évfolyam">' + SZAKASZ.map(function (x) {
        return '<button type="button" class="chip' + (x[0] === sz ? ' on' : '') + '" data-sz="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') +
      '<input type="search" class="ir-search" placeholder="🔎 Cím, szerző, szereplő…" aria-label="Keresés a művek között"></div>' +
      '<div class="grid ir-grid"></div>' +
      '<section class="card pad ir-era"><h2>🕰️ A művek az időben</h2><p class="muted">Mikor születtek? Kattints egy pöttyre!</p><div class="ir-erasvg"></div></section>' +
      '<div class="note ir-note"><p><b>Melyik kötelező?</b> A lista a 2020-as Nemzeti alaptantervhez kiadott kerettanterv kötelező olvasmányaiból válogat. Az évfolyam-besorolás iskolánként eltérhet; ahol a kerettanterv két mű közül enged választani, azt a kártyán jelezzük. ' +
      'A kalauz nem helyettesíti a mű elolvasását – a tartalmi összefoglalók <b>saját szövegek</b>, a még szerzői jogi védelem alatt álló művekből nem idézünk.</p></div>';
    var grid = main.querySelector('.ir-grid'), q = '';
    function paint() {
      var nq = S.norm(q);
      var items = all.filter(function (m) {
        if (sz && m.szakasz !== sz) return false;
        if (!nq) return true;
        return S.norm([m.cim, m.szerzo.n, m.mufaj].concat(m.szereplok.map(function (c) { return c.n; })).join(' ')).indexOf(nq) >= 0;
      });
      grid.innerHTML = items.length ? items.map(function (m) {
        return '<a class="card tile ir-tile" href="#/irodalom/' + m.id + '" style="--tile:' + m.szin + '"><span class="ico">' + m.ikon + '</span>' +
          '<h3>' + esc(m.cim) + '</h3><p><b>' + esc(m.szerzo.n) + '</b> · ' + esc(m.ev) + '</p><p>' + esc(m.rovid) + '</p>' +
          '<span class="meta">' + esc(m.evfolyam) + (read[m.id] ? ' · ✅ elolvastam' : '') + (best[m.id] ? ' · 🏆 ' + best[m.id] + ' pont' : '') + '</span></a>';
      }).join('') : '<p class="muted">Nincs találat.</p>';
    }
    paint();
    main.querySelectorAll('.ir-filter .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        sz = b.dataset.sz; save('szakasz', sz);
        main.querySelectorAll('.ir-filter .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        paint();
      });
    });
    main.querySelector('.ir-search').addEventListener('input', function (e) { q = e.target.value; paint(); });
    eraStrip(main.querySelector('.ir-erasvg'), all);
    return true;
  }

  /* évszám-szalag a művekről */
  function eraStrip(box, all) {
    var y0 = 1800, y1 = 1980, W = 900, H = 150, pad = 30;
    function x(y) { return pad + (y - y0) / (y1 - y0) * (W - 2 * pad); }
    var sorted = all.slice().sort(function (a, b) { return a.evSzam - b.evSzam; });
    var ticks = '';
    for (var y = y0; y <= y1; y += 20) ticks += '<line x1="' + x(y) + '" y1="78" x2="' + x(y) + '" y2="86" class="ir-tick"/><text x="' + x(y) + '" y="104" class="ir-ticklab">' + y + '</text>';
    var dots = sorted.map(function (m, i) {
      var up = i % 2 === 0, yy = up ? 40 - (i % 4 === 0 ? 0 : 16) : 128 + (i % 4 === 1 ? 0 : 14);
      return '<a href="#/irodalom/' + m.id + '" class="ir-edot"><title>' + esc(m.cim + ' (' + m.ev + ')') + '</title>' +
        '<line x1="' + x(m.evSzam) + '" y1="82" x2="' + x(m.evSzam) + '" y2="' + (up ? yy + 4 : yy - 12) + '" class="ir-estem"/>' +
        '<circle cx="' + x(m.evSzam) + '" cy="82" r="7" fill="' + m.szin + '"/>' +
        '<text x="' + x(m.evSzam) + '" y="' + yy + '" class="ir-elab">' + esc(m.rovidCim || m.cim) + '</text></a>';
    }).join('');
    box.innerHTML = '<div class="ir-scroll"><svg viewBox="0 0 ' + W + ' ' + (H + 10) + '" class="ir-erasv" role="img" aria-label="A művek keletkezése 1800 és 1980 között">' +
      '<line x1="' + pad + '" y1="82" x2="' + (W - pad) + '" y2="82" class="ir-axis"/>' + ticks + dots + '</svg></div>';
  }

  /* ================= MŰ OLDAL ================= */
  function page(main, m) {
    var read = store('olvasott', {}), best = store('kviz', {});
    var spo = spoilerOn();
    var secs = [['tartalom', '📜 Tartalom'], ['szereplok', '🕸️ Szereplők'], ['idovonal', '🧭 Cselekmény'], ['helyszinek', '📍 Helyszínek'], ['temak', '💭 Témák'],
      ['ertelmezes', '🔍 Értelmezés'], ['szerzo', '✍️ A szerző'], ['tudtad', '💡 Tudtad?'], ['kviz', '❓ Kvíz']];
    var others = list().filter(function (x) { return x.id !== m.id; });
    main.innerHTML = '<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><a href="#/irodalom">Irodalmi kalauz</a><span>›</span><span>' + esc(m.cim) + '</span></nav>' +
      '<header class="ir-head" style="--tile:' + m.szin + '"><span class="ir-hico">' + m.ikon + '</span><div><h1>' + esc(m.cim) + '</h1>' +
      '<p class="ir-meta"><b>' + esc(m.szerzo.n) + '</b> · ' + esc(m.ev) + ' · ' + esc(m.mufaj) + '</p>' +
      '<p class="ir-badges"><span class="badge">🎒 ' + esc(m.evfolyam) + '</span>' +
      (m.vedett ? '<span class="badge ir-b-ved" title="A szerző halála óta még nem telt el 70 év">©️ szerzői jogi védelem alatt – nincs idézet</span>' : '<span class="badge ir-b-kk">📗 közkincs</span>') + '</p></div></header>' +
      '<p class="lead">' + esc(m.rovid) + '</p>' +
      '<div class="ir-toolbar"><button type="button" class="btn sm' + (read[m.id] ? ' on' : '') + '" id="ir-read">' + (read[m.id] ? '✅ Elolvastam' : '📘 Megjelölöm: elolvastam') + '</button>' +
      '<button type="button" class="btn sm' + (spo ? ' on' : '') + '" id="ir-spo" aria-pressed="' + spo + '">' + (spo ? '🙈 Spoilervédelem: be' : '👀 Spoilervédelem: ki') + '</button></div>' +
      '<nav class="chips ir-jump" aria-label="Ugrás">' + secs.map(function (s) { return '<button type="button" class="chip" data-go="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</nav>' +
      (m.bevezeto ? '<section class="card pad ir-sec">' + md(uni() && m.bevezetoUni ? m.bevezetoUni : m.bevezeto) + '</section>' : '') +
      '<section class="card pad ir-sec" id="ir-tartalom"><h2>📜 Rövid tartalom</h2>' +
      '<p class="ir-warn">⚠️ <b>Spoiler!</b> A részek összefoglalója a mű végét is elárulja – csak akkor nyisd ki, ha már olvastad, vagy nem bánod.' + (m.tagolasMegj ? ' <span class="muted">' + esc(m.tagolasMegj) + '</span>' : '') + '</p>' +
      '<div class="ir-chapters">' + m.tartalom.map(function (c, i) {
        return '<details class="ir-ch" id="ir-ch-' + i + '"><summary><span class="ir-chn">' + esc(c.c) + '</span>' + (c.cim ? ' <span class="ir-cht">' + esc(c.cim) + '</span>' : '') + '</summary><div class="ir-chb">' + md(c.t) + '</div></details>';
      }).join('') + '</div></section>' +
      '<section class="card pad ir-sec" id="ir-szereplok"><h2>🕸️ A szereplők kapcsolati hálója</h2><p class="muted">Kattints egy szereplőre (vagy válaszd ki a listából): kiemeljük a kapcsolatait, és lent elolvashatod, ki ő. A pöttyöket egérrel vagy ujjal át is húzhatod.</p>' +
      '<div class="ir-legend" role="group" aria-label="Kapcsolattípusok szűrése">' + Object.keys(TIPUS).filter(function (k) { return m.kapcsolatok.some(function (e) { return e[2] === k; }); }).map(function (k) {
        return '<button type="button" class="chip on" data-t="' + k + '" aria-pressed="true"><svg width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="25" y2="5" stroke="' + TIPUS[k].c + '" stroke-width="3"' + (TIPUS[k].d ? ' stroke-dasharray="' + TIPUS[k].d + '"' : '') + '/></svg> ' + TIPUS[k].t + '</button>'; }).join('') + '</div>' +
      '<div class="ir-graphwrap"><div class="ir-scroll ir-gscroll"><svg class="ir-graph" role="group" aria-label="Kapcsolati háló"></svg></div></div>' +
      '<label class="ir-pick"><span>Szereplő:</span> <select id="ir-sel"><option value="">– válassz –</option>' + m.szereplok.map(function (c) { return '<option value="' + c.id + '">' + esc(c.n) + '</option>'; }).join('') + '</select></label>' +
      '<div class="ir-person" aria-live="polite"><p class="muted">Válassz egy szereplőt!</p></div>' +
      '<details class="ir-edges"><summary>Az összes kapcsolat listában (' + m.kapcsolatok.length + ')</summary><ul>' + m.kapcsolatok.map(function (e) {
        return '<li><span class="ir-dot" style="background:' + TIPUS[e[2]].c + '"></span><b>' + esc(nameOf(m, e[0])) + '</b> – <b>' + esc(nameOf(m, e[1])) + '</b>: ' + esc(e[3]) + '</li>'; }).join('') + '</ul></details></section>' +
      '<section class="card pad ir-sec" id="ir-idovonal"><h2>🧭 A cselekmény idővonala</h2><p class="muted">' + m.idovonal.length + ' fordulópont. Kattints egy pontra, vagy lépkedj a nyilakkal!' + (spo ? ' Az első néhány pont után a leírást a spoilervédelem eltakarja – kattints rá, ha megnéznéd.' : '') + '</p>' +
      '<div class="ir-scroll"><ol class="ir-tl">' + m.idovonal.map(function (p, i) {
        return '<li><button type="button" class="ir-tlp" data-i="' + i + '" aria-label="' + (i + 1) + '. ' + esc(p.t) + '"><span class="ir-tln">' + (i + 1) + '</span><span class="ir-tlt">' + esc(p.t) + '</span>' + (p.l ? '<small>' + esc(p.l) + '</small>' : '') + '</button></li>';
      }).join('') + '</ol></div><div class="ir-tlbox" aria-live="polite"></div></section>' +
      '<section class="card pad ir-sec" id="ir-helyszinek"><h2>📍 Helyszínek</h2><div class="ir-places">' + m.helyszinek.map(function (h) {
        return '<div class="ir-place"><b>' + esc(h.n) + '</b><p>' + il(h.le) + '</p></div>'; }).join('') + '</div></section>' +
      '<section class="card pad ir-sec" id="ir-temak"><h2>💭 Fő témák és motívumok</h2><h3>Témák</h3><ul class="ir-themes">' + m.temak.map(function (t) {
        return '<li><b>' + esc(t.n) + '</b> – ' + il(t.le) + '</li>'; }).join('') + '</ul><h3>Motívumok</h3><div class="ir-motifs">' + m.motivumok.map(function (t) {
        return '<div class="ir-motif"><b>' + esc(t.n) + '</b><p>' + il(t.le) + '</p></div>'; }).join('') + '</div></section>' +
      '<section class="card pad ir-sec" id="ir-ertelmezes"><h2>🔍 Értelmezési szempontok</h2>' +
      '<h3>🎒 Iskolai szinten – amin érdemes elgondolkodni</h3><ul>' + m.ertelmezes.iskolai.map(function (t) { return '<li>' + il(t) + '</li>'; }).join('') + '</ul>' +
      (uni()
        ? '<h3>🎓 Irodalomtörténeti háttér</h3>' + md(m.ertelmezes.hatter) + '<h3>🎓 Poétika, műfaj, forma</h3>' + md(m.ertelmezes.poetika) +
          (m.ertelmezes.recepcio ? '<h3>🎓 Fogadtatás és utóélet</h3>' + md(m.ertelmezes.recepcio) : '')
        : '<div class="note"><p>🎓 Egyetemi szinten irodalomtörténeti hátteret, poétikai elemzést (műfaj, verselés, szerkezet, elbeszélői nézőpont) és a mű fogadtatását is megmutatjuk. <button type="button" class="linkish" data-level="egyetem">Váltás egyetemi szintre</button></p></div>') + '</section>' +
      '<section class="card pad ir-sec" id="ir-szerzo"><h2>✍️ A szerző: ' + esc(m.szerzo.n) + ' <small class="muted">(' + esc(m.szerzo.el) + ')</small></h2>' + md(m.szerzo.le) + (uni() && m.szerzo.uni ? md(m.szerzo.uni) : '') + '</section>' +
      '<section class="card pad ir-sec" id="ir-tudtad"><h2>💡 Tudtad?</h2><ul class="ir-facts">' + m.tudtad.map(function (t) { return '<li>' + il(t) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="card pad ir-sec" id="ir-kviz"><h2>❓ Kvíz – ' + m.kviz.length + ' kérdés</h2><p class="muted">Minden helyes válasz 100 pont. ' + (best[m.id] ? 'Eddigi legjobb: <b>' + best[m.id] + ' pont</b>.' : '') + '</p><div class="quiz card ir-quiz"></div></section>' +
      '<section class="card pad ir-sec"><h2>🔗 Kapcsolódó</h2><div class="chips">' + lessonLinks(m) + ivLink(m) + '<a class="chip" href="#/idovonal">🕰️ Történelmi idővonal</a></div>' +
      '<h3>Más művek a kalauzban</h3><div class="chips">' + others.map(function (x) { return '<a class="chip" href="#/irodalom/' + x.id + '">' + x.ikon + ' ' + esc(x.cim) + '</a>'; }).join('') + '</div></section>';

    main.querySelectorAll('.ir-jump .chip').forEach(function (b) {
      b.addEventListener('click', function () { var t = main.querySelector('#ir-' + b.dataset.go); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    });
    main.querySelector('#ir-read').addEventListener('click', function () {
      var r = store('olvasott', {}); if (r[m.id]) delete r[m.id]; else r[m.id] = Date.now(); save('olvasott', r);
      this.classList.toggle('on', !!r[m.id]); this.textContent = r[m.id] ? '✅ Elolvastam' : '📘 Megjelölöm: elolvastam';
    });
    main.querySelector('#ir-spo').addEventListener('click', function () {
      save('spoiler', !spoilerOn()); var y = window.scrollY; page(main, m); window.scrollTo(0, y);
    });
    graph(main, m, spo);
    timeline(main, m, spo);
    quiz(main.querySelector('.ir-quiz'), m);
  }
  function nameOf(m, id) { var c = m.szereplok.filter(function (x) { return x.id === id; })[0]; return c ? c.n : id; }

  /* ---------- spoiler-takaró ---------- */
  function blur(html, on) {
    if (!on) return html;
    return '<div class="ir-blur" tabindex="0" role="button" aria-label="Spoiler – kattints a megjelenítéshez"><div class="ir-blurin">' + html + '</div><span class="ir-blurlab">🙈 Spoiler – kattints, ha megnéznéd</span></div>';
  }
  function bindBlur(box) {
    box.querySelectorAll('.ir-blur').forEach(function (b) {
      function open() { b.classList.add('open'); b.removeAttribute('role'); b.removeAttribute('tabindex'); }
      b.addEventListener('click', open);
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  /* ---------- kapcsolati háló ---------- */
  function layout(m, W, H) {
    var n = m.szereplok.length, P = {}, idx = {};
    m.szereplok.forEach(function (c, i) {
      idx[c.id] = i;
      if (c.x != null) { P[c.id] = { x: c.x * W, y: c.y * H, fix: true }; return; }
      var a = 2 * Math.PI * i / n - Math.PI / 2;
      P[c.id] = { x: W / 2 + Math.cos(a) * W * 0.36, y: H / 2 + Math.sin(a) * H * 0.38 };
    });
    var ids = Object.keys(P), L = Math.min(W, H) / 3.2;
    for (var it = 0; it < 400; it++) {
      var F = {}; ids.forEach(function (id) { F[id] = { x: 0, y: 0 }; });
      for (var i = 0; i < ids.length; i++) for (var j = i + 1; j < ids.length; j++) {
        var a = P[ids[i]], b = P[ids[j]], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy + 0.01, d = Math.sqrt(d2), f = 26000 / d2;
        F[ids[i]].x += dx / d * f; F[ids[i]].y += dy / d * f; F[ids[j]].x -= dx / d * f; F[ids[j]].y -= dy / d * f;
      }
      m.kapcsolatok.forEach(function (e) {
        var a = P[e[0]], b = P[e[1]]; if (!a || !b) return;
        var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) + 0.01, f = (d - L) * 0.04;
        F[e[0]].x += dx / d * f; F[e[0]].y += dy / d * f; F[e[1]].x -= dx / d * f; F[e[1]].y -= dy / d * f;
      });
      var cool = 1 - it / 400;
      ids.forEach(function (id) {
        var p = P[id]; if (p.fix) return;
        p.x += Math.max(-20, Math.min(20, F[id].x + (W / 2 - p.x) * 0.004)) * cool;
        p.y += Math.max(-20, Math.min(20, F[id].y + (H / 2 - p.y) * 0.006)) * cool;
        p.x = Math.max(60, Math.min(W - 60, p.x)); p.y = Math.max(40, Math.min(H - 46, p.y));
      });
    }
    return P;
  }
  function graph(main, m, spo) {
    var W = 860, H = 540, svg = main.querySelector('.ir-graph'), person = main.querySelector('.ir-person'), sel = main.querySelector('#ir-sel');
    var P = layout(m, W, H), hidden = {}, cur = '';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var grp = {}; m.szereplok.forEach(function (c) { if (c.cs != null) grp[c.cs] = 1; });
    function r(c) { return c.fo ? 30 : 22; }
    function draw() {
      var es = m.kapcsolatok.map(function (e, k) {
        if (hidden[e[2]]) return '';
        var a = P[e[0]], b = P[e[1]], T = TIPUS[e[2]], on = cur && (e[0] === cur || e[1] === cur), dim = cur && !on;
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        return '<g class="ir-e' + (on ? ' on' : '') + (dim ? ' dim' : '') + '" data-k="' + k + '"><line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" stroke="' + T.c + '"' + (T.d ? ' stroke-dasharray="' + T.d + '"' : '') + '/>' +
          '<text x="' + mx.toFixed(1) + '" y="' + (my + 4).toFixed(1) + '" class="ir-elabel">' + esc(e[4] || e[3]) + '</text></g>';
      }).join('');
      var ns = m.szereplok.map(function (c) {
        var p = P[c.id], on = c.id === cur, nb = cur && m.kapcsolatok.some(function (e) { return !hidden[e[2]] && ((e[0] === cur && e[1] === c.id) || (e[1] === cur && e[0] === c.id)); });
        var dim = cur && !on && !nb, col = CSOP[(c.cs || 0) % CSOP.length];
        return '<g class="ir-n' + (on ? ' on' : '') + (dim ? ' dim' : '') + '" data-id="' + c.id + '" tabindex="0" role="button" aria-label="' + esc(c.n + ' – ' + c.r) + '" transform="translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ')">' +
          '<circle r="' + r(c) + '" fill="' + col + '"/><text class="ir-nico" y="' + (c.fo ? 8 : 6) + '">' + (c.e || esc(c.n.charAt(0))) + '</text>' +
          '<text class="ir-nlab" y="' + (r(c) + 15) + '">' + esc(c.rn || c.n) + '</text></g>';
      }).join('');
      svg.innerHTML = '<g class="ir-es">' + es + '</g><g class="ir-ns">' + ns + '</g>';
    }
    function show(id) {
      cur = id; sel.value = id; draw();
      var c = m.szereplok.filter(function (x) { return x.id === id; })[0];
      if (!c) { person.innerHTML = '<p class="muted">Válassz egy szereplőt!</p>'; return; }
      var rel = m.kapcsolatok.filter(function (e) { return e[0] === id || e[1] === id; });
      person.innerHTML = '<div class="ir-pcard" style="--pc:' + CSOP[(c.cs || 0) % CSOP.length] + '"><h3>' + (c.e ? c.e + ' ' : '') + esc(c.n) + '</h3><p class="ir-role">' + esc(c.r) + '</p><p>' + il(c.le) + '</p>' +
        (c.sp ? blur('<p>' + il(c.sp) + '</p>', spo) : '') +
        (rel.length ? '<h4>Kapcsolatai</h4><ul class="ir-rels">' + rel.map(function (e) {
          var o = e[0] === id ? e[1] : e[0];
          return '<li><span class="ir-dot" style="background:' + TIPUS[e[2]].c + '"></span><button type="button" class="linkish" data-p="' + o + '">' + esc(nameOf(m, o)) + '</button>: ' + esc(e[3]) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
      bindBlur(person);
      person.querySelectorAll('[data-p]').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.p); }); });
    }
    draw();
    /* kattintás és húzás */
    var drag = null, moved = false;
    function pt(ev) { var rc = svg.getBoundingClientRect(); return { x: (ev.clientX - rc.left) / rc.width * W, y: (ev.clientY - rc.top) / rc.height * H }; }
    var drag0 = null;
    svg.addEventListener('pointerdown', function (ev) {
      var g = ev.target.closest('.ir-n'); if (!g) return;
      drag = g.dataset.id; moved = false; drag0 = pt(ev);
      try { svg.setPointerCapture(ev.pointerId); } catch (x) { /* */ }
    });
    svg.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      var p = pt(ev);
      if (!moved && Math.abs(p.x - drag0.x) + Math.abs(p.y - drag0.y) < 6) return;
      moved = true; ev.preventDefault();
      P[drag].x = Math.max(30, Math.min(W - 30, p.x)); P[drag].y = Math.max(30, Math.min(H - 30, p.y)); draw();
    });
    function up() { if (drag && !moved) show(drag === cur ? '' : drag); drag = null; }
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', function () { drag = null; });
    svg.addEventListener('keydown', function (ev) {
      var g = ev.target.closest && ev.target.closest('.ir-n');
      if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); var id = g.dataset.id; show(id === cur ? '' : id); var n = svg.querySelector('.ir-n[data-id="' + id + '"]'); if (n) n.focus(); }
    });
    sel.addEventListener('change', function () { show(sel.value); });
    main.querySelectorAll('.ir-legend .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.dataset.t; hidden[t] = !hidden[t]; b.classList.toggle('on', !hidden[t]); b.setAttribute('aria-pressed', String(!hidden[t])); draw();
      });
    });
    var start = m.szereplok.filter(function (c) { return c.fo; })[0];
    if (start) show(start.id);
  }

  /* ---------- cselekmény-idővonal ---------- */
  function timeline(main, m, spo) {
    var box = main.querySelector('.ir-tlbox'), btns = main.querySelectorAll('.ir-tlp'), n = m.idovonal.length, lim = Math.max(1, Math.ceil(n * 0.3));
    var opened = {};
    function show(i) {
      var p = m.idovonal[i];
      btns.forEach(function (b) { var on = +b.dataset.i === i; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'step' : 'false'); });
      var cur = btns[i], sc = cur && cur.closest('.ir-scroll');
      if (sc) { var rb = cur.getBoundingClientRect(), rs = sc.getBoundingClientRect(); sc.scrollLeft += (rb.left + rb.width / 2) - (rs.left + rs.width / 2); }
      var body = '<p>' + il(p.le) + '</p>' + (p.k != null && m.tartalom[p.k] ? '<p><button type="button" class="linkish" data-ch="' + p.k + '">📜 Ugrás a részhez: ' + esc(m.tartalom[p.k].c) + '</button></p>' : '');
      box.innerHTML = '<div class="ir-tlcard"><div class="ir-tlhead"><span class="ir-tln">' + (i + 1) + '</span><div><h3>' + esc(p.t) + '</h3>' + (p.l ? '<small class="muted">' + esc(p.l) + '</small>' : '') + '</div></div>' +
        (spo && i >= lim && !opened[i] ? blur(body, true) : body) +
        '<div class="row"><button type="button" class="btn sm" data-d="-1"' + (i === 0 ? ' disabled' : '') + '>← Előző</button><span class="muted">' + (i + 1) + ' / ' + n + '</span><button type="button" class="btn sm primary" data-d="1"' + (i === n - 1 ? ' disabled' : '') + '>Következő →</button></div></div>';
      bindBlur(box);
      box.querySelectorAll('.ir-blur').forEach(function (b) { b.addEventListener('click', function () { opened[i] = 1; }); });
      box.querySelectorAll('[data-d]').forEach(function (b) { b.addEventListener('click', function () { show(i + +b.dataset.d); }); });
      var ch = box.querySelector('[data-ch]');
      if (ch) ch.addEventListener('click', function () { var d = main.querySelector('#ir-ch-' + ch.dataset.ch); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { show(+b.dataset.i); }); });
    show(0);
  }

  /* ---------- kvíz (100 pont / helyes válasz) ---------- */
  function quiz(box, m) {
    var order, i, score;
    function start() { order = S.shuffle(m.kviz); i = 0; score = 0; ask(); }
    function ask() {
      if (i >= order.length) return finish();
      var q = order[i], opts = S.shuffle(q.options.map(function (t, k) { return { t: t, ok: k === q.answer }; }));
      box.innerHTML = '<div class="progress">' + (i + 1) + ' / ' + order.length + ' kérdés · ' + S.fmt(score * 100, 0) + ' pont</div><div class="q">' + il(q.q) + '</div>' +
        '<div class="opts">' + opts.map(function (o, k) { return '<button type="button" class="opt" data-k="' + k + '">' + il(o.t) + '</button>'; }).join('') + '</div><div class="after"></div>';
      box.querySelectorAll('.opt').forEach(function (b) {
        b.addEventListener('click', function () {
          var pk = opts[+b.dataset.k];
          if (pk.ok) score++;
          var meta = { key: 'irodalom/' + m.id, q: q.q, your: pk.t, right: q.options[q.answer], href: '#/irodalom/' + m.id, label: m.cim };
          if (S.srsRecord) try { S.srsRecord(q, pk.ok, { label: m.cim, href: '#/irodalom/' + m.id }); } catch (e) { /* */ }
          if (S.logAnswer) try { S.logAnswer(meta, pk.ok); } catch (e) { /* */ }
          box.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; if (opts[+x.dataset.k].ok) x.classList.add('right'); });
          if (!pk.ok) b.classList.add('wrong');
          box.querySelector('.after').innerHTML = '<div class="explain"><b>' + (pk.ok ? '✔ Helyes! +100 pont' : '✘ Nem egészen.') + '</b> ' + il(q.explain || '') + '</div>' +
            '<div class="row" style="margin-top:12px"><button type="button" class="btn primary next">' + (i + 1 < order.length ? 'Következő kérdés →' : 'Eredmény') + '</button></div>';
          var nx = box.querySelector('.next'); nx.addEventListener('click', function () { i++; ask(); }); nx.focus();
        });
      });
    }
    function finish() {
      var pts = score * 100, best = store('kviz', {}), was = best[m.id] || 0;
      if (pts > was) { best[m.id] = pts; save('kviz', best); }
      box.innerHTML = '<div class="score">' + S.fmt(pts, 0) + ' pont</div><p>' + score + ' / ' + order.length + ' helyes válasz. ' +
        (score === order.length ? '🏆 Hibátlan – ezt a művet nagyon ismered!' : score >= 7 ? '👏 Szép munka! Nézd át a hibás kérdéseket, és meglesz az 1000 pont.' : '📖 Érdemes még egyszer átolvasni a tartalmat és a szereplőket.') + '</p>' +
        '<p class="muted">Legjobb eredményed: ' + S.fmt(Math.max(pts, was), 0) + ' pont' + (pts > was && was ? ' (új csúcs!)' : '') + '</p><button type="button" class="btn retry">↻ Újra</button>';
      box.querySelector('.retry').addEventListener('click', start);
    }
    start();
  }

  S.addRoute('irodalom', { title: 'Irodalmi kalauz', nav: '', page: function (main, rest, params) {
    if (!rest[0]) return hub(main, params || {});
    var m = byId(rest[0]); if (!m) return false;
    document.title = m.cim + ' – Irodalmi kalauz – ' + (document.title.split(' – ').pop() || '');
    page(main, m);
    return true;
  } });
})();
