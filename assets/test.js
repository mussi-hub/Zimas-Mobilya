/* ZİMAS testportaal – echte login (code per mail), echte orders (Upstash) en echte mails (Gmail). */
(function () {
'use strict';
var IMG = 'https://www.zimasmobilya.com/img/';
var N = 9;
var CAT = []; /* wordt geladen via /api/catalog (zelfde bron als de server, incl. fictieve testprijzen) */
var TYPE = { sofa: { tr: 'Koltuk takımı', en: 'Sofa set', de: 'Sofagarnitur' }, corner: { tr: 'Köşe takımı', en: 'Corner sofa', de: 'Ecksofa' }, chair: { tr: 'Sandalye', en: 'Chair', de: 'Stuhl' } };
function itemName(i) { return esc(i.model) + (i.type && i.type !== 'sofa' ? ' <span class="t-type">' + TYPE[i.type][lang] + '</span>' : ''); }
function itemLabel(o, m) { var it = m.item != null && o.items ? o.items[m.item] : null; return it ? esc(it.model) + (it.type && it.type !== 'sofa' ? ' (' + TYPE[it.type][lang] + ')' : '') + ' ×' + it.qty : (m.itemName ? esc(m.itemName) : ''); }
function catBy(id) { for (var i = 0; i < CAT.length; i++) if (CAT[i].id === id) return CAT[i]; return CAT[0]; }
function eur(n) { return window.ZP ? window.ZP.eur(n) : '€ ' + Number(n || 0).toLocaleString('de-DE'); }
function typeName(ty) { return TYPE[ty] ? TYPE[ty][lang] : ''; }
function modelOptions(sel) {
  return ['sofa', 'corner', 'chair'].map(function (ty) {
    return '<optgroup label="' + typeName(ty) + '">' + CAT.filter(function (c) { return c.type === ty; }).map(function (c) { return '<option value="' + c.id + '"' + (c.id === sel ? ' selected' : '') + '>' + c.name + ' · ' + c.fabric + '</option>'; }).join('') + '</optgroup>';
  }).join('');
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
  sets: 'Garnituren', load: 'Geplante Verladung', deliver: 'Lieferung (geschätzt)', week: 'KW', step: 'Schritt', of: 'von', delivered: 'Geliefert', rqLink: 'Neuer Kunde? Zugang anfragen', rqT: 'Kundenkonto anfragen', rqX: 'Füllen Sie das Formular aus. ZİMAS prüft Ihre Anfrage und schickt Ihnen eine E-Mail, sobald Ihr Konto freigeschaltet ist.', rqCo: 'Firmenname', rqName: 'Ihr Name', rqCountry: 'Land', rqPhone: 'Telefon (optional)', rqMsg: 'Nachricht (optional)', rqSend: 'Anfrage senden', rqDone: 'Vielen Dank! Ihre Anfrage ist eingegangen. Sie erhalten eine E-Mail, sobald ZİMAS Ihr Konto freigeschaltet hat.', rqExists: 'Für diese Adresse gibt es bereits ein Konto. Melden Sie sich mit einem Code an.', rqBack: '← Zurück zur Anmeldung', rqFields: 'Bitte füllen Sie Firma, Name und E-Mail aus.', delivOn: 'Geliefert am', delivX: 'Wir hoffen, Sie haben viel Freude an Ihren Möbeln.', revT: 'Wie zufrieden sind Sie?', revPh: 'Erzählen Sie uns mehr (optional)', revB: 'Bewertung senden', revThanks: 'Vielen Dank für Ihre Bewertung!', revEdit: 'Bewertung ändern', revPick: 'Bitte wählen Sie 1 bis 5 Sterne.', revNone: 'Noch keine Bewertung', revL: 'Bewertung', revG: 'Auf Google bewerten', revGx: 'Würden Sie das auch auf Google teilen? Das hilft uns sehr.',
  apT: 'Bestellung prüfen (optional)', apX: 'Prüfen Sie Maße, Stoff und Preis. Ohne Rückmeldung startet die Produktion wie geplant; Änderungen einfach per WhatsApp.', apC: 'Ich habe alles geprüft und gebe die Bestellung für die Produktion frei.', apB: 'Bestätigen', apDone: 'Freigegeben am',
  model: 'Modell', fabric: 'Stoffcode', color: 'Stoff (Kartela)', legs: 'Füße', extra: 'Sonderwunsch', piece: 'Teil', qty: 'Anzahl', size: 'Maße (cm)', pieces: { triple: 'Dreisitzer', double: 'Zweisitzer', arm: 'Sessel', corner: 'Ecksofa' }, item: 'Betrifft Modell', allItems: 'Ganze Bestellung',
  chT: 'Änderung anfragen', chField: 'Was möchten Sie ändern?', chText: 'Beschreibung', chB: 'Anfrage senden', chNone: 'Keine Änderungen mehr möglich.', lockFrom: 'Ab hier nicht mehr änderbar:',
  msgs: 'Nachrichten', msgPh: 'Nachricht an ZİMAS …', send: 'Senden', you: 'Sie', zimas: 'ZİMAS', pending: 'In Prüfung', answered: 'Beantwortet', change: 'Änderungsanfrage',
  ok: 'Änderung möglich', no: 'Nicht möglich', cost: 'Mehrkosten', autoApproved: 'Freigabe erhalten – die Produktion wird eingeplant.',
  st_done: 'Erledigt', st_current: 'In Arbeit', st_next: 'Geplant', sent: 'Gesendet – E-Mail ist unterwegs.', mailFail: 'Gespeichert, aber die E-Mail konnte nicht gesendet werden:',
  fields: { fabric: 'Stoff', color: 'Stoff (Kartela)', qty: 'Anzahl', dims: 'Maße', legs: 'Füße', delivery: 'Lieferung / Adresse', other: 'Sonstiges' },
  setup: 'Das Testportal ist noch nicht vollständig eingerichtet:', setupMail: 'E-Mail-Versand (GMAIL_USER / GMAIL_APP_PASSWORD)', setupDb: 'Datenbank (Upstash)', setupAcc: 'Testkonten (KLANT_EMAIL / ZIMAS_EMAIL)',
  demo: 'Zur Demo ohne Anmeldung',
  colorPh: 'Standardstoff', kartT: 'ZİMAS-Kartela', kartX: 'Mit unserer Stoffkarte (Kartela) fühlen Sie alle Stoffe vorab und wählen dann hier Ihren Stoff.', kartB: 'Kartela per WhatsApp anfragen', dueOpen: 'Diese Bestellung ist noch nicht bezahlt.', unpaidB: 'Offen', due: 'Offener Betrag', dueX: 'ZİMAS hat eine Zahlungsaufforderung gesendet.', payNow: 'Jetzt bezahlen', paidMsg: 'Zahlung über das Kundenportal erhalten.', shop: 'Neu bestellen', reorder: 'Erneut bestellen', back: '← Zurück zu meinen Bestellungen', shopT: 'Neue Bestellung', shopX: 'Wählen Sie Modelle aus der Kollektion 2026. Die Bestellung geht nach der Zahlung direkt an ZİMAS in Kayseri.',
  add: 'Hinzufügen', added: 'Im Warenkorb', cart: 'Ihr Warenkorb', cartEmpty: 'Noch keine Modelle gewählt. Klicken Sie links auf „Hinzufügen“.', perUnit: 'pro Stück', perSet: 'pro Garnitur', remove: 'Entfernen',
  total: 'Gesamt', testPrice: 'Testpreise (fiktiv)', toPay: 'Zur Kasse', payT: 'Bezahlen', company: 'Firma', method: 'Zahlungsart', methods: { card: 'Kreditkarte', sepa: 'SEPA-Überweisung', paypal: 'PayPal' },
  confirm: 'Ich habe Modelle, Anzahl, Stoff und Maße geprüft. Die Bestellung geht direkt in Produktion.', payB: 'jetzt bezahlen (Test)', payNote: 'Testumgebung: Es wird kein echtes Geld abgebucht und keine Kartendaten werden abgefragt.',
  doneT: 'Vielen Dank – Bestellung eingegangen', doneX: 'Die Zahlung ist (als Test) erfolgt und ZİMAS hat Ihre Bestellung erhalten. Eine Bestätigung ist per E-Mail unterwegs.', toOrder: 'Bestellung ansehen',
  paidL: 'Bezahlt (Test)', paidVia: 'über', ordered: 'Bestellung über das Kundenportal aufgegeben und bezahlt.'
},
tr: {
  title: 'Test portalı', sub: 'Gerçek giriş, gerçek siparişler ve gerçek e-postalar – müşteri portalını test etmek için.',
  email: 'E-posta adresi', sendCode: 'Kodu e-postayla gönder', code: 'E-postadaki kod', verify: 'Giriş yap', codeSent: 'Bu adres bir test hesabıysa kod gönderildi. Gelen kutunuzu (ve spam klasörünü) kontrol edin.',
  wrong: 'Kod hatalı veya süresi dolmuş.', wait: 'Yeni kod istemeden önce biraz bekleyin.', other: 'Başka e-posta adresi', logout: 'Çıkış',
  roleK: 'Müşteri', roleZ: 'ZİMAS (yönetim)', orders: 'Siparişleriniz', none: 'Henüz sipariş yok. ZİMAS bir sipariş oluşturduğunda e-posta alırsınız.',
  sets: 'takım', load: 'Planlanan yükleme', deliver: 'Teslimat (tahmini)', week: 'Hafta', step: 'Adım', of: '/', delivered: 'Teslim edildi', rqLink: 'Yeni müşteri misiniz? Erişim isteyin', rqT: 'Müşteri hesabı isteyin', rqX: 'Formu doldurun. ZİMAS talebinizi inceler ve hesabınız açıldığında size e-posta gönderir.', rqCo: 'Firma adı', rqName: 'Adınız', rqCountry: 'Ülke', rqPhone: 'Telefon (isteğe bağlı)', rqMsg: 'Mesaj (isteğe bağlı)', rqSend: 'Talebi gönder', rqDone: 'Teşekkürler! Talebiniz alındı. ZİMAS hesabınızı açtığında e-posta alacaksınız.', rqExists: 'Bu adres için zaten bir hesap var. Kodla giriş yapın.', rqBack: '← Girişe dön', rqFields: 'Lütfen firma, ad ve e-posta alanlarını doldurun.', delivOn: 'Teslim tarihi', delivX: 'Mobilyalarınızı keyifle kullanmanızı dileriz.', revT: 'Memnun kaldınız mı?', revPh: 'Biraz daha anlatın (isteğe bağlı)', revB: 'Değerlendirmeyi gönder', revThanks: 'Değerlendirmeniz için teşekkürler!', revEdit: 'Değerlendirmeyi düzenle', revPick: 'Lütfen 1 ile 5 arasında yıldız seçin.', revNone: 'Henüz değerlendirme yok', revL: 'Değerlendirme', revG: 'Google’da değerlendir', revGx: 'Bunu Google’da da paylaşır mısınız? Bize çok yardımcı olur.',
  apT: 'Siparişi kontrol edin (isteğe bağlı)', apX: 'Ölçü, kumaş ve fiyatı kontrol edin. Geri dönüş olmazsa üretim planlandığı gibi başlar; değişiklikleri WhatsApp’tan iletin.', apC: 'Her şeyi kontrol ettim ve siparişi üretim için onaylıyorum.', apB: 'Onayla', apDone: 'Onay tarihi',
  model: 'Model', fabric: 'Kumaş kodu', color: 'Kumaş (kartela)', legs: 'Ayaklar', extra: 'Özel istek', piece: 'Parça', qty: 'Adet', size: 'Ölçü (cm)', pieces: { triple: 'Üçlü', double: 'İkili', arm: 'Berjer', corner: 'Köşe takımı' }, item: 'İlgili model', allItems: 'Tüm sipariş',
  chT: 'Değişiklik talep et', chField: 'Neyi değiştirmek istiyorsunuz?', chText: 'Açıklama', chB: 'Talebi gönder', chNone: 'Artık değişiklik yapılamaz.', lockFrom: 'Bu adımdan itibaren değiştirilemez:',
  msgs: 'Mesajlar', msgPh: 'Mesaj …', send: 'Gönder', you: 'Siz', zimas: 'ZİMAS', pending: 'İnceleniyor', answered: 'Yanıtlandı', change: 'Değişiklik talebi',
  ok: 'Değişiklik mümkün', no: 'Mümkün değil', cost: 'Ek ücret', autoApproved: 'Onay alındı – üretim planlanıyor.',
  st_done: 'Tamamlandı', st_current: 'Devam ediyor', st_next: 'Planlandı', sent: 'Gönderildi – e-posta yolda.', mailFail: 'Kaydedildi ama e-posta gönderilemedi:',
  fields: { fabric: 'Kumaş', color: 'Kumaş (kartela)', qty: 'Adet', dims: 'Ölçüler', legs: 'Ayaklar', delivery: 'Teslimat / adres', other: 'Diğer' },
  setup: 'Test portalı henüz tam kurulmadı:', setupMail: 'E-posta gönderimi (GMAIL_USER / GMAIL_APP_PASSWORD)', setupDb: 'Veritabanı (Upstash)', setupAcc: 'Test hesapları (KLANT_EMAIL / ZIMAS_EMAIL)',
  demo: 'Girişsiz demoya git',
  colorPh: 'Standart kumaş', kartT: 'ZİMAS kartelası', kartX: 'Kartelamızla tüm kumaşları önceden elinizle hissedin ve kumaşınızı burada seçin.', kartB: 'WhatsApp’tan kartela isteyin', dueOpen: 'Bu sipariş henüz ödenmedi.', unpaidB: 'Ödenmedi', due: 'Açık tutar', dueX: 'ZİMAS bir ödeme talebi gönderdi.', payNow: 'Şimdi öde', paidMsg: 'Ödeme müşteri portalından alındı.', shop: 'Yeni sipariş', reorder: 'Tekrar sipariş ver', back: '← Siparişlerime dön', shopT: 'Yeni sipariş', shopX: '2026 koleksiyonundan model seçin. Ödemeden sonra sipariş doğrudan Kayseri’deki ZİMAS’a ulaşır.',
  add: 'Ekle', added: 'Sepette', cart: 'Sepetiniz', cartEmpty: 'Henüz model seçilmedi. Soldan “Ekle”ye tıklayın.', perUnit: 'adet başı', perSet: 'takım başı', remove: 'Kaldır',
  total: 'Toplam', testPrice: 'Test fiyatları (hayali)', toPay: 'Ödemeye geç', payT: 'Ödeme', company: 'Firma', method: 'Ödeme şekli', methods: { card: 'Kredi kartı', sepa: 'SEPA havale', paypal: 'PayPal' },
  confirm: 'Modelleri, adetleri, kumaşı ve ölçüleri kontrol ettim. Sipariş doğrudan üretime gider.', payB: 'şimdi öde (test)', payNote: 'Test ortamı: gerçek para çekilmez ve kart bilgisi istenmez.',
  doneT: 'Teşekkürler – sipariş alındı', doneX: 'Ödeme (test olarak) yapıldı ve ZİMAS siparişinizi aldı. Onay e-postası yolda.', toOrder: 'Siparişi görüntüle',
  paidL: 'Ödendi (test)', paidVia: 'ile', ordered: 'Sipariş müşteri portalından verildi ve ödendi.'
},
en: {
  title: 'Test portal', sub: 'Real login, real orders and real emails – for testing the customer portal.',
  email: 'Email address', sendCode: 'Email me a code', code: 'Code from the email', verify: 'Sign in', codeSent: 'If this address is a test account, a code has been sent. Check your inbox (and spam).',
  wrong: 'Code is wrong or expired.', wait: 'Please wait a moment before requesting a new code.', other: 'Use another email address', logout: 'Sign out',
  roleK: 'Customer', roleZ: 'ZİMAS (admin)', orders: 'Your orders', none: 'No orders yet. You will get an email as soon as ZİMAS creates one.',
  sets: 'sets', load: 'Planned loading', deliver: 'Delivery (estimated)', week: 'Week', step: 'Step', of: 'of', delivered: 'Delivered', rqLink: 'New customer? Request access', rqT: 'Request a customer account', rqX: 'Fill in the form. ZİMAS will review your request and email you as soon as your account is approved.', rqCo: 'Company name', rqName: 'Your name', rqCountry: 'Country', rqPhone: 'Phone (optional)', rqMsg: 'Message (optional)', rqSend: 'Send request', rqDone: 'Thank you! Your request has been received. You will get an email as soon as ZİMAS approves your account.', rqExists: 'There is already an account for this address. Sign in with a code.', rqBack: '← Back to sign in', rqFields: 'Please fill in company, name and email.', delivOn: 'Delivered on', delivX: 'We hope you enjoy your new furniture.', revT: 'How did we do?', revPh: 'Tell us more (optional)', revB: 'Send review', revThanks: 'Thank you for your review!', revEdit: 'Edit review', revPick: 'Please choose 1 to 5 stars.', revNone: 'No review yet', revL: 'Review', revG: 'Review us on Google', revGx: 'Would you share this on Google too? It helps us a lot.',
  apT: 'Check your order (optional)', apX: 'Check dimensions, fabric and price. Without a reply, production starts as planned; send changes via WhatsApp.', apC: 'I have checked everything and approve the order for production.', apB: 'Confirm', apDone: 'Approved on',
  model: 'Model', fabric: 'Fabric code', color: 'Fabric (swatch card)', legs: 'Legs', extra: 'Custom request', piece: 'Piece', qty: 'Qty', size: 'Size (cm)', pieces: { triple: '3-seater', double: '2-seater', arm: 'Armchair', corner: 'Corner sofa' }, item: 'Concerns model', allItems: 'Whole order',
  chT: 'Request a change', chField: 'What would you like to change?', chText: 'Description', chB: 'Send request', chNone: 'No more changes possible.', lockFrom: 'From here on no longer changeable:',
  msgs: 'Messages', msgPh: 'Message …', send: 'Send', you: 'You', zimas: 'ZİMAS', pending: 'Under review', answered: 'Answered', change: 'Change request',
  ok: 'Change possible', no: 'Not possible', cost: 'Extra cost', autoApproved: 'Approval received – production is being scheduled.',
  st_done: 'Done', st_current: 'In progress', st_next: 'Planned', sent: 'Sent – the email is on its way.', mailFail: 'Saved, but the email could not be sent:',
  fields: { fabric: 'Fabric', color: 'Fabric (swatch card)', qty: 'Quantity', dims: 'Dimensions', legs: 'Legs', delivery: 'Delivery / address', other: 'Other' },
  setup: 'The test portal is not fully set up yet:', setupMail: 'Email sending (GMAIL_USER / GMAIL_APP_PASSWORD)', setupDb: 'Database (Upstash)', setupAcc: 'Test accounts (KLANT_EMAIL / ZIMAS_EMAIL)',
  demo: 'Go to the demo without login',
  colorPh: 'Standard fabric', kartT: 'ZİMAS swatch card', kartX: 'With our swatch card (kartela) you can feel every fabric first, then choose your fabric here.', kartB: 'Request the swatch card on WhatsApp', dueOpen: 'This order has not been paid yet.', unpaidB: 'Unpaid', due: 'Amount due', dueX: 'ZİMAS has sent you a payment request.', payNow: 'Pay now', paidMsg: 'Payment received via the customer portal.', shop: 'New order', reorder: 'Order again', back: '← Back to my orders', shopT: 'New order', shopX: 'Choose models from the 2026 collection. After payment the order goes straight to ZİMAS in Kayseri.',
  add: 'Add', added: 'In cart', cart: 'Your cart', cartEmpty: 'No models chosen yet. Click “Add” on the left.', perUnit: 'per piece', perSet: 'per set', remove: 'Remove',
  total: 'Total', testPrice: 'Test prices (fictional)', toPay: 'Go to checkout', payT: 'Payment', company: 'Company', method: 'Payment method', methods: { card: 'Credit card', sepa: 'SEPA transfer', paypal: 'PayPal' },
  confirm: 'I have checked models, quantities, fabric and dimensions. The order goes straight into production.', payB: 'pay now (test)', payNote: 'Test environment: no real money is charged and no card details are requested.',
  doneT: 'Thank you – order received', doneX: 'The (test) payment is complete and ZİMAS has received your order. A confirmation email is on its way.', toOrder: 'View order',
  paidL: 'Paid (test)', paidVia: 'via', ordered: 'Order placed and paid via the customer portal.'
}
};
/* beheer (Zimas): Turks of Engels */
var A = {
tr: { newT: 'Yeni sipariş oluştur', cust: 'Müşteri firma adı', lang: 'Müşteri dili', mdl: 'Model', setsN: 'Adet', add: 'Model ekle', rm: 'Kaldır', create: 'Oluştur ve müşteriye e-posta gönder', all: 'Tüm siparişler',
  nextT: 'Sonraki adım', nextNote: 'Bu adım için not (isteğe bağlı)', nextPhoto: 'Bu adımın fotoğrafı – URL (isteğe bağlı)', pick: 'Örnek fotoğraf seç:', nextB: 'Tamamlandı & müşteriye bildir', back: 'Adımı geri al',
  planT: 'Planlama', planB: 'Kaydet ve müşteriye bildir', chT: 'Değişiklik talepleri', noCh: 'Açık talep yok.', ansOk: 'Kabul et', ansNo: 'Reddet', ansText: 'Müşteriye yanıt', ansCost: 'Ek ücret, örn. €120 (isteğe bağlı)', ansB: 'Yanıtla ve e-posta gönder',
  del: 'Siparişi sil', delQ: 'Bu siparişi silmek istediğinizden emin misiniz?', log: 'Gönderilen e-postalar', logTo: 'Alıcı', logSub: 'Konu', logAt: 'Zaman', waiting: 'Müşteri onayı bekleniyor', empty: 'Henüz sipariş yok. Soldaki formla ilk test siparişini oluşturun – müşteri hesabına otomatik e-posta gider.', finished: 'Teslim edildi', toCust: 'Müşteri görünümü', custL: 'Müşteri', viaPortal: 'Portaldan sipariş – ödendi', unpaid: 'Ödenmedi', sendReq: 'Ödeme talebi gönder', remind: 'Hatırlatma gönder', lastReq: 'Talep gönderildi', noReq: 'Henüz ödeme talebi gönderilmedi', reqSent1: 'Ödeme talebi gönderildi', reqSentN: '{n}× gönderildi (talep + hatırlatmalar)', last: 'son', sending: 'Gönderiliyor…', sentOk: 'Gönderildi', sentAgain: 'Tekrar gönderildi', sentFail: 'Gönderilemedi', sentToast: 'Müşteriye e-posta gönderildi.', paidShort: 'Ödendi', waitShort: 'Onay bekleniyor', notePh: 'Müşteriye not (isteğe bağlı)', doneTo: 'Tamam →', samplesShort: 'Örnek fotoğraf', tSteps: 'Adımlar', stage: 'Aşama', action: 'Yapılacaklar', chOne: 'Değişiklik talebi', optional: 'isteğe bağlı', tProd: 'Üretim', tDet: 'Sipariş detayları', addInfo: '+ Fotoğraf veya not ekle (isteğe bağlı)', photos: 'Bu adımın fotoğrafları', addPhotos: 'Galeriden ekle', takePhoto: 'Fotoğraf', uploading: 'Yükleniyor…', samples: 'Veya örnek fotoğraf kullanın (demo):', upFail: 'Fotoğraf yüklenemedi.', models: 'Modeller', newHint: 'Müşteriye onay için otomatik e-posta gönderilir.', custs: 'Müşteriler', reqs: 'Yeni talepler', noReqs: 'Bekleyen talep yok.', approved: 'Onaylı müşteriler', approve: 'Onayla', decline: 'Reddet', declined: 'Reddedildi', notePh2: 'Müşteriye not (isteğe bağlı)', mainCust: 'Test müşterisi (KLANT_EMAIL)', forCust: 'Müşteri hesabı', remove: 'Kaldır', since: 'tarihinden beri' },
en: { newT: 'Create new order', cust: 'Customer company', lang: 'Customer language', mdl: 'Model', setsN: 'Quantity', add: 'Add model', rm: 'Remove', create: 'Create and email the customer', all: 'All orders',
  nextT: 'Next step', nextNote: 'Note for the customer (optional)', nextPhoto: 'Photo of this step – URL (optional)', pick: 'Pick a sample photo:', nextB: 'Mark as done & notify customer', back: 'Undo step',
  planT: 'Planning', planB: 'Save and notify the customer', chT: 'Change requests', noCh: 'No open requests.', ansOk: 'Accept', ansNo: 'Decline', ansText: 'Reply to customer', ansCost: 'Extra cost, e.g. €120 (optional)', ansB: 'Reply and send email',
  del: 'Delete order', delQ: 'Are you sure you want to delete this order?', log: 'Emails sent', logTo: 'To', logSub: 'Subject', logAt: 'Time', waiting: 'Waiting for customer approval', empty: 'No orders yet. Create the first test order with the form on the left – the customer account gets an email automatically.', finished: 'Delivered', toCust: 'Customer view', custL: 'Customer', viaPortal: 'Ordered via portal – paid', unpaid: 'Unpaid', sendReq: 'Send payment request', remind: 'Send reminder', lastReq: 'Request sent', noReq: 'No payment request sent yet', reqSent1: 'Payment request sent', reqSentN: 'Sent {n}× (request + reminders)', last: 'last', sending: 'Sending…', sentOk: 'Sent', sentAgain: 'Sent again', sentFail: 'Not sent', sentToast: 'Email sent to the customer.', paidShort: 'Paid', waitShort: 'Awaiting approval', notePh: 'Note for the customer (optional)', doneTo: 'Done →', samplesShort: 'Sample photo', tSteps: 'Steps', stage: 'Stage', action: 'Action needed', chOne: 'Change request', optional: 'optional', tProd: 'Production', tDet: 'Order details', addInfo: '+ Add photos or a note (optional)', photos: 'Photos of this step', addPhotos: 'Add from gallery', takePhoto: 'Photo', uploading: 'Uploading…', samples: 'Or use a sample photo (demo):', upFail: 'Photo could not be uploaded.', models: 'Models', newHint: 'The customer automatically gets an email to approve the order.', custs: 'Customers', reqs: 'New requests', noReqs: 'No open requests.', approved: 'Approved customers', approve: 'Approve', decline: 'Decline', declined: 'Declined', notePh2: 'Note for the customer (optional)', mainCust: 'Test customer (KLANT_EMAIL)', forCust: 'Customer account', remove: 'Remove', since: 'since' }
};

/* ---------------- state ---------------- */
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
var q = (location.search.match(/[?&]lang=(de|tr|en)/) || [])[1];
var lang = q || ls('zimasTest.lang') || 'en'; if (q) ls('zimasTest.lang', q);
var S = { user: null, cfg: null, orders: [], log: [], sel: (location.hash || '').slice(1) || null, selStep: null, stage: 'email', email: '', note: '', busy: false, draft: [{ id: 'sofa-rolex', qty: 4, color: '', extra: '' }], view: 'orders', atab: 'steps', upl: [], uploading: false, cart: [], shopType: 'sofa', pay: 'card', done: null };
var app = document.getElementById('app');
var qMail = (location.search.match(/[?&]email=([^&#]+)/) || [])[1]; if (qMail) S.email = decodeURIComponent(qMail);
var qSend = /[?&]send=1/.test(location.search);
var qPay = (location.search.match(/[?&]pay=([\w-]+)/) || [])[1];
var qRev = (location.search.match(/[?&]review=([\w-]+)/) || [])[1];
var qStars = parseInt((location.search.match(/[?&]stars=([1-5])/) || [])[1], 10) || 0;
if (/[?&]view=customers/.test(location.search)) S.view = 'cust';
if (/[?&]apply=1/.test(location.search)) S.stage = 'apply';
if (qRev) { S.sel = qRev; S.revStars = qStars; S.revOpen = true; }
if (/[?&]expired=1/.test(location.search)) S.note = { de: 'Der Link ist abgelaufen – bitte melden Sie sich mit einem Code an.', tr: 'Bağlantının süresi doldu – lütfen kodla giriş yapın.', en: 'This link has expired – please sign in with a code.' }[lang];
function t(k) { return T[lang][k]; }
function a(k) { return (A[lang] || A.en)[k]; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function fmt(iso) { if (!iso) return '–'; return new Date(iso.length > 10 ? iso : iso + 'T12:00:00').toLocaleDateString(lang === 'tr' ? 'tr-TR' : lang === 'en' ? 'en-GB' : 'de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
function fmtT(iso) { return new Date(iso).toLocaleString(lang === 'tr' ? 'tr-TR' : lang === 'en' ? 'en-GB' : 'de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
function week(iso) { var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + 4 - (d.getDay() || 7)); var y = new Date(d.getFullYear(), 0, 1); return Math.ceil(((d - y) / 864e5 + 1) / 7); }
/* V2: 5 fases voor de klant; intern 9 stappen */
var PH = [[0], [1, 2, 3, 4], [5, 6], [7], [8]], NP = 5;
var PHASE = {"de": [["Bestellung & Freigabe", "Ihre Bestellung ist da. Sie prüfen Maße und Stoff und geben alles frei – erst dann startet die Produktion."], ["Produktion", "Gestell, Polsterung, Bezug und Montage in unserer Fabrik in Kayseri – mit Fotos aus der Werkstatt."], ["Qualitätskontrolle", "Wir prüfen Maße, Nähte, Stoff und Stabilität jedes Teils. Sie sehen ein Foto des fertigen Produkts."], ["Verpackt & bereit", "Transportsicher verpackt und bereit zur Verladung in den LKW."], ["Verladen & unterwegs", "Ihre Möbel sind im LKW auf dem Weg zu Ihnen."]], "tr": [["Sipariş ve onay", "Siparişiniz geldi. Ölçüleri ve kumaşı kontrol edip onaylarsınız – üretim ancak bundan sonra başlar."], ["Üretim", "İskelet, sünger, döşeme ve montaj Kayseri’deki fabrikamızda – atölyeden fotoğraflarla."], ["Kalite kontrol", "Her parçanın ölçüsünü, dikişini, kumaşını ve sağlamlığını kontrol ederiz. Bitmiş ürünün fotoğrafını görürsünüz."], ["Paketlendi, hazır", "Taşımaya uygun paketlendi ve tıra yüklenmeye hazır."], ["Yüklendi, yolda", "Mobilyalarınız tırda, size doğru yolda."]], "en": [["Order & approval", "Your order is in. You check dimensions and fabric and approve them – only then does production start."], ["Production", "Frame, foam, upholstery and assembly in our factory in Kayseri – with photos from the workshop."], ["Quality check", "We check the dimensions, seams, fabric and stability of every piece. You see a photo of the finished product."], ["Packed & ready", "Packed for transport and ready to be loaded onto the truck."], ["Loaded & on the way", "Your furniture is on the truck, on its way to you."]]};
function phaseOf(cur) { if (cur >= N) return NP; for (var p = 0; p < NP; p++) if (PH[p].indexOf(cur) >= 0) return p; return 0; }
function phTitles() { return (PHASE[lang] || PHASE.en).map(function (x) { return x[0]; }); }
function stepName(i) { return (PHASE[lang] || PHASE.en)[Math.min(phaseOf(i), NP - 1)][0]; }
function nextPhaseName(cur) { var p = phaseOf(cur); return p + 1 < NP ? (PHASE[lang] || PHASE.en)[p + 1][0] : ''; }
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
var FT = {
  de: { tag: 'Sofagarnituren, Ecksofas und Stühle – hergestellt in Kayseri.', coll: 'Kollektion', corp: 'Unternehmen', proto: 'Kundenportal: Prototyp (Praktikumsprojekt)' },
  tr: { tag: "Kayseri'de üretilen koltuk takımları, köşe takımları ve sandalyeler.", coll: 'Koleksiyon', corp: 'Kurumsal', proto: 'Müşteri portalı: prototip (staj projesi)' },
  en: { tag: 'Sofa sets, corner sofas and chairs made in Kayseri, Türkiye.', coll: 'Collection', corp: 'Company', proto: 'Customer portal: prototype (internship project)' }
};
function applyStatic() {
  document.querySelectorAll('[data-ft]').forEach(function (el) { el.textContent = FT[lang][el.dataset.ft]; });
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-nav]').forEach(function (el) { el.setAttribute('href', NAV[el.dataset.nav][lang]); });
  document.querySelectorAll('[data-navt]').forEach(function (el) { el.textContent = NAVT[lang][+el.dataset.navt]; });
  document.querySelectorAll('a.brand').forEach(function (el) { el.setAttribute('href', NAV.home[lang]); });
  document.querySelectorAll('.plang button').forEach(function (b) { b.setAttribute('aria-current', b.dataset.lang === lang ? 'true' : 'false'); });
  document.title = t('title') + ' | ZİMAS';
}

/* ---------------- weergaven ---------------- */
/* Definitief ontwerp (na test 2 + expertinterview): eigen maat per element i.p.v. alleen +80/+90 cm,
   extra's met prijs, stoffoto en de prijs vóór de bestelling. Bedragen zijn fictief (testprijzen). */
/* Stoffoto's per code bewust weggelaten (stof ziet er op een scherm anders uit dan in het echt);
   klanten vragen de kartela op. Later eventueel een systeem met foto's per stofcode. */
var FT = {
  de: { unit: 'Preis pro Einheit', note: 'Stoff wirkt beim Anfassen anders als auf dem Bildschirm – fordern Sie unsere Kartela an.' },
  tr: { unit: 'Birim fiyat', note: 'Kumaş elle tutulunca ekrandakinden farklıdır – kartelamızı isteyin.' },
  en: { unit: 'Price per unit', note: 'Fabric feels different in your hands than on a screen – request our swatch card.' }
};
function fabTile(code) { return code ? '<p class="c-fab-hint">' + (FT[lang] || FT.en).note + '</p>' : ''; }
function optsHTML(attr, l, c) {
  var Z = window.ZP, T = Z.TXT[lang] || Z.TXT.en;
  if (!c || c.type === 'chair') return '';
  var sizes = (c.pieces || []).filter(function (p) { return Z.width(p[1]); }).map(function (p) {
    var w = Z.width(p[1]), cur = (l.size || {})[p[0]] || 0;
    return '<label class="c-f"><span>' + (t('pieces')[p[0]] || p[0]) + '</span><select ' + attr + ' data-k="size.' + p[0] + '">' + Z.STEPS.map(function (d) {
      return '<option value="' + d + '"' + (d === cur ? ' selected' : '') + '>' + (w + d) + ' cm' + (d ? ' (' + (d > 0 ? '+' : '−') + Math.abs(d) + ')' : ' · ' + T.std) + '</option>';
    }).join('') + '</select></label>';
  }).join('');
  var e = Z.cleanExtras(c, l.extras);
  var ex = '<label class="c-f"><span>' + T.pillows + ' <em class="c-each">+ ' + eur(Z.PILLOW) + ' ' + T.each + '</em></span><input type="number" min="0" max="' + Z.PILLOW_MAX + '" ' + attr + ' data-k="x.pillows" value="' + (e.pillows || 0) + '"></label>' +
    '<label class="c-f"><span>' + T.legs + '</span><select ' + attr + ' data-k="x.legs"><option value="">' + T.legsStd + '</option>' + Object.keys(Z.LEGS).map(function (k) {
      return '<option value="' + k + '"' + (e.legs === k ? ' selected' : '') + '>' + T.legOpts[k] + ' (+ ' + eur(Z.LEGS[k]) + ')</option>';
    }).join('') + '</select></label>';
  return '<div class="c-size"><span class="c-size-h">' + T.size + '</span><div class="c-size-f">' + sizes + '</div></div><div class="c-size"><span class="c-size-h">' + T.extras + '</span><div class="c-size-f">' + ex + '</div></div>';
}
function priceHTML(l, c) {
  var Z = window.ZP, T = Z.TXT[lang] || Z.TXT.en, f = FT[lang] || FT.en, r = Z.calc(c, l);
  return '<dl class="c-price"><dt>' + T.base + '</dt><dd>' + eur(r.base) + '</dd>' +
    (r.fabric ? '<dt>' + T.fabric + ' ' + esc(l.color) + '</dt><dd>+ ' + eur(r.fabric) + '</dd>' : '') +
    (r.size ? '<dt>' + T.custom + '</dt><dd>+ ' + eur(r.size) + '</dd>' : '') +
    (r.extras ? '<dt>' + T.extras + '</dt><dd>+ ' + eur(r.extras) + '</dd>' : '') +
    '<dt class="c-unit">' + f.unit + '</dt><dd class="c-unit">' + eur(r.unit) + '</dd></dl>' +
    (r.custom ? '<p class="c-late">ℹ ' + T.week + '</p>' : '');
}
function lineOf(l) { return window.ZP.lineTotal(catBy(l.id), l, l.qty); }
function lineDesc(l) { return window.ZP.describe(catBy(l.id), l, lang); }
/* V2: vaste contactpersoon met WhatsApp i.p.v. berichten en wijzigingsformulier */
var CT = {
  de: { t: 'Ihr Ansprechpartner', n: 'Melike · Vertrieb ZİMAS', wa: 'WhatsApp', call: 'Anrufen', open: 'Noch änderbar: {f}. Änderungen einfach per WhatsApp oder Telefon.', none: 'Ihre Bestellung ist in Produktion. Bei Fragen erreichen Sie uns per WhatsApp oder Telefon.', msg: 'Hallo Melike, Frage zu Bestellung {id} ({m}): ' },
  tr: { t: 'Muhatabınız', n: 'Melike · ZİMAS Satış', wa: 'WhatsApp', call: 'Ara', open: 'Hâlâ değiştirilebilir: {f}. Değişiklikleri WhatsApp veya telefonla iletin.', none: 'Siparişiniz üretimde. Sorularınız için WhatsApp veya telefonla bize ulaşabilirsiniz.', msg: 'Merhaba Melike, {id} ({m}) siparişi hakkında: ' },
  en: { t: 'Your contact', n: 'Melike · ZİMAS Sales', wa: 'WhatsApp', call: 'Call', open: 'Still changeable: {f}. Just send changes via WhatsApp or phone.', none: 'Your order is in production. For questions, reach us via WhatsApp or phone.', msg: 'Hi Melike, about order {id} ({m}): ' }
};
function ctBar(o, open) {
  var c = CT[lang] || CT.en;
  var shown = open.filter(function (f) { return f !== 'color'; });
  var txt = shown.length ? c.open.replace('{f}', '<strong>' + shown.map(function (f) { return t('fields')[f]; }).join(', ') + '</strong>') : c.none;
  return '<div class="ct-bar"><div class="ct-who"><span class="ct-av">M</span><div><span>' + c.t + '</span><strong>' + c.n + '</strong></div></div><p>' + txt + '</p>' +
    '<div class="ct-btns"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/905303075815?text=' + encodeURIComponent(c.msg.replace('{id}', o.id).replace('{m}', o.model || '')) + '">' + c.wa + '</a><a class="btn" href="tel:+903525031905">' + c.call + '</a><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps?q=38.710464,35.339897">' + ({ de: 'Standort', tr: 'Konum', en: 'Location' }[lang] || 'Location') + '</a></div></div>';
}
function custCompany() {
  if (S.user && S.user.company) return S.user.company;
  var os = (S.orders || []).filter(function (o) { return o.customerName; });
  return os.length ? os[0].customerName : '';
}
function whoHTML() {
  var c = custCompany();
  return '<div class="who"><span class="who-l">' + t('roleK') + '</span>' + (c ? '<strong class="who-c">' + esc(c) + '</strong>' : '') + '<span class="who-e">' + esc(S.user.email) + '</span></div>';
}
function head(extra) {
  return '<section class="p-hero p-hero-sm wrap"><div class="inner d-top"><div><span class="eyebrow">' + t('title') + '</span><h1>' + (extra || t('title')) + '</h1><p class="o-sub">' + t('sub') + '</p></div>' +
    (S.user ? '<div class="d-acts">' + (S.user.role === 'zimas' ? '<span class="badge">' + t('roleZ') + ' · ' + esc(S.user.email) + '</span>' : whoHTML()) + '<button type="button" class="btn" data-act="logout">' + t('logout') + '</button></div>' : '') + '</div></section>';
}
function setupNote() {
  var c = S.cfg || {}, miss = [];
  if (c.mail === false) miss.push(t('setupMail')); if (c.db === false) miss.push(t('setupDb')); if (c.accounts === false) miss.push(t('setupAcc'));
  return miss.length ? '<div class="ap-banner" style="margin-bottom:20px"><div><strong>' + t('setup') + '</strong><p>' + miss.join(' · ') + '</p></div></div>' : '';
}
function viewApply() {
  var body = S.applied ? '<p>' + (S.applied === 'exists' ? t('rqExists') : t('rqDone')) + '</p><p class="p-hint"><button type="button" class="linkbtn" data-act="restart">' + t('rqBack') + '</button></p>'
    : '<p class="p-hint" style="margin:0 0 14px">' + t('rqX') + '</p>' +
      '<label>' + t('rqCo') + '<input name="company" required maxlength="80"></label><label>' + t('rqName') + '<input name="name" required maxlength="80" autocomplete="name"></label>' +
      '<label>' + t('email') + '<input type="email" name="email" required autocomplete="email" value="' + esc(S.email) + '"></label>' +
      '<div class="t-row"><label>' + t('rqCountry') + '<input name="country" maxlength="40" placeholder="Deutschland"></label><label>' + t('rqPhone') + '<input name="phone" maxlength="30" autocomplete="tel"></label></div>' +
      '<label>' + t('rqMsg') + '<textarea name="msg" rows="3" maxlength="600"></textarea></label><button class="btn fill" type="submit">' + t('rqSend') + '</button>' +
      (S.note ? '<p class="p-err" role="alert">' + S.note + '</p>' : '') + '<p class="p-hint"><button type="button" class="linkbtn" data-act="restart">' + t('rqBack') + '</button></p>';
  return head() + '<section class="wrap"><div class="inner p-entry" style="grid-template-columns:minmax(0,560px)"><form class="p-card p-login t-form" id="applyForm" novalidate><h2>' + t('rqT') + '</h2>' + body + '</form></div></section>';
}
function viewLogin() {
  if (S.stage === 'apply') return viewApply();
  var form = S.stage === 'email'
    ? '<label>' + t('email') + '<input type="email" name="email" autocomplete="email" required value="' + esc(S.email) + '"></label><button class="btn fill" type="submit">' + t('sendCode') + '</button>'
    : '<p class="p-hint" style="margin:0 0 14px">' + t('codeSent') + '</p><label>' + t('code') + '<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label><button class="btn fill" type="submit">' + t('verify') + '</button><p class="p-hint"><button type="button" class="linkbtn" data-act="restart">' + t('other') + '</button></p>';
  return head() + '<section class="wrap"><div class="inner p-entry" style="grid-template-columns:minmax(0,520px)">' + setupNote() +
    '<form class="p-card p-login" id="loginForm" novalidate><h2>' + t('verify') + '</h2>' + form + (S.note ? '<p class="p-err" role="alert">' + S.note + '</p>' : '') +
    (S.stage === 'email' ? '<p class="p-hint"><button type="button" class="linkbtn" data-act="apply">' + t('rqLink') + '</button></p>' : '') +
    '<p class="p-hint"><a class="arrow-link" href="/portal?lang=' + lang + '">' + t('demo') + ' →</a></p></form></div></section>';
}

function stepBlock(o, p) {
  var P = phaseOf(o.cur), st = p < P ? 'done' : p === P ? 'current' : 'next', steps = PH[p], last = steps[steps.length - 1];
  var dateTxt = st === 'done' ? '✓ ' + fmt(o.dates[last]) : fmt(o.dates[last]);
  var photos = [].concat.apply([], steps.map(function (k) { return o.photos[k] || []; })).map(function (u) { return '<button type="button" class="ph-img" data-photo="' + esc(u) + '"><img src="' + esc(u) + '" alt="" loading="lazy"></button>'; }).join('');
  var notes = steps.map(function (k) { return o.notes[k]; }).filter(Boolean).map(function (n) { return '<p class="tl-note">' + esc(n) + '</p>'; }).join('');
  var locks = Object.keys(FIELDS).filter(function (f) { return f !== 'color' && steps.indexOf(FIELDS[f]) >= 0; }).map(function (f) { return t('fields')[f]; });
  var ph = (PHASE[lang] || PHASE.en)[p];
  return '<ol class="tl"><li class="tl-step ' + st + '"><div class="tl-dot">' + (st === 'done' ? '✓' : p + 1) + '</div><div class="tl-body"><div class="tl-top"><h3>' + esc(ph[0]) + '</h3><span class="tl-st">' + t('st_' + st) + '</span><span class="tl-date">' + dateTxt + '</span></div>' +
    '<p>' + esc(ph[1]) + '</p>' + notes + (photos ? '<div class="tl-photos">' + photos + '</div>' : '') +
    (locks.length && st !== 'done' ? '<p class="hw-lock">' + t('lockFrom') + ' <strong>' + locks.join(', ') + '</strong></p>' : '') + '</div></li></ol>';
}
/* 5 fasen duidelijk naast elkaar (zelfde stepper als het klantportaal) */
function stepperT(o, sel) {
  var P = phaseOf(o.cur), h = '';
  for (var p = 0; p < NP; p++) {
    var st = p < P ? 'done' : p === P ? 'current' : 'next';
    h += '<li class="stp-i ' + st + (p === sel ? ' on' : '') + '"><button type="button" data-act="phsel" data-p="' + p + '"><span class="stp-n">' + (st === 'done' ? '✓' : p + 1) + '</span><span class="stp-t">' + esc(phTitles()[p]) + '</span></button></li>';
  }
  return '<ol class="stp">' + h + '</ol>';
}
function specHTML(o) {
  var items = o.items && o.items.length ? o.items : [{ model: o.model, qty: o.sets, fabric: o.fabric, color: o.color, extra: o.extra, img: o.img, pieces: (o.pieces || []).map(function (p) { return [p[0], p[2]]; }) }];
  return '<div class="t-items">' + items.map(function (i) {
    var rows = (i.pieces || []).map(function (p) { return '<tr><td>' + (t('pieces')[p[0]] || esc(p[0])) + '</td><td>' + esc(p[1]) + '</td></tr>'; }).join('');
    return '<div class="t-item"><img src="' + esc(i.img || IMG + 'cover.webp') + '" alt=""><div><h4>' + itemName(i) + ' <em>×' + i.qty + '</em></h4><dl class="sp-dl"><dt>' + t('fabric') + '</dt><dd>' + esc(i.fabric || '–') + '</dd>' +
      (i.color ? '<dt>' + t('color') + '</dt><dd>' + esc(i.color) + '</dd>' : '') + (i.extra ? '<dt>' + t('extra') + '</dt><dd>' + esc(i.extra) + '</dd>' : '') + (i.price ? '<dt>' + ({ de: 'Preis', tr: 'Fiyat', en: 'Price' }[lang] || 'Price') + '</dt><dd>' + eur(i.price) + ' × ' + i.qty + ' = <b>' + eur(i.lineTotal || i.price * i.qty) + '</b></dd>' : '') + '</dl>' +
      (rows ? '<table class="sp-table"><thead><tr><th>' + t('piece') + '</th><th>' + t('size') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' : '') + '</div></div>';
  }).join('') + '</div>';
}
function msgsHTML(o) {
  return '<ul class="msgs">' + o.msgs.slice().reverse().map(function (m) {
    var me = (S.user.role === 'zimas') === (m.from === 'zimas');
    var who = m.from === 'zimas' ? t('zimas') : (S.user.role === 'zimas' ? esc(o.customerName) : t('you'));
    var body = m.auto === 'paid' ? t('paidMsg') : m.auto === 'ordered' ? t('ordered') : m.auto === 'approved' ? t('autoApproved') : m.kind === 'answer' ? '<b>' + (m.decision === 'ok' ? t('ok') : t('no')) + '</b>' + (m.text ? ' – ' + esc(m.text) : '') + (m.decision === 'ok' && m.cost ? ' · ' + t('cost') + ': ' + esc(m.cost) : '') : esc(m.text);
    var tag = m.kind === 'change' ? '<span class="m-tag">' + t('change') + ': ' + (itemLabel(o, m) ? itemLabel(o, m) + ' – ' : '') + t('fields')[m.field] + '</span><span class="m-status ' + m.status + '">' + (m.status === 'pending' ? t('pending') : t('answered')) + '</span>' : '';
    return '<li class="msg ' + (me ? 'me' : 'them') + '"><div class="m-head"><span class="m-from">' + who + '</span><span class="m-date">' + fmtT(m.at) + '</span>' + tag + '</div><p>' + body + '</p></li>';
  }).join('') + '</ul>';
}
function orderHead(o) {
  var pct = Math.round(Math.min(phaseOf(o.cur), NP) / NP * 100);
  return '<div class="o-head"><img src="' + esc(o.img || IMG + 'cover.webp') + '" alt=""><div><span class="o-id">' + o.id + (S.user.role === 'zimas' ? ' · ' + esc(o.customerName) : '') + '</span><h2>' + esc(o.model) + ' <em>· ' + o.sets + ' ' + t('sets') + '</em></h2>' +
    '<p class="o-sub">' + (o.cur >= N ? t('delivered') : t('step') + ' ' + (phaseOf(o.cur) + 1) + ' ' + t('of') + ' ' + NP + ' · ' + stepName(o.cur)) + '</p>' + segBar(o.cur) + '</div>' +
    '<div class="o-dates"><div><span>' + t('load') + '</span><strong>' + fmt(o.load) + '</strong></div><div><span>' + t('deliver') + '</span><strong>' + t('week') + ' ' + week(o.deliver) + '</strong></div></div></div>';
}
function orderCards(list) {
  return list.map(function (o) {
    var pct = Math.round(Math.min(phaseOf(o.cur), NP) / NP * 100);
    var unpaid = !o.payment ? ' <span class="badge bad">' + t('unpaidB') + '</span>' : '';
    var badge = o.needsApproval ? '<span class="badge warn">' + ({ de: 'Prüfen (optional)', tr: 'Kontrol (isteğe bağlı)', en: 'Check (optional)' }[lang] || 'Check (optional)') + '</span>' : '<span class="badge">' + (o.cur >= N ? t('delivered') : stepName(o.cur)) + '</span>';
    var open = o.msgs.filter(function (m) { return m.kind === 'change' && m.status === 'pending'; }).length;
    if (S.user.role === 'zimas' && open) badge += ' <span class="badge warn">' + open + ' ' + t('change') + '</span>';
    badge += unpaid;
    return '<button type="button" class="o-card' + (o.id === S.sel ? ' on' : '') + '" data-order="' + o.id + '"><img src="' + esc(o.img || IMG + 'cover.webp') + '" alt="" loading="lazy"><span class="o-meta"><span class="o-id">' + o.id + '</span>' + (S.user.role === 'zimas' ? '<span class="o-co">' + esc(o.customerName) + '</span>' : '') + '<strong>' + esc(o.model) + '</strong><span class="o-sub">' + o.sets + ' ' + t('sets') + ' · ' + fmt(o.load) + '</span><span class="o-bar"><i style="width:' + pct + '%"></i></span>' + badge + '</span></button>';
  }).join('');
}

function starsHTML(n) { var h = ''; for (var i = 1; i <= 5; i++) h += '<span class="' + (i <= n ? 'on' : '') + '">★</span>'; return '<span class="stars-ro">' + h + '</span>'; }
function delivBox(o) {
  if (o.cur < N) return '';
  var d = (o.dates || [])[N - 1];
  var rev;
  if (o.review && !S.revOpen) rev = '<div class="dv-rev">' + starsHTML(o.review.stars) + (o.review.text ? '<p>“' + esc(o.review.text) + '”</p>' : '') + '<p class="p-hint">' + t('revThanks') + ' <button type="button" class="linkbtn" data-act="revedit">' + t('revEdit') + '</button></p>' + (o.review.stars >= 4 ? '<p class="p-hint" style="margin-top:12px">' + t('revGx') + '</p>' + (S.reviewUrl ? '<a class="btn g-rev" href="' + esc(S.reviewUrl) + '" target="_blank" rel="noopener">' + t('revG') + '</a>' : '') : '') + '</div>';
  else {
    var cur = S.revStars || (o.review && o.review.stars) || 0, btns = '';
    for (var i = 1; i <= 5; i++) btns += '<button type="button" class="star' + (i <= cur ? ' on' : '') + '" data-act="star" data-n="' + i + '" aria-label="' + i + '">★</button>';
    rev = '<form class="dv-rev" id="reviewForm"><h3>' + t('revT') + '</h3><div class="stars">' + btns + '</div><textarea name="text" rows="3" placeholder="' + t('revPh') + '">' + esc(S.revText != null ? S.revText : (o.review && o.review.text) || '') + '</textarea><div class="rev-btns"><button class="btn fill" type="submit">' + t('revB') + '</button>' + (S.reviewUrl ? '<a class="btn g-rev" href="' + esc(S.reviewUrl) + '" target="_blank" rel="noopener">' + t('revG') + '</a>' : '') + '</div></form>';
  }
  return '<div class="dv-box" id="delivBox"><div class="dv-top"><span class="dv-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><div><strong>' + t('delivered') + '</strong><span>' + (d ? t('delivOn') + ' ' + fmt(d) + ' · ' : '') + t('delivX') + '</span></div></div>' + rev + '</div>';
}
function apAlertT(o) {
  var w = S.orders.filter(function (x) { return x.needsApproval; });
  if (!w.length) return '';
  var lbl = { de: ['Wartet auf Ihre Freigabe:', 'Jetzt prüfen'], tr: ['Onayınızı bekliyor:', 'Şimdi kontrol et'], en: ['Waiting for your approval:', 'Check now'] }[lang] || ['Waiting for your approval:', 'Check now'];
  return '<div class="ap-alert"><span class="ap-dot">!</span><p><strong>' + lbl[0] + '</strong> ' + w.map(function (x) { return esc(x.model) + ' (' + x.id + ')'; }).join(', ') + '</p>' +
    (o.needsApproval ? '' : '<button type="button" class="btn fill" data-order="' + w[0].id + '">' + lbl[1] + ' →</button>') + '</div>';
}
function viewCustomer() {
  if (!S.sel) { var wt = S.orders.filter(function (x) { return x.needsApproval; })[0]; if (wt) S.sel = wt.id; }
  var o = S.orders.filter(function (x) { return x.id === S.sel; })[0] || S.orders[0];
  var shopBtn = '<section class="wrap"><div class="inner"><p><button type="button" class="btn fill" data-act="vshop">+ ' + t('shop') + '</button></p></div></section>';
  if (!o) return head(t('roleK')) + shopBtn + '<section class="wrap"><div class="inner"><div class="p-card">' + t('none') + '</div></div></section>';
  S.sel = o.id;
  var i = S.selStep == null ? Math.min(phaseOf(o.cur), NP - 1) : S.selStep;
  var open = Object.keys(FIELDS).filter(function (f) { return o.cur < FIELDS[f]; });
  var approve = o.needsApproval
    ? '<form class="ap-box" id="approveForm"><h3>' + t('apT') + '</h3><p>' + t('apX') + '</p>' + specHTML(o) + '<label class="ap-check"><input type="checkbox" required> <span>' + t('apC') + '</span></label><button class="btn fill" type="submit" disabled>' + t('apB') + '</button></form>'
    : '<div style="margin-top:22px">' + specHTML(o) + '<p class="ap-ok">✓ ' + t('apDone') + ' ' + fmt(o.approvedOn) + '</p></div>';
  var change = open.length
    ? '<form class="p-card t-form" id="changeForm"><h3>' + t('chT') + '</h3>' + ((o.items || []).length > 1 ? '<label>' + t('item') + '<select name="item"><option value="">' + t('allItems') + '</option>' + o.items.map(function (it, n) { return '<option value="' + n + '">' + esc(it.model) + (it.type && it.type !== 'sofa' ? ' (' + TYPE[it.type][lang] + ')' : '') + ' ×' + it.qty + '</option>'; }).join('') + '</select></label>' : '') + '<label>' + t('chField') + '<select name="field">' + open.map(function (f) { return '<option value="' + f + '">' + t('fields')[f] + '</option>'; }).join('') + '</select></label><label>' + t('chText') + '<textarea name="text" rows="3" required></textarea></label><button class="btn fill" type="submit">' + t('chB') + '</button></form>'
    : '<div class="p-card t-form"><h3>' + t('chT') + '</h3><p class="p-hint">' + t('chNone') + '</p></div>';
  return head(t('roleK')) + shopBtn + '<section class="wrap"><div class="inner d-grid"><aside class="d-side"><span class="tracked">' + t('orders') + '</span>' + orderCards(S.orders) + '</aside><div class="d-main">' + orderHead(o) + (o.needsApproval ? '<div style="margin-top:20px">' + approve + '</div>' : '') + ctBar(o, open) + payLine(o) +
    (!o.payment ? '<div class="b-pay due"><div><strong>' + t('due') + ': ' + eur(orderTotal(o)) + '</strong><span>' + (o.payReq ? t('dueX') : t('dueOpen')) + '</span></div><button type="button" class="btn fill" data-act="paynow" data-id="' + o.id + '">' + t('payNow') + '</button></div>' : '') +
    delivBox(o) +
    '<p style="margin-top:12px"><button type="button" class="btn" data-act="reorder">↻ ' + t('reorder') + '</button></p>' +
    '<div style="margin-top:20px">' + stepperT(o, i) + '</div><div class="jr-detail">' + stepBlock(o, i) + '</div>' + (o.needsApproval ? '' : approve) +
    '</div></div></section>';
}

function viewZimas() {
  var nav = '<section class="wrap"><div class="inner z-bar"><button type="button" class="btn' + (S.view === 'orders' ? ' fill' : '') + '" data-act="zorders">' + a('all') + '</button>' +
    '<button type="button" class="btn' + (S.view === 'new' ? ' fill' : '') + '" data-act="znew">+ ' + a('newT') + '</button>' +
    '<button type="button" class="btn' + (S.view === 'cust' ? ' fill' : '') + '" data-act="zcust">' + a('custs') + (pendingApps().length ? ' <span class="badge warn">' + pendingApps().length + '</span>' : '') + '</button>' +
    '<button type="button" class="btn' + (S.view === 'log' ? ' fill' : '') + '" data-act="zlog">' + a('log') + ' (' + (S.log || []).length + ')</button></div></section>';
  if (S.view === 'new') return head(t('roleZ')) + nav + zNew();
  if (S.view === 'log') return head(t('roleZ')) + nav + zLog();
  if (S.view === 'cust') return head(t('roleZ')) + nav + zCust();
  var o = S.orders.filter(function (x) { return x.id === S.sel; })[0] || S.orders[0];
  if (!o) return head(t('roleZ')) + nav + '<section class="wrap"><div class="inner"><div class="p-card">' + a('empty') + '</div></div></section>';
  S.sel = o.id;
  var side = '<aside class="d-side"><span class="tracked">' + a('all') + ' (' + S.orders.length + ')</span>' + orderCards(S.orders) + '</aside>';
  return head(t('roleZ')) + nav + '<section class="wrap"><div class="inner d-grid">' + side + '<div class="d-main">' + zOrder(o) + '</div></div></section>';
}
function zPending(o) { return o.msgs.filter(function (m) { return m.kind === 'change' && m.status === 'pending'; }); }
function segBar(cur) {
  var h = '', P = phaseOf(cur);
  for (var i = 0; i < NP; i++) h += '<i class="' + (i < P ? 'd' : i === P ? 'c' : '') + '"></i>';
  return '<div class="b-seg">' + h + '</div>';
}
function zOrder(o) {
  var pend = zPending(o), done = o.cur >= N;
  var picks = PICKS.concat([[(o.img || '').replace(IMG, ''), o.items && o.items[0] ? o.items[0].model : '']]).filter(function (p) { return p[0]; }).map(function (p) { return '<button type="button" class="t-pick" data-pick="' + IMG + p[0] + '"><img src="' + IMG + p[0] + '" alt=""></button>'; }).join('');
  var summary = o.items && o.items.length ? o.items.map(function (i) { return i.qty + '× ' + esc(i.model); }).join(' · ') : o.sets + '× ' + esc(o.model);
  /* hoofdkaart */
  var card = '<form class="b-card" id="advanceForm">' +
    '<div class="b-top"><div><h2 class="b-co">' + esc(o.customerName) + '</h2><p class="b-meta">' + o.id + ' · ' + summary + '</p></div>' + (o.payment ? '<span class="pill ok">' + a('paidShort') + '</span>' : '<span class="pill bad">' + a('unpaid') + '</span>') + '</div>' +
    '<div class="b-big"><span class="b-num">' + Math.min(phaseOf(o.cur) + 1, NP) + '<small>/' + NP + '</small></span><span class="b-step">' + (done ? a('finished') : stepName(o.cur)) + '</span></div>' + segBar(o.cur) +
    '<p class="b-meta">' + t('load') + ': ' + fmt(o.load) + '</p>' +
    (o.payment ? '' : '<div class="b-pay"><div><strong>' + a('unpaid') + (orderTotal(o) ? ' · ' + eur(orderTotal(o)) : '') + '</strong><span>' + (o.payReq ? (o.payReq.count > 1 ? a('reqSentN').replace('{n}', o.payReq.count) : a('reqSent1')) + ' · ' + a('last') + ' ' + fmtT(o.payReq.last) : a('noReq')) + '</span></div>' +
      (S.paySent && S.paySent.id === o.id ? '<span class="b-sent' + (S.paySent.ok ? '' : ' err') + '">' + (S.paySent.ok ? '✓ ' + (o.payReq && o.payReq.count > 1 ? a('sentAgain') : a('sentOk')) : '✗ ' + a('sentFail')) + '</span>' : '') +
      '<button type="button" class="btn" data-act="payreq">' + (o.payReq ? a('remind') : a('sendReq')) + '</button></div>') +
    (done ? '' :
      (S.upl.length ? '<div class="up-row">' + S.upl.map(function (u, i) { return '<div class="up-th"><img src="' + esc(u) + '" alt=""><button type="button" class="up-x" data-act="rmupl" data-i="' + i + '" aria-label="' + a('rm') + '">×</button></div>'; }).join('') + '</div>' : '') +
      '<input class="b-note" name="note" maxlength="500" placeholder="' + a('notePh') + '" value="' + esc(S.noteDraft || '') + '">' +
      '<div class="b-act"><label class="btn b-cam' + (S.uploading ? ' busy' : '') + '"><input type="file" accept="image/*" capture="environment" hidden id="upCam"><svg class="b-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg> ' + (S.uploading ? a('uploading') : a('takePhoto')) + '</label>' +
      '<button class="btn fill b-done" type="submit">' + a('doneTo') + ' ' + (nextPhaseName(o.cur) || a('finished')) + '</button></div>' +
      '<div class="b-small"><label class="linkbtn"><input type="file" accept="image/*" multiple hidden id="upFile">' + a('addPhotos') + '</label><span>·</span><details class="b-demo"><summary class="linkbtn">' + a('samplesShort') + '</summary><div class="t-picks">' + picks + '</div></details><span>·</span><button type="button" class="linkbtn" data-act="back">' + a('back') + '</button></div>') +
    '</form>';
  if (done) card += '<div class="dv-box z"><div class="dv-top"><span class="dv-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><div><strong>' + a('finished') + '</strong><span>' + ((o.dates || [])[N - 1] ? t('delivOn') + ' ' + fmt(o.dates[N - 1]) : '') + '</span></div></div><div class="dv-rev"><span class="tracked">' + t('revL') + '</span>' + (o.review ? starsHTML(o.review.stars) + (o.review.text ? '<p>“' + esc(o.review.text) + '”</p>' : '') + '<p class="p-hint">' + fmtT(o.review.at) + '</p>' : '<p class="p-hint">' + t('revNone') + '</p>') + '</div></div>';
  /* actie nodig */
  var todo = '';
  if (o.needsApproval) todo += '<div class="z-todo wait">' + a('waiting') + '</div>';
  pend.forEach(function (m) {
    todo += '<form class="z-todo t-answer" data-change="' + m.id + '"><div class="z-todo-h"><span class="z-tag">' + a('chOne') + '</span><strong>' + (itemLabel(o, m) ? itemLabel(o, m) + ' – ' : '') + t('fields')[m.field] + '</strong><span class="m-date">' + fmtT(m.at) + '</span></div>' +
      '<p class="z-req">“' + esc(m.text) + '”</p><div class="z-ans"><input name="text" placeholder="' + a('ansText') + ' (' + a('optional') + ')"><input name="cost" placeholder="' + a('ansCost') + '"></div>' +
      '<div class="z-btns"><button class="btn z-ok" type="submit" name="decision" value="ok">✓ ' + a('ansOk') + '</button><button class="btn z-no" type="submit" name="decision" value="no">✕ ' + a('ansNo') + '</button></div></form>';
  });
  /* tabs */
  if (S.atab === 'prod') S.atab = 'steps';
  var tabs = [['steps', a('tSteps')], ['det', a('tDet')], ['msg', t('msgs') + ' (' + o.msgs.filter(function (m) { return m.text || m.kind; }).length + ')'], ['plan', a('planT')]].map(function (x) {
    return '<button type="button" class="tab' + (S.atab === x[0] ? ' on' : '') + '" data-act="atab" data-t="' + x[0] + '">' + x[1] + '</button>';
  }).join('');
  var body = '';
  if (S.atab === 'det') body = payLine(o) + specHTML(o) + '<p style="margin-top:26px"><button type="button" class="linkbtn" data-act="delete">' + a('del') + '</button></p>';
  else if (S.atab === 'msg') body = '<form class="t-form" id="msgForm"><textarea name="text" rows="3" placeholder="' + t('msgPh') + '" required></textarea><button class="btn fill" type="submit">' + t('send') + '</button></form>' + msgsHTML(o);
  else if (S.atab === 'plan') body = '<form class="t-form" id="planForm"><div class="t-row"><label>' + t('load') + '<input type="date" name="load" value="' + o.load + '"></label><label>' + t('deliver') + '<input type="date" name="deliver" value="' + o.deliver + '"></label></div><button class="btn fill" type="submit">' + a('planB') + '</button></form>';
  else { var si = S.selStep == null ? Math.min(phaseOf(o.cur), NP - 1) : S.selStep; body = stepperT(o, si) + '<div class="jr-detail">' + stepBlock(o, si) + '</div>'; }
  return (todo ? '<div class="z-todos">' + todo + '</div>' : '') + card + '<div class="tabs" role="tablist" style="margin-top:26px">' + tabs + '</div><div class="tab-body">' + body + '</div>';
}
function zNew() {
  var lines = S.draft.map(function (d, i) {
    var c = catBy(d.id) || { img: IMG + 'cover.webp', name: '…', type: 'sofa', fabric: '', price: 0 };
    return '<div class="z-line"><img src="' + c.img + '" alt=""><div class="z-line-b"><div class="z-line-h"><strong>' + c.name + '</strong><span class="t-type">' + typeName(c.type) + ' · ' + c.fabric + '</span>' + (S.draft.length > 1 ? '<button type="button" class="c-rm" data-act="rmline" data-i="' + i + '">' + a('rm') + '</button>' : '') + '</div>' +
      '<div class="z-line-f"><label class="c-f c-wide2"><span>' + a('mdl') + '</span><select data-di="' + i + '" data-k="id">' + modelOptions(d.id) + '</select></label>' +
      '<label class="c-f"><span>' + a('setsN') + '</span><input type="number" min="1" max="999" data-di="' + i + '" data-k="qty" value="' + d.qty + '"></label>' +
      '<label class="c-f"><span>' + t('color') + '</span><select data-di="' + i + '" data-k="color">' + window.kartelaOptions(d.color, t('colorPh') + (c.fabric ? ' (' + c.fabric + ')' : '')) + '</select></label>' +
      '</div>' + fabTile(d.color) + optsHTML('data-di="' + i + '"', d, c) + priceHTML(d, c) + '</div></div>';
  }).join('');
  return '<section class="wrap"><div class="inner"><form class="p-card t-form z-new" id="createForm"><h3>' + a('newT') + '</h3>' +
    ((S.apps || []).some(function (x) { return x.status === 'approved'; }) ? '<label>' + a('forCust') + '<select name="customer" data-act-change="pickcust"><option value="">' + a('mainCust') + '</option>' + S.apps.filter(function (x) { return x.status === 'approved'; }).map(function (x) { return '<option value="' + esc(x.email) + '"' + (S.newCust === x.email ? ' selected' : '') + '>' + esc(x.company) + ' · ' + esc(x.email) + '</option>'; }).join('') + '</select></label>' : '') +
    '<div class="t-row"><label>' + a('cust') + '<input name="customerName" value="' + esc(S.custName || 'Testkunde Möbel GmbH') + '" required></label><label>' + a('lang') + '<select name="lang"><option value="en">English</option><option value="de">Deutsch</option><option value="tr">Türkçe</option></select></label></div>' +
    '<p class="t-lbl">' + a('models') + '</p>' + lines + '<p><button type="button" class="btn" data-act="addline">+ ' + a('add') + '</button></p>' +
    '<button class="btn fill" type="submit">' + a('create') + '</button><p class="p-hint">' + a('newHint') + '</p></form></div></section>';
}
function pendingApps() { return (S.apps || []).filter(function (x) { return x.status === 'pending'; }); }
function zCust() {
  var pend = pendingApps(), ok = (S.apps || []).filter(function (x) { return x.status === 'approved'; });
  var info = function (x) { return '<p class="z-req"><strong>' + esc(x.name) + '</strong> · ' + esc(x.email) + (x.country ? ' · ' + esc(x.country) : '') + (x.phone ? ' · ' + esc(x.phone) : '') + '</p>' + (x.msg ? '<p>“' + esc(x.msg) + '”</p>' : ''); };
  var reqs = pend.length ? pend.map(function (x) {
    return '<form class="z-todo t-app" data-email="' + esc(x.email) + '"><div class="z-todo-h"><span class="z-tag">' + a('reqs').replace(/s$/, '') + '</span><strong>' + esc(x.company) + '</strong><span class="m-date">' + fmtT(x.at) + '</span></div>' + info(x) +
      '<div class="z-ans"><input name="note" placeholder="' + a('notePh2') + '"></div><div class="z-btns"><button class="btn z-ok" type="submit" name="decision" value="approve">✓ ' + a('approve') + '</button><button class="btn z-no" type="submit" name="decision" value="decline">✕ ' + a('decline') + '</button></div></form>';
  }).join('') : '<p class="p-hint">' + a('noReqs') + '</p>';
  var list = '<div class="cu-list"><div class="cu-row"><strong>' + a('mainCust') + '</strong><span>' + esc(S.mainCust || '') + '</span></div>' + ok.map(function (x) {
    return '<div class="cu-row"><strong>' + esc(x.company) + '</strong><span>' + esc(x.name) + ' · ' + esc(x.email) + (x.country ? ' · ' + esc(x.country) : '') + ' · ' + a('since') + ' ' + fmt(x.decidedAt) + '</span><button type="button" class="linkbtn" data-act="rmcust" data-email="' + esc(x.email) + '">' + a('remove') + '</button></div>';
  }).join('') + '</div>';
  return '<section class="wrap"><div class="inner"><div class="p-card" style="margin-bottom:22px"><h3>' + a('reqs') + '</h3>' + reqs + '</div><div class="p-card" style="margin-bottom:80px"><h3>' + a('approved') + '</h3>' + list + '</div></div></section>';
}
function zLog() {
  return '<section class="wrap"><div class="inner"><div class="p-card" style="margin-bottom:80px"><h3 class="dl-h">' + a('log') + '</h3><div style="overflow-x:auto"><table class="sp-table t-log"><thead><tr><th>' + a('logAt') + '</th><th>' + a('logTo') + '</th><th>' + a('logSub') + '</th><th></th></tr></thead><tbody>' +
    (S.log || []).map(function (m) { return '<tr><td>' + fmtT(m.at) + '</td><td>' + esc(m.to) + '</td><td>' + esc(m.subject) + '</td><td>' + (m.ok ? '✓' : '✗ ' + esc(m.error || '')) + '</td></tr>'; }).join('') + '</tbody></table></div></div></div></section>';
}

/* ---------------- winkel (klant bestelt zelf) ---------------- */
function cartTotal() { return S.cart.reduce(function (n, l) { return n + lineOf(l); }, 0); }
function cartHTML(checkout) {
  if (!S.cart.length) return '<p class="p-hint">' + t('cartEmpty') + '</p>';
  return '<div class="c-lines">' + S.cart.map(function (l, i) {
    var c = catBy(l.id);
    return '<div class="c-line"><button type="button" class="c-img" data-photo="' + c.img + '" aria-label="' + esc(c.name) + '"><img src="' + c.img + '" alt="' + esc(c.name) + '"></button><div class="c-body"><div class="c-top"><strong>' + c.name + '</strong><span class="t-type">' + typeName(c.type) + '</span><b class="c-sum">' + eur(lineOf(l)) + '</b></div>' +
      '<p class="o-sub">' + t('fabric') + ': ' + c.fabric + ' · ' + eur(c.price) + ' ' + (c.type === 'sofa' ? t('perSet') : t('perUnit')) + '</p>' +
      (checkout ? '<p><b>' + l.qty + ' ×</b>' + (l.color ? ' · ' + t('color') + ': ' + esc(l.color) : '') + (lineDesc(l) ? ' · ' + esc(lineDesc(l)) : '') + '</p>' + priceHTML(l, c) :
      '<div class="c-fields"><label class="c-f c-qty"><span>' + t('qty') + '</span><input type="number" min="1" max="999" data-ci="' + i + '" data-k="qty" value="' + l.qty + '"></label>' +
      '<label class="c-f"><span>' + t('color') + '</span><select data-ci="' + i + '" data-k="color">' + window.kartelaOptions(l.color, t('colorPh') + ' (' + c.fabric + ')') + '</select></label>' +
      '</div>' + fabTile(l.color) + optsHTML('data-ci="' + i + '"', l, c) + priceHTML(l, c) +
      '<button type="button" class="c-rm" data-act="rmcart" data-i="' + i + '" aria-label="' + t('remove') + '">' + t('remove') + '</button>') +
      '</div></div>';
  }).join('') + '</div><p class="c-total"><span>' + t('total') + '</span><b>' + eur(cartTotal()) + '</b></p><p class="p-hint">' + t('testPrice') + '</p>';
}
function viewShop() {
  var tabs = ['sofa', 'corner', 'chair'].map(function (ty) { return '<button type="button" class="tab' + (S.shopType === ty ? ' on' : '') + '" data-act="shoptype" data-ty="' + ty + '">' + typeName(ty) + '</button>'; }).join('');
  var grid = CAT.filter(function (c) { return c.type === S.shopType; }).map(function (c) {
    var inCart = S.cart.some(function (l) { return l.id === c.id; });
    return '<div class="s-card"><button type="button" class="s-img" data-photo="' + c.img + '"><img src="' + c.img + '" alt="' + esc(c.name) + '" loading="lazy"></button><div class="s-body"><h3>' + c.name + '</h3><span class="t-type">' + typeName(c.type) + '</span>' +
      '<p class="o-sub">' + t('fabric') + ': ' + c.fabric + (c.pieces.length ? '<br>' + c.pieces.map(function (p) { return (t('pieces')[p[0]] || p[0]) + ' ' + p[1]; }).join(' · ') : '') + '</p>' +
      '<div class="s-foot"><b>' + eur(c.price) + '</b><button type="button" class="btn' + (inCart ? '' : ' fill') + '" data-act="addcart" data-id="' + c.id + '">' + (inCart ? '✓ ' + t('added') : '+ ' + t('add')) + '</button></div></div></div>';
  }).join('');
  return head(t('shopT')) + '<section class="wrap"><div class="inner"><p><button type="button" class="btn back-btn" data-act="vorders">' + t('back') + '</button></p><p class="lead" style="margin:10px 0 18px">' + t('shopX') + '</p></div></section>' +
    '<section class="wrap"><div class="inner s-grid"><div><div class="tabs" role="tablist">' + tabs + '</div><div class="s-cards">' + grid + '</div></div>' +
    '<aside class="p-card s-cart"><h3 class="dl-h">' + t('cart') + '</h3>' + cartHTML(false) + '<div class="kart-note"><strong>' + t('kartT') + '</strong><p>' + t('kartX') + '</p><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/905303075815?text=' + encodeURIComponent('Merhaba, ZİMAS kumaş kartelası talep etmek istiyorum. Teşekkür ederim.') + '">' + t('kartB') + '</a></div>' + (S.cart.length ? '<button type="button" class="btn fill" style="width:100%;margin-top:14px" data-act="checkout">' + t('toPay') + ' →</button>' : '') + '</aside></div></section>';
}
function viewCheckout() {
  var prev = S.orders[0] ? S.orders[0].customerName : '';
  var m = ['card', 'sepa', 'paypal'].map(function (k) { return '<label class="pay-opt' + (S.pay === k ? ' on' : '') + '"><input type="radio" name="method" value="' + k + '"' + (S.pay === k ? ' checked' : '') + '> ' + t('methods')[k] + '</label>'; }).join('');
  return head(t('payT')) + '<section class="wrap"><div class="inner"><p><button type="button" class="btn back-btn" data-act="vshop">← ' + t('shop') + '</button></p></div></section>' +
    '<section class="wrap"><div class="inner s-grid"><div class="p-card"><h3 class="dl-h">' + t('cart') + '</h3>' + cartHTML(true) + '</div>' +
    '<form class="p-card t-form s-cart" id="payForm"><h3>' + t('payT') + '</h3><label>' + t('company') + '<input name="company" value="' + esc(prev) + '" required></label>' +
    '<p class="t-lbl">' + t('method') + '</p><div class="pay-opts">' + m + '</div>' +
    '<label class="ap-check"><input type="checkbox" name="confirm" required> <span>' + t('confirm') + '</span></label>' +
    '<button class="btn fill" type="submit" style="width:100%">' + eur(cartTotal()) + ' ' + t('payB') + '</button><p class="p-hint">' + t('payNote') + '</p></form></div></section>';
}
function viewDone() {
  var o = S.done;
  return head(t('doneT')) + '<section class="wrap"><div class="inner"><div class="p-card done-card"><span class="done-ic">✓</span><h2>' + t('doneT') + '</h2><p class="lead">' + t('doneX') + '</p>' +
    '<p class="o-sub">' + o.id + ' · ' + eur(o.total) + ' · ' + t('methods')[o.payment.method] + ' · ' + o.payment.ref + '</p>' + specHTML(o) +
    '<button type="button" class="btn fill" data-act="vorder" data-id="' + o.id + '">' + t('toOrder') + ' →</button></div></div></section>';
}
function viewPayOrder() {
  var o = S.orders.filter(function (x) { return x.id === S.payId; })[0];
  if (!o) { S.view = 'orders'; return viewCustomer(); }
  if (o.payment) return head(t('doneT')) + '<section class="wrap"><div class="inner"><div class="p-card done-card"><span class="done-ic">✓</span><h2>' + t('paidL') + '</h2>' + payLine(o) + '<p><button type="button" class="btn fill" data-act="vorder" data-id="' + o.id + '">' + t('toOrder') + '</button></p></div></div></section>';
  var m = ['card', 'sepa', 'paypal'].map(function (k) { return '<label class="pay-opt' + (S.pay === k ? ' on' : '') + '"><input type="radio" name="method" value="' + k + '"' + (S.pay === k ? ' checked' : '') + '> ' + t('methods')[k] + '</label>'; }).join('');
  return head(t('payT')) + '<section class="wrap"><div class="inner s-grid"><div class="p-card"><h3 class="dl-h">' + o.id + '</h3>' + specHTML(o) + '<p class="c-total"><span>' + t('total') + '</span><b>' + eur(orderTotal(o)) + '</b></p></div>' +
    '<form class="p-card t-form s-cart" id="payOrderForm"><h3>' + t('payT') + '</h3><p class="t-lbl">' + t('method') + '</p><div class="pay-opts">' + m + '</div>' +
    '<button class="btn fill" type="submit" style="width:100%">' + eur(orderTotal(o)) + ' ' + t('payB') + '</button><p class="p-hint">' + t('payNote') + '</p>' +
    '<p><button type="button" class="btn back-btn" data-act="vorders">' + t('back') + '</button></p></form></div></section>';
}
function orderTotal(o) {
  if (o.total) return o.total;
  var items = o.items && o.items.length ? o.items : [{ model: o.model, type: 'sofa', qty: o.sets }];
  return items.reduce(function (n, i) { var c = CAT.filter(function (x) { return x.name === i.model && x.type === (i.type || 'sofa'); })[0]; return n + (c ? c.price * (i.qty || 1) : 0); }, 0);
}
function payLine(o) { return o.payment ? '<p class="pay-line">✓ ' + t('paidL') + ': <b>' + eur(o.payment.amount) + '</b> ' + t('paidVia') + ' ' + t('methods')[o.payment.method] + ' · ' + esc(o.payment.ref) + '</p>' : ''; }

function render() {
  applyStatic();
  if (!S.user) { app.innerHTML = viewLogin(); return; }
  if (S.user.role !== 'zimas' && S.view === 'cust') S.view = 'orders';
  if (S.user.role !== 'zimas' && S.view !== 'orders' && S.view !== 'new' && S.view !== 'log') { app.innerHTML = S.view === 'shop' ? viewShop() : S.view === 'checkout' ? viewCheckout() : S.view === 'payorder' ? viewPayOrder() : viewDone(); return; }
  app.innerHTML = S.user.role === 'zimas' ? viewZimas() : viewCustomer();
  var o = S.orders.filter(function (x) { return x.id === S.sel; })[0];
  var el = document.getElementById('jrLive');
  if (o && el) window.ZJ.render(el, { lang: lang, cur: Math.min(o.cur, N), phases: PH, titles: phTitles(), selected: PH[S.selStep == null ? Math.min(phaseOf(o.cur), NP - 1) : S.selStep][0], onSelect: function (k) { S.selStep = Math.min(phaseOf(k), NP - 1); render(); } });
}

/* ---------------- data ---------------- */
function load() {
  return api('/api/orders').then(function (r) {
    if (r._status === 401) { S.user = null; return; }
    S.orders = r.orders || []; S.log = r.maillog || [];
    if (S.user && S.user.role === 'zimas') return api('/api/customers').then(function (c) { S.apps = c.apps || []; S.mainCust = c.main; });
  });
}
function act(body) {
  if (S.busy) return Promise.resolve(); S.busy = true;
  return api('/api/order', body).then(function (r) { S.busy = false; if (r.error) { toast(r.message || r.error); return; } mailToast(r); return load().then(render); }, function () { S.busy = false; });
}

/* ---------------- events ---------------- */
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act],[data-lang],[data-order],[data-photo],[data-pick]');
  if (!el) { if (e.target.id === 'lightbox') closeLb(); return; }
  if (el.dataset.lang) { lang = el.dataset.lang; ls('zimasTest.lang', lang); render(); return; }
  if (el.dataset.order) { S.sel = el.dataset.order; S.selStep = null; S.atab = 'steps'; history.replaceState(null, '', '#' + S.sel); render(); return; }
  if (el.dataset.photo) { var lb = document.getElementById('lightbox'); lb.innerHTML = '<figure><img src="' + esc(el.dataset.photo) + '" alt=""></figure><button type="button" class="lb-x" data-act="close">×</button>'; lb.hidden = false; return; }
  if (el.dataset.pick) { keepNote(); if (S.upl.indexOf(el.dataset.pick) < 0 && S.upl.length < 8) S.upl.push(el.dataset.pick); render(); return; }
  var x = el.dataset.act;
  if (x === 'logout') api('/api/auth', { action: 'logout' }).then(function () { S.user = null; S.stage = 'email'; S.note = ''; render(); });
  else if (x === 'restart') { S.stage = 'email'; S.note = ''; render(); }
  else if (x === 'close') closeLb();
  else if (x === 'back') act({ id: S.sel, action: 'back' });
  else if (x === 'rmupl') { keepNote(); S.upl.splice(+el.dataset.i, 1); render(); }
  else if (x === 'payreq') {
    if (S.busy) return; S.busy = true; el.disabled = true; el.textContent = a('sending');
    api('/api/order', { id: S.sel, action: 'payreq' }).then(function (r) {
      S.busy = false;
      if (r.error) { toast(r.message || r.error); render(); return; }
      S.paySent = { id: S.sel, ok: !(r.mail && r.mail.ok === false) };
      toast(S.paySent.ok ? a('sentToast') : t('mailFail') + ' ' + (r.mail.error || ''));
      load().then(render);
      setTimeout(function () { S.paySent = null; render(); }, 6000);
    });
  }
  else if (x === 'star') { var ta = document.querySelector('#reviewForm textarea'); if (ta) S.revText = ta.value; S.revStars = +el.dataset.n; render(); }
  else if (x === 'revedit') { S.revOpen = true; S.revStars = 0; S.revText = null; render(); }
  else if (x === 'paynow') { S.view = 'payorder'; S.payId = el.dataset.id || S.sel; render(); scrollTo(0, 0); }
  else if (x === 'zorders') { S.view = 'orders'; render(); }
  else if (x === 'znew') { S.view = 'new'; render(); }
  else if (x === 'zlog') { S.view = 'log'; render(); }
  else if (x === 'zcust') { S.view = 'cust'; render(); }
  else if (x === 'apply') { S.stage = 'apply'; S.note = ''; S.applied = null; render(); }
  else if (x === 'rmcust') { if (confirm(el.dataset.email)) api('/api/customers', { action: 'remove', email: el.dataset.email }).then(function () { load().then(render); }); }
  else if (x === 'atab') { S.atab = el.dataset.t; render(); }
  else if (x === 'phsel') { S.selStep = +el.dataset.p; render(); }
  else if (x === 'vshop') { S.view = 'shop'; render(); scrollTo(0, 0); }
  else if (x === 'vorders') { S.view = 'orders'; render(); scrollTo(0, 0); }
  else if (x === 'checkout') { S.view = 'checkout'; render(); scrollTo(0, 0); }
  else if (x === 'shoptype') { S.shopType = el.dataset.ty; render(); }
  else if (x === 'addcart') { var ex = S.cart.filter(function (l) { return l.id === el.dataset.id; })[0]; if (ex) ex.qty += 1; else S.cart.push({ id: el.dataset.id, qty: 1, color: '', extra: '' }); render(); }
  else if (x === 'rmcart') { S.cart.splice(+el.dataset.i, 1); render(); }
  else if (x === 'reorder') { var ro = S.orders.filter(function (y) { return y.id === S.sel; })[0]; S.cart = ((ro && ro.items) || []).map(function (i) { var m = i.id ? null : CAT.filter(function (c) { return c.name === i.model && c.type === (i.type || 'sofa'); })[0]; return { id: i.id || (m ? m.id : 'sofa-rolex'), qty: i.qty, color: i.color || '', size: i.size || {}, extras: i.extras || {} }; }); S.view = 'shop'; render(); scrollTo(0, 0); }
  else if (x === 'vorder') { S.sel = el.dataset.id; S.view = 'orders'; S.cart = []; render(); scrollTo(0, 0); }
  else if (x === 'addline') { keepCust(); S.draft.push({ id: 'sofa-rolex', qty: 1, color: '', extra: '' }); render(); }
  else if (x === 'rmline') { keepCust(); S.draft.splice(+el.dataset.i, 1); render(); }
  else if (x === 'delete') { if (confirmDelete()) act({ id: S.sel, action: 'delete' }).then(function () { S.sel = null; }); }
});
function keepCust() { var c = document.querySelector('#createForm [name=customerName]'); if (c) S.custName = c.value; }
/* maat (size.*), extra's (x.*), stof, model en aantal herberekenen de prijs */
function setLine(o, k, el) {
  if (k.indexOf('size.') === 0) { o.size = o.size || {}; o.size[k.slice(5)] = +el.value; return true; }
  if (k.indexOf('x.') === 0) { o.extras = o.extras && !Array.isArray(o.extras) ? o.extras : {}; o.extras[k.slice(2)] = k === 'x.pillows' ? Math.max(0, Math.min(window.ZP.PILLOW_MAX, parseInt(el.value, 10) || 0)) : el.value; return true; }
  if (k === 'id') { o.size = {}; o.extras = {}; }
  o[k] = k === 'qty' ? Math.max(1, +el.value || 1) : el.value;
  return k === 'color' || k === 'id' || k === 'qty';
}
function setDraft(e) { var d = e.target.dataset; if (d && d.di != null && S.draft[+d.di]) { var re = setLine(S.draft[+d.di], d.k, e.target); if (re && e.type === 'change') { keepCust(); render(); } } }
function setCart(e) { var d = e.target.dataset; if (d && d.ci != null && S.cart[+d.ci]) { var re = setLine(S.cart[+d.ci], d.k, e.target); if (re && e.type === 'change') render(); } }
document.addEventListener('input', function (e) { setDraft(e); setCart(e); });
document.addEventListener('change', function (e) { setDraft(e); setCart(e); });
function keepNote() { var n = document.querySelector('#advanceForm [name=note]'); S.noteDraft = n ? n.value : S.noteDraft; }
/* foto verkleinen in de browser (max 1400 px, JPEG) en uploaden */
function shrink(file) {
  return new Promise(function (ok, fail) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var max = 1400, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      var q = 0.82, d = c.toDataURL('image/jpeg', q);
      while (d.length > 1150000 && q > 0.4) { q -= 0.12; d = c.toDataURL('image/jpeg', q); }
      ok(d);
    };
    img.onerror = function () { URL.revokeObjectURL(url); fail(); };
    img.src = url;
  });
}
document.addEventListener('change', function (e) {
  if ((e.target.id !== 'upFile' && e.target.id !== 'upCam') || !e.target.files.length) return;
  keepNote(); var files = [].slice.call(e.target.files, 0, 8 - S.upl.length);
  S.uploading = true; render();
  files.reduce(function (p, f) {
    return p.then(function () { return shrink(f).then(function (d) { return api('/api/photo', { data: d }); }).then(function (r) { if (r.url) S.upl.push(r.url); else toast(r.message || r.error); }, function () { toast(a('upFail')); }); });
  }, Promise.resolve()).then(function () { S.uploading = false; render(); });
});
function closeLb() { var lb = document.getElementById('lightbox'); lb.hidden = true; lb.innerHTML = ''; }
function confirmDelete() { return window.confirm(a('delQ')); }
document.addEventListener('change', function (e) { if (e.target.name === 'method') { S.pay = e.target.value; document.querySelectorAll('.pay-opt').forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); }); } var f = e.target.closest('#approveForm'); if (f) f.querySelector('button').disabled = !f.querySelector('input').checked; });
document.addEventListener('submit', function (e) {
  var f = e.target; e.preventDefault();
  if (f.id === 'applyForm') {
    if (S.busy) return;
    var ap = { action: 'apply', lang: lang, company: f.company.value, name: f.name.value, email: f.email.value.trim(), country: f.country.value, phone: f.phone.value, msg: f.msg.value };
    if (!ap.company.trim() || !ap.name.trim() || !ap.email) { S.note = t('rqFields'); render(); return; }
    S.busy = true; S.email = ap.email;
    api('/api/auth', ap).then(function (r) { S.busy = false; if (r.error) { S.note = t('rqFields'); } else { S.note = ''; S.applied = r.exists ? 'exists' : 'ok'; } render(); });
    return;
  }
  if (f.classList.contains('t-app')) {
    var dec = (e.submitter && e.submitter.value) || 'approve';
    api('/api/customers', { action: dec, email: f.dataset.email, note: f.note.value }).then(function (r) { mailToast(r); load().then(render); });
    return;
  }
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
        if (r.user) { S.user = r.user; S.note = ''; load().then(function () { if (qPay && S.user.role !== 'zimas') { S.view = 'payorder'; S.payId = qPay; } render(); }); } else { S.note = t('wrong'); render(); }
      });
    }
  } else if (f.id === 'payOrderForm') {
    var meth = (f.querySelector('[name=method]:checked') || {}).value || 'card';
    act({ id: S.payId, action: 'pay', method: meth }).then(function () { render(); scrollTo(0, 0); });
  } else if (f.id === 'payForm') {
    if (S.busy || !S.cart.length) return; S.busy = true;
    api('/api/orders', { customerName: f.company.value, lang: lang, method: (f.querySelector('[name=method]:checked') || {}).value || 'card', confirm: f.confirm.checked, items: S.cart }).then(function (r) {
      S.busy = false; if (r.error) { toast(r.message || r.error); return; }
      S.done = r.order; S.sel = r.order.id; S.cart = []; S.view = 'done'; mailToast(r); load().then(function () { render(); scrollTo(0, 0); });
    });
  } else if (f.id === 'reviewForm') {
    var stars = S.revStars || 0; var prev = (S.orders.filter(function (x) { return x.id === S.sel; })[0] || {}).review;
    if (!stars && prev) stars = prev.stars;
    if (!stars) { toast(t('revPick')); return; }
    act({ id: S.sel, action: 'review', stars: stars, text: f.text.value }).then(function () { S.revOpen = false; S.revStars = 0; S.revText = null; toast(t('revThanks')); render(); });
  } else if (f.id === 'approveForm') act({ id: S.sel, action: 'approve' });
  else if (f.id === 'changeForm') act({ id: S.sel, action: 'change', field: f.field.value, text: f.text.value, item: f.item ? f.item.value : '' });
  else if (f.id === 'msgForm') act({ id: S.sel, action: 'message', text: f.text.value });
  else if (f.id === 'advanceForm') act({ id: S.sel, action: 'advance', note: f.note ? f.note.value : '', photos: S.upl }).then(function () { S.upl = []; S.noteDraft = ''; });
  else if (f.id === 'planForm') act({ id: S.sel, action: 'plan', load: f.load.value, deliver: f.deliver.value });
  else if (f.classList.contains('t-answer')) act({ id: S.sel, action: 'answer', changeId: f.dataset.change, decision: (e.submitter && e.submitter.value) || 'ok', text: f.text.value, cost: f.cost.value });
  else if (f.id === 'createForm') {
    if (S.busy) return; S.busy = true;
    api('/api/orders', { customerName: f.customerName.value, customer: f.customer ? f.customer.value : '', lang: f.lang.value, items: S.draft.map(function (d) { return { id: d.id, qty: d.qty, color: d.color, size: d.size || {}, extras: d.extras || {} }; }) }).then(function (r) {
      S.busy = false; if (r.error) { toast(r.message || r.error); return; }
      S.sel = r.order.id; S.view = 'orders'; S.atab = 'steps'; S.draft = [{ id: 'sofa-rolex', qty: 4, color: '', extra: '' }]; mailToast(r); load().then(render);
    });
  }
});

