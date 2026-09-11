// Kiem tra content/<slug>.json do agent viet.
// Chay: node tools/validate-content.cjs vietnam australia   (khong tham so = kiem tat ca)
// Loi (ERR) phai sua het. Canh bao (WARN) nen xem lai.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const RAW = path.join(ROOT, 'raw'), CONTENT = path.join(ROOT, 'content');

const CONTINENTS = ['Châu Á', 'Châu Âu', 'Châu Phi', 'Bắc Mỹ', 'Trung Mỹ & Caribe', 'Nam Mỹ', 'Châu Đại Dương', 'Nam Cực', 'Chung'];
const SECTIONS = ['nhận diện', 'vùng', 'điểm nổi bật', 'phủ sóng đặc biệt', 'kiến thức chung'];
const TOPICS = ['chiều lái', 'chữ viết & ngôn ngữ', 'tên miền & điện thoại', 'biển số xe', 'vạch kẻ đường',
  'cột tiêu', 'cột điện', 'biển báo', 'hộ lan & rào chắn', 'camera & xe Google', 'cảnh quan & thực vật',
  'địa hình & màu đất', 'kiến trúc & nhà cửa', 'đường sá & vỉa hè', 'thương hiệu & cửa hàng',
  'mặt trời & khí hậu', 'địa danh', 'cách chơi', 'khác'];
const UNIQ = ['độc nhất', 'hiếm', 'phổ biến'];
const DRIVE = ['phải', 'trái', 'cả hai'];
const KNOWN_CODES = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'guides.json'), 'utf8')).map(g => g.code));
const EN_WORDS =/\b(the|and|of|is|are|with|which|this|that|can|be|found|usually|often|you|in)\b/gi;

