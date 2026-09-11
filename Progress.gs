var INTERVALS = [0, 1, 3, 7, 16, 35];   // index = box

function saveProgress(iso, result) {      // result: 'thuộc' | 'lơ mơ' | 'chưa'
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var email = getUserEmail();
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('progress');
    var rows = sh.getDataRange().getValues();

    var rowIndex = -1, box = 1, seen = 0, correct = 0, lastWrongAs = '';
    for (var i = 1; i < rows.length; i++) {
      if (rows[i][0] === email && rows[i][1] === iso) {
        rowIndex = i + 1;
        box = rows[i][2] || 1;
        seen = rows[i][4] || 0;
        correct = rows[i][5] || 0;
        lastWrongAs = rows[i][6] || '';
        break;
      }
    }

    if (result === 'thuộc')      { box = Math.min(box + 1, 5); correct++; }
    else if (result === 'chưa')  { box = 1; }
    // 'lơ mơ' giu nguyen box

    seen++;
    var due = new Date();
    due.setDate(due.getDate() + INTERVALS[box]);

    var row = [email, iso, box, due, seen, correct, lastWrongAs, new Date()];
    if (rowIndex > 0) {
      sh.getRange(rowIndex, 1, 1, row.length).setValues([row]);
    } else {
      sh.appendRow(row);
    }
  } finally {
    lock.releaseLock();
  }
}

/** Goi khi tra loi sai o quiz - ghi lai nuoc da chon nham (muc 4.4). */
function saveWrongAnswer(correctIso, chosenIso) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var email = getUserEmail();
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('progress');
    var rows = sh.getDataRange().getValues();

    var rowIndex = -1, box = 1, seen = 0, correct = 0;
    for (var i = 1; i < rows.length; i++) {
      if (rows[i][0] === email && rows[i][1] === correctIso) {
        rowIndex = i + 1;
        box = rows[i][2] || 1;
        seen = rows[i][4] || 0;
        correct = rows[i][5] || 0;
        break;
      }
    }

    seen++;
    var due = new Date();
    due.setDate(due.getDate() + INTERVALS[1]);  // sai o quiz -> box ve 1

    var row = [email, correctIso, 1, due, seen, correct, chosenIso, new Date()];
    if (rowIndex > 0) {
      sh.getRange(rowIndex, 1, 1, row.length).setValues([row]);
    } else {
      sh.appendRow(row);
    }
  } finally {
    lock.releaseLock();
  }
}
