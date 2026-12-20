#!/usr/bin/env node
/* Keresőoptimalizálás: statikus, indexelhető HTML-oldalak a hash-alapú (#/…) alkalmazás tartalmából.
 * Az alkalmazás útvonalait (#/lecke/…) a keresők rosszul indexelik, ezért minden fontos tartalomnak
 * van egy saját, szöveges oldala is, egy „▶ Megnyitás az interaktív MiTudiban” gombbal (NINCS automatikus átirányítás,
 * hogy a kereső lássa a tartalmat).
 *   /l/<tantárgy>/            tantárgy-áttekintő (index.html)
 *   /l/<tantárgy>/<lecke>.html  lecke teljes szövege (kvízkérdések nélkül)
 *   /m/<modell>.html          „Mi miből áll?” modell alkatrészekkel
 *   /e/<kurzus>.html          egyetemi kurzus témakörökkel és szakszavakkal
 *   /o/<oldal>.html           eszközoldalak (labor, szimulátorok, játékok…) + /o/tartalom.html (minden oldal listája)
 *   /en/index.html, /en/l/<tantárgy>/…, /en/m/<modell>.html   🌍 angol oldalak – CSAK a ténylegesen lefordított tartalomhoz
 *                             (data/en/…, lásd js/i18n.js); a magyar és az angol oldal hreflang-párt alkot (hu / en / x-default = hu)
 *   sitemap.xml, robots.txt   a repó gyökerébe (a sitemapben xhtml:link alternate párokkal)
 * Az l/, m/, e/, o/, en/ mappák TELJES tartalmát minden futáskor újraírja (kézzel ne szerkeszd őket).
 * Tartalomváltozás után futtasd:  node tools/seo.js   (és  node tools/rss.js) */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');

/* ---------- adatok betöltése (mint a tools/check.js) ---------- */
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...indexHtml.matchAll(/<script (?:src|data-lazy="[^"]*" data-src)="([^"]+)"><\/script>/g)].map(m => m[1]);
const ctx = { console, setTimeout, clearTimeout };
ctx.window = ctx;
vm.createContext(ctx);
for (const src of scripts) {
  if (src === 'js/app.js') continue;
  const file = path.join(root, src);
  if (!fs.existsSync(file)) { console.warn('Hiányzó fájl, kihagyva: ' + src); continue; }
  try { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: src }); }
  catch (e) { console.warn('Betöltési hiba (kihagyva): ' + src + ': ' + e.message); }
}
const S = ctx.STUDIE;
if (S.dropStubs) S.dropStubs(); /* ⚡ a gyorsindító index (data/kezdolap.js) elavult helyőrzői ne legyenek oldalak */

/* 🌍 angol környezet: ugyanaz a betöltés angol nyelvvel + a szótár (lang/en.js); a data/en/… fordítások így rákerülnek a tartalomra */
function loadEn() {
  const mem = { 'tudasmuhely.lang': JSON.stringify('en') };
  const c = { console: { log() {}, warn() {}, error() {} }, setTimeout, clearTimeout, localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } } };
  c.window = c;
  vm.createContext(c);
  for (const src of scripts) {
    if (src === 'js/app.js') continue;
    const file = path.join(root, src);
    if (!fs.existsSync(file)) continue;
    try { vm.runInContext(fs.readFileSync(file, 'utf8'), c, { filename: src }); } catch (e) { /* a magyar betöltés már jelezte */ }
    if (src === 'js/i18n.js') vm.runInContext(fs.readFileSync(path.join(root, 'lang/en.js'), 'utf8'), c, { filename: 'lang/en.js' });
  }
  if (c.STUDIE.dropStubs) c.STUDIE.dropStubs();
  return c.STUDIE;
}
const SE = loadEn();
const EN_OK = SE && SE.lang === 'en';
const cname = fs.existsSync(path.join(root, 'CNAME')) ? fs.readFileSync(path.join(root, 'CNAME'), 'utf8').trim() : '';
const BASE = (cname ? 'https://' + cname : 'https://mitudi.hu') + '/';
const BRAND = 'MiTudi';
/* egységes megosztási előnézetkép (1200×630 JPEG) minden statikus oldalon – ha nincs meg, a generálás leáll */
const OG_IMAGE = 'icons/og-image.jpg';
if (!fs.existsSync(path.join(root, OG_IMAGE))) { console.error('Hiányzik az előnézetkép: ' + OG_IMAGE); process.exit(1); }

/* ---------- segédek ---------- */
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = s => String(s || '').replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1').replace(/\*\*/g, '').replace(/`/g, '').replace(/[_^]\{([^}]*)\}/g, '$1').replace(/\s+/g, ' ').trim();
function clip(s, n) { s = plain(s); if (s.length <= n) return s; const c = s.slice(0, n - 1); return c.slice(0, Math.max(c.lastIndexOf(' '), n - 20)).replace(/[,;:–-]\s*$/, '') + '…'; }
const subjById = Object.fromEntries(S.subjects.map(s => [s.id, s]));
const stageName = id => ((S.STAGES.filter(x => x[0] === id)[0] || [])[1] || '').replace(/^\S+\s/, '');
const LEVEL = { 1: 'Alapszint', 2: 'Középszint', 3: 'Haladó' };

/* a tananyag belső linkjei (#/…) → statikus oldal, ha van; különben az alkalmazás */
function rewriteLinks(html, up) {
  return html.replace(/href="#\/([^"]*)"/g, (m, r) => {
    const seg = r.split('?')[0].split('/').map(decodeURIComponent);
    if (seg[0] === 'felfedezo' && seg[1] && S.models[seg[1]]) return 'href="' + up + 'm/' + seg[1] + '.html"';
    if (seg[0] === 'lecke' && subjById[seg[1]] && subjById[seg[1]].lessons.some(l => l.id === seg[2])) return 'href="' + up + 'l/' + seg[1] + '/' + seg[2] + '.html"';
    if (seg[0] === 'tantargy' && subjById[seg[1]]) return 'href="' + up + 'l/' + seg[1] + '/"';
    if (seg[0] === 'egyetem' && seg[1] && S.courseById && S.courseById(seg[1])) return 'href="' + up + 'e/' + seg[1] + '.html"';
    return 'href="' + up + 'index.html#/' + r + '"';
  });
}
const md = (t, up) => rewriteLinks(S.md(t), up);
// Képletjelölés (mint js/university.js mathHtml): x_1, x_{max}, x^2, x^{n+1}.
const mathHtml = t => esc(t).replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>')
  .replace(/_([A-Za-z0-9α-ωΑ-Ω]+)/g, '<sub>$1</sub>').replace(/\^([A-Za-z0-9+\-α-ω]+)/g, '<sup>$1</sup>');