function checkOne(slug) {
  const err = [], warn = [];
  const rawF = path.join(RAW, slug + '.json'), outF = path.join(CONTENT, slug + '.json');
  if (!fs.existsSync(rawF)) return { slug, err: ['khong co raw/' + slug + '.json'], warn };
  if (!fs.existsSync(outF)) return { slug, err: ['chua co content/' + slug + '.json'], warn };
  const raw = JSON.parse(fs.readFileSync(rawF, 'utf8'));
  let c;
  try { c = JSON.parse(fs.readFileSync(outF, 'utf8')); } catch (e) { return { slug, err: ['JSON hong: ' + e.message], warn }; }
  const general = raw.code.startsWith('XX-');

  // --- thong tin nuoc
  if (c.slug !== slug) err.push('slug phai la "' + slug + '"');
  if (c.code !== raw.code) err.push('code phai la "' + raw.code + '"');
  ['name_vi', 'name_en', 'summary'].forEach(k => { if (!c[k] || typeof c[k] !== 'string') err.push('thieu ' + k); });
  if (!CONTINENTS.includes(c.continent)) err.push('continent sai: ' + c.continent + ' (chon: ' + CONTINENTS.join(', ') + ')');
  if (!general) {
    ['subregion', 'capital', 'location_vi'].forEach(k => { if (!c[k]) err.push('thieu ' + k); });
    if (typeof c.lat !== 'number' || typeof c.lng !== 'number' || Math.abs(c.lat) > 90 || Math.abs(c.lng) > 180) err.push('lat/lng sai');
    const b = c.bbox;
    if (!Array.isArray(b) || b.length !== 4 || b.some(x => typeof x !== 'number')) err.push('bbox phai la [nam, tay, bac, dong] (so)');
    else {
      if (b[0] >= b[2]) err.push('bbox: nam phai < bac');
      const inLat = c.lat >= b[0] && c.lat <= b[2];
      const inLng = b[1] <= b[3] ? (c.lng >= b[1] && c.lng <= b[3]) : (c.lng >= b[1] || c.lng <= b[3]); // qua kinh tuyen 180
      if (!inLat || !inLng) err.push('lat/lng khong nam trong bbox');
    }
    const f = c.facts || {};
    if (!DRIVE.includes(f.drive_side)) err.push('facts.drive_side sai: ' + f.drive_side);
    ['languages', 'scripts'].forEach(k => { if (!Array.isArray(f[k]) || !f[k].length) err.push('facts.' + k + ' phai la mang khong rong'); });
    ['tld', 'phone', 'hemisphere'].forEach(k => { if (!f[k]) err.push('thieu facts.' + k); });
    if (!Array.isArray(c.toolkit) || c.toolkit.length < 3) warn.push('toolkit nen co >= 3 buoc');
    else c.toolkit.forEach(t => { if (!TOPICS.includes(t)) err.push('toolkit co topic la: ' + t); });
    (c.confusions || []).forEach((x, i) => {
      if (!/^[A-Z]{2}(-[A-Z]{2})?$/.test(x.with || '')) err.push('confusions[' + i + '].with phai la ma nuoc: ' + x.with);
      if (!x.how_to_tell) err.push('confusions[' + i + '] thieu how_to_tell');
    });
  }

  // --- the
  const cards = c.cards || [];
  if (!cards.length) err.push('khong co the nao');
  const ids = new Set();
  const idRe = new RegExp('^' + raw.code.replace(/[-]/g, '\\-') + '-\\d{3}$');
  const rawItems = raw.sections.flatMap(s => s.items);
  const rawIds = new Set(rawItems.map(i => i.id));
  const rawImgs = new Set(rawItems.flatMap(i => i.images.map(x => x.url)));
  const usedSrc = new Set(), usedImg = new Set();
  let vnChars = 0;
  cards.forEach((k, i) => {
    const at = (k.id || '#' + i) + ': ';
    if (!idRe.test(k.id || '')) err.push(at + 'id phai dang ' + raw.code + '-001');
    if (ids.has(k.id)) err.push(at + 'id trung'); ids.add(k.id);
    if (!SECTIONS.includes(k.section)) err.push(at + 'section sai: ' + k.section);
    if (!TOPICS.includes(k.topic)) err.push(at + 'topic sai: ' + k.topic);
    if (!UNIQ.includes(k.uniqueness)) err.push(at + 'uniqueness sai: ' + k.uniqueness);
    if (!(k.level >= 1 && k.level <= 5 && Number.isInteger(k.level))) err.push(at + 'level phai 1-5');
    if (!(k.weight >= 1 && k.weight <= 5 && Number.isInteger(k.weight))) err.push(at + 'weight phai 1-5');
    if (!k.title || k.title.split(/\s+/).length > 10) err.push(at + 'title thieu hoac qua 10 tu');
    const t = k.text || '';
    if (!t) err.push(at + 'thieu text');
    if (t.length > 700) warn.push(at + 'text dai ' + t.length + ' ky tu (nen < 450)');
    vnChars += t.length;
    ['**', '++', '!!'].forEach(mk => { if ((t.split(mk).length - 1) % 2) err.push(at + 'dau to mau "' + mk + '" khong dong'); });
    const marks = (t.match(/\*\*[^*]+\*\*|\+\+[^+]+\+\+|!![^!]+!!/g) || []).length;
    if (marks > 3) warn.push(at + marks + ' cho to mau (toi da 3)');
    const en = (t.match(EN_WORDS) || []).length;
    if (en >= 3) err.push(at + 'con ' + en + ' tu tieng Anh thong dung - viet lai tieng Viet');
    if (!/[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/i.test(t)) err.push(at + 'text khong giong tieng Viet');
    if (/\b(NSW|QLD|TP\.?\s?HCM|HCMC)\b/.test(t)) err.push(at + 'dung chu viet tat dia danh');
    if (k.region) {
      if (/toàn quốc|cả nước|nhiều vùng|khắp nơi/i.test(k.region)) err.push(at + 'region khong duoc la "' + k.region + '" - de region rong neu ap dung toan quoc');
      if (typeof k.region_lat !== 'number' || typeof k.region_lng !== 'number') err.push(at + 'co region thi phai co region_lat/region_lng');
    }
    const src = Array.isArray(k.src) ? k.src : [k.src];
    src.forEach(s => { if (!rawIds.has(s)) err.push(at + 'src khong co trong raw: ' + s); usedSrc.add(s); });
    (k.images || []).forEach(im => {
      if (!im || !rawImgs.has(im.url)) err.push(at + 'anh khong co trong raw (khong duoc tu che link): ' + (im && im.url));
      else usedImg.add(im.url);
    });
    (k.confusable || []).forEach(x => {
      if (!/^[A-Z]{2}(-[A-Z]{2})?$/.test(x)) err.push(at + 'confusable phai la ma nuoc: ' + x);
      else if (!KNOWN_CODES.has(x)) warn.push(at + 'confusable "' + x + '" khong co trong guides.json (nuoc khong co Street View?)');
    });
  });

  (c.summary_images || []).forEach(u => { if (rawImgs.has(u)) usedImg.add(u); else err.push('summary_images co link la: ' + u); });
  (c.skipped || []).forEach(s => {
    if (!rawIds.has(s.src)) err.push('skipped.src khong co trong raw: ' + s.src);
    if (!s.reason) err.push('skipped ' + s.src + ' thieu reason');
    usedSrc.add(s.src);
    rawItems.filter(r => r.id === s.src).forEach(r => r.images.forEach(im => usedImg.add(im.url)));
  });
  const lostSrc = [...rawIds].filter(x => !usedSrc.has(x));
  const lostImg = [...rawImgs].filter(x => !usedImg.has(x));
  if (lostSrc.length) err.push('BO SOT ' + lostSrc.length + ' meo goc (dua vao the hoac skipped): ' + lostSrc.join(', '));
  if (lostImg.length) err.push('BO SOT ' + lostImg.length + ' anh goc: ' + lostImg.slice(0, 5).join(', ') + (lostImg.length > 5 ? '…' : ''));

  // tieng long GeoGuessr khong duoc lot vao bat ky truong chu nao
  const SLANG = /\b(shitcam|coverage|metas?|bollards?|poles?|trekker|tripod|spillover|blur|plonk|regionguess\w*)\b|\bgen\s?\d/gi;
  const texts = [['summary', c.summary], ['location_vi', c.location_vi], ...Object.entries(c.facts || {}).map(([k, v]) => ['facts.' + k, [].concat(v).join(' ')]),
    ...(c.confusions || []).map((x, i) => ['confusions[' + i + ']', x.how_to_tell]),
    ...cards.flatMap(k => [[k.id + '.title', k.title], [k.id + '.text', k.text], [k.id + '.scope', k.scope]])];
  texts.forEach(([where, s]) => {
    const hits = String(s || '').replace(/\([^)]*\)/g, '').match(SLANG);   // cho phep ghi kem trong ngoac: "thế hệ 3 (Gen 3)"
    if (hits) err.push(where + ': con tieng long "' + [...new Set(hits)].join(', ') + '" - dung tu trong glossary');
  });

  const rawChars = rawItems.reduce((a, i) => a + i.text.join(' ').length, 0);
  const ratio = rawChars ? vnChars / rawChars : 0;
  if (ratio > 1.0) err.push('chu viet ' + Math.round(ratio * 100) + '% ban goc - dang dich tung cau, phai rut gon (muc tieu 40-70%)');
  else if (ratio > 0.8) warn.push('chu viet ' + Math.round(ratio * 100) + '% ban goc - nen rut gon them');
  return { slug, err, warn, cards: cards.length, raw: rawItems.length, ratio: Math.round(ratio * 100) };
}

let slugs = process.argv.slice(2);
if (!slugs.length) slugs = fs.readdirSync(CONTENT).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, ''));
let bad = 0;
for (const s of slugs) {
  const r = checkOne(s);
  const head = r.err.length ? 'ERR ' : 'OK  ';
  console.log(head + s + (r.cards != null ? ` — ${r.cards} the / ${r.raw} meo goc, chu ${r.ratio}%` : ''));
  r.err.slice(0, 40).forEach(e => console.log('   ERR  ' + e));
  if (r.err.length > 40) console.log('   ... con ' + (r.err.length - 40) + ' loi');
  r.warn.slice(0, 15).forEach(w => console.log('   WARN ' + w));
  if (r.err.length) bad++;
}
console.log(bad ? `\n${bad}/${slugs.length} file con loi` : `\nTat ca ${slugs.length} file OK`);
process.exit(bad ? 1 : 0);
