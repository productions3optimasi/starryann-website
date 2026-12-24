/* StarryAnn Studio: tab PEMASUKAN. Tidak menyimpan angka sendiri: semuanya dihitung dari order di tab ANTRIAN.
   Uang dihitung di bulan saat diterima (pilihan Annie, 24 Des 2026). */
(function () {
  "use strict";
  var S = window.STUDIO, esc = S.esc;
  var $ = function (s) { return document.querySelector(s); };
  var MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var SERVICES = { "illustration": "Anime Illustration", "eye-banner": "Eye Banner", "live2d": "Live2D Model", "chibi-live2d": "Chibi Live2D Model", "other": "Lainnya" };
  var orders = [], rate = 0, year = "";

  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function wib(iso) { return iso ? new Date(Date.parse(iso) + 7 * 36e5).toISOString().slice(0, 10) : ""; }
  /* orders written before payment dates existed count on the day they were noted */
  S.payDates = function (o) {
    return { d1: o.d1 || (o.paid === "half" ? wib(o.created) : ""), d2: o.d2 || (o.paid === "full" ? wib(o.created) : "") };
  };
  /* in cents, so adding never drifts; the first half is rounded like in paypal.js */
  function payments(o) {
    var all = Math.round(o.price * 100), half = Math.round(all / 2), d = S.payDates(o);
    if (o.paid === "none") return [];
    if (o.paid === "half") return [{ day: d.d1, sum: half }];
    return d.d1 ? [{ day: d.d1, sum: half }, { day: d.d2, sum: all - half }] : [{ day: d.d2, sum: all }];
  }
  S.payments = payments;

  function usd(c) { return "$" + (c / 100).toLocaleString("en-US", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 }); }
  function idr(c) { return "Rp" + Math.round(c / 100 * rate).toLocaleString("id-ID"); }
  function both(c) { return usd(c) + (rate ? "<small>± " + idr(c) + "</small>" : ""); }
  function table(head, rows) {
    return '<table class="p-table"><tr>' + head.map(function (h, i) { return "<th" + (i ? ' class="n"' : "") + ">" + h + "</th>"; }).join("") + "</tr>" +
      rows.map(function (r) { return "<tr" + (r.cls ? ' class="' + r.cls + '"' : "") + ">" + r.cells.map(function (c, i) { return "<td" + (i ? ' class="n"' : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
  }
  function money(c) { return rate ? [usd(c), idr(c)] : [usd(c)]; }
  var headMoney = function () { return rate ? ["USD", "± Rupiah"] : ["USD"]; };

  function draw() {
    var now = today(), list = orders.filter(function (o) { return !o.fresh; });
    var paid = list.flatMap(function (o) { return payments(o).map(function (p) { return { day: p.day, sum: p.sum, order: o }; }); });
    var sum = function (l) { return l.reduce(function (t, p) { return t + p.sum; }, 0); };
    var years = Array.from(new Set(paid.map(function (p) { return p.day.slice(0, 4); }).concat(now.slice(0, 4)))).sort().reverse();
    if (years.indexOf(year) < 0) year = now.slice(0, 4);
    $("#p-year").innerHTML = years.map(function (y) { return "<option" + (y === year ? " selected" : "") + ">" + y + "</option>"; }).join("");
    var inYear = paid.filter(function (p) { return p.day.slice(0, 4) === year; });

    var owed = list.map(function (o) { return { order: o, sum: Math.round(o.price * 100) - sum(payments(o)) }; }).filter(function (x) { return x.sum > 0; });
    $("[data-p-sum]").innerHTML = [
      ["Bulan ini (" + MONTHS[Number(now.slice(5, 7)) - 1] + ")", sum(paid.filter(function (p) { return p.day.slice(0, 7) === now.slice(0, 7); }))],
      ["Sepanjang " + year, sum(inYear)],
      ["Belum dibayar klien", sum(owed)]
    ].map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + both(x[1]) + "</dd></div>"; }).join("");

    var rows = MONTHS.map(function (m, i) {
      var l = inYear.filter(function (p) { return Number(p.day.slice(5, 7)) === i + 1; });
      return { cls: l.length ? "" : "zero", cells: [m, l.length].concat(money(sum(l))) };
    });
    rows.push({ cls: "total", cells: ["Total " + year, inYear.length].concat(money(sum(inYear))) });
    $("[data-p-months]").innerHTML = table(["Bulan", "Pembayaran"].concat(headMoney()), rows);

    var by = Object.keys(SERVICES).map(function (k) {
      var l = inYear.filter(function (p) { return p.order.service === k; });
      return { name: SERVICES[k], n: new Set(l.map(function (p) { return p.order.id; })).size, sum: sum(l) };
    }).filter(function (s) { return s.n; }).sort(function (a, b) { return b.sum - a.sum; });
    $("[data-p-services]").innerHTML = by.length ? table(["Layanan", "Order"].concat(headMoney()), by.map(function (s) { return { cells: [s.name, s.n].concat(money(s.sum)) }; }))
      : '<p class="hint">Belum ada pembayaran di tahun ' + year + ".</p>";

    $("[data-p-unpaid]").innerHTML = owed.length ? table(["Klien", "Tahap"].concat(rate ? ["Sisa USD", "± Rupiah"] : ["Sisa USD"]), owed.map(function (x) {
      return { cells: [esc(x.order.client) + " (" + SERVICES[x.order.service] + ")", x.order.stage.toUpperCase()].concat(money(x.sum)) };
    })) : '<p class="hint">Semua order sudah lunas.</p>';
  }

  document.addEventListener("studio:orders", function (e) {
    if (e.detail.error) { $("[data-p-months]").innerHTML = '<p class="hint">Belum bisa dimuat: ' + esc(e.detail.error) + "</p>"; return; }
    orders = e.detail.orders; rate = e.detail.rate; $("#p-rate").value = rate || ""; draw();
  });
  $("#p-year").addEventListener("change", function () { year = this.value; draw(); });
  $("[data-p-rate]").addEventListener("submit", function (e) {
    e.preventDefault();
    var i = $("#p-rate");
    if (!i.checkValidity()) { S.msg("Kurs belum benar. Isi angka bulat tanpa titik, misalnya 16000.", "bad"); scrollTo({ top: 0, behavior: "smooth" }); return; }
    S.sendOrder({ op: "rate", rate: Number(i.value || 0) }).then(function () { S.msg(rate ? "Kurs tersimpan." : "Rupiah tidak ditampilkan lagi.", "good"); })
      .catch(function (x) { S.msg("Belum tersimpan: " + x.message, "bad"); });
  });
})();
