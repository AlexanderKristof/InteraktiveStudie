/* MiTudi – Digitális készségek: interaktív gyakorlók.
 * Leckében:  widget: { type: 'digi-tablazat', options: { set: 'alap' | 'halado' | 'mind' } }  – mini táblázatkezelő saját képletértelmezővel + ellenőrzött feladatok
 *            widget: { type: 'digi-email' }      – e-mail-író gyakorló (címzett, másolat, titkos másolat, tárgy, melléklet, udvarias levél)
 *            widget: { type: 'digi-jelszo' }     – jelszóerősség-mérő (csak helyben számol, semmit nem küld és nem ment el)
 *            widget: { type: 'digi-adathalasz' } – „Adathalász vagy valódi?” e-mail/SMS-kvíz
 * Saját oldal: #/digi (mind a négy gyakorló egy helyen, nagyobb betűvel is).
 * A képletértelmező STUDIE.digiKeplet néven elérhető (tesztje: node tools/digi-teszt.js). */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  /* =====================================================================
   * 1. KÉPLETÉRTELMEZŐ – a magyar Excel szabályai szerint:
   *    pontosvessző az argumentumok között, tizedesvessző, magyar függvénynevek.
   * ===================================================================== */
  var ERR = { ref: S.t('#HIV!'), div: S.t('#ZÉRÓOSZTÓ!'), val: S.t('#ÉRTÉK!'), name: S.t('#NÉV?'), na: S.t('#HIÁNYZIK'), cyc: S.t('#KÖR!') };
  function E(code) { return { err: code }; }
  function isErr(v) { return v != null && typeof v === 'object' && !!v.err; }
  var LETTER = /[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű_]/, WORD = /[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű_0-9.]/;

  function colIndex(s) { s = s.toUpperCase(); var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64); return n - 1; }
  function colName(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function cellId(c, r) { return colName(c) + (r + 1); }
  function parseId(id) { var m = /^([A-Z]{1,2})(\d+)$/.exec(String(id).toUpperCase()); return m ? { c: colIndex(m[1]), r: parseInt(m[2], 10) - 1 } : null; }

  /* Tokenek: num, str, ref, fn, bool, err, op, '(', ')', ';', ':' – a ref tokenek a helyüket is megjegyzik (a másoláshoz). */
  function tokenize(src) {
    var t = [], i = 0, n = src.length, m;
    while (i < n) {
      var ch = src.charAt(i), rest = src.slice(i);
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9]/.test(ch) || (ch === '.' || ch === ',') && /[0-9]/.test(src.charAt(i + 1)) && !(t.length && (t[t.length - 1].t === 'num' || t[t.length - 1].t === 'ref' || t[t.length - 1].t === ')'))) {
        m = /^[0-9]*(?:[.,][0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(rest);
        t.push({ t: 'num', v: parseFloat(m[0].replace(',', '.')) }); i += m[0].length; continue;
      }
      if (ch === '"') {
        var j = i + 1, s = '';
        while (j < n) { if (src.charAt(j) === '"') { if (src.charAt(j + 1) === '"') { s += '"'; j += 2; continue; } break; } s += src.charAt(j); j++; }
        if (j >= n) throw E(ERR.val);
        t.push({ t: 'str', v: s }); i = j + 1; continue;
      }
      if (ch === '#') {
        m = /^#[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű\/0-9]+[!?]?/.exec(rest);
        if (!m) throw E(ERR.name);
        t.push({ t: 'err', v: m[0].toUpperCase() }); i += m[0].length; continue;
      }
      if (ch === '$' || LETTER.test(ch)) {
        m = /^(\$?)([A-Za-z]{1,2})(\$?)([0-9]+)/.exec(rest);
        if (m && !WORD.test(src.charAt(i + m[0].length) || ' ') && src.charAt(i + m[0].length) !== '(') {
          t.push({ t: 'ref', c: colIndex(m[2]), r: parseInt(m[4], 10) - 1, ac: !!m[1], ar: !!m[3], s: i, e: i + m[0].length }); i += m[0].length; continue;
        }
        if (ch === '$') throw E(ERR.name);
        m = /^[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű_][A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű_0-9.]*/.exec(rest);
        var w = m[0].toUpperCase(); i += m[0].length;
        if (src.charAt(i) === '(') t.push({ t: 'fn', v: w });
        else if (w === 'IGAZ' || w === 'TRUE') t.push({ t: 'bool', v: true });
        else if (w === 'HAMIS' || w === 'FALSE') t.push({ t: 'bool', v: false });
        else throw E(ERR.name);
        continue;
      }
      if (rest.slice(0, 2) === '<=' || rest.slice(0, 2) === '>=' || rest.slice(0, 2) === '<>') { t.push({ t: 'op', v: rest.slice(0, 2) }); i += 2; continue; }
      if ('+-*/^&=<>%'.indexOf(ch) >= 0) { t.push({ t: 'op', v: ch }); i++; continue; }
      if (ch === '(' || ch === ')' || ch === ':') { t.push({ t: ch }); i++; continue; }
      if (ch === ';' || ch === ',') { t.push({ t: ';' }); i++; continue; }
      throw E(ERR.name);
    }
    return t;
  }

  /* Rekurzív alászálló elemző → szintaxisfa. */
  function parse(src) {
    var tk = tokenize(src), p = 0;
    function peek() { return tk[p]; }
    function isOp(v) { var x = tk[p]; return x && x.t === 'op' && (v instanceof Array ? v.indexOf(x.v) >= 0 : x.v === v); }
    function cmp() { var a = concat(); while (isOp(['=', '<>', '<', '>', '<=', '>='])) { var o = tk[p++].v; a = { k: 'bin', o: o, a: a, b: concat() }; } return a; }
    function concat() { var a = add(); while (isOp('&')) { p++; a = { k: 'bin', o: '&', a: a, b: add() }; } return a; }
    function add() { var a = mul(); while (isOp(['+', '-'])) { var o = tk[p++].v; a = { k: 'bin', o: o, a: a, b: mul() }; } return a; }
    function mul() { var a = pow(); while (isOp(['*', '/'])) { var o = tk[p++].v; a = { k: 'bin', o: o, a: a, b: pow() }; } return a; }
    function pow() { var a = unary(); while (isOp('^')) { p++; a = { k: 'bin', o: '^', a: a, b: unary() }; } return a; }
    function unary() {
      if (isOp('-')) { p++; return { k: 'neg', a: unary() }; }
      if (isOp('+')) { p++; return unary(); }
      var a = primary();
      while (isOp('%')) { p++; a = { k: 'pct', a: a }; }
      return a;
    }
    function primary() {
      var x = tk[p++];
      if (!x) throw E(ERR.val);
      if (x.t === 'num' || x.t === 'str' || x.t === 'bool') return { k: 'lit', v: x.v };
      if (x.t === 'err') return { k: 'lit', v: E(x.v) };
      if (x.t === 'ref') {
        if (peek() && peek().t === ':') {
          p++; var y = tk[p++];
          if (!y || y.t !== 'ref') throw E(ERR.ref);
          return { k: 'range', c1: Math.min(x.c, y.c), r1: Math.min(x.r, y.r), c2: Math.max(x.c, y.c), r2: Math.max(x.r, y.r) };
        }
        return { k: 'ref', c: x.c, r: x.r };
      }
      if (x.t === '(') { var e = cmp(); if (!peek() || peek().t !== ')') throw E(ERR.val); p++; return e; }
      if (x.t === 'fn') {
        p++; /* '(' */
        var args = [];
        if (peek() && peek().t === ')') { p++; return { k: 'fn', n: x.v, args: args }; }
        while (true) {
          if (peek() && (peek().t === ';' || peek().t === ')')) args.push({ k: 'lit', v: null }); /* üres argumentum */
          else args.push(cmp());
          var z = tk[p++];
          if (!z) throw E(ERR.val);
          if (z.t === ')') break;
          if (z.t !== ';') throw E(ERR.val);
        }
        return { k: 'fn', n: x.v, args: args };
      }
      throw E(ERR.val);
    }
    var tree = cmp();
    if (p < tk.length) throw E(ERR.val);
    return tree;
  }

  /* Nyers cellatartalom értelmezése (nem képlet): szám (tizedesvessző, ezres szóköz, %), vagy szöveg. */
  function literal(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (s === '') return null;
    var c = s.replace(/[\s ]/g, '');
    if (/^[-+]?(\d+([.,]\d+)?|[.,]\d+)%?$/.test(c)) { var pc = /%$/.test(c), v = parseFloat(c.replace('%', '').replace(',', '.')); return pc ? v / 100 : v; }
    var u = s.toUpperCase();
    if (u === 'IGAZ') return true;
    if (u === 'HAMIS') return false;
    return s;
  }
  function toNum(v) {
    if (isErr(v)) return v;
    if (v == null) return 0;
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    var l = literal(v);
    return typeof l === 'number' ? l : E(ERR.val);
  }
  function toStr(v) {
    if (v == null) return '';
    if (typeof v === 'boolean') return v ? 'IGAZ' : 'HAMIS';
    if (typeof v === 'number') return fmtNum(v);
    return String(v);
  }
  function compare(a, b) { /* Excel: szám < szöveg < logikai; a szöveget kis- és nagybetűtől függetlenül hasonlítja */
    function rank(x) { return typeof x === 'number' ? 0 : typeof x === 'string' ? 1 : 2; }
    if (a == null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0;
    if (b == null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0;
    var ra = rank(a), rb = rank(b);
    if (ra !== rb) return ra - rb;
    if (ra === 1) { a = a.toLowerCase(); b = b.toLowerCase(); return a.localeCompare(b, 'hu'); }
    if (ra === 2) { a = a ? 1 : 0; b = b ? 1 : 0; }
    return a < b ? -1 : a > b ? 1 : 0;
  }
  /* Feltétel a DARABTELI / SZUMHA függvényhez: ">25", "<>alma", "=5", "alma" vagy egy szám. */
  function criterion(c) {
    if (typeof c === 'number' || typeof c === 'boolean') return function (v) { return v != null && compare(v, c) === 0 && typeof v === typeof c; };
    var s = String(c == null ? '' : c), m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(s), op = m[1] || '=', rhs = literal(m[2]);
    return function (v) {
      if (rhs == null) return op === '=' ? v == null || v === '' : op === '<>' ? !(v == null || v === '') : false;
      if (v == null) return op === '<>';
      if (typeof rhs === 'number' && typeof v !== 'number') return op === '<>';
      if (typeof rhs === 'string' && typeof v !== 'string') return op === '<>';
      var k = compare(v, rhs);
      return op === '=' ? k === 0 : op === '<>' ? k !== 0 : op === '<' ? k < 0 : op === '>' ? k > 0 : op === '<=' ? k <= 0 : k >= 0;
    };
  }

  var ALIAS = { SUM: 'SZUM', AVERAGE: 'ÁTLAG', ATLAG: 'ÁTLAG', IF: 'HA', COUNT: 'DARAB', COUNTA: 'DARAB2', COUNTIF: 'DARABTELI', SUMIF: 'SZUMHA', ROUND: 'KEREKÍTÉS', KEREKITES: 'KEREKÍTÉS', AND: 'ÉS', ES: 'ÉS', OR: 'VAGY' };
  var FN_LIST = ['SZUM', 'ÁTLAG', 'MAX', 'MIN', 'DARAB', 'DARAB2', 'HA', 'DARABTELI', 'SZUMHA', 'KEREKÍTÉS', 'ÉS', 'VAGY'];

  function Sheet(cols, rows) { this.cols = cols || 6; this.rows = rows || 10; this.raw = {}; this.cache = {}; }
  Sheet.prototype.set = function (id, raw) { id = String(id).toUpperCase(); if (raw == null || String(raw) === '') delete this.raw[id]; else this.raw[id] = String(raw); this.cache = {}; };
  Sheet.prototype.get = function (id) { return this.raw[String(id).toUpperCase()] || ''; };
  Sheet.prototype.load = function (obj) { for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) this.set(k, obj[k]); return this; };
  Sheet.prototype.clone = function () { var s = new Sheet(this.cols, this.rows); for (var k in this.raw) s.raw[k] = this.raw[k]; return s; };
  Sheet.prototype.value = function (id) {
    id = String(id).toUpperCase();
    if (Object.prototype.hasOwnProperty.call(this.cache, id)) {
      if (this.cache[id] === VISITING) return E(ERR.cyc);
      return this.cache[id];
    }
    var raw = this.raw[id], v;
    if (raw == null) v = null;
    else if (raw.charAt(0) === '=' && raw.length > 1) {
      this.cache[id] = VISITING;
      v = this.evalFormula(raw.slice(1));
    } else v = literal(raw);
    this.cache[id] = v;
    return v;
  };
  var VISITING = { visiting: true };
  Sheet.prototype.evalFormula = function (src) {
    var tree;
    try { tree = parse(src); } catch (e) { return isErr(e) ? e : E(ERR.val); }
    try { var v = this.ev(tree); return v && v.range ? E(ERR.val) : v; } catch (e2) { if (isErr(e2)) return e2; throw e2; }
  };
  Sheet.prototype.cell = function (c, r) {
    if (c < 0 || r < 0) return E(ERR.ref);
    if (c >= this.cols || r >= this.rows) return null; /* a rácson kívül: üres */
    return this.value(cellId(c, r));
  };
  Sheet.prototype.ev = function (n) {
    var self = this, a, b;
    switch (n.k) {
      case 'lit': return n.v;
      case 'ref': return this.cell(n.c, n.r);
      case 'range': return { range: true, n: n };
      case 'neg': a = toNum(this.ev(n.a)); return isErr(a) ? a : -a;
      case 'pct': a = toNum(this.ev(n.a)); return isErr(a) ? a : a / 100;
      case 'bin':
        a = this.ev(n.a); b = this.ev(n.b);
        if (a && a.range || b && b.range) return E(ERR.val);
        if (isErr(a)) return a; if (isErr(b)) return b;
        if (n.o === '&') return toStr(a) + toStr(b);
        if ('+-*/^'.indexOf(n.o) >= 0) {
          a = toNum(a); b = toNum(b);
          if (isErr(a)) return a; if (isErr(b)) return b;
          if (n.o === '+') return a + b;
          if (n.o === '-') return a - b;
          if (n.o === '*') return a * b;
          if (n.o === '/') return b === 0 ? E(ERR.div) : a / b;
          var pw = Math.pow(a, b); return isFinite(pw) ? pw : E(S.t('#SZÁM!'));
        }
        var k = compare(a, b);
        return n.o === '=' ? k === 0 : n.o === '<>' ? k !== 0 : n.o === '<' ? k < 0 : n.o === '>' ? k > 0 : n.o === '<=' ? k <= 0 : k >= 0;
      case 'fn': return this.fn(ALIAS[n.n] || n.n, n.args);
    }
    return E(ERR.val);
  };
  /* Egy argumentum értékei: tartománynál a cellák (rangeFlag = true), egyébként egy érték. */
  Sheet.prototype.vals = function (arg) {
    var v = this.ev(arg);
    if (v && v.range) {
      var out = [], g = v.n;
      for (var r = g.r1; r <= g.r2; r++) for (var c = g.c1; c <= g.c2; c++) out.push({ v: this.cell(c, r), fromRange: true });
      return out;
    }
    return [{ v: v, fromRange: arg.k === 'ref' }];
  };
  /* Számok gyűjtése: tartományból/hivatkozásból csak a valódi számok; közvetlen argumentumból a számmá alakítható érték. */
  Sheet.prototype.nums = function (args) {
    var out = [];
    for (var i = 0; i < args.length; i++) {
      var list = this.vals(args[i]);
      for (var j = 0; j < list.length; j++) {
        var x = list[j].v;
        if (isErr(x)) throw x;
        if (list[j].fromRange) { if (typeof x === 'number') out.push(x); }
        else if (x != null) { var y = toNum(x); if (isErr(y)) throw y; out.push(y); }
      }
    }
    return out;
  };
  Sheet.prototype.fn = function (name, args) {
    var nums, i, s, list, self = this;
    function need(min, max) { if (args.length < min || args.length > max) throw E(ERR.val); }
    switch (name) {
      case 'SZUM': nums = this.nums(args); s = 0; for (i = 0; i < nums.length; i++) s += nums[i]; return s;
      case 'ÁTLAG': nums = this.nums(args); if (!nums.length) return E(ERR.div); s = 0; for (i = 0; i < nums.length; i++) s += nums[i]; return s / nums.length;
      case 'MAX': nums = this.nums(args); return nums.length ? Math.max.apply(null, nums) : 0;
      case 'MIN': nums = this.nums(args); return nums.length ? Math.min.apply(null, nums) : 0;
      case 'DARAB': /* COUNT: a számokat számolja (hibát nem dob) */
        s = 0;
        for (i = 0; i < args.length; i++) { list = this.vals(args[i]); list.forEach(function (x) { if (typeof x.v === 'number' || (!x.fromRange && typeof x.v === 'string' && typeof literal(x.v) === 'number')) s++; }); }
        return s;
      case 'DARAB2': /* COUNTA: a nem üres cellákat számolja */
        s = 0;
        for (i = 0; i < args.length; i++) { list = this.vals(args[i]); list.forEach(function (x) { if (x.v != null) s++; }); }
        return s;
      case 'HA':
        need(1, 3);
        var c = this.ev(args[0]);
        if (c && c.range) return E(ERR.val);
        if (isErr(c)) return c;
        var cv = typeof c === 'string' ? (c.toUpperCase() === 'IGAZ' ? true : c.toUpperCase() === 'HAMIS' ? false : E(ERR.val)) : toNum(c);
        if (isErr(cv)) return cv;
        var pick = cv ? args[1] : args[2];
        if (!pick) return cv ? true : false;
        var pv = this.ev(pick);
        if (pv && pv.range) return E(ERR.val);
        return pv == null ? 0 : pv;
      case 'DARABTELI':
        need(2, 2);
        list = this.vals(args[0]);
        if (!list.length || !list[0].fromRange) return E(ERR.val);
        var cr = this.ev(args[1]); if (isErr(cr)) return cr;
        var f = criterion(cr); s = 0;
        list.forEach(function (x) { if (!isErr(x.v) && f(x.v)) s++; });
        return s;
      case 'SZUMHA':
        need(2, 3);
        list = this.vals(args[0]);
        var sumList = args[2] ? this.vals(args[2]) : list;
        var cr2 = this.ev(args[1]); if (isErr(cr2)) return cr2;
        var f2 = criterion(cr2); s = 0;
        for (i = 0; i < list.length; i++) { if (!isErr(list[i].v) && f2(list[i].v) && sumList[i] && typeof sumList[i].v === 'number') s += sumList[i].v; }
        return s;
      case 'KEREKÍTÉS':
        need(2, 2);
        var x = toNum(this.ev(args[0])), d = toNum(this.ev(args[1]));
        if (isErr(x)) return x; if (isErr(d)) return d;
        d = Math.trunc ? Math.trunc(d) : (d < 0 ? Math.ceil(d) : Math.floor(d));
        var m = Math.pow(10, d), y = Math.abs(x) * m;
        y = Math.round(parseFloat(y.toPrecision(15)));
        return (x < 0 ? -y : y) / m;
      case 'ÉS': case 'VAGY':
        if (!args.length) return E(ERR.val);
        var all = true, any = false;
        for (i = 0; i < args.length; i++) {
          list = this.vals(args[i]);
          for (var j = 0; j < list.length; j++) { var q = list[j].v; if (isErr(q)) return q; if (q == null || typeof q === 'string') continue; var t = toNum(q) ? true : false; all = all && t; any = any || t; }
        }
        return name === 'ÉS' ? all : any;
    }
    return E(ERR.name);
  };

  /* Megjelenítés: tizedesvessző, lebegőpontos zaj nélkül. */
  function fmtNum(v) {
    if (!isFinite(v)) return ERR.div;
    var x = parseFloat(v.toPrecision(12));
    if (x === 0) x = 0; /* ne legyen „-0” */
    return S.fmtNum(x, null, 'raw');
  }
  function show(v) {
    if (v == null) return '';
    if (isErr(v)) return v.err;
    if (typeof v === 'number') return fmtNum(v);
    if (typeof v === 'boolean') return v ? 'IGAZ' : 'HAMIS';
    return String(v);
  }
  /* Képlet másolása (kitöltés) dr sorral és dc oszloppal arrébb: a $ nélküli részek elmozdulnak, a $-osak maradnak. */
  function shift(raw, dr, dc) {
    raw = String(raw || '');
    if (raw.charAt(0) !== '=') return raw;
    var src = raw.slice(1), tk;
    try { tk = tokenize(src); } catch (e) { return raw; }
    var out = '', last = 0;
    tk.forEach(function (x) {
      if (x.t !== 'ref') return;
      var c = x.ac ? x.c : x.c + dc, r = x.ar ? x.r : x.r + dr;
      out += src.slice(last, x.s) + (c < 0 || r < 0 ? ERR.ref : (x.ac ? '$' : '') + colName(c) + (x.ar ? '$' : '') + (r + 1));
      last = x.e;
    });
    return '=' + out + src.slice(last);
  }
  function sameValue(a, b) {
    if (isErr(a) || isErr(b)) return isErr(a) && isErr(b) && a.err === b.err;
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
    if (typeof a === 'string' && typeof b === 'string') return a.trim().toLowerCase() === b.trim().toLowerCase();
    return a === b;
  }

  S.digiKeplet = { Sheet: Sheet, parse: parse, tokenize: tokenize, literal: literal, show: show, shift: shift, sameValue: sameValue, colName: colName, cellId: cellId, parseId: parseId, ERR: ERR, FN_LIST: FN_LIST };


  /* =====================================================================
   * Közös segédek
   * ===================================================================== */
  function head(t, h) { return '<div class="w-title">' + esc(t) + '</div>' + (h ? '<p class="w-help">' + S.inline(h) + '</p>' : ''); }
  function pts(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function md(t) { return S.md(t); }

  /* =====================================================================
   * 2. TÁBLÁZAT-GYAKORLÓ
   * ===================================================================== */
  /* nem magyar felületen angol függvénynevek és vessző a megjelenített megoldásban, angol szöveg a HA-feladatban */
  var HUL = S.lang === 'hu', PASS = HUL ? 'megfelelt' : 'pass', FAIL = HUL ? 'nem felelt meg' : 'fail';
  var EN_FN = { SZUM: 'SUM', 'ÁTLAG': 'AVERAGE', HA: 'IF', DARAB: 'COUNT', DARAB2: 'COUNTA', DARABTELI: 'COUNTIF', SZUMHA: 'SUMIF', 'KEREKÍTÉS': 'ROUND', 'ÉS': 'AND', VAGY: 'OR' };
  function haT(r) { return '=HA(B' + r + '>=50;"' + PASS + '";"' + FAIL + '")'; }
  function showF(f) {
    if (HUL) return f;
    return String(f).replace(/[A-ZÁÉÍÓÖŐÚÜŰ][A-ZÁÉÍÓÖŐÚÜŰ0-9]*(?=\()/g, function (n) { return EN_FN[n] || n; }).replace(/;/g, ',');
  }
  var TASKS = [
    { id: 'osszeadas', set: 'alap', title: S.t('Összeadás képlettel'), cols: 3, rows: 7,
      text: S.t('A bevásárlólistán három tétel van. Írd a **B5** cellába azt a képletet, amely összeadja a három árat!\n\nKattints a B5 cellára, és írd be: `=B2+B3+B4`, majd nyomj **Entert**.'),
      hint: S.t('Minden képlet egyenlőségjellel (=) kezdődik. A cellákra a nevükkel hivatkozol: oszlop betűje + sor száma.'),
      data: { A1: S.t('Tétel'), B1: S.t('Ár (Ft)'), A2: S.t('Kenyér'), B2: '890', A3: S.t('Tej'), B3: '420', A4: S.t('Alma'), B4: '1350', A5: S.t('Összesen') },
      targets: { B5: '=B2+B3+B4' } },
    { id: 'szum', set: 'alap', title: S.t('SZUM: sok szám összege'), cols: 3, rows: 9,
      text: S.t('Egy hónap kiadásai a B2:B7 cellákban vannak. Írd a **B8** cellába a **SZUM** függvénnyel az összeget!\n\nA `B2:B7` jelentése: B2-től B7-ig minden cella (ez egy **tartomány**).'),
      hint: S.t('=SZUM(B2:B7) – a kettőspont a tartomány két végét köti össze.'),
      data: { A1: S.t('Kiadás'), B1: S.t('Összeg (Ft)'), A2: S.t('Lakbér'), B2: '120000', A3: S.t('Rezsi'), B3: '38500', A4: S.t('Élelmiszer'), B4: '72000', A5: S.t('Gyógyszer'), B5: '9800', A6: S.t('Telefon'), B6: '5990', A7: S.t('Bérlet'), B7: '3780', A8: S.t('Összesen') },
      targets: { B8: '=SZUM(B2:B7)' }, must: 'SZUM' },
    { id: 'atlag', set: 'alap', title: S.t('ÁTLAG: átlaghőmérséklet'), cols: 3, rows: 10,
      text: S.t('Egy hét napi középhőmérséklete a B2:B8 cellákban van. Számold ki a **B9** cellába az **ÁTLAG** függvénnyel a heti átlagot!'),
      hint: S.t('=ÁTLAG(B2:B8). Ha nincs ékezet a billentyűzeteden, itt az =ATLAG(B2:B8) is működik, de a magyar Excelben ÁTLAG a pontos név.'),
      data: { A1: S.t('Nap'), B1: '°C', A2: S.t('hétfő'), B2: '18', A3: 'kedd', B3: '21', A4: 'szerda', B4: '24', A5: S.t('csütörtök'), B5: '23', A6: S.t('péntek'), B6: '19', A7: 'szombat', B7: '17', A8: S.t('vasárnap'), B8: '18', A9: S.t('Átlag') },
      targets: { B9: S.t('=ÁTLAG(B2:B8)') }, must: 'ÁTLAG' },
    { id: 'maxmin', set: 'alap', title: S.t('MAX és MIN: legnagyobb, legkisebb'), cols: 3, rows: 11,
      text: S.t('Ugyanaz a hét. Írd a **B9** cellába a **legmelegebb** nap hőmérsékletét (**MAX**), a **B10** cellába a **leghidegebbét** (**MIN**) – képlettel!'),
      hint: S.t('=MAX(B2:B8) és =MIN(B2:B8).'),
      data: { A1: S.t('Nap'), B1: '°C', A2: S.t('hétfő'), B2: '18', A3: 'kedd', B3: '21', A4: 'szerda', B4: '24', A5: S.t('csütörtök'), B5: '23', A6: S.t('péntek'), B6: '19', A7: 'szombat', B7: '17', A8: S.t('vasárnap'), B8: '18', A9: S.t('Legmelegebb'), A10: S.t('Leghidegebb') },
      targets: { B9: '=MAX(B2:B8)', B10: '=MIN(B2:B8)' } },
    { id: 'darab', set: 'alap', title: S.t('DARAB: hány számot írtunk be?'), cols: 3, rows: 11,
      text: S.t('A klubtagok befizetéseit írtuk fel, de nem mindenki fizetett: ahol üres a cella vagy szöveg áll, ott nincs befizetés. Írd a **B10** cellába a **DARAB** függvénnyel, **hányan fizettek** (hány szám van a B2:B9 tartományban)!'),
      hint: S.t('=DARAB(B2:B9) – a DARAB csak a számokat számolja meg, az üres és a szöveges cellát nem.'),
      data: { A1: S.t('Név'), B1: S.t('Befizetés (Ft)'), A2: 'Anna', B2: '3000', A3: S.t('Béla'), B3: '3000', A4: 'Csilla', B4: S.t('majd jövő héten'), A5: S.t('Dénes'), B5: '3000', A6: 'Erzsi', A7: 'Feri', B7: '1500', A8: 'Gizi', B8: '3000', A9: 'Huba', A10: S.t('Fizetett (fő)') },
      targets: { B10: '=DARAB(B2:B9)' }, must: 'DARAB' },
    { id: 'szorzas-lefele', set: 'alap', title: S.t('Szorzás és másolás lefelé'), cols: 4, rows: 8,
      text: S.t('Számold ki a **D** oszlopba minden sorban a fizetendő összeget: **egységár × darab**.\n\n1. Írd a **D2** cellába: `=B2*C2`\n2. Maradj a D2 cellán, és nyomd meg a **⇊ Kitöltés lefelé** gombot (az Excelben a cella jobb alsó sarkát kell lehúzni).\n\nFigyeld meg: a lejjebb másolt képletben a sorszám magától nő (D3-ban `=B3*C3` lesz). Ez a **relatív hivatkozás**.'),
      hint: S.t('A szorzás jele a csillag (*), az osztásé a perjel (/).'),
      data: { A1: S.t('Termék'), B1: S.t('Egységár'), C1: S.t('Darab'), D1: S.t('Fizetendő'), A2: S.t('Füzet'), B2: '350', C2: '4', A3: S.t('Toll'), B3: '290', C3: '6', A4: S.t('Ragasztó'), B4: '480', C4: '2', A5: S.t('Olló'), B5: '1290', C5: '1', A6: S.t('Mappa'), B6: '590', C6: '3' },
      targets: { D2: '=B2*C2', D3: '=B3*C3', D4: '=B4*C4', D5: '=B5*C5', D6: '=B6*C6' } },
    { id: 'abszolut', set: 'halado', title: S.t('Abszolút hivatkozás: $'), cols: 5, rows: 8,
      text: S.t('Az **E1** cellában van az ÁFA-kulcs (27%). Számold ki a **C** oszlopba minden nettó árhoz az **ÁFA összegét**: nettó ár × ÁFA-kulcs.\n\nÍrd a **C2** cellába: `=B2*$E$1`, majd **töltsd ki lefelé** C6-ig.\n\nA dollárjel **rögzíti** az E1 cellát: másoláskor nem csúszik el. Próbáld ki dollárjel nélkül is (`=B2*E1`) – lefelé másolva hibás lesz, mert E2, E3… üres!'),
      hint: S.t('Az Excelben a hivatkozás beírása után az F4 billentyű teszi ki a dollárjeleket.'),
      data: { A1: S.t('Termék'), B1: S.t('Nettó ár'), C1: S.t('ÁFA'), D1: '', E1: '27%', A2: 'Laptop', B2: '250000', A3: S.t('Egér'), B3: '6000', A4: S.t('Táska'), B4: '12000', A5: S.t('Kábel'), B5: '2500', A6: S.t('Nyomtató'), B6: '48000' },
      targets: { C2: '=B2*$E$1', C3: '=B3*$E$1', C4: '=B4*$E$1', C5: '=B5*$E$1', C6: '=B6*$E$1' } },
    { id: 'ha-szoveg', set: 'halado', title: S.t('HA: megfelelt vagy nem?'), cols: 3, rows: 8,
      text: S.t('Egy tanfolyam záróvizsgáján **legalább 50 pont** kell a sikerhez. Írd a **C** oszlopba a HA függvénnyel: ha a pont legalább 50, akkor „megfelelt”, különben „nem felelt meg”.\n\nC2-be: `=HA(B2>=50;"megfelelt";"nem felelt meg")`, majd töltsd ki lefelé C6-ig.'),
      hint: S.t('A HA három része pontosvesszővel elválasztva: feltétel; mi legyen, ha igaz; mi legyen, ha hamis. A szöveget idézőjelbe kell tenni. A „legalább” jele: >='),
      data: { A1: S.t('Név'), B1: S.t('Pont'), C1: S.t('Eredmény'), A2: 'Kati', B2: '72', A3: 'Laci', B3: '49', A4: 'Marika', B4: '50', A5: S.t('Nándor'), B5: '31', A6: 'Olga', B6: '88' },
      targets: { C2: haT(2), C3: haT(3), C4: haT(4), C5: haT(5), C6: haT(6) }, must: 'HA' },
    { id: 'ha-szallitas', set: 'halado', title: S.t('HA számokkal: szállítási díj'), cols: 3, rows: 7,
      text: S.t('Egy webshop **15 000 Ft-tól ingyen** szállít, alatta **1 490 Ft** a szállítás. Írd a **C** oszlopba a szállítási díjat a HA függvénnyel (C2-től C5-ig)!\n\nSegítség: `=HA(B2>=15000;0;1490)`'),
      hint: S.t('Ha a feltétel teljesül (a kosár legalább 15 000 Ft), a díj 0; különben 1490. Számot nem kell idézőjelbe tenni.'),
      data: { A1: S.t('Rendelés'), B1: S.t('Kosár (Ft)'), C1: S.t('Szállítás (Ft)'), A2: '1.', B2: '12990', A3: '2.', B3: '15000', A4: '3.', B4: '8450', A5: '4.', B5: '23700' },
      targets: { C2: '=HA(B2>=15000;0;1490)', C3: '=HA(B3>=15000;0;1490)', C4: '=HA(B4>=15000;0;1490)', C5: '=HA(B5>=15000;0;1490)' }, must: 'HA' },
    { id: 'maradek', set: 'halado', title: S.t('Mennyi marad a hónap végére?'), cols: 3, rows: 10,
      text: S.t('A **B1** cellában a havi nyugdíj (vagy fizetés) van, a B3:B8 cellákban a kiadások. Írd a **B9** cellába, **mennyi pénz marad**: a bevételből vond ki a kiadások összegét!'),
      hint: S.t('Egy képletben függvényt és műveletet is használhatsz: =B1-SZUM(B3:B8)'),
      data: { A1: S.t('Bevétel'), B1: '268000', A2: S.t('Kiadások:'), A3: S.t('Rezsi'), B3: '41200', A4: S.t('Élelmiszer'), B4: '86000', A5: S.t('Gyógyszer'), B5: '14500', A6: S.t('Telefon, internet'), B6: '9990', A7: S.t('Közös költség'), B7: '22000', A8: S.t('Ajándék unokáknak'), B8: '15000', A9: S.t('Marad') },
      targets: { B9: '=B1-SZUM(B3:B8)' } },
    { id: 'darabteli', set: 'halado', title: S.t('DARABTELI: hány meleg nap volt?'), cols: 3, rows: 10,
      text: S.t('Hány napon volt **25 °C-nál melegebb**? Írd a **B9** cellába a **DARABTELI** függvénnyel!\n\nA feltételt idézőjelbe kell tenni: `=DARABTELI(B2:B8;">25")`'),
      hint: S.t('A DARABTELI két része: a tartomány; a feltétel. A „nagyobb mint” jele: >'),
      data: { A1: S.t('Nap'), B1: '°C', A2: S.t('hétfő'), B2: '24', A3: 'kedd', B3: '27', A4: 'szerda', B4: '29', A5: S.t('csütörtök'), B5: '25', A6: S.t('péntek'), B6: '31', A7: 'szombat', B7: '22', A8: S.t('vasárnap'), B8: '26', A9: S.t('Meleg napok') },
      targets: { B9: '=DARABTELI(B2:B8;">25")' }, must: 'DARABTELI' },
    { id: 'kerekites', set: 'halado', title: S.t('KEREKÍTÉS: kerek átlag'), cols: 3, rows: 8,
      text: S.t('Öt hónap villanyszámlájának átlagát szeretnénk **egész forintra kerekítve** látni. Írd a **B7** cellába: az ÁTLAG eredményét kerekítsd 0 tizedesjegyre a **KEREKÍTÉS** függvénnyel!'),
      hint: S.t('Függvényt függvénybe is tehetsz: =KEREKÍTÉS(ÁTLAG(B2:B6);0)'),
      data: { A1: S.t('Hónap'), B1: S.t('Villanyszámla (Ft)'), A2: S.t('június'), B2: '9875', A3: S.t('július'), B3: '11240', A4: 'augusztus', B4: '12013', A5: 'szeptember', B5: '8990', A6: S.t('október'), B6: '10457', A7: S.t('Átlag (kerekítve)') },
      targets: { B7: S.t('=KEREKÍTÉS(ÁTLAG(B2:B6);0)') }, must: 'KEREKÍTÉS' }
  ];
  S.digiTasks = TASKS;
  var FACTORS = [1.37, 0.81, 1.9, 0.6, 1.13, 2.2, 0.45, 1.6, 0.92, 1.25], FACTORS2 = [0.55, 1.7, 0.72, 2.3, 0.4, 1.45, 3.1, 0.66, 1.2, 0.85];

  /* Feladat-ellenőrzés: az eredmény egyezzen az eredeti adatokon ÉS egy „megváltoztatott” adatsoron is
   * (így derül ki, ha valaki a végeredményt írta be szám formájában, nem képletet). */
  function checkTask(task, userRaw) {
    var K = S.digiKeplet, res = { ok: true, cells: {}, msgs: [] };
    function build(raws, perturb) {
      /* perturb: 0 = eredeti adatok, 1 és 2 = kétféle módon megváltoztatott számok (a 2-esnél egy szám ki is törlődik) */
      var sh = new K.Sheet(task.cols, task.rows), k = 0, id, F = perturb === 2 ? FACTORS2 : FACTORS;
      for (id in task.data) {
        var v = task.data[id], lit = K.literal(v);
        if (perturb && typeof lit === 'number' && !task.targets[id] && !/%$/.test(v)) {
          v = perturb === 2 && k === 1 ? '' : String(Math.round(lit * F[k % F.length] * 100) / 100); k++;
        }
        sh.set(id, v);
      }
      for (id in raws) if (raws[id] !== task.data[id]) sh.set(id, raws[id]); /* csak a felhasználó által beírt / átírt cellák */
      return sh;
    }
    var user = {}, exp = {}, id;
    for (id in userRaw) user[id] = userRaw[id];
    for (id in task.targets) exp[id] = task.targets[id];
    var anyHard = false, anyMissing = false, mustMissing = false;
    [0, 1, 2].forEach(function (pert) {
      var su = build(user, pert), se = build(exp, pert);
      for (var t in task.targets) {
        var raw = user[t] || '';
        if (raw.charAt(0) !== '=') { res.cells[t] = false; if (!pert) anyMissing = true; continue; }
        var okv = K.sameValue(su.value(t), se.value(t));
        if (!okv) { if (pert && res.cells[t] !== false) anyHard = true; res.cells[t] = false; }
        else if (res.cells[t] !== false) res.cells[t] = true;
      }
    });
    for (id in task.targets) if (!res.cells[id]) res.ok = false;
    if (task.must) {
      var names = [task.must].concat(Object.keys(ALIAS).filter(function (k) { return ALIAS[k] === task.must; }));
      var used = Object.keys(task.targets).some(function (t) { return names.some(function (nm) { return S.norm(user[t] || '').toUpperCase().indexOf(S.norm(nm).toUpperCase()) >= 0; }); });
      if (!used) mustMissing = true;
    }
    if (anyMissing) res.msgs.push(S.t('Van olyan kért cella, amelyikben nincs **képlet**. A képlet mindig **=** jellel kezdődik.'));
    if (anyHard) res.msgs.push(S.t('Úgy tűnik, valahol számot írtál be a cellahivatkozás helyett. Ha a táblázat adatai változnak, a képletnek is helyes eredményt kell adnia – hivatkozz a cellákra (például B2)!'));
    if (res.ok && mustMissing) res.msgs.push(S.t('Jó az eredmény! Próbáld meg a feladatban kért **') + showF(task.must + '(').slice(0, -1) + S.t('** függvénnyel is – sok adatnál az sokkal rövidebb.'));
    return res;
  }
  S.digiCheckTask = checkTask;

  S.addWidget('digi-tablazat', function (el, o) {
    var K = S.digiKeplet, set = o.set || 'mind';
    var tasks = TASKS.filter(function (t) { return set === 'mind' || t.set === set; });
    var done = S.store.get('digi.tabla', {});
    var FREE = { id: 'szabad', title: S.t('Szabad gyakorlás'), cols: 6, rows: 10, free: true,
      text: S.t('Itt bármit kipróbálhatsz. Írj számokat az A oszlopba, aztán próbálj ki képleteket, például `=SZUM(A1:A5)`, `=ÁTLAG(A1:A5)`, `=HA(A1>10;"sok";"kevés")`, `=A1*2`.\n\nIsmert függvények: ') + K.FN_LIST.join(', ') + '.',
      data: { A1: '12', A2: '7', A3: '25', A4: '3', A5: '18', B1: '=A1*2', C1: '=SZUM(A1:A5)' }, targets: {} };
    var cur = null, sheet = null, sel = 'A1', fb = '';
    el.classList.add('dg-tab');
    el.innerHTML = head(S.t('Táblázat-gyakorló'), S.t('Működő kis táblázatkezelő, ugyanazokkal a **magyar függvénynevekkel** (SZUM, ÁTLAG, HA…) és **pontosvesszővel**, mint a magyar Excel. Kattints egy cellára, írj bele, és nyomj **Entert**. Minden a gépeden marad.')) +
      '<div class="dg-tasks" role="tablist"></div><div class="dg-task"></div>' +
      S.t('<div class="dg-bar"><span class="dg-name" aria-label="Kijelölt cella">A1</span><span class="dg-fx">fx</span><input class="dg-fxin" type="text" aria-label="Képletsor: a kijelölt cella tartalma" autocomplete="off" autocapitalize="off" spellcheck="false"></div>') +
      S.t('<div class="dg-tools"><button type="button" class="btn sm" data-a="down1">⬇ Másolás 1 sorral lejjebb</button><button type="button" class="btn sm" data-a="fill">⇊ Kitöltés lefelé</button><button type="button" class="btn sm" data-a="clear">🧹 Cella törlése</button><button type="button" class="btn sm" data-a="chart">📊 Diagram</button><button type="button" class="btn sm" data-a="reset">↺ Újrakezdés</button></div>') +
      '<div class="dg-gridwrap"><table class="dg-grid"></table></div><div class="dg-chart" hidden></div>' +
      S.t('<div class="dg-actions"><button type="button" class="btn primary" data-a="check">✔ Ellenőrzés</button><button type="button" class="btn" data-a="hint">💡 Súgó</button><button type="button" class="btn" data-a="sol">👀 Megoldás</button><span class="dg-score"></span></div><div class="dg-fb" aria-live="polite"></div>');
    var gridEl = el.querySelector('.dg-grid'), fx = el.querySelector('.dg-fxin'), nameEl = el.querySelector('.dg-name'), fbEl = el.querySelector('.dg-fb'), chartEl = el.querySelector('.dg-chart');

    function score() { var n = 0; TASKS.forEach(function (t) { if (done[t.id]) n++; }); return n; }
    function paintTabs() {
      el.querySelector('.dg-tasks').innerHTML = tasks.map(function (t, i) {
        return '<button type="button" class="chip' + (cur === t ? ' on' : '') + (done[t.id] ? ' dg-done' : '') + '" data-t="' + t.id + '">' + (done[t.id] ? '✓ ' : (i + 1) + '. ') + esc(t.title) + '</button>';
      }).join('') + '<button type="button" class="chip' + (cur === FREE ? ' on' : '') + S.t('" data-t="szabad">✏️ Szabad gyakorlás</button>');
      el.querySelector('.dg-score').innerHTML = '🏅 <b>' + pts(score() * 500) + S.t('</b> pont · ') + score() + '/' + TASKS.length + S.t(' feladat kész');
    }
    function open(t) {
      cur = t; sheet = new K.Sheet(t.cols, t.rows).load(t.data); sel = t.free ? 'A1' : Object.keys(t.targets)[0]; fbEl.innerHTML = ''; chartEl.hidden = true;
      el.querySelector('.dg-task').innerHTML = '<div class="dg-tt"><b>' + esc(t.title) + '</b></div>' + md(t.text) + '<div class="dg-hint" hidden>' + (t.hint ? md('💡 ' + t.hint) : '') + '</div>';
      el.querySelector('[data-a=check]').hidden = !!t.free; el.querySelector('[data-a=sol]').hidden = !!t.free; el.querySelector('[data-a=hint]').hidden = !t.hint;
      buildGrid(); paintTabs(); select(sel, false);
    }
    function buildGrid() {
      var h = '<thead><tr><th class="dg-corner"></th>';
      for (var c = 0; c < cur.cols; c++) h += '<th scope="col">' + K.colName(c) + '</th>';
      h += '</tr></thead><tbody>';
      for (var r = 0; r < cur.rows; r++) {
        h += '<tr><th scope="row">' + (r + 1) + '</th>';
        for (c = 0; c < cur.cols; c++) {
          var id = K.cellId(c, r);
          h += '<td data-id="' + id + '"' + (cur.targets[id] ? ' class="dg-target"' : '') + '><input type="text" aria-label="' + id + S.t(' cella" data-id="') + id + '" autocomplete="off" autocapitalize="off" spellcheck="false"></td>';
        }
        h += '</tr>';
      }
      gridEl.innerHTML = h + '</tbody>';
      paint();
    }
    function paint() {
      gridEl.querySelectorAll('input[data-id]').forEach(function (inp) {
        var id = inp.dataset.id, raw = sheet.get(id);
        if (document.activeElement === inp) return;
        var v = sheet.value(id), s = K.show(v);
        inp.value = s;
        var td = inp.parentNode;
        td.classList.toggle('dg-num', typeof v === 'number');
        td.classList.toggle('dg-err', !!(v && v.err));
        td.classList.toggle('dg-f', raw.charAt(0) === '=');
        td.classList.toggle('dg-head', parseInt(id.replace(/\D/g, ''), 10) === 1 && typeof v === 'string');
        td.title = raw.charAt(0) === '=' ? raw + (v && v.err ? ' → ' + errText(v.err) : '') : '';
      });
    }
    function errText(e) {
      var m = {}; /* a hibakódok nyelvfüggők (ERR), ezért futásidőben építjük a táblát */
      m[ERR.ref] = S.t('nem létező cellára hivatkozik'); m[ERR.div] = S.t('nullával osztás (vagy üres tartomány átlaga)'); m[ERR.val] = S.t('rossz típusú adat vagy hibás képlet (zárójel, pontosvessző?)');
      m[ERR.name] = S.t('ismeretlen függvény- vagy cellanév (elírás?)'); m[ERR.cyc] = S.t('körkörös hivatkozás: a képlet önmagára mutat (az Excel ilyenkor figyelmeztet)');
      return m[e] || S.t('hiba');
    }
    function select(id, focus) {
      sel = id; nameEl.textContent = id; fx.value = sheet.get(id);
      gridEl.querySelectorAll('td.dg-sel').forEach(function (x) { x.classList.remove('dg-sel'); });
      var td = gridEl.querySelector('td[data-id="' + id + '"]'); if (td) td.classList.add('dg-sel');
      if (focus) { var inp = gridEl.querySelector('input[data-id="' + id + '"]'); if (inp) inp.focus(); }
    }
    function commit(id, raw) { sheet.set(id, raw); paint(); if (sel === id && document.activeElement !== fx) fx.value = sheet.get(id); }
    function move(id, dr, dc) {
      var p = K.parseId(id), r = Math.max(0, Math.min(cur.rows - 1, p.r + dr)), c = Math.max(0, Math.min(cur.cols - 1, p.c + dc));
      select(K.cellId(c, r), true);
    }
    gridEl.addEventListener('focusin', function (e) {
      var inp = e.target.closest('input[data-id]'); if (!inp) return;
      select(inp.dataset.id, false); inp.value = sheet.get(inp.dataset.id);
    });
    gridEl.addEventListener('input', function (e) { var inp = e.target.closest('input[data-id]'); if (inp && inp.dataset.id === sel) fx.value = inp.value; });
    gridEl.addEventListener('focusout', function (e) { var inp = e.target.closest('input[data-id]'); if (inp) commit(inp.dataset.id, inp.value.trim()); });
    gridEl.addEventListener('keydown', function (e) {
      var inp = e.target.closest('input[data-id]'); if (!inp) return;
      if (e.key === 'Enter') { e.preventDefault(); commit(inp.dataset.id, inp.value.trim()); move(inp.dataset.id, e.shiftKey ? -1 : 1, 0); }
      else if (e.key === 'Escape') { inp.value = sheet.get(inp.dataset.id); inp.blur(); }
      else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.altKey) { e.preventDefault(); commit(inp.dataset.id, inp.value.trim()); move(inp.dataset.id, e.key === 'ArrowDown' ? 1 : -1, 0); }
    });
    fx.addEventListener('input', function () { var inp = gridEl.querySelector('input[data-id="' + sel + '"]'); if (inp) inp.value = fx.value; });
    fx.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); commit(sel, fx.value.trim()); move(sel, 1, 0); } });
    fx.addEventListener('change', function () { commit(sel, fx.value.trim()); });

    function lastDataRow(p) { /* a kitöltés addig megy, amíg a szomszédos (bal vagy jobb) oszlopban adat van */
      var last = p.r;
      for (var r = p.r + 1; r < cur.rows; r++) {
        var l = p.c > 0 && sheet.get(K.cellId(p.c - 1, r)), rr = p.c + 1 < cur.cols && sheet.get(K.cellId(p.c + 1, r));
        if (l || rr) last = r; else break;
      }
      return last;
    }
    function copyDown(toRow) {
      var p = K.parseId(sel), raw = sheet.get(sel);
      if (!raw) { fbEl.innerHTML = S.t('<p class="dg-warn">Előbb írj valamit a kijelölt cellába, aztán másold le.</p>'); return; }
      if (toRow <= p.r) { fbEl.innerHTML = S.t('<p class="dg-warn">Nincs alatta hova másolni (a szomszéd oszlopban sincs több adat).</p>'); return; }
      for (var r = p.r + 1; r <= toRow; r++) sheet.set(K.cellId(p.c, r), K.shift(raw, r - p.r, 0));
      paint();
      fbEl.innerHTML = S.t('<p class="muted">Lemásolva ') + K.cellId(p.c, p.r + 1) + '–' + K.cellId(p.c, toRow) + S.t(' cellákba. Kattints egy lemásolt cellára, és nézd meg a képletsorban, hogyan változott a hivatkozás!</p>');
    }
    function drawChart() {
      var p = K.parseId(sel), items = [];
      for (var r = 0; r < cur.rows; r++) {
        var v = sheet.value(K.cellId(p.c, r));
        if (typeof v === 'number') items.push([p.c > 0 ? K.show(sheet.value(K.cellId(0, r))) || String(r + 1) : String(r + 1), v]);
      }
      if (!items.length) { chartEl.hidden = false; chartEl.innerHTML = S.t('<p class="muted">A kijelölt oszlopban (') + K.colName(p.c) + S.t(') nincs szám. Kattints egy számokat tartalmazó oszlop cellájára, és nyomd meg újra a 📊 gombot.</p>'); return; }
      var max = Math.max.apply(null, items.map(function (x) { return Math.abs(x[1]); })) || 1;
      chartEl.hidden = false;
      chartEl.innerHTML = S.t('<p class="dg-tt"><b>Oszlopdiagram – ') + K.colName(p.c) + S.t(' oszlop</b> <button type="button" class="btn sm" data-a="chartclose">✕ Bezárás</button></p><div class="dg-bars">') + items.map(function (x) {
        return '<div class="dg-barrow"><span class="dg-bl">' + esc(x[0]) + '</span><span class="dg-bt"><i style="width:' + Math.max(2, Math.abs(x[1]) / max * 100) + '%"></i></span><b>' + esc(K.show(x[1])) + '</b></div>';
      }).join('') + S.t('</div><p class="muted">Az Excelben: jelöld ki az adatokat a feliratokkal együtt, majd <b>Beszúrás → Diagram</b> (például oszlop- vagy kördiagram).</p>');
    }
    el.addEventListener('click', function (e) {
      var tb = e.target.closest('[data-t]');
      if (tb) { open(tb.dataset.t === 'szabad' ? FREE : tasks.filter(function (t) { return t.id === tb.dataset.t; })[0]); return; }
      var b = e.target.closest('[data-a]'); if (!b) return;
      var a = b.dataset.a, p = K.parseId(sel);
      if (a === 'down1') copyDown(Math.min(cur.rows - 1, p.r + 1));
      else if (a === 'fill') copyDown(lastDataRow(p));
      else if (a === 'clear') { commit(sel, ''); fx.value = ''; }
      else if (a === 'reset') open(cur);
      else if (a === 'chart') drawChart();
      else if (a === 'chartclose') chartEl.hidden = true;
      else if (a === 'hint') { var h = el.querySelector('.dg-hint'); h.hidden = !h.hidden; }
      else if (a === 'sol') {
        fbEl.innerHTML = S.t('<div class="note tip"><b class="t">Egy lehetséges megoldás</b><ul>') + Object.keys(cur.targets).map(function (id) { return '<li><b>' + id + '</b>: <code>' + esc(showF(cur.targets[id])) + '</code></li>'; }).join('') + S.t('</ul><p>Írd be magad, és nyomd meg az Ellenőrzést!</p></div>');
      } else if (a === 'check') {
        var user = {}; for (var k in sheet.raw) user[k] = sheet.raw[k];
        var r = checkTask(cur, user);
        gridEl.querySelectorAll('td[data-id]').forEach(function (td) { var id = td.dataset.id; td.classList.toggle('dg-good', r.cells[id] === true); td.classList.toggle('dg-bad', r.cells[id] === false); });
        var first = !done[cur.id];
        if (r.ok) { done[cur.id] = true; S.store.set('digi.tabla', done); }
        fbEl.innerHTML = (r.ok ? S.t('<p class="dg-ok">🎉 Helyes! ') + (first ? S.t('+500 pont') : S.t('Ezt már korábban is megoldottad.')) + '</p>' : S.t('<p class="dg-no">Még nem jó. A pirossal jelölt cellákat nézd át.</p>')) +
          r.msgs.map(function (m) { return '<p>' + S.inline(m) + '</p>'; }).join('') +
          (r.ok ? '' : S.t('<p class="muted">Tipp: a hibás cellára kattintva a képletsorban látod, mit írtál.</p>') + errNotes());
        paintTabs();
      }
    });
    function errNotes() {
      var m = {}; gridEl.querySelectorAll('td.dg-err input').forEach(function (i) { m[i.value] = 1; });
      var k = Object.keys(m); return k.length ? '<ul>' + k.map(function (x) { return '<li><b>' + esc(x) + '</b>: ' + esc(errText(x)) + '</li>'; }).join('') + '</ul>' : '';
    }
    open(tasks[0] || FREE);
  });

  /* =====================================================================
   * 3. E-MAIL-ÍRÓ GYAKORLÓ
   * ===================================================================== */
  var MAILS = [
    { id: 'unoka', title: S.t('Fényképek a családnak'), formal: false,
      task: S.t('Küldd el a nyaralásról készült **fényképeket** az unokádnak, **Kovács Annának** (anna.kovacs@pelda.hu). A lányod, **Kovácsné Eszter** (eszter.kovacs@pelda.hu) is lássa a levelet – őt tedd **másolatba**. Ne felejtsd el **csatolni** a képeket!'),
      to: ['anna.kovacs@pelda.hu'], cc: ['eszter.kovacs@pelda.hu'], bcc: [], attach: 'nyaralas-fotok.zip', subj: [S.t('fénykép'), S.t('fotó'), S.t('kép'), 'nyaral'],
      files: ['nyaralas-fotok.zip', 'receptek.docx', 'villanyszamla-oktober.pdf'] },
    { id: 'orvos', title: S.t('Időpontkérés a háziorvostól'), formal: true,
      task: S.t('Kérj **időpontot** e-mailben a háziorvosi rendelőtől (rendelo@haziorvos-pelda.hu) **vérnyomásmérés** miatt. Udvarias, hivatalos levelet írj: legyen benne a **neved** és a **TAJ-számod** helye (írd be: „TAJ: 000 000 000”), és egy **telefonszám**, amin elérnek.'),
      to: ['rendelo@haziorvos-pelda.hu'], cc: [], bcc: [], attach: '', subj: [S.t('időpont'), 'idopont', S.t('vérnyomás'), 'bejelentkez'], must: [['TAJ', S.t('a TAJ-szám helye („TAJ: …”)')], [/\d{2}[\s\/-]?\d{3}[\s-]?\d{3,4}/, S.t('egy telefonszám')]],
      files: ['leletek-2026.pdf', 'nyaralas-fotok.zip'] },
    { id: 'szomszedok', title: S.t('Meghívó sok embernek (titkos másolat)'), formal: false,
      task: S.t('Hívd meg a lépcsőház lakóit egy **udvartakarításra szombat reggel 9 órára**. Három címre küldöd: lakas1@pelda.hu, lakas2@pelda.hu, lakas3@pelda.hu. A lakók **ne lássák egymás e-mail-címét**, ezért mindhármat a **Titkos másolat (Bcc)** mezőbe írd! A **Címzett** mezőbe a **saját** címed kerüljön: en@pelda.hu.'),
      to: ['en@pelda.hu'], cc: [], bcc: ['lakas1@pelda.hu', 'lakas2@pelda.hu', 'lakas3@pelda.hu'], attach: '', subj: [S.t('takarít'), S.t('meghív'), 'udvar', 'szombat'], must: [[/9|kilenc|nine/i, S.t('az időpont (9 óra)')], [/szombat|saturday/i, S.t('a nap (szombat)')]],
      files: ['udvar-terkep.jpg'] },
    { id: 'reklamacio', title: S.t('Panasz egy webshopnak'), formal: true,
      task: S.t('A webshopból (ugyfelszolgalat@webshop-pelda.hu) rendelt **vízforraló hibásan** érkezett. Írj udvarias, de határozott **panaszlevelet**: írd bele a **rendelésszámot (12345)**, hogy mi a hiba, és mit kérsz (**csere vagy pénz-visszafizetés**). **Csatold a fényképet** a hibáról!'),
      to: ['ugyfelszolgalat@webshop-pelda.hu'], cc: [], bcc: [], attach: 'hibas-vizforralo.jpg', subj: ['12345', 'rendel', 'panasz', S.t('reklamáció'), 'reklamacio', S.t('hibás'), 'hibas'], must: [['12345', S.t('a rendelésszám (12345)')], [/csere|cserél|visszafizet|visszautal|visszatérít|replace|exchange|refund|money back/i, S.t('hogy mit kérsz (csere vagy visszafizetés)')]],
      files: ['hibas-vizforralo.jpg', 'szamla-12345.pdf', 'nyaralas-fotok.zip'] }
  ];
  S.addWidget('digi-email', function (el) {
    var sc = MAILS[0], att = [];
    el.classList.add('dg-mail');
    el.innerHTML = head(S.t('E-mail-író gyakorló'), S.t('Válassz egy feladatot, írd meg a levelet, és nyomd meg az **Ellenőrzés** gombot. Ez csak gyakorlás: a levél **nem megy el sehová**, és semmit nem mentünk el belőle.')) +
      '<div class="dg-tasks">' + MAILS.map(function (m, i) { return '<button type="button" class="chip' + (i ? '' : ' on') + '" data-m="' + m.id + '">' + esc(m.title) + '</button>'; }).join('') + '</div>' +
      '<div class="dg-task dg-mtask"></div>' +
      '<div class="dg-mform card">' +
      S.t('<label><span>Címzett</span><input data-f="to" type="email" multiple autocomplete="off" placeholder="valaki@pelda.hu"></label>') +
      S.t('<label><span>Másolat (Cc)</span><input data-f="cc" type="email" multiple autocomplete="off" placeholder="mindenki látja, hogy ő is megkapta"></label>') +
      S.t('<label><span>Titkos másolat (Bcc)</span><input data-f="bcc" type="email" multiple autocomplete="off" placeholder="a többiek nem látják ezeket a címeket"></label>') +
      S.t('<label><span>Tárgy</span><input data-f="subj" type="text" autocomplete="off" placeholder="Röviden: miről szól a levél?"></label>') +
      S.t('<label class="dg-body"><span>Levél</span><textarea data-f="body" rows="9" placeholder="Kedves …!&#10;&#10;…&#10;&#10;Üdvözlettel:&#10;…"></textarea></label>') +
      S.t('<div class="dg-att"><button type="button" class="btn sm" data-a="attach">📎 Fájl csatolása</button><span class="dg-attlist"></span><div class="dg-files" hidden></div></div>') +
      S.t('</div><div class="dg-actions"><button type="button" class="btn primary" data-a="check">✔ Ellenőrzés</button><button type="button" class="btn" data-a="send">📤 Küldés (próba)</button><button type="button" class="btn" data-a="clear">↺ Új levél</button></div><div class="dg-fb" aria-live="polite"></div>');
    var fb = el.querySelector('.dg-fb');
    function f(k) { return el.querySelector('[data-f="' + k + '"]').value; }
    function addrs(s) { return String(s || '').split(/[,;\s]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean); }
    function valid(a) { return /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(a); }
    function openSc(m) {
      sc = m; att = [];
      el.querySelectorAll('[data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === m.id); });
      el.querySelector('.dg-mtask').innerHTML = S.t('<div class="dg-tt"><b>📝 Feladat</b></div>') + md(m.task);
      el.querySelectorAll('[data-f]').forEach(function (i) { i.value = ''; });
      el.querySelector('.dg-files').hidden = true; paintAtt(); fb.innerHTML = '';
    }
    function paintAtt() {
      el.querySelector('.dg-attlist').innerHTML = att.length ? att.map(function (a) { return '<span class="chip">📄 ' + esc(a) + ' <button type="button" class="dg-x" data-rm="' + esc(a) + S.t('" aria-label="Melléklet eltávolítása">✕</button></span>'); }).join(' ') : S.t('<span class="muted">nincs melléklet</span>');
    }
    function sameSet(a, b) { if (a.length !== b.length) return false; return a.every(function (x) { return b.indexOf(x) >= 0; }); }
    function check() {
      var to = addrs(f('to')), cc = addrs(f('cc')), bcc = addrs(f('bcc')), subj = f('subj').trim(), body = f('body').trim(), list = [];
      var lines = body.split('\n').map(function (l) { return l.trim(); }).filter(Boolean), nb = S.norm(body);
      function add(ok, good, bad) { list.push([ok, ok ? good : bad]); }
      var badA = to.concat(cc, bcc).filter(function (a) { return !valid(a); });
      add(!badA.length, S.t('Az e-mail-címek formája jó (név@szolgáltató.hu).'), S.t('Hibás e-mail-cím: ') + badA.join(', ') + S.t(' – kell benne @ és egy pont utána, szóköz nélkül.'));
      add(sameSet(to, sc.to), S.t('A Címzett mező jó.'), S.t('A **Címzett** mezőbe ez kell: ') + sc.to.join(', ') + '.');
      add(sameSet(cc, sc.cc), sc.cc.length ? S.t('A Másolat (Cc) mező jó.') : S.t('A Másolat (Cc) mezőt jól hagytad üresen.'), sc.cc.length ? S.t('A **Másolat** mezőbe ez kell: ') + sc.cc.join(', ') + '.' : S.t('Ebben a feladatban senkit nem kell másolatba tenni.'));
      add(sameSet(bcc, sc.bcc), sc.bcc.length ? S.t('A Titkos másolat (Bcc) mező jó: a lakók nem látják egymás címét.') : S.t('A Titkos másolat mezőt jól hagytad üresen.'), sc.bcc.length ? S.t('A **Titkos másolat** mezőbe ezek kellenek: ') + sc.bcc.join(', ') + S.t('. Ha a Címzett vagy a Másolat mezőbe írod őket, mindenki látja mindenki címét.') : S.t('Ebben a feladatban nem kell titkos másolat.'));
      add(subj.length >= 4 && sc.subj.some(function (w) { return S.norm(subj).indexOf(S.norm(w)) >= 0; }), S.t('A tárgy rövid és lényegre törő.'), subj ? S.t('A **tárgy** legyen beszédesebb: a címzett már a levél megnyitása előtt értse, miről szól (például: „') + sc.subj[0] + '…”).' : S.t('Hiányzik a **tárgy**. Tárgy nélküli levelet sokan elsiklanak, vagy a levelezőprogram kéretlennek gondolja.'));
      var first = lines[0] || '';
      var greet = sc.formal ? /^(tisztelt|kedves|jó napot|jo napot|üdvözlöm|udvozlom|dear|good morning|good afternoon|hello)/i : /^(kedves|szia|sziasztok|drága|draga|tisztelt|jó napot|jo napot|hello|helló|szervusz|kedveseim|dear|hi\b|hey)/i; /* angol megszólítás is jó */
      add(greet.test(first), S.t('Van megszólítás.'), sc.formal ? S.t('Kezdd **megszólítással**: hivatalos levélben például „Tisztelt Doktor Úr/Asszony!” vagy „Jó napot kívánok!”') : S.t('Kezdd **megszólítással**, például „Kedves Anna!” vagy „Kedves Szomszédok!”'));
      var closeRe = /(üdvözlettel|udvozlettel|tisztelettel|köszönettel|koszonettel|köszönöm|koszonom|szeretettel|ölel|olel|puszi|szép napot|szep napot|üdv|udv|regards|sincerely|best wishes|thank you|thanks|love|yours|cheers)/i;
      var tail = lines.slice(-3).join(' ');
      add(closeRe.test(tail), S.t('Van elköszönés.'), S.t('A végén **köszönj el**: például „Üdvözlettel:”, „Köszönettel:” vagy „Szeretettel:”.'));
      var last = lines[lines.length - 1] || '';
      add(lines.length >= 3 && /^[A-ZÁÉÍÓÖŐÚÜŰ]/.test(last) && last.length <= 40 && !closeRe.test(last) && !greet.test(last), S.t('A levél végén ott a neved.'), S.t('Írd a **neved** a levél legaljára, külön sorba (az elköszönés alá).'));
      add(body.length >= 60, S.t('A levél elég részletes.'), S.t('A levél még nagyon rövid. Írd le érthetően, mit szeretnél.'));
      var letters = body.replace(/[^A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű]/g, ''), up = letters.replace(/[^A-ZÁÉÍÓÖŐÚÜŰ]/g, '');
      add(!(letters.length > 20 && up.length / letters.length > 0.5), S.t('Nem csupa nagybetűvel írtál.'), S.t('Ne írj **csupa nagybetűvel**: az interneten ez kiabálásnak számít, és nehezebb is olvasni.'));
      if (sc.attach) add(att.indexOf(sc.attach) >= 0 && att.length === 1, S.t('A jó fájlt csatoltad.'), att.length ? S.t('Nem a jó fájlt csatoltad (vagy többet is). Ehhez a levélhez ez kell: ') + sc.attach + '.' : S.t('Elfelejtetted **csatolni** a fájlt (📎 Fájl csatolása): ') + sc.attach + '.');
      else add(!att.length, S.t('Nem csatoltál fölösleges fájlt.'), S.t('Ehhez a levélhez nem kell melléklet – mindig nézd meg, mit küldesz el!'));
      if (!sc.attach && /mellékel|csatol/.test(nb) && !att.length) add(false, '', S.t('A levélben mellékletet említesz, de nincs csatolva.'));
      (sc.must || []).forEach(function (m) { var ok = m[0] instanceof RegExp ? m[0].test(body) : body.indexOf(m[0]) >= 0; add(ok, S.t('Benne van: ') + m[1] + '.', S.t('Hiányzik a levélből: **') + m[1] + '**.'); });
      return list;
    }
    function renderCheck() {
      var list = check(), good = list.filter(function (x) { return x[0]; }).length, all = good === list.length;
      var best = S.store.get('digi.email', {});
      if (all && !best[sc.id]) { best[sc.id] = 1; S.store.set('digi.email', best); }
      var total = Object.keys(best).length;
      fb.innerHTML = '<p class="' + (all ? 'dg-ok' : 'dg-no') + '">' + (all ? S.t('🎉 Kiváló levél! Minden szempont rendben.') : good + ' / ' + list.length + S.t(' szempont rendben – javítsd a pirosakat!')) + ' <span class="muted">· 🏅 ' + pts(total * 1000) + S.t(' pont (') + total + '/' + MAILS.length + S.t(' feladat)</span></p>') +
        '<ul class="dg-checks">' + list.map(function (x) { return '<li class="' + (x[0] ? 'ok' : 'no') + '">' + (x[0] ? '✔ ' : '✘ ') + S.inline(x[1]) + '</li>'; }).join('') + '</ul>';
      return all;
    }
    el.addEventListener('click', function (e) {
      var m = e.target.closest('[data-m]'); if (m) { openSc(MAILS.filter(function (x) { return x.id === m.dataset.m; })[0]); return; }
      var rm = e.target.closest('[data-rm]'); if (rm) { att = att.filter(function (a) { return a !== rm.dataset.rm; }); paintAtt(); return; }
      var pick = e.target.closest('[data-file]'); if (pick) { if (att.indexOf(pick.dataset.file) < 0) att.push(pick.dataset.file); el.querySelector('.dg-files').hidden = true; paintAtt(); return; }
      var b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'attach') {
        var fl = el.querySelector('.dg-files');
        fl.innerHTML = S.t('<p class="muted">Válaszd ki a fájlt a „Dokumentumok” mappából:</p>') + sc.files.map(function (x) { return '<button type="button" class="btn sm" data-file="' + esc(x) + '">📄 ' + esc(x) + '</button>'; }).join(' ');
        fl.hidden = !fl.hidden;
      } else if (b.dataset.a === 'check') renderCheck();
      else if (b.dataset.a === 'clear') openSc(sc);
      else if (b.dataset.a === 'send') {
        var ok = renderCheck(), to = addrs(f('to')), cc = addrs(f('cc'));
        fb.insertAdjacentHTML('beforeend', '<div class="note ' + (ok ? 'tip' : 'warn') + S.t('"><b class="t">📤 Próbaküldés – a levél nem ment el sehová</b>') +
          S.t('<p>Így látja a levelet <b>bármelyik címzett</b>:</p><div class="dg-preview"><div><small>Feladó:</small> te</div><div><small>Címzett:</small> ') + esc(to.join(', ') || '–') + '</div>' + (cc.length ? S.t('<div><small>Másolat:</small> ') + esc(cc.join(', ')) + '</div>' : '') +
          S.t('<div><small>Tárgy:</small> <b>') + esc(f('subj') || S.t('(nincs tárgy)')) + '</b></div>' + (att.length ? S.t('<div><small>Melléklet:</small> 📎 ') + esc(att.join(', ')) + '</div>' : '') + '<pre>' + esc(f('body')) + '</pre></div>' +
          S.t('<p class="muted">A titkos másolatban (Bcc) lévő címek <b>nem látszanak</b> a többieknek – ezért jó körlevélhez.</p></div>'));
      }
    });
    openSc(MAILS[0]);
  });

  /* =====================================================================
   * 4. JELSZÓERŐSSÉG-MÉRŐ (mindent helyben számol; semmit nem küld és nem ment el)
   * ===================================================================== */
  var COMMON = ('123456 12345678 123456789 1234567890 1234567 12345 1234 111111 000000 654321 123123 121212 112233 666666 7777777 password password1 passw0rd qwerty qwertz qwertzu qwerty123 asdfgh asdfghjk yxcvbn abc123 abcd1234 iloveyou admin admin123 welcome letmein monkey dragon football ' +
    S.t('jelszo jelszó jelszo1 jelszo123 titok titkos szia sziasztok szeretlek szerelem macska kutya cica cicamica napsugar tavasz nyar ősz osz tel magyar magyarorszag budapest debrecen szeged ferencvaros fradi barcelona ') +
    'anya apa mama papa nagymama nagypapa csaba peter laszlo istvan zoltan anna eszter katalin maria erzsebet ilona').split(' ');
  var WORDS = 'alma korte barack szilva dio mogyoro kalap sapka cipo kabat asztal szek ablak ajto lampa polc kanal villa tanyer pohar bogre torta pogacsa kifli zsemle sajt tojas leves patak folyo hegy volgy erdo mezo virag rozsa tulipan napraforgo felho eso szel villam csillag hold bolygo ' +
    'roka nyul medve farkas sas golya vereb bagoly csiga katica hangya meheszet hinta labda kocka sarkany vonat busz hajo bicikli roller kerek kormany gitar dob hegedu zongora festek ecset kreta ceruza radir fuzet konyv level boritek belyeg posta kulcs zar lakat ora naptar kave tea kakao meleg hideg lila zold sarga piros kek narancs barna szurke'.split(' ');
  var SEQ = ['abcdefghijklmnopqrstuvwxyz', '01234567890', 'qwertzuiop', 'asdfghjkl', 'yxcvbnm', 'qwertyuiop', 'zxcvbnm'];
  function analyse(pw, personal) {
    var L = pw.length, r = { len: L, checks: [] };
    if (!L) { r.bits = 0; return r; }
    var lower = /[a-záéíóöőúüű]/.test(pw), upper = /[A-ZÁÉÍÓÖŐÚÜŰ]/.test(pw), digit = /\d/.test(pw), sym = /[^A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű0-9]/.test(pw);
    var pool = (lower ? 26 : 0) + (upper ? 26 : 0) + (digit ? 10 : 0) + (sym ? 33 : 0) + (/[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/.test(pw) ? 9 : 0);
    var low = pw.toLowerCase(), leet = S.norm(low).replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/0/g, 'o').replace(/[$5]/g, 's').replace(/7/g, 't');
    var plain = leet.replace(/[^a-z0-9]/g, '');
    var core = S.norm(low).replace(/[^a-z0-9]+$/, '').replace(/^[^a-z0-9]+/, ''), coreL = core.replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/1/g, 'i').replace(/0/g, 'o').replace(/[$5]/g, 's').replace(/7/g, 't');
    var stem = core.replace(/\d+$/, '');
    var common = [low, leet, plain, core, coreL].some(function (x) { return COMMON.indexOf(x) >= 0; }) || L < 12 && stem.length >= 4 && (COMMON.indexOf(stem) >= 0 || COMMON.indexOf(coreL.replace(/\d+$/, '')) >= 0);
    /* minták: ismétlődés, sorozat, évszám → „effektív hossz” csökkentése */
    var eff = 0, i = 0, seqFound = false, repFound = false;
    while (i < L) {
      var run = 1;
      while (i + run < L && low.charAt(i + run) === low.charAt(i)) run++;
      if (run >= 3) { repFound = true; eff += 1.5; i += run; continue; }
      var sq = 1;
      for (var s = 0; s < SEQ.length; s++) {
        var p = SEQ[s].indexOf(low.charAt(i)); if (p < 0) continue;
        var k = 1; while (i + k < L && SEQ[s].charAt(p + k) === low.charAt(i + k)) k++;
        if (k > sq) sq = k;
      }
      if (sq >= 3) { seqFound = true; eff += 1.5; i += sq; continue; }
      eff += 1; i++;
    }
    var years = low.match(/(19|20)\d\d/g) || [];
    if (years.length) eff -= years.length * 2;
    var dictHits = 0;
    COMMON.concat(WORDS).forEach(function (w) { if (w.length >= 4 && leet.indexOf(S.norm(w)) >= 0) dictHits++; });
    var bits = Math.max(0, eff) * Math.log(pool || 1) / Math.LN2;
    /* jelmondat: több szó elválasztóval → szavanként kb. 11 bit (a saját választású szavak nem teljesen véletlenek) */
    var parts = pw.split(/[\s\-_.,;+]+/).filter(function (x) { return /[a-záéíóöőúüű]{3,}/i.test(x); });
    if (parts.length >= 3) bits = Math.max(Math.min(bits, parts.length * 11 + (digit ? 3.3 : 0) + (upper ? 1 : 0) + 4), parts.length * 11);
    else if (dictHits) bits = Math.max(0, bits - dictHits * 10);
    var pers = (personal || '').split(/[\s,;]+/).map(function (x) { return S.norm(x); }).filter(function (x) { return x.length >= 3; });
    var hasPers = pers.some(function (x) { return S.norm(low).indexOf(x) >= 0 || leet.indexOf(x) >= 0; });
    if (hasPers) bits = Math.max(0, bits - 15);
    if (common) bits = Math.min(bits, 10);
    r.bits = bits;
    r.checks = [
      [L >= 12, S.t('Legalább 12 karakter hosszú (') + L + ')', S.t('Legyen legalább 12 karakter – most ') + L + S.t('. A hossz a legfontosabb!')],
      [!common, S.t('Nem szerepel a leggyakoribb jelszavak között'), S.t('Ez az egyik leggyakoribb jelszó – a támadók elsőként ezeket próbálják!')],
      [lower && upper || parts.length >= 3, S.t('Kis- és nagybetű is van benne (vagy több szóból álló jelmondat)'), S.t('Keverj kis- és nagybetűt, vagy használj több szóból álló jelmondatot')],
      [digit || sym || parts.length >= 3, S.t('Van benne szám vagy írásjel'), S.t('Tegyél bele egy számot vagy írásjelet (például - ! ?)')],
      [!seqFound && !repFound, S.t('Nincs benne egyszerű sorozat (1234, qwertz) vagy ismétlés (aaa)'), S.t('Kerüld a sorozatokat (1234, abcd, qwertz) és az ismétlést (aaa, 1111)')],
      [!years.length, S.t('Nincs benne évszám'), S.t('Évszám (például születési év) van benne – ezt könnyű kitalálni')],
      [!hasPers, S.t('Nincs benne a lent megadott személyes szó'), S.t('Benne van a neved vagy más személyes adat – ezt a csalók a közösségi oldaladról is kinézhetik!')]
    ];
    if (!pers.length) r.checks.pop();
    return r;
  }
  function crackTime(bits) {
    var sec = Math.pow(2, bits) / 2 / 1e10;
    if (sec < 1) return S.t('kevesebb mint 1 másodperc');
    var U = [[60, S.t('másodperc')], [60, 'perc'], [24, S.t('óra')], [365, 'nap'], [1000, S.t('év')], [1000, S.t('ezer év')], [1000, S.t('millió év')]], v = sec, i = 0;
    while (i < U.length - 1 && v >= U[i][0]) { v /= U[i][0]; i++; }
    if (i === U.length - 1 && v >= 1000) return S.t('több milliárd év');
    return S.t('kb. ') + S.fmtNum((v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), null, 'raw') + ' ' + U[i][1];
  }
  S.digiJelszo = { analyse: analyse, crackTime: crackTime };
  S.addWidget('digi-jelszo', function (el) {
    el.classList.add('dg-pw');
    el.innerHTML = head(S.t('Jelszóerősség-mérő'), S.t('🔒 **Ez a mérő csak a te gépeden számol.** Amit beírsz, nem küldjük el sehová és nem mentjük el. Mégis: **ne a valódi jelszavadat** írd be, hanem egy hasonlót, amit kipróbálnál.')) +
      S.t('<label class="dg-pwf"><span>Próbajelszó</span><span class="dg-pwrow"><input type="password" class="dg-pwin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Írj be egy próbajelszót…"><button type="button" class="btn sm" data-a="eye" aria-label="Jelszó mutatása vagy elrejtése">👁 Mutasd</button></span></label>') +
      '<div class="dg-meter" aria-hidden="true"><i></i></div><p class="dg-verdict" aria-live="polite"></p><ul class="dg-checks"></ul>' +
      S.t('<label class="dg-pwf"><span>Személyes szavak ellenőrzése (nem kötelező): a neved, a háziállatod neve, a településed</span><input type="text" class="dg-pers" autocomplete="off" placeholder="pl. Kati Bodri Kecskemét"></label>') +
      S.t('<div class="dg-actions"><button type="button" class="btn" data-a="gen">🎲 Adj egy jelmondat-ötletet</button></div><p class="dg-gen muted"></p>') +
      S.t('<p class="muted dg-small">Becslés: egy támadó, aki ellopott jelszó-adatbázison <b>másodpercenként 10 milliárd</b> próbálkozást futtat. A valóságban ez a weboldal védelmétől is függ – a lényeg az összehasonlítás: rövid jelszó percek alatt, hosszú jelmondat évszázadok alatt sem törhető fel.</p>');
    var inp = el.querySelector('.dg-pwin'), pers = el.querySelector('.dg-pers');
    var LV = [[0, S.t('Nagyon gyenge'), '#c22f3a'], [28, S.t('Gyenge'), '#e0662f'], [40, S.t('Közepes'), '#c99400'], [60, S.t('Erős'), '#2f9e44'], [80, S.t('Nagyon erős'), '#138a4c']];
    function upd() {
      var pw = inp.value, r = analyse(pw, pers.value), lv = LV[0];
      LV.forEach(function (x) { if (r.bits >= x[0]) lv = x; });
      if (pw.length && pw.length < 8) lv = LV[0];
      else if (pw.length < 12 && lv[0] > 40) lv = LV[2];
      var bar = el.querySelector('.dg-meter i');
      bar.style.width = pw ? Math.max(6, Math.min(100, r.bits / 90 * 100)) + '%' : '0';
      bar.style.background = lv[2];
      el.querySelector('.dg-verdict').innerHTML = pw ? '<b style="color:' + lv[2] + '">' + lv[1] + S.t('</b> · Feltörési idő (becslés): <b>') + crackTime(r.bits) + '</b>' : S.t('Kezdj el gépelni…');
      el.querySelector('.dg-checks').innerHTML = pw ? r.checks.map(function (c) { return '<li class="' + (c[0] ? 'ok' : 'no') + '">' + (c[0] ? '✔ ' : '✘ ') + esc(c[0] ? c[1] : c[2]) + '</li>'; }).join('') : '';
    }
    inp.addEventListener('input', upd); pers.addEventListener('input', upd);
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return;
      if (b.dataset.a === 'eye') { var sh = inp.type === 'password'; inp.type = sh ? 'text' : 'password'; b.textContent = sh ? S.t('🙈 Rejtsd el') : S.t('👁 Mutasd'); }
      if (b.dataset.a === 'gen') {
        var rnd = new Uint32Array(6), out = [];
        if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(rnd); else for (var i = 0; i < 6; i++) rnd[i] = Math.floor(Math.random() * 4294967296);
        for (var j = 0; j < 5; j++) out.push(WORDS[rnd[j] % WORDS.length]);
        out[1] = out[1].charAt(0).toUpperCase() + out[1].slice(1);
        var idea = out.join('-') + '-' + (rnd[5] % 90 + 10);
        el.querySelector('.dg-gen').innerHTML = S.t('Ötlet: <code>') + esc(idea) + S.t('</code> – öt véletlen szó és egy szám, kötőjellel. Ezt is csak mintának szánjuk: a sajátodat találd ki te, vagy bízd egy jelszókezelőre.');
        inp.value = idea; inp.type = 'text'; el.querySelector('[data-a=eye]').textContent = S.t('🙈 Rejtsd el'); upd();
      }
    });
    upd();
  });

  /* =====================================================================
   * 5. ADATHALÁSZ VAGY VALÓDI? – üzenetkvíz
   * A cégnevek kitaláltak (Duna Bank, CsomagFutár, Villamos Művek Kft. stb.).
   * ===================================================================== */
  var PHISH = [
    { kind: 'sms', from: '+36 70 412 8890', text: S.t('CsomagFutar: A csomagja kezbesitese sikertelen. 299 Ft potdij befizetese utan ujra kuldjuk: http://csomagfutar-hu.kezbesites-info.top'), fake: true,
      why: [S.t('Ismeretlen mobilszámról jön, nem a futárcég nevével.'), S.t('Kis összeget kér egy linken – ez a kártyaadatok megszerzésének klasszikus trükkje.'), S.t('A link címe furcsa: a valódi cég neve csak egy hosszú, idegen cím elején áll (.top végű).')] },
    { kind: 'sms', from: 'DunaBank', text: S.t('Duna Bank: 12 990 Ft kartyas vasarlas, ELEKTRO WEBSHOP, 11.28 14:02. Egyenleg: 184 210 Ft. Ha nem On volt, hivja a kartyaja hatoldalan levo szamot.'), fake: false,
      why: [S.t('Csak tájékoztat: nincs benne link, nem kér adatot.'), S.t('Azt javasolja, amit a biztonsági szabály is: a kártya hátoldalán lévő, ismert számot hívd.'), S.t('Ha te vásároltál ennyiért ebben a boltban, ez a szokásos banki értesítés.')] },
    { kind: 'email', from: S.t('NAV Ügyfélszolgálat <visszaterites@nav-ado-hu.com>'), subj: S.t('Adó-visszatérítés: 48 650 Ft jár Önnek!'), text: S.t('Tisztelt Adózó!\n\nÖnnek 48 650 Ft adó-visszatérítés jár. Az összeg jóváírásához 24 órán belül adja meg bankkártyája adatait az alábbi linken:\nhttps://nav-ado-hu.com/visszaterites\n\nNemzeti Adó- és Vámhivatal'), fake: true,
      why: [S.t('A NAV a visszatérítést **magától** utalja a bevallás alapján – soha nem kér hozzá kártyaadatot.'), S.t('A feladó címe nem .gov.hu végű, hanem egy kitalált .com cím.'), S.t('Sürget: „24 órán belül”.')] },
    { kind: 'sms', from: '+36 30 987 1122', text: S.t('Szia Anya! Elromlott a telefonom, ez az uj szamom. Surgosen ki kell fizetnem egy szamlat, at tudnal utalni 185 000 Ft-ot? Holnap visszaadom. Ne hivj, mert nem mukodik a mikrofon.'), fake: true,
      why: [S.t('„Új számról” ír, és **nem lehet felhívni** – így nem tudod ellenőrizni, ki az.'), S.t('Sürgős pénzt kér.'), S.t('Mindig hívd fel a gyermekedet a **régi, ismert** számán, mielőtt bármit utalsz!')] },
    { kind: 'sms', from: 'LevelezoNet', text: S.t('LevelezoNet: Az On belepesi kodja: 482913. A kodot senkinek ne adja meg! Ha nem On kezdemenyezte a belepest, hagyja figyelmen kivul ezt az uzenetet.'), note: S.t('Helyzet: épp most jelentkezel be a levelezőfiókodba, és SMS-kódot vársz.'), fake: false,
      why: [S.t('Te kezdeményezted a belépést, és pont ezt a kódot várod.'), S.t('Nincs benne link, és figyelmeztet: senkinek ne add meg.'), S.t('Ha viszont **nem te** kértél kódot, és valaki telefonon elkéri – az csalás!')] },
    { kind: 'email', from: S.t('Városi Könyvtár <olvasoszolgalat@varosikonyvtar-pelda.hu>'), subj: S.t('Lejáró kölcsönzés: 2 könyv'), text: S.t('Kedves Olvasónk!\n\nA kölcsönzött 2 könyv határideje december 3. Meghosszabbítani a könyvtárban személyesen, telefonon vagy az olvasói fiókjában tudja.\n\nÜdvözlettel:\nVárosi Könyvtár'), fake: false,
      why: [S.t('A könyvtártól, ahová tényleg jársz, ismert címről jön.'), S.t('Nem kér pénzt és adatot, nincs benne sürgető link.'), S.t('Többféle, általad is ismert utat ajánl (személyesen, telefonon).')] },
    { kind: 'email', from: S.t('Duna Bank Biztonsági Osztály <security@dunabank-ugyfel.net>'), subj: S.t('FIÓKJA ZÁROLVA LESZ!'), text: S.t('Kedves Ügyfél!\n\nSzokatlan tevékenységet észleltünk. Ha 2 órán belül nem erősíti meg adatait, számláját véglegesen zároljuk.\n\nMegerősítés: https://dunabank-ugyfel.net/login\n(felhasználónév, jelszó, SMS-kód)'), fake: true,
      why: [S.t('Fenyeget és sürget (2 óra, „véglegesen zároljuk”), csupa nagybetűs tárgy.'), S.t('Jelszót **és SMS-kódot** kér – a bank ezt soha nem kéri e-mailben.'), S.t('A cím nem a bank saját címe (dunabank-ugyfel.net).')] },
    { kind: 'sms', from: '+36 20 555 0101', text: S.t('GRATULALUNK! On nyert egy uj okostelefont a heti sorsolason! Atvetelhez fizesse be a 990 Ft szallitasi dijat: http://nyeremeny-hu.win'), fake: true,
      why: [S.t('Olyan sorsoláson „nyertél”, amin nem is indultál.'), S.t('Kis díjat kér egy linken – a cél a kártyaadat.'), S.t('Túl szép, hogy igaz legyen.')] },
    { kind: 'email', from: S.t('Villamos Művek Kft. <ertesito@villamosmuvek-pelda.hu>'), subj: S.t('Elkészült novemberi számlája'), text: S.t('Tisztelt Felhasználó!\n\nElkészült a novemberi villanyszámlája (8 412 Ft), fizetési határidő: december 15. A számlát ügyfélportálunkon vagy a mobilalkalmazásban tekintheti meg.\n\nÜdvözlettel:\nVillamos Művek Kft.'), note: S.t('Helyzet: ennél a szolgáltatónál van szerződésed, és e-mailben kéred a számlát.'), fake: false,
      why: [S.t('A szolgáltatód, akinél tényleg ügyfél vagy, a megszokott címről ír.'), S.t('Szokásos összeg és határidő, nincs fenyegetés.'), S.t('Nem kell linkre kattintanod: a portált vagy az appot magad is megnyithatod.')] },
    { kind: 'sms', from: '+44 7700 900123', text: S.t('Hello! Ez Peter a Kriptobefektetesbol. Garantalt napi 3% hozam, mar 50 000 Ft-tal indulhat! Irjon a WhatsAppon, segitek regisztralni.'), fake: true,
      why: [S.t('A „garantált” magas hozam nem létezik – ez befektetési csalás.'), S.t('Külföldi, ismeretlen szám, kéretlen ajánlat.'), S.t('Átvinne egy másik csatornára (WhatsApp), ahol nehezebb ellenőrizni.')] },
    { kind: 'email', from: S.t('Webáruház <rendeles@webaruhaz-pelda.hu>'), subj: S.t('Rendelését feladtuk – 12345'), text: S.t('Kedves Vásárlónk!\n\nA 12345 számú rendelését (vízforraló, 9 990 Ft, már kifizetve) ma átadtuk a futárszolgálatnak. Várható kézbesítés: holnap. A csomag követése a fiókjában érhető el.\n\nKöszönjük a vásárlást!'), note: S.t('Helyzet: tegnap tényleg rendeltél itt egy vízforralót.'), fake: false,
      why: [S.t('Pont arról a rendelésről szól, amit te adtál le, a jó összeggel.'), S.t('Nem kér újabb fizetést vagy adatot.'), S.t('A csomagot a saját fiókodban követheted – nem kell linkre kattintanod.')] },
    { kind: 'sms', from: '+36 1 999 4455', text: S.t('Rendorseg: Az On neven bunugy folyik. Az ugy lezarasahoz 30 percen belul hivja ezt a szamot es fizessen 120 000 Ft ovadekot.'), fake: true,
      why: [S.t('A rendőrség soha nem kér pénzt SMS-ben vagy telefonon egy ügy „lezárásához”.'), S.t('Megfélemlít és sürget (30 perc).'), S.t('Ha bizonytalan vagy, hívd a 112-t vagy menj be a rendőrségre.')] },
    { kind: 'email', from: S.t('Microsoft Támogatás <support@micros0ft-help.com>'), subj: S.t('Számítógépe vírusos!'), text: S.t('Figyelem! Számítógépén 5 vírust találtunk. Hívja azonnal technikusunkat, aki távolról megjavítja a gépet. Telepítse ezt a programot: https://micros0ft-help.com/tavsegito'), fake: true,
      why: [S.t('A nagy cégek nem írnak magukról, hogy „vírusos a gépe”.'), S.t('Távsegítő program telepítését kéri – ezzel a csaló átveszi a géped irányítását.'), S.t('A címben nulla (0) van az „o” helyén: micros0ft.')] },
    { kind: 'sms', from: '+36 30 123 4567', text: S.t('Szia, Kati vagyok a jógáról. Csütörtökön elmarad az óra, a következő jövő kedden lesz, a szokott időben. Jó hetet!'), note: S.t('Helyzet: Kati a jógatársad, a száma el van mentve a telefonodban.'), fake: false,
      why: [S.t('Ismerős, elmentett számról jön.'), S.t('Nem kér semmit: se pénzt, se adatot, se kattintást.'), S.t('Hétköznapi, ellenőrizhető információ.')] }
  ];
  S.digiPhish = PHISH;
  S.addWidget('digi-adathalasz', function (el) {
    var order = [], i = 0, score = 0, answered = false;
    el.classList.add('dg-ph');
    function start() { order = S.shuffle ? S.shuffle(PHISH.slice()) : PHISH.slice(); i = 0; score = 0; show(); }
    function msgHtml(m) {
      if (m.kind === 'sms') return S.t('<div class="dg-phone"><div class="dg-phead">💬 SMS · <b>') + esc(m.from) + '</b></div><div class="dg-bubble">' + esc(m.text) + '</div></div>';
      return S.t('<div class="dg-mailv"><div><small>Feladó:</small> ') + esc(m.from) + S.t('</div><div><small>Tárgy:</small> <b>') + esc(m.subj) + '</b></div><pre>' + esc(m.text) + '</pre></div>';
    }
    function show() {
      answered = false;
      if (i >= order.length) {
        var best = Math.max(S.store.get('digi.adathalasz', 0), score);
        S.store.set('digi.adathalasz', best);
        el.querySelector('.dg-phbody').innerHTML = '<div class="dg-end"><div class="dg-big">🏅 ' + pts(score * 250) + S.t(' pont</div><p>') + score + ' / ' + order.length + S.t(' helyes válasz. ') + (score === order.length ? S.t('Hibátlan – a csalók nálad nem járnak sikerrel!') : score >= order.length * 0.75 ? S.t('Nagyon jó! Nézd át, melyiknél tévedtél.') : S.t('Érdemes még egyszer végigcsinálni – és megjegyezni az árulkodó jeleket.')) + S.t('</p><p class="muted">Legjobb eredményed: ') + pts(best * 250) + S.t(' pont</p><button type="button" class="btn primary" data-a="restart">↻ Újra</button></div>');
        return;
      }
      var m = order[i];
      el.querySelector('.dg-phbody').innerHTML = '<p class="dg-prog">' + S.t('{i}. üzenet a {n}-ból · 🏅 ', { i: i + 1, n: order.length }) + pts(score * 250) + S.t(' pont</p>') + (m.note ? '<p class="dg-note">ℹ️ ' + esc(m.note) + '</p>' : '') + msgHtml(m) +
        S.t('<div class="dg-choice"><button type="button" class="btn dg-bfake" data-v="1">🎣 Adathalász / csaló</button><button type="button" class="btn dg-breal" data-v="0">✅ Valódi, rendben van</button></div><div class="dg-fb" aria-live="polite"></div>');
    }
    el.innerHTML = head(S.t('Adathalász vagy valódi?'), S.t('Nézd meg figyelmesen az üzenetet: ki küldte, mit kér, sürget-e, hová vezet a link? Döntsd el, hogy **csaló** vagy **valódi**! (A cégnevek kitaláltak. Az ékezet nélküli SMS-ek a valóságban is gyakoriak.)')) + '<div class="dg-phbody"></div>';
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]');
      if (b && !answered) {
        answered = true;
        var m = order[i], said = b.dataset.v === '1', ok = said === m.fake;
        if (ok) score++;
        el.querySelectorAll('[data-v]').forEach(function (x) { x.disabled = true; x.classList.toggle('dg-picked', x === b); });
        el.querySelector('.dg-phbody .dg-fb').innerHTML = '<div class="note ' + (ok ? 'tip' : 'warn') + '"><b class="t">' + (ok ? S.t('✔ Helyes! ') : S.t('✘ Nem talált. ')) + (m.fake ? S.t('Ez csaló üzenet.') : S.t('Ez valódi üzenet.')) + '</b><ul>' + m.why.map(function (w) { return '<li>' + S.inline(w) + '</li>'; }).join('') + S.t('</ul></div><button type="button" class="btn primary" data-a="next">Tovább →</button>');
        return;
      }
      var a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'next') { i++; show(); }
      if (a.dataset.a === 'restart') start();
    });
    start();
  });

  /* =====================================================================
   * 6. SAJÁT OLDAL: #/digi – mind a négy gyakorló, nagyobb betűvel is
   * ===================================================================== */
  var PAGES = [['tablazat', S.t('📊 Táblázat'), 'digi-tablazat'], ['email', S.t('✉️ E-mail'), 'digi-email'], ['jelszo', S.t('🔒 Jelszó'), 'digi-jelszo'], ['adathalasz', S.t('🎣 Adathalász?'), 'digi-adathalasz']];
  S.addRoute('digi', { title: S.t('Digitális gyakorló'), nav: '', page: function (main, rest, params) {
    var tab = (rest && rest[0]) || (params && params.t) || S.store.get('digi.tab', 'tablazat');
    if (!PAGES.some(function (p) { return p[0] === tab; })) tab = 'tablazat';
    var big = S.store.get('digi.nagy', false);
    main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><a href="#/tantargy/digitalis">Digitális készségek</a><span>›</span><span>Digitális gyakorló</span></nav>') +
      '<div class="dg-page' + (big ? ' dg-bigtext' : '') + S.t('"><div class="dg-ptop"><h1>🖱️ Digitális gyakorló</h1><button type="button" class="btn" id="dg-big" aria-pressed="') + big + '">' + (big ? S.t('🔠 Normál betű') : S.t('🔠 Nagyobb betű')) + '</button></div>' +
      S.t('<p class="lead">Táblázatkezelés, e-mail-írás, jelszavak és a csaló üzenetek felismerése – nyugodt tempóban, lépésről lépésre. Bármit kipróbálhatsz, nem tudsz elrontani semmit, és <b>semmi nem megy el az internetre</b>.</p>') +
      '<div class="seg dg-ptabs" role="tablist">' + PAGES.map(function (p) { return '<button type="button" role="tab" data-p="' + p[0] + '" class="' + (p[0] === tab ? 'on' : '') + '">' + p[1] + '</button>'; }).join('') + '</div>' +
      '<div class="widget card" id="dg-w"></div>' +
      S.t('<p class="muted">A hozzá tartozó leckéket a <a href="#/tantargy/digitalis">Digitális készségek</a> tantárgyban találod. Tipp: a betűméretet az egész oldalon a Beállítások → Megjelenés részben is nagyíthatod.</p></div>');
    function mount() {
      var p = PAGES.filter(function (x) { return x[0] === tab; })[0], old = main.querySelector('#dg-w');
      /* új gazdaelem: a korábbi fül widgetjének eseménykezelői ne maradjanak rajta (felhalmozódnának) */
      var w = old.cloneNode(false); old.parentNode.replaceChild(w, old);
      w.className = 'widget card'; w.innerHTML = '';
      try { S.widgets[p[2]](w, { set: 'mind' }); } catch (e) { w.innerHTML = S.t('<p class="muted">Hiba a gyakorló betöltésekor.</p>'); if (window.console) console.error(e); }
    }
    main.querySelector('.dg-ptabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]'); if (!b) return; tab = b.dataset.p; S.store.set('digi.tab', tab);
      main.querySelectorAll('.dg-ptabs button').forEach(function (x) { x.classList.toggle('on', x === b); }); mount();
    });
    main.querySelector('#dg-big').addEventListener('click', function () {
      big = !big; S.store.set('digi.nagy', big);
      main.querySelector('.dg-page').classList.toggle('dg-bigtext', big);
      this.textContent = big ? S.t('🔠 Normál betű') : S.t('🔠 Nagyobb betű'); this.setAttribute('aria-pressed', big);
    });
    mount();
  } });
})();
