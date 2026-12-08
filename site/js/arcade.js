/* StarryAnn arcade: star trail, Annie's greetings, player name, SELECT STAGE gallery */
(function () {
  "use strict";
  var NAME_KEY = "starryann-player";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- star trail (mouse only, off for touch screens and reduced motion) ---- */
  if (!calm && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var lastX = null, lastY = null, live = 0;
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      if (lastX !== null && Math.hypot(e.clientX - lastX, e.clientY - lastY) < 20) return;
      lastX = e.clientX; lastY = e.clientY;
      if (live >= 15) return;
      var s = document.createElement("span");
      s.className = "trail-star";
      s.setAttribute("aria-hidden", "true");
      s.textContent = "✦";
      s.style.left = e.clientX + "px";
      s.style.top = e.clientY + "px";
      document.body.appendChild(s);
      live++;
      setTimeout(function () { s.remove(); live--; }, 900);
    }, { passive: true });
  }

  /* ---- Annie says hi: each click shows the next line and she hops ---- */
  document.querySelectorAll("[data-annie]").forEach(function (box) {
    var btn = box.querySelector(".annie-btn");
    var bubble = box.querySelector(".bubble");
    var lines = (box.getAttribute("data-lines") || "").split("|");
    if (!btn || !bubble || lines.length < 2) return;
    var i = 0;
    btn.addEventListener("click", function () {
      i = (i + 1) % lines.length;
      bubble.textContent = lines[i];
      btn.classList.remove("hop");
      void btn.offsetWidth;
      btn.classList.add("hop");
    });
  });

  /* ---- PLAYER ONE name: kept only in this browser tab, never sent anywhere ---- */
  function cleanName(v) {
    return String(v || "").toUpperCase().replace(/[^A-Z0-9 ._\-]/g, "").replace(/\s+/g, " ").trim().slice(0, 14);
  }
  var nameInput = document.getElementById("player-one");
  var coin = document.querySelector("[data-coin]");
  if (nameInput) {
    try { nameInput.value = sessionStorage.getItem(NAME_KEY) || ""; } catch (err) {}
    nameInput.addEventListener("input", function () {
      var c = nameInput.value.toUpperCase().slice(0, 14);
      if (c !== nameInput.value) nameInput.value = c;
    });
  }
  function saveName() {
    if (!nameInput) return;
    try { sessionStorage.setItem(NAME_KEY, cleanName(nameInput.value)); } catch (err) {}
  }
  if (coin) {
    coin.addEventListener("click", saveName);
    coin.addEventListener("keydown", function (e) {
      if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); saveName(); location.href = coin.href; }
    });
  }
  var nameForm = document.getElementById("coin-form");
  if (nameForm && coin) {
    nameForm.addEventListener("submit", function (e) { e.preventDefault(); saveName(); location.href = coin.href; });
  }
  document.querySelectorAll("[data-player-name]").forEach(function (el) {
    var n = "";
    try { n = cleanName(sessionStorage.getItem(NAME_KEY)); } catch (err) {}
    el.textContent = n || "CUTIE";
  });

  /* ---- SELECT STAGE filter ---- */
  document.querySelectorAll("[data-stage-filter]").forEach(function (bar) {
    var grid = document.getElementById(bar.getAttribute("data-stage-filter"));
    if (!grid) return;
    var buttons = bar.querySelectorAll("button");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pick = btn.getAttribute("data-pick");
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        grid.querySelectorAll(".stage-card").forEach(function (card) {
          var kind = card.getAttribute("data-kind");
          card.hidden = card.classList.contains("empty") ? pick !== kind : (pick !== "all" && kind !== pick);
        });
      });
    });
    bar.hidden = false;
  });

  /* ---- big view with PREV / NEXT / CLOSE (Esc closes too) ---- */
  var viewer = document.getElementById("viewer");
  if (!viewer || typeof viewer.showModal !== "function") return;
  var big = viewer.querySelector("img");
  var title = viewer.querySelector("[data-viewer-title]");
  var current = null;

  function shown() {
    return Array.prototype.filter.call(document.querySelectorAll(".stage-card button[data-full]"), function (b) {
      return !b.closest(".stage-card").hidden;
    });
  }
  function open(btn) {
    current = btn;
    var img = btn.querySelector("img");
    big.src = btn.getAttribute("data-full");
    big.alt = img.alt;
    big.width = img.naturalWidth || img.width;
    big.height = img.naturalHeight || img.height;
    title.textContent = btn.closest("figure").querySelector("figcaption b").textContent;
    if (!viewer.open) viewer.showModal();
  }
  function step(d) {
    var list = shown();
    var at = list.indexOf(current);
    if (!list.length) return;
    open(list[(at + d + list.length) % list.length]);
  }
  document.querySelectorAll(".stage-card button[data-full]").forEach(function (btn) {
    btn.addEventListener("click", function () { open(btn); });
  });
  viewer.querySelector("[data-viewer-prev]").addEventListener("click", function () { step(-1); });
  viewer.querySelector("[data-viewer-next]").addEventListener("click", function () { step(1); });
  viewer.querySelector("[data-viewer-close]").addEventListener("click", function () { viewer.close(); });
  viewer.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
  viewer.addEventListener("click", function (e) { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("close", function () {
    big.removeAttribute("src");
    if (current) current.focus();
  });
})();
