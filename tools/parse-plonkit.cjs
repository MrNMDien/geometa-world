// Doc cac trang Plonk It anh da luu tay (plonkit-raw/*.html) -> raw/<slug>.json da chuan hoa.
// Chay: node tools/parse-plonkit.cjs
// KHONG tai gi tu mang - chi doc file co san.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const IN = path.join(ROOT, 'plonkit-raw');
const OUT = path.join(ROOT, 'raw');
const IMG_BASE = 'https:' + '//www.plonkit.net';
fs.mkdirSync(OUT, { recursive: true });

const guides = JSON.parse(fs.readFileSync(path.join(__dirname, 'guides.json'), 'utf8'));
const bySlug = Object.fromEntries(guides.map(g => [g.slug, g]));

const absImg = u => !u ? '' : /^https?:/.test(u) ? u : IMG_BASE + (u.startsWith('/') ? u : '/' + u);

function normItem(it, sectionIdx, sectionTitle, n) {
  const d = it.data || {};
  const img = d.image || (it.imageUrl ? { imageUrl: it.imageUrl } : null);
  const images = [];
  if (img && img.imageUrl) images.push({ url: absImg(img.imageUrl), maps: img.imageLink && img.imageLink !== '#' ? img.imageLink : '' });
  // mot so item co mang anh
  (d.images || []).forEach(i => i && i.imageUrl && images.push({ url: absImg(i.imageUrl), maps: i.imageLink && i.imageLink !== '#' ? i.imageLink : '' }));
  let text = d.text || it.text || [];
  if (!Array.isArray(text)) text = [String(text)];
  return { id: it.id || ('s' + sectionIdx + '-' + n), kind: it.kind, section: sectionTitle, text, images };
}

const report = [];
const files = fs.readdirSync(IN).filter(f => /\.html?$/i.test(f));
for (const f of files) {
  const html = fs.readFileSync(path.join(IN, f), 'utf8');
  const m = html.match(/<script id="__PRELOADED_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) { report.push({ file: f, error: 'khong co __PRELOADED_DATA__' }); continue; }
  let p;
  try { p = JSON.parse(m[1]).data.public; } catch (e) { report.push({ file: f, error: 'JSON loi: ' + e.message }); continue; }

  const sections = [];
  let mapText = '';
  (p.steps || []).forEach((s, si) => {
    if (s.kind === 'map') { mapText = Array.isArray(s.text) ? s.text.join('\n') : (s.text || ''); return; }
    sections.push({ title: s.title, items: (s.items || []).map((it, n) => normItem(it, si, s.title, n)) });
  });
  const items = sections.flatMap(s => s.items);
  const out = {
    slug: p.slug, title: p.title, code: p.code, cat: p.cat, updatedAt: p.updatedAt,
    source: 'plonkit.net/' + p.slug,
    headerNotes: p.headerNotes || [],
    sections, mapText
  };
  fs.writeFileSync(path.join(OUT, p.slug + '.json'), JSON.stringify(out, null, 1));
  const g = bySlug[p.slug];
  report.push({
    file: f, slug: p.slug, code: p.code, known: !!g,
    sections: sections.map(s => s.title.replace(/^Identifying .*/, 'Identifying') + ':' + s.items.length).join(' | '),
    tips: items.length, images: items.reduce((a, i) => a + i.images.length, 0),
    mapsLinks: items.reduce((a, i) => a + i.images.filter(x => x.maps).length, 0),
    textChars: items.reduce((a, i) => a + i.text.join(' ').length, 0),
    hasMapSection: !!mapText, mapHasEmbed: /google\.com\/maps|mymaps|maps\.app|<iframe|\bmid=/.test(mapText)
  });
}

const ok = report.filter(r => !r.error);
const missing = guides.filter(g => !ok.some(r => r.slug === g.slug)).map(g => g.slug);
console.log('File:', files.length, '| hop le:', ok.length, '| loi:', report.length - ok.length);
report.filter(r => r.error).forEach(r => console.log('  LOI', r.file, r.error));
console.log('Thieu so voi checklist:', missing.join(', ') || 'khong');
console.log('Tong meo:', ok.reduce((a, r) => a + r.tips, 0), '| anh:', ok.reduce((a, r) => a + r.images, 0),
  '| link Maps:', ok.reduce((a, r) => a + r.mapsLinks, 0), '| ky tu chu:', ok.reduce((a, r) => a + r.textChars, 0));
fs.writeFileSync(path.join(OUT, '_report.json'), JSON.stringify(report, null, 1));