/* „<b>Címke</b> szöveg” – egybekezdéses szövegnél egy <p>-ben, több blokknál (lista is) <div>-ben, hogy érvényes maradjon a HTML */
function labeled(label, text, up) {
  if (!text) return '';
  const h = md(text, up);
  return /^<p>/.test(h) && h.indexOf('<p>', 1) < 0 && !/<(ul|ol)>/.test(h) ? '<p><b>' + esc(label) + '</b> ' + h.slice(3) : '<div><b>' + esc(label) + '</b>' + h + '</div>';
}

const MARK = '<svg class="sx-mark" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#1f4fd1"/><path d="M136 384 V196 L256 326 L376 196 V384" fill="none" stroke="#fff" stroke-width="64" stroke-linecap="round" stroke-linejoin="round"/><circle cx="256" cy="150" r="44" fill="#f2a516"/></svg>';

/* egy oldal váza (o.lang: 'hu' | 'en'; o.alt: a másik nyelvű pár URL-je, hreflang-hoz) */
const pages = [];
const APP = 'https://mitudi.hu/';
const TXT = {
  hu: { open: '▶ Megnyitás', openFull: '▶ Megnyitás az interaktív ' + BRAND + 'ban', crumbs: 'Morzsamenü', locale: 'hu_HU', imgAlt: BRAND + ' – ingyenes, interaktív tananyag, offline is működik',
    foot: '<b>' + BRAND + '</b> – ingyenes, interaktív tananyag, offline is működik. Ez az oldal a tananyag szöveges változata; a kvízek, ábrák és szimulációk az interaktív változatban vannak.',
    ai: '🤖 Mesterséges intelligencia segítségével készült – az MI és az ember is tévedhet, fontos ügyekben ellenőrizd más forrásból is. Hibát találtál?', mail: 'Írd meg nekünk!', subj: 'Hibajelzés: ',
    all: 'Minden oldal', openApp: BRAND + ' megnyitása', lic: 'Tananyag: CC BY 4.0, kód: MIT' },
  en: { open: '▶ Open', openFull: '▶ Open in interactive ' + BRAND, crumbs: 'Breadcrumb', locale: 'en_GB', imgAlt: BRAND + ' – free, interactive learning that also works offline',
    foot: '<b>' + BRAND + '</b> – free, interactive learning that also works offline. This page is the text version of the material; the quizzes, figures and simulations are in the interactive version.',
    ai: '🤖 Made with the help of artificial intelligence (the English translation too) – both AI and people can make mistakes, so check important things in other sources as well. Found a mistake?', mail: 'Tell us!', subj: 'Error report: ',
    all: 'All English pages', openApp: 'Open ' + BRAND, lic: 'Content: CC BY 4.0, code: MIT' }
};
function page(o) {
  /* o: { file (gyökérhez képest), url (kanonikus, gyökérhez képest), title, desc, crumbs: [[szöveg, href]], body, app (hash útvonal), type, ld, lang, alt } */
  const lang = o.lang || 'hu', T = TXT[lang];
  const depth = o.file.split('/').length - 1, up = depth ? '../'.repeat(depth) : './';
  const canon = BASE + o.url, img = BASE + OG_IMAGE, fullTitle = o.title + ' | ' + BRAND;
  const ld = Object.assign({ '@context': 'https://schema.org' }, o.ld || { '@type': 'WebPage' }, { url: canon, name: o.title, description: o.desc, inLanguage: lang,
    isPartOf: { '@type': 'WebSite', name: BRAND, url: BASE }, publisher: { '@type': 'EducationalOrganization', name: BRAND, url: BASE } });
  const crumbs = [[BRAND, lang === 'en' ? up + 'en/index.html' : up + 'o/tartalom.html']].concat(o.crumbs || []);
  /* az angol oldal gombja az élő, angol nyelvű alkalmazásra visz (#/en/… beállítja a nyelvet) */
  const appHref = lang === 'en' ? APP + '#/en/' + o.app : up + 'index.html#/' + o.app;
  const huUrl = lang === 'hu' ? o.url : o.alt, enUrl = lang === 'en' ? o.url : o.alt;
  const alts = huUrl != null && enUrl != null ? '<link rel="alternate" hreflang="hu" href="' + esc(BASE + huUrl) + '">\n<link rel="alternate" hreflang="en" href="' + esc(BASE + enUrl) + '">\n<link rel="alternate" hreflang="x-default" href="' + esc(BASE + huUrl) + '">\n' : '';
  const html = '<!doctype html>\n<html lang="' + lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + esc(fullTitle) + '</title>\n<meta name="description" content="' + esc(o.desc) + '">\n<link rel="canonical" href="' + esc(canon) + '">\n' + alts +
    '<meta property="og:type" content="' + (o.type || 'website') + '">\n<meta property="og:site_name" content="' + BRAND + '">\n<meta property="og:locale" content="' + T.locale + '">\n' +
    '<meta property="og:title" content="' + esc(o.title) + '">\n<meta property="og:description" content="' + esc(o.desc) + '">\n<meta property="og:url" content="' + esc(canon) + '">\n' +
    '<meta property="og:image" content="' + img + '">\n<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="' + esc(T.imgAlt) + '">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="' + esc(o.title) + '">\n<meta name="twitter:description" content="' + esc(o.desc) + '">\n<meta name="twitter:image" content="' + img + '">\n<meta name="twitter:image:alt" content="' + esc(T.imgAlt) + '">\n' +
    '<meta name="theme-color" content="#1f4fd1">\n<link rel="icon" href="' + up + 'icons/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="' + up + 'icons/apple-touch-icon.png">\n' +
    '<link rel="stylesheet" href="' + up + 'css/seo.css">\n<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>\n</head>\n<body>\n' +
    '<header class="sx-top"><a class="sx-brand" href="' + (lang === 'en' ? up + 'en/index.html' : up + 'index.html') + '">' + MARK + '<span>Mi<b>Tudi</b></span></a>' +
    (o.alt != null ? '<a class="sx-lang" href="' + up + esc(o.alt.replace(/\/$/, '/index.html')) + '" hreflang="' + (lang === 'en' ? 'hu' : 'en') + '" lang="' + (lang === 'en' ? 'hu' : 'en') + '">' + (lang === 'en' ? '🇭🇺 Magyar' : '🇬🇧 English') + '</a>' : '') +
    '<a class="sx-open sx-open-sm" href="' + esc(appHref) + '">' + T.open + '</a></header>\n' +
    '<main class="sx-main">\n<nav class="sx-crumbs" aria-label="' + T.crumbs + '">' + crumbs.map((c, i) => i === crumbs.length - 1 && !c[1] ? '<span>' + esc(c[0]) + '</span>' : '<a href="' + esc(c[1]) + '">' + esc(c[0]) + '</a>').join(' <span aria-hidden="true">›</span> ') + '</nav>\n' +
    '<h1>' + esc(o.h1 || o.title) + '</h1>\n' + (o.lead ? '<p class="sx-lead">' + esc(plain(o.lead)) + '</p>\n' : '') +
    '<p class="sx-cta"><a class="sx-open" href="' + esc(appHref) + '">' + T.openFull + '</a>' + (o.ctaNote ? '<small>' + esc(o.ctaNote) + '</small>' : '') + '</p>\n' +
    o.body(up) + '\n' +
    '<p class="sx-cta sx-cta-end"><a class="sx-open" href="' + esc(appHref) + '">' + T.openFull + '</a></p>\n</main>\n' +
    '<footer class="sx-foot"><p>' + T.foot + '</p>' +
    '<p>' + T.ai + ' <a href="mailto:mitudi.hibak@gmail.com?subject=' + encodeURIComponent(T.subj + o.title) + '">' + T.mail + '</a></p>' +
    '<p><a href="' + up + (lang === 'en' ? 'en/index.html' : 'o/tartalom.html') + '">' + T.all + '</a> · <a href="' + (lang === 'en' ? esc(APP + '#/en/') : up + 'index.html') + '">' + T.openApp + '</a> · ' + T.lic + '</p></footer>\n</body>\n</html>\n';
  pages.push({ file: o.file, url: o.url, html: html, title: o.title, kind: o.kind, lang: lang, alt: o.alt });
}

