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
  /* extra's per garnituur/hoekbank: kussens per stuk (stapelen), poten in drie hoogtes */
  var PILLOW = 5, PILLOW_MAX = 10;
  var LEGS = { short: 5, medium: 7.5, long: 10 };
  var STEPS = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90];
  var EXTRA_DAYS = 0;   /* geen vaste extra levertijd: de contactpersoon bevestigt de datum bij maatwerk */

  var TXT = {
    de: { std: 'Standard', pillows: 'Extra Kissen', legs: 'Andere Füße', each: 'pro Stück', legOpts: { short: 'Kurz', medium: 'Mittel', long: 'Lang' }, legsStd: 'Standardfüße', size: 'Maß', fabric: 'Stoff', base: 'Grundpreis', custom: 'Sondermaß', extras: 'Extras', per: 'pro Garnitur', week: 'Sondermaß: Ihr Ansprechpartner bestätigt den Liefertermin' },
    tr: { std: 'Standart', pillows: 'Ekstra yastık', legs: 'Farklı ayak', each: 'adet başına', legOpts: { short: 'Kısa', medium: 'Orta', long: 'Uzun' }, legsStd: 'Standart ayak', size: 'Ölçü', fabric: 'Kumaş', base: 'Temel fiyat', custom: 'Özel ölçü', extras: 'Ekstralar', per: 'takım başına', week: 'Özel ölçü: teslim tarihini muhatabınız teyit eder' },
    en: { std: 'Standard', pillows: 'Extra cushions', legs: 'Different legs', each: 'each', legOpts: { short: 'Short', medium: 'Medium', long: 'Long' }, legsStd: 'Standard legs', size: 'Size', fabric: 'Fabric', base: 'Base price', custom: 'Custom size', extras: 'Extras', per: 'per set', week: 'Custom size: your contact person confirms the delivery date' }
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
  /* extra's: { pillows: aantal, legs: 'short'|'medium'|'long' } (oude arrays worden omgezet) */
  function cleanExtras(c, ex) {
    var out = {};
    if (!c || c.type === 'chair' || !ex) return out;
    if (Array.isArray(ex)) ex = { pillows: ex.indexOf('pillows') >= 0 ? 1 : 0, legs: ex.indexOf('legs') >= 0 ? 'medium' : '' };
    var n = Math.max(0, Math.min(PILLOW_MAX, parseInt(ex.pillows, 10) || 0));
    if (n) out.pillows = n;
    if (LEGS[ex.legs]) out.legs = ex.legs;
    return out;
  }
  function extrasPrice(ex) { return (ex.pillows || 0) * PILLOW + (ex.legs ? LEGS[ex.legs] : 0); }
  /* prijs per eenheid + opbouw */
  function calc(c, opts) {
    opts = opts || {};
    var size = cleanSize(c, opts.size), extras = cleanExtras(c, opts.extras);
    var fab = fabricExtra(opts.color, c && c.type);
    var sz = Object.keys(size).reduce(function (n, k) { return n + SIZE_BASE + Math.max(0, size[k]) * SIZE_PER_CM; }, 0);
    var ex = extrasPrice(extras);
    var base = c ? c.price : 0;
    return { base: base, fabric: fab, size: sz, extras: ex, unit: base + fab + sz + ex, custom: Object.keys(size).length > 0, sizes: size, extraSel: extras };
  }
  function lineTotal(c, opts, qty) { return Math.round(calc(c, opts).unit * Math.max(1, parseInt(qty, 10) || 1) * 100) / 100; }
  /* bedragen met centen alleen als dat nodig is: € 7,50 / € 1.590 */
  function eur(n) { n = Number(n || 0); return '€ ' + n.toLocaleString('de-DE', n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}); }
  function newWidth(dim, d) { var w = width(dim); return w == null ? dim : String(dim).replace(/\d+/, String(w + d)); }
  /* korte beschrijving voor spec en e-mails */
  function describe(c, opts, lang) {
    var T = TXT[lang] || TXT.en, P = PIECE[lang] || PIECE.en, r = calc(c, opts), parts = [];
    (c.pieces || []).forEach(function (p) {
      var d = r.sizes[p[0]];
      if (d) parts.push(P[p[0]] + ' ' + width(newWidth(p[1], d)) + ' cm (' + (d > 0 ? '+' : '−') + Math.abs(d) + ')');
    });
    if (r.extraSel.pillows) parts.push(r.extraSel.pillows + '× ' + T.pillows);
    if (r.extraSel.legs) parts.push(T.legs + ': ' + T.legOpts[r.extraSel.legs]);
    return parts.join(' · ');
  }
  var ZP = { TIER: TIER, PILLOW: PILLOW, PILLOW_MAX: PILLOW_MAX, LEGS: LEGS, extrasPrice: extrasPrice, STEPS: STEPS, EXTRA_DAYS: EXTRA_DAYS, TXT: TXT, PIECE: PIECE,
    series: series, eur: eur, fabricExtra: fabricExtra, width: width, newWidth: newWidth, calc: calc, lineTotal: lineTotal, describe: describe, cleanSize: cleanSize, cleanExtras: cleanExtras };
  if (typeof module !== 'undefined' && module.exports) module.exports = ZP; else root.ZP = ZP;
})(this);
