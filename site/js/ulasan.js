/* Shows StarryAnn's client reviews from js/ulasan-data.js:
   3 picks on /play, every review + ACHIEVEMENTS UNLOCKED on /client-reviews.
   Text is always inserted as plain text, never as HTML. */
(function () {
  "use strict";
  var list = window.STARRYANN_REVIEWS;
  if (!Array.isArray(list) || !list.length) return;
  var total = list.length;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function card(rv) {
    var c = el("article", "review-card");
    var stars = el("p", "stars", "★★★★★");
    stars.setAttribute("aria-label", "5 out of 5 stars");
    c.appendChild(stars);
    c.appendChild(el("blockquote", null, String(rv.text || "")));
    var who = rv.anonymized ? "ANONYMOUS CLIENT" : "CLIENT";
    if (rv.date) who += " · " + String(rv.date).toUpperCase();
    c.appendChild(el("p", "who", who));
    return c;
  }

  /* home: the picked reviews */
  var home = document.querySelector("[data-review-home]");
  if (home) {
    var picks = Array.isArray(window.STARRYANN_HOME_PICKS) ? window.STARRYANN_HOME_PICKS : [1, 2, 3];
    home.textContent = "";
    picks.forEach(function (n) { if (list[n - 1]) home.appendChild(card(list[n - 1])); });
  }

  /* reviews page: every review */
  var wall = document.querySelector("[data-review-wall]");
  if (wall) {
    wall.textContent = "";
    list.forEach(function (rv) { wall.appendChild(card(rv)); });
  }

  /* ACHIEVEMENTS UNLOCKED: counted from the tags, never written by hand.
     No numbers are shown, only the bars (Annie, 11 Dec 2026). */
  var board = document.querySelector("[data-achievements]");
  if (board) {
    var counts = {};
    list.forEach(function (rv) {
      var seen = {};
      (rv.tags || []).forEach(function (t) {
        if (seen[t]) return;
        seen[t] = true;
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    // most common first; ties keep the order in which the tag first appears in the reviews
    // only tags earned in at least 10 reviews are shown (Annie, 11 Dec 2026)
    var names = Object.keys(counts).filter(function (t) { return counts[t] >= 10; }).map(function (t, i) { return { t: t, i: i }; })
      .sort(function (a, b) { return counts[b.t] - counts[a.t] || a.i - b.i; })
      .map(function (x) { return x.t; });
    var ul = el("ul");
    names.forEach(function (t) {
      var li = el("li");
      li.appendChild(el("span", null, t));
      var bar = el("i");
      bar.setAttribute("aria-hidden", "true");
      bar.style.setProperty("--fill", Math.round(100 * counts[t] / total) + "%");
      li.appendChild(bar);
      ul.appendChild(li);
    });
    var slot = board.querySelector(".loading-slot");
    if (slot) slot.remove();
    board.appendChild(ul);
  }
  document.querySelectorAll("[data-review-total]").forEach(function (n) {
    n.setAttribute("data-base", String(total));
    n.textContent = String(total);
  });
})();
