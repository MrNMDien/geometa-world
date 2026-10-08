// Kiem tra ban web mo duoc ca khi Supabase chet:  node tools/check-web-boot.cjs
// Chay that web/api.js trong vm voi fetch gia. Dinh 08/10/2026: Supabase tu dung -> ca trang trang.
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'web', 'api.js'), 'utf8');

const INDEX = { version: 'v1', levels: [{ id: 'C1', units: [] }], countries: { VN: { name_vi: 'Việt Nam', cardCount: 3 } }, chunkOf: {} };

function load(fetchImpl) {
  const window = { GEOMETA_CONFIG: { supabaseUrl: 'https://x.supabase.co', supabaseKey: 'k' } };
  vm.runInNewContext(src, { window, fetch: fetchImpl, console });
  return window.call;
}
const ok = body => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body), text: () => Promise.resolve(JSON.stringify(body)) });
const isIndex = u => String(u).indexOf('data/index.json') === 0;

let bad = 0;
const check = (cond, msg) => { if (!cond) { console.log('LOI:', msg); bad++; } };

(async () => {
  // 1) Supabase chet (DNS mat) -> van mo duoc giao trinh, co co dbDown
  let call = load(u => isIndex(u) ? ok(INDEX) : Promise.reject(new TypeError('Failed to fetch')));
  try {
    const b = await call('getBoot', 'an');
    check(b.levels.length === 1, 'Supabase chet: mat giao trinh');
    check(b.countries.VN && b.countries.VN.name_vi === 'Việt Nam', 'Supabase chet: mat danh sach nuoc');
    check(/Failed to fetch/.test(b.dbDown), 'Supabase chet: khong bao dbDown');
    check(b.dueCount === 0 && Object.keys(b.results).length === 0, 'Supabase chet: tien do phai rong');
  } catch (e) { check(false, 'Supabase chet ma getBoot nem loi: ' + e.message); }

  // 2) Supabase song -> lay tien do that, khong bao loi
  call = load(u => isIndex(u) ? ok(INDEX) : ok({ results: { L1: { best: 9 } }, dueCount: 4, streak: { days: 2, today: true } }));
  const b2 = await call('getBoot', 'an');
  check(b2.dbDown === '', 'Supabase song ma van bao dbDown');
  check(b2.dueCount === 4 && b2.results.L1, 'Supabase song: mat tien do');

  // 3) Chua dang nhap -> khong goi Supabase
  let goiSupabase = 0;
  call = load(u => { if (!isIndex(u)) goiSupabase++; return isIndex(u) ? ok(INDEX) : ok({}); });
  await call('getBoot', '');
  check(goiSupabase === 0, 'chua dang nhap ma van goi Supabase');

  // 4) Mat giao trinh thi VAN phai bao loi (khong nuot loi that)
  call = load(u => isIndex(u) ? Promise.resolve({ ok: false, status: 404 }) : ok({}));
  let threw = false;
  try { await call('getBoot', 'an'); } catch (e) { threw = /404/.test(e.message); }
  check(threw, 'mat giao trinh ma khong bao loi');

  console.log(bad ? bad + ' LOI' : 'OK - web mo duoc khi Supabase chet, 4/4 ca');
  process.exit(bad ? 1 : 0);
})();
