/* MiTudi – 🎚️ Kérdések forrása szint szerint (párbajszoba, Dühöngő, ⚔️ Párbaj, Tanulószoba).
 *
 * Szintek – a besorolás a tantárgy saját metaadatából jön, nem kézi listából:
 *   isk    📚 Iskolai vegyes     – alt + koz együtt (a ⚔️ Párbaj és a 🌐 Párbajszoba alapértelmezése, lásd defaultSpec)
 *   alt    🎒 Általános iskola  – S.subjects, ahol stage = 'altalanos' (data/tantargyak/*: mat-alap, magyar, termeszet, …)
 *   koz    🏫 Középiskola       – stage = 'kozep' (matematika, fizika, történelem, földrajz, MI, csillagászat, …)
 *   uni    🎓 Egyetem           – S.courses (data/egyetem/*, a tesztközpontban kind: 'Egyetem'), kurzusonként / témánként
 *   szakma 🛠️ Szakmák           – stage = 'szakma'
 *   elet   🧭 Felnőtt élet és sport – stage = 'elet' vagy 'sport'
 * A „🔍 Mi miből áll?” (felfedezo) csoport egyik szintbe sem kerül, csak a pontos választással érhető el.
 * (A leckék „level” mezője 1–3 a tantárgyon BELÜLI nehézség, nem évfolyam, ezért szintbesorolásra nem használjuk.)
 *
 * A választás egy rövid szöveg („spec”), vesszővel elválasztott elemekkel:
 *   ''            – minden kérdés (🎲 Vegyes)
 *   'L:alt'       – egy szint összes tantárgya vegyesen (L:alt, L:koz, L:uni, L:szakma, L:elet; L:x = pontos választás)
 *   'g:ID'        – egy tantárgy / kurzus minden témája
 *   't:ID/TEMA'   – egy téma
 *   's:ID/TEMA/RESZ' – egy téma egy résztémája (a Családi kvíz kérdéseinek „st” mezője, a téma „subs” listája szerint);
 *                    ha egy témából csak s: elem van, csak a kijelölt résztémák kérdései jönnek
 * Ha van g:/t: elem, a kérdések ezek uniójából jönnek (az L: elem csak a felület állapota); különben az L: szintből.
 * A régi kulcsok ('', 'g:…', 't:…') változatlanul érvényesek.
 *
 * S.szintek = { LEVELS, levelOf(g), inLevel(g, l), defaultSpec() → új játék alap-spec, parse(spec), pool(spec) → [{q, g, t}], label(spec), short(spec),
 *               picker(spec, opts) → HTML, bind(root, onChange), read(root) → spec, levelOptions(cur) → <option>-ök } */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var LEVELS = [
    { id: 'isk', ico: '📚', t: S.t('Iskolai vegyes (általános + középiskola)') },
    { id: 'alt', ico: '🎒', t: S.t('Általános iskola (1–8. osztály)') },
    { id: 'koz', ico: '🏫', t: S.t('Középiskola (9–12. osztály)') },
    { id: 'uni', ico: '🎓', t: S.t('Egyetem') },
    { id: 'szakma', ico: '🛠️', t: S.t('Szakmák') },
    { id: 'elet', ico: '🧭', t: S.t('Felnőtt élet és sport') },
    { id: 'csal', ico: '👨‍👩‍👧', t: S.t('Családi kvíz (érdekességek)') }
  ];
  /* nehézség (csak a „lv” mezővel bíró – Családi kvíz – kérdésekre hat): 'N:1' könnyű (egy válasz egyértelmű) ·
   * 'N:2' közepes (a 4-ből 2 hihető) · 'N:3' nehéz (mind a 4 hihető) · 'N:L' vegyes – minden szint, a meccsen könnyűtől
   * egyre nehezebb; nincs N: = mind (keverve). ('N:12' / 'N:23' régebbi beállításokból is érvényes.) */
  var DIFFS = [
    { id: '1', ico: '🟢', t: S.t('Könnyű'), d: S.t('egy válasz egyértelmű'), lv: [1] },
    { id: '2', ico: '🟡', t: S.t('Közepes'), d: S.t('a 4 válaszból általában 2 hihető'), lv: [2] },
    { id: '3', ico: '🔴', t: S.t('Nehéz'), d: S.t('mind a 4 válasz hihető – gondolkodni kell'), lv: [3] },
    { id: 'L', ico: '📈', t: S.t('Vegyes'), d: S.t('könnyűtől egyre nehezebb'), lv: [1, 2, 3] }
  ];
  var DX = { '12': [1, 2], '23': [2, 3] };
  function aud(n) { return DIFFS.filter(function (x) { return x.id === String(n); })[0] || (DX[n] ? { id: String(n), ico: '', t: '', d: '', lv: DX[n] } : null); }
  /* A nehézség-szűrő csak a „lv” mezővel bíró (Családi kvíz) kérdésekre / állításokra hat: a szint nélküli kérdés minden
   * N-en átmegy. Vegyes forrásnál (pl. g:csaladi,g:fizika,N:3) így a nem családi rész nincs nehézség szerint szűrve – a
   * felület a nehézség-választót is csak Családi forrásnál mutatja (hasCsal), a címke pedig ilyenkor csak a családi részre
   * értendő; a 📈 létra (N:L – js/szobak.js ladder, js/duhongo.js make) a szint nélküli kérdést közepesnek (2) veszi. */
  function lvOk(n, lv) { var a = aud(n); return !a || !lv || a.lv.indexOf(+lv) >= 0; }
  var STAGE = { altalanos: 'alt', kozep: 'koz', szakma: 'szakma', elet: 'elet', sport: 'elet' };
  var stageOf = null;
  function stages() {
    if (stageOf) return stageOf;
    var o = {};
    (S.subjects || []).forEach(function (s) { o[s.id] = STAGE[s.stage || 'kozep'] || ''; });
    (S.courses || []).forEach(function (c) { o[c.id] = 'uni'; });
    o.csaladi = 'csal';
    if ((S.subjects || []).length) stageOf = o; /* a lusta betöltés végéig ne rögzítsük */
    return o;
  }
  function levelOf(g) { var id = typeof g === 'string' ? g : g && g.id; return stages()[id] || (g && g.kind === 'Egyetem' ? 'uni' : ''); }
  function lv(id) { return LEVELS.filter(function (l) { return l.id === id; })[0] || null; }
  function groups() { return S.testGroups ? S.testGroups() : []; }

  function parse(spec) {
    var o = { lv: '', g: {}, t: {}, s: {}, any: false, n: 0 };
    String(spec || '').split(',').forEach(function (k) {
      k = k.trim(); if (!k) return;
      if (k.indexOf('L:') === 0) o.lv = k.slice(2);
      else if (/^N:(1|2|3|12|23|L)$/.test(k)) o.n = k.slice(2);
      else if (k.indexOf('g:') === 0) { o.g[k.slice(2)] = 1; o.any = true; }
      else if (k.indexOf('t:') === 0) { o.t[k.slice(2)] = 1; o.any = true; }
      else if (k.indexOf('s:') === 0) { var m = /^(.+)\/([^/]+)$/.exec(k.slice(2)); if (m) { (o.s[m[1]] = o.s[m[1]] || {})[m[2]] = 1; o.any = true; } }
    });
    if (!o.lv && o.any) o.lv = 'x';
    return o;
  }
  /* 'isk' = iskolai vegyes: az általános és a középiskolai tantárgyak együtt (szakma, egyetem, felnőtt élet nélkül) */
  function inLevel(g, l) { if (!l || l === 'x') return true; var x = levelOf(g); return l === 'isk' ? x === 'alt' || x === 'koz' : x === l; }
  /* Alapértelmezett kérdésforrás egy ÚJ játékhoz (⚔️ Párbaj, 🌐 Párbajszoba): iskolai vegyes, vagy ha a kezdőlapi
   * „Hányadikos vagy?” választó ('kezdo.szint') már beállított egy szintet, az annak megfelelő szint.
   * Szakmai és egyetemi kérdés csak kifejezett választásra (vagy ilyen kezdőlapi választásra) kerül be. */
  var KEZDO = { alt: 'L:alt', kozep: 'L:koz', szakma: 'L:szakma', egyetem: 'L:uni' };
  function kezdoSzint() {
    var v = '';
    try { v = S.store.get('kezdo.szint', ''); } catch (e) { v = ''; }
    if (!v) { try { v = window.localStorage.getItem('tudasmuhely.kezdo.szint') || window.localStorage.getItem('kezdo.szint') || ''; } catch (e2) { v = ''; } }
    if (v && typeof v === 'object') v = v.id || v.szint || v.v || '';
    return String(v || '').replace(/^"|"$/g, '');
  }
  function defaultSpec() { return KEZDO[kezdoSzint()] || 'L:isk'; }
  function pool(spec) {
    var p = parse(spec), out = [], G = groups();
    G.forEach(function (g) {
      if (p.any) { if (!p.g[g.id] && !g.topics.some(function (t) { return p.t[g.id + '/' + t.id] || p.s[g.id + '/' + t.id]; })) return; }
      else if (!inLevel(g, p.lv)) return;
      g.topics.forEach(function (t) {
        var key = g.id + '/' + t.id, sub = p.any && !p.g[g.id] && !p.t[key] ? p.s[key] : null;
        if (p.any && !p.g[g.id] && !p.t[key] && !sub) return;
        t.questions.forEach(function (q) { if (lvOk(p.n, q.lv) && (!sub || sub[q.st])) out.push({ q: q, g: g, t: t }); });
      });
    });
    return out;
  }
  /* a Családi kvíz egy résztémájának neve (S.csaladi[].subs) */
  function subTitle(th, id) { var T = (S.csaladi || []).filter(function (x) { return x.id === th; })[0], u = T && (T.subs || []).filter(function (x) { return x.id === id; })[0]; return u ? (u.icon ? u.icon + ' ' : '') + u.title : id; }
  function gLabel(g) { return (g.icon ? g.icon + ' ' : '') + g.title; }
  /* rövid, emberi leírás: „🎒 Általános iskola (1–8. osztály) – vegyesen” · „📜 Történelem – Az ókor, A középkor” */
  function diffLabel(n) { var d = aud(n); return d && d.t ? d.ico + ' ' + d.t + (d.id === 'L' ? ' (' + S.t('könnyűtől a nehézig') + ')' : '') : ''; }
  function label(spec) { var p = parse(spec), b = label0(spec); return p.n ? b + ' · ' + diffLabel(p.n) : b; }
  function label0(spec) {
    var p = parse(spec), G = groups(), L0 = lv(p.lv);
    if (!p.any) return L0 ? L0.ico + ' ' + L0.t + ' – ' + S.t('vegyesen') : S.t('🎲 Vegyes – az egész tananyagból');
    var parts = [];
    G.forEach(function (g) {
      if (p.g[g.id]) { parts.push(gLabel(g)); return; }
      var ts = g.topics.filter(function (t) { return p.t[g.id + '/' + t.id] || p.s[g.id + '/' + t.id]; });
      if (ts.length) parts.push(gLabel(g) + ' – ' + ts.map(function (t) { var sb = !p.t[g.id + '/' + t.id] && p.s[g.id + '/' + t.id]; return sb ? t.title + ' (' + Object.keys(sb).map(function (x) { return subTitle(t.id, x); }).join(', ') + ')' : t.title; }).join(', '));
    });
    if (!parts.length) return S.t('🎲 Vegyes – az egész tananyagból');
    return parts.length > 3 ? parts.slice(0, 3).join(' · ') + ' ' + S.t('és még {n}', { n: parts.length - 3 }) : parts.join(' · ');
  }

  /* ---------- választó (picker) ---------- */
  var CHIPS = [{ id: '', ico: '🎲', t: S.t('Mindenből') }].concat(LEVELS, [{ id: 'x', ico: '🎯', t: S.t('Pontos választás') }]);
  function picker(spec, opts) {
    opts = opts || {};
    var p = parse(spec), cur = p.lv;
    return '<div class="szt-pick" data-lv="' + esc(cur) + '" data-n="' + (p.n || '2') + '"><div class="szt-lv" role="radiogroup" aria-label="' + S.esc(S.t('Szint')) + '">' + CHIPS.map(function (c) {
      return '<button type="button" class="szt-chip' + (c.id === cur ? ' on' : '') + '" role="radio" aria-checked="' + (c.id === cur) + '" data-lv="' + c.id + '">' + c.ico + ' ' + esc(c.t) + '</button>';
    }).join('') + '</div>' + diffChips(p.n || '2') + '<p class="szt-sum muted" aria-live="polite"></p>' +
      '<details class="szt-more"' + (cur === 'x' || cur === 'uni' || p.any ? ' open' : '') + '><summary></summary>' +
      '<input type="search" class="szt-q" placeholder="' + S.esc(S.t('🔎 Keresd a tantárgyat vagy a témát (pl. tört, Ohm, IFRS)…')) + '" aria-label="' + S.esc(S.t('Keresés a tantárgyak között')) + '">' +
      '<div class="szt-tree" data-sel="' + esc(Object.keys(p.g).map(function (k) { return 'g:' + k; }).concat(Object.keys(p.t).map(function (k) { return 't:' + k; })).join(',')) + '"></div></details></div>';
  }
  function tree(root) {
    var l = root.getAttribute('data-lv'), box = root.querySelector('.szt-tree'), p = parse(box.getAttribute('data-sel') || '');
    var G = groups().filter(function (g) { return inLevel(g, l); });
    box.innerHTML = G.map(function (g) {
      var all = !!p.g[g.id], some = g.topics.some(function (t) { return p.t[g.id + '/' + t.id]; }), nq = g.topics.reduce(function (a, t) { return a + t.questions.length; }, 0);
      return '<details class="szt-g" data-s="' + esc(S.norm(g.title + ' ' + g.topics.map(function (t) { return t.title; }).join(' '))) + '"' + (some ? ' open' : '') + '><summary><label><input type="checkbox" data-g="' + esc(g.id) + '"' + (all ? ' checked' : '') + '> ' + esc(gLabel(g)) + '</label> <small class="muted">' + S.t('{n} kérdés', { n: nq }) + '</small></summary>' +
        '<div class="szt-ts">' + g.topics.map(function (t) {
          var k = g.id + '/' + t.id;
          return '<label class="szt-t" data-s="' + esc(S.norm(t.title)) + '"><input type="checkbox" data-t="' + esc(k) + '"' + (all || p.t[k] ? ' checked' : '') + '> ' + esc(t.title) + ' <small class="muted">' + t.questions.length + '</small></label>';
        }).join('') + '</div></details>';
    }).join('') || '<p class="muted">' + S.t('Ezen a szinten most nincs kérdés.') + '</p>';
    box.querySelectorAll('input[data-g]').forEach(function (i) {
      var d = i.closest('details'), ts = d.querySelectorAll('input[data-t]'), on = [].filter.call(ts, function (x) { return x.checked; }).length;
      i.indeterminate = on > 0 && on < ts.length;
    });
  }
  function read(root) {
    var l = root.getAttribute('data-lv') || '', out = l ? ['L:' + l] : [];
    root.querySelectorAll('.szt-tree details.szt-g').forEach(function (d) {
      var gi = d.querySelector('input[data-g]'), ts = d.querySelectorAll('input[data-t]'), on = [].filter.call(ts, function (x) { return x.checked; });
      if (gi.checked || (ts.length && on.length === ts.length)) out.push('g:' + gi.getAttribute('data-g'));
      else on.forEach(function (x) { out.push('t:' + x.getAttribute('data-t')); });
    });
    if (!root.querySelector('.szt-tree details')) { /* még nem rajzolt fa: a mentett kijelölés marad */
      var sel = root.querySelector('.szt-tree').getAttribute('data-sel'); if (sel) out = out.concat(sel.split(','));
    }
    if (hasCsal(out.join(','))) out.push('N:' + (root.getAttribute('data-n') || '2'));
    return out.join(',');
  }
  function sum(root) {
    var dd = root.querySelector('.szt-diff'); if (dd) dd.hidden = !hasCsal(read(root));
    var spec = read(root), n = pool(spec).length, el = root.querySelector('.szt-sum'), sm = root.querySelector('.szt-more > summary'), l = root.getAttribute('data-lv');
    if (el) el.innerHTML = esc(label(spec)) + ' · ' + S.t('<b>{n}</b> kérdés', { n: S.fmt ? S.fmt(n, 0) : n });
    if (sm) sm.textContent = l === 'x' ? S.t('Tantárgyak és altémák') : l === 'uni' ? S.t('Kurzusok és témák (ha egyet sem jelölsz, mind vegyesen)') : S.t('Szűkítés tantárgyra vagy témára (nem kötelező)');
  }
  function bind(root, onChange) {
    if (!root) return;
    function changed() { sum(root); if (onChange) onChange(read(root)); }
    root.querySelectorAll('.szt-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        if (root.classList.contains('ro')) return;
        var l = b.getAttribute('data-lv');
        if (l === root.getAttribute('data-lv')) return;
        root.setAttribute('data-lv', l); root.querySelector('.szt-tree').setAttribute('data-sel', '');
        root.querySelectorAll('.szt-chip').forEach(function (c) { var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-checked', String(on)); });
        var d = root.querySelector('.szt-more'); d.open = l === 'x' || l === 'uni';
        tree(root); changed();
      });
    });
    root.querySelectorAll('.szt-dchip').forEach(function (b) {
      b.addEventListener('click', function () {
        if (root.classList.contains('ro')) return;
        root.setAttribute('data-n', b.getAttribute('data-n'));
        root.querySelectorAll('.szt-dchip').forEach(function (c) { var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-checked', String(on)); });
        changed();
      });
    });
    var box = root.querySelector('.szt-tree');
    box.addEventListener('change', function (e) {
      var i = e.target; if (!i || i.type !== 'checkbox') return;
      var d = i.closest('details.szt-g');
      if (i.hasAttribute('data-g')) d.querySelectorAll('input[data-t]').forEach(function (x) { x.checked = i.checked; });
      else { var ts = d.querySelectorAll('input[data-t]'), on = [].filter.call(ts, function (x) { return x.checked; }).length, gi = d.querySelector('input[data-g]'); gi.checked = on === ts.length; gi.indeterminate = on > 0 && on < ts.length; }
      changed();
    });
    /* a kis négyzetre kattintás ne nyissa/csukja a <details>-t */
    box.addEventListener('click', function (e) { if (e.target && e.target.matches && e.target.matches('summary input')) e.stopPropagation(); }, true);
    var q = root.querySelector('.szt-q');
    q.addEventListener('input', function () {
      var w = S.norm(q.value.trim());
      box.querySelectorAll('details.szt-g').forEach(function (d) {
        var hitG = !w || d.getAttribute('data-s').indexOf(w) >= 0, any = false;
        d.querySelectorAll('.szt-t').forEach(function (t) { var h = !w || t.getAttribute('data-s').indexOf(w) >= 0 || S.norm(d.querySelector('summary label').textContent).indexOf(w) >= 0; t.hidden = !h; if (h) any = true; });
        d.hidden = !hitG && !any; if (w && any) d.open = true;
      });
    });
    tree(root); sum(root);
  }
  /* <option>-ök egy hagyományos <select>-hez (⚔️ Párbaj, Tanulószoba) */
  function levelOptions(cur, prefix) {
    return '<optgroup label="' + S.esc(S.t('Szint szerint – vegyesen az összes tantárgyból')) + '">' + LEVELS.map(function (l) {
      var v = (prefix || '') + 'L:' + l.id; return '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>' + l.ico + ' ' + esc(l.t) + '</option>';
    }).join('') + '</optgroup>';
  }
  /* ⚖️ önálló igaz/hamis állítások (S.igazHamis, data/csaladi/igaz-hamis.js) a kérdésforráshoz illően:
   * mindenből / Családi kvíz (vagy annak témái) → a megfelelő állítások (nehézség szerint); más forrásnál üres lista. */
  function tfPool(spec) {
    var p = parse(spec), all = S.igazHamis || [];
    var themes = null;
    if (p.any) {
      if (p.g.csaladi) themes = null;
      else {
        themes = {}; var hit = false;
        Object.keys(p.s).forEach(function (k) { if (k.indexOf('csaladi/') === 0) { themes[k.slice(8)] = p.s[k]; hit = true; } });
        Object.keys(p.t).forEach(function (k) { if (k.indexOf('csaladi/') === 0) { themes[k.slice(8)] = 1; hit = true; } });
        if (!hit) return [];
      }
    } else if (p.lv && p.lv !== 'csal') return [];
    return all.filter(function (x) { var th = themes && themes[x.t]; return x && typeof x.s === 'string' && typeof x.a === 'boolean' && (!themes || th === 1 || (th && th[x.st])) && lvOk(p.n, x.lv); });
  }
  function hasCsal(spec) { var p = parse(spec); return p.lv === 'csal' || !!p.g.csaladi || Object.keys(p.t).concat(Object.keys(p.s)).some(function (k) { return k.indexOf('csaladi/') === 0; }); }
  /* nehézség-választó (a picker alatt jelenik meg, ha Családi kvíz a forrás) */
  function diffChips(n) {
    return '<div class="szt-diff" role="radiogroup" aria-label="' + S.esc(S.t('Nehézség')) + '"><span class="muted">' + S.t('Nehézség:') + '</span> ' + audChips(n, 'szt-dchip') + '</div>';
  }
  /* a nehézség-gombok (a szobaűrlap is ezt használja: cls = 'szs-dchip') */
  function audChips(n, cls) {
    n = String(n || '2');
    return DIFFS.map(function (d) {
      return '<button type="button" class="szt-chip ' + cls + (d.id === n ? ' on' : '') + '" role="radio" aria-checked="' + (d.id === n) + '" data-n="' + d.id + '" title="' + esc(d.d) + '">' + d.ico + ' ' + esc(d.t) + '</button>';
    }).join('');
  }
  S.szintek = { subTitle: subTitle, LEVELS: LEVELS, DIFFS: DIFFS, aud: aud, audChips: audChips, isLadder: function (spec) { return parse(spec).n === 'L'; }, tfPool: tfPool, hasCsal: hasCsal, diffLabel: diffLabel, levelOf: levelOf, parse: parse, pool: pool, label: label, picker: picker, bind: bind, read: read, levelOptions: levelOptions, inLevel: inLevel, defaultSpec: defaultSpec, kezdoSzint: kezdoSzint };
})();
