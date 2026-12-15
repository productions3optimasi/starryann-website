/* StarryAnn commission calculator.
   All prices (USD) live in PRICES below, taken from ko-fi.com/starryann/commissions (5 Dec 2026).
   Promo: set percent to 0 to switch it off. It also switches itself off after the end date. */

var PROMO = {
  name: "WINTER SALE",
  percent: 25,            // discount on the base price (size / tier) only
  ends: "2026-12-31"      // last day of the promo (YYYY-MM-DD)
};

var PRICES = {
  "illustration": {
    name: "Anime Illustration",
    from: 70,
    sizes: [
      { id: "headshot", name: "Headshot (Icon)", price: 45 },
      { id: "half-body", name: "Half body", price: 70 },
      { id: "thigh-up", name: "Thigh up", price: 80 },
      { id: "full-body", name: "Full body", price: 90 }
    ],
    rigging: null,
    addonsFrom: false,
    addons: [
      { id: "background", name: "Background", price: 75, max: 1 },
      { id: "animation", name: "Animation", price: 75, max: 1 },
      { id: "character", name: "Additional Character (per character)", price: 65, max: 9 }
    ],
    included: [
      "High-res artboard up to 4000 px (other sizes on request)",
      "Plain, gradient or transparent background",
      "Unlimited revisions during the sketch stage",
      "Commercial use license"
    ]
  },
  "eye-banner": {
    name: "Eye Banner",
    from: 45,
    sizes: [
      { id: "eye-banner", name: "Eye Banner", price: 45 }
    ],
    rigging: null,
    addonsFrom: false,
    addons: [
      { id: "animation", name: "Animation", price: 60, max: 1 },
      { id: "accessories", name: "Accessories", price: 15, max: 9 },
      { id: "day-night", name: "Night Light & Day Light", price: 40, max: 1 }
    ],
    included: [
      "JPEG and transparent PNG files",
      "3000 × 1000 px at 350 DPI (other sizes on request)",
      "Commercial use",
      "Unlimited revisions during the sketch stage"
    ]
  },
  "live2d": {
    name: "Live2D Model",
    from: 100,
    sizes: [
      { id: "bust-up", name: "Bust up (model art)", price: 100, rigging: 100 },
      { id: "half-body", name: "Half body (model art)", price: 200, rigging: 200 },
      { id: "full-body", name: "Full body (model art)", price: 300, rigging: 300 }
    ],
    rigging: true,
    vbridger: 300,          // VBridger checkbox next to rigging (added 11 Dec 2026)
    addonsFrom: true,
    addons: [
      { id: "expression", name: "Extra Expression", price: 20, max: 9 },
      { id: "toggles", name: "Extra Toggles", price: 30, max: 9 },
      { id: "outfit", name: "Extra Outfit", price: 70, max: 9 },
      { id: "pet", name: "Extra Pet", price: 50, max: 9 }
    ],
    included: [
      "High-res PNG and JPG files",
      "Free expressions: Happy, Sad and Angry",
      "Commercial use for streaming",
      "Ready-to-use MOC3 file for VTube Studio (when you add rigging)",
      "Unlimited revisions, as long as the approved concept or sketch doesn't change",
      "Free showcase design"
    ]
  },
  "chibi-live2d": {
    name: "Chibi Live2D Model",
    from: 200,
    sizes: [
      { id: "full-body", name: "Full body (model art)", price: 200, rigging: 200 }
    ],
    rigging: true,
    vbridger: 100,          // VBridger checkbox next to rigging (was an add-on on Ko-fi)
    addonsFrom: true,
    addons: [
      { id: "expression", name: "Extra Expression", price: 20, max: 9 },
      { id: "toggles", name: "Extra Toggles", price: 30, max: 9 },
      { id: "outfit", name: "Extra Outfit", price: 70, max: 9 },
      { id: "pet", name: "Extra Pet", price: 50, max: 9 }
    ],
    included: [
      "High-res PNG and JPG files",
      "Free expressions: Happy, Sad and Angry",
      "Commercial use for streaming",
      "Ready-to-use MOC3 file for VTube Studio (when you add rigging)",
      "Unlimited revisions, as long as the approved concept or sketch doesn't change",
      "Free showcase design"
    ]
  }
};

(function () {
  "use strict";
  var form = document.getElementById("calc");
  if (!form) return;

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var promoOn = (function () {
    if (!PROMO || !(PROMO.percent > 0)) return false;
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
    banner.querySelector("[data-promo-note]").textContent =
      "Base price only · add-ons & rigging at normal price · until " + endsText;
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
