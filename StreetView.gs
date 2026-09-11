/**
 * Bai test Street View cuoi bai hoc.
 * Nguon anh: link Google Maps (maps.app.goo.gl) di kem moi anh trong the - tro dung panorama
 * co manh moi. Giai link ngan 1 lan roi cache vao sheet `panos` (Google cho phep cache pano id).
 * Tinh phi: moi cau = 1 luot Dynamic Street View (5.000 luot mien phi/thang). Giai link ngan khong ton phi Maps.
 */
var SV_QUESTIONS_ = 5;

function getMapsScriptUrl() {
  var key = getMapsKey();
  if (!key) return '';
  return 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(key) + '&v=weekly&callback=onMapsReady';
}

/** Tach pano id / toa do / huong nhin tu URL Google Maps day du. Chi nhan anh chinh thuc cua Google (!2e0). */
function parseMapsUrl_(url) {
  var s = decodeURIComponent(String(url || ''));
  var at = s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  var pano = s.match(/!1s([A-Za-z0-9_-]{10,})!2e0/);
  if (!at || !pano) return null;
  var h = s.match(/,(\d+(?:\.\d+)?)h/), t = s.match(/,(\d+(?:\.\d+)?)t/);
  return {
    pano: pano[1], lat: Number(at[1]), lng: Number(at[2]),
    heading: h ? Number(h[1]) : 0,
    pitch: t ? 90 - Number(t[1]) : 0   // URL Maps: 90t = nhin ngang; pitch API: duong = ngang len
  };
}

function resolveShortLink_(shortId) {
  try {
    var res = UrlFetchApp.fetch(MAPS_PREFIX_ + shortId, { followRedirects: false, muteHttpExceptions: true });
    var loc = res.getHeaders()['Location'] || res.getHeaders()['location'] || '';
    return parseMapsUrl_(loc);
  } catch (e) {
    return null;
  }
}

/** Doc/ghi cache panos: key = ma link ngan. status: ok | none. */
function panoCache_() {
  var map = {};
  sheetToObjects_('panos').forEach(function (r) { map[r.key] = r; });
  return map;
}

/**
 * 5 cau hoi Street View cho 1 bai. Moi cau: panorama + dap an (ma nuoc, hoac ten vung voi bai doan vung).
 * Lua chon dap an do client dung (giong quiz) nen o day chi tra dap an + card id.
 */
function getSvTest(lessonId) {
  if (!getMapsKey()) return { error: 'Chưa có MAPS_API_KEY — xem spec mục 9.' };
  var data = getLesson(lessonId);
  var cache = panoCache_();
  var candidates = [];
  var cards = data.cards.filter(function (c) { return c.code && !/^XX/.test(c.code); });
  // bai kien thuc chung (Cap 1): the khong gan nuoc -> thu suc voi anh cua 8 nuoc hay gap chon ngau nhien
  var world = !cards.length && data.cards.length > 0, usedCodes = {};
  if (world) cards = worldSvCards_(8);
  cards.forEach(function (c) {
    c.images.forEach(function (im) {
      var m = im.maps && im.maps.match(/maps\.app\.goo\.gl\/(.+)$/);   // link cu goo.gl/maps/... khong giai duoc -> bo
      if (m) candidates.push({ card: c, short: m[1] });
    });
  });
  shuffle_(candidates);

  var out = [], usedCards = {}, newRows = [], tries = 0;
  for (var i = 0; i < candidates.length && out.length < SV_QUESTIONS_ && tries < 20; i++) {
    var x = candidates[i];
    if (usedCards[x.card.id] || (world && usedCodes[x.card.code])) continue;
    var hit = cache[x.short], p = null;
    if (hit) {
      if (hit.status !== 'ok') continue;
      p = { pano: hit.pano, lat: Number(hit.lat), lng: Number(hit.lng), heading: Number(hit.heading), pitch: Number(hit.pitch) };
    } else {
      tries++;
      p = resolveShortLink_(x.short);
      newRows.push(p ? [x.short, p.pano, p.lat, p.lng, p.heading, p.pitch, 'ok', new Date()]
                     : [x.short, '', '', '', '', '', 'none', new Date()]);
      if (!p) continue;
    }
    usedCards[x.card.id] = true;
    usedCodes[x.card.code] = true;
    out.push({ cardId: x.card.id, code: x.card.code, region: x.card.region, title: x.card.title, confusable: x.card.confusable || [], pano: p });
  }
  if (newRows.length) {
    var sh = sheet_('panos');
    sh.getRange(sh.getLastRow() + 1, 1, newRows.length, 8).setValues(newRows);
  }
  return { items: out };
}

function worldSvCards_(n) {
  var idx = getIndex_(), edits = getEdits_();
  var codes = Object.keys(idx.countries).filter(function (c) { return !/^XX/.test(c) && idx.countries[c].tier >= 3; });
  var out = [];
  shuffle_(codes).slice(0, n).forEach(function (code) {
    getCountryCards_(code).forEach(function (k) {
      if (k.level <= 3 && (k.images || []).some(function (im) { return im.m; })) out.push(expandCard_(k, edits));
    });
  });
  return out;
}

function shuffle_(a) {
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
