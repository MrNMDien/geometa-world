// SL2 con lai tu ban Apps Script (bay "//" khong con o ban web, giu cho gon diff)
const SL2 = '/' + '/';

// call(fn, ...args) nam trong api.js (Supabase + giao trinh JSON)

const $ = id => document.getElementById(id);
const S = { user: '', boot: null, tab: 'path', L: null, review: null, lookup: { q: '', cont: '' }, cp: null, level: null, mapsLoaded: null, F: null };

// ---------- tien ich ----------
function toast(msg, ms) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms || 2600);
}
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// **vang** = can nhin · ++xanh++ = chot don · !!do!! = de nham / ngoai le
function fmt(s) {
  return escapeHtml(s)
    .replace(/\*\*(.+?)\*\*/g, '<mark class="hl-y">$1</mark>')
    .replace(/\+\+(.+?)\+\+/g, '<mark class="hl-g">$1</mark>')
    .replace(/!!(.+?)!!/g, '<mark class="hl-r">$1</mark>')
    .replace(/\n/g, '<br>');
}
function plain(s) { return String(s || '').replace(/\*\*|\+\+|!!/g, ''); }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function store(key, val) {
  try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; }
}
// Vai nuoc khong co Street View van duoc nhac trong the de nham -> ten du phong
const NAME_FALLBACK = { PY: 'Paraguay', PS: 'Palestine', GE: 'Gruzia', SA: 'Ả Rập Xê Út' };
function country(code) { return (S.boot && S.boot.countries[code]) || { code, name_vi: NAME_FALLBACK[code] || code }; }
function clabel(c) { return !c ? '' : String(c.code || '').startsWith('XX') ? c.name_vi : window.countryLabel(c.name_en, c.name_vi || c.code); }
function cname(code) { return clabel(country(code)); }
// Tieu de bai/chuong co ten nuoc ("Kazakhstan · Mông Cổ · Belarus", chuong "Nhật Bản"): chi doi doan
// TRUNG NGUYEN VAN 1 ten nuoc — de khong doi nham "Nam Phi châu" (vung) thanh Nam Phi (nuoc).
let VI2CODE = null;
function tlabel(t) {
  if (!S.boot) return t;
  if (!VI2CODE) {
    VI2CODE = {};
    Object.values(S.boot.countries).forEach(c => { if (!String(c.code).startsWith('XX')) VI2CODE[c.name_vi] = c.code; });
  }
  return String(t).split(' · ').map(x => VI2CODE[x] ? cname(VI2CODE[x]) : x).join(' · ');
}

// Telop: chu "phu de" vien day. data-t dung cho lop vien (CSS ::before/::after).
function telop(text, cls, attrs) {
  // gach noi khong ngat dong (U+2011) de tu nhu 'low-cam' khong bi tach giua chung
  const t = escapeHtml(String(text).replace(/-/g, String.fromCharCode(0x2011)));
  return `<span class="telop ${cls || 't-yellow'}" data-t="${t}" ${attrs || ''}>${t}</span>`;
}

// Bo icon ve tay, cung net 2.4px
const ICON = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  zoom: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3M11 8v6M8 11h6"/>',
  flame: '<path d="M12 3c.8 3.6 5 5.4 5 10.2A5 5 0 0 1 7 13.5c0-2.4 1.3-3.6 1.9-5.1.9 1.4 2 2 2 2C10.8 7.4 11.3 5 12 3z"/>',
  cards: '<rect x="3.5" y="7" width="12.5" height="14" rx="2"/><path d="M8 3.5h10.5a2 2 0 0 1 2 2V17"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5l-4.5-4.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  redo: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.5 4.5v4.5H9"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12H5M19 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>'
};
const ico = (n, cls) => `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n] || ''}</svg>`;

// Ban do vi tri: Google Maps nhung (khong can API key, khong tinh phi)
function mapUrl(q, zoom) { return 'https:' + SL2 + 'maps.google.com/maps?q=' + encodeURIComponent(q) + '&z=' + (zoom || 4) + '&output=embed'; }
function zoomForBbox(b) {
  if (!b) return 4;
  const span = Math.max(b[2] - b[0], ((b[3] - b[1]) + 360) % 360 || 1);
  return Math.max(2, Math.min(10, Math.round(Math.log2(360 / span))));
}
function mapFrame(q, zoom) { return `<iframe class="map-frame" loading="lazy" title="Bản đồ vị trí" src="${mapUrl(q, zoom)}"></iframe>`; }
function toggleMap(btn) {
  const slot = btn.closest('.map-host').querySelector('.map-slot');
  if (slot.innerHTML) { slot.innerHTML = ''; btn.setAttribute('aria-expanded', 'false'); return; }
  slot.innerHTML = `<div class="map-inline">${mapFrame(btn.dataset.q, +btn.dataset.z)}</div>`;
  btn.setAttribute('aria-expanded', 'true');
}
function zoomImg(url) {
  const img = document.createElement('img');
  img.src = String(url).replace('/resize/900/', '/resize/1200/'); img.alt = 'Ảnh phóng to';
  $('lightbox').replaceChildren(img); $('lightbox').hidden = false;
}
function pickImg(btn, url) {
  const card = btn.closest('.card');
  card.querySelector('.photo img').src = url;
  card.querySelector('.photo').dataset.src = url;
  card.querySelectorAll('.thumbs button').forEach(b => b.classList.toggle('on', b === btn));
}

// Windows khong co font emoji co -> anh co flagcdn. Vung/lanh tho 'US-AK' lay co 2 chu dau.
function flagHtml(code, cls) {
  if (!code || String(code).startsWith('XX')) return ico('globe', 'flag-glyph');
  return `<img class="flag-img ${cls || ''}" src="https:${SL2}flagcdn.com/w80/${code.slice(0, 2).toLowerCase()}.png" alt="" loading="lazy">`;
}

// ---------- dong ho hoc ----------
// Dem giay "that": tab dang hien va co thao tac trong 90 giay gan nhat. Dung cho bang xep hang.
const Act = { total: 0, last: Date.now() };
['pointerdown', 'keydown', 'wheel', 'touchstart', 'mousemove', 'scroll'].forEach(ev => document.addEventListener(ev, () => { Act.last = Date.now(); }, { passive: true }));
setInterval(() => { if (!document.hidden && Date.now() - Act.last < 90000) Act.total += 5; }, 5000);
function fmtDur(sec) {
  const m = Math.round((sec || 0) / 60);
  if (m < 1) return 'dưới 1 phút';
  const h = Math.floor(m / 60);
  return h ? h + ' giờ' + (m % 60 ? ' ' + (m % 60) + ' phút' : '') : m + ' phút';
}

// ---------- gioi thieu + nguon (hien moi lan mo web) ----------
function showAbout(then) {
  const plonk = 'https:' + SL2 + 'www.plonkit.net';
  $('aboutBox').innerHTML = `
    <div class="about-head">${telop('GeoMeta World', 't-yellow tilt', 'id="aboutT"')}</div>
    <div class="about-cols">
      <section lang="vi">
        <h3>Web học tập, phi thương mại</h3>
        <p>GeoMeta World là web học GeoGuessr dùng nội bộ, không bán, không quảng cáo. Mẹo và hình ảnh được tổng hợp và viết lại bằng tiếng Việt từ <b>Plonk It</b>, bộ hướng dẫn GeoGuessr của cộng đồng.</p>
        <p>Bản quyền nội dung gốc và hình ảnh thuộc Plonk It và các tác giả. Ảnh Street View © Google.</p>
      </section>
      <section lang="en">
        <h3>A non-commercial learning site</h3>
        <p>GeoMeta World is an internal GeoGuessr study site: nothing is sold and there are no ads. Its tips and images are compiled and rewritten in Vietnamese from <b>Plonk It</b>, the community GeoGuessr guide.</p>
        <p>Original content and images belong to Plonk It and its contributors. Street View imagery © Google.</p>
      </section>
    </div>
    <div class="about-foot">
      <a class="btn" href="${plonk}" target="_blank" rel="noopener">${ico('ext')} Ghé Plonk It · Visit Plonk It</a>
      <button class="btn primary big" id="aboutOk" onclick="closeAbout()">Đã hiểu · Got it</button>
    </div>`;
  S.afterAbout = typeof then === 'function' ? then : null;
  $('aboutModal').hidden = false;
  $('aboutBox').scrollTop = 0;
  setTimeout(() => $('aboutOk').focus({ preventScroll: true }), 50);
}
function closeAbout() {
  $('aboutModal').hidden = true;
  const f = S.afterAbout; S.afterAbout = null;
  if (f) f();
}

