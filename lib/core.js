/* Gedeelde backend-logica voor het testportaal: opslag (Upstash Redis), mail (Gmail), sessies. */
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { Redis } = require('@upstash/redis');

const env = (k) => (process.env[k] || '').trim();
/* Taal van alle mails: 'en' (standaard, voor demo/docenten), 'tr', 'de' of 'auto' (= taal van de order) */
const MAIL_LANG = () => (env('MAIL_LANG') || 'en').toLowerCase();
const KLANT = () => env('KLANT_EMAIL').toLowerCase();
const ZIMAS = () => env('ZIMAS_EMAIL').toLowerCase();

/* Vercel zet de Upstash-variabelen soms met een prefix (bv. STORAGE_KV_REST_API_URL); zoek ze daarom op naam-einde. */
function dbCreds() {
  const keys = Object.keys(process.env);
  const find = (re, not) => { const k = keys.find((x) => re.test(x) && !(not && not.test(x))); return k ? env(k) : ''; };
  return {
    url: env('UPSTASH_REDIS_REST_URL') || env('KV_REST_API_URL') || find(/(REST_API_URL|REDIS_REST_URL)$/),
    token: env('UPSTASH_REDIS_REST_TOKEN') || env('KV_REST_API_TOKEN') || find(/(REST_API_TOKEN|REDIS_REST_TOKEN)$/, /READ_ONLY/)
  };
}
let _redis;
function db() {
  if (_redis) return _redis;
  const { url, token } = dbCreds();
  if (!url || !token) throw new Error('DB_NOT_CONFIGURED');
  _redis = new Redis({ url, token });
  return _redis;
}

/* ---------- sessie (ondertekende cookie) ---------- */
function secret() { return env('SESSION_SECRET') || crypto.createHash('sha256').update('zimas|' + env('GMAIL_APP_PASSWORD') + '|' + env('GMAIL_USER')).digest('hex'); }
function sign(v) { return crypto.createHmac('sha256', secret()).update(v).digest('base64url'); }
function makeSession(email, role) {
  const v = Buffer.from(JSON.stringify({ e: email, r: role, x: Date.now() + 7 * 864e5 })).toString('base64url');
  return v + '.' + sign(v);
}
function readSession(req) {
  const m = (req.headers.cookie || '').match(/(?:^|;\s*)zt=([^;]+)/);
  if (!m) return null;
  const [v, s] = m[1].split('.');
  if (!v || !s || sign(v) !== s) return null;
  try { const o = JSON.parse(Buffer.from(v, 'base64url').toString()); return o.x > Date.now() ? { email: o.e, role: o.r } : null; } catch (e) { return null; }
}
/* inloglink in mails: ondertekend, 7 dagen geldig, alleen voor het adres waar de mail heen ging */
function magicToken(email) {
  const v = Buffer.from(JSON.stringify({ m: email.toLowerCase(), x: Date.now() + 7 * 864e5 })).toString('base64url');
  return v + '.' + sign('magic|' + v);
}
function readMagic(tok) {
  const [v, s] = String(tok || '').split('.');
  if (!v || !s || sign('magic|' + v) !== s) return null;
  try { const o = JSON.parse(Buffer.from(v, 'base64url').toString()); return o.x > Date.now() ? o.m : null; } catch (e) { return null; }
}
/* Google-reviewlink: zet GOOGLE_REVIEW_URL in Vercel op de directe link uit het Google Bedrijfsprofiel; anders opent Google Maps op ZİMAS */
function reviewUrl() { return env('GOOGLE_REVIEW_URL') || 'https://www.google.com/maps/place/Zimas+Mobilya/@38.751726,35.3610897,17z/data=!4m8!3m7!1s0x152b0936fae90ad1:0xa235fd8941613027!8m2!3d38.751726!4d35.36367!9m1!1b1!16s%2Fg%2F11j65rvw3g'; }
function portalLink(req, email, path) { return baseUrl(req) + '/api/auth?magic=' + magicToken(email) + '&to=' + encodeURIComponent(path); }
function roleFor(email) {
  email = (email || '').toLowerCase().trim();
  if (email && email === ZIMAS()) return 'zimas';
  if (email && email === KLANT()) return 'klant';
  return null;
}

