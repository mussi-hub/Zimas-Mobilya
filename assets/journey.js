/* ZİMAS productieroute – isometrische visualisatie (SVG), gebruikt in portaal en homepage.
   window.ZJ.render(el, { lang, cur, selected, onSelect, here })
   cur = index van de huidige stap (null = uitlegmodus zonder voortgang). */
(function () {
'use strict';
var KEYS = ['order', 'cutting', 'frame', 'upholstery', 'assembly', 'finished', 'qc', 'ready', 'transit'];
var TXT = {
  de: {
    order: ['Bestellung eingegangen', 'Ihre Bestellung ist da. Sie prüfen Maße, Stoff und Farbe und geben alles frei – erst dann startet die Produktion.'],
    cutting: ['Holz zuschneiden', 'Das Holz für das Gestell wird nach Ihren Maßen zugeschnitten.'],
    frame: ['Gestell bauen', 'Das Gestell – das Skelett Ihres Sofas – wird zusammengebaut.'],
    upholstery: ['Polstern & Beziehen', 'Schaum, Federung und Ihr Stoff kommen auf das Gestell.'],
    assembly: ['Montage', 'Alle Teile werden befestigt und zusammengesetzt: Armlehnen, Kissen und Füße.'],
    finished: ['Fertig', 'Ihr Möbelstück ist fertig. Sie sehen ein Foto des Endprodukts.'],
    qc: ['Qualitätskontrolle', 'Wir prüfen Maße, Nähte, Stoff und Stabilität jedes Teils.'],
    ready: ['Bereit für den Transport', 'Transportsicher verpackt und bereit zur Verladung.'],
    transit: ['Unterwegs', 'Ihre Möbel sind im LKW auf dem Weg zu Ihnen.']
  },
  tr: {
    order: ['Sipariş alındı', 'Siparişiniz geldi. Ölçü, kumaş ve rengi kontrol edip onaylarsınız – üretim ancak bundan sonra başlar.'],
    cutting: ['Ahşap kesimi', 'İskelet için ahşap, ölçülerinize göre kesilir.'],
    frame: ['İskelet yapımı', 'Koltuğunuzun iskeleti bir araya getirilir.'],
    upholstery: ['Döşeme', 'Sünger, yay ve kumaşınız iskelete uygulanır.'],
    assembly: ['Montaj', 'Tüm parçalar sabitlenir ve birleştirilir: kolçaklar, minderler ve ayaklar.'],
    finished: ['Hazır', 'Mobilyanız hazır. Bitmiş ürünün fotoğrafını görürsünüz.'],
    qc: ['Kalite kontrol', 'Her parçanın ölçüsünü, dikişini, kumaşını ve sağlamlığını kontrol ederiz.'],
    ready: ['Sevkiyata hazır', 'Taşımaya uygun paketlendi ve yüklemeye hazır.'],
    transit: ['Yolda', 'Mobilyalarınız tırla size doğru yolda.']
  },
  en: {
    order: ['Order received', 'Your order is in. You check dimensions, fabric and colour and approve them – only then does production start.'],
    cutting: ['Wood cutting', 'The wood for the frame is cut to your dimensions.'],
    frame: ['Frame building', 'The frame – the skeleton of your sofa – is assembled.'],
    upholstery: ['Upholstery', 'Foam, springs and your fabric go onto the frame.'],
    assembly: ['Assembly', 'All parts are fixed and put together: arms, cushions and legs.'],
    finished: ['Finished', 'Your furniture is finished. You see a photo of the final product.'],
    qc: ['Quality check', 'We check the dimensions, seams, fabric and stability of every piece.'],
    ready: ['Ready for transport', 'Packed for transport and ready to be loaded.'],
    transit: ['On the way', 'Your furniture is on the truck, on its way to you.']
  }
};
var HERE = { de: 'Ihre Bestellung', tr: 'Siparişiniz', en: 'Your order' };

/* ---------- isometrie ---------- */
var S = 46, C30 = 0.866;
function P(x, y, z) { return [(x - y) * C30 * S, (x + y) * 0.5 * S - (z || 0) * S]; }
function pts(a) { return a.map(function (p) { var q = P(p[0], p[1], p[2]); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }
function mix(hex, f) {
  var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, t = f < 0 ? 0 : 255, p = Math.abs(f);
  return '#' + [r, g, b].map(function (c) { return ('0' + Math.round((t - c) * p + c).toString(16)).slice(-2); }).join('');
}
function box(x, y, z, w, d, h, c, extra) {
  return '<g' + (extra || '') + '>' +
    '<polygon points="' + pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]]) + '" fill="' + mix(c, -0.12) + '"/>' +
    '<polygon points="' + pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]]) + '" fill="' + mix(c, -0.26) + '"/>' +
    '<polygon points="' + pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]) + '" fill="' + mix(c, 0.12) + '"/></g>';
}
function ell(x, y, z, r, c, ry) { var p = P(x, y, z); return '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="' + (r * S).toFixed(1) + '" ry="' + ((ry || r * 0.58) * S).toFixed(1) + '" fill="' + c + '"/>'; }
function person(x, y, shirt) {
  var p = P(x, y, 0), u = S / 46;
  return '<g transform="translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ') scale(' + u.toFixed(2) + ')">' +
    '<ellipse cx="0" cy="0" rx="7" ry="3.5" fill="rgba(43,34,28,.15)"/>' +
    '<rect x="-4" y="-17" width="3" height="17" rx="1.5" fill="#3a3330"/><rect x="1" y="-17" width="3" height="17" rx="1.5" fill="#3a3330"/>' +
    '<rect x="-6" y="-33" width="12" height="18" rx="5" fill="' + shirt + '"/>' +
    '<circle cx="0" cy="-38" r="5" fill="#d9a882"/><path d="M-5 -39a5 5 0 0 1 10 0z" fill="#2b221c"/></g>';
}

