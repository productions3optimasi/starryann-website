/* StarryAnn commission calculator.
   Prices, sale and COMMS live in js/prices.js (loaded first); change them at starryann.com/studio.
   The sale is shown when promo.on is true, percent > 0 and the end date has not passed. */

(function () {
  "use strict";
  var form = document.getElementById("calc");
  if (!form) return;

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var promoOn = (function () {
    if (!PROMO || PROMO.on === false || !(PROMO.percent > 0)) return false;
    var p = String(PROMO.ends).split("-");
    var last = new Date(+p[0], +p[1] - 1, +p[2], 23, 59, 59);
    return new Date() <= last;
  })();
  var rate = promoOn ? PROMO.percent / 100 : 0;
  var endsText = (function () {
    var p = String(PROMO.ends).split("-");
    return +p[2] + " " + MONTHS[+p[1] - 1] + " " + p[0];
  })();

  function money(n) {
    n = Math.round(n * 100) / 100;
    return "$" + (Number.isInteger(n) ? String(n) : n.toFixed(2));
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  /* base price with promo: old price struck through, new price next to it */
  function basePrice(node, price, prefix) {
    node.textContent = "";
    if (prefix) node.appendChild(document.createTextNode(prefix));
    if (rate) {
      node.appendChild(el("s", "was", money(price)));
      node.appendChild(document.createTextNode(money(price * (1 - rate))));
    } else {
      node.appendChild(document.createTextNode(money(price)));
    }
  }

  var state = { service: "illustration", size: 0, rigging: false, vbridger: false, qty: {} };
  // service picked from the address: /commission-prices#eye-banner (or ?service=eye-banner)
  var wanted = location.hash.slice(1) || new URLSearchParams(location.search).get("service");
  if (PRICES[wanted]) state.service = wanted;

  var boxServices = form.querySelector("[data-services]");
  var boxSizes = form.querySelector("[data-sizes]");
  var rig = form.querySelector("[data-rig]");
  var rigBox = rig.querySelector("input[name=rigging]");
  var rigPrice = rig.querySelector("[data-rig-price]");
  var vbWrap = rig.querySelector("[data-vbridger]");
  var vbBox = vbWrap.querySelector("input");
  var vbPrice = vbWrap.querySelector("[data-vbridger-price]");
  var boxAddons = form.querySelector("[data-addons]");
  var lines = form.querySelector("[data-lines]");
  var total = form.querySelector("[data-total]");
  var notes = form.querySelector("[data-notes]");

  /* promo banner */
  var banner = document.querySelector("[data-promo]");
  if (banner && promoOn) {
    banner.querySelector("[data-promo-title]").textContent = "★ " + PROMO.name + " · " + PROMO.percent + "% OFF";
    banner.hidden = false;
  }

  function pick(group, value, label, checked, onPick) {
    var wrap = el("div", "pick");
    var input = document.createElement("input");
    input.type = "radio"; input.name = group; input.value = value;
    input.id = group + "-" + value; input.checked = checked;
    input.addEventListener("change", onPick);
    var lab = document.createElement("label");
    lab.htmlFor = input.id;
    lab.appendChild(el("span", "nm", label.name));
    var pr = el("span", "pr");
    basePrice(pr, label.price, label.prefix);
    lab.appendChild(pr);
    wrap.appendChild(input); wrap.appendChild(lab);
    return wrap;
  }

  function drawServices() {
    boxServices.textContent = "";
    Object.keys(PRICES).forEach(function (key) {
      var s = PRICES[key];
      boxServices.appendChild(pick("service", key, { name: s.name, price: s.from, prefix: "from " }, key === state.service, function () {
        state.service = key; state.size = 0; state.rigging = false; state.vbridger = false; state.qty = {};
        if (history.replaceState) history.replaceState(null, "", location.pathname + "#" + key);
        drawService();
      }));
    });
  }

  function drawService() {
    var s = PRICES[state.service];
    boxSizes.textContent = "";
    s.sizes.forEach(function (z, i) {
      boxSizes.appendChild(pick("size", z.id, { name: z.name, price: z.price }, i === state.size, function () {
        state.size = i; update();
      }));
    });
    rig.hidden = !s.rigging;
    rigBox.checked = state.rigging;
    vbWrap.hidden = !s.vbridger;
    vbBox.checked = state.vbridger;
    if (s.vbridger) vbPrice.textContent = "+" + money(s.vbridger);

    boxAddons.textContent = "";
    s.addons.forEach(function (a) {
      var li = el("li");
      var info = el("div");
      info.appendChild(el("span", "nm", a.name));
      info.appendChild(el("span", "pr", (s.addonsFrom ? "from +" : "+") + money(a.price)));
      var stepper = el("div", "stepper");
      var minus = el("button", null, "−"); minus.type = "button"; minus.setAttribute("aria-label", "Remove one " + a.name);
      var out = el("output", null, "0"); out.setAttribute("aria-label", a.name + " count");
      var plus = el("button", null, "+"); plus.type = "button"; plus.setAttribute("aria-label", "Add one " + a.name);
      function set(n) {
        n = Math.max(0, Math.min(a.max, n));
        state.qty[a.id] = n; out.textContent = String(n);
        minus.disabled = n === 0; plus.disabled = n === a.max;
        update();
      }
      minus.addEventListener("click", function () { set((state.qty[a.id] || 0) - 1); });
      plus.addEventListener("click", function () { set((state.qty[a.id] || 0) + 1); });
      stepper.appendChild(minus); stepper.appendChild(out); stepper.appendChild(plus);
      li.appendChild(info); li.appendChild(stepper);
      boxAddons.appendChild(li);
      minus.disabled = true;
    });

    var inc = document.querySelector("[data-included]");
    if (inc) {
      inc.textContent = "";
      s.included.forEach(function (t) { inc.appendChild(el("li", null, t)); });
      document.querySelector("[data-included-name]").textContent = s.name.toUpperCase();
    }
    update();
  }

  function line(label, amount, cls) {
    var li = el("li", cls);
    li.appendChild(el("span", null, label));
    li.appendChild(el("b", null, amount));
    lines.appendChild(li);
  }

  function update() {
    var s = PRICES[state.service];
    var z = s.sizes[state.size];
    state.rigging = !!(s.rigging && rigBox.checked);
    if (s.rigging) rigPrice.textContent = "+" + money(z.rigging);

    lines.textContent = "";
    var parts = [s.name + " " + z.name.replace(" (model art)", "")];
    var sum = z.price;
    line(s.name + " · " + z.name, money(z.price));
    if (state.rigging) { line("Rigging · " + z.name.replace(" (model art)", ""), "+" + money(z.rigging)); sum += z.rigging; parts.push("Rigging"); }
    state.vbridger = !!(s.vbridger && vbBox.checked);
    if (state.vbridger) { line("VBridger", "+" + money(s.vbridger)); sum += s.vbridger; parts.push("VBridger"); }
    var fromUsed = false;
    s.addons.forEach(function (a) {
      var n = state.qty[a.id] || 0;
      if (!n) return;
      sum += a.price * n;
      parts.push(a.name.replace(" (per character)", "") + (n > 1 ? " x" + n : ""));
      if (s.addonsFrom) fromUsed = true;
      line(a.name + (n > 1 ? " × " + n : ""), (s.addonsFrom ? "from +" : "+") + money(a.price * n));
    });
    if (rate) {
      var cut = z.price * rate;
      sum -= cut;
      line(PROMO.name + " −" + PROMO.percent + "% (base price)", "−" + money(cut), "cut");
    }
    total.textContent = (fromUsed ? "from " : "") + money(sum);

    /* shared with paypal.js: what the client is about to pay for */
    window.STARRYANN_ORDER = {
      summary: parts.join(" + ") + (rate ? " (" + PROMO.name + " -" + PROMO.percent + "%)" : ""),
      total: Math.round(sum * 100) / 100,
      quoteFirst: fromUsed
    };
    document.dispatchEvent(new CustomEvent("starryann:order"));

    notes.textContent = "";
    if (fromUsed) notes.appendChild(el("li", null, "Some add-ons are starting prices, so your final total may be higher."));
    if (rate) notes.appendChild(el("li", "hot", "On Ko-fi, mention the " + PROMO.name + " so Annie applies it to your quote. With PayPal it's already in the total."));
    notes.appendChild(el("li", null, "On Ko-fi this is an estimate, and Annie confirms the final price with you."));
    notes.appendChild(el("li", null, "Turnaround depends on the queue: usually 14–20 days for art only, 15–30 days with rigging or animation."));
  }

  rigBox.addEventListener("change", update);
  vbBox.addEventListener("change", update);
  window.addEventListener("hashchange", function () {
    var key = location.hash.slice(1);
    if (!PRICES[key] || key === state.service) return;
    state.service = key; state.size = 0; state.rigging = false; state.vbridger = false; state.qty = {};
    drawServices(); drawService();
  });
  drawServices();
  drawService();
  form.hidden = false;
})();