// ---------- sang / toi ----------
// Chua chon thi theo may (dat san trong <head> cua Index); bam nut la chon han Sang hoac Toi va nho lai.
function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
function paintThemeBtn() {
  const b = $('themeBtn'), dark = isDark();
  b.innerHTML = ico(dark ? 'sun' : 'moon');
  b.title = dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
  b.setAttribute('aria-label', b.title);
}
function toggleTheme() {
  const next = isDark() ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  store('geometa_theme', next);
  paintThemeBtn();
}
if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  if (store('geometa_theme')) return;
  document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light'); paintThemeBtn();
});

// ---------- nguoi hoc ----------
function askName(force) {
  if (!force && S.user) return;
  $('nameInput').value = S.user || '';
  $('nameModal').hidden = false;
  setTimeout(() => $('nameInput').focus(), 50);
}
async function saveName() {
  const v = $('nameInput').value.trim();
  if (!v) { $('nameInput').focus(); return; }
  S.user = v; store('geometa_user', v);
  $('userName').textContent = v;
  $('nameModal').hidden = true;
  await loadBoot();
}

// ---------- chuyen muc ----------
function switchTab(name) {
  S.tab = name;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
  if (name === 'path') renderPath();
  if (name === 'review') loadReview();
  if (name === 'lookup') { S.cp = null; renderLookup(); }
  if (name === 'rank') loadRank();
  if (name === 'flag') openFlag();
  window.scrollTo(0, 0);
}
function showView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === id));
  window.scrollTo(0, 0);
}
function setDue(n) { S.boot.dueCount = n; $('dueBadge').textContent = n || ''; }

async function loadBoot() {
  $('view-path').innerHTML = '<div class="loading">Đang tải lộ trình…</div>';
  try {
    S.boot = await call('getBoot', S.user);
    S.boot.streak = S.boot.streak || { days: 0, today: false };
    indexLessons();
    setDue(S.boot.dueCount);
    switchTab(S.tab === 'lesson' ? 'path' : S.tab);
    if (S.boot.dbDown) toast('Máy chủ lưu tiến độ đang không trả lời — vẫn học được, nhưng kết quả chưa được lưu.', 8000);
  } catch (e) {
    $('view-path').innerHTML = '<div class="loading">Không tải được dữ liệu: ' + escapeHtml(e.message) + '</div>';
  }
}

// ---------- lo trinh ----------
const LV_TELOP = ['t-green', 't-yellow', 't-blue', 't-pink', 't-purple'];
function indexLessons() {
  S.where = {}; S.order = [];
  S.boot.levels.forEach(lv => lv.units.forEach(u => u.lessons.forEach(l => { S.where[l.id] = { lv, u }; S.order.push(l); })));
}
function nextLesson() {
  const r = S.boot.results || {};
  return S.order.find(l => !r[l.id]) || null;
}

function renderPath() {
  if (!S.boot) return;
  const r = S.boot.results || {}, next = nextLesson(), due = S.boot.dueCount || 0, st = S.boot.streak;
  const done = Object.keys(r).length, total = S.order.length;
  if (S.level == null) S.level = next ? S.where[next.id].lv.level : 1;

  // mot viec chinh cho hom nay
  let stage = 's-blue', say, what, act, alt = '';
  if (!next && !due) {
    stage = 's-green'; say = telop('HOÀN THÀNH!', 't-yellow tilt snap');
    what = 'Bạn đã học hết ' + total + ' bài.<small>Quay lại mục Ôn tập mỗi ngày để giữ trí nhớ.</small>';
    act = `<button class="btn primary big" onclick="switchTab('lookup')">${ico('search')} Tra cứu</button>`;
  } else if (due >= 8 || !next) {
    stage = 's-pink'; say = telop(due + ' THẺ CHỜ ÔN!', 't-yellow tilt snap');
    what = 'Ôn trước, học sau.<small>Thẻ trả lời sai sẽ quay lại theo lịch 1 · 3 · 7 · 16 · 35 ngày.</small>';
    act = `<button class="btn primary big" onclick="switchTab('review')">${ico('cards')} Ôn ngay</button>`;
    if (next) alt = `<button class="alt" onclick="openLesson('${next.id}')">hoặc học tiếp bài mới</button>`;
  } else {
    const w = S.where[next.id];
    say = telop(done ? 'HỌC TIẾP!' : 'BẮT ĐẦU NÀO!', 't-yellow tilt snap');
    what = escapeHtml(tlabel(next.title)) + `<small>Cấp ${w.lv.level} · ${escapeHtml(tlabel(w.u.title))} · ${next.cards.length} thẻ</small>`;
    act = `<button class="btn primary big" onclick="openLesson('${next.id}')">${ico('play')} Học bài này</button>`;
    if (due) alt = `<button class="alt" onclick="switchTab('review')">hoặc ôn ${due} thẻ</button>`;
  }

  const levels = S.boot.levels.map(lv => {
    const ls = lv.units.flatMap(u => u.lessons), d = ls.filter(l => r[l.id]).length;
    return `
      <button class="lv-row lv-${lv.level} ${S.level === lv.level ? 'on' : ''}" onclick="S.level=${lv.level};renderPath();document.getElementById('lvDetail').scrollIntoView({behavior:'smooth',block:'start'})">
        <span class="lv-num">${lv.level}</span>
        <span><span class="lv-name">${escapeHtml(lv.title)}</span>
          <span class="lv-bar"><i style="width:${ls.length ? d / ls.length * 100 : 0}%"></i></span></span>
        <span class="lv-count num">${d}/${ls.length}</span>
      </button>`;
  }).join('');

  $('view-path').innerHTML = `
    <div class="home">
      <section class="stage today ${stage}" aria-live="polite">
        <div>${say}</div>
        <div class="what">${what}</div>
        <div class="acts">${act}${alt}</div>
      </section>
      <aside class="side">
        <div class="counters">
          ${burst(st.days, 'ngày liên tiếp', st.days ? 'b-red' : 'b-mute')}
          ${burst(due, 'thẻ cần ôn', due ? 'b-pink' : 'b-mute')}
          ${burst(done, 'bài đã xong / ' + total, 'b-yellow')}
        </div>
        <nav class="order" aria-label="Năm cấp độ"><h3>5 cấp độ</h3>${levels}</nav>
      </aside>
    </div>
    <div id="lvDetail">${levelDetail(S.level, next)}</div>`;
}

// Nhan dan hinh sao no (12 canh) — so dem kieu show truyen hinh
const STAR_PTS = Array.from({ length: 24 }, (_, i) => {
  const a = Math.PI * i / 12 - Math.PI / 2, r = i % 2 ? 38 : 50;
  return (50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1);
}).join(' ');
function burst(n, label, tone) {
  return `
    <div class="burst-wrap ${tone}">
      <span class="burst"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${STAR_PTS}"/></svg><b class="num">${n}</b></span>
      <span class="burst-label">${escapeHtml(label)}</span>
    </div>`;
}

function levelDetail(level, next) {
  const lv = S.boot.levels.find(x => x.level === level);
  if (!lv) return '';
  const r = S.boot.results || {};
  return `
    <section class="level-detail">
      <div class="ld-head"><span class="lv-num lv-${lv.level}">${lv.level}</span>${telop(lv.title, LV_TELOP[lv.level - 1])}</div>
      <p class="ld-desc">${escapeHtml(lv.desc)}</p>
      ${lv.units.map(u => `
        <div class="unit">
          <h4>${escapeHtml(tlabel(u.title))}</h4>
          <div class="lessons">${u.lessons.map(l => {
            const res = r[l.id], isNext = next && next.id === l.id;
            const flags = (l.countries || []).slice(0, 6).map(c => flagHtml(c)).join('');
            return `
              <button class="lesson ${isNext ? 'next' : ''}" onclick="openLesson('${l.id}')">
                <span class="mark ${res ? 'ok' : isNext ? 'at' : ''}">${res ? ico('check') : isNext ? ico('play') : ''}</span>
                <span><span class="t">${escapeHtml(tlabel(l.title))}</span>${flags ? `<span class="flags">${flags}</span>` : ''}</span>
                ${res ? `<span class="pct num ${res.pct < 60 ? 'low' : ''}">${res.pct}%</span>` : `<span class="muted num" style="font-size:13px">${l.cards.length} thẻ</span>`}
              </button>`;
          }).join('')}</div>
        </div>`).join('')}
    </section>`;
}

// ---------- bai hoc ----------
async function openLesson(id) {
  S.tab = 'lesson';
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === 'path'));
  showView('view-lesson');
  $('view-lesson').innerHTML = '<div class="loading">Đang mở bài…</div>';
  try {
    const data = await call('getLesson', id);
    S.L = { data, i: 0, step: 'cards', quiz: null, sv: null, t0: Act.total };
    renderLesson();
  } catch (e) {
    $('view-lesson').innerHTML = '<div class="loading">Không mở được bài: ' + escapeHtml(e.message) + '</div>';
  }
}

