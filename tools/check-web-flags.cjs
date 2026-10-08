// Kiem tra che do Doan co cua ban web:  node tools/check-web-flags.cjs
// Chay that web/api.js (makeFlagQuestion) tren chinh web/flags.json.
const fs = require('fs'), vm = require('vm'), path = require('path');
const WEB = path.join(__dirname, '..', 'web');
const data = JSON.parse(fs.readFileSync(path.join(WEB, 'flags.json'), 'utf8'));
let bad = 0;
const fail = msg => { console.log('LOI:', msg); bad++; };

// 1) Du lieu: ma 2 chu in hoa, khong trung, du ten + chau luc + meo
const seen = new Set();
data.flags.forEach(f => {
  if (!/^[A-Z]{2}$/.test(f.c)) fail('ma sai: ' + f.c);
  if (seen.has(f.c)) fail('ma trung: ' + f.c);
  seen.add(f.c);
  if (!f.n || !f.e || !f.r || !String(f.t || '').trim()) fail('thieu ten Viet/ten Anh/chau luc/meo: ' + f.c);
});
if (new Set(data.flags.map(f => f.n)).size !== data.flags.length) fail('2 nuoc trung ten (4 dap an se trung chu)');

// 2) Chay that ham ra cau
const window = { GEOMETA_CONFIG: {} };
const fetch = u => String(u) === 'flags.json'
  ? Promise.resolve({ ok: true, json: () => Promise.resolve(data) })
  : Promise.reject(new Error('khong duoc goi mang khac: ' + u));
vm.runInNewContext(fs.readFileSync(path.join(WEB, 'api.js'), 'utf8'), { window, fetch, console });

