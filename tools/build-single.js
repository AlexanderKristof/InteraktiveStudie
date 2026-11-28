#!/usr/bin/env node
/* Egyetlen, önálló HTML fájlt készít az egész alkalmazásból: dist/mitudi-offline.html
 * Ezt elég átadni a diákoknak (pendrive, e-mail): dupla kattintással megnyílik, internet nélkül.
 * Használat:  node tools/build-single.js */
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, href) =>
  '<style>\n' + fs.readFileSync(path.join(root, href), 'utf8') + '\n</style>');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => {
  if (!fs.existsSync(path.join(root, src))) { console.warn('Hiányzó fájl, kihagyva: ' + src); return ''; }
  const code = fs.readFileSync(path.join(root, src), 'utf8').replace(/<\/script/gi, '<\\/script');
  return '<script>/* ' + src + ' */\n' + code + '\n</script>';
});
// A később betöltendő adatcsomagok kódja beágyazva, de nem fut le azonnal (js/lazy.js indítja el).
html = html.replace(/<script data-lazy="([^"]*)" data-src="([^"]+)"><\/script>/g, (_, g, src) => {
  if (!fs.existsSync(path.join(root, src))) { console.warn('Hiányzó fájl, kihagyva: ' + src); return ''; }
  const code = fs.readFileSync(path.join(root, src), 'utf8').replace(/<\/script/gi, '<\\/script');
  return '<script type="text/x-lazy" data-lazy="' + g + '">/* ' + src + ' */\n' + code + '\n</script>';
});
// Egyfájlos módban nincs manifest és service worker; az ikon beágyazva.
html = html.replace(/\s*<link rel="manifest"[^>]*>/, '');
const icon = fs.readFileSync(path.join(root, 'icons/favicon.svg'), 'utf8');
html = html.replace(/<link rel="icon" href="icons\/(?:fav)?icon.svg"[^>]*>/,
  '<link rel="icon" href="data:image/svg+xml,' + encodeURIComponent(icon) + '">');
html = html.replace(/\s*<link rel="apple-touch-icon"[^>]*>/, '');

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', 'mitudi-offline.html');
fs.writeFileSync(out, html);
console.log('Kész: ' + path.relative(root, out) + ' (' + Math.round(fs.statSync(out).size / 1024) + ' KB)');

/* A régi név (dist/tudasmuhely-offline.html) helyén egy kis átirányító lap marad: a régi linkek nem törnek el,
 * de a repóban nincs két 16 MB-os másolat. (Aki a régi fájlt már letöltötte, annál az továbbra is teljes értékűen működik.) */
const old = path.join(root, 'dist', 'tudasmuhely-offline.html');
fs.writeFileSync(old, '<!doctype html>\n<html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<title>MiTudi – offline változat</title><meta name="robots" content="noindex"><link rel="canonical" href="https://mitudi.hu/dist/mitudi-offline.html">' +
  '<meta http-equiv="refresh" content="0; url=mitudi-offline.html"></head><body style="font-family:system-ui,sans-serif;max-width:36em;margin:3em auto;padding:0 16px;line-height:1.6">' +
  '<h1>A Tudásműhely új neve: MiTudi</h1><p>Az egyfájlos, offline változat új helye: <a href="mitudi-offline.html">mitudi-offline.html</a>. ' +
  'Ha nem nyílik meg magától, kattints a linkre, majd mentsd el a fájlt (Ctrl+S / „Mentés másként”).</p><p><a href="https://mitudi.hu/">mitudi.hu</a></p></body></html>\n');
console.log('Kész: dist/tudasmuhely-offline.html (átirányító lap)');
