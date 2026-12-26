/* 🧩 Tanári tervező – nyomtatható (A4) feladatlapok, óratervek, osztályterem-nyomtatványok és értékelőlapok, 1–4. osztály.
 * Útvonalak: #/tervezo (áttekintő) · #/tervezo/feladatlap[/<id>|/uj] · #/tervezo/oraterv[/<id>|/uj]
 *            #/tervezo/osztalyterem[/nevkartya|ultetes|oklevel|pirospont|orarend|szofal] · #/tervezo/ertekeles
 * Tárolás: ezen az eszközön, S.store 'tervezo' = { ws:[feladatlap], plans:[óraterv], rubs:[saját értékelő sablon],
 *   lists:[{ id, name, names:[…] }] (névlisták), cls:{ lapbeállítások }, rate:{ 'sablon|lista': { név: { kategória-sorszám: szint } } } }
 *   + 💾 fájlba mentés / 📂 betöltés (JSON). Szerveres mentés nincs.
 * Képek: a képes szókártyák (data/szokartya/<téma>.js, STUDIE.addSzokartya) – egy téma csak akkor töltődik le, amikor a
 *   tanár kiválasztja (vagy egy mentett lap használja). Ha a js/szokartya.js ad S.szkLoadTopic(id, cb) / S.szkOwnCards(cb)
 *   függvényt, azt használjuk (a saját kártyák csak ekkor választhatók).
 * Nyomtatás: a js/szokartya.js printCards mintájára (#tz-printarea + body.tz-printing; lezárás: afterprint, a print média
 *   vége, vagy az első interakció a párbeszéd után); az @page méretet (A4 álló / fekvő) a nyomtatás idejére tesszük be.
 * Kifelé: S.tervezoLessonPlans() → [{ id, title, cls, date, subj, topic, len, total, steps, keys, wsId }]
 *         S.tervezoOpenPlan(id, container) → az óraterv nyomtatható nézete a containerben (true, ha van ilyen terv). */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc, KEY = 'tervezo';
  var HAS_DOC = typeof document !== 'undefined';
  function T(s, v) { return S.t(s, v); }

  /* ---------- 💾 tárolás ---------- */
  function db() {
    var o = S.store.get(KEY, null);
    if (!o || typeof o !== 'object') o = {};
    ['ws', 'plans', 'rubs', 'lists'].forEach(function (k) { if (!Array.isArray(o[k])) o[k] = []; });
    ['cls', 'rate'].forEach(function (k) { if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = {}; });
    return o;
  }
  function put(o) { S.store.set(KEY, o); }
  function nid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function byId(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].id === id) return arr[i]; return null; }
  function upsert(kind, item) {
    var o = db(), l = o[kind], i;
    item.t = Date.now();
    for (i = 0; i < l.length; i++) if (l[i].id === item.id) break;
    if (i < l.length) l[i] = clone(item); else l.unshift(clone(item));
    put(o);
  }
  function drop(kind, id) { var o = db(); o[kind] = o[kind].filter(function (x) { return x.id !== id; }); put(o); }
  function cfg(name, def) {
    var o = db().cls[name], d = clone(def);
    if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { d[k] = o[k]; });
    return d;
  }
  function setCfg(name, v) { var o = db(); o.cls[name] = v; put(o); }
  function cl(v, a, b, d) { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : d; }
  function getP(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setP(o, p, v) {
    var ks = p.split('.'), x = o;
    for (var i = 0; i < ks.length - 1; i++) { if (x[ks[i]] == null || typeof x[ks[i]] !== 'object') x[ks[i]] = {}; x = x[ks[i]]; }
    x[ks[ks.length - 1]] = v;
  }

  /* ---------- 🎲 véletlen, de újragenerálható (seed) ---------- */
  function rng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuf(arr, r) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function newSeed() { return Math.floor(Math.random() * 2147483646) + 1; }
  function chunk(a, n) { var o = []; for (var i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; }

  /* ---------- 🖼️ szókártyák (csak választáskor töltődnek) ---------- */
  var CARDS = {}, waiting = {};
  function idx() { return S.szkIndex || { topics: [], words: [] }; }
  function meta(id) { return idx().topics.filter(function (t) { return t.id === id; })[0] || null; }
  /* a témafájl STUDIE.addSzokartya(…)-t hív: a js/szokartya.js regiszterét kiegészítjük, hogy mi is megkapjuk */
  function hook() {
    var f = S.addSzokartya;
    if (f && f._tz) return;
    var g = function (t) { if (t && t.id) CARDS[t.id] = t; if (f) return f.apply(this, arguments); };
    g._tz = 1; S.addSzokartya = g;
  }
  function ownLoad(cb) {
    if (!S.szkOwnCards) { cb(); return; }
    try {
      S.szkOwnCards(function (list) {
        CARDS.sajat = { id: 'sajat', title: T('Saját kártyáim'), en: 'My own cards', icon: '📸', cards: (list || []).filter(function (c) { return c && c.id && c.en; }) };
        cb();
      });
    } catch (e) { cb(); }
  }
  function loadTopic(id, cb) {
    if (CARDS[id]) { cb(CARDS[id]); return; }
    if (id === 'sajat') { ownLoad(function () { cb(CARDS.sajat || null); }); return; }
    if (S.szkLoadTopic) { S.szkLoadTopic(id, function (t) { if (t) CARDS[id] = t; cb(t || null); }); return; }
    var m = meta(id);
    if (!m || !HAS_DOC) { cb(null); return; }
    if (waiting[id]) { waiting[id].push(cb); return; }
    waiting[id] = [cb]; hook();
    var s = document.createElement('script');
    s.src = 'data/szokartya/' + id + '.js' + (m.v ? '?v=' + m.v : '');
    var fin = function () { var w = waiting[id] || []; delete waiting[id]; if (s.parentNode) s.parentNode.removeChild(s); w.forEach(function (f) { f(CARDS[id] || null); }); };
    s.onload = fin; s.onerror = fin;
    document.head.appendChild(s);
  }
  function ensure(keys, cb) {
    var ids = [];
    (keys || []).forEach(function (k) { var t = String(k).split('/')[0]; if (t && ids.indexOf(t) < 0 && !CARDS[t]) ids.push(t); });
    var left = ids.length; if (!left) { cb(); return; }
    ids.forEach(function (id) { loadTopic(id, function () { if (--left === 0) cb(); }); });
  }
  function card(k) {
    var p = String(k).split('/'), t = CARDS[p[0]];
    if (!t) return null;
    var c = t.cards.filter(function (x) { return x.id === p[1]; })[0];
    return c ? { t: t, c: c, k: k } : null;
  }
  function items(keys) { return (keys || []).map(card).filter(Boolean); }
  /* a szókártyák kiejtés-beállítása szerint amerikai vagy brit írásmód */
  function brit() { var a = (S.store.get('szokartya', {}) || {}).acc; return a === 'uk' || a === 'uk2'; }
  function word(c) { return brit() && c.uk ? c.uk : c.en; }
  function huW(c) { return String(c.hu || '').split(',')[0].replace(/\s*\([^)]*\)\s*/g, ' ').trim(); }
  var uid = 0;
  function svgOf(s, cls) {
    var n = 'tz' + (++uid) + '_';
    return String(s || '').replace(/\bid="([\w-]+)"/g, 'id="' + n + '$1"').replace(/url\(#([\w-]+)\)/g, 'url(#' + n + '$1)')
      .replace(/href="#([\w-]+)"/g, 'href="#' + n + '$1"').replace('<svg ', '<svg aria-hidden="true" focusable="false"' + (cls ? ' class="' + cls + '"' : '') + ' ');
  }
  function pic(c, outline) {
    if (c.img) return /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(c.img) ? '<img class="tz-img" src="' + c.img + '" alt="">' : '';
    return outline ? outlineSvg(c.svg) : svgOf(c.svg);
  }
  /* 🖍️ színezőhöz körvonalas változat: a színek fehérek, a körvonal fekete; az árnyékok, fények (átlátszó elemek) kimaradnak,
   * a nagyon sötét részek (pl. szem) feketék maradnak, a kis fehér csillanás bennük marad (nem lesz „szemgolyó”) */
  function dark(col) {
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(col || '').trim());
    if (!m) return /^(black)$/i.test(col);
    var h = m[1]; if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
    var n = parseInt(h, 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) < 70;
  }
  function white(col) { return /^(#fff|#ffffff|white)$/i.test(String(col || '').trim()); }
  function outlineSvg(svg) {
    var s = String(svg || '').replace(/<defs>[\s\S]*?<\/defs>/g, '').replace(/<(linearGradient|radialGradient|filter|clipPath|mask)\b[\s\S]*?<\/\1>/g, '');
    s = s.replace(/<(path|circle|ellipse|rect|polygon|polyline|line)\b([^>]*?)\s*(\/?)>/g, function (m, tag, at, sl) {
      var op = /\b(?:fill-)?opacity="([\d.]+)"/.exec(at);
      if (op && +op[1] < 0.95) return '';
      var fm = /\bfill="([^"]*)"/.exec(at), sm = /\bstroke="([^"]*)"/.exec(at), fill = fm ? fm[1] : '#000', small = false;
      var r = /\br="([\d.]+)"/.exec(at), rx = /\brx="([\d.]+)"/.exec(at), ry = /\bry="([\d.]+)"/.exec(at);
      if ((tag === 'circle' && r && +r[1] <= 7) || (tag === 'ellipse' && rx && ry && +rx[1] <= 7 && +ry[1] <= 7)) small = true;
      at = at.replace(/\s(?:fill|stroke|stroke-width|style)="[^"]*"/g, '');
      var nf, ns, sw;
      if (fill === 'none') { nf = 'none'; ns = '#1f1f1f'; sw = sm ? null : 2; }
      else if (dark(fill)) { nf = '#1f1f1f'; ns = '#1f1f1f'; sw = 1; }
      else if (white(fill) && small) { nf = '#fff'; ns = 'none'; sw = 0; }
      else { nf = '#fff'; ns = '#1f1f1f'; sw = 2.4; }
      var sOrig = /\bstroke-width="([\d.]+)"/.exec(m);
      if (fill === 'none' && sm) { ns = sm[1] === 'none' ? 'none' : '#1f1f1f'; sw = sOrig ? Math.max(1.6, +sOrig[1] * 0.6) : 2; }
      return '<' + tag + at + ' fill="' + nf + '" stroke="' + ns + '"' + (sw ? ' stroke-width="' + sw + '"' : '') + (sl ? '/>' : '>');
    });
    s = s.replace(/<g\b([^>]*)>/g, function (m, at) { return '<g' + at.replace(/\s(?:fill|stroke|opacity|style)="[^"]*"/g, '') + '>'; });
    return svgOf(s, 'tz-outl');
  }

  /* ---------- 🎨 saját díszítő rajzok (csak SVG, arc nélkül) ---------- */
  function starPts(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; p.push((cx + q * Math.cos(a)).toFixed(1) + ',' + (cy + q * Math.sin(a)).toFixed(1)); }
    return p.join(' ');
  }
  var DECO = {
    star: function (c) { return '<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="' + starPts(50, 53, 46, 20) + '" fill="' + (c || '#fcd34d') + '" stroke="#7c4a03" stroke-width="3.5" stroke-linejoin="round"/></svg>'; },
    medal: function () {
      return '<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M30 4h16l10 34H40z" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2.5" stroke-linejoin="round"/><path d="M70 4H54L44 38h16z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="50" cy="76" r="38" fill="#fbbf24" stroke="#7c4a03" stroke-width="3.5"/><circle cx="50" cy="76" r="29" fill="#fde68a" stroke="#b45309" stroke-width="2"/><polygon points="' + starPts(50, 78, 22, 9.5) + '" fill="#f59e0b" stroke="#7c4a03" stroke-width="2.5" stroke-linejoin="round"/></svg>';
    },
    trophy: function () {
      return '<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M24 16C6 16 6 46 30 50M76 16c18 0 18 30-6 34" fill="none" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M24 8h52v30c0 18-12 28-26 28S24 56 24 38z" fill="#fbbf24" stroke="#7c4a03" stroke-width="3.5" stroke-linejoin="round"/><rect x="43" y="64" width="14" height="18" fill="#f59e0b" stroke="#7c4a03" stroke-width="3"/>' +
        '<rect x="28" y="82" width="44" height="14" rx="3" fill="#92400e" stroke="#451a03" stroke-width="3"/><polygon points="' + starPts(50, 34, 13, 5.6) + '" fill="#fff7d1" stroke="#b45309" stroke-width="2"/></svg>';
    },
    note: function (c) { return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M38 72V18l44-10v52" fill="none" stroke="#1f2937" stroke-width="7" stroke-linejoin="round"/><path d="M38 18l44-10v14l-44 10z" fill="#1f2937"/><ellipse cx="28" cy="74" rx="14" ry="11" fill="' + (c || '#8b5cf6') + '" stroke="#1f2937" stroke-width="4" transform="rotate(-18 28 74)"/><ellipse cx="72" cy="62" rx="14" ry="11" fill="' + (c || '#8b5cf6') + '" stroke="#1f2937" stroke-width="4" transform="rotate(-18 72 62)"/></svg>'; },
    heart: function (c) { return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 88C20 66 7 50 7 32 7 18 18 8 31 8c8 0 15 5 19 12 4-7 11-12 19-12 13 0 24 10 24 24 0 18-13 34-43 56z" fill="' + (c || '#f472b6') + '" stroke="#831843" stroke-width="4" stroke-linejoin="round"/></svg>'; },
    sun: function () {
      var r = ''; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; r += '<line x1="' + (50 + 30 * Math.cos(a)).toFixed(1) + '" y1="' + (50 + 30 * Math.sin(a)).toFixed(1) + '" x2="' + (50 + 45 * Math.cos(a)).toFixed(1) + '" y2="' + (50 + 45 * Math.sin(a)).toFixed(1) + '"/>'; }
      return '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#d97706" stroke-width="6" stroke-linecap="round">' + r + '</g><circle cx="50" cy="50" r="24" fill="#fde047" stroke="#b45309" stroke-width="4"/></svg>';
    },
    flower: function () {
      var p = ''; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; p += '<circle cx="' + (50 + 22 * Math.cos(a)).toFixed(1) + '" cy="' + (44 + 22 * Math.sin(a)).toFixed(1) + '" r="15"/>'; }
      return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 60v36" stroke="#15803d" stroke-width="6"/><path d="M50 82c-14-2-20-10-22-18 12 0 20 6 22 18z" fill="#4ade80" stroke="#15803d" stroke-width="3"/><g fill="#f9a8d4" stroke="#9d174d" stroke-width="3">' + p + '</g><circle cx="50" cy="44" r="12" fill="#fde047" stroke="#a16207" stroke-width="3"/></svg>';
    },
    balloon: function (c) { return '<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M30 70c4 10-6 16 0 28" fill="none" stroke="#475569" stroke-width="2.5"/><ellipse cx="30" cy="34" rx="24" ry="30" fill="' + (c || '#60a5fa') + '" stroke="#1e3a8a" stroke-width="3"/><path d="M25 66h10l-5 6z" fill="' + (c || '#60a5fa') + '" stroke="#1e3a8a" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 26c2-8 8-13 14-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>'; }
  };
  var PAL = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6', '#f97316'];

  /* ---------- 🧱 közös felület ---------- */
  function crumbs(parts) {
    return '<nav class="crumbs"><a href="#/">' + T('Kezdőlap') + '</a><span>›</span><a href="#/tanaroknak">' + T('Tanároknak') + '</a><span>›</span>' +
      (parts && parts.length ? '<a href="#/tervezo">' + T('Tanári tervező') + '</a>' + parts.map(function (p) { return '<span>›</span>' + (p[1] ? '<a href="' + p[1] + '">' + esc(p[0]) + '</a>' : '<span>' + esc(p[0]) + '</span>'); }).join('') : '<span>' + T('Tanári tervező') + '</span>') + '</nav>';
  }
  var toastT = 0;
  function flash(m) {
    var t = document.getElementById('tz-toast');
    if (!t) { t = document.createElement('div'); t.id = 'tz-toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = m; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }
  function ask(msg, yes, cb) {
    if (S.megerosit) S.megerosit(msg, yes, function (ok) { if (ok) cb(); });
    else if (window.confirm(msg)) cb();
  }
  function fIn(lbl, p, v, extra) { return '<label class="tz-f"><span>' + lbl + '</span><input data-f="' + p + '" value="' + esc(v == null ? '' : v) + '"' + (extra || '') + '></label>'; }
  function fNum(lbl, p, v, mn, mx) { return fIn(lbl, p, v, ' type="number" inputmode="numeric" min="' + mn + '" max="' + mx + '" data-num="1"'); }
  function fTa(lbl, p, v, rows, ph) { return '<label class="tz-f"><span>' + lbl + '</span><textarea data-f="' + p + '" rows="' + (rows || 3) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '>' + esc(v == null ? '' : v) + '</textarea></label>'; }
  function fSel(lbl, p, v, opts, num) {
    return '<label class="tz-f"><span>' + lbl + '</span><select data-f="' + p + '"' + (num ? ' data-num="1"' : '') + '>' + opts.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('') + '</select></label>';
  }
  function fChk(lbl, p, v) { return '<label class="tz-chk"><input type="checkbox" data-f="' + p + '"' + (v ? ' checked' : '') + '> <span>' + lbl + '</span></label>'; }
  function seg(p, v, opts) {
    return '<div class="tz-seg" role="group">' + opts.map(function (o) {
      return '<button type="button" class="btn sm' + (String(o[0]) === String(v) ? ' on' : '') + '" data-seg="' + p + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (String(o[0]) === String(v)) + '">' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  /* a data-f mezők változása → obj[útvonal]; a data-seg gombok ugyanígy */
  function bind(root, obj, cb) {
    function h(e) {
      var el = e.target, p = el && el.getAttribute && el.getAttribute('data-f');
      if (!p) return;
      var v = el.type === 'checkbox' ? el.checked : el.value;
      if (el.hasAttribute('data-num')) { v = +v; if (!isFinite(v)) return; }
      setP(obj, p, v); cb(p, e.type);
    }
    root.addEventListener('input', h); root.addEventListener('change', h);
    root.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-seg]'); if (!b || !root.contains(b)) return;
      var p = b.getAttribute('data-seg'), v = b.getAttribute('data-v'), cur = getP(obj, p);
      setP(obj, p, typeof cur === 'number' ? +v : v);
      [].forEach.call(b.parentNode.querySelectorAll('[data-seg]'), function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      cb(p, 'seg');
    });
  }
  function later(fn, ms) { var t = 0; return function () { clearTimeout(t); t = setTimeout(fn, ms || 160); }; }
  function alive(el, at) { return el.isConnected && location.hash === at; }
  function fresh(root) { var m = document.createElement('div'); m.className = 'tz-page-root'; root.innerHTML = ''; root.appendChild(m); return m; }

  /* ---------- 📄 lapok, előnézet, nyomtatás ---------- */
  function pg(inner, o) { o = o || {}; return '<section class="tz-page' + (o.land ? ' tz-land' : '') + (o.fix ? ' tz-fix' : '') + (o.cls ? ' ' + o.cls : '') + '">' + inner + '</section>'; }
  /* build() → { pages: [html…], land: bool, note: '' } – minden híváskor új SVG-azonosítókkal (az előnézet és a nyomtatás külön) */
  function preview(el, build) {
    var r; try { r = build(); } catch (e) { if (window.console) console.error(e); r = { pages: [], note: T('Hiba az előnézet készítésekor.') }; }
    var n = r.pages.length;
    el.innerHTML = '<div class="tz-pvbar"><b>' + T('Előnézet') + '</b><span class="muted">' + (n ? T('{n} oldal · A4 {o}', { n: n, o: r.land ? T('fekvő') : T('álló') }) : '') + '</span>' +
      (n ? '<button type="button" class="btn primary" data-print="1">' + T('🖨️ Nyomtatás') + '</button>' : '') + '</div>' +
      (r.note ? '<p class="tz-note">' + r.note + '</p>' : '') +
      '<div class="tz-pv' + (r.land ? ' tz-pv-land' : '') + '">' + (n ? r.pages.join('') : '<p class="muted tz-empty">' + T('Még nincs mit megjeleníteni.') + '</p>') + '</div>';
    /* az A4-es lapok kicsinyítve férjenek el (telefonon is) */
    var pv = el.querySelector('.tz-pv'), p1 = pv && pv.querySelector('.tz-page');
    if (p1) {
      var z = Math.min(1, (pv.clientWidth - 32) / p1.offsetWidth);
      if (z < 1) [].forEach.call(pv.querySelectorAll('.tz-page'), function (p) { p.style.zoom = z.toFixed(3); });
    }
    return r;
  }
  function doPrint(build) {
    var r = build(); if (!r.pages.length) return;
    var old = document.getElementById('tz-printarea'); if (old) old.remove();
    var oldSt = document.getElementById('tz-pagestyle'); if (oldSt) oldSt.remove();
    var d = document.createElement('div'); d.id = 'tz-printarea'; d.innerHTML = r.pages.join('');
    var st = document.createElement('style'); st.id = 'tz-pagestyle';
    st.textContent = '@page { size: A4 ' + (r.land ? 'landscape' : 'portrait') + '; margin: 12mm; }';
    document.head.appendChild(st); document.body.appendChild(d); document.body.classList.add('tz-printing');
    var mq = window.matchMedia ? window.matchMedia('print') : null, closed = false;
    var done = function () {
      if (closed) return; closed = true;
      document.body.classList.remove('tz-printing'); if (d.parentNode) d.remove(); if (st.parentNode) st.remove();
      window.removeEventListener('afterprint', done); window.removeEventListener('focus', late);
      document.removeEventListener('pointerdown', late, true); document.removeEventListener('keydown', late, true);
      if (mq) { if (mq.removeEventListener) mq.removeEventListener('change', onMq); else if (mq.removeListener) mq.removeListener(onMq); }
    };
    var onMq = function (e) { if (!e.matches) setTimeout(done, 0); };
    var late = function () { setTimeout(done, 0); };
    window.addEventListener('afterprint', done);
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq); }
    setTimeout(function () {
      window.print();
      setTimeout(function () { window.addEventListener('focus', late); document.addEventListener('pointerdown', late, true); document.addEventListener('keydown', late, true); }, 300);
    }, 60);
  }
  /* fejléc a gyereklapokon: név, osztály, dátum + cím + utasítás */
  function kidHead(title, ins, o) {
    o = o || {};
    return '<div class="tz-hd"><span>' + T('Név:') + ' <i class="tz-ln tz-ln-w"></i></span><span>' + T('Osztály:') + ' ' + (o.cls ? '<b class="tz-pre">' + esc(o.cls) + '</b>' : '<i class="tz-ln tz-ln-s"></i>') + '</span><span>' + T('Dátum:') + ' <i class="tz-ln tz-ln-m"></i></span></div>' +
      '<h1 class="tz-h1"><span class="tz-h1d">' + DECO.star() + '</span>' + esc(title) + '</h1>' + (ins ? '<p class="tz-ins">' + esc(ins) + '</p>' : '');
  }
  function keyHead(title) { return '<h1 class="tz-h1 tz-keyh">🔑 ' + T('Megoldókulcs') + ' – ' + esc(title) + '</h1>'; }
  function keyList(rows) {
    return '<div class="tz-keyl">' + rows.map(function (r, i) { return '<div class="tz-keyi"><span class="tz-keyn">' + (r.n != null ? r.n : i + 1) + '.</span>' + (r.pic || '') + '<b>' + r.html + '</b></div>'; }).join('') + '</div>';
  }

  /* ---------- 🎯 kártyaválasztó ---------- */
  function mountPicker(el, keys, onChange) {
    var cur = keys.length ? String(keys[0]).split('/')[0] : '';
    function paint() {
      var ts = idx().topics, t = cur ? CARDS[cur] : null;
      var byT = {}; keys.forEach(function (k) { var x = String(k).split('/')[0]; byT[x] = (byT[x] || 0) + 1; });
      el.innerHTML = '<label class="tz-f"><span>' + T('Szókártya-téma') + '</span><select data-pk="t"><option value="">' + T('— válassz témát —') + '</option>' +
        (S.szkOwnCards ? '<option value="sajat"' + (cur === 'sajat' ? ' selected' : '') + '>📸 ' + T('Saját kártyáim') + '</option>' : '') +
        ts.map(function (x) { return '<option value="' + x.id + '"' + (x.id === cur ? ' selected' : '') + '>' + x.icon + ' ' + esc(T(x.title)) + ' – ' + esc(x.en) + ' (' + x.n + ')' + (byT[x.id] ? ' ✓' + byT[x.id] : '') + '</option>'; }).join('') + '</select></label>' +
        (cur && !t ? '<p class="muted"><span class="spin"></span> ' + T('Betöltés…') + '</p>' : '') +
        (t ? '<div class="tz-pkbar"><button type="button" class="btn sm" data-pk="all">' + T('✔ Mind ebből a témából') + '</button><button type="button" class="btn sm" data-pk="none">' + T('✕ Egyik sem') + '</button></div>' +
          '<div class="tz-pkgrid">' + t.cards.map(function (c) {
            var k = t.id + '/' + c.id, on = keys.indexOf(k) >= 0;
            return '<button type="button" class="tz-pkc' + (on ? ' on' : '') + '" data-pk="c" data-k="' + esc(k) + '" aria-pressed="' + on + '" title="' + esc(word(c) + ' – ' + (c.hu || '')) + '">' + pic(c) + '<span lang="en">' + esc(word(c)) + '</span></button>';
          }).join('') + '</div>' : '') +
        '<p class="tz-pksum">' + (keys.length ? T('Kiválasztva: {n} kártya', { n: keys.length }) + ' ' + Object.keys(byT).map(function (x) {
          var m = x === 'sajat' ? { icon: '📸', title: 'Saját kártyáim' } : meta(x) || { icon: '', title: x };
          return '<span class="chip">' + m.icon + ' ' + esc(T(m.title)) + ' ' + byT[x] + ' <button type="button" class="tz-x" data-pk="rmt" data-t="' + esc(x) + '" aria-label="' + esc(T('Eltávolítás')) + '">✕</button></span>';
        }).join(' ') + ' <button type="button" class="btn sm" data-pk="clr">' + T('🧹 Mind törlése') + '</button>' : '<span class="muted">' + T('Még nincs kiválasztott kártya: válassz témát, és kattints a képekre.') + '</span>') + '</p>';
    }
    function changed() { paint(); onChange(); }
    el.addEventListener('change', function (e) {
      if (e.target.getAttribute('data-pk') !== 't') return;
      cur = e.target.value; paint();
      if (cur) loadTopic(cur, function () { if (el.isConnected) paint(); });
    });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pk]'); if (!b || b.tagName === 'SELECT') return;
      var a = b.getAttribute('data-pk'), t = CARDS[cur], i;
      if (a === 'c') { var k = b.getAttribute('data-k'); i = keys.indexOf(k); if (i >= 0) keys.splice(i, 1); else keys.push(k); changed(); }
      else if (a === 'all' && t) { t.cards.forEach(function (c) { var k2 = t.id + '/' + c.id; if (keys.indexOf(k2) < 0) keys.push(k2); }); changed(); }
      else if (a === 'none' && t) { for (i = keys.length - 1; i >= 0; i--) if (String(keys[i]).split('/')[0] === t.id) keys.splice(i, 1); changed(); }
      else if (a === 'rmt') { var x = b.getAttribute('data-t'); for (i = keys.length - 1; i >= 0; i--) if (String(keys[i]).split('/')[0] === x) keys.splice(i, 1); changed(); }
      else if (a === 'clr') { keys.splice(0, keys.length); changed(); }
    });
    paint();
    if (cur) loadTopic(cur, function () { if (el.isConnected) paint(); });
  }

  /* ---------- 👥 névlisták (beírható / beilleszthető) ---------- */
  function lists() { return db().lists; }
  function curList() {
    var o = db(), l = byId(o.lists, o.cls.list);
    if (!l && o.lists.length) l = o.lists[0];
    return l;
  }
  function names() { var l = curList(); return l ? l.names.slice() : []; }
  function mountNames(el, onChange) {
    function paint() {
      var l = curList(), ls = lists();
      el.innerHTML = '<div class="tz-names"><label class="tz-f"><span>' + T('👥 Névlista') + '</span><select data-nm="sel">' +
        (ls.length ? ls.map(function (x) { return '<option value="' + esc(x.id) + '"' + (l && x.id === l.id ? ' selected' : '') + '>' + esc(x.name) + ' (' + x.names.length + ')</option>'; }).join('') : '<option value="">' + T('— még nincs névlista —') + '</option>') +
        '</select></label><div class="tz-row"><button type="button" class="btn sm" data-nm="new">' + T('➕ Új lista') + '</button>' +
        (l ? '<button type="button" class="btn sm" data-nm="ren">' + T('✏️ Átnevezés') + '</button><button type="button" class="btn sm" data-nm="del">' + T('🗑️ Törlés') + '</button>' : '') + '</div>' +
        (l ? '<label class="tz-f"><span>' + T('Nevek – soronként egy (beillesztheted Excelből vagy a naplóból is)') + '</span><textarea data-nm="txt" rows="6" placeholder="' + esc(T('Kiss Anna\nNagy Bence\n…')) + '">' + esc(l.names.join('\n')) + '</textarea></label>' +
          '<div class="tz-row"><button type="button" class="btn sm" data-nm="abc">' + T('🔤 ABC-sorrend') + '</button><span class="muted">' + T('{n} név', { n: l.names.length }) + '</span></div>' : '<p class="muted">' + T('Hozz létre egy névlistát (pl. „2.a”), és írd vagy illeszd be a neveket. Lista nélkül üres, kitölthető lapok készülnek.') + '</p>') + '</div>';
    }
    function saveNames(txt) {
      var o = db(), l = byId(o.lists, (curList() || {}).id); if (!l) return;
      l.names = String(txt).split(/\r?\n|\t|;/).map(function (s) { return s.replace(/\s+/g, ' ').trim(); }).filter(Boolean).slice(0, 60);
      put(o);
    }
    var upd = later(function () { saveNames(el.querySelector('[data-nm="txt"]').value); var c = el.querySelector('.tz-names .muted'); if (c && curList()) { var n = curList().names.length; [].forEach.call(el.querySelectorAll('.tz-row .muted'), function (m) { m.textContent = T('{n} név', { n: n }); }); } onChange(); }, 300);
    el.addEventListener('input', function (e) { if (e.target.getAttribute('data-nm') === 'txt') upd(); });
    el.addEventListener('change', function (e) {
      if (e.target.getAttribute('data-nm') === 'sel') { var o = db(); o.cls.list = e.target.value; put(o); paint(); onChange(); }
    });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-nm]'); if (!b || b.tagName !== 'BUTTON') return;
      var a = b.getAttribute('data-nm'), o = db(), l = byId(o.lists, (curList() || {}).id);
      if (a === 'new') {
        var v = window.prompt(T('Az új névlista neve (pl. 2.a):'), ''); if (!v || !v.trim()) return;
        var n = { id: nid(), name: v.trim().slice(0, 40), names: [] }; o.lists.push(n); o.cls.list = n.id; put(o); paint(); onChange();
        var ta = el.querySelector('[data-nm="txt"]'); if (ta) ta.focus();
      } else if (a === 'ren' && l) {
        var w = window.prompt(T('A névlista új neve:'), l.name); if (!w || !w.trim()) return;
        l.name = w.trim().slice(0, 40); put(o); paint();
      } else if (a === 'del' && l) {
        ask(T('Biztosan törlöd ezt a névlistát: „{n}”?', { n: l.name }), T('Törlés'), function () { var p = db(); p.lists = p.lists.filter(function (x) { return x.id !== l.id; }); p.cls.list = ''; put(p); paint(); onChange(); });
      } else if (a === 'abc' && l) {
        l.names.sort(function (x, y) { return x.localeCompare(y, 'hu'); }); put(o); paint(); onChange();
      }
    });
    paint();
  }

  /* ============================================================================================
   * 📝 1. FELADATLAP-KÉSZÍTŐ
   * ============================================================================================ */
  var WS_TYPES = [
    ['match', '🔗', 'Kép–szó összekötés', 'Match the pictures and words', 'Kösd össze a képet a hozzá illő szóval!'],
    ['write', '✏️', 'Írd a kép alá!', 'Write the words', 'Írd a kép alá az angol szót!'],
    ['missing', '🔤', 'Hiányzó betű', 'Missing letters', 'Írd be a hiányzó betűket!'],
    ['search', '🔍', 'Betűrejtvény', 'Word search', 'Keresd meg a rejtett szavakat, és karikázd be őket!'],
    ['cross', '➕', 'Keresztrejtvény', 'Crossword', 'Írd be a képek angol nevét a rejtvénybe!'],
    ['color', '🖍️', 'Színező', 'Colo(u)r the pictures', 'Színezd ki a képeket, és mondd ki a szavakat angolul!'],
    ['bingo', '🎱', 'Bingó', 'Bingo!', 'Ha hallod a szót, tegyél jelet a képre! Ha kész egy sor: BINGO!'],
    ['memory', '🃏', 'Memóriajáték', 'Memory game', 'Vágd ki a kártyákat, és keresd meg a párokat!']
  ];
  function wsType(id) { return WS_TYPES.filter(function (t) { return t[0] === id; })[0] || WS_TYPES[0]; }
  function enTitle(t) { return t[0] === 'color' ? (brit() ? 'Colour the pictures' : 'Color the pictures') : t[3]; }
  function newWs() {
    return { id: '', type: 'match', title: 'Match the pictures and words', ins: '', keys: [], seed: newSeed(),
      opt: { fs: 'l', help: true, key: true, gray: false, cls: '', lvl: 1, blanks: 1, per: 2, bsize: 3, bn: 6, bper: 1, bmode: 'both' } };
  }
  var FS = { m: 1, l: 1.25, xl: 1.55 };
  function cleanW(w) { return String(w).toUpperCase().replace(/[^A-Z]/g, ''); }

  function buildWs(ws) {
    var its = items(ws.keys), o = ws.opt || {}, r = rng(ws.seed || 1), t = wsType(ws.type);
    var title = ws.title || enTitle(t), ins = ws.ins || T(t[4]), fs = FS[o.fs] ? o.fs : 'l', head = kidHead(title, ins, { cls: o.cls });
    var res = { pages: [], land: false, note: '' }, key = [];
    var pcls = 'tz-fs-' + fs + (o.gray ? ' tz-gray' : '');
    if (!its.length) { res.note = T('Válassz kártyákat a lap elkészítéséhez.'); return res; }
    function bank(list) { return o.help ? '<div class="tz-bank"><b>' + T('Szavak:') + '</b> ' + shuf(list, r).map(function (x) { return '<span lang="en">' + esc(word(x.c)) + '</span>'; }).join(' ') + '</div>' : ''; }
    var mixed = shuf(its, r);
    if (ws.type === 'match') {
      var per = { m: 8, l: 6, xl: 5 }[fs];
      chunk(mixed, per).forEach(function (grp) {
        var words = shuf(grp, r), n = grp.length;
        res.pages.push(pg(head + '<div class="tz-match" style="--n:' + per + '">' + grp.map(function (x, i) {
          return '<div class="tz-mrow"><div class="tz-mpic">' + pic(x.c) + '</div><i class="tz-dot"></i><span class="tz-mgap"></span><i class="tz-dot"></i><div class="tz-mword" lang="en">' + esc(word(words[i].c)) + '</div></div>';
        }).join('') + (n < per ? '<div class="tz-mfill" style="flex:' + (per - n) + '"></div>' : '') + '</div>', { fix: 1, cls: pcls }));
        key.push(grp.map(function (x) { return { pic: pic(x.c), html: esc(word(x.c)) }; }));
      });
    } else if (ws.type === 'write') {
      var cols = fs === 'm' ? 3 : 2, rows = fs === 'xl' || o.help ? 3 : 4, per2 = cols * rows;
      chunk(mixed, per2).forEach(function (grp) {
        res.pages.push(pg(head + bank(grp) + '<div class="tz-wgrid" style="--c:' + cols + ';--r:' + rows + '">' + grp.map(function (x) {
          return '<div class="tz-wcell"><div class="tz-wpic">' + pic(x.c) + '</div><div class="tz-wl"></div></div>';
        }).join('') + '</div>', { fix: 1, cls: pcls }));
        key.push(grp.map(function (x) { return { pic: pic(x.c), html: esc(word(x.c)) }; }));
      });
    } else if (ws.type === 'missing') {
      var rows3 = { m: 5, l: 4, xl: 3 }[fs], per3 = rows3 * 2, nb = cl(o.blanks, 1, 3, 1);
      chunk(mixed, per3).forEach(function (grp) {
        var kk = [];
        res.pages.push(pg(head + bank(grp) + '<div class="tz-mgrid" style="--r:' + rows3 + '">' + grp.map(function (x) {
          var w = word(x.c), pos = [], i;
          for (i = 0; i < w.length; i++) if (/[a-z]/i.test(w[i])) pos.push(i);
          var miss = shuf(pos, r).slice(0, Math.min(nb, Math.max(1, pos.length - 1)));
          var html = '', kh = '';
          for (i = 0; i < w.length; i++) {
            var ch = w[i];
            if (ch === ' ') { html += '<span class="tz-sp"></span>'; kh += ' '; }
            else if (miss.indexOf(i) >= 0) { html += '<span class="tz-lt tz-blank"></span>'; kh += '<u>' + esc(ch) + '</u>'; }
            else { html += '<span class="tz-lt">' + esc(ch) + '</span>'; kh += esc(ch); }
          }
          kk.push({ pic: pic(x.c), html: kh });
          var sc = Math.min(1, 8 / Math.max(1, w.length));
          return '<div class="tz-micell"><div class="tz-mipic">' + pic(x.c) + '</div><div class="tz-miw" lang="en"' + (sc < 1 ? ' style="font-size:calc(var(--fs) * ' + sc.toFixed(2) + ')"' : '') + '>' + html + '</div></div>';
        }).join('') + '</div>', { fix: 1, cls: pcls }));
        key.push(kk);
      });
    } else if (ws.type === 'search') {
      var maxW = { m: 12, l: 10, xl: 8 }[fs], lvl = cl(o.lvl, 1, 3, 1);
      var seen = {}, list = mixed.filter(function (x) { var w = cleanW(word(x.c)); if (w.length < 2 || w.length > 13 || seen[w]) return false; seen[w] = 1; return true; }).slice(0, maxW);
      if (!list.length) { res.note = T('Ehhez a feladathoz legalább 2 betűs szavak kellenek.'); return res; }
      var ws2 = wordSearch(list.map(function (x) { return cleanW(word(x.c)); }), lvl, r);
      var placed = list.filter(function (x, i) { return ws2.ok[i]; });
      var skipped = list.length - placed.length;
      res.pages.push(pg(head + searchGrid(ws2, false) + '<div class="tz-swords">' + placed.map(function (x) {
        return '<div class="tz-sw">' + pic(x.c) + (o.help ? '<span lang="en">' + esc(word(x.c)) + '</span>' : '<i class="tz-ln tz-ln-m"></i>') + '</div>';
      }).join('') + '</div>', { cls: pcls }));
      if (o.key) res.pages.push(pg(keyHead(title) + searchGrid(ws2, true) + keyList(placed.map(function (x) { return { pic: pic(x.c), html: esc(word(x.c)) }; })), { cls: 'tz-fs-m' }));
      if (skipped) res.note = T('{n} szó nem fért el a rácsban – kattints a 🎲 Új változat gombra, vagy válassz kevesebb / rövidebb szót.', { n: skipped });
      if (mixed.length > maxW) res.note = (res.note ? res.note + ' ' : '') + T('Ezen a betűméreten legfeljebb {n} szó kerül a rejtvénybe.', { n: maxW });
      return res;
    } else if (ws.type === 'cross') {
      var seen2 = {}, cand = mixed.filter(function (x) { var w = cleanW(word(x.c)); if (w.length < 2 || w.length > 12 || seen2[w]) return false; seen2[w] = 1; return true; }).slice(0, 12);
      var cw = crossword(cand.map(function (x) { return cleanW(word(x.c)); }), r);
      if (!cw) { res.note = T('Ehhez legalább 2 olyan szó kell, amelyeknek van közös betűjük.'); return res; }
      var clueOf = function (w) { var x = cand[w.i]; return '<div class="tz-clue"><b>' + w.n + '.</b>' + pic(x.c) + (o.help ? '' : '<small>(' + w.w.length + ')</small>') + '</div>'; };
      var ac = cw.words.filter(function (w) { return w.d === 'a'; }), dn = cw.words.filter(function (w) { return w.d === 'd'; });
      var clues = '<div class="tz-clues"><div><h3>' + T('Vízszintes') + ' <span lang="en">– Across</span> →</h3>' + ac.map(clueOf).join('') + '</div><div><h3>' + T('Függőleges') + ' <span lang="en">– Down</span> ↓</h3>' + dn.map(clueOf).join('') + '</div></div>';
      var used = cw.words.map(function (w) { return cand[w.i]; });
      res.pages.push(pg(head + bank(used) + crossGrid(cw, false) + clues, { cls: pcls }));
      if (o.key) res.pages.push(pg(keyHead(title) + crossGrid(cw, true) + keyList(cw.words.map(function (w) { return { n: w.n + (w.d === 'a' ? ' →' : ' ↓'), pic: pic(cand[w.i].c), html: esc(word(cand[w.i].c)) }; })), { cls: 'tz-fs-m' }));
      if (cw.words.length < cand.length) res.note = T('{n} szót nem tudtam bekötni a rejtvénybe (nincs közös betű) – próbáld a 🎲 Új változat gombot.', { n: cand.length - cw.words.length });
      return res;
    } else if (ws.type === 'color') {
      var per4 = [1, 2, 4].indexOf(+o.per) >= 0 ? +o.per : 2;
      chunk(its, per4).forEach(function (grp) {
        res.pages.push(pg(head + '<div class="tz-color tz-color-' + per4 + '">' + grp.map(function (x) {
          return '<div class="tz-ccell"><div class="tz-cpic">' + pic(x.c, true) + '</div>' + (o.help ? '<div class="tz-cword" lang="en">' + esc(word(x.c)) + '</div>' : '<div class="tz-wl"></div>') + '</div>';
        }).join('') + '</div>', { fix: 1, cls: 'tz-fs-' + fs }));
      });
      return res;
    } else if (ws.type === 'bingo') {
      var sz = +o.bsize === 4 ? 4 : 3, need = sz * sz, bn = cl(o.bn, 1, 40, 6), bper = sz === 3 && +o.bper === 2 ? 2 : 1, mode = o.bmode || 'both';
      if (its.length < need) { res.note = T('A {s}×{s}-es bingóhoz legalább {n} kártya kell (most {m} van kiválasztva).', { s: sz, n: need, m: its.length }); return res; }
      var boards = [], sig = {};
      for (var b = 0, tries = 0; b < bn && tries < bn * 30; tries++) {
        var pick = shuf(its, r).slice(0, need), sg = pick.map(function (x) { return x.k; }).join('|');
        if (sig[sg]) continue; sig[sg] = 1; boards.push(pick); b++;
      }
      var bh = function (i) {
        return '<div class="tz-bhd"><div class="tz-bword">' + 'BINGO'.split('').map(function (ch, j) { return '<span style="--bc:' + PAL[j] + '">' + ch + '</span>'; }).join('') + '</div><span>' + T('Név:') + ' <i class="tz-ln tz-ln-w"></i></span><small>#' + (i + 1) + '</small></div>';
      };
      var board = function (pick, i) {
        return '<div class="tz-bingo">' + bh(i) + '<div class="tz-bgrid tz-b' + sz + ' tz-bm-' + mode + '">' + pick.map(function (x) {
          return '<div class="tz-bcell">' + (mode !== 'word' ? pic(x.c) : '') + (mode !== 'pic' ? '<span lang="en">' + esc(word(x.c)) + '</span>' : '') + '</div>';
        }).join('') + '</div></div>';
      };
      chunk(boards, bper).forEach(function (grp, gi) {
        res.pages.push(pg((gi === 0 || bper === 1 ? '' : '') + grp.map(function (pk, j) { return board(pk, gi * bper + j); }).join(''), { fix: 1, cls: 'tz-fs-m tz-bper' + bper + (o.gray ? ' tz-gray' : '') }));
      });
      chunk(its, 20).forEach(function (grp) {
        res.pages.push(pg('<h1 class="tz-h1">✂ ' + T('Hívókártyák') + ' <span lang="en">– Calling cards</span></h1><div class="tz-cut tz-cut-call">' + grp.map(function (x) {
          return '<div class="tz-cutc">' + pic(x.c) + '<b lang="en">' + esc(word(x.c)) + '</b></div>';
        }).join('') + '</div>', { fix: 1, cls: o.gray ? 'tz-gray' : '' }));
      });
      if (boards.length < bn) res.note = T('Ennyi kártyából csak {n} különböző lap készíthető.', { n: boards.length });
      return res;
    } else if (ws.type === 'memory') {
      chunk(its, 20).forEach(function (grp) {
        res.pages.push(pg('<h1 class="tz-h1">✂ ' + esc(title) + ' – ' + T('képek') + '</h1><div class="tz-cut tz-cut-mem">' + grp.map(function (x) { return '<div class="tz-cutc">' + pic(x.c) + '</div>'; }).join('') + '</div>', { fix: 1, cls: o.gray ? 'tz-gray' : '' }));
        res.pages.push(pg('<h1 class="tz-h1">✂ ' + esc(title) + ' – ' + T('szavak') + '</h1><div class="tz-cut tz-cut-mem tz-cut-w">' + shuf(grp, r).map(function (x) { return '<div class="tz-cutc"><b lang="en">' + esc(word(x.c)) + '</b></div>'; }).join('') + '</div>', { fix: 1 }));
      });
      return res;
    }
    /* megoldókulcs: oldalanként csoportosítva, egy kulcsoldalon legfeljebb ~30 sor */
    if (o.key && key.length) {
      var kp = '', cnt = 0, first = true;
      var flush = function () { if (kp) res.pages.push(pg((first ? keyHead(title) : '') + kp, { cls: 'tz-fs-m' })); first = false; kp = ''; cnt = 0; };
      key.forEach(function (k, pi) {
        if (cnt && cnt + k.length > 30) flush();
        kp += (key.length > 1 ? '<h3 class="tz-keyp">' + T('{n}. oldal', { n: pi + 1 }) + '</h3>' : '') + keyList(k); cnt += k.length + 2;
      });
      flush();
    }
    return res;
  }
  /* 🔍 betűrejtvény: 1 = → ↓, 2 = + átló ↘, 3 = minden irány (visszafelé is) */
  function wordSearch(words, lvl, r) {
    var dirs = [[1, 0], [0, 1]];
    if (lvl >= 2) dirs.push([1, 1]);
    if (lvl >= 3) dirs = dirs.concat([[-1, 0], [0, -1], [1, -1], [-1, -1], [-1, 1]]);
    var longest = words.reduce(function (a, w) { return Math.max(a, w.length); }, 0), letters = words.join('').length;
    var N = Math.max(8, longest + (lvl > 1 ? 1 : 0));
    while (N < 14 && letters * 1.7 > N * N) N++;
    var order = words.map(function (w, i) { return i; }).sort(function (a, b) { return words[b].length - words[a].length; });
    var g, ok, cells;
    for (var att = 0; att < 6; att++) {
      g = []; ok = []; cells = [];
      for (var y = 0; y < N; y++) { g.push([]); for (var x = 0; x < N; x++) g[y].push(''); }
      order.forEach(function (wi) {
        var w = words[wi];
        for (var t = 0; t < 400; t++) {
          var d = dirs[Math.floor(r() * dirs.length)], x0 = Math.floor(r() * N), y0 = Math.floor(r() * N), x1 = x0 + d[0] * (w.length - 1), y1 = y0 + d[1] * (w.length - 1);
          if (x1 < 0 || x1 >= N || y1 < 0 || y1 >= N) continue;
          var fits = true;
          for (var i = 0; i < w.length; i++) { var c = g[y0 + d[1] * i][x0 + d[0] * i]; if (c && c !== w[i]) { fits = false; break; } }
          if (!fits) continue;
          for (i = 0; i < w.length; i++) { g[y0 + d[1] * i][x0 + d[0] * i] = w[i]; cells.push((y0 + d[1] * i) * N + x0 + d[0] * i); }
          ok[wi] = true; return;
        }
        ok[wi] = false;
      });
      if (ok.every(Boolean)) break;
      if (att === 2 && N < 14) N++;
    }
    var fill = 'ABCDEFGHIJKLMNOPRSTUVWY', on = {};
    cells.forEach(function (c) { on[c] = 1; });
    for (var yy = 0; yy < N; yy++) for (var xx = 0; xx < N; xx++) if (!g[yy][xx]) g[yy][xx] = fill[Math.floor(r() * fill.length)];
    return { g: g, N: N, ok: ok, on: on };
  }
  function searchGrid(s, key) {
    var cs = Math.min(13, 150 / s.N);
    return '<table class="tz-search' + (key ? ' tz-key' : '') + '" style="--cs:' + cs.toFixed(2) + 'mm">' + s.g.map(function (row, y) {
      return '<tr>' + row.map(function (ch, x) { return '<td' + (key && s.on[y * s.N + x] ? ' class="on"' : '') + '>' + ch + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table>';
  }
  /* ➕ keresztrejtvény: a szavak közös betűknél keresztezik egymást; több próbából a legtöbb szót tartalmazó, legtömörebb */
  function crossword(words, r) {
    if (words.length < 2) return null;
    var best = null;
    for (var att = 0; att < 14; att++) {
      var order = words.map(function (w, i) { return i; });
      order = att === 0 ? order.sort(function (a, b) { return words[b].length - words[a].length; }) : shuf(order, r).sort(function (a, b) { return (words[b].length - words[a].length) + (r() - 0.5) * 4; });
      var g = {}, placed = [];
      var at = function (x, y) { return g[x + ',' + y]; };
      var can = function (w, x, y, dx, dy) {
        if (at(x - dx, y - dy) || at(x + dx * w.length, y + dy * w.length)) return -1;
        var cross = 0;
        for (var i = 0; i < w.length; i++) {
          var cx = x + dx * i, cy = y + dy * i, c = at(cx, cy);
          if (c) { if (c.ch !== w[i] || (dx ? c.h : c.v)) return -1; cross++; }
          else if (at(cx + dy, cy + dx) || at(cx - dy, cy - dx)) return -1;
        }
        return cross;
      };
      var place = function (wi, x, y, dx, dy) {
        var w = words[wi];
        for (var i = 0; i < w.length; i++) { var k = (x + dx * i) + ',' + (y + dy * i); var c = g[k] || (g[k] = { ch: w[i] }); if (dx) c.h = 1; else c.v = 1; }
        placed.push({ i: wi, w: w, x: x, y: y, d: dx ? 'a' : 'd' });
      };
      place(order[0], 0, 0, 1, 0);
      var pending = order.slice(1), progress = true;
      while (pending.length && progress) {
        progress = false;
        for (var p = 0; p < pending.length; p++) {
          var wi = pending[p], w = words[wi], cands = [];
          Object.keys(g).forEach(function (k) {
            var c = g[k], xy = k.split(','), cx = +xy[0], cy = +xy[1];
            for (var i = 0; i < w.length; i++) {
              if (w[i] !== c.ch) continue;
              if (!c.h) { var s1 = can(w, cx - i, cy, 1, 0); if (s1 > 0) cands.push([s1 + r() * 0.5, cx - i, cy, 1, 0]); }
              if (!c.v) { var s2 = can(w, cx, cy - i, 0, 1); if (s2 > 0) cands.push([s2 + r() * 0.5, cx, cy - i, 0, 1]); }
            }
          });
          if (cands.length) {
            cands.sort(function (a, b) { return b[0] - a[0]; });
            var cd = cands[0]; place(wi, cd[1], cd[2], cd[3], cd[4]); pending.splice(p, 1); p--; progress = true;
          }
        }
      }
      var xs = [], ys = [];
      Object.keys(g).forEach(function (k) { var xy = k.split(','); xs.push(+xy[0]); ys.push(+xy[1]); });
      var minX = Math.min.apply(null, xs), minY = Math.min.apply(null, ys), W = Math.max.apply(null, xs) - minX + 1, H = Math.max.apply(null, ys) - minY + 1;
      var score = placed.length * 1000 - W * H - Math.abs(W - H) * 4;
      if (placed.length >= 2 && (!best || score > best.score)) best = { score: score, g: g, placed: placed, minX: minX, minY: minY, W: W, H: H };
      if (best && best.placed.length === words.length && att >= 4) break;
    }
    if (!best) return null;
    var starts = {}, n = 0;
    best.placed.forEach(function (w) { w.x -= best.minX; w.y -= best.minY; });
    best.placed.slice().sort(function (a, b) { return a.y - b.y || a.x - b.x; }).forEach(function (w) { var k = w.x + ',' + w.y; if (!starts[k]) starts[k] = ++n; w.n = starts[k]; });
    var cells = {};
    Object.keys(best.g).forEach(function (k) { var xy = k.split(','); cells[(+xy[0] - best.minX) + ',' + (+xy[1] - best.minY)] = best.g[k].ch; });
    return { W: best.W, H: best.H, cells: cells, starts: starts, words: best.placed.sort(function (a, b) { return a.n - b.n || (a.d < b.d ? -1 : 1); }) };
  }
  function crossGrid(cw, key) {
    var cs = Math.min(12, 176 / cw.W, (key ? 120 : 130) / cw.H), h = '';
    for (var y = 0; y < cw.H; y++) for (var x = 0; x < cw.W; x++) {
      var k = x + ',' + y, c = cw.cells[k];
      if (c) h += '<div class="c" style="grid-area:' + (y + 1) + '/' + (x + 1) + '">' + (cw.starts[k] ? '<small>' + cw.starts[k] + '</small>' : '') + (key ? c : '') + '</div>';
    }
    return '<div class="tz-cross" style="--cs:' + cs.toFixed(2) + 'mm;grid-template-columns:repeat(' + cw.W + ',var(--cs));grid-template-rows:repeat(' + cw.H + ',var(--cs))">' + h + '</div>';
  }
  function wsList(main) {
    var o = db();
    main.innerHTML = crumbs([[T('📝 Feladatlap-készítő')]]) +
      '<section class="learn-hero tz-hero"><h1>' + T('📝 Feladatlap-készítő') + '</h1><p class="lead">' + T('Képes angol feladatlapok a szókártyákból: összekötés, írás, hiányzó betű, betűrejtvény, keresztrejtvény, színező, bingó és memóriajáték – megoldókulccsal, A4-re nyomtatva.') + '</p></section>' +
      '<p class="tz-row"><a class="btn primary" href="#/tervezo/feladatlap/uj">' + T('➕ Új feladatlap') + '</a></p>' +
      itemList(o.ws, 'feladatlap', function (w) { var t = wsType(w.type); return t[1] + ' ' + T(t[2]) + ' · ' + T('{n} kártya', { n: (w.keys || []).length }); });
    wireList(main, 'ws', function () { wsList(main); });
    return true;
  }
  function itemList(arr, path, sub) {
    if (!arr.length) return '<p class="muted">' + T('Még nincs mentett elem. Az elkészült lapokat a 💾 Mentés gombbal teheted el ezen az eszközön.') + '</p>';
    return '<ul class="tz-list">' + arr.map(function (x) {
      return '<li class="card"><a class="tz-lt-a" href="#/tervezo/' + path + '/' + esc(x.id) + '"><b>' + esc(x.title || T('(névtelen)')) + '</b><small>' + sub(x) + (x.t ? ' · ' + new Date(x.t).toLocaleDateString('hu-HU') : '') + '</small></a>' +
        '<span class="tz-row"><button type="button" class="btn sm" data-li="dup" data-id="' + esc(x.id) + '">' + T('⧉ Másolat') + '</button><button type="button" class="btn sm" data-li="del" data-id="' + esc(x.id) + '">' + T('🗑️ Törlés') + '</button></span></li>';
    }).join('') + '</ul>';
  }
  function wireList(main, kind, repaint) {
    main.addEventListener('click', function (e) {
      var b = e.target.closest('[data-li]'); if (!b) return;
      var id = b.getAttribute('data-id'), x = byId(db()[kind], id); if (!x) return;
      if (b.getAttribute('data-li') === 'dup') { var c = clone(x); c.id = nid(); c.title = (x.title || '') + ' ' + T('(másolat)'); upsert(kind, c); flash(T('⧉ Másolat elkészült.')); repaint(); }
      else ask(T('Biztosan törlöd: „{n}”?', { n: x.title || '' }), T('Törlés'), function () { drop(kind, id); flash(T('🗑️ Törölve.')); repaint(); });
    });
  }

  function wsEditor(main, id) {
    var at = location.hash, saved = id !== 'uj' && byId(db().ws, id);
    if (id !== 'uj' && !saved) { main.innerHTML = crumbs([[T('📝 Feladatlap-készítő'), '#/tervezo/feladatlap'], [T('Nem található')]]) + '<p>' + T('Ez a feladatlap nincs meg ezen az eszközön.') + '</p>'; return true; }
    var ws = saved ? clone(saved) : newWs(); ws.opt = ws.opt || {};
    var dflt = newWs().opt; Object.keys(dflt).forEach(function (k) { if (ws.opt[k] == null) ws.opt[k] = dflt[k]; });
    main.innerHTML = crumbs([[T('📝 Feladatlap-készítő'), '#/tervezo/feladatlap'], [ws.title || T('Új feladatlap')]]) +
      '<div class="tz-ed"><div class="tz-ctl card"><div id="tz-wsform"></div></div><div class="tz-out" id="tz-out"></div></div>';
    var form = main.querySelector('#tz-wsform'), out = main.querySelector('#tz-out');
    function opts() {
      var o = ws.opt, t = ws.type, h = '';
      h += '<h3>' + T('⚙️ Beállítások') + '</h3>' + '<div class="tz-f"><span>' + T('Betűméret') + '</span>' + seg('opt.fs', o.fs, [['m', T('közepes')], ['l', T('nagy')], ['xl', T('extra nagy')]]) + '</div>';
      if (['write', 'missing', 'search', 'cross', 'color'].indexOf(t) >= 0) h += fChk(t === 'color' ? T('A szó a kép alatt (különben írásvonal)') : t === 'search' ? T('A keresendő szavak kiírva (különben csak kép)') : T('Segítő szólista a lapon'), 'opt.help', o.help);
      if (['match', 'write', 'missing', 'search', 'cross'].indexOf(t) >= 0) h += fChk(T('Megoldókulcs külön oldalon'), 'opt.key', o.key);
      if (t !== 'memory') h += fChk(T('Szürke képek (fekete-fehér nyomtatóhoz)'), 'opt.gray', o.gray);
      if (t === 'search') h += '<div class="tz-f"><span>' + T('Nehézség') + '</span>' + seg('opt.lvl', o.lvl, [[1, T('→ ↓')], [2, T('+ átló ↘')], [3, T('minden irány')]]) + '</div>';
      if (t === 'missing') h += '<div class="tz-f"><span>' + T('Hiányzó betűk szavanként') + '</span>' + seg('opt.blanks', o.blanks, [[1, '1'], [2, '2'], [3, '3']]) + '</div>';
      if (t === 'color') h += '<div class="tz-f"><span>' + T('Kép laponként') + '</span>' + seg('opt.per', o.per, [[1, '1'], [2, '2'], [4, '4']]) + '</div>';
      if (t === 'bingo') {
        h += '<div class="tz-f"><span>' + T('Rács') + '</span>' + seg('opt.bsize', o.bsize, [[3, '3 × 3'], [4, '4 × 4']]) + '</div>' + fNum(T('Hány különböző lap?'), 'opt.bn', o.bn, 1, 40) +
          '<div class="tz-f"><span>' + T('A mezőkben') + '</span>' + seg('opt.bmode', o.bmode, [['both', T('kép + szó')], ['pic', T('csak kép')], ['word', T('csak szó')]]) + '</div>' +
          (+o.bsize === 3 ? '<div class="tz-f"><span>' + T('Lap / oldal') + '</span>' + seg('opt.bper', o.bper, [[1, '1'], [2, '2']]) + '</div>' : '');
      }
      if (['match', 'write', 'missing', 'search', 'cross', 'color'].indexOf(t) >= 0) h += fIn(T('Osztály előre kiírva (üresen: vonal)'), 'opt.cls', o.cls, ' maxlength="20" placeholder="2.a"');
      return h;
    }
    function paintForm() {
      form.innerHTML = '<h2>' + T('1. Feladattípus') + '</h2><div class="tz-types">' + WS_TYPES.map(function (t) {
        return '<button type="button" class="tz-type' + (ws.type === t[0] ? ' on' : '') + '" data-ty="' + t[0] + '" aria-pressed="' + (ws.type === t[0]) + '"><span>' + t[1] + '</span><b>' + T(t[2]) + '</b></button>';
      }).join('') + '</div>' +
        '<h2>' + T('2. Kártyák') + '</h2><div id="tz-pk"></div>' +
        '<h2>' + T('3. Cím és utasítás') + '</h2>' + fIn(T('Cím (angolul vagy magyarul)'), 'title', ws.title, ' maxlength="80"') +
        fIn(T('Utasítás (üresen: az alapértelmezett)'), 'ins', ws.ins, ' maxlength="140" placeholder="' + esc(T(wsType(ws.type)[4])) + '"') +
        '<div id="tz-opts">' + opts() + '</div>' +
        '<div class="tz-actions"><button type="button" class="btn" data-a="seed" title="' + esc(T('Más sorrend, más rejtvény – ugyanazokkal a szavakkal')) + '">' + T('🎲 Új változat') + '</button>' +
        '<button type="button" class="btn" data-a="save">' + T('💾 Mentés') + '</button><button type="button" class="btn primary" data-a="print">' + T('🖨️ Nyomtatás') + '</button>' +
        (saved ? '<button type="button" class="btn" data-a="del">' + T('🗑️ Törlés') + '</button>' : '') + '</div><p class="muted tz-st" id="tz-st" aria-live="polite">' + (saved ? T('✔ Mentve ezen az eszközön.') : T('Még nincs mentve.')) + '</p>';
      mountPicker(form.querySelector('#tz-pk'), ws.keys, function () { ensure(ws.keys, refresh); });
    }
    var refresh = later(function () { if (!alive(main, at)) return; preview(out, function () { return buildWs(ws); }); autosave(); }, 120);
    function autosave() { if (!saved) return; upsert('ws', ws); saved = ws; var s = main.querySelector('#tz-st'); if (s) s.textContent = T('✔ Mentve ezen az eszközön.'); }
    bind(form, ws, function (p) { if (/^opt\.(bsize)$/.test(p)) form.querySelector('#tz-opts').innerHTML = opts(); refresh(); });
    form.addEventListener('click', function (e) {
      var ty = e.target.closest('[data-ty]');
      if (ty) {
        var old = wsType(ws.type); ws.type = ty.getAttribute('data-ty');
        if (!ws.title || ws.title === enTitle(old)) ws.title = enTitle(wsType(ws.type));
        var y = window.scrollY; paintForm(); window.scrollTo(0, y); refresh(); return;
      }
      var b = e.target.closest('[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'seed') { ws.seed = newSeed(); refresh(); }
      else if (a === 'save') {
        if (!ws.id) ws.id = nid();
        upsert('ws', ws); saved = ws; flash(T('💾 Elmentve ezen az eszközön.'));
        if (location.hash !== '#/tervezo/feladatlap/' + ws.id) { history.replaceState(null, '', '#/tervezo/feladatlap/' + ws.id); at = location.hash; }
        paintForm();
      } else if (a === 'print') doPrint(function () { return buildWs(ws); });
      else if (a === 'del') ask(T('Biztosan törlöd ezt a feladatlapot?'), T('Törlés'), function () { drop('ws', ws.id); location.hash = '#/tervezo/feladatlap'; });
    });
    out.addEventListener('click', function (e) { if (e.target.closest('[data-print]')) doPrint(function () { return buildWs(ws); }); });
    paintForm();
    out.innerHTML = '<p class="muted"><span class="spin"></span> ' + T('Betöltés…') + '</p>';
    ensure(ws.keys, refresh);
    return true;
  }

  /* ============================================================================================
   * 🗓️ 2. ÓRATERV
   * ============================================================================================ */
  var STEP_KINDS = [['warm', '🔥', 'Bemelegítés'], ['new', '🆕', 'Új szavak'], ['prac', '✍️', 'Gyakorlás'], ['game', '🎲', 'Játék'], ['song', '🎵', 'Ének'], ['eval', '⭐', 'Értékelés'], ['own', '✏️', 'Saját']];
  function kind(k) { return STEP_KINDS.filter(function (x) { return x[0] === k; })[0] || STEP_KINDS[6]; }
  function newPlan() {
    return { id: '', title: T('Új óraterv'), cls: '', date: '', subj: T('Angol'), topic: '', len: 45, goal: '', tools: '', note: '', keys: [], wsId: '',
      steps: [
        { k: 'warm', min: 5, txt: T('Köszönés, „Hello” dal, napi rutin (időjárás, dátum).'), tools: '', note: '' },
        { k: 'new', min: 10, txt: T('Új szavak bemutatása a képes kártyákkal: kimondás, kórusban ismétlés, mutogatás.'), tools: T('szókártyák, kivetítő'), note: '' },
        { k: 'prac', min: 10, txt: T('Gyakorlás: „What’s missing?”, kártyák felmutatása, feladatlap.'), tools: T('feladatlap'), note: '' },
        { k: 'game', min: 10, txt: T('Játék: bingó vagy memóriajáték párban.'), tools: '', note: '' },
        { k: 'song', min: 5, txt: T('Dal mozgással.'), tools: '', note: '' },
        { k: 'eval', min: 5, txt: T('Értékelés, piros pontok, elköszönés („Goodbye” dal).'), tools: '', note: '' }
      ] };
  }
  function planTotal(p) { return (p.steps || []).reduce(function (a, s) { return a + (cl(s.min, 0, 240, 0)); }, 0); }
  function buildPlan(p) {
    var its = items(p.keys), ws = p.wsId ? byId(db().ws, p.wsId) : null, tot = planTotal(p), m = 0;
    var meta2 = [[T('Osztály'), p.cls], [T('Dátum'), p.date ? fmtDate(p.date) : ''], [T('Tantárgy'), p.subj], [T('Téma'), p.topic], [T('Időtartam'), T('{n} perc', { n: cl(p.len, 5, 240, 45) })]];
    var h = '<div class="tz-plan"><div class="tz-plhd"><span class="tz-pldeco">' + DECO.note() + '</span><h1>' + esc(p.title || T('Óraterv')) + '</h1><span class="tz-pldeco">' + DECO.star() + '</span></div>' +
      '<table class="tz-plmeta"><tr>' + meta2.map(function (x) { return '<th>' + x[0] + '</th>'; }).join('') + '</tr><tr>' + meta2.map(function (x) { return '<td>' + esc(x[1] || '') + '</td>'; }).join('') + '</tr></table>' +
      (p.goal ? '<div class="tz-plbox"><b>🎯 ' + T('Cél') + '</b><p>' + esc(p.goal).replace(/\n/g, '<br>') + '</p></div>' : '') +
      '<table class="tz-plsteps"><thead><tr><th>' + T('Idő') + '</th><th>' + T('Szakasz') + '</th><th>' + T('Tevékenység') + '</th><th>' + T('Eszközök') + '</th><th>' + T('Megjegyzés') + '</th></tr></thead><tbody>' +
      (p.steps || []).map(function (s) {
        var a = m, mm = cl(s.min, 0, 240, 0); m += mm; var k = kind(s.k);
        return '<tr><td class="tz-pltime"><b>' + mm + "'</b><small>" + a + '–' + m + '</small></td><td>' + k[1] + ' ' + T(k[2]) + '</td><td>' + esc(s.txt || '').replace(/\n/g, '<br>') + '</td><td>' + esc(s.tools || '') + '</td><td>' + esc(s.note || '') + '</td></tr>';
      }).join('') + '</tbody><tfoot><tr><td><b>' + tot + "'</b></td><td colspan=\"4\">" + T('Összesen {t} perc / {l} perc', { t: tot, l: cl(p.len, 5, 240, 45) }) + '</td></tr></tfoot></table>' +
      (p.tools ? '<div class="tz-plbox"><b>🧰 ' + T('Eszközök') + '</b><p>' + esc(p.tools).replace(/\n/g, '<br>') + '</p></div>' : '') +
      (its.length ? '<div class="tz-plbox"><b>🖼️ ' + T('Szókártyák ({n})', { n: its.length }) + '</b><div class="tz-plcards">' + its.slice(0, 24).map(function (x) { return '<span>' + pic(x.c) + '<i lang="en">' + esc(word(x.c)) + '</i></span>'; }).join('') + (its.length > 24 ? '<span class="tz-plmore">+' + (its.length - 24) + '</span>' : '') + '</div></div>' : '') +
      (ws ? '<div class="tz-plbox"><b>📝 ' + T('Feladatlap') + '</b><p>' + esc(ws.title || '') + ' (' + T(wsType(ws.type)[2]) + ')</p></div>' : '') +
      (p.note ? '<div class="tz-plbox"><b>🗒️ ' + T('Megjegyzés') + '</b><p>' + esc(p.note).replace(/\n/g, '<br>') + '</p></div>' : '') + '</div>';
    return { pages: [pg(h, { cls: 'tz-fs-plan' })], land: false, note: tot > cl(p.len, 5, 240, 45) ? T('⚠️ A lépések összideje ({t} perc) több, mint az óra hossza.', { t: tot }) : '' };
  }
  function fmtDate(d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? m[1] + '. ' + m[2] + '. ' + m[3] + '.' : d; }
  function planList(main) {
    main.innerHTML = crumbs([[T('🗓️ Óraterv')]]) +
      '<section class="learn-hero tz-hero tz-hero2"><h1>' + T('🗓️ Óraterv') + '</h1><p class="lead">' + T('Lépésenként, percre tervezett óra: bemelegítés, új szavak, gyakorlás, játék, ének, értékelés. Kártyák és feladatlap hozzárendelhető, egy oldalon nyomtatható.') + '</p></section>' +
      '<p class="tz-row"><a class="btn primary" href="#/tervezo/oraterv/uj">' + T('➕ Új óraterv') + '</a></p>' +
      itemList(db().plans, 'oraterv', function (p) { return esc((p.cls ? p.cls + ' · ' : '') + (p.topic || p.subj || '')) + ' · ' + T('{n} perc', { n: planTotal(p) }); });
    wireList(main, 'plans', function () { planList(main); });
    return true;
  }
  function planEditor(main, id) {
    var at = location.hash, saved = id !== 'uj' && byId(db().plans, id);
    if (id !== 'uj' && !saved) { main.innerHTML = crumbs([[T('🗓️ Óraterv'), '#/tervezo/oraterv'], [T('Nem található')]]) + '<p>' + T('Ez az óraterv nincs meg ezen az eszközön.') + '</p>'; return true; }
    var p = saved ? clone(saved) : newPlan(); if (!Array.isArray(p.steps)) p.steps = []; if (!Array.isArray(p.keys)) p.keys = [];
    main.innerHTML = crumbs([[T('🗓️ Óraterv'), '#/tervezo/oraterv'], [p.title || T('Új óraterv')]]) +
      '<div class="tz-ed"><div class="tz-ctl card"><div id="tz-plform"></div></div><div class="tz-out" id="tz-out"></div></div>';
    var form = main.querySelector('#tz-plform'), out = main.querySelector('#tz-out');
    function stepsHtml() {
      return p.steps.map(function (s, i) {
        return '<div class="tz-step"><div class="tz-row">' + fSel(T('{n}. lépés', { n: i + 1 }), 'steps.' + i + '.k', s.k, STEP_KINDS.map(function (k) { return [k[0], k[1] + ' ' + T(k[2])]; })) +
          fNum(T('perc'), 'steps.' + i + '.min', s.min, 0, 240) +
          '<span class="tz-stepb"><button type="button" class="btn sm" data-st="up" data-i="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="' + esc(T('Feljebb')) + '">↑</button><button type="button" class="btn sm" data-st="down" data-i="' + i + '"' + (i < p.steps.length - 1 ? '' : ' disabled') + ' aria-label="' + esc(T('Lejjebb')) + '">↓</button><button type="button" class="btn sm" data-st="del" data-i="' + i + '" aria-label="' + esc(T('Törlés')) + '">✕</button></span></div>' +
          fTa(T('Tevékenység'), 'steps.' + i + '.txt', s.txt, 2) + '<div class="tz-row tz-row2">' + fIn(T('Eszközök'), 'steps.' + i + '.tools', s.tools) + fIn(T('Megjegyzés'), 'steps.' + i + '.note', s.note) + '</div></div>';
      }).join('') + '<p class="tz-row"><button type="button" class="btn sm" data-st="add">' + T('➕ Új lépés') + '</button><b id="tz-tot"></b></p>';
    }
    function paintForm() {
      var wsl = db().ws;
      form.innerHTML = '<h2>' + T('Az óra adatai') + '</h2>' + fIn(T('Cím'), 'title', p.title, ' maxlength="80"') +
        '<div class="tz-row tz-row2">' + fIn(T('Osztály'), 'cls', p.cls, ' maxlength="20" placeholder="2.a"') + fIn(T('Dátum'), 'date', p.date, ' type="date"') + '</div>' +
        '<div class="tz-row tz-row2">' + fIn(T('Tantárgy'), 'subj', p.subj, ' maxlength="40"') + fIn(T('Téma'), 'topic', p.topic, ' maxlength="60"') + '</div>' +
        fSel(T('Az óra hossza'), 'len', p.len, [[45, T('45 perc')], [40, T('40 perc')], [35, T('35 perc')], [30, T('30 perc')], [90, T('90 perc (dupla óra)')]], true) +
        fTa(T('🎯 Cél'), 'goal', p.goal, 2, T('pl. A gyerekek felismerik és kimondják 6 háziállat angol nevét.')) +
        '<h2>' + T('Lépések') + '</h2><div id="tz-steps">' + stepsHtml() + '</div>' +
        fTa(T('🧰 Eszközök (összesen)'), 'tools', p.tools, 2) + fTa(T('🗒️ Megjegyzés'), 'note', p.note, 2) +
        '<h2>' + T('Szókártyák az órához') + '</h2><div id="tz-pk"></div>' +
        fSel(T('📝 Feladatlap'), 'wsId', p.wsId, [['', T('— nincs —')]].concat(wsl.map(function (w) { return [w.id, (w.title || '') + ' (' + T(wsType(w.type)[2]) + ')']; }))) +
        (p.wsId && byId(wsl, p.wsId) ? '<p><a class="btn sm" href="#/tervezo/feladatlap/' + esc(p.wsId) + '">' + T('📝 A feladatlap megnyitása') + '</a></p>' : '') +
        '<div class="tz-actions"><button type="button" class="btn" data-a="save">' + T('💾 Mentés') + '</button><button type="button" class="btn primary" data-a="print">' + T('🖨️ Nyomtatás') + '</button>' +
        (saved ? '<button type="button" class="btn" data-a="dup">' + T('⧉ Másolat') + '</button><button type="button" class="btn" data-a="del">' + T('🗑️ Törlés') + '</button>' : '') + '</div>' +
        '<p class="muted tz-st" id="tz-st" aria-live="polite">' + (saved ? T('✔ Mentve ezen az eszközön.') : T('Még nincs mentve.')) + '</p>';
      mountPicker(form.querySelector('#tz-pk'), p.keys, function () { ensure(p.keys, refresh); });
      tot();
    }
    function tot() { var e = form.querySelector('#tz-tot'), t = planTotal(p), l = cl(p.len, 5, 240, 45); if (e) { e.textContent = T('Összesen: {t} / {l} perc', { t: t, l: l }); e.className = t > l ? 'tz-over' : t === l ? 'tz-okt' : ''; } }
    function autosave() { if (!saved) return; upsert('plans', p); saved = p; }
    var refresh = later(function () { if (!alive(main, at)) return; preview(out, function () { return buildPlan(p); }); autosave(); }, 150);
    bind(form, p, function (path) { tot(); refresh(); });
    form.addEventListener('click', function (e) {
      var s = e.target.closest('[data-st]');
      if (s) {
        var a = s.getAttribute('data-st'), i = +s.getAttribute('data-i');
        if (a === 'add') p.steps.push({ k: 'own', min: 5, txt: '', tools: '', note: '' });
        else if (a === 'del') p.steps.splice(i, 1);
        else if (a === 'up' && i > 0) p.steps.splice(i - 1, 0, p.steps.splice(i, 1)[0]);
        else if (a === 'down' && i < p.steps.length - 1) p.steps.splice(i + 1, 0, p.steps.splice(i, 1)[0]);
        form.querySelector('#tz-steps').innerHTML = stepsHtml(); tot(); refresh();
        if (a === 'add') { var ta = form.querySelectorAll('#tz-steps textarea'); if (ta.length) ta[ta.length - 1].focus(); }
        return;
      }
      var b = e.target.closest('[data-a]'); if (!b) return;
      var act = b.getAttribute('data-a');
      if (act === 'save') {
        if (!p.id) p.id = nid();
        upsert('plans', p); saved = p; flash(T('💾 Elmentve ezen az eszközön.'));
        if (location.hash !== '#/tervezo/oraterv/' + p.id) { history.replaceState(null, '', '#/tervezo/oraterv/' + p.id); at = location.hash; }
        paintForm();
      } else if (act === 'print') doPrint(function () { return buildPlan(p); });
      else if (act === 'dup') { var c = clone(p); c.id = nid(); c.title = (p.title || '') + ' ' + T('(másolat)'); upsert('plans', c); location.hash = '#/tervezo/oraterv/' + c.id; }
      else if (act === 'del') ask(T('Biztosan törlöd ezt az óratervet?'), T('Törlés'), function () { drop('plans', p.id); location.hash = '#/tervezo/oraterv'; });
    });
    form.addEventListener('change', function (e) { if (e.target.getAttribute('data-f') === 'wsId') { var y = window.scrollY; paintForm(); window.scrollTo(0, y); } });
    out.addEventListener('click', function (e) { if (e.target.closest('[data-print]')) doPrint(function () { return buildPlan(p); }); });
    paintForm();
    out.innerHTML = '<p class="muted"><span class="spin"></span> ' + T('Betöltés…') + '</p>';
    ensure(p.keys, refresh);
    return true;
  }
  /* kifelé: az élő óra képernyő (js/naplo.js) innen nyithatja meg a terveket */
  S.tervezoLessonPlans = function () {
    return db().plans.map(function (p) {
      return { id: p.id, title: p.title || '', cls: p.cls || '', date: p.date || '', subj: p.subj || '', topic: p.topic || '', len: cl(p.len, 5, 240, 45), total: planTotal(p),
        steps: clone(p.steps || []), keys: (p.keys || []).slice(), wsId: p.wsId || '', t: p.t || 0 };
    });
  };
  S.tervezoOpenPlan = function (id, container) {
    var p = byId(db().plans, id); if (!p || !container) return false;
    p = clone(p); if (!Array.isArray(p.steps)) p.steps = [];
    var box = document.createElement('div'); box.className = 'tz-embed'; container.innerHTML = ''; container.appendChild(box);
    box.innerHTML = '<p class="muted"><span class="spin"></span> ' + T('Betöltés…') + '</p>';
    var paint = function () {
      if (!box.isConnected) return;
      preview(box, function () { return buildPlan(p); });
      var bar = box.querySelector('.tz-pvbar'); if (bar) bar.insertAdjacentHTML('beforeend', '<a class="btn" href="#/tervezo/oraterv/' + esc(p.id) + '">' + T('✏️ Szerkesztés') + '</a>');
    };
    box.addEventListener('click', function (e) { if (e.target.closest('[data-print]')) doPrint(function () { return buildPlan(p); }); });
    if (S.szkIndex || !(p.keys || []).length) ensure(p.keys, paint); else if (S.need) S.need(function () { ensure(p.keys, paint); }); else paint();
    return true;
  };

  /* ============================================================================================
   * 🏫 3. OSZTÁLYTEREM-NYOMTATVÁNYOK
   * ============================================================================================ */
  var CL_TABS = [['nevkartya', '🪧', 'Névkártyák'], ['ultetes', '🪑', 'Ültetési rend'], ['oklevel', '🏅', 'Oklevél'], ['pirospont', '🔴', 'Piros pont gyűjtő'], ['orarend', '🗓️', 'Heti órarend'], ['szofal', '🧱', 'Szófal']];
  var CL_DEF = {
    nevkartya: { deco: 'star', hello: true, blank: 4 },
    ultetes: { rows: 4, cols: 3, seats: 2, title: T('Ültetési rend'), map: {} },
    oklevel: { preset: 'ugyes', custom: '', text: T('az órai munkádért'), sign: T('Pedagógus aláírása'), date: '', deco: 'medal', half: false, blank: 1 },
    pirospont: { n: 10, shape: 'circle', mode: 'list', title: T('Piros pont gyűjtő'), rows: 25 },
    orarend: { title: T('Órarendem'), en: true, periods: 6, times: ['8:00–8:45', '8:55–9:40', '9:55–10:40', '10:50–11:35', '11:45–12:30', '12:40–13:25', '13:35–14:20', '14:30–15:15'], cells: {} },
    szofal: { keys: [], per: 2, hu: true, style: 'card', gray: false }
  };
  var OK_PRESETS = [['ugyes', 'Ügyes voltál!', 'Well done!'], ['szuper', 'Szuper munka!', 'Great job!'], ['csillag', 'Csillagos ötös!', 'You are a star!'], ['enek', 'Szépen énekeltél!', 'Beautiful singing!'], ['custom', '', '']];
  var DAYS = [['Hétfő', 'Monday'], ['Kedd', 'Tuesday'], ['Szerda', 'Wednesday'], ['Csütörtök', 'Thursday'], ['Péntek', 'Friday']];
  function shape(k, i) {
    if (k === 'star') return '<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="' + starPts(50, 54, 46, 20) + '" fill="none" stroke="#222" stroke-width="5" stroke-linejoin="round"/></svg>';
    if (k === 'heart') return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 88C20 66 7 50 7 32 7 18 18 8 31 8c8 0 15 5 19 12 4-7 11-12 19-12 13 0 24 10 24 24 0 18-13 34-43 56z" fill="none" stroke="#222" stroke-width="5" stroke-linejoin="round"/></svg>';
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="#222" stroke-width="5"/>' + (i != null ? '<text x="50" y="60" text-anchor="middle" font-size="28" fill="#bbb">' + (i + 1) + '</text>' : '') + '</svg>';
  }
  function fitMm(txt, w, max, min, k) { var n = Math.max(1, String(txt).length); return Math.max(min, Math.min(max, w / (n * (k || 0.6)))).toFixed(1) + 'mm'; }
  function longest(txt) { return String(txt).split(/[\s-]+/).reduce(function (a, x) { return x.length > a.length ? x : a; }, ''); }
  function buildClass(tab, c) {
    var ns = names(), l = curList(), res = { pages: [], land: false, note: '' };
    if (tab === 'nevkartya') {
      var nn = ns.length ? ns : new Array(cl(c.blank, 1, 40, 4)).fill('');
      chunk(nn, 2).forEach(function (grp) {
        res.pages.push(pg(grp.map(function (n, i) {
          var half = function (rot) {
            return '<div class="tz-nchalf' + (rot ? ' rot' : '') + '"><span class="tz-ncd">' + DECO[c.deco || 'star'](PAL[(i * 3) % 8]) + '</span><div>' + (c.hello ? '<small lang="en">Hello, my name is</small>' : '') +
              (n ? '<b style="font-size:' + fitMm(n, 122, 24, 9, 0.68) + '">' + esc(n) + '</b>' : '<i class="tz-ln tz-ln-x"></i>') + '</div><span class="tz-ncd">' + DECO[c.deco || 'star'](PAL[(i * 3 + 4) % 8]) + '</span></div>';
          };
          return '<div class="tz-ncard">' + half(true) + '<div class="tz-fold">' + T('✂ hajtsd félbe') + '</div>' + half(false) + '</div>';
        }).join(''), { fix: 1 }));
      });
      if (!ns.length) res.note = T('Nincs névlista: üres, kitölthető névkártyák készülnek.');
    } else if (tab === 'ultetes') {
      var rows = cl(c.rows, 1, 8, 4), cols = cl(c.cols, 1, 6, 3), seats = cl(c.seats, 1, 3, 2), map = (c.map && c.map[l ? l.id : '_']) || {};
      res.land = true;
      var dw = Math.min(70, (265 - (cols - 1) * 8) / cols), dh = Math.min(30, (150 - (rows - 1) * 6) / rows);
      var g = '';
      for (var r2 = 0; r2 < rows; r2++) for (var c2 = 0; c2 < cols; c2++) {
        g += '<div class="tz-desk" style="width:' + dw.toFixed(1) + 'mm;height:' + dh.toFixed(1) + 'mm">';
        for (var s = 0; s < seats; s++) { var k = r2 + '-' + c2 + '-' + s, nm = map[k] && ns.indexOf(map[k]) >= 0 ? map[k] : ''; g += '<div class="tz-seat" data-seat="' + k + '"' + (nm ? ' draggable="true" data-name="' + esc(nm) + '"' : '') + '><span style="font-size:' + fitMm(longest(nm) || 'x', dw / seats - 3, Math.min(5.5, dh / 3.2), 2.4, 0.66) + '">' + esc(nm) + '</span></div>'; }
        g += '</div>';
      }
      res.pages.push(pg('<h1 class="tz-h1 tz-c"><span class="tz-h1d">' + DECO.sun() + '</span>' + esc(c.title || T('Ültetési rend')) + (l ? ' – ' + esc(l.name) : '') + '</h1><div class="tz-front"><div class="tz-board">' + T('TÁBLA') + ' <span lang="en">· BOARD</span></div><div class="tz-tdesk">' + T('Tanári asztal') + '</div></div>' +
        '<div class="tz-seatgrid" style="grid-template-columns:repeat(' + cols + ',auto)">' + g + '</div>', { land: 1, fix: 1 }));
    } else if (tab === 'oklevel') {
      var pr = OK_PRESETS.filter(function (x) { return x[0] === c.preset; })[0] || OK_PRESETS[0];
      var tHu = pr[0] === 'custom' ? (c.custom || '') : pr[1], tEn = pr[0] === 'custom' ? '' : pr[2];
      var nn2 = ns.length ? ns : new Array(cl(c.blank, 1, 40, 1)).fill(''), half2 = !!c.half;
      var dip = function (n, i) {
        return '<div class="tz-dip"><div class="tz-dipin"><span class="tz-dipc tl">' + DECO.star(PAL[i % 8]) + '</span><span class="tz-dipc tr">' + DECO.star(PAL[(i + 3) % 8]) + '</span><span class="tz-dipc bl">' + DECO.balloon(PAL[(i + 5) % 8]) + '</span><span class="tz-dipc br">' + DECO.balloon(PAL[(i + 1) % 8]) + '</span>' +
          '<div class="tz-dipdeco">' + DECO[c.deco || 'medal']() + '</div><h2>' + esc(tHu) + '</h2>' + (tEn ? '<p class="tz-dipen" lang="en">' + esc(tEn) + '</p>' : '') +
          '<div class="tz-dipname">' + (n ? esc(n) : '&nbsp;') + '</div>' + (c.text ? '<p class="tz-diptxt">' + esc(c.text) + '</p>' : '') +
          '<div class="tz-dipfoot"><span>' + (c.date ? esc(c.date) : T('Dátum:') + ' <i class="tz-ln tz-ln-m"></i>') + '</span><span class="tz-sign"><i></i>' + esc(c.sign || '') + '</span></div></div></div>';
      };
      if (half2) { chunk(nn2, 2).forEach(function (grp, gi) { res.pages.push(pg(grp.map(function (n, i) { return dip(n, gi * 2 + i); }).join(''), { fix: 1, cls: 'tz-diphalf' })); }); }
      else { res.land = true; nn2.forEach(function (n, i) { res.pages.push(pg(dip(n, i), { land: 1, fix: 1, cls: 'tz-dipfull' })); }); }
    } else if (tab === 'pirospont') {
      var N = cl(c.n, 3, 30, 10), sh = c.shape || 'circle';
      if (c.mode === 'card') {
        var nn3 = ns.length ? ns : new Array(8).fill('');
        chunk(nn3, 8).forEach(function (grp) {
          res.pages.push(pg('<div class="tz-ppcards">' + grp.map(function (n, i) {
            var cells = ''; for (var j = 0; j < N; j++) cells += '<span>' + shape(sh, sh === 'circle' ? j : null) + '</span>';
            return '<div class="tz-ppcard"><div class="tz-pphd"><span class="tz-ppd">' + DECO.heart('#f87171') + '</span><b>' + esc(c.title || '') + '</b></div><div class="tz-ppname">' + (n ? esc(n) : T('Név:') + ' <i class="tz-ln tz-ln-w"></i>') + '</div><div class="tz-ppgrid" style="--n:' + (N <= 12 ? Math.ceil(N / 2) : Math.ceil(N / 3)) + '">' + cells + '</div></div>';
          }).join('') + '</div>', { fix: 1 }));
        });
      } else {
        var rowsN = ns.length ? ns : new Array(cl(c.rows, 1, 40, 25)).fill('');
        var per = 24;
        chunk(rowsN, per).forEach(function (grp, gi) {
          var cw2 = Math.min(12, 130 / N, 236 / grp.length - 2.2);
          res.pages.push(pg('<h1 class="tz-h1"><span class="tz-h1d">' + DECO.heart('#f87171') + '</span>' + esc(c.title || '') + (l ? ' – ' + esc(l.name) : '') + '</h1><table class="tz-pp" style="--cw:' + cw2.toFixed(2) + 'mm"><tbody>' + grp.map(function (n, i) {
            var cells = ''; for (var j = 0; j < N; j++) cells += '<td>' + shape(sh) + '</td>';
            return '<tr><th><small>' + (gi * per + i + 1) + '.</small> ' + esc(n) + '</th>' + cells + '</tr>';
          }).join('') + '</tbody></table>', { fix: 1 }));
        });
      }
    } else if (tab === 'orarend') {
      res.land = true;
      var P = cl(c.periods, 3, 8, 6), cells2 = c.cells || {}, times = c.times || [];
      var hd = '<tr><th class="tz-ttn">' + T('Óra') + (c.en ? '<small lang="en">Lesson</small>' : '') + '</th>' + DAYS.map(function (d, i) { return '<th style="--dc:' + PAL[i] + '">' + T(d[0]) + (c.en ? '<small lang="en">' + d[1] + '</small>' : '') + '</th>'; }).join('') + '</tr>';
      var bd = '';
      for (var pp = 0; pp < P; pp++) {
        bd += '<tr><th class="tz-ttn"><b>' + (pp + 1) + '.</b><small>' + esc(times[pp] || '') + '</small></th>' + DAYS.map(function (d, di) { return '<td>' + esc(cells2[di + '-' + pp] || '') + '</td>'; }).join('') + '</tr>';
      }
      res.pages.push(pg('<div class="tz-tthd"><span class="tz-h1d">' + DECO.sun() + '</span><h1 class="tz-h1">' + esc(c.title || '') + (c.en ? ' <span lang="en">– My timetable</span>' : '') + '</h1><span class="tz-h1d">' + DECO.note('#22c55e') + '</span></div>' +
        '<p class="tz-ttname">' + T('Név:') + ' <i class="tz-ln tz-ln-w"></i> ' + T('Osztály:') + ' <i class="tz-ln tz-ln-s"></i></p><table class="tz-tt" style="--p:' + P + '">' + hd + bd + '</table>', { land: 1, fix: 1 }));
    } else if (tab === 'szofal') {
      var its = items(c.keys), per2 = [1, 2, 4].indexOf(+c.per) >= 0 ? +c.per : 2;
      if (!its.length) { res.note = T('Válassz kártyákat a szófalhoz.'); return res; }
      if (c.style === 'flag') {
        chunk(its, 2).forEach(function (grp, gi) {
          res.pages.push(pg('<div class="tz-flags">' + grp.map(function (x, i) { return flagSvg(x, PAL[(gi * 2 + i) % 8], c.hu); }).join('') + '</div>', { fix: 1, cls: c.gray ? 'tz-gray' : '' }));
        });
      } else {
        chunk(its, per2).forEach(function (grp, gi) {
          res.pages.push(pg('<div class="tz-wall tz-wall-' + per2 + '">' + grp.map(function (x, i) {
            return '<div class="tz-wcard" style="--wc:' + PAL[(gi * per2 + i) % 8] + '"><div class="tz-wcpic">' + pic(x.c) + '</div><b lang="en">' + esc(word(x.c)) + '</b>' + (c.hu ? '<small>' + esc(huW(x.c)) + '</small>' : '') + '</div>';
          }).join('') + '</div>', { fix: 1, cls: c.gray ? 'tz-gray' : '' }));
        });
      }
    }
    return res;
  }
  /* 🚩 zászlófüzér: lefelé mutató háromszög, fent lyukak a zsinórnak; a kártya rajza beágyazott SVG-ként */
  function flagSvg(x, col, hu) {
    var inner = x.c.img ? '<image href="' + esc(x.c.img) + '" x="55" y="30" width="90" height="90"/>' :
      svgOf(x.c.svg).replace('<svg ', '<svg x="50" y="22" width="100" height="100" ');
    return '<svg class="tz-flag" viewBox="0 0 200 190" aria-hidden="true"><path d="M6 6h188L100 186z" fill="#fff" stroke="' + col + '" stroke-width="5" stroke-linejoin="round"/><path d="M6 6h188l-8 14H14z" fill="' + col + '"/>' +
      '<circle cx="22" cy="13" r="3.2" fill="#fff"/><circle cx="178" cy="13" r="3.2" fill="#fff"/>' + inner +
      '<text x="100" y="' + (hu ? 138 : 144) + '" text-anchor="middle" font-size="' + Math.min(22, 170 / Math.max(4, word(x.c).length) * 1.4).toFixed(1) + '" font-weight="800" fill="#111" font-family="inherit">' + esc(word(x.c)) + '</text>' +
      (hu ? '<text x="100" y="154" text-anchor="middle" font-size="10" fill="#555" font-family="inherit">' + esc(huW(x.c)) + '</text>' : '') + '</svg>';
  }
  function classPage(main, tab) {
    var at = location.hash;
    if (!tab || !CL_TABS.some(function (t) { return t[0] === tab; })) tab = 'nevkartya';
    var c = cfg(tab, CL_DEF[tab]);
    if (tab === 'orarend') { c.cells = c.cells || {}; c.times = (c.times || []).slice(); while (c.times.length < 8) c.times.push(''); }
    if (tab === 'ultetes' && (!c.map || typeof c.map !== 'object')) c.map = {};
    if (tab === 'szofal' && !Array.isArray(c.keys)) c.keys = [];
    main.innerHTML = crumbs([[T('🏫 Osztályterem-nyomtatványok'), '#/tervezo/osztalyterem'], [T(CL_TABS.filter(function (t) { return t[0] === tab; })[0][2])]]) +
      '<div class="tz-tabs" role="tablist">' + CL_TABS.map(function (t) { return '<a role="tab" class="btn sm' + (t[0] === tab ? ' on' : '') + '" aria-selected="' + (t[0] === tab) + '" href="#/tervezo/osztalyterem/' + t[0] + '">' + t[1] + ' ' + T(t[2]) + '</a>'; }).join('') + '</div>' +
      '<div class="tz-ed"><div class="tz-ctl card"><div id="tz-clform"></div></div><div class="tz-out" id="tz-out"></div></div>';
    var form = main.querySelector('#tz-clform'), out = main.querySelector('#tz-out');
    var save = later(function () { setCfg(tab, c); }, 250);
    var sel = null; /* ültetés: a kiválasztott név (vagy ülés) */
    function refresh() {
      if (!alive(main, at)) return;
      preview(out, function () { return buildClass(tab, c); });
      if (tab === 'ultetes') seatPool();
      save();
    }
    var refreshL = later(refresh, 140);
    function seatMap() { var l = curList(), k = l ? l.id : '_'; if (!c.map[k]) c.map[k] = {}; return c.map[k]; }
    function seatPool() {
      var map = seatMap(), used = {}, pool = out.querySelector('#tz-pool');
      Object.keys(map).forEach(function (k) { used[map[k]] = 1; });
      var free = names().filter(function (n) { return !used[n]; });
      if (!pool) { out.insertAdjacentHTML('afterbegin', '<div class="tz-pool card" id="tz-pool"></div>'); pool = out.querySelector('#tz-pool'); }
      pool.innerHTML = '<b>' + T('Még nincs helye ({n}):', { n: free.length }) + '</b> ' + (free.length ? free.map(function (n) { return '<button type="button" class="chip tz-pn' + (sel && sel.n === n && !sel.k ? ' on' : '') + '" draggable="true" data-name="' + esc(n) + '">' + esc(n) + '</button>'; }).join(' ') : '<span class="muted">' + (names().length ? T('mindenki leült ✔') : T('írj neveket a névlistába')) + '</span>') +
        '<p class="muted">' + T('Kattints egy névre, majd egy helyre (vagy húzd oda). Ült diákra kattintva áthelyezheted; a „Még nincs helye” sávra kattintva felállítod.') + '</p>';
      [].forEach.call(out.querySelectorAll('.tz-seat'), function (s) { s.classList.toggle('tz-seatsel', !!(sel && sel.k === s.getAttribute('data-seat'))); s.setAttribute('role', 'button'); s.setAttribute('tabindex', '0'); });
    }
    function seatAct(k) {
      var map = seatMap();
      if (!sel) { if (map[k]) sel = { n: map[k], k: k }; seatPool(); return; }
      var other = map[k];
      if (sel.k) { if (other) map[sel.k] = other; else delete map[sel.k]; }
      else if (other) { /* a régi lakó visszakerül a sorba */ }
      map[k] = sel.n; sel = null; refresh();
    }
    function formHtml() {
      var h = '';
      if (tab !== 'orarend' && tab !== 'szofal') h += '<div id="tz-nm"></div>';
      if (tab === 'nevkartya') {
        h += '<h3>' + T('Névkártya (asztali, félbehajtható)') + '</h3><div class="tz-f"><span>' + T('Díszítés') + '</span>' + seg('deco', c.deco, [['star', '⭐'], ['flower', '🌸'], ['sun', '☀️'], ['note', '🎵'], ['balloon', '🎈'], ['heart', '💗']]) + '</div>' +
          fChk('„<span lang="en">Hello, my name is</span>” ' + T('felirat'), 'hello', c.hello) + fNum(T('Üres kártyák száma (ha nincs névlista)'), 'blank', c.blank, 1, 40);
      } else if (tab === 'ultetes') {
        h += '<h3>' + T('Padok') + '</h3><div class="tz-row tz-row3">' + fNum(T('sor'), 'rows', c.rows, 1, 8) + fNum(T('oszlop'), 'cols', c.cols, 1, 6) + fNum(T('hely / pad'), 'seats', c.seats, 1, 3) + '</div>' + fIn(T('Cím'), 'title', c.title, ' maxlength="60"') +
          '<div class="tz-actions"><button type="button" class="btn sm" data-u="rnd">' + T('🎲 Véletlen ültetés') + '</button><button type="button" class="btn sm" data-u="abc">' + T('🔤 ABC-sorrendben') + '</button><button type="button" class="btn sm" data-u="clr">' + T('🧹 Mindenki feláll') + '</button></div>';
      } else if (tab === 'oklevel') {
        h += '<h3>' + T('Oklevél') + '</h3>' + fSel(T('Felirat'), 'preset', c.preset, OK_PRESETS.map(function (x) { return [x[0], x[0] === 'custom' ? T('Saját szöveg…') : x[1] + ' – ' + x[2]]; })) +
          (c.preset === 'custom' ? fIn(T('Saját felirat'), 'custom', c.custom, ' maxlength="40"') : '') + fIn(T('Alatta (miért?)'), 'text', c.text, ' maxlength="80"') +
          '<div class="tz-f"><span>' + T('Rajz') + '</span>' + seg('deco', c.deco, [['medal', '🏅'], ['trophy', '🏆'], ['star', '⭐'], ['note', '🎵'], ['sun', '☀️'], ['flower', '🌸']]) + '</div>' +
          '<div class="tz-row tz-row2">' + fIn(T('Dátum (üresen: vonal)'), 'date', c.date, ' maxlength="30"') + fIn(T('Aláírás alatti szöveg'), 'sign', c.sign, ' maxlength="40"') + '</div>' +
          fChk(T('Kisebb: 2 oklevél / oldal'), 'half', c.half) + fNum(T('Üres oklevelek (ha nincs névlista)'), 'blank', c.blank, 1, 40);
      } else if (tab === 'pirospont') {
        h += '<h3>' + T('Piros pont gyűjtő') + '</h3>' + fIn(T('Cím'), 'title', c.title, ' maxlength="50"') + '<div class="tz-f"><span>' + T('Forma') + '</span>' + seg('mode', c.mode, [['list', T('📋 osztálylista')], ['card', T('🎫 egyéni kártyák')]]) + '</div>' +
          '<div class="tz-f"><span>' + T('Jel') + '</span>' + seg('shape', c.shape, [['circle', T('⚪ kör')], ['star', T('☆ csillag')], ['heart', T('♡ szív')]]) + '</div>' +
          fNum(T('Hány hely diákonként?'), 'n', c.n, 3, 30) + (c.mode !== 'card' ? fNum(T('Üres sorok (ha nincs névlista)'), 'rows', c.rows, 1, 40) : '');
      } else if (tab === 'orarend') {
        var P = cl(c.periods, 3, 8, 6), t = '<div class="tz-ttedit"><table><tr><th></th>' + DAYS.map(function (d) { return '<th>' + T(d[0]) + '</th>'; }).join('') + '</tr>';
        for (var p = 0; p < P; p++) t += '<tr><th><input data-f="times.' + p + '" value="' + esc(c.times[p] || '') + '" aria-label="' + esc(T('{n}. óra időpontja', { n: p + 1 })) + '" class="tz-tti"></th>' + DAYS.map(function (d, di) { return '<td><input data-f="cells.' + di + '-' + p + '" value="' + esc(c.cells[di + '-' + p] || '') + '" aria-label="' + esc(T(d[0]) + ' ' + (p + 1) + '.') + '"></td>'; }).join('') + '</tr>';
        h += '<h3>' + T('Heti órarend') + '</h3>' + fIn(T('Cím'), 'title', c.title, ' maxlength="40"') + fChk(T('Angol napnevek is (Monday …)'), 'en', c.en) + fNum(T('Órák száma naponta'), 'periods', c.periods, 3, 8) +
          '<p class="muted">' + T('Írd be a tantárgyakat – üresen hagyva kitölthető sablon lesz.') + '</p>' + t + '</table></div>';
      } else if (tab === 'szofal') {
        h += '<h3>' + T('Szófal / zászlófüzér') + '</h3><div id="tz-pk"></div><div class="tz-f"><span>' + T('Forma') + '</span>' + seg('style', c.style, [['card', T('🧱 kártya')], ['flag', T('🚩 zászló')]]) + '</div>' +
          (c.style !== 'flag' ? '<div class="tz-f"><span>' + T('Kártya / oldal') + '</span>' + seg('per', c.per, [[1, '1'], [2, '2'], [4, '4']]) + '</div>' : '') +
          fChk(T('Magyar jelentés is'), 'hu', c.hu) + fChk(T('Szürke képek'), 'gray', c.gray);
      }
      h += '<div class="tz-actions"><button type="button" class="btn primary" data-a="print">' + T('🖨️ Nyomtatás') + '</button></div><p class="muted">' + T('A beállítások ezen az eszközön maradnak.') + '</p>';
      return h;
    }
    function paintForm() {
      form.innerHTML = formHtml();
      var nm = form.querySelector('#tz-nm'); if (nm) mountNames(nm, function () { sel = null; refresh(); });
      var pk = form.querySelector('#tz-pk'); if (pk) mountPicker(pk, c.keys, function () { ensure(c.keys, refresh); save(); });
    }
    bind(form, c, function (p, ev) {
      if (p === 'preset' || p === 'style' || p === 'mode' || (p === 'periods' && ev === 'change')) { var y = window.scrollY; paintForm(); window.scrollTo(0, y); }
      refreshL();
    });
    form.addEventListener('click', function (e) {
      var u = e.target.closest('[data-u]');
      if (u) {
        var a = u.getAttribute('data-u'), map = seatMap(), ks = [];
        for (var r2 = 0; r2 < cl(c.rows, 1, 8, 4); r2++) for (var c2 = 0; c2 < cl(c.cols, 1, 6, 3); c2++) for (var s = 0; s < cl(c.seats, 1, 3, 2); s++) ks.push(r2 + '-' + c2 + '-' + s);
        Object.keys(map).forEach(function (k) { delete map[k]; });
        var ns = names();
        if (a === 'rnd') ns = S.shuffle(ns); else if (a === 'abc') ns.sort(function (x, y) { return x.localeCompare(y, 'hu'); });
        if (a !== 'clr') ns.slice(0, ks.length).forEach(function (n, i) { map[ks[i]] = n; });
        if (a !== 'clr' && ns.length > ks.length) flash(T('⚠️ {n} diáknak nem jutott hely – adj hozzá padot.', { n: ns.length - ks.length }));
        sel = null; refresh(); return;
      }
      if (e.target.closest('[data-a="print"]')) doPrint(function () { return buildClass(tab, c); });
    });
    out.addEventListener('click', function (e) {
      if (e.target.closest('[data-print]')) { doPrint(function () { return buildClass(tab, c); }); return; }
      if (tab !== 'ultetes') return;
      var pn = e.target.closest('.tz-pn'), st = e.target.closest('.tz-seat');
      if (pn) { var n = pn.getAttribute('data-name'); sel = sel && sel.n === n && !sel.k ? null : { n: n }; seatPool(); }
      else if (st) seatAct(st.getAttribute('data-seat'));
      else if (e.target.closest('#tz-pool') && sel && sel.k) { delete seatMap()[sel.k]; sel = null; refresh(); }
    });
    out.addEventListener('keydown', function (e) { var st = e.target.closest && e.target.closest('.tz-seat'); if (st && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); seatAct(st.getAttribute('data-seat')); } });
    /* 🖱️ húzás: név a sorból vagy egy ülésről → ülésre / vissza a sorba */
    out.addEventListener('dragstart', function (e) {
      var el = e.target.closest && e.target.closest('[data-name]'); if (!el || tab !== 'ultetes') return;
      sel = { n: el.getAttribute('data-name'), k: el.getAttribute('data-seat') || '' };
      try { e.dataTransfer.setData('text/plain', sel.n); e.dataTransfer.effectAllowed = 'move'; } catch (x) { /* */ }
    });
    out.addEventListener('dragover', function (e) { if (tab === 'ultetes' && e.target.closest && (e.target.closest('.tz-seat') || e.target.closest('#tz-pool'))) e.preventDefault(); });
    out.addEventListener('drop', function (e) {
      if (tab !== 'ultetes' || !sel) return;
      var st = e.target.closest('.tz-seat'); e.preventDefault();
      if (st) { if (sel.k === st.getAttribute('data-seat')) { sel = null; seatPool(); return; } seatAct(st.getAttribute('data-seat')); }
      else if (e.target.closest('#tz-pool')) { if (sel.k) delete seatMap()[sel.k]; sel = null; refresh(); }
    });
    paintForm();
    if (tab === 'szofal') { out.innerHTML = '<p class="muted"><span class="spin"></span> ' + T('Betöltés…') + '</p>'; ensure(c.keys, refresh); } else refresh();
    return true;
  }

  /* ============================================================================================
   * 📋 4. ÉRTÉKELŐLAPOK (szempontsoros, szöveges)
   * ============================================================================================ */
  var LV = [['kivalo', 'KT', 'Kiválóan teljesített'], ['jol', 'JT', 'Jól teljesített'], ['megfelelt', 'MT', 'Megfelelően teljesített'], ['felzarkozas', 'FSZ', 'Felzárkóztatásra szorul']];
  var BUILTIN = [{ id: "enek-1-angol", builtin: true, name: "Ének-zene (angol nyelvi elemekkel) – 1. évfolyam", grade: 1, subject: "Ének-zene", cats: [
    { name: "Éneklés és hallásfejlesztés", d: {
      kivalo: ["A tanult dalokat emlékezetből, bátran, szép és kiabálásmentes énekhangon énekli.", "Dallamvezetése többnyire tiszta (ha egyszer-kétszer el is csúszik, gyorsan visszatalál).", "A zenei ellentéteket (magas–mély, gyors–lassú, halk–hangos) azonnal felismeri, a szó–mi (–lá) hangokat és kézjeleket magabiztosan használja."],
      jol: ["A tanult dalok többségét emlékezetből, szívesen és kiabálásmentes hangon énekli, néha kis segítséggel.", "Dallamvezetése nagyrészt tiszta, kisebb pontatlanságokkal; tanári segítséggel visszatalál a dallamhoz.", "A zenei ellentéteket többnyire felismeri, a szó–mi (–lá) hangokat és kézjeleket kisebb bizonytalansággal használja."],
      megfelelt: ["A tanult dalokat főként társaival együtt vagy segítséggel énekli, hangja időnként bizonytalan vagy kiabálós.", "Dallamvezetése gyakran pontatlan, a dallamot segítséggel követi.", "A zenei ellentéteket segítséggel ismeri fel, a szó–mi hangokat és kézjeleket még bizonytalanul használja."],
      felzarkozas: ["A tanult dalokat még nem tudja emlékezetből, az éneklésbe ritkán kapcsolódik be.", "A dallamot még nem tudja követni, rendszeres egyéni segítséget igényel.", "A zenei ellentétek felismerése és a szó–mi hangok használata még nehézséget okoz számára."] } },
    { name: "Ritmusérzék és zenei mozgás", d: {
      kivalo: ["Az egyenletes lüktetést és a tanult ritmusképleteket (tá, ti-ti, szün) minden helyzetben pontosan tapsolja, játssza.", "Összehangoltan mozog a zenére, éneklés közben sem veszíti el a ritmust."],
      jol: ["Az egyenletes lüktetést és a tanult ritmusképleteket (tá, ti-ti, szün) többnyire pontosan tapsolja, játssza.", "Mozgása többnyire összhangban van a zenével, éneklés közben ritkán veszíti el a ritmust."],
      megfelelt: ["Az egyenletes lüktetést segítséggel tartja, a ritmusképleteket utánzással, kisebb hibákkal tapsolja.", "Zenére mozgása még bizonytalan, éneklés közben gyakran elveszíti a ritmust."],
      felzarkozas: ["Az egyenletes lüktetés tartása és a ritmusképletek tapsolása még segítséggel is nehézséget okoz számára.", "Mozgása és a zene még nincs összhangban, további gyakorlást igényel."] } },
    { name: "Angol nyelvi elemek", d: {
      kivalo: ["Az angol nyelvű játékos utasításokat (pl. Stand up, Touch…) azonnal megérti, gesztusok nélkül is.", "Bátran, szép kiejtéssel utánozza és önállóan is kimondja az angol dalrészleteket, szavakat, mondókákat."],
      jol: ["Az angol nyelvű játékos utasítások többségét megérti, néha gesztusok segítségével.", "Az angol dalrészleteket, szavakat, mondókákat szívesen utánozza, kiejtése többnyire érthető."],
      megfelelt: ["Az angol nyelvű utasításokat főként gesztusok és társai mintája alapján érti meg.", "Az angol dalrészleteket, szavakat utánzással, még bizonytalanul mondja."],
      felzarkozas: ["Az angol nyelvű utasításokat gesztusokkal is még nehezen érti meg.", "Az angol szavak, dalrészletek kimondása még nehézséget okoz számára, sok bátorítást igényel."] } },
    { name: "Órai attitűd, figyelem és együttműködés", d: {
      kivalo: ["Órákon végig lelkes, figyelmes, szabálykövető és példamutatóan aktív.", "Kiemelkedő érdeklődéssel és örömmel vesz részt minden zenei és nyelvi játékban."],
      jol: ["Órákon többnyire figyelmes, aktív, és betartja a szabályokat.", "Szívesen vesz részt a zenei és nyelvi játékokban."],
      megfelelt: ["Figyelme időnként elkalandozik, a szabályok betartásához gyakran emlékeztetésre van szüksége.", "A zenei és nyelvi játékokban változó kedvvel, biztatásra vesz részt."],
      felzarkozas: ["Figyelme gyakran elkalandozik, a szabályokat nehezen tartja be.", "A közös játékokba csak ritkán, sok biztatással kapcsolódik be."] } }
  ] }];
  /* a beépített minta szövege a megrendelő által adott sablon szerint; a „megfelelt” kulcs a Megfelelően teljesített szint */
  function rubs() { return BUILTIN.concat(db().rubs); }
  function rubById(id) { return byId(rubs(), id) || BUILTIN[0]; }
  var EV_DEF = { tpl: BUILTIN[0].id, type: 'blank', period: T('Félévi értékelés'), fill: true, rows: 25, cls: '' };
  function rateKey(tpl) { var l = curList(); return tpl.id + '|' + (l ? l.id : '_'); }
  function ratings(tpl) { var o = db().rate[rateKey(tpl)]; return o && typeof o === 'object' ? o : {}; }
  function buildEval(c) {
    var tpl = rubById(c.tpl), ns = names(), l = curList(), res = { pages: [], land: false, note: '' }, rt = ratings(tpl);
    var cls = c.cls || (l ? l.name : '');
    var metaRow = function (n) { return '<div class="tz-evmeta"><span>' + T('Tanuló neve:') + ' ' + (n ? '<b>' + esc(n) + '</b>' : '<i class="tz-ln tz-ln-w"></i>') + '</span><span>' + T('Osztály:') + ' ' + (cls ? '<b>' + esc(cls) + '</b>' : '<i class="tz-ln tz-ln-s"></i>') + '</span><span>' + esc(c.period || '') + '</span></div>'; };
    var title = '<h1 class="tz-evh"><span class="tz-h1d">' + DECO.note() + '</span>' + esc(tpl.name) + '</h1>';
    var sents = function (a) { return (a || []).map(function (s) { return esc(s); }).join(' '); };
    if (!tpl.cats.length) { res.note = T('A sablonban még nincs értékelési szempont.'); return res; }
    if (c.type === 'blank') {
      (ns.length ? ns : ['']).forEach(function (n) {
        var r = rt[n] || {};
        res.pages.push(pg(title + metaRow(n) + tpl.cats.map(function (cat, ci) {
          return '<table class="tz-evt"><tr><th colspan="4">' + (ci + 1) + '. ' + esc(cat.name) + '</th></tr><tr>' + LV.map(function (lv) {
            var on = c.fill && n && r[ci] === lv[0];
            return '<td><div class="tz-evl"><span class="tz-box' + (on ? ' on' : '') + '">' + (on ? '✔' : '') + '</span><b>' + lv[1] + '</b> ' + T(lv[2]) + '</div><p>' + sents((cat.d || {})[lv[0]]) + '</p></td>';
          }).join('') + '</tr></table>';
        }).join('') + '<div class="tz-evsign"><span>' + T('Dátum:') + ' <i class="tz-ln tz-ln-m"></i></span><span class="tz-sign"><i></i>' + T('Pedagógus aláírása') + '</span></div>', { cls: 'tz-evp' }));
      });
    } else if (c.type === 'summary') {
      res.land = true;
      var rows = ns.length ? ns : new Array(cl(c.rows, 1, 40, 25)).fill('');
      chunk(rows, 18).forEach(function (grp, gi) {
        res.pages.push(pg('<h1 class="tz-evh">' + T('Osztály-összesítő') + ' – ' + esc(tpl.name) + '</h1><div class="tz-evmeta"><span>' + T('Osztály:') + ' ' + (cls ? '<b>' + esc(cls) + '</b>' : '<i class="tz-ln tz-ln-s"></i>') + '</span><span>' + esc(c.period || '') + '</span></div>' +
          '<table class="tz-evsum"><thead><tr><th>#</th><th>' + T('Név') + '</th>' + tpl.cats.map(function (cat) { return '<th>' + esc(cat.name) + '</th>'; }).join('') + '</tr></thead><tbody>' + grp.map(function (n, i) {
            var r = rt[n] || {};
            return '<tr><td>' + (gi * 18 + i + 1) + '.</td><td class="tz-evn">' + esc(n) + '</td>' + tpl.cats.map(function (cat, ci) {
              return '<td><div class="tz-evbx">' + LV.map(function (lv) { var on = c.fill && n && r[ci] === lv[0]; return '<span class="' + (on ? 'on' : '') + '">' + lv[1] + '</span>'; }).join('') + '</div></td>';
            }).join('') + '</tr>';
          }).join('') + '</tbody></table><p class="tz-evleg">' + LV.map(function (lv) { return '<span><b>' + lv[1] + '</b> = ' + T(lv[2]) + '</span>'; }).join('') + '</p>', { land: 1 }));
      });
    } else {
      if (!ns.length) res.note = T('A szülői tájékoztatóhoz névlista kell, és diákonként a szintek kiválasztása (lent).');
      (ns.length ? ns : ['']).forEach(function (n) {
        var r = rt[n] || {};
        res.pages.push(pg('<h1 class="tz-evh"><span class="tz-h1d">' + DECO.star() + '</span>' + T('Tájékoztató a tanuló fejlődéséről') + '</h1><p class="tz-evsub">' + esc(tpl.name) + '</p>' + metaRow(n) +
          tpl.cats.map(function (cat, ci) {
            var lv = LV.filter(function (x) { return x[0] === r[ci]; })[0];
            return '<div class="tz-evpar"><h3>' + esc(cat.name) + (lv ? ' – <span class="tz-evlv">' + T(lv[2]) + '</span>' : '') + '</h3>' + (lv ? '<p>' + sents((cat.d || {})[lv[0]]) + '</p>' : '<p class="tz-evnone">' + LV.map(function (x) { return '<span class="tz-box"></span> ' + T(x[2]); }).join(' &nbsp; ') + '</p><i class="tz-ln tz-ln-x"></i><i class="tz-ln tz-ln-x"></i>') + '</div>';
          }).join('') +
          '<div class="tz-evpar"><h3>' + T('Megjegyzés') + '</h3><i class="tz-ln tz-ln-x"></i><i class="tz-ln tz-ln-x"></i></div>' +
          '<div class="tz-evsign"><span>' + T('Dátum:') + ' <i class="tz-ln tz-ln-m"></i></span><span class="tz-sign"><i></i>' + T('Pedagógus aláírása') + '</span><span class="tz-sign"><i></i>' + T('Szülő / gondviselő aláírása') + '</span></div>', { cls: 'tz-evp' }));
      });
    }
    return res;
  }
  function evalPage(main) {
    var at = location.hash, c = cfg('ertekeles', EV_DEF), edit = null;
    main.innerHTML = crumbs([[T('📋 Értékelőlapok')]]) +
      '<section class="learn-hero tz-hero tz-hero4"><h1>' + T('📋 Értékelőlapok') + '</h1><p class="lead">' + T('Szempontsoros szöveges értékelés négy szinttel (Kiválóan teljesített · Jól teljesített · Megfelelően teljesített · Felzárkóztatásra szorul): üres értékelőlap, osztály-összesítő és szülői tájékoztató – A4-re.') + '</p></section>' +
      '<div class="tz-ed"><div class="tz-ctl card"><div id="tz-evform"></div></div><div class="tz-out" id="tz-out"></div></div>';
    var form = main.querySelector('#tz-evform'), out = main.querySelector('#tz-out');
    var save = later(function () { setCfg('ertekeles', c); }, 250);
    function refresh() { if (!alive(main, at)) return; preview(out, function () { return buildEval(c); }); save(); }
    var refreshL = later(refresh, 160);
    function rateHtml() {
      var tpl = rubById(c.tpl), ns = names(), rt = ratings(tpl);
      if (!ns.length) return '<p class="muted">' + T('A szintek kiválasztásához előbb adj meg egy névlistát.') + '</p>';
      return '<div class="tz-rate"><table><tr><th>' + T('Név') + '</th>' + tpl.cats.map(function (cat, ci) { return '<th title="' + esc(cat.name) + '">' + (ci + 1) + '. ' + esc(cat.name.length > 18 ? cat.name.slice(0, 16) + '…' : cat.name) + '</th>'; }).join('') + '</tr>' +
        ns.map(function (n) {
          var r = rt[n] || {};
          return '<tr><th>' + esc(n) + '</th>' + tpl.cats.map(function (cat, ci) {
            return '<td><select data-rt="' + esc(n) + '" data-ci="' + ci + '" aria-label="' + esc(n + ' – ' + cat.name) + '"><option value="">–</option>' + LV.map(function (lv) { return '<option value="' + lv[0] + '"' + (r[ci] === lv[0] ? ' selected' : '') + ' title="' + esc(T(lv[2])) + '">' + lv[1] + '</option>'; }).join('') + '</select></td>';
          }).join('') + '</tr>';
        }).join('') + '</table></div><p class="muted">' + LV.map(function (lv) { return lv[1] + ' = ' + T(lv[2]); }).join(' · ') + '</p>';
    }
    function editorHtml() {
      if (!edit) return '';
      return '<div class="tz-rubed card"><h3>' + T('✏️ Sablon szerkesztése') + '</h3>' + '<label class="tz-f"><span>' + T('A sablon neve') + '</span><input data-re="name" value="' + esc(edit.name) + '" maxlength="90"></label>' +
        edit.cats.map(function (cat, ci) {
          return '<div class="tz-rubcat"><div class="tz-row"><label class="tz-f tz-grow"><span>' + T('{n}. szempont', { n: ci + 1 }) + '</span><input data-re="cat" data-ci="' + ci + '" value="' + esc(cat.name) + '" maxlength="80"></label>' +
            '<span class="tz-stepb"><button type="button" class="btn sm" data-rc="up" data-ci="' + ci + '"' + (ci ? '' : ' disabled') + ' aria-label="' + esc(T('Feljebb')) + '">↑</button><button type="button" class="btn sm" data-rc="del" data-ci="' + ci + '" aria-label="' + esc(T('Törlés')) + '">✕</button></span></div>' +
            LV.map(function (lv) { return '<label class="tz-f"><span><b>' + lv[1] + '</b> ' + T(lv[2]) + ' ' + T('(mondatonként új sor)') + '</span><textarea rows="2" data-re="d" data-ci="' + ci + '" data-lv="' + lv[0] + '">' + esc(((cat.d || {})[lv[0]] || []).join('\n')) + '</textarea></label>'; }).join('') + '</div>';
        }).join('') + '<p class="tz-row"><button type="button" class="btn sm" data-rc="add">' + T('➕ Új szempont') + '</button></p>' +
        '<div class="tz-actions"><button type="button" class="btn primary" data-rc="save">' + T('💾 Sablon mentése') + '</button><button type="button" class="btn" data-rc="cancel">' + T('Mégse') + '</button></div></div>';
    }
    function paintForm() {
      var tpl = rubById(c.tpl);
      form.innerHTML = '<h2>' + T('1. Sablon') + '</h2>' + fSel(T('Értékelési sablon'), 'tpl', c.tpl, rubs().map(function (r) { return [r.id, (r.builtin ? '⭐ ' : '') + r.name]; })) +
        '<div class="tz-row"><button type="button" class="btn sm" data-r="copy">' + T('⧉ Másolat szerkesztéshez') + '</button><button type="button" class="btn sm" data-r="new">' + T('➕ Új üres sablon') + '</button>' +
        (tpl.builtin ? '' : '<button type="button" class="btn sm" data-r="edit">' + T('✏️ Szerkesztés') + '</button><button type="button" class="btn sm" data-r="del">' + T('🗑️ Törlés') + '</button>') + '</div>' +
        (tpl.builtin ? '<p class="muted">' + T('A beépített minta nem írható át – készíts róla másolatot, és azt szerkeszd.') + '</p>' : '') + '<div id="tz-rubed">' + editorHtml() + '</div>' +
        '<h2>' + T('2. Diákok') + '</h2><div id="tz-nm"></div>' + fIn(T('Osztály a lapon (üresen: a névlista neve)'), 'cls', c.cls, ' maxlength="20"') + fIn(T('Időszak'), 'period', c.period, ' maxlength="60" placeholder="' + esc(T('pl. Félévi értékelés, 2026/2027')) + '"') +
        '<h2>' + T('3. Lap') + '</h2><div class="tz-f">' + seg('type', c.type, [['blank', T('📄 Értékelőlap diákonként')], ['summary', T('📊 Osztály-összesítő')], ['parent', T('✉️ Szülői tájékoztató')]]) + '</div>' +
        (c.type !== 'parent' ? fChk(T('A kiválasztott szintek bejelölve'), 'fill', c.fill) : '') + (c.type === 'summary' ? fNum(T('Üres sorok (ha nincs névlista)'), 'rows', c.rows, 1, 40) : '') +
        '<h2>' + T('4. Szintek diákonként') + '</h2><div id="tz-rate">' + rateHtml() + '</div>' +
        '<div class="tz-actions"><button type="button" class="btn primary" data-a="print">' + T('🖨️ Nyomtatás') + '</button></div>';
      mountNames(form.querySelector('#tz-nm'), function () { form.querySelector('#tz-rate').innerHTML = rateHtml(); refresh(); });
    }
    bind(form, c, function (p) { if (p === 'tpl' || p === 'type') { edit = null; var y = window.scrollY; paintForm(); window.scrollTo(0, y); } refreshL(); });
    form.addEventListener('change', function (e) {
      var s = e.target; if (!s.hasAttribute('data-rt')) return;
      var tpl = rubById(c.tpl), o = db(), k = rateKey(tpl), n = s.getAttribute('data-rt');
      if (!o.rate[k]) o.rate[k] = {}; if (!o.rate[k][n]) o.rate[k][n] = {};
      if (s.value) o.rate[k][n][s.getAttribute('data-ci')] = s.value; else delete o.rate[k][n][s.getAttribute('data-ci')];
      put(o); refreshL();
    });
    form.addEventListener('input', function (e) {
      var t = e.target, a = t.getAttribute('data-re'); if (!a || !edit) return;
      var ci = +t.getAttribute('data-ci');
      if (a === 'name') edit.name = t.value;
      else if (a === 'cat') edit.cats[ci].name = t.value;
      else if (a === 'd') edit.cats[ci].d[t.getAttribute('data-lv')] = t.value.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    });
    form.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r],[data-rc],[data-a]'); if (!b) return;
      var tpl = rubById(c.tpl), r = b.getAttribute('data-r'), rc = b.getAttribute('data-rc');
      var emptyD = function () { return { kivalo: [], jol: [], megfelelt: [], felzarkozas: [] }; };
      if (b.getAttribute('data-a') === 'print') { doPrint(function () { return buildEval(c); }); return; }
      if (r === 'copy') { edit = clone(tpl); edit.id = nid(); delete edit.builtin; edit.name = tpl.name + ' ' + T('(saját)'); }
      else if (r === 'new') edit = { id: nid(), name: T('Új értékelési sablon'), cats: [{ name: T('Első szempont'), d: emptyD() }] };
      else if (r === 'edit' && !tpl.builtin) edit = clone(tpl);
      else if (r === 'del' && !tpl.builtin) { ask(T('Biztosan törlöd ezt a sablont: „{n}”?', { n: tpl.name }), T('Törlés'), function () { drop('rubs', tpl.id); c.tpl = BUILTIN[0].id; save(); paintForm(); refresh(); }); return; }
      else if (rc === 'add' && edit) edit.cats.push({ name: '', d: emptyD() });
      else if (rc === 'del' && edit) edit.cats.splice(+b.getAttribute('data-ci'), 1);
      else if (rc === 'up' && edit) { var i = +b.getAttribute('data-ci'); edit.cats.splice(i - 1, 0, edit.cats.splice(i, 1)[0]); }
      else if (rc === 'cancel') edit = null;
      else if (rc === 'save' && edit) {
        edit.name = (edit.name || '').trim() || T('Saját sablon'); edit.cats = edit.cats.filter(function (x) { return (x.name || '').trim(); });
        upsert('rubs', edit); c.tpl = edit.id; edit = null; save(); flash(T('💾 A sablon elmentve.')); paintForm(); refresh(); return;
      } else return;
      form.querySelector('#tz-rubed').innerHTML = editorHtml();
      if (r === 'copy' || r === 'new' || r === 'edit') { var f = form.querySelector('#tz-rubed input'); if (f) f.focus(); }
    });
    out.addEventListener('click', function (e) { if (e.target.closest('[data-print]')) doPrint(function () { return buildEval(c); }); });
    paintForm(); refresh();
    return true;
  }

  /* ============================================================================================
   * 🧩 áttekintő oldal + fájlba mentés / betöltés
   * ============================================================================================ */
  function hub(main) {
    var o = db();
    var tile = function (href, ico, t, txt, n) { return '<a class="card tz-tile" href="' + href + '"><span class="tz-ti">' + ico + '</span><b>' + t + '</b><small>' + txt + '</small>' + (n != null ? '<em>' + n + '</em>' : '') + '</a>'; };
    main.innerHTML = crumbs() +
      '<section class="learn-hero tz-hero"><h1>' + T('🧩 Tanári tervező') + '</h1><p class="lead">' + T('Feladatlapok a képes szókártyákból, óratervek, osztályterem-nyomtatványok és értékelőlapok – minden A4-re nyomtatható, fekete-fehér nyomtatón is szépen.') + '</p></section>' +
      '<div class="tz-tiles">' +
      tile('#/tervezo/feladatlap', '📝', T('Feladatlap-készítő'), T('Összekötés, írás, hiányzó betű, betűrejtvény, keresztrejtvény, színező, bingó, memória – megoldókulccsal'), o.ws.length ? T('{n} mentett', { n: o.ws.length }) : null) +
      tile('#/tervezo/oraterv', '🗓️', T('Óraterv'), T('Lépések percre: bemelegítés, új szavak, gyakorlás, játék, ének, értékelés – egy oldalon'), o.plans.length ? T('{n} mentett', { n: o.plans.length }) : null) +
      tile('#/tervezo/osztalyterem', '🏫', T('Osztályterem-nyomtatványok'), T('Névkártyák, ültetési rend, oklevél, piros pont gyűjtő, heti órarend, szófal'), null) +
      tile('#/tervezo/ertekeles', '📋', T('Értékelőlapok'), T('Szempontsoros szöveges értékelés: diákonként, osztály-összesítő, szülői tájékoztató'), o.rubs.length ? T('{n} saját sablon', { n: o.rubs.length }) : null) +
      '</div>' +
      (o.ws.length || o.plans.length ? '<div class="section-title"><h2>' + T('🕘 Legutóbbiak') + '</h2></div><ul class="tz-list">' +
        o.ws.map(function (w) { return { t: w.t || 0, h: '#/tervezo/feladatlap/' + w.id, a: wsType(w.type)[1] + ' ' + (w.title || ''), s: T(wsType(w.type)[2]) }; })
          .concat(o.plans.map(function (p) { return { t: p.t || 0, h: '#/tervezo/oraterv/' + p.id, a: '🗓️ ' + (p.title || ''), s: T('Óraterv') + (p.cls ? ' · ' + p.cls : '') }; }))
          .sort(function (a, b) { return b.t - a.t; }).slice(0, 6).map(function (x) { return '<li class="card"><a class="tz-lt-a" href="' + esc(x.h) + '"><b>' + esc(x.a) + '</b><small>' + esc(x.s) + '</small></a></li>'; }).join('') + '</ul>' : '') +
      '<section class="card pad tz-file"><h2>' + T('💾 Mentés és átvitel') + '</h2><p class="muted">' + T('A terveid, névlistáid és sablonjaid ezen az eszközön, a böngészőben tárolódnak. Másik gépre (vagy biztonsági másolatnak) mentsd fájlba, és ott töltsd be.') + '</p>' +
      '<p class="tz-row"><button type="button" class="btn" id="tz-exp">' + T('💾 Mentés fájlba') + '</button><label class="btn" for="tz-imp">' + T('📂 Betöltés fájlból') + '</label><input type="file" id="tz-imp" accept=".json,application/json" hidden></p></section>';
    main.querySelector('#tz-exp').addEventListener('click', function () {
      var d = db(), out = { app: 'mitudi-tervezo', v: 1, saved: new Date().toISOString(), ws: d.ws, plans: d.plans, rubs: d.rubs, lists: d.lists, cls: d.cls, rate: d.rate };
      var b = new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }), u = URL.createObjectURL(b), a = document.createElement('a');
      a.href = u; a.download = 'mitudi-tervezo-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 800);
      flash(T('💾 A fájl letöltődik.'));
    });
    main.querySelector('#tz-imp').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        var j; try { j = JSON.parse(String(fr.result || '')); } catch (x) { j = null; }
        if (!j || j.app !== 'mitudi-tervezo') { flash(T('⚠️ Ez nem a Tanári tervező mentése.')); return; }
        var d = db(), n = 0;
        ['ws', 'plans', 'rubs', 'lists'].forEach(function (k) {
          (Array.isArray(j[k]) ? j[k] : []).forEach(function (x) {
            if (!x || typeof x !== 'object' || !x.id) return;
            var i; for (i = 0; i < d[k].length; i++) if (d[k][i].id === x.id) break;
            if (i < d[k].length) d[k][i] = x; else d[k].push(x); n++;
          });
        });
        if (j.cls && typeof j.cls === 'object') Object.keys(j.cls).forEach(function (k) { d.cls[k] = j.cls[k]; });
        if (j.rate && typeof j.rate === 'object') Object.keys(j.rate).forEach(function (k) { d.rate[k] = j.rate[k]; });
        put(d); flash(T('📂 Betöltve: {n} elem.', { n: n })); hub(main);
      };
      fr.readAsText(f);
    });
    return true;
  }
  function classHub(main) {
    main.innerHTML = crumbs([[T('🏫 Osztályterem-nyomtatványok')]]) +
      '<section class="learn-hero tz-hero tz-hero3"><h1>' + T('🏫 Osztályterem-nyomtatványok') + '</h1><p class="lead">' + T('Kedves, gyerekbarát nyomtatványok a névlistádból: írd vagy illeszd be a neveket egyszer, és mindegyik lapnál használhatod.') + '</p></section>' +
      '<div class="tz-tiles">' + CL_TABS.map(function (t) {
        var d = { nevkartya: 'Asztali, félbehajtható névtábla minden diáknak', ultetes: 'Padok rácsban, nevek kattintással vagy húzással', oklevel: '„Ügyes voltál!” – magyarul és angolul, saját szöveggel', pirospont: 'Diákonként körök, csillagok vagy szívek – listában vagy kártyán', orarend: 'Hétfőtől péntekig, angol napnevekkel is', szofal: 'Nagy képes szókártyák a falra, vagy zászlófüzér' }[t[0]];
        return '<a class="card tz-tile" href="#/tervezo/osztalyterem/' + t[0] + '"><span class="tz-ti">' + t[1] + '</span><b>' + T(t[2]) + '</b><small>' + T(d) + '</small></a>';
      }).join('') + '</div>';
    return true;
  }

  /* 🧭 felső ikonsáv (js/app.js S.setSectionNav): a tervező részei */
  function tzNav(a) {
    if (!S.setSectionNav) return;
    S.setSectionNav({ scope: 'tervezo', ctx: 'tz', label: T('Tanári tervező menü'), active: a || 'attekintes', items: [
      { icon: '🍎', label: T('Tanároknak'), href: '#/tanaroknak', key: 'vissza', back: true, title: T('Vissza: Tanároknak') },
      { icon: '🧩', label: T('Áttekintés'), href: '#/tervezo', key: 'attekintes' },
      { icon: '📝', label: T('Feladatlap'), href: '#/tervezo/feladatlap', key: 'feladatlap' },
      { icon: '🗓️', label: T('Óraterv'), href: '#/tervezo/oraterv', key: 'oraterv' },
      { icon: '🏫', label: T('Osztályterem'), href: '#/tervezo/osztalyterem', key: 'osztalyterem' },
      { icon: '📋', label: T('Értékelőlapok'), href: '#/tervezo/ertekeles', key: 'ertekeles' },
      { icon: '🖼️', label: T('Szókártyák'), href: '#/szokartyak', key: 'szokartyak' }] });
  }
  S.addRoute('tervezo', { title: T('Tanári tervező'), nav: '', page: function (root, rest) {
    var main = fresh(root), at = location.hash;
    var a = rest && rest[0], b = rest && rest[1];
    tzNav(a);
    var needIdx = (a === 'feladatlap' && b) || (a === 'oraterv' && b) || (a === 'osztalyterem' && b === 'szofal');
    if (needIdx && !S.szkIndex) {
      main.innerHTML = crumbs() + '<div class="lazy-wait" role="status"><span class="spin"></span> ' + T('Betöltés…') + '</div>';
      if (S.need) S.need(function () { if (alive(main, at)) window.dispatchEvent(new HashChangeEvent('hashchange')); });
      return true;
    }
    if (!a) return hub(main);
    if (a === 'feladatlap') return b ? wsEditor(main, b) : wsList(main);
    if (a === 'oraterv') return b ? planEditor(main, b) : planList(main);
    if (a === 'osztalyterem') return b ? classPage(main, b) : classHub(main);
    if (a === 'ertekeles') return evalPage(main);
    return false;
  } });
})();
