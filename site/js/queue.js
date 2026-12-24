/* Public queue board on /commission-queue. The server sends masked names only (worker/antrian.js). */
(function () {
  "use strict";
  var board = document.querySelector("[data-queue]"), note = document.querySelector("[data-queue-note]");
  if (!board) return;
  var EMPTY = { queue: "No one is waiting right now.", wip: "Nothing on the drawing desk right now.", done: "Finished pieces will show up here." };
  function say(title, text) {
    note.querySelector("strong").textContent = title; note.querySelector("p").textContent = text;
    note.hidden = false; board.hidden = true;
  }
  fetch("/api/queue", { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
    ["queue", "wip", "done"].forEach(function (stage) {
      var lane = board.querySelector('[data-lane="' + stage + '"]'), list = lane.querySelector("ol"), items = data[stage];
      lane.querySelector("[data-n]").textContent = items.length;
      items.forEach(function (o, i) {
        var li = document.createElement("li"), n = document.createElement("i"), b = document.createElement("b"), s = document.createElement("span");
        n.textContent = stage === "done" ? "★" : String(i + 1).padStart(2, "0"); n.setAttribute("aria-hidden", "true");
        b.textContent = o.name; s.textContent = o.service;
        li.append(n, b, s); list.appendChild(li);
      });
      if (!items.length) { var p = document.createElement("p"); p.textContent = EMPTY[stage]; list.replaceWith(p); }
    });
    note.hidden = true; board.hidden = false;
  }).catch(function () { say("BOARD OFFLINE", "The queue board can't load right now. Please try again in a moment."); });
})();