/* goedgekeurde klanten (via aanvraag) staan in Redis; KLANT_EMAIL blijft de vaste testklant */
async function customerOf(email) { email = (email || '').toLowerCase().trim(); if (!email) return null; const c = await db().get('cust:' + email); return c ? (typeof c === 'string' ? JSON.parse(c) : c) : null; }
async function roleOf(email) { return roleFor(email) || ((await customerOf(email)) ? 'klant' : null); }
/* eigen orders (own) horen bij een goedgekeurde klant; de rest bij de vaste testklant */
function mailTo(o) { return o.own ? o.customer : (KLANT() || o.customer); }
function canSee(s, o) { if (s.role === 'zimas') return true; return o.own ? o.customer === s.email : s.email === KLANT(); }

/* ---------- stappen ---------- */
const KEYS = ['order', 'cutting', 'frame', 'upholstery', 'assembly', 'finished', 'qc', 'ready', 'transit'];
const STEP = {
  de: ['Bestellung eingegangen', 'Holz zuschneiden', 'Gestell bauen', 'Polstern & Beziehen', 'Montage', 'Fertig', 'Qualitätskontrolle', 'Bereit für den Transport', 'Unterwegs'],
  tr: ['Sipariş alındı', 'Ahşap kesimi', 'İskelet yapımı', 'Döşeme', 'Montaj', 'Hazır', 'Kalite kontrol', 'Sevkiyata hazır', 'Yolda'],
  en: ['Order received', 'Wood cutting', 'Frame building', 'Upholstery', 'Assembly', 'Finished', 'Quality check', 'Ready for transport', 'On the way']
};
/* V2: klant ziet 5 fases; intern blijven 9 stappen (bestaande orders blijven geldig) */
const PH = [[0], [1, 2, 3, 4], [5, 6], [7], [8]];
const PHASE = {"de": [["Bestellung & Freigabe", "Ihre Bestellung ist da. Sie prüfen Maße und Stoff und geben alles frei – erst dann startet die Produktion."], ["Produktion", "Gestell, Polsterung, Bezug und Montage in unserer Fabrik in Kayseri – mit Fotos aus der Werkstatt."], ["Qualitätskontrolle", "Wir prüfen Maße, Nähte, Stoff und Stabilität jedes Teils. Sie sehen ein Foto des fertigen Produkts."], ["Verpackt & bereit", "Transportsicher verpackt und bereit zur Verladung in den LKW."], ["Verladen & unterwegs", "Ihre Möbel sind im LKW auf dem Weg zu Ihnen."]], "tr": [["Sipariş ve onay", "Siparişiniz geldi. Ölçüleri ve kumaşı kontrol edip onaylarsınız – üretim ancak bundan sonra başlar."], ["Üretim", "İskelet, sünger, döşeme ve montaj Kayseri’deki fabrikamızda – atölyeden fotoğraflarla."], ["Kalite kontrol", "Her parçanın ölçüsünü, dikişini, kumaşını ve sağlamlığını kontrol ederiz. Bitmiş ürünün fotoğrafını görürsünüz."], ["Paketlendi, hazır", "Taşımaya uygun paketlendi ve tıra yüklenmeye hazır."], ["Yüklendi, yolda", "Mobilyalarınız tırda, size doğru yolda."]], "en": [["Order & approval", "Your order is in. You check dimensions and fabric and approve them – only then does production start."], ["Production", "Frame, foam, upholstery and assembly in our factory in Kayseri – with photos from the workshop."], ["Quality check", "We check the dimensions, seams, fabric and stability of every piece. You see a photo of the finished product."], ["Packed & ready", "Packed for transport and ready to be loaded onto the truck."], ["Loaded & on the way", "Your furniture is on the truck, on its way to you."]]};
function phaseOf(cur) { if (cur >= KEYS.length) return PH.length; for (let p = 0; p < PH.length; p++) if (PH[p].indexOf(cur) >= 0) return p; return 0; }
function phaseName(lang, cur) { const L = PHASE[lang] || PHASE.en; return L[Math.min(phaseOf(cur), PH.length - 1)][0]; }
/* veld blijft wijzigbaar zolang cur < waarde */
const FIELDS = { qty: 1, dims: 1, fabric: 3, color: 3, legs: 4, delivery: 8, other: 8 };
const FIELD_NAMES = {
  de: { fabric: 'Stoff', color: 'Stoff (Kartela)', qty: 'Anzahl', dims: 'Maße', legs: 'Füße', delivery: 'Lieferung / Adresse', other: 'Sonstiges' },
  tr: { fabric: 'Kumaş', color: 'Kumaş (kartela)', qty: 'Adet', dims: 'Ölçüler', legs: 'Ayaklar', delivery: 'Teslimat / adres', other: 'Diğer' },
  en: { fabric: 'Fabric', color: 'Fabric (swatch card)', qty: 'Quantity', dims: 'Dimensions', legs: 'Legs', delivery: 'Delivery / address', other: 'Other' }
};

