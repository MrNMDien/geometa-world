// Dung giao trinh tu content/*.json -> DATA-INDEX.html + DATA-Cxx.html (goc du an, clasp day len).
// Chay: node tools/build-data.cjs
// Moi file DATA = JSON -> gzip -> base64 web-safe (chi A-Z a-z 0-9 - _): khong bao gio co '//' (bay #1).
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..');
const CONTENT = path.join(ROOT, 'content');
const META = require('./meta.json');
const CHUNK_BYTES = 300 * 1024;

// ---------- 1. Nap noi dung ----------
const files = fs.readdirSync(CONTENT).filter(f => f.endsWith('.json'));
const all = files.map(f => JSON.parse(fs.readFileSync(path.join(CONTENT, f), 'utf8')));
const countries = all.filter(c => !c.code.startsWith('XX'));

// ---------- 1b. Chuan hoa facts -> du lieu quiz kien thuc + the tong quan the gioi (XX-WORLD) ----------
// facts do agent viet tu do ("Bắc bán cầu (sát xích đạo)", "Kirin (Cyrillic)") -> quy ve nhan gon.
const SCRIPT_RULES = [
  [/kirin|cyrillic/, 'Kirin'], [/ả rập|arab/, 'Ả Rập'], [/hy lạp|greek/, 'Hy Lạp'], [/do thái|hebrew/, 'Do Thái'],
  [/kana|hiragana|katakana|nhật/, 'Kana'], [/hangul|hàn|triều tiên/, 'Hangul'], [/hán/, 'Hán'],
  [/thái(?! lan)/, 'Thái'], [/lào/, 'Lào'], [/khmer/, 'Khmer'], [/miến|myanmar|burmese/, 'Miến Điện'],
  [/devanagari/, 'Devanagari'], [/bengal/, 'Bengal'], [/tamil/, 'Tamil'], [/sinhala/, 'Sinhala'], [/dzongkha|tây tạng|tibet/, 'Tây Tạng'],
  [/gurmukhi/, 'Gurmukhi'], [/gujarat/, 'Gujarat'], [/telugu/, 'Telugu'], [/kannada/, 'Kannada'], [/odia|oriya/, 'Odia'],
  [/malayalam/, 'Malayalam'], [/meitei/, 'Meitei'], [/armenia/, 'Armenia'], [/gruzia|georgia/, 'Gruzia'],
  [/ge.ez|amhara|ethiopi/, 'Ge’ez'], [/thaana|dhivehi/, 'Thaana'], [/tifinagh|berber/, 'Tifinagh'], [/latin/, 'Latin']
];
const scriptsOf = f => [...new Set((f.scripts || []).map(s => {
  const t = String(s).toLowerCase().replace(/^chữ\s+/, '');
  const r = SCRIPT_RULES.find(([re]) => re.test(t));
  return r ? r[1] : '';
}).filter(Boolean))];
const quizFacts = c => {
  const f = c.facts || {}, h = String(f.hemisphere || '').toLowerCase(), d = String(f.drive_side || '').toLowerCase();
  return {
    d: /trái/.test(d) ? 'L' : /phải/.test(d) ? 'R' : '',
    h: /cả hai|vắt|xích đạo đi/.test(h) ? 'B' : /^nam/.test(h) ? 'S' : /^bắc/.test(h) ? 'N' : '',   // chu dau quyet dinh: 'Bắc bán cầu (phần cực nam...)' = N
    t: (String(f.tld || '').match(/\.[a-z]{2,3}\b/) || [''])[0],
    p: (String(f.phone || '').match(/\+\d{1,4}/) || [''])[0],
    s: scriptsOf(f)
  };
};
const QF = Object.fromEntries(countries.map(c => [c.code, quizFacts(c)]));

