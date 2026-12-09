/* Mailteksten testportaal. Klantmails in de taal van de order (de/tr/en), Zimas-mails in het Turks. */
const C = require('./core');
const e = C.esc;

const TYPE = { sofa: { de: 'Sofagarnitur', tr: 'Koltuk takımı', en: 'Sofa set' }, corner: { de: 'Ecksofa', tr: 'Köşe takımı', en: 'Corner sofa' }, chair: { de: 'Stuhl', tr: 'Sandalye', en: 'Chair' } };
const LBL = {
  de: { fabric: 'Stoff', color: 'Stoff (Kartela)', extra: 'Sonderwunsch', total: 'Gesamt', price: 'Testpreis' },
  tr: { fabric: 'Kumaş', color: 'Kumaş (kartela)', extra: 'Özel istek', total: 'Toplam', price: 'Test fiyatı' },
  en: { fabric: 'Fabric', color: 'Fabric (swatch card)', extra: 'Custom request', total: 'Total', price: 'Test price' }
};
const PAY = { card: { de: 'Kreditkarte', tr: 'Kredi kartı', en: 'Credit card' }, sepa: { de: 'SEPA-Überweisung', tr: 'SEPA havale', en: 'SEPA transfer' }, paypal: { de: 'PayPal', tr: 'PayPal', en: 'PayPal' } };
const eur = (n) => '€ ' + Number(n || 0).toLocaleString('de-DE');

/* modellen met foto, groot en duidelijk */
function itemsBlock(o, lang) {
  const L = LBL[lang] || LBL.de;
  const items = o.items && o.items.length ? o.items : [{ model: o.model, qty: o.sets, fabric: o.fabric, img: o.img, type: 'sofa' }];
  const rows = items.map((i) => `<tr>
<td style="padding:10px 14px 10px 0;width:150px;vertical-align:top"><img src="${e(i.img)}" width="150" alt="" style="display:block;width:150px;height:110px;object-fit:cover;border-radius:8px;background:#e9e3da"></td>
<td style="padding:10px 0;vertical-align:top;font-size:14px;line-height:1.55;color:#4a3e35">
<span style="font-family:Georgia,serif;font-size:21px;color:#2b221c">${e(i.model)}</span> <span style="font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#85756a">${e((TYPE[i.type] || TYPE.sofa)[lang])}</span><br>
<b style="font-size:16px;color:#182446">${i.qty} ×</b> · ${L.fabric}: ${e(i.fabric || '–')}${i.color ? ' · ' + L.color + ': ' + e(i.color) : ''}
${i.extra ? `<br><span style="color:#8a4b2a">${L.extra}: ${e(i.extra)}</span>` : ''}
${i.lineTotal ? `<br><span style="color:#85756a">${eur(i.lineTotal)} (${L.price})</span>` : ''}
</td></tr>`).join('');
  const total = o.total ? `<tr><td></td><td style="padding:10px 0;border-top:1px solid #eee7dc;font-size:15px"><b>${L.total}: ${eur(o.total)}</b> <span style="color:#85756a;font-size:12px">(${L.price})</span></td></tr>` : '';
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:10px 0 18px;border-top:1px solid #eee7dc">${rows}${total}</table>`;
}