(async () => {
  for (let i = 0; i < 400; i++) {
    const q = await window.call('makeFlagQuestion', []);
    const codes = q.opts.map(o => o.code);
    if (codes.length !== 4) { fail('khong du 4 lua chon: ' + codes); break; }
    if (new Set(codes).size !== 4) { fail('lua chon trung: ' + codes); break; }
    if (!codes.includes(q.ans)) { fail('thieu dap an dung: ' + q.ans); break; }
    if (q.opts.some(o => !o.name)) { fail('lua chon thieu ten'); break; }
    if (!q.tip || !q.name) { fail('thieu meo/ten: ' + q.ans); break; }
    if (!q.img.endsWith('/' + q.ans.toLowerCase() + '.png')) { fail('link anh sai: ' + q.img); break; }
  }

  // nuoc vua hoi khong hoi lai
  const all = data.flags.map(f => f.c), allow = all.slice(0, 6), recent = all.slice(6);
  for (let i = 0; i < 60; i++) {
    if (!allow.includes((await window.call('makeFlagQuestion', recent)).ans)) { fail('hoi lai nuoc vua hoi'); break; }
  }

  // co de nham phai duoc uu tien: hoi Chad thi Romania LUON la dap an nhieu (cap ghi RO-TD, doc ca 2 chieu)
  const nhom = ['TD', 'BR', 'KE', 'NP'], ngoai = all.filter(c => !nhom.includes(c));
  let hoiTD = 0, coRO = 0;
  for (let i = 0; i < 160; i++) {
    const q = await window.call('makeFlagQuestion', ngoai);
    if (q.ans === 'TD') { hoiTD++; if (q.opts.some(o => o.code === 'RO')) coRO++; }
  }
  if (!hoiTD) fail('khong hoi Chad lan nao trong nhom 4 nuoc');
  else if (coRO !== hoiTD) fail('Chad khong keo Romania lam dap an nhieu (' + coRO + '/' + hoiTD + ')');

  // TEN HIEN TREN WEB: "Spain (Tây Ban Nha)"; 2 ten nhu nhau thi chi hien 1
  const L = window.countryLabel;
  [['Spain', 'Tây Ban Nha', 'Spain (Tây Ban Nha)'], ['Canada', 'Canada', 'Canada'],
   ['Solomon Islands', 'Quần đảo Solomon', 'Solomon Islands'], ['São Tomé and Príncipe', 'São Tomé và Príncipe', 'São Tomé and Príncipe'],
   ['Dominican Republic', 'Cộng hòa Dominica', 'Dominican Republic (Cộng hòa Dominica)'], ['', 'Gruzia', 'Gruzia'], ['Peru', 'Peru', 'Peru']
  ].forEach(([e, v, mong]) => { const ra = L(e, v); if (ra !== mong) fail('ten hien sai: "' + ra + '" (can "' + mong + '")'); });
  // Doan co: ten dap an + 4 nut deu theo mau chung
  const byC = {}; data.flags.forEach(f => { byC[f.c] = f; });
  for (let i = 0; i < 100; i++) {
    const q = await window.call('makeFlagQuestion', []);
    if (q.name !== L(byC[q.ans].e, byC[q.ans].n) || q.opts.some(o => o.name !== L(byC[o.code].e, byC[o.code].n))) { fail('Doan co hien ten sai mau: ' + q.name); break; }
  }

  // 3) NHAP TAY (ten tren nut + ten goi khac a): gom ten nhan duoc cua du 199 nuoc (boc cau ngau nhien toi khi gap het)
  const acc = {};
  for (let i = 0; i < 6000 && Object.keys(acc).length < all.length; i++) {
    const q = await window.call('makeFlagQuestion', []);
    acc[q.ans] = q.accept;
  }
  if (Object.keys(acc).length < all.length) fail('khong gom du ten nhan duoc cua moi nuoc');
  const norm = window.flagNorm;
  const nhan = (c, txt) => (acc[c] || []).includes(norm(txt));
  // ten tren nut luon nhan: co dau, khong dau, hoa thuong, thua khoang trang
  const boDau = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u0111\u0110]/g, 'd');
  data.flags.forEach(f => {
    [f.n, boDau(f.n), f.n.toUpperCase(), '  ' + f.n.split(' ').join('   ') + ' ', f.e, f.e.toLowerCase()].forEach(t => {
      if (!nhan(f.c, t)) fail('khong nhan ten cua chinh no: ' + f.c + ' "' + t + '"');
    });
  });
  // cach goi quen mieng phai nhan
  const PHAI = { ES: ['spain', 'tay ban nha'], DE: ['germany', 'duc'], US: ['my', 'USA', 'hoa ky', 'United States'], GB: ['anh', 'UK', 'England', 'United Kingdom'], VN: ['viet nam', 'vietnam', 'Việt  Nam'],
    CI: ['bo bien nga', 'Ivory Coast'], MM: ['mien dien', 'Burma', 'myanmar'], VC: ['St. Vincent & Grenadines', 'saint vincent'],
    SB: ['solomon', 'quan dao solomon'], KR: ['nam han', 'south korea', 'hanquoc'], CH: ['thuy si', 'Thuỵ Sĩ', 'thụy sỹ'], DO: ['cong hoa dominica', 'Dominican Republic'],
    DM: ['dominica'], CD: ['DR Congo', 'chdc congo'], CG: ['congo'], AE: ['uae', 'các tiểu vương quốc ả rập thống nhất', 'United Arab Emirates'], CZ: ['sec', 'czech republic', 'czechia'],
    TR: ['tho nhi ky', 'turkey'], BA: ['bosnia', 'Bosnia & Herzegovina', 'bosnia and herzegovina'],
    GM: ['The Gambia'], KN: ['st kitts', 'St. Kitts and Nevis'], NZ: ['newzealand', 'new zealand'],
    MK: ['North Macedonia', 'macedonia'] };
  Object.keys(PHAI).forEach(c => PHAI[c].forEach(t => { if (acc[c] && !nhan(c, t)) fail('khong nhan "' + t + '" cho ' + c); }));
  // tuyet doi KHONG duoc nhan nham sang nuoc khac
  const CAM = [['IR', 'iraq'], ['IQ', 'iran'], ['NE', 'nigeria'], ['NG', 'niger'], ['DM', 'cong hoa dominica'], ['DO', 'dominica'],
    ['ML', 'malawi'], ['MW', 'mali'], ['GN', 'guinea bissau'], ['GW', 'guinea'], ['GQ', 'guinea'], ['AT', 'australia'], ['AU', 'austria'],
    ['SK', 'slovenia'], ['SI', 'slovakia'], ['CD', 'congo'], ['SD', 'nam sudan'], ['SS', 'sudan'], ['KP', 'han quoc'], ['KR', 'trieu tien'],
    ['IN', 'indonesia'], ['ID', 'an do'], ['CO', 'costa rica'], ['PE', 'paraguay'], ['TD', 'romania'], ['RO', 'chad']];
  CAM.forEach(([c, t]) => { if (t && nhan(c, t)) fail('NHAN NHAM "' + t + '" cho ' + c); });
  // khong ten nao nhan cho 2 nuoc; o trong khong khop gi
  const chu = {};
  Object.keys(acc).forEach(c => acc[c].forEach(k => { if (chu[k] && chu[k] !== c) fail('ten "' + k + '" nhan cho ca ' + chu[k] + ' lan ' + c); chu[k] = c; }));
  if (Object.values(acc).some(a => a.includes(norm('')) || a.includes(norm('   ')))) fail('o trong lai khop 1 nuoc');

  console.log(bad ? bad + ' LOI' : 'OK - ' + data.flags.length + ' co, 400 cau dung luat, uu tien co de nham, nhap tay: ' + Object.keys(chu).length + ' ten nhan duoc, 0 nhan nham');
  process.exit(bad ? 1 : 0);
})();
