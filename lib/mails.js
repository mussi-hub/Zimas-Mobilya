/* Mailteksten testportaal. Klantmails in de taal van de order (de/tr/en), Zimas-mails in het Turks. */
const C = require('./core');
const e = C.esc;

const K = {
  de: {
    btn: 'Im Kundenportal ansehen',
    created: ['Neue Bestellung {id} – bitte freigeben', 'Ihre Bestellung', 'Vielen Dank für Ihre Bestellung bei ZİMAS. Bitte prüfen Sie Maße, Stoff und Farbe im Kundenportal und geben Sie die Bestellung frei. Erst danach starten wir die Produktion.'],
    step: ['Bestellung {id}: {step}', 'Neuer Schritt: {step}', 'Ihre Bestellung ist einen Schritt weiter.'],
    plan: ['Bestellung {id}: neue Termine', 'Neue Termine', 'Die Planung Ihrer Bestellung wurde angepasst.'],
    answer: ['Bestellung {id}: Antwort auf Ihre Änderungsanfrage', 'Antwort auf Ihre Anfrage', 'ZİMAS hat Ihre Änderungsanfrage beantwortet.'],
    msg: ['Bestellung {id}: neue Nachricht von ZİMAS', 'Neue Nachricht', 'ZİMAS hat Ihnen eine Nachricht geschickt.'],
    ok: 'Änderung möglich', no: 'Änderung leider nicht möglich', cost: 'Mehrkosten', none: 'keine',
    r: { order: 'Bestellung', model: 'Modell', fabric: 'Stoff', load: 'Geplante Verladung', deliver: 'Lieferung (geschätzt)', note: 'Hinweis', field: 'Ihre Anfrage', reply: 'Antwort', text: 'Nachricht' }
  },
  tr: {
    btn: 'Portalda görüntüle',
    created: ['Yeni sipariş {id} – lütfen onaylayın', 'Siparişiniz', 'ZİMAS’ı tercih ettiğiniz için teşekkürler. Lütfen portalda ölçü, kumaş ve rengi kontrol edip siparişi onaylayın. Üretim ancak onayınızdan sonra başlar.'],
    step: ['Sipariş {id}: {step}', 'Yeni adım: {step}', 'Siparişiniz bir adım ilerledi.'],
    plan: ['Sipariş {id}: yeni tarihler', 'Yeni tarihler', 'Siparişinizin planlaması güncellendi.'],
    answer: ['Sipariş {id}: değişiklik talebinize yanıt', 'Talebinize yanıt', 'ZİMAS değişiklik talebinizi yanıtladı.'],
    msg: ['Sipariş {id}: ZİMAS’tan yeni mesaj', 'Yeni mesaj', 'ZİMAS size bir mesaj gönderdi.'],
    ok: 'Değişiklik mümkün', no: 'Değişiklik maalesef mümkün değil', cost: 'Ek ücret', none: 'yok',
    r: { order: 'Sipariş', model: 'Model', fabric: 'Kumaş', load: 'Planlanan yükleme', deliver: 'Teslimat (tahmini)', note: 'Not', field: 'Talebiniz', reply: 'Yanıt', text: 'Mesaj' }
  },
  en: {
    btn: 'View in the customer portal',
    created: ['New order {id} – please approve', 'Your order', 'Thank you for ordering from ZİMAS. Please check dimensions, fabric and colour in the customer portal and approve your order. Production only starts after your approval.'],
    step: ['Order {id}: {step}', 'New step: {step}', 'Your order has moved one step further.'],
    plan: ['Order {id}: new dates', 'New dates', 'The planning of your order has been updated.'],
    answer: ['Order {id}: reply to your change request', 'Reply to your request', 'ZİMAS has replied to your change request.'],
    msg: ['Order {id}: new message from ZİMAS', 'New message', 'ZİMAS has sent you a message.'],
    ok: 'Change possible', no: 'Change not possible', cost: 'Extra cost', none: 'none',
    r: { order: 'Order', model: 'Model', fabric: 'Fabric', load: 'Planned loading', deliver: 'Delivery (estimated)', note: 'Note', field: 'Your request', reply: 'Reply', text: 'Message' }
  }
};
const TYPE = { corner: { de: 'Ecksofa', tr: 'Köşe takımı', en: 'Corner sofa' }, chair: { de: 'Stuhl', tr: 'Sandalye', en: 'Chair' } };
function itemsHtml(o, lang) {
  lang = lang || o.lang || 'de';
  const nm = (i) => e(i.model) + (TYPE[i.type] ? ' (' + TYPE[i.type][lang] + ')' : '');
  if (!o.items || !o.items.length) return e(o.model + ' · ' + o.sets + '×') + (o.fabric ? '<br><span style="color:#85756a">' + e(o.fabric) + '</span>' : '');
  return o.items.map((i) => '<b>' + nm(i) + '</b> ×' + i.qty + (i.fabric ? ' · ' + e(i.fabric) : '') + (i.color ? ' · ' + e(i.color) : '') + (i.extra ? '<br><span style="color:#85756a">' + e(i.extra) + '</span>' : '')).join('<br>');
}
const fill = (s, o, extra) => s.replace('{id}', o.id).replace('{step}', extra || '');