function buildWorld() {
  const CONTS = ['Châu Âu', 'Châu Á', 'Châu Phi', 'Bắc Mỹ', 'Trung Mỹ & Caribe', 'Nam Mỹ', 'Châu Đại Dương', 'Nam Cực'];
  const byName = (a, b) => a.name_vi.localeCompare(b.name_vi, 'vi');
  const listByCont = arr => CONTS.map(ct => {
    const xs = arr.filter(c => c.continent === ct).sort(byName);
    return xs.length ? `${ct}: ${xs.map(c => c.name_vi).join(', ')}.` : '';
  }).filter(Boolean).join(' ');
  const n = countries.length, cards = [];
  const add = (topic, title, text) => cards.push({
    id: 'XX-WORLD-' + String(cards.length + 1).padStart(3, '0'), src: [], section: 'chung', topic, title, text,
    scope: 'Sinh tự động từ hồ sơ ' + n + ' nước và vùng lãnh thổ trong giáo trình.',
    uniqueness: 'phổ biến', weight: 3, level: 1, confusable: [], images: [], region: ''
  });

  const left = countries.filter(c => QF[c.code].d === 'L');
  add('chiều lái', 'Những nơi lái xe bên trái',
    `Trong ${n} nước và vùng lãnh thổ có Street View, chỉ **${left.length} nơi lái bên trái**; còn lại đều lái bên phải. ` +
    `Thấy xe chạy bên trái là loại được gần hết thế giới. ${listByCont(left)}`);

  const south = countries.filter(c => QF[c.code].h === 'S'), both = countries.filter(c => QF[c.code].h === 'B');
  add('mặt trời & khí hậu', 'Những nơi ở Nam bán cầu',
    `Ở Nam bán cầu, mặt trời buổi trưa nằm **về phía bắc** (ngược với Bắc bán cầu). ${south.length} nơi nằm hoàn toàn hoặc gần hết ở Nam bán cầu: ${listByCont(south)}`);
  if (both.length) add('mặt trời & khí hậu', 'Những nước vắt ngang xích đạo',
    `Các nước này có cả phần ở Bắc lẫn Nam bán cầu nên !!hướng mặt trời không giúp chốt được nước!!, chỉ giúp đoán nửa bắc hay nửa nam: ${both.sort(byName).map(c => c.name_vi).join(', ')}.`);

  // chu viet khong phai Latin: gom theo he chu
  const fam = {};
  countries.forEach(c => QF[c.code].s.filter(s => s !== 'Latin').forEach(s => { (fam[s] = fam[s] || []).push(c); }));
  const famKeys = Object.keys(fam).sort((a, b) => fam[b].length - fam[a].length || a.localeCompare(b, 'vi'));
  const shared = famKeys.filter(s => fam[s].length > 1), solo = famKeys.filter(s => fam[s].length === 1);
  shared.forEach(s => add('chữ viết & ngôn ngữ', 'Nước dùng chữ ' + s,
    `Thấy **chữ ${s}** trên biển báo, bảng hiệu là thu hẹp ngay còn ${fam[s].length} nơi: ${fam[s].sort(byName).map(c => c.name_vi).join(', ')}.`));
  if (solo.length) {
    const own = {};
    solo.forEach(s => { const c = fam[s][0]; (own[c.name_vi] = own[c.name_vi] || []).push(s); });
    add('chữ viết & ngôn ngữ', 'Chữ viết chỉ một nơi dùng',
      `Những hệ chữ này trong giáo trình ++chỉ gặp ở đúng một nơi++, nhận ra chữ là chốt được nước: ` +
      Object.keys(own).sort((a, b) => a.localeCompare(b, 'vi')).map(c => `${c} (chữ ${own[c].join(', ')})`).join('; ') + '.');
  }

  // ten mien khong giong ma nuoc (vd Anh .uk), va vung lanh tho dung chung ten mien
  const odd = countries.filter(c => QF[c.code].t && QF[c.code].t !== '.' + c.code.slice(0, 2).toLowerCase()).sort(byName);
  if (odd.length) add('tên miền & điện thoại', 'Tên miền không trùng mã nước',
    `Tên miền trên bảng quảng cáo, xe tải thường là đuôi hai chữ của nước. Vài nơi !!dùng đuôi khác mã nước!! hoặc dùng chung đuôi của nước chủ quản: ` +
    odd.map(c => `${c.name_vi} (${QF[c.code].t})`).join(', ') + '.');
  return { slug: 'world', code: 'XX-WORLD', name_vi: 'Tổng quan thế giới', name_en: 'World overview', continent: 'Chung',
    lat: 0, lng: 0, bbox: null, facts: {}, summary: 'Các danh sách tổng hợp: lái bên trái, bán cầu, chữ viết, tên miền.', cards };
}
if (countries.length) all.push(buildWorld());
const general = all.filter(c => c.code.startsWith('XX'));

const flagOf = code => code.startsWith('XX') ? '🌐'
  : String.fromCodePoint(...code.slice(0, 2).split('').map(ch => 0x1F1E6 + ch.charCodeAt(0) - 65));
