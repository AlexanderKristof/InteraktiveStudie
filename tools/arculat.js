#!/usr/bin/env node
/* MiTudi arculati fájlok előállítása az SVG-forrásokból (icons/*.svg, js/kabala.js).
 * Kimenet (icons/):
 *   kabala.svg            – a kalauz-figurák <symbol>-jai egy fájlban (kb-gepard-koszon, kb-farkas-unnepel …)
 *   kabala-gepard.svg, kabala-farkas.svg – bemutató lap a három pózzal
 *   icon-192.png, icon-512.png, maskable-192.png, maskable-512.png, apple-touch-icon.png (180×180), favicon-32.png
 *   og-image.jpg          – közös megosztási kép (1200×630) a keresőoldalakhoz és a közösségi médiához
 *   screenshots/*.png     – a manifest képernyőképei (csak --kepernyokep kapcsolóval; az alkalmazást rendereli)
 * A PNG-khez Playwright kell (npm i playwright). Használat:  node tools/arculat.js [--kepernyokep] */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const ic = f => path.join(root, 'icons', f);

const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['js/core.js', 'js/kabala.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const S = ctx.STUDIE;

/* 1. SVG-k */
fs.writeFileSync(ic('kabala.svg'), '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n<!-- MiTudi kalauz-figurák (generálva: node tools/arculat.js, forrás: js/kabala.js). Használat: <svg><use href="icons/kabala.svg#kb-gepard-koszon"/></svg> -->\n' + S.kabalaSymbols() + '\n</svg>\n');
['gepard', 'farkas'].forEach(f => {
  const one = S.KABALA_POZOK.map((p, i) => '<g transform="translate(' + (i * 130) + ' 0)">' + S.kabala(p, 120, f).replace(/^<svg[^>]*>/, '<svg x="0" y="0" width="120" height="140" viewBox="0 0 120 140">') + '</g>').join('');
  fs.writeFileSync(ic('kabala-' + f + '.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 140"><title>MiTudi kalauz – ' + S.kabalaNev(f) + ' (köszön, magyaráz, ünnepel)</title>' + one + '</svg>\n');
});
console.log('Kész: icons/kabala.svg, icons/kabala-gepard.svg, icons/kabala-farkas.svg');

/* 2. PNG-k */
let chromium;
try { chromium = require('playwright').chromium; } catch (e) { console.log('Playwright nincs telepítve – a PNG-k kimaradnak.'); process.exit(0); }
const dataUrl = f => 'data:image/svg+xml;base64,' + fs.readFileSync(ic(f)).toString('base64');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  async function png(svgFile, size, out, pad) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent('<html><body style="margin:0;background:' + (pad ? '#1f4fd1' : 'transparent') + '"><img src="' + dataUrl(svgFile) + '" style="display:block;width:' + size + 'px;height:' + size + 'px"></body></html>');
    await page.screenshot({ path: ic(out), omitBackground: !pad });
  }
  await png('icon.svg', 192, 'icon-192.png');
  await png('icon.svg', 512, 'icon-512.png');
  await png('maskable.svg', 192, 'maskable-192.png', true);
  await png('maskable.svg', 512, 'maskable-512.png', true);
  await png('maskable.svg', 180, 'apple-touch-icon.png', true); /* az iOS maga kerekíti le a sarkokat */
  await png('favicon.svg', 32, 'favicon-32.png');

  /* közös megosztási kép */
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent('<html><body style="margin:0;width:1200px;height:630px;font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Arial,sans-serif;' +
    'background:linear-gradient(135deg,#f6f7fb 0%,#e3ebff 100%);display:flex;align-items:center;overflow:hidden">' +
    '<div style="flex:1;padding:0 0 0 80px"><img src="' + dataUrl('logo-vilagos.svg') + '" style="width:520px;display:block;margin-left:-8px">' +
    '<div style="font-size:52px;font-weight:800;color:#172033;line-height:1.15;margin-top:34px;letter-spacing:-.5px">Tanulj bármit,<br>a saját tempódban.</div>' +
    '<div style="font-size:28px;color:#4b5670;margin-top:22px">Ingyenes, interaktív tananyag – offline is működik</div>' +
    '<div style="margin-top:28px;display:inline-block;background:#1f4fd1;color:#fff;font-size:26px;font-weight:700;padding:12px 26px;border-radius:999px">mitudi.hu</div></div>' +
    '<div style="width:420px;display:flex;justify-content:center;padding-right:40px">' + S.kabala('koszon', 360) + '</div></body></html>');
  await page.screenshot({ path: ic('og-image.jpg'), type: 'jpeg', quality: 88 });
  console.log('Kész: icons/*.png (ikonok, apple-touch-icon, og-image)');

  if (process.argv.includes('--kepernyokep')) {
    fs.mkdirSync(ic('screenshots'), { recursive: true });
    const url = 'file://' + path.join(root, 'index.html') + '#/';
    for (const [name, w, h] of [['kezdolap-szeles', 1280, 800], ['kezdolap-telefon', 390, 844], ['lecke-telefon', 390, 844]]) {
      const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      await p.goto(name === 'lecke-telefon' ? url + 'lecke/fizika/' : url);
      await p.waitForFunction(() => window.STUDIE && STUDIE.lazyReady, null, { timeout: 30000 }).catch(() => {});
      if (name === 'lecke-telefon') { await p.evaluate(() => { var s = STUDIE.subjects.filter(x => x.id === 'fizika')[0]; location.hash = '#/lecke/fizika/' + s.lessons[0].id; }); }
      await p.waitForTimeout(800);
      await p.screenshot({ path: ic('screenshots/' + name + '.png') });
      await p.close();
    }
    console.log('Kész: icons/screenshots/*.png');
  }
  await browser.close();
})();
