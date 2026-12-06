const C = require('../lib/core');
const M = require('../lib/mails');

const PLAN = [0, 4, 9, 14, 18, 21, 23, 25, 27]; /* geplande einddatum per stap, in dagen na vandaag */

module.exports = C.guard(async (req, res) => {
  const s = C.readSession(req);
  if (!s) return C.send(res, 401, { error: 'login' });

  if (req.method === 'GET') {
    let orders = await C.listOrders();
    if (s.role !== 'zimas') orders = orders.filter((o) => o.customer === s.email);
    const out = { orders };
    if (s.role === 'zimas') out.maillog = ((await C.db().lrange('maillog', 0, 49)) || []).map((x) => (typeof x === 'string' ? JSON.parse(x) : x));
    return C.send(res, 200, out);
  }

  if (req.method === 'POST') {
    if (s.role !== 'zimas') return C.send(res, 403, { error: 'role' });
    const b = req.body || {};
    const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
    const items = (Array.isArray(b.items) ? b.items : []).slice(0, 12).map((i) => ({
      model: str(i.model, 40), type: ['sofa', 'corner', 'chair'].includes(i.type) ? i.type : 'sofa',
      img: /^https:\/\//.test(i.img || '') ? str(i.img, 300) : '', drawing: /^https:\/\//.test(i.drawing || '') ? str(i.drawing, 300) : '',
      qty: Math.max(1, Math.min(999, parseInt(i.qty, 10) || 1)), fabric: str(i.fabric, 40), color: str(i.color, 60), extra: str(i.extra, 200),
      pieces: Array.isArray(i.pieces) ? i.pieces.slice(0, 4).map((p) => [str(p[0], 20), str(p[1], 30)]) : []
    })).filter((i) => i.model);
    if (!items.length) return C.send(res, 400, { error: 'items', message: 'Geen modellen in de bestelling.' });
    const n = await C.db().incr('orderseq');
    const t = C.today();
    const dates = PLAN.map((d) => C.addDays(t, d));
    const o = {
      id: 'ZT-' + String(1000 + n),
      customer: C.KLANT(),
      customerName: String(b.customerName || 'Testkunde GmbH').slice(0, 80),
      lang: ['de', 'tr', 'en'].includes(b.lang) ? b.lang : 'de',
      items,
      model: items.map((i) => i.model + (i.type === 'corner' ? ' (L)' : i.type === 'chair' ? ' (S)' : '')).join(' + ').slice(0, 120),
      img: items[0].img,
      sets: items.reduce((n, i) => n + i.qty, 0),
      fabric: [...new Set(items.map((i) => i.fabric).filter(Boolean))].join(', ').slice(0, 120),
      cur: 0, needsApproval: true, approvedOn: null,
      dates, load: b.load || dates[7], deliver: b.deliver || C.addDays(dates[7], 6),
      photos: {}, notes: {}, msgs: [], createdAt: new Date().toISOString()
    };
    await C.saveOrder(o);
    const mail = await M.toCustomer(req, o, 'created');
    return C.send(res, 200, { order: o, mail });
  }
  return C.send(res, 405, { error: 'method' });
});