function lessonTop(label) {
  const L = S.L, n = L.data.cards.length, qn = L.quiz ? L.quiz.qs.length : 5;
  const pos = L.step === 'cards' ? L.i : n + (L.quiz ? L.quiz.i : 0);
  const segs = [];
  for (let j = 0; j < n + qn; j++) segs.push(`<i class="${j >= n ? 'q ' : ''}${j < pos || L.step === 'done' ? 'sd' : j === pos ? 'sc' : ''}"></i>`);
  return `
    <div class="ls-top">
      <button class="btn icon" onclick="switchTab('path')" aria-label="Về lộ trình">${ico('left')}</button>
      <div class="ls-title">${escapeHtml(tlabel(L.data.lesson.title))}</div>
      <div class="ls-step num">${label}</div>
      <div class="segs" aria-hidden="true">${segs.join('')}</div>
    </div>`;
}

function renderLesson() {
  const L = S.L, cards = L.data.cards;
  if (L.step === 'quiz') return renderQuiz();
  if (L.step === 'sv') return renderSv();
  if (L.step === 'done') return renderDone();
  const k = cards[L.i], last = L.i === cards.length - 1;
  const body = k.profile ? profileView(L.data.countries[k.profile] || { code: k.profile, name_vi: k.profile }) : cardView(k, L.data.countries);
  $('view-lesson').innerHTML = `
    ${lessonTop((L.i + 1) + ' / ' + cards.length)}
    ${body}
    <div class="ls-nav">
      <button class="btn" onclick="stepCard(-1)" ${L.i === 0 ? 'disabled' : ''}>${ico('left')} Trước</button>
      <span class="hint"><span class="kbd">←</span><span class="kbd">→</span> chuyển thẻ</span>
      ${last ? `<button class="btn pink big" onclick="startQuiz()">Kiểm tra ${ico('right')}</button>`
             : `<button class="btn primary" onclick="stepCard(1)">Tiếp ${ico('right')}</button>`}
    </div>`;
}
function stepCard(d) {
  const L = S.L, n = L.data.cards.length;
  if (d > 0 && L.i === n - 1) return startQuiz();
  L.i = Math.max(0, Math.min(n - 1, L.i + d));
  renderLesson(); window.scrollTo(0, 0);
}

