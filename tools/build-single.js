#!/usr/bin/env node
/* Egyetlen, önálló HTML fájlt készít az egész alkalmazásból: dist/mitudi-offline.html (magyar)
 * és dist/mitudi-offline-en.html (🌍 angol: beágyazott lang/en.js szótárral és data-lazy="en" tartalommal, alapértelmezett nyelv angol).
 * Ezt elég átadni a diákoknak (pendrive, e-mail): dupla kattintással megnyílik, internet nélkül.
 * Használat:  node tools/build-single.js */
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
/* ⚡ a kezdőlap gyorsindító indexe (data/kezdolap.js, tools/kezdolap.js) legyen naprakész, mielőtt beágyazzuk */
if (require('./kezdolap.js').update()) console.log('Frissítve: data/kezdolap.js (gyorsindító index)');
function build(lang) {
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, href) =>
  '<style>\n' + fs.readFileSync(path.join(root, href), 'utf8') + '\n</style>');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => {
  if (!fs.existsSync(path.join(root, src))) { console.warn('Hiányzó fájl, kihagyva: ' + src); return ''; }
  const code = fs.readFileSync(path.join(root, src), 'utf8').replace(/<\/script/gi, '<\\/script');
  return '<script>/* ' + src + ' */\n' + code + '\n</script>';
});
// 🌍 Nyelvenként külön offline fájl: a magyar változatból a nyelvi tartalomcsomagok (data-lazy="en" …) és a lang/*.js szótár
// kimarad (a nyelvválasztó ilyenkor az angol változatot az online oldalra linkeli – lásd js/i18n.js); az angol változatba
// a szótár közvetlenül a js/i18n.js után, beágyazva kerül, az angol tartalomcsomagok pedig lusta (x-lazy) blokkként.
const LANG_GROUPS = ['en'].filter(g => g !== lang);
if (lang !== 'hu') {
  const dict = fs.readFileSync(path.join(root, 'lang', lang + '.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
  html = html.replace(/(<script>\/\* js\/i18n\.js \*\/\n[\s\S]*?\n<\/script>)/, m => '<script>window.MITUDI_DEFAULT_LANG = ' + JSON.stringify(lang) + '; window.MITUDI_INLINE_LANGS = [' + JSON.stringify(lang) + '];</script>\n' + m.replace(/^<script>/, '<script>') + '\n<script>/* lang/' + lang + '.js */\n' + dict + '\n</script>');
  html = html.replace(/<html lang="hu"/, '<html lang="' + lang + '"');
}
html = html.replace(/\s*<!-- 🌍[^>]*-->/g, '');
html = html.replace(/\s*<script data-lazy="([^"]*)" data-src="[^"]+"><\/script>/g, (m, g) => LANG_GROUPS.includes(g) ? '' : m);
// A később betöltendő adatcsomagok kódja beágyazva, de nem fut le azonnal (js/lazy.js indítja el).
html = html.replace(/<script data-lazy="([^"]*)" data-src="([^"]+)"><\/script>/g, (_, g, src) => {
  if (!fs.existsSync(path.join(root, src))) { console.warn('Hiányzó fájl, kihagyva: ' + src); return ''; }
  const code = fs.readFileSync(path.join(root, src), 'utf8').replace(/<\/script/gi, '<\\/script');
  return '<script type="text/x-lazy" data-lazy="' + g + '" data-src="' + src + '">/* ' + src + ' */\n' + code + '\n</script>';
});
// A Content-Security-Policy az online oldalnak szól: az egyfájlos változatban minden szkript beágyazott, ezért kimarad.
html = html.replace(/\s*<!-- 🔒 Biztonsági szabályok[\s\S]*?-->/, '').replace(/\s*<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
// Egyfájlos módban nincs manifest és service worker; az ikon beágyazva.
html = html.replace(/\s*<link rel="manifest"[^>]*>/, '');
const icon = fs.readFileSync(path.join(root, 'icons/favicon.svg'), 'utf8');
html = html.replace(/<link rel="icon" href="icons\/(?:fav)?icon.svg"[^>]*>/,
  '<link rel="icon" href="data:image/svg+xml,' + encodeURIComponent(icon) + '">');
html = html.replace(/\s*<link rel="apple-touch-icon"[^>]*>/, '');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', lang === 'hu' ? 'mitudi-offline.html' : 'mitudi-offline-' + lang + '.html');
fs.writeFileSync(out, html);
console.log('Kész: ' + path.relative(root, out) + ' (' + Math.round(fs.statSync(out).size / 1024) + ' KB)');
}
build('hu');
build('en');

/* A régi név (dist/tudasmuhely-offline.html) helyén egy kis átirányító lap marad: a régi linkek nem törnek el,
 * de a repóban nincs két 16 MB-os másolat. (Aki a régi fájlt már letöltötte, annál az továbbra is teljes értékűen működik.) */
const old = path.join(root, 'dist', 'tudasmuhely-offline.html');
fs.writeFileSync(old, '<!doctype html>\n<html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<title>MiTudi – offline változat</title><meta name="robots" content="noindex"><link rel="canonical" href="https://mitudi.hu/dist/mitudi-offline.html">' +
  '<meta http-equiv="refresh" content="0; url=mitudi-offline.html"></head><body style="font-family:system-ui,sans-serif;max-width:36em;margin:3em auto;padding:0 16px;line-height:1.6">' +
  '<h1>A Tudásműhely új neve: MiTudi</h1><p>Az egyfájlos, offline változat új helye: <a href="mitudi-offline.html">mitudi-offline.html</a>. ' +
  'Ha nem nyílik meg magától, kattints a linkre, majd mentsd el a fájlt (Ctrl+S / „Mentés másként”).</p><p><a href="https://mitudi.hu/">mitudi.hu</a></p></body></html>\n');
console.log('Kész: dist/tudasmuhely-offline.html (átirányító lap)');