document.addEventListener('change', function (e) {
  if (e.target.name === 'customer' && e.target.closest('#createForm')) {
    S.newCust = e.target.value; var c = (S.apps || []).filter(function (x) { return x.email === S.newCust; })[0];
    var inp = document.querySelector('#createForm [name=customerName]'); if (inp) inp.value = c ? c.company : 'Testkunde Möbel GmbH';
    var lg = document.querySelector('#createForm [name=lang]'); if (lg && c && c.lang) lg.value = c.lang;
  }
});
/* ---------------- start ---------------- */
render();
api('/api/catalog').then(function (r) { CAT = r.catalog || []; render(); });
api('/api/auth').then(function (r) {
  S.cfg = r.configured || null; S.reviewUrl = r.reviewUrl; S.user = r.user || null;
  if (!S.user && qSend && S.email) {
    try { history.replaceState(null, '', '/test?lang=' + lang); } catch (e) {}
    api('/api/auth', { action: 'request', email: S.email }).then(function (x) { S.stage = 'code'; S.note = x._status === 429 ? t('wait') : ''; render(); });
  }
  return S.user ? load().then(function () { if (qRev) { try { history.replaceState(null, '', '/test?lang=' + lang + '#' + qRev); } catch (e) {} setTimeout(function () { var b = document.getElementById('delivBox'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 300); } if (qPay && S.user.role !== 'zimas') { S.view = 'payorder'; S.payId = qPay; try { history.replaceState(null, '', '/test?lang=' + lang + '#' + qPay); } catch (e) {} } }) : null;
}).then(render, function () { S.cfg = { db: false, mail: false }; render(); });
/* elke 20 s verversen, zodat wijzigingen van de andere kant zichtbaar worden */
setInterval(function () {
  var busyInput = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if (S.user && !busyInput && S.view === 'orders' && document.visibilityState === 'visible') load().then(render);
}, 20000);
})();
