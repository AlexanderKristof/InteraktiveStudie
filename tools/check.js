#!/usr/bin/env node
/* Tartalomellenőrző: betölti az index.html-ben felsorolt összes fájlt (az app.js kivételével,
 * mert az a böngészőt igényli), és ellenőrzi a tananyag épségét.
 * Használat:  node tools/check.js      (hibák esetén 1-es kilépési kóddal áll le) */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
/* 🌍 a szótár darabjai (lang/en/mag.js + lang/en/<modul>) a lang/en.js-ből generálódnak: ha elavultak, itt frissülnek */
let staleGen = '';
try { const n = require('./en-split.js').update(); if (n) { console.log('ℹ lang/en/ (szótár-darabok) frissítve: ' + n + ' fájl.'); staleGen += ' lang/en/'; } }
catch (e) { console.log('⚠ lang/en/ szótár-darabolás nem sikerült: ' + e.message); }
/* ⚡ a kezdőlap gyorsindító indexe (data/kezdolap.js) generált fájl: ha elavult, itt magától frissül. A szótárdarabok
 * UTÁN, mert a lusta fájlok tartalom-hashe (🔖 STUDIE.lazyVer: a sw.js ez alapján tartja örökre a gyorsítótárban a
 * „fájl?v=hash” címeket) a darabokét is tartalmazza: egy lusta fájl bármilyen módosítása után frissülnie kell. */
try { if (require('./kezdolap.js').update()) { console.log('ℹ data/kezdolap.js (gyorsindító index, tartalom-hashek) frissítve – commitold!'); staleGen += ' data/kezdolap.js'; } }
catch (e) { console.log('⚠ data/kezdolap.js frissítése nem sikerült: ' + e.message); }
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script (?:src|data-lazy="[^"]*" data-src)="([^"]+)"><\/script>/g)].map(m => m[1]);
const errors = [], warns = [];
const err = (where, msg) => errors.push(where + ': ' + msg);
/* a CI-ban (GitHub Actions: CI=true) az elavult generált fájl hiba: a feltöltött oldalon a régi hash-ű lusta fájlt
 * kapná a látogató (a sw.js a hash-t ellenőrzi, és eltérésnél nem tárolja örökre, de a gyors betöltés elvész) */
if (staleGen && process.env.CI) err('generált fájlok', 'elavult volt:' + staleGen + ' – futtasd helyben a node tools/check.js-t, és commitold az eredményt');

/* a logó melletti verziószám (index.html .brand-ver) egyezzen a service worker gyorsítótárának számával (sw.js CACHE) */
(function () {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8').match(/CACHE = 'tudasmuhely-(v\d+)'/);
  const ix = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/class="brand-ver"[^>]*>(v\d+)</);
  if (!sw || !ix) err('index.html', 'a verziószám (brand-ver) vagy az sw.js CACHE nem található');
  else if (sw[1] !== ix[1]) err('index.html', 'a logó melletti verzió (' + ix[1] + ') nem egyezik az sw.js CACHE-sel (' + sw[1] + ')');
})();
const warn = (where, msg) => warns.push(where + ': ' + msg);

const ctx = { console, setTimeout, clearTimeout };
ctx.window = ctx;
vm.createContext(ctx);
for (const src of scripts) {
  const file = path.join(root, src);
  if (!fs.existsSync(file)) { err(src, 'a fájl hiányzik'); continue; }
  if (src === 'js/app.js') continue;
  try { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: src }); }
  catch (e) { err(src, 'betöltési hiba: ' + e.message); }
}
const S = ctx.STUDIE;
if (!S) { console.error('A STUDIE regiszter nem jött létre.'); process.exit(1); }
/* a gyorsindító helyőrzők a valódi adatokra cserélődtek; ami megmaradt, az elavult index (a böngészőben is törlődik) */
if (S.dropStubs) S.dropStubs();
/* ⚡ a tananyagfájlok a kezdőlap után töltődnek (js/lazy.js): sima <script src> sorként lassítják az első betöltést,
 * a képes füzetek pedig el sem indulnak (a js/kepesfuzet.js motor is lusta, és csak utánuk fut le) */
