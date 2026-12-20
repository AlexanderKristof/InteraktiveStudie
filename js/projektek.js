/* 🏕️ Táborok és projektek – többhetes, lépésről lépésre vezetett projektek.
 * Útvonalak: #/projektek (hub)  ·  #/projektek/<id> (egy projekt)
 * Adat: data/projektek.js (S.PROJEKTEK). Haladás: S.store 'projektek.halad' = { <id>: { d: { 'hét-feladat': 1 }, w: { hét: 1 }, fin: 1, s: kezdés, name } }.
 * Nyomtatás (új ablakban): oklevél a projekt végén, és tábor mód – egy hetes, napi bontású tábori program.
 * Osztályterem: hét (szakasz) teljesítésekor és a projekt végén S.classEvent (ha van). */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var KEY = 'projektek.halad';
  var AGES = [['', S.t('Minden korosztály')], ['k', S.t('🧒 6–10 év')], ['i', S.t('🎒 10–14 év')], ['n', S.t('🧑 14+ év')]];
  function list() { return S.PROJEKTEK || []; }
  function byId(id) { return list().filter(function (p) { return p.id === id; })[0] || null; }
  function all() { return S.store.get(KEY, {}); }
  function prog(id) { var a = all(); return a[id] || { d: {}, w: {} }; }
  function saveProg(id, p) { var a = all(); a[id] = p; S.store.set(KEY, a); }
  function total(p) { return p.stages.reduce(function (s, st) { return s + st.tasks.length; }, 0); }
  function doneCount(p, pr) { var n = 0; p.stages.forEach(function (st, w) { st.tasks.forEach(function (t, k) { if (pr.d[w + '-' + k]) n++; }); }); return n; }
  function stageDone(p, pr, w) { return p.stages[w].tasks.every(function (t, k) { return pr.d[w + '-' + k]; }); }
  function ageFits(p, f) { if (!f) return true; var r = f === 'k' ? [6, 10] : f === 'i' ? [10, 14] : [14, 99]; return p.age[0] <= r[1] && p.age[1] >= r[0]; }
  function plain(s) { return String(s || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[\[[^|\]]+\|(.+?)\]\]/g, '$1'); }
  function pct(p, pr) { var t = total(p); return t ? Math.round(doneCount(p, pr) / t * 100) : 0; }
  function crumbs(extra) { return S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span>') + (extra ? S.t('<a href="#/projektek">Táborok és projektek</a><span>›</span><span>') + esc(extra) + '</span>' : S.t('<span>Táborok és projektek</span>')) + '</nav>'; }

  /* ---------- hub ---------- */
  function hub(main) {
    var f = S.store.get('projektek.szuro', '');
    function paint() {
      var ps = list().filter(function (p) { return ageFits(p, f); });
      main.innerHTML = crumbs() +
        S.t('<section class="learn-hero pj-hero"><h1>🏕️ Táborok és projektek</h1><p class="lead">') + (S.level === 'egyetem'
          ? S.t('Többhetes, lépésről lépésre vezetett projektek heti szakaszokkal, kipipálható feladatokkal, „Miért működik?” magyarázatokkal és mélyebb, módszertani kiegészítésekkel. Tanároknak és szülőknek: bármelyikből egy hetes tábori program nyomtatható.')
          : S.t('Nagy, izgalmas projektek több hétre! Minden hétre van pár feladat, amit kipipálhatsz. A végén bemutatod, amit csináltál, és oklevelet kapsz.')) + '</p></section>' +
        S.t('<div class="pj-filter row" role="group" aria-label="Korosztály">') + AGES.map(function (a) { return '<button type="button" class="chip' + (a[0] === f ? ' pj-on' : '') + '" data-f="' + a[0] + '" aria-pressed="' + (a[0] === f) + '">' + esc(a[1]) + '</button>'; }).join('') + '</div>' +
        '<div class="learn-grid pj-grid">' + ps.map(function (p) {
          var pr = prog(p.id), pc = pct(p, pr);
          return '<a class="card learn-tile pj-tile" href="#/projektek/' + p.id + '" style="--pj:' + p.color + '"><span class="ico">' + p.icon + '</span><b>' + esc(p.title) + '</b>' +
            '<small>' + esc(p.summary) + '</small><span class="pj-meta">👥 ' + esc(p.ageText.replace(/ \(.*\)$/, '')) + ' · 🗓️ ' + p.weeks + S.t(' hét</span>') +
            S.t('<span class="pj-bar" aria-label="Haladás: ') + pc + '%"><i style="width:' + pc + '%"></i></span><span class="pj-st">' + (pr.fin ? S.t('🏅 Kész!') : pc ? pc + S.t('% kész') : S.t('Még nem kezdted el')) + '</span></a>';
        }).join('') + '</div>' +
        S.t('<div class="card pad pj-campinfo"><h2>🏕️ Tábor mód tanároknak és szülőknek</h2><p>Bármelyik projektből egy kattintással <b>hetes tábori programot</b> nyomtathatsz: öt nap, napi bontásban (délelőtt, délután), eszközlistával és biztonsági tudnivalókkal. Nyisd meg a projektet, és keresd a „Tábor mód” részt.</p></div>');
      main.querySelectorAll('.pj-filter .chip').forEach(function (b) { b.addEventListener('click', function () { f = b.dataset.f; S.store.set('projektek.szuro', f); paint(); }); });
    }
    paint();
    return true;
  }

  /* ---------- egy projekt ---------- */
  function page(main, p) {
    var uni = S.level === 'egyetem';
    function paint(openW) {
      var pr = prog(p.id), n = doneCount(p, pr), t = total(p), pc = pct(p, pr), cur = 0;
      for (var w = 0; w < p.stages.length; w++) { if (!stageDone(p, pr, w)) { cur = w; break; } cur = w; }
      if (openW == null) openW = cur;
      main.innerHTML = crumbs(p.title) +
        '<section class="learn-hero pj-hero" style="background:linear-gradient(120deg,' + p.color + ',#1e293b)"><h1>' + p.icon + ' ' + esc(p.title) + '</h1><p class="lead">' + esc(p.goal) + '</p>' +
        '<div class="pj-facts"><span>👥 ' + esc(p.ageText) + '</span><span>🗓️ ' + p.weeks + S.t(' hét</span><span>⏱️ ') + esc(p.rhythm) + '</span><span>🏷️ ' + esc(p.topic) + '</span></div></section>' +
        S.t('<div class="card pad pj-progress"><div class="pj-progrow"><b>Haladásod: ') + n + ' / ' + t + S.t(' feladat</b><span>') + pc + '%</span></div><span class="pj-bar big"><i style="width:' + pc + '%"></i></span>' +
        '<ol class="pj-weeks">' + p.stages.map(function (st, w) { var d = stageDone(p, pr, w); return '<li class="' + (d ? 'done' : w === cur ? 'cur' : '') + '"><button type="button" data-open="' + w + '">' + (d ? '✅' : w === cur ? '👉' : '○') + ' ' + (w + 1) + S.t('. hét</button></li>'); }).join('') + '</ol></div>' +
        '<div class="pj-cols"><div class="pj-main">' +
        p.stages.map(function (st, w) {
          var d = stageDone(p, pr, w), c = st.tasks.filter(function (x, k) { return pr.d[w + '-' + k]; }).length;
          return '<details class="card pj-stage' + (d ? ' done' : '') + '" id="pj-w' + w + '"' + (w === openW ? ' open' : '') + '><summary><span class="pj-stt">' + esc(st.title) + '</span><span class="pj-cnt">' + (d ? S.t('✅ kész') : c + ' / ' + st.tasks.length) + '</span></summary>' +
            '<div class="pj-stbody"><p class="pj-goal">🎯 ' + S.inline(st.goal) + '</p><ul class="pj-tasks">' + st.tasks.map(function (task, k) {
              var id = w + '-' + k, on = !!pr.d[id];
              return '<li><label class="pj-task' + (on ? ' on' : '') + '"><input type="checkbox" data-t="' + id + '"' + (on ? ' checked' : '') + '><span>' + S.inline(task) + '</span></label></li>';
            }).join('') + '</ul>' + (st.tip ? '<p class="note tip pj-tip">💡 ' + S.inline(st.tip) + '</p>' : '') + '</div></details>';
        }).join('') +
        S.t('<section class="card pad pj-why"><h2>🤔 Miért működik?</h2>') + p.why.map(function (x) { return '<h3>' + esc(x[0]) + '</h3><p>' + S.inline(x[1]) + '</p>'; }).join('') +
        (uni ? S.t('<h3>🎓 Mélyebben</h3><p>') + S.inline(p.deep) + '</p>' : '') + '</section>' +
        S.t('<section class="card pad pj-result"><h2>🏆 A végén ezt mutatod be</h2><p>') + S.inline(p.result) + '</p>' + certBox(p, pr, n, t) + '</section>' +
        '</div><aside class="pj-side">' +
        S.t('<section class="card pad"><h2>🧰 Ami kell hozzá</h2><ul class="pj-list">') + p.tools.map(function (x) { return '<li>' + S.inline(x) + '</li>'; }).join('') + '</ul></section>' +
        S.t('<section class="card pad pj-safe"><h2>⚠️ Biztonság</h2><ul class="pj-list">') + p.safety.map(function (x) { return '<li>' + S.inline(x) + '</li>'; }).join('') + '</ul></section>' +
        (p.links && p.links.length ? S.t('<section class="card pad"><h2>🔗 Kapcsolódik</h2><ul class="pj-links">') + p.links.map(function (l) { return '<li><a href="' + esc(l[0]) + '">' + esc(l[1]) + '</a></li>'; }).join('') + '</ul></section>' : '') +
        S.t('<section class="card pad pj-camp"><h2>🏕️ Tábor mód</h2><p class="muted">Tanároknak, szülőknek: a projekt egy hetes, napi bontású tábori programként.</p>') +
        S.t('<label class="pj-f"><span>Tábor / csoport neve</span><input id="pj-cname" maxlength="60" placeholder="pl. Nyári tudóstábor"></label>') +
        S.t('<label class="pj-f"><span>Első nap (hétfő)</span><input id="pj-cdate" type="date"></label>') +
        S.t('<label class="pj-f"><span>Napi kezdés</span><select id="pj-ctime"><option value="8">8:00</option><option value="9" selected>9:00</option><option value="10">10:00</option></select></label>') +
        S.t('<button type="button" class="btn primary" id="pj-camp">🖨️ Tábori program nyomtatása</button></section>') +
        S.t('<p><button type="button" class="btn sm" id="pj-reset">↺ Haladás törlése</button></p>') +
        '</aside></div>';

      main.querySelectorAll('.pj-weeks [data-open]').forEach(function (b) { b.addEventListener('click', function () {
        var el = main.querySelector('#pj-w' + b.dataset.open); el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); });
      main.querySelectorAll('.pj-tasks input').forEach(function (cb) { cb.addEventListener('change', function () { toggle(cb.dataset.t, cb.checked); }); });
      var cb = main.querySelector('#pj-cert'); if (cb) cb.addEventListener('click', function () {
        var nm = main.querySelector('#pj-name').value.trim(); var x = prog(p.id); x.name = nm; saveProg(p.id, x); printCert(p, nm, x);
      });
      main.querySelector('#pj-camp').addEventListener('click', function () { printCamp(p, main.querySelector('#pj-cname').value.trim(), main.querySelector('#pj-cdate').value, +main.querySelector('#pj-ctime').value); });
      main.querySelector('#pj-reset').addEventListener('click', function () { if (!confirm(S.t('Biztosan törlöd a haladást ennél a projektnél?'))) return; var a = all(); delete a[p.id]; S.store.set(KEY, a); paint(0); });
    }
    function toggle(id, on) {
      var pr = prog(p.id), w = +id.split('-')[0];
      if (!pr.s) pr.s = Date.now();
      if (on) pr.d[id] = 1; else delete pr.d[id];
      var ev = [];
      if (on && stageDone(p, pr, w) && !pr.w[w]) { pr.w[w] = 1; ev.push(['stage', w]); }
      var fin = doneCount(p, pr) === total(p);
      if (fin && !pr.fin) { pr.fin = Date.now(); ev.push(['fin']); }
      saveProg(p.id, pr);
      ev.forEach(function (e) {
        if (!S.classEvent) return;
        if (e[0] === 'stage') S.classEvent({ type: 'projekt', gid: 'projektek', tid: p.id, sn: S.t('🏕️ Táborok és projektek'), tn: p.title, score: 500, correct: p.stages[e[1]].tasks.length, total: p.stages[e[1]].tasks.length,
          label: S.t('🏕️ Projekt: ') + p.title + ' – ' + plain(p.stages[e[1]].title), href: '#/projektek/' + p.id });
        else S.classEvent({ type: 'projekt', gid: 'projektek', tid: p.id, sn: S.t('🏕️ Táborok és projektek'), tn: p.title, score: 2000, correct: total(p), total: total(p),
          label: S.t('🏅 Projekt teljesítve: ') + p.title, href: '#/projektek/' + p.id });
      });
      var y = window.scrollY;
      paint(w);
      window.scrollTo(0, y);
      if (ev.length) flash(ev[ev.length - 1][0] === 'fin' ? S.t('🏅 Gratulálunk! Az egész projekt kész – nyomtasd ki az oklevelet!') : S.t('🎉 Kész a(z) ') + (w + 1) + S.t('. hét! Szép munka!'));
    }
    function flash(msg) {
      var d = document.createElement('div'); d.className = 'pj-flash'; d.setAttribute('role', 'status'); d.textContent = msg;
      main.appendChild(d); setTimeout(function () { d.classList.add('out'); }, 2600); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3200);
    }
    paint();
    return true;
  }
  function certBox(p, pr, n, t) {
    if (pr.fin) return S.t('<div class="pj-certbox ok"><p><b>🏅 Teljesítetted a projektet!</b> Írd be a neved, és nyomtasd ki az oklevelet.</p><div class="row"><input id="pj-name" maxlength="50" placeholder="A neved" value="') + esc(pr.name || '') + S.t('"><button type="button" class="btn primary" id="pj-cert">🖨️ Oklevél nyomtatása</button></div></div>');
    return S.t('<div class="pj-certbox"><p>🔒 Az oklevél akkor nyomtatható, ha minden feladatot kipipáltál. Még <b>') + (t - n) + S.t('</b> feladat van hátra.</p></div>');
  }

  /* ---------- nyomtatás ---------- */
  function openPrint(title, body, css) {
    var html = '<!doctype html><html lang="hu"><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>' +
      'body{font:14px/1.45 system-ui,Segoe UI,Arial,sans-serif;color:#111;margin:0;padding:20px}.noprint{margin-bottom:12px}' +
      '@media print{.noprint{display:none}body{padding:0}}' + css + S.t('</style></head><body><p class="noprint"><button data-print="1">🖨 Nyomtatás</button></p>') + body + '</body></html>';
    var w = window.open('', '_blank');
    if (!w) { alert(S.t('A böngésző letiltotta az új ablakot. Engedélyezd a felugró ablakokat ehhez az oldalhoz.')); return; }
    w.document.open(); w.document.write(html); w.document.close(); if (S.printBind) S.printBind(w);
  }
  function huDate(d) { var m = [S.t('január'), S.t('február'), S.t('március'), S.t('április'), S.t('május'), S.t('június'), S.t('július'), 'augusztus', 'szeptember', S.t('október'), 'november', 'december']; return d.getFullYear() + '. ' + m[d.getMonth()] + ' ' + d.getDate() + '.'; }
  function printCert(p, name, pr) {
    var d = new Date(pr.fin || Date.now());
    openPrint(S.t('Oklevél – ') + p.title,
      '<div class="cert"><div class="in"><div class="ico">' + p.icon + S.t('</div><h1>OKLEVÉL</h1><p class="sub">Ezt az oklevelet</p><p class="nm">') + esc(name || '……………………………………') + '</p>' +
      S.t('<p class="sub">kapja, mert sikeresen elvégezte a</p><h2>„') + esc(p.title) + S.t('”</h2><p class="sub">című, ') + p.weeks + S.t(' hetes projektet (') + total(p) + S.t(' feladat).</p>') +
      '<p class="res">' + esc(plain(p.result)) + '</p><div class="sig"><span>' + huDate(d) + S.t('<br><small>dátum</small></span><span>&nbsp;<br><small>aláírás</small></span></div></div></div>'),
      '@page{size:A4 landscape;margin:12mm}.cert{border:6px double ' + p.color + ';padding:10px;max-width:980px;margin:0 auto}.cert .in{border:2px solid ' + p.color + ';padding:26px 40px;text-align:center}' +
      '.ico{font-size:54px}h1{font:700 46px Georgia,serif;letter-spacing:8px;margin:6px 0;color:' + p.color + '}h2{font:700 26px Georgia,serif;margin:6px 0}.sub{margin:4px 0;color:#444}' +
      '.nm{font:italic 700 34px Georgia,serif;margin:10px 0;border-bottom:1px solid #999;display:inline-block;min-width:60%;padding:0 20px 4px}.res{font-size:13px;color:#333;max-width:70ch;margin:14px auto}' +
      '.sig{display:flex;justify-content:space-around;margin-top:30px}.sig span{border-top:1px solid #555;min-width:200px;padding-top:4px}');
  }
  function printCamp(p, name, date, start) {
    var d0 = date ? new Date(date + 'T12:00:00') : null, days = [S.t('Hétfő'), 'Kedd', 'Szerda', S.t('Csütörtök'), S.t('Péntek')];
    function hh(h, m) { return h + ':' + (m < 10 ? '0' : '') + m; }
    var s = start || 9;
    var rows = p.camp.map(function (c, i) {
      var dd = d0 ? new Date(d0.getTime() + i * 86400000) : null;
      return '<section class="day"><h2>' + (i + 1) + S.t('. nap · ') + days[i] + (dd ? ' (' + huDate(dd) + ')' : '') + ' – ' + esc(c[0]) + '</h2><table>' +
        '<tr><td class="t">' + hh(s, 0) + S.t('</td><td>Érkezés, ráhangolódás: ') + (i ? S.t('mire emlékszünk tegnapról?') : S.t('ismerkedés, a hét céljának bemutatása')) + '</td></tr>' +
        '<tr><td class="t">' + hh(s, 30) + S.t('</td><td><b>Délelőtti blokk:</b> ') + esc(plain(c[1])) + '</td></tr>' +
        '<tr><td class="t">' + hh(s + 2, 0) + S.t('</td><td>Szünet, mozgásos játék a szabadban</td></tr>') +
        '<tr><td class="t">' + hh(s + 2, 30) + S.t('</td><td>A délelőtti munka folytatása, csapatonként</td></tr>') +
        '<tr><td class="t">' + hh(s + 3, 30) + S.t('</td><td>Ebéd, pihenő</td></tr>') +
        '<tr><td class="t">' + hh(s + 4, 30) + S.t('</td><td><b>Délutáni blokk:</b> ') + esc(plain(c[2])) + '</td></tr>' +
        '<tr><td class="t">' + hh(s + 6, 30) + S.t('</td><td>Napzáró kör: mit tanultunk ma? (') + (i === 4 ? S.t('oklevelek, búcsú') : S.t('a holnapi nap előzetese')) + ')</td></tr>' +
        S.t('</table><p class="chk">Kapcsolódó projektfeladatok: ') + esc(plain(p.stages[Math.min(p.stages.length - 1, Math.floor(i * p.stages.length / 5))].title)) + '</p></section>';
    }).join('');
    openPrint(S.t('Tábori program – ') + p.title,
      '<h1>' + p.icon + ' ' + esc(name || S.t('Tábori program')) + S.t('</h1><p class="lead">Projekt: <b>') + esc(p.title) + S.t('</b> · Korosztály: ') + esc(p.ageText) + S.t(' · 5 nap') + (d0 ? S.t(' · kezdés: ') + huDate(d0) : '') + '</p>' +
      S.t('<p><b>Cél:</b> ') + esc(plain(p.goal)) + '</p>' +
      S.t('<div class="two"><div><h3>🧰 Eszközök</h3><ul>') + p.tools.map(function (x) { return '<li>' + esc(plain(x)) + '</li>'; }).join('') + '</ul></div>' +
      S.t('<div><h3>⚠️ Biztonság</h3><ul>') + p.safety.map(function (x) { return '<li>' + esc(plain(x)) + '</li>'; }).join('') + '</ul></div></div>' + rows +
      S.t('<section class="day"><h2>🏆 A hét eredménye</h2><p>') + esc(plain(p.result)) + S.t('</p><h3>🤔 Háttértudás a vezetőknek – miért működik?</h3><ul>') + p.why.map(function (x) { return '<li><b>' + esc(x[0]) + ':</b> ' + esc(plain(x[1])) + '</li>'; }).join('') + '</ul></section>',
      'h1{font-size:22px;margin:0 0 4px}.lead{color:#444;margin:0 0 8px}h2{font-size:16px;margin:0 0 6px;color:' + p.color + '}h3{font-size:14px;margin:8px 0 4px}' +
      '.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}ul{margin:0;padding-left:18px}.day{break-inside:avoid;border:1px solid #bbb;border-radius:8px;padding:10px 12px;margin:12px 0}' +
      'table{border-collapse:collapse;width:100%}td{border-top:1px solid #ddd;padding:4px 6px;vertical-align:top}td.t{width:56px;font-weight:700;white-space:nowrap}.chk{font-size:12px;color:#555;margin:6px 0 0}');
  }

  S.addRoute('projektek', { title: S.t('Táborok és projektek'), nav: '', page: function (main, rest) {
    if (!rest || !rest[0]) return hub(main);
    var p = byId(rest[0]); if (!p) return false;
    return page(main, p);
  } });
  S.projektek = { list: list, progress: prog };
})();
