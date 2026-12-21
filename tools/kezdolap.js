#!/usr/bin/env node
/* ⚡ Gyorsindító index: data/kezdolap.js (GENERÁLT fájl – kézzel ne szerkeszd).
 *
 * Miért kell? A tantárgyak (data/tantargyak/), a modellek (data/modellek/) és a nagy oldal-modulok (js/…) a
 * js/lazy.js-szel a kezdőlap UTÁN, a háttérben töltődnek be (az index.html-ben data-lazy="…" sorok). A kezdőlap
 * csempéihez (tantárgy, leckeszám, „Mi miből áll?” kártyák, Interaktív műhely, mobilmenü) viszont már az első
 * képernyőn kellenek a nevek és a számok: ezt adja ez a kis index. Amikor a valódi fájl betöltődik, a helyőrzőt
 * pontosan a helyén lecseréli (js/core.js: S.addSubject / S.addModel / S.addRoute; a maradékot js/lazy.js törli).
 * Ha az index elavult (új lecke, új tantárgy), az sem hiba: a betöltés végén a valódi adatok látszanak – de a
 * tools/check.js minden futáskor magától frissíti, a tools/build-single.js pedig építés előtt.
 *
 * ⚡ Útvonal szerinti részbetöltés („plans”): a mélylinkek (#/lecke/fizika/newton, #/felfedezo/kerekpar,
 * #/fuzetek/allatok, #/labor …) ne várják meg a teljes ~6 MB-os betöltést. Ez a fájl útvonalanként megadja, mely
 * data-lazy fájlok kellenek az oldalhoz; a js/lazy.js ezeket tölti be ELŐSZÖR, az oldal megjelenik, a többi a háttérben
 * jön (a végén az oldal frissül, ha a látogató még nem kezdett bele). A térkép magától áll elő:
 *   - mit regisztrál egy fájl (tantárgy, modell, oldal, widget, füzet, kurzus, kérdésbank, fordítás …) – a fájlok
 *     lefuttatásával, böngésző nélkül (vm);
 *   - mitől függ egy fájl – a forrásban használt S.xxx nevekből: ha a nevet egy másik lusta fájl adja (S.xxx = …),
 *     az is bekerül (az `if (S.xxx)` / `S.xxx &&` formában, feltételesen használt nevek nem);
 *   - a leckék / modellek / kurzusok widgetjei (widget: { type }) → a widgetet regisztráló modul.
 * Teljes betöltést vár (nincs terv) az az oldal, amelynek modulja a teljes kérdésbankot / kurzuslistát / Tudtad?-gyűjteményt
 * használja (NEED_ALL), és minden ismeretlen útvonal (#/teszt, #/kereses, #/tartalom, #/tudtad …).
 *
 * Használat:  node tools/kezdolap.js        (kiírja, ha változott)
 * Modulként:  require('./kezdolap').update() → true, ha a fájl megváltozott */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const OUT = 'data/kezdolap.js';

