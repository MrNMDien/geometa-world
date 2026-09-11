/**
 * Giao trinh v2. Noi dung nam trong cac file DATA-*.html do tools/build-data.cjs sinh ra
 * (JSON -> gzip -> base64 web-safe: chi co A-Z a-z 0-9 - _ nen khong bao gio dinh bay '//').
 * Sheet chi giu du lieu nguoi dung: tien do, ket qua, anh/chu da sua tay (card_edits).
 */
// Plonk It CHAN link anh goc (/images/x.png -> 403) nhung cho link da resize (/images/resize/<rong>/<chat luong>/x.png).
var IMG_PREFIX_ = { p: 'https://www.plonkit.net/images/resize/900/80/', d: 'https://lh3.googleusercontent.com/d/' };
var MAPS_PREFIX_ = 'https://maps.app.goo.gl/';

function readData_(name) {
  var b64 = HtmlService.createHtmlOutputFromFile(name).getContent().replace(/\s+/g, '');
  var blob = Utilities.newBlob(Utilities.base64DecodeWebSafe(b64), 'application/x-gzip');
  return JSON.parse(Utilities.ungzip(blob).getDataAsString('UTF-8'));
}

var INDEX_MEMO_ = null;
function getIndex_() {
  if (!INDEX_MEMO_) INDEX_MEMO_ = readData_('DATA-INDEX');
  return INDEX_MEMO_;
}

/** The cua 1 nuoc. Cache theo nuoc (moi nuoc < 100 KB); het cache thi giai nen ca chunk chua nuoc do. */
function getCountryCards_(code) {
  var idx = getIndex_();
  var cache = CacheService.getScriptCache();
  var key = 'cc_' + idx.version + '_' + code;
  var hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  var chunkName = idx.chunkOf[code];
  if (!chunkName) return [];
  var chunk = readData_(chunkName);
  var puts = {};
  Object.keys(chunk).forEach(function (c) {
    var s = JSON.stringify(chunk[c]);
    if (s.length < 95000) puts['cc_' + idx.version + '_' + c] = s;
  });
  try { cache.putAll(puts, 21600); } catch (e) {}
  return chunk[code] || [];
}

function expandImg_(u) {
  var m = String(u || '').match(/^([a-z]):(.*)$/);
  return m && IMG_PREFIX_[m[1]] ? IMG_PREFIX_[m[1]] + m[2] : toDirectImg_(u);
}

/** Chuan hoa 1 the ra dang client dung: mo rong link anh/Maps, ap ban sua tay. */
function expandCard_(k, edits) {
  var e = edits[k.id];
  var imgs = (e && e.images) ? e.images : (k.images || []);
  return {
    id: k.id, code: k.code, section: k.section, topic: k.topic, title: k.title,
    text: (e && e.text) ? e.text : k.text, scope: k.scope || '', uniqueness: k.uniqueness,
    weight: k.weight, level: k.level, region: k.region || '', rlat: k.rlat, rlng: k.rlng,
    confusable: k.confusable || [],
    images: imgs.map(function (im) {
      var m = String(im.m || '');
      return { url: expandImg_(im.u), maps: !m ? '' : /^https?:/.test(m) ? m : MAPS_PREFIX_ + m };
    })
  };
}

function getEdits_() {
  var out = {};
  sheetToObjects_('card_edits').forEach(function (r) {
    var images = null;
    if (r.images_json) { try { images = JSON.parse(r.images_json); } catch (e) {} }
    out[r.card_id] = { images: images, text: r.text || '' };
  });
  return out;
}

/** Du lieu khoi dong: lo trinh (khong kem noi dung the), danh ba nuoc, ket qua cua nguoi hoc. */
function getBoot(user) {
  var idx = getIndex_();
  var countries = {};
  Object.keys(idx.countries).forEach(function (c) {
    var x = idx.countries[c];
    countries[c] = { code: c, name_vi: x.name_vi, name_en: x.name_en, continent: x.continent,
      subregion: x.subregion, tier: x.tier, flag: x.flag, cards: x.cardCount, qf: x.qf || null };
  });
  return {
    version: idx.version,
    levels: idx.levels,
    countries: countries,
    results: getMyResults_(user),
    dueCount: countDue_(user),
    streak: streak_(user),
    hasMaps: !!getMapsKey()
  };
}

function findLesson_(lessonId) {
  var idx = getIndex_();
  for (var i = 0; i < idx.levels.length; i++) {
    var units = idx.levels[i].units;
    for (var j = 0; j < units.length; j++) {
      var ls = units[j].lessons;
      for (var k = 0; k < ls.length; k++) if (ls[k].id === lessonId) return ls[k];
    }
  }
  return null;
}

/** Mot bai hoc day du: the (theo thu tu bai), ho so cac nuoc lien quan. */
function getLesson(lessonId) {
  var lesson = findLesson_(lessonId);
  if (!lesson) throw new Error('Không tìm thấy bài ' + lessonId);
  var edits = getEdits_();
  var byCode = {};
  lesson.cards.forEach(function (id) {
    if (id.charAt(0) === '@') return;
    var code = id.replace(/-\d{3}$/, '');
    byCode[code] = byCode[code] || getCountryCards_(code);
  });
  var cards = lesson.cards.map(function (id) {
    if (id.charAt(0) === '@') return { id: id, profile: id.slice(1) };   // the gioi thieu nuoc (ban do vi tri)
    var code = id.replace(/-\d{3}$/, '');
    var k = byCode[code].filter(function (x) { return x.id === id; })[0];
    return k ? expandCard_(k, edits) : null;
  }).filter(Boolean);
  // bai 1 nuoc: kem danh sach MOI vung cua nuoc do de quiz doan vung co du dap an nhieu
  var allRegions = [];
  if ((lesson.countries || []).length === 1) {
    var seen = {};
    getCountryCards_(lesson.countries[0]).forEach(function (k) {
      if (k.region && !seen[k.region]) { seen[k.region] = true; allRegions.push(k.region); }
    });
  }
  return { lesson: lesson, cards: cards, countries: countryProfiles_(lesson.countries), allRegions: allRegions };
}

function countryProfiles_(codes) {
  var idx = getIndex_();
  var out = {};
  (codes || []).forEach(function (c) {
    var x = idx.countries[c];
    if (!x) return;
    out[c] = Object.assign({}, x, { summary_images: (x.summary_images || []).map(expandImg_) });
  });
  return out;
}

/** Tra cuu: ho so + toan bo the cua 1 nuoc. */
function getCountry(code) {
  var edits = getEdits_();
  return {
    country: countryProfiles_([code])[code],
    cards: getCountryCards_(code).map(function (k) { return expandCard_(k, edits); })
  };
}