const K = {
  de: {
    btn: 'Im Kundenportal ansehen',
    payreq: ['Zahlungsaufforderung {id}', 'Zahlungsaufforderung', 'Für Ihre Bestellung ist eine Zahlung offen. Sie können sie mit einem Klick im Kundenportal begleichen.'],
    payreminder: ['Zahlungserinnerung {id}', 'Freundliche Erinnerung', 'Für Ihre Bestellung ist noch eine Zahlung offen. Sie können sie mit einem Klick im Kundenportal begleichen.'],
    receipt: ['Zahlungsbestätigung {id}', 'Zahlung erhalten', 'Vielen Dank – wir haben Ihre Zahlung erhalten.'], payBtn: 'Jetzt bezahlen', due: 'Offener Betrag',
    created: ['Neue Bestellung {id} – bitte freigeben', 'Ihre Bestellung', 'Vielen Dank für Ihre Bestellung bei ZİMAS. Bitte prüfen Sie Maße, Stoff und Farbe im Kundenportal und geben Sie die Bestellung frei. Erst danach starten wir die Produktion.'],
    paid: ['Bestellbestätigung {id}', 'Vielen Dank für Ihre Bestellung', 'Ihre Zahlung ist eingegangen und Ihre Bestellung liegt bei ZİMAS in Kayseri. Sie können die Produktion ab jetzt Schritt für Schritt im Kundenportal verfolgen.'],
    step: ['Bestellung {id}: {step}', 'Neuer Schritt: {step}', 'Ihre Bestellung ist einen Schritt weiter.'],
    plan: ['Bestellung {id}: neue Termine', 'Neue Termine', 'Die Planung Ihrer Bestellung wurde angepasst.'],
    answer: ['Bestellung {id}: Antwort auf Ihre Änderungsanfrage', 'Antwort auf Ihre Anfrage', 'ZİMAS hat Ihre Änderungsanfrage beantwortet.'],
    msg: ['Bestellung {id}: neue Nachricht von ZİMAS', 'Neue Nachricht', 'ZİMAS hat Ihnen eine Nachricht geschickt.'],
    delivered: ['Bestellung {id} wurde geliefert', 'Ihre Bestellung ist angekommen', 'Ihre Möbel wurden geliefert. Vielen Dank, dass Sie sich für ZİMAS entschieden haben!'],
    revQ: 'Wie zufrieden sind Sie?', revX: 'Klicken Sie auf einen Stern – das dauert nur 10 Sekunden.', revBtn: 'Bewertung auf Google schreiben', delivOn: 'Geliefert am',
    ok: 'Änderung möglich', no: 'Änderung leider nicht möglich', cost: 'Mehrkosten', none: 'keine',
    r: { order: 'Bestellung', load: 'Geplante Verladung', deliver: 'Lieferung (geschätzt)', note: 'Hinweis', field: 'Ihre Anfrage', reply: 'Antwort', text: 'Nachricht', paid: 'Bezahlt (Test)', method: 'Zahlungsart', ref: 'Referenz' }
  },
  tr: {
    btn: 'Portalda görüntüle',
    payreq: ['Ödeme talebi {id}', 'Ödeme talebi', 'Siparişiniz için açık bir ödeme var. Portalda tek tıkla ödeyebilirsiniz.'],
    payreminder: ['Ödeme hatırlatması {id}', 'Nazik hatırlatma', 'Siparişiniz için hâlâ açık bir ödeme var. Portalda tek tıkla ödeyebilirsiniz.'],
    receipt: ['Ödeme onayı {id}', 'Ödeme alındı', 'Teşekkürler – ödemeniz alındı.'], payBtn: 'Şimdi öde', due: 'Açık tutar',
    created: ['Yeni sipariş {id} – lütfen onaylayın', 'Siparişiniz', 'ZİMAS’ı tercih ettiğiniz için teşekkürler. Lütfen portalda ölçü, kumaş ve rengi kontrol edip siparişi onaylayın. Üretim ancak onayınızdan sonra başlar.'],
    paid: ['Sipariş onayı {id}', 'Siparişiniz için teşekkürler', 'Ödemeniz alındı ve siparişiniz Kayseri’deki ZİMAS’a ulaştı. Üretimi bundan sonra portalda adım adım takip edebilirsiniz.'],
    step: ['Sipariş {id}: {step}', 'Yeni adım: {step}', 'Siparişiniz bir adım ilerledi.'],
    plan: ['Sipariş {id}: yeni tarihler', 'Yeni tarihler', 'Siparişinizin planlaması güncellendi.'],
    answer: ['Sipariş {id}: değişiklik talebinize yanıt', 'Talebinize yanıt', 'ZİMAS değişiklik talebinizi yanıtladı.'],
    msg: ['Sipariş {id}: ZİMAS’tan yeni mesaj', 'Yeni mesaj', 'ZİMAS size bir mesaj gönderdi.'],
    delivered: ['Sipariş {id} teslim edildi', 'Siparişiniz teslim edildi', 'Mobilyalarınız teslim edildi. ZİMAS’ı tercih ettiğiniz için teşekkür ederiz!'],
    revQ: 'Memnun kaldınız mı?', revX: 'Bir yıldıza tıklayın – sadece 10 saniye sürer.', revBtn: 'Google’da değerlendirme yaz', delivOn: 'Teslim tarihi',
    ok: 'Değişiklik mümkün', no: 'Değişiklik maalesef mümkün değil', cost: 'Ek ücret', none: 'yok',
    r: { order: 'Sipariş', load: 'Planlanan yükleme', deliver: 'Teslimat (tahmini)', note: 'Not', field: 'Talebiniz', reply: 'Yanıt', text: 'Mesaj', paid: 'Ödenen (test)', method: 'Ödeme şekli', ref: 'Referans' }
  },
  en: {
    btn: 'View in the customer portal',
    payreq: ['Payment request {id}', 'Payment request', 'There is an open payment for your order. You can pay it with one click in the customer portal.'],
    payreminder: ['Payment reminder {id}', 'Friendly reminder', 'There is still an open payment for your order. You can pay it with one click in the customer portal.'],
    receipt: ['Payment confirmation {id}', 'Payment received', 'Thank you – we have received your payment.'], payBtn: 'Pay now', due: 'Amount due',
    created: ['New order {id} – please approve', 'Your order', 'Thank you for ordering from ZİMAS. Please check dimensions, fabric and colour in the customer portal and approve your order. Production only starts after your approval.'],
    paid: ['Order confirmation {id}', 'Thank you for your order', 'Your payment has been received and your order is now with ZİMAS in Kayseri. From now on you can follow production step by step in the customer portal.'],
    step: ['Order {id}: {step}', 'New step: {step}', 'Your order has moved one step further.'],
    plan: ['Order {id}: new dates', 'New dates', 'The planning of your order has been updated.'],
    answer: ['Order {id}: reply to your change request', 'Reply to your request', 'ZİMAS has replied to your change request.'],
    msg: ['Order {id}: new message from ZİMAS', 'New message', 'ZİMAS has sent you a message.'],
    delivered: ['Order {id} has been delivered', 'Your order has arrived', 'Your furniture has been delivered. Thank you for choosing ZİMAS!'],
    revQ: 'How did we do?', revX: 'Tap a star – it only takes 10 seconds.', revBtn: 'Write a review on Google', delivOn: 'Delivered on',
    ok: 'Change possible', no: 'Change not possible', cost: 'Extra cost', none: 'none',
    r: { order: 'Order', load: 'Planned loading', deliver: 'Delivery (estimated)', note: 'Note', field: 'Your request', reply: 'Reply', text: 'Message', paid: 'Paid (test)', method: 'Payment method', ref: 'Reference' }
  }
};
const fill = (s, o, extra) => s.replace('{id}', o.id).replace('{step}', extra || '');
function payRows(o, L, lang) {
  if (!o.payment) return [];
  return [[L.r.paid, '<b>' + eur(o.payment.amount) + '</b>'], [L.r.method, e(PAY[o.payment.method][lang])], [L.r.ref, e(o.payment.ref)]];
}

