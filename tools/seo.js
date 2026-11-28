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
 *   sitemap.xml, robots.txt   a repó gyökerébe
 * Az l/, m/, e/, o/ mappák TELJES tartalmát minden futáskor újraírja (kézzel ne szerkeszd őket).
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
const cname = fs.existsSync(path.join(root, 'CNAME')) ? fs.readFileSync(path.join(root, 'CNAME'), 'utf8').trim() : '';
const BASE = (cname ? 'https://' + cname : 'https://mitudi.hu') + '/';
const BRAND = 'MiTudi';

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
/* „<b>Címke</b> szöveg” – egybekezdéses szövegnél egy <p>-ben, több blokknál (lista is) <div>-ben, hogy érvényes maradjon a HTML */
function labeled(label, text, up) {
  if (!text) return '';
  const h = md(text, up);
  return /^<p>/.test(h) && h.indexOf('<p>', 1) < 0 && !/<(ul|ol)>/.test(h) ? '<p><b>' + esc(label) + '</b> ' + h.slice(3) : '<div><b>' + esc(label) + '</b>' + h + '</div>';
}

const MARK = '<svg class="sx-mark" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#1f4fd1"/><path d="M136 384 V196 L256 326 L376 196 V384" fill="none" stroke="#fff" stroke-width="64" stroke-linecap="round" stroke-linejoin="round"/><circle cx="256" cy="150" r="44" fill="#f2a516"/></svg>';

/* egy oldal váza */
const pages = [];
function page(o) {
  /* o: { file (gyökérhez képest), url (kanonikus, gyökérhez képest), title, desc, crumbs: [[szöveg, href]], body, app (hash útvonal), type, ld } */
  const depth = o.file.split('/').length - 1, up = depth ? '../'.repeat(depth) : './';
  const canon = BASE + o.url, img = BASE + 'icons/og-image.jpg', fullTitle = o.title + ' | ' + BRAND;
  const ld = Object.assign({ '@context': 'https://schema.org' }, o.ld || { '@type': 'WebPage' }, { url: canon, name: o.title, description: o.desc, inLanguage: 'hu',
    isPartOf: { '@type': 'WebSite', name: BRAND, url: BASE }, publisher: { '@type': 'EducationalOrganization', name: BRAND, url: BASE } });
  const crumbs = [[BRAND, up + 'o/tartalom.html']].concat(o.crumbs || []);
  const appHref = up + 'index.html#/' + o.app;
  const html = '<!doctype html>\n<html lang="hu">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + esc(fullTitle) + '</title>\n<meta name="description" content="' + esc(o.desc) + '">\n<link rel="canonical" href="' + esc(canon) + '">\n' +
    '<meta property="og:type" content="' + (o.type || 'website') + '">\n<meta property="og:site_name" content="' + BRAND + '">\n<meta property="og:locale" content="hu_HU">\n' +
    '<meta property="og:title" content="' + esc(o.title) + '">\n<meta property="og:description" content="' + esc(o.desc) + '">\n<meta property="og:url" content="' + esc(canon) + '">\n' +
    '<meta property="og:image" content="' + img + '">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="' + esc(o.title) + '">\n<meta name="twitter:description" content="' + esc(o.desc) + '">\n<meta name="twitter:image" content="' + img + '">\n' +
    '<meta name="theme-color" content="#1f4fd1">\n<link rel="icon" href="' + up + 'icons/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="' + up + 'icons/apple-touch-icon.png">\n' +
    '<link rel="stylesheet" href="' + up + 'css/seo.css">\n<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>\n</head>\n<body>\n' +
    '<header class="sx-top"><a class="sx-brand" href="' + up + 'index.html">' + MARK + '<span>Mi<b>Tudi</b></span></a>' +
    '<a class="sx-open sx-open-sm" href="' + esc(appHref) + '">▶ Megnyitás</a></header>\n' +
    '<main class="sx-main">\n<nav class="sx-crumbs" aria-label="Morzsamenü">' + crumbs.map((c, i) => i === crumbs.length - 1 && !c[1] ? '<span>' + esc(c[0]) + '</span>' : '<a href="' + esc(c[1]) + '">' + esc(c[0]) + '</a>').join(' <span aria-hidden="true">›</span> ') + '</nav>\n' +
    '<h1>' + esc(o.h1 || o.title) + '</h1>\n' + (o.lead ? '<p class="sx-lead">' + esc(plain(o.lead)) + '</p>\n' : '') +
    '<p class="sx-cta"><a class="sx-open" href="' + esc(appHref) + '">▶ Megnyitás az interaktív ' + BRAND + 'ban</a>' + (o.ctaNote ? '<small>' + esc(o.ctaNote) + '</small>' : '') + '</p>\n' +
    o.body(up) + '\n' +
    '<p class="sx-cta sx-cta-end"><a class="sx-open" href="' + esc(appHref) + '">▶ Megnyitás az interaktív ' + BRAND + 'ban</a></p>\n</main>\n' +
    '<footer class="sx-foot"><p><b>' + BRAND + '</b> – ingyenes, interaktív tananyag, offline is működik. Ez az oldal a tananyag szöveges változata; a kvízek, ábrák és szimulációk az interaktív változatban vannak.</p>' +
    '<p>🤖 Mesterséges intelligencia segítségével készült – az MI és az ember is tévedhet, fontos ügyekben ellenőrizd más forrásból is. Hibát találtál? <a href="mailto:mitudi.hibak@gmail.com?subject=' + encodeURIComponent('Hibajelzés: ' + o.title) + '">Írd meg nekünk!</a></p>' +
    '<p><a href="' + up + 'o/tartalom.html">Minden oldal</a> · <a href="' + up + 'index.html">' + BRAND + ' megnyitása</a> · Tananyag: CC BY 4.0, kód: MIT</p></footer>\n</body>\n</html>\n';
  pages.push({ file: o.file, url: o.url, html: html, title: o.title, kind: o.kind });
}