function scriptsOf(html) {
  return [...html.matchAll(/<script (?:src|data-lazy="[^"]*" data-src)="([^"]+)"><\/script>/g)].map(m => m[1]);
}
function entriesOf(html) {
  return [...html.matchAll(/<script (src|data-lazy="([^"]*)" data-src)="([^"]+)"><\/script>/g)].map(m => ({ src: m[3], lazy: m[2] != null, group: m[2] || '' }));
}
const isLang = src => /^data\/[a-z]{2}\//.test(src);
const stripComments = code => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

/* 🔖 a fájl tartalmának rövid hashe (SHA-1 első 8 hexa jegye – a sw.js ugyanígy ellenőrzi) */
const hashOf = src => crypto.createHash('sha1').update(fs.readFileSync(path.join(root, src))).digest('hex').slice(0, 8);

/* ---------- regiszterek pillanatképe: S minden tömb / sima objektum tulajdonságának kulcsai ---------- */
function snapshot(S) {
  const r = {};
  if (!S) return r;
  const add = (name, v) => {
    if (!v || typeof v !== 'object') return;
    r[name] = new Set(Array.isArray(v) ? v.map((x, i) => x && x.id != null ? String(x.id) : '#' + i) : Object.keys(v));
  };
  Object.keys(S).forEach(k => add(k, S[k]));
  Object.keys(S.tr || {}).forEach(k => add('tr:' + k, S.tr[k]));          /* pl. tr:en:subject → fizika */
  Object.keys(S.qtr || {}).forEach(k => add('qtr:' + k, S.qtr[k]));       /* pl. qtr:en → fizika */
  return r;
}
function diff(a, b) {
  const d = {};
  Object.keys(b).forEach(k => {
    const n = [...b[k]].filter(x => !(a[k] && a[k].has(x)));
    if (n.length) d[k] = n;
  });
  return d;
}

/* a widget-típusok egy adatszerkezetben: { widget: { type } } és { widgets: [{ type }] } */
function widgetTypes(obj, out) {
  out = out || new Set();
  const seen = new Set();
  (function walk(o) {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (Array.isArray(o)) { o.forEach(walk); return; }
    Object.keys(o).forEach(k => {
      const v = o[k];
      if (k === 'widget' && v && typeof v.type === 'string') out.add(v.type);
      if (k === 'widgets' && Array.isArray(v)) v.forEach(w => { if (w && typeof w.type === 'string') out.add(w.type); });
      walk(v);
    });
  })(obj);
  return out;
}

/* oldalak, amelyek a teljes tananyagot igénylik: ha a modul (vagy egy függősége) ezeket feltétel nélkül használja */
const NEED_ALL = ['testGroups', 'bank', 'facts', 'courses', 'courseById', 'resolveTerm', 'simpleOf', 'termCards', 'lessonQs', 'runTest'];
/* nagy, sok fájlból összeálló regiszterek: a modulok ezeket ne húzzák be egészben (helyőrző vagy frissítés a betöltés végén) */
const BIG_REG = new Set(['subjects', 'models', 'routes', 'widgets', 'facts', 'bank', 'courses', 'simple', 'lessonUni', 'troubles', 'lessonLinks', 'tr', 'qtr', 'dicts', 'paths', 'news']);

function generate() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const entries = entriesOf(html).filter(e => fs.existsSync(path.join(root, e.src)));
  const scripts = scriptsOf(html).filter(s => s !== 'js/app.js' && s !== OUT && !isLang(s));
  const ctx = { console: { log() {}, warn() {}, error() {}, info() {} }, setTimeout, clearTimeout };
  ctx.window = ctx;
  vm.createContext(ctx);
  const regBy = {}; /* fájl → { regiszter: [kulcsok] } */
  const run = src => {
    const file = path.join(root, src);
    if (!fs.existsSync(file)) return;
    const a = snapshot(ctx.STUDIE);
    try { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: src }); } catch (e) { /* a tools/check.js jelzi */ }
    regBy[src] = diff(a, snapshot(ctx.STUDIE));
  };
  for (const src of scripts) run(src);
  const S = ctx.STUDIE;
  const pick = (o, keys) => { const r = {}; keys.forEach(k => { if (o[k] != null && o[k] !== '') r[k] = o[k]; }); return r; };
  const subjects = S.subjects.filter(s => !s._stub).map(s => Object.assign(pick(s, ['id', 'stage', 'region', 'title', 'icon', 'color', 'description']),
    { lessons: s.lessons.map(l => [l.id, l.title]) }));
  const models = Object.keys(S.models).map(k => S.models[k]).filter(m => !m._stub).map(m => Object.assign(pick(m, ['id', 'title', 'icon', 'color', 'category', 'summary', 'keywords']),
    { parts: (m.parts || []).length, steps: (m.steps || []).length }));
  /* oldal-útvonalak: amit a futtatás regisztrált + amit a forrás S.addRoute('név', …) alakban tartalmaz
   * (böngésző nélkül néhány modul korán kilép); a meg nem valósult nevek helyőrzőjét a js/lazy.js a végén törli */
  const routes = new Set(Object.keys(S.routes || {}).filter(k => !(S.routes[k] || {})._stub));
  scriptsOf(html).filter(s => /^js\//.test(s)).forEach(src => {
    const file = path.join(root, src);
    if (!fs.existsSync(file)) return;
    const code = stripComments(fs.readFileSync(file, 'utf8'));
    for (const m of code.matchAll(/S\.addRoute\(\s*'([\w-]+)'/g)) routes.add(m[1]);
  });
  /* a nyelvi tartalomcsomagok (data/en/…) csak a térképhez: magyar nyelvű vm-ben a fordítás nem kerül rá a tartalomra */
  entries.filter(e => e.lazy && isLang(e.src)).forEach(e => run(e.src));
  const lazy = buildPlans(entries.filter(e => e.lazy), regBy, S);
  /* 🌍 a teljesen lefordított tantárgyak / modellek angol neve a helyőrzőkre is (mélylinknél a többi oldal listáiban) */
  const trs = {};
  Object.keys(S.tr || {}).forEach(k => {
    const m = /^([a-z]{2}):(subject|model)$/.exec(k);
    if (!m) return;
    const L = trs[m[1]] = trs[m[1]] || { subjects: {}, models: {} };
    Object.keys(S.tr[k]).forEach(id => {
      const t = S.tr[k][id] || {};
      if (m[2] === 'subject') {
        const ls = {};
        Object.keys(t.lessons || {}).forEach(lid => { if (t.lessons[lid] && t.lessons[lid].title) ls[lid] = t.lessons[lid].title; });
        L.subjects[id] = [t.title || null, t.description || null, ls];
      } else L.models[id] = [t.title || null, t.summary || null];
    });
  });

  /* 🔖 tartalom-hash a lusta fájlokhoz (és a nyelvi szótárdarabjaikhoz: lang/<nyelv>/<fájl>): a js/lazy.js „fájl?v=hash”
   * címen kéri őket, a service worker (sw.js) pedig ezeket örökre a gyorsítótárában tartja (új tartalom = új hash = új cím) */
  const ver = {};
  const langDirs = fs.readdirSync(path.join(root, 'lang')).filter(d => /^[a-z]{2}$/.test(d) && fs.statSync(path.join(root, 'lang', d)).isDirectory());
  entries.filter(e => e.lazy).forEach(e => {
    ver[e.src] = hashOf(e.src);
    langDirs.forEach(l => { const c = 'lang/' + l + '/' + e.src; if (fs.existsSync(path.join(root, c))) ver[c] = hashOf(c); });
  });

  const line = x => '  ' + JSON.stringify(x);
  return '/* ⚡ GENERÁLT FÁJL – ne szerkeszd kézzel! Forrás: data/tantargyak/, data/modellek/, js/… – készíti: node tools/kezdolap.js\n' +
    ' * (a tools/check.js és a tools/build-single.js magától frissíti). Gyorsindító index a kezdőlaphoz: a tantárgyak, leckék,\n' +
    ' * modellek és oldalak neve, amíg a teljes tananyag a háttérben betöltődik (js/lazy.js), és a mélylinkek részbetöltési\n' +
    ' * terve (lazy: útvonal → az ELŐSZÖR betöltendő fájlok sorszáma a files listában). Lásd: tools/kezdolap.js. */\n' +
    'STUDIE.addStubs({\n subjects: [\n' + subjects.map(line).join(',\n') + '\n ],\n models: [\n' + models.map(line).join(',\n') +
    '\n ],\n routes: ' + JSON.stringify([...routes].sort()) + ',\n tr: ' + JSON.stringify(trs) + ',\n lazy: {\n' +
    Object.keys(lazy).map(k => '  ' + k + ': ' + JSON.stringify(lazy[k])).join(',\n') + '\n }\n});\n' +
    '/* 🔖 a lusta fájlok tartalom-hashe (js/lazy.js: fájl?v=hash, sw.js: örökre gyorsítótárazható) */\n' +
    'STUDIE.lazyVer = ' + JSON.stringify(ver).replace(/,"/g, ',\n"') + ';\n';
}

/* ---------- részbetöltési tervek ---------- */
function buildPlans(lazyEntries, regBy, S) {
  const order = lazyEntries.map(e => e.src);
  const idx = new Map(order.map((s, i) => [s, i]));
  const code = new Map(lazyEntries.map(e => [e.src, stripComments(fs.readFileSync(path.join(root, e.src), 'utf8'))]));
  /* ki regisztrálta: regiszter → kulcs → [fájlok] */
  const who = {};
  order.forEach(src => {
    const d = regBy[src] || {};
    Object.keys(d).forEach(r => d[r].forEach(k => { ((who[r] = who[r] || {})[k] = who[r][k] || []).push(src); }));
  });
  const reg = (r, k) => (who[r] && who[r][k]) || [];
  const regPrefix = (r, pre) => Object.keys(who[r] || {}).filter(k => k.indexOf(pre) === 0).flatMap(k => who[r][k]);
  const regAll = r => Object.keys(who[r] || {}).flatMap(k => who[r][k]);
  /* statikus függőségek: S.xxx = … (szolgáltató) és S.xxx (használó) */
  const provides = new Map(), core = new Set();
  const PROV = /\b(?:S|STUDIE)\.(\w+)\s*=(?!=)/g, USE = /\b(?:S|STUDIE)\.(\w+)/g;
  const provOf = {};
  order.forEach(src => {
    const set = new Set([...code.get(src).matchAll(PROV)].map(m => m[1]));
    provides.set(src, set);
    set.forEach(p => { (provOf[p] = provOf[p] || []).push(src); });
  });
  /* a nem lusta (mag) fájlok által adott nevek nem függőségek */
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  entriesOf(html).filter(e => !e.lazy && fs.existsSync(path.join(root, e.src))).forEach(e => {
    for (const m of stripComments(fs.readFileSync(path.join(root, e.src), 'utf8')).matchAll(PROV)) core.add(m[1]);
  });
  const guarded = (c, p) => new RegExp('(?:if\\s*\\(\\s*!?\\s*|&&\\s*|\\|\\|\\s*|typeof\\s+|!\\s*)(?:window\\.)?(?:S|STUDIE)\\.' + p + '\\b(?!\\s*[.(\\[])|(?:S|STUDIE)\\.' + p + '\\s*(?:&&|\\?|\\|\\||\\)\\s*\\{|\\)\\s*return|\\)\\s*[A-Za-z])').test(c);
  /* „S.xxx || []” / „S.xxx || {}” alapértelmezés: adat, tehát függőség (nem feltételes használat) */
  const hardUses = src => {
    const raw = code.get(src), own = provides.get(src), out = new Set();
    const dflt = new Set([...raw.matchAll(/\b(?:S|STUDIE)\.(\w+)\s*\|\|\s*[\[{'"]/g)].map(m => m[1]));
    for (const m of raw.matchAll(USE)) { const p = m[1]; if (!own.has(p) && (dflt.has(p) || !guarded(raw, p))) out.add(p); }
    return out;
  };
  const rawUses = src => new Set([...code.get(src).matchAll(USE)].map(m => m[1]));
  const usesCache = new Map();
  const uses = src => { if (!usesCache.has(src)) usesCache.set(src, hardUses(src)); return usesCache.get(src); };
  const depsOf = src => {
    const out = new Set();
    uses(src).forEach(p => {
      if (core.has(p) || BIG_REG.has(p)) return;
      (provOf[p] || []).forEach(f => { if (f !== src) out.add(f); });
      /* adat-regiszter, amelyet csak regisztráció tölt (pl. S.irodalom: data/irodalom/*) */
      if (!provOf[p] || provOf[p].every(f => f === src)) regAll(p).forEach(f => { if (f !== src) out.add(f); });
    });
    return out;
  };
  /* betöltéskor MÁS fájlok adatát módosító adatfájl (pl. data/kapcsolatok.js: a leckék terms mezője) nem jöhet soron kívül */
  const late = f => /^data\//.test(f) && !isLang(f) && /\.(subjects|lessons|courses)\b/.test(code.get(f)) && !(regBy[f] || {}).subjects;
  const closure = start => {
    const set = new Set(), stack = [...start];
    while (stack.length) {
      const f = stack.pop();
      if (!idx.has(f) || set.has(f) || late(f)) continue;
      set.add(f);
      depsOf(f).forEach(d => stack.push(d));
    }
    return set;
  };
  const needsAll = set => [...set].some(f => { const u = rawUses(f); return NEED_ALL.some(p => u.has(p) && !(provides.get(f) || new Set()).has(p)); });
  /* a fordítócsomagok, amelyek a terv valamelyik fájljának adatát foltozzák (a forrásuk használja a nevet) */
  const langPatches = set => {
    const provided = new Set();
    set.forEach(f => (provides.get(f) || new Set()).forEach(p => { if (!core.has(p) && !BIG_REG.has(p)) provided.add(p); }));
    return order.filter(f => isLang(f) && [...uses(f)].some(p => provided.has(p)));
  };
  const widgetFiles = types => [...types].flatMap(t => reg('widgets', t));
  const files = [], fileIdx = new Map();
  const pack = set => {
    const list = [...set].filter(f => idx.has(f)).sort((a, b) => idx.get(a) - idx.get(b));
    return list.map(f => { if (!fileIdx.has(f)) { fileIdx.set(f, files.length); files.push(f); } return fileIdx.get(f); });
  };
  /* a csak címeket fordító csomag (data/en/cimek.js: addTr(…, 'titles')) minden tervbe: a listákban, morzsamenüben angol cím
   * (soron kívül futva a js/lazy.js a teljes betöltés végén még egyszer ráilleszti: „reapply”) */
  const titleFiles = Object.keys(who).filter(r => /^tr:[a-z]{2}:titles$/.test(r)).flatMap(r => regAll(r));
  /* a fordítófolt csak a teljes célja mellett jöhet előre (pl. data/en/mesek-projektek.js → data/mesek.js ÉS data/projektek.js) */
  const withLang = (set, strict, noTitles) => {
    for (const f of langPatches(set)) {
      if (set.has(f)) continue;
      const s2 = closure([...set, f]);
      if (strict && needsAll(s2)) continue;
      s2.forEach(x => set.add(x));
    }
    if (!noTitles) titleFiles.forEach(f => set.add(f));
    return set;
  };
  /* noTitles: a cél saját, teljes fordítással bír (pl. data/en/tantargyak/fizika.js) – a ~45 KB-os címcsomag ráér */
  const finalize = (start, noTitles) => {
    const set = closure(start);
    if (needsAll(set)) return null;
    return withLang(set, true, noTitles);
  };
  /* ⚡ oldalak, amelyek a teljes tananyag nélkül is megjelenhetnek: a kérdésbankot maguk kérik (S.need), amikor kell.
   * #/szoba/KÓD: a belépő játékos azonnal látja a szobát; a bank csak a gazdának kell (űrlap, kérdéssor összeállítása).
   * A lista a modul nem-tananyag függőségei (a szintválasztó, a Dühöngő, a kattintásvédelem / hibalista, a QR-kód). */
  const PARTIAL = { szoba: ['js/szintek.js', 'js/duhongo.js', 'js/rajzkereso.js', 'js/parbaj.js', 'js/szinkron.js'] };
  /* #/szoba (kód nélkül): a gazda szoba-létrehozó űrlapja azonnal megjelenhet a Családi kvíz témáival (data/csaladi/…,
   * data/csaladi-parti.js, data/csaladi-blof.js); a „📚 Teljes tananyag” forrásokhoz kellő kérdésbankot a js/szobak.js
   * maga kéri be (S.need), amikor kell. */
  const HUB = { szoba: () => order.filter(f => /^data\/csaladi(\/|-|\.js$)/.test(f)) };
  const partial = (base, extra) => {
    const want = new Set(base.concat(extra).filter(f => idx.has(f)));
    /* csak a felsorolt modulok és a fordítócsomagjaik – a kérdésbankot / tananyagot NEM húzzuk be */
    const set = new Set(want);
    order.filter(f => isLang(f) && [...rawUses(f)].some(p => [...want].some(w => (provides.get(w) || new Set()).has(p) && !BIG_REG.has(p) && !core.has(p)))).forEach(f => set.add(f));
    titleFiles.forEach(f => set.add(f));
    return set;
  };
  const out = { subject: {}, model: {}, route: {}, sub: {} };
  /* tantárgy: lecke, tantárgyoldal, kártyák */
  /* a hibakereső fák (kicsi) is jöjjenek; a data/kapcsolatok.js NEM: betöltéskor az összes leckét módosítja, ezért a helyén kell futnia */
  const SMALL = ['data/hibakereses.js'].filter(f => idx.has(f));
  S.subjects.filter(s => !s._stub).forEach(s => {
    const types = widgetTypes(s);
    Object.keys(S.lessonUni || {}).filter(k => k.indexOf(s.id + '/') === 0).forEach(k => widgetTypes(S.lessonUni[k], types));
    const set = finalize([...reg('subjects', s.id), ...regPrefix('lessonUni', s.id + '/'), ...reg('bank', s.id),
      ...reg('tr:en:subject', s.id), ...reg('qtr:en', s.id), ...SMALL, ...widgetFiles(types)], reg('tr:en:subject', s.id).length > 0);
    if (set) out.subject[s.id] = pack(set);
  });
  Object.keys(S.models).map(k => S.models[k]).filter(m => !m._stub).forEach(m => {
    const set = finalize([...reg('models', m.id), ...reg('tr:en:model', m.id), ...reg('bank', 'felfedezo'), ...widgetFiles(widgetTypes(m))], reg('tr:en:model', m.id).length > 0);
    if (set) out.model[m.id] = pack(set);
  });
  /* oldal-modulok (S.addRoute) */
  const routeFiles = {};
  order.forEach(src => {
    const d = regBy[src] || {};
    (d.routes || []).forEach(r => { (routeFiles[r] = routeFiles[r] || []).push(src); });
    for (const m of code.get(src).matchAll(/S\.addRoute\(\s*'([\w-]+)'/g)) if (!(routeFiles[m[1]] || []).includes(src)) (routeFiles[m[1]] = routeFiles[m[1]] || []).push(src);
  });
  /* al-azonosítós oldalak: #/fuzetek/<id> → csak az a füzet */
  const SUBREG = { fuzetek: 'fuzetek' };
  Object.keys(routeFiles).sort().forEach(r => {
    const base = routeFiles[r];
    if (SUBREG[r]) {
      const rg = SUBREG[r];
      const set = finalize([...base, ...regAll(rg)]);
      if (set) out.route[r] = pack(set);
      Object.keys(who[rg] || {}).forEach(id => {
        const s2 = finalize([...base, ...who[rg][id]]);
        if (s2) { /* a modul maga ne húzza be az összes füzetet (S.fuzetek használata) */
          regAll(rg).forEach(f => { if (!who[rg][id].includes(f)) s2.delete(f); });
          out.sub[r + '/' + id] = pack(s2);
        }
      });
      return;
    }
    /* a modul által név szerint használt, MÁS fájlban regisztrált widgetek (pl. a labor: 'ohm' a js/widgets.js-ből) */
    const wnames = new Set();
    base.forEach(f => { for (const m of code.get(f).matchAll(/'([a-z][\w-]*)'/g)) if (who.widgets && Array.isArray(who.widgets[m[1]]) && !who.widgets[m[1]].includes(f)) wnames.add(m[1]); });
    /* hibakereső-hivatkozások (S.troubles): a kis data/hibakereses.js is jöjjön (az oldal-modulokat nem rajzoljuk újra) */
    const tr = base.some(f => rawUses(f).has('troubles')) ? SMALL : [];
    const set = PARTIAL[r] ? partial(base, PARTIAL[r]) : finalize(base.concat(widgetFiles(wnames), tr));
    if (set) out.route[r] = pack(set);
    /* al-útvonal nélküli nézet (pl. #/szoba: a gazda hubja) külön tervvel – a js/lazy.js „<oldal>/” kulcson keresi */
    if (HUB[r]) out.route[r + '/'] = pack(partial(base, PARTIAL[r].concat(HUB[r]())));
  });
  /* a mag (nem lusta) modulok oldalai (pl. #/naptar, #/szulo): azonnal megjelenhetnek, ha nem a teljes tananyagra épülnek */
  entriesOf(html).filter(e => !e.lazy && /^js\//.test(e.src) && fs.existsSync(path.join(root, e.src))).forEach(e => {
    const c = stripComments(fs.readFileSync(path.join(root, e.src), 'utf8'));
    const rs = [...c.matchAll(/S\.addRoute\(\s*'([\w-]+)'/g)].map(m => m[1]);
    if (!rs.length) return;
    code.set(e.src, c); provides.set(e.src, new Set([...c.matchAll(PROV)].map(m => m[1])));
    const set = finalize([...depsOf(e.src)]);
    if (set && !needsAll(new Set([e.src]))) rs.forEach(r => { if (!out.route[r]) out.route[r] = pack(set); });
  });
  /* a js/app.js egyszerű, tananyagot nem igénylő oldalai; a kereső (#/kereses) az indexből azonnal keres, a teljes
   * betöltés után frissül (js/app.js) */
  ['ujdonsagok', 'nevjegy', 'kereses'].forEach(r => { out.route[r] = []; });
  /* beépített oldalak lusta modullal: nyelvek, egyetemi kurzusok */
  const modOf = fn => order.filter(f => provides.get(f).has(fn));
  const nyelvek = modOf('pageNyelv');
  if (nyelvek.length) {
    const all = finalize([...nyelvek, ...regAll('langCourses')]);
    if (all) out.route.nyelvek = pack(all);
    Object.keys(who.langCourses || {}).forEach(id => { const s2 = finalize([...nyelvek, ...who.langCourses[id]]); if (s2) out.sub['nyelv/' + id] = pack(s2); });
  }
  const uni = modOf('pageCourse');
  if (uni.length) (S.courses || []).forEach(c => {
    const set = withLang(closure([...uni, ...reg('courses', c.id), ...reg('simple', c.id), ...widgetFiles(widgetTypes(c))]), false);
    out.sub['egyetem/' + c.id] = pack(set);
  });
  /* a címcsomag (és a benne levő foltok) a teljes betöltés végén újra ráillesztendő, ha soron kívül futott le (js/lazy.js) */
  const reapply = {};
  titleFiles.forEach(f => {
    if (!fileIdx.has(f)) return;
    const d = regBy[f] || {}, list = [];
    Object.keys(d).forEach(r => { const m = /^tr:([a-z]{2}):(titles|patch)$/.exec(r); if (m) d[r].forEach(id => list.push([m[2], id])); });
    if (list.length) reapply[fileIdx.get(f)] = list;
  });
  return Object.assign({ files }, out, { reapply });
}

function update() {
  const file = path.join(root, OUT);
  const next = generate();
  const prev = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (prev === next) return false;
  fs.writeFileSync(file, next);
  return true;
}

module.exports = { generate, update, OUT };
if (require.main === module) {
  const changed = update();
  console.log((changed ? 'Frissítve: ' : 'Változatlan: ') + OUT + ' (' + Math.round(fs.statSync(path.join(root, OUT)).size / 1024) + ' KB)');
}
