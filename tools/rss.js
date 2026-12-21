#!/usr/bin/env node
/* Az Újdonságok (data/hirek.js, titkosítva) csak a főadminnak szól (js/ujdonsagok.js) – ezért NINCS nyilvános RSS-csatorna.
 * Ez a szkript csak eltávolítja a régi feed.xml-t, ha még megvan (a kiadási lépések között maradhat).
 * Használat:  node tools/rss.js */
'use strict';
const fs = require('fs');
const path = require('path');
const f = path.join(__dirname, '..', 'feed.xml');
if (fs.existsSync(f)) { fs.unlinkSync(f); console.log('feed.xml törölve (az Újdonságok nem nyilvános).'); }
