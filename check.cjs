// Kiem tra truoc khi clasp push:  node check.cjs
// Duoi .cjs de clasp KHONG day file nay len Apps Script.
const fs = require('fs'), vm = require('vm');
let bad = 0;

// 1) Cu phap cac file .gs
for (const f of fs.readdirSync('.').filter(f => f.endsWith('.gs'))) {
  try { new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f }); }
  catch (e) { console.log('LOI CU PHAP', f, e.message); bad++; }
}

// 2) Script.html sau khi bi Google cat tu '//' toi het dong van phai chay duoc
for (const f of ['Script.html', 'Index.html']) {
  const blocks = [...fs.readFileSync(f, 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  blocks.forEach(js => {
    const cut = js.split('\n').map(l => { const i = l.indexOf('//'); return i >= 0 ? l.slice(0, i) : l; }).join('\n');
    try { new vm.Script(cut); }
    catch (e) { console.log(f + ' VO khi Google cat "//" (co "//" trong chuoi?):', e.message); bad++; }
  });
}

// 3) So cot du lieu seed trong Setup.gs
const src = fs.readFileSync(process.argv[2] || 'Setup.gs', 'utf8');
const COLS = { countries: 26, clues: 9, confusions: 4, config: 2 };
const re = /appendRowsIfMissing_\('(\w+)', (\[[\s\S]*?\]), KEY_/g;
let m, rows = 0;
while ((m = re.exec(src))) {
  const want = COLS[m[1]];
  new Function('Date', 'return ' + m[2])(Date).forEach(r => {
    rows++;
    if (r.length !== want) { console.log('LECH COT', m[1], r[0], r.length, '(can ' + want + ')'); bad++; }
  });
}
console.log(bad ? bad + ' LOI - dung push' : 'OK - ' + rows + ' dong seed dung so cot');
process.exit(bad ? 1 : 0);