async function toCustomer(req, o, kind, x) {
  x = x || {};
  const ml = C.MAIL_LANG(), lang = ml === 'auto' ? (o.lang || 'de') : (K[ml] ? ml : 'en');
  const L = K[lang], T = L[kind];
  const stepName = C.phaseName(lang, o.cur);
  let rows = [[L.r.order, e(o.id)], [L.r.load, C.fmt(o.load, lang)], [L.r.deliver, C.fmt(o.deliver, lang)]];
  let intro = e(T[2]), photo = null, cur = null, blocks = '';
  if (kind === 'created' || kind === 'paid') { cur = 0; blocks = itemsBlock(o, lang); }
  if (kind === 'paid' || kind === 'receipt') rows = rows.concat(payRows(o, L, lang));
  let btn = L.btn, path = '/test?lang=' + lang + '#' + o.id;
  if (kind === 'payreq' || kind === 'payreminder') { cur = o.cur; blocks = itemsBlock(o, lang); rows.unshift([L.due, '<b style="font-size:18px;color:#182446">' + eur(o.total) + '</b>']); btn = L.payBtn; path = '/test?lang=' + lang + '&pay=' + o.id + '#' + o.id; }
  if (kind === 'step' && o.cur >= C.KEYS.length) kind = 'delivered';
  if (kind === 'delivered') {
    const T2 = L.delivered, N = C.KEYS.length;
    const pics = [].concat(o.photos[N - 1] || [], o.photos[N - 2] || []).slice(-3);
    const link = (n) => C.portalLink(req, C.mailTo(o), '/test?lang=' + lang + '&review=' + o.id + (n ? '&stars=' + n : '') + '#' + o.id);
    const stars = [1, 2, 3, 4, 5].map((n) => `<a href="${e(link(n))}" style="text-decoration:none;font-size:34px;color:#e0a526;padding:0 4px">&#9733;</a>`).join('');
    const banner = `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:6px 0 18px;background:#e7f3ec;border-radius:10px"><tr><td style="padding:16px 18px;width:52px;vertical-align:middle"><span style="display:inline-block;width:44px;height:44px;line-height:44px;border-radius:50%;background:#2f7d4f;color:#fff;text-align:center;font-size:24px">&#10003;</span></td><td style="padding:16px 18px 16px 0;vertical-align:middle;color:#1f5a37;font-size:15px"><b style="font-size:18px">${e(C.STEP[lang] ? { de: 'Geliefert', tr: 'Teslim edildi', en: 'Delivered' }[lang] : 'Delivered')}</b><br>${e(L.delivOn)} ${C.fmt(o.dates[N - 1] || C.today(), lang)}</td></tr></table>`;
    const pictures = pics.map((u) => `<img src="${e(u)}" alt="" width="540" style="display:block;width:100%;max-width:540px;border-radius:10px;margin:8px 0 12px">`).join('');
    const review = `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:8px 0 22px;border:1px solid #eee7dc;border-radius:10px"><tr><td style="padding:20px;text-align:center"><p style="margin:0 0 4px;font-family:Georgia,serif;font-size:20px;color:#182446">${e(L.revQ)}</p><p style="margin:0 0 8px;font-size:13px;color:#85756a">${e(L.revX)}</p><div>${stars}</div></td></tr></table>`;
    const html = C.layout({ kicker: L.r.order + ' ' + o.id, company: o.customerName, title: T2[1], intro: e(T2[2]), rows: [[L.r.order, e(o.id)]].concat(payRows(o, L, lang).slice(0, 1)), cur: N, lang, blocks: banner + review + pictures + itemsBlock(o, lang), button: L.revBtn, link: C.reviewUrl() });
    return C.sendMail(C.mailTo(o), 'ZİMAS – ' + fill(T2[0], o), html, 'delivered');
  }
  if (kind === 'step') {
    cur = o.cur; blocks = [].concat.apply([], C.PH[Math.max(C.phaseOf(o.cur) - 1, 0)].map((k) => o.photos[k] || [])).slice(-4).map((u) => `<img src="${e(u)}" alt="" width="540" style="display:block;width:100%;max-width:540px;border-radius:10px;margin:8px 0 12px">`).join('');
    if (o.cur >= C.KEYS.length) intro = e({ de: 'Ihre Bestellung wurde zugestellt. Vielen Dank!', tr: 'Siparişiniz teslim edildi. Teşekkürler!', en: 'Your order has been delivered. Thank you!' }[lang]);
    else intro = e({ de: 'Erledigt: ', tr: 'Tamamlandı: ', en: 'Completed: ' }[lang] + C.phaseName(lang, o.cur - 1)) + '<br>' + e({ de: 'Jetzt: ', tr: 'Şimdi: ', en: 'Now: ' }[lang]) + '<b>' + e(stepName) + '</b> – ' + e((C.PHASE[lang] || C.PHASE.en)[Math.min(C.phaseOf(o.cur), 4)][1]);
    if (x.note) rows.unshift([L.r.note, e(x.note)]);
  }
  if (kind === 'answer') rows.unshift([L.r.field, e(x.request)], [L.r.reply, '<b>' + (x.decision === 'ok' ? L.ok : L.no) + '</b>' + (x.text ? '<br>' + e(x.text) : '') + (x.decision === 'ok' ? '<br>' + L.cost + ': ' + e(x.cost || L.none) : '')]);
  if (kind === 'msg') rows.unshift([L.r.text, e(x.text)]);
  const subject = 'ZİMAS – ' + fill(T[0], o, stepName);
  const html = C.layout({ kicker: L.r.order + ' ' + o.id, company: o.customerName, title: fill(T[1], o, stepName), intro, rows, photo, cur, lang, blocks, button: btn, link: C.portalLink(req, C.mailTo(o), path) });
  return C.sendMail(C.mailTo(o), subject, html, kind);
}

