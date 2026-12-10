const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent(`<form>
   <input name="fname" placeholder="Nombre"><input name="surname" placeholder="Apellidos">
   <input type="email" name="x1"><input id="t" type="text">
   <label for="t">Teléfono móvil</label>
   <input autocomplete="postal-code"><input name="city"><input name="manual" value="no tocar" autocomplete="email">
   <select name="pais"><option value="">-</option><option>España</option></select>
   <input type="password" name="password"></form>`);
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '../shared/autofill.js'), 'utf8') });
  const n = await p.evaluate(() => window.__autofill({ 'given-name': 'Ana', 'family-name': 'Pérez', email: 'a@b.com', tel: '600111222', 'postal-code': '28001', 'address-level2': 'Madrid', 'country-name': 'España' }));
  const vals = await p.evaluate(() => [...document.querySelectorAll('input,select')].map(e => e.name + '=' + e.value));
  console.log(n, vals.join(' | ')); await b.close();
})();
