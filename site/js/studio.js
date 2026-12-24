/* StarryAnn Studio: harga, sale, dan status COMMS.
   Bicara dengan worker/studio.js lewat /api/studio/. Di localhost (pratinjau laptop) berjalan sebagai MODE CONTOH:
   data dibaca dari js/prices.js dan tidak ada yang disimpan. */
(function () {
  "use strict";
  var DEMO = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var $ = function (s) { return document.querySelector(s); };
  var main = $("[data-main]"), bar = $("[data-bar]"), msgBox = $("[data-msg]");
  var data = null, head = null, sw = { comms: "OPEN", "promo-on": "on" };

  function msg(text, kind) {
    msgBox.textContent = text; msgBox.className = "msg" + (kind ? " " + kind : ""); msgBox.hidden = !text;
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- talking to the server (or pretending, on the laptop) ---------- */
  function readData(text) {
    var a = text.indexOf("/*DATA*/"), b = text.indexOf("/*END*/");
    return JSON.parse(text.slice(a + 8, b));
  }
  var demoLog = [], more = {}; // more: demo answers from studio-karya.js
  function api(route, body) {
    if (DEMO) return demo(route, body);
    return fetch("/api/studio/" + route, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.status === 403) throw new Error("Pintu Studio terkunci. Muat ulang halaman dan masuk lagi dengan kode dari email.");
          if (!r.ok) throw new Error(j.error || ("Server menjawab " + r.status));
          return j;
        });
      });
  }
  function demo(route, body) {
    if (more[route.split("?")[0]] && (body || route === "orders" || /what=works/.test(route))) return more[route.split("?")[0]](body, route);
    if (route === "state") return fetch("/js/prices.js", { cache: "no-store" }).then(function (r) { return r.text(); })
      .then(function (t) { return { email: "contoh@laptop", head: "demo", data: readData(t) }; });
    if (route === "history") return Promise.resolve({ items: demoLog.slice().reverse() });
    if (route.indexOf("before") === 0) return Promise.resolve({ data: JSON.parse(demoLog[0] ? demoLog[0].before : JSON.stringify(data)) });
    if (route === "save") {
      var next = JSON.parse(JSON.stringify(data)), notes = describe();
      apply(next, body.changes);
      demoLog.push({ sha: "demo" + demoLog.length, date: new Date().toISOString(), message: "Studio: " + notes.join("; "), before: JSON.stringify(data) });
      return Promise.resolve({ head: "demo", data: next, notes: notes });
    }
    return Promise.reject(new Error("?"));
  }
  function apply(d, c) { /* same merge as the worker, used only in demo mode */
    if (c.comms) d.comms = c.comms;
    if (c.promo) Object.assign(d.promo, c.promo);
    Object.keys(c.prices || {}).forEach(function (k) {
      var s = d.prices[k], p = c.prices[k];
      if (p.from !== undefined) s.from = p.from;
      if (p.vbridger !== undefined) s.vbridger = p.vbridger;
      Object.keys(p.sizes || {}).forEach(function (id) { var z = s.sizes.find(function (x) { return x.id === id; }); Object.assign(z, p.sizes[id]); });
      Object.keys(p.addons || {}).forEach(function (id) { s.addons.find(function (x) { return x.id === id; }).price = p.addons[id]; });
    });
  }

  /* ---------- reading values by key ---------- */
  function orig(key) {
    var p = key.split(".");
    if (p[0] === "promo") return data.promo[p[1]];
    var s = data.prices[p[1]];
    if (p[2] === "from" || p[2] === "vbridger") return s[p[2]];
    if (p[2] === "sizes") return s.sizes.find(function (z) { return z.id === p[3]; })[p[4]];
    if (p[2] === "addons") return s.addons.find(function (a) { return a.id === p[3]; }).price;
  }
  function inputs() { return Array.prototype.slice.call(document.querySelectorAll("input[data-key]")); }
  function value(i) { return i.type === "number" ? (i.value === "" ? NaN : Number(i.value)) : i.value.trim(); }
  function isChanged(i) { var v = value(i), o = orig(i.dataset.key); return i.dataset.key === "promo.name" ? String(v).toUpperCase() !== o : v !== o; }

  /* ---------- drawing the form ---------- */
  function money(key, label) {
    return '<span class="usd"><input type="number" min="0" max="10000" step="1" required data-key="' + key + '" data-label="' + esc(label) + '" aria-label="' + esc(label) + '"></span><span class="was"></span>';
  }
  function draw() {
    var html = "";
    Object.keys(data.prices).forEach(function (k) {
      var s = data.prices[k], rig = s.sizes.some(function (z) { return z.rigging !== undefined; });
      html += '<div class="svc"><h3>' + esc(s.name.toUpperCase()) + '</h3><table>';
      html += '<tr><td>Harga mulai (from)</td><td>' + money("prices." + k + ".from", s.name + " · harga mulai") + '</td></tr>';
      html += '<tr><th>UKURAN</th><th>HARGA</th>' + (rig ? '<th>RIGGING</th>' : '') + '</tr>';
      s.sizes.forEach(function (z) {
        html += '<tr><td>' + esc(z.name) + '</td><td>' + money("prices." + k + ".sizes." + z.id + ".price", s.name + " · " + z.name) + '</td>' +
          (z.rigging !== undefined ? '<td>' + money("prices." + k + ".sizes." + z.id + ".rigging", s.name + " · " + z.name + " · rigging") + '</td>' : '') + '</tr>';
      });
      if (s.vbridger !== undefined) html += '<tr><td>VBridger</td><td>' + money("prices." + k + ".vbridger", s.name + " · VBridger") + '</td></tr>';
      html += '<tr><th>ADD-ON</th><th>PER BUAH</th></tr>';
      s.addons.forEach(function (a) { html += '<tr><td>' + esc(a.name) + '</td><td>' + money("prices." + k + ".addons." + a.id, s.name + " · " + a.name) + '</td></tr>'; });
      html += '</table></div>';
    });
    $("[data-prices]").innerHTML = html;
  }
  function fill(d) { /* puts values of d into the form (d = current data, or an older version to review) */
    inputs().forEach(function (i) {
      var saved = data; data = d; var v = orig(i.dataset.key); data = saved;
      i.value = v;
    });
    sw.comms = d.comms; sw["promo-on"] = d.promo.on === false ? "off" : "on";
    refresh();
  }

  /* ---------- changes ---------- */
  function describe() {
    var out = [];
    if (sw.comms !== data.comms) out.push("Status COMMS: " + data.comms + " → " + sw.comms);
    var on = data.promo.on !== false;
    if ((sw["promo-on"] === "on") !== on) out.push("Sale " + (on ? "dimatikan" : "dinyalakan"));
    inputs().forEach(function (i) {
      if (!isChanged(i)) return;
      var o = orig(i.dataset.key), v = value(i), usd = i.type === "number" && i.dataset.key.indexOf("prices.") === 0;
      out.push(i.dataset.label + ": " + (usd ? "$" + o + " → $" + v : o + " → " + (i.dataset.key === "promo.name" ? String(v).toUpperCase() : v)));
    });
    return out;
  }
  function changes() {
    var c = {}, promoTouched = (sw["promo-on"] === "on") !== (data.promo.on !== false);
    if (sw.comms !== data.comms) c.comms = sw.comms;
    inputs().forEach(function (i) {
      var p = i.dataset.key.split("."), v = value(i);
      if (p[0] === "promo") { if (isChanged(i)) promoTouched = true; return; }
      if (!isChanged(i)) return;
      c.prices = c.prices || {};
      var s = c.prices[p[1]] = c.prices[p[1]] || {};
      if (p[2] === "from" || p[2] === "vbridger") s[p[2]] = v;
      else if (p[2] === "sizes") { s.sizes = s.sizes || {}; (s.sizes[p[3]] = s.sizes[p[3]] || {})[p[4]] = v; }
      else { s.addons = s.addons || {}; s.addons[p[3]] = v; }
    });
    if (promoTouched) c.promo = { on: sw["promo-on"] === "on", name: $("#p-name").value.trim().toUpperCase(), percent: Number($("#p-pct").value), ends: $("#p-end").value };
    return c;
  }
  function refresh() {
    document.querySelectorAll("[data-switch]").forEach(function (box) {
      var key = box.dataset.switch;
      box.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === sw[key])); });
      var base = key === "comms" ? data.comms : (data.promo.on === false ? "off" : "on");
      box.classList.toggle("changed", sw[key] !== base);
    });
    inputs().forEach(function (i) {
      var ch = isChanged(i), was = i.parentNode.nextElementSibling;
      i.classList.toggle("changed", ch);
      if (was && was.classList.contains("was")) was.textContent = ch ? "dulu $" + orig(i.dataset.key) : "";
    });
    var badge = $("[data-comms-prev]");
    badge.textContent = "COMMS: " + sw.comms; badge.classList.toggle("closed", sw.comms === "CLOSED");
    var pct = Number($("#p-pct").value) || 0, name = ($("#p-name").value.trim() || "SALE").toUpperCase();
    var ends = $("#p-end").value, past = ends && new Date(ends + "T23:59:59") < new Date();
    var first = data.prices[Object.keys(data.prices)[0]], size = first.sizes[1] || first.sizes[0];
    var base = Number(document.querySelector('[data-key="prices.' + Object.keys(data.prices)[0] + '.sizes.' + size.id + '.price"]').value) || 0;
    var on = sw["promo-on"] === "on";
    $("[data-sale-prev]").textContent = !on ? "(spanduk sale tidak muncul)" : past ? "(tanggal berakhir sudah lewat, spanduk tidak muncul)" : "★ " + name + " · " + pct + "% OFF";
    $("[data-sale-ex]").textContent = on && !past ? "Contoh: " + size.name + " $" + base + " jadi $" + String(Math.round(base * (100 - pct)) / 100).replace(/\.(\d)$/, ".$10") : "Harga tampil normal.";
    var n = describe().length, bad = inputs().some(function (i) { return !i.checkValidity(); });
    var count = $("[data-count]");
    count.textContent = bad ? "ADA KOTAK YANG BELUM BENAR" : n ? n + " PERUBAHAN BELUM TAYANG" : "BELUM ADA PERUBAHAN";
    count.classList.toggle("has", n > 0 || bad);
    $("[data-save]").disabled = !n || bad;
    $("[data-reset]").disabled = !n;
  }

  /* ---------- history ---------- */
  function loadHistory() {
    var list = $("[data-history]");
    api("history").then(function (j) {
      if (!j.items.length) { list.innerHTML = "<li>Belum ada simpanan.</li>"; return; }
      list.innerHTML = j.items.map(function (it) {
        var d = new Date(it.date);
        var when = d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }) + " · " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
        return '<li><time datetime="' + esc(it.date) + '">' + esc(when) + '</time><span>' + esc(it.message.replace(/^Studio: /, "")) + '</span>' +
          '<button type="button" data-before="' + esc(it.sha) + '" data-when="' + esc(when) + '">MUAT SEBELUMNYA</button></li>';
      }).join("");
    }).catch(function (e) { list.innerHTML = "<li>Riwayat belum bisa dimuat: " + esc(e.message) + "</li>"; });
  }
  $("[data-history]").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-before]"); if (!b) return;
    b.disabled = true;
    api("before?sha=" + encodeURIComponent(b.dataset.before)).then(function (j) {
      fill(j.data);
      msg("Harga dari sebelum simpanan " + b.dataset.when + " sudah dimuat ke kotak-kotak di atas. Cek dulu, lalu tekan SIMPAN & TAYANGKAN untuk mengembalikannya.", "good");
      scrollTo({ top: 0, behavior: "smooth" });
    }).catch(function (err) { msg("Gagal memuat versi itu: " + err.message, "bad"); })
      .then(function () { b.disabled = false; });
  });

  /* ---------- events ---------- */
  document.querySelectorAll("[data-switch]").forEach(function (box) {
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      sw[box.dataset.switch] = b.dataset.v; refresh();
    });
  });
  document.addEventListener("input", function () { if (data) refresh(); });
  $("[data-reset]").addEventListener("click", function () { fill(data); msg(""); });
  var dlg = $("[data-confirm]");
  $("[data-save]").addEventListener("click", function () {
    $("[data-list]").innerHTML = describe().map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    dlg.showModal();
  });
  $("[data-back]").addEventListener("click", function () { dlg.close(); });
  $("[data-go]").addEventListener("click", function () {
    var go = $("[data-go]");
    go.disabled = true; go.textContent = "MENYIMPAN…";
    api("save", { head: head, changes: changes() }).then(function (j) {
      dlg.close();
      data = j.data; head = j.head; fill(data);
      msg(j.unchanged ? "Tidak ada yang berubah." : DEMO ? "Mode contoh: tidak ada yang dikirim. Di starryann.com/studio, perubahan ini tayang dalam sekitar 1 menit."
        : "Tersimpan! starryann.com berubah dalam sekitar 1 menit. Muat ulang halaman web untuk melihatnya.", "good");
      loadHistory();
    }).catch(function (e) { dlg.close(); msg("Belum tersimpan: " + e.message, "bad"); })
      .then(function () { go.disabled = false; go.textContent = "YA, TAYANGKAN"; });
  });
  addEventListener("beforeunload", function (e) { if (data && describe().length) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- tabs: each keeps its own unsaved changes and its own save bar ---------- */
  var tabs = document.querySelectorAll("[data-tab]");
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      if (!data) return;
      tabs.forEach(function (x) {
        var on = x === t;
        x.classList.toggle("on", on);
        if (on) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current");
        document.querySelector('[data-pane="' + x.dataset.tab + '"]').hidden = !on;
      });
      bar.hidden = t.dataset.tab !== "harga";
      $("[data-w-bar]").hidden = t.dataset.tab !== "karya";
      msg("");
    });
  });
  /* shared with studio-karya.js; "head" is the website version both tabs save on top of */
  window.STUDIO = { DEMO: DEMO, api: api, esc: esc, msg: msg, demo: more, head: function (v) { if (v) head = v; return head; } };

  /* ---------- start ---------- */
  $("[data-demo]").hidden = !DEMO;
  api("state").then(function (j) {
    data = j.data; head = j.head;
    $("[data-who]").innerHTML = "Masuk sebagai <b>" + esc(j.email) + "</b>";
    draw(); fill(data);
    main.hidden = false; bar.hidden = false;
    loadHistory();
    document.dispatchEvent(new CustomEvent("studio:ready", { detail: j }));
  }).catch(function (e) {
    $("[data-who]").textContent = "";
    msg("Studio belum bisa dibuka: " + e.message, "bad");
  });
})();