async function toCustomer(req, o, kind, x) {
  x = x || {};
  const L = K[o.lang] || K.de, lang = o.lang || 'de', T = L[kind];
  const stepName = C.STEP[lang][Math.min(o.cur, C.KEYS.length - 1)];
  const rows = [[L.r.order, e(o.id)], [L.r.model, itemsHtml(o)], [L.r.load, C.fmt(o.load, lang)], [L.r.deliver, C.fmt(o.deliver, lang)]];
  let intro = e(T[2]), photo = null, cur = null;
  if (kind === 'created') { photo = o.img || null; cur = 0; }
  if (kind === 'step') {
    cur = o.cur; photo = (o.photos[o.cur - 1] || []).slice(-1)[0] || null;
    if (o.cur >= C.KEYS.length) intro = e({ de: 'Ihre Bestellung wurde zugestellt. Vielen Dank!', tr: 'Siparişiniz teslim edildi. Teşekkürler!', en: 'Your order has been delivered. Thank you!' }[lang]);
    else intro = e({ de: 'Erledigt: ', tr: 'Tamamlandı: ', en: 'Completed: ' }[lang] + C.STEP[lang][o.cur - 1]) + '<br>' + e({ de: 'Jetzt: ', tr: 'Şimdi: ', en: 'Now: ' }[lang]) + '<b>' + e(stepName) + '</b> – ' + e(require('./steptext')[lang][o.cur]);
    if (x.note) rows.unshift([L.r.note, e(x.note)]);
  }
  if (kind === 'answer') rows.unshift([L.r.field, e(x.request)], [L.r.reply, '<b>' + (x.decision === 'ok' ? L.ok : L.no) + '</b>' + (x.text ? '<br>' + e(x.text) : '') + (x.decision === 'ok' ? '<br>' + L.cost + ': ' + e(x.cost || L.none) : '')]);
  if (kind === 'msg') rows.unshift([L.r.text, e(x.text)]);
  const subject = 'ZİMAS – ' + fill(T[0], o, stepName);
  const html = C.layout({ title: fill(T[1], o, stepName), intro, rows, photo, cur, lang, button: L.btn, link: C.baseUrl(req) + '/test?lang=' + lang + '#' + o.id });
  return C.sendMail(o.customer, subject, html, kind);
}

const Z = {
  approve: ['Sipariş {id} onaylandı', 'Müşteri siparişi onayladı', 'Müşteri ölçü, kumaş ve rengi onayladı. Üretim başlayabilir.'],
  change: ['Sipariş {id}: değişiklik talebi', 'Yeni değişiklik talebi', 'Müşteri bir değişiklik talep etti. Lütfen portalda yanıtlayın.'],
  msg: ['Sipariş {id}: müşteriden mesaj', 'Müşteriden yeni mesaj', 'Müşteri size bir mesaj gönderdi.']
};
async function toZimas(req, o, kind, x) {
  x = x || {};
  const T = Z[kind];
  const rows = [['Sipariş', e(o.id)], ['Müşteri', e(o.customerName)], ['Modeller', itemsHtml(o, 'tr')], ['Aşama', e(C.STEP.tr[Math.min(o.cur, C.KEYS.length - 1)])]];
  if (kind === 'change') rows.unshift(['Konu', e((x.itemName ? x.itemName + ' – ' : '') + (C.FIELD_NAMES.tr[x.field] || x.field))], ['Talep', e(x.text)]);
  if (kind === 'msg') rows.unshift(['Mesaj', e(x.text)]);
  const html = C.layout({ title: T[1], intro: e(T[2]), rows, cur: o.cur, lang: 'tr', button: 'Yönetim paneline git', link: C.baseUrl(req) + '/test?lang=tr#' + o.id });
  return C.sendMail(C.ZIMAS(), 'ZİMAS – ' + fill(T[0], o), html, kind);
}

module.exports = { toCustomer, toZimas };
