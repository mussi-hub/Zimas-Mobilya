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
    const n = await C.db().incr('orderseq');
    const t = C.today();
    const dates = PLAN.map((d) => C.addDays(t, d));
    const o = {
      id: 'ZT-' + String(1000 + n),
      customer: C.KLANT(),
      customerName: String(b.customerName || 'Testkunde GmbH').slice(0, 80),
      lang: ['de', 'tr', 'en'].includes(b.lang) ? b.lang : 'de',
      model: String(b.model || 'Rolex').slice(0, 40),
      img: String(b.img || '').slice(0, 300),
      drawing: String(b.drawing || '').slice(0, 300),
      sets: Math.max(1, Math.min(999, parseInt(b.sets, 10) || 1)),
      fabric: String(b.fabric || '').slice(0, 40),
      color: String(b.color || '').slice(0, 60),
      legs: String(b.legs || '').slice(0, 60),
      extra: String(b.extra || '').slice(0, 200),
      pieces: Array.isArray(b.pieces) ? b.pieces.slice(0, 6).map((p) => [String(p[0]).slice(0, 20), parseInt(p[1], 10) || 0, String(p[2]).slice(0, 30)]) : [],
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