/* ---------- mail ---------- */
let _tx;
function transport() {
  if (_tx) return _tx;
  if (!env('GMAIL_USER') || !env('GMAIL_APP_PASSWORD')) throw new Error('MAIL_NOT_CONFIGURED');
  _tx = nodemailer.createTransport({ service: 'gmail', auth: { user: env('GMAIL_USER'), pass: env('GMAIL_APP_PASSWORD').replace(/\s+/g, '') } });
  return _tx;
}
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const DONE_TXT = { de: 'Geliefert', tr: 'Teslim edildi', en: 'Delivered' };
function progressBar(cur, lang) {
  const names = (PHASE[lang] || PHASE.en).map((x) => x[0]), done = cur >= KEYS.length, P = phaseOf(cur), NP = PH.length;
  return '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:18px 0 6px"><tr>' + names.map((n, i) => {
    const bg = done ? '#2f7d4f' : i < P ? '#182446' : i === P ? '#5a6a9a' : '#e3d6c6';
    return '<td style="height:8px;background:' + bg + ';border-right:3px solid #ffffff"></td>';
  }).join('') + '</tr></table><p style="margin:0 0 18px;font-size:13px;color:' + (done ? '#2f7d4f' : '#85756a') + '">' + (done ? '<b>&#10003; ' + esc(DONE_TXT[lang] || DONE_TXT.en) + '</b> · ' + NP + '/' + NP : (P + 1) + '/' + NP + ' · ' + esc(names[P])) + '</p>';
}

/* tijdlijn met alle stappen, afgevinkt met datum */
function stepsBlock(o, lang) {
  const names = (PHASE[lang] || PHASE.en).map((x) => x[0]), N = KEYS.length, P = phaseOf(o.cur);
  return '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:4px 0 20px;font-size:14px">' + names.map((n, i) => {
    const d = i < P, c = i === P && o.cur < N;
    const dot = d ? '<span style="display:inline-block;width:22px;height:22px;line-height:22px;border-radius:50%;background:' + (o.cur >= N ? '#2f7d4f' : '#182446') + ';color:#fff;text-align:center;font-size:12px">&#10003;</span>'
      : c ? '<span style="display:inline-block;width:18px;height:18px;border-radius:50%;border:2px solid #182446;background:#dfe4f2"></span>'
      : '<span style="display:inline-block;width:18px;height:18px;border-radius:50%;border:2px solid #e3d6c6"></span>';
    const last = PH[i][PH[i].length - 1], date = d && o.dates && o.dates[last] ? fmt(o.dates[last], lang) : '';
    return '<tr><td style="width:34px;padding:4px 0;vertical-align:middle">' + dot + '</td><td style="padding:4px 0;color:' + (d || c ? '#2b221c' : '#a89a8e') + (c ? ';font-weight:bold' : '') + '">' + esc(n) + '</td><td style="padding:4px 0;text-align:right;color:#85756a;font-size:12px">' + date + '</td></tr>';
  }).join('') + '</table>';
}

