// Script de autorrelleno. Se inyecta en cada pagina. Uso: window.__autofill(perfil)
(function () {
  const MAP = [
    ['email', /e-?mail|correo/i], ['tel', /phone|tel[eé]fono|m[oó]vil|celular/i],
    ['given-name', /first.?name|given|nombre(?!.*apellido)|^name$/i], ['family-name', /last.?name|family|apellidos?/i],
    ['street-address', /address|direcci[oó]n|calle/i], ['address-level2', /city|ciudad|localidad/i],
    ['address-level1', /state|province|provincia|estado/i], ['postal-code', /zip|postal|c[oó]digo.?postal|cp$/i],
    ['country-name', /country|pa[ií]s/i], ['organization', /company|empresa|organi[sz]ation/i],
    ['bday', /birth|nacimiento|bday/i], ['name', /full.?name|nombre.?completo/i],
  ];
  const AC = { 'given-name':1,'family-name':1,'name':1,'email':1,'tel':1,'street-address':1,'address-line1':1,
    'address-level1':1,'address-level2':1,'postal-code':1,'country-name':1,'country':1,'organization':1,'bday':1 };

  function labelText(el) {
    let t = (el.getAttribute('aria-label') || '') + ' ' + (el.placeholder || '');
    if (el.id) { const l = document.querySelector('label[for="' + CSS.escape(el.id) + '"]'); if (l) t += ' ' + l.textContent; }
    const wrap = el.closest('label'); if (wrap) t += ' ' + wrap.textContent;
    return t;
  }
  function classify(el) {
    const ac = (el.getAttribute('autocomplete') || '').split(' ').pop();
    if (AC[ac]) return ac === 'address-line1' ? 'street-address' : ac === 'country' ? 'country-name' : ac;
    if (el.type === 'email') return 'email';
    if (el.type === 'tel') return 'tel';
    const hay = [el.name, el.id, labelText(el)].join(' ');
    for (const [k, re] of MAP) if (re.test(hay)) return k;
    return null;
  }
  function setValue(el, v) {
    const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype
      : el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v); // compatible con React/Vue
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  window.__autofill = function (p) {
    p = p || {};
    const full = [p['given-name'], p['family-name']].filter(Boolean).join(' ');
    const values = Object.assign({ name: full }, p);
    let n = 0;
    document.querySelectorAll('input, textarea, select').forEach(el => {
      if (el.disabled || el.readOnly || el.offsetParent === null) return;
      if (/^(hidden|password|submit|button|checkbox|radio|file)$/.test(el.type)) return;
      const k = classify(el), v = k && values[k];
      if (!v || (el.value && el.value.trim())) return; // no pisar lo que ya escribiste
      if (el instanceof HTMLSelectElement) {
        const o = [...el.options].find(o => o.text.toLowerCase() === v.toLowerCase() || o.value.toLowerCase() === v.toLowerCase());
        if (!o) return; setValue(el, o.value);
      } else setValue(el, v);
      n++;
    });
    return n;
  };
})();