/* angol párok: mely magyar oldalnak van angol változata (csak a ténylegesen lefordított tartalom) */
const enSubj = EN_OK ? SE.subjects.filter(s => s._tr) : [];
const enLessons = {}; enSubj.forEach(s => s.lessons.forEach(l => { if (l._tr) enLessons[s.id + '/' + l.id] = 1; }));
const enModels = EN_OK ? Object.values(SE.models).filter(m => m._tr) : [];
const EN_ALT = {};
enSubj.forEach(s => { EN_ALT['l/' + s.id + '/'] = 'en/l/' + s.id + '/'; });
Object.keys(enLessons).forEach(k => { EN_ALT['l/' + k + '.html'] = 'en/l/' + k + '.html'; });
enModels.forEach(m => { EN_ALT['m/' + m.id + '.html'] = 'en/m/' + m.id + '.html'; });

/* ---------- tantárgyak és leckék ---------- */
S.subjects.forEach(s => {
  const lessons = s.lessons;
  page({ kind: 'tantárgy', file: 'l/' + s.id + '/index.html', url: 'l/' + s.id + '/', alt: EN_ALT['l/' + s.id + '/'], title: s.title + ' – leckék', h1: s.icon + ' ' + s.title,
    desc: clip(s.description + ' ' + lessons.length + ' interaktív lecke kvízzel, ingyen.', 158), lead: s.description, app: 'tantargy/' + s.id,
    crumbs: [[stageName(s.stage || 'kozep'), '../../o/tartalom.html#' + (s.stage || 'kozep')], [s.title, null]],
    ld: { '@type': 'Course', provider: { '@type': 'EducationalOrganization', name: BRAND, url: BASE } },
    body: up => (s.intro ? md(s.intro, up) : '') + '<h2>Leckék (' + lessons.length + ')</h2><ol class="sx-list">' + lessons.map(l =>
      '<li><a href="' + l.id + '.html"><b>' + esc(l.title) + '</b></a><span>' + esc(plain(l.summary)) + '</span></li>').join('') + '</ol>' });
  lessons.forEach((l, i) => {
    const prev = lessons[i - 1], next = lessons[i + 1];
    const uni = S.lessonUni && S.lessonUni[s.id + '/' + l.id];
    page({ kind: 'lecke', file: 'l/' + s.id + '/' + l.id + '.html', url: 'l/' + s.id + '/' + l.id + '.html', alt: EN_ALT['l/' + s.id + '/' + l.id + '.html'], title: l.title + ' – ' + s.title, h1: l.title, type: 'article',
      desc: clip(l.summary || (l.sections[0] || {}).text, 158), lead: l.summary, app: 'lecke/' + s.id + '/' + l.id,
      ctaNote: (l.quiz || []).length ? (l.quiz.length + ' kvízkérdés' + ((l.sections || []).some(x => x.widget) || (l.widgets || []).length ? ' és interaktív elemek' : '') + ' várnak') : '',
      crumbs: [[s.title, './'], [l.title, null]],
      ld: { '@type': 'LearningResource', learningResourceType: 'lecke', educationalLevel: stageName(s.stage || 'kozep'), timeRequired: 'PT' + (l.minutes || 10) + 'M', about: s.title, keywords: [].concat(l.tags || []).join(', ') },
      body: up => '<p class="sx-meta">' + esc(s.icon + ' ' + s.title) + ' · ' + esc(LEVEL[l.level] || '') + ' · kb. ' + (l.minutes || 10) + ' perc</p>' +
        (l.sections || []).map(sec => '<section><h2>' + esc(sec.title) + '</h2>' + md(sec.text, up) +
          (sec.tip ? '<div class="sx-tip" role="note"><b>Tipp:</b> ' + md(sec.tip, up).replace(/^<p>|<\/p>$/g, '') + '</div>' : '') +
          (sec.warn ? '<div class="sx-warn" role="note"><b>Figyelem:</b> ' + md(sec.warn, up).replace(/^<p>|<\/p>$/g, '') + '</div>' : '') +
          (sec.widget ? '<p class="sx-widget">🧩 Ehhez a részhez interaktív elem tartozik – az interaktív változatban kipróbálhatod.</p>' : '') + '</section>').join('') +
        (uni ? '<section><h2>Egyetemi és szakmai kitekintés</h2>' + md(clip(uni.text.split(/\n\s*\n/)[0], 700), up) + '<p class="sx-widget">A teljes kitekintés az interaktív változatban, egyetemi szinten olvasható.</p></section>' : '') +
        ((l.models || []).length ? '<h2>Kapcsolódó modellek</h2><ul>' + l.models.filter(m => S.models[m]).map(m => '<li><a href="' + up + 'm/' + m + '.html">' + esc(S.models[m].icon + ' ' + S.models[m].title) + '</a></li>').join('') + '</ul>' : '') +
        '<nav class="sx-pager" aria-label="Lapozás a leckék között">' + (prev ? '<a href="' + prev.id + '.html">← ' + esc(prev.title) + '</a>' : '<span></span>') + (next ? '<a href="' + next.id + '.html">' + esc(next.title) + ' →</a>' : '') + '</nav>' });
  });
});

