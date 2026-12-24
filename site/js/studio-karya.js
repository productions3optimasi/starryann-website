/* StarryAnn Studio: tab PORTOFOLIO (tambah, ubah, urutkan, sembunyikan karya, dan pilih isi beranda).
   Gambar dikecilkan di browser ini (1600 dan 800 px, WebP dan JPG); file asli tidak pernah dikirim.
   Server memeriksa ulang semuanya: worker/studio.js dan worker/karya.js. */
(function () {
  "use strict";
  var S = window.STUDIO, esc = S.esc;
  var $ = function (s) { return document.querySelector(s); };
  var KINDS = { "illustration": "ILLUSTRATION", "eye-banner": "EYE BANNER", "live2d": "LIVE2D", "chibi-live2d": "CHIBI LIVE2D" };
  var MAX_HOME = 12;
  var base = [], works = [], seq = 0;   // base = yang tayang, works = yang sedang diubah

  /* ---------- list ---------- */
  function copy(list) { return JSON.parse(JSON.stringify(list)).map(function (w) { w.key = w.id || "new" + (++seq); return w; }); }
  function load(list) { base = copy(list); works = copy(list); draw(); }
  function byKey(list, k) { return list.find(function (w) { return w.key === k; }); }
  function src(w) { return w.pic ? w.pic.url : w.shot ? w.shot.url : "/gallery/" + w.file + "-800.webp"; }
  function live(list) { return list.filter(function (w) { return !w.hidden; }); }
  function size(w) { return w.pic ? w.pic.s : w.s; }
  function fits(w) { var r = size(w)[0] / size(w)[1]; return r >= 1.3 && r <= 2.4; }   // same rule as heroFits in worker/karya.js
  function hero(list) { return list.find(function (w) { return w.hero; }); }
  function group(kind) { return works.filter(function (w) { return w.kind === kind && !w.hidden; }); }

  function editsOf(w) {
    var o = byKey(base, w.key), out = [];
    if (!o) return ["karya baru"];
    if (o.name !== w.name) out.push("nama");
    if (o.alt !== w.alt) out.push("deskripsi");
    if (o.kind !== w.kind) out.push("jenis");
    if (w.pic || o.file !== w.file) out.push("gambar");
    if ((o.youtube || "") !== (w.youtube || "")) out.push("link YouTube");
    return out;
  }
  function describe() {
    var out = [];
    works.forEach(function (w) {
      var o = byKey(base, w.key), n = w.name + " (" + KINDS[w.kind] + ")";
      if (!o) { out.push("Karya baru: " + n + (w.home ? ", tampil di beranda" : "")); return; }
      if (o.hidden !== w.hidden) out.push((w.hidden ? "Disembunyikan: " : "Ditampilkan lagi: ") + n);
      var e = editsOf(w); if (e.length) out.push("Diubah: " + n + ", " + e.join(", "));
      if (o.home !== w.home && !w.hero) out.push(n + (w.home ? " masuk beranda" : " keluar dari beranda"));
    });
    if (hero(works) && hero(base) && hero(works).key !== hero(base).key) out.push("Gambar utama beranda: " + hero(base).name + " → " + hero(works).name);
    Object.keys(KINDS).forEach(function (k) {
      var keys = function (list, other) { return list.filter(function (w) { var x = byKey(other, w.key); return w.kind === k && !w.hidden && x && x.kind === k && !x.hidden; }).map(function (w) { return w.key; }).join(); };
      if (keys(works, base) !== keys(base, works)) out.push("Urutan " + KINDS[k] + " berubah");
    });
    return out;
  }
  function problem() {
    var shown = live(works), home = shown.filter(function (w) { return w.home; }).length;
    if (!shown.length) return "MINIMAL SATU KARYA HARUS TAMPIL";
    if (!hero(shown)) return "PILIH SATU GAMBAR UTAMA";
    if (!fits(hero(shown))) return "GAMBAR UTAMA HARUS MENDATAR";
    if (!home) return "PILIH MINIMAL SATU ★ UNTUK BERANDA";
    if (home > MAX_HOME) return "BERANDA MAKSIMAL " + MAX_HOME + " KARYA";
    return "";
  }

  /* ---------- drawing ---------- */
  function card(w, stage, first, last) {
    var tag = w.youtube ? "SHOWCASE" : w.video ? "ANIMATED" : "", b = function (act, text, label, extra) {
      return '<button type="button" data-act="' + act + '" aria-label="' + esc(label + " " + w.name) + '"' + (extra || "") + ">" + text + "</button>";
    };
    return '<div class="w-card' + (editsOf(w).length || w.home !== (byKey(base, w.key) || {}).home || !!w.hero !== !!(byKey(base, w.key) || {}).hero || w.hidden !== (byKey(base, w.key) || {}).hidden ? " changed" : "") + '" data-key="' + esc(w.key) + '"' + (w.hidden ? "" : ' draggable="true"') + ">" +
      '<div class="w-pic ' + w.kind + '"><img src="' + esc(src(w)) + '" alt="' + esc(w.alt) + '" loading="lazy" draggable="false">' + (tag ? '<span class="w-tag">' + tag + "</span>" : "") + (w.hero ? '<span class="w-tag main">GAMBAR UTAMA</span>' : "") + "</div>" +
      '<div class="w-name">' + (w.hidden ? KINDS[w.kind] : "STAGE " + String(stage).padStart(2, "0")) + " · " + esc(w.name.toUpperCase()) + "</div>" +
      '<div class="w-acts">' + (w.hidden ? b("show", "Tampilkan lagi", "Tampilkan lagi") :
        b("left", "←", "Geser ke depan:", first ? " disabled" : "") + b("right", "→", "Geser ke belakang:", last ? " disabled" : "") +
        (w.hero ? "" : '<button type="button" class="star" data-act="home" aria-pressed="' + w.home + '" aria-label="' + esc("Tampil di beranda: " + w.name) + '">★ Beranda</button>') + (w.hero || !fits(w) ? "" : b("hero", "Jadikan utama", "Jadikan gambar utama beranda:")) +
        b("edit", "Ubah", "Ubah") + b("hide", "Sembunyikan", "Sembunyikan")) + "</div></div>";
  }
  function draw() {
    var stage = 0, html = "", ready = {};   // ready: pictures already on screen are reused, so they do not blink
    document.querySelectorAll(".w-pic img").forEach(function (i) { if (i.complete && i.naturalWidth) ready[i.getAttribute("src")] = i; });
    Object.keys(KINDS).forEach(function (k) {
      var list = group(k); if (!list.length) return;
      html += '<h3 class="w-kind">' + KINDS[k] + " · " + list.length + '</h3><div class="w-grid">' +
        list.map(function (w, i) { return card(w, ++stage, i === 0, i === list.length - 1); }).join("") + "</div>";
    });
    $("[data-w-groups]").innerHTML = html;
    var hid = works.filter(function (w) { return w.hidden; });
    $("[data-w-hidden]").innerHTML = hid.map(function (w) { return card(w); }).join("");
    $("[data-w-hidden-box]").hidden = !hid.length;
    document.querySelectorAll(".w-pic img").forEach(function (i) { var r = ready[i.getAttribute("src")]; if (r) { r.alt = i.alt; i.replaceWith(r); } });
    var home = live(works).filter(function (w) { return w.home; }).length;
    $("[data-w-sum]").textContent = stage + " karya tampil, " + home + " di beranda (ditambah 1 gambar utama)." + (home % 3 ? " Beranda paling rapi kalau jumlahnya kelipatan 3 (sekarang ada baris yang belum penuh)." : "");
    var n = describe().length, bad = n ? problem() : "", count = $("[data-w-count]");
    count.textContent = bad || (n ? n + " PERUBAHAN BELUM TAYANG" : "BELUM ADA PERUBAHAN");
    count.classList.toggle("has", n > 0);
    $("[data-w-save]").disabled = !n || !!bad;
    $("[data-w-reset]").disabled = !n;
  }

  /* ---------- buttons and dragging ---------- */
  function move(w, target, after) { /* puts w right before (or after) target, in the full list */
    works.splice(works.indexOf(w), 1);
    works.splice(works.indexOf(target) + (after ? 1 : 0), 0, w);
  }
  $("[data-pane=karya]").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act]"); if (!b) return;
    var key = b.closest("[data-key]").dataset.key, w = byKey(works, key), act = b.dataset.act;
    if (act === "edit") { openForm(w); return; }
    if (act === "home") w.home = !w.home;
    if (act === "hero") {
      works.forEach(function (x) { delete x.hero; });
      w.hero = true; w.home = false;   // the big picture is not repeated below it
    }
    if (act === "hide" && w.hero) { S.msg(w.name + " sedang jadi gambar utama beranda. Pilih \"Jadikan utama\" di karya lain dulu, baru sembunyikan yang ini.", "bad"); scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (act === "hide") {
      if (!w.id) { works.splice(works.indexOf(w), 1); S.msg(w.name + " belum pernah disimpan, jadi langsung dibuang dari daftar."); }
      else w.hidden = true;
    }
    if (act === "show") w.hidden = false;
    if (act === "left" || act === "right") {
      var g = group(w.kind), t = g[g.indexOf(w) + (act === "left" ? -1 : 1)];
      if (t) move(w, t, act === "right");
    }
    draw();
    var again = document.querySelector('[data-key="' + CSS.escape(key) + '"] [data-act="' + act + '"]');
    if (again && !again.disabled) again.focus({ preventScroll: act !== "left" && act !== "right" });
  });
  var dragging = null, groups = $("[data-w-groups]");
  function overCard(e) {
    var c = e.target.closest(".w-card"), w = c && dragging && byKey(works, c.dataset.key);
    return w && w !== dragging && w.kind === dragging.kind ? c : null;
  }
  function unmark() { groups.querySelectorAll(".over").forEach(function (c) { c.classList.remove("over"); }); }
  groups.addEventListener("dragstart", function (e) {
    var c = e.target.closest(".w-card"); if (!c) return;
    dragging = byKey(works, c.dataset.key); c.classList.add("drag");
    e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", c.dataset.key);
  });
  groups.addEventListener("dragover", function (e) { var c = overCard(e); unmark(); if (c) { e.preventDefault(); c.classList.add("over"); } });
  groups.addEventListener("drop", function (e) {
    var c = overCard(e); if (!c) return;
    e.preventDefault();
    var t = byKey(works, c.dataset.key);
    move(dragging, t, works.indexOf(dragging) < works.indexOf(t));
  });
  groups.addEventListener("dragend", function () { dragging = null; draw(); });

  /* ---------- pictures: made smaller here, in the browser ---------- */
  function draw2(source, w, h) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    var x = c.getContext("2d");
    x.fillStyle = "#070d2b"; x.fillRect(0, 0, w, h);   // transparent PNG: night sky behind it
    x.imageSmoothingQuality = "high"; x.drawImage(source, 0, 0, w, h);
    return c;
  }
  function shrink(source, sw, sh, side) {
    var f = Math.min(1, side / Math.max(sw, sh)), w = Math.max(1, Math.round(sw * f)), h = Math.max(1, Math.round(sh * f)), cur = source, cw = sw, ch = sh;
    while (cw / 2 > w) { cw = Math.round(cw / 2); ch = Math.round(ch / 2); cur = draw2(cur, cw, ch); }   // halving keeps fine lines smooth
    return draw2(cur, w, h);
  }
  function blob(canvas, type, q) {
    return new Promise(function (ok, no) {
      canvas.toBlob(function (b) { b && b.type === type ? ok(b) : no(new Error("Browser ini belum bisa membuat gambar WebP. Pakai Chrome, Edge, atau Firefox.")); }, type, q);
    });
  }
  function readPicture(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return Promise.reject(new Error("Pilih file JPG, PNG, atau WebP."));
    return createImageBitmap(file).catch(function () { throw new Error("Gambar ini tidak bisa dibuka. Coba simpan ulang sebagai JPG atau PNG."); }).then(function (bmp) {
      var W = bmp.width, H = bmp.height;
      if (Math.max(W, H) < 600) throw new Error("Gambarnya terlalu kecil (" + W + "×" + H + "). Sisi terpanjang minimal 600 piksel.");
      var big = shrink(bmp, W, H, 1600), small = shrink(big, big.width, big.height, 800);
      bmp.close();
      return Promise.all([blob(small, "image/webp", .8), blob(small, "image/jpeg", .85), blob(big, "image/webp", .8), blob(big, "image/jpeg", .85)]).then(function (b) {
        return { url: URL.createObjectURL(b[0]), from: [W, H], s: [small.width, small.height], l: [big.width, big.height],
          files: { "800.webp": b[0], "800.jpg": b[1], "1600.webp": b[2], "1600.jpg": b[3] } };
      });
    });
  }
  function base64(b) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok(r.result.slice(r.result.indexOf(",") + 1)); }; r.onerror = function () { no(new Error("Gambar tidak terbaca")); };
      r.readAsDataURL(b);
    });
  }
  function send(w) { /* the four sizes of one new picture; kept in w.pic.shas so a retry does not send them twice */
    if (!w.pic || w.pic.shas) return Promise.resolve();
    var names = Object.keys(w.pic.files), shas = {};
    return Promise.all(names.map(function (n) {
      return base64(w.pic.files[n]).then(function (d) { return S.api("upload", { type: n.split(".")[1], data: d }); }).then(function (j) { shas[n] = j.sha; });
    })).then(function () { w.pic.shas = shas; });
  }

  /* ---------- form: add or change one artwork ---------- */
  var form = $("[data-w-edit]"), editing = null, pic = null, reading = 0;
  $("#w-kind").innerHTML = Object.keys(KINDS).map(function (k) { return '<option value="' + k + '">' + KINDS[k] + "</option>"; }).join("");
  function err(t) { var e = $("[data-w-err]"); e.textContent = t; e.hidden = !t; }
  function formLook() {
    var k = $("#w-kind").value, box = $("[data-w-shot]"), url = pic ? pic.url : editing ? src(editing) : "";
    $("[data-w-yt-box]").hidden = !/live2d/.test(k) || !!(editing && editing.video);
    box.hidden = !url; box.className = "w-shot " + k;
    if (url) box.firstElementChild.src = url;
    var note = "";
    if (pic) {
      note = "Begini potongannya di kartu. Saat diklik pengunjung, gambarnya tampil utuh. Ukuran asli " + pic.from[0] + "×" + pic.from[1] + ".";
      if (Math.max(pic.from[0], pic.from[1]) < 1600) note += " Gambar ini agak kecil, jadi bisa kurang tajam saat diperbesar. Paling bagus minimal 1600 piksel.";
      if (editing && editing.video) note += " Animasinya tetap yang lama; untuk menggantinya, minta Claude.";
    }
    $("[data-w-shot-note]").textContent = note;
  }
  function openForm(w) {
    editing = w || null; pic = w && w.pic || null; reading++; err("");
    $("#w-edit-title").textContent = w ? "UBAH KARYA" : "TAMBAH KARYA";
    $("[data-w-file-label]").textContent = w ? "Ganti gambar (kosongkan kalau tetap)" : "Gambar (JPG, PNG, atau WebP)";
    $("#w-file").value = "";
    $("#w-kind").value = w ? w.kind : "illustration";
    $("#w-name").value = w ? w.name : "";
    $("#w-alt").value = w ? w.alt : "";
    $("#w-yt").value = w && w.youtube ? "https://youtu.be/" + w.youtube : "";
    $("#w-home").checked = !!(w && w.home); $("#w-home").parentNode.hidden = !!(w && w.hero);
    $("[data-w-ok]").disabled = false;
    formLook(); form.showModal();
  }
  function closeForm() { reading++; form.close(); }
  $("[data-w-add]").addEventListener("click", function () { openForm(null); });
  $("[data-w-cancel]").addEventListener("click", closeForm);
  $("#w-kind").addEventListener("change", formLook);
  $("#w-file").addEventListener("change", function () {
    var f = this.files[0], my = ++reading; err("");
    if (!f) return;
    $("[data-w-ok]").disabled = true; $("[data-w-shot-note]").textContent = "Mengecilkan gambar…";
    readPicture(f).then(function (p) { if (my === reading) { pic = p; formLook(); } })
      .catch(function (e) { if (my === reading) { $("#w-file").value = ""; formLook(); err(e.message); } })
      .then(function () { if (my === reading) $("[data-w-ok]").disabled = false; });
  });
  function youtubeId(v) {
    if (!v) return "";
    var m = /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/.exec(v);
    return m ? m[1] : null;
  }
  $("[data-w-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var kind = $("#w-kind").value, name = $("#w-name").value.replace(/\s+/g, " ").trim(), alt = $("#w-alt").value.replace(/\s+/g, " ").trim();
    var yt = $("[data-w-yt-box]").hidden ? "" : youtubeId($("#w-yt").value.trim());
    if (!editing && !pic) return err("Pilih gambarnya dulu.");
    if (!name) return err("Isi nama karakter atau kliennya.");
    if (alt.length < 10) return err("Tulis deskripsi gambarnya, minimal 10 huruf.");
    if (yt === null) return err("Link YouTube belum benar. Salin dari tombol Share di YouTube, misalnya https://youtu.be/…");
    var w = editing;
    if (!w) {
      w = { key: "new" + (++seq), hidden: false };
      var at = works.findIndex(function (x) { return x.kind === kind; });
      works.splice(at < 0 ? works.length : at, 0, w);   // karya baru masuk paling depan di jenisnya
    } else if (w.kind !== kind) { works.splice(works.indexOf(w), 1); works.push(w); }
    w.kind = kind; w.name = name; w.alt = alt; w.home = !w.hero && $("#w-home").checked;
    if (yt) w.youtube = yt; else delete w.youtube;
    if (pic) w.pic = pic;
    closeForm(); draw();
    var c = document.querySelector('[data-key="' + CSS.escape(w.key) + '"]');
    if (c) c.scrollIntoView({ block: "center" });
  });

  /* ---------- saving ---------- */
  var dlg = $("[data-w-confirm]");
  dlg.addEventListener("cancel", function (e) { if ($("[data-w-go]").disabled) e.preventDefault(); });
  $("[data-w-reset]").addEventListener("click", function () { works = copy(base); draw(); S.msg(""); });
  $("[data-w-save]").addEventListener("click", function () {
    $("[data-w-list]").innerHTML = describe().map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    dlg.showModal();
  });
  $("[data-w-back]").addEventListener("click", function () { dlg.close(); });
  $("[data-w-go]").addEventListener("click", function () {
    var go = $("[data-w-go]"), back = $("[data-w-back]"), fresh = works.filter(function (w) { return w.pic; });
    go.disabled = back.disabled = true;
    fresh.reduce(function (p, w, i) {   // one artwork at a time, so a slow connection copes
      return p.then(function () { go.textContent = "MENGIRIM GAMBAR " + (i + 1) + "/" + fresh.length; return send(w); });
    }, Promise.resolve()).then(function () {
      go.textContent = "MENYIMPAN…";
      return S.api("save-works", { head: S.head(), works: works.map(function (w) {
        var o = { id: w.id, kind: w.kind, name: w.name, alt: w.alt, home: w.home, hero: !!w.hero, hidden: w.hidden, youtube: w.youtube || "", file: w.file, s: w.s, l: w.l };
        if (w.pic) o.image = { shas: w.pic.shas, s: w.pic.s, l: w.pic.l };
        return o;
      }) });
    }).then(function (j) {
      dlg.close(); S.head(j.head);
      var pics = {}; // the new picture is not online for another minute: keep showing the one from this laptop
      works.slice().sort(function (a, b) { return Object.keys(KINDS).indexOf(a.kind) - Object.keys(KINDS).indexOf(b.kind); })
        .forEach(function (w, i) { if (w.pic || w.shot) pics[j.works[i].id] = w.pic || w.shot; });
      load(j.works);
      [base, works].forEach(function (l) { l.forEach(function (w) { if (pics[w.id]) w.shot = pics[w.id]; }); });
      draw();
      S.msg(j.unchanged ? "Tidak ada yang berubah." : S.DEMO ? "Mode contoh: tidak ada yang dikirim. Di starryann.com/studio, perubahan ini tayang dalam sekitar 1 menit."
        : "Tersimpan! starryann.com berubah dalam sekitar 1 menit. Muat ulang halaman web untuk melihatnya.", "good");
      scrollTo({ top: 0, behavior: "smooth" });
      history();
    }).catch(function (e) { dlg.close(); S.msg("Belum tersimpan: " + e.message, "bad"); scrollTo({ top: 0 }); })
      .then(function () { go.disabled = back.disabled = false; go.textContent = "YA, TAYANGKAN"; });
  });
  addEventListener("beforeunload", function (e) { if (describe().length) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- history ---------- */
  function history() {
    var list = $("[data-w-history]");
    S.api("history?what=works").then(function (j) {
      list.innerHTML = j.items.map(function (it) {
        var d = new Date(it.date), when = d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }) + " · " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
        var mine = /^Studio: /.test(it.message);   // the very first entry has nothing before it
        return '<li><time datetime="' + esc(it.date) + '">' + esc(when) + "</time><span>" + esc(it.message.replace(/^Studio: /, "")) + "</span>" +
          (mine ? '<button type="button" data-w-before="' + esc(it.sha) + '" data-when="' + esc(when) + '">MUAT SEBELUMNYA</button>' : "") + "</li>";
      }).join("") || "<li>Belum ada simpanan.</li>";
    }).catch(function (e) { list.innerHTML = "<li>Riwayat belum bisa dimuat: " + esc(e.message) + "</li>"; });
  }
  $("[data-w-history]").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-w-before]"); if (!b) return;
    b.disabled = true;
    S.api("before?what=works&sha=" + encodeURIComponent(b.dataset.wBefore)).then(function (j) {
      var old = copy(j.works);
      base.forEach(function (w) { if (!byKey(old, w.key)) { var x = copy([w])[0]; x.hidden = true; old.push(x); } });   // karya yang lebih baru disembunyikan, tidak dibuang
      if (!hero(old)) { var h = byKey(old, hero(base).key); h.hero = true; h.home = false; }   // versions from before this choice existed
      works = old; draw();
      S.msg("Susunan karya dari sebelum simpanan " + b.dataset.when + " sudah dimuat. Cek dulu, lalu tekan SIMPAN & TAYANGKAN untuk mengembalikannya.", "good");
      scrollTo({ top: 0, behavior: "smooth" });
    }).catch(function (x) { S.msg("Gagal memuat versi itu: " + x.message, "bad"); }).then(function () { b.disabled = false; });
  });

  /* ---------- demo on the laptop: the real checks from worker/karya.js, without GitHub ---------- */
  var log = [], current = null;
  S.demo.upload = function (b) { return import("/worker/karya.js").then(function (k) { k.checkPicture(b.type, b.data); return { sha: "0".repeat(40) }; }); };
  S.demo.history = function () { return Promise.resolve({ items: log.slice().reverse() }); };
  S.demo.before = function (_, route) { return Promise.resolve({ works: JSON.parse(log[Number(/demo(\d+)/.exec(route)[1])].before) }); };
  S.demo["save-works"] = function (b) {
    return import("/worker/karya.js").then(function (k) {
      var names = []; current.forEach(function (w) { ["800.webp", "800.jpg", "1600.webp", "1600.jpg"].forEach(function (x) { names.push(w.file + "-" + x); }); });
      var r = k.mergeWorks(current, b.works, names);
      log.push({ sha: "demo" + log.length, date: new Date().toISOString(), message: "Studio: " + r.notes.join("; "), before: JSON.stringify(current) });
      current = r.works;
      return { head: "demo", works: r.works, notes: r.notes, unchanged: !r.notes.length };
    });
  };

  document.addEventListener("studio:ready", function (e) {
    var start = function (list) { current = list; load(list); history(); };
    if (e.detail.works) start(e.detail.works);
    else fetch("/worker/karya.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(start);
  });
})();