const tierOf = code => (META.countries[code] || {}).tier || 1;
const clusterOf = code => (META.countries[code] || {}).cluster || 21;

const PLONK = 'https:' + '//www.plonkit.net/images/';
const GOO = 'https:' + '//maps.app.goo.gl/';
const compactImg = im => ({
  u: im.url.startsWith(PLONK) ? 'p:' + im.url.slice(PLONK.length) : im.url,
  m: !im.maps ? '' : im.maps.startsWith(GOO) ? im.maps.slice(GOO.length) : im.maps
});

// ---------- 2. Chuan hoa cap do (Opus) ----------
// Cap 1 Nhap mon     : kien thuc chung (Beginner's Guide, anh lan bien) + the tong quan the gioi.
// Cap 2 Nhan dien    : moi nuoc 3-8 the manh nhat (the gioi thieu + dau hieu chinh).
// Cap 3 Mo rong      : dau hieu phu, hoc NGANG theo chu de trong tung chau luc (so sanh cot tieu, bien bao...).
// Cap 4 Phan biet    : chi tiet tinh de tach nuoc trong cung cum de nham.
// Cap 5 Chuyen sau   : doan vung, diem noi bat, phu song dac biet.
const L2_MAX = 8, L2_MIN = 3;
const score = k => k.weight * 10 + (k.uniqueness === 'độc nhất' ? 6 : k.uniqueness === 'hiếm' ? 3 : 0) - k.level;

const cardsByCode = {};
for (const c of all) {
  const cards = c.cards.map(k => Object.assign({}, k, { code: c.code, draft: k.level }));
  if (c.code.startsWith('XX')) {
    cards.forEach(k => { k.level = Math.min(3, Math.max(1, k.draft)); });
  } else {
    cards.forEach(k => {
      if (k.section === 'vùng') k.level = k.draft === 4 ? 4 : 5;
      else if (k.section === 'điểm nổi bật' || k.section === 'phủ sóng đặc biệt') k.level = 5;
      else k.level = Math.min(4, Math.max(2, k.draft));      // the nhan dien: 1->2 (cap 1 la kien thuc chung)
    });
    // cap 2: toi da L2_MAX the manh nhat; thieu thi keo the cap 3 manh nhat len cho du L2_MIN
    const ident = cards.filter(k => k.section === 'nhận diện');
    const l2 = ident.filter(k => k.level === 2).sort((a, b) => score(b) - score(a));
    l2.slice(L2_MAX).forEach(k => { k.level = 3; });
    if (l2.length < L2_MIN) {
      ident.filter(k => k.level === 3).sort((a, b) => score(b) - score(a))
        .slice(0, L2_MIN - l2.length).forEach(k => { k.level = 2; });
    }
    // the vung cap 4 (vung lon de thay) van hoc o cap 5 cung nuoc do, chi danh dau de uu tien truoc
  }
  cardsByCode[c.code] = cards;
}

// ---------- 3. Dung bai ----------
const TOPIC_ORDER = ['cách chơi', 'chiều lái', 'mặt trời & khí hậu', 'chữ viết & ngôn ngữ', 'tên miền & điện thoại',
  'vạch kẻ đường', 'biển báo', 'biển số xe', 'cột tiêu', 'cột điện', 'hộ lan & rào chắn', 'camera & xe Google',
  'đường sá & vỉa hè', 'kiến trúc & nhà cửa', 'cảnh quan & thực vật', 'địa hình & màu đất', 'thương hiệu & cửa hàng', 'địa danh', 'khác'];
const CONT_ORDER = ['Châu Âu', 'Bắc Mỹ', 'Trung Mỹ & Caribe', 'Nam Mỹ', 'Châu Á', 'Châu Đại Dương', 'Châu Phi', 'Nam Cực'];
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
  .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
const byTier = (a, b) => tierOf(b.code) - tierOf(a.code) || a.name_vi.localeCompare(b.name_vi, 'vi');
const chunk = (arr, n) => { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; };
// chia deu: 25 the -> 13 + 12, khong de bai cuoi 1-2 the
const chunkEven = (arr, max) => { const k = Math.ceil(arr.length / max); if (!k) return []; const n = Math.ceil(arr.length / k); return chunk(arr, n); };
const part = (i, n) => n > 1 ? ` (${i + 1}/${n})` : '';
const nameOf = code => (countries.find(c => c.code === code) || {}).name_vi || code;

const levels = [];

