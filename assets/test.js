/* ZİMAS testportaal – echte login (code per mail), echte orders (Upstash) en echte mails (Gmail). */
(function () {
'use strict';
var IMG = 'https://www.zimasmobilya.com/img/';
var N = 9;
var CAT = [ /* naam, slug, stofcode, maten, type */
  ['Rolex', 'rolex', 'SKY 20', ['260 × 95 × 90', '200 × 95 × 90', '80 × 90 × 85'], 'sofa'], ['Oslo', 'oslo', 'ORCIA 22853', ['235 × 95 × 85', '175 × 95 × 85', '85 × 85 × 85'], 'sofa'],
  ['Nova', 'nova', 'POİNT 807-802', ['245 × 95 × 75', '185 × 95 × 75', '85 × 85 × 85'], 'sofa'], ['Icon', 'icon', 'SKY 18', ['235 × 105 × 85', '175 × 105 × 85', '90 × 85 × 80'], 'sofa'],
  ['Armada', 'armada', 'AGORA V05', ['245 × 95 × 85', '185 × 95 × 85', '85 × 90 × 80'], 'sofa'], ['Alaçatı', 'alacati', 'İPEK 04', ['235 × 95 × 85', '175 × 95 × 85', '90 × 95 × 75'], 'sofa'],
  ['Carmen', 'carmen', 'İPEK 30', ['225 × 100 × 85', '165 × 100 × 85', '90 × 85 × 80'], 'sofa'], ['Mina', 'mina', 'COMO 28', ['240 × 95 × 85', '180 × 95 × 85', '85 × 85 × 70'], 'sofa'],
  ['Petra', 'petra', 'İPEK 05', ['225 × 95 × 85', '165 × 95 × 85', '90 × 95 × 80'], 'sofa'], ['Otto', 'otto', 'İPEK 27', ['235 × 95 × 85', '175 × 95 × 85', '100 × 95 × 85'], 'sofa'],
  ['Vesta', 'vesta', 'SKY 07', ['235 × 95 × 85', '175 × 95 × 85', '80 × 95 × 100'], 'sofa'], ['Zürih', 'zurih', 'COMO 28', ['235 × 95 × 95', '175 × 95 × 95', '— × 80 × 85'], 'sofa'],
  ['Armada', 'armada', 'SKY 03', '275 × 335', 'corner'], ['Girne', 'girne', 'GİRNE 10', '245 × 300', 'corner'], ['Rolex', 'rolex', 'SKY 01', '270 × 330', 'corner'],
  ['Alaçatı', 'alacati', 'ZMS 31', '255 × 315', 'corner'], ['Icon', 'icon', 'SKY 14', '260 × 320', 'corner'], ['Dior', 'dior', 'GİRNE 04', '240 × 300', 'corner'],
  ['Oslo', 'oslo', 'ORCIA 23555', '260 × 320', 'corner'], ['Nova', 'nova', 'AGORA V05', '260', 'corner'], ['Carmen', 'carmen', 'İPEK 05', '250 × 310', 'corner'],
  ['Golf', 'golf', 'ZMS 01', '250 × 310', 'corner'], ['Otto', 'otto', 'SAFARİ 08', '255', 'corner'], ['Zürih', 'zurih', 'ORCIA 23552', '255 × 315', 'corner'],
  ['Nova', 'nova', 'GİRNE 04', '', 'chair'], ['Yağmur', 'yagmur', 'SKY 20', '', 'chair'], ['Zürih', 'zurih', 'GİRNE 03', '', 'chair']
];
var TYPE = { sofa: { tr: 'Koltuk takımı', en: 'Sofa set', de: 'Sofagarnitur' }, corner: { tr: 'Köşe takımı', en: 'Corner sofa', de: 'Ecksofa' }, chair: { tr: 'Sandalye', en: 'Chair', de: 'Stuhl' } };
function itemName(i) { return esc(i.model) + (i.type && i.type !== 'sofa' ? ' <span class="t-type">' + TYPE[i.type][lang] + '</span>' : ''); }
function itemLabel(o, m) { var it = m.item != null && o.items ? o.items[m.item] : null; return it ? esc(it.model) + (it.type && it.type !== 'sofa' ? ' (' + TYPE[it.type][lang] + ')' : '') + ' ×' + it.qty : (m.itemName ? esc(m.itemName) : ''); }
function catImg(c) { return IMG + (c[4] === 'sofa' ? 'k-' : c[4] === 'corner' ? 'q-' : 'g/s-') + c[1] + (c[4] === 'chair' ? '-2' : '') + '.webp'; }
function catItem(d) {
  var c = CAT[d.cat] || CAT[0];
  var pieces = c[4] === 'sofa' ? [['triple', c[3][0]], ['double', c[3][1]], ['arm', c[3][2]]] : c[4] === 'corner' ? [['corner', c[3] + ' cm']] : [];
  return { model: c[0], type: c[4], img: catImg(c), drawing: c[4] === 'sofa' ? IMG + 'c-' + c[1] + '.webp' : '', qty: +d.qty || 1, fabric: c[2], color: d.color || '', extra: d.extra || '', pieces: pieces };
}

/* voorbeeldfoto's die Zimas in de test per stap kan kiezen */
var PICKS = [['detail-arm.webp', 'Stof / kumaş'], ['about-armada.webp', 'Salon'], ['cover.webp', 'Koleksiyon']];
var FIELDS = { qty: 1, dims: 1, fabric: 3, color: 3, legs: 4, delivery: 8, other: 8 };

var T = {
de: {
  title: 'Testportal', sub: 'Echte Anmeldung, echte Bestellungen und echte E-Mails – zum Testen des Kundenportals.',
  email: 'E-Mail-Adresse', sendCode: 'Code per E-Mail senden', code: 'Code aus der E-Mail', verify: 'Anmelden', codeSent: 'Wenn diese Adresse ein Testkonto ist, wurde ein Code gesendet. Prüfen Sie Ihr Postfach (auch Spam).',
  wrong: 'Code ist falsch oder abgelaufen.', wait: 'Bitte warten Sie kurz, bevor Sie einen neuen Code anfordern.', other: 'Andere E-Mail-Adresse', logout: 'Abmelden',
  roleK: 'Kunde', roleZ: 'ZİMAS (Verwaltung)', orders: 'Ihre Bestellungen', none: 'Noch keine Bestellungen. Sobald ZİMAS eine Bestellung anlegt, erhalten Sie eine E-Mail.',
  sets: 'Garnituren', load: 'Geplante Verladung', deliver: 'Lieferung (geschätzt)', week: 'KW', step: 'Schritt', of: 'von', delivered: 'Geliefert',
  apT: 'Bitte geben Sie Ihre Bestellung frei', apX: 'Prüfen Sie Maße, Stoff und Farbe. Erst nach Ihrer Freigabe beginnt die Produktion.', apC: 'Ich habe alles geprüft und gebe die Bestellung für die Produktion frei.', apB: 'Freigeben', apDone: 'Freigegeben am',
  model: 'Modell', fabric: 'Stoffcode', color: 'Farbe', legs: 'Füße', extra: 'Sonderwunsch', piece: 'Teil', qty: 'Anzahl', size: 'Maße (cm)', pieces: { triple: 'Dreisitzer', double: 'Zweisitzer', arm: 'Sessel', corner: 'Ecksofa' }, item: 'Betrifft Modell', allItems: 'Ganze Bestellung',
  chT: 'Änderung anfragen', chField: 'Was möchten Sie ändern?', chText: 'Beschreibung', chB: 'Anfrage senden', chNone: 'Keine Änderungen mehr möglich.', lockFrom: 'Ab hier nicht mehr änderbar:',
  msgs: 'Nachrichten', msgPh: 'Nachricht an ZİMAS …', send: 'Senden', you: 'Sie', zimas: 'ZİMAS', pending: 'In Prüfung', answered: 'Beantwortet', change: 'Änderungsanfrage',
  ok: 'Änderung möglich', no: 'Nicht möglich', cost: 'Mehrkosten', autoApproved: 'Freigabe erhalten – die Produktion wird eingeplant.',
  st_done: 'Erledigt', st_current: 'In Arbeit', st_next: 'Geplant', sent: 'Gesendet – E-Mail ist unterwegs.', mailFail: 'Gespeichert, aber die E-Mail konnte nicht gesendet werden:',
  fields: { fabric: 'Stoff', color: 'Farbe', qty: 'Anzahl', dims: 'Maße', legs: 'Füße', delivery: 'Lieferung / Adresse', other: 'Sonstiges' },
  setup: 'Das Testportal ist noch nicht vollständig eingerichtet:', setupMail: 'E-Mail-Versand (GMAIL_USER / GMAIL_APP_PASSWORD)', setupDb: 'Datenbank (Upstash)', setupAcc: 'Testkonten (KLANT_EMAIL / ZIMAS_EMAIL)',
  demo: 'Zur Demo ohne Anmeldung'
},
tr: {
  title: 'Test portalı', sub: 'Gerçek giriş, gerçek siparişler ve gerçek e-postalar – müşteri portalını test etmek için.',
  email: 'E-posta adresi', sendCode: 'Kodu e-postayla gönder', code: 'E-postadaki kod', verify: 'Giriş yap', codeSent: 'Bu adres bir test hesabıysa kod gönderildi. Gelen kutunuzu (ve spam klasörünü) kontrol edin.',
  wrong: 'Kod hatalı veya süresi dolmuş.', wait: 'Yeni kod istemeden önce biraz bekleyin.', other: 'Başka e-posta adresi', logout: 'Çıkış',
  roleK: 'Müşteri', roleZ: 'ZİMAS (yönetim)', orders: 'Siparişleriniz', none: 'Henüz sipariş yok. ZİMAS bir sipariş oluşturduğunda e-posta alırsınız.',
  sets: 'takım', load: 'Planlanan yükleme', deliver: 'Teslimat (tahmini)', week: 'Hafta', step: 'Adım', of: '/', delivered: 'Teslim edildi',
  apT: 'Lütfen siparişinizi onaylayın', apX: 'Ölçü, kumaş ve rengi kontrol edin. Üretim ancak onayınızdan sonra başlar.', apC: 'Her şeyi kontrol ettim ve siparişi üretim için onaylıyorum.', apB: 'Onayla', apDone: 'Onay tarihi',
  model: 'Model', fabric: 'Kumaş kodu', color: 'Renk', legs: 'Ayaklar', extra: 'Özel istek', piece: 'Parça', qty: 'Adet', size: 'Ölçü (cm)', pieces: { triple: 'Üçlü', double: 'İkili', arm: 'Berjer', corner: 'Köşe takımı' }, item: 'İlgili model', allItems: 'Tüm sipariş',
  chT: 'Değişiklik talep et', chField: 'Neyi değiştirmek istiyorsunuz?', chText: 'Açıklama', chB: 'Talebi gönder', chNone: 'Artık değişiklik yapılamaz.', lockFrom: 'Bu adımdan itibaren değiştirilemez:',
  msgs: 'Mesajlar', msgPh: 'Mesaj …', send: 'Gönder', you: 'Siz', zimas: 'ZİMAS', pending: 'İnceleniyor', answered: 'Yanıtlandı', change: 'Değişiklik talebi',
  ok: 'Değişiklik mümkün', no: 'Mümkün değil', cost: 'Ek ücret', autoApproved: 'Onay alındı – üretim planlanıyor.',
  st_done: 'Tamamlandı', st_current: 'Devam ediyor', st_next: 'Planlandı', sent: 'Gönderildi – e-posta yolda.', mailFail: 'Kaydedildi ama e-posta gönderilemedi:',
  fields: { fabric: 'Kumaş', color: 'Renk', qty: 'Adet', dims: 'Ölçüler', legs: 'Ayaklar', delivery: 'Teslimat / adres', other: 'Diğer' },
  setup: 'Test portalı henüz tam kurulmadı:', setupMail: 'E-posta gönderimi (GMAIL_USER / GMAIL_APP_PASSWORD)', setupDb: 'Veritabanı (Upstash)', setupAcc: 'Test hesapları (KLANT_EMAIL / ZIMAS_EMAIL)',
  demo: 'Girişsiz demoya git'
},
en: {
  title: 'Test portal', sub: 'Real login, real orders and real emails – for testing the customer portal.',
  email: 'Email address', sendCode: 'Email me a code', code: 'Code from the email', verify: 'Sign in', codeSent: 'If this address is a test account, a code has been sent. Check your inbox (and spam).',
  wrong: 'Code is wrong or expired.', wait: 'Please wait a moment before requesting a new code.', other: 'Use another email address', logout: 'Sign out',
  roleK: 'Customer', roleZ: 'ZİMAS (admin)', orders: 'Your orders', none: 'No orders yet. You will get an email as soon as ZİMAS creates one.',
  sets: 'sets', load: 'Planned loading', deliver: 'Delivery (estimated)', week: 'Week', step: 'Step', of: 'of', delivered: 'Delivered',
  apT: 'Please approve your order', apX: 'Check dimensions, fabric and colour. Production only starts after your approval.', apC: 'I have checked everything and approve the order for production.', apB: 'Approve', apDone: 'Approved on',
  model: 'Model', fabric: 'Fabric code', color: 'Colour', legs: 'Legs', extra: 'Custom request', piece: 'Piece', qty: 'Qty', size: 'Size (cm)', pieces: { triple: '3-seater', double: '2-seater', arm: 'Armchair', corner: 'Corner sofa' }, item: 'Concerns model', allItems: 'Whole order',
  chT: 'Request a change', chField: 'What would you like to change?', chText: 'Description', chB: 'Send request', chNone: 'No more changes possible.', lockFrom: 'From here on no longer changeable:',
  msgs: 'Messages', msgPh: 'Message …', send: 'Send', you: 'You', zimas: 'ZİMAS', pending: 'Under review', answered: 'Answered', change: 'Change request',
  ok: 'Change possible', no: 'Not possible', cost: 'Extra cost', autoApproved: 'Approval received – production is being scheduled.',
  st_done: 'Done', st_current: 'In progress', st_next: 'Planned', sent: 'Sent – the email is on its way.', mailFail: 'Saved, but the email could not be sent:',
  fields: { fabric: 'Fabric', color: 'Colour', qty: 'Quantity', dims: 'Dimensions', legs: 'Legs', delivery: 'Delivery / address', other: 'Other' },
  setup: 'The test portal is not fully set up yet:', setupMail: 'Email sending (GMAIL_USER / GMAIL_APP_PASSWORD)', setupDb: 'Database (Upstash)', setupAcc: 'Test accounts (KLANT_EMAIL / ZIMAS_EMAIL)',
  demo: 'Go to the demo without login'
}
};
/* beheer (Zimas): Turks of Engels */
var A = {
tr: { newT: 'Yeni sipariş oluştur', cust: 'Müşteri firma adı', lang: 'Müşteri dili', mdl: 'Model', setsN: 'Adet', add: 'Model ekle', rm: 'Kaldır', create: 'Oluştur ve müşteriye e-posta gönder', all: 'Tüm siparişler',
  nextT: 'Adımı tamamla', nextNote: 'Bu adım için not (isteğe bağlı)', nextPhoto: 'Bu adımın fotoğrafı – URL (isteğe bağlı)', pick: 'Örnek fotoğraf seç:', nextB: 'Tamamla ve müşteriye e-posta gönder', back: '← Bir adım geri (e-posta yok)',
  planT: 'Planlama', planB: 'Kaydet ve müşteriye bildir', chT: 'Değişiklik talepleri', noCh: 'Açık talep yok.', ansOk: 'Mümkün', ansNo: 'Mümkün değil', ansText: 'Yanıt', ansCost: 'Ek ücret (örn. €120)', ansB: 'Yanıtla ve e-posta gönder',
  del: 'Siparişi sil', delQ: 'Bu siparişi silmek istediğinizden emin misiniz?', log: 'Gönderilen e-postalar', logTo: 'Alıcı', logSub: 'Konu', logAt: 'Zaman', waiting: 'Müşteri onayı bekleniyor', empty: 'Henüz sipariş yok. Soldaki formla ilk test siparişini oluşturun – müşteri hesabına otomatik e-posta gider.', finished: 'Teslim edildi', toCust: 'Müşteri görünümü' },
en: { newT: 'Create new order', cust: 'Customer company', lang: 'Customer language', mdl: 'Model', setsN: 'Quantity', add: 'Add model', rm: 'Remove', create: 'Create and email the customer', all: 'All orders',
  nextT: 'Complete this step', nextNote: 'Note for this step (optional)', nextPhoto: 'Photo of this step – URL (optional)', pick: 'Pick a sample photo:', nextB: 'Complete and email the customer', back: '← One step back (no email)',
  planT: 'Planning', planB: 'Save and notify the customer', chT: 'Change requests', noCh: 'No open requests.', ansOk: 'Possible', ansNo: 'Not possible', ansText: 'Reply', ansCost: 'Extra cost (e.g. €120)', ansB: 'Reply and send email',
  del: 'Delete order', delQ: 'Are you sure you want to delete this order?', log: 'Emails sent', logTo: 'To', logSub: 'Subject', logAt: 'Time', waiting: 'Waiting for customer approval', empty: 'No orders yet. Create the first test order with the form on the left – the customer account gets an email automatically.', finished: 'Delivered', toCust: 'Customer view' }
};

/* ---------------- state ---------------- */
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
var q = (location.search.match(/[?&]lang=(de|tr|en)/) || [])[1];
var lang = q || ls('zimasPortal.lang') || 'de'; if (q) ls('zimasPortal.lang', q);
var S = { user: null, cfg: null, orders: [], log: [], sel: (location.hash || '').slice(1) || null, selStep: null, stage: 'email', email: '', note: '', busy: false, draft: [{ cat: 0, qty: 4, color: '', extra: '' }] };
var app = document.getElementById('app');
function t(k) { return T[lang][k]; }
function a(k) { return (A[lang] || A.en)[k]; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function fmt(iso) { if (!iso) return '–'; return new Date(iso.length > 10 ? iso : iso + 'T12:00:00').toLocaleDateString(lang === 'tr' ? 'tr-TR' : lang === 'en' ? 'en-GB' : 'de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
function fmtT(iso) { return new Date(iso).toLocaleString(lang === 'tr' ? 'tr-TR' : lang === 'en' ? 'en-GB' : 'de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
function week(iso) { var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + 4 - (d.getDay() || 7)); var y = new Date(d.getFullYear(), 0, 1); return Math.ceil(((d - y) / 864e5 + 1) / 7); }
function stepName(i) { return window.ZJ.TXT[lang][window.ZJ.KEYS[Math.min(i, N - 1)]][0]; }
function api(path, body) {
  return fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' } : { credentials: 'same-origin', cache: 'no-store' })
    .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._status = r.status; return j; }); });
}
var toastT;
function toast(m) { var el = document.getElementById('toast'); el.textContent = m; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 4200); }
function mailToast(r) { if (r && r.mail && r.mail.ok === false) toast(t('mailFail') + ' ' + (r.mail.error || '')); else if (r && r.mail) toast(t('sent')); }

/* ---------------- header / taal ---------------- */
var NAV = { home: { tr: '/', en: '/en', de: '/de' }, about: { tr: '/hakkimizda', en: '/en/about', de: '/de/ueber-uns' }, sofas: { tr: '/koltuk-takimlari', en: '/en/sofa-sets', de: '/de/sofagarnituren' }, corner: { tr: '/kose-takimlari', en: '/en/corner-sofas', de: '/de/ecksofas' }, chairs: { tr: '/sandalyeler', en: '/en/chairs', de: '/de/stuehle' }, contact: { tr: '/iletisim', en: '/en/contact', de: '/de/kontakt' } };
var NAVT = { de: ['Startseite', 'Über uns', 'Sofagarnituren', 'Ecksofas', 'Stühle', 'Kontakt', 'Kundenportal'], tr: ['Anasayfa', 'Hakkımızda', 'Koltuk Takımları', 'Köşe Takımları', 'Sandalyeler', 'İletişim', 'Müşteri Portalı'], en: ['Home', 'About us', 'Sofa Sets', 'Corner Sofas', 'Chairs', 'Contact', 'Customer Portal'] };
function applyStatic() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-nav]').forEach(function (el) { el.setAttribute('href', NAV[el.dataset.nav][lang]); });
  document.querySelectorAll('[data-navt]').forEach(function (el) { el.textContent = NAVT[lang][+el.dataset.navt]; });
  document.querySelectorAll('a.brand').forEach(function (el) { el.setAttribute('href', NAV.home[lang]); });
  document.querySelectorAll('.plang button').forEach(function (b) { b.setAttribute('aria-current', b.dataset.lang === lang ? 'true' : 'false'); });
  document.title = t('title') + ' | ZİMAS';
}

