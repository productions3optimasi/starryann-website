/* StarryAnn Studio: tab ANTRIAN. Order disimpan di penyimpanan pribadi Cloudflare (worker/antrian.js), bukan di GitHub.
   Tiap perubahan langsung tersimpan, jadi tidak ada tombol SIMPAN & TAYANGKAN di sini. */
(function () {
  "use strict";
  var S = window.STUDIO, esc = S.esc;
  var $ = function (s) { return document.querySelector(s); };
  var STAGES = [["queue", "QUEUE"], ["wip", "WIP"], ["done", "DONE"]];
  var SERVICES = { "illustration": "Anime Illustration", "eye-banner": "Eye Banner", "live2d": "Live2D Model", "chibi-live2d": "Chibi Live2D Model", "other": "Lainnya" };
  var PAID = { none: "belum bayar", half: "sudah 50%", full: "lunas" };
  var orders = [], rate = 0, showAll = false, busy = false, editing = null, loaded = false;

  function no(id) { return "ANN-" + String(id).padStart(3, "0"); } /* same as orderNo in worker/antrian.js */
  function money(n) { return "$" + (n % 1 ? n.toFixed(2) : n); }
  function day(iso) { return new Date(iso.length === 10 ? iso + "T12:00:00" : iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function mask(name) { /* same rule as maskName in worker/antrian.js */
    var c = Array.from(name.trim()), n = c.length, k = n >= 8 ? [2, 3] : n >= 6 ? [2, 1] : n >= 4 ? [1, 1] : n === 3 ? [1, 0] : [0, 0];
    return c.slice(0, k[0]).join("") + "***" + (k[1] ? c.slice(n - k[1]).join("") : "");
  }

  function card(o, first, last) {
    var at = STAGES.findIndex(function (s) { return s[0] === o.stage; }), late = o.due && o.stage !== "done" && o.due < today();
    var b = function (act, text, label, off) { return '<button type="button" data-q="' + act + '" aria-label="' + esc(label + " " + o.client) + '"' + (off ? " disabled" : "") + ">" + text + "</button>"; };
    return '<div class="q-card' + (o.fresh ? " fresh" : late ? " late" : "") + '" data-id="' + o.id + '"><span class="q-no">' + no(o.id) + (o.fresh ? " · BARU, CEK DULU" : o.hidden ? " · TIDAK DI PAPAN" : "") + "</span>" +
      "<p><b>" + esc(o.client) + "</b></p><p>" + esc(SERVICES[o.service]) + (o.detail ? " · " + esc(o.detail) : "") + "</p>" +
      "<p>" + money(o.price) + " · " + PAID[o.paid] + "</p>" +
      (o.stage === "done" ? "<p>Selesai " + esc(day(o.done)) + "</p>" : o.due ? "<p>" + (late ? "Lewat target: " : "Target ") + esc(day(o.due)) + "</p>" : "") +
      '<div class="w-acts">' + (o.fresh ? b("approve", "Setujui", "Setujui order") : "") +
      (at > 0 ? b("back", "← " + STAGES[at - 1][1], "Kembalikan ke " + STAGES[at - 1][1] + ":") : "") +
      (at < 2 ? b("next", STAGES[at + 1][1] + " →", "Pindahkan ke " + STAGES[at + 1][1] + ":") : "") +
      (o.stage !== "done" ? b("up", "↑", "Naikkan", first) + b("down", "↓", "Turunkan", last) : "") +
      b("edit", "Ubah", "Ubah") + "</div></div>";
  }
  function set(j) { orders = j.orders; rate = j.rate || 0; draw(); document.dispatchEvent(new CustomEvent("studio:orders", { detail: { orders: orders, rate: rate } })); }
  function draw() {
    $("[data-q-lanes]").innerHTML = STAGES.map(function (s) {
      var list = orders.filter(function (o) { return o.stage === s[0]; }), shown = s[0] === "done" && !showAll ? list.slice(0, 6) : list;
      return '<section class="q-lane ' + s[0] + '"><h3>' + s[1] + " · " + list.length + "</h3>" +
        (list.length ? shown.map(function (o, i) { return card(o, i === 0, i === list.length - 1); }).join("") : '<p class="q-empty">Kosong.</p>') +
        (shown.length < list.length ? '<button type="button" class="btn ghost q-more" data-q-all>LIHAT SEMUA</button>' : "") + "</section>";
    }).join("");
    var open = orders.filter(function (o) { return o.stage !== "done"; }), late = open.filter(function (o) { return o.due && o.due < today(); }).length;
    var fresh = orders.filter(function (o) { return o.fresh; }).length;
    $("[data-q-sum]").textContent = (fresh ? fresh + " order baru perlu dicek. Cocokkan nominalnya di PayPal, lalu klik Setujui supaya tampil di papan publik. " : "") + open.length + " order belum selesai" + (late ? ", " + late + " lewat target (bergaris merah)" : "") + ".";
    $("[data-q-csv]").disabled = !orders.length;
  }
  function send(body) {
    if (busy) return Promise.reject(new Error("Tunggu sebentar, perubahan tadi masih disimpan."));
    busy = true;
    return S.api("orders", body).then(set).finally(function () { busy = false; });
  }
  function fail(e) { S.msg("Belum tersimpan: " + e.message, "bad"); scrollTo({ top: 0, behavior: "smooth" }); }

  $("[data-q-lanes]").addEventListener("click", function (e) {
    if (e.target.closest("[data-q-all]")) { showAll = true; draw(); return; }
    var b = e.target.closest("button[data-q]"); if (!b) return;
    var id = Number(b.closest("[data-id]").dataset.id), o = orders.find(function (x) { return x.id === id; }), act = b.dataset.q;
    if (act === "edit") { openForm(o); return; }
    var at = STAGES.findIndex(function (s) { return s[0] === o.stage; });
    send(act === "next" || act === "back" ? { op: "stage", id: id, stage: STAGES[at + (act === "next" ? 1 : -1)][0] } : { op: act, id: id }).then(function () {
      S.msg("");
      var again = document.querySelector('[data-id="' + id + '"] [data-q="' + act + '"]:not([disabled])') || document.querySelector('[data-id="' + id + '"] [data-q="edit"]');
      if (again) again.focus();
    }).catch(fail);
  });

  /* ---------- form ---------- */
  var dlg = $("[data-q-edit]"), del = $("[data-q-del]"), sure = false;
  $("#q-service").innerHTML = Object.keys(SERVICES).map(function (k) { return '<option value="' + k + '">' + SERVICES[k] + "</option>"; }).join("");
  function err(t) { var e = $("[data-q-err]"); e.textContent = t; e.hidden = !t; }
  function showMask() { $("[data-q-mask]").textContent = $("#q-hidden").checked ? "tidak tampil" : $("#q-client").value.trim() ? mask($("#q-client").value) : "…"; }
  function showDates() { /* only the payment dates that fit the chosen status */
    var p = $("#q-paid").value;
    $("[data-q-d1]").hidden = p === "none"; $("[data-q-d2]").hidden = p !== "full"; $("[data-q-d1-hint]").hidden = p !== "full";
  }
  $("#q-paid").addEventListener("change", function () {
    if (this.value === "half" && !$("#q-d1").value) $("#q-d1").value = today();
    if (this.value === "full" && !$("#q-d2").value) $("#q-d2").value = today();
    showDates();
  });
  function openForm(o) {
    editing = o || null; sure = false; err("");
    var v = o || { client: "", service: "illustration", detail: "", price: "", paid: "none", due: "", contact: "", note: "", hidden: false };
    var pay = S.payDates(v);
    $("#q-title").textContent = o ? "UBAH ORDER " + no(o.id) : "ORDER BARU";
    ["client", "service", "detail", "price", "paid", "due", "contact", "note"].forEach(function (k) { $("#q-" + k).value = v[k]; });
    $("#q-d1").value = pay.d1; $("#q-d2").value = pay.d2; showDates();
    $("#q-hidden").checked = v.hidden; del.hidden = !o; del.textContent = "HAPUS";
    showMask(); dlg.showModal();
  }
  $("[data-q-add]").addEventListener("click", function () { openForm(null); });
  $("[data-q-cancel]").addEventListener("click", function () { dlg.close(); });
  $("#q-client").addEventListener("input", showMask);
  $("#q-hidden").addEventListener("change", showMask);
  function finish(body, text) {
    var ok = $("[data-q-ok]"); ok.disabled = del.disabled = true;
    send(body).then(function () { dlg.close(); S.msg(text + (S.DEMO ? " (mode contoh, hilang saat halaman dimuat ulang)" : ""), "good"); })
      .catch(function (e) { err("Belum tersimpan: " + e.message); })
      .then(function () { ok.disabled = del.disabled = false; });
  }
  $("[data-q-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var o = { hidden: $("#q-hidden").checked };
    ["client", "service", "detail", "price", "paid", "d1", "d2", "due", "contact", "note"].forEach(function (k) { o[k] = $("#q-" + k).value; });
    if (!o.client.trim()) return err("Isi nama kliennya.");
    if (!$("#q-price").checkValidity()) return err("Harga belum benar. Pakai angka saja, misalnya 52.50.");
    if (!$("#q-due").checkValidity()) return err("Tanggal target belum lengkap.");
    if (!$("#q-d1").checkValidity() || !$("#q-d2").checkValidity()) return err("Tanggal bayar belum lengkap.");
    if (o.paid === "full" && o.d1 && o.d2 && o.d1 > o.d2) return err("Tanggal lunas lebih awal dari tanggal bayar 50%.");
    finish(editing ? { op: "edit", id: editing.id, order: o } : { op: "add", order: o }, "Order " + o.client.trim() + " tersimpan.");
  });
  del.addEventListener("click", function () {
    if (!sure) { sure = true; del.textContent = "YAKIN HAPUS?"; err("Order yang dihapus tidak bisa dikembalikan dari Studio. Klik sekali lagi kalau yakin."); return; }
    finish({ op: "delete", id: editing.id }, "Order " + editing.client + " dihapus.");
  });

  /* ---------- Discord test message ---------- */
  $("[data-q-discord]").addEventListener("click", function () {
    var btn = this; btn.disabled = true;
    S.api("notify-test", {}).then(function () { S.msg(S.DEMO ? "Mode contoh: tidak ada pesan yang dikirim." : "Pesan tes terkirim. Cek channel Discord-mu.", "good"); })
      .catch(function (e) { S.msg("Pesan tes belum terkirim: " + e.message, "bad"); })
      .finally(function () { btn.disabled = false; scrollTo({ top: 0, behavior: "smooth" }); });
  });

  /* ---------- backup ---------- */
  $("[data-q-csv]").addEventListener("click", function () {
    var cell = function (v) { v = String(v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };   // never run as a formula
    var rows = [["No", "Klien", "Kontak", "Layanan", "Rincian", "Harga USD", "Pembayaran", "Tanggal bayar 50%", "Tanggal lunas", "Tahap", "Dibuat", "Target", "Selesai", "Catatan"]].concat(orders.map(function (o) {
      return [no(o.id), o.client, o.contact, SERVICES[o.service], o.detail, o.price, PAID[o.paid], S.payDates(o).d1, S.payDates(o).d2, o.stage.toUpperCase(), o.created.slice(0, 10), o.due, o.done.slice(0, 10), o.note];
    }));
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(function (r) { return r.map(cell).join(","); }).join("\r\n")], { type: "text/csv" }));
    a.download = "order-starryann-" + today() + ".csv"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  });

  /* ---------- demo on the laptop: the real rules from worker/antrian.js, kept in memory ---------- */
  var mem = new Map();
  var fake = {
    get: function (k) { return Promise.resolve(mem.get(k)); },
    put: function (o) { Object.keys(o).forEach(function (k) { mem.set(k, structuredClone(o[k])); }); return Promise.resolve(); },
    delete: function (k) { return Promise.resolve(mem.delete(k)); },
    list: function (q) { return Promise.resolve(new Map(Array.from(mem).filter(function (e) { return e[0].indexOf(q.prefix) === 0; }).sort().map(function (e) { return [e[0], structuredClone(e[1])]; }))); }
  };
  S.demo["notify-test"] = function () { return Promise.resolve({ ok: true }); };
  S.demo.orders = function (body) {
    return import("/worker/antrian.js").then(function (m) {
      return m.addPaid(fake, { ref: "contoh", order: { client: "contoh_klien", contact: "Discord: contoh_klien", service: "eye-banner", detail: "Eye Banner Full", price: 60, paid: "half", due: "", note: "Contoh order yang masuk sendiri dari PayPal", hidden: false } }).then(function () { return m; });
    }).then(function (m) {
      return body ? m.change(fake, body) : fake.list({ prefix: "o:" }).then(function (l) { return m.sortOrders(Array.from(l.values())); });
    }).then(function (l) { return { orders: l, rate: mem.get("rate") || 0 }; });
  };

  function load() {
    $("[data-q-sum]").textContent = "Memuat…";
    S.api("orders").then(function (j) { loaded = true; set(j); })
      .catch(function (e) { $("[data-q-sum]").textContent = "Antrian belum bisa dimuat: " + e.message; document.dispatchEvent(new CustomEvent("studio:orders", { detail: { error: e.message } })); });
  }
  document.addEventListener("studio:ready", load);
  ["antrian", "pemasukan"].forEach(function (t) { $("[data-tab=" + t + "]").addEventListener("click", function () { if (!loaded) load(); }); });
  S.sendOrder = send; // used by studio-pemasukan.js for the exchange rate
})();
