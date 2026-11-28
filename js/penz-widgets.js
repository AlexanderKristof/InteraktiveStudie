/* MiTudi – pénzügyi kalkulátorok: afa, berkalkulator, megtakaritas.
 * Leckében: widget: { type: 'afa' }  ·  { type: 'berkalkulator' }  ·  { type: 'megtakaritas' }
 * Az alapértelmezett kulcsok a 2026-os magyar szabályok; minden kulcs átírható, mert évente változhatnak. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  function ft(n) { return isFinite(n) ? Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Ft' : '–'; }
  function num(el, id) { var v = parseFloat(String(el.querySelector('#' + id).value).replace(/\s/g, '').replace(',', '.')); return isFinite(v) ? v : 0; }
  function pc(x) { return S.fmtNum(Math.round(x * 1000) / 10, null, 'raw'); }
  function field(id, label, val, unit, extra) {
    return '<label class="pw-f"><span>' + esc(label) + '</span><span class="pw-in"><input id="' + id + '" type="number" inputmode="decimal" value="' + val + '"' + (extra || '') + '><small>' + esc(unit || '') + '</small></span></label>';
  }
  function head(t, h) { return '<div class="w-title">' + esc(t) + '</div>' + (h ? '<p class="w-help">' + S.inline(h) + '</p>' : ''); }
  function rows(list) { return '<table class="pw-table"><tbody>' + list.map(function (r) { return '<tr' + (r[2] ? ' class="' + r[2] + '"' : '') + '><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>'; }

  /* ---------- ÁFA ---------- */
  S.addWidget('afa', function (el) {
    var mode = 'netto';
    el.innerHTML = head(S.t('ÁFA-kalkulátor'), S.t('Az árcédulán (boltban) mindig a **bruttó**, áfával együtt számolt ár szerepel. Cégek között gyakran **nettó** árban beszélnek. Kulcsok 2026-ban: **27 %** általános, **18 %** (pl. egyes alapvető élelmiszerek, szálláshely), **5 %** (pl. nem vényköteles gyógyszerek, könyvek, egyes élelmiszerek), **0 %** (2026. szeptember 1-jétől a vényköteles gyógyszerek), és vannak adómentes tételek.')) +
      S.t('<div class="seg" id="afa-mode"><button type="button" data-m="netto" class="on">Nettóból bruttó</button><button type="button" data-m="brutto">Bruttóból nettó</button></div>') +
      '<div class="pw-grid">' + field('afa-ar', S.t('Ár'), 10000, 'Ft') +
      S.t('<label class="pw-f"><span>ÁFA-kulcs</span><select id="afa-k"><option value="27">27 %</option><option value="18">18 %</option><option value="5">5 %</option><option value="0">0 % (pl. vényköteles gyógyszer)</option></select></label></div>') +
      '<div id="afa-out"></div>';
    function calc() {
      var a = num(el, 'afa-ar'), k = parseFloat(el.querySelector('#afa-k').value) / 100, n, b;
      if (mode === 'netto') { n = a; b = a * (1 + k); } else { b = a; n = a / (1 + k); }
      el.querySelector('#afa-out').innerHTML = rows([[S.t('Nettó ár'), ft(n)], [S.t('ÁFA (') + Math.round(k * 100) + ' %)', ft(b - n)], [S.t('<b>Bruttó ár</b>'), '<b>' + ft(b) + '</b>', 'sum']]) +
        S.t('<p class="w-help" style="margin-top:8px">Képlet: <code>bruttó = nettó × ') + S.fmtNum((1 + k), 2, 'fix') + S.t('</code> · <code>nettó = bruttó ÷ ') + S.fmtNum((1 + k), 2, 'fix') + '</code>. ' +
        (k > 0 ? S.t('Figyeld meg: a bruttó árban lévő áfa <b>') + S.fmtNum((k / (1 + k) * 100), 1, 'fix') + S.t(' %</b>, nem ') + Math.round(k * 100) + S.t(' %! (Gyakori hiba a bruttóból egyszerűen ') + Math.round(k * 100) + S.t(' %-ot levonni.)') : '') + '</p>';
    }
    el.querySelector('#afa-mode').addEventListener('click', function (e) {
      var b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m;
      el.querySelectorAll('#afa-mode button').forEach(function (x) { x.classList.toggle('on', x === b); }); calc();
    });
    el.querySelectorAll('input,select').forEach(function (i) { i.addEventListener('input', calc); });
    calc();
  });

  /* ---------- bruttó → nettó bér ---------- */
  S.addWidget('berkalkulator', function (el) {
    el.innerHTML = head(S.t('Bérkalkulátor: bruttóból nettó'), S.t('A munkaszerződésben a **bruttó** bér áll; ebből vonják le a személyi jövedelemadót (**SZJA, 15 %**) és a társadalombiztosítási járulékot (**TB-járulék, 18,5 %**). A munkáltató ezen felül **szociális hozzájárulási adót** (**13 %**) fizet. A kulcsok a 2026-os szabályok szerintiek, de átírhatók; a pontos kedvezményekről mindig a NAV oldala a mérvadó.')) +
      '<div class="pw-grid">' + field('b-br', S.t('Havi bruttó bér'), 400000, 'Ft') + field('b-szja', 'SZJA', 15, '%') + field('b-tb', S.t('TB-járulék'), 18.5, '%') + field('b-szo', S.t('Szocho (munkáltató)'), 13, '%') + '</div>' +
      S.t('<label class="pw-chk"><input type="checkbox" id="b-25"> 25 év alatti vagyok (SZJA-mentesség)</label>') +
      '<div id="b-cap" class="pw-grid" hidden>' + field('b-plafon', S.t('A mentesség havi felső határa'), '', 'Ft', S.t(' placeholder="2026: kb. 715 765 Ft – ellenőrizd a NAV-on"')) + '</div>' +
      '<div class="pw-grid">' + field('b-csk', S.t('Családi kedvezmény (havi adóalap-csökkentés, ha jár)'), 0, 'Ft') + '</div>' +
      '<div id="b-out"></div>';
    function calc() {
      var br = num(el, 'b-br'), szja = num(el, 'b-szja') / 100, tb = num(el, 'b-tb') / 100, szo = num(el, 'b-szo') / 100;
      var young = el.querySelector('#b-25').checked; el.querySelector('#b-cap').hidden = !young;
      var cap = num(el, 'b-plafon'), csk = num(el, 'b-csk');
      var adoalap = young ? (cap > 0 ? Math.max(0, br - cap) : 0) : br;
      var szjaFt = Math.max(0, (adoalap - csk) * szja);
      var csRest = Math.max(0, csk - adoalap); /* a fel nem használt kedvezmény a járulékból is érvényesíthető (családi járulékkedvezmény) */
      var tbFt = Math.max(0, br * tb - csRest * szja);
      var net = br - szjaFt - tbFt, cost = br * (1 + szo);
      el.querySelector('#b-out').innerHTML = rows([
        [S.t('Bruttó bér'), ft(br)],
        ['− SZJA (' + pc(szja) + ' %' + (young ? S.t(', 25 év alatti mentességgel') : '') + ')', ft(szjaFt)],
        [S.t('− TB-járulék (') + pc(tb) + ' %)', ft(tbFt)],
        [S.t('<b>Nettó (kézhez kapott) bér</b>'), '<b>' + ft(net) + '</b>', 'sum'],
        [S.t('A munkáltató teljes költsége (bruttó + ') + pc(szo) + S.t(' % szocho)'), ft(cost), 'muted']
      ]) + '<div class="pw-bar"><i style="width:' + (cost ? net / cost * 100 : 0) + S.t('%;background:#22c55e" title="nettó"></i><i style="width:') + (cost ? (szjaFt + tbFt) / cost * 100 : 0) + S.t('%;background:#f59e0b" title="levonások"></i><i style="width:') + (cost ? (cost - br) / cost * 100 : 0) + '%;background:#94a3b8" title="szocho"></i></div>' +
        S.t('<p class="w-help">🟩 neked marad · 🟧 tőled levont adó és járulék · ⬜ a munkáltató által fizetett adó. A munkáltató összköltségének kb. <b>') + (cost ? Math.round(net / cost * 100) : 0) + S.t(' %</b>-a jut el hozzád. ') +
        (young ? S.t('A 25 év alattiak mentessége egy havi felső határig jár (az előző év júliusi átlagkeresetéhez kötve): e fölött a résznek már van SZJA-ja. A TB-járulékot ők is fizetik.') : '') + '</p>';
    }
    el.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', calc); i.addEventListener('change', calc); });
    calc();
  });

  /* ---------- megtakarítás: kamatos kamat + infláció ---------- */
  S.addWidget('megtakaritas', function (el) {
    el.innerHTML = head(S.t('Megtakarítás-tervező'), S.t('Mennyi lesz a havonta félretett pénzed, ha kamatozik? Az **infláció** közben csökkenti a pénz vásárlóerejét, ezért a „mai pénzben” mért értéket is kiszámoljuk. (Egyszerűsített modell: havi befizetés, éves kamat havi tőkésítéssel, adó és díjak nélkül.)')) +
      '<div class="pw-grid">' + field('m-kezd', S.t('Kezdő összeg'), 0, 'Ft') + field('m-havi', S.t('Havi befizetés'), 10000, 'Ft') + field('m-ev', S.t('Időtartam'), 10, S.t('év')) +
      field('m-kamat', S.t('Éves hozam (kamat)'), 6, '%') + field('m-inf', S.t('Éves infláció'), 4, '%') + '</div><div id="m-out"></div><svg class="w-svg pw-chart" id="m-svg" viewBox="0 0 400 160"></svg>';
    function calc() {
      var p = num(el, 'm-kezd'), m = num(el, 'm-havi'), y = Math.min(60, Math.max(0, Math.round(num(el, 'm-ev')))), r = num(el, 'm-kamat') / 100 / 12, inf = num(el, 'm-inf') / 100;
      var bal = p, paid = p, pts = [[0, p, p]];
      for (var i = 1; i <= y * 12; i++) { bal = bal * (1 + r) + m; paid += m; if (i % 12 === 0) pts.push([i / 12, bal, paid]); }
      var real = bal / Math.pow(1 + inf, y);
      el.querySelector('#m-out').innerHTML = rows([[S.t('Befizetett összeg'), ft(paid)], [S.t('Kamat / hozam'), ft(bal - paid)], [S.t('<b>Egyenleg ') + y + S.t(' év múlva</b>'), '<b>' + ft(bal) + '</b>', 'sum'],
        [S.t('Ugyanez mai pénzben (inflációval)'), ft(real), 'muted']]) +
        '<p class="w-help">' + (real < paid ? S.t('⚠️ Ha a hozam nem éri el az inflációt, a megtakarítás vásárlóereje <b>csökken</b> – ezért nem elég a „párnacihában” tartani.') : S.t('A kamatos kamat az idő múlásával egyre gyorsabban dolgozik: a görbe nem egyenes, hanem felfelé hajlik.')) + '</p>';
      var max = Math.max.apply(null, pts.map(function (q) { return q[1]; })) || 1, W = 400, H = 150;
      function line(idx, color) { return '<polyline fill="none" stroke="' + color + '" stroke-width="2.5" points="' + pts.map(function (q) { return (y ? q[0] / y * (W - 10) + 5 : 5) + ',' + (H - q[idx] / max * (H - 10)); }).join(' ') + '"/>'; }
      el.querySelector('#m-svg').innerHTML = '<line x1="5" y1="' + H + '" x2="' + (W - 5) + '" y2="' + H + '" stroke="var(--line)"/>' + line(2, '#94a3b8') + line(1, '#22c55e') +
        S.t('<text x="8" y="14" font-size="11" class="svg-text">— egyenleg (zöld) · befizetés (szürke)</text>');
    }
    el.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', calc); });
    calc();
  });
})();

