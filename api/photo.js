/* Foto's uploaden (Zimas) en tonen (ingelogde gebruikers). Opslag als JPEG in Upstash. */
const crypto = require('crypto');
const C = require('../lib/core');

const MAX = 900 * 1024; /* na verkleinen in de browser ruim voldoende */

module.exports = C.guard(async (req, res) => {
  const s = C.readSession(req);
  if (!s) return C.send(res, 401, { error: 'login' });

  if (req.method === 'GET') {
    const id = String((req.query && req.query.id) || '').replace(/[^a-f0-9]/g, '');
    const b64 = id && (await C.db().get('photo:' + id));
    if (!b64) return C.send(res, 404, { error: 'photo' });
    const buf = Buffer.from(String(b64), 'base64');
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'private, max-age=604800');
    return res.status(200).end(buf);
  }

  if (req.method === 'POST') {
    if (s.role !== 'zimas') return C.send(res, 403, { error: 'role' });
    const m = String((req.body && req.body.data) || '').match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return C.send(res, 400, { error: 'format', message: 'Alleen JPEG-afbeeldingen.' });
    const size = Math.floor(m[1].length * 3 / 4);
    if (size > MAX) return C.send(res, 413, { error: 'size', message: 'Foto te groot.' });
    const id = crypto.randomBytes(8).toString('hex');
    await C.db().set('photo:' + id, m[1]);
    return C.send(res, 200, { url: '/api/photo?id=' + id });
  }
  return C.send(res, 405, { error: 'method' });
});
