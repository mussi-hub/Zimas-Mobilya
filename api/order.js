const C = require('../lib/core');
const M = require('../lib/mails');
const { CATALOG } = require('../lib/catalog');
const METHODS = ['card', 'sepa', 'paypal'];
/* totaal ook voor oudere orders (zonder prijzen) uit de catalogus halen */
function orderTotal(o) {
  if (o.total) return o.total;
  const items = o.items && o.items.length ? o.items : [{ model: o.model, type: 'sofa', qty: o.sets }];
  return items.reduce((n, i) => { const c = CATALOG.find((x) => x.name === i.model && x.type === (i.type || 'sofa')) || CATALOG.find((x) => x.name === i.model); return n + (c ? c.price * (i.qty || 1) : 0); }, 0);
}

const N = C.KEYS.length; /* 9 stappen; cur === 9 betekent: geleverd */
const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 1000);
const okUrl = (u) => /^https:\/\/[^\s"'<>]+$/i.test(u) || /^\/api\/photo\?id=[a-f0-9]{16}$/.test(u) ? u : '';
const photoList = (b) => [].concat(Array.isArray(b.photos) ? b.photos : [], b.photo ? [b.photo] : []).slice(0, 8).map((u) => okUrl(clean(u, 400))).filter(Boolean);

module.exports = C.guard(async (req, res) => {
  if (req.method !== 'POST') return C.send(res, 405, { error: 'method' });
  const s = C.readSession(req);
  if (!s) return C.send(res, 401, { error: 'login' });
  const b = req.body || {};
  const o = await C.getOrder(clean(b.id, 20));
  if (!o) return C.send(res, 404, { error: 'order' });
  const zimas = s.role === 'zimas';
  if (!C.canSee(s, o)) return C.send(res, 403, { error: 'role' });
  const now = new Date().toISOString(), t = C.today();
  let mail = null;

  switch (b.action) {
    /* ---------- klant ---------- */
    case 'approve': {
      if (zimas || !o.needsApproval) return C.send(res, 400, { error: 'state' });
      o.needsApproval = false; o.approvedOn = t; o.dates[0] = t; o.cur = 1;
      o.msgs.push({ from: 'zimas', at: now, auto: 'approved' });
      await C.saveOrder(o); mail = await M.toZimas(req, o, 'approve');
      break;
    }
    case 'change': {
      if (zimas) return C.send(res, 403, { error: 'role' });
      const field = clean(b.field, 20), text = clean(b.text, 1000);
      if (!(field in C.FIELDS) || o.cur >= C.FIELDS[field] || !text) return C.send(res, 400, { error: 'locked' });
      const item = (o.items || [])[parseInt(b.item, 10)] ? parseInt(b.item, 10) : null;
      const TY = { corner: ' (corner sofa)', chair: ' (chair)' };
      const itemName = item != null ? o.items[item].model + (TY[o.items[item].type] || '') + ' ×' + o.items[item].qty : '';
      o.msgs.push({ id: 'c' + Date.now(), from: 'klant', at: now, kind: 'change', field, text, item, itemName, status: 'pending' });
      await C.saveOrder(o); mail = await M.toZimas(req, o, 'change', { field, text, itemName });
      break;
    }
    case 'message': {
      const text = clean(b.text, 1000); if (!text) return C.send(res, 400, { error: 'text' });
      o.msgs.push({ from: zimas ? 'zimas' : 'klant', at: now, text });
      await C.saveOrder(o);
      mail = zimas ? await M.toCustomer(req, o, 'msg', { text }) : await M.toZimas(req, o, 'msg', { text });
      break;
    }
    /* ---------- Zimas ---------- */
    case 'advance': {
      if (!zimas) return C.send(res, 403, { error: 'role' });
      if (o.cur >= N) return C.send(res, 400, { error: 'done' });
      /* notitie en foto horen bij de stap die nu wordt afgerond */
      const done = Math.min(o.cur, N - 1);
      const note = clean(b.note, 500), photos = photoList(b);
      if (note) o.notes[done] = note;
      if (photos.length) o.photos[done] = (o.photos[done] || []).concat(photos);
      /* V2: één klik = hele fase afronden; alle stappen van de fase krijgen de datum */
      const ph = C.PH[C.phaseOf(o.cur)];
      for (let k = o.cur; k <= ph[ph.length - 1]; k++) o.dates[k] = t;
      o.cur = ph[ph.length - 1] + 1; o.needsApproval = false; if (!o.approvedOn) o.approvedOn = t;
      await C.saveOrder(o); mail = await M.toCustomer(req, o, 'step', { note });
      break;
    }
    case 'back': {
      if (!zimas) return C.send(res, 403, { error: 'role' });
      { const p = C.phaseOf(o.cur); o.cur = p >= C.PH.length ? C.PH[C.PH.length - 1][0] : (p > 0 ? C.PH[p - 1][0] : 0); }
      if (o.cur === 0) { o.needsApproval = true; o.approvedOn = null; }
      await C.saveOrder(o);
      break;
    }
    case 'update': {
      if (!zimas) return C.send(res, 403, { error: 'role' });
      const step = Math.max(0, Math.min(N - 1, parseInt(b.step, 10) || 0));
      const note = clean(b.note, 500), photos = photoList(b);
      if (note) o.notes[step] = note;
      if (photos.length) o.photos[step] = (o.photos[step] || []).concat(photos);
      await C.saveOrder(o);
      break;
    }
    case 'plan': {
      if (!zimas) return C.send(res, 403, { error: 'role' });
      const re = /^\d{4}-\d{2}-\d{2}$/;
      if (re.test(b.load || '')) o.load = b.load;
      if (re.test(b.deliver || '')) o.deliver = b.deliver;
      await C.saveOrder(o); mail = await M.toCustomer(req, o, 'plan');
      break;
    }
    case 'answer': {
      if (!zimas) return C.send(res, 403, { error: 'role' });
      const m = o.msgs.find((x) => x.id === b.changeId && x.kind === 'change');
      if (!m) return C.send(res, 404, { error: 'change' });
      m.status = 'answered'; m.decision = b.decision === 'ok' ? 'ok' : 'no';
      const text = clean(b.text, 800), cost = clean(b.cost, 60);
      o.msgs.push({ from: 'zimas', at: now, kind: 'answer', ref: m.id, decision: m.decision, text, cost });
      await C.saveOrder(o); mail = await M.toCustomer(req, o, 'answer', { request: (m.itemName ? m.itemName + ' – ' : '') + C.FIELD_NAMES[C.MAIL_LANG() === 'auto' ? (o.lang || 'de') : (C.FIELD_NAMES[C.MAIL_LANG()] ? C.MAIL_LANG() : 'en')][m.field] + ': ' + m.text, decision: m.decision, text, cost });
      break;
    }
    case 'payreq': {
      if (!zimas) return C.send(res, 403, { error: 'role' });
      if (o.payment) return C.send(res, 400, { error: 'paid', message: 'Already paid.' });
      o.total = orderTotal(o);
      if (!o.total) return C.send(res, 400, { error: 'price', message: 'No price known for this order.' });
      o.payReq = { count: ((o.payReq && o.payReq.count) || 0) + 1, last: now };
      await C.saveOrder(o); mail = await M.toCustomer(req, o, o.payReq.count > 1 ? 'payreminder' : 'payreq');
      break;
    }
    case 'pay': {
      if (zimas) return C.send(res, 403, { error: 'role' });
      if (o.payment) return C.send(res, 400, { error: 'paid' });
      if (!METHODS.includes(b.method)) return C.send(res, 400, { error: 'method' });
      o.total = orderTotal(o);
      o.payment = { method: b.method, amount: o.total, paidAt: now, ref: 'PAY-' + require('crypto').randomBytes(3).toString('hex').toUpperCase(), test: true };
      o.msgs.push({ from: 'klant', at: now, auto: 'paid' });
      await C.saveOrder(o);
      mail = await M.toZimas(req, o, 'paid');
      await M.toCustomer(req, o, 'receipt');
      break;
    }
    case 'review': {
      if (zimas) return C.send(res, 403, { error: 'role' });
      if (o.cur < N) return C.send(res, 400, { error: 'notdelivered' });
      const stars = Math.max(1, Math.min(5, parseInt(b.stars, 10) || 0));
      o.review = { stars, text: clean(b.text, 1000), at: now };
      await C.saveOrder(o);
      mail = await M.toZimas(req, o, 'review');
      break;
    }
    case 'delete': {
      if (!zimas) return C.send(res, 403, { error: 'role' });
      await C.db().del('order:' + o.id); await C.db().srem('orders', o.id);
      return C.send(res, 200, { deleted: o.id });
    }
    default: return C.send(res, 400, { error: 'action' });
  }
  return C.send(res, 200, { order: o, mail });
});