/* ---------- tantárgyak és leckék ---------- */
S.subjects.forEach(s => {
  const lessons = s.lessons;
  page({ kind: 'tantárgy', file: 'l/' + s.id + '/index.html', url: 'l/' + s.id + '/', title: s.title + ' – leckék', h1: s.icon + ' ' + s.title,
    desc: clip(s.description + ' ' + lessons.length + ' interaktív lecke kvízzel, ingyen.', 158), lead: s.description, app: 'tantargy/' + s.id,
    crumbs: [[stageName(s.stage || 'kozep'), '../../o/tartalom.html#' + (s.stage || 'kozep')], [s.title, null]],
    ld: { '@type': 'Course', provider: { '@type': 'EducationalOrganization', name: BRAND, url: BASE } },
    body: up => (s.intro ? md(s.intro, up) : '') + '<h2>Leckék (' + lessons.length + ')</h2><ol class="sx-list">' + lessons.map(l =>
      '<li><a href="' + l.id + '.html"><b>' + esc(l.title) + '</b></a><span>' + esc(plain(l.summary)) + '</span></li>').join('') + '</ol>' });
  lessons.forEach((l, i) => {
    const prev = lessons[i - 1], next = lessons[i + 1];
    const uni = S.lessonUni && S.lessonUni[s.id + '/' + l.id];
    page({ kind: 'lecke', file: 'l/' + s.id + '/' + l.id + '.html', url: 'l/' + s.id + '/' + l.id + '.html', title: l.title + ' – ' + s.title, h1: l.title, type: 'article',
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
  page({ kind: 'modell', file: 'm/' + m.id + '.html', url: 'm/' + m.id + '.html', title: m.title + ' – mi miből áll?', h1: m.icon + ' ' + m.title + ': mi miből áll?',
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
        '<dt>' + esc(x.term) + (x.en ? ' <small lang="en">(' + esc(x.en) + ')</small>' : '') + '</dt><dd>' + esc(plain(x.short)) + '</dd>').join('') + '</dl>' : ''; }).join('') +
      ((c.formulas || []).length ? '<h2>Képletek</h2><ul>' + c.formulas.map(f => '<li>' + esc(f.title) + (f.en ? ' <small lang="en">(' + esc(f.en) + ')</small>' : '') + '</li>').join('') + '</ul>' : '') });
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

/* ---------- kiírás ---------- */
['l', 'm', 'e', 'o'].forEach(d => fs.rmSync(path.join(root, d), { recursive: true, force: true }));
let bytes = 0;
pages.forEach(p => {
  const f = path.join(root, p.file);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, p.html);
  bytes += Buffer.byteLength(p.html);
});
const urls = [''].concat(pages.map(p => p.url));
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => '  <url><loc>' + esc(BASE + u) + '</loc>' + (u === '' ? '<priority>1.0</priority>' : '') + '</url>').join('\n') + '\n</urlset>\n';
fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(root, 'robots.txt'), '# MiTudi – minden tartalom szabadon bejárható. A statikus, kereshető oldalakat a tools/seo.js generálja.\nUser-agent: *\nAllow: /\nDisallow: /tools/\nDisallow: /supabase/\n\nSitemap: ' + BASE + 'sitemap.xml\n');

const count = k => pages.filter(p => p.kind === k).length;
console.log('Kész: ' + pages.length + ' oldal (' + count('tantárgy') + ' tantárgy, ' + count('lecke') + ' lecke, ' + count('modell') + ' modell, ' + count('kurzus') + ' kurzus, ' + count('oldal') + ' eszköz-/gyűjtőoldal), ' +
  (bytes / 1048576).toFixed(1) + ' MB; sitemap.xml (' + urls.length + ' cím), robots.txt');
