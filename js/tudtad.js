/* MiTudi – „💡 Tudtad?” érdekes tények.
 * Adat: STUDIE.addFacts([{ id, cat, q: 'A meglepő állítás', why: 'Magyarázat (jelölőnyelv)',
 *        links: ['modell:sziv', 'modell:sziv#billentyuk', 'lecke:biologia/keringes-legzes', 'tantargy:fizika', 'szakszo:anatomia/ekg'] }])
 * Megjelenik: saját oldalon (#/tudtad), a felfedező alkatrészeinél külön fülön, a leckék alján és a kezdőlapon („A nap ténye”). */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  S.facts = [];
  S.addFacts = function (arr) { (arr || []).forEach(function (f) { S.facts.push(f); }); };

  S.FACT_CATS = [
    ['allatok', '🦆 Állatok'], ['emberi-test', '🫀 Emberi test'], ['novenyek', '🌿 Növények és természet'],
    ['fizika', '⚡ Fizika'], ['kemia', '🧪 Kémia'], ['technika', '⚙️ Technika és járművek'], ['informatika', '💻 Számítógépek'],
    ['vilagur', '🪐 Világűr'], ['fold', '🌍 Föld és időjárás'], ['tortenelem', '🏛️ Történelem'], ['matek', '🔢 Matematika'],
    ['nyelv', '📖 Nyelv és irodalom'], ['muveszet', '🎵 Zene és művészet'], ['szakmak', '🛠️ Szakmák'], ['sport', '⚽ Sport'], ['etel', '🍳 Ételek és konyha'], ['penz', '💰 Pénz és társadalom']
  ];
  function catTitle(c) { var x = S.FACT_CATS.filter(function (k) { return k[0] === c; })[0]; return S.t(x ? x[1] : '💡 Egyéb'); }
  /* más nyelven alapból csak a lefordított tények (a többi kérésre, magyarul jelölve) */
  var showHu = false;
  function pool() { return S.lang === 'hu' || showHu ? S.facts : S.facts.filter(function (f) { return f._tr; }); }
  S.factCatTitle = catTitle;

  function seen() { return S.store.get('tudtad.seen', {}); }
  function markSeen(id) { var s = seen(); if (!s[id]) { s[id] = 1; S.store.set('tudtad.seen', s); } }

  /* Hivatkozás → link a kapcsolódó tartalomra */
  function linkOf(ref) {
    var m = /^(\w+):(.+)$/.exec(ref); if (!m) return null;
    var k = m[1], v = m[2];
    if (k === 'modell') {
      var mp = v.split('#'), mod = S.models[mp[0]]; if (!mod) return null;
      var part = mp[1] && mod.parts.filter(function (p) { return p.id === mp[1]; })[0];
      return { icon: mod.icon, label: mod.title + (part ? ': ' + part.name : ''), href: '#/felfedezo/' + mod.id + (part ? '?resz=' + part.id : '') };
    }
    if (k === 'lecke') {
      var lp = v.split('/'), s = S.subjects.filter(function (x) { return x.id === lp[0]; })[0];
      var l = s && s.lessons.filter(function (x) { return x.id === lp[1]; })[0];
      return l ? { icon: s.icon, label: l.title, href: '#/lecke/' + s.id + '/' + l.id } : null;
    }
    if (k === 'tantargy') {
      var t = S.subjects.filter(function (x) { return x.id === v; })[0];
      return t ? { icon: t.icon, label: t.title, href: '#/tantargy/' + t.id } : null;
    }
    if (k === 'szakszo') {
      var r = S.resolveTerm && S.resolveTerm(v);
      /* angolul a szakszó angol megfelelője (t.en), ha van; különben a magyar név, lang="hu" jelöléssel */
      return r ? (S.lang !== 'hu' && r.t.en ? { icon: r.c.icon, label: r.t.en, href: r.href } : { icon: r.c.icon, label: r.t.term, href: r.href, hu: S.lang !== 'hu' }) : null;
    }
    return null;
  }
  S.factLink = linkOf;

  /* Tények egy adott tartalomhoz. ref: 'modell:sziv', 'modell:sziv#bal-kamra', 'lecke:biologia/x', 'tantargy:biologia' */
  S.factsFor = function (ref, opts) {
    opts = opts || {};
    return pool().filter(function (f) {
      return (f.links || []).some(function (l) {
        return l === ref || (opts.prefix && l.indexOf(ref + '#') === 0) ||
          (opts.subject && (l === 'tantargy:' + opts.subject || l.indexOf('lecke:' + opts.subject + '/') === 0));
      });
    });
  };

  /* Egy tény kártyája: állítás → „Miért?” lenyitva a magyarázat */
  S.factCard = function (f, o) {
    o = o || {};
    var links = (f.links || []).map(linkOf).filter(Boolean).filter(function (x) { return !o.skipHref || x.href.split('?')[0] !== o.skipHref; });
    return '<details class="fact-card" data-fact="' + esc(f.id) + '"' + (o.open ? ' open' : '') + S.huAttr(f) + '>' +
      '<summary><span class="fc-cat">' + esc(f.cat === 'sport' && f.sport && S.sportLabel ? S.sportLabel(f.sport) : catTitle(f.cat)) + (f.athletes && f.athletes.length ? ' · ⭐ ' + esc(f.athletes.join(', ')) : '') + '</span><b>' + (f._tr ? S.t('💡 Tudtad, hogy') : '💡 Tudtad, hogy') + ' ' + S.inline(f.q) + '</b><span class="fc-why">' + S.t('Miért? ▾') + '</span></summary>' +
      '<div class="fc-body">' + S.md(f.why) +
      (links.length ? '<div class="fc-links">' + links.map(function (x) { return '<a class="chip" href="' + x.href + '"' + (x.hu ? ' lang="hu"' : '') + '>' + x.icon + ' ' + esc(x.label) + '</a>'; }).join('') + '</div>' : '') +
      '</div></details>';
  };
  S.bindFacts = function (root) {
    root.querySelectorAll('details.fact-card').forEach(function (d) {
      d.addEventListener('toggle', function () { if (d.open) markSeen(d.dataset.fact); });
    });
  };
  /* Rövid doboz (leckéhez, modellhez) */
  S.factBox = function (list, title, more) {
    if (!list.length) return '';
    return '<section class="fact-box"><h2>' + (title || '💡 Tudtad?') + '</h2>' + list.map(function (f) { return S.factCard(f); }).join('') +
      (more ? '<p style="margin:10px 0 0"><a href="#/tudtad">' + S.t('Még több érdekesség →') + '</a></p>' : '') + '</section>';
  };

  /* A nap ténye: dátum szerint mindenkinek ugyanaz */
  S.factOfDay = function () {
    var fs = pool();
    if (!fs.length) return null;
    var d = new Date(), n = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
    return fs[(n * 7919) % fs.length];
  };

  S.pageTudtad = function (main, params) {
    var cat = params && params.kat || '', q = '', onlyNew = false;
    var counts = {};
    if (params && params.f && S.lang !== 'hu') showHu = S.facts.some(function (f) { return f.id === params.f && !f._tr; }) || showHu;
    var FS = pool(), nHu = S.facts.length - S.facts.filter(function (f) { return f._tr; }).length;
    FS.forEach(function (f) { counts[f.cat] = (counts[f.cat] || 0) + 1; });
    var cats = S.FACT_CATS.filter(function (c) { return counts[c[0]]; });
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><span>' + S.t('Tudtad?') + '</span></nav>' +
      '<h1>' + S.t('💡 Tudtad?') + '</h1><p class="lead">' + S.t('Meglepő, de igaz tények mindenről, amit tanulsz. Előbb tippeld meg, miért igaz, aztán kattints a') + ' <b>' + S.t('Miért?') + '</b> ' + S.t('gombra!') + '</p>' +
      '<div class="card pad fact-tools"><div class="row" style="flex-wrap:wrap;gap:8px">' +
      '<input type="search" id="ft-q" placeholder="' + S.esc(S.t('Keresés a tények között…')) + '" style="flex:1;min-width:200px">' +
      '<button type="button" class="btn primary" id="ft-rand">' + S.t('🎲 Véletlen tény') + '</button>' +
      '<label class="muted" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="ft-new"> ' + S.t('csak az új (még nem olvasott)') + '</label></div>' +
      '<div class="chips" id="ft-cats" style="margin-top:10px"><button type="button" class="chip" data-cat="">' + S.t('Mind ({n})', { n: FS.length }) + '</button>' +
      cats.map(function (c) { return '<button type="button" class="chip" data-cat="' + c[0] + '">' + S.t(c[1]) + ' (' + counts[c[0]] + ')</button>'; }).join('') + '</div>' +
      (S.lang !== 'hu' && nHu ? '<label class="muted" style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" id="ft-hu"' + (showHu ? ' checked' : '') + '> ' + S.t('A még csak magyarul elérhető tények ({n}) is', { n: nHu }) + ' 🇭🇺</label>' : '') +
      '<p class="muted" id="ft-stat" style="margin:10px 0 0"></p></div>' +
      '<div id="ft-list" class="fact-list"></div>';
    var list = main.querySelector('#ft-list');
    function paint() {
      var s = seen(), nq = S.norm(q);
      main.querySelectorAll('#ft-cats [data-cat]').forEach(function (b) { b.classList.toggle('on', b.dataset.cat === cat); });
      var items = FS.filter(function (f) {
        return (!cat || f.cat === cat) && (!onlyNew || !s[f.id]) && (!nq || S.norm(f.q + ' ' + f.why).indexOf(nq) >= 0);
      });
      var read = FS.filter(function (f) { return s[f.id]; }).length;
      main.querySelector('#ft-stat').textContent = S.t('Eddig {r} / {n} tényt olvastál el. Itt most {k} látszik.', { r: read, n: FS.length, k: items.length });
      if (!cat && !nq && !onlyNew) {
        list.innerHTML = cats.map(function (c) {
          var fs = items.filter(function (f) { return f.cat === c[0]; });
          return '<section class="fact-sec"><h2>' + S.t(c[1]) + '</h2>' + fs.map(function (f) { return S.factCard(f); }).join('') + '</section>';
        }).join('');
      } else list.innerHTML = items.length ? items.map(function (f) { return S.factCard(f); }).join('') : '<p class="muted">' + S.t('Nincs találat.') + '</p>';
      S.bindFacts(list);
    }
    main.querySelector('#ft-cats').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; paint();
    });
    main.querySelector('#ft-q').addEventListener('input', function (e) { q = e.target.value; paint(); });
    main.querySelector('#ft-new').addEventListener('change', function (e) { onlyNew = e.target.checked; paint(); });
    var huBox = main.querySelector('#ft-hu');
    if (huBox) huBox.addEventListener('change', function (e) { showHu = e.target.checked; S.pageTudtad(main, {}); });
    function single(f, label, rnd) {
      cat = ''; q = ''; onlyNew = false; main.querySelector('#ft-q').value = ''; main.querySelector('#ft-new').checked = false;
      list.innerHTML = '<p class="muted">' + label + '</p>' + S.factCard(f, { open: !rnd }) + '<p><button type="button" class="btn" id="ft-all">' + S.t('Összes tény') + '</button></p>';
      S.bindFacts(list);
      list.querySelector('#ft-all').addEventListener('click', paint);
      main.querySelector('#ft-cats').querySelectorAll('.on').forEach(function (b) { b.classList.remove('on'); });
      if (!rnd) markSeen(f.id);
    }
    main.querySelector('#ft-rand').addEventListener('click', function () {
      var s = seen(), pl = FS.filter(function (f) { return !s[f.id]; });
      if (!pl.length) pl = FS;
      single(pl[Math.floor(Math.random() * pl.length)], S.t('🎲 A véletlen tény:'), true);
    });
    var want = params && params.f && S.facts.filter(function (f) { return f.id === params.f; })[0];
    if (want) single(want, S.t('🔎 A keresett érdekesség:')); else paint();
    return true;
  };
})();
