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
  if (!f.n || !f.r || !String(f.t || '').trim()) fail('thieu ten/chau luc/meo: ' + f.c);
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

  console.log(bad ? bad + ' LOI' : 'OK - ' + data.flags.length + ' co, 400 cau dung luat, uu tien co de nham');
  process.exit(bad ? 1 : 0);
})();