for (const src of [...html.matchAll(/<script src="(data\/(?:tantargyak|modellek|fuzetek)\/[^"]+)"><\/script>/g)].map(m => m[1])) {
  const fix = 'legyen lusta sor: <script data-lazy="' + src.split('/')[1] + '" data-src="' + src + '"></script>';
  if (/^data\/fuzetek\//.test(src)) err('index.html', src + ' – ' + fix); else warn('index.html', src + ' – ' + fix);
}

const subj = Object.fromEntries(S.subjects.map(s => [s.id, s]));
const lessonExists = ref => { const [s, l] = String(ref).split('/'); return !!(subj[s] && subj[s].lessons.some(x => x.id === l)); };
const termExists = ref => !!(S.resolveTerm && S.resolveTerm(ref));
const STAGES = new Set(S.STAGES.map(s => s[0]));

/* Egyetlen „*” a szövegben dőlt betűt sejtet, de a jelölő nem ismeri: kódrészleten kívül csak „**” használható. */
function markup(where, text) {
  if (typeof text !== 'string') return;
  const outside = text.split(/`[^`]*`/).join('').replace(/\*\*/g, '');
  if (outside.includes('*')) warn(where, 'magányos * a szövegben (a jelölő csak **félkövért** ismer)');
}
function quizCheck(where, q, exact4) {
  if (!q.q) err(where, 'hiányzó kérdésszöveg');
  if (!Array.isArray(q.options) || q.options.length < 2) return err(where, 'kevés válaszlehetőség');
  if (exact4 && q.options.length !== 4) err(where, 'nem 4 válaszlehetőség (' + q.options.length + ')');
  if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)) err(where, 'érvénytelen answer index: ' + q.answer);
  if (new Set(q.options).size !== q.options.length) warn(where, 'ismétlődő válaszlehetőség');
  if (!q.explain) warn(where, 'nincs magyarázat');
  [q.q, q.explain].concat(q.options).forEach(t => markup(where, t));
}
function widgetCheck(where, w) {
  if (!w || !S.widgets[w.type]) err(where, 'ismeretlen widget: ' + (w && w.type));
  if (w && w.type === 'gyakorlas' && w.options && w.options.kind) {
    const src = fs.readFileSync(path.join(root, 'js/widgets.js'), 'utf8');
    if (!new RegExp('\\n\\s+' + w.options.kind.replace('-', '\\-') + ': function').test(src)) err(where, 'ismeretlen gyakorló feladattípus: ' + w.options.kind);
  }
  if (w && w.type === 'hibakereses' && !S.troubles[w.options && w.options.tree]) err(where, 'ismeretlen hibakereső fa');
}

/* Tantárgyak */
const seenSubj = new Set();
let lessonCount = 0, quizCount = 0;
S.subjects.forEach(s => {
  if (seenSubj.has(s.id)) err(s.id, 'ismétlődő tantárgy-azonosító'); seenSubj.add(s.id);
  if (s.stage && !STAGES.has(s.stage)) err(s.id, 'ismeretlen szint: ' + s.stage);
  const ids = new Set();
  s.lessons.forEach(l => {
    lessonCount++;
    const w = s.id + '/' + l.id;
    if (ids.has(l.id)) err(w, 'ismétlődő lecke-azonosító'); ids.add(l.id);
    (l.sections || []).forEach((sec, i) => { ['text', 'tip', 'warn'].forEach(k => markup(w + ' szakasz ' + i, sec[k])); if (sec.widget) widgetCheck(w, sec.widget); });
    (l.widgets || []).forEach(x => widgetCheck(w, x));
    (l.models || []).forEach(m => { if (!S.models[m]) err(w, 'ismeretlen modell: ' + m); });
    (l.terms || []).forEach(t => { if (!termExists(t)) err(w, 'ismeretlen szakszó: ' + t); });
    (l.quiz || []).forEach((q, i) => { quizCount++; quizCheck(w + ' kvíz ' + (i + 1), q, false); });
  });
});

/* Kérdésbank */
let bankCount = 0;
Object.keys(S.bank || {}).forEach(g => {
  const isCourse = S.courseById && S.courseById(g);
  if (!subj[g] && !isCourse && g !== 'felfedezo') err('kérdésbank ' + g, 'ismeretlen tantárgy/kurzus');
  Object.keys(S.bank[g]).forEach(t => {
    if (subj[g] && !subj[g].lessons.some(l => l.id === t)) err('kérdésbank ' + g + '/' + t, 'ismeretlen lecke');
    S.bank[g][t].forEach((q, i) => { bankCount++; quizCheck('kérdésbank ' + g + '/' + t + ' #' + (i + 1), q, true); });
  });
});

/* 🏡 Családi kvíz + igaz/hamis állítások */
let csalCount = 0;
const csalSeen = new Map();
(S.csaladi || []).forEach(th => {
  if (!th.id || !th.title) err('családi kvíz', 'hiányzó téma-azonosító vagy cím');
  const pos = [0, 0, 0, 0], lvN = [0, 0, 0, 0];
  (th.questions || []).forEach((q, i) => {
    const w = 'családi kvíz ' + th.id + ' #' + (i + 1); csalCount++;
    quizCheck(w, q, true);
    if (![1, 2, 3].includes(q.lv)) err(w, 'hiányzó/érvénytelen nehézség (lv: 1–3)');
    else lvN[q.lv]++;
    if (Number.isInteger(q.answer)) pos[q.answer]++;
    const key = String(q.q).trim().toLowerCase();
    if (csalSeen.has(key)) err(w, 'ismétlődő kérdés (' + csalSeen.get(key) + ')'); else csalSeen.set(key, w);
  });
  const n = (th.questions || []).length;
  if (n >= 40 && pos.some(x => x < n * 0.18 || x > n * 0.32)) warn('családi kvíz ' + th.id, 'egyenetlen helyes-válasz-pozíciók: ' + pos.join('/'));
});
(S.igazHamis || []).forEach((x, i) => {
  const w = 'igaz/hamis #' + (i + 1);
  if (!x || typeof x.s !== 'string' || !x.s.trim()) return err(w, 'hiányzó állítás');
  if (typeof x.a !== 'boolean') err(w, 'az „a” mező true/false legyen');
  if (!x.x) warn(w, 'nincs magyarázat');
  if (![1, 2, 3].includes(x.lv)) err(w, 'hiányzó/érvénytelen nehézség (lv: 1–3)');
  if (x.t && !(S.csaladi || []).some(th => th.id === x.t)) err(w, 'ismeretlen téma: ' + x.t);
  [x.s, x.x].forEach(t => markup(w, t));
});

/* Modellek */
Object.values(S.models).forEach(m => {
  const ids = new Set();
  m.parts.forEach(p => {
    const w = 'modell ' + m.id + '.' + p.id;
    if (ids.has(p.id)) err(w, 'ismétlődő alkatrész-azonosító'); ids.add(p.id);
    if (p.link && !S.models[p.link]) err(w, 'ismeretlen link: ' + p.link);
    if (p.lesson && !lessonExists(p.lesson)) err(w, 'ismeretlen lecke: ' + p.lesson);
    (p.terms || []).forEach(t => { if (!termExists(t)) err(w, 'ismeretlen szakszó: ' + t); });
    if (!p.what) warn(w, 'nincs „Mi ez?” szöveg');
    ['what', 'madeOf', 'how', 'uni', 'fact'].forEach(k => markup(w, p[k]));
  });
  (m.steps || []).forEach((st, i) => (st.parts || []).forEach(pid => { if (!ids.has(pid)) err('modell ' + m.id + ' lépés ' + (i + 1), 'ismeretlen alkatrész: ' + pid); }));
  ((m.uni || {}).terms || []).forEach(t => { if (!termExists(t)) err('modell ' + m.id, 'ismeretlen szakszó: ' + t); });
  ((m.uni || {}).widgets || []).forEach(x => widgetCheck('modell ' + m.id, x));
  (m.quiz || []).forEach((q, i) => quizCheck('modell ' + m.id + ' kvíz ' + (i + 1), q, false));
});

/* Egyetemi kurzusok */
let termCount = 0;
(S.courses || []).forEach(c => {
  const ids = new Set(), fids = new Set((c.formulas || []).map(f => f.id)), topics = new Set((c.topics || []).map(t => t.id));
  c.terms.forEach(t => {
    termCount++;
    const w = 'kurzus ' + c.id + '/' + t.id;
    if (ids.has(t.id)) err(w, 'ismétlődő szakszó-azonosító'); ids.add(t.id);
    if (!topics.has(t.topic)) err(w, 'ismeretlen témakör: ' + t.topic);
    if (!t.en) warn(w, 'nincs angol megfelelő');
    (t.formulas || []).forEach(f => { if (!fids.has(f)) err(w, 'ismeretlen képlet: ' + f); });
    (t.models || []).forEach(m => { if (!S.models[m]) err(w, 'ismeretlen modell: ' + m); });
    (t.prereq || []).forEach(r => {
      const ok = r.startsWith('lecke:') ? lessonExists(r.slice(6)) : r.startsWith('modell:') ? !!S.models[r.slice(7)] : termExists(r);
      if (!ok) err(w, 'ismeretlen előismeret: ' + r);
    });
    if (t.widget) widgetCheck(w, t.widget);
    ['short', 'text', 'example', 'pitfall'].forEach(k => markup(w, t[k]));
  });
  c.terms.forEach(t => (t.related || []).forEach(r => { if (!ids.has(r)) err('kurzus ' + c.id + '/' + t.id, 'ismeretlen kapcsolódó szakszó: ' + r); }));
});

/* Hibakereső fák */
Object.values(S.troubles || {}).forEach(tr => {
  const w = 'hibakereső ' + tr.id;
  if (!tr.nodes[tr.start]) err(w, 'nem létező kezdőcsomópont');
  const reach = new Set(), stack = [tr.start];
  while (stack.length) {
    const id = stack.pop(); if (reach.has(id) || !tr.nodes[id]) continue; reach.add(id);
    (tr.nodes[id].answers || []).forEach(a => { if (!tr.nodes[a.next]) err(w + '.' + id, 'nem létező következő lépés: ' + a.next); else stack.push(a.next); });
  }
  Object.keys(tr.nodes).forEach(id => { if (!reach.has(id)) warn(w, 'elérhetetlen csomópont: ' + id); });
  (tr.lessons || []).forEach(l => { if (!lessonExists(l)) err(w, 'ismeretlen lecke: ' + l); });
});

/* Tanulási útvonalak */
(S.paths || []).forEach(p => {
  p.steps.forEach((st, i) => {
    const w = 'útvonal ' + p.id + ' lépés ' + (i + 1);
    if (st.lecke && !lessonExists(st.lecke)) err(w, 'ismeretlen lecke: ' + st.lecke);
    if (st.modell && !S.models[st.modell]) err(w, 'ismeretlen modell: ' + st.modell);
    if (st.szakszo && !termExists(st.szakszo)) err(w, 'ismeretlen szakszó: ' + st.szakszo);
    if (st.teszt && !subj[st.teszt] && !(S.courseById && S.courseById(st.teszt))) err(w, 'ismeretlen teszt-csoport: ' + st.teszt);
    if (!st.lecke && !st.modell && !st.szakszo && !st.teszt) err(w, 'üres lépés');
  });
});

/* Leckék egyetemi/szakmai rétege */
Object.keys(S.lessonUni || {}).forEach(k => {
  const u = S.lessonUni[k], w = 'szakmai réteg ' + k;
  if (!lessonExists(k)) err(w, 'ismeretlen lecke');
  if (!u.text) err(w, 'hiányzó text');
  markup(w, u.text);
  (u.glossary || []).forEach((g, i) => { if (!g.hu || !g.def || !(g.en || g.latin)) err(w + ' szótár #' + (i + 1), 'hu, def és en/latin kell'); markup(w, g.def); });
});

/* Nyelvi tanfolyamok */
const langIds = new Set();
(S.langCourses || []).forEach(c => {
  const w = 'nyelv ' + c.id;
  if (langIds.has(c.id)) err(w, 'ismétlődő id'); langIds.add(c.id);
  if (!c.units || !c.units.length) err(w, 'nincs egység');
  const uids = new Set();
  (c.units || []).forEach((u, ui) => {
    const wu = w + '/' + (u.id || ui);
    if (!u.id || uids.has(u.id)) err(wu, 'hiányzó vagy ismétlődő egység-id'); uids.add(u.id);
    if (!u.words || u.words.length < 6) err(wu, 'legalább 6 szó kell (a feladatokhoz)');
    (u.words || []).forEach((x, i) => { if (!Array.isArray(x) || !x[0] || !x[1]) err(wu + ' szó #' + (i + 1), '[célnyelv, magyar] kell'); });
    const dup = {}; (u.words || []).forEach(x => { if (dup[x[0]]) warn(wu, 'ismétlődő szó: ' + x[0]); dup[x[0]] = 1; });
    (u.sentences || []).forEach((x, i) => { if (!Array.isArray(x) || !x[0] || !x[1]) err(wu + ' mondat #' + (i + 1), '[célnyelv, magyar] kell'); });
    if (u.tip) markup(wu, u.tip);
  });
});

/* MSc: ráépülés */
(S.courses || []).forEach(c => {
  if (c.degree && !['bsc', 'msc'].includes(c.degree)) err('kurzus ' + c.id, 'ismeretlen degree: ' + c.degree);
  (c.builds || []).forEach(id => { if (!S.courseById(id)) err('kurzus ' + c.id, 'ismeretlen ráépülő kurzus: ' + id); });
});

/* Egyszerű magyarázatok (iskolai nézet) */
Object.keys(S.simple || {}).forEach(cid => {
  const c = S.courseById && S.courseById(cid);
  if (!c) { err('egyszerű ' + cid, 'ismeretlen kurzus'); return; }
  Object.keys(S.simple[cid]).forEach(tid => {
    if (tid !== '_course' && !c.terms.some(t => t.id === tid)) err('egyszerű ' + cid + '/' + tid, 'ismeretlen fogalom');
    markup('egyszerű ' + cid + '/' + tid, S.simple[cid][tid]);
  });
});

/* Újdonságok */
const newsIds = new Set();
(S.news || []).forEach(n => { if (!n.id || newsIds.has(n.id)) err('újdonság ' + n.id, 'hiányzó vagy ismétlődő id'); newsIds.add(n.id); if (!/^\d{4}-\d{2}-\d{2}$/.test(n.date || '')) err('újdonság ' + n.id, 'rossz dátum'); });

/* Tudtad? tények */
const factIds = new Set(), CATS = new Set((S.FACT_CATS || []).map(c => c[0]));
(S.facts || []).forEach((f, i) => {
  const w = 'tény ' + (f.id || '#' + i);
  if (!f.id) err(w, 'hiányzó id'); else if (factIds.has(f.id)) err(w, 'ismétlődő id'); else factIds.add(f.id);
  if (!CATS.has(f.cat)) err(w, 'ismeretlen kategória: ' + f.cat);
  if (!f.q || !f.why) err(w, 'hiányzó q vagy why');
  if (f.cat === 'sport' && !(S.SPORTS || []).some(x => x[0] === f.sport)) err(w, 'ismeretlen sportág: ' + f.sport);
  if (f.theme && f.theme !== 'edzes') err(w, 'ismeretlen téma: ' + f.theme);
  markup(w, f.q); markup(w, f.why);
  (f.links || []).forEach(l => { if (!S.factLink(l)) err(w, 'hibás hivatkozás: ' + l); });
  if (f.links && f.links.some(l => l.indexOf('modell:') === 0 && l.indexOf('#') > 0)) {
    f.links.forEach(l => { const m = /^modell:([^#]+)#(.+)$/.exec(l); if (m && !S.models[m[1]].parts.some(p => p.id === m[2])) err(w, 'nincs ilyen alkatrész: ' + l); });
  }
});

/* 🌍 Fordítások: lang/<nyelv>.js (felület) és data/<nyelv>/… (tartalom, S.addTr) */
let trCount = { dict: 0, subjects: 0, lessons: 0, quiz: 0, models: 0, parts: 0, facts: 0 };
fs.readdirSync(path.join(root, 'lang')).filter(f => f.endsWith('.js')).forEach(f => {
  const before = Object.keys(S.dicts || {}).length;
  try { vm.runInContext(fs.readFileSync(path.join(root, 'lang', f), 'utf8'), ctx, { filename: 'lang/' + f }); }
  catch (e) { err('lang/' + f, 'betöltési hiba: ' + e.message); return; }
  const code = f.replace(/\.js$/, ''), d = (S.dicts || {})[code] || {};
  trCount.dict += Object.keys(d).length;
  Object.keys(d).forEach(k => {
    const vals = typeof d[k] === 'object' && d[k] ? [d[k].one, d[k].other] : [d[k]];
    const need = (k.match(/\{\w+\}/g) || []);
    vals.forEach(v => {
      if (typeof v !== 'string' && typeof v !== 'function') return err('lang/' + f, 'nem szöveg: ' + k.slice(0, 60));
      if (typeof v === 'string') need.forEach(ph => { if (v.indexOf(ph) < 0 && !(ph === '{n}' && d[k] && typeof d[k] === 'object')) warn('lang/' + f, 'hiányzó helyőrző ' + ph + ': ' + k.slice(0, 60)); });
    });
  });
  if (before === Object.keys(S.dicts || {}).length && !Object.keys(d).length) warn('lang/' + f, 'üres szótár');
});
Object.keys(S.tr || {}).forEach(kind => {
  const [lang, type] = kind.split(':');
  Object.keys(S.tr[kind]).forEach(id => {
    const t = S.tr[kind][id], w = 'fordítás ' + lang + ' ' + type + ' ' + id;
    if (type === 'subject') {
      const s = subj[id]; if (!s) return err(w, 'ismeretlen tantárgy');
      trCount.subjects++;
      Object.keys(t.lessons || {}).forEach(lid => {
        const l = s.lessons.find(x => x.id === lid), tl = t.lessons[lid];
        if (!l) return err(w + '/' + lid, 'ismeretlen lecke');
        trCount.lessons++;
        if ((tl.sections || []).length !== (l.sections || []).length) err(w + '/' + lid, 'a szakaszok száma eltér (' + (tl.sections || []).length + ' ≠ ' + (l.sections || []).length + ')');
        (tl.sections || []).forEach((x, i) => { ['text', 'tip', 'warn'].forEach(k => { markup(w + '/' + lid, x[k]); if (!!x[k] !== !!(l.sections[i] || {})[k]) warn(w + '/' + lid + ' szakasz ' + i, 'a(z) ' + k + ' mező csak az egyik nyelven van meg'); }); });
        if ((tl.quiz || []).length !== (l.quiz || []).length) err(w + '/' + lid, 'a kvízkérdések száma eltér');
        (tl.quiz || []).forEach((q, i) => { trCount.quiz++; const o = (l.quiz || [])[i]; if (o && (q.options || []).length !== o.options.length) err(w + '/' + lid + ' kvíz ' + (i + 1), 'a válaszlehetőségek száma eltér'); if (!q.q || !q.explain) warn(w + '/' + lid + ' kvíz ' + (i + 1), 'hiányzó q/explain'); });
      });
    } else if (type === 'model') {
      const m = S.models[id]; if (!m) return err(w, 'ismeretlen modell');
      trCount.models++;
      Object.keys(t.parts || {}).forEach(pid => { if (!m.parts.some(p => p.id === pid)) err(w, 'ismeretlen alkatrész: ' + pid); else trCount.parts++; });
      if (t.steps && t.steps.length !== (m.steps || []).length) err(w, 'a gyártási lépések száma eltér');
      if (t.history && t.history.length !== (m.history || []).length) err(w, 'az idővonal hossza eltér');
      if (t.quiz && t.quiz.length !== (m.quiz || []).length) err(w, 'a kvízkérdések száma eltér');
      (t.quiz || []).forEach((q, i) => { if (m.quiz[i] && q.options.length !== m.quiz[i].options.length) err(w + ' kvíz ' + (i + 1), 'a válaszlehetőségek száma eltér'); });
    } else if (type === 'titles') {
      /* csak címek (data/en/cimek.js): ismeretlen azonosító = átnevezett / törölt elem */
      Object.keys(t.subjects || {}).forEach(sid => { const s = subj[sid]; if (!s) return err(w, 'ismeretlen tantárgy: ' + sid); Object.keys(t.subjects[sid][2] || {}).forEach(lid => { if (!s.lessons.some(l => l.id === lid)) err(w, 'ismeretlen lecke: ' + sid + '/' + lid); }); });
      Object.keys(t.models || {}).forEach(mid => { const m = S.models[mid]; if (!m) return err(w, 'ismeretlen modell: ' + mid); Object.keys(t.models[mid][2] || {}).forEach(pid => { if (!m.parts.some(p => p.id === pid)) err(w, 'ismeretlen alkatrész: ' + mid + '#' + pid); }); });
      [['courses', S.courses], ['paths', S.paths], ['fuzetek', S.fuzetek]].forEach(([k, list]) => Object.keys(t[k] || {}).forEach(id => { if (!(list || []).some(x => x.id === id)) err(w, 'ismeretlen ' + k + ': ' + id); }));
    } else if (type === 'facts') {
      const ids = new Set((S.facts || []).map(f => f.id));
      Object.keys(t).forEach(fid => { if (!ids.has(fid)) err(w, 'ismeretlen tény: ' + fid); else { trCount.facts++; markup(w, t[fid].q); markup(w, t[fid].why); } });
    }
  });
});

/* 🔎 statikus leckeoldalak (tools/seo.js): minden leckének legyen l/<tantárgy>/<lecke>.html-je – ha nincs, a seo.js nem futott az új lecke után */
{ const noPage = []; S.subjects.forEach(s => s.lessons.forEach(l => { if (!fs.existsSync(path.join(root, 'l', s.id, l.id + '.html'))) noPage.push(s.id + '/' + l.id); })); if (noPage.length) warns.push('statikus oldal nélküli lecke (' + noPage.length + ', futtasd: node tools/seo.js): ' + noPage.slice(0, 5).join(', ')); }

console.log('Tantárgyak: ' + S.subjects.length + ', leckék: ' + lessonCount + ', leckekvíz-kérdések: ' + quizCount + ', kérdésbank: ' + bankCount + ', családi kvíz: ' + csalCount + ', igaz/hamis állítás: ' + (S.igazHamis || []).length);
console.log('Modellek: ' + Object.keys(S.models).length + ', egyetemi kurzusok: ' + (S.courses || []).length + ', szakszavak: ' + termCount + ', hibakeresők: ' + Object.keys(S.troubles || {}).length + ', tények: ' + (S.facts || []).length + ', nyelvek: ' + (S.langCourses || []).length);
console.log('Fordítások: felületi kulcsok ' + trCount.dict + ', tantárgyak ' + trCount.subjects + ', leckék ' + trCount.lessons + ', leckekvíz ' + trCount.quiz + ', modellek ' + trCount.models + ' (' + trCount.parts + ' alkatrész), tények ' + trCount.facts);
/* 🖼️ képes szókártyák: formai ellenőrzés + a generált index (data/szokartya/index.js) frissessége (tools/szokartya.js) */
try {
  const szk = require('./szokartya.js').load();
  szk.errs.forEach(e => errors.push('data/szokartya/' + e));
  const ip = path.join(__dirname, '..', 'data/szokartya/index.js');
  const ix = fs.existsSync(ip) ? fs.readFileSync(ip, 'utf8') : '';
  szk.topics.forEach(t => { if (ix.indexOf('"v":"' + t.hash + '"') < 0) errors.push('data/szokartya/index.js: elavult (' + t.id + ') – futtasd: node tools/szokartya.js'); });
  const na = szk.warns.filter(w => /hangfájl/.test(w)).length;
  if (na) warns.push('képes szókártyák: ' + na + ' hangfájl hiányzik (python3 tools/szokartya-hang.py <modellmappa>)');
} catch (e) { errors.push('szokartya.js: ' + e.message.slice(0, 200)); }
/* 📏 válaszhossz: a helyes válasz soha ne legyen szigorúan a leghosszabb (tools/valaszhossz.js; tudatos kivétel: hl: 1) */
try {
  var vh = require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'valaszhossz.js'), '--json', path.join(require('os').tmpdir(), 'mitudi-vh.json')], { encoding: 'utf8', maxBuffer: 64 << 20 });
  var vj = JSON.parse(fs.readFileSync(path.join(require('os').tmpdir(), 'mitudi-vh.json'), 'utf8'));
  vj.strict.forEach(function (x) { errors.push((x.f || '?') + ': a helyes válasz a leghosszabb – „' + String(x.q).slice(0, 80) + '”'); });
  vj.tie.filter(function (x) { return /csaladi\//.test(x.f || ''); }).forEach(function (x) { warns.push('családi kvíz ' + x.f + ': a helyes válasz holtversenyben a leghosszabb – „' + String(x.q).slice(0, 70) + '”'); });
} catch (e) { errors.push('valaszhossz.js: ' + e.message.slice(0, 200)); }
if (warns.length) console.log('\nFigyelmeztetések (' + warns.length + '):\n  ' + warns.slice(0, 40).join('\n  ') + (warns.length > 40 ? '\n  …' : ''));
if (errors.length) { console.log('\nHIBÁK (' + errors.length + '):\n  ' + errors.join('\n  ')); process.exit(1); }
console.log('\n✔ Nincs hiba.');
