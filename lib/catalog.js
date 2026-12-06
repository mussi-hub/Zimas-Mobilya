/* Catalogus voor het testportaal. Modellen, stofcodes en maten komen van zimasmobilya.com.
   PRIJZEN ZIJN FICTIEF (testprijzen voor het prototype) – geen echte Zimas-prijzen. */
const IMG = 'https://www.zimasmobilya.com/img/';
const S = (slug, name, fabric, d3, d2, d1, price) => ({ id: 'sofa-' + slug, slug, name, type: 'sofa', fabric, price, img: IMG + 'k-' + slug + '.webp', drawing: IMG + 'c-' + slug + '.webp', pieces: [['triple', d3], ['double', d2], ['arm', d1]] });
const Q = (slug, name, fabric, size, price) => ({ id: 'corner-' + slug, slug, name, type: 'corner', fabric, price, img: IMG + 'q-' + slug + '.webp', drawing: '', pieces: [['corner', size + ' cm']] });
const H = (slug, name, fabric, price) => ({ id: 'chair-' + slug, slug, name, type: 'chair', fabric, price, img: IMG + 'g/s-' + slug + '-2.webp', drawing: '', pieces: [] });

const CATALOG = [
  S('rolex', 'Rolex', 'SKY 20', '260 × 95 × 90', '200 × 95 × 90', '80 × 90 × 85', 1890),
  S('oslo', 'Oslo', 'ORCIA 22853', '235 × 95 × 85', '175 × 95 × 85', '85 × 85 × 85', 1590),
  S('nova', 'Nova', 'POİNT 807-802', '245 × 95 × 75', '185 × 95 × 75', '85 × 85 × 85', 1690),
  S('icon', 'Icon', 'SKY 18', '235 × 105 × 85', '175 × 105 × 85', '90 × 85 × 80', 1750),
  S('armada', 'Armada', 'AGORA V05', '245 × 95 × 85', '185 × 95 × 85', '85 × 90 × 80', 1650),
  S('alacati', 'Alaçatı', 'İPEK 04', '235 × 95 × 85', '175 × 95 × 85', '90 × 95 × 75', 1550),
  S('carmen', 'Carmen', 'İPEK 30', '225 × 100 × 85', '165 × 100 × 85', '90 × 85 × 80', 1590),
  S('mina', 'Mina', 'COMO 28', '240 × 95 × 85', '180 × 95 × 85', '85 × 85 × 70', 1490),
  S('petra', 'Petra', 'İPEK 05', '225 × 95 × 85', '165 × 95 × 85', '90 × 95 × 80', 1520),
  S('otto', 'Otto', 'İPEK 27', '235 × 95 × 85', '175 × 95 × 85', '100 × 95 × 85', 1550),
  S('vesta', 'Vesta', 'SKY 07', '235 × 95 × 85', '175 × 95 × 85', '80 × 95 × 100', 1620),
  S('zurih', 'Zürih', 'COMO 28', '235 × 95 × 95', '175 × 95 × 95', '— × 80 × 85', 1580),
  Q('armada', 'Armada', 'SKY 03', '275 × 335', 1690), Q('girne', 'Girne', 'GİRNE 10', '245 × 300', 1390),
  Q('rolex', 'Rolex', 'SKY 01', '270 × 330', 1790), Q('alacati', 'Alaçatı', 'ZMS 31', '255 × 315', 1490),
  Q('icon', 'Icon', 'SKY 14', '260 × 320', 1590), Q('dior', 'Dior', 'GİRNE 04', '240 × 300', 1450),
  Q('oslo', 'Oslo', 'ORCIA 23555', '260 × 320', 1550), Q('nova', 'Nova', 'AGORA V05', '260', 1490),
  Q('carmen', 'Carmen', 'İPEK 05', '250 × 310', 1520), Q('golf', 'Golf', 'ZMS 01', '250 × 310', 1390),
  Q('otto', 'Otto', 'SAFARİ 08', '255', 1450), Q('zurih', 'Zürih', 'ORCIA 23552', '255 × 315', 1550),
  H('nova', 'Nova', 'GİRNE 04', 95), H('yagmur', 'Yağmur', 'SKY 20', 89), H('zurih', 'Zürih', 'GİRNE 03', 92)
];
const BY_ID = Object.fromEntries(CATALOG.map((c) => [c.id, c]));
module.exports = { CATALOG, BY_ID };
