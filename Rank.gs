/**
 * Thoi gian hoc + bang xep hang.
 * Sheet learn_time tu tao khi can (khong bat user chay lai setupV2):
 *   user (khoa bo dau) | name (ten hien thi) | date | seconds | kind (bài / ôn) | lesson_id
 */
var TIME_HEADERS_ = ['user', 'name', 'date', 'seconds', 'kind', 'lesson_id'];
var MAX_SECONDS_ = { 'bài': 1800, 'ôn': 180 };   // chan so ao khi quen tab mo

function timeSheet_() { return ensureSheet_('learn_time', TIME_HEADERS_); }

function logTime_(user, seconds, kind, lessonId) {
  var s = Math.round(Math.min(Number(seconds) || 0, MAX_SECONDS_[kind] || 600));
  if (s < 3) return;
  timeSheet_().appendRow([userKey_(user), String(user).trim().slice(0, 40), new Date(), s, kind, lessonId || '']);
}

/** Bang xep hang: moi nguoi 1 dong. Tuan = 7 ngay gan nhat. */
function getLeaderboard(user) {
  var me = user ? userKey_(user) : '';
  var weekAgo = new Date(Date.now() - 7 * 864e5);
  var tz = Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh';
  var day = function (d) { return Utilities.formatDate(new Date(d), tz, 'yyyy-MM-dd'); };
  var P = {};
  var get = function (k) {
    return P[k] || (P[k] = { key: k, name: k, lessons: {}, lessons7: {}, seconds: 0, seconds7: 0, days: {}, pct: 0, n: 0 });
  };

  sheetToObjects_('learn_results').forEach(function (r) {
    if (!r.user) return;
    var p = get(r.user), d = new Date(r.date);
    p.lessons[r.lesson_id] = true;
    if (d >= weekAgo) p.lessons7[r.lesson_id] = true;
    p.days[day(d)] = true;
    var tot = Number(r.quiz_total) + Number(r.sv_total);
    if (tot) { p.pct += (Number(r.quiz) + Number(r.sv)) / tot; p.n++; }
  });
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName('learn_time')) {
    sheetToObjects_('learn_time').forEach(function (r) {
      if (!r.user) return;
      var p = get(r.user), s = Number(r.seconds) || 0, d = new Date(r.date);
      p.seconds += s;
      if (d >= weekAgo) p.seconds7 += s;
      if (r.name) p.name = r.name;
      p.days[day(d)] = true;
    });
  }

  return Object.keys(P).map(function (k) {
    var p = P[k], cur = new Date(), streak = 0;
    if (!p.days[day(cur)]) cur.setDate(cur.getDate() - 1);
    while (p.days[day(cur)]) { streak++; cur.setDate(cur.getDate() - 1); }
    return {
      name: p.name, me: k === me,
      lessons: Object.keys(p.lessons).length, lessons7: Object.keys(p.lessons7).length,
      seconds: p.seconds, seconds7: p.seconds7, streak: streak,
      avg: p.n ? Math.round(p.pct / p.n * 100) : 0
    };
  });
}