function layout({ title, intro, rows, photo, button, link, cur, lang, foot, company, kicker, blocks }) {
  return `<!doctype html><html><body style="margin:0;background:#f5f2ed;font-family:Arial,Helvetica,sans-serif;color:#2b221c">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f2ed;padding:24px 0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#182446;padding:22px 30px;color:#f5f2ed;font-family:Georgia,serif;font-size:26px;letter-spacing:6px">ZİMAS</td></tr>
<tr><td style="padding:30px">
${kicker ? `<p style="margin:0 0 6px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#85756a">${esc(kicker)}</p>` : ''}
${company ? `<p style="margin:0 0 4px;font-family:Georgia,serif;font-size:30px;line-height:1.15;color:#182446">${esc(company)}</p>` : ''}
<h1 style="font-family:Georgia,serif;font-weight:normal;font-size:${company ? 20 : 26}px;margin:0 0 12px;color:#2b221c">${esc(title)}</h1>
<p style="font-size:15px;line-height:1.6;margin:0 0 6px;color:#4a3e35">${intro}</p>
${cur != null ? progressBar(cur, lang) : ''}
${blocks || ''}
${photo ? `<img src="${esc(photo)}" alt="" width="540" style="display:block;width:100%;max-width:540px;border-radius:10px;margin:8px 0 18px">` : ''}
${rows && rows.length ? '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;font-size:14px;margin:6px 0 20px">' + rows.map(([k, v]) => `<tr><td style="padding:7px 12px 7px 0;color:#85756a;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:7px 0;border-bottom:1px solid #eee7dc">${v}</td></tr>`).join('') + '</table>' : ''}
${button ? `<a href="${esc(link)}" style="display:inline-block;background:#182446;color:#ffffff;text-decoration:none;padding:13px 26px;border-radius:999px;font-size:14px">${esc(button)}</a>` : ''}
</td></tr>
<tr><td style="padding:18px 30px;background:#f5f2ed;font-size:11.5px;color:#85756a">${foot || 'ZİMAS Mobilya · Kayseri OSB, 38070 Melikgazi / Kayseri · +90 352 503 19 05'}</td></tr>
</table></td></tr></table></body></html>`;
}

/* Foto's als JPG in de mail zelf meesturen (cid): WebP en externe links worden door veel mailprogramma's (Outlook) niet getoond. */
function jpgUrl(src, w) {
  const clean = src.replace(/^https?:\/\//, '');
  return 'https://images.weserv.nl/?url=' + encodeURIComponent(clean) + '&w=' + (w || 600) + '&output=jpg&q=80&bg=ffffff';
}
async function fetchJpg(src, ms) {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(jpgUrl(src, 640), { signal: ctl.signal });
    if (!r.ok) return null;
    return Buffer.from(await r.arrayBuffer());
  } catch (e) { return null; } finally { clearTimeout(tm); }
}
/* Alle foto's tegelijk ophalen (max. 4 s); wat niet lukt blijft een gewone link. */
async function loadPhoto(src) {
  const id = (src.match(/\/api\/photo\?id=([a-f0-9]+)/) || [])[1];
  if (!id) return null;
  try { const b = await db().get('photo:' + id); return b ? Buffer.from(String(b), 'base64') : null; } catch (e) { return null; }
}
async function inlineImages(html) {
  const srcs = [...new Set((html.match(/<img[^>]*?src="((?:https:\/\/|\/api\/photo)[^"]+)"/g) || []).map((m) => m.match(/src="([^"]+)"/)[1]))];
  const bufs = await Promise.all(srcs.map((src) => (src.indexOf('/api/photo') === 0 ? loadPhoto(src) : fetchJpg(src, 4000))));
  const attachments = [], cids = {};
  srcs.forEach((src, i) => { if (bufs[i]) { cids[src] = 'img' + i + '@zimas'; attachments.push({ filename: 'foto-' + (i + 1) + '.jpg', content: bufs[i], cid: cids[src], contentType: 'image/jpeg' }); } });
  const out = html.replace(/(<img[^>]*?src=")((?:https:\/\/|\/api\/photo)[^"]+)"/g, (m, pre, src) => cids[src] ? pre + 'cid:' + cids[src] + '"' : m);
  return { html: out, attachments };
}

