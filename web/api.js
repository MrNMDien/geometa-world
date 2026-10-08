// Lop du lieu cua ban web (Vercel + Supabase), thay cho google.script.run cua ban Apps Script.
// - Giao trinh: file JSON tinh trong /data (sinh boi tools/build-data.cjs).
// - Du lieu nguoi hoc: Supabase, chi qua cac ham RPC trong supabase/schema.sql.
// app.js van goi call('getBoot', ...) nhu cu; ham call() o day chuyen den dung cho.
(function () {
  const CFG = window.GEOMETA_CONFIG || {};
  const IMG = { p: 'https://www.plonkit.net/images/resize/900/80/', d: 'https://lh3.googleusercontent.com/d/' };
  const MAPS = 'https://maps.app.goo.gl/';

  // ---------- Supabase ----------
  async function rpc(fn, body) {
    const res = await fetch(CFG.supabaseUrl + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + CFG.supabaseKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error((data && (data.message || data.hint)) || ('Lỗi máy chủ ' + res.status));
    return data;
  }
  let editsP = null;   // sua tay anh/chu (card_edits) — doc 1 lan moi phien
  function edits() {
    if (!editsP) {
      editsP = fetch(CFG.supabaseUrl + '/rest/v1/card_edits?select=card_id,images,text', {
        headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + CFG.supabaseKey }
      }).then(r => r.ok ? r.json() : []).then(rows => {
        const m = {};
        (rows || []).forEach(r => { m[r.card_id] = { images: r.images || null, text: r.text || '' }; });
        return m;
      }).catch(() => ({}));
    }
    return editsP;
  }

  // ---------- giao trinh (JSON tinh) ----------
  let indexP = null;
  const chunkP = {};
  function index() {
    if (!indexP) indexP = fetch('data/index.json', { cache: 'no-cache' }).then(r => {
      if (!r.ok) throw new Error('Không tải được giáo trình (' + r.status + ')');
      return r.json();
    });
    return indexP;
  }
  async function countryCards(code) {
    const idx = await index();
    const name = idx.chunkOf[code];
    if (!name) return [];
    if (!chunkP[name]) chunkP[name] = fetch('data/' + name + '.json?v=' + idx.version).then(r => r.json());
    return (await chunkP[name])[code] || [];
  }
  const codeOf = id => String(id).replace(/-\d{3}$/, '');

  function expandImg(u) {
    const s = String(u || ''), m = s.match(/^([a-z]):(.*)$/);
    if (m && IMG[m[1]]) return IMG[m[1]] + m[2];
    const d = s.match(/drive\.google\.com\/file\/d\/([^/]+)/) || s.match(/drive\.google\.com\/.*[?&]id=([^&]+)/);
    return d ? 'https://drive.google.com/uc?export=view&id=' + d[1] : s;
  }
  function expandCard(k, ed) {
    const e = ed[k.id];
    const imgs = (e && e.images) ? e.images : (k.images || []);
    return {
      id: k.id, code: k.code, section: k.section, topic: k.topic, title: k.title,
      text: (e && e.text) ? e.text : k.text, scope: k.scope || '', uniqueness: k.uniqueness,
      weight: k.weight, level: k.level, region: k.region || '', rlat: k.rlat, rlng: k.rlng,
      confusable: k.confusable || [],
      images: imgs.map(im => {
        const m = String(im.m || '');
        return { url: expandImg(im.u), maps: !m ? '' : /^https?:/.test(m) ? m : MAPS + m };
      })
    };
  }
  async function profiles(codes) {
    const idx = await index(), out = {};
    (codes || []).forEach(c => {
      const x = idx.countries[c];
      if (x) out[c] = Object.assign({}, x, { summary_images: (x.summary_images || []).map(expandImg) });
    });
    return out;
  }
  async function findLesson(id) {
    const idx = await index();
    for (const lv of idx.levels) for (const u of lv.units) for (const l of u.lessons) if (l.id === id) return l;
    return null;
  }

  // ---------- che do Doan co (file tinh web/flags.json, KHONG can Supabase) ----------
  // De ngoai web/data vi tools/build-data.cjs xoa sach *.json trong web/data moi lan dung giao trinh.
  let flagsP = null;
  function flagData() {
    if (!flagsP) flagsP = fetch('flags.json').then(r => {
      if (!r.ok) throw new Error('Không tải được dữ liệu cờ (' + r.status + ')');
      return r.json();
    }).catch(e => { flagsP = null; throw e; });
    return flagsP;
  }
  // ---- che do NHAP TAY: cham ten nuoc go vao ----
  // So sau khi bo dau + chu thuong + bo dau cau/khoang trang ("Viet Nam" = "vietnam" = "Việt Nam"),
  // "St." = "Saint", bo tu noi (va/and/the/of) va "quan dao/islands" (Solomon = Quần đảo Solomon).
  // KHONG bo "cong hoa": Dominica (DM) != Cong hoa Dominica (DO).
  const NAME_STOP = new Set(['va', 'and', 'the', 'of', 'quan', 'dao', 'islands', 'island']);
  function normName(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u0111\u0110]/g, 'd')
      .toLowerCase().replace(/&/g, ' va ').replace(/\bst\b\.?/g, 'saint')
      .split(/[^a-z0-9]+/).filter(w => w && !NAME_STOP.has(w)).join('');
  }
  // Ten nhan duoc cho moi nuoc = ten tren nut (n) + ten goi khac (a) trong flags.json.
  // Khong ten nao duoc trung giua 2 nuoc — tools/check-web-flags.cjs chan tu du lieu.
  let acceptMap = null;
  function acceptOf(d) {
    if (!acceptMap) {
      acceptMap = {};
      d.flags.forEach(f => { acceptMap[f.c] = [...new Set([f.n, f.e].concat(f.a || []).map(normName).filter(Boolean))]; });
    }
    return acceptMap;
  }
  window.flagNorm = normName;
  // Ten nuoc hien tren TOAN web: "Spain (Tây Ban Nha)". Hai ten nhu nhau (Canada, Peru, Solomon Islands =
  // Quần đảo Solomon...) thi chi hien 1. Thieu ten tieng Anh thi hien tieng Viet.
  function countryLabel(en, vi) {
    if (!en || !vi) return vi || en || '';
    return normName(en) === normName(vi) ? en : en + ' (' + vi + ')';
  }
  window.countryLabel = countryLabel;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // 1 la co + 4 ten nuoc. recent = ma vua hoi (client giu) -> khong lap trong vai man lien tiep.
  // Dap an nhieu: co DE NHAM truoc -> cung chau luc -> con lai.
  function flagQuestion(d, recent) {
    const rows = d.flags, by = {};
    rows.forEach(f => { by[f.c] = f; });
    const skip = new Set(recent || []);
    let pool = rows.filter(f => !skip.has(f.c));
    if (pool.length < 4) pool = rows;
    const a = pool[Math.floor(Math.random() * pool.length)];
    const seen = new Set([a.c]), picked = [];
    const take = list => shuffle(list).forEach(c => {
      if (picked.length < 3 && by[c] && !seen.has(c)) { seen.add(c); picked.push(c); }
    });
    take(d.lookalike.filter(p => p[0] === a.c || p[1] === a.c).map(p => p[0] === a.c ? p[1] : p[0]));
    take(rows.filter(f => f.r === a.r).map(f => f.c));
    take(rows.map(f => f.c));
    return {
      ans: a.c, name: countryLabel(a.e, a.n), region: a.r, tip: a.t, accept: acceptOf(d)[a.c],
      img: 'https://flagcdn.com/w640/' + a.c.toLowerCase() + '.png',
      opts: shuffle([a.c].concat(picked)).map(c => ({ code: c, name: countryLabel(by[c].e, by[c].n) }))
    };
  }

  // ---------- cac "ham may chu" ma app.js goi ----------
  const API = {
    async getBoot(user) {
      // Giao trinh la file tinh, KHONG phu thuoc Supabase: Supabase loi (goi mien phi tu dung sau 7 ngay
      // khong dung) thi van mo duoc bai, chi bao chua luu duoc tien do (dbDown). Truoc day Promise.all
      // de 1 loi Supabase lam trang ca trang ("Failed to fetch", 08/10/2026).
      let dbDown = '';
      const [idx, st] = await Promise.all([index(), user ? rpc('get_user_state', { p_user: user }).catch(e => { dbDown = e.message || String(e); return null; }) : null]);
      const countries = {};
      Object.keys(idx.countries).forEach(c => {
        const x = idx.countries[c];
        countries[c] = { code: c, name_vi: x.name_vi, name_en: x.name_en, continent: x.continent,
          subregion: x.subregion, tier: x.tier, flag: x.flag, cards: x.cardCount, qf: x.qf || null };
      });
      return {
        version: idx.version, levels: idx.levels, countries,
        results: (st && st.results) || {}, dueCount: (st && st.dueCount) || 0,
        streak: (st && st.streak) || { days: 0, today: false }, hasMaps: false, dbDown
      };
    },
    async getLesson(id) {
      const lesson = await findLesson(id);
      if (!lesson) throw new Error('Không tìm thấy bài ' + id);
      const ed = await edits();
      const codes = [...new Set(lesson.cards.filter(x => x[0] !== '@').map(codeOf))];
      const byCode = {};
      await Promise.all(codes.map(async c => { byCode[c] = await countryCards(c); }));
      const cards = lesson.cards.map(id => {
        if (id[0] === '@') return { id, profile: id.slice(1) };   // the gioi thieu nuoc (ban do vi tri)
        const k = (byCode[codeOf(id)] || []).find(x => x.id === id);
        return k ? expandCard(k, ed) : null;
      }).filter(Boolean);
      // bai 1 nuoc: kem MOI vung cua nuoc do de quiz doan vung du dap an
      let allRegions = [];
      if ((lesson.countries || []).length === 1) {
        allRegions = [...new Set((await countryCards(lesson.countries[0])).map(k => k.region).filter(Boolean))];
      }
      return { lesson, cards, countries: await profiles(lesson.countries), allRegions };
    },
    async getCountry(code) {
      const [ed, cards, prof] = await Promise.all([edits(), countryCards(code), profiles([code])]);
      return { country: prof[code], cards: cards.map(k => expandCard(k, ed)) };
    },
    async getReview(user) {
      const due = await rpc('get_due', { p_user: user }) || [];
      const ed = await edits();
      const codes = [...new Set(due.map(r => codeOf(r.card_id)))];
      const byCode = {};
      await Promise.all(codes.map(async c => { byCode[c] = await countryCards(c); }));
      const cards = due.map(r => {
        const k = (byCode[codeOf(r.card_id)] || []).find(x => x.id === r.card_id);
        if (!k) return null;
        const c = expandCard(k, ed);
        c.box = r.box;
        return c;
      }).filter(Boolean);
      return { cards, countries: await profiles(codes) };
    },
    async saveLessonResult(user, lessonId, r) {
      const st = await rpc('save_lesson_result', {
        p_user: user, p_lesson: lessonId, p_quiz: r.quiz || 0, p_quiz_total: r.quizTotal || 0,
        p_sv: r.sv || 0, p_sv_total: r.svTotal || 0, p_cards: r.cards || [], p_wrong: r.wrongCards || [],
        p_seconds: Math.round(r.seconds || 0)
      });
      return { result: (st.results || {})[lessonId] || null, dueCount: st.dueCount, streak: st.streak };
    },
    rateCard(user, cardId, result, seconds) {
      return rpc('rate_card', { p_user: user, p_card: cardId, p_result: result, p_seconds: Math.round(seconds || 0) });
    },
    getLeaderboard(user) { return rpc('get_leaderboard', { p_user: user || '' }); },
    async makeFlagQuestion(recent) { return flagQuestion(await flagData(), recent); },
    // Street View can Google Maps API key — ban web chua bat
    async getSvTest() { return { items: [], error: 'Chưa bật Street View.' }; },
    async getMapsScriptUrl() { return ''; }
  };

  window.call = function (fn, ...args) {
    if (!API[fn]) return Promise.reject(new Error('Không có chức năng ' + fn));
    return API[fn](...args);
  };
})();
