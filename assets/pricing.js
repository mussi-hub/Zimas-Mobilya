/* ZİMAS prijslogica – definitief ontwerp (na testronde 2 en expertinterview).
   ALLE BEDRAGEN ZIJN FICTIEF (testprijzen voor het prototype), geen echte Zimas-prijzen.
   Werkt in de browser (window.ZP) en op de server (require). */
(function (root) {
  'use strict';
  /* toeslag per stofserie, per garnituur/hoekbank (stoel: een kwart) */
  var TIER = {
    SKY: 0, POFFY: 0, ZMS: 0, COMO: 0, 'GİRNE': 0, SOSA: 0, REN: 0,
    SMART: 40, 'POİNT': 40, ALASKA: 40, ZELVE: 40, 'VİSTA': 40, 'İMPALA': 40,
    'İPEK': 80, GABBANA: 80, DOLCE: 80, ATALANTA: 80
  };
  var SIZE_BASE = 40;   /* afwijkende maat per element (maatwerk) */
  var SIZE_PER_CM = 2;  /* extra per cm verlenging */
  var EXTRAS = { pillows: 25, legs: 30 }; /* per garnituur/hoekbank */
  var STEPS = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90];
  var EXTRA_DAYS = 7;   /* afwijkende maat: ongeveer een week later laden (indicatief) */

  var TXT = {
    de: { std: 'Standard', pillows: 'Extra Kissen', legs: 'Andere Füße', size: 'Maß', fabric: 'Stoff', base: 'Grundpreis', custom: 'Sondermaß', extras: 'Extras', per: 'pro Garnitur', week: '+1 Woche Lieferzeit' },
    tr: { std: 'Standart', pillows: 'Ekstra yastık', legs: 'Farklı ayak', size: 'Ölçü', fabric: 'Kumaş', base: 'Temel fiyat', custom: 'Özel ölçü', extras: 'Ekstralar', per: 'takım başına', week: '+1 hafta teslim süresi' },
    en: { std: 'Standard', pillows: 'Extra cushions', legs: 'Different legs', size: 'Size', fabric: 'Fabric', base: 'Base price', custom: 'Custom size', extras: 'Extras', per: 'per set', week: '+1 week lead time' }
  };
  var PIECE = {
    de: { triple: 'Dreisitzer', double: 'Zweisitzer', arm: 'Sessel', corner: 'Ecksofa' },
    tr: { triple: 'Üçlü', double: 'İkili', arm: 'Berjer', corner: 'Köşe takımı' },
    en: { triple: '3-seater', double: '2-seater', arm: 'Armchair', corner: 'Corner sofa' }
  };

  function series(code) { return String(code || '').trim().split(/\s+/)[0].toLocaleUpperCase('tr-TR'); }
  function fabricExtra(code, type) {
    if (!code) return 0;
    var v = TIER[series(code)] || 0;
    return type === 'chair' ? Math.round(v / 4) : v;
  }
  function width(dim) { var m = String(dim || '').match(/\d+/); return m ? +m[0] : null; }
  function cleanSize(c, size) {
    var out = {};
    if (!c || c.type === 'chair' || !size) return out;
    (c.pieces || []).forEach(function (p) {
      var d = parseInt(size[p[0]], 10);
      if (d && STEPS.indexOf(d) >= 0 && width(p[1])) out[p[0]] = d;
    });
    return out;
  }
  function cleanExtras(c, ex) {
    if (!c || c.type === 'chair') return [];
    return (Array.isArray(ex) ? ex : []).filter(function (k) { return EXTRAS[k]; }).filter(function (k, i, a) { return a.indexOf(k) === i; });
  }
  /* prijs per eenheid + opbouw */
  function calc(c, opts) {
    opts = opts || {};
    var size = cleanSize(c, opts.size), extras = cleanExtras(c, opts.extras);
    var fab = fabricExtra(opts.color, c && c.type);
    var sz = Object.keys(size).reduce(function (n, k) { return n + SIZE_BASE + Math.max(0, size[k]) * SIZE_PER_CM; }, 0);
    var ex = extras.reduce(function (n, k) { return n + EXTRAS[k]; }, 0);
    var base = c ? c.price : 0;
    return { base: base, fabric: fab, size: sz, extras: ex, unit: base + fab + sz + ex, custom: Object.keys(size).length > 0, sizes: size, extraKeys: extras };
  }
  function lineTotal(c, opts, qty) { return calc(c, opts).unit * Math.max(1, parseInt(qty, 10) || 1); }
  function newWidth(dim, d) { var w = width(dim); return w == null ? dim : String(dim).replace(/\d+/, String(w + d)); }
  /* korte beschrijving voor spec en e-mails */
  function describe(c, opts, lang) {
    var T = TXT[lang] || TXT.en, P = PIECE[lang] || PIECE.en, r = calc(c, opts), parts = [];
    (c.pieces || []).forEach(function (p) {
      var d = r.sizes[p[0]];
      if (d) parts.push(P[p[0]] + ' ' + width(newWidth(p[1], d)) + ' cm (' + (d > 0 ? '+' : '−') + Math.abs(d) + ')');
    });
    r.extraKeys.forEach(function (k) { parts.push(T[k]); });
    return parts.join(' · ');
  }
  var ZP = { TIER: TIER, EXTRAS: EXTRAS, STEPS: STEPS, EXTRA_DAYS: EXTRA_DAYS, TXT: TXT, PIECE: PIECE,
    series: series, fabricExtra: fabricExtra, width: width, newWidth: newWidth, calc: calc, lineTotal: lineTotal, describe: describe, cleanSize: cleanSize, cleanExtras: cleanExtras };
  if (typeof module !== 'undefined' && module.exports) module.exports = ZP; else root.ZP = ZP;
})(this);
