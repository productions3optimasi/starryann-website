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
  // stage: holds the still image, the animation, the YouTube box and the PLAY button
  var stage = document.createElement("div");
  stage.className = "viewer-stage";
  big.before(stage);
  stage.appendChild(big);
  // animated artwork (data-video on the card button) plays as a silent loop in the viewer
  var clip = document.createElement("video");
  clip.muted = true; clip.loop = true; clip.playsInline = true; clip.hidden = true;
  clip.setAttribute("muted", ""); clip.setAttribute("playsinline", "");
  stage.appendChild(clip);
  // Live2D showcase (data-youtube="VIDEO_ID"): YouTube player, privacy mode, only loaded after PLAY
  var tube = document.createElement("div");
  tube.className = "tube"; tube.hidden = true;
  stage.appendChild(tube);
  // animated and showcase pieces open on the still illustration first; the PLAY / PAUSE button
  // (top right of the picture) starts the motion and stays there to pause and resume it
  var play = document.createElement("button");
  play.type = "button"; play.className = "viewer-play"; play.hidden = true;
  stage.appendChild(play);
  var playing = false, frame = null;
  function label(on) {
    playing = on;
    play.innerHTML = on ? '<i class="pause-ico" aria-hidden="true"></i> PAUSE' : '<i class="tri" aria-hidden="true"></i> PLAY';
    play.setAttribute("aria-pressed", on ? "true" : "false");
  }
  clip.addEventListener("play", function () { label(true); });
  clip.addEventListener("pause", function () { if (!clip.hidden) label(false); });
  // YouTube tells the page when its video plays or pauses (also from its own controls)
  function yt(cmd) { if (frame) frame.contentWindow.postMessage(JSON.stringify({ event: "command", func: cmd, args: [] }), "*"); }
  window.addEventListener("message", function (e) {
    if (!frame || e.source !== frame.contentWindow) return;
    var d; try { d = JSON.parse(e.data); } catch (err) { return; }
    var st = d && d.info && d.info.playerState;
    if (st === 1) label(true);
    if (st === 2 || st === 0) label(false);
  });
  function tubeOff() { tube.hidden = true; tube.textContent = ""; frame = null; }
  function clipOff() { clip.pause(); clip.hidden = true; clip.removeAttribute("src"); clip.load(); }
  // shape of the open piece (width / height); the CSS sizes img, video and the YouTube box from it
  function shape(w, h) { if (w && h) viewer.style.setProperty("--ar", (w / h).toFixed(4)); }
  clip.addEventListener("loadedmetadata", function () { shape(clip.videoWidth, clip.videoHeight); });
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
    var video = btn.getAttribute("data-video");
    var yt = btn.getAttribute("data-youtube");
    clipOff();
    tubeOff();
    shape(img.naturalWidth || img.width, img.naturalHeight || img.height);
    big.hidden = false;
    big.src = btn.getAttribute("data-full");
    big.alt = img.alt;
    big.width = img.naturalWidth || img.width;
    big.height = img.naturalHeight || img.height;
    play.hidden = !(yt || video);
    label(false);
    play.setAttribute("aria-label", (yt ? "Play showcase video: " : "Play animation: ") + img.alt);
    title.textContent = btn.closest("figure").querySelector("figcaption b").textContent;
    if (!viewer.open) viewer.showModal();
  }
  play.addEventListener("click", function () {
    if (!current) return;
    var img = current.querySelector("img");
    var video = current.getAttribute("data-video");
    var ytId = current.getAttribute("data-youtube");
    if (ytId) {
      if (frame) { yt(playing ? "pauseVideo" : "playVideo"); label(!playing); return; }
      shape(16, 9);
      big.hidden = true;
      frame = document.createElement("iframe");
      // the visitor pressed PLAY, so autoplay is their choice (also with reduced motion);
      // enablejsapi lets the PAUSE button talk to the player
      frame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(ytId) +
        "?rel=0&playsinline=1&autoplay=1&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
      frame.title = img.alt + " (video)";
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.addEventListener("load", function () {
        if (frame) frame.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "starryann" }), "*");
      });
      tube.appendChild(frame);
      tube.hidden = false;
      label(true);
      document.dispatchEvent(new CustomEvent("starryann:showcase"));   // pauses the STARLIGHT TUNES
    } else if (video) {
      if (!clip.hidden) { if (clip.paused) clip.play().catch(function () {}); else clip.pause(); return; }
      big.hidden = true;
      clip.hidden = false;
      clip.poster = current.getAttribute("data-full");
      clip.setAttribute("aria-label", img.alt + " (animated)");
      clip.src = video;
      clip.play().catch(function () { label(false); });
    }
  });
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
    clipOff();
    tubeOff();
    play.hidden = true;
    if (current) current.focus();
  });
})();

/* ---- BGM: a small "✦ STARLIGHT TUNES" button, bottom right, music OFF until the visitor turns it on ----
   To switch it on for the site: put the track in site/audio/ and fill in BGM_FILE (and BGM_CREDIT).
   Use only human-made music whose license allows use on a commercial website. */
var BGM_FILE = "";      // e.g. "bgm.mp3" (inside site/audio/)
var BGM_CREDIT = "";    // e.g. "Music: Song Title by Composer (CC0)"
(function () {
  "use strict";
  if (!BGM_FILE) return;
  var KEY_ON = "starryann-bgm-on", KEY_AT = "starryann-bgm-at";
  var me = document.currentScript || document.querySelector('script[src$="js/arcade.js"]');
  var src = new URL("../audio/" + BGM_FILE, me ? me.src : location.href).href;
  var audio = new Audio();
  audio.loop = true;
  audio.preload = "none";
  audio.volume = 0.35;

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "bgm-btn";
  if (BGM_CREDIT) btn.title = BGM_CREDIT;
  document.body.appendChild(btn);

  function store(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  function read(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function show(on) {
    btn.innerHTML = '<span aria-hidden="true">✦</span> STARLIGHT TUNES: ' + (on ? "ON" : "OFF");
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", "Starlight tunes, background music, " + (on ? "on" : "off") + (BGM_CREDIT ? ". " + BGM_CREDIT : ""));
  }
  function play() {
    if (!audio.src) audio.src = src;
    return audio.play().then(function () { show(true); store(KEY_ON, "1"); }, function () { show(false); });
  }
  function stop() { audio.pause(); show(false); store(KEY_ON, "0"); }

  btn.addEventListener("click", function () { if (audio.paused) play(); else stop(); });
  // a Live2D showcase video has its own sound, so the music steps aside
  document.addEventListener("starryann:showcase", function () { if (!audio.paused) stop(); });
  // keep the song going from the same spot when the visitor moves to another page
  window.addEventListener("pagehide", function () { if (!audio.paused) store(KEY_AT, String(audio.currentTime)); });
  show(false);
  if (read(KEY_ON) === "1") {
    audio.src = src;
    var at = parseFloat(read(KEY_AT)) || 0;
    audio.addEventListener("loadedmetadata", function () { if (at < audio.duration) audio.currentTime = at; }, { once: true });
    play();   // the browser may block this until the visitor clicks; the button then stays OFF
  }
})();
