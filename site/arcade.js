(function () {
  // SELECT STAGE filter
  document.querySelectorAll("[data-stage-filter]").forEach(function (bar) {
    var grid = document.getElementById(bar.getAttribute("data-stage-filter"));
    if (!grid) return;
    var buttons = bar.querySelectorAll("button");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pick = btn.getAttribute("data-pick");
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
        grid.querySelectorAll(".stage-card").forEach(function (card) {
          card.hidden = pick !== "all" && card.getAttribute("data-kind") !== pick;
        });
      });
    });
    bar.hidden = false;
  });

  // Big view of a work
  var viewer = document.getElementById("viewer");
  if (!viewer || typeof viewer.showModal !== "function") return;
  var big = viewer.querySelector("img");
  var title = viewer.querySelector("[data-viewer-title]");
  document.querySelectorAll(".stage-card button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var img = btn.querySelector("img");
      big.src = btn.getAttribute("data-full");
      big.alt = img.alt;
      title.textContent = btn.closest("figure").querySelector("figcaption b").textContent;
      viewer.showModal();
    });
  });
  viewer.querySelector("[data-viewer-close]").addEventListener("click", function () { viewer.close(); });
  viewer.addEventListener("click", function (e) { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("close", function () { big.removeAttribute("src"); });
})();