/* ---------- 🏋️ Edzésterhelés-kalkulátor (sRPE, monotónia, megterhelés, akut:krónikus arány) ---------- */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var DAYS = [S.t('Hétfő'), 'Kedd', 'Szerda', S.t('Csütörtök'), S.t('Péntek'), 'Szombat', S.t('Vasárnap')];
  S.addWidget('terheles', function (el) {
    var st = S.store.get('terheles', { d: [[60, 5], [0, 0], [75, 7], [45, 3], [0, 0], [90, 8], [0, 0]], prev: [1500, 1600, 1550] });
    el.innerHTML = S.t('<div class="w-title">🏋️ Edzésterhelés-kalkulátor (sRPE)</div>') +
      S.t('<p class="w-help">Minden edzés után a sportoló megmondja, mennyire volt nehéz egy 0–10-es skálán (<b>RPE</b>, megélt megerőltetés). ') +
      S.t('Az edzés terhelése: <code>sRPE = időtartam (perc) × RPE</code> (Foster módszere). Írd be a heti edzéseket és az előző 3 hét összterhelését!</p>') +
      S.t('<div class="tl-grid"><div><b>Ez a hét</b><table class="pw-table"><tbody>') + DAYS.map(function (d, i) {
        return '<tr><td>' + d + '</td><td><input type="number" min="0" max="400" data-m="' + i + '" value="' + st.d[i][0] + '" aria-label="' + d + S.t(' perc"> perc</td><td>RPE <input type="number" min="0" max="10" data-r="') + i + '" value="' + st.d[i][1] + '" aria-label="' + d + ' RPE"></td></tr>';
      }).join('') + '</tbody></table></div>' +
      S.t('<div><b>Előző hetek összterhelése (AU)</b>') + [3, 2, 1].map(function (w, i) { return '<label class="pw-f"><span>' + w + S.t(' héttel ezelőtt</span><input type="number" min="0" data-p="') + i + '" value="' + st.prev[i] + '"></label>'; }).join('') +
      '<div id="tl-out"></div></div></div>' +
      S.t('<p class="w-help" style="margin-top:8px"><small>⚠️ Fontos: ezek a mutatók <b>tájékoztató jellegűek</b>. Az akut:krónikus arány (ACWR) sérüléskockázattal való kapcsolata a kutatásokban vitatott, ezért csak egy jelzés a sok közül. Mindig figyeld a sportoló közérzetét, alvását, fájdalmait – és kétség esetén kérdezz orvost vagy gyógytornászt.</small></p>');
    function calc() {
      var loads = DAYS.map(function (d, i) {
        var mm = +el.querySelector('[data-m="' + i + '"]').value || 0, rr = Math.max(0, Math.min(10, +el.querySelector('[data-r="' + i + '"]').value || 0));
        st.d[i] = [mm, rr]; return mm * rr;
      });
      st.prev = [0, 1, 2].map(function (i) { return +el.querySelector('[data-p="' + i + '"]').value || 0; });
      S.store.set('terheles', st);
      var week = loads.reduce(function (a, b) { return a + b; }, 0), mean = week / 7;
      var sd = Math.sqrt(loads.reduce(function (a, x) { return a + (x - mean) * (x - mean); }, 0) / 7);
      var mono = sd ? mean / sd : 0, strain = week * mono;
      var chronic = (st.prev[0] + st.prev[1] + st.prev[2] + week) / 4, acwr = chronic ? week / chronic : 0;
      var zone = acwr === 0 ? ['–', ''] : acwr < 0.8 ? [S.t('alacsony (lehet, hogy kevés az inger)'), 'warn'] : acwr <= 1.3 ? [S.t('a gyakran ajánlott sávban (kb. 0,8–1,3)'), 'ok'] : acwr <= 1.5 ? [S.t('emelkedett: hirtelen nőtt a terhelés'), 'warn'] : [S.t('nagy ugrás: érdemes visszavenni'), 'bad'];
      el.querySelector('#tl-out').innerHTML = '<table class="pw-table"><tbody>' +
        S.t('<tr><td>Heti terhelés</td><td><b>') + Math.round(week) + ' AU</b></td></tr>' +
        S.t('<tr><td>Napi átlag</td><td>') + Math.round(mean) + ' AU</td></tr>' +
        S.t('<tr><td>Monotónia (átlag ÷ szórás)</td><td>') + (sd ? S.fmtNum(mono, 2, 'fix') : '–') + (mono > 2 ? ' ⚠️' : '') + '</td></tr>' +
        S.t('<tr><td>Megterhelés (strain)</td><td>') + Math.round(strain) + ' AU</td></tr>' +
        S.t('<tr class="sum"><td>Akut:krónikus arány (ACWR)</td><td><b class="tl-') + zone[1] + '">' + (acwr ? S.fmtNum(acwr, 2, 'fix') : '–') + '</b></td></tr></tbody></table>' +
        '<p class="w-help">ACWR: ' + esc(zone[0]) + '. ' + (mono > 2 ? S.t('A <b>monotónia magas</b>: túl egyformák a napok – a kemény és könnyű napok váltogatása segíti a regenerációt. ') : '') +
        S.t('A heti terhelést érdemes fokozatosan növelni; a hirtelen nagy ugrás a legkockázatosabb.</p>') +
        '<div class="tl-bars">' + loads.map(function (x, i) { var mx = Math.max.apply(null, loads) || 1; return '<div><span style="height:' + Math.round(x / mx * 100) + '%"></span><small>' + DAYS[i].slice(0, 2) + '</small></div>'; }).join('') + '</div>';
    }
    el.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', calc); });
    calc();
  });
})();
