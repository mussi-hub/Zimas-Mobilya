/* Klantaanvragen en goedgekeurde klanten (alleen Zimas). */
const C = require('../lib/core');
const M = require('../lib/mails');
const parse = (x) => (x ? (typeof x === 'string' ? JSON.parse(x) : x) : null);

module.exports = C.guard(async (req, res) => {
  const s = C.readSession(req);
  if (!s || s.role !== 'zimas') return C.send(res, 403, { error: 'role' });
  const r = C.db();
  if (req.method === 'GET') {
    const emails = (await r.smembers('apps')) || [];
    const apps = (await Promise.all(emails.map(async (m) => parse(await r.get('app:' + m))))).filter(Boolean).sort((a, b) => (b.at || '').localeCompare(a.at || ''));
    return C.send(res, 200, { apps, main: C.KLANT() });
  }
  if (req.method !== 'POST') return C.send(res, 405, { error: 'method' });
  const b = req.body || {};
  const email = String(b.email || '').toLowerCase().trim();
  const a = parse(await r.get('app:' + email));
  if (!a) return C.send(res, 404, { error: 'app' });
  const note = String(b.note || '').trim().slice(0, 500);
  if (b.action === 'approve') {
    a.status = 'approved'; a.decidedAt = new Date().toISOString();
    await r.set('cust:' + email, JSON.stringify({ email, company: a.company, name: a.name, country: a.country, lang: a.lang, since: a.decidedAt }));
    await r.set('app:' + email, JSON.stringify(a));
    return C.send(res, 200, { ok: true, mail: await M.decisionMail(req, a, true, note) });
  }
  if (b.action === 'decline') {
    a.status = 'declined'; a.decidedAt = new Date().toISOString();
    await r.del('cust:' + email); await r.set('app:' + email, JSON.stringify(a));
    return C.send(res, 200, { ok: true, mail: await M.decisionMail(req, a, false, note) });
  }
  if (b.action === 'remove') {
    await r.del('cust:' + email); await r.del('app:' + email); await r.srem('apps', email);
    return C.send(res, 200, { ok: true });
  }
  return C.send(res, 400, { error: 'action' });
});
