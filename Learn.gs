/**
 * Tien do hoc theo TEN nguoi hoc (nhap lan dau, trinh duyet nho).
 * Web app mo cho "bat ky ai" nen khong co email - ten la khoa duy nhat.
 * learn_progress: 1 dong / (nguoi, the) - hop Leitner 1..5 va ngay on lai.
 * learn_results : 1 dong / lan lam xong bai.
 */
var LEITNER_DAYS_ = [0, 1, 3, 7, 16, 35];   // index = hop

function userKey_(user) {
  var u = boDau(String(user || '').trim()).replace(/\s+/g, ' ');
  if (!u) throw new Error('Chưa nhập tên người học.');
  return u.slice(0, 40);
}

function sheet_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error('Thiếu sheet "' + name + '" — chạy setupV2() trong Apps Script editor.');
  return sh;
}

function getMyResults_(user) {
  if (!user) return {};
  var key = userKey_(user), out = {};
  sheetToObjects_('learn_results').forEach(function (r) {
    if (r.user !== key) return;
    var pct = (Number(r.quiz) + Number(r.sv)) / Math.max(1, Number(r.quiz_total) + Number(r.sv_total));
    var prev = out[r.lesson_id];
    if (!prev || pct > prev.pct) out[r.lesson_id] = { pct: Math.round(pct * 100), quiz: r.quiz, quiz_total: r.quiz_total, sv: r.sv, sv_total: r.sv_total };
  });
  return out;
}

/** Chuoi ngay hoc lien tiep (tinh ca hom nay neu da hoc; neu hom nay chua hoc thi tinh den hom qua). */
function streak_(user) {
  if (!user) return { days: 0, today: false };
  var key = userKey_(user), tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh', seen = {};
  var day = function (d) { return Utilities.formatDate(new Date(d), tz, 'yyyy-MM-dd'); };
  sheetToObjects_('learn_results').forEach(function (r) { if (r.user === key && r.date) seen[day(r.date)] = true; });
  var cur = new Date(), today = !!seen[day(cur)], n = 0;
  if (!today) cur.setDate(cur.getDate() - 1);
  while (seen[day(cur)]) { n++; cur.setDate(cur.getDate() - 1); }
  return { days: n, today: today };
}

function countDue_(user) {
  if (!user) return 0;
  var key = userKey_(user), now = new Date(), n = 0;
  sheetToObjects_('learn_progress').forEach(function (r) {
    if (r.user === key && r.due && new Date(r.due) <= now) n++;
  });
  return n;
}

/**
 * Ghi ket qua 1 bai + day cac the vao lich on:
 * the tra loi sai -> hop 1 (on ngay mai); the con lai cua bai -> it nhat hop 2.
 */
function saveLessonResult(user, lessonId, r) {
  var key = userKey_(user);
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    sheet_('learn_results').appendRow([key, lessonId, r.quiz || 0, r.quizTotal || 0, r.sv || 0, r.svTotal || 0, new Date()]);
    logTime_(user, r.seconds, 'bài', lessonId);
    var wrong = {};
    (r.wrongCards || []).forEach(function (id) { wrong[id] = true; });
    var updates = {};
    (r.cards || []).forEach(function (id) { updates[id] = wrong[id] ? 'chưa' : 'bài'; });
    applyRatings_(key, updates);
  } finally {
    lock.releaseLock();
  }
  return { result: getMyResults_(user)[lessonId] || null, dueCount: countDue_(user), streak: streak_(user) };
}

/** Tu cham o tab On tap: 'thuộc' len 1 hop, 'lơ mơ' giu, 'chưa' ve hop 1. */
function rateCard(user, cardId, result, seconds) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var u = {}; u[cardId] = result;
    applyRatings_(userKey_(user), u);
    logTime_(user, seconds, 'ôn', '');
  } finally {
    lock.releaseLock();
  }
}

function applyRatings_(key, updates) {
  var sh = sheet_('learn_progress');
  var values = sh.getDataRange().getValues();
  var rowOf = {};
  for (var i = 1; i < values.length; i++) if (values[i][0] === key) rowOf[values[i][1]] = i;
  var now = new Date(), appends = [];
  Object.keys(updates).forEach(function (id) {
    var res = updates[id];
    var i = rowOf[id];
    var box = i ? Number(values[i][2]) || 1 : 1;
    var seen = i ? Number(values[i][4]) || 0 : 0;
    var correct = i ? Number(values[i][5]) || 0 : 0;
    if (res === 'thuộc') { box = Math.min(box + 1, 5); correct++; }
    else if (res === 'chưa') { box = 1; }
    else if (res === 'bài') { box = Math.max(box, 2); correct++; }
    seen++;
    var due = new Date(now); due.setDate(due.getDate() + LEITNER_DAYS_[box]);
    var row = [key, id, box, due, seen, correct, now];
    if (i) values[i] = row; else appends.push(row);
  });
  if (values.length > 1) sh.getRange(2, 1, values.length - 1, 7).setValues(values.slice(1).map(function (r) { return r.slice(0, 7); }));
  if (appends.length) sh.getRange(sh.getLastRow() + 1, 1, appends.length, 7).setValues(appends);
}

/** The den han on (toi da 20), the o hop thap truoc. */
function getReview(user) {
  var key = userKey_(user), now = new Date();
  var due = sheetToObjects_('learn_progress')
    .filter(function (r) { return r.user === key && r.due && new Date(r.due) <= now; })
    .sort(function (a, b) { return Number(a.box) - Number(b.box) || new Date(a.due) - new Date(b.due); })
    .slice(0, 20);
  var edits = getEdits_(), cache = {}, codes = {};
  var cards = due.map(function (r) {
    var code = String(r.card_id).replace(/-\d{3}$/, '');
    cache[code] = cache[code] || getCountryCards_(code);
    codes[code] = true;
    var k = cache[code].filter(function (x) { return x.id === r.card_id; })[0];
    if (!k) return null;
    var c = expandCard_(k, edits);
    c.box = Number(r.box);
    return c;
  }).filter(Boolean);
  return { cards: cards, countries: countryProfiles_(Object.keys(codes)) };
}