/* ---------- modellek ---------- */
const models = Object.values(S.models);
models.forEach(m => {
  page({ kind: 'modell', file: 'm/' + m.id + '.html', url: 'm/' + m.id + '.html', alt: EN_ALT['m/' + m.id + '.html'], title: m.title + ' – mi miből áll?', h1: m.icon + ' ' + m.title + ': mi miből áll?',
    desc: clip(m.summary || m.intro, 158), lead: m.summary, app: 'felfedezo/' + m.id, crumbs: [['Mi miből áll?', '../o/felfedezo.html'], [m.title, null]],
    ctaNote: 'szétszedhető, kattintható ábrával' + ((m.quiz || []).length ? ' és ' + m.quiz.length + ' kvízkérdéssel' : ''),
    ld: { '@type': 'LearningResource', learningResourceType: 'interaktív modell', about: m.title, keywords: [].concat(m.keywords || []).join(', ') },
    body: up => (m.intro ? md(m.intro, up) : '') + '<h2>Alkatrészek</h2>' + m.parts.map(p => '<section class="sx-part"><h3>' + esc(p.name) + (p.en ? ' <small lang="en">(' + esc(p.en) + ')</small>' : '') + '</h3>' +
      (p.what ? md(p.what, up) : '') + labeled('Miből van?', p.madeOf, up) + labeled('Hogyan készül?', p.how, up) +
      (p.fact ? '<div class="sx-tip" role="note"><b>Érdekesség:</b> ' + md(p.fact, up).replace(/^<p>|<\/p>$/g, '') + '</div>' : '') + '</section>').join('') +
      ((m.steps || []).length ? '<h2>Hogyan készül? – lépésről lépésre</h2><ol>' + m.steps.map(st => '<li><b>' + esc(st.title) + '.</b> ' + esc(plain(st.text)) + '</li>').join('') + '</ol>' : '') +
      ((m.history || []).length ? '<h2>Történet</h2><ul>' + m.history.map(h => '<li><b>' + esc(h.year) + ':</b> ' + esc(plain(h.text)) + '</li>').join('') + '</ul>' : '') });
});

/* ---------- egyetemi kurzusok ---------- */
(S.courses || []).forEach(c => {
  page({ kind: 'kurzus', file: 'e/' + c.id + '.html', url: 'e/' + c.id + '.html', title: c.title + ' – egyetemi kurzus', h1: c.icon + ' ' + c.title,
    desc: clip(c.description + ' Szakszótár ' + c.terms.length + ' fogalommal, képletek, tanulókártyák.', 158), lead: c.description, app: 'egyetem/' + c.id,
    crumbs: [['Egyetem', '../o/egyetem.html'], [c.title, null]], ctaNote: 'fogalomtérképpel, kattintható képletekkel és tanulókártyákkal',
    ld: { '@type': 'Course', educationalLevel: c.level || 'egyetem', provider: { '@type': 'EducationalOrganization', name: BRAND, url: BASE } },
    body: up => '<p class="sx-meta">' + esc(c.level || '') + '</p>' + (c.intro ? md(c.intro, up) : '') +
      (c.topics || []).map(t => { const ts = c.terms.filter(x => x.topic === t.id); return ts.length ? '<h2>' + esc(t.title) + '</h2><dl class="sx-terms">' + ts.map(x =>
        '<dt id="' + esc(x.id) + '">' + esc(x.term) + (x.en ? ' <small lang="en">(' + esc(x.en) + ')</small>' : '') + '</dt><dd>' + esc(plain(x.short)) +
        (x.text || x.example || x.pitfall ? '<details class="sx-more"><summary>Részletesen' + (x.example ? ', példával' : '') + '</summary>' + (x.text ? md(x.text, up) : '') +
          (x.example ? '<div class="sx-tip" role="note"><b>Példa:</b> ' + md(x.example, up).replace(/^<p>|<\/p>$/g, '') + '</div>' : '') +
          (x.pitfall ? '<div class="sx-warn" role="note"><b>Gyakori hiba:</b> ' + md(x.pitfall, up).replace(/^<p>|<\/p>$/g, '') + '</div>' : '') + '</details>' : '') +
        '</dd>').join('') + '</dl>' : ''; }).join('') +
      ((c.formulas || []).length ? '<h2>Képletek</h2>' + c.formulas.map(f => '<section class="sx-formula" id="k-' + esc(f.id) + '"><h3>' + esc(f.title) + (f.en ? ' <small lang="en">(' + esc(f.en) + ')</small>' : '') + '</h3>' +
        '<p class="sx-eq">' + (f.parts || []).map(p => mathHtml(p.t)).join(' ') + '</p>' +
        ((f.parts || []).some(p => p.d) ? '<ul class="sx-sym">' + f.parts.filter(p => p.d).map(p => '<li><b>' + mathHtml(p.t) + '</b>: ' + esc(plain(p.d)) + (p.unit ? ' <small>[' + esc(p.unit) + ']</small>' : '') + (p.more ? ' – ' + esc(plain(p.more)) : '') + '</li>').join('') + '</ul>' : '') +
        (f.text ? md(f.text, up) : '') +
        (f.example ? '<div class="sx-tip" role="note"><b>Példa:</b> ' + md(f.example, up).replace(/^<p>|<\/p>$/g, '') + '</div>' : '') + '</section>').join('') : '') });
});