// Cap 1
{
  const units = [];
  const G_ORDER = ['XX-BEGINNERS', 'XX-WORLD', 'XX-SPILLS'];
  for (const g of general.sort((a, b) => G_ORDER.indexOf(a.code) - G_ORDER.indexOf(b.code))) {
    const cards = cardsByCode[g.code].slice().sort((a, b) =>
      TOPIC_ORDER.indexOf(a.topic) - TOPIC_ORDER.indexOf(b.topic) || a.id.localeCompare(b.id));
    const topics = [...new Set(cards.map(k => k.topic))];
    const lessons = [];
    if (g.code === 'XX-WORLD') {   // it the, nhieu chu de -> gom chung, khong chia bai 1-2 the
      chunkEven(cards, 12).forEach((grp, i, arr) => lessons.push({
        id: `L1-xx-world-${i + 1}`, title: 'Danh sách tổng hợp' + part(i, arr.length),
        desc: 'Lái trái, bán cầu, chữ viết, tên miền — tra nhanh cả thế giới.', countries: [], cards: grp.map(k => k.id)
      }));
      units.push({ id: 'U1-xx-world', title: g.name_vi, lessons });
      continue;
    }
    topics.forEach(t => {
      const ks = cards.filter(k => k.topic === t);
      chunkEven(ks, 12).forEach((grp, i, arr) => lessons.push({
        id: `L1-${slug(g.code)}-${slug(t)}-${i + 1}`,
        title: t.charAt(0).toUpperCase() + t.slice(1) + part(i, arr.length),
        desc: 'Kiến thức nền dùng được cho mọi nước.',
        countries: [], cards: grp.map(k => k.id)
      }));
    });
    units.push({ id: 'U1-' + slug(g.code), title: g.name_vi, lessons });
  }
  levels.push({ level: 1, title: 'Nhập môn', desc: 'Cách chơi, chiều lái, chữ viết, vạch kẻ, mặt trời — những thứ nhìn được ở mọi vòng.', units });
}

// Cap 2: theo cum de nham, nuoc hay gap hoc truoc
{
  const clusters = {};
  countries.forEach(c => { (clusters[clusterOf(c.code)] = clusters[clusterOf(c.code)] || []).push(c); });
  const units = Object.keys(clusters)
    .map(id => ({ id, list: clusters[id].sort(byTier) }))
    .sort((a, b) => avgTier(b.list) - avgTier(a.list))
    .map(({ id, list }) => {
      const lessons = [];
      let buf = [];
      const flush = () => {
        if (!buf.length) return;
        lessons.push({
          id: 'L2-' + buf.map(c => c.code).join('-'),
          title: buf.map(c => c.name_vi).join(' · '),
          desc: 'Nhận ra ' + buf.map(c => c.name_vi).join(', ') + ' qua các dấu hiệu chính.',
          countries: buf.map(c => c.code),
          cards: buf.flatMap(c => ['@' + c.code, ...cardsByCode[c.code].filter(k => k.level === 2).map(k => k.id)])
        });
        buf = [];
      };
      list.forEach(c => { buf.push(c); if (buf.length >= (tierOf(c.code) >= 4 ? 2 : 3)) flush(); });
      flush();
      return { id: 'U2-' + id, title: META.clusters[id], lessons };
    });
  levels.push({ level: 2, title: 'Nhận diện nước', desc: 'Mỗi nước: nằm ở đâu và 3–8 dấu hiệu mạnh nhất. Nước hay gặp học trước.', units });
}
function avgTier(list) { return list.reduce((a, c) => a + tierOf(c.code), 0) / list.length; }