var WOOD = '#c9a27a', NAVY = '#182446', FAB = '#bdb2a5', FOAM = '#ead9a2', GREY = '#a3a8b2', SAND = '#d8c4a6', WHITE = '#f1eee8';

function sofa(cx, cy, col, opts) {
  opts = opts || {};
  var x = cx - 0.75, y = cy - 0.3, s = '';
  if (!opts.noLegs) s += box(x + 0.06, y + 0.06, 0, 0.08, 0.08, 0.1, '#2b221c') + box(x + 1.36, y + 0.06, 0, 0.08, 0.08, 0.1, '#2b221c');
  s += box(x, y, 0.1, 1.5, 0.18, 0.6, col);            /* rugleuning */
  s += box(x, y + 0.18, 0.1, 1.5, 0.52, 0.22, col);    /* zitbasis */
  if (!opts.noCushion) s += box(x + 0.16, y + 0.2, 0.32, 0.58, 0.46, 0.1, mix(col, 0.08)) + box(x + 0.76, y + 0.2, 0.32, 0.58, 0.46, 0.1, mix(col, 0.08));
  if (!opts.noArms) s += box(x, y + 0.18, 0.1, 0.14, 0.52, 0.42, col) + box(x + 1.36, y + 0.18, 0.1, 0.14, 0.52, 0.42, col);
  if (!opts.noLegs) s += box(x + 0.06, y + 0.62, 0, 0.08, 0.08, 0.1, '#2b221c') + box(x + 1.36, y + 0.62, 0, 0.08, 0.08, 0.1, '#2b221c');
  return s;
}
function frame(cx, cy) {
  var x = cx - 0.75, y = cy - 0.3, t = 0.07, s = '';
  s += box(x, y, 0.1, t, t, 0.7, WOOD) + box(x + 1.5 - t, y, 0.1, t, t, 0.7, WOOD);      /* achterpalen */
  s += box(x, y, 0.74, 1.5, t, t, WOOD);                                                   /* bovenregel */
  s += box(x, y, 0.1, 1.5, t, t, WOOD) + box(x, y, 0.4, 1.5, t, t, WOOD);
  s += box(x, y, 0.1, t, 0.7, t, WOOD) + box(x + 1.5 - t, y, 0.1, t, 0.7, t, WOOD);        /* zijkant onder */
  s += box(x + 0.5, y, 0.1, t, 0.7, t, WOOD) + box(x + 1.0, y, 0.1, t, 0.7, t, WOOD);      /* dwarsliggers */
  s += box(x, y, 0.45, t, 0.7, t, WOOD) + box(x + 1.5 - t, y, 0.45, t, 0.7, t, WOOD);      /* armleuning */
  s += box(x, y + 0.7 - t, 0.1, t, t, 0.42, WOOD) + box(x + 1.5 - t, y + 0.7 - t, 0.1, t, t, 0.42, WOOD);
  s += box(x, y + 0.7 - t, 0.1, 1.5, t, t, WOOD);                                         /* voorregel */
  return s;
}
var ILL = {
  order: function (x, y) {
    return box(x - 0.6, y - 0.35, 0, 1.2, 0.6, 0.42, WOOD) + box(x - 0.15, y - 0.3, 0.42, 0.5, 0.06, 0.38, NAVY) +
      box(x - 0.5, y - 0.05, 0.42, 0.3, 0.22, 0.02, WHITE) + box(x - 0.45, y - 0.02, 0.44, 0.3, 0.22, 0.02, '#ffffff') + person(x + 0.15, y + 0.55, '#85756a');
  },
  cutting: function (x, y) {
    var s = box(x - 0.75, y - 0.5, 0, 0.3, 1.2, 0.08, WOOD) + box(x - 0.75, y - 0.5, 0.08, 0.3, 1.2, 0.08, mix(WOOD, -0.05)) + box(x - 0.75, y - 0.5, 0.16, 0.3, 1.2, 0.08, WOOD);
    s += box(x - 0.25, y - 0.35, 0, 1.0, 0.6, 0.42, GREY) + ell(x + 0.25, y - 0.05, 0.44, 0.22, '#dfe2e7') + ell(x + 0.25, y - 0.05, 0.45, 0.05, '#6b7280');
    s += box(x - 0.2, y - 0.1, 0.42, 0.9, 0.1, 0.05, WOOD);
    return s + person(x + 0.5, y + 0.6, NAVY);
  },
  frame: function (x, y) { return frame(x, y - 0.1) + person(x + 0.95, y + 0.55, '#85756a'); },
  upholstery: function (x, y) {
    var s = frame(x, y - 0.1);
    s += box(x - 0.68, y - 0.33, 0.17, 1.36, 0.6, 0.18, FOAM);
    s += box(x - 0.68, y - 0.38, 0.17, 1.36, 0.12, 0.6, FAB);
    s += box(x + 0.85, y - 0.6, 0, 0.32, 0.32, 0.5, '#9c8f80') + box(x + 0.85, y - 0.6, 0.5, 0.32, 0.32, 0.06, mix('#9c8f80', 0.1));
    return s + person(x - 0.2, y + 0.65, NAVY);
  },
  assembly: function (x, y) {
    return sofa(x - 0.1, y - 0.05, FAB, { noCushion: true, noLegs: true }) + box(x + 0.85, y + 0.25, 0, 0.5, 0.42, 0.1, mix(FAB, 0.08)) + box(x + 0.85, y + 0.25, 0.1, 0.5, 0.42, 0.1, mix(FAB, 0.12)) + person(x - 0.9, y + 0.6, '#85756a');
  },
  finished: function (x, y) { return sofa(x, y, FAB) + '<g class="jr-spark">' + ell(x + 0.9, y - 0.6, 1.2, 0.05, '#f3d27a') + ell(x - 0.9, y - 0.3, 1.0, 0.04, '#f3d27a') + '</g>'; },
  qc: function (x, y) {
    var p = P(x + 0.3, y, 1.25);
    return sofa(x - 0.1, y, FAB) + person(x + 0.95, y + 0.5, NAVY) +
      '<g transform="translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')"><circle r="15" fill="#ffffff" stroke="' + NAVY + '" stroke-width="1.5"/><circle cx="-2" cy="-2" r="6" fill="none" stroke="' + NAVY + '" stroke-width="2.2"/><path d="M2.5 2.5l5 5" stroke="' + NAVY + '" stroke-width="2.6" stroke-linecap="round"/></g>';
  },
  ready: function (x, y) {
    var s = box(x - 0.7, y - 0.45, 0, 1.4, 0.9, 0.1, '#b08a5f');
    s += box(x - 0.65, y - 0.4, 0.1, 0.62, 0.8, 0.45, SAND) + box(x + 0.02, y - 0.4, 0.1, 0.62, 0.8, 0.45, SAND) + box(x - 0.6, y - 0.35, 0.55, 0.6, 0.7, 0.35, mix(SAND, 0.06));
    s += box(x - 0.36, y - 0.4, 0.1, 0.06, 0.8, 0.455, '#b89d77') + box(x + 0.31, y - 0.4, 0.1, 0.06, 0.8, 0.455, '#b89d77');
    return s + person(x + 0.95, y + 0.6, '#85756a');
  },
  transit: function (x, y) {
    var tx = x - 0.95, ty = y - 0.32, s = '';
    s += box(tx, ty, 0.12, 1.45, 0.62, 0.72, WHITE);
    s += box(tx + 1.47, ty + 0.02, 0.12, 0.45, 0.58, 0.5, NAVY) + box(tx + 1.5, ty + 0.04, 0.42, 0.3, 0.54, 0.16, '#9fb3d1');
    var w = function (wx) { var p = P(wx, ty + 0.64, 0.12); return '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="7" ry="8" fill="#2b221c"/><ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="3" ry="3.5" fill="#9a9a9a"/>'; };
    s += w(tx + 0.25) + w(tx + 1.1) + w(tx + 1.75);
    var lp = P(tx + 0.72, ty + 0.62, 0.48);
    s += '<text x="0" y="0" transform="matrix(0.866 0.5 0 1 ' + lp[0].toFixed(1) + ' ' + lp[1].toFixed(1) + ')" text-anchor="middle" font-family="Cormorant Garamond,serif" font-size="15" font-weight="600" fill="' + NAVY + '" letter-spacing="2">ZİMAS</text>';
    return s;
  }
};

