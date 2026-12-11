/**
 * Google Apps Script untuk form ulasan StarryAnn.
 * Dipasang Annie sendiri di Google Sheet "StarryAnn Reviews" (Extensions > Apps Script), lalu
 * diterbitkan sebagai web app (Execute as: Me, Who has access: Anyone). Langkahnya dipandu di Tahap 4.
 * Baris pertama sheet: time | rating | name | text | approved
 * Ulasan baru masuk dengan approved = FALSE. Centang kolom approved untuk menampilkannya di web.
 */
var SHEET_NAME = "Reviews";

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(["time", "rating", "name", "text", "approved"]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// Teks yang diawali = + - @ bisa dibaca Sheet sebagai rumus, jadi diberi tanda kutip di depan.
function plain_(v, max) {
  var s = String(v || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.website) return json_({ ok: true });            // kolom jebakan terisi: bot, diabaikan
  var rating = parseInt(p.rating, 10);
  var text = plain_(p.text, 600);
  if (!(rating >= 1 && rating <= 5) || text.length < 10) return json_({ ok: false });
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = sheet_();
    sh.appendRow([new Date(), rating, plain_(p.name, 40), text, false]);
    // checkbox only in the new row, so empty rows below never count as filled
    sh.getRange(sh.getLastRow(), 5).insertCheckboxes();
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

function doGet(e) {
  var rows = sheet_().getDataRange().getValues().slice(1);
  var approved = rows.filter(function (r) { return r[4] === true; }).map(function (r) {
    return { time: r[0], rating: r[1], name: String(r[2]).replace(/^'/, ""), text: String(r[3]).replace(/^'/, "") };
  });
  return json_(approved);
}