// Cap 3: hoc ngang theo chu de trong tung chau luc
{
  const units = [];
  CONT_ORDER.forEach(cont => {
    const inCont = countries.filter(c => c.continent === cont).sort((a, b) => clusterOf(a.code) - clusterOf(b.code) || byTier(a, b));
    if (!inCont.length) return;
    const lessons = [];
    TOPIC_ORDER.forEach(t => {
      const ks = inCont.flatMap(c => cardsByCode[c.code].filter(k => k.level === 3 && k.topic === t));
      if (ks.length < 2) return;
      chunkEven(ks, 12).forEach((grp, i, arr) => lessons.push({
        id: `L3-${slug(cont)}-${slug(t)}-${i + 1}`,
        title: t.charAt(0).toUpperCase() + t.slice(1) + ' · ' + cont + part(i, arr.length),
        desc: `So sánh ${t} giữa các nước ${cont}.`,
        countries: [...new Set(grp.map(k => k.code))], cards: grp.map(k => k.id)
      }));
    });
    // the cap 3 le loi (chu de chi 1 the trong chau luc) gom vao bai "tong hop"
    const used = new Set(lessons.flatMap(l => l.cards));
    const rest = inCont.flatMap(c => cardsByCode[c.code].filter(k => k.level === 3 && !used.has(k.id)));
    chunkEven(rest, 12).forEach((grp, i, arr) => lessons.push({
      id: `L3-${slug(cont)}-tong-hop-${i + 1}`, title: 'Tổng hợp · ' + cont + part(i, arr.length),
      desc: 'Các dấu hiệu phụ còn lại.', countries: [...new Set(grp.map(k => k.code))], cards: grp.map(k => k.id)
    }));
    if (lessons.length) units.push({ id: 'U3-' + slug(cont), title: cont, lessons });
  });
  levels.push({ level: 3, title: 'Mở rộng theo chủ đề', desc: 'Cột tiêu, cột điện, biển báo, biển số… đặt cạnh nhau để so sánh trong từng châu lục.', units });
}

// Cap 4: phan biet trong cum
{
  const units = [];
  Object.keys(META.clusters).map(Number).forEach(id => {
    const list = countries.filter(c => clusterOf(c.code) === id).sort(byTier);
    const ks = list.flatMap(c => cardsByCode[c.code].filter(k => k.level === 4 && k.section === 'nhận diện'));
    if (!ks.length) return;
    const lessons = chunkEven(ks, 12).map((grp, i, arr) => ({
      id: `L4-C${id}-${i + 1}`, title: 'Phân biệt ' + META.clusters[id] + part(i, arr.length),
      desc: 'Chi tiết tinh để tách các nước dễ nhầm với nhau.',
      countries: [...new Set(grp.map(k => k.code))], cards: grp.map(k => k.id)
    }));
    units.push({ id: 'U4-C' + id, title: META.clusters[id], lessons, avg: avgTier(list) });
  });
  units.sort((a, b) => b.avg - a.avg).forEach(u => delete u.avg);
  levels.push({ level: 4, title: 'Phân biệt cụm dễ nhầm', desc: 'Balkan, Baltic, Mỹ Latinh, Nam Phi châu… tách từng nước bằng chi tiết nhỏ.', units });
}

// Cap 5: doan vung + diem noi bat, theo tung nuoc
{
  const units = [];
  countries.slice().sort(byTier).forEach(c => {
    const ks = cardsByCode[c.code].filter(k => k.level >= 4 && k.section !== 'nhận diện');
    if (!ks.length) return;
    const regional = ks.filter(k => k.section === 'vùng').sort((a, b) => a.level - b.level || a.id.localeCompare(b.id));
    const other = ks.filter(k => k.section !== 'vùng');
    const lessons = [];
    chunkEven(regional, 12).forEach((grp, i, arr) => lessons.push({
      id: `L5-${c.code}-vung-${i + 1}`, title: c.name_vi + ' · đoán vùng' + part(i, arr.length),
      desc: 'Đoán vùng bên trong ' + c.name_vi + '.', countries: [c.code], cards: grp.map(k => k.id)
    }));
    chunkEven(other, 12).forEach((grp, i, arr) => lessons.push({
      id: `L5-${c.code}-noi-bat-${i + 1}`, title: c.name_vi + ' · điểm nổi bật' + part(i, arr.length),
      desc: 'Địa điểm nổi tiếng và ảnh chụp đặc biệt.', countries: [c.code], cards: grp.map(k => k.id)
    }));
    units.push({ id: 'U5-' + c.code, title: c.name_vi, lessons });
  });
  levels.push({ level: 5, title: 'Chuyên sâu: đoán vùng', desc: 'Đoán bang, tỉnh, vùng bên trong từng nước và các điểm nổi bật.', units });
}

// ---------- 4. Kiem tra: moi the nam trong dung 1 bai ----------
const placed = {};
levels.forEach(lv => lv.units.forEach(u => u.lessons.forEach(l => l.cards.forEach(id => {
  if (id[0] === '@') return;
  if (placed[id]) console.log('CANH BAO the o 2 bai:', id, placed[id], l.id);
  placed[id] = l.id;
}))));
const lost = Object.values(cardsByCode).flat().filter(k => !placed[k.id]);
if (lost.length) console.log('CANH BAO ' + lost.length + ' the chua vao bai nao:', lost.slice(0, 10).map(k => k.id + '(L' + k.level + ',' + k.section + ')').join(' '));

