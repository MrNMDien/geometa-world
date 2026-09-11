function sheetToObjects_(sheetName) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sh) return [];
  var values = sh.getDataRange().getValues();      // doc MOT lan
  var headers = values.shift();
  return values
    .filter(function (r) { return r[0] !== ''; })  // bo dong trong
    .map(function (row) {
      var o = {};
      headers.forEach(function (h, i) { o[h] = row[i]; });
      return o;
    });
}

/** Tra toan bo dataset. Cache theo vung vi moi khoa cache toi da 100 KB. */
function getDataset() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('dataset_v1');
  if (hit) return JSON.parse(hit);

  var data = {
    countries:  sheetToObjects_('countries'),
    clues:      sheetToObjects_('clues'),
    confusions: sheetToObjects_('confusions')
  };

  var json = JSON.stringify(data);
  if (json.length < 100000) {
    cache.put('dataset_v1', json, 21600);            // 6 gio
  }
  return data;
}

/** Goi sau khi sua Sheet de nap lai ngay. */
function clearCache() {
  CacheService.getScriptCache().remove('dataset_v1');
}

/**
 * Danh muc bai hoc (module 5). Sheet `lessons` (neu co dong) di TRUOC;
 * moi nuoc trong `countries` con thieu 1 bai kind='nuoc' thi tu sinh them,
 * de v1 dung duoc ngay ma khong bat phai go tay sheet lessons truoc.
 */
function getLessons() {
  var manual = sheetToObjects_('lessons');
  var countries = getDataset().countries;
  var haveCountryLesson = {};
  manual.forEach(function (l) {
    if (l.kind === 'nước') haveCountryLesson[l.scope_key] = true;
  });

  var auto = countries
    .filter(function (c) { return !haveCountryLesson[c.iso]; })
    .map(function (c) {
      return {
        lesson_id: 'L-' + c.iso,
        title: c.name_vi + ' — toàn tập',
        kind: 'nước',
        scope_key: c.iso,
        layer: '1',
        est_cards: null,
        prereq: '',
        order: 100 - (Number(c.frequency) || 0)
      };
    });

  return manual.concat(auto).sort(function (a, b) {
    return (Number(a.order) || 0) - (Number(b.order) || 0);
  });
}

/** Tien do cua nguoi dang dang nhap, key theo iso. */
function getMyProgress() {
  var email = getUserEmail();
  var rows = sheetToObjects_('progress');
  var out = {};
  rows.forEach(function (r) {
    if (r.email === email) out[r.iso] = r;
  });
  return out;
}

/**
 * Bo the cho mot bai (kind='nước' -> scope_key la iso).
 * Uu tien due<=hom nay, sap theo frequency giam dan; toi da 20 the (muc 5).
 */
function getStudyDeck(scopeKey) {
  var d = getDataset();
  var progress = getMyProgress();
  var today = new Date();
  today.setHours(0, 0, 0, 0);

  var pool = d.countries.filter(function (c) { return c.iso === scopeKey; });

  return pool
    .map(function (c) {
      var p = progress[c.iso];
      var due = p && p.due ? new Date(p.due) : null;
      return {
        country: c,
        clues: d.clues
          .filter(function (x) { return x.iso === c.iso; })
          .map(function (x) { return Object.assign({}, x, { image_url: toDirectImg_(x.image_url) }); }),
        confusions: d.confusions.filter(function (x) {
          return x.iso_a === c.iso || x.iso_b === c.iso;
        }),
        box: p ? Number(p.box) : 0,
        due: due
      };
    })
    .sort(function (a, b) {
      var aDue = a.due && a.due <= today ? 0 : 1;
      var bDue = b.due && b.due <= today ? 0 : 1;
      if (aDue !== bDue) return aDue - bDue;
      return (Number(b.country.frequency) || 0) - (Number(a.country.frequency) || 0);
    })
    .slice(0, 20);
}
