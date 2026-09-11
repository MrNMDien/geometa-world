// May chay thu CUC BO: chay nguyen code .gs trong Node voi SpreadsheetApp/HtmlService/... gia lap.
// Chay: node tools/dev-server.cjs   -> mo http://localhost:8787
// Sheet gia lap luu o tools/.dev-sheets.json (xoa file de lam lai tu dau).
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), zlib = require('zlib');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const DB = path.join(__dirname, '.dev-sheets.json');
const PORT = Number(process.env.PORT) || 8787;

// ---------- Sheet gia lap ----------
let sheets = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, 'utf8')) : {};
const saveDb = () => fs.writeFileSync(DB, JSON.stringify(sheets));
function makeSheet(name) {
  const rows = () => sheets[name];
  const sh = {
    getName: () => name,
    getLastRow: () => rows().length,
    getLastColumn: () => rows().reduce((m, r) => Math.max(m, r.length), 0),
    getDataRange: () => sh.getRange(1, 1, Math.max(1, rows().length), Math.max(1, sh.getLastColumn())),
    getRange: (r, c, nr = 1, nc = 1) => ({
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => {
        const v = (rows()[r - 1 + i] || [])[c - 1 + j];
        return v === undefined || v === null ? '' : v;
      })),
      setValues: vals => {
        vals.forEach((row, i) => {
          const R = r - 1 + i;
          while (rows().length <= R) rows().push([]);
          row.forEach((v, j) => { rows()[R][c - 1 + j] = v instanceof Date ? v.toISOString() : v; });
        });
        saveDb();
      }
    }),
    appendRow: row => { rows().push(row.map(v => v instanceof Date ? v.toISOString() : v)); saveDb(); },
    setFrozenRows: () => {}
  };
  return sh;
}
const SpreadsheetApp = {
  getActiveSpreadsheet: () => ({
    getSheetByName: n => sheets[n] ? makeSheet(n) : null,
    insertSheet: n => { sheets[n] = []; saveDb(); return makeSheet(n); }
  })
};

// ---------- Dich vu Apps Script gia lap ----------
const cacheStore = new Map();
const ctx = {
  console, JSON, Math, Date, Object, Array, String, Number, RegExp, Error,
  SpreadsheetApp,
  HtmlService: {
    createHtmlOutputFromFile: n => ({ getContent: () => fs.readFileSync(path.join(ROOT, n + '.html'), 'utf8') }),
    createTemplateFromFile: () => { throw new Error('khong dung o dev'); },
    XFrameOptionsMode: {}
  },
  Utilities: {
    formatDate: (d, tz, f) => new Date(d).toLocaleDateString('sv-SE', { timeZone: tz }),
    base64DecodeWebSafe: s => [...Buffer.from(s, 'base64url')],
    newBlob: (bytes, type) => ({ bytes, type, getDataAsString: () => Buffer.from(bytes).toString('utf8') }),
    ungzip: blob => ({ getDataAsString: () => zlib.gunzipSync(Buffer.from(blob.bytes)).toString('utf8') })
  },
  CacheService: {
    getScriptCache: () => ({
      get: k => cacheStore.has(k) ? cacheStore.get(k) : null,
      put: (k, v) => cacheStore.set(k, v),
      putAll: o => Object.entries(o).forEach(([k, v]) => cacheStore.set(k, v)),
      remove: k => cacheStore.delete(k)
    })
  },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => process.env[k] || null }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  Session: { getActiveUser: () => ({ getEmail: () => '' }), getScriptTimeZone: () => 'Asia/Ho_Chi_Minh' },
  Logger: { log: (...a) => console.log('[Logger]', ...a) },
  UrlFetchApp: {
    fetch: (url) => {
      const out = execFileSync('curl', ['-s', '-o', '/dev/null', '-D', '-', url], { encoding: 'utf8' });
      const headers = {};
      out.split(/\r?\n/).forEach(l => { const m = l.match(/^([^:]+):\s*(.*)$/); if (m) headers[m[1]] = m[2]; });
      return { getHeaders: () => headers, getResponseCode: () => 302 };
    }
  }
};
vm.createContext(ctx);
function loadGs() {
  for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('.gs'))) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  }
  if (!sheets.learn_progress) vm.runInContext('setupV2()', ctx);
}
loadGs();

// ---------- Trang: Index.html + include, google.script.run -> /rpc ----------
const SHIM = `<script>
window.google = { script: { run: (function mk(ok, fail) {
  return new Proxy({}, { get: (_, fn) => {
    if (fn === 'withSuccessHandler') return h => mk(h, fail);
    if (fn === 'withFailureHandler') return h => mk(ok, h);
    return (...args) => fetch('/rpc', { method: 'POST', body: JSON.stringify({ fn, args }) })
      .then(r => r.json()).then(r => r.error ? (fail && fail(new Error(r.error))) : (ok && ok(r.result)));
  } });
})() } };
</script>`;
function render() {
  let html = fs.readFileSync(path.join(ROOT, 'Index.html'), 'utf8');
  html = html.replace(/<\?!=\s*include\('(\w+)'\);?\s*\?>/g, (_, n) => (n === 'Script' ? SHIM : '') + fs.readFileSync(path.join(ROOT, n + '.html'), 'utf8'));
  html = html.replace('<head>', '<head><meta name="viewport" content="width=device-width, initial-scale=1"><title>GeoMeta World</title>');   // doGet() them 2 cai nay tren Apps Script
  return html;
}

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/rpc') {
    let body = '';
    req.on('data', d => body += d);
    req.on('end', () => {
      const { fn, args } = JSON.parse(body);
      let out;
      try {
        loadGs();   // nap lai .gs moi lan de sua code la thay ngay
        ctx.__args = args;
        out = { result: JSON.parse(JSON.stringify(vm.runInContext(fn + '.apply(null, __args)', ctx)) ?? null) };
      } catch (e) { out = { error: e.message }; console.log('RPC loi', fn, e.message); }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(out));
    });
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(render());
}).listen(PORT, () => console.log('GeoMeta dev: http://localhost:' + PORT));
