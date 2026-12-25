/* MiTudi – 💼 Személyes pénzügyi terv és 🏡 fenntartható háztartás (#/penzterv, #/penzterv/<eszkoz>)
 *   koltsegvetes – saját havi költségvetés, 50/30/20 összevetés, CSV export/import
 *   celok        – megtakarítási célok: határidő → havi összeg, haladás, kamatos kamat
 *   nyugdij      – nyugdíj-előtakarékosság (ÖNYP, NYESZ, nyugdíjbiztosítás, 20% adójóváírás)
 *   hitelek      – 2–4 hitelajánlat összehasonlítása, THM, előtörlesztés
 *   energia      – áram- és gázszámla a rezsicsökkentett sávval, fogyasztók, tippek
 *   napelem      – napelem-megtérülés (szaldó vagy bruttó elszámolás)
 *   szigeteles   – hőszigetelés: U-érték, hőfokhíd → megtakarítás Ft-ban, megtérülés
 * A számoló függvények (STUDIE.penzterv) DOM nélkül is futnak: node tools/penzterv-teszt.js
 * Tárolás: STUDIE.store, kulcsok: penzterv.<eszkoz>. Minden eredmény tájékoztató jellegű. */
(function () {
  'use strict';
  var S = window.STUDIE = window.STUDIE || {};

  /* =====================================================================
   * 1. Számolás (tiszta függvények)
   * ===================================================================== */
  var P = {};
  /* Alapértékek – 2026-os magyar szabályok és tájékoztató árak; a felületen mind átírható. */
  P.DEF = {
    nyugdijkorhatar: 65,                 /* 1957-ben vagy később születetteknek */
    jovairas: { onyp: 150000, nyesz: 100000, bizt: 130000, egyutt: 280000, arany: 0.2 },
    aram: { L: 2523, p1: 36, p2: 70.1 }, /* kWh/év; Ft/kWh bruttó, kerekítve */
    gaz: { L: 1729, p1: 102, p2: 767 },  /* m³/év (63 645 MJ); Ft/m³ bruttó, kerekítve */
    gazKwh: 9.5,                         /* 1 m³ földgáz fűtőértéke ≈ 34 MJ ≈ 9,5 kWh */
    hofokhid: 3128,                      /* 75 081 hK/év ÷ 24 (20 °C belső, 12 °C határ) */
    napHozam: 1150,                      /* kWh/kWp/év, jó tájolás, Magyarország */
    visszwatt: 5                         /* Ft/kWh, bruttó elszámolás, tájékoztató */
  };
  function num(x, d) { x = typeof x === 'number' ? x : parseFloat(String(x == null ? '' : x).replace(/\s/g, '').replace(',', '.')); return isFinite(x) ? x : (d || 0); }

  /* ---------- havi költségvetés ---------- */
  P.TIPUS = { need: S.t('Szükséglet'), want: S.t('Igény'), save: S.t('Megtakarítás') };
  P.budget = function (income, items) {
    var r = { income: num(income), need: 0, want: 0, save: 0 };
    (items || []).forEach(function (it) { var v = Math.max(0, num(it.v)); if (r[it.t] != null) r[it.t] += v; });
    r.spent = r.need + r.want + r.save;
    r.rest = r.income - r.spent;
    var base = r.income > 0 ? r.income : (r.spent || 1);
    r.share = { need: r.need / base, want: r.want / base, save: r.save / base };
    r.target = { need: 0.5 * r.income, want: 0.3 * r.income, save: 0.2 * r.income };
    r.diff = { need: r.need - r.target.need, want: r.want - r.target.want, save: r.save - r.target.save };
    r.saveRate = r.income > 0 ? (r.save + Math.max(0, r.rest)) / r.income : 0;
    return r;
  };
  function csvCell(s) { s = String(s); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  P.csvOut = function (st) {
    var L = [S.t('Kategória;Típus;Összeg (Ft/hó)'), csvCell(S.t('Nettó jövedelem')) + S.t(';Bevétel;') + Math.round(num(st.inc))];
    (st.items || []).forEach(function (it) { L.push(csvCell(it.n) + ';' + P.TIPUS[it.t] + ';' + Math.round(num(it.v))); });
    return '﻿' + L.join('\r\n') + '\r\n';
  };
  function splitCsv(line, sep) {
    var out = [], cur = '', q = false;
    for (var i = 0; i < line.length; i++) {
      var c = line.charAt(i);
      if (q) { if (c === '"') { if (line.charAt(i + 1) === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === sep) { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur);
    return out.map(function (x) { return x.trim(); });
  }
  P.csvIn = function (text) {
    var lines = String(text || '').replace(/^﻿/, '').split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (!lines.length) throw new Error(S.t('Üres a fájl.'));
    var sep = lines[0].indexOf(';') >= 0 ? ';' : (lines[0].indexOf('\t') >= 0 ? '\t' : ',');
    var st = { inc: 0, items: [] }, incSeen = false;
    lines.forEach(function (l, i) {
      var c = splitCsv(l, sep);
      if (c.length < 2) return;
      var amount = c.length >= 3 ? c[2] : c[1], typ = (c.length >= 3 ? c[1] : '').toLowerCase();
      var v = parseFloat(String(amount).replace(/[\s ]/g, '').replace(/ft$/i, '').replace(',', '.'));
      if (!isFinite(v)) { if (i === 0) return; throw new Error((i + 1) + S.t('. sor: az összeg nem szám („') + amount + '”).'); }
      var t = /bev|jöv|income/.test(typ) || (!typ && /jövedelem|bevétel/i.test(c[0])) ? 'inc' :
        /megt|save|tartal|befekt/.test(typ) ? 'save' : /igény|igeny|want/.test(typ) ? 'want' : 'need';
      if (t === 'inc') { st.inc += v; incSeen = true; } else st.items.push({ n: c[0] || S.t('Tétel'), t: t, v: Math.max(0, v) });
    });
    if (!st.items.length && !incSeen) throw new Error(S.t('Nem találtam tételeket. Formátum: Kategória;Típus;Összeg'));
    return st;
  };

  /* ---------- megtakarítási cél ---------- */
  P.monthsUntil = function (ym, now) {
    var m = /^(\d{4})-(\d{1,2})/.exec(String(ym || '')); if (!m) return 0;
    now = now || new Date();
    return (+m[1] - now.getFullYear()) * 12 + (+m[2] - 1 - now.getMonth());
  };
  /* havi befizetés hónap végén, havi kamatjóváírás (évi névleges kamat / 12) */
  P.goal = function (target, saved, months, rYear) {
    target = num(target); saved = Math.max(0, num(saved)); months = Math.round(num(months)); var i = num(rYear) / 100 / 12;
    var r = { target: target, saved: saved, months: months, progress: target > 0 ? Math.min(1, saved / target) : 0, missing: Math.max(0, target - saved) };
    if (saved >= target) { r.monthly = 0; r.done = true; }
    else if (months <= 0) { r.monthly = r.missing; r.late = true; }
    else {
      var g = Math.pow(1 + i, months), need = target - saved * g;
      r.monthly = need <= 0 ? 0 : (i > 0 ? need * i / (g - 1) : need / months);
    }
    r.paid = r.late || r.done ? r.missing : r.monthly * Math.max(0, months);
    r.interest = Math.max(0, r.done || r.late ? 0 : target - saved - r.paid);
    r.path = [saved];
    var b = saved;
    for (var k = 1; k <= Math.max(0, months); k++) { b = b * (1 + i) + r.monthly; r.path.push(b); }
    return r;
  };

  /* ---------- nyugdíj ---------- */
  P.retireAge = function () { return P.DEF.nyugdijkorhatar; };
  P.credit = function (y) { /* y: éves befizetések { onyp, nyesz, bizt } */
    var J = P.DEF.jovairas;
    var a = Math.min(J.arany * num(y.onyp), J.onyp), b = Math.min(J.arany * num(y.nyesz), J.nyesz), c = Math.min(J.arany * num(y.bizt), J.bizt);
    return { onyp: a, nyesz: b, bizt: c, sum: Math.min(a + b + c, J.egyutt), capped: a + b + c > J.egyutt };
  };
  /* o: { age, retire, onyp, nyesz, bizt, egyeb (havi Ft), ret, infl (%/év), szja (bool), payYears } */
  P.pension = function (o) {
    var years = Math.max(0, Math.round(num(o.retire, 65) - num(o.age))), ret = num(o.ret) / 100, inf = num(o.infl) / 100;
    var i = Math.pow(1 + ret, 1 / 12) - 1, mPay = num(o.onyp) + num(o.nyesz) + num(o.bizt) + num(o.egyeb);
    var cr = o.szja === false ? { sum: 0, onyp: 0, nyesz: 0, bizt: 0, capped: false } : P.credit({ onyp: 12 * num(o.onyp), nyesz: 12 * num(o.nyesz), bizt: 12 * num(o.bizt) });
    var bal = 0, own = 0, credits = 0, path = [{ y: 0, bal: 0, real: 0, own: 0 }];
    for (var y = 1; y <= years; y++) {
      for (var m = 0; m < 12; m++) { bal = bal * (1 + i) + mPay; own += mPay; }
      bal += cr.sum; credits += cr.sum;   /* egyszerűsítés: a jóváírás az év végén érkezik */
      path.push({ y: y, bal: bal, real: bal / Math.pow(1 + inf, y), own: own });
    }
    var real = bal / Math.pow(1 + inf, years);
    var rr = (1 + ret) / (1 + inf) - 1, ri = Math.pow(1 + rr, 1 / 12) - 1, n = Math.max(1, Math.round(num(o.payYears, 20) * 12));
    var monthlyOut = Math.abs(ri) < 1e-12 ? real / n : real * ri / (1 - Math.pow(1 + ri, -n));
    return { years: years, final: bal, real: real, own: own, credits: credits, gain: bal - own - credits, yearCredit: cr, monthlyOut: monthlyOut, path: path, monthly: mPay };
  };

  /* ---------- hitel ---------- */
  P.pmt = function (H, rYear, n) {
    H = num(H); n = Math.max(1, Math.round(num(n))); var i = num(rYear) / 100 / 12;
    return i === 0 ? H / n : H * i / (1 - Math.pow(1 + i, -n));
  };
  /* éves THM: H − egyszeri díjak = Σ (részlet + havi díj) / (1 + THM)^(t/12) – felezéssel */
  P.thm = function (netIn, pay, n) {
    function pv(x) { var s = 0, d = Math.pow(1 + x, 1 / 12); var f = 1; for (var t = 1; t <= n; t++) { f /= d; s += pay * f; } return s; }
    if (!(netIn > 0) || !(pay > 0)) return NaN;
    if (pv(0) < netIn) return pv(-0.5) < netIn ? NaN : bisect(-0.5, 0);
    return bisect(0, 20);
    function bisect(lo, hi) { for (var k = 0; k < 200; k++) { var mid = (lo + hi) / 2; if (pv(mid) > netIn) lo = mid; else hi = mid; } return (lo + hi) / 2; }
  };
  /* o: { H, r (%/év), n (hó), fee0 (egyszeri Ft), feeM (havi Ft) } */
  P.loan = function (o) {
    var H = num(o.H), n = Math.max(1, Math.round(num(o.n))), i = num(o.r) / 100 / 12, pay = P.pmt(H, o.r, n);
    var fee0 = num(o.fee0), feeM = num(o.feeM), bal = H, interest = 0, sched = [H];
    for (var t = 1; t <= n; t++) { var k = bal * i; interest += k; bal = bal + k - pay; if (Math.abs(bal) < 1e-6) bal = 0; sched.push(Math.max(0, bal)); }
    var total = pay * n + fee0 + feeM * n;
    return { pay: pay, payAll: pay + feeM, n: n, interest: interest, fees: fee0 + feeM * n, total: total, extra: total - H, thm: P.thm(H - fee0, pay + feeM, n), sched: sched };
  };
  /* előtörlesztés az m. részlet után: E Ft, díj f %; mode 'rov' = futamidő rövidül, 'kis' = részlet csökken */
  P.prepay = function (o) {
    var H = num(o.H), n = Math.max(1, Math.round(num(o.n))), i = num(o.r) / 100 / 12, pay = P.pmt(H, o.r, n);
    var m = Math.max(0, Math.min(n - 1, Math.round(num(o.m)))), bal = H;
    for (var t = 0; t < m; t++) bal = bal * (1 + i) - pay;
    var E = Math.max(0, Math.min(num(o.E), bal)), fee = E * num(o.f) / 100, after = bal - E, rem = n - m;
    var intBefore = pay * rem - bal;   /* hátralévő kamat előtörlesztés nélkül */
    var r = { bal: bal, E: E, fee: fee, after: after, oldPay: pay, oldRem: rem };
    if (o.mode === 'kis') {
      r.newPay = after > 0 ? P.pmt(after, o.r, rem) : 0; r.newRem = after > 0 ? rem : 0;
      r.intAfter = r.newPay * rem - after;
    } else {
      var b = after, k = 0, paid = 0;
      while (b > 1e-6 && k < 10000) { var kam = b * i, p = Math.min(pay, b + kam); b = b + kam - p; paid += p; k++; }
      r.newPay = pay; r.newRem = k; r.intAfter = paid - after;
    }
    r.saved = intBefore - r.intAfter; r.net = r.saved - fee;
    return r;
  };

  /* ---------- energia ---------- */
  P.tier = function (c, L, p1, p2) { c = Math.max(0, num(c)); L = Math.max(0, num(L)); return Math.min(c, L) * num(p1) + Math.max(0, c - L) * num(p2); };
  P.marginal = function (c, L, p1, p2) { return num(c) < num(L) ? num(p1) : num(p2); };
  P.device = function (W, h, d) { return num(W) * num(h) * num(d) / 1000; };
  /* víz melegítése: 1 liter 1 K-nel = 1,163 Wh */
  P.waterKwh = function (liter, dT) { return num(liter) * num(dT) * 1.163 / 1000; };
  P.energy = function (o) {
    var a = P.tier(o.aram, o.aramL, o.aramP1, o.aramP2), g = P.tier(o.gaz, o.gazL, o.gazP1, o.gazP2);
    return {
      aramFt: a, gazFt: g, total: a + g, monthly: (a + g) / 12,
      aramAvg: num(o.aram) > 0 ? a / num(o.aram) : 0, gazAvg: num(o.gaz) > 0 ? g / num(o.gaz) : 0,
      aramM: P.marginal(o.aram, o.aramL, o.aramP1, o.aramP2), gazM: P.marginal(o.gaz, o.gazL, o.gazP1, o.gazP2),
      aramOver: Math.max(0, num(o.aram) - num(o.aramL)), gazOver: Math.max(0, num(o.gaz) - num(o.gazL))
    };
  };
  /* megtakarítás Ft-ban, ha a fogyasztás d egységgel csökken (a sávhatárt is figyelembe véve) */
  P.saveFt = function (c, d, L, p1, p2) { return P.tier(c, L, p1, p2) - P.tier(Math.max(0, num(c) - num(d)), L, p1, p2); };

  /* ---------- napelem ---------- */
  /* o: { kwp, hozam, ar, fogy, onf (%), mod 'szaldo'|'brutto', L, p1, p2, sell, degr (%/év), drag (%/év áremelkedés), ev } */
  P.solarYear = function (o, y) {
    var prod = num(o.kwp) * num(o.hozam) * Math.pow(1 - num(o.degr) / 100, y - 1), fogy = num(o.fogy), k = Math.pow(1 + num(o.drag) / 100, y - 1);
    var p1 = num(o.p1) * k, p2 = num(o.p2) * k, base = P.tier(fogy, o.L, p1, p2), bill, inc, self, fed;
    if (o.mod === 'szaldo') {
      var net = fogy - prod; bill = net > 0 ? P.tier(net, o.L, p1, p2) : 0; inc = net < 0 ? -net * num(o.sell) : 0; self = Math.min(prod, fogy); fed = Math.max(0, prod - fogy);
    } else {
      self = Math.min(prod * num(o.onf) / 100, fogy); fed = prod - self; bill = P.tier(fogy - self, o.L, p1, p2); inc = fed * num(o.sell);
    }
    return { prod: prod, base: base, bill: bill, inc: inc, self: self, fed: fed, saving: base - bill + inc };
  };
  P.solar = function (o) {
    var Y = Math.max(1, Math.round(num(o.ev, 25))), cost = num(o.ar), cum = -cost, flow = [-cost], payback = null, years = [];
    for (var y = 1; y <= Y; y++) {
      var r = P.solarYear(o, y), prev = cum; cum += r.saving; flow.push(cum); years.push(r);
      if (payback == null && cum >= 0 && r.saving > 0) payback = y - 1 + (-prev) / r.saving;
    }
    return { first: years[0], years: years, flow: flow, payback: payback, net: cum, cost: cost };
  };

  /* ---------- hőszigetelés ---------- */
  P.uNew = function (U0, dCm, lam) { U0 = num(U0); var R = num(dCm) / 100 / num(lam, 1); return U0 > 0 ? 1 / (1 / U0 + (isFinite(R) ? R : 0)) : 0; };
  /* o: { A, U0, d (cm), lam, hdd (K·nap), futes 'gaz'|'villany'|'hoszi', eta (%), cop, price (Ft/egység), ar (Ft/m²),
   *      gáznál opcionálisan: gc (jelenlegi m³/év), gL, gp1, gp2 (kétsávos ár) } */
  P.insul = function (o) {
    var U1 = P.uNew(o.U0, o.d, o.lam), dU = num(o.U0) - U1, kwh = dU * num(o.A) * num(o.hdd) * 24 / 1000;
    var unit, fuel;
    if (o.futes === 'gaz') { fuel = kwh / (P.DEF.gazKwh * num(o.eta, 90) / 100); unit = 'm³'; }
    else if (o.futes === 'hoszi') { fuel = kwh / Math.max(0.5, num(o.cop, 3.5)); unit = 'kWh'; }
    else { fuel = kwh; unit = 'kWh'; }
    /* gáznál, ha megadták a jelenlegi fogyasztást, a megspórolt m³ a kétsávos ár „tetejéről” jön le */
    var ft = o.futes === 'gaz' && num(o.gc) > 0 ? P.saveFt(o.gc, fuel, o.gL, o.gp1, o.gp2) : fuel * num(o.price), cost = num(o.A) * num(o.ar);
    return { U1: U1, dU: dU, pct: num(o.U0) > 0 ? dU / num(o.U0) : 0, kwh: kwh, fuel: fuel, unit: unit, ft: ft, cost: cost, payback: ft > 0 ? cost / ft : Infinity,
      lossBefore: num(o.U0) * num(o.A) * num(o.hdd) * 24 / 1000, lossAfter: U1 * num(o.A) * num(o.hdd) * 24 / 1000 };
  };

  S.penzterv = P;

  /* =====================================================================
   * 2. Felület (csak böngészőben)
   * ===================================================================== */
  if (typeof document === 'undefined' || !S.addRoute) return;
  var esc = S.esc;
  function uni() { return S.level === 'egyetem'; }
  function grp(n) { return String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function ft(n) { return isFinite(n) ? (Math.round(n) < 0 ? '−' : '') + grp(n) + ' Ft' : '–'; }
  function nf(x, d) { if (!isFinite(x)) return '–'; var s = Math.abs(x).toFixed(d == null ? 1 : d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return (x < 0 && Math.abs(x) >= Math.pow(10, -(d == null ? 1 : d)) / 2 ? '−' : '') + s.join(','); }
  function pc(x, d) { return nf(x * 100, d == null ? 1 : d) + ' %'; }
  function short(n) { var a = Math.abs(n), s = n < 0 ? '−' : ''; if (a >= 1e6) return s + nf(a / 1e6, a >= 1e7 ? 0 : 1) + ' M'; if (a >= 1e3) return s + Math.round(a / 1e3) + ' e'; return s + Math.round(a); }
  function yrs(x) { if (x == null || !isFinite(x)) return S.t('nem térül meg'); return nf(x, 1) + S.t(' év'); }
  function load(id, def) { var v = S.store.get('penzterv.' + id, null); if (!v || typeof v !== 'object') return JSON.parse(JSON.stringify(def)); Object.keys(def).forEach(function (k) { if (v[k] === undefined) v[k] = JSON.parse(JSON.stringify(def[k])); }); return v; }
  function save(id, v) { S.store.set('penzterv.' + id, v); }

  function fld(k, label, val, unit, o) {
    o = o || {};
    return '<label class="pw-f"><span>' + esc(label) + '</span><span class="pw-in"><input data-k="' + k + '" type="number" inputmode="decimal"' +
      (o.step != null ? ' step="' + o.step + '"' : '') + (o.min != null ? ' min="' + o.min + '"' : '') + (o.max != null ? ' max="' + o.max + '"' : '') +
      ' value="' + esc(String(val)) + '"><small>' + esc(unit || '') + '</small></span>' + (o.hint ? '<small class="pt-hint">' + o.hint + '</small>' : '') + '</label>';
  }
  function sel(k, label, opts, cur) {
    return '<label class="pw-f"><span>' + esc(label) + '</span><select data-k="' + k + '">' + opts.map(function (x) {
      return '<option value="' + esc(x[0]) + '"' + (String(x[0]) === String(cur) ? ' selected' : '') + '>' + esc(x[1]) + '</option>';
    }).join('') + '</select></label>';
  }
  function chk(k, label, on) { return '<label class="pw-chk"><input type="checkbox" data-k="' + k + '"' + (on ? ' checked' : '') + '> ' + label + '</label>'; }
  function readInto(root, st) {
    root.querySelectorAll('[data-k]').forEach(function (i) {
      var k = i.dataset.k;
      if (i.type === 'checkbox') st[k] = i.checked;
      else if (i.type === 'number') st[k] = num(i.value, 0);
      else st[k] = i.value;
    });
    return st;
  }
  function stats(list) { return '<div class="w-res pt-stats">' + list.map(function (x) { return '<div' + (x[2] ? ' class="' + x[2] + '"' : '') + '><small>' + esc(x[0]) + '</small><b>' + x[1] + '</b></div>'; }).join('') + '</div>'; }
  function table(head, rows, cls) {
    return '<div class="pt-tw"><table class="pt-table ' + (cls || '') + '">' + (head ? '<thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead>' : '') +
      '<tbody>' + rows.map(function (r) { return '<tr' + (r.cls ? ' class="' + r.cls + '"' : '') + '>' + (r.cells || r).map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function how() { return S.t('<details class="pt-how"><summary>🧮 Hogyan számoltuk?</summary><div data-how></div></details>'); }
  function disc(extra) { return S.t('<p class="pt-disc">⚠️ <b>Tájékoztató jellegű számítás</b>, egyszerűsített modellel. ') + (extra || S.t('A valós összegek eltérhetnek – döntés előtt kérj pontos ajánlatot, és nézd meg az aktuális szabályokat.')) + '</p>'; }
  function links(list) { return S.t('<div class="pt-links"><b>🔗 Kapcsolódó</b><div class="row">') + list.map(function (l) { return '<a class="btn sm" href="' + l[0] + '">' + esc(l[1]) + '</a>'; }).join('') + '</div></div>'; }
  function code(s) { return '<code>' + esc(s) + '</code>'; }

  /* ---------- vonaldiagram (SVG) ----------
   * sp = { xs: [...], series: [{ name, vals, c: 1..4, dash }], fy, fx, h, zero, hline: { v, label } } */
  function niceStep(x) { if (!(x > 0)) return 1; var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
  function lineChart(host, sp) {
    var W = Math.max(300, Math.round(host.clientWidth || 600)), H = sp.h || 240, L = 54, R = 12, T = 12, B = 30, pw = W - L - R, ph = H - T - B;
    var xs = sp.xs, n = xs.length, all = [];
    sp.series.forEach(function (s) { s.vals.forEach(function (v) { if (isFinite(v)) all.push(v); }); });
    if (sp.zero !== false) all.push(0);
    if (sp.hline && isFinite(sp.hline.v)) all.push(sp.hline.v); else if (sp.hline) sp.hline = null;
    var mn = Math.min.apply(null, all), mx = Math.max.apply(null, all);
    if (mx === mn) mx = mn + 1;
    var st = niceStep((mx - mn) / 4), lo = Math.floor(mn / st) * st, hi = Math.ceil(mx / st) * st;
    var x0 = xs[0], x1 = xs[n - 1] === x0 ? x0 + 1 : xs[n - 1];
    function X(v) { return L + (v - x0) / (x1 - x0) * pw; }
    function Y(v) { return T + ph - (v - lo) / (hi - lo) * ph; }
    var s = '';
    for (var v = lo; v <= hi + st / 2; v += st) s += '<line class="' + (Math.abs(v) < st / 1e6 ? 'pt-zero' : 'pt-grid') + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/><text class="pt-ax" x="' + (L - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end">' + esc((sp.fy || short)(v)) + '</text>';
    var tick = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(pw / 56))));
    for (var i = 0; i < n; i += tick) s += '<text class="pt-ax" x="' + X(xs[i]).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle">' + esc((sp.fx || String)(xs[i])) + '</text>';
    if (sp.hline) s += '<line class="pt-hl" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(sp.hline.v).toFixed(1) + '" y2="' + Y(sp.hline.v).toFixed(1) + '"/><text class="pt-ax pt-hlt" x="' + (W - R - 4) + '" y="' + (Y(sp.hline.v) - 5).toFixed(1) + '" text-anchor="end">' + esc(sp.hline.label) + '</text>';
    sp.series.forEach(function (se) {
      var d = '';
      se.vals.forEach(function (v, k) { if (isFinite(v)) d += (d ? 'L' : 'M') + X(xs[k]).toFixed(1) + ' ' + Y(v).toFixed(1); });
      s += '<path class="pt-ln pt-c' + (se.c || 1) + (se.dash ? ' pt-dash' : '') + '" d="' + d + '"/>';
    });
    host.innerHTML = '<svg class="pt-svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '" role="img" aria-label="' + esc(sp.label || 'grafikon') + '">' + s + '</svg>' +
      '<div class="pt-legend">' + sp.series.map(function (se) { return '<span><i class="pt-c' + (se.c || 1) + (se.dash ? ' pt-dash' : '') + '"></i>' + esc(se.name) + '</span>'; }).join('') + '</div>';
  }
  /* vízszintes sávok: [[címke, érték, osztály, felirat]] */
  function hbars(list, max) {
    max = max || Math.max.apply(null, list.map(function (x) { return x[1]; }).concat([1]));
    return '<div class="pt-bars">' + list.map(function (b) {
      return '<div class="pt-bar"><span>' + esc(b[0]) + '</span><i class="' + (b[2] || '') + '" style="width:' + Math.max(0, Math.min(100, b[1] / max * 100)).toFixed(1) + '%"></i><b>' + (b[3] || ft(b[1])) + '</b></div>';
    }).join('') + '</div>';
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'text/csv;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function ymAdd(k) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + k); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function ymText(ym) { var m = /^(\d{4})-(\d{2})/.exec(ym || ''); return m ? m[1] + '. ' + [S.t('január'), S.t('február'), S.t('március'), S.t('április'), S.t('május'), S.t('június'), S.t('július'), 'augusztus', 'szeptember', S.t('október'), 'november', 'december'][+m[2] - 1] : '–'; }

  /* =====================================================================
   * Eszköz 1: saját költségvetés
   * ===================================================================== */
  var BUDGET_DEF = { inc: 350000, items: [
    { n: S.t('Lakbér vagy törlesztő'), t: 'need', v: 120000 }, { n: S.t('Rezsi (áram, gáz, víz, közös költség)'), t: 'need', v: 25000 },
    { n: S.t('Élelmiszer, háztartás'), t: 'need', v: 65000 }, { n: S.t('Közlekedés (bérlet, üzemanyag)'), t: 'need', v: 12000 },
    { n: 'Telefon, internet', t: 'need', v: 8000 }, { n: S.t('Egészség, biztosítás'), t: 'need', v: 5000 },
    { n: S.t('Étterem, kávé, ételrendelés'), t: 'want', v: 25000 }, { n: S.t('Szórakozás, előfizetések'), t: 'want', v: 15000 },
    { n: 'Ruha, kozmetikum', t: 'want', v: 15000 }, { n: 'Hobbi, sport', t: 'want', v: 10000 },
    { n: S.t('Vésztartalék'), t: 'save', v: 30000 }, { n: S.t('Hosszú távú megtakarítás'), t: 'save', v: 20000 }
  ] };
  function koltsegvetes(el) {
    var st = load('koltsegvetes', BUDGET_DEF);
    el.innerHTML = '<div class="card pad pt-card">' +
      '<p class="w-help">' + (uni() ? S.t('Add meg a havi **nettó** jövedelmedet és a kiadási tételeket. Minden tételt sorolj be: **szükséglet** (lakhatás, rezsi, élelem, közlekedés, kötelező törlesztő), **igény** (ami jó, de elhagyható) vagy **megtakarítás** (vésztartalék, befektetés, rendkívüli törlesztés). A program összeveti a megosztást az 50/30/20-as ökölszabállyal.') : S.t('Írd be, mennyi pénzed jön be egy hónapban, és mire költöd. Minden tételnél válaszd ki: **muszáj** (szükséglet), **jó, ha van** (igény), vagy **félreteszem** (megtakarítás).')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') + '</p>' +
      '<div class="pw-grid">' + fld('inc', S.t('Havi nettó jövedelem'), st.inc, 'Ft', { step: 1000, min: 0 }) + '</div>' +
      '<div class="pt-items" data-items></div>' +
      S.t('<div class="row pt-actions"><button type="button" class="btn" data-act="add">➕ Új tétel</button>') +
      '<button type="button" class="btn" data-act="csv">⬇️ CSV export</button>' +
      '<label class="btn pt-file">⬆️ CSV import<input type="file" accept=".csv,text/csv,text/plain" data-act="imp" hidden></label>' +
      S.t('<button type="button" class="btn" data-act="reset">↺ Példaadatok</button></div><p class="pt-msg" data-msg></p></div>') +
      S.t('<div class="card pad pt-card"><div data-out></div><h3 class="pt-h">Kategóriák szerint</h3><div data-cats></div>') + how() + '</div>' +
      disc(S.t('Az 50/30/20 csak ökölszabály: kis jövedelemnél a szükségletek aránya természetesen nagyobb lehet. A tételek csak ebben a böngészőben tárolódnak.')) +
      links([['#/szimulatorok/koltsegvetes', S.t('🧾 Családi költségvetés szimulátor (12 hónap)')], ['#/lecke/penzugy/koltsegvetes', S.t('📚 Lecke: költségvetés')], ['#/penzterv/celok', S.t('🎯 Megtakarítási célok')]]);
    var itemsEl = el.querySelector('[data-items]');
    function paintItems() {
      itemsEl.innerHTML = S.t('<div class="pt-irow pt-ihead"><span>Tétel</span><span>Típus</span><span>Ft/hó</span><span></span></div>') + st.items.map(function (it, k) {
        return '<div class="pt-irow" data-i="' + k + '"><input type="text" data-f="n" value="' + esc(it.n) + S.t('" aria-label="Tétel neve">') +
          S.t('<select data-f="t" aria-label="Típus" class="pt-t-') + it.t + '">' + ['need', 'want', 'save'].map(function (t) { return '<option value="' + t + '"' + (t === it.t ? ' selected' : '') + '>' + P.TIPUS[t] + '</option>'; }).join('') + '</select>' +
          '<input type="number" inputmode="numeric" min="0" step="1000" data-f="v" value="' + Math.round(it.v) + S.t('" aria-label="Összeg">') +
          '<button type="button" class="btn sm pt-del" data-del="' + k + S.t('" aria-label="Törlés" title="Törlés">✕</button></div>');
      }).join('');
    }
    function calc() {
      save('koltsegvetes', st);
      var b = P.budget(st.inc, st.items);
      var groups = [['need', S.t('Szükséglet'), 0.5], ['want', S.t('Igény'), 0.3], ['save', S.t('Megtakarítás'), 0.2]];
      var out = stats([[S.t('Bevétel'), ft(b.income)], [S.t('Kiadás + félretett'), ft(b.spent)], [b.rest >= 0 ? S.t('Fel nem osztott') : S.t('Hiány!'), ft(b.rest), b.rest < 0 ? 'pt-bad' : 'pt-ok'], [S.t('Megtakarítási ráta'), pc(b.saveRate, 0), b.saveRate >= 0.2 ? 'pt-ok' : '']]);
      out += S.t('<h3 class="pt-h">50/30/20 összevetés</h3><div class="pt-503020">') + groups.map(function (g) {
        var a = b.share[g[0]], d = b.diff[g[0]], good = g[0] === 'save' ? d >= 0 : d <= 0;
        return '<div class="pt-cmp"><div class="pt-cmp-h"><b>' + g[1] + '</b><span>' + pc(a, 0) + S.t(' <small>(cél ') + Math.round(g[2] * 100) + ' %)</small></span></div>' +
          '<div class="pt-track"><i class="pt-fill pt-g-' + g[0] + '" style="width:' + Math.min(100, a * 100).toFixed(1) + '%"></i><em style="left:' + g[2] * 100 + '%"></em></div>' +
          '<small class="' + (good ? 'pt-okt' : 'pt-badt') + '">' + ft(b[g[0]]) + ' · ' + (Math.abs(d) < 500 ? S.t('pont a cél') : (d > 0 ? ft(d) + S.t('-tal több') : ft(-d) + '-tal kevesebb') + S.t(' a célnál (') + ft(b.target[g[0]]) + ')') + '</small></div>';
      }).join('') + '</div>';
      var tips = [];
      if (b.rest < 0) tips.push(S.t('Többet osztottál be, mint amennyi bejön: ') + ft(-b.rest) + S.t(' hiányzik. Kezdd az „igény” tételekkel!'));
      if (b.rest > 0) tips.push('Van ' + ft(b.rest) + S.t(' fel nem osztott pénzed. Ha hónap elején átutalod megtakarításba („először fizesd ki magad”), a megtakarítási rátád ') + pc((b.save + b.rest) / Math.max(1, b.income), 0) + S.t(' lesz.'));
      if (b.diff.need > 0) tips.push(S.t('A szükségletek a jövedelmed ') + pc(b.share.need, 0) + S.t('-át viszik. Leggyakrabban a lakhatás a ludas – a lakhatás + rezsi jó, ha a nettó harmada alatt marad.'));
      if (b.diff.save < 0 && b.income > 0) tips.push(S.t('A 20%-os megtakarításhoz havi ') + ft(-b.diff.save) + S.t(' hiányzik. Évente ez ') + ft(-b.diff.save * 12) + '.');
      if (uni()) tips.push(S.t('Éves szinten: szükséglet ') + ft(b.need * 12) + S.t(', igény ') + ft(b.want * 12) + S.t(', megtakarítás ') + ft(b.save * 12) + S.t('. A 3–6 havi vésztartalék célja: ') + ft((b.need + b.want) * 3) + ' – ' + ft((b.need + b.want) * 6) + '.');
      out += tips.length ? '<ul class="pt-tips">' + tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '';
      el.querySelector('[data-out]').innerHTML = out;
      var sorted = st.items.slice().filter(function (x) { return x.v > 0; }).sort(function (x, y) { return y.v - x.v; });
      el.querySelector('[data-cats]').innerHTML = sorted.length ? hbars(sorted.map(function (x) { return [x.n, x.v, 'pt-g-' + x.t, ft(x.v) + ' · ' + pc(x.v / Math.max(1, b.income || b.spent), 0)]; })) : S.t('<p class="w-help">Még nincs tétel.</p>');
      el.querySelector('[data-how]').innerHTML = S.t('<p>Összeadjuk a tételeket típusonként, és elosztjuk a nettó jövedelemmel:</p><p>') + code(S.t('arány = típus összege ÷ nettó jövedelem')) + '</p>' +
        S.t('<p>Szükséglet: ') + ft(b.need) + ' ÷ ' + ft(b.income) + ' = <b>' + pc(b.share.need) + S.t('</b> (cél: ') + ft(b.target.need) + S.t(' = 50 %)<br>Igény: ') + ft(b.want) + ' ÷ ' + ft(b.income) + ' = <b>' + pc(b.share.want) + S.t('</b> (cél 30 %)<br>Megtakarítás: ') + ft(b.save) + ' ÷ ' + ft(b.income) + ' = <b>' + pc(b.share.save) + S.t('</b> (cél 20 %)</p>') +
        S.t('<p>Fel nem osztott: ') + ft(b.income) + ' − ' + ft(b.spent) + ' = ' + ft(b.rest) + '. ' + (uni() ? S.t('A megtakarítási ráta = (megtakarítás + pozitív maradék) ÷ jövedelem = ') + pc(b.saveRate) + S.t('. Az 50/30/20 szabályt Elizabeth Warren és Amelia Warren Tyagi népszerűsítette (2005); a minimális hiteltörlesztés szükséglet, a rendkívüli törlesztés megtakarítás.') : S.t('A maradékot érdemes rögtön félretenni.')) + '</p>';
    }
    paintItems(); calc();
    el.addEventListener('input', function (e) {
      var t = e.target, row = t.closest('[data-i]');
      if (t.dataset.k === 'inc') st.inc = Math.max(0, num(t.value));
      else if (row) { var it = st.items[+row.dataset.i]; it[t.dataset.f] = t.dataset.f === 'v' ? Math.max(0, num(t.value)) : t.value; if (t.dataset.f === 't') t.className = 'pt-t-' + t.value; }
      else return;
      calc();
    });
    el.addEventListener('change', function (e) {
      var t = e.target;
      if (t.dataset.f === 't') { var row = t.closest('[data-i]'); st.items[+row.dataset.i].t = t.value; t.className = 'pt-t-' + t.value; calc(); }
      if (t.dataset.act === 'imp' && t.files && t.files[0]) {
        var rd = new FileReader();
        rd.onload = function () {
          try { var n = P.csvIn(rd.result); st.inc = n.inc || st.inc; st.items = n.items; el.querySelector('[data-k="inc"]').value = st.inc; paintItems(); calc(); msg('✔ Beolvasva: ' + n.items.length + S.t(' tétel.')); }
          catch (er) { msg('✘ ' + er.message, true); }
          t.value = '';
        };
        rd.readAsText(t.files[0], 'utf-8');
      }
    });
    function msg(s, bad) { var m = el.querySelector('[data-msg]'); m.textContent = s; m.className = 'pt-msg ' + (bad ? 'pt-badt' : 'pt-okt'); }
    el.addEventListener('click', function (e) {
      var d = e.target.closest('[data-del]'), a = e.target.closest('[data-act]');
      if (d) { st.items.splice(+d.dataset.del, 1); paintItems(); calc(); return; }
      if (!a) return;
      if (a.dataset.act === 'add') { st.items.push({ n: S.t('Új tétel'), t: 'want', v: 0 }); paintItems(); calc(); var ins = itemsEl.querySelectorAll('input[data-f="n"]'); ins[ins.length - 1].select(); }
      if (a.dataset.act === 'csv') { download('koltsegvetes.csv', P.csvOut(st)); msg(S.t('✔ A CSV fájl letöltődött (Excelben és táblázatkezelőben megnyitható).')); }
      if (a.dataset.act === 'reset' && window.confirm(S.t('Visszaállítod a példaadatokat? A saját tételeid elvesznek.'))) { st = JSON.parse(JSON.stringify(BUDGET_DEF)); el.querySelector('[data-k="inc"]').value = st.inc; paintItems(); calc(); }
    });
  }

  /* =====================================================================
   * Eszköz 2: megtakarítási célok
   * ===================================================================== */
  function celok(el) {
    var st = load('celok', { goals: [
      { n: S.t('Vésztartalék (3 havi kiadás)'), ico: '🛟', target: 750000, saved: 120000, due: ymAdd(12), r: 0 },
      { n: S.t('Új laptop'), ico: '💻', target: 300000, saved: 50000, due: ymAdd(8), r: 0 },
      { n: S.t('Lakás önrész'), ico: '🏠', target: 5000000, saved: 400000, due: ymAdd(60), r: 5 }
    ], sel: 0 });
    var ICONS = ['🎯', '🛟', '💻', '🏠', '🚗', '✈️', '🎓', '🎸', '📱', '💍', '🚲', '🎁'];
    el.innerHTML = '<div class="card pad pt-card"><p class="w-help">' + (uni() ? S.t('Minden célhoz megadhatod az összeget, a már félretett pénzt, a határidőt és egy várható éves kamatot (pl. betét, állampapír). A program kiszámolja a szükséges havi befizetést – kamattal a gyűjtőjáradék képletével.') : S.t('Mire gyűjtesz? Add meg, mennyi kell, mennyi van már meg, és meddig szeretnéd elérni. Megmutatjuk, havonta mennyit kell félretenned.')) + '</p>' +
      S.t('<div data-goals class="pt-goals"></div><div class="row"><button type="button" class="btn primary" data-act="new">➕ Új cél</button></div></div>') +
      '<div class="card pad pt-card"><h3 class="pt-h" data-ct></h3><div data-chart></div><div data-sum></div>' + how() + '</div>' +
      disc(S.t('A kamatot változatlannak vesszük, és nem számolunk adóval (bankbetét kamatából 2026-ban 28% adót vonnak le) és inflációval.')) +
      links([['#/penzterv/koltsegvetes', S.t('🧾 Saját költségvetés')], ['#/kepletek/gyujtojaradek', S.t('∑ Képlet: gyűjtőjáradék')], ['#/lecke/penz-mindennap/megtakaritas-ongondoskodas', S.t('📚 Lecke: megtakarítás')]]);
    var box = el.querySelector('[data-goals]');
    function info(g) {
      var m = P.monthsUntil(g.due), r = P.goal(g.target, g.saved, m, g.r), r0 = g.r > 0 ? P.goal(g.target, g.saved, m, 0) : null;
      var line = r.done ? S.t('🎉 Kész! Elérted a célt.') : r.late ? S.t('⏰ A határidő lejárt – még ') + ft(r.missing) + S.t(' hiányzik. Adj meg új dátumot!') :
        S.t('Még <b>') + ft(r.missing) + '</b>, ' + m + S.t(' hónap alatt → havonta <b class="pt-big">') + ft(Math.ceil(r.monthly / 100) * 100) + '</b>' + (r0 ? S.t(' <small>(kamat nélkül ') + ft(Math.ceil(r0.monthly / 100) * 100) + '; a kamat ' + ft(r.interest) + '-ot hoz)</small>' : '');
      return { r: r, line: line, prog: '<i style="width:' + (r.progress * 100).toFixed(1) + '%"></i><span>' + pc(r.progress, 0) + '</span>' };
    }
    function paint() {
      box.innerHTML = st.goals.map(function (g, k) {
        var I = info(g);
        return '<div class="pt-goal' + (k === st.sel ? ' on' : '') + '" data-g="' + k + '">' +
          '<div class="pt-goal-h"><button type="button" class="pt-ico" data-icon="' + k + S.t('" title="Ikon váltása">') + (g.ico || '🎯') + '</button><input type="text" data-f="n" value="' + esc(g.n) + S.t('" aria-label="A cél neve"><button type="button" class="btn sm" data-show="') + k + '">📈</button><button type="button" class="btn sm pt-del" data-del="' + k + S.t('" aria-label="Cél törlése">✕</button></div>') +
          '<div class="pt-prog">' + I.prog + '</div>' +
          '<p class="pt-goal-l">' + I.line + '</p>' +
          '<div class="pt-goal-f">' +
          S.t('<label class="pw-f"><span>Cél összege</span><span class="pw-in"><input type="number" min="0" step="1000" data-f="target" value="') + Math.round(g.target) + '"><small>Ft</small></span></label>' +
          S.t('<label class="pw-f"><span>Már megvan</span><span class="pw-in"><input type="number" min="0" step="1000" data-f="saved" value="') + Math.round(g.saved) + '"><small>Ft</small></span></label>' +
          S.t('<label class="pw-f"><span>Határidő</span><input type="month" data-f="due" value="') + esc(g.due) + '"></label>' +
          S.t('<label class="pw-f"><span>Éves kamat</span><span class="pw-in"><input type="number" min="0" max="30" step="0.1" data-f="r" value="') + g.r + '"><small>%</small></span></label>' +
          '</div><div class="pt-goal-pay"><span class="pw-in"><input type="number" min="0" step="1000" placeholder="pl. 20000" data-pay="' + k + S.t('" aria-label="Befizetett összeg"><small>Ft</small></span><button type="button" class="btn sm" data-add="') + k + '">💰 Befizettem</button></div></div>';
      }).join('') || S.t('<p class="w-help">Még nincs célod. Adj hozzá egyet!</p>');
      chart();
    }
    function chart() {
      if (st.sel >= st.goals.length) st.sel = 0;
      var g = st.goals[st.sel], sum = 0;
      st.goals.forEach(function (x) { var r = P.goal(x.target, x.saved, P.monthsUntil(x.due), x.r); if (!r.done) sum += r.monthly; });
      var bud = S.store.get('penzterv.koltsegvetes', null), bs = bud ? P.budget(bud.inc, bud.items) : null;
      el.querySelector('[data-sum]').innerHTML = stats([[S.t('Összes cél havonta'), ft(sum)]].concat(bs ? [[S.t('Költségvetésben félretéve'), ft(bs.save), bs.save >= sum ? 'pt-ok' : 'pt-bad']] : [])) +
        (bs ? '<p class="w-help">' + (bs.save >= sum ? S.t('✔ A saját költségvetésed megtakarítás-tételei fedezik a célokat.') : S.t('✘ A költségvetésedben havi ') + ft(sum - bs.save) + S.t('-tal kevesebb a megtakarítás, mint amennyit a célok kérnek. Hosszabbíts a határidőn, vagy csökkents az igényeken.')) + '</p>' : S.t('<p class="w-help">Tipp: a <a href="#/penzterv/koltsegvetes">saját költségvetésben</a> megnézheted, belefér-e.</p>'));
      var host = el.querySelector('[data-chart]');
      if (!g) { host.innerHTML = ''; el.querySelector('[data-ct]').textContent = ''; el.querySelector('[data-how]').innerHTML = ''; return; }
      var m = P.monthsUntil(g.due), r = P.goal(g.target, g.saved, m, g.r);
      el.querySelector('[data-ct]').textContent = (g.ico || '🎯') + ' ' + g.n + S.t(' – így gyűlik a pénz');
      if (r.done || r.late || m <= 0) host.innerHTML = S.t('<p class="w-help">Ehhez a célhoz nincs mit rajzolni (kész vagy lejárt).</p>');
      else {
        var xs = [], own = [];
        for (var k = 0; k <= m; k++) { xs.push(k); own.push(r.saved + r.monthly * k); }
        lineChart(host, { xs: xs, fx: function (v) { return v + S.t('. hó'); }, label: S.t('A cél felé gyűlő összeg'), hline: { v: r.target, label: S.t('cél: ') + short(r.target) + ' Ft' },
          series: [{ name: 'Egyenleg' + (g.r > 0 ? ' (kamattal)' : ''), vals: r.path, c: 1 }].concat(g.r > 0 ? [{ name: S.t('Csak a befizetések'), vals: own, c: 3, dash: true }] : []) });
      }
      var i = g.r / 100 / 12;
      el.querySelector('[data-how]').innerHTML = S.t('<p>Hónapok a határidőig: <b>') + Math.max(0, m) + S.t('</b>. Hiányzó összeg: ') + ft(r.target) + ' − ' + ft(r.saved) + ' = ' + ft(r.missing) + '.</p>' +
        (g.r > 0 ? '<p>Kamattal (havi kamat ' + code('i = ' + nf(g.r, 2) + ' % ÷ 12 = ' + nf(i * 100, 4) + ' %') + S.t('): a már meglévő pénz is kamatozik: ') + code('M·(1+i)^n') + S.t(', a havi befizetések jövőbeli értéke ') + code('B·((1+i)^n − 1)/i') + S.t('. Ebből a havi befizetés:</p><p>') + code(S.t('B = (cél − M·(1+i)^n) · i / ((1+i)^n − 1)')) + ' = <b>' + ft(r.monthly) + '</b></p>' +
          (uni() ? S.t('<p>Feltételezés: havi tőkésítés, befizetés a hónap végén (utólagos járadék), adó és infláció nélkül. Az effektív éves hozam ') + code('(1+i)^12 − 1 = ' + pc(Math.pow(1 + i, 12) - 1, 2)) + '.</p>' : '')
          : S.t('<p>Kamat nélkül egyszerű osztás: ') + code(S.t('havi összeg = hiányzó ÷ hónapok')) + ' = ' + ft(r.missing) + ' ÷ ' + Math.max(1, m) + ' = <b>' + ft(r.monthly) + S.t('</b>. A kártyán százasra felfelé kerekítünk.</p>'));
    }
    function persist() { save('celok', st); }
    paint();
    box.addEventListener('input', function (e) {
      var t = e.target, row = t.closest('[data-g]'); if (!row || !t.dataset.f) return;
      var g = st.goals[+row.dataset.g], f = t.dataset.f;
      g[f] = f === 'n' || f === 'due' ? t.value : Math.max(0, num(t.value));
      persist();
      var I = info(g); row.querySelector('.pt-prog').innerHTML = I.prog; row.querySelector('.pt-goal-l').innerHTML = I.line;
      chart();
    });
    el.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.act === 'new') { st.goals.push({ n: S.t('Új cél'), ico: '🎯', target: 200000, saved: 0, due: ymAdd(10), r: 0 }); st.sel = st.goals.length - 1; persist(); paint(); var ins = box.querySelectorAll('[data-f="n"]'); ins[ins.length - 1].select(); }
      if (t.dataset.del != null && window.confirm(S.t('Törlöd ezt a célt?'))) { st.goals.splice(+t.dataset.del, 1); st.sel = 0; persist(); paint(); }
      if (t.dataset.show != null) { st.sel = +t.dataset.show; persist(); paint(); el.querySelector('[data-chart]').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      if (t.dataset.icon != null) { var g = st.goals[+t.dataset.icon]; g.ico = ICONS[(ICONS.indexOf(g.ico) + 1) % ICONS.length]; persist(); paint(); }
      if (t.dataset.add != null) {
        var k = +t.dataset.add, inp = box.querySelector('[data-pay="' + k + '"]'), v = num(inp.value);
        if (v > 0) { var g2 = st.goals[k], was = g2.saved < g2.target; g2.saved += v; persist(); paint(); if (was && g2.saved >= g2.target) { var c = box.querySelector('[data-g="' + k + '"]'); if (c) c.classList.add('pt-win'); } }
      }
    });
  }

  /* =====================================================================
   * Eszköz 3: nyugdíj-kalkulátor
   * ===================================================================== */
  function nyugdij(el) {
    var Y = new Date().getFullYear();
    var st = load('nyugdij', { by: Y - 25, onyp: 20000, nyesz: 0, bizt: 0, egyeb: 0, ret: 5, infl: 3, szja: true, payYears: 20 });
    var J = P.DEF.jovairas;
    el.innerHTML = S.t('<div class="note warn"><b class="t">⚠️ Nem pénzügyi tanácsadás</b><p>Ez egy tájékoztató, oktatási célú kalkulátor. A hozamok nem garantáltak, a szabályok változhatnak. Döntés előtt olvasd el a pénztár / szolgáltató tájékoztatóját, és nézd meg a NAV aktuális szabályait.</p></div>') +
      '<div class="card pad pt-card"><p class="w-help">' + (uni() ? S.t('Az állami nyugdíj felosztó-kirovó rendszerben működik; az öngondoskodási formák (önkéntes nyugdíjpénztár, NYESZ, nyugdíjbiztosítás) befizetése után 20% szja-visszatérítés jár, termékenként és együttesen is felső határral. A modell havi befizetéssel, havi tőkésítéssel és évenkénti jóváírással számol.') : S.t('Mennyi pénzed lehet nyugdíjas korodra, ha most elkezdesz havonta egy kicsit félretenni? Az állam a nyugdíjcélú befizetéseid után 20%-ot hozzátesz (adójóváírás).')) + '</p>' +
      '<div class="pw-grid">' + fld('by', S.t('Születési év'), st.by, '', { step: 1, min: 1940, max: Y - 14 }) +
      fld('onyp', S.t('Önkéntes nyugdíjpénztár'), st.onyp, S.t('Ft/hó'), { step: 1000, min: 0, hint: S.t('jóváírás max. ') + ft(J.onyp) + S.t('/év') }) +
      fld('nyesz', S.t('NYESZ (nyugdíj-előtakarékossági számla)'), st.nyesz, S.t('Ft/hó'), { step: 1000, min: 0, hint: S.t('jóváírás max. ') + ft(J.nyesz) + S.t('/év') }) +
      fld('bizt', S.t('Nyugdíjbiztosítás'), st.bizt, S.t('Ft/hó'), { step: 1000, min: 0, hint: S.t('jóváírás max. ') + ft(J.bizt) + S.t('/év') }) +
      fld('egyeb', S.t('Egyéb megtakarítás (jóváírás nélkül)'), st.egyeb, S.t('Ft/hó'), { step: 1000, min: 0, hint: S.t('pl. állampapír, TBSZ') }) +
      fld('ret', S.t('Várható éves hozam (költségek után)'), st.ret, '%', { step: 0.1, min: -5, max: 20 }) +
      fld('infl', S.t('Várható éves infláció'), st.infl, '%', { step: 0.1, min: -2, max: 20 }) +
      fld('payYears', S.t('Hány évig használod fel nyugdíjasként?'), st.payYears, S.t('év'), { step: 1, min: 1, max: 40 }) + '</div>' +
      chk('szja', S.t('Fizetek annyi szja-t, hogy a jóváírás visszajárjon <small class="pt-hint">(25 év alatti kedvezménynél lehet, hogy nincs szja-d – nézd meg a NAV tájékoztatóját)</small>'), st.szja) +
      '</div><div class="card pad pt-card"><div data-out></div><div data-chart></div>' + how() + '</div>' +
      S.t('<div class="card pad pt-card pt-rules"><h3 class="pt-h">📜 Szabályok röviden (2026)</h3><ul>') +
      S.t('<li><b>Nyugdíjkorhatár:</b> az 1957-ben vagy később születetteknek <b>65 év</b>. A nők 40 év jogosultsági idő után korhatártól függetlenül nyugdíjba mehetnek („Nők40”).</li>') +
      S.t('<li><b>Önkéntes nyugdíjpénztár:</b> a befizetés 20%-a, legfeljebb évi <b>150 000 Ft</b> (ehhez évi 750 000 Ft befizetés kell). Ez a keret közös az egészség- és önsegélyző pénztári jóváírással. A munkáltató is fizethet bele.</li>') +
      S.t('<li><b>NYESZ:</b> a befizetés 20%-a, legfeljebb évi <b>100 000 Ft</b> (évi 500 000 Ft befizetésnél). Ha a feltételek teljesülése előtt veszed ki, a jóváírást vissza kell fizetni.</li>') +
      S.t('<li><b>Nyugdíjbiztosítás:</b> 20%, legfeljebb évi <b>130 000 Ft</b> (évi 650 000 Ft befizetésnél).</li>') +
      S.t('<li><b>Együtt</b> a három forma után évente legfeljebb <b>280 000 Ft</b> jóváírás jár (ehhez évi 1,4 millió Ft befizetés kell).</li>') +
      S.t('<li>A jóváírást az <b>szja-bevallásban</b> kell kérni, és a <b>befizetett szja-ból</b> jár; a pénz a nyugdíjszámládra érkezik, és ott tovább kamatozik.</li></ul></div>') +
      links([['#/lecke/penz-mindennap/megtakaritas-ongondoskodas', S.t('📚 Lecke: megtakarítás és öngondoskodás')], ['#/kepletek/gyujtojaradek', S.t('∑ Képlet: gyűjtőjáradék')], ['#/penzterv/celok', S.t('🎯 Megtakarítási célok')]]);
    function calc() {
      readInto(el, st); save('nyugdij', st);
      var age = Y - st.by, retire = P.retireAge(st.by), o = { age: age, retire: retire, onyp: st.onyp, nyesz: st.nyesz, bizt: st.bizt, egyeb: st.egyeb, ret: st.ret, infl: st.infl, szja: st.szja, payYears: st.payYears };
      var r = P.pension(o), out = el.querySelector('[data-out]');
      if (r.years <= 0) { out.innerHTML = S.t('<p class="w-help">A megadott születési évvel már elérted a nyugdíjkorhatárt (65 év).</p>'); el.querySelector('[data-chart]').innerHTML = ''; return; }
      var late = P.pension({ age: age + 10, retire: retire, onyp: st.onyp, nyesz: st.nyesz, bizt: st.bizt, egyeb: st.egyeb, ret: st.ret, infl: st.infl, szja: st.szja, payYears: st.payYears });
      out.innerHTML = stats([['Most', age + S.t(' éves')], [S.t('Nyugdíjkorhatár'), retire + S.t(' év (') + (st.by + retire) + ')'], [S.t('Hátralévő évek'), r.years + S.t(' év')], [S.t('Havi befizetés'), ft(r.monthly)],
        [S.t('Évi adójóváírás'), ft(r.yearCredit.sum), r.yearCredit.sum > 0 ? 'pt-ok' : ''], [S.t('Saját befizetés összesen'), ft(r.own)], [S.t('Állami jóváírás összesen'), ft(r.credits)], [S.t('Hozam összesen'), ft(r.gain)],
        [S.t('Végösszeg (névleges)'), ft(r.final), 'pt-hi'], [S.t('Mai pénzben (inflációval)'), ft(r.real), 'pt-hi'], [S.t('Havi kiegészítés ') + st.payYears + S.t(' évig (mai pénzben)'), ft(r.monthlyOut), 'pt-ok']]) +
        (r.yearCredit.capped ? S.t('<p class="pt-badt">A három forma jóváírása együtt meghaladná a 280 000 Ft-os közös felső határt, ezért csak ennyit számoltunk.</p>') : '') +
        (st.onyp * 12 * 0.2 > J.onyp ? S.t('<p class="w-help">Az önkéntes pénztárba évi ') + ft(st.onyp * 12) + S.t('-ot fizetsz; ebből csak évi 750 000 Ft után jár jóváírás.</p>') : '') +
        (age + 10 < retire ? S.t('<p class="w-help">⏳ <b>Ha 10 évvel később kezdenéd</b>, ugyanekkora befizetéssel mai pénzben csak <b>') + ft(late.real) + '</b> lenne – ' + ft(r.real - late.real) + '-tal kevesebb.</p>' : '');
      var xs = r.path.map(function (p) { return age + p.y; });
      lineChart(el.querySelector('[data-chart]'), { xs: xs, fx: function (v) { return v + S.t(' é'); }, label: S.t('A nyugdíj-megtakarítás alakulása'),
        series: [{ name: S.t('Egyenleg (névleges)'), vals: r.path.map(function (p) { return p.bal; }), c: 1 }, { name: S.t('Mai pénzben'), vals: r.path.map(function (p) { return p.real; }), c: 2 }, { name: S.t('Saját befizetés'), vals: r.path.map(function (p) { return p.own; }), c: 3, dash: true }] });
      var i = Math.pow(1 + st.ret / 100, 1 / 12) - 1;
      el.querySelector('[data-how]').innerHTML = S.t('<p><b>1. Nyugdíjkorhatár:</b> ') + st.by + ' + 65 = ' + (st.by + 65) + S.t(', vagyis még ') + r.years + S.t(' év.</p>') +
        S.t('<p><b>2. Jóváírás évente:</b> önkéntes pénztár min(20% × ') + ft(st.onyp * 12) + '; 150 000) = ' + ft(r.yearCredit.onyp) + ', NYESZ min(20% × ' + ft(st.nyesz * 12) + '; 100 000) = ' + ft(r.yearCredit.nyesz) + S.t(', biztosítás min(20% × ') + ft(st.bizt * 12) + '; 130 000) = ' + ft(r.yearCredit.bizt) + S.t('; együtt legfeljebb 280 000 Ft → <b>') + ft(r.yearCredit.sum) + '</b>' + (st.szja ? '' : S.t(' (most 0, mert nincs szja)')) + '.</p>' +
        S.t('<p><b>3. Gyarapodás:</b> minden hónapban ') + code(S.t('egyenleg = egyenleg × (1 + i) + befizetés')) + ', ahol a havi hozam ' + code('i = (1 + ' + nf(st.ret, 1) + ' %)^(1/12) − 1 = ' + nf(i * 100, 3) + ' %') + S.t('. Az év végén hozzáadjuk a jóváírást (valójában a bevallás után, a következő évben érkezik).</p>') +
        S.t('<p><b>4. Mai pénzben:</b> ') + code(S.t('végösszeg ÷ (1 + infláció)^évek')) + ' = ' + ft(r.final) + ' ÷ ' + nf(Math.pow(1 + st.infl / 100, r.years), 2) + ' = ' + ft(r.real) + '.</p>' +
        S.t('<p><b>5. Havi kiegészítés:</b> a mai pénzben vett összeget ') + st.payYears + S.t(' év alatt egyenletesen éljük fel, közben a reálhozam (') + pc((1 + st.ret / 100) / (1 + st.infl / 100) - 1, 2) + S.t(') tovább dolgozik: ') + code(S.t('havi = Ö · i_r / (1 − (1 + i_r)^(−n))')) + '.</p>' +
        (uni() ? S.t('<p>Egyszerűsítések: állandó hozam és infláció, nincs vagyonkezelési díj külön (a hozamot költségek után kell megadni), a befizetés nem nő a bérrel, a kifizetés adómentes. A valóságban a pénztári hozam éveként ingadozik, és a jóváírás felső határait a jogszabály nominálisan rögzíti, így reálértékük csökken.</p>') : '');
    }
    el.addEventListener('input', calc); el.addEventListener('change', calc);
    calc();
  }

  /* =====================================================================
   * Eszköz 4: hitelek összehasonlítása
   * ===================================================================== */
  var LOAN_DEF = { offers: [
    { n: S.t('„A” ajánlat'), H: 3000000, r: 9.9, n2: 60, fee0: 0, feeM: 0 },
    { n: S.t('„B” ajánlat (díjjal)'), H: 3000000, r: 8.9, n2: 60, fee0: 60000, feeM: 1500 },
    { n: S.t('„C” hosszabb futamidő'), H: 3000000, r: 9.9, n2: 84, fee0: 0, feeM: 0 }
  ], pre: { o: 0, m: 24, E: 500000, f: 1, mode: 'rov' } };
  function hitelek(el) {
    var st = load('hitelek', LOAN_DEF);
    el.innerHTML = '<div class="card pad pt-card"><p class="w-help">' + (uni() ? S.t('Hasonlíts össze 2–4 annuitásos (egyenlő részletű) hitelajánlatot. A teljes visszafizetés a törlesztőrészleteken túl az egyszeri (folyósítási, ügyintézési) és a havi díjakat (pl. kötelező számlavezetés, hitelfedezeti biztosítás) is tartalmazza; ezekből számoljuk a THM-et.') : S.t('Melyik hitel a legolcsóbb? Ne csak a havi részletet nézd! Írd be az ajánlatokat, és megmutatjuk, összesen mennyit fizetsz vissza.')) + '</p>' +
      S.t('<div class="pt-offers" data-offers></div><div class="row"><button type="button" class="btn" data-act="add">➕ Ajánlat hozzáadása</button></div></div>') +
      S.t('<div class="card pad pt-card"><div data-out></div><h3 class="pt-h">Fennálló tartozás hónapról hónapra</h3><div data-chart></div>') + how() + '</div>' +
      S.t('<div class="card pad pt-card"><h3 class="pt-h">💡 Mi a THM?</h3><p>A <b>teljes hiteldíj mutató</b> egyetlen éves százalékban mutatja meg a hitel <b>összes</b> költségét: a kamatot és a kötelező díjakat is. Ezért két ajánlatot a THM-mel lehet tisztességesen összehasonlítani – a kamatláb önmagában félrevezethet, ha az egyik bank magas díjakat kér. ') + (uni() ? S.t('Matematikailag a THM az a belső megtérülési ráta, amellyel a kapott összeg (díjak nélkül) egyenlő a fizetések jelenértékével: ') + code(S.t('H − díj₀ = Σ (részlet + havi díj) / (1 + THM)^(t/12)')) + S.t('. A hirdetésben a THM-et kötelező feltüntetni, és a fogyasztási hitelek THM-jét jogszabály felülről korlátozza.') : S.t('A banknak a THM-et kötelező megadnia. Minél kisebb, annál olcsóbb a hitel.')) + '</p>' +
      S.t('<p class="w-help">Figyelj arra is: a <b>hosszabb futamidő</b> kisebb havi részletet ad, de összesen sokkal többet fizetsz vissza. Hitelt csak akkor vegyél fel, ha a törlesztő a nettó jövedelmed legfeljebb kb. harmada, és marad vésztartalékod.</p></div>') +
      S.t('<div class="card pad pt-card"><h3 class="pt-h">⏩ Előtörlesztés</h3><p class="w-help">Mi történik, ha a futamidő közben egy nagyobb összeget visszafizetsz? Az előtörlesztési díjat jogszabály korlátozza – a pontos mértéket a szerződésedben találod.</p><div class="pw-grid" data-pre></div><div data-preout></div></div>') +
      disc(S.t('Fix kamattal és egyenlő havi részletekkel számolunk; a valódi THM-számítás ennél több díjat is tartalmazhat. A bank hivatalos ajánlata az irányadó.')) +
      links([['#/lecke/penzugy/hitel', '📚 Lecke: hitel'], ['#/kepletek/annuitas', S.t('∑ Képlet: annuitás')], ['#/kepletek/thm', S.t('∑ Képlet: THM')], ['#/penzterv/koltsegvetes', S.t('🧾 Belefér a költségvetésbe?')]]);
    var offEl = el.querySelector('[data-offers]');
    function paintOffers() {
      offEl.innerHTML = st.offers.map(function (o, k) {
        return '<div class="pt-offer pt-oc' + (k + 1) + '" data-o="' + k + '"><div class="pt-offer-h"><i></i><input type="text" data-f="n" value="' + esc(o.n) + S.t('" aria-label="Ajánlat neve">') + (st.offers.length > 2 ? '<button type="button" class="btn sm pt-del" data-del="' + k + S.t('" aria-label="Törlés">✕</button>') : '') + '</div>' +
          '<div class="pt-offer-g">' +
          S.t('<label class="pw-f"><span>Hitelösszeg</span><span class="pw-in"><input type="number" min="0" step="10000" data-f="H" value="') + o.H + '"><small>Ft</small></span></label>' +
          S.t('<label class="pw-f"><span>Éves kamat</span><span class="pw-in"><input type="number" min="0" max="60" step="0.1" data-f="r" value="') + o.r + '"><small>%</small></span></label>' +
          S.t('<label class="pw-f"><span>Futamidő</span><span class="pw-in"><input type="number" min="1" max="420" step="1" data-f="n2" value="') + o.n2 + S.t('"><small>hónap</small></span></label>') +
          S.t('<label class="pw-f"><span>Egyszeri díj</span><span class="pw-in"><input type="number" min="0" step="1000" data-f="fee0" value="') + o.fee0 + '"><small>Ft</small></span></label>' +
          S.t('<label class="pw-f"><span>Havi díj</span><span class="pw-in"><input type="number" min="0" step="100" data-f="feeM" value="') + o.feeM + S.t('"><small>Ft/hó</small></span></label></div></div>');
      }).join('');
    }
    function paintPre() {
      var p = st.pre;
      el.querySelector('[data-pre]').innerHTML = sel('o', 'Melyik hitel?', st.offers.map(function (o, k) { return [k, o.n]; }), p.o) +
        fld('m', S.t('Hányadik részlet után?'), p.m, S.t('hónap'), { step: 1, min: 0 }) + fld('E', S.t('Előtörlesztett összeg'), p.E, 'Ft', { step: 10000, min: 0 }) +
        fld('f', S.t('Előtörlesztési díj'), p.f, '%', { step: 0.1, min: 0, max: 5 }) + sel('mode', S.t('Mi változzon?'), [['rov', S.t('Rövidüljön a futamidő')], ['kis', S.t('Csökkenjen a havi részlet')]], p.mode);
    }
    function calc() {
      save('hitelek', st);
      var R = st.offers.map(function (o) { return P.loan({ H: o.H, r: o.r, n: o.n2, fee0: o.fee0, feeM: o.feeM }); });
      var best = 0, bestThm = 0;
      R.forEach(function (r, k) { if (r.total - st.offers[k].H < R[best].total - st.offers[best].H) best = k; if (r.thm < R[bestThm].thm) bestThm = k; });
      var rows = [
        [S.t('Havi részlet (díjjal)')].concat(R.map(function (r) { return ft(r.payAll); })),
        [S.t('Futamidő')].concat(R.map(function (r) { return r.n + S.t(' hó (') + nf(r.n / 12, 1) + S.t(' év)'); })),
        [S.t('Kamat összesen')].concat(R.map(function (r) { return ft(r.interest); })),
        [S.t('Díjak összesen')].concat(R.map(function (r) { return ft(r.fees); })),
        { cells: [S.t('<b>Teljes visszafizetés</b>')].concat(R.map(function (r) { return '<b>' + ft(r.total) + '</b>'; })), cls: 'pt-sum' },
        { cells: [S.t('<b>Többletköltség</b>')].concat(R.map(function (r, k) { return '<b' + (k === best ? ' class="pt-okt"' : '') + '>' + ft(r.extra) + (k === best ? ' ✔' : '') + '</b>'; })) },
        ['THM (kb.)'].concat(R.map(function (r, k) { return '<span' + (k === bestThm ? ' class="pt-okt"' : '') + '>' + pc(r.thm, 2) + '</span>'; }))
      ];
      if (uni()) rows.push([S.t('Többlet / felvett összeg')].concat(R.map(function (r, k) { return pc(r.extra / Math.max(1, st.offers[k].H), 1); })));
      var maxT = Math.max.apply(null, R.map(function (r) { return r.total; }));
      el.querySelector('[data-out]').innerHTML = table(['&nbsp;'].concat(st.offers.map(function (o, k) { return '<span class="pt-dot pt-oc' + (k + 1) + '"><i></i>' + esc(o.n) + '</span>'; })), rows, 'pt-cmpt') +
        S.t('<h3 class="pt-h">Miből áll a visszafizetés?</h3><div class="pt-stack">') + R.map(function (r, k) {
          var H = st.offers[k].H;
          return '<div class="pt-srow"><span>' + esc(st.offers[k].n) + '</span><div class="pt-sbar" style="width:' + (r.total / maxT * 100).toFixed(1) + '%"><i class="pt-s-t" style="flex:' + H + S.t('" title="Tőke"></i><i class="pt-s-k" style="flex:') + Math.max(0, r.interest) + '" title="Kamat"></i><i class="pt-s-d" style="flex:' + r.fees + S.t('" title="Díjak"></i></div><b>') + short(r.total) + ' Ft</b></div>';
        }).join('') + S.t('<div class="pt-legend"><span><i class="pt-s-t"></i>Tőke (amit felvettél)</span><span><i class="pt-s-k"></i>Kamat</span><span><i class="pt-s-d"></i>Díjak</span></div></div>') +
        S.t('<p class="w-help">A legkisebb többletköltség: <b>') + esc(st.offers[best].n) + '</b>' + (best !== bestThm ? ', a legkisebb THM: <b>' + esc(st.offers[bestThm].n) + S.t('</b> (eltérő összegnél vagy futamidőnél a kettő különbözhet)') : '') + '.</p>';
      var nMax = Math.max.apply(null, R.map(function (r) { return r.n; })), xs = [];
      for (var t = 0; t <= nMax; t++) xs.push(t);
      lineChart(el.querySelector('[data-chart]'), { xs: xs, fx: function (v) { return v + S.t('. hó'); }, label: S.t('Fennálló tartozás'),
        series: R.map(function (r, k) { return { name: st.offers[k].n, c: k + 1, vals: xs.map(function (x) { return x <= r.n ? r.sched[x] : NaN; }) }; }) });
      var o0 = st.offers[0], r0 = R[0], i0 = o0.r / 100 / 12;
      el.querySelector('[data-how]').innerHTML = S.t('<p><b>Havi részlet (annuitás)</b> az első ajánlatra: ') + code('A = H · i / (1 − (1 + i)^(−n))') + ', ahol ' + code('i = ' + nf(o0.r, 2) + ' % ÷ 12 = ' + nf(i0 * 100, 4) + ' %') + ', ' + code('n = ' + r0.n) + ' → A = ' + ft(r0.pay) + (o0.feeM ? ' + ' + ft(o0.feeM) + S.t(' havi díj') : '') + '.</p>' +
        S.t('<p><b>Teljes visszafizetés:</b> ') + code(S.t('A · n + egyszeri díj + havi díj · n')) + ' = ' + ft(r0.pay) + ' · ' + r0.n + ' + ' + ft(o0.fee0) + ' + ' + ft(o0.feeM) + ' · ' + r0.n + ' = ' + ft(r0.total) + S.t('. <b>Többletköltség</b> = teljes visszafizetés − felvett összeg = ') + ft(r0.extra) + '.</p>' +
        S.t('<p><b>THM:</b> azt az éves kamatlábat keressük (felezéses módszerrel), amellyel a fizetések mai értéke éppen a ténylegesen kézhez kapott összeg (') + ft(o0.H - o0.fee0) + S.t('). Eredmény: ') + pc(r0.thm, 2) + '.' + (uni() ? S.t(' Díjak nélkül a THM = (1 + i)^12 − 1, vagyis a névleges kamatnál kicsit nagyobb, mert havi a tőkésítés.') : '') + '</p>' +
        S.t('<p><b>Tartozás:</b> minden hónapban ') + code(S.t('tartozás = tartozás · (1 + i) − A')) + S.t(' – az elején a részlet nagy része kamat, a végén szinte csak tőke.</p>');
      calcPre(R);
    }
    function calcPre() {
      var p = st.pre, o = st.offers[Math.min(p.o, st.offers.length - 1)] || st.offers[0];
      var r = P.prepay({ H: o.H, r: o.r, n: o.n2, m: p.m, E: p.E, f: p.f, mode: p.mode });
      el.querySelector('[data-preout]').innerHTML = stats([[S.t('Tartozás a ') + Math.min(p.m, o.n2 - 1) + S.t('. hónap után'), ft(r.bal)], [S.t('Előtörlesztés'), ft(r.E)], [S.t('Előtörlesztési díj'), ft(r.fee)],
        p.mode === 'kis' ? [S.t('Új havi részlet'), ft(r.newPay) + ' <small>(eddig ' + ft(r.oldPay) + ')</small>', 'pt-ok'] : [S.t('Hátralévő futamidő'), r.newRem + S.t(' hó <small>(eddig ') + r.oldRem + ')</small>', 'pt-ok'],
        [S.t('Megspórolt kamat'), ft(r.saved), 'pt-ok'], [S.t('Nettó nyereség (díj után)'), ft(r.net), r.net > 0 ? 'pt-hi' : 'pt-bad']]) +
        '<p class="w-help">' + (p.mode === 'rov' ? S.t('A futamidő rövidítése általában több kamatot spórol, mint a részlet csökkentése.') : S.t('A részlet csökkentése nagyobb mozgásteret ad a havi költségvetésben, de kevesebb kamatot spórol, mint a futamidő rövidítése.')) + S.t(' Előtörlesztés előtt gondold meg: marad-e elég vésztartalékod?</p>');
    }
    paintOffers(); paintPre(); calc();
    offEl.addEventListener('input', function (e) {
      var t = e.target, row = t.closest('[data-o]'); if (!row) return;
      var o = st.offers[+row.dataset.o]; o[t.dataset.f] = t.dataset.f === 'n' ? t.value : Math.max(0, num(t.value));
      if (t.dataset.f === 'n') paintPre();
      calc();
    });
    el.querySelector('[data-pre]').addEventListener('input', function () { readInto(el.querySelector('[data-pre]'), st.pre); st.pre.o = +st.pre.o; save('hitelek', st); calcPre(); });
    el.querySelector('[data-pre]').addEventListener('change', function () { readInto(el.querySelector('[data-pre]'), st.pre); st.pre.o = +st.pre.o; save('hitelek', st); calcPre(); });
    el.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.act === 'add' && st.offers.length < 4) { var last = st.offers[st.offers.length - 1]; st.offers.push({ n: '„' + 'ABCD'.charAt(st.offers.length) + S.t('” ajánlat'), H: last.H, r: last.r, n2: last.n2, fee0: 0, feeM: 0 }); paintOffers(); paintPre(); calc(); }
      else if (t.dataset.act === 'add') window.alert(S.t('Legfeljebb 4 ajánlatot hasonlíthatsz össze.'));
      if (t.dataset.del != null) { st.offers.splice(+t.dataset.del, 1); st.pre.o = 0; paintOffers(); paintPre(); calc(); }
    });
  }

  /* =====================================================================
   * Eszköz 5: energiaszámla-elemző
   * ===================================================================== */
  var DEVICES = [
    [S.t('Hűtőszekrény (átlagos teljesítmény)'), 30, 24, 365], ['Villanybojler (80 l)', 2000, 1.5, 365], [S.t('Mosógép (40 °C)'), 600, 1, 150],
    [S.t('Mosogatógép'), 1000, 1, 200], [S.t('Sütő'), 2000, 0.5, 100], [S.t('Elektromos főzőlap'), 1500, 0.7, 365], [S.t('Televízió'), 100, 4, 365],
    [S.t('Asztali számítógép'), 150, 4, 365], ['Laptop', 40, 4, 365], [S.t('Világítás (10 LED-izzó × 8 W)'), 80, 4, 365],
    [S.t('Készenléti (stand-by) fogyasztás'), 15, 24, 365], ['Wi-Fi router', 10, 24, 365], [S.t('Klíma nyáron (hűtés)'), 800, 6, 60]
  ];
  function energia(el) {
    var D = P.DEF;
    var st = load('energia', { aram: 3300, aramL: D.aram.L, aramP1: D.aram.p1, aramP2: D.aram.p2, gaz: 1300, gazL: D.gaz.L, gazP1: D.gaz.p1, gazP2: D.gaz.p2, futes: 80,
      dev: DEVICES.map(function (d) { return { n: d[0], W: d[1], h: d[2], d: d[3], on: true }; }) });
    el.innerHTML = '<div class="card pad pt-card"><p class="w-help">' + (uni() ? S.t('A lakossági áram és földgáz ára 2026-ban kétsávos: az átlagfogyasztásig (áram évi 2 523 kWh, gáz évi 1 729 m³ = 63 645 MJ) hatósági, rezsicsökkentett ár, felette piaci alapú ár érvényes. A megtakarítás értékét ezért a <b>határár</b> (az utolsó egység ára) határozza meg.') : S.t('Írd be az éves fogyasztásodat (az elszámoló számlán vagy a szolgáltató appjában találod). Egy bizonyos mennyiségig olcsóbb az áram és a gáz (rezsicsökkentés), fölötte sokkal drágább.')) + '</p>' +
      S.t('<div class="pt-two"><fieldset class="pt-fs"><legend>⚡ Áram</legend><div class="pw-grid">') + fld('aram', S.t('Éves fogyasztás'), st.aram, S.t('kWh/év'), { step: 50, min: 0 }) +
      fld('aramL', S.t('Kedvezményes sáv határa'), st.aramL, S.t('kWh/év'), { step: 1, min: 0 }) + fld('aramP1', S.t('Ár a sávon belül'), st.aramP1, 'Ft/kWh', { step: 0.1, min: 0 }) + fld('aramP2', S.t('Ár a sáv felett'), st.aramP2, 'Ft/kWh', { step: 0.1, min: 0 }) + '</div></fieldset>' +
      S.t('<fieldset class="pt-fs"><legend>🔥 Gáz</legend><div class="pw-grid">') + fld('gaz', S.t('Éves fogyasztás'), st.gaz, S.t('m³/év'), { step: 10, min: 0 }) +
      fld('gazL', S.t('Kedvezményes sáv határa'), st.gazL, S.t('m³/év'), { step: 1, min: 0 }) + fld('gazP1', S.t('Ár a sávon belül'), st.gazP1, 'Ft/m³', { step: 0.1, min: 0 }) + fld('gazP2', S.t('Ár a sáv felett'), st.gazP2, 'Ft/m³', { step: 1, min: 0 }) +
      fld('futes', S.t('Ebből fűtésre'), st.futes, '%', { step: 5, min: 0, max: 100, hint: S.t('a többi melegvíz, főzés') }) + '</div></fieldset></div>' +
      S.t('<p class="pt-hint">Az alapértékek a 2026-os számlák szerinti, kerekített bruttó tájékoztató árak (rendszerhasználati díjjal, áfával). Ha a számládon más szerepel, írd át! Nagycsaládosoknak és egyes egyedi tarifáknál a sávok eltérhetnek.</p></div>') +
      '<div class="card pad pt-card"><div data-out></div>' + how() + '</div>' +
      S.t('<div class="card pad pt-card"><h3 class="pt-h">🔌 Mi mennyit fogyaszt?</h3><p class="w-help">Átírhatod a teljesítményt és a használatot. A költséget a <b>határáron</b> számoljuk – ennyit spórolsz, ha az adott fogyasztót elhagyod.</p><div data-dev></div><div data-devsum></div></div>') +
      S.t('<div class="card pad pt-card"><h3 class="pt-h">💡 Tippek számokkal</h3><div data-tips></div></div>') + disc() +
      links([['#/lecke/penz-mindennap/lakhatas-rezsi', S.t('📚 Lecke: albérlet, rezsi')], ['#/lecke/haztartas/energiatakarekossag', S.t('📚 Lecke: energiatakarékosság')], ['#/lecke/klima/mit-tehetsz', S.t('🌍 Lábnyom-kalkulátor')], ['#/penzterv/napelem', '☀️ Napelem'], ['#/penzterv/szigeteles', S.t('🧱 Szigetelés')]]);
    var devEl = el.querySelector('[data-dev]');
    function paintDev() {
      devEl.innerHTML = S.t('<div class="pt-tw"><table class="pt-table pt-devt"><thead><tr><th></th><th>Fogyasztó</th><th>W</th><th>óra/nap</th><th>nap/év</th><th>kWh/év</th><th>Ft/év</th></tr></thead><tbody>') + st.dev.map(function (d, k) {
        return '<tr data-d="' + k + '"><td><input type="checkbox" data-f="on"' + (d.on ? ' checked' : '') + S.t(' aria-label="Számoljuk"></td><td>') + esc(d.n) + '</td>' +
          '<td><input type="number" min="0" step="1" data-f="W" value="' + d.W + S.t('" aria-label="Teljesítmény"></td><td><input type="number" min="0" max="24" step="0.1" data-f="h" value="') + d.h + S.t('" aria-label="Óra naponta"></td><td><input type="number" min="0" max="366" step="1" data-f="d" value="') + d.d + S.t('" aria-label="Nap évente"></td><td data-kwh></td><td data-ft></td></tr>');
      }).join('') + '</tbody></table></div>';
    }
    function calc() {
      readInto(el.querySelector('.pt-two'), st); save('energia', st);
      var r = P.energy(st);
      el.querySelector('[data-out]').innerHTML = stats([[S.t('Áram évente'), ft(r.aramFt)], [S.t('Gáz évente'), ft(r.gazFt)], [S.t('Összesen havi átlag'), ft(r.monthly), 'pt-hi'],
        [S.t('Áram átlagár'), nf(r.aramAvg, 1) + ' Ft/kWh'], [S.t('Áram határár'), nf(r.aramM, 1) + ' Ft/kWh', r.aramOver > 0 ? 'pt-bad' : 'pt-ok'], [S.t('Gáz átlagár'), nf(r.gazAvg, 0) + ' Ft/m³'], [S.t('Gáz határár'), nf(r.gazM, 0) + ' Ft/m³', r.gazOver > 0 ? 'pt-bad' : 'pt-ok']]) +
        S.t('<h3 class="pt-h">Hol tartasz a kedvezményes sávban?</h3>') + band(S.t('⚡ Áram'), st.aram, st.aramL, 'kWh') + band(S.t('🔥 Gáz'), st.gaz, st.gazL, 'm³') +
        '<p class="w-help">' + (r.aramOver > 0 ? '⚡ ' + nf(r.aramOver, 0) + S.t(' kWh árammal a sáv felett vagy: minden megspórolt kWh <b>') + nf(st.aramP2, 1) + S.t(' Ft</b>-ot ér. ') : S.t('⚡ Az áramfogyasztásod a sávon belül van, a következő kWh ára ') + nf(st.aramP1, 1) + S.t(' Ft (még ') + nf(st.aramL - st.aram, 0) + S.t(' kWh fér bele). ')) +
        (r.gazOver > 0 ? S.t('🔥 Gázból ') + nf(r.gazOver, 0) + S.t(' m³-rel lépted túl a sávot – ezért drága: a túllépés ') + ft(r.gazOver * st.gazP2) + S.t('-ba kerül, ami a gázszámlád ') + pc(r.gazOver * st.gazP2 / Math.max(1, r.gazFt), 0) + '-a.' : S.t('🔥 A gázfogyasztásod a sávon belül van.')) + '</p>';
      el.querySelector('[data-how]').innerHTML = S.t('<p>Kétsávos ár: ') + code(S.t('költség = min(fogyasztás; határ) × kedvezményes ár + max(0; fogyasztás − határ) × piaci ár')) + '</p>' +
        S.t('<p>Áram: min(') + nf(st.aram, 0) + '; ' + nf(st.aramL, 0) + ') × ' + nf(st.aramP1, 1) + ' + ' + nf(r.aramOver, 0) + ' × ' + nf(st.aramP2, 1) + ' = <b>' + ft(r.aramFt) + S.t('</b><br>Gáz: min(') + nf(st.gaz, 0) + '; ' + nf(st.gazL, 0) + ') × ' + nf(st.gazP1, 1) + ' + ' + nf(r.gazOver, 0) + ' × ' + nf(st.gazP2, 0) + ' = <b>' + ft(r.gazFt) + '</b></p>' +
        S.t('<p>Az <b>átlagár</b> = éves költség ÷ fogyasztás; a <b>határár</b> annak az egységnek az ára, amit legközelebb elhasználsz vagy megspórolsz.') + (uni() ? S.t(' A kedvezményes keretet a szolgáltató a valóságban havi bontásban, a jellemző fogyasztási profil szerint osztja el (télen több gáz jut egy hónapra), és a gázt MJ-ban számlázza; itt éves összevonással számolunk.') : '') + '</p>';
      calcDev(r); tips(r);
    }
    function band(lbl, c, L, u) {
      var mx = Math.max(c, L) * 1.1 || 1;
      return '<div class="pt-band"><span>' + lbl + '</span><div class="pt-track"><i class="pt-fill pt-g-need" style="width:' + (Math.min(c, L) / mx * 100).toFixed(1) + '%"></i><i class="pt-fill pt-over" style="left:' + (L / mx * 100).toFixed(1) + '%;width:' + (Math.max(0, c - L) / mx * 100).toFixed(1) + '%"></i><em style="left:' + (L / mx * 100).toFixed(1) + '%"></em></div><b>' + nf(c, 0) + ' / ' + nf(L, 0) + ' ' + u + '</b></div>';
    }
    function calcDev(r) {
      var sum = 0;
      devEl.querySelectorAll('tr[data-d]').forEach(function (tr) {
        var d = st.dev[+tr.dataset.d], k = P.device(d.W, d.h, d.d);
        if (d.on) sum += k;
        tr.classList.toggle('pt-off', !d.on);
        tr.querySelector('[data-kwh]').textContent = nf(k, 0);
        tr.querySelector('[data-ft]').textContent = ft(k * r.aramM);
      });
      var diff = st.aram - sum;
      el.querySelector('[data-devsum]').innerHTML = stats([[S.t('A bejelölt fogyasztók'), nf(sum, 0) + S.t(' kWh/év')], [S.t('A számlád szerint'), nf(st.aram, 0) + S.t(' kWh/év')], [diff >= 0 ? S.t('Egyéb, ismeretlen') : S.t('Többet becsültél'), nf(Math.abs(diff), 0) + ' kWh', diff < 0 ? 'pt-bad' : '']]) +
        S.t('<p class="pt-hint">kWh = teljesítmény (W) × óra/nap × nap/év ÷ 1000. A hűtőnél az átlagos teljesítményt adtuk meg (a kompresszor nem megy folyamatosan); a pontos értéket az energiacímke éves kWh-adata mutatja.</p>');
    }
    function tips(r) {
      var gHeat = st.gaz * st.futes / 100, list = [];
      function aft(kwh) { return P.saveFt(st.aram, kwh, st.aramL, st.aramP1, st.aramP2); }
      function gft(m3) { return P.saveFt(st.gaz, m3, st.gazL, st.gazP1, st.gazP2); }
      var g1 = gHeat * 0.06;
      list.push([S.t('🌡️ 1 °C-kal alacsonyabb szobahőmérséklet'), S.t('kb. 6% fűtési energia: ') + nf(g1, 0) + S.t(' m³ gáz'), gft(g1)]);
      var bulb = P.device(60 - 9, 3, 365);
      list.push([S.t('💡 Egy 60 W-os izzó cseréje 9 W-os LED-re (napi 3 óra)'), nf(bulb, 0) + S.t(' kWh/év izzónként'), aft(bulb)]);
      var sb = P.device(15 - 3, 24, 365);
      list.push([S.t('🔌 Készenléti fogyasztás 15 W-ról 3 W-ra (kapcsolós elosztó)'), nf(sb, 0) + S.t(' kWh/év'), aft(sb)]);
      var sh = P.waterKwh(8 * 2, 30) * 365;
      list.push([S.t('🚿 Napi 2 perccel rövidebb zuhany (8 l/perc, villanybojler)'), '16 l × 30 °C × 1,163 Wh = ' + nf(P.waterKwh(16, 30), 2) + S.t(' kWh/nap → ') + nf(sh, 0) + S.t(' kWh/év'), aft(sh)]);
      var wash = P.waterKwh(12, 20) * 150;
      list.push([S.t('👕 Mosás 60 °C helyett 40 °C-on (150 mosás, 12 l melegvíz)'), nf(P.waterKwh(12, 20), 2) + S.t(' kWh/mosás → ') + nf(wash, 0) + S.t(' kWh/év'), aft(wash)]);
      var fr = 300 - 150;
      list.push([S.t('❄️ Régi hűtő (300 kWh/év) helyett új, takarékos (150 kWh/év)'), nf(fr, 0) + S.t(' kWh/év'), aft(fr)]);
      el.querySelector('[data-tips]').innerHTML = table([S.t('Lépés'), S.t('Megtakarítás'), S.t('Ft/év')], list.map(function (x) { return [esc(x[0]), esc(x[1]), '<b>' + ft(x[2]) + '</b>']; })) +
        S.t('<p class="pt-hint">A forint-megtakarítást a te fogyasztásod és sávod alapján számoljuk (ha átlépted a sávot, a megtakarítás a drágább árból jön). A 6%/°C ökölszabály, a valóság az épülettől és az időjárástól függ.</p>');
    }
    paintDev(); calc();
    el.querySelector('.pt-two').addEventListener('input', calc);
    devEl.addEventListener('input', function (e) { var t = e.target, tr = t.closest('[data-d]'); if (!tr) return; var d = st.dev[+tr.dataset.d]; d[t.dataset.f] = t.type === 'checkbox' ? t.checked : Math.max(0, num(t.value)); save('energia', st); calcDev(P.energy(st)); });
    devEl.addEventListener('change', function (e) { var t = e.target; if (t.type !== 'checkbox') return; var d = st.dev[+t.closest('[data-d]').dataset.d]; d.on = t.checked; save('energia', st); calcDev(P.energy(st)); });
  }

  /* =====================================================================
   * Eszköz 6: napelem-megtérülés
   * ===================================================================== */
  function napelem(el) {
    var D = P.DEF;
    var st = load('napelem', { kwp: 4, hozam: D.napHozam, ar: 1800000, fogy: 3500, onf: 35, mod: 'brutto', L: D.aram.L, p1: D.aram.p1, p2: D.aram.p2, sell: D.visszwatt, degr: 0.5, drag: 0, ev: 25 });
    el.innerHTML = '<div class="card pad pt-card"><p class="w-help">' + (uni() ? S.t('A háztartási méretű kiserőmű (HMKE) éves termelése ≈ beépített teljesítmény (kWp) × fajlagos hozam. Magyarországon jó (déli, 30–40°-os, árnyékmentes) tetőn kb. 1100–1200 kWh/kWp/év várható; keletre-nyugatra nézve, árnyékban kevesebb. A pontos helyi értéket az EU PVGIS-eszköze adja meg.') : S.t('Mennyi idő alatt hozza vissza az árát egy napelem? A tetőre tett panelek teljesítményét kWp-ben (kilowatt-csúcs) mérik. 1 kWp nálunk egy év alatt nagyjából 1100–1200 kWh áramot termel.')) + '</p>' +
      '<div class="pw-grid">' + fld('kwp', S.t('Rendszer mérete'), st.kwp, 'kWp', { step: 0.1, min: 0 }) + fld('hozam', 'Fajlagos hozam', st.hozam, S.t('kWh/kWp/év'), { step: 10, min: 500, max: 1500, hint: S.t('jellemzően 1000–1250') }) +
      fld('ar', S.t('Teljes ár (telepítéssel)'), st.ar, 'Ft', { step: 10000, min: 0 }) + fld('fogy', S.t('Éves áramfogyasztás'), st.fogy, S.t('kWh/év'), { step: 50, min: 0 }) +
      sel('mod', S.t('Elszámolás módja'), [['brutto', S.t('Bruttó (új rendszereknél)')], ['szaldo', S.t('Éves szaldó (régebbi rendszereknél)')]], st.mod) +
      fld('onf', S.t('Önfogyasztás (bruttónál)'), st.onf, S.t('% a termelésből'), { step: 1, min: 0, max: 100, hint: S.t('amit rögtön el is használsz; akkumulátorral több') }) +
      fld('sell', S.t('Visszatáplált áram ára'), st.sell, 'Ft/kWh', { step: 0.5, min: 0 }) + fld('p1', S.t('Vásárolt áram (sávon belül)'), st.p1, 'Ft/kWh', { step: 0.1, min: 0 }) + fld('p2', S.t('Vásárolt áram (sáv felett)'), st.p2, 'Ft/kWh', { step: 0.1, min: 0 }) +
      fld('L', S.t('Kedvezményes sáv'), st.L, S.t('kWh/év'), { step: 1, min: 0 }) + fld('degr', S.t('Panelek öregedése'), st.degr, S.t('%/év'), { step: 0.1, min: 0, max: 3 }) + fld('drag', S.t('Áramár emelkedése'), st.drag, S.t('%/év'), { step: 0.5, min: -5, max: 20 }) + '</div>' +
      S.t('<div class="note"><b class="t">ℹ️ Elszámolás 2026-ban</b><p><b>Éves szaldó:</b> a betáplált és a vételezett áramot évente egymásból kivonják – a hálózat szinte „ingyen akkumulátor”. Ez csak a régebbi rendszereknek jár, az üzembe helyezéstől számított legfeljebb 10 évig, utána havi bruttó elszámolás következik. <b>Bruttó elszámolás:</b> a vásárolt áramot teljes áron fizeted, a betáplált áramért sokkal kevesebbet kapsz (2026-ban jellemzően kb. 5 Ft/kWh). A visszatáplálás árának változását napirenden tartják – a szolgáltatónál nézd meg a rád vonatkozó aktuális árat, és írd be fent.</p></div></div>') +
      S.t('<div class="card pad pt-card"><div data-out></div><h3 class="pt-h">Halmozott pénzáram (a beruházás ára mínuszban indul)</h3><div data-chart></div>') + how() + '</div>' + disc(S.t('Nem számoltunk az inverter cseréjével (10–15 évente), karbantartással, biztosítással, támogatással és a pénz időértékével.')) +
      links([['#/penzterv/energia', S.t('⚡ Energiaszámla-elemző')], ['#/lecke/klima/energia', S.t('🌍 Lecke: energia és klíma')], ['#/penzterv/szigeteles', S.t('🧱 Szigetelés')]]);
    function withMode(o, m) { var c = {}; Object.keys(o).forEach(function (k) { c[k] = o[k]; }); c.mod = m; return c; }
    function calc() {
      readInto(el, st); save('napelem', st);
      var r = P.solar(st), alt = P.solar(withMode(st, st.mod === 'szaldo' ? 'brutto' : 'szaldo')), f = r.first;
      var modeName = st.mod === 'szaldo' ? S.t('éves szaldó') : S.t('bruttó elszámolás'), altName = st.mod === 'szaldo' ? S.t('bruttó elszámolással') : S.t('éves szaldóval');
      el.querySelector('[data-out]').innerHTML = stats([[S.t('Éves termelés (1. év)'), nf(f.prod, 0) + ' kWh'], [S.t('Fedezet a fogyasztásodra'), pc(f.prod / Math.max(1, st.fogy), 0)], [S.t('Villanyszámla napelem nélkül'), ft(f.base)], [S.t('Villanyszámla napelemmel'), ft(f.bill)],
        [S.t('Visszatáplálásért kapod'), ft(f.inc)], [S.t('Éves megtakarítás (1. év)'), ft(f.saving), 'pt-ok'], [S.t('Megtérülési idő'), yrs(r.payback), 'pt-hi'], [st.ev + S.t(' év alatt nettó'), ft(r.net), r.net >= 0 ? 'pt-ok' : 'pt-bad']]) +
        '<p class="w-help">Ugyanez <b>' + altName + S.t('</b>: megtérülés ') + yrs(alt.payback) + ', ' + st.ev + S.t(' év alatt nettó ') + ft(alt.net) + '. ' + (st.mod === 'brutto' ? S.t('Bruttó elszámolásnál az önfogyasztás növelése (nappal mosás, mosogatás, bojler időzítése, akkumulátor) a legfontosabb.') : '') + '</p>';
      var xs = []; for (var y = 0; y <= st.ev; y++) xs.push(y);
      var A = st.mod === 'szaldo' ? r : alt, B = st.mod === 'szaldo' ? alt : r;
      lineChart(el.querySelector('[data-chart]'), { xs: xs, fx: function (v) { return v + S.t('. év'); }, label: S.t('Halmozott pénzáram'),
        series: [{ name: S.t('Éves szaldó'), vals: A.flow, c: 2, dash: st.mod !== 'szaldo' }, { name: S.t('Bruttó elszámolás'), vals: B.flow, c: 1, dash: st.mod !== 'brutto' }] });
      var p = st.mod === 'szaldo';
      el.querySelector('[data-how]').innerHTML = S.t('<p><b>Termelés:</b> ') + code(nf(st.kwp, 1) + ' kWp × ' + nf(st.hozam, 0) + ' kWh/kWp = ' + nf(f.prod, 0) + ' kWh') + S.t(' az első évben, utána évente ') + nf(st.degr, 1) + '%-kal kevesebb.</p>' +
        S.t('<p><b>Számla napelem nélkül</b> (kétsávos ár): ') + ft(f.base) + '.</p>' +
        (p ? S.t('<p><b>Éves szaldó:</b> nettó vételezés = fogyasztás − termelés = ') + nf(st.fogy - f.prod, 0) + ' kWh. ' + (st.fogy > f.prod ? S.t('Ezt fizeted a kétsávos áron: ') + ft(f.bill) + '.' : S.t('Többet termelsz, mint amennyit fogyasztasz: nincs áramdíj, a többletért ') + nf(st.sell, 1) + S.t(' Ft/kWh jár (') + ft(f.inc) + ').') + '</p>'
          : S.t('<p><b>Bruttó:</b> önfogyasztás = ') + nf(st.onf, 0) + '% × ' + nf(f.prod, 0) + ' = ' + nf(f.self, 0) + S.t(' kWh (ezt nem kell megvenned). Vásárolt: ') + nf(st.fogy - f.self, 0) + ' kWh → ' + ft(f.bill) + S.t('. Betáplált: ') + nf(f.fed, 0) + ' kWh × ' + nf(st.sell, 1) + ' Ft = ' + ft(f.inc) + '.</p>') +
        S.t('<p><b>Megtakarítás</b> = számla nélküle − számla vele + betáplálásért kapott = ') + ft(f.base) + ' − ' + ft(f.bill) + ' + ' + ft(f.inc) + ' = <b>' + ft(f.saving) + '</b>.</p>' +
        S.t('<p><b>Megtérülés:</b> évente összeadjuk a megtakarításokat, amíg el nem érik a ') + ft(st.ar) + S.t('-os árat → ') + yrs(r.payback) + '.' + (uni() ? S.t(' Egyszerű (nem diszkontált) megtérülési idő; pénzügyileg pontosabb a nettó jelenérték (NPV) egy elvárt hozammal diszkontálva, ami a megtérülést tovább nyújtja.') : '') + '</p>';
    }
    el.addEventListener('input', calc); el.addEventListener('change', calc);
    calc();
  }

  /* =====================================================================
   * Eszköz 7: szigetelés-kalkulátor
   * ===================================================================== */
  var WALLS = [
    ['tegla38', S.t('Tömör tégla fal, 38 cm (régi családi ház)'), 1.45], ['tegla25', S.t('Tömör tégla fal, 25 cm'), 2.0], ['b30', S.t('B30 blokktégla, 30 cm (1970–80-as évek)'), 1.35],
    ['panel', S.t('Panelház külső fala (gyári szigeteléssel)'), 0.9], ['valyog', S.t('Vályogfal, 50 cm'), 1.1], ['fafodem', S.t('Szigeteletlen fa gerendás padlásfödém'), 1.0],
    ['betonfodem', S.t('Szigeteletlen vasbeton födém'), 2.5], ['sajat', S.t('Saját érték (írd be)'), null]
  ];
  var MATS = [['epsg', S.t('Grafitos EPS (szürke polisztirol)'), 0.031], ['eps', S.t('Fehér EPS (polisztirol)'), 0.039], ['kozet', S.t('Kőzetgyapot'), 0.038], ['uveg', S.t('Üveggyapot'), 0.037],
    ['xps', S.t('XPS (lábazat, pince)'), 0.034], ['pir', 'PIR-hab', 0.023], ['cell', S.t('Cellulóz (befújt)'), 0.040], ['fa', 'Fagyapot', 0.045]];
  function szigeteles(el) {
    var D = P.DEF;
    var st = load('szigeteles', { A: 100, fal: 'tegla38', U0: 1.45, mat: 'epsg', lam: 0.031, d: 12, hdd: D.hofokhid, futes: 'gaz', eta: 90, cop: 3.5, gc: 2500, gL: D.gaz.L, gp1: D.gaz.p1, gp2: D.gaz.p2, ep: D.aram.p2, ar: 25000 });
    el.innerHTML = '<div class="card pad pt-card"><p class="w-help">' + (uni() ? S.t('A hőátbocsátási tényező (U, W/m²K) megmutatja, hány watt hő távozik 1 m² szerkezeten 1 K hőmérséklet-különbségnél. A szigetelőréteg hővezetési ellenállása R = d/λ, ami sorosan adódik a meglévő szerkezetéhez: U₁ = 1 / (1/U₀ + d/λ). Az éves hőveszteség Q = U · A · HDD · 24 h.') : S.t('Mennyit spórolsz, ha leszigeteled a falat vagy a födémet? Minél kisebb az U-érték, annál kevesebb hő szökik ki. Válaszd ki a falat, az anyagot és a vastagságot!')) + '</p>' +
      '<div class="pw-grid">' + sel('fal', 'Szerkezet', WALLS.map(function (w) { return [w[0], w[1] + (w[2] ? ' – U ≈ ' + nf(w[2], 2) : '')]; }), st.fal) +
      fld('U0', S.t('Jelenlegi U-érték'), st.U0, 'W/m²K', { step: 0.01, min: 0.05, max: 6 }) + fld('A', S.t('Szigetelendő felület'), st.A, 'm²', { step: 1, min: 0, hint: S.t('ablakok nélkül') }) +
      sel('mat', S.t('Szigetelőanyag'), MATS.map(function (m) { return [m[0], m[1] + ' – λ ≈ ' + nf(m[2], 3)]; }), st.mat) + fld('lam', S.t('Hővezetési tényező (λ)'), st.lam, 'W/mK', { step: 0.001, min: 0.015, max: 0.2 }) +
      fld('d', S.t('Vastagság'), st.d, 'cm', { step: 1, min: 0, max: 50 }) + fld('hdd', S.t('Fűtési hőfokhíd'), st.hdd, S.t('K·nap/év'), { step: 10, min: 1000, max: 5000, hint: S.t('magyar standard érték ≈ 3128') }) +
      sel('futes', S.t('Fűtés'), [['gaz', S.t('Gázkazán')], ['villany', S.t('Villanyfűtés (közvetlen)')], ['hoszi', S.t('Hőszivattyú')]], st.futes) +
      fld('eta', S.t('Kazán hatásfoka'), st.eta, '%', { step: 1, min: 50, max: 110 }) + fld('cop', S.t('Hőszivattyú éves COP'), st.cop, '', { step: 0.1, min: 1, max: 6 }) +
      fld('gc', S.t('Jelenlegi gázfogyasztás'), st.gc, S.t('m³/év'), { step: 10, min: 0, hint: S.t('az elszámoló számláról') }) + fld('gL', S.t('Kedvezményes gázsáv'), st.gL, S.t('m³/év'), { step: 1, min: 0 }) +
      fld('gp1', S.t('Gázár a sávon belül'), st.gp1, 'Ft/m³', { step: 0.1, min: 0 }) + fld('gp2', S.t('Gázár a sáv felett'), st.gp2, 'Ft/m³', { step: 1, min: 0 }) + fld('ep', S.t('Áram ára (amit megspórolsz)'), st.ep, 'Ft/kWh', { step: 0.1, min: 0 }) +
      fld('ar', S.t('Szigetelés ára (anyag + munka)'), st.ar, 'Ft/m²', { step: 500, min: 0, hint: S.t('írd be az árajánlatot') }) + '</div></div>' +
      S.t('<div class="card pad pt-card"><div data-out></div><h3 class="pt-h">Éves megtakarítás a vastagság függvényében</h3><div data-chart></div>') + how() + '</div>' +
      disc(S.t('A számítás csak az adott szerkezeten át távozó hőt nézi (hőhidak, szellőzés, napsugárzás és a használati szokások nélkül), ezért a valódi megtakarítás ennél jellemzően kisebb. Felújítás előtt kérj energetikus szakembert.')) +
      links([['#/kepletek/hovezetes', S.t('∑ Képlet: hővezetés')], ['#/penzterv/energia', S.t('⚡ Energiaszámla-elemző')], ['#/penzterv/napelem', '☀️ Napelem'], ['#/lecke/haztartas/energiatakarekossag', S.t('📚 Lecke: energiatakarékosság')]]);
    function vis() {
      el.querySelector('[data-k="eta"]').closest('.pw-f').style.display = st.futes === 'gaz' ? '' : 'none';
      ['gc', 'gL', 'gp1', 'gp2'].forEach(function (k) { el.querySelector('[data-k="' + k + '"]').closest('.pw-f').style.display = st.futes === 'gaz' ? '' : 'none'; });
      el.querySelector('[data-k="cop"]').closest('.pw-f').style.display = st.futes === 'hoszi' ? '' : 'none';
      el.querySelector('[data-k="ep"]').closest('.pw-f').style.display = st.futes === 'gaz' ? 'none' : '';
    }
    function opts() { return { A: st.A, U0: st.U0, d: st.d, lam: st.lam, hdd: st.hdd, futes: st.futes, eta: st.eta, cop: st.cop, price: st.futes === 'gaz' ? st.gp2 : st.ep, gc: st.gc, gL: st.gL, gp1: st.gp1, gp2: st.gp2, ar: st.ar }; }
    function calc(e) {
      var t = e && e.target;
      readInto(el, st);
      if (t && t.dataset.k === 'fal') { var w = WALLS.filter(function (x) { return x[0] === st.fal; })[0]; if (w && w[2]) { st.U0 = w[2]; el.querySelector('[data-k="U0"]').value = w[2]; } }
      if (t && t.dataset.k === 'mat') { var m = MATS.filter(function (x) { return x[0] === st.mat; })[0]; if (m) { st.lam = m[2]; el.querySelector('[data-k="lam"]').value = m[2]; } }
      if (t && t.dataset.k === 'U0') { st.fal = 'sajat'; el.querySelector('[data-k="fal"]').value = 'sajat'; }
      save('szigeteles', st); vis();
      var o = opts(), r = P.insul(o), req = /fodem/.test(st.fal) ? 0.17 : 0.24;
      el.querySelector('[data-out]').innerHTML = stats([[S.t('U-érték most'), nf(st.U0, 2) + ' W/m²K'], [S.t('U-érték szigeteléssel'), nf(r.U1, 2) + ' W/m²K', r.U1 <= req ? 'pt-ok' : ''], [S.t('Hőveszteség csökkenése'), pc(r.pct, 0)],
        [S.t('Megspórolt hő'), nf(r.kwh, 0) + S.t(' kWh/év')], [S.t('Megspórolt ') + (st.futes === 'gaz' ? S.t('gáz') : S.t('áram')), nf(r.fuel, 0) + ' ' + r.unit + S.t('/év')], [S.t('Megtakarítás'), ft(r.ft) + S.t('/év'), 'pt-ok'],
        [S.t('Beruházás'), ft(r.cost)], [S.t('Megtérülés'), isFinite(r.payback) ? nf(r.payback, 1) + S.t(' év') : S.t('nem térül meg'), 'pt-hi']]) +
        S.t('<p class="w-help">Új épületeknél a hazai követelmény kb. U ≤ 0,24 W/m²K külső falra és U ≤ 0,17 W/m²K padlásfödémre. ') + (r.U1 <= req ? S.t('✔ A választott szigeteléssel ezt teljesíted.') : S.t('✘ Ehhez a választott anyagból kb. ') + nf(Math.max(0, (1 / req - 1 / st.U0) * st.lam * 100), 0) + ' cm kellene.') +
        (st.futes === 'gaz' && st.gc > 0 ? S.t(' A megspórolt gázból ') + nf(Math.min(r.fuel, Math.max(0, st.gc - st.gL)), 0) + S.t(' m³ a drága, sáv feletti részből jön (') + nf(st.gp2, 0) + S.t(' Ft/m³), a többi csak ') + nf(st.gp1, 0) + S.t(' Ft/m³-t ér.') : '') +
        (st.futes === 'gaz' && st.gc > 0 && r.fuel > st.gc * 0.6 ? S.t(' ⚠️ A számolt megtakarítás a jelenlegi fogyasztásod ') + pc(r.fuel / st.gc, 0) + S.t('-a – ez valószínűleg túlbecslés; ellenőrizd a felületet és az U-értéket.') : '') + '</p>';
      var xs = [], vals = []; for (var d = 0; d <= 30; d += 1) { xs.push(d); var oo = opts(); oo.d = d; vals.push(P.insul(oo).ft); }
      lineChart(el.querySelector('[data-chart]'), { xs: xs, fx: function (v) { return v + ' cm'; }, label: S.t('Megtakarítás a vastagság függvényében'), series: [{ name: S.t('Éves megtakarítás (Ft)'), vals: vals, c: 2 }], hline: { v: r.ft, label: st.d + ' cm' } });
      el.querySelector('[data-how]').innerHTML = S.t('<p><b>1. Új U-érték:</b> a szigetelés hőellenállása ') + code('R = d / λ = ' + nf(st.d / 100, 2) + ' m ÷ ' + nf(st.lam, 3) + ' = ' + nf(st.d / 100 / st.lam, 2) + ' m²K/W') + S.t('. Ez hozzáadódik a falé­hoz: ') + code('U₁ = 1 / (1/' + nf(st.U0, 2) + ' + ' + nf(st.d / 100 / st.lam, 2) + ') = ' + nf(r.U1, 3) + ' W/m²K') + '.</p>' +
        S.t('<p><b>2. Hőfokhíd:</b> összeadjuk a fűtési idény minden napjára a belső (20 °C) és a külső átlaghőmérséklet különbségét (azokon a napokon, amikor kint 12 °C alatt van). A hazai épületenergetikai számítások standard éves értéke 75 081 hK, vagyis ') + code(S.t('75 081 ÷ 24 ≈ 3128 K·nap')) + S.t('. Enyhébb tél, melegebb vidék: kisebb szám.</p>') +
        S.t('<p><b>3. Megspórolt hő:</b> ') + code('Q = (U₀ − U₁) · A · HDD · 24 ÷ 1000') + ' = ' + nf(r.dU, 3) + ' × ' + nf(st.A, 0) + ' × ' + nf(st.hdd, 0) + ' × 24 ÷ 1000 = <b>' + nf(r.kwh, 0) + S.t(' kWh/év</b>.</p>') +
        S.t('<p><b>4. Energiahordozó:</b> ') + (st.futes === 'gaz' ? S.t('1 m³ gázból kb. ') + nf(D.gazKwh, 1) + S.t(' kWh hő lesz, a kazán ') + nf(st.eta, 0) + S.t('%-os hatásfokával: ') + nf(r.kwh, 0) + ' ÷ (' + nf(D.gazKwh, 1) + ' × ' + nf(st.eta / 100, 2) + ') = ' + nf(r.fuel, 0) + ' m³' + (st.gc > 0 ? '; a jelenlegi ' + nf(st.gc, 0) + S.t(' m³-es fogyasztásodból ennyi marad el, a kétsávos áron ') + code(S.t('költség(') + nf(st.gc, 0) + S.t(') − költség(') + nf(Math.max(0, st.gc - r.fuel), 0) + ')') : ' × ' + nf(st.gp2, 0) + ' Ft') : st.futes === 'hoszi' ? S.t('a hőszivattyú 1 kWh árammal ') + nf(st.cop, 1) + S.t(' kWh hőt ad: ') + nf(r.kwh, 0) + ' ÷ ' + nf(st.cop, 1) + ' = ' + nf(r.fuel, 0) + ' kWh × ' + nf(st.ep, 1) + ' Ft' : S.t('villanyfűtésnél 1 kWh áram = 1 kWh hő: ') + nf(r.fuel, 0) + ' kWh × ' + nf(st.ep, 1) + ' Ft') + ' = <b>' + ft(r.ft) + S.t('/év</b>.</p>') +
        S.t('<p><b>5. Megtérülés:</b> ') + ft(r.cost) + ' ÷ ' + ft(r.ft) + ' = ' + (isFinite(r.payback) ? nf(r.payback, 1) + S.t(' év') : '–') + S.t('. A grafikonon látszik a <b>csökkenő hozadék</b>: az első centiméterek hozzák a legtöbbet, a 20. cm már alig változtat.') + (uni() ? S.t(' (Q ∝ U₀ − 1/(1/U₀ + d/λ), ami d-ben konkáv, telítődő függvény.)') : '') + '</p>';
    }
    el.addEventListener('input', calc); el.addEventListener('change', calc);
    calc();
  }

  /* =====================================================================
   * Oldalak
   * ===================================================================== */
  var TOOLS = [
    { id: 'koltsegvetes', g: 'penz', ico: '🧾', title: S.t('Saját költségvetés'), run: koltsegvetes, txt: S.t('Bevételek és kiadások kategóriánként, összevetés az 50/30/20-as szabállyal, diagram, CSV export és import.'), kid: S.t('Mire megy el a pénzed?') },
    { id: 'celok', g: 'penz', ico: '🎯', title: S.t('Megtakarítási célok'), run: celok, txt: S.t('Laptop, jogsi, vésztartalék: határidőből havi összeg, haladásjelző, kamatos kamattal is.'), kid: S.t('Gyűjts valamire!') },
    { id: 'nyugdij', g: 'penz', ico: '🧓', title: S.t('Nyugdíj-kalkulátor'), run: nyugdij, txt: S.t('Önkéntes pénztár, NYESZ, nyugdíjbiztosítás 20%-os adójóváírással – mennyi lehet 65 éves korodra?'), kid: S.t('Mennyi lesz idős korodra?') },
    { id: 'hitelek', g: 'penz', ico: '🏦', title: S.t('Hitelek összehasonlítása'), run: hitelek, txt: S.t('2–4 ajánlat: havi törlesztő, teljes visszafizetés, többletköltség, THM, előtörlesztés.'), kid: S.t('Melyik hitel olcsóbb?') },
    { id: 'energia', g: 'haz', ico: '⚡', title: S.t('Energiaszámla-elemző'), run: energia, txt: S.t('Áram és gáz a rezsicsökkentett sávval, mit mennyi fogyaszt, tippek forintban.'), kid: S.t('Mennyi a villanyszámla?') },
    { id: 'napelem', g: 'haz', ico: '☀️', title: S.t('Napelem-megtérülés'), run: napelem, txt: S.t('kWp, éves termelés, szaldó vagy bruttó elszámolás – hány év alatt hozza vissza az árát?'), kid: S.t('Megéri a napelem?') },
    { id: 'szigeteles', g: 'haz', ico: '🧱', title: S.t('Szigetelés-kalkulátor'), run: szigeteles, txt: S.t('U-érték anyag és vastagság szerint, hőfokhíd → megtakarítás forintban, megtérülés.'), kid: S.t('Mennyit ér a szigetelés?') }
  ];
  function hub(main) {
    function grid(g) {
      return '<div class="learn-grid">' + TOOLS.filter(function (t) { return t.g === g; }).map(function (t) {
        return '<a class="card learn-tile pt-tile" href="#/penzterv/' + t.id + '"><span class="ico">' + t.ico + '</span><b>' + esc(t.title) + '</b><small>' + esc(uni() ? t.txt : t.txt) + '</small></a>';
      }).join('') + '</div>';
    }
    main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><span>Pénzügyi terv és háztartás</span></nav>') +
      S.t('<section class="learn-hero pt-hero"><h1>💼 Pénzügyi terv és fenntartható háztartás</h1><p class="lead">') + (uni() ? S.t('Számolós eszközök a saját pénzügyeidhez és az otthonod energiafelhasználásához – minden számításnál megnézheted a képleteket és a feltételezéseket.') : S.t('Tervezd meg a saját pénzedet, és nézd meg, hogyan lehet kevesebb energiával, olcsóbban élni. Minden adatod csak a te böngésződben marad.')) + '</p></section>' +
      S.t('<h2 class="pt-h2">💰 Személyes pénzügyi terv</h2>') + grid('penz') +
      S.t('<h2 class="pt-h2">🏡 Fenntartható háztartás</h2>') + grid('haz') +
      S.t('<div class="note"><b class="t">ℹ️ Fontos</b><p>Minden eredmény tájékoztató jellegű, egyszerűsített modellel készül, és nem pénzügyi tanácsadás. Az alapértékek a 2026-os magyar szabályokat és árakat követik, de mindegyik átírható – a saját számládon vagy ajánlatodban szereplő szám az irányadó.</p></div>') +
      '<div class="card pad">' + links([['#/szimulatorok', S.t('📊 Gazdasági szimulátorok')], ['#/szimulatorok/koltsegvetes', S.t('🧾 Családi költségvetés játék')], ['#/tantargy/penz-mindennap', S.t('📚 Pénz a mindennapokban')], ['#/tantargy/penzugy', S.t('📚 Pénzügyi ismeretek')], ['#/kepletek', S.t('∑ Képletgyűjtemény')], ['#/lecke/klima/mit-tehetsz', S.t('🌍 Lábnyom-kalkulátor')]]) + '</div>';
    return true;
  }
  S.addRoute('penzterv', {
    title: S.t('Pénzügyi terv és fenntartható háztartás'), nav: '',
    page: function (main, rest) {
      if (!rest || !rest[0]) return hub(main);
      var x = TOOLS.filter(function (t) { return t.id === rest[0]; })[0];
      if (!x) return false;
      main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><a href="#/penzterv">Pénzügyi terv és háztartás</a><span>›</span><span>') + esc(x.title) + '</span></nav>' +
        '<section class="learn-hero pt-hero pt-hero-' + x.g + '"><h1>' + x.ico + ' ' + esc(x.title) + '</h1><p class="lead">' + esc(x.txt) + '</p></section>' +
        '<div class="pt-tool" id="pt-tool"></div>' +
        '<nav class="row pt-other">' + TOOLS.filter(function (y) { return y !== x; }).map(function (y) { return '<a class="btn sm" href="#/penzterv/' + y.id + '">' + y.ico + ' ' + esc(y.title) + '</a>'; }).join('') + '</nav>';
      x.run(main.querySelector('#pt-tool'));
      return true;
    }
  });
})();