// ---------- 5. Dong goi ----------
const version = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
const profiles = {};
for (const c of all) {
  profiles[c.code] = {
    code: c.code, slug: c.slug, name_vi: c.name_vi, name_en: c.name_en, continent: c.continent, subregion: c.subregion || '',
    capital: c.capital || '', lat: c.lat, lng: c.lng, bbox: c.bbox, location_vi: c.location_vi || '', facts: c.facts || {},
    summary: c.summary || '', summary_images: (c.summary_images || []).map(u => compactImg({ url: u }).u),
    toolkit: c.toolkit || [], confusions: c.confusions || [], tier: tierOf(c.code), cluster: clusterOf(c.code),
    flag: flagOf(c.code), cardCount: c.cards.length, source: c.code === 'XX-WORLD' ? '' : 'plonkit.net/' + c.slug,
    qf: QF[c.code] || null
  };
}
const compactCard = k => ({
  id: k.id, code: k.code, section: k.section, topic: k.topic, title: k.title, text: k.text, scope: k.scope || '',
  uniqueness: k.uniqueness, weight: k.weight, level: k.level, region: k.region || '',
  rlat: k.region ? k.region_lat : undefined, rlng: k.region ? k.region_lng : undefined,
  confusable: k.confusable || [], images: (k.images || []).map(compactImg)
});

// chia chunk theo thu tu nuoc, moi chunk <= CHUNK_BYTES JSON
const chunks = [];
let cur = {}, curSize = 0;
Object.keys(cardsByCode).sort().forEach(code => {
  const arr = cardsByCode[code].map(compactCard);
  const size = Buffer.byteLength(JSON.stringify(arr));
  if (curSize + size > CHUNK_BYTES && curSize) { chunks.push(cur); cur = {}; curSize = 0; }
  cur[code] = arr; curSize += size;
});
if (curSize) chunks.push(cur);

const pack = obj => zlib.gzipSync(Buffer.from(JSON.stringify(obj)), { level: 9 }).toString('base64url');
fs.readdirSync(ROOT).filter(f => /^DATA-.*\.html$/.test(f)).forEach(f => fs.unlinkSync(path.join(ROOT, f)));
const chunkOf = {};
chunks.forEach((ch, i) => {
  const name = 'DATA-C' + String(i + 1).padStart(2, '0');
  Object.keys(ch).forEach(code => { chunkOf[code] = name; });
  fs.writeFileSync(path.join(ROOT, name + '.html'), pack(ch));
});
fs.writeFileSync(path.join(ROOT, 'DATA-INDEX.html'), pack({ version, levels, countries: profiles, chunkOf }));

// Ban web (Vercel): JSON thuong trong web/data — trinh duyet tai thang, Vercel tu nen gzip/brotli.
const WEBDATA = path.join(ROOT, 'web', 'data');
fs.mkdirSync(WEBDATA, { recursive: true });
fs.readdirSync(WEBDATA).filter(f => f.endsWith('.json')).forEach(f => fs.unlinkSync(path.join(WEBDATA, f)));
chunks.forEach((ch, i) => fs.writeFileSync(path.join(WEBDATA, 'DATA-C' + String(i + 1).padStart(2, '0') + '.json'), JSON.stringify(ch)));
fs.writeFileSync(path.join(WEBDATA, 'index.json'), JSON.stringify({ version, levels, countries: profiles, chunkOf }));

// ---------- 6. Bao cao ----------
const totalCards = Object.values(cardsByCode).flat().length;
const lvCount = [1, 2, 3, 4, 5].map(l => Object.values(cardsByCode).flat().filter(k => k.level === l).length);
console.log(`Ban ${version}: ${all.length} file (${countries.length} nuoc), ${totalCards} the, ${chunks.length} chunk`);
levels.forEach(lv => console.log(`  Cap ${lv.level} ${lv.title}: ${lv.units.length} chuong, ${lv.units.reduce((a, u) => a + u.lessons.length, 0)} bai, ${lvCount[lv.level - 1]} the`));
const sizes = fs.readdirSync(ROOT).filter(f => /^DATA-.*\.html$/.test(f)).map(f => fs.statSync(path.join(ROOT, f)).size);
console.log(`  Dung luong DATA: ${Math.round(sizes.reduce((a, b) => a + b, 0) / 1024)} KB (lon nhat ${Math.round(Math.max(...sizes) / 1024)} KB)`);