/* ---------- eszközoldalak ---------- */
const appSrc = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const wsBlock = (appSrc.match(/function workshopRow\(\) \{[\s\S]*?\.filter\(/) || [''])[0];
const tools = [...wsBlock.matchAll(/\['([\w-]+)', '([^']+)', '((?:[^'\\]|\\.)+)', '((?:[^'\\]|\\.)+)'\]/g)].map(m => [m[1], m[2], m[3], m[4]]);
const CORE = [
  ['felfedezo', '🔍', 'Mi miből áll? – felfedező', 'Szedd szét, kattints rá, nézz bele: ' + models.length + ' interaktív modell, minden alkatrésznél: mi az, miből van és hogyan gyártják.'],
  ['egyetem', '🎓', 'Egyetemistáknak', (S.courses || []).length + ' egyetemi kurzus: szakszótár angol megfelelővel, kattintható képletek, fogalomtérkép és tanulókártyák.'],
  ['teszt', '📝', 'Tesztközpont', 'Témákra bontott kérdésbank négy válaszlehetőséggel, magyarázattal, nyomtatható feladatlappal.'],
  ['tanulas', '📚', 'Tanulássegéd', 'Kutatással igazolt tanulási módszerek kipróbálható eszközökként: ismétlés, Pomodoro, Feynman-technika.'],
  ['felkeszito', '📅', 'Vizsga- és dolgozatfelkészítő', 'Add meg, miből és mikor írsz: napokra bontott tervet, próbavizsgát és összefoglalót kapsz.'],
  ['tudtad', '💡', 'Tudtad? – érdekes tények', 'Meglepő, ellenőrzött tények a tudomány, a történelem, a sport és az élővilág köréből, magyarázattal.'],
  ['sport', '⚽', 'Sport és tudomány', 'A sport fizikája, edzéstudomány, rekordok és igaz történetek a kedvenc sportolóidról.'],
  ['nyelvek', '🗣️', 'Nyelvtanulás', 'Játékos, rövid gyakorlókörök: szavak, mondatok, kiejtés, napi cél és sorozat.'],
  ['utvonalak', '🧭', 'Tanulási útvonalak', 'Lépésről lépésre végigvezető tanulási tervek, tantárgyakon átívelve.'],
  ['ujdonsagok', '🆕', 'Újdonságok', 'Mi került fel legutóbb: új tantárgyak, leckék, kvízek, játékok és eszközök.'],
  ['tanaroknak', '👩‍🏫', 'Tanároknak', 'Dolgozat-összeállító, osztálydolgozat-link, tanmenet és ötletek az órára.'],
  ['edzoknek', '🏋️', 'Edzőknek', 'Terhelés-kalkulátor, edzéstervezés és sérülésmegelőzés.'],
  ['setup', '🏁', 'Versenyautó setup-szimulátor', 'Légy versenymérnök: állítsd be az autót, és nézd meg, hogyan változik a köridő.'],
  ['ismetles', '🔁', 'Okos ismétlés', 'Elosztott ismétlés az egész programban: mindig azt kérdezi, amit épp felejtenél.'],
  ['adatvedelem', '🔒', 'Adatvédelem', 'Milyen adat keletkezik, hol marad, ki látja és hogyan törölheted – közérthetően, szülőknek és tanároknak.'],
  ['kapcsolat', '✉️', 'Kapcsolat', 'E-mail, hibajelzés, tanároknak és iskoláknak.'],
  ['feltetelek', '📜', 'Felhasználási feltételek', 'Ingyenes, oktatási célú; licenc és illem az online részeken.'],
  ['nevjegy', 'ℹ️', 'Letöltés és használat', 'Mi a MiTudi, hogyan töltheted le, és hogyan használhatod internet nélkül, telefonon is.']
];
const seenTool = new Set();
const toolList = CORE.concat(tools).filter(t => !seenTool.has(t[0]) && seenTool.add(t[0]));
toolList.forEach(t => {
  const [id, ico, title, desc] = t.map(x => String(x).replace(/\\'/g, "'"));
  const extra = {
    felfedezo: up => '<ul class="sx-grid">' + models.map(m => '<li><a href="' + up + 'm/' + m.id + '.html">' + esc(m.icon + ' ' + m.title) + '</a><span>' + esc(clip(m.summary, 110)) + '</span></li>').join('') + '</ul>',
    egyetem: up => '<ul class="sx-grid">' + (S.courses || []).map(c => '<li><a href="' + up + 'e/' + c.id + '.html">' + esc(c.icon + ' ' + c.title) + '</a><span>' + esc(clip(c.description, 110)) + '</span></li>').join('') + '</ul>',
    utvonalak: () => '<ul>' + (S.paths || []).map(p => '<li><b>' + esc(p.title) + '</b>' + (p.desc || p.description ? ' – ' + esc(plain(p.desc || p.description)) : '') + '</li>').join('') + '</ul>'
  }[id];
  page({ kind: 'oldal', file: 'o/' + id + '.html', url: 'o/' + id + '.html', title: title, h1: ico + ' ' + title, desc: clip(desc + ' Ingyenes, interaktív, offline is működik – ' + BRAND + '.', 158), lead: desc,
    app: id, crumbs: [[title, null]], ld: { '@type': 'WebPage' },
    body: up => (extra ? extra(up) : '') + '<p>Ez az oldal a ' + BRAND + ' egyik interaktív eszközének rövid leírása. Az eszköz a böngésződben fut: nem kell hozzá regisztráció, és letöltés után internet nélkül is működik.</p>' });
});

/* ---------- tartalomjegyzék (minden generált oldal egy helyen – a bejáráshoz) ---------- */
page({ kind: 'oldal', file: 'o/tartalom.html', url: 'o/tartalom.html', title: 'Tartalomjegyzék – minden lecke, modell és kurzus', h1: '📚 Tartalomjegyzék',
  desc: clip('A ' + BRAND + ' teljes tartalma: ' + S.subjects.length + ' tantárgy, ' + S.subjects.reduce((a, s) => a + s.lessons.length, 0) + ' lecke, ' + models.length + ' modell, ' + (S.courses || []).length + ' egyetemi kurzus és interaktív eszközök.', 158),
  lead: 'Ingyenes, interaktív tananyag iskolásoknak, szakmát tanulóknak, egyetemistáknak és felnőtteknek.', app: 'tartalom', crumbs: [['Tartalomjegyzék', null]],
  body: up => S.STAGES.map(st => { const list = S.subjects.filter(s => (s.stage || 'kozep') === st[0]); return list.length ? '<h2 id="' + st[0] + '">' + esc(st[1]) + '</h2>' + list.map(s =>
    '<h3><a href="' + up + 'l/' + s.id + '/">' + esc(s.icon + ' ' + s.title) + '</a></h3><ul class="sx-cols">' + s.lessons.map(l => '<li><a href="' + up + 'l/' + s.id + '/' + l.id + '.html">' + esc(l.title) + '</a></li>').join('') + '</ul>').join('') : ''; }).join('') +
    '<h2>Mi miből áll? – modellek</h2><ul class="sx-cols">' + models.map(m => '<li><a href="' + up + 'm/' + m.id + '.html">' + esc(m.icon + ' ' + m.title) + '</a></li>').join('') + '</ul>' +
    '<h2>Egyetemi kurzusok</h2><ul class="sx-cols">' + (S.courses || []).map(c => '<li><a href="' + up + 'e/' + c.id + '.html">' + esc(c.icon + ' ' + c.title) + '</a></li>').join('') + '</ul>' +
    '<h2>Interaktív eszközök</h2><ul class="sx-cols">' + toolList.map(t => '<li><a href="' + up + 'o/' + t[0] + '.html">' + esc(t[1] + ' ' + String(t[2]).replace(/\\'/g, "'")) + '</a></li>').join('') + '</ul>' });

/* ---------- 🌍 angol oldalak (csak a lefordított tartalomhoz) ---------- */
function rewriteLinksEn(html, up) {
  return html.replace(/href="(?:\.\.\/)*(?:index\.html)?#\/([^"]*)"/g, (m, r) => {
    const seg = r.split('?')[0].split('/').map(decodeURIComponent);
    if (seg[0] === 'felfedezo' && seg[1] && EN_ALT['m/' + seg[1] + '.html']) return 'href="' + up + 'en/m/' + seg[1] + '.html"';
    if (seg[0] === 'lecke' && enLessons[seg[1] + '/' + seg[2]]) return 'href="' + up + 'en/l/' + seg[1] + '/' + seg[2] + '.html"';
    if (seg[0] === 'tantargy' && EN_ALT['l/' + seg[1] + '/']) return 'href="' + up + 'en/l/' + seg[1] + '/"';
    return 'href="' + APP + '#/en/' + r + '"';
  });
}
const mdEn = (t, up) => rewriteLinksEn(SE.md(t), up);
const tE = x => (EN_OK ? SE.t(x) : x);
const stageEn = id => tE((SE.STAGES.filter(x => x[0] === id)[0] || [])[1] || '').replace(/^\S+\s/, '');
const LEVEL_EN = { 1: 'Basic', 2: 'Intermediate', 3: 'Advanced' };
const huTag = (obj, html) => obj && obj._tr ? html : '<div lang="hu">' + html + '<p class="sx-widget">🇭🇺 Not yet translated – shown in Hungarian.</p></div>';
function labeledEn(label, text, up) {
  if (!text) return '';
  const h = mdEn(text, up);
  return /^<p>/.test(h) && h.indexOf('<p>', 1) < 0 && !/<(ul|ol)>/.test(h) ? '<p><b>' + esc(label) + '</b> ' + h.slice(3) : '<div><b>' + esc(label) + '</b>' + h + '</div>';
}
enSubj.forEach(s => {
  const tl = s.lessons.filter(l => l._tr), rest = s.lessons.length - tl.length;
  page({ lang: 'en', kind: 'en-tantárgy', file: 'en/l/' + s.id + '/index.html', url: 'en/l/' + s.id + '/', alt: 'l/' + s.id + '/', title: s.title + ' – lessons', h1: s.icon + ' ' + s.title,
    desc: clip(s.description + ' ' + tl.length + ' interactive lessons with quizzes, free.', 158), lead: s.description, app: 'tantargy/' + s.id,
    crumbs: [[stageEn(s.stage || 'kozep'), '../../index.html'], [s.title, null]],
    ld: { '@type': 'Course', provider: { '@type': 'EducationalOrganization', name: BRAND, url: BASE } },
    body: up => (s.intro ? mdEn(s.intro, up) : '') + '<h2>Lessons in English (' + tl.length + ')</h2><ol class="sx-list">' + tl.map(l =>
      '<li><a href="' + l.id + '.html"><b>' + esc(l.title) + '</b></a><span>' + esc(plain(l.summary)) + '</span></li>').join('') + '</ol>' +
      (rest ? '<p class="sx-widget">🇭🇺 ' + rest + ' more lessons of this subject are not yet translated – they are available <a href="' + up + 'l/' + s.id + '/" hreflang="hu">in Hungarian</a> and in the interactive app.</p>' : '') });
  tl.forEach((l, i) => {
    const prev = tl[i - 1], next = tl[i + 1];
    page({ lang: 'en', kind: 'en-lecke', file: 'en/l/' + s.id + '/' + l.id + '.html', url: 'en/l/' + s.id + '/' + l.id + '.html', alt: 'l/' + s.id + '/' + l.id + '.html', title: l.title + ' – ' + s.title, h1: l.title, type: 'article',
      desc: clip(l.summary || (l.sections[0] || {}).text, 158), lead: l.summary, app: 'lecke/' + s.id + '/' + l.id,
      ctaNote: (l.quiz || []).length ? (l.quiz.length + ' quiz questions' + ((l.sections || []).some(x => x.widget) || (l.widgets || []).length ? ' and interactive elements' : '') + ' are waiting') : '',
      crumbs: [[s.title, './'], [l.title, null]],
      ld: { '@type': 'LearningResource', learningResourceType: 'lesson', educationalLevel: stageEn(s.stage || 'kozep'), timeRequired: 'PT' + (l.minutes || 10) + 'M', about: s.title, keywords: [].concat(l.tags || []).join(', ') },
      body: up => '<p class="sx-meta">' + esc(s.icon + ' ' + s.title) + ' · ' + esc(LEVEL_EN[l.level] || '') + ' · about ' + (l.minutes || 10) + ' min</p>' +
        (l.sections || []).map(sec => '<section><h2>' + esc(sec.title) + '</h2>' + mdEn(sec.text, up) +
          (sec.tip ? '<div class="sx-tip" role="note"><b>Tip:</b> ' + mdEn(sec.tip, up).replace(/^<p>|<\/p>$/g, '') + '</div>' : '') +
          (sec.warn ? '<div class="sx-warn" role="note"><b>Warning:</b> ' + mdEn(sec.warn, up).replace(/^<p>|<\/p>$/g, '') + '</div>' : '') +
          (sec.widget ? '<p class="sx-widget">🧩 This part has an interactive element – try it in the interactive version.</p>' : '') + '</section>').join('') +
        ((l.models || []).length ? '<h2>Related models</h2><ul>' + l.models.filter(m => SE.models[m]).map(m => '<li' + (SE.models[m]._tr ? '' : ' lang="hu"') + '><a href="' + (EN_ALT['m/' + m + '.html'] ? up + 'en/m/' + m + '.html' : esc(APP + '#/en/felfedezo/' + m)) + '">' + esc(SE.models[m].icon + ' ' + SE.models[m].title) + '</a></li>').join('') + '</ul>' : '') +
        '<nav class="sx-pager" aria-label="Lesson navigation">' + (prev ? '<a href="' + prev.id + '.html">← ' + esc(prev.title) + '</a>' : '<span></span>') + (next ? '<a href="' + next.id + '.html">' + esc(next.title) + ' →</a>' : '') + '</nav>' });
  });
});
enModels.forEach(m => {
  page({ lang: 'en', kind: 'en-modell', file: 'en/m/' + m.id + '.html', url: 'en/m/' + m.id + '.html', alt: 'm/' + m.id + '.html', title: m.title + ' – what is it made of?', h1: m.icon + ' ' + m.title + ': what is it made of?',
    desc: clip(m.summary || m.intro, 158), lead: m.summary, app: 'felfedezo/' + m.id, crumbs: [['What is it made of?', '../index.html'], [m.title, null]],
    ctaNote: 'with a clickable diagram you can take apart' + ((m.quiz || []).length ? ' and ' + m.quiz.length + ' quiz questions' : ''),
    ld: { '@type': 'LearningResource', learningResourceType: 'interactive model', about: m.title, keywords: [].concat(m.keywords || []).join(', ') },
    body: up => (m.intro ? mdEn(m.intro, up) : '') + '<h2>Parts</h2>' + m.parts.map(p => '<section class="sx-part">' + huTag(p, '<h3>' + esc(p.name) + '</h3>' +
      (p.what ? mdEn(p.what, up) : '') + labeledEn('What is it made of?', p.madeOf, up) + labeledEn('How is it made?', p.how, up) +
      (p.fact ? '<div class="sx-tip" role="note"><b>Did you know?</b> ' + mdEn(p.fact, up).replace(/^<p>|<\/p>$/g, '') + '</div>' : '')) + '</section>').join('') +
      ((m.steps || []).length ? '<h2>How is it made? – step by step</h2><ol>' + m.steps.map(st => '<li><b>' + esc(st.title) + '.</b> ' + esc(plain(st.text)) + '</li>').join('') + '</ol>' : '') +
      ((m.history || []).length ? '<h2>History</h2><ul>' + m.history.map(h => '<li><b>' + esc(h.year) + ':</b> ' + esc(plain(h.text)) + '</li>').join('') + '</ul>' : '') });
});
if (EN_OK && (enSubj.length || enModels.length)) {
  page({ lang: 'en', kind: 'en-oldal', file: 'en/index.html', url: 'en/', alt: '', title: 'Free interactive learning – lessons, models, simulations', h1: '🌍 MiTudi in English',
    desc: clip('MiTudi: free interactive learning – ' + Object.keys(enLessons).length + ' lessons in English with quizzes, ' + enModels.length + ' explorable models, virtual labs and simulations. No sign-up needed, works offline too.', 158),
    lead: 'Free, interactive learning material: lessons with quizzes, models you can take apart, virtual labs, simulations and games. The interface is fully in English; part of the learning content is translated, the rest is shown in Hungarian.',
    app: '', crumbs: [['English pages', null]],
    body: up => '<h2>Subjects in English</h2>' + enSubj.map(s => '<h3><a href="' + up + 'en/l/' + s.id + '/">' + esc(s.icon + ' ' + s.title) + '</a></h3><ul class="sx-cols">' +
      s.lessons.filter(l => l._tr).map(l => '<li><a href="' + up + 'en/l/' + s.id + '/' + l.id + '.html">' + esc(l.title) + '</a></li>').join('') + '</ul>').join('') +
      (enModels.length ? '<h2>What is it made of? – models</h2><ul class="sx-grid">' + enModels.map(m => '<li><a href="' + up + 'en/m/' + m.id + '.html">' + esc(m.icon + ' ' + m.title) + '</a><span>' + esc(clip(m.summary, 110)) + '</span></li>').join('') + '</ul>' : '') +
      '<h2>Interactive tools (English interface)</h2><ul class="sx-cols">' + [['labor', '🧪 Virtual lab'], ['aramkor', '⚡ Circuit lab'], ['jatekter', '🎱 Physics playground'], ['molekula', '⚛️ Molecule builder'], ['kodolas', '🤖 Playful programming'], ['feladatok', '🧮 Step-by-step problem solver'], ['agytorna', '🧩 Brain games'], ['terkep', '🗺️ Map game'], ['zene', '🎵 Music'], ['rajz', '🎨 Drawing'], ['szamolas', '🧮 Playful maths'], ['kvizest', '🎉 Family quiz night'], ['szimulatorok', '📊 Economic simulators']].map(x =>
        '<li><a href="' + esc(APP + '#/en/' + x[0]) + '">' + esc(x[1]) + '</a></li>').join('') + '</ul>' +
      '<p>🇭🇺 Most content was written in Hungarian; the remaining lessons are available <a href="' + up + 'o/tartalom.html" hreflang="hu">in Hungarian</a>.</p>' });
}

/* ---------- kiírás ---------- */
/* <lastmod> a sitemapben: ha egy oldal törzse (<body>…) nem változott, megmarad az előző sitemap dátuma; ha változott (vagy új), a mai nap.
 * Előző dátum híján (első futás) a fájl utolsó git-commitjának napja. A <head> (meta) változása nem számít tartalomváltozásnak. */
const TODAY = new Date().toISOString().slice(0, 10);
const bodyOf = h => { const i = h.indexOf('<body>'); return i < 0 ? h : h.slice(i); };
const oldMod = {};
try { for (const m of fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>(?:<[^>]*>)*?<lastmod>([\d-]+)<\/lastmod>/g)) oldMod[m[1].replace(/&amp;/g, '&')] = m[2]; } catch (e) { /* nincs még sitemap */ }
let gitMod = null;
const gitDate = f => {
  if (!gitMod) {
    gitMod = {};
    try {
      let d = '';
      require('child_process').execFileSync('git', ['log', '--format=@%cs', '--name-only', '--', 'l', 'm', 'e', 'o', 'en', 'index.html'], { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] })
        .split('\n').forEach(x => { if (x[0] === '@') d = x.slice(1); else if (x && !gitMod[x]) gitMod[x] = d; });
    } catch (e) { /* nincs git */ }
  }
  return gitMod[f];
};
pages.forEach(p => {
  const f = path.join(root, p.file);
  let prev = null; try { prev = fs.readFileSync(f, 'utf8'); } catch (e) { /* új oldal */ }
  p.lastmod = prev != null && bodyOf(prev) === bodyOf(p.html) && (oldMod[BASE + p.url] || gitDate(p.file)) || TODAY;
});
['l', 'm', 'e', 'o', 'en'].forEach(d => fs.rmSync(path.join(root, d), { recursive: true, force: true }));
let bytes = 0;
pages.forEach(p => {
  const f = path.join(root, p.file);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, p.html);
  bytes += Buffer.byteLength(p.html);
});
const urls = [''].concat(pages.map(p => p.url));
const modOf = { '': pages.reduce((a, p) => (p.lastmod > a ? p.lastmod : a), gitDate('index.html') || '') };
pages.forEach(p => { modOf[p.url] = p.lastmod; });
/* hreflang-párok a sitemapben is (a gyökér = magyar alkalmazás ↔ en/ angol kezdőlap) */
const altOf = { '': EN_OK && pages.some(p => p.url === 'en/') ? 'en/' : null };
pages.forEach(p => { if (p.alt != null) altOf[p.url] = p.alt; });
const altXml = u => {
  const a = altOf[u]; if (a == null) return '';
  const hu = pages.some(p => p.url === u && p.lang === 'en') ? a : u, en = hu === u ? a : u;
  return '<xhtml:link rel="alternate" hreflang="hu" href="' + esc(BASE + hu) + '"/><xhtml:link rel="alternate" hreflang="en" href="' + esc(BASE + en) + '"/><xhtml:link rel="alternate" hreflang="x-default" href="' + esc(BASE + hu) + '"/>';
};
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
  urls.map(u => '  <url><loc>' + esc(BASE + u) + '</loc>' + altXml(u) + '<lastmod>' + modOf[u] + '</lastmod>' + (u === '' ? '<priority>1.0</priority>' : '') + '</url>').join('\n') + '\n</urlset>\n';
fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(root, 'robots.txt'), '# MiTudi – minden tartalom szabadon bejárható. A statikus, kereshető oldalakat a tools/seo.js generálja.\nUser-agent: *\nAllow: /\nDisallow: /tools/\nDisallow: /supabase/\n\nSitemap: ' + BASE + 'sitemap.xml\n');

const count = k => pages.filter(p => p.kind === k).length;
console.log('Kész: ' + pages.length + ' oldal (' + count('tantárgy') + ' tantárgy, ' + count('lecke') + ' lecke, ' + count('modell') + ' modell, ' + count('kurzus') + ' kurzus, ' + count('oldal') + ' eszköz-/gyűjtőoldal; 🌍 angol: ' +
  pages.filter(p => p.lang === 'en').length + ' oldal = ' + count('en-tantárgy') + ' tantárgy, ' + count('en-lecke') + ' lecke, ' + count('en-modell') + ' modell, ' + count('en-oldal') + ' kezdőlap), ' +
  (bytes / 1048576).toFixed(1) + ' MB; sitemap.xml (' + urls.length + ' cím), robots.txt');