/* ---------- route ---------- */
var ST = [[1, 0], [3.5, 0], [6, 0], [6, 4], [3.5, 4], [1, 4], [1, 8], [3.5, 8], [6, 8]];
var STRIPS = [[-0.2, -1.1, 7.4, 2.2], [4.9, 0, 2.3, 4], [-0.2, 2.9, 7.4, 2.2], [-0.2, 4, 2.3, 4], [-0.2, 6.9, 7.4, 2.2]];
var PATH_C = '#e3d6c6';
/* compacte route met 5 fases (V2) */
var ST5 = [[1, 0], [3.8, 0], [6.6, 0], [6.6, 4.8], [3.4, 4.8]];
var STRIPS5 = [[-0.2, -1.1, 8.1, 2.2], [5.5, 0, 2.3, 4.8], [1.6, 3.7, 6.2, 2.2]];
var K5 = ['order', 'upholstery', 'qc', 'ready', 'transit'];
function ground(strips) {
  return (strips || STRIPS).map(function (r) { return box(r[0], r[1], -0.28, r[2], r[3], 0.28, PATH_C); }).join('');
}
function routeLine(cur, st) {
  st = st || ST;
  var all = st.map(function (s) { var p = P(s[0], s[1], 0.01); return p[0].toFixed(1) + ',' + p[1].toFixed(1); });
  var out = '<polyline points="' + all.join(' ') + '" fill="none" stroke="#a7927b" stroke-width="2" stroke-dasharray="6 7"/>';
  if (cur != null && cur > 0) out += '<polyline class="jr-done" points="' + all.slice(0, Math.min(cur, st.length - 1) + 1).join(' ') + '" fill="none" stroke="' + NAVY + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
  return out;
}

