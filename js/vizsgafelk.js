/* Szakmai vizsgafelkészítők és KRESZ-gyakorló.
 * Útvonalak:  #/vizsga  (áttekintő)  ·  #/vizsga/kresz  ·  #/vizsga/<tantárgy-id>  (pl. #/vizsga/villanyszereles)
 * Adat:
 *   STUDIE.addKresz({ topics: [[id, cím, ikon]], questions: [ { t: 'téma', q, o: ['helyes', 'rossz', …], e, w: 1|3, img: 'sign:stop' | 'lamp:ry' | { cross } } ] })
 *     – a helyes válasz MINDIG az első (o[0]); megjelenítéskor összekeverjük.
 *   STUDIE.addSzakmaFeladatok('tantárgy', [ { l: 'lecke-id', q, o: [...], e } | { l, q, steps: ['1. lépés', '2. lépés', …], e } ])
 *     – „gyakorlati vizsga”-szerű helyzetfeladatok; a steps a HELYES sorrend.
 * A kérdésbankos részhez a Tesztközpont (S.testGroups) kérdéseit használja.
 * Ha az osztályterem elérhető (S.classEvent), a vizsgák végén eseményt küld. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var V = S.vizsga = S.vizsga || {};
  V.kresz = V.kresz || { topics: [], questions: [] };
  V.feladat = V.feladat || {};
  S.addKresz = function (o) {
    (o.topics || []).forEach(function (t) { if (!V.kresz.topics.some(function (x) { return x[0] === t[0]; })) V.kresz.topics.push(t); });
    V.kresz.questions = V.kresz.questions.concat(o.questions || []);
  };
  S.addSzakmaFeladatok = function (sid, list) { V.feladat[sid] = (V.feladat[sid] || []).concat(list); };

  function fmtN(n) { return Math.round(n).toLocaleString(S.locale || 'hu-HU'); }
  function uni() { return S.level === 'egyetem'; }

  /* ===================== SVG: KRESZ-táblák ===================== */
  var RED = '#d0202e', BLUE = '#1f5fbf', BLK = '#1b1b1b', WH = '#ffffff', YEL = '#ffcc00';
  function ring(inner) { return '<circle cx="50" cy="50" r="44" fill="' + WH + '" stroke="' + RED + '" stroke-width="10"/>' + (inner || ''); }
  function tri(inner, down) {
    var p = down ? '8,12 92,12 50,88' : '50,8 94,86 6,86';
    return '<polygon points="' + p + '" fill="' + WH + '" stroke="' + RED + '" stroke-width="8" stroke-linejoin="round"/>' + (inner || '');
  }
  function blueSq(inner) { return '<rect x="6" y="6" width="88" height="88" rx="8" fill="' + BLUE + '" stroke="' + WH + '" stroke-width="3"/>' + (inner || ''); }
  function blueDisc(inner) { return '<circle cx="50" cy="50" r="44" fill="' + BLUE + '" stroke="' + WH + '" stroke-width="3"/>' + (inner || ''); }
  function car(x, y, c) { return '<rect x="' + x + '" y="' + y + '" width="14" height="24" rx="4" fill="' + c + '"/><rect x="' + (x + 3) + '" y="' + (y + 4) + '" width="8" height="6" rx="1" fill="#fff" opacity=".8"/>'; }
  function person(x, y, s, c) {
    s = s || 1; c = c || BLK;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + c + '" stroke="' + c + '" stroke-linecap="round"><circle cx="0" cy="-14" r="4" stroke="none"/>' +
      '<path d="M0 -9 L0 4 M0 4 L-5 14 M0 4 L5 14 M0 -6 L-6 1 M0 -6 L6 0" stroke-width="3" fill="none"/></g>';
  }
  var SIGNS = {
    stop: ['„Állj! Elsőbbségadás kötelező” (STOP)', '<polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill="' + RED + '" stroke="' + WH + '" stroke-width="3"/><text x="50" y="60" text-anchor="middle" font-size="27" font-weight="800" fill="#fff" font-family="Arial,sans-serif">STOP</text>'],
    yield: ['Elsőbbségadás kötelező', tri('', true)],
    mainroad: ['Főútvonal', '<polygon points="50,4 96,50 50,96 4,50" fill="' + WH + '" stroke="' + BLK + '" stroke-width="1.5"/><polygon points="50,18 82,50 50,82 18,50" fill="' + YEL + '" stroke="' + BLK + '" stroke-width="1"/>'],
    mainroadend: ['Főútvonal vége', '<polygon points="50,4 96,50 50,96 4,50" fill="' + WH + '" stroke="' + BLK + '" stroke-width="1.5"/><polygon points="50,18 82,50 50,82 18,50" fill="#bbb"/><path d="M26 38 L62 74 M32 32 L68 68 M38 26 L74 62" stroke="' + BLK + '" stroke-width="3"/>'],
    noentry: ['Behajtani tilos', '<circle cx="50" cy="50" r="45" fill="' + RED + '" stroke="' + WH + '" stroke-width="2"/><rect x="18" y="41" width="64" height="18" fill="#fff"/>'],
    closed: ['Mindkét irányból behajtani tilos', ring()],
    noovertaking: ['Előzni tilos', ring(car(30, 38, RED) + car(55, 38, BLK))],
    speed30: ['Sebességkorlátozás (30 km/h)', ring('<text x="50" y="63" text-anchor="middle" font-size="38" font-weight="800" fill="' + BLK + '" font-family="Arial,sans-serif">30</text>')],
    noparking: ['Várakozni tilos', '<circle cx="50" cy="50" r="44" fill="' + BLUE + '" stroke="' + RED + '" stroke-width="10"/><path d="M22 22 L78 78" stroke="' + RED + '" stroke-width="10"/>'],
    nostopping: ['Megállni tilos', '<circle cx="50" cy="50" r="44" fill="' + BLUE + '" stroke="' + RED + '" stroke-width="10"/><path d="M22 22 L78 78 M78 22 L22 78" stroke="' + RED + '" stroke-width="10"/>'],
    oneway: ['Egyirányú forgalmú út', '<rect x="20" y="4" width="60" height="92" rx="6" fill="' + BLUE + '" stroke="#fff" stroke-width="3"/><path d="M50 18 L66 40 L56 40 L56 82 L44 82 L44 40 L34 40 Z" fill="#fff"/>'],
    crossingped: ['Kijelölt gyalogos-átkelőhely', blueSq('<polygon points="50,14 88,84 12,84" fill="#fff"/><path d="M24 80 L36 72 M38 80 L50 72 M52 80 L64 72 M66 80 L78 72" stroke="' + BLK + '" stroke-width="4"/>' + person(50, 60, 1.3))],
    roundabout: ['Körforgalom', blueDisc([0, 120, 240].map(function (a) {
      return '<g transform="rotate(' + a + ' 50 50)"><path d="M50 22 A28 28 0 0 1 74 36" fill="none" stroke="#fff" stroke-width="8"/><polygon points="80,28 80,46 64,40" fill="#fff"/></g>'; }).join(''))],
    mandright: ['Kötelező haladási irány (jobbra)', blueDisc('<path d="M22 44 L56 44 L56 30 L80 50 L56 70 L56 56 L22 56 Z" fill="#fff"/>')],
    curveright: ['Veszélyes útkanyarulat (jobbra)', tri('<path d="M42 74 L42 56 Q42 42 56 38 L56 32 L66 42 L56 52 L56 46 Q50 48 50 56 L50 74 Z" fill="' + BLK + '"/>')],
    children: ['Gyermekek (iskola, óvoda közelében)', tri(person(40, 66, 1.05) + person(60, 70, 1.25))],
    railbarrier: ['Sorompóval biztosított vasúti átjáró (előjelzés)', tri('<rect x="28" y="50" width="44" height="22" fill="none" stroke="' + BLK + '" stroke-width="3"/><path d="M28 61 L72 61 M39 50 L39 72 M50 50 L50 72 M61 50 L61 72" stroke="' + BLK + '" stroke-width="3"/>')],
    railcross: ['Vasúti átjáró (közvetlenül az átjáró előtt)', '<g transform="rotate(35 50 50)"><rect x="4" y="42" width="92" height="16" fill="#fff" stroke="' + RED + '" stroke-width="4"/></g><g transform="rotate(-35 50 50)"><rect x="4" y="42" width="92" height="16" fill="#fff" stroke="' + RED + '" stroke-width="4"/></g>'],
    lakott: ['Lakott terület kezdete', '<rect x="4" y="22" width="92" height="56" rx="4" fill="#fff" stroke="' + BLK + '" stroke-width="4"/><text x="50" y="57" text-anchor="middle" font-size="19" font-weight="700" fill="' + BLK + '" font-family="Arial,sans-serif">Kisfalu</text>'],
    lakottvege: ['Lakott terület vége', '<rect x="4" y="22" width="92" height="56" rx="4" fill="#fff" stroke="' + BLK + '" stroke-width="4"/><text x="50" y="57" text-anchor="middle" font-size="19" font-weight="700" fill="' + BLK + '" font-family="Arial,sans-serif">Kisfalu</text><path d="M10 72 L90 28" stroke="' + RED + '" stroke-width="6"/>'],
    zsakutca: ['Zsákutca', blueSq('<rect x="42" y="38" width="16" height="48" fill="#fff"/><rect x="22" y="22" width="56" height="16" fill="' + RED + '"/>')],
    autopalya: ['Autópálya', blueSq('<path d="M14 82 L38 30 M86 82 L62 30" stroke="#fff" stroke-width="7"/><path d="M50 82 L50 70 M50 60 L50 50 M50 42 L50 34" stroke="#fff" stroke-width="4"/><path d="M10 32 Q50 18 90 32 L90 42 Q50 28 10 42 Z" fill="#fff"/>')],
    autopalyavege: ['Autópálya vége', blueSq('<path d="M14 82 L38 30 M86 82 L62 30" stroke="#fff" stroke-width="7"/><path d="M10 32 Q50 18 90 32 L90 42 Q50 28 10 42 Z" fill="#fff"/><path d="M12 88 L88 12" stroke="' + RED + '" stroke-width="7"/>')],
    bicycle: ['Kerékpárút', blueDisc('<circle cx="32" cy="60" r="12" fill="none" stroke="#fff" stroke-width="4"/><circle cx="68" cy="60" r="12" fill="none" stroke="#fff" stroke-width="4"/><path d="M32 60 L44 40 L60 40 L68 60 M44 40 L52 60 L60 40 M42 34 L50 34" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>')],
    zona30: ['Korlátozott sebességű övezet (30 km/h)', '<rect x="8" y="4" width="84" height="92" rx="6" fill="#fff" stroke="' + BLK + '" stroke-width="3"/><circle cx="50" cy="40" r="25" fill="#fff" stroke="' + RED + '" stroke-width="7"/><text x="50" y="50" text-anchor="middle" font-size="24" font-weight="800" fill="' + BLK + '" font-family="Arial,sans-serif">30</text><text x="50" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="' + BLK + '" font-family="Arial,sans-serif">ZÓNA</text>'],
    lakopiheno: ['Lakó-pihenő övezet', '<rect x="4" y="14" width="92" height="72" rx="6" fill="' + BLUE + '" stroke="#fff" stroke-width="3"/><path d="M12 54 L26 42 L40 54 L40 72 L12 72 Z" fill="#fff"/>' + person(56, 68, 1, '#fff') + '<circle cx="66" cy="70" r="3.5" fill="#fff"/><rect x="72" y="58" width="18" height="11" rx="3" fill="#fff"/><circle cx="76" cy="71" r="2.5" fill="#fff"/><circle cx="86" cy="71" r="2.5" fill="#fff"/>'],
    danger: ['Egyéb veszély', tri('<rect x="45" y="36" width="10" height="28" rx="3" fill="' + BLK + '"/><circle cx="50" cy="74" r="5" fill="' + BLK + '"/>')],
    parking: ['Parkolóhely', blueSq('<text x="50" y="74" text-anchor="middle" font-size="64" font-weight="800" fill="#fff" font-family="Arial,sans-serif">P</text>')]
  };
  V.signs = SIGNS;
  function signSvg(id, cls) {
    var s = SIGNS[id]; if (!s) return '';
    return '<svg class="' + (cls || 'vf-sign') + '" viewBox="0 0 100 100" role="img" aria-label="KRESZ-tábla (rajz)">' + s[1] + '</svg>';
  }
  V.signSvg = signSvg;

  /* ===================== SVG: fényjelzők ===================== */
  function lampSvg(st) {
    if (/^rail/.test(st)) {
      var red = st === 'railred', wh = st === 'railwhite';
      return '<svg class="vf-lamp" viewBox="0 0 120 150" role="img" aria-label="Vasúti átjáró fényjelzője (rajz)"><rect x="56" y="70" width="8" height="80" fill="#777"/>' +
        '<rect x="8" y="10" width="104" height="58" rx="10" fill="#222"/>' +
        '<circle cx="32" cy="39" r="17" fill="' + (red ? '#ff2a2a' : '#4a1515') + '" class="' + (red ? 'vf-blink' : '') + '"/>' +
        '<circle cx="88" cy="39" r="17" fill="' + (red ? '#ff2a2a' : '#4a1515') + '" class="' + (red ? 'vf-blink2' : '') + '"/>' +
        '<circle cx="60" cy="96" r="12" fill="' + (wh ? '#ffffff' : '#555') + '" stroke="#222" stroke-width="4" class="' + (wh ? 'vf-blink-slow' : '') + '"/></svg>';
    }
    var r = /r/.test(st), y = /y/.test(st), g = /g/.test(st), blink = /b/.test(st);
    return '<svg class="vf-lamp" viewBox="0 0 80 190" role="img" aria-label="Közúti jelzőlámpa (rajz)"><rect x="10" y="6" width="60" height="178" rx="12" fill="#222"/>' +
      '<circle cx="40" cy="38" r="21" fill="' + (r ? '#ff2a2a' : '#4a1515') + '"/>' +
      '<circle cx="40" cy="95" r="21" fill="' + (y ? '#ffb400' : '#4a3a10') + '" class="' + (y && blink ? 'vf-blink' : '') + '"/>' +
      '<circle cx="40" cy="152" r="21" fill="' + (g ? '#18d26e' : '#123a22') + '" class="' + (g && blink ? 'vf-blink' : '') + '"/></svg>' +
      (blink ? '<div class="vf-cap">(a fény villog)</div>' : '');
  }
  V.lampSvg = lampSvg;

  /* ===================== SVG: kereszteződés-helyzetek =====================
   * spec: { cars: [{ id:'A', from:'S'|'N'|'E'|'W', go:'straight'|'left'|'right', kind:'car'|'tram'|'amb', c:'#szín' }], signs: { S:'yield', … }, tram: true, zebra: 'E', peds: ['E'] } */
  var ANG = { S: 0, W: 90, N: 180, E: 270 };
  function rot(x, y, a) {
    var r = a * Math.PI / 180, dx = x - 150, dy = y - 150;
    return [150 + dx * Math.cos(r) - dy * Math.sin(r), 150 + dx * Math.sin(r) + dy * Math.cos(r)];
  }
  function crossSvg(sp) {
    var o = '<svg class="vf-cross" viewBox="0 0 300 300" role="img" aria-label="Kereszteződés felülnézetben (rajz)">' +
      '<rect width="300" height="300" fill="#7fb069"/><rect x="110" y="0" width="80" height="300" fill="#5b5f66"/><rect x="0" y="110" width="300" height="80" fill="#5b5f66"/>' +
      '<path d="M150 0 L150 104 M150 196 L150 300 M0 150 L104 150 M196 150 L300 150" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/>';
    if (sp.tram) o += '<path d="M142 0 L142 300 M158 0 L158 300" stroke="#c9ccd1" stroke-width="2.5"/>';
    if (sp.zebra) {
      var za = ANG[sp.zebra], k;
      for (k = 0; k < 7; k++) {
        var p = rot(116 + k * 10.5, 206, za);
        o += '<rect x="' + (p[0] - 3.5) + '" y="' + (p[1] - 9) + '" width="7" height="18" fill="#fff" transform="rotate(' + za + ' ' + p[0] + ' ' + p[1] + ')"/>';
      }
    }
    Object.keys(sp.signs || {}).forEach(function (d) {
      var p = rot(214, 222, ANG[d]);
      o += '<g transform="translate(' + (p[0] - 13) + ' ' + (p[1] - 13) + ') scale(.26)">' + SIGNS[sp.signs[d]][1] + '</g>';
    });
    (sp.cars || []).forEach(function (c) {
      var a = ANG[c.from], tram = c.kind === 'tram', x = tram ? 150 : 170, col = c.c || (tram ? '#f29d1a' : c.kind === 'amb' ? '#ffffff' : '#2f6fdb');
      var path = c.go === 'left' ? 'M' + x + ' 206 C' + x + ' 150 150 130 40 130' : c.go === 'right' ? 'M' + x + ' 206 C' + x + ' 180 180 170 260 170' : 'M' + x + ' 206 L' + x + ' 40';
      var h = tram ? 70 : 38, w = tram ? 24 : 22;
      o += '<g transform="rotate(' + a + ' 150 150)"><path d="' + path + '" fill="none" stroke="' + (c.arrow || '#ffe14d') + '" stroke-width="4" stroke-dasharray="7 5" marker-end="url(#vf-ah)"/>' +
        '<rect x="' + (x - w / 2) + '" y="' + 212 + '" width="' + w + '" height="' + h + '" rx="5" fill="' + col + '" stroke="#111" stroke-width="1.5"/>' +
        (c.kind === 'amb' ? '<rect x="' + (x - 7) + '" y="214" width="14" height="5" fill="#2a7bff"/><path d="M' + x + ' 228 L' + x + ' 244 M' + (x - 8) + ' 236 L' + (x + 8) + ' 236" stroke="' + RED + '" stroke-width="4"/>' : '') + '</g>';
      var lp = rot(x, 212 + h / 2 + (c.kind === 'amb' ? 10 : 0), a);
      o += '<circle cx="' + lp[0] + '" cy="' + lp[1] + '" r="9" fill="#fff" stroke="#111"/><text x="' + lp[0] + '" y="' + (lp[1] + 4.5) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#111" font-family="Arial,sans-serif">' + esc(c.id) + '</text>';
    });
    (sp.peds || []).forEach(function (d) { var p = rot(170, 206, ANG[d]); o += '<circle cx="' + p[0] + '" cy="' + (p[1] - 2) + '" r="13" fill="#fff" opacity=".85"/>' + person(p[0], p[1] + 6, 1.15, '#e11d48'); });
    return o + '<defs><marker id="vf-ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ffe14d"/></marker></defs></svg>';
  }
  V.crossSvg = crossSvg;
  function imgHtml(img) {
    if (!img) return '';
    if (typeof img === 'object') return '<div class="vf-img">' + crossSvg(img) + '</div>';
    var p = String(img).split(':');
    if (p[0] === 'sign') return '<div class="vf-img">' + signSvg(p[1]) + '</div>';
    if (p[0] === 'signs') return '<div class="vf-img">' + p[1].split(',').map(function (x) { return signSvg(x); }).join('') + '</div>';
    if (p[0] === 'lamp') return '<div class="vf-img">' + lampSvg(p[1]) + '</div>';
    return '';
  }
  V.imgHtml = imgHtml;

  /* ===================== közös kvíz-/vizsgafuttató =====================
   * items: [{ topic, topicTitle, q, img, e, w, opts: [{ t, ok }] } | { …, steps: ['helyes sorrend'] }]
   * o: { title, crumbs, mode: 'gyakorlo'|'vizsga', minutes, maxPts, passPts, scale: 'pont', note, setKey, onDone(res), back: [href, label] } */
  function crumbsHtml(parts) {
    return '<nav class="crumbs"><a href="#/">Kezdőlap</a>' + parts.map(function (p, i) {
      return '<span>›</span>' + (p[1] && i < parts.length - 1 ? '<a href="' + p[1] + '">' + esc(p[0]) + '</a>' : '<span>' + esc(p[0]) + '</span>'); }).join('') + '</nav>';
  }
  V.crumbs = crumbsHtml;
  function prep(items) {
    return items.map(function (it) {
      var x = Object.assign({}, it);
      if (x.steps) x.order = S.shuffle(x.steps.map(function (s, i) { return i; }));
      else x.opts = S.shuffle(x.opts);
      return x;
    });
  }
  function isRight(it, ans) {
    if (ans == null) return false;
    if (it.steps) return ans.length === it.steps.length && ans.every(function (v, i) { return v === i; });
    return !!(it.opts[ans] && it.opts[ans].ok);
  }
  function rightText(it) {
    if (it.steps) return '<ol>' + it.steps.map(function (s) { return '<li>' + S.inline(s) + '</li>'; }).join('') + '</ol>';
    return S.inline(it.opts.filter(function (x) { return x.ok; })[0].t);
  }

  function run(main, items, o) {
    items = prep(items);
    var i = 0, ans = items.map(function () { return null; }), locked = items.map(function () { return false; });
    var exam = o.mode === 'vizsga', t0 = Date.now(), endAt = exam && o.minutes ? t0 + o.minutes * 60000 : 0, timer = null, finished = false;
    function head() {
      return crumbsHtml(o.crumbs) + '<div class="vf-runhead"><h1>' + esc(o.title) + '</h1><div class="vf-runmeta"><span class="badge">' + (exam ? '📝 Vizsgamód' : '🎯 Gyakorló mód') + '</span>' +
        (endAt ? '<span class="badge vf-timer" id="vf-timer">⏱ –</span>' : '') + '<span class="badge">' + (i + 1) + ' / ' + items.length + '</span></div></div>' +
        (exam ? '<div class="vf-nav" aria-label="Kérdések">' + items.map(function (_, k) {
          return '<button type="button" class="vf-navb' + (k === i ? ' cur' : '') + (ans[k] != null && (!items[k].steps || ans[k].length === items[k].steps.length) ? ' done' : '') + '" data-go="' + k + '">' + (k + 1) + '</button>'; }).join('') + '</div>' : '');
    }
    function body() {
      var it = items[i], a = ans[i], lock = locked[i], h = '<div class="card pad vf-qcard"><div class="vf-topic">' + esc(it.topicTitle || '') + (it.w > 1 ? ' · <b>' + it.w + ' pontos kérdés</b>' : '') + '</div>' +
        imgHtml(it.img) + '<div class="vf-qtext">' + S.inline(it.q) + '</div>';
      if (it.steps) {
        var picked = a || [];
        h += '<p class="muted vf-hint">Koppints a lépésekre a helyes sorrendben!</p><ol class="vf-picked">' + picked.map(function (s) { return '<li>' + S.inline(it.steps[s]) + '</li>'; }).join('') + '</ol>' +
          '<div class="vf-opts">' + it.order.filter(function (s) { return picked.indexOf(s) < 0; }).map(function (s) {
            return '<button type="button" class="vf-opt" data-step="' + s + '"' + (lock ? ' disabled' : '') + '>' + S.inline(it.steps[s]) + '</button>'; }).join('') + '</div>' +
          (!lock && picked.length ? '<p><button type="button" class="btn sm" id="vf-undo">↶ Utolsó visszavonása</button></p>' : '');
      } else {
        h += '<div class="vf-opts">' + it.opts.map(function (op, k) {
          var cls = 'vf-opt';
          if (lock) { if (op.ok) cls += ' ok'; else if (a === k) cls += ' bad'; } else if (a === k) cls += ' sel';
          return '<button type="button" class="' + cls + '" data-k="' + k + '"' + (lock ? ' disabled' : '') + '><span class="vf-l">' + 'ABCDEF'[k] + '</span><span>' + S.inline(String(op.t)) + '</span></button>'; }).join('') + '</div>';
      }
      if (lock) {
        var ok = isRight(it, a);
        h += '<div class="vf-fb ' + (ok ? 'ok' : 'bad') + '" role="status"><b>' + (ok ? '✅ Helyes!' : '❌ Nem ez a helyes válasz.') + '</b>' + (ok || !it.steps ? '' : '<div>A helyes sorrend:</div>' + rightText(it)) +
          (it.e ? '<div class="vf-exp">' + S.md(it.e) + '</div>' : '') + '</div>';
      }
      h += '</div><div class="row vf-ctl">';
      if (exam) {
        h += '<button type="button" class="btn" id="vf-prev"' + (i ? '' : ' disabled') + '>← Előző</button>' + (i < items.length - 1 ? '<button type="button" class="btn" id="vf-next">Következő →</button>' : '') +
          '<button type="button" class="btn primary" id="vf-submit">✔ Beadás és értékelés</button>';
      } else {
        if (it.steps && !lock) h += '<button type="button" class="btn primary" id="vf-check"' + ((a || []).length === it.steps.length ? '' : ' disabled') + '>Ellenőrzés</button>';
        if (lock) h += i < items.length - 1 ? '<button type="button" class="btn primary" id="vf-next">Következő →</button>' : '<button type="button" class="btn primary" id="vf-submit">🏁 Eredmény</button>';
        h += '<button type="button" class="btn" id="vf-quit">✕ Befejezés most</button>';
      }
      return h + '</div>';
    }
    function paint() {
      if (finished) return;
      main.innerHTML = head() + body();
      tick();
      main.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { i = +b.dataset.go; paint(); }); });
      main.querySelectorAll('[data-k]').forEach(function (b) {
        b.addEventListener('click', function () {
          ans[i] = +b.dataset.k;
          if (!exam) locked[i] = true;
          paint();
        });
      });
      main.querySelectorAll('[data-step]').forEach(function (b) {
        b.addEventListener('click', function () { ans[i] = (ans[i] || []).concat(+b.dataset.step); paint(); });
      });
      var u = main.querySelector('#vf-undo'); if (u) u.addEventListener('click', function () { ans[i] = (ans[i] || []).slice(0, -1); if (!ans[i].length) ans[i] = null; paint(); });
      var c = main.querySelector('#vf-check'); if (c) c.addEventListener('click', function () { locked[i] = true; paint(); });
      var nx = main.querySelector('#vf-next'); if (nx) nx.addEventListener('click', function () { i++; paint(); window.scrollTo(0, 0); });
      var pv = main.querySelector('#vf-prev'); if (pv) pv.addEventListener('click', function () { i--; paint(); });
      var sb = main.querySelector('#vf-submit'); if (sb) sb.addEventListener('click', function () {
        var open = ans.filter(function (x, k) { return x == null || (items[k].steps && x.length !== items[k].steps.length); }).length;
        if (exam && open && !confirm(open + ' kérdés még megválaszolatlan. Biztosan beadod?')) return;
        finish();
      });
      var q = main.querySelector('#vf-quit'); if (q) q.addEventListener('click', function () { finish(true); });
    }
    function tick() {
      var el = main.querySelector('#vf-timer'); if (!el || !endAt) return;
      var left = Math.max(0, endAt - Date.now()), m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000);
      el.textContent = '⏱ ' + m + ':' + ('0' + s).slice(-2);
      el.classList.toggle('low', left < 120000);
    }
    if (endAt) timer = setInterval(function () {
      if (!main.isConnected || !document.body.contains(main.querySelector('.vf-runhead'))) { clearInterval(timer); return; }
      tick();
      if (Date.now() >= endAt) { clearInterval(timer); alert('Lejárt az idő! A vizsgát automatikusan beadtuk.'); finish(); }
    }, 1000);
    function finish(early) {
      if (finished) return; finished = true; clearInterval(timer);
      var use = early ? items.filter(function (_, k) { return locked[k]; }) : items;
      var useAns = early ? ans.filter(function (_, k) { return locked[k]; }) : ans;
      var tp = {}, pts = 0, max = 0, good = 0;
      use.forEach(function (it, k) {
        var ok = isRight(it, useAns[k]), w = it.w || 1, key = it.topic || '_';
        max += w; if (ok) { pts += w; good++; }
        tp[key] = tp[key] || { title: it.topicTitle || '', n: 0, ok: 0, pts: 0, max: 0, href: it.href };
        tp[key].n++; tp[key].max += w; if (ok) { tp[key].ok++; tp[key].pts += w; }
      });
      var res = { pts: pts, max: max, good: good, n: use.length, topics: tp, ms: Date.now() - t0, items: use, ans: useAns };
      if (o.setKey && use.length) {
        var st = S.store.get('vizsga.stat.' + o.setKey, {});
        Object.keys(tp).forEach(function (k) { var r = st[k] || { n: 0, ok: 0 }; r.n += tp[k].n; r.ok += tp[k].ok; st[k] = r; });
        S.store.set('vizsga.stat.' + o.setKey, st);
      }
      showResult(main, res, o);
    }
    paint();
  }
  V.run = run;

  function showResult(main, r, o) {
    var exam = o.mode === 'vizsga', pct = r.max ? Math.round(r.pts / r.max * 100) : 0;
    var scaled = o.maxPts ? Math.round(r.pts / (r.max || 1) * o.maxPts) : r.pts;
    var full = o.maxPts && r.max === (o.fullMax || r.max);
    var pass = o.passPts != null ? (o.passScale === 'raw' ? r.pts >= o.passPts && r.max >= o.passPts : pct >= o.passPts) : null;
    var game = Math.round(pct * 10) * (r.n >= 10 ? 1 : 0.5); /* gyakorlópont: 0–1000 (rövid sornál fele) */
    game = Math.round(game / 10) * 10;
    var hist = S.store.get('vizsga.hist', []);
    if (r.n) { hist.unshift({ set: o.setKey || '', title: o.title, pct: pct, pts: r.pts, max: r.max, pass: pass, mode: o.mode, date: new Date().toLocaleDateString(S.locale || 'hu-HU') }); S.store.set('vizsga.hist', hist.slice(0, 40)); }
    var tps = Object.keys(r.topics).map(function (k) { var t = r.topics[k]; t.pct = t.max ? Math.round(t.pts / t.max * 100) : 0; return t; }).sort(function (a, b) { return a.pct - b.pct; });
    var wrong = r.items.map(function (it, k) { return { it: it, a: r.ans[k] }; }).filter(function (x) { return !isRight(x.it, x.a); });
    main.innerHTML = crumbsHtml(o.crumbs) + '<h1>' + esc(o.title) + ' – eredmény</h1>' +
      '<div class="card pad vf-result ' + (pass === true ? 'ok' : pass === false ? 'bad' : '') + '" role="status">' +
      (r.n ? '<div class="vf-big">' + (o.passScale === 'raw' ? r.pts + ' / ' + r.max + ' pont' : pct + '%') + '</div>' +
        (pass != null ? '<div class="vf-verdict">' + (pass ? '✅ Sikeres (a gyakorló ponthatár szerint)' : '❌ Most még nem sikerült') + '</div>' : '') +
        '<p>' + r.good + ' / ' + r.n + ' helyes válasz · ' + Math.round(r.ms / 60000) + ' perc' + (game > 0 ? ' · 🏅 +' + fmtN(game) + ' gyakorlópont' : '') + '</p>' +
        (o.note ? '<p class="muted">' + o.note + '</p>' : '') : '<p>Nem válaszoltál egy kérdésre sem.</p>') + '</div>' +
      (tps.length ? '<h2>📊 Témánkénti kiértékelés</h2><div class="vf-tp">' + tps.map(function (t) {
        return '<div class="vf-tprow"><span class="vf-tpname">' + (t.href ? '<a href="' + t.href + '">' + esc(t.title) + '</a>' : esc(t.title)) + '</span><span class="vf-bar"><i style="width:' + t.pct + '%" class="' + (t.pct >= 80 ? 'g' : t.pct >= 50 ? 'm' : 'b') + '"></i></span><span class="vf-tpn">' + t.ok + '/' + t.n + ' · ' + t.pct + '%</span></div>'; }).join('') + '</div>' : '') +
      (wrong.length ? '<h2>🔁 Amit érdemes átnézni (' + wrong.length + ')</h2><div class="vf-wrong">' + wrong.map(function (x) {
        var mine = x.a == null ? '<i>nem válaszoltál</i>' : x.it.steps ? x.a.map(function (s) { return (s + 1) === 0 ? '' : S.inline(x.it.steps[s]); }).join(' → ') : S.inline(String(x.it.opts[x.a].t));
        return '<details class="card pad"><summary>' + S.inline(x.it.q) + '</summary>' + imgHtml(x.it.img) + '<p><b>A válaszod:</b> ' + mine + '</p><div><b>Helyes:</b> ' + rightText(x.it) + '</div>' + (x.it.e ? '<div class="vf-exp">' + S.md(x.it.e) + '</div>' : '') + '</details>'; }).join('') + '</div>' : '') +
      '<p class="row" style="margin-top:16px"><button type="button" class="btn primary" id="vf-again">↻ Új sor</button><a class="btn" href="' + o.back[0] + '">← ' + esc(o.back[1]) + '</a></p>';
    main.querySelector('#vf-again').addEventListener('click', function () { if (o.again) o.again(); });
    window.scrollTo(0, 0);
    if (o.onDone && r.n) try { o.onDone({ pct: pct, pts: r.pts, max: r.max, good: r.good, n: r.n, ms: r.ms, pass: pass, game: game, scaled: scaled, full: full }); } catch (e) { /* nem akaszthatja meg */ }
  }

  function classEv(ev) { if (S.classEvent && ev.score > 0) S.classEvent(ev); }

  /* ===================== KRESZ ===================== */
  var KR = { n: 55, minutes: 55, max: 75, pass: 65, heavy: 10 };
  function kTopics() { return V.kresz.topics; }
  function kTitle(id) { var t = kTopics().filter(function (x) { return x[0] === id; })[0]; return t ? t[2] + ' ' + t[1] : id; }
  function kItem(q, idx) {
    return { id: 'k' + idx, topic: q.t, topicTitle: kTitle(q.t), q: q.q, img: q.img, e: q.e, w: q.w || 1,
      opts: q.o.map(function (t, k) { return { t: t, ok: k === 0 }; }) };
  }
  function kAll() { return V.kresz.questions.map(kItem); }
  function kStats() { return S.store.get('vizsga.stat.kresz', {}); }
  function kExamItems() {
    var all = kAll(), heavy = S.shuffle(all.filter(function (x) { return x.w === 3; })).slice(0, KR.heavy);
    var light = S.shuffle(all.filter(function (x) { return x.w !== 3; })).slice(0, KR.n - heavy.length);
    return S.shuffle(heavy.concat(light));
  }
  function kCrumbs(last) { return [['Vizsgafelkészítők', '#/vizsga'], ['KRESZ-gyakorló', '#/vizsga/kresz']].concat(last ? [[last]] : []); }
  function kExam(main) {
    var items = kExamItems(), mx = items.reduce(function (a, x) { return a + x.w; }, 0);
    run(main, items, { title: 'KRESZ próbavizsga', crumbs: kCrumbs('Próbavizsga'), mode: 'vizsga', minutes: KR.minutes, setKey: 'kresz', passPts: KR.pass, passScale: 'raw', fullMax: mx,
      note: 'Tájékoztató gyakorlás: a valódi B kategóriás elméleti vizsgán (közlekedési alapismeretek) jelenleg 55 kérdés, 55 perc, legfeljebb 75 pont van, és 65 ponttól sikeres. A kérdések itt saját megfogalmazásúak, nem a hivatalos kérdésbankból valók.',
      back: ['#/vizsga/kresz', 'KRESZ-gyakorló'], again: function () { kExam(main); },
      onDone: function (r) { classEv({ type: 'vizsga', gid: 'vizsga', tid: 'kresz-proba', sn: '📝 Vizsgafelkészítő', tn: 'KRESZ próbavizsga', score: r.game, correct: r.good, total: r.n, ms: r.ms, label: '🚗 KRESZ próbavizsga: ' + r.pts + '/' + r.max + ' pont' + (r.pass ? ' – sikeres' : ''), href: '#/vizsga/kresz' }); } });
  }
  function kPractice(main, topics, n) {
    var pool = kAll().filter(function (x) { return !topics.length || topics.indexOf(x.topic) >= 0; });
    var items = S.shuffle(pool).slice(0, n || 20);
    run(main, items, { title: 'KRESZ – gyakorlás', crumbs: kCrumbs('Gyakorlás'), mode: 'gyakorlo', setKey: 'kresz', back: ['#/vizsga/kresz', 'KRESZ-gyakorló'], again: function () { kPractice(main, topics, n); },
      onDone: function (r) { classEv({ type: 'vizsga', gid: 'vizsga', tid: 'kresz-gyak', sn: '📝 Vizsgafelkészítő', tn: 'KRESZ gyakorlás', score: r.game, correct: r.good, total: r.n, ms: r.ms, label: '🚗 KRESZ gyakorlás: ' + r.good + '/' + r.n, href: '#/vizsga/kresz' }); } });
  }
  function kWeak() {
    var st = kStats();
    return kTopics().map(function (t) { var r = st[t[0]]; return { id: t[0], t: t, n: r ? r.n : 0, pct: r && r.n ? Math.round(r.ok / r.n * 100) : null }; });
  }
  function pageKresz(main, rest) {
    if (rest[1] === 'tablak') return pageSigns(main);
    var cnt = {}, qs = V.kresz.questions, drawn = qs.filter(function (q) { return q.img; }).length;
    qs.forEach(function (q) { cnt[q.t] = (cnt[q.t] || 0) + 1; });
    var sel = S.store.get('vizsga.kresz.sel', []), weak = kWeak();
    var weakList = weak.filter(function (w) { return w.n >= 3 && w.pct < 80; }).sort(function (a, b) { return a.pct - b.pct; });
    main.innerHTML = crumbsHtml(kCrumbs()) +
      '<div class="vf-hero vf-hero-kresz"><h1>🚗 KRESZ-gyakorló (B kategória)</h1><p class="lead">' + qs.length + ' saját kérdés ' + kTopics().length + ' témakörben, ebből ' + drawn + ' rajzos (táblák, lámpák, „ki halad elsőként?” helyzetek).</p></div>' +
      '<div class="note"><b class="t">ℹ️ Tájékoztató</b><p>' + (uni()
        ? 'A kérdések a <b>hatályos KRESZ</b> (1/1975. (II. 5.) KPM–BM együttes rendelet) szabályai alapján, saját megfogalmazásban készültek – ez nem a hivatalos (KAV) kérdésbank. Az új KRESZ tervezetét 2026 januárjában tették közzé, de 2026 novemberéig nem lépett hatályba; ha életbe lép, egyes szabályok (pl. rollerek, sebességhatárok) változhatnak. A vizsgamód a jelenlegi elméleti vizsga szerkezetét utánozza: 55 kérdés, 55 perc, legfeljebb 75 pont (10 db 3 pontos és 45 db 1 pontos kérdés), 65 ponttól sikeres. A pontos, aktuális feltételeket a vizsgaközpont (KAV) tájékoztatója tartalmazza.'
        : 'Ezek saját gyakorlókérdések a mostani KRESZ szabályai szerint – nem a hivatalos vizsgakérdések. A vizsgamód olyan, mint az igazi elméleti vizsga: 55 kérdés, 55 perc, legfeljebb 75 pont, 65 ponttól sikeres. Az új KRESZ még nem lépett életbe (2026 novemberi állapot); a pontos feltételeket a vizsgaközpont (KAV) adja meg.') + '</p></div>' +
      '<div class="vf-two"><div class="card pad"><h2>📝 Vizsgamód</h2><p class="muted">55 véletlenszerű kérdés, 55 perces visszaszámlálás, értékelés csak a végén. A 3 pontos kérdések a különösen veszélyes helyzetekről szólnak (elsőbbség, vasúti átjáró, gyalogosok, alkohol).</p><p><button type="button" class="btn primary" id="vf-kexam">▶ Próbavizsga indítása</button></p></div>' +
      '<div class="card pad"><h2>🎯 Gyakorló mód</h2><p class="muted">Azonnali visszajelzés és magyarázat minden kérdés után. Válaszd ki a témákat (ha egyet sem jelölsz, mindegyikből kapsz):</p>' +
      '<div class="chips" id="vf-ktopics">' + kTopics().map(function (t) { return '<button type="button" class="chip' + (sel.indexOf(t[0]) >= 0 ? ' on' : '') + '" data-t="' + t[0] + '">' + t[2] + ' ' + esc(t[1]) + ' <small>(' + (cnt[t[0]] || 0) + ')</small></button>'; }).join('') + '</div>' +
      '<p class="row" style="margin-top:12px"><label>Kérdések: <select id="vf-kn">' + [10, 20, 30, 50].map(function (n) { return '<option' + (n === 20 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label><button type="button" class="btn primary" id="vf-kprac">▶ Gyakorlás</button></p></div></div>' +
      '<h2>📉 Gyenge témáid</h2>' + (weakList.length ? '<p class="muted">Az eddigi válaszaid alapján (legalább 3 kérdés témánként):</p><div class="vf-tp">' + weakList.map(function (w) {
        return '<div class="vf-tprow"><span class="vf-tpname">' + w.t[2] + ' ' + esc(w.t[1]) + '</span><span class="vf-bar"><i style="width:' + w.pct + '%" class="' + (w.pct >= 50 ? 'm' : 'b') + '"></i></span><span class="vf-tpn">' + w.pct + '% <button type="button" class="btn sm" data-weak="' + w.id + '">Gyakorlom</button></span></div>'; }).join('') + '</div>'
        : '<p class="muted">' + (weak.some(function (w) { return w.n; }) ? '🎉 Jelenleg nincs 80% alatti témád. Így tovább!' : 'Még nincs elég adat – oldj meg néhány kérdést, és itt megjelennek a gyengébb témák.') + '</p>') +
      '<h2>🪧 Táblák</h2><p><a class="btn" href="#/vizsga/kresz/tablak">Táblagaléria – ' + Object.keys(SIGNS).length + ' rajzolt tábla névvel →</a></p>';
    main.querySelectorAll('#vf-ktopics [data-t]').forEach(function (b) {
      b.addEventListener('click', function () { b.classList.toggle('on'); S.store.set('vizsga.kresz.sel', [].slice.call(main.querySelectorAll('#vf-ktopics .on')).map(function (x) { return x.dataset.t; })); });
    });
    main.querySelector('#vf-kexam').addEventListener('click', function () { kExam(main); });
    main.querySelector('#vf-kprac').addEventListener('click', function () {
      kPractice(main, [].slice.call(main.querySelectorAll('#vf-ktopics .on')).map(function (x) { return x.dataset.t; }), +main.querySelector('#vf-kn').value);
    });
    main.querySelectorAll('[data-weak]').forEach(function (b) { b.addEventListener('click', function () { kPractice(main, [b.dataset.weak], 15); }); });
    return true;
  }
  function pageSigns(main) {
    main.innerHTML = crumbsHtml(kCrumbs('Táblagaléria')) + '<h1>🪧 Táblagaléria</h1><p class="lead">Egyszerűsített rajzok a gyakori KRESZ-táblákról. A valódi táblák méretarányai és részletei kissé eltérhetnek.</p>' +
      '<div class="vf-gallery">' + Object.keys(SIGNS).map(function (k) { return '<figure class="card">' + signSvg(k) + '<figcaption>' + esc(SIGNS[k][0]) + '</figcaption></figure>'; }).join('') + '</div>';
    return true;
  }

  /* ===================== szakmai vizsgák ===================== */
  function trades() { return S.subjects.filter(function (s) { return s.stage === 'szakma'; }); }
  function tradeGroup(sid) { return (S.testGroups ? S.testGroups() : []).filter(function (g) { return g.id === sid; })[0]; }
  function bankItems(sid) {
    var g = tradeGroup(sid); if (!g) return [];
    var out = [];
    g.topics.forEach(function (t) {
      t.questions.forEach(function (q) {
        if (!q.options || q.options.length < 2 || q.answer == null) return;
        out.push({ topic: t.id, topicTitle: t.title, href: t.href, q: q.q, e: q.explain, w: 1, opts: q.options.map(function (x, k) { return { t: x, ok: k === q.answer }; }) });
      });
    });
    return out;
  }
  function taskItems(s) {
    var lt = {}; s.lessons.forEach(function (l) { lt[l.id] = l.title; });
    return (V.feladat[s.id] || []).map(function (f) {
      var it = { topic: f.l || 'gyak', topicTitle: '🛠️ ' + (lt[f.l] || 'Gyakorlati helyzet'), href: f.l ? '#/lecke/' + s.id + '/' + f.l : null, q: f.q, e: f.e, w: 2 };
      if (f.steps) it.steps = f.steps; else it.opts = f.o.map(function (x, k) { return { t: x, ok: k === 0 }; });
      return it;
    });
  }
  function tCrumbs(s, last) { return [['Vizsgafelkészítők', '#/vizsga'], [s.title, '#/vizsga/' + s.id]].concat(last ? [[last]] : []); }
  function tradeRun(main, s, kind) {
    var bank = bankItems(s.id), tasks = taskItems(s), items, o;
    var base = { crumbs: tCrumbs(s, kind === 'gyak' ? 'Helyzetfeladatok' : 'Próbavizsga'), setKey: 'szakma.' + s.id, back: ['#/vizsga/' + s.id, s.title], again: function () { tradeRun(main, s, kind); } };
    if (kind === 'irasbeli') { items = S.shuffle(bank).slice(0, 30); o = { title: s.title + ' – írásbeli rész', mode: 'vizsga', minutes: 30, passPts: 60 }; }
    else if (kind === 'gyak') { items = S.shuffle(tasks); o = { title: s.title + ' – gyakorlati helyzetfeladatok', mode: 'gyakorlo' }; }
    else if (kind === 'gyors') { items = S.shuffle(bank).slice(0, 10); o = { title: s.title + ' – gyorsteszt', mode: 'gyakorlo' }; }
    else { items = S.shuffle(S.shuffle(bank).slice(0, 20).concat(S.shuffle(tasks).slice(0, 5))); o = { title: s.title + ' – teljes próbavizsga', mode: 'vizsga', minutes: 40, passPts: 60 }; }
    o = Object.assign(base, o, { note: 'Gyakorló ponthatár: 60%. A valódi szakmai vizsga értékelését a szakma képzési és kimeneti követelményei és a vizsgaközpont határozzák meg – ez az eredmény csak tájékoztató.',
      onDone: function (r) { classEv({ type: 'vizsga', gid: s.id, tid: 'szakmavizsga-' + kind, sn: s.icon + ' ' + s.title, tn: o.title, score: r.game, correct: r.good, total: r.n, ms: r.ms, label: '📝 ' + o.title + ': ' + r.pct + '%', href: '#/vizsga/' + s.id }); } });
    if (!items.length) { alert('Ehhez a részhez még nincs elég kérdés.'); return; }
    run(main, items, o);
  }
  var SIM_LINK = { villanyszereles: ['#/szakmasim/villany', '🔌 Villanyszerelői mérés'], autoszereles: ['#/szakmasim/obd', '🚘 OBD-II autódiagnosztika'], apolas: ['#/szakmasim/vitalis', '🩺 Vitális paraméter esetek'], 'elektromos-auto': ['#/szakmasim/obd', '🚘 OBD-II autódiagnosztika'] };
  function pageTrade(main, s) {
    var bank = bankItems(s.id), tasks = taskItems(s), st = S.store.get('vizsga.stat.szakma.' + s.id, {});
    var troubles = Object.keys(S.troubles || {}).map(function (k) { return S.troubles[k]; }).filter(function (t) { return (t.lessons || []).some(function (r) { return r.split('/')[0] === s.id; }); });
    var weak = s.lessons.map(function (l) { var r = st[l.id]; return { l: l, n: r ? r.n : 0, pct: r && r.n ? Math.round(r.ok / r.n * 100) : null }; }).filter(function (x) { return x.n >= 2; });
    var orderN = tasks.filter(function (t) { return t.steps; }).length;
    main.innerHTML = crumbsHtml(tCrumbs(s)) + '<div class="vf-hero" style="--vf-c:' + esc(s.color || '#2357d9') + '"><h1>' + esc(s.icon + ' ' + s.title) + ' – vizsgafelkészítő</h1><p class="lead">' +
      bank.length + ' kérdés a kérdésbankból · ' + tasks.length + ' gyakorlati helyzetfeladat' + (orderN ? ' (ebből ' + orderN + ' sorrendbe rakós)' : '') + '</p></div>' +
      '<div class="vf-modes">' +
      '<div class="card pad"><h3>⚡ Gyorsteszt</h3><p class="muted">10 kérdés azonnali visszajelzéssel.</p><button type="button" class="btn" data-run="gyors"' + (bank.length ? '' : ' disabled') + '>Indítás</button></div>' +
      '<div class="card pad"><h3>🖊️ Írásbeli rész</h3><p class="muted">30 kérdés, 30 perc, értékelés a végén, témánként.</p><button type="button" class="btn" data-run="irasbeli"' + (bank.length >= 10 ? '' : ' disabled') + '>Indítás</button></div>' +
      '<div class="card pad"><h3>🛠️ Helyzetfeladatok</h3><p class="muted">„Mit mérsz először?”, „Milyen sorrendben…?” – gyakorlati vizsgára hangoló feladatok magyarázattal.</p><button type="button" class="btn" data-run="gyak"' + (tasks.length ? '' : ' disabled') + '>Indítás</button></div>' +
      '<div class="card pad"><h3>🏁 Teljes próbavizsga</h3><p class="muted">20 írásbeli kérdés + 5 helyzetfeladat, 40 perc.</p><button type="button" class="btn primary" data-run="teljes"' + (bank.length >= 10 && tasks.length ? '' : ' disabled') + '>Indítás</button></div></div>' +
      (weak.length ? '<h2>📊 Eddigi eredményeid témánként</h2><div class="vf-tp">' + weak.sort(function (a, b) { return a.pct - b.pct; }).map(function (w) {
        return '<div class="vf-tprow"><span class="vf-tpname"><a href="#/lecke/' + s.id + '/' + w.l.id + '">' + esc(w.l.title) + '</a></span><span class="vf-bar"><i style="width:' + w.pct + '%" class="' + (w.pct >= 80 ? 'g' : w.pct >= 50 ? 'm' : 'b') + '"></i></span><span class="vf-tpn">' + w.pct + '% (' + w.n + ')</span></div>'; }).join('') + '</div>' : '') +
      '<h2>📚 Kapcsolódó</h2><div class="chips"><a class="chip" href="#/tantargy/' + s.id + '">' + esc(s.icon) + ' A tananyag</a>' +
      (SIM_LINK[s.id] ? '<a class="chip" href="' + SIM_LINK[s.id][0] + '">' + SIM_LINK[s.id][1] + ' szimulátor</a>' : '') +
      troubles.map(function (t) { return '<a class="chip" href="#/lecke/' + t.lessons[0] + '">🛠️ Hibakereső: ' + esc(t.title) + '</a>'; }).join('') + '</div>' + examInfo(true);
    main.querySelectorAll('[data-run]').forEach(function (b) { b.addEventListener('click', function () { tradeRun(main, s, b.dataset.run); }); });
    return true;
  }
  function examInfo(short) {
    return '<details class="card pad vf-info"' + (short ? '' : ' open') + '><summary><b>ℹ️ Hogyan épül fel a szakmai vizsga?</b></summary>' + (uni()
      ? '<p>A szakképzésről szóló <b>2019. évi LXXX. törvény</b> és végrehajtási rendelete (12/2020. (II. 7.) Korm. rendelet) szerint a Szakmajegyzékben szereplő szakma megszerzése <b>szakmai vizsgával</b> zárul, amelyet <b>független vizsgaközpont</b> szervez. A vizsga a szakma <b>képzési és kimeneti követelményeire (KKK)</b> épül, és két vizsgatevékenységből áll:</p>' +
        '<ul><li><b>Írásbeli (interaktív, jellemzően számítógépes) vizsgatevékenység</b> – elméleti és alkalmazott tudás, feladatsor a vizsgaközponttól.</li><li><b>Projektfeladat (gyakorlati vizsgatevékenység)</b> – valós munkahelyzethez hasonló feladat elvégzése (pl. szerelés, mérés, főzés, ápolási helyzet), dokumentálással és szóbeli számadással.</li></ul>' +
        '<p>Részszakmák és felnőttképzési szakképesítések esetén hasonló felépítésű <b>képesítő vizsga</b> zárja a képzést. A pontos időtartamot, súlyozást és ponthatárt a KKK, a programkövetelmény és a vizsgaközpont szabályzata határozza meg – az itteni próbavizsgák csak gyakorlásra valók.</p>'
      : '<p>A szakma végén <b>szakmai vizsgát</b> teszel, amit egy <b>független vizsgaközpont</b> szervez (a szakképzési törvény szerint). Két része van:</p><ul><li><b>Írásbeli rész</b> – általában számítógépen kitöltött feladatsor.</li><li><b>Gyakorlati rész (projektfeladat)</b> – egy valódi munkához hasonló feladatot oldasz meg, és elmondod, mit és miért csináltál.</li></ul><p>A pontos szabályokat a vizsgaközpont adja meg. Itt gyakorolni tudsz: a pontok tájékoztatók.</p>') + '</details>';
  }

  /* ===================== áttekintő ===================== */
  function pageHub(main) {
    var list = trades(), nT = 0;
    list.forEach(function (s) { nT += (V.feladat[s.id] || []).length; });
    main.innerHTML = crumbsHtml([['Vizsgafelkészítők']]) + '<div class="vf-hero"><h1>📝 Vizsgafelkészítők</h1><p class="lead">KRESZ-gyakorló a jogosítványhoz, és szakmai vizsgára hangoló próbavizsgák időre, pontozással, témánkénti kiértékeléssel.</p></div>' +
      '<a class="card pad vf-kreszcard" href="#/vizsga/kresz">' + signSvg('mainroad', 'vf-sign sm') + signSvg('stop', 'vf-sign sm') + '<div><h2>🚗 KRESZ-gyakorló – B kategória</h2><p class="muted">' + V.kresz.questions.length + ' saját kérdés, rajzos táblák és „ki halad elsőként?” helyzetek, 55 kérdéses vizsgamód, gyenge témák.</p></div></a>' +
      '<h2>🛠️ Szakmai vizsga-felkészítők</h2><p class="muted">' + list.length + ' szakma · összesen ' + nT + ' gyakorlati helyzetfeladat. A gyakorlati részt a <a href="#/szakmasim">szakmai szimulátorok</a> is segítik.</p>' +
      '<div class="learn-grid">' + list.map(function (s) {
        var n = bankItems(s.id).length, t = (V.feladat[s.id] || []).length;
        return '<a class="card learn-tile" href="#/vizsga/' + s.id + '"><span class="ico">' + esc(s.icon) + '</span><b>' + esc(s.title) + '</b><small>' + n + ' kérdés' + (t ? ' · ' + t + ' helyzetfeladat' : '') + '</small></a>'; }).join('') + '</div>' +
      examInfo(false) + histHtml();
    return true;
  }
  function histHtml() {
    var h = S.store.get('vizsga.hist', []);
    if (!h.length) return '';
    return '<h2>🕘 Legutóbbi eredményeid</h2><ul class="vf-hist">' + h.slice(0, 8).map(function (x) {
      return '<li><b>' + esc(x.title) + '</b> – ' + (x.set === 'kresz' && x.mode === 'vizsga' ? x.pts + '/' + x.max + ' pont' : x.pct + '%') + (x.pass === true ? ' ✅' : x.pass === false ? ' ❌' : '') + ' <small class="muted">' + esc(x.date) + '</small></li>'; }).join('') + '</ul>';
  }

  S.addRoute('vizsga', { title: 'Vizsgafelkészítők', nav: '', page: function (main, rest) {
    var id = rest && rest[0];
    function go() {
      if (!id) return pageHub(main);
      if (id === 'kresz') return pageKresz(main, rest);
      var s = S.subjects.filter(function (x) { return x.id === id; })[0];
      if (!s) { main.innerHTML = crumbsHtml([['Vizsgafelkészítők', '#/vizsga'], ['Ismeretlen']]) + '<h1>Nincs ilyen vizsgafelkészítő</h1><p><a href="#/vizsga">← Vissza az áttekintőhöz</a></p>'; return true; }
      return pageTrade(main, s);
    }
    if (S.need && !S.lazyReady) { main.innerHTML = '<p class="muted">Betöltés…</p>'; S.need(function () { if (main.isConnected) go(); }); return true; }
    return go();
  } });
})();