const Z = {
  tr: {
    neworder: ['YENİ SİPARİŞ {id} – ödeme alındı', 'Yeni sipariş – ödeme alındı', 'Müşteri portal üzerinden sipariş verdi ve tüm tutarı ödedi. Ölçü, kumaş ve renk müşteri tarafından onaylandı; üretim planlanabilir.'],
    approve: ['Sipariş {id} onaylandı', 'Müşteri siparişi onayladı', 'Müşteri ölçü, kumaş ve rengi onayladı. Üretim başlayabilir.'],
    change: ['Sipariş {id}: değişiklik talebi', 'Yeni değişiklik talebi', 'Müşteri bir değişiklik talep etti. Lütfen portalda yanıtlayın.'],
    msg: ['Sipariş {id}: müşteriden mesaj', 'Müşteriden yeni mesaj', 'Müşteri size bir mesaj gönderdi.'],
    paid: ['Ödeme alındı {id}', 'Ödeme alındı', 'Müşteri bu siparişi portal üzerinden ödedi.'],
    review: ['Sipariş {id}: yeni değerlendirme', 'Yeni müşteri değerlendirmesi', 'Müşteri teslimattan sonra bir değerlendirme bıraktı.'],
    r: { rev: 'Değerlendirme', order: 'Sipariş', step: 'Aşama', load: 'Planlanan yükleme', topic: 'Konu', req: 'Talep', text: 'Mesaj', cust: 'Müşteri', btn: 'Yönetim paneline git' }
  },
  en: {
    neworder: ['NEW ORDER {id} – payment received', 'New order – payment received', 'The customer placed an order through the portal and paid the full amount. Dimensions, fabric and colour were confirmed by the customer; production can be scheduled.'],
    approve: ['Order {id} approved', 'Customer approved the order', 'The customer approved dimensions, fabric and colour. Production can start.'],
    change: ['Order {id}: change request', 'New change request', 'The customer requested a change. Please reply in the portal.'],
    msg: ['Order {id}: message from customer', 'New message from the customer', 'The customer sent you a message.'],
    paid: ['Payment received {id}', 'Payment received', 'The customer paid this order through the portal.'],
    review: ['Order {id}: new review', 'New customer review', 'The customer left a review after delivery.'],
    r: { rev: 'Review', order: 'Order', step: 'Stage', load: 'Planned loading', topic: 'Topic', req: 'Request', text: 'Message', cust: 'Customer', btn: 'Open the admin panel' }
  }
};
async function toZimas(req, o, kind, x) {
  x = x || {};
  const ml = C.MAIL_LANG(), lang = ml === 'tr' || ml === 'auto' ? 'tr' : 'en';
  const ZL = Z[lang], T = ZL[kind], R = ZL.r, L = K[lang];
  let rows = [[R.order, e(o.id)], [R.step, e(C.phaseName(lang, o.cur))], [R.load, C.fmt(o.load, lang)]];
  if (kind === 'neworder' || kind === 'paid') rows = rows.concat(payRows(o, L, lang));
  if (kind === 'change') rows.unshift([R.topic, '<b>' + e((x.itemName ? x.itemName + ' – ' : '') + (C.FIELD_NAMES[lang][x.field] || x.field)) + '</b>'], [R.req, e(x.text)]);
  if (kind === 'msg') rows.unshift([R.text, e(x.text)]);
  if (kind === 'review' && o.review) rows.unshift([R.rev, '<span style="font-size:22px;color:#e0a526">' + '&#9733;'.repeat(o.review.stars) + '</span><span style="font-size:22px;color:#e3d6c6">' + '&#9733;'.repeat(5 - o.review.stars) + '</span>' + (o.review.text ? '<br>“' + e(o.review.text) + '”' : '')]);
  const html = C.layout({ kicker: R.cust, company: o.customerName, title: T[1], intro: e(T[2]), rows, cur: o.cur, lang, blocks: itemsBlock(o, lang), button: R.btn, link: C.portalLink(req, C.ZIMAS(), '/test?lang=' + lang + '#' + o.id) });
  return C.sendMail(C.ZIMAS(), 'ZİMAS – ' + fill(T[0], o) + ' · ' + o.customerName, html, kind);
}

