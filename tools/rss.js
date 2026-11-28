#!/usr/bin/env node
/* Az Újdonságok oldal (data/ujdonsagok.js) RSS 2.0 csatornaként: feed.xml a repó gyökerébe.
 * A linkek abszolútak (a CNAME fájlban lévő domainnel, pl. https://mitudi.hu/#/…), a csatorna neve az index.html márkanevéből jön.
 * A kimenet determinisztikus (a dátumok az újdonságok dátumai), így újrafuttatva csak akkor változik, ha új bejegyzés van.
 * Használat:  node tools/rss.js */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');

const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['js/core.js', 'js/ujdonsagok.js', 'data/ujdonsagok.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const news = ctx.STUDIE.news;

const cname = fs.existsSync(path.join(root, 'CNAME')) ? fs.readFileSync(path.join(root, 'CNAME'), 'utf8').trim() : '';
const base = (cname ? 'https://' + cname : 'https://mitudi.hu') + '/';
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const brand = ((html.match(/<span class="brand-name">([\s\S]*?)<\/span>\s*<\/a>/) || [])[1] || 'Tanulóapp').replace(/<[^>]+>/g, '').trim(); /* a szóvédjegyben belső <span> is lehet (Mi<span>Tudi</span>) */

const x = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const abs = href => !href ? base + '#/ujdonsagok' : /^https?:/.test(href) ? href : base + String(href).replace(/^\.?\//, '');
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function rfc822(iso, minus) { /* déli időpont, az azonos napon belüli sorrendhez percekkel visszafelé */
  const d = new Date(Date.parse(iso + 'T12:00:00Z') - (minus || 0) * 60000), p = n => String(n).padStart(2, '0');
  return DAY[d.getUTCDay()] + ', ' + p(d.getUTCDate()) + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ':00 +0000';
}
const strip = s => String(s).replace(/\*\*/g, '');
const perDay = {};
const items = news.map(n => {
  const k = perDay[n.date] = (perDay[n.date] || 0) + 1;
  const first = (n.items || []).filter(it => it[1])[0];
  const desc = (n.plus && n.plus.length ? '<p>' + n.plus.map(p => '<b>' + x(p[0]) + '</b> ' + x(p[1])).join(' · ') + '</p>' : '') +
    '<ul>' + (n.items || []).map(it => '<li>' + (it[1] ? '<a href="' + x(abs(it[1])) + '">' + x(strip(it[0])) + '</a>' : x(strip(it[0]))) + '</li>').join('') + '</ul>';
  return '    <item>\n' +
    '      <title>' + x(strip(n.title)) + '</title>\n' +
    '      <link>' + x(abs(first ? first[1] : '#/ujdonsagok')) + '</link>\n' +
    '      <guid isPermaLink="false">' + x(base + '#/ujdonsagok?id=' + n.id) + '</guid>\n' +
    '      <pubDate>' + rfc822(n.date, k - 1) + '</pubDate>\n' +
    '      <description>' + x(desc) + '</description>\n' +
    '    </item>';
});
const last = news.map(n => n.date).sort().pop();
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n' +
  '    <title>' + x(brand + ' – Újdonságok') + '</title>\n' +
  '    <link>' + x(base + '#/ujdonsagok') + '</link>\n' +
  '    <atom:link href="' + x(base + 'feed.xml') + '" rel="self" type="application/rss+xml"/>\n' +
  '    <description>' + x('Mi került fel legutóbb: új tantárgyak, leckék, kvízek, játékok és eszközök – ingyenes, offline is működő interaktív tananyag.') + '</description>\n' +
  '    <language>hu</language>\n' +
  (last ? '    <lastBuildDate>' + rfc822(last) + '</lastBuildDate>\n' : '') +
  '    <docs>https://www.rssboard.org/rss-specification</docs>\n' +
  items.join('\n') + '\n  </channel>\n</rss>\n';
fs.writeFileSync(path.join(root, 'feed.xml'), xml);
console.log('Kész: feed.xml (' + news.length + ' bejegyzés, ' + Math.round(xml.length / 1024) + ' KB)');
