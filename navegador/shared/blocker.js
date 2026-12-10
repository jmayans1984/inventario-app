// Logica de bloqueo compartida (Node/Electron). La version Android (Kotlin) replica este algoritmo.
const fs = require('fs');

function loadDomains(file) {
  return new Set(
    fs.readFileSync(file, 'utf8').split(/\r?\n/)
      .map(l => l.trim().toLowerCase()).filter(l => l && !l.startsWith('#'))
  );
}

// Patrones de rutas tipicas de anuncios/rastreo/spam (solo si es peticion de terceros)
const PATH_PATTERNS = [/\/ads?\//, /\/adserver/, /\/banners?\//, /\/pagead\//, /\/track(ing)?\//, /\/pixel\b/, /[?&](utm_|fbclid|gclid)/];

function hostMatches(host, domains) {
  const parts = host.split('.');
  for (let i = 0; i < parts.length - 1; i++) {
    if (domains.has(parts.slice(i).join('.'))) return true;
  }
  return false;
}

function registrable(host) { return host.split('.').slice(-2).join('.'); }

function createBlocker(domains, opts = {}) {
  const allow = new Set((opts.allow || []).map(s => s.toLowerCase()));
  return {
    shouldBlock(url, pageUrl) {
      let u, p;
      try { u = new URL(url); } catch { return false; }
      if (!/^https?:$/.test(u.protocol)) return false;
      const host = u.hostname.toLowerCase();
      if (hostMatches(host, allow)) return false;
      if (hostMatches(host, domains)) return true;
      try { p = new URL(pageUrl); } catch { return false; }
      const thirdParty = registrable(p.hostname) !== registrable(host);
      return thirdParty && PATH_PATTERNS.some(r => r.test(u.pathname + u.search));
    },
  };
}

module.exports = { loadDomains, createBlocker, hostMatches };