// The gioi thieu nuoc (@CODE): ban do lon + vai dong
function profileView(c) {
  const f = c.facts || {};
  const ok = v => v && !/^cần kiểm chứng/i.test(String(v).trim()) && !/^không áp dụng/i.test(String(v).trim());
  const rows = [['Vùng', c.subregion || c.continent], ['Thủ đô', c.capital], ['Lái xe', f.drive_side ? 'bên ' + f.drive_side : ''], ['Chữ viết', (f.scripts || []).join(', ')],
    ['Tên miền', f.tld], ['Biển số', f.plate]].filter(x => ok(x[1]));
  return `
    <div class="card">
      <div>
        ${c.name_en ? mapFrame(c.name_en, zoomForBbox(c.bbox)) : ''}
        ${(c.summary_images || []).length ? `<div class="thumbs">${c.summary_images.map(u => `<button onclick="zoomImg('${escapeHtml(u)}')" aria-label="Phóng to ảnh"><img src="${escapeHtml(u)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
      </div>
      <div class="clue">
        <div class="name-row">${flagHtml(c.code, 'flag-lg')}${telop(clabel(c) || c.code, 't-yellow')}</div>
        ${c.location_vi ? `<div class="clue-text">${fmt(c.location_vi)}</div>` : ''}
        ${c.summary ? `<h3 class="sub-h">Nhận ra thế nào?</h3><div class="clue-text">${fmt(c.summary)}</div>` : ''}
        ${rows.length ? `<dl class="facts">${rows.map(x => `<dt>${x[0]}</dt><dd>${escapeHtml(x[1])}</dd>`).join('')}</dl>` : ''}
        ${(c.toolkit || []).length ? `<h3 class="sub-h">Nhìn theo thứ tự</h3><ol class="steps">${c.toolkit.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ol>` : ''}
      </div>
    </div>`;
}

// The manh moi: anh lon ben trai, telop tieu de + vai dong ben phai
function cardView(k, countries) {
  const c = (countries && countries[k.code]) || country(k.code);
  const general = String(k.code).startsWith('XX');
  const imgs = k.images || [];
  const size = k.uniqueness === 'độc nhất' ? '' : k.uniqueness === 'hiếm' ? 'sz-m' : 'sz-s';
  const tone = k.uniqueness === 'độc nhất' ? 't-yellow' : k.uniqueness === 'hiếm' ? 't-pink' : 't-blue';
  const where = k.region ? (k.rlat != null ? k.rlat + ',' + k.rlng : k.region + ', ' + (c.name_en || '')) : (c.name_en || c.name_vi);
  const mapBtn = general ? '' : `<button class="link-btn" data-q="${escapeHtml(where)}" data-z="${k.region ? 6 : zoomForBbox(c.bbox)}" aria-expanded="false" onclick="toggleMap(this)">${ico('map')} Vị trí trên bản đồ</button>`;
  const first = imgs[0];
  const photo = first ? `
    <div class="map-host">
      <div class="photo" data-src="${escapeHtml(first.url)}" onclick="zoomImg(this.dataset.src)" role="button" aria-label="Phóng to ảnh">
        <img src="${escapeHtml(first.url)}" alt="${escapeHtml(k.title)}">
        <span class="zoom">${ico('zoom')}</span>
        ${k.uniqueness === 'độc nhất' ? '<span class="stamp">CHỈ NƯỚC NÀY CÓ!</span>' : ''}
      </div>
      <div class="cap">${telop(k.title, tone + ' ' + size)}</div>
      ${imgs.length > 1 ? `<div class="thumbs">${imgs.map((im, n) => `<button class="${n ? '' : 'on'}" onclick="pickImg(this,'${escapeHtml(im.url)}')" aria-label="Ảnh ${n + 1}"><img src="${escapeHtml(im.url)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
      <div class="photo-links">
        ${first.maps ? `<a class="link-btn" href="${escapeHtml(first.maps)}" target="_blank" rel="noopener">${ico('ext')} Mở trên Google Maps</a>` : ''}
        ${mapBtn}
      </div>
      <div class="map-slot"></div>
    </div>` : '';
  const uniqChip = k.uniqueness === 'độc nhất' ? '<span class="chip uniq">chỉ nước này có</span>' : k.uniqueness === 'hiếm' ? '<span class="chip rare">hiếm gặp</span>' : '';
  return `
    <div class="card ${first ? '' : 'noimg'}">
      ${photo}
      <div class="clue ${first ? '' : 'map-host'}">
        ${first ? '' : `<div>${telop(k.title, tone + ' ' + size)}</div>`}
        <div class="clue-text">${fmt(k.text)}</div>
        <div class="who"><span class="chip chip-c">${flagHtml(k.code)}${escapeHtml(clabel(c))}</span>${k.region ? `<span class="chip">${ico('pin')}${escapeHtml(k.region)}</span>` : ''}<span class="chip">${escapeHtml(k.topic)}</span>${first ? (k.uniqueness === 'hiếm' ? uniqChip : '') : uniqChip}</div>
        ${k.scope ? `<div class="clue-scope">${escapeHtml(k.scope)}</div>` : ''}
        ${first ? '' : `${mapBtn}<div class="map-slot"></div>`}
      </div>
    </div>`;
}

// ---------- quiz cuoi bai ----------
// Bai doan vung (1 nuoc, nhieu vung) -> hoi vung; con lai -> hoi nuoc.
// Chi hoi vung co ten DON; vung ghep ("A và B", "từ X đến Y") van hoc nhung khong ra de.
function cleanRegion(r) { return r && !/\svà\s|,|\btừ\b|\bđến\b|\(/.test(r) ? r : ''; }
function answerKey(k, byRegion) { return byRegion ? cleanRegion(k.region) : k.code; }
function answerLabel(v, byRegion) { return byRegion ? v : cname(v); }

function lessonMode() {
  const cards = S.L.data.cards.filter(k => !k.profile);
  const codes = new Set(cards.map(k => k.code));
  const regions = new Set(cards.map(k => cleanRegion(k.region)).filter(Boolean));
  const all = new Set([...regions, ...(S.L.data.allRegions || []).map(cleanRegion).filter(Boolean)]);
  return { cards, byRegion: codes.size === 1 && regions.size >= 1 && all.size >= 4, regions: [...all], codes: [...codes] };
}

function makeOptions(answer, k, mode) {
  let pool;
  if (mode.byRegion) pool = shuffle(mode.regions.filter(x => x !== answer));
  else {
    const c = country(answer);
    const same = Object.values(S.boot.countries).filter(x => x.continent === c.continent && x.code !== answer && !x.code.startsWith('XX')).map(x => x.code);
    pool = [...new Set([...shuffle((k.confusable || []).filter(x => S.boot.countries[x])), ...shuffle(mode.codes), ...shuffle(same)])]
      .filter(x => x !== answer && !String(x).startsWith('XX'));
    if (pool.length < 3) {
      const any = shuffle(Object.keys(S.boot.countries).filter(x => !x.startsWith('XX') && x !== answer && pool.indexOf(x) === -1));
      pool = pool.concat(any);
    }
  }
  return shuffle([answer, ...pool.slice(0, 3)]);
}

function redact(text, k) {
  let t = plain(text);
  const c = country(k.code);
  [c.name_vi, c.name_en, k.region].filter(x => x && x.length > 2).forEach(n => { t = t.split(n).join('▢▢▢'); });
  return t;
}

// Bai kien thuc chung (Cap 1): the khong gan nuoc -> hoi kien thuc tu ho so cac nuoc (qf).
const FACT_TYPES = { 'chiều lái': ['drive'], 'mặt trời & khí hậu': ['hemi'], 'chữ viết & ngôn ngữ': ['script'], 'tên miền & điện thoại': ['tld', 'phone'] };
function factQuestion(type, used) {
  const P = Object.values(S.boot.countries).filter(c => c.qf && !c.code.startsWith('XX') && !used.has(c.code));
  const oneOf = (yes, no, ask, why) => {
    if (!yes.length || no.length < 3) return null;
    const a = pick(yes);
    return { ans: a.code, opts: shuffle([a, ...shuffle(no.slice()).slice(0, 3)].map(c => c.code)), ask, k: { id: '', title: '', text: why(a) } };
  };
  if (type === 'drive') {
    const L = P.filter(c => c.qf.d === 'L'), R = P.filter(c => c.qf.d === 'R');
    return Math.random() < 0.6
      ? oneOf(L, R, 'Nước nào dưới đây **lái xe bên trái**?', a => `${cname(a.code)} lái bên trái; ba nước còn lại lái bên phải.`)
      : oneOf(R, L, 'Nước nào dưới đây **lái xe bên phải**?', a => `${cname(a.code)} lái bên phải; ba nước còn lại lái bên trái.`);
  }
  if (type === 'hemi') return oneOf(P.filter(c => c.qf.h === 'S'), P.filter(c => c.qf.h === 'N'),
    'Nước nào dưới đây nằm ở **Nam bán cầu**?', a => `${cname(a.code)} ở Nam bán cầu: mặt trời buổi trưa nằm về phía **bắc**. Ba nước còn lại ở Bắc bán cầu.`);
  if (type === 'script') {
    const fams = [...new Set(P.flatMap(c => c.qf.s.filter(s => s !== 'Latin')))];
    if (!fams.length) return null;
    const f = pick(fams);
    return oneOf(P.filter(c => c.qf.s.includes(f)), P.filter(c => c.qf.s.length && c.qf.s.every(s => s === 'Latin')),
      `Nước nào dưới đây dùng **chữ ${f}**?`, a => `${cname(a.code)} dùng chữ ${f}; ba nước còn lại dùng chữ Latin.`);
  }
  if (type === 'tld' || type === 'phone') {
    const key = type === 'tld' ? 't' : 'p';
    const all = Object.values(S.boot.countries).filter(c => c.qf && c.qf[key]);
    const uniq = P.filter(c => c.qf[key] && all.filter(x => x.qf[key] === c.qf[key]).length === 1);
    if (!uniq.length) return null;
    const a = pick(uniq), v = a.qf[key];
    const others = shuffle(all.filter(c => c.qf[key] !== v && c.code !== a.code));
    const near = others.filter(c => c.continent === a.continent), far = others.filter(c => c.continent !== a.continent);
    const opts = shuffle([a.code, ...near.concat(far).slice(0, 3).map(c => c.code)]);
    return type === 'tld'
      ? { ans: a.code, opts, ask: `Tên miền **${v}** trên bảng hiệu là của nước nào?`, k: { id: '', title: '', text: `${v} là tên miền của ${cname(a.code)}.` } }
      : { ans: a.code, opts, ask: `Số điện thoại bắt đầu bằng **${v}** là của nước nào?`, k: { id: '', title: '', text: `${v} là mã điện thoại của ${cname(a.code)}.` } };
  }
  return null;
}
function startFactQuiz(mode) {
  let types = [...new Set(mode.cards.flatMap(k => FACT_TYPES[k.topic] || []))];
  if (!types.length) types = ['drive', 'hemi', 'script', 'tld'];
  const qs = [], used = new Set();
  for (let n = 0; qs.length < 5 && n < 40; n++) {
    const q = factQuestion(types[qs.length % types.length], used);
    if (q) { used.add(q.ans); qs.push(q); }
  }
  S.L.quiz = { qs, i: 0, score: 0, wrong: [], answered: false, mode };
  S.L.step = 'quiz';
  renderQuiz();
}

function startQuiz() {
  const mode = lessonMode();
  if (mode.codes.every(c => String(c).startsWith('XX'))) return startFactQuiz(mode);
  const usable = mode.cards.filter(k => answerKey(k, mode.byRegion));
  const seenAns = new Set(), first = [], rest = [];
  shuffle(usable.slice()).forEach(k => {
    const a = answerKey(k, mode.byRegion);
    if (seenAns.has(a)) rest.push(k); else { seenAns.add(a); first.push(k); }
  });
  const qs = first.concat(rest).slice(0, 5).map(k => {
    const ans = answerKey(k, mode.byRegion);
    const img = (k.images || [])[0];
    const useImg = img && Math.random() < 0.6;
    return { k, ans, opts: makeOptions(ans, k, mode), img: useImg ? img.url : '', text: useImg ? '' : redact(k.title + '. ' + k.text, k) };
  });
  S.L.quiz = { qs, i: 0, score: 0, wrong: [], answered: false, mode };
  S.L.step = 'quiz';
  window.scrollTo(0, 0);
  renderQuiz();
}

function optButtons(opts, byRegion, onpick) {
  return opts.map((o, n) => `
    <button class="opt" data-n="${n}" onclick="${onpick}(${n})">
      <span class="k num">${n + 1}</span>${byRegion ? '' : flagHtml(o)}<span>${escapeHtml(answerLabel(o, byRegion))}</span>
    </button>`).join('');
}
function blanked(t) { return escapeHtml(t).split('▢▢▢').join('<span class="blank"></span>'); }

function renderQuiz() {
  const Q = S.L.quiz;
  if (!Q.qs.length) return startSv();
  const q = Q.qs[Q.i], by = Q.mode.byRegion;
  const head = q.ask ? telop('ĐỐ BẠN!', 't-purple tilt') : telop(by ? 'VÙNG NÀO?' : 'NƯỚC NÀO?', 't-yellow tilt');
  const media = q.ask ? `<div class="q-text">${fmt(q.ask)}</div>`
    : q.img ? `<div class="photo" onclick="zoomImg('${escapeHtml(q.img)}')" role="button" aria-label="Phóng to ảnh"><img src="${escapeHtml(q.img)}" alt="Ảnh câu hỏi"><span class="zoom">${ico('zoom')}</span></div>`
    : `<div class="q-text">${blanked(q.text)}</div>`;
  const side = `
    <div class="ask"><div id="askT">${head}</div>
      ${q.img ? '<p class="ask-sub">Ảnh này chụp ở đâu?</p>' : ''}
      <div class="opts" id="opts">${optButtons(q.opts, by, 'answerQuiz')}</div>
      <div class="verdict" id="verdict"></div>
    </div>`;
  $('view-lesson').innerHTML = `
    ${lessonTop('Câu ' + (Q.i + 1) + ' / ' + Q.qs.length)}
    <div class="quiz ${q.img ? '' : 'textq'}">${q.img ? media + side : `<div>${media}${side}</div>`}</div>`;
}

function markOpts(opts, ans, n) {
  const box = $('opts'); box.classList.add('locked');
  box.querySelectorAll('.opt').forEach(b => {
    const i = +b.dataset.n, v = opts[i];
    b.disabled = true;
    b.classList.add(v === ans ? 'correct' : i === n ? 'wrong' : 'dim');
    b.querySelector('.k').innerHTML = v === ans ? ico('check') : i === n ? ico('x') : b.querySelector('.k').innerHTML;
  });
}

function answerQuiz(n) {
  const Q = S.L.quiz, q = Q.qs[Q.i];
  if (Q.answered) return;
  Q.answered = true;
  const ok = q.opts[n] === q.ans;
  if (ok) Q.score++; else if (q.k.id) Q.wrong.push(q.k.id);
  markOpts(q.opts, q.ans, n);
  $('askT').innerHTML = ok ? telop('CHUẨN!', 't-green tilt snap') : telop('TRƯỢT RỒI!', 't-gray tilt snap');
  const lastQ = Q.i >= Q.qs.length - 1;
  $('verdict').innerHTML = `
    <div class="why">${ok ? '' : `Đáp án: <b>${escapeHtml(answerLabel(q.ans, Q.mode.byRegion))}</b>. `}${q.k.title ? 'Manh mối: <b>' + escapeHtml(q.k.title) + '</b>' : fmt(q.k.text)}</div>
    <div><button class="btn primary big" id="nextBtn" onclick="nextQuiz()">${lastQ ? (S.boot.hasMaps ? 'Sang Street View' : 'Xem kết quả') : 'Câu tiếp'} ${ico('right')}</button></div>`;
  $('nextBtn').focus({ preventScroll: true });
}
function nextQuiz() {
  const Q = S.L.quiz;
  Q.answered = false;
  if (Q.i < Q.qs.length - 1) { Q.i++; renderQuiz(); window.scrollTo(0, 0); } else startSv();
}

// ---------- test Street View (chi bat khi co MAPS_API_KEY) ----------
async function startSv() {
  if (!S.boot.hasMaps) return finishLesson();
  S.L.step = 'sv';
  const mode = lessonMode();
  S.L.sv = { items: [], i: 0, score: 0, wrong: [], answered: false, mode, msg: '' };
  $('view-lesson').innerHTML = lessonTop('Street View') + '<div class="loading">Đang tìm ảnh thật…</div>';
  try {
    const [res] = await Promise.all([call('getSvTest', S.L.data.lesson.id), loadMaps()]);
    if (res.error) S.L.sv.msg = res.error;
    const byId = Object.fromEntries(mode.cards.map(k => [k.id, k]));
    S.L.sv.items = (res.items || []).map(it => {
      const k = byId[it.cardId] || { code: it.code, region: it.region, title: it.title, confusable: it.confusable || [] };
      const ans = answerKey(k, mode.byRegion);
      return ans ? Object.assign(it, { k, ans, own: !!byId[it.cardId], opts: makeOptions(ans, k, mode) }) : null;
    }).filter(Boolean);
  } catch (e) {
    S.L.sv.msg = 'Không tải được Street View: ' + e.message;
  }
  if (!S.L.sv.items.length) return finishLesson();
  renderSv();
}
function loadMaps() {
  if (S.mapsLoaded) return S.mapsLoaded;
  S.mapsLoaded = call('getMapsScriptUrl').then(url => new Promise((resolve, reject) => {
    if (!url) return reject(new Error('Chưa có API key'));
    window.onMapsReady = resolve;
    const s = document.createElement('script');
    s.src = url; s.async = true; s.onerror = () => reject(new Error('Không tải được Google Maps'));
    document.head.appendChild(s);
  }));
  return S.mapsLoaded;
}
function renderSv() {
  const V = S.L.sv, it = V.items[V.i], by = V.mode.byRegion;
  $('view-lesson').innerHTML = `
    ${lessonTop('Street View ' + (V.i + 1) + ' / ' + V.items.length)}
    <div class="quiz">
      <div class="sv-pano" id="svPano"></div>
      <div class="ask"><div id="askT">${telop(by ? 'VÙNG NÀO?' : 'NƯỚC NÀO?', 't-yellow tilt')}</div>
        <p class="ask-sub">Kéo ảnh để nhìn quanh.</p>
        <div class="opts" id="opts">${optButtons(it.opts, by, 'answerSv')}</div>
        <div class="verdict" id="verdict"></div>
      </div>
    </div>`;
  new google.maps.StreetViewPanorama($('svPano'), {
    pano: it.pano.pano, pov: { heading: it.pano.heading || 0, pitch: it.pano.pitch || 0 }, zoom: 0,
    addressControl: false, showRoadLabels: false, linksControl: true, clickToGo: true,
    fullscreenControl: true, motionTracking: false, motionTrackingControl: false, enableCloseButton: false
  });
}
function answerSv(n) {
  const V = S.L.sv, it = V.items[V.i];
  if (V.answered) return;
  V.answered = true;
  const ok = it.opts[n] === it.ans;
  if (ok) V.score++; else if (it.own) V.wrong.push(it.cardId);
  markOpts(it.opts, it.ans, n);
  $('askT').innerHTML = ok ? telop('CHUẨN!', 't-green tilt snap') : telop('TRƯỢT RỒI!', 't-gray tilt snap');
  $('verdict').innerHTML = `
    <div class="why">${ok ? '' : `Đáp án: <b>${escapeHtml(answerLabel(it.ans, V.mode.byRegion))}</b>. `}${it.k && it.k.title ? 'Manh mối: <b>' + escapeHtml(it.k.title) + '</b>' : ''}</div>
    <div><button class="btn primary big" id="nextBtn" onclick="nextSv()">${V.i < V.items.length - 1 ? 'Ảnh tiếp' : 'Xem kết quả'} ${ico('right')}</button></div>`;
  $('nextBtn').focus({ preventScroll: true });
}
function nextSv() {
  const V = S.L.sv;
  V.answered = false;
  if (V.i < V.items.length - 1) { V.i++; renderSv(); } else finishLesson();
}

// ---------- ket qua ----------
async function finishLesson() {
  const L = S.L, Q = L.quiz || { score: 0, qs: [], wrong: [] }, V = L.sv || { score: 0, items: [], wrong: [] };
  L.step = 'done';
  L.result = { quiz: Q.score, quizTotal: Q.qs.length, sv: V.score, svTotal: V.items.length };
  L.saving = true;
  renderDone();
  try {
    const cards = L.data.cards.filter(k => !k.profile).map(k => k.id);
    const res = await call('saveLessonResult', S.user, L.data.lesson.id, Object.assign({ cards, wrongCards: [...Q.wrong, ...V.wrong], seconds: Act.total - L.t0 }, L.result));
    if (res.result) S.boot.results[L.data.lesson.id] = res.result;
    if (res.streak) S.boot.streak = res.streak;
    setDue(res.dueCount);
  } catch (e) { toast('Chưa lưu được kết quả: ' + e.message); }
  L.saving = false;
  if (S.tab === 'lesson' && S.L === L) renderDone();
}

function renderDone() {
  const L = S.L, r = L.result, tot = r.quizTotal + r.svTotal;
  const pct = tot ? Math.round((r.quiz + r.sv) / tot * 100) : 100;
  const next = nextLesson(), st = S.boot.streak || { days: 0 };
  const [say, tone, stage, line] = pct >= 80 ? ['ĐỈNH!', 't-yellow', 's-green', 'Sẵn sàng sang bài mới.']
    : pct >= 50 ? ['ỔN ÁP!', 't-yellow', 's-blue', 'Câu sai đã vào mục Ôn tập.']
    : ['HỌC LẠI NHÉ!', 't-yellow', 's-purple', 'Xem lại thẻ một lượt rồi làm lại.'];
  $('view-lesson').innerHTML = `
    ${lessonTop('Xong')}
    <section class="stage result ${stage}">
      ${telop(say, tone + ' tilt snap')}
      <div class="score-line">
        <span class="sticker num">${ico('check')} ${r.quiz}/${r.quizTotal} câu đúng</span>
        ${r.svTotal ? `<span class="sticker num">${ico('globe')} ${r.sv}/${r.svTotal} Street View</span>` : ''}
        ${st.days && !L.saving ? `<span class="sticker num">${ico('flame')} ${st.days} ngày liên tiếp</span>` : ''}
      </div>
      <p>${line}</p>
      <div class="acts" style="display:flex;gap:12px;flex-wrap:wrap">
        ${(() => {
          const low = pct < 50;
          const fwd = next && next.id !== L.data.lesson.id
            ? `<button class="btn big ${low ? '' : 'primary'}" onclick="openLesson('${next.id}')">Bài tiếp ${ico('right')}</button>`
            : `<button class="btn big ${low ? '' : 'primary'}" onclick="switchTab('path')">Về lộ trình</button>`;
          const redo = `<button class="btn big ${low ? 'primary' : ''}" onclick="openLesson('${L.data.lesson.id}')">${ico('redo')} Học lại</button>`;
          return low ? redo + fwd : fwd + redo;
        })()}
      </div>
    </section>`;
}

// ---------- on tap ----------
async function loadReview() {
  const box = $('view-review');
  box.innerHTML = '<div class="loading">Đang lấy thẻ cần ôn…</div>';
  try {
    const data = await call('getReview', S.user);
    S.review = { data, i: 0, flipped: false, t0: Act.total };
    renderReview();
  } catch (e) { box.innerHTML = '<div class="loading">Không tải được: ' + escapeHtml(e.message) + '</div>'; }
}

function renderReview() {
  const R = S.review, box = $('view-review'), k = R.data.cards[R.i], n = R.data.cards.length;
  if (!k) {
    setDue(0);
    box.innerHTML = `
      <section class="stage empty s-green">
        ${telop(n ? 'XONG HẾT!' : 'SẠCH BÁCH!', 't-yellow tilt snap')}
        <p>${n ? 'Đã ôn ' + n + ' thẻ. Thẻ sẽ quay lại theo lịch.' : 'Hôm nay không có thẻ nào cần ôn.'}</p>
        <button class="btn primary big" onclick="switchTab('path')">${ico('play')} Học bài mới</button>
      </section>`;
    return;
  }
  const segs = R.data.cards.map((_, j) => `<i class="${j < R.i ? 'sd' : j === R.i ? 'sc' : ''}"></i>`).join('');
  const img = (k.images || [])[0];
  const top = `<div class="ls-top"><span class="btn icon" style="pointer-events:none" aria-hidden="true">${ico('cards')}</span>
    <div class="ls-title">Ôn tập</div><div class="ls-step num">${R.i + 1} / ${n}</div><div class="segs">${segs}</div></div>`;
  if (!R.flipped) {
    box.innerHTML = `${top}
      <div class="flash">
        <div class="quiz ${img ? '' : 'textq'} flash-front" onclick="flipReview()">
          ${img ? `<div class="photo"><img src="${escapeHtml(img.url)}" alt="Ảnh cần nhớ"></div>` : ''}
          <div class="ask">${telop(k.region ? 'VÙNG NÀO?' : 'Ở ĐÂU ĐÂY?', 't-yellow tilt')}
            <p class="ask-sub">Nhớ lại nước${k.region ? ', vùng' : ''} và manh mối, rồi lật thẻ.</p>
            ${img ? '' : `<div class="q-text" style="margin-top:16px">${blanked(redact(k.text, k))}</div>`}
            <div class="flash-hint" style="justify-content:flex-start"><button class="btn primary big" onclick="event.stopPropagation();flipReview()">Lật thẻ <span class="kbd">Space</span></button></div>
          </div>
        </div>
      </div>`;
    return;
  }
  box.innerHTML = `${top}
    <div class="flash" style="max-width:none">${cardView(k, R.data.countries)}
      <div class="rate">
        <button class="btn big" style="background:#ffe0df" onclick="rateReview('chưa')">${ico('x')} Chưa thuộc <span class="kbd">1</span></button>
        <button class="btn big primary" onclick="rateReview('lơ mơ')">Lơ mơ <span class="kbd">2</span></button>
        <button class="btn big green" onclick="rateReview('thuộc')">${ico('check')} Thuộc rồi <span class="kbd">3</span></button>
      </div>
    </div>`;
}
function flipReview() { S.review.flipped = true; renderReview(); window.scrollTo(0, 0); }
async function rateReview(result) {
  const R = S.review, k = R.data.cards[R.i];
  const secs = Act.total - R.t0; R.t0 = Act.total;
  R.i++; R.flipped = false; renderReview(); window.scrollTo(0, 0);
  setDue(Math.max(0, (S.boot.dueCount || 0) - 1));
  try { await call('rateCard', S.user, k.id, result, secs); } catch (e) { toast('Chưa lưu được: ' + e.message); }
}

// ---------- tra cuu ----------
function renderLookup() {
  const box = $('view-lookup');
  if (!S.boot) return;
  if (S.cp) return renderCountry();
  const conts = ['Châu Á', 'Châu Âu', 'Châu Phi', 'Bắc Mỹ', 'Trung Mỹ & Caribe', 'Nam Mỹ', 'Châu Đại Dương', 'Nam Cực']
    .filter(ct => Object.values(S.boot.countries).some(c => c.continent === ct));
  box.innerHTML = `
    <div class="find">
      <label class="search">${ico('search')}<input type="search" id="lookupInput" placeholder="Tìm nước hoặc vùng: Brazil, Balkan, Việt Nam…" value="${escapeHtml(S.lookup.q)}" autocomplete="off" aria-label="Tìm nước"></label>
    </div>
    <div class="conts" role="group" aria-label="Lọc theo châu lục">
      <button class="pill ${S.lookup.cont ? '' : 'on'}" data-c="">Tất cả</button>
      ${conts.map(c => `<button class="pill ${S.lookup.cont === c ? 'on' : ''}" data-c="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
    </div>
    <div id="lookupList"></div>`;
  $('lookupInput').addEventListener('input', e => { S.lookup.q = e.target.value; lookupList(); });
  box.querySelectorAll('.pill').forEach(b => b.addEventListener('click', () => {
    S.lookup.cont = b.dataset.c;
    box.querySelectorAll('.pill').forEach(x => x.classList.toggle('on', x === b));
    lookupList();
  }));
  lookupList();
}
function lookupList() {
  const q = boDauClient(S.lookup.q);
  const list = Object.values(S.boot.countries)
    .filter(c => !c.code.startsWith('XX'))
    .filter(c => !S.lookup.cont || c.continent === S.lookup.cont)
    .filter(c => !q || boDauClient(c.name_vi + ' ' + c.name_en + ' ' + (c.subregion || '')).indexOf(q) !== -1)
    .sort((a, b) => clabel(a).localeCompare(clabel(b), 'vi'));
  $('lookupList').innerHTML = list.length ? `
    <p class="count-note num">${list.length} nước và vùng lãnh thổ</p>
    <div class="countries">${list.map(c => `
      <button class="ctry" onclick="openCountry('${c.code}')">${flagHtml(c.code)}
        <span><b>${escapeHtml(clabel(c))}</b><small class="num">${c.cards || 0} thẻ</small></span>
      </button>`).join('')}</div>`
    : `<p class="count-note">Không thấy nước nào khớp “${escapeHtml(S.lookup.q)}”.</p>`;
}

const SEC_ORDER = ['nhận diện', 'vùng', 'phủ sóng đặc biệt', 'điểm nổi bật', 'kiến thức chung'];
const SEC_NAME = { 'nhận diện': 'Nhận diện', 'vùng': 'Đoán vùng', 'phủ sóng đặc biệt': 'Ảnh đặc biệt', 'điểm nổi bật': 'Nổi bật', 'kiến thức chung': 'Kiến thức chung' };
async function openCountry(code) {
  const box = $('view-lookup');
  box.innerHTML = '<div class="loading">Đang mở…</div>';
  try {
    const d = await call('getCountry', code);
    const groups = {};
    d.cards.forEach(k => { (groups[k.section] = groups[k.section] || []).push(k); });
    const secs = SEC_ORDER.filter(s => groups[s]).concat(Object.keys(groups).filter(s => SEC_ORDER.indexOf(s) === -1));
    S.cp = { d, groups, secs, sec: secs[0], card: null };
    renderCountry();
  } catch (e) { box.innerHTML = '<div class="loading">Không mở được: ' + escapeHtml(e.message) + '</div>'; }
}
function renderCountry() {
  const box = $('view-lookup'), P = S.cp, c = P.d.country, ctx = {};
  ctx[c.code] = c;
  window.scrollTo(0, 0);
  if (P.card != null) {
    const list = P.groups[P.sec], k = list[P.card];
    box.innerHTML = `
      <div class="ls-top">
        <button class="btn icon" onclick="S.cp.card=null;renderCountry()" aria-label="Về danh sách thẻ">${ico('left')}</button>
        <div class="ls-title">${escapeHtml(clabel(c))} · ${escapeHtml(SEC_NAME[P.sec] || P.sec)}</div>
        <div class="ls-step num">${P.card + 1} / ${list.length}</div>
      </div>
      ${cardView(k, ctx)}
      <div class="ls-nav">
        <button class="btn" onclick="S.cp.card--;renderCountry()" ${P.card === 0 ? 'disabled' : ''}>${ico('left')} Trước</button>
        <span class="hint"><span class="kbd">←</span><span class="kbd">→</span> chuyển thẻ</span>
        <button class="btn primary" onclick="S.cp.card++;renderCountry()" ${P.card === list.length - 1 ? 'disabled' : ''}>Tiếp ${ico('right')}</button>
      </div>`;
    return;
  }
  const conf = c.confusions || [];
  box.innerHTML = `
    <div class="ls-top">
      <button class="btn icon" onclick="S.cp=null;renderLookup()" aria-label="Về danh sách nước">${ico('left')}</button>
      <div class="ls-title">Tra cứu</div><div class="ls-step num">${P.d.cards.length} thẻ</div>
    </div>
    ${profileView(c)}
    ${conf.length ? `<section class="confuse">${telop('DỄ NHẦM!', 't-red tilt')}
      <ul>${conf.map(x => `<li><b>${flagHtml(x.with)}${escapeHtml(cname(x.with))}</b><span>${fmt(x.how_to_tell)}</span></li>`).join('')}</ul></section>` : ''}
    <div class="sec-tabs" role="tablist">${P.secs.map(s => `<button class="pill ${s === P.sec ? 'on' : ''}" role="tab" aria-selected="${s === P.sec}" onclick="S.cp.sec='${escapeHtml(s)}';renderCountry()">${escapeHtml(SEC_NAME[s] || s)} <span class="num">${P.groups[s].length}</span></button>`).join('')}</div>
    <div class="minis">${P.groups[P.sec].map((k, n) => {
      const im = (k.images || [])[0];
      return `
        <button class="mini" onclick="S.cp.card=${n};renderCountry()">
          <span class="th ${im ? '' : 'none'}">${im ? `<img src="${escapeHtml(im.url)}" alt="" loading="lazy">` : ico('book')}</span>
          <span class="mt"><b>${escapeHtml(k.title)}</b><small>${escapeHtml(k.region || k.topic)}</small></span>
        </button>`;
    }).join('')}</div>`;
}

// ---------- xep hang ----------
async function loadRank() {
  const box = $('view-rank');
  box.innerHTML = '<div class="loading">Đang tính bảng xếp hạng…</div>';
  try {
    const rows = await call('getLeaderboard', S.user);
    S.rank = Object.assign({ metric: 'time', period: '7' }, S.rank || {}, { rows });
    renderRank();
  } catch (e) { box.innerHTML = '<div class="loading">Không tải được: ' + escapeHtml(e.message) + '</div>'; }
}
function renderRank() {
  const K = S.rank, week = K.period === '7', byTime = K.metric === 'time';
  const secs = r => week ? r.seconds7 : r.seconds, less = r => week ? r.lessons7 : r.lessons;
  const val = r => byTime ? secs(r) : less(r);
  const rows = K.rows.slice().sort((a, b) => val(b) - val(a) || less(b) - less(a) || secs(b) - secs(a));
  const seg = (key, v, label) => `<button class="pill ${K[key] === v ? 'on' : ''}" aria-pressed="${K[key] === v}" onclick="S.rank.${key}='${v}';renderRank()">${label}</button>`;
  const list = rows.map((r, n) => `
      <li class="rk ${r.me ? 'me' : ''} ${n < 3 && val(r) ? 'top-' + (n + 1) : ''}">
        <span class="rk-n num">${n + 1}</span>
        <span class="rk-name">${escapeHtml(r.name)}${r.me ? ' <small>bạn</small>' : ''}</span>
        <span class="rk-meta num">
          <span>${byTime ? less(r) + ' bài' : fmtDur(secs(r))}</span>
          ${r.streak ? `<span class="rk-streak">${ico('flame')}${r.streak} ngày</span>` : ''}
          ${r.avg ? `<span>${r.avg}% đúng</span>` : ''}
        </span>
        <b class="rk-main num">${byTime ? fmtDur(secs(r)) : less(r) + ' bài'}</b>
      </li>`).join('');
  $('view-rank').innerHTML = `
    <div class="rank-head">
      ${telop('BẢNG VÀNG!', 't-yellow tilt')}
      <div class="rank-ctl">
        <div class="conts" role="group" aria-label="Xếp theo">${seg('metric', 'time', 'Thời gian học')}${seg('metric', 'lessons', 'Số bài')}</div>
        <div class="conts" role="group" aria-label="Khoảng thời gian">${seg('period', '7', '7 ngày qua')}${seg('period', 'all', 'Từ trước tới nay')}</div>
      </div>
    </div>
    ${rows.length ? `<ol class="ranks">${list}</ol>` : '<p class="count-note">Chưa ai học bài nào. Làm xong một bài là bạn lên bảng.</p>'}
    <p class="count-note">Thời gian chỉ tính lúc đang học hoặc ôn và có thao tác; để máy treo không được tính.</p>`;
}

// bo dau phia client, giu dong bo voi Util.gs boDau() phia server.
// Dung String.fromCharCode de dung ky tu that, tranh bay encoding go thang combining mark vao source.
function boDauClient(s) {
  var lo = String.fromCharCode(0x0300);
  var hi = String.fromCharCode(0x036f);
  var diacritics = new RegExp('[' + lo + '-' + hi + ']', 'g');
  var dChar = String.fromCharCode(0x0111);
  var DChar = String.fromCharCode(0x0110);
  return String(s || '').normalize('NFD').replace(diacritics, '')
    .split(dChar).join('d').split(DChar).join('D').toLowerCase();
}

// ---------- doan co ----------
// Man 10 cau, 30 giay/cau, tra loi xong hien meo; het man co bang tong ket.
// 2 kieu: TRAC NGHIEM (4 nut) · NHAP TAY (go ten nuoc; cham bang q.accept + flagNorm o api.js).
// Du lieu: web/flags.json qua call('makeFlagQuestion') — khong can Supabase, khong luu diem.
const FLAG_N = 10, FLAG_SEC = 30;
const FLAG_MODES = { choice: 'Trắc nghiệm', type: 'Nhập tay' };
function flagStopTimer() { if (S.F && S.F.timer) { clearInterval(S.F.timer); S.F.timer = null; } }
function openFlag() {
  if (!S.F) return flagStart();
  if (S.F.done) return renderFlagDone();
  if (S.F.q) { renderFlagQ(); if (S.F.answered) flagMarks(); }
}
// Doi kieu choi = bat dau man moi theo kieu do (nho lua chon cho lan sau)
function flagSetMode(m) {
  if (!FLAG_MODES[m] || (S.F && S.F.mode === m && !S.F.done)) return;
  store('geometa_flag_mode', m);
  flagStart();
}
// Man moi: giu danh sach nuoc vua hoi de man sau khac man truoc
function flagStart() {
  flagStopTimer();
  const m = store('geometa_flag_mode');
  S.F = { mode: FLAG_MODES[m] ? m : 'choice', recent: (S.F && S.F.recent) || [], i: 0, right: 0, log: [], q: null, answered: false, done: false, timer: null };
  flagNext();
}
async function flagNext() {
  const F = S.F;
  flagStopTimer();
  if (F.i >= FLAG_N) { F.done = true; return renderFlagDone(); }
  $('view-flag').innerHTML = '<div class="loading">Đang lấy lá cờ…</div>';
  try {
    const q = await call('makeFlagQuestion', F.recent);
    // tai xong anh roi moi bam gio: mang cham khong an vao 30 giay (toi da cho 6 giay)
    await new Promise(res => { const im = new Image(); im.onload = im.onerror = res; im.src = q.img; setTimeout(res, 6000); });
    if (S.F !== F) return;                              // nguoi choi da bam man moi / doi kieu trong luc cho
    Object.assign(F, { q, i: F.i + 1, answered: false, picked: null, typed: '', deadline: Date.now() + FLAG_SEC * 1000 });
    F.recent = F.recent.concat(q.ans).slice(-60);
    renderFlagQ();
    F.timer = setInterval(flagTick, 200);
  } catch (e) {
    $('view-flag').innerHTML = '<div class="loading">Không tải được câu hỏi: ' + escapeHtml(e.message) +
      ' <button class="btn" onclick="flagNext()">Thử lại</button></div>';
  }
}
function flagTick() {
  const F = S.F, left = F.deadline - Date.now(), bar = $('flagBar');
  if (bar) {
    bar.style.width = Math.max(0, left / (FLAG_SEC * 1000) * 100) + '%';
    bar.parentNode.classList.toggle('low', left < FLAG_SEC * 250);
    $('flagClock').textContent = Math.max(0, Math.ceil(left / 1000)) + 's';
  }
  if (left <= 0) flagTimeout();
}
function flagModePills(cur) {
  return `<div class="flag-modes" role="group" aria-label="Kiểu chơi">${Object.keys(FLAG_MODES).map(m =>
    `<button class="pill ${cur === m ? 'on' : ''}" aria-pressed="${cur === m}" onclick="flagSetMode('${m}')">${FLAG_MODES[m]}</button>`).join('')}
    <span class="hint">Đổi kiểu là sang màn mới</span></div>`;
}
function renderFlagQ() {
  const F = S.F, q = F.q, segs = [];
  for (let j = 0; j < FLAG_N; j++) segs.push(`<i class="${j < F.i - 1 || (j === F.i - 1 && F.answered) ? 'sd' : j === F.i - 1 ? 'sc' : ''}"></i>`);
  const left = Math.max(0, F.deadline - Date.now());
  const answer = F.mode === 'type' ? `
        <form class="flag-type" id="flagForm" onsubmit="event.preventDefault(); flagSubmitTyped()">
          <input type="text" id="flagInput" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false"
            placeholder="Gõ tên nước…" aria-label="Tên nước của lá cờ" value="${escapeHtml(F.typed || '')}">
          <button class="btn primary big" type="submit">Trả lời</button>
        </form>
        <div class="flag-type-hint"><span>Có dấu hay không dấu, tiếng Việt hay tiếng Anh đều được.</span>
          <button class="btn ghost" type="button" id="flagSkip" onclick="flagSkip()">Bỏ qua</button></div>`
    : `<div class="opts" id="opts">${q.opts.map((o, n) => `
          <button class="opt" data-n="${n}" onclick="flagAnswer(${n})"><span class="k num">${n + 1}</span><span>${escapeHtml(o.name)}</span></button>`).join('')}</div>`;
  $('view-flag').innerHTML = `
    <div class="ls-top">
      <button class="btn icon" onclick="flagStart()" aria-label="Chơi màn mới" title="Chơi màn mới">${ico('redo')}</button>
      <div class="ls-title">Đoán cờ · ${FLAG_MODES[F.mode]}</div>
      <div class="ls-step num">Câu ${F.i} / ${FLAG_N}</div>
      <div class="segs" aria-hidden="true">${segs.join('')}</div>
    </div>
    ${flagModePills(F.mode)}
    <div class="quiz">
      <div class="flag-stage"><img src="${escapeHtml(q.img)}" alt="Lá cờ cần đoán"></div>
      <div class="ask"><div id="askT">${telop('NƯỚC NÀO?', 't-yellow tilt')}</div>
        <div class="flag-clock" aria-label="Thời gian còn lại">
          <div class="flag-bar${left < FLAG_SEC * 250 ? ' low' : ''}"><i id="flagBar" style="width:${left / (FLAG_SEC * 10)}%"></i></div>
          <span class="num" id="flagClock">${Math.ceil(left / 1000)}s</span>
        </div>
        ${answer}
        <div class="verdict" id="verdict"></div>
      </div>
    </div>`;
  if (F.mode === 'type' && !F.answered) $('flagInput').focus({ preventScroll: true });
}
// Chot 1 cau (ca 2 kieu di qua day)
function flagFinish(ok, info) {
  const F = S.F, q = F && F.q;
  if (!q || F.answered) return;
  F.answered = true;
  Object.assign(F, info);
  flagStopTimer();
  if (ok) F.right++;
  F.log.push({ code: q.ans, name: q.name, tip: q.tip, img: q.img, ok, timeout: !!info.timeout, skipped: !!info.skipped, typed: info.typed || '' });
  flagMarks();
}
function flagAnswer(n) {                                 // trac nghiem
  const q = S.F && S.F.q;
  if (!q || S.F.mode !== 'choice') return;
  flagFinish(q.opts[n].code === q.ans, { picked: n });
}
function flagSubmitTyped() {                             // nhap tay: Enter / nut Tra loi
  const F = S.F, inp = $('flagInput');
  if (!F || !F.q || F.answered || !inp) return;
  const text = inp.value.trim();
  if (!text) { inp.focus(); return; }                   // o trong: khong tinh la tra loi
  flagFinish(F.q.accept.includes(window.flagNorm(text)), { typed: text });
}
function flagSkip() { if (S.F && S.F.q) flagFinish(false, { skipped: true }); }
function flagTimeout() {
  const F = S.F;
  if (!F || !F.q) return;
  if (F.mode === 'type') flagFinish(false, { timeout: true, typed: ($('flagInput') || {}).value || '' });
  else flagFinish(false, { picked: -1, timeout: true });
}
function flagMarks() {
  const F = S.F, q = F.q, last = F.log[F.log.length - 1];
  if (F.mode === 'type') {
    const form = $('flagForm'), inp = $('flagInput');
    if (form) {
      form.classList.add(last.ok ? 'ok' : 'no');
      inp.value = last.typed; inp.disabled = true;
      form.querySelector('button').disabled = true;
      $('flagSkip').disabled = true;
    }
  } else {
    markOpts(q.opts.map(o => o.code), q.ans, F.picked);
  }
  const seg = document.querySelector('#view-flag .segs .sc');
  if (seg) seg.className = 'sd';
  $('askT').innerHTML = last.ok ? telop('CHUẨN!', 't-green tilt snap')
    : telop(last.timeout ? 'HẾT GIỜ!' : last.skipped ? 'BỎ QUA!' : 'TRƯỢT RỒI!', 't-gray tilt snap');
  const end = F.i >= FLAG_N;
  $('verdict').innerHTML = `
    <div class="why">${last.ok ? '' : `Đáp án: <b>${escapeHtml(q.name)}</b>. `}<b>Mẹo:</b> ${escapeHtml(q.tip)}</div>
    <div><button class="btn primary big" id="nextBtn" onclick="flagNext()">${end ? 'Xem kết quả' : 'Câu tiếp'} ${ico('right')}</button></div>`;
  $('nextBtn').focus({ preventScroll: true });
}
function renderFlagDone() {
  const F = S.F, pct = Math.round(F.right / FLAG_N * 100);
  const [say, stage, line] = pct >= 80 ? ['ĐỈNH!', 's-green', 'Mắt nhìn cờ chuẩn rồi.']
    : pct >= 50 ? ['ỔN ÁP!', 's-blue', 'Cờ sai nằm đầu danh sách — đọc mẹo rồi chơi màn mới.']
    : ['HỌC LẠI NHÉ!', 's-purple', 'Đọc mẹo các cờ sai bên dưới rồi thử màn mới.'];
  const cells = F.log.slice().sort((a, b) => a.ok - b.ok).map(x => `
    <div class="flag-cell ${x.ok ? 'ok' : 'no'}">
      <img src="${escapeHtml(x.img)}" alt="Cờ ${escapeHtml(x.name)}" loading="lazy">
      <b>${ico(x.ok ? 'check' : 'x')}${escapeHtml(x.name)}${x.timeout ? ' · hết giờ' : ''}</b>
      ${!x.ok && x.typed ? `<p class="typed">Bạn gõ: “${escapeHtml(x.typed)}”</p>` : ''}
      ${x.ok ? '' : `<p>${escapeHtml(x.tip)}</p>`}
    </div>`).join('');
  $('view-flag').innerHTML = `
    ${flagModePills(F.mode)}
    <section class="stage result ${stage}">
      ${telop(say, 't-yellow tilt snap')}
      <div class="score-line"><span class="sticker num">${ico('check')} ${F.right}/${FLAG_N} cờ đúng · ${FLAG_MODES[F.mode]}</span></div>
      <p>${line}</p>
      <div class="flag-sum">${cells}</div>
      <button class="btn primary big" onclick="flagStart()">Màn mới ${ico('right')}</button>
    </section>`;
}

// ---------- phim tat ----------
document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!$('lightbox').hidden) { if (e.key === 'Escape') $('lightbox').hidden = true; return; }
  if (!$('aboutModal').hidden) { if (e.key === 'Escape') closeAbout(); return; }
  const key = e.key;
  if (S.tab === 'lesson' && S.L) {
    const L = S.L;
    if (L.step === 'cards') {
      if (key === 'ArrowRight') { e.preventDefault(); stepCard(1); }
      if (key === 'ArrowLeft') { e.preventDefault(); stepCard(-1); }
    } else if (L.step === 'quiz' || L.step === 'sv') {
      const st = L.step === 'quiz' ? L.quiz : L.sv;
      if (/^[1-4]$/.test(key) && !st.answered) (L.step === 'quiz' ? answerQuiz : answerSv)(+key - 1);
    }
  } else if (S.tab === 'review' && S.review && S.review.data.cards[S.review.i]) {
    if (!S.review.flipped && (key === ' ' || key === 'Enter')) { e.preventDefault(); flipReview(); }
    else if (S.review.flipped && /^[1-3]$/.test(key)) rateReview(['chưa', 'lơ mơ', 'thuộc'][+key - 1]);
  } else if (S.tab === 'flag' && S.F && S.F.mode === 'choice' && S.F.q && !S.F.answered && !S.F.done) {
    if (/^[1-4]$/.test(key)) flagAnswer(+key - 1);
  } else if (S.tab === 'lookup' && S.cp && S.cp.card != null) {
    const n = S.cp.groups[S.cp.sec].length;
    if (key === 'ArrowRight' && S.cp.card < n - 1) { S.cp.card++; renderCountry(); }
    if (key === 'ArrowLeft' && S.cp.card > 0) { S.cp.card--; renderCountry(); }
  }
});

function boot() {
  paintThemeBtn();
  S.user = store('geometa_user') || '';
  $('userName').textContent = S.user || 'Đặt tên';
  if (S.user) loadBoot();
  showAbout(() => { if (!S.user) askName(true); });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