/* smal scherm: verticale lijst in plaats van de brede isometrische route */
var ICO = {
  order: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>', cutting: '<path d="M3 17h18M6 17l6-10 6 10"/><circle cx="12" cy="13" r="2"/>',
  frame: '<path d="M3 17h18M5 17V9h14v8M5 13h14"/>', upholstery: '<rect x="4" y="8" width="16" height="8" rx="3"/><path d="M8 8v8M16 8v8"/>',
  assembly: '<path d="M14 4l6 6-9 9H5v-6z"/>', finished: '<path d="M4 15v-4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M3 15h18v3H3z"/>',
  qc: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>', ready: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  transit: '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7z"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>'
};
function phaseOf(ph, i) { for (var p = 0; p < ph.length; p++) if (ph[p].indexOf(i) >= 0) return p; return 0; }
function phaseState(ph, p, cur) { if (cur == null) return 'all'; var a = ph[p][0], b = ph[p][ph[p].length - 1]; return cur > b ? 'done' : cur >= a ? 'current' : 'next'; }
function renderPhaseList(el, o, lang, cur, sel) {
  var ph = o.phases, selP = sel == null ? null : phaseOf(ph, sel);
  el.innerHTML = '<ol class="jr-list">' + ph.map(function (st, p) {
    var state = phaseState(ph, p, cur), k = KEYS[st[st.length - 1]];
    var dot = state === 'done' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l5 5 9-10"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICO[k] + '</svg>';
    return '<li class="jr-li ' + state + (selP === p ? ' sel' : '') + '" data-step="' + st[0] + '" tabindex="0" role="button"><span class="jr-ld">' + dot + '</span><span class="jr-lt"><b>' + (p + 1) + '. ' + o.titles[p] + '</b>' +
      (state === 'current' ? '<em>' + (o.here || HERE[lang]) + '</em>' : '') + '</span></li>';
  }).join('') + '</ol>';
}
function renderList(el, o, lang, cur, sel) {
  if (o.phases) return renderPhaseList(el, o, lang, cur, sel);
  var html = '<ol class="jr-list">' + KEYS.map(function (k, i) {
    var state = cur == null ? 'all' : i < cur ? 'done' : i === cur ? 'current' : 'next';
    var dot = state === 'done' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12l5 5 9-10"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICO[k] + '</svg>';
    return '<li class="jr-li ' + state + (sel === i ? ' sel' : '') + '" data-step="' + i + '" tabindex="0" role="button"><span class="jr-ld">' + dot + '</span><span class="jr-lt"><b>' + (i + 1) + '. ' + TXT[lang][k][0] + '</b>' +
      (state === 'current' ? '<em>' + (o.here || HERE[lang]) + '</em>' : '') + '</span></li>';
  }).join('') + '</ol>';
  el.innerHTML = html;
}

