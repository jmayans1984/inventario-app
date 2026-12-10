// Descarga listas publicas de dominios de anuncios/rastreo/malware y las fusiona en shared/blocklist.txt
const fs = require('fs'); const path = require('path');
const SOURCES = ['https://pgl.yoyo.org/adservers/serverlist.php?hostformat=nohtml&showintro=0',
  'https://raw.githubusercontent.com/StevenBlack/hosts/master/hosts'];
const out = path.join(__dirname, '../shared/blocklist.txt');
(async () => {
  const set = new Set(fs.readFileSync(out, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean));
  for (const u of SOURCES) {
    try {
      const txt = await (await fetch(u)).text();
      for (let l of txt.split(/\r?\n/)) {
        l = l.replace(/#.*/, '').trim().replace(/^(0\.0\.0\.0|127\.0\.0\.1)\s+/, '');
        if (/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(l) && l !== 'localhost') set.add(l.toLowerCase());
      }
      console.log('OK', u);
    } catch (e) { console.log('FALLO', u, e.message); }
  }
  fs.writeFileSync(out, [...set].join('\n') + '\n'); console.log(set.size, 'dominios');
})();
