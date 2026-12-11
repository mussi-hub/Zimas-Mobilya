/* ZİMAS Kundenportal – klikbaar prototype (demo-data, geen database).
   Alles draait in de browser; wijzigingen worden lokaal bewaard (localStorage). */
(function () {
'use strict';

var IMG = 'https://www.zimasmobilya.com/img/';
var WA = '905303075815';
var DEMO = { email: 'demo@zimas.com', code: '2026' };
var KEY = 'zimasPortal.v3d';
var STEPS = window.ZJ.KEYS; /* order, cutting, frame, upholstery, assembly, finished, qc, ready, transit */
/* Een veld kan gewijzigd worden zolang de order nog vóór deze stap zit (index in STEPS). */
var FIELDS = { qty: 1, dims: 1, fabric: 3, legs: 4, delivery: 8, other: 8 };
var NSTEP = 9;
/* V2: 9 productiestappen samengevoegd tot 5 fases (testronde 1: "te veel stappen") */
var PH = [[0], [1, 2, 3, 4], [5, 6], [7], [8]];
var PHK = ['order', 'production', 'qc', 'ready', 'transit'];
var PHICO = ['order', 'frame', 'search', 'qc', 'truck'];
var NPH = 5;
var TEL = '+903525031905';

/* ---------------- teksten ---------------- */
var T = {
de: {
  ribbon: 'Prototyp V2 – alle Bestellungen sind Demo-Daten',
  ph: {
    order: ['Bestellung & Freigabe', 'Ihre Bestellung ist da. Sie prüfen Maße und Stoff und geben alles frei – erst dann startet die Produktion.'],
    production: ['Produktion', 'Gestell, Polsterung, Bezug und Montage in unserer Fabrik in Kayseri – mit Fotos aus der Werkstatt.'],
    qc: ['Qualitätskontrolle', 'Wir prüfen Maße, Nähte, Stoff und Stabilität jedes Teils. Sie sehen ein Foto des fertigen Produkts.'],
    ready: ['Verpackt & bereit', 'Transportsicher verpackt und bereit zur Verladung in den LKW.'],
    transit: ['Verladen & unterwegs', 'Ihre Möbel sind im LKW auf dem Weg zu Ihnen. Sie sehen Lieferwoche, Packstücke und Dokumente.']
  },
  ct_title: 'Ihr Ansprechpartner', ct_name: 'Melike · Vertrieb ZİMAS', ct_wa: 'WhatsApp', ct_call: 'Anrufen',
  ct_open: 'Noch änderbar: {f}. Änderungen einfach per WhatsApp oder Telefon.', ct_msg: 'Hallo Melike, Frage zu Bestellung {id} ({m}): ',
  ap_inline: 'Prüfen und direkt hier freigeben:', ap_wait: 'Wartet auf Ihre Freigabe:', ap_now: 'Jetzt prüfen', d_phase: 'Phase {a} von {b}',
  nav_home: 'Startseite', nav_about: 'Über uns', nav_sofas: 'Sofagarnituren', nav_corner: 'Ecksofas', nav_chairs: 'Stühle', nav_contact: 'Kontakt', nav_portal: 'Kundenportal',
  foot_tag: 'Sofagarnituren, Ecksofas und Stühle – hergestellt in Kayseri.', foot_coll: 'Kollektion', foot_corp: 'Unternehmen', foot_proto: 'Kundenportal: Prototyp (Praktikumsprojekt)',
  eyebrow: 'Kundenportal', h1: 'Ihre Bestellung, <em>Schritt für Schritt</em> sichtbar.',
  lead: 'Vom Entwurf bis zur Verladung in den LKW: Sie sehen, wo Ihre Möbel in unserer Fabrik in Kayseri gerade sind – mit Fotos, Terminen und der Möglichkeit, rechtzeitig Änderungen mitzuteilen.',
  l_title: 'Anmelden', l_email: 'E-Mail-Adresse', l_code: 'Zugangscode', l_submit: 'Code per E-Mail senden',
  l_hint: 'Sie erhalten einen 6-stelligen Code per E-Mail. Kein Passwort nötig.', l_err: 'E-Mail oder Zugangscode ist nicht korrekt.',
  l_demo: 'Nur anschauen?', l_demoBtn: 'Mit Demo-Konto ansehen',
  n_title: 'Noch kein Kunde?', n_text: 'So begleitet Sie ZİMAS bei Ihrer ersten Bestellung:',
  n_b: ['Sie geben Maße und Stoff vor der Produktion schriftlich frei.', 'Fotos aus der Fabrik bei jedem wichtigen Schritt.', 'Klare Termine: geplante Verladung und Lieferwoche.', 'Änderungen direkt per WhatsApp mit Ihrem festen Ansprechpartner.'],
  n_btn: 'So funktioniert es',
  h_eyebrow: 'Von Entwurf bis LKW', h_h2: '5 Schritte, <em>keine</em> Überraschungen.',
  h_lead: 'Bei jedem Schritt sehen Sie den Stand, das Datum und – wo möglich – ein Foto. Pro Schritt steht dabei, was ab dann nicht mehr geändert werden kann.',
  s: {
    order: ['Bestellung eingegangen', 'Ihre Bestellung ist registriert. Sie erhalten die Auftragsbestätigung mit Bestellnummer.'],
    confirm: ['Entwurf & Maße freigeben', 'Sie prüfen Zeichnung, Maße und Stoffcode und geben alles digital frei.'],
    material: ['Stoff & Material bereit', 'Der freigegebene Stoff und alle Materialien liegen bereit. Sie sehen ein Foto des Stoffs.'],
    frame: ['Gestell', 'Das Holzgestell wird nach Ihren Maßen gebaut. Foto vom Gestell.'],
    foam: ['Polsterung & Federung', 'Schaum und Federung werden eingesetzt – die Basis für den Sitzkomfort.'],
    upholstery: ['Beziehen & Nähen', 'Der Stoff wird zugeschnitten, genäht und bezogen. Foto vom Zwischenstand.'],
    qc: ['Qualitätskontrolle & Verpackung', 'Jedes Teil wird geprüft und transportsicher verpackt. Foto des fertigen Produkts.'],
    truck: ['Verladung in den LKW', 'Ihre Möbel werden verladen. Sie sehen Packstücke, Dokumente und die Lieferwoche.']
  },
  lockFrom: 'Ab hier nicht mehr änderbar:',
  f_eyebrow: 'Häufige Fragen', f_h2: 'Was Kunden vor der <em>ersten Bestellung</em> wissen wollen.',
  faq: [
    ['Wie wähle ich den Stoff?', 'Mit unserer Stoffkarte (Kartela) fühlen Sie alle ZİMAS-Stoffe vorab, zum Beispiel SKY, İPEK oder POİNT. Den gewählten Stoffcode geben Sie vor der Produktion frei. Die Kartela fragen Sie per WhatsApp an.'],
    ['Bekomme ich genau das, was ich bestellt habe?', 'Vor der Produktion geben Sie Zeichnung, Maße und Stoffcode frei. Erst danach starten wir. So gibt es keine Missverständnisse.'],
    ['Wann wird meine Bestellung geliefert?', 'Spätestens 3 Wochen nach Ihrer Bestellung verlässt Ihre Ware unsere Fabrik. Im Portal sehen Sie den geplanten Verladetag und die geschätzte Lieferwoche. Ändert sich etwas, sehen Sie es sofort.'],
    ['Kann ich noch etwas ändern?', 'Ja, solange der betreffende Produktionsschritt noch nicht begonnen hat. Das Portal zeigt pro Schritt, was noch geht. Änderungen besprechen Sie per WhatsApp mit Ihrem Ansprechpartner.'],
    ['Wie sieht die Qualität aus?', 'Sie erhalten Fotos aus unserer Fabrik: Stoff, Gestell, Zwischenstand und fertiges Produkt.'],
    ['Sind Sonderwünsche möglich?', 'Ja, eine Verlängerung um +80 cm oder +90 cm gegen Aufpreis. Andere Maße nach Absprache per WhatsApp. Der Aufpreis steht vor der Freigabe in Ihrer Spezifikation.'],
    ['Wie läuft der Transport?', 'Nach der Verladung sehen Sie Packstücke, Volumen, Spedition und die Transportdokumente.']
  ],
  c_title: 'Sehen Sie es selbst.', c_text: 'Öffnen Sie das Demo-Konto mit drei Beispielbestellungen in verschiedenen Phasen.', c_demo: 'Demo öffnen', c_wa: 'Per WhatsApp fragen',
  d_welcome: 'Willkommen', d_logout: 'Abmelden', d_reset: 'Demo zurücksetzen', d_orders: 'Ihre Bestellungen',
  d_sets: 'Garnituren', d_step: 'Schritt {a} von {b}', d_action: 'Freigabe nötig', d_loaded: 'Verladen – unterwegs',
  d_load: 'Geplante Verladung', d_deliver: 'Lieferung (geschätzt)', d_week: 'KW',
  tab_progress: 'Fortschritt', tab_spec: 'Spezifikation', tab_delivery: 'Lieferung', tab_msg: 'Nachrichten',
  st_done: 'Erledigt', st_current: 'In Arbeit', st_next: 'Geplant', st_since: 'fertig ca.', st_plan: 'geplant ca.',
  ch_btn: 'Änderung anfragen', ch_none: 'Für diese Bestellung sind keine Änderungen mehr möglich. Sprechen Sie uns bei Fragen gern an.',
  ch_open: 'Noch änderbar:',
  ap_title: 'Bitte geben Sie Ihre Bestellung frei', ap_text: 'Prüfen Sie Maße und Stoff. Erst nach Ihrer Freigabe beginnt die Produktion.',
  ap_check: 'Ich habe Zeichnung, Maße und Stoff geprüft und gebe sie für die Produktion frei.',
  ap_btn: 'Freigeben', ap_go: 'Zur Spezifikation', ap_done: 'Freigegeben am', ap_toast: 'Danke! Ihre Freigabe ist bei ZİMAS eingegangen.',
  ap_reply: 'Danke für Ihre Freigabe! Wir bestellen jetzt den Stoff und planen die Produktion ein.',
  sp_model: 'Modell', sp_fabric: 'Stoff (Kartela)', sp_color: 'Farbe', sp_legs: 'Füße', sp_extra: 'Sonderwunsch', sp_piece: 'Teil', sp_qty: 'Anzahl', sp_size: 'Maße B × T × H (cm)',
  sp_drawing: 'Zeichnung & Maße', pieces: { triple: 'Dreisitzer', double: 'Zweisitzer', arm: 'Sessel' },
  dl_route: 'Transport', dl_factory: 'Werk Kayseri', dl_atFactory: 'Ihre Möbel sind noch im Werk.', dl_onWay: 'Unterwegs', dl_carrier: 'Spedition', dl_address: 'Lieferadresse',
  dl_pack: 'Packstücke', dl_vol: 'Volumen', dl_docs: 'Dokumente', dl_docToast: 'Demo: hier wird das echte Dokument heruntergeladen.', dl_tbd: 'wird bei Verladung bekannt',
  docs: ['Auftragsbestätigung', 'Packliste', 'Proforma-Rechnung', 'CMR-Frachtbrief'], dl_avail: 'verfügbar', dl_later: 'ab Verladung',
  m_zimas: 'ZİMAS', m_you: 'Sie', m_ph: 'Nachricht an ZİMAS …', m_send: 'Senden', m_pending: 'In Prüfung', m_answered: 'Beantwortet', m_change: 'Änderungsanfrage',
  m_sent: 'Nachricht gesendet.',
  md_title: 'Änderung anfragen', md_field: 'Was möchten Sie ändern?', md_desc: 'Beschreibung', md_ph: 'z. B. Dreisitzer 10 cm länger, oder anderer Stoffcode …',
  md_submit: 'Anfrage senden', md_cancel: 'Abbrechen', md_toast: 'Ihre Änderungsanfrage wurde gesendet.', md_note: 'ZİMAS prüft, ob die Änderung möglich ist und ob Mehrkosten entstehen. Sie bekommen hier eine Antwort.',
  md_reply: 'Wir haben Ihre Anfrage erhalten. Die Änderung ist möglich – eventuelle Mehrkosten erhalten Sie vor der Umsetzung zur Freigabe.',
  fields: { fabric: 'Stoff', color: 'Farbe', qty: 'Anzahl', dims: 'Maße', legs: 'Füße', delivery: 'Lieferung / Adresse', other: 'Sonstiges' },
  ex_photo: 'Beispielfoto (Demo)', ph_t: 'Foto folgt', ph_d: 'Bei echten Bestellungen lädt das Werk hier das Foto hoch.',
  close: 'Schließen', allSteps: 'Alle Schritte als Liste', play: 'Ablauf abspielen'
},
tr: {
  ribbon: 'Prototip V2 – tüm siparişler demo verisidir',
  ph: {
    order: ['Sipariş ve onay', 'Siparişiniz geldi. Ölçüleri ve kumaşı kontrol edip onaylarsınız – üretim ancak bundan sonra başlar.'],
    production: ['Üretim', 'İskelet, sünger, döşeme ve montaj Kayseri’deki fabrikamızda – atölyeden fotoğraflarla.'],
    qc: ['Kalite kontrol', 'Her parçanın ölçüsünü, dikişini, kumaşını ve sağlamlığını kontrol ederiz. Bitmiş ürünün fotoğrafını görürsünüz.'],
    ready: ['Paketlendi, hazır', 'Taşımaya uygun paketlendi ve tıra yüklenmeye hazır.'],
    transit: ['Yüklendi, yolda', 'Mobilyalarınız tırda, size doğru yolda. Teslim haftasını, koli sayısını ve belgeleri görürsünüz.']
  },
  ct_title: 'Muhatabınız', ct_name: 'Melike · ZİMAS Satış', ct_wa: 'WhatsApp', ct_call: 'Ara',
  ct_open: 'Hâlâ değiştirilebilir: {f}. Değişiklikleri WhatsApp veya telefonla iletin.', ct_msg: 'Merhaba Melike, {id} ({m}) siparişi hakkında: ',
  ap_inline: 'Kontrol edin ve buradan onaylayın:', ap_wait: 'Onayınızı bekliyor:', ap_now: 'Şimdi kontrol et', d_phase: 'Aşama {a} / {b}',
  nav_home: 'Anasayfa', nav_about: 'Hakkımızda', nav_sofas: 'Koltuk Takımları', nav_corner: 'Köşe Takımları', nav_chairs: 'Sandalyeler', nav_contact: 'İletişim', nav_portal: 'Müşteri Portalı',
  foot_tag: "Kayseri'de üretilen koltuk takımları, köşe takımları ve sandalyeler.", foot_coll: 'Koleksiyon', foot_corp: 'Kurumsal', foot_proto: 'Müşteri portalı: prototip (staj projesi)',
  eyebrow: 'Müşteri Portalı', h1: 'Siparişiniz, <em>adım adım</em> görünür.',
  lead: "Tasarımdan tıra yüklemeye kadar: mobilyalarınızın Kayseri'deki fabrikamızda hangi aşamada olduğunu fotoğraflar ve tarihlerle görün, değişiklikleri zamanında bildirin.",
  l_title: 'Giriş yap', l_email: 'E-posta adresi', l_code: 'Erişim kodu', l_submit: 'Kodu e-postayla gönder',
  l_hint: '6 haneli kod e-postanıza gelir. Şifre gerekmez.', l_err: 'E-posta veya erişim kodu hatalı.',
  l_demo: 'Sadece bakmak mı?', l_demoBtn: 'Demo hesabıyla incele',
  n_title: 'Henüz müşterimiz değil misiniz?', n_text: 'ZİMAS ilk siparişinizde size şöyle eşlik eder:',
  n_b: ['Üretimden önce ölçüleri ve kumaşı yazılı olarak onaylarsınız.', 'Her önemli aşamada fabrikadan fotoğraf.', 'Net tarihler: planlanan yükleme ve teslim haftası.', 'Değişiklikleri sabit muhatabınızla doğrudan WhatsApp’tan konuşun.'],
  n_btn: 'Nasıl çalışır?',
  h_eyebrow: 'Tasarımdan tıra', h_h2: '5 adım, <em>sürpriz</em> yok.',
  h_lead: 'Her adımda durumu, tarihi ve mümkünse bir fotoğrafı görürsünüz. Her adımda, o andan itibaren neyin değiştirilemeyeceği de yazılıdır.',
  s: {
    order: ['Sipariş alındı', 'Siparişiniz kaydedildi. Sipariş numaralı onay belgesini alırsınız.'],
    confirm: ['Tasarım ve ölçü onayı', 'Çizimi, ölçüleri ve kumaş kodunu kontrol edip dijital olarak onaylarsınız.'],
    material: ['Kumaş ve malzeme hazır', 'Onaylanan kumaş ve tüm malzemeler hazır. Kumaşın fotoğrafını görürsünüz.'],
    frame: ['İskelet', 'Ahşap iskelet ölçülerinize göre yapılır. İskeletin fotoğrafı.'],
    foam: ['Sünger ve yay', 'Sünger ve yaylar yerleştirilir – oturma konforunun temeli.'],
    upholstery: ['Döşeme ve dikiş', 'Kumaş kesilir, dikilir ve döşenir. Ara aşama fotoğrafı.'],
    qc: ['Kalite kontrol ve paketleme', 'Her parça kontrol edilir ve taşımaya uygun paketlenir. Bitmiş ürünün fotoğrafı.'],
    truck: ['Tıra yükleme', 'Mobilyalarınız yüklenir. Koli sayısı, belgeler ve teslim haftası görünür.']
  },
  lockFrom: 'Bu adımdan itibaren değiştirilemez:',
  f_eyebrow: 'Sık sorulan sorular', f_h2: 'Müşterilerin <em>ilk siparişten</em> önce sorduğu sorular.',
  faq: [
    ['Kumaşı nasıl seçerim?', 'Kartelamızla tüm ZİMAS kumaşlarını (örneğin SKY, İPEK veya POİNT) önceden elinizle hissedersiniz. Seçtiğiniz kumaş kodunu üretimden önce onaylarsınız. Kartelayı WhatsApp’tan isteyebilirsiniz.'],
    ['Sipariş ettiğim ürünün aynısını mı alacağım?', 'Üretimden önce çizim, ölçü ve kumaş kodunu siz onaylarsınız. Üretim ancak bundan sonra başlar.'],
    ['Siparişim ne zaman teslim edilir?', 'Siparişiniz en geç 3 hafta içinde fabrikamızdan çıkar. Portalda planlanan yükleme gününü ve tahmini teslim haftasını görürsünüz. Bir değişiklik olursa hemen görünür.'],
    ['Hâlâ değişiklik yapabilir miyim?', 'Evet, ilgili üretim adımı başlamadığı sürece. Portal her adımda neyin hâlâ mümkün olduğunu gösterir. Değişiklikleri WhatsApp’tan muhatabınızla konuşursunuz.'],
    ['Kalite nasıl?', 'Fabrikamızdan fotoğraflar alırsınız: kumaş, iskelet, ara aşama ve bitmiş ürün.'],
    ['Özel istekler mümkün mü?', 'Evet, ek ücretle +80 cm veya +90 cm uzatma. Diğer ölçüler WhatsApp üzerinden görüşülür. Ek ücret, onaydan önce spesifikasyonunuzda yazar.'],
    ['Nakliye nasıl işliyor?', 'Yüklemeden sonra koli sayısını, hacmi, nakliye firmasını ve belgeleri görürsünüz.']
  ],
  c_title: 'Kendiniz görün.', c_text: 'Farklı aşamalarda üç örnek sipariş içeren demo hesabını açın.', c_demo: 'Demoyu aç', c_wa: "WhatsApp'tan sorun",
  d_welcome: 'Hoş geldiniz', d_logout: 'Çıkış', d_reset: 'Demoyu sıfırla', d_orders: 'Siparişleriniz',
  d_sets: 'takım', d_step: 'Adım {a} / {b}', d_action: 'Onay gerekli', d_loaded: 'Yüklendi – yolda',
  d_load: 'Planlanan yükleme', d_deliver: 'Teslimat (tahmini)', d_week: 'Hafta',
  tab_progress: 'İlerleme', tab_spec: 'Spesifikasyon', tab_delivery: 'Teslimat', tab_msg: 'Mesajlar',
  st_done: 'Tamamlandı', st_current: 'Devam ediyor', st_next: 'Planlandı', st_since: 'tahmini bitiş', st_plan: 'planlanan',
  ch_btn: 'Değişiklik talep et', ch_none: 'Bu sipariş için artık değişiklik yapılamaz. Sorularınız için bize ulaşabilirsiniz.',
  ch_open: 'Hâlâ değiştirilebilir:',
  ap_title: 'Lütfen siparişinizi onaylayın', ap_text: 'Ölçüleri ve kumaşı kontrol edin. Üretim ancak onayınızdan sonra başlar.',
  ap_check: 'Çizimi, ölçüleri ve kumaşı kontrol ettim ve üretim için onaylıyorum.',
  ap_btn: 'Onayla', ap_go: 'Spesifikasyona git', ap_done: 'Onay tarihi', ap_toast: "Teşekkürler! Onayınız ZİMAS'a ulaştı.",
  ap_reply: 'Onayınız için teşekkürler! Şimdi kumaşı sipariş edip üretimi planlıyoruz.',
  sp_model: 'Model', sp_fabric: 'Kumaş (kartela)', sp_color: 'Renk', sp_legs: 'Ayaklar', sp_extra: 'Özel istek', sp_piece: 'Parça', sp_qty: 'Adet', sp_size: 'Ölçü G × D × Y (cm)',
  sp_drawing: 'Çizim ve ölçüler', pieces: { triple: 'Üçlü', double: 'İkili', arm: 'Berjer' },
  dl_route: 'Nakliye', dl_factory: 'Kayseri fabrika', dl_atFactory: 'Mobilyalarınız henüz fabrikada.', dl_onWay: 'Yolda', dl_carrier: 'Nakliye firması', dl_address: 'Teslimat adresi',
  dl_pack: 'Koli', dl_vol: 'Hacim', dl_docs: 'Belgeler', dl_docToast: 'Demo: burada gerçek belge indirilir.', dl_tbd: 'yüklemede belli olur',
  docs: ['Sipariş onayı', 'Paket listesi', 'Proforma fatura', 'CMR belgesi'], dl_avail: 'mevcut', dl_later: 'yüklemeden sonra',
  m_zimas: 'ZİMAS', m_you: 'Siz', m_ph: "ZİMAS'a mesaj …", m_send: 'Gönder', m_pending: 'İnceleniyor', m_answered: 'Yanıtlandı', m_change: 'Değişiklik talebi',
  m_sent: 'Mesaj gönderildi.',
  md_title: 'Değişiklik talep et', md_field: 'Neyi değiştirmek istiyorsunuz?', md_desc: 'Açıklama', md_ph: 'örn. üçlü koltuk 10 cm daha uzun veya başka kumaş kodu …',
  md_submit: 'Talebi gönder', md_cancel: 'Vazgeç', md_toast: 'Değişiklik talebiniz gönderildi.', md_note: 'ZİMAS değişikliğin mümkün olup olmadığını ve ek maliyet olup olmadığını kontrol eder. Yanıtı burada alırsınız.',
  md_reply: 'Talebinizi aldık. Değişiklik mümkün – olası ek maliyeti uygulamadan önce onayınıza sunacağız.',
  fields: { fabric: 'Kumaş', color: 'Renk', qty: 'Adet', dims: 'Ölçüler', legs: 'Ayaklar', delivery: 'Teslimat / adres', other: 'Diğer' },
  ex_photo: 'Örnek fotoğraf (demo)', ph_t: 'Fotoğraf gelecek', ph_d: 'Gerçek siparişlerde fabrika fotoğrafı buraya yükler.',
  close: 'Kapat', allSteps: 'Tüm adımlar liste halinde', play: 'Süreci oynat'
},
en: {
  ribbon: 'Prototype V2 – all orders are demo data',
  ph: {
    order: ['Order & approval', 'Your order is in. You check dimensions and fabric and approve them – only then does production start.'],
    production: ['Production', 'Frame, foam, upholstery and assembly in our factory in Kayseri – with photos from the workshop.'],
    qc: ['Quality check', 'We check the dimensions, seams, fabric and stability of every piece. You see a photo of the finished product.'],
    ready: ['Packed & ready', 'Packed for transport and ready to be loaded onto the truck.'],
    transit: ['Loaded & on the way', 'Your furniture is on the truck, on its way to you. You see the delivery week, packages and documents.']
  },
  ct_title: 'Your contact', ct_name: 'Melike · ZİMAS Sales', ct_wa: 'WhatsApp', ct_call: 'Call',
  ct_open: 'Still changeable: {f}. Just send changes via WhatsApp or phone.', ct_msg: 'Hi Melike, about order {id} ({m}): ',
  ap_inline: 'Check and approve right here:', ap_wait: 'Waiting for your approval:', ap_now: 'Check now', d_phase: 'Phase {a} of {b}',
  nav_home: 'Home', nav_about: 'About us', nav_sofas: 'Sofa sets', nav_corner: 'Corner sofas', nav_chairs: 'Chairs', nav_contact: 'Contact', nav_portal: 'Customer portal',
  foot_tag: 'Sofa sets, corner sofas and chairs – made in Kayseri.', foot_coll: 'Collection', foot_corp: 'Company', foot_proto: 'Customer portal: prototype (internship project)',
  eyebrow: 'Customer portal', h1: 'Your order, visible <em>step by step</em>.',
  lead: 'From design to loading onto the truck: see where your furniture is in our Kayseri factory, with photos, dates and the option to request changes in time.',
  l_title: 'Sign in', l_email: 'Email address', l_code: 'Access code', l_submit: 'Email me a code',
  l_hint: 'You will receive a 6-digit code by email. No password needed.', l_err: 'Email or access code is incorrect.',
  l_demo: 'Just looking?', l_demoBtn: 'View with demo account',
  n_title: 'Not a customer yet?', n_text: 'This is how ZİMAS supports your first order:',
  n_b: ['You approve dimensions and fabric in writing before production.', 'Photos from the factory at every key step.', 'Clear dates: planned loading and delivery week.', 'Discuss changes directly on WhatsApp with your fixed contact.'],
  n_btn: 'How it works',
  h_eyebrow: 'From design to truck', h_h2: '5 steps, <em>no</em> surprises.',
  h_lead: 'At every step you see the status, the date and, where possible, a photo. Each step also shows what can no longer be changed from then on.',
  s: {
    order: ['Order received', 'Your order is registered. You receive the order confirmation with your order number.'],
    confirm: ['Approve design & dimensions', 'You check drawing, dimensions and fabric code and approve them digitally.'],
    material: ['Fabric & materials ready', 'The approved fabric and all materials are ready. You see a photo of the fabric.'],
    frame: ['Frame', 'The wooden frame is built to your dimensions. Photo of the frame.'],
    foam: ['Foam & springs', 'Foam and springs are fitted – the basis of seating comfort.'],
    upholstery: ['Upholstery & sewing', 'The fabric is cut, sewn and upholstered. Progress photo.'],
    qc: ['Quality check & packing', 'Every piece is checked and packed for transport. Photo of the finished product.'],
    truck: ['Loaded onto the truck', 'Your furniture is loaded. You see packages, documents and the delivery week.']
  },
  lockFrom: 'From here on no longer changeable:',
  f_eyebrow: 'FAQ', f_h2: 'What customers want to know before their <em>first order</em>.',
  faq: [
    ['How do I choose the fabric?', 'With our swatch card (kartela) you can feel every ZİMAS fabric first, for example SKY, İPEK or POİNT. You approve the chosen fabric code before production. Request the swatch card on WhatsApp.'],
    ['Will I get exactly what I ordered?', 'Before production you approve drawing, dimensions and fabric code. Only then do we start.'],
    ['When will my order be delivered?', 'Your order leaves our factory no later than 3 weeks after you place it. The portal shows the planned loading day and the estimated delivery week. If anything changes, you see it straight away.'],
    ['Can I still change something?', 'Yes, as long as the relevant production step has not started. The portal shows per step what is still possible. You discuss changes with your contact on WhatsApp.'],
    ['What about quality?', 'You receive photos from our factory: fabric, frame, progress and finished product.'],
    ['Are custom requests possible?', 'Yes, an extension of +80 cm or +90 cm at extra cost. Other sizes by arrangement via WhatsApp. The surcharge is in your specification before you approve.'],
    ['How does transport work?', 'After loading you see packages, volume, carrier and the transport documents.']
  ],
  c_title: 'See for yourself.', c_text: 'Open the demo account with three sample orders in different stages.', c_demo: 'Open demo', c_wa: 'Ask on WhatsApp',
  d_welcome: 'Welcome', d_logout: 'Sign out', d_reset: 'Reset demo', d_orders: 'Your orders',
  d_sets: 'sets', d_step: 'Step {a} of {b}', d_action: 'Approval needed', d_loaded: 'Loaded – on the way',
  d_load: 'Planned loading', d_deliver: 'Delivery (estimated)', d_week: 'Week',
  tab_progress: 'Progress', tab_spec: 'Specification', tab_delivery: 'Delivery', tab_msg: 'Messages',
  st_done: 'Done', st_current: 'In progress', st_next: 'Planned', st_since: 'ready approx.', st_plan: 'planned approx.',
  ch_btn: 'Request a change', ch_none: 'No more changes are possible for this order. Feel free to contact us with questions.',
  ch_open: 'Still changeable:',
  ap_title: 'Please approve your order', ap_text: 'Check dimensions and fabric. Production only starts after your approval.',
  ap_check: 'I have checked the drawing, dimensions and fabric and approve them for production.',
  ap_btn: 'Approve', ap_go: 'Go to specification', ap_done: 'Approved on', ap_toast: 'Thank you! Your approval has reached ZİMAS.',
  ap_reply: 'Thank you for your approval! We are now ordering the fabric and scheduling production.',
  sp_model: 'Model', sp_fabric: 'Fabric (swatch card)', sp_color: 'Colour', sp_legs: 'Legs', sp_extra: 'Custom request', sp_piece: 'Piece', sp_qty: 'Qty', sp_size: 'Size W × D × H (cm)',
  sp_drawing: 'Drawing & dimensions', pieces: { triple: 'Three-seater', double: 'Two-seater', arm: 'Armchair' },
  dl_route: 'Transport', dl_factory: 'Kayseri factory', dl_atFactory: 'Your furniture is still at the factory.', dl_onWay: 'On the way', dl_carrier: 'Carrier', dl_address: 'Delivery address',
  dl_pack: 'Packages', dl_vol: 'Volume', dl_docs: 'Documents', dl_docToast: 'Demo: the real document would download here.', dl_tbd: 'known at loading',
  docs: ['Order confirmation', 'Packing list', 'Proforma invoice', 'CMR consignment note'], dl_avail: 'available', dl_later: 'after loading',
  m_zimas: 'ZİMAS', m_you: 'You', m_ph: 'Message to ZİMAS …', m_send: 'Send', m_pending: 'Under review', m_answered: 'Answered', m_change: 'Change request',
  m_sent: 'Message sent.',
  md_title: 'Request a change', md_field: 'What would you like to change?', md_desc: 'Description', md_ph: 'e.g. three-seater 10 cm longer, or a different fabric code …',
  md_submit: 'Send request', md_cancel: 'Cancel', md_toast: 'Your change request has been sent.', md_note: 'ZİMAS checks whether the change is possible and whether there are extra costs. You get the answer here.',
  md_reply: 'We have received your request. The change is possible – any extra cost will be sent to you for approval before we make it.',
  fields: { fabric: 'Fabric', color: 'Colour', qty: 'Quantity', dims: 'Dimensions', legs: 'Legs', delivery: 'Delivery / address', other: 'Other' },
  ex_photo: 'Sample photo (demo)', ph_t: 'Photo to follow', ph_d: 'For real orders the factory uploads the photo here.',
  close: 'Close', allSteps: 'All steps as a list', play: 'Play the process'
}
};

['de','tr','en'].forEach(function (l) { T[l].s = window.ZJ.TXT[l]; });

/* ---------------- definitief ontwerp (na test 2 + expertinterview) ----------------
   Eigen maat per element, prijs vóór de bestelling (fictief), stoffoto, vrijgave optioneel,
   compact stappenoverzicht, vaste foto's na kwaliteitscontrole en van de verpakking, locatie op Google Maps. */
var MAPS = 'https://www.google.com/maps?q=38.710464,35.339897';
var NT = {
  de: {
    ribbon: 'Prototyp – definitives Design · alle Bestellungen sind Demo-Daten',
    d_action: 'Prüfen (optional)', ap_title: 'Bestellung prüfen (optional)',
    ap_inline: 'Maße, Stoff und Preis auf einen Blick. Ohne Rückmeldung startet die Produktion am {d}.',
    ap_text: 'Maße, Stoff und Preis auf einen Blick. Ohne Rückmeldung startet die Produktion am {d}.',
    ap_check: 'Ich habe Zeichnung, Maße, Stoff und Preis geprüft.', ap_btn: 'Bestätigen', ap_done: 'Bestätigt am',
    ap_toast: 'Danke! Ihre Bestätigung ist bei ZİMAS eingegangen.', ap_reply: 'Danke für Ihre Bestätigung! Wir bestellen jetzt den Stoff und planen die Produktion ein.',
    pr_title: 'Preis', pr_total: 'Gesamt ({n} Garnituren)', pr_test: 'Testpreise (fiktiv)',
    sz_title: 'Maße anpassen', sz_hint: 'Kürzer oder länger pro Teil – Aufpreis und Lieferwoche passen sich sofort an.', sz_locked: 'Maße und Stoff sind ab der Produktion nicht mehr änderbar.',
    fab_note: 'Stoff wirkt beim Anfassen ganz anders als auf dem Bildschirm. Deshalb schicken wir Ihnen unsere Kartela mit allen Stoffmustern – so fühlen Sie den Stoff, bevor Sie bestellen.', fab_btn: 'Kartela anfordern', fab_wa: 'Hallo ZİMAS, bitte schicken Sie mir die Kartela (Stoff {c}).', ex_title: 'Extras',
    jr_show: 'Fabrik-Ansicht anzeigen', ct_map: 'Standort', c_map: 'Standort auf Google Maps',
    ph_order: 'Ihre Bestellung ist da. Sie sehen Maße, Stoff und Preis und können alles prüfen – ohne Rückmeldung starten wir wie geplant.',
    ph_ready: 'Transportsicher verpackt und bereit zur Verladung. Sie sehen ein Foto der Verpackung.',
    nb0: 'Maße, Stoff und Preis sehen Sie vor der Produktion – auch für Ihr eigenes Maß.',
    faq1: 'Vor der Produktion sehen Sie Zeichnung, Maße, Stoff und Preis. Den Stoff fühlen Sie vorab mit unserer Kartela. Nach der Qualitätskontrolle und beim Verpacken bekommen Sie Fotos des fertigen Produkts.',
    faq5: 'Ja. Sie geben pro Teil Ihr eigenes Maß an, kürzer oder länger. Aufpreis und Auswirkung auf die Lieferwoche sehen Sie sofort, vor der Bestellung. Extra Kissen oder andere Füße wählen Sie mit Preis dazu.'
  },
  tr: {
    ribbon: 'Prototip – nihai tasarım · tüm siparişler demo verisidir',
    d_action: 'Kontrol (isteğe bağlı)', ap_title: 'Siparişi kontrol edin (isteğe bağlı)',
    ap_inline: 'Ölçü, kumaş ve fiyat bir bakışta. Geri dönüş olmazsa üretim {d} tarihinde başlar.',
    ap_text: 'Ölçü, kumaş ve fiyat bir bakışta. Geri dönüş olmazsa üretim {d} tarihinde başlar.',
    ap_check: 'Çizimi, ölçüleri, kumaşı ve fiyatı kontrol ettim.', ap_btn: 'Onayla', ap_done: 'Onay tarihi',
    ap_toast: "Teşekkürler! Onayınız ZİMAS'a ulaştı.", ap_reply: 'Onayınız için teşekkürler! Kumaşı sipariş ediyor ve üretimi planlıyoruz.',
    pr_title: 'Fiyat', pr_total: 'Toplam ({n} takım)', pr_test: 'Test fiyatları (hayali)',
    sz_title: 'Ölçüleri ayarlayın', sz_hint: 'Her parça için kısa veya uzun – ek ücret ve teslim haftası hemen güncellenir.', sz_locked: 'Üretim başladıktan sonra ölçü ve kumaş değiştirilemez.',
    fab_note: 'Kumaş elle tutulunca ekranda göründüğünden çok farklıdır. Bu yüzden tüm numunelerin olduğu kartelamızı size gönderiyoruz – sipariş vermeden önce kumaşı hissedin.', fab_btn: 'Kartela isteyin', fab_wa: 'Merhaba ZİMAS, kartelayı gönderebilir misiniz? (Kumaş {c})', ex_title: 'Ekstralar',
    jr_show: 'Fabrika görünümünü göster', ct_map: 'Konum', c_map: 'Google Haritalar’da konum',
    ph_order: 'Siparişiniz geldi. Ölçü, kumaş ve fiyatı görür, her şeyi kontrol edebilirsiniz – geri dönüş olmazsa planlandığı gibi başlarız.',
    ph_ready: 'Taşımaya uygun paketlendi ve yüklemeye hazır. Paketin fotoğrafını görürsünüz.',
    nb0: 'Ölçü, kumaş ve fiyatı üretimden önce görürsünüz – kendi ölçünüz için de.',
    faq1: 'Üretimden önce çizimi, ölçüleri, kumaşı ve fiyatı görürsünüz. Kumaşı önceden kartelamızla hissedersiniz. Kalite kontrolden sonra ve paketlemede bitmiş ürünün fotoğraflarını alırsınız.',
    faq5: 'Evet. Her parça için kendi ölçünüzü girersiniz, daha kısa veya daha uzun. Ek ücreti ve teslim haftasına etkisini siparişten önce hemen görürsünüz. Ekstra yastık veya farklı ayakları fiyatıyla eklersiniz.'
  },
  en: {
    ribbon: 'Prototype – final design · all orders are demo data',
    d_action: 'Check (optional)', ap_title: 'Check your order (optional)',
    ap_inline: 'Dimensions, fabric and price at a glance. Without a reply, production starts on {d}.',
    ap_text: 'Dimensions, fabric and price at a glance. Without a reply, production starts on {d}.',
    ap_check: 'I have checked the drawing, dimensions, fabric and price.', ap_btn: 'Confirm', ap_done: 'Confirmed on',
    ap_toast: 'Thank you! Your confirmation has reached ZİMAS.', ap_reply: 'Thank you for confirming! We are ordering the fabric and scheduling production.',
    pr_title: 'Price', pr_total: 'Total ({n} sets)', pr_test: 'Test prices (fictional)',
    sz_title: 'Adjust dimensions', sz_hint: 'Shorter or longer per piece – surcharge and delivery week update instantly.', sz_locked: 'Dimensions and fabric can no longer be changed once production starts.',
    fab_note: 'Fabric feels very different in your hands than it looks on a screen. That is why we send you our swatch card (kartela) with all samples – so you can feel the fabric before you order.', fab_btn: 'Request the swatch card', fab_wa: 'Hello ZİMAS, please send me the swatch card (fabric {c}).', ex_title: 'Extras',
    jr_show: 'Show factory view', ct_map: 'Location', c_map: 'Location on Google Maps',
    ph_order: 'Your order is in. You see dimensions, fabric and price and can check everything – without a reply we start as planned.',
    ph_ready: 'Packed for transport and ready for loading. You see a photo of the packaging.',
    nb0: 'You see dimensions, fabric and price before production – also for your own custom size.',
    faq1: 'Before production you see the drawing, dimensions, fabric and price. You feel the fabric beforehand with our swatch card. After quality control and at packing you get photos of the finished product.',
    faq5: 'Yes. You enter your own size per piece, shorter or longer. You see the surcharge and the effect on the delivery week straight away, before ordering. Extra cushions or different legs can be added with their price.'
  }
};
Object.keys(NT).forEach(function (l) {
  var n = NT[l], o = T[l];
  Object.keys(n).forEach(function (k) { if (!/^(ph_|nb0|faq)/.test(k)) o[k] = n[k]; });
  o.ph.order[1] = n.ph_order; o.ph.ready[1] = n.ph_ready; o.n_b[0] = n.nb0; o.faq[1][1] = n.faq1; o.faq[5][1] = n.faq5;
});

function stdCat(o) { return { type: 'sofa', price: o.base, pieces: o.std.map(function (p) { return [p[0], p[2]]; }) }; }
function priceOf(o) { return window.ZP.calc(stdCat(o), { color: o.fabric, size: o.size, extras: o.extras }); }
function piecesOf(o) { return o.std.map(function (p) { var d = (o.size || {})[p[0]]; return [p[0], p[1], d ? window.ZP.newWidth(p[2], d) : p[2], d || 0]; }); }
function extraOf(o) { return window.ZP.describe(stdCat(o), { color: o.fabric, size: o.size, extras: o.extras }, lang); }
function eur(n) { return window.ZP.eur(n); }
function addDays(iso, n) { var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
/* afwijkende maat: ongeveer een week later laden (expertinterview: maatwerk vertraagt de productie) */
function replan(o) { var late = priceOf(o).custom ? window.ZP.EXTRA_DAYS : 0; o.load = addDays(o.loadStd, late); o.deliver = addDays(o.deliverStd, late); }
/* Stoffoto's per code zijn bewust weggelaten: een stof ziet er op een scherm anders uit dan in het echt.
   Klanten willen de stof voelen, dus het portaal verwijst naar de kartela (stalen per WhatsApp opvragen).
   Later kan hier een systeem met foto's per stofcode komen, als de leveranciers digitale stalen aanleveren. */
function fabTile(code) {
  return '<div class="c-fab-note"><p>' + t('fab_note') + '</p><a class="btn wa" target="_blank" rel="noopener" href="' + waLink(t('fab_wa').replace('{c}', code || '')) + '">' + ico('wa') + t('fab_btn') + '</a></div>';
}
function priceBox(o) {
  var r = priceOf(o), Z = window.ZP.TXT[lang] || window.ZP.TXT.en;
  return '<div class="pr-box"><h3 class="dl-h">' + t('pr_title') + '</h3><dl class="c-price"><dt>' + Z.base + '</dt><dd>' + eur(r.base) + '</dd>' +
    (r.fabric ? '<dt>' + Z.fabric + ' ' + esc(o.fabric) + '</dt><dd>+ ' + eur(r.fabric) + '</dd>' : '') +
    (r.size ? '<dt>' + Z.custom + '</dt><dd>+ ' + eur(r.size) + '</dd>' : '') +
    (r.extras ? '<dt>' + Z.extras + '</dt><dd>+ ' + eur(r.extras) + '</dd>' : '') +
    '<dt class="c-unit">' + Z.per.charAt(0).toUpperCase() + Z.per.slice(1) + '</dt><dd class="c-unit">' + eur(r.unit) + '</dd>' +
    '<dt class="c-tot">' + t('pr_total').replace('{n}', o.sets) + '</dt><dd class="c-tot">' + eur(r.unit * o.sets) + '</dd></dl>' +
    (r.custom ? '<p class="c-late">ℹ ' + Z.week + '</p>' : '') + '<p class="p-hint">' + t('pr_test') + '</p></div>';
}

/* ---------------- betalen in termijnen (na expertinterview Alper) ----------------
   Voorbeeld: drie gelijke termijnen, gekoppeld aan momenten die de klant in het portaal ziet.
   Termijn 2 valt na de kwaliteitscontrole: de klant betaalt verder als hij het eindresultaat op foto heeft gezien.
   De echte voorwaarden (aantal termijnen, percentages) bepaalt ZİMAS; de bedragen zijn fictief. */
var PAY_AT = [0, 6, 7]; /* stapindex waarop de termijn verschuldigd is: bestelling, kwaliteitscontrole, verpakt/vóór laden */
var PT = {
  de: { pay_title: 'Zahlung', pay_full: 'Auf einmal', pay_inst: 'In 3 Raten', pay_lock: 'Die Zahlungsart wählen Sie vor der Produktion.',
    pay_m: ['Bei Bestellung', 'Nach der Qualitätskontrolle', 'Vor der Verladung'], pay_m1: 'Bei Bestellung',
    pay_paid: 'Bezahlt', pay_open: 'Offen', pay_later: 'Später', pay_note: 'Beispiel: Die Bedingungen bestätigt Ihr Ansprechpartner. Die 2. Rate zahlen Sie erst, wenn Sie Ihr fertiges Produkt auf dem Foto gesehen haben.',
    pay_short: '3 Raten', faq: ['Kann ich in Raten zahlen?', 'Ja. Sie zahlen auf einmal oder in 3 Raten: bei der Bestellung, nach der Qualitätskontrolle und vor der Verladung. Die 2. Rate zahlen Sie also erst, wenn Sie Fotos des fertigen Produkts gesehen haben. Die Bedingungen bestätigt Ihr Ansprechpartner.'] },
  tr: { pay_title: 'Ödeme', pay_full: 'Tek seferde', pay_inst: '3 taksitte', pay_lock: 'Ödeme şeklini üretimden önce seçersiniz.',
    pay_m: ['Siparişte', 'Kalite kontrolden sonra', 'Yüklemeden önce'], pay_m1: 'Siparişte',
    pay_paid: 'Ödendi', pay_open: 'Açık', pay_later: 'Sonra', pay_note: 'Örnektir: koşulları muhatabınız teyit eder. 2. taksiti bitmiş ürününüzün fotoğrafını gördükten sonra ödersiniz.',
    pay_short: '3 taksit', faq: ['Taksitle ödeyebilir miyim?', 'Evet. Tek seferde veya 3 taksitte ödersiniz: siparişte, kalite kontrolden sonra ve yüklemeden önce. Yani 2. taksiti bitmiş ürünün fotoğraflarını gördükten sonra ödersiniz. Koşulları muhatabınız teyit eder.'] },
  en: { pay_title: 'Payment', pay_full: 'In one go', pay_inst: 'In 3 instalments', pay_lock: 'You choose how to pay before production starts.',
    pay_m: ['On ordering', 'After quality control', 'Before loading'], pay_m1: 'On ordering',
    pay_paid: 'Paid', pay_open: 'Due', pay_later: 'Later', pay_note: 'Example: your contact person confirms the terms. You pay the 2nd instalment only after you have seen your finished product in the photos.',
    pay_short: '3 instalments', faq: ['Can I pay in instalments?', 'Yes. You pay in one go or in 3 instalments: on ordering, after quality control and before loading. So you pay the 2nd instalment only after you have seen photos of the finished product. Your contact person confirms the terms.'] }
};
Object.keys(PT).forEach(function (l) { Object.keys(PT[l]).forEach(function (k) { if (k !== 'faq') T[l][k] = PT[l][k]; }); T[l].faq.splice(3, 0, PT[l].faq); });
function payPlan(o) {
  var tot = Math.round(priceOf(o).unit * o.sets), at = o.pay === 'inst' ? PAY_AT : [0];
  var part = Math.round(tot / at.length);
  return at.map(function (s, i) {
    var paid = o.cur > s, amt = i === at.length - 1 ? tot - part * (at.length - 1) : part;
    /* open = nu te betalen (moment bereikt), later = moment nog niet bereikt */
    return { label: o.pay === 'inst' ? t('pay_m')[i] : t('pay_m1'), amt: amt, st: paid ? 'paid' : o.cur >= s ? 'open' : 'later' };
  });
}
function payBox(o) {
  var edit = o.cur === 0;
  var pick = edit ? '<div class="pay-pick" role="radiogroup">' + ['full', 'inst'].map(function (k) {
    return '<label class="pay-opt' + (o.pay === k ? ' on' : '') + '"><input type="radio" name="pay" data-pay="' + k + '"' + (o.pay === k ? ' checked' : '') + '> ' + t('pay_' + k) + '</label>';
  }).join('') + '</div>' : '<p class="p-hint pay-mode">' + (o.pay === 'inst' ? t('pay_inst') : t('pay_full')) + '</p>';
  var rows = payPlan(o).map(function (r, i) {
    return '<li class="pay-row ' + r.st + '"><span class="pay-n">' + (i + 1) + '</span><span class="pay-l">' + r.label + '</span><b>' + eur(r.amt) + '</b><em class="pay-st ' + r.st + '">' + t('pay_' + r.st) + '</em></li>';
  }).join('');
  return '<div class="pr-box pay-box"><h3 class="dl-h">' + t('pay_title') + '</h3>' + pick + '<ol class="pay-list">' + rows + '</ol>' +
    (o.pay === 'inst' || edit ? '<p class="p-hint">' + t('pay_note') + '</p>' : '') + '</div>';
}
function editBox(o) {
  var Z = window.ZP, ZT = Z.TXT[lang] || Z.TXT.en, P = T[lang].pieces;
  var sizes = piecesOf(o).map(function (p) {
    var w = Z.width(p[2]) - p[3];
    return '<label class="c-f"><span>' + P[p[0]] + '</span><select data-sz="' + p[0] + '">' + Z.STEPS.map(function (d) {
      return '<option value="' + d + '"' + (d === p[3] ? ' selected' : '') + '>' + (w + d) + ' cm' + (d ? ' (' + (d > 0 ? '+' : '−') + Math.abs(d) + ')' : ' · ' + ZT.std) + '</option>';
    }).join('') + '</select></label>';
  }).join('');
  var e = Z.cleanExtras(stdCat(o), o.extras);
  var ex = '<label class="c-f"><span>' + ZT.pillows + ' <em class="c-each">+ ' + eur(Z.PILLOW) + ' ' + ZT.each + '</em></span><input type="number" min="0" max="' + Z.PILLOW_MAX + '" data-ex="pillows" value="' + (e.pillows || 0) + '"></label>' +
    '<label class="c-f"><span>' + ZT.legs + '</span><select data-ex="legs"><option value="">' + ZT.legsStd + '</option>' + Object.keys(Z.LEGS).map(function (k) {
      return '<option value="' + k + '"' + (e.legs === k ? ' selected' : '') + '>' + ZT.legOpts[k] + ' (+ ' + eur(Z.LEGS[k]) + ')</option>';
    }).join('') + '</select></label>';
  return '<div class="ed-box"><h3 class="dl-h">' + t('sz_title') + '</h3><p class="p-hint">' + t('sz_hint') + '</p>' +
    '<label class="c-f c-wide2"><span>' + t('sp_fabric') + '</span><select data-fab="1">' + window.kartelaOptions(o.fabric, '—') + '</select></label>' + fabTile(o.fabric) +
    '<div class="c-size"><span class="c-size-h">' + ZT.size + '</span><div class="c-size-f">' + sizes + '</div></div>' +
    '<div class="c-size"><span class="c-size-h">' + t('ex_title') + '</span><div class="c-size-f">' + ex + '</div></div></div>';
}
function stepper(o, sel) {
  return '<ol class="stp">' + PHK.map(function (k, p) {
    var st = phState(o, p);
    return '<li class="stp-i ' + st + (p === sel ? ' on' : '') + '"><button type="button" data-ph="' + p + '"><span class="stp-n">' + (st === 'done' ? '✓' : p + 1) + '</span><span class="stp-t">' + T[lang].ph[k][0] + '</span></button></li>';
  }).join('') + '</ol>';
}

/* ---------------- demo-orders ---------------- */
function tx(de, tr, en) { return { de: de, tr: tr, en: en }; }
function seed() {
  return {
    customer: { name: 'Demir Möbelhaus GmbH', contact: 'Ahmet Demir', address: 'Industriestraße 12, 50829 Köln, Deutschland' },
    orders: [
      {
        id: 'ZM-26-0157', model: 'Otto', img: 'k-otto.webp', drawing: 'c-otto.webp', sets: 6,
        fabric: 'İPEK 27', color: tx('Sand / Beige', 'Kum / Bej', 'Sand / beige'), swatch: '#c3b39c',
        legs: tx('Holz, Nussbaum', 'Ahşap, ceviz', 'Wood, walnut'),
        base: 1550, std: [['triple', 6, '235 × 95 × 85'], ['double', 6, '175 × 95 × 85'], ['arm', 6, '100 × 95 × 85']],
        size: { triple: -20 }, extras: { pillows: 2 }, pay: 'full', loadStd: '2027-01-08', deliverStd: '2027-01-14',
        cur: 0, needsApproval: true, approvedOn: null,
        dates: ['2026-12-09', '2026-12-15', '2026-12-21', '2026-12-29', '2027-01-05', '2027-01-08', '2027-01-12', '2027-01-14', '2027-01-21'],
        load: '2027-01-15', deliver: '2027-01-21', transit: 0, carrier: null, packages: null, volume: null,
        photos: { 0: [{ src: 'c-otto.webp', cap: tx('Zeichnung Otto', 'Otto çizimi', 'Otto drawing') }, { src: '/assets/fabriek/cnc.webp', cap: tx('Einblick in unsere Fabrik: CNC-Zuschnitt', 'Fabrikamızdan: CNC kesim', 'Inside our factory: CNC cutting') }] },
        notes: { 0: tx('Auftragsbestätigung per E-Mail gesendet.', 'Sipariş onayı e-postayla gönderildi.', 'Order confirmation sent by email.') },
        msgs: [{ from: 'zimas', date: '2026-12-04', text: tx('Guten Tag Herr Demir, Ihre Spezifikation für Otto steht bereit. Bitte prüfen und freigeben.', 'Merhaba Ahmet Bey, Otto spesifikasyonunuz hazır. Lütfen kontrol edip onaylayın.', 'Hello Mr Demir, your Otto specification is ready. Please check and approve.') }]
      },
      {
        id: 'ZM-26-0142', model: 'Rolex', img: 'k-rolex.webp', drawing: 'c-rolex.webp', sets: 4,
        fabric: 'SKY 20', color: tx('Steingrau', 'Taş grisi', 'Stone grey'), swatch: '#8f8b85',
        legs: tx('Metall, Gold', 'Metal, altın', 'Metal, gold'),
        base: 1890, std: [['triple', 4, '260 × 95 × 90'], ['double', 4, '200 × 95 × 90'], ['arm', 4, '80 × 90 × 85']],
        size: { triple: 20 }, extras: {}, pay: 'inst', loadStd: '2026-12-11', deliverStd: '2026-12-16',
        cur: 3, needsApproval: false, approvedOn: '2026-11-18',
        dates: ['2026-11-18', '2026-11-22', '2026-11-29', '2026-12-09', '2026-12-12', '2026-12-14', '2026-12-16', '2026-12-17', '2026-12-23'],
        load: '2026-12-18', deliver: '2026-12-23', transit: 0, carrier: null, packages: null, volume: null,
        photos: {
          0: [{ src: 'c-rolex.webp', cap: tx('Zeichnung Rolex', 'Rolex çizimi', 'Rolex drawing') }],
          1: [{ src: '/assets/fabriek/cnc.webp', cap: tx('CNC-Zuschnitt der Gestellteile', 'İskelet parçalarının CNC kesimi', 'CNC cutting of frame parts') }],
          3: [{ src: 'detail-arm.webp', cap: tx('Stoff SKY 20', 'Kumaş SKY 20', 'Fabric SKY 20') }],
          5: [{ ph: 'qc' }], 7: [{ ph: 'pack' }]
        },
        notes: {
          0: tx('Sondermaß übernommen: Dreisitzer 280 cm (+20).', 'Özel ölçü eklendi: üçlü 280 cm (+20).', 'Custom size added: 3-seater 280 cm (+20).'),
          3: tx('Bezug läuft, 2 von 4 Garnituren sind fertig bezogen.', 'Döşeme devam ediyor, 4 takımdan 2’si bitti.', 'Upholstery in progress, 2 of 4 sets done.')
        },
        msgs: [
          { from: 'zimas', date: '2026-11-27', text: tx('Gestelle sind fertig, Foto ist im Portal.', 'İskeletler hazır, fotoğraf portalda.', 'Frames are finished, photo is in the portal.') },
          { from: 'zimas', date: '2026-12-05', text: tx('Der Bezug hat begonnen. Verladung bleibt am 18.12.', 'Döşeme başladı. Yükleme 18.12’de kalıyor.', 'Upholstery has started. Loading stays on 18 Dec.') }
        ]
      },
      {
        id: 'ZM-26-0119', model: 'Nova', img: 'k-nova.webp', drawing: 'c-nova.webp', sets: 5,
        fabric: 'POİNT 807', color: tx('Creme / Taupe', 'Krem / vizon', 'Cream / taupe'), swatch: '#cbbfae',
        legs: tx('Holz, Natur', 'Ahşap, doğal', 'Wood, natural'),
        base: 1690, std: [['triple', 5, '245 × 95 × 75'], ['double', 5, '185 × 95 × 75'], ['arm', 5, '85 × 85 × 85']],
        size: {}, extras: { legs: 'long' }, pay: 'full', loadStd: '2026-12-02', deliverStd: '2026-12-09',
        cur: 8, needsApproval: false, approvedOn: '2026-10-21',
        dates: ['2026-10-21', '2026-10-27', '2026-11-03', '2026-11-12', '2026-11-19', '2026-11-24', '2026-11-27', '2026-12-01', '2026-12-09'],
        load: '2026-12-02', deliver: '2026-12-09', transit: 0.68,
        carrier: 'Demo Lojistik (TIR 38 ABC 123)', packages: 15, volume: '21 m³',
        photos: {
          5: [{ src: '/assets/fabriek/sofa.webp', cap: tx('Endkontrolle fertiges Sofa', 'Bitmiş kanepe son kontrol', 'Final check of finished sofa') }],
          7: [{ src: '/assets/fabriek/verpackt.webp', cap: tx('Verpackt in Luftpolsterfolie', 'Balonlu naylonla paketlendi', 'Packed in bubble wrap') }],
          8: [{ src: '/assets/fabriek/kartons.webp', cap: tx('Packstücke bereit zur Verladung', 'Koliler yüklemeye hazır', 'Packages ready for loading') }]
        },
        notes: { 8: tx('15 Packstücke verladen, Ankunft in Köln ca. 09.12.', '15 koli yüklendi, Köln’e varış yaklaşık 09.12.', '15 packages loaded, arrival in Cologne approx. 9 Dec.') },
        msgs: [{ from: 'zimas', date: '2026-12-02', text: tx('Ihre Nova-Garnituren sind heute verladen worden. Dokumente stehen im Portal.', 'Nova takımlarınız bugün yüklendi. Belgeler portalda.', 'Your Nova sets were loaded today. Documents are in the portal.') }]
      }
    ]
  };
}

/* ---------------- state ---------------- */
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
function ssSet(k, v) { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }

function seeded() { var d = seed(); d.orders.forEach(function (o) { o.fabric0 = o.fabric; if (o.cur === 0) replan(o); }); return d; }
var data = (function () { try { var s = JSON.parse(lsGet(KEY)); if (s && s.orders) return s; } catch (e) {} return seeded(); })();
data.orders.forEach(function (o) { if (!o.pay) o.pay = 'full'; });
var qLang = (location.search.match(/[?&]lang=(tr|en|de)/) || [])[1];
var lang = qLang || lsGet('zimasPortal.lang') || 'de';
if (qLang) lsSet('zimasPortal.lang', qLang);
if (!T[lang]) lang = 'de';
var authed = ssGet('zimasPortal.auth') === '1';
var sel = 0, tab = 'progress', loginErr = false, selStep = null, pubStep = 0, pubTimer = null;
var app = document.getElementById('app');

function save() { lsSet(KEY, JSON.stringify(data)); }
function t(k) { return T[lang][k]; }
function L(o) { return o == null ? '' : (typeof o === 'string' ? o : (o[lang] || o.de)); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function fmt(iso) {
  if (!iso) return '–';
  var d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString(lang === 'tr' ? 'tr-TR' : lang === 'en' ? 'en-GB' : 'de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function week(iso) {
  var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  var y = new Date(d.getFullYear(), 0, 1); return Math.ceil(((d - y) / 864e5 + 1) / 7);
}
function openFields(o) { return Object.keys(FIELDS).filter(function (f) { return o.cur < FIELDS[f]; }); }
function stepState(o, k) { return k < o.cur ? 'done' : k === o.cur ? 'current' : 'next'; }
function phaseOf(i) { return window.ZJ.phaseOf(PH, i); }
function phState(o, p) { var a = PH[p][0], b = PH[p][PH[p].length - 1]; return o.cur > b ? 'done' : o.cur >= a ? 'current' : 'next'; }
function phTitles() { return PHK.map(function (k) { return T[lang].ph[k][0]; }); }
function phLocks(p) { return Object.keys(FIELDS).filter(function (f) { return PH[p].indexOf(FIELDS[f]) >= 0; }).map(function (f) { return T[lang].fields[f]; }); }
function waLink(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }

/* ---------------- iconen ---------------- */
var ICON = {
  order: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  confirm: '<path d="M4 20h16M6 16l9-9 3 3-9 9H6z"/>',
  material: '<path d="M4 6h16v12H4z"/><path d="M4 10h16M4 14h16"/>',
  frame: '<path d="M3 17h18M5 17V9h14v8M5 13h14M8 17v3M16 17v3"/>',
  foam: '<rect x="4" y="8" width="16" height="8" rx="3"/><path d="M8 8v8M12 8v8M16 8v8"/>',
  upholstery: '<path d="M4 20 18 6M15 4l5 5M6 14l4 4"/><circle cx="18" cy="6" r="1"/>',
  qc: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  truck: '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7z"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.5 2.5 2.5 4.5 5 5l1.2-1.2-2-1-1 .8c-1-.4-1.8-1.2-2.2-2.2l.8-1-1-2z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
  check: '<path d="M5 12l5 5 9-10"/>', chat: '<path d="M4 5h16v11H8l-4 4z"/>', doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>'
};
function ico(n, cls) { return '<svg class="' + (cls || 'ico') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }

/* ---------------- views ---------------- */
function viewPublic() {
  var s = T[lang].s;
  var faq = T[lang].faq.map(function (q) { return '<details class="faq"><summary><span class="faq-q">?</span>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('');
  return '' +
  '<section class="p-hero wrap"><div class="inner"><span class="eyebrow">' + t('eyebrow') + '</span><h1>' + t('h1') + '</h1><p class="lead">' + t('lead') + '</p><a class="faq-jump" href="#sss"><span class="faq-q">?</span>' + t('f_eyebrow') + '<span class="faq-down" aria-hidden="true">↓</span></a></div></section>' +
  '<section class="wrap"><div class="inner p-entry">' +
    '<form class="p-card p-login" id="loginForm" novalidate><h2>' + t('l_title') + '</h2>' +
      '<label>' + t('l_email') + '<input type="email" name="email" autocomplete="username" required></label>' +

      (loginErr ? '<p class="p-err" role="alert">' + t('l_err') + '</p>' : '') +
      '<button class="btn fill" type="submit">' + t('l_submit') + '</button><p class="p-hint">' + t('l_hint') + '</p>' +
      '<div class="p-demo"><span class="tracked">' + t('l_demo') + '</span><button type="button" class="btn" data-act="demo">' + t('l_demoBtn') + '</button></div>' +
    '</form>' +
    '<div class="p-card p-new"><img src="' + IMG + 'about-armada.webp" alt="" loading="lazy"><div><h2>' + t('n_title') + '</h2><p>' + t('n_text') + '</p><ul class="p-ticks">' +
      T[lang].n_b.map(function (b) { return '<li>' + ico('check') + b + '</li>'; }).join('') + '</ul><p style="margin:18px 0 10px"><a class="btn fill" href="/test?lang=' + lang + '&apply=1">' + ({ de: 'Kundenkonto anfragen', tr: 'Müşteri hesabı isteyin', en: 'Request a customer account' })[lang] + '</a></p><a class="arrow-link" href="#nasil">' + t('n_btn') + ' →</a></div></div>' +
  '</div></section>' +
  '<section class="wrap p-how" id="nasil"><div class="inner"><div class="p-head"><span class="eyebrow">' + t('h_eyebrow') + '</span><h2>' + t('h_h2') + '</h2><p class="lead">' + t('h_lead') + '</p></div><div class="jr-wrap"><div class="jr" id="jrPublic"></div></div><div class="jr-card" id="jrPublicCard"></div></div></section>' +
  '<section class="wrap p-faq" id="sss"><div class="inner"><div class="p-head"><span class="eyebrow">' + t('f_eyebrow') + '</span><h2>' + t('f_h2') + '</h2></div><div class="faq-grid">' + faq + '</div></div></section>' +
  '<section class="cta wrap"><div class="inner"><div><h2>' + t('c_title') + '</h2><p>' + t('c_text') + '</p></div><div class="btns"><button type="button" class="btn light" data-act="demo">' + t('c_demo') + '</button><a class="btn wa" target="_blank" rel="noopener" href="' + waLink('ZİMAS – ' + t('nav_portal')) + '">' + t('c_wa') + '</a><a class="btn light" target="_blank" rel="noopener" href="' + MAPS + '">' + t('c_map') + '</a></div></div></section>';
}

function orderCard(o, i) {
  var pct = Math.round(Math.min(o.cur + (o.cur >= 8 ? 0.5 : 0), NSTEP) / NSTEP * 100);
  var badge = o.needsApproval ? '<span class="badge">' + t('d_action') + '</span>' : o.cur >= 8 ? '<span class="badge ok">' + t('d_loaded') + '</span>' : '<span class="badge">' + T[lang].ph[PHK[phaseOf(o.cur)]][0] + '</span>';
  return '<button type="button" class="o-card' + (i === sel ? ' on' : '') + '" data-order="' + i + '"><img src="' + IMG + o.img + '" alt="" loading="lazy">' +
    '<span class="o-meta"><span class="o-id">' + o.id + '</span><strong>' + o.model + '</strong><span class="o-sub">' + o.sets + ' ' + t('d_sets') + '</span><span class="o-load">' + ico('cal') + t('d_load') + ': <b>' + fmt(o.load) + '</b></span>' +
    '<span class="o-bar"><i style="width:' + pct + '%"></i></span>' + badge + '</span></button>';
}

function photoHTML(p) {
  if (p.ph) return '<div class="ph-tile">' + ico(p.ph === 'transit' ? 'truck' : p.ph === 'qc' ? 'search' : p.ph === 'pack' ? 'qc' : 'frame') + '<strong>' + t('ph_t') + '</strong><span>' + t('ph_d') + '</span></div>';
  var u = /^(\/|https?:)/.test(p.src) ? p.src : IMG + p.src;
  return '<button type="button" class="ph-img' + (/^c-/.test(p.src) ? ' fit' : '') + '" data-photo="' + u + '" data-cap="' + esc(L(p.cap)) + '"><img src="' + u + '" alt="' + esc(L(p.cap)) + '" loading="lazy"><span>' + esc(L(p.cap)) + '</span></button>';
}

function stepItem(o, i) {
  return tabList(o, [i]);
}
function tabProgress(o) {
  var i = selStep == null ? phaseOf(o.cur) : selStep;
  /* definitief: compacte balk met 5 fases; de fabrieksillustratie is optioneel (nut stappenoverzicht test 2: 3,5) */
  return stepper(o, i) + '<div class="jr-detail">' + stepItem(o, i) + '</div>' +
    '<details class="jr-fab"><summary>' + t('jr_show') + '</summary><div class="jr-wrap"><div class="jr" id="jrOrder"></div></div></details>' +
    '<details class="jr-all"><summary>' + t('allSteps') + '</summary>' + tabList(o) + '</details>';
}
function tabList(o, only) {
  return '<ol class="tl">' + PH.map(function (st, p) {
    if (only && only.indexOf(p) < 0) return '';
    var k = PHK[p], ps = phState(o, p), last = st[st.length - 1];
    var when = ps === 'done' ? '✓ ' + fmt(o.dates[last]) : ps === 'current' ? t('st_since') + ' ' + fmt(o.dates[last]) : t('st_plan') + ' ' + fmt(o.dates[last]);
    var locks = phLocks(p);
    var photos = st.map(function (i) { return (o.photos[i] || []).map(photoHTML).join(''); }).join('');
    var note = ''; st.forEach(function (i) { if (o.notes[i]) note = o.notes[i]; });
    var extra = '';
    return '<li class="tl-step ' + ps + '"><div class="tl-dot">' + (ps === 'done' ? ico('check') : ico(PHICO[p])) + '</div><div class="tl-body">' +
      '<div class="tl-top"><h3>' + (p + 1) + '. ' + T[lang].ph[k][0] + '</h3><span class="tl-st">' + t('st_' + ps) + '</span><span class="tl-date">' + when + '</span></div>' +
      '<p>' + T[lang].ph[k][1] + '</p>' + (note ? '<p class="tl-note">' + ico('chat') + esc(L(note)) + '</p>' : '') + extra +
      (photos ? '<div class="tl-photos">' + photos + '</div>' : '') +
      (locks.length && ps !== 'done' ? '<p class="hw-lock">' + t('lockFrom') + ' <strong>' + locks.join(', ') + '</strong></p>' : '') +
      '</div></li>';
  }).join('') + '</ol>';
}

function tabSpec(o) {
  var P = T[lang].pieces, edit = o.cur === 0;
  var rows = piecesOf(o).map(function (p) { return '<tr><td>' + P[p[0]] + '</td><td>' + p[1] + '</td><td>' + p[2] + (p[3] ? ' <em class="sz-d">(' + (p[3] > 0 ? '+' : '−') + Math.abs(p[3]) + ')</em>' : '') + '</td></tr>'; }).join('');
  var approve = o.needsApproval ?
    '<form class="ap-box" id="approveForm"><h3>' + t('ap_title') + '</h3><p>' + t('ap_text').replace('{d}', fmt(o.dates[1])) + '</p><label class="ap-check"><input type="checkbox" required> <span>' + t('ap_check') + '</span></label><button class="btn fill" type="submit" disabled>' + t('ap_btn') + '</button></form>' :
    (o.approvedOn ? '<p class="ap-ok">' + ico('check') + t('ap_done') + ' ' + fmt(o.approvedOn) + '</p>' : '');
  var ex = extraOf(o);
  return (o.needsApproval ? approve.replace('class="ap-box"', 'class="ap-box ap-top"') : '') + '<div class="sp-grid"><div><dl class="sp-dl">' +
    '<dt>' + t('sp_model') + '</dt><dd>' + o.model + '</dd>' +
    '<dt>' + t('sp_fabric') + '</dt><dd><i class="sw" style="background:' + (o.fabric === o.fabric0 ? o.swatch : '#d9d2c7') + '"></i>' + esc(o.fabric) + '</dd>' +
    '<dt>' + t('sp_legs') + '</dt><dd>' + L(o.legs) + '</dd>' +
    (ex ? '<dt>' + t('sp_extra') + '</dt><dd>' + esc(ex) + '</dd>' : '') +
    '</dl><table class="sp-table"><thead><tr><th>' + t('sp_piece') + '</th><th>' + t('sp_qty') + '</th><th>' + t('sp_size') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    (edit ? editBox(o) : '<p class="p-hint">' + t('sz_locked') + '</p>') +
    (o.needsApproval ? '' : approve) + '</div>' +
    '<div><figure class="sp-fig"><button type="button" class="ph-img" data-photo="' + IMG + o.drawing + '" data-cap="' + t('sp_drawing') + '"><img src="' + IMG + o.drawing + '" alt="' + t('sp_drawing') + '"></button><figcaption>' + t('sp_drawing') + ' · ' + t('ex_photo') + '</figcaption></figure>' + priceBox(o) + payBox(o) + '</div></div>';
}

function tabDelivery(o) {
  var loaded = o.cur >= 8;
  var docs = T[lang].docs.map(function (d, i) {
    var ok = i === 0 || loaded;
    return '<li><button type="button" class="doc' + (ok ? '' : ' off') + '" ' + (ok ? 'data-act="doc"' : 'disabled') + '>' + ico('doc') + '<span>' + d + '</span><em>' + (ok ? t('dl_avail') : t('dl_later')) + '</em></button></li>';
  }).join('');
  var pos = Math.round((loaded ? o.transit : 0) * 100);
  return '<div class="dl-route"><div class="dl-ends"><span>' + t('dl_factory') + '</span><span>' + esc(data.customer.address.split(',')[1] || '').trim() + '</span></div>' +
    '<div class="dl-line"><i style="width:' + pos + '%"></i><span class="dl-truck" style="left:' + pos + '%">' + ico('truck') + '</span></div>' +
    '<p>' + (loaded ? t('dl_onWay') + ' · ' + t('d_deliver') + ': <strong>' + t('d_week') + ' ' + week(o.deliver) + '</strong> (' + fmt(o.deliver) + ')' : t('dl_atFactory') + ' ' + t('d_load') + ': <strong>' + fmt(o.load) + '</strong>') + '</p></div>' +
    '<div class="dl-grid"><dl class="sp-dl">' +
      '<dt>' + t('d_load') + '</dt><dd>' + fmt(o.load) + ' (' + t('d_week') + ' ' + week(o.load) + ')</dd>' +
      '<dt>' + t('d_deliver') + '</dt><dd>' + t('d_week') + ' ' + week(o.deliver) + ' · ' + fmt(o.deliver) + '</dd>' +
      '<dt>' + t('dl_carrier') + '</dt><dd>' + (o.carrier ? esc(o.carrier) : t('dl_tbd')) + '</dd>' +
      '<dt>' + t('dl_pack') + '</dt><dd>' + (o.packages || t('dl_tbd')) + '</dd>' +
      '<dt>' + t('dl_vol') + '</dt><dd>' + (o.volume || t('dl_tbd')) + '</dd>' +
      '<dt>' + t('dl_address') + '</dt><dd>' + esc(data.customer.name) + '<br>' + esc(data.customer.address) + '</dd>' +
    '</dl><div><h3 class="dl-h">' + t('dl_docs') + '</h3><ul class="docs">' + docs + '</ul></div></div>';
}

function tabMessages(o) {
  var list = o.msgs.slice().reverse().map(function (m) {
    var me = m.from === 'me';
    var head = '<span class="m-from">' + (me ? t('m_you') : t('m_zimas')) + '</span><span class="m-date">' + fmt(m.date) + '</span>';
    var chg = m.kind === 'change' ? '<span class="m-tag">' + t('m_change') + ': ' + T[lang].fields[m.field] + '</span><span class="m-status ' + m.status + '">' + (m.status === 'pending' ? t('m_pending') : t('m_answered')) + '</span>' : '';
    return '<li class="msg ' + (me ? 'me' : 'them') + '"><div class="m-head">' + head + chg + '</div><p>' + (typeof m.text === 'string' ? esc(m.text) : esc(L(m.text))) + '</p></li>';
  }).join('');
  return '<form class="m-form" id="msgForm"><textarea name="text" rows="2" placeholder="' + t('m_ph') + '" required></textarea><button class="btn fill" type="submit">' + t('m_send') + '</button></form><ul class="msgs">' + list + '</ul>';
}

function firstWaiting() { for (var i = 0; i < data.orders.length; i++) if (data.orders[i].needsApproval) return i; return 0; }
function apAlert(o) {
  var w = data.orders.map(function (x, i) { return x.needsApproval ? i : -1; }).filter(function (i) { return i >= 0; });
  if (!w.length) return '';
  var cur = data.orders.indexOf(o), target = w.indexOf(cur) >= 0 ? null : w[0];
  return '<div class="ap-alert"><span class="ap-dot">!</span><p><strong>' + t('ap_wait') + '</strong> ' + w.map(function (i) { return data.orders[i].model + ' (' + data.orders[i].id + ')'; }).join(', ') + '</p>' +
    (target === null ? '' : '<button type="button" class="btn fill" data-act="goapprove" data-i="' + target + '">' + t('ap_now') + ' →</button>') + '</div>';
}
function apInline(o) {
  var P = T[lang].pieces;
  return '<form class="ap-inline" id="approveForm"><div class="ap-txt"><strong>' + t('ap_title') + '</strong><p>' + t('ap_inline').replace('{d}', fmt(o.dates[1])) + '</p>' +
    '<dl class="ap-sum"><dt>' + t('sp_fabric') + '</dt><dd><i class="sw" style="background:' + o.swatch + '"></i>' + o.fabric + '</dd>' +
    '<dt>' + t('sp_size') + '</dt><dd>' + piecesOf(o).map(function (p) { return P[p[0]] + ' ' + p[2] + (p[3] ? ' (' + (p[3] > 0 ? '+' : '−') + Math.abs(p[3]) + ')' : ''); }).join('<br>') + '</dd>' +
    '<dt>' + t('pr_title') + '</dt><dd><b>' + eur(priceOf(o).unit * o.sets) + '</b> · ' + o.sets + ' × ' + eur(priceOf(o).unit) + '</dd>' +
    '<dt>' + t('pay_title') + '</dt><dd>' + (o.pay === 'inst' ? t('pay_inst') + ': ' + payPlan(o).map(function (r) { return eur(r.amt); }).join(' + ') : t('pay_full')) + '</dd></dl>' +
    '<label class="ap-check"><input type="checkbox" required> <span>' + t('ap_check') + '</span></label><button class="btn fill" type="submit" disabled>' + t('ap_btn') + '</button></div>' +
    '<button type="button" class="ph-img fit ap-draw" data-photo="' + IMG + o.drawing + '" data-cap="' + t('sp_drawing') + '"><img src="' + IMG + o.drawing + '" alt="' + t('sp_drawing') + '"><span>' + t('sp_drawing') + '</span></button></form>';
}
function viewDashboard() {
  var o = data.orders[sel];
  var fields = openFields(o);
  var tabs = ['progress', 'spec', 'delivery'].map(function (k) {
    var dot = (k === 'spec' && o.needsApproval) ? '<i class="dot"></i>' : '';
    return '<button type="button" role="tab" aria-selected="' + (tab === k) + '" class="tab' + (tab === k ? ' on' : '') + '" data-tab="' + k + '">' + t('tab_' + k) + dot + '</button>';
  }).join('');
  if (tab === 'msg') tab = 'progress';
  var body = tab === 'spec' ? tabSpec(o) : tab === 'delivery' ? tabDelivery(o) : tabProgress(o);
  var loaded = o.cur >= 8;
  var pct = Math.round(Math.min(o.cur + (o.cur >= 8 ? 0.5 : 0), NSTEP) / NSTEP * 100);
  return '' +
  '<section class="p-hero p-hero-sm wrap"><div class="inner d-top"><div><span class="eyebrow">' + t('eyebrow') + '</span><h1>' + t('d_welcome') + ', <em>' + esc(data.customer.contact) + '</em></h1><p class="o-sub">' + esc(data.customer.name) + '</p></div>' +
    '<div class="d-acts"><button type="button" class="linkbtn" data-act="reset">' + t('d_reset') + '</button><button type="button" class="btn" data-act="logout">' + t('d_logout') + '</button></div></div></section>' +
  '<section class="wrap"><div class="inner d-grid">' +
    '<aside class="d-side"><span class="tracked">' + t('d_orders') + '</span>' + data.orders.map(orderCard).join('') + '</aside>' +
    '<div class="d-main">' +
      '<div class="o-head"><img src="' + IMG + o.img + '" alt="' + o.model + '"><div><span class="o-id">' + o.id + '</span><h2>' + o.model + ' <em>· ' + o.sets + ' ' + t('d_sets') + '</em></h2>' +
        '<p class="o-sub">' + t('d_phase').replace('{a}', phaseOf(o.cur) + 1).replace('{b}', NPH) + ' · ' + T[lang].ph[PHK[phaseOf(o.cur)]][0] + '</p><p class="o-price">' + eur(priceOf(o).unit * o.sets) + ' <em>· ' + o.sets + ' × ' + eur(priceOf(o).unit) + (o.pay === 'inst' ? ' · ' + t('pay_short') : '') + ' · ' + t('pr_test') + '</em></p><span class="o-bar big"><i style="width:' + pct + '%"></i></span></div></div>' +
      '<div class="o-when"><div class="ow-box">' + ico('cal') + '<div><span>' + t('d_load') + '</span><strong>' + fmt(o.load) + '</strong><em>' + t('d_week') + ' ' + week(o.load) + '</em></div></div>' +
        '<div class="ow-box">' + ico('truck') + '<div><span>' + t('d_deliver') + '</span><strong>' + t('d_week') + ' ' + week(o.deliver) + '</strong><em>' + (loaded ? t('dl_onWay') : fmt(o.deliver)) + '</em></div></div></div>' +
      (o.needsApproval && tab !== 'spec' ? apInline(o) : '') +
      '<div class="ct-bar"><div class="ct-who"><span class="ct-av">M</span><div><span>' + t('ct_title') + '</span><strong>' + t('ct_name') + '</strong></div></div>' +
        '<p>' + (fields.length ? t('ct_open').replace('{f}', '<strong>' + fields.map(function (f) { return T[lang].fields[f]; }).join(', ') + '</strong>') : t('ch_none')) + '</p>' +
        '<div class="ct-btns"><a class="btn wa" target="_blank" rel="noopener" href="' + waLink(t('ct_msg').replace('{id}', o.id).replace('{m}', o.model)) + '">' + ico('wa') + t('ct_wa') + '</a><a class="btn" href="tel:' + TEL + '">' + ico('phone') + t('ct_call') + '</a><a class="btn" target="_blank" rel="noopener" href="' + MAPS + '">' + ico('pin') + t('ct_map') + '</a></div></div>' +
      '<div class="tabs" role="tablist">' + tabs + '</div><div class="tab-body">' + body + '</div>' +
    '</div></div></section>';
}

/* ---------------- render ---------------- */
function applyStatic() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(function (el) { var v = t(el.dataset.i18n); if (v) el.textContent = v; });
  document.querySelectorAll('.plang button').forEach(function (b) { b.setAttribute('aria-current', b.dataset.lang === lang ? 'true' : 'false'); });
  document.title = t('nav_portal') + ' | ZİMAS Mobilya';
  /* links naar de homepage en de echte site in de juiste taal */
  var NAV = {
    home: { tr: '/', en: '/en', de: '/de' },
    about: { tr: '/hakkimizda', en: '/en/about', de: '/de/ueber-uns' },
    sofas: { tr: '/koltuk-takimlari', en: '/en/sofa-sets', de: '/de/sofagarnituren' },
    corner: { tr: '/kose-takimlari', en: '/en/corner-sofas', de: '/de/ecksofas' },
    chairs: { tr: '/sandalyeler', en: '/en/chairs', de: '/de/stuehle' },
    contact: { tr: '/iletisim', en: '/en/contact', de: '/de/kontakt' }
  };
  document.querySelectorAll('[data-nav]').forEach(function (a) { a.setAttribute('href', NAV[a.dataset.nav][lang]); });
  document.querySelectorAll('[data-i18n="nav_home"], a.brand').forEach(function (a) { a.setAttribute('href', NAV.home[lang]); });
  try { history.replaceState(null, '', '/portal?lang=' + lang + location.hash); } catch (e) {}
}
function mountJourney() {
  var jp = document.getElementById('jrPublic');
  if (jp) {
    var showPub = function (n) {
      pubStep = n;
      window.ZJ.render(jp, { lang: lang, phases: PH, titles: phTitles(), selected: PH[n][0], onSelect: function (k) { clearInterval(pubTimer); showPub(phaseOf(k)); } });
      var k = PHK[n], locks = phLocks(n);
      document.getElementById('jrPublicCard').innerHTML = '<span class="jr-cn">' + ('0' + (n + 1)).slice(-2) + '</span><div><h3>' + T[lang].ph[k][0] + '</h3><p>' + T[lang].ph[k][1] + '</p>' +
        (locks.length ? '<p class="hw-lock">' + t('lockFrom') + ' <strong>' + locks.join(', ') + '</strong></p>' : '') + '</div>';
    };
    clearInterval(pubTimer); showPub(pubStep);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) pubTimer = setInterval(function () { if (document.getElementById('jrPublic')) showPub((pubStep + 1) % NPH); else clearInterval(pubTimer); }, 2800);
  }
  var jo = document.getElementById('jrOrder');
  if (jo) {
    var o = data.orders[sel];
    window.ZJ.render(jo, { lang: lang, cur: o.cur, phases: PH, titles: phTitles(), selected: PH[selStep == null ? phaseOf(o.cur) : selStep][0], onSelect: function (k) { selStep = phaseOf(k); render(); } });
  }
}
function render() { applyStatic(); app.innerHTML = authed ? viewDashboard() : viewPublic(); mountJourney(); }

/* ---------------- modal / lightbox / toast ---------------- */
var toastT;
function toast(msg) { var el = document.getElementById('toast'); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 3200); }
function openModal() {
  var o = data.orders[sel], fields = openFields(o), m = document.getElementById('modal');
  m.innerHTML = '<form class="md" id="changeForm" role="dialog" aria-modal="true" aria-labelledby="mdT"><h2 id="mdT">' + t('md_title') + '</h2><p class="o-sub">' + o.id + ' · ' + o.model + '</p>' +
    '<label>' + t('md_field') + '<select name="field">' + fields.map(function (f) { return '<option value="' + f + '">' + T[lang].fields[f] + '</option>'; }).join('') + '</select></label>' +
    '<label>' + t('md_desc') + '<textarea name="text" rows="4" required placeholder="' + t('md_ph') + '"></textarea></label><p class="p-hint">' + t('md_note') + '</p>' +
    '<div class="md-btns"><button type="button" class="btn" data-act="close">' + t('md_cancel') + '</button><button class="btn fill" type="submit">' + t('md_submit') + '</button></div></form>';
  m.hidden = false; document.documentElement.classList.add('lb-open');
  setTimeout(function () { var ta = m.querySelector('textarea'); if (ta) ta.focus(); }, 30);
}
function closeOverlays() { ['modal', 'lightbox'].forEach(function (id) { var el = document.getElementById(id); el.hidden = true; el.innerHTML = ''; }); document.documentElement.classList.remove('lb-open'); }
function openPhoto(src, cap) {
  var lb = document.getElementById('lightbox');
  lb.innerHTML = '<figure><img src="' + src + '" alt="' + esc(cap) + '"><figcaption>' + esc(cap) + ' · ' + t('ex_photo') + '</figcaption></figure><button type="button" class="lb-x" data-act="close" aria-label="' + t('close') + '">×</button>';
  lb.hidden = false; document.documentElement.classList.add('lb-open');
}

/* ---------------- events ---------------- */
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-lang],[data-act],[data-order],[data-tab],[data-photo],[data-ph]');
  if (!el) { if (e.target.id === 'modal' || e.target.id === 'lightbox') closeOverlays(); return; }
  if (el.dataset.lang) { lang = el.dataset.lang; lsSet('zimasPortal.lang', lang); render(); return; }
  if (el.dataset.order) { sel = +el.dataset.order; tab = 'progress'; selStep = null; render(); document.querySelector('.d-main').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (el.dataset.tab) { tab = el.dataset.tab; selStep = null; render(); return; }
  if (el.dataset.photo) { openPhoto(el.dataset.photo, el.dataset.cap); return; }
  if (el.dataset.ph) { selStep = +el.dataset.ph; render(); return; }
  var a = el.dataset.act;
  if (a === 'demo') { authed = true; ssSet('zimasPortal.auth', '1'); sel = firstWaiting(); tab = 'progress'; render(); scrollTo(0, 0); }
  else if (a === 'logout') { authed = false; ssSet('zimasPortal.auth', null); render(); scrollTo(0, 0); }
  else if (a === 'reset') { lsDel(KEY); data = seeded(); sel = 0; tab = 'progress'; render(); }
  else if (a === 'change') openModal();
  else if (a === 'goapprove') { sel = +el.dataset.i; tab = 'progress'; selStep = null; render(); var f = document.getElementById('approveForm'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  else if (a === 'close') closeOverlays();
  else if (a === 'doc') toast(t('dl_docToast'));
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOverlays(); });
document.addEventListener('change', function (e) {
  /* definitief ontwerp: maat, extra's en stof aanpassen zolang de order nog niet in productie is */
  var od = data.orders[sel], tg = e.target;
  if (authed && od && od.cur === 0 && tg.dataset.pay) { od.pay = tg.dataset.pay; save(); var py = scrollY; render(); scrollTo(0, py); return; }
  if (authed && od && od.cur === 0 && (tg.dataset.sz || tg.dataset.ex || tg.dataset.fab)) {
    if (tg.dataset.sz) { od.size = od.size || {}; od.size[tg.dataset.sz] = +tg.value; if (!od.size[tg.dataset.sz]) delete od.size[tg.dataset.sz]; }
    if (tg.dataset.ex) { od.extras = od.extras && !Array.isArray(od.extras) ? od.extras : {}; od.extras[tg.dataset.ex] = tg.dataset.ex === 'pillows' ? Math.max(0, Math.min(window.ZP.PILLOW_MAX, parseInt(tg.value, 10) || 0)) : tg.value; }
    if (tg.dataset.fab && tg.value) od.fabric = tg.value;
    replan(od); save(); var y = scrollY; render(); scrollTo(0, y); return;
  }
  if (e.target.closest('#approveForm')) { var f = e.target.closest('#approveForm'); f.querySelector('button').disabled = !f.querySelector('input').checked; }
});
document.addEventListener('submit', function (e) {
  var f = e.target; e.preventDefault();
  var o = data.orders[sel];
  if (f.id === 'loginForm') {
    var em = (f.email.value || '').trim().toLowerCase();
    if (em === DEMO.email) { authed = true; loginErr = false; ssSet('zimasPortal.auth', '1'); render(); scrollTo(0, 0); }
    else if (/@/.test(em) && em !== DEMO.email) { location.href = '/test?lang=' + lang + '&send=1&email=' + encodeURIComponent(em); }
    else { loginErr = true; render(); }
  } else if (f.id === 'approveForm') {
    o.needsApproval = false; o.approvedOn = today(); o.cur = 1;
    o.msgs.push({ from: 'zimas', date: today(), text: T.de.ap_reply ? { de: T.de.ap_reply, tr: T.tr.ap_reply, en: T.en.ap_reply } : '' });
    save(); tab = 'progress'; render(); toast(t('ap_toast'));
  } else if (f.id === 'msgForm') {
    var txt = f.text.value.trim(); if (!txt) return;
    o.msgs.push({ from: 'me', date: today(), text: txt }); save(); render(); toast(t('m_sent'));
  } else if (f.id === 'changeForm') {
    var d = f.text.value.trim(); if (!d) return;
    var msg = { from: 'me', date: today(), kind: 'change', field: f.field.value, text: d, status: 'pending' };
    o.msgs.push(msg); save(); closeOverlays(); tab = 'msg'; render(); toast(t('md_toast'));
    /* simulatie: ZİMAS reageert na een paar seconden */
    setTimeout(function () {
      msg.status = 'answered';
      o.msgs.push({ from: 'zimas', date: today(), text: { de: T.de.md_reply, tr: T.tr.md_reply, en: T.en.md_reply } });
      save(); if (authed) render();
    }, 4000);
  }
});

render();
if (location.hash === '#nasil' && !authed) setTimeout(function () { var h = document.getElementById('nasil'); if (h) h.scrollIntoView(); }, 50);
})();