/* ---------- klantaanvragen ---------- */
const AP = {
  de: { ack: ['Ihre Anfrage ist eingegangen', 'Vielen Dank für Ihr Interesse an ZİMAS. Wir prüfen Ihre Anfrage und melden uns per E-Mail, sobald Ihr Kundenkonto freigeschaltet ist.'],
    ok: ['Ihr Kundenkonto ist freigeschaltet', 'Willkommen bei ZİMAS! Ab sofort können Sie im Kundenportal bestellen und jede Bestellung Schritt für Schritt verfolgen.', 'Zum Kundenportal'],
    no: ['Ihre Anfrage bei ZİMAS', 'Vielen Dank für Ihr Interesse. Leider können wir Ihnen im Moment kein Kundenkonto anbieten.'], note: 'Nachricht von ZİMAS' },
  tr: { ack: ['Talebiniz alındı', 'ZİMAS’a gösterdiğiniz ilgi için teşekkürler. Talebinizi inceleyip müşteri hesabınız açıldığında size e-posta göndereceğiz.'],
    ok: ['Müşteri hesabınız açıldı', 'ZİMAS’a hoş geldiniz! Artık portal üzerinden sipariş verebilir ve her siparişi adım adım takip edebilirsiniz.', 'Portala git'],
    no: ['ZİMAS talebiniz', 'İlginiz için teşekkürler. Maalesef şu anda size bir müşteri hesabı sunamıyoruz.'], note: 'ZİMAS’tan mesaj' },
  en: { ack: ['We received your request', 'Thank you for your interest in ZİMAS. We will review your request and email you as soon as your customer account is approved.'],
    ok: ['Your customer account is approved', 'Welcome to ZİMAS! You can now order in the customer portal and follow every order step by step.', 'Go to the customer portal'],
    no: ['Your request at ZİMAS', 'Thank you for your interest. Unfortunately we cannot offer you a customer account at the moment.'], note: 'Message from ZİMAS' }
};
const APZ = {
  tr: { t: ['Yeni müşteri talebi', 'Yeni bir firma portala erişim istiyor. Portalda onaylayın veya reddedin.', 'Talebi incele'], f: { company: 'Firma', name: 'Ad', email: 'E-posta', country: 'Ülke', phone: 'Telefon', msg: 'Mesaj' } },
  en: { t: ['New customer request', 'A new company is asking for access to the portal. Approve or decline it in the portal.', 'Review the request'], f: { company: 'Company', name: 'Name', email: 'Email', country: 'Country', phone: 'Phone', msg: 'Message' } }
};
function apLang(a) { const ml = C.MAIL_LANG(); return ml === 'auto' ? (AP[a.lang] ? a.lang : 'en') : (AP[ml] ? ml : 'en'); }
async function applyMails(req, a) {
  const ml = C.MAIL_LANG(), zl = ml === 'tr' || ml === 'auto' ? 'tr' : 'en', Z2 = APZ[zl];
  const rows = ['company', 'name', 'email', 'country', 'phone', 'msg'].filter((k) => a[k]).map((k) => [Z2.f[k], k === 'company' ? '<b>' + e(a[k]) + '</b>' : e(a[k])]);
  const z = await C.sendMail(C.ZIMAS(), 'ZİMAS – ' + Z2.t[0] + ' · ' + a.company, C.layout({ kicker: Z2.t[0], company: a.company, title: Z2.t[0], intro: e(Z2.t[1]), rows, button: Z2.t[2], link: C.portalLink(req, C.ZIMAS(), '/test?lang=' + zl + '&view=customers') }), 'apply');
  const L = AP[apLang(a)];
  await C.sendMail(a.email, 'ZİMAS – ' + L.ack[0], C.layout({ company: a.company, title: L.ack[0], intro: e(L.ack[1]) }), 'apply-ack');
  return z;
}
async function decisionMail(req, a, ok, note) {
  const lang = apLang(a), L = AP[lang], T = ok ? L.ok : L.no;
  const rows = note ? [[L.note, e(note)]] : [];
  return C.sendMail(a.email, 'ZİMAS – ' + T[0], C.layout({ company: a.company, title: T[0], intro: e(T[1]), rows, button: ok ? T[2] : null, link: ok ? C.portalLink(req, a.email, '/test?lang=' + lang) : null }), ok ? 'approved' : 'declined');
}

module.exports = { toCustomer, toZimas, itemsBlock, applyMails, decisionMail };