/* ---------------- weergaven ---------------- */
function head(extra) {
  return '<section class="p-hero p-hero-sm wrap"><div class="inner d-top"><div><span class="eyebrow">' + t('title') + '</span><h1>' + (extra || t('title')) + '</h1><p class="o-sub">' + t('sub') + '</p></div>' +
    (S.user ? '<div class="d-acts"><span class="badge">' + (S.user.role === 'zimas' ? t('roleZ') : t('roleK')) + ' · ' + esc(S.user.email) + '</span><button type="button" class="btn" data-act="logout">' + t('logout') + '</button></div>' : '') + '</div></section>';
}
function setupNote() {
  var c = S.cfg || {}, miss = [];
  if (c.mail === false) miss.push(t('setupMail')); if (c.db === false) miss.push(t('setupDb')); if (c.accounts === false) miss.push(t('setupAcc'));
  return miss.length ? '<div class="ap-banner" style="margin-bottom:20px"><div><strong>' + t('setup') + '</strong><p>' + miss.join(' · ') + '</p></div></div>' : '';
}
function viewLogin() {
  var form = S.stage === 'email'
    ? '<label>' + t('email') + '<input type="email" name="email" autocomplete="email" required value="' + esc(S.email) + '"></label><button class="btn fill" type="submit">' + t('sendCode') + '</button>'
    : '<p class="p-hint" style="margin:0 0 14px">' + t('codeSent') + '</p><label>' + t('code') + '<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label><button class="btn fill" type="submit">' + t('verify') + '</button><p class="p-hint"><button type="button" class="linkbtn" data-act="restart">' + t('other') + '</button></p>';
  return head() + '<section class="wrap"><div class="inner p-entry" style="grid-template-columns:minmax(0,520px)">' + setupNote() +
    '<form class="p-card p-login" id="loginForm" novalidate><h2>' + t('verify') + '</h2>' + form + (S.note ? '<p class="p-err" role="alert">' + S.note + '</p>' : '') +
    '<p class="p-hint"><a class="arrow-link" href="/portal?lang=' + lang + '">' + t('demo') + ' →</a></p></form></div></section>';
}

