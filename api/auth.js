const crypto = require('crypto');
const C = require('../lib/core');

async function withCompany(u) {
  if (!u || u.role === 'zimas') return u;
  try { const a = await C.db().get('app:' + u.email); const o = typeof a === 'string' ? JSON.parse(a) : a; if (o && o.company) return Object.assign({}, u, { company: o.company }); } catch (e) {}
  return u;
}

module.exports = C.guard(async (req, res) => {
  if (req.method === 'GET' && req.query && req.query.magic) {
    const email = C.readMagic(req.query.magic), role = email ? await C.roleOf(email) : null;
    const to = /^\/test(\?[\w=&%-]*)?(#[\w-]*)?$/.test(String(req.query.to || '')) ? String(req.query.to) : '/test';
    if (!role) { res.setHeader('Location', '/test?expired=1'); return res.status(302).end(); }
    res.setHeader('Set-Cookie', `zt=${C.makeSession(email, role)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${7 * 86400}`);
    res.setHeader('Location', to);
    return res.status(302).end();
  }
  if (req.method === 'GET') {
    const s = C.readSession(req);
    return C.send(res, 200, { user: await withCompany(s), configured: { mail: !!(C.env('GMAIL_USER') && C.env('GMAIL_APP_PASSWORD')), db: !!(C.dbCreds().url && C.dbCreds().token), accounts: !!(C.KLANT() && C.ZIMAS()) }, reviewUrl: C.reviewUrl() });
  }
  if (req.method !== 'POST') return C.send(res, 405, { error: 'method' });
  const b = req.body || {};
  const email = String(b.email || '').toLowerCase().trim();

  if (b.action === 'logout') {
    res.setHeader('Set-Cookie', 'zt=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
    return C.send(res, 200, { ok: true });
  }

  if (b.action === 'apply') {
    const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
    const a = { email, company: str(b.company, 80), name: str(b.name, 80), country: str(b.country, 40), phone: str(b.phone, 30), msg: str(b.msg, 600), lang: ['de', 'tr', 'en'].includes(b.lang) ? b.lang : 'en' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !a.company || !a.name) return C.send(res, 400, { error: 'fields' });
    if (await C.roleOf(email)) return C.send(res, 200, { ok: true, exists: true });
    const r = C.db();
    if (await r.get('arate:' + email)) return C.send(res, 200, { ok: true });
    await r.set('arate:' + email, 1, { ex: 120 });
    a.status = 'pending'; a.at = new Date().toISOString();
    await r.set('app:' + email, JSON.stringify(a)); await r.sadd('apps', email);
    const m = await require('../lib/mails').applyMails(req, a);
    return C.send(res, 200, { ok: true, mail: m });
  }

  const role = await C.roleOf(email);
  if (b.action === 'request') {
    /* onbekende adressen krijgen hetzelfde antwoord, zodat niet te raden is welke adressen bestaan */
    if (!role) return C.send(res, 200, { ok: true });
    const r = C.db();
    if (await r.get('rate:' + email)) return C.send(res, 429, { error: 'rate', message: 'wait' });
    const code = String(crypto.randomInt(100000, 1000000));
    await r.set('code:' + email, code, { ex: 600 });
    await r.set('rate:' + email, 1, { ex: 45 });
    const ml = C.MAIL_LANG(); const lang = ml === 'auto' ? (role === 'zimas' ? 'tr' : 'de') : (ml === 'tr' ? 'tr' : ml === 'de' ? 'de' : 'en');
    const T = {
      de: ['Ihr Anmeldecode', 'Mit diesem Code melden Sie sich im ZİMAS Kundenportal an. Er ist 10 Minuten gültig.'],
      tr: ['Giriş kodunuz', 'ZİMAS portalına bu kodla giriş yapabilirsiniz. Kod 10 dakika geçerlidir.'],
      en: ['Your sign-in code', 'Use this code to sign in to the ZİMAS portal. It is valid for 10 minutes.']
    }[lang];
    const html = C.layout({ title: T[0], intro: T[1] + `<br><br><span style="font-family:Courier,monospace;font-size:30px;letter-spacing:8px;color:#182446"><b>${code}</b></span>` });
    const m = await C.sendMail(email, `ZİMAS – ${T[0]}: ${code}`, html, 'login');
    if (!m.ok) return C.send(res, 502, { error: 'mail', message: m.error });
    return C.send(res, 200, { ok: true });
  }

  if (b.action === 'verify') {
    if (!role) return C.send(res, 401, { error: 'code' });
    const r = C.db();
    const key = 'code:' + email, tries = 'tries:' + email;
    const n = await r.incr(tries); if (n === 1) await r.expire(tries, 600);
    if (n > 6) return C.send(res, 429, { error: 'rate' });
    const code = await r.get(key);
    if (!code || String(code) !== String(b.code || '').trim()) return C.send(res, 401, { error: 'code' });
    await r.del(key); await r.del(tries);
    res.setHeader('Set-Cookie', `zt=${C.makeSession(email, role)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${7 * 86400}`);
    return C.send(res, 200, { user: await withCompany({ email, role }) });
  }
  return C.send(res, 400, { error: 'action' });
});
