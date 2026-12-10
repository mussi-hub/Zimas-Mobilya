const crypto = require('crypto');
const C = require('../lib/core');
const M = require('../lib/mails');
const { BY_ID } = require('../lib/catalog');
const ZP = require('../assets/pricing.js');

const PLAN = [0, 4, 9, 14, 18, 21, 23, 25, 27]; /* geplande einddatum per stap, in dagen na vandaag */
const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const METHODS = ['card', 'sepa', 'paypal'];

/* Items worden altijd op de server uit de catalogus opgebouwd (prijs en foto niet vanuit de browser). */
function buildItems(raw, lang) {
  return (Array.isArray(raw) ? raw : []).slice(0, 20).map((i) => {
    const c = BY_ID[i && i.id];
    if (!c) return null;
    const qty = Math.max(1, Math.min(999, parseInt(i.qty, 10) || 1));
    /* definitief ontwerp: eigen maat per element, extra's en stoftoeslag – prijs altijd op de server berekend */
    const color = str(i.color, 60);
    const opts = { color, size: i.size && typeof i.size === 'object' ? i.size : {}, extras: i.extras };
    const r = ZP.calc(c, opts);
    const pieces = c.pieces.map((p) => (r.sizes[p[0]] ? [p[0], ZP.newWidth(p[1], r.sizes[p[0]])] : p));
    return { id: c.id, model: c.name, type: c.type, img: c.img, drawing: c.drawing, fabric: c.fabric, pieces, price: r.unit, qty,
      color, size: r.sizes, extras: r.extraSel, custom: r.custom,
      priceParts: { base: r.base, fabric: r.fabric, size: r.size, extras: r.extras },
      extra: ZP.describe(c, opts, lang), lineTotal: ZP.lineTotal(c, opts, qty) };
  }).filter(Boolean);
}

module.exports = C.guard(async (req, res) => {
  const s = C.readSession(req);
  if (!s) return C.send(res, 401, { error: 'login' });

  if (req.method === 'GET') {
    let orders = await C.listOrders();
    if (s.role !== 'zimas') orders = orders.filter((o) => C.canSee(s, o));
    const out = { orders };
    if (s.role === 'zimas') out.maillog = ((await C.db().lrange('maillog', 0, 49)) || []).map((x) => (typeof x === 'string' ? JSON.parse(x) : x));
    return C.send(res, 200, out);
  }
  if (req.method !== 'POST') return C.send(res, 405, { error: 'method' });

  const b = req.body || {};
  const lang0 = ['de', 'tr', 'en'].includes(b.lang) ? b.lang : 'de';
  const items = buildItems(b.items, lang0);
  if (!items.length) return C.send(res, 400, { error: 'items', message: 'Geen modellen in de bestelling.' });
  const total = Math.round(items.reduce((n, i) => n + i.lineTotal, 0) * 100) / 100;
  const isCustomer = s.role !== 'zimas';
  let customerName = str(b.customerName, 80);
  /* wie is de klant: zelf ingelogd, of door Zimas gekozen goedgekeurde klant */
  const custEmail = isCustomer ? s.email : String(b.customer || '').toLowerCase().trim();
  const cust = custEmail && custEmail !== C.KLANT() ? await C.customerOf(custEmail) : null;
  if (!isCustomer && custEmail && custEmail !== C.KLANT() && !cust) return C.send(res, 400, { error: 'customer' });
  if (isCustomer) {
    /* klant bestelt zelf: bedrijfsnaam uit aanvraag of eerdere bestellingen */
    const prev = (await C.listOrders()).find((o) => C.canSee(s, o) && o.customerName);
    customerName = customerName || (cust && cust.company) || (prev && prev.customerName) || 'Kunde';
    if (!b.confirm) return C.send(res, 400, { error: 'confirm' });
    if (!METHODS.includes(b.method)) return C.send(res, 400, { error: 'method' });
  }

  const n = await C.db().incr('orderseq');
  const t = C.today();
  /* afwijkende maat vertraagt de productie (expertinterview): ca. een week later laden */
  const late = items.some((i) => i.custom) ? ZP.EXTRA_DAYS : 0;
  const dates = PLAN.map((d, k) => C.addDays(t, d + (k > 0 ? late : 0)));
  const o = {
    id: 'ZT-' + String(1000 + n),
    customer: cust ? cust.email : C.KLANT(), own: !!cust,
    customerName: customerName || (cust && cust.company) || 'Testkunde GmbH',
    lang: ['de', 'tr', 'en'].includes(b.lang) ? b.lang : (cust && cust.lang) || 'de',
    source: isCustomer ? 'portal' : 'zimas',
    items,
    model: items.map((i) => i.model + (i.type === 'corner' ? ' (L)' : i.type === 'chair' ? ' (S)' : '')).join(' + ').slice(0, 120),
    img: items[0].img,
    sets: items.reduce((k, i) => k + i.qty, 0),
    fabric: [...new Set(items.map((i) => i.fabric))].join(', ').slice(0, 120),
    total, currency: 'EUR', custom: late > 0,
    /* klant heeft bij het afrekenen al alles bevestigd; door Zimas aangemaakte orders wachten op vrijgave */
    cur: 0, needsApproval: !isCustomer, approvedOn: isCustomer ? t : null,
    dates, load: dates[7], deliver: C.addDays(dates[7], 6),
    photos: {}, notes: {}, msgs: [], createdAt: new Date().toISOString()
  };
  if (isCustomer) {
    /* Zimas werkt niet met aanbetaling: altijd het volledige bedrag */
    o.payment = { method: b.method, amount: total, paidAt: new Date().toISOString(), ref: 'PAY-' + crypto.randomBytes(3).toString('hex').toUpperCase(), test: true };
    o.msgs.push({ from: 'klant', at: o.createdAt, auto: 'ordered' });
  }
  await C.saveOrder(o);
  const mails = [];
  if (isCustomer) {
    mails.push(await M.toZimas(req, o, 'neworder'));
    mails.push(await M.toCustomer(req, o, 'paid'));
  } else mails.push(await M.toCustomer(req, o, 'created'));
  return C.send(res, 200, { order: o, mail: mails.find((m) => !m.ok) || mails[0] });
});