function stepBlock(o, i) {
  var st = i < o.cur ? 'done' : i === o.cur ? 'current' : 'next';
  var dateTxt = st === 'done' ? '✓ ' + fmt(o.dates[i]) : (st === 'current' ? '' : '') + fmt(o.dates[i]);
  var photos = (o.photos[i] || []).map(function (u) { return '<button type="button" class="ph-img" data-photo="' + esc(u) + '"><img src="' + esc(u) + '" alt="" loading="lazy"></button>'; }).join('');
  var locks = Object.keys(FIELDS).filter(function (f) { return FIELDS[f] === i; }).map(function (f) { return t('fields')[f]; });
  var k = window.ZJ.KEYS[i];
  return '<ol class="tl"><li class="tl-step ' + st + '"><div class="tl-dot">' + (st === 'done' ? '✓' : i + 1) + '</div><div class="tl-body"><div class="tl-top"><h3>' + window.ZJ.TXT[lang][k][0] + '</h3><span class="tl-st">' + t('st_' + st) + '</span><span class="tl-date">' + dateTxt + '</span></div>' +
    '<p>' + window.ZJ.TXT[lang][k][1] + '</p>' + (o.notes[i] ? '<p class="tl-note">' + esc(o.notes[i]) + '</p>' : '') + (photos ? '<div class="tl-photos">' + photos + '</div>' : '') +
    (locks.length && st !== 'done' ? '<p class="hw-lock">' + t('lockFrom') + ' <strong>' + locks.join(', ') + '</strong></p>' : '') + '</div></li></ol>';
}
function specHTML(o) {
  var items = o.items && o.items.length ? o.items : [{ model: o.model, qty: o.sets, fabric: o.fabric, color: o.color, extra: o.extra, img: o.img, pieces: (o.pieces || []).map(function (p) { return [p[0], p[2]]; }) }];
  return '<div class="t-items">' + items.map(function (i) {
    var rows = (i.pieces || []).map(function (p) { return '<tr><td>' + (t('pieces')[p[0]] || esc(p[0])) + '</td><td>' + esc(p[1]) + '</td></tr>'; }).join('');
    return '<div class="t-item"><img src="' + esc(i.img || IMG + 'cover.webp') + '" alt=""><div><h4>' + itemName(i) + ' <em>×' + i.qty + '</em></h4><dl class="sp-dl"><dt>' + t('fabric') + '</dt><dd>' + esc(i.fabric || '–') + '</dd>' +
      (i.color ? '<dt>' + t('color') + '</dt><dd>' + esc(i.color) + '</dd>' : '') + (i.extra ? '<dt>' + t('extra') + '</dt><dd>' + esc(i.extra) + '</dd>' : '') + '</dl>' +
      (rows ? '<table class="sp-table"><thead><tr><th>' + t('piece') + '</th><th>' + t('size') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' : '') + '</div></div>';
  }).join('') + '</div>';
}
function msgsHTML(o) {
  return '<ul class="msgs">' + o.msgs.slice().reverse().map(function (m) {
    var me = (S.user.role === 'zimas') === (m.from === 'zimas');
    var who = m.from === 'zimas' ? t('zimas') : (S.user.role === 'zimas' ? esc(o.customerName) : t('you'));
    var body = m.auto === 'approved' ? t('autoApproved') : m.kind === 'answer' ? '<b>' + (m.decision === 'ok' ? t('ok') : t('no')) + '</b>' + (m.text ? ' – ' + esc(m.text) : '') + (m.decision === 'ok' && m.cost ? ' · ' + t('cost') + ': ' + esc(m.cost) : '') : esc(m.text);
    var tag = m.kind === 'change' ? '<span class="m-tag">' + t('change') + ': ' + (itemLabel(o, m) ? itemLabel(o, m) + ' – ' : '') + t('fields')[m.field] + '</span><span class="m-status ' + m.status + '">' + (m.status === 'pending' ? t('pending') : t('answered')) + '</span>' : '';
    return '<li class="msg ' + (me ? 'me' : 'them') + '"><div class="m-head"><span class="m-from">' + who + '</span><span class="m-date">' + fmtT(m.at) + '</span>' + tag + '</div><p>' + body + '</p></li>';
  }).join('') + '</ul>';
}
function orderHead(o) {
  var pct = Math.round(Math.min(o.cur, N) / N * 100);
  return '<div class="o-head"><img src="' + esc(o.img || IMG + 'cover.webp') + '" alt=""><div><span class="o-id">' + o.id + (S.user.role === 'zimas' ? ' · ' + esc(o.customerName) : '') + '</span><h2>' + esc(o.model) + ' <em>· ' + o.sets + ' ' + t('sets') + '</em></h2>' +
    '<p class="o-sub">' + (o.cur >= N ? t('delivered') : t('step') + ' ' + (o.cur + 1) + ' ' + t('of') + ' ' + N + ' · ' + stepName(o.cur)) + '</p><span class="o-bar big"><i style="width:' + pct + '%"></i></span></div>' +
    '<div class="o-dates"><div><span>' + t('load') + '</span><strong>' + fmt(o.load) + '</strong></div><div><span>' + t('deliver') + '</span><strong>' + t('week') + ' ' + week(o.deliver) + '</strong></div></div></div>';
}
function orderCards(list) {
  return list.map(function (o) {
    var pct = Math.round(Math.min(o.cur, N) / N * 100);
    var badge = o.needsApproval ? '<span class="badge warn">' + t('apT').split(' ').slice(0, 2).join(' ') + '</span>' : '<span class="badge">' + (o.cur >= N ? t('delivered') : stepName(o.cur)) + '</span>';
    var open = o.msgs.filter(function (m) { return m.kind === 'change' && m.status === 'pending'; }).length;
    if (S.user.role === 'zimas' && open) badge += ' <span class="badge warn">' + open + ' ' + t('change') + '</span>';
    return '<button type="button" class="o-card' + (o.id === S.sel ? ' on' : '') + '" data-order="' + o.id + '"><img src="' + esc(o.img || IMG + 'cover.webp') + '" alt="" loading="lazy"><span class="o-meta"><span class="o-id">' + o.id + '</span><strong>' + esc(o.model) + '</strong><span class="o-sub">' + o.sets + ' ' + t('sets') + ' · ' + fmt(o.load) + '</span><span class="o-bar"><i style="width:' + pct + '%"></i></span>' + badge + '</span></button>';
  }).join('');
}

function viewCustomer() {
  var o = S.orders.filter(function (x) { return x.id === S.sel; })[0] || S.orders[0];
  if (!o) return head(t('roleK')) + '<section class="wrap"><div class="inner"><div class="p-card">' + t('none') + '</div></div></section>';
  S.sel = o.id;
  var i = S.selStep == null ? Math.min(o.cur, N - 1) : S.selStep;
  var open = Object.keys(FIELDS).filter(function (f) { return o.cur < FIELDS[f]; });
  var approve = o.needsApproval
    ? '<form class="ap-box" id="approveForm"><h3>' + t('apT') + '</h3><p>' + t('apX') + '</p>' + specHTML(o) + '<label class="ap-check"><input type="checkbox" required> <span>' + t('apC') + '</span></label><button class="btn fill" type="submit" disabled>' + t('apB') + '</button></form>'
    : '<details class="jr-all"><summary>' + t('model') + ' / ' + t('fabric') + '</summary>' + specHTML(o) + '<p class="ap-ok">✓ ' + t('apDone') + ' ' + fmt(o.approvedOn) + '</p></details>';
  var change = open.length
    ? '<form class="p-card t-form" id="changeForm"><h3>' + t('chT') + '</h3>' + ((o.items || []).length > 1 ? '<label>' + t('item') + '<select name="item"><option value="">' + t('allItems') + '</option>' + o.items.map(function (it, n) { return '<option value="' + n + '">' + esc(it.model) + (it.type && it.type !== 'sofa' ? ' (' + TYPE[it.type][lang] + ')' : '') + ' ×' + it.qty + '</option>'; }).join('') + '</select></label>' : '') + '<label>' + t('chField') + '<select name="field">' + open.map(function (f) { return '<option value="' + f + '">' + t('fields')[f] + '</option>'; }).join('') + '</select></label><label>' + t('chText') + '<textarea name="text" rows="3" required></textarea></label><button class="btn fill" type="submit">' + t('chB') + '</button></form>'
    : '<div class="p-card t-form"><h3>' + t('chT') + '</h3><p class="p-hint">' + t('chNone') + '</p></div>';
  return head(t('roleK')) + '<section class="wrap"><div class="inner d-grid"><aside class="d-side"><span class="tracked">' + t('orders') + '</span>' + orderCards(S.orders) + '</aside><div class="d-main">' + orderHead(o) +
    (o.needsApproval ? '<div style="margin-top:20px">' + approve + '</div>' : '') +
    '<div class="jr-wrap" style="margin-top:20px"><div class="jr" id="jrLive"></div></div><div class="jr-detail">' + stepBlock(o, i) + '</div>' + (o.needsApproval ? '' : approve) +
    '<div class="t-cols">' + change + '<form class="p-card t-form" id="msgForm"><h3>' + t('msgs') + '</h3><textarea name="text" rows="3" placeholder="' + t('msgPh') + '" required></textarea><button class="btn fill" type="submit">' + t('send') + '</button></form></div>' + msgsHTML(o) +
    '</div></div></section>';
}

function viewZimas() {
  var o = S.orders.filter(function (x) { return x.id === S.sel; })[0] || S.orders[0];
  if (o) S.sel = o.id;
  var opts = function (sel) {
    return ['sofa', 'corner', 'chair'].map(function (ty) {
      return '<optgroup label="' + TYPE[ty][lang === 'tr' ? 'tr' : 'en'] + '">' + CAT.map(function (c, i) { return c[4] === ty ? '<option value="' + i + '"' + (i === +sel ? ' selected' : '') + '>' + c[0] + ' · ' + c[2] + '</option>' : ''; }).join('') + '</optgroup>';
    }).join('');
  };
  var lines = S.draft.map(function (d, i) {
    return '<div class="t-line"><div class="t-line-h"><b>' + (i + 1) + '.</b>' + (S.draft.length > 1 ? '<button type="button" class="linkbtn" data-act="rmline" data-i="' + i + '">' + a('rm') + '</button>' : '') + '</div>' +
      '<label>' + a('mdl') + '<select data-di="' + i + '" data-k="cat">' + opts(d.cat) + '</select></label>' +
      '<div class="t-row"><label>' + a('setsN') + '<input type="number" min="1" max="999" data-di="' + i + '" data-k="qty" value="' + d.qty + '"></label><label>' + t('color') + '<input data-di="' + i + '" data-k="color" value="' + esc(d.color) + '" placeholder="Sand"></label></div>' +
      '<label>' + t('extra') + '<input data-di="' + i + '" data-k="extra" value="' + esc(d.extra) + '" placeholder="+20 cm …"></label></div>';
  }).join('');
  var create = '<form class="p-card t-form" id="createForm"><h3>' + a('newT') + '</h3>' +
    '<label>' + a('cust') + '<input name="customerName" value="' + esc(S.custName || 'Testkunde Möbel GmbH') + '" required></label>' +
    '<label>' + a('lang') + '<select name="lang"><option value="de">Deutsch</option><option value="tr">Türkçe</option><option value="en">English</option></select></label>' +
    lines + '<p><button type="button" class="btn" data-act="addline">+ ' + a('add') + '</button></p>' +
    '<button class="btn fill" type="submit">' + a('create') + '</button></form>';
  var side = '<aside class="d-side"><span class="tracked">' + a('all') + '</span>' + orderCards(S.orders) + create + '</aside>';
  var main = '';
  if (o) {
    var pend = o.msgs.filter(function (m) { return m.kind === 'change' && m.status === 'pending'; });
    var picks = PICKS.concat([[(o.img || '').replace(IMG, ''), o.model]]).filter(function (p) { return p[0]; }).map(function (p) { return '<button type="button" class="t-pick" data-pick="' + IMG + p[0] + '"><img src="' + IMG + p[0] + '" alt=""><span>' + esc(p[1]) + '</span></button>'; }).join('');
    var next = o.cur >= N ? '<p class="ap-ok">✓ ' + a('finished') + '</p>' :
      '<form class="p-card t-form" id="advanceForm"><h3>' + a('nextT') + '</h3><p class="o-sub" style="margin:-4px 0 14px">✓ ' + (o.cur + 1) + '. ' + stepName(o.cur) + ' → ' + (o.cur + 1 < N ? (o.cur + 2) + '. ' + stepName(o.cur + 1) : a('finished')) + '</p>' + (o.needsApproval ? '<p class="hw-lock">' + a('waiting') + '</p>' : '') +
      '<label>' + a('nextNote') + '<input name="note" maxlength="500"></label><label>' + a('nextPhoto') + '<input name="photo" type="url" placeholder="https://…"></label><p class="p-hint">' + a('pick') + '</p><div class="t-picks">' + picks + '</div>' +
      '<button class="btn fill" type="submit">' + a('nextB') + '</button> <button type="button" class="linkbtn" data-act="back">' + a('back') + '</button></form>';
    var plan = '<form class="p-card t-form" id="planForm"><h3>' + a('planT') + '</h3><div class="t-row"><label>' + t('load') + '<input type="date" name="load" value="' + o.load + '"></label><label>' + t('deliver') + '<input type="date" name="deliver" value="' + o.deliver + '"></label></div><button class="btn" type="submit">' + a('planB') + '</button></form>';
    var ch = '<div class="p-card t-form"><h3>' + a('chT') + '</h3>' + (pend.length ? pend.map(function (m) {
      return '<form class="t-answer" data-change="' + m.id + '"><p><b>' + (itemLabel(o, m) ? itemLabel(o, m) + ' – ' : '') + t('fields')[m.field] + ':</b> ' + esc(m.text) + '</p><div class="t-row"><label class="ap-check"><input type="radio" name="decision" value="ok" checked> ' + a('ansOk') + '</label><label class="ap-check"><input type="radio" name="decision" value="no"> ' + a('ansNo') + '</label></div>' +
        '<label>' + a('ansText') + '<input name="text"></label><label>' + a('ansCost') + '<input name="cost"></label><button class="btn fill" type="submit">' + a('ansB') + '</button></form>';
    }).join('') : '<p class="p-hint">' + a('noCh') + '</p>') + '</div>';
    main = '<div class="d-main">' + orderHead(o) + '<div class="jr-wrap" style="margin-top:20px"><div class="jr" id="jrLive"></div></div>' +
      '<div class="t-cols">' + next + '<div>' + ch + plan + '</div></div>' +
      '<details class="jr-all"><summary>' + t('model') + ' / ' + t('fabric') + '</summary>' + specHTML(o) + '</details>' +
      '<div class="t-cols"><form class="p-card t-form" id="msgForm"><h3>' + t('msgs') + '</h3><textarea name="text" rows="3" placeholder="' + t('msgPh') + '" required></textarea><button class="btn fill" type="submit">' + t('send') + '</button></form><div></div></div>' + msgsHTML(o) +
      '<p style="margin-top:26px"><button type="button" class="linkbtn" data-act="delete">' + a('del') + '</button></p></div>';
  } else main = '<div class="d-main"><p>' + a('empty') + '</p></div>';
  var log = '<section class="wrap"><div class="inner"><div class="p-card" style="margin-bottom:80px"><h3 class="dl-h">' + a('log') + '</h3><div style="overflow-x:auto"><table class="sp-table t-log"><thead><tr><th>' + a('logAt') + '</th><th>' + a('logTo') + '</th><th>' + a('logSub') + '</th><th></th></tr></thead><tbody>' +
    (S.log || []).map(function (m) { return '<tr><td>' + fmtT(m.at) + '</td><td>' + esc(m.to) + '</td><td>' + esc(m.subject) + '</td><td>' + (m.ok ? '✓' : '✗ ' + esc(m.error || '')) + '</td></tr>'; }).join('') + '</tbody></table></div></div></div></section>';
  return head(t('roleZ')) + '<section class="wrap"><div class="inner d-grid">' + side + main + '</div></section>' + log;
}

function render() {
  applyStatic();
  if (!S.user) { app.innerHTML = viewLogin(); return; }
  app.innerHTML = S.user.role === 'zimas' ? viewZimas() : viewCustomer();
  var o = S.orders.filter(function (x) { return x.id === S.sel; })[0];
  var el = document.getElementById('jrLive');
  if (o && el) window.ZJ.render(el, { lang: lang, cur: Math.min(o.cur, N), selected: S.selStep == null ? Math.min(o.cur, N - 1) : S.selStep, onSelect: function (k) { S.selStep = k; render(); } });
}

/* ---------------- data ---------------- */
function load() {
  return api('/api/orders').then(function (r) {
    if (r._status === 401) { S.user = null; return; }
    S.orders = r.orders || []; S.log = r.maillog || [];
  });
}
function act(body) {
  if (S.busy) return Promise.resolve(); S.busy = true;
  return api('/api/order', body).then(function (r) { S.busy = false; if (r.error) { toast(r.message || r.error); return; } mailToast(r); return load().then(render); }, function () { S.busy = false; });
}

/* ---------------- events ---------------- */
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-lang],[data-act],[data-order],[data-photo],[data-pick]');
  if (!el) { if (e.target.id === 'lightbox') closeLb(); return; }
  if (el.dataset.lang) { lang = el.dataset.lang; ls('zimasPortal.lang', lang); render(); return; }
  if (el.dataset.order) { S.sel = el.dataset.order; S.selStep = null; history.replaceState(null, '', '#' + S.sel); render(); return; }
  if (el.dataset.photo) { var lb = document.getElementById('lightbox'); lb.innerHTML = '<figure><img src="' + esc(el.dataset.photo) + '" alt=""></figure><button type="button" class="lb-x" data-act="close">×</button>'; lb.hidden = false; return; }
  if (el.dataset.pick) { var f = document.querySelector('#advanceForm [name=photo]'); if (f) f.value = el.dataset.pick; document.querySelectorAll('.t-pick').forEach(function (b) { b.classList.toggle('on', b === el); }); return; }
  var x = el.dataset.act;
  if (x === 'logout') api('/api/auth', { action: 'logout' }).then(function () { S.user = null; S.stage = 'email'; S.note = ''; render(); });
  else if (x === 'restart') { S.stage = 'email'; S.note = ''; render(); }
  else if (x === 'close') closeLb();
  else if (x === 'back') act({ id: S.sel, action: 'back' });
  else if (x === 'addline') { keepCust(); S.draft.push({ cat: 0, qty: 1, color: '', extra: '' }); render(); }
  else if (x === 'rmline') { keepCust(); S.draft.splice(+el.dataset.i, 1); render(); }
  else if (x === 'delete') { if (confirmDelete()) act({ id: S.sel, action: 'delete' }).then(function () { S.sel = null; }); }
});
function keepCust() { var c = document.querySelector('#createForm [name=customerName]'); if (c) S.custName = c.value; }
document.addEventListener('input', function (e) { var d = e.target.dataset; if (d && d.di != null) S.draft[+d.di][d.k] = d.k === 'qty' || d.k === 'cat' ? +e.target.value : e.target.value; });
document.addEventListener('change', function (e) { var d = e.target.dataset; if (d && d.di != null) S.draft[+d.di][d.k] = d.k === 'qty' || d.k === 'cat' ? +e.target.value : e.target.value; });
function closeLb() { var lb = document.getElementById('lightbox'); lb.hidden = true; lb.innerHTML = ''; }
function confirmDelete() { return window.confirm(a('delQ')); }
document.addEventListener('change', function (e) { var f = e.target.closest('#approveForm'); if (f) f.querySelector('button').disabled = !f.querySelector('input').checked; });
document.addEventListener('submit', function (e) {
  var f = e.target; e.preventDefault();
  if (f.id === 'loginForm') {
    if (S.stage === 'email') {
      S.email = f.email.value.trim();
      if (!S.email) return;
      api('/api/auth', { action: 'request', email: S.email }).then(function (r) {
        if (r._status === 429) { S.note = t('wait'); S.stage = 'code'; }
        else if (r.error) S.note = r.message || r.error; else { S.note = ''; S.stage = 'code'; }
        render();
      });
    } else {
      api('/api/auth', { action: 'verify', email: S.email, code: f.code.value }).then(function (r) {
        if (r.user) { S.user = r.user; S.note = ''; load().then(render); } else { S.note = t('wrong'); render(); }
      });
    }
  } else if (f.id === 'approveForm') act({ id: S.sel, action: 'approve' });
  else if (f.id === 'changeForm') act({ id: S.sel, action: 'change', field: f.field.value, text: f.text.value, item: f.item ? f.item.value : '' });
  else if (f.id === 'msgForm') act({ id: S.sel, action: 'message', text: f.text.value });
  else if (f.id === 'advanceForm') act({ id: S.sel, action: 'advance', note: f.note.value, photo: f.photo.value });
  else if (f.id === 'planForm') act({ id: S.sel, action: 'plan', load: f.load.value, deliver: f.deliver.value });
  else if (f.classList.contains('t-answer')) act({ id: S.sel, action: 'answer', changeId: f.dataset.change, decision: (f.querySelector('[name=decision]:checked') || {}).value, text: f.text.value, cost: f.cost.value });
  else if (f.id === 'createForm') {
    if (S.busy) return; S.busy = true;
    api('/api/orders', { customerName: f.customerName.value, lang: f.lang.value, items: S.draft.map(catItem) }).then(function (r) {
      S.busy = false; if (r.error) { toast(r.message || r.error); return; }
      S.sel = r.order.id; S.draft = [{ cat: 0, qty: 4, color: '', extra: '' }]; mailToast(r); load().then(render);
    });
  }
});

/* ---------------- start ---------------- */
render();
api('/api/auth').then(function (r) {
  S.cfg = r.configured || null; S.user = r.user || null;
  return S.user ? load() : null;
}).then(render, function () { S.cfg = { db: false, mail: false }; render(); });
/* elke 20 s verversen, zodat wijzigingen van de andere kant zichtbaar worden */
setInterval(function () {
  var busyInput = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if (S.user && !busyInput && document.visibilityState === 'visible') load().then(render);
}, 20000);
})();
