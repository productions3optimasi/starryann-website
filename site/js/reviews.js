/* StarryAnn review form + approved reviews from Annie's Google Sheet.
   REVIEWS_ENDPOINT is the Google Apps Script web app address (not a secret).
   While it is empty, the form shows but explains that it isn't switched on yet. */
var REVIEWS_ENDPOINT = "https://script.google.com/macros/s/AKfycbwxryaA32NKkcOt7v8EOMQgRSZg7FWAso_fEZub3Ry-sopfoRD9sAQfViDFRN1SFwkB-Q/exec";

(function () {
  "use strict";
  var MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---- approved reviews from the sheet, shown below the reviews already on the page ---- */
  var wall = document.querySelector("[data-review-wall]");
  if (wall && REVIEWS_ENDPOINT) {
    fetch(REVIEWS_ENDPOINT + "?action=approved", { method: "GET" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) {
        if (!Array.isArray(list) || !list.length) return;
        if (wall.querySelector(".review-slot")) wall.textContent = "";
        // a review that is already on the page (same words) is not added again
        var plain = function (t) { return t.replace(/\s+/g, " ").trim(); };
        var shown = Array.from(wall.querySelectorAll("blockquote"), function (q) { return plain(q.textContent); });
        list.forEach(function (rv) {
          var rating = Math.max(1, Math.min(5, parseInt(rv.rating, 10) || 5));
          var text = String(rv.text || "").slice(0, 600);
          if (text.length < 10 || shown.indexOf(plain(text)) >= 0) return;
          shown.push(plain(text));
          var d = new Date(rv.time);
          var when = isNaN(d) ? "" : " · " + MONTHS[d.getMonth()] + " " + d.getFullYear();
          var name = String(rv.name || "").trim().slice(0, 40).toUpperCase();
          var card = el("article", "review-card fresh");
          var stars = el("p", "stars", "★★★★★".slice(0, rating) + "☆☆☆☆☆".slice(0, 5 - rating));
          stars.setAttribute("aria-label", rating + " out of 5 stars");
          card.appendChild(stars);
          card.appendChild(el("blockquote", null, text));
          card.appendChild(el("p", "who", (name || "ANONYMOUS CLIENT") + when));
          wall.appendChild(card);
        });
        var total = document.querySelector("[data-review-total]");
        if (total) total.textContent = String((parseInt(total.getAttribute("data-base"), 10) || 0) + wall.querySelectorAll(".review-card.fresh").length);
      })
      .catch(function () { /* the reviews already on the page stay as they are */ });
  }

  /* ---- the form ---- */
  var form = document.getElementById("review-form");
  if (!form) return;
  var msg = form.querySelector("[data-msg]");
  var submit = form.querySelector("[data-submit]");
  var text = form.querySelector("#review-text");
  var count = form.querySelector("[data-count]");
  var stars = form.querySelectorAll("[data-rate] input");

  function light() {
    var picked = form.querySelector("[data-rate] input:checked");
    var n = picked ? +picked.value : 0;
    stars.forEach(function (s) { s.nextElementSibling.classList.toggle("lit", +s.value <= n); });
  }
  stars.forEach(function (s) { s.addEventListener("change", light); });
  text.addEventListener("input", function () { count.textContent = text.value.length + " / 600"; });

  function say(t, warn) { msg.textContent = t; msg.classList.toggle("warn", !!warn); }

  if (!REVIEWS_ENDPOINT) {
    submit.disabled = true;
    submit.textContent = "REVIEW FORM OPENS SOON";
    say("The review form isn't switched on yet. Thanks for your patience!", true);
    return;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var picked = form.querySelector("[data-rate] input:checked");
    var body = text.value.trim();
    if (!picked) { say("Please pick a star rating.", true); return; }
    if (body.length < 10 || body.length > 600) { say("Your review needs 10 to 600 characters.", true); return; }
    if (form.elements.namedItem("website").value) { say("Thank you! It'll appear on this page once Annie approves it."); form.reset(); light(); return; }
    submit.disabled = true;
    say("SENDING…");
    var data = new URLSearchParams();
    data.append("rating", picked.value);
    data.append("name", form.elements.namedItem("name").value.trim().slice(0, 40));
    data.append("text", body);
    data.append("website", "");
    fetch(REVIEWS_ENDPOINT, { method: "POST", body: data })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (res) {
        if (!res || !res.ok) throw new Error();
        say("Thank you! It'll appear on this page once Annie approves it.");
        form.reset(); light(); count.textContent = "0 / 600";
      })
      .catch(function () { say("Oops, that didn't go through. Please try again in a moment.", true); })
      .then(function () { submit.disabled = false; });
  });
})();