/* platte-tekstversie naast HTML: helpt tegen spamfilters */
function toText(html) {
  return html.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '$2: $1')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|tr|h1|table|div)>/gi, '\n').replace(/<\/td>/gi, '  ').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n+/g, '\n\n').trim();
}

async function sendMail(to, subject, htmlBody, kind) {
  const entry = { to, subject, kind: kind || '', at: new Date().toISOString(), ok: true };
  try {
    const { html, attachments } = await inlineImages(htmlBody);
    try {
      await transport().sendMail({ from: `"ZİMAS Mobilya" <${env('GMAIL_USER')}>`, replyTo: env('GMAIL_USER'), to, subject, html, text: toText(htmlBody), attachments });
    } catch (imgErr) {
      /* lukt het ophalen van een foto niet, dan toch de mail versturen (met gewone links) */
      if (!attachments.length) throw imgErr;
      await transport().sendMail({ from: `"ZİMAS Mobilya" <${env('GMAIL_USER')}>`, replyTo: env('GMAIL_USER'), to, subject, html: htmlBody, text: toText(htmlBody) });
      entry.note = 'zonder ingesloten foto\'s';
    }
  } catch (e) {
    entry.ok = false; entry.error = String(e.message || e).slice(0, 160);
  }
  try { await db().lpush('maillog', JSON.stringify(entry)); await db().ltrim('maillog', 0, 49); } catch (e) {}
  return entry;
}

/* ---------- orders ---------- */
async function getOrder(id) { const o = await db().get('order:' + id); return o ? (typeof o === 'string' ? JSON.parse(o) : o) : null; }
async function saveOrder(o) { o.updatedAt = new Date().toISOString(); await db().set('order:' + o.id, JSON.stringify(o)); await db().sadd('orders', o.id); return o; }
async function listOrders() {
  const ids = (await db().smembers('orders')) || [];
  const list = await Promise.all(ids.map(getOrder));
  return list.filter(Boolean).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}
function today() { return new Date().toISOString().slice(0, 10); }
function addDays(iso, n) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function fmt(iso, lang) {
  if (!iso) return '–';
  return new Date(iso + 'T12:00:00Z').toLocaleDateString(lang === 'tr' ? 'tr-TR' : lang === 'en' ? 'en-GB' : 'de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function baseUrl(req) { return 'https://' + (req.headers['x-forwarded-host'] || req.headers.host); }

function send(res, code, obj) { res.status(code).setHeader('Cache-Control', 'no-store'); res.json(obj); }
function guard(fn) {
  return async (req, res) => {
    try { await fn(req, res); }
    catch (e) {
      const m = String(e.message || e);
      if (m === 'DB_NOT_CONFIGURED') return send(res, 503, { error: 'db', message: 'Database (Upstash) is nog niet gekoppeld in Vercel.' });
      if (m === 'MAIL_NOT_CONFIGURED') return send(res, 503, { error: 'mail', message: 'GMAIL_USER / GMAIL_APP_PASSWORD ontbreken in Vercel.' });
      console.error(e); send(res, 500, { error: 'server', message: m.slice(0, 200) });
    }
  };
}

module.exports = { PH, PHASE, phaseOf, phaseName, customerOf, roleOf, mailTo, canSee, reviewUrl, stepsBlock, magicToken, readMagic, portalLink, MAIL_LANG, dbCreds, env, KLANT, ZIMAS, db, makeSession, readSession, roleFor, KEYS, STEP, FIELDS, FIELD_NAMES, layout, sendMail, esc, getOrder, saveOrder, listOrders, today, addDays, fmt, baseUrl, send, guard };