function render(el, o) {
  o = o || {};
  var lang = TXT[o.lang] ? o.lang : 'de', cur = o.cur == null ? null : o.cur, sel = o.selected;
  el._jr = o;
  if ((el.parentNode ? el.parentNode.clientWidth : el.clientWidth) < 600) {
    renderList(el, o, lang, cur, sel);
    if (o.onSelect) {
      var pk = function (ev) { var g = ev.target.closest('[data-step]'); if (g) o.onSelect(+g.dataset.step); };
      el.onclick = pk; el.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pk(ev); } };
    }
    return;
  }
  var ph = o.phases, st = ph ? ST5 : ST, strips = ph ? STRIPS5 : STRIPS, keys = ph ? K5 : KEYS;
  var curI = cur == null ? null : ph ? phaseOf(ph, cur) : cur;
  var selI = sel == null ? null : ph ? phaseOf(ph, sel) : sel;
  var body = ground(strips) + routeLine(curI, st);
  var order = st.map(function (s, i) { return i; }).sort(function (a, b) { return (st[a][0] + st[a][1]) - (st[b][0] + st[b][1]); });
  var labels = '';
  order.forEach(function (i) {
    var s = st[i], k = keys[i];
    var state = curI == null ? 'all' : ph ? phaseState(ph, i, cur) : i < curI ? 'done' : i === curI ? 'current' : 'next';
    var stepAttr = ph ? ph[i][0] : i, title = ph ? o.titles[i] : TXT[lang][k][0];
    var base = P(s[0], s[1], 0);
    var tile = '<ellipse cx="' + base[0].toFixed(1) + '" cy="' + base[1].toFixed(1) + '" rx="' + (1.05 * S).toFixed(1) + '" ry="' + (0.6 * S).toFixed(1) + '" class="jr-tile"/>';
    body += '<g class="jr-st ' + state + (selI === i ? ' sel' : '') + '" data-step="' + stepAttr + '" tabindex="0" role="button" aria-label="' + (i + 1) + '. ' + title + '">' + tile + ILL[k](s[0], s[1]) + '</g>';
    var lp = P(s[0], s[1], 2.05);
    labels += '<g class="jr-lab ' + state + (selI === i ? ' sel' : '') + '" data-step="' + stepAttr + '" transform="translate(' + lp[0].toFixed(1) + ',' + lp[1].toFixed(1) + ')">' +
      (state === 'current' ? '<circle r="22" class="jr-pulse"/>' : '') +
      '<circle r="13" class="jr-num"/><text class="jr-n" text-anchor="middle" dy="4.5">' + (state === 'done' ? '✓' : i + 1) + '</text>' +
      '<text class="jr-t" x="20" dy="4.5">' + title + '</text></g>';
    if (state === 'current') {
      var hp = P(s[0], s[1], 2.05), txt = o.here || HERE[lang], wdt = txt.length * 7.2 + 26;
      labels += '<g class="jr-here" transform="translate(' + (hp[0] - 26).toFixed(1) + ',' + hp[1].toFixed(1) + ')"><rect x="' + (-wdt - 8) + '" y="-12" width="' + wdt + '" height="24" rx="12"/><path d="M-9 -6 -1 0 -9 6z"/><text text-anchor="middle" x="' + (-wdt / 2 - 8) + '" y="4.5">' + txt + '</text></g>';
    }
  });
  /* viewBox op basis van de route + ruimte voor labels */
  var xs = [], ys = [];
  strips.forEach(function (r) { [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0], r[1] + r[3]], [r[0] + r[2], r[1] + r[3]]].forEach(function (c) { var p = P(c[0], c[1], 0); xs.push(p[0]); ys.push(p[1]); }); });
  var minX = Math.min.apply(0, xs) - 40, maxX = Math.max.apply(0, xs) + 120, minY = Math.min.apply(0, ys) - 80, maxY = Math.max.apply(0, ys) + 20;
  el.innerHTML = '<svg class="jr-svg" viewBox="' + [minX, minY, maxX - minX, maxY - minY].map(Math.round).join(' ') + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ZİMAS">' + body + labels + '</svg>';
  if (o.onSelect) {
    var pick = function (ev) { var g = ev.target.closest('[data-step]'); if (g) o.onSelect(+g.dataset.step); };
    el.onclick = pick;
    el.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(ev); } };
  }
}

/* ---------- zelfstandige versie (homepage): [data-journey] ---------- */
function auto() {
  document.querySelectorAll('[data-journey]').forEach(function (el) {
    var lang = el.dataset.lang || document.documentElement.lang || 'de', i = 0, timer;
    var box2 = el.closest('.pt-journey'), card = box2 ? box2.querySelector('.jr-card') : null;
    function show(n) {
      i = n;
      render(el, { lang: lang, selected: i, onSelect: function (k) { clearInterval(timer); show(k); } });
      if (card) card.innerHTML = '<span class="jr-cn">' + ('0' + (i + 1)).slice(-2) + '</span><div><h3>' + TXT[lang][KEYS[i]][0] + '</h3><p>' + TXT[lang][KEYS[i]][1] + '</p></div>';
    }
    show(0);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(function () { show((i + 1) % KEYS.length); }, 2600);
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();

/* bij draaien/verkleinen opnieuw tekenen */
var rzT; addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(function () { document.querySelectorAll('.jr').forEach(function (el) { if (el._jr) render(el, el._jr); }); }, 200); });
window.ZJ = { KEYS: KEYS, TXT: TXT, render: render, phaseOf: phaseOf };
})();
