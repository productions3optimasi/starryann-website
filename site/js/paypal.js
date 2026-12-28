/* StarryAnn: pay a commission directly with PayPal, using the total from calculator.js.

   The Client IDs come from developer.paypal.com > Apps & Credentials (the "Client ID", which is public).
   On this laptop (localhost) the SANDBOX one is used, so tests only move play money.
   On the real website the LIVE one is used automatically.
   NEVER paste the "Secret" here or anywhere else on the site.
   Both empty = the PAY WITH PAYPAL button stays hidden and only Ko-fi shows. */

var PAYPAL_CLIENT_ID_SANDBOX = "Aetkgsy94peXEYRhOCGf-qZD5ZAlFFTDe_RWU9lsWsFyxSyklPcAWPJdcuoNMX8CAZkALULBQg2u4E_Z";
var PAYPAL_CLIENT_ID_LIVE = "BAAqE5yTRrGlx46HfE3bYSjmzK03mEwUNiiXF5sQM9O8pUEJAOFhLukHFOxZqiykpm9RmP1sghwP7dRKe4";
var PAYPAL_CLIENT_ID = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) ? PAYPAL_CLIENT_ID_SANDBOX : PAYPAL_CLIENT_ID_LIVE;
var PAYPAL_CURRENCY = "USD";

(function () {
  "use strict";
  var openBtn = document.querySelector("[data-pay-open]");
  var box = document.querySelector("[data-paypal]");
  if (!openBtn || !box || !PAYPAL_CLIENT_ID) return;

  var form = document.getElementById("calc");
  var quoteNote = document.querySelector("[data-pay-quote]");
  var fullOut = box.querySelector("[data-pay-full]");
  var halfOut = box.querySelector("[data-pay-half]");
  var handle = box.querySelector("input[name=handle]");
  var handleLabel = box.querySelector("[data-contact-label]");
  var tos = box.querySelector("input[name=tos]");
  var errorBox = box.querySelector("[data-pay-error]");
  var slot = box.querySelector("[data-paypal-buttons]");
  var paid = document.querySelector("[data-paid]");
  var pop = document.getElementById("pay-pop");
  var loaded = false;
  var custom = ""; // the order as sent to PayPal, kept for report()

  // bring the thank-you message on the page into view (the PayPal window had the focus)
  function showPaid() {
    paid.scrollIntoView({ behavior: "smooth", block: "center" });
    paid.focus({ preventScroll: true });
  }
  if (pop) {
    pop.querySelector("[data-pop-close]").addEventListener("click", function () { pop.close(); });
    pop.addEventListener("click", function (e) { if (e.target === pop) pop.close(); });
    pop.addEventListener("close", showPaid);
  }

  function money(n) { return "$" + (Number.isInteger(n) ? String(n) : n.toFixed(2)); }
  function order() { return window.STARRYANN_ORDER || { summary: "", total: 0, quoteFirst: true }; }
  function half(total) { return Math.round(total * 50) / 100; }
  function radio(name) { return box.querySelector("input[name=" + name + "]:checked").value; }
  function amountNow() { var t = order().total; return radio("paypart") === "half" ? half(t) : t; }
  function cleanHandle() { return handle.value.trim().replace(/^@+/, "").replace(/[^\w.\-#]/g, "").slice(0, 32); }

  function showError(text) {
    errorBox.textContent = text;
    errorBox.hidden = !text;
  }

  /* keep the button, the 2 price options and the quote note in step with the calculator */
  function sync() {
    var o = order();
    openBtn.hidden = o.quoteFirst;
    quoteNote.hidden = !o.quoteFirst;
    if (o.quoteFirst) { box.hidden = true; openBtn.setAttribute("aria-expanded", "false"); }
    fullOut.textContent = money(o.total);
    halfOut.textContent = money(half(o.total)) + " now";
  }
  document.addEventListener("starryann:order", sync);
  sync();

  box.addEventListener("change", function (e) {
    if (e.target.name === "contact") {
      handleLabel.textContent = "Your " + (e.target.value === "X" ? "X" : "Discord") + " username";
    }
    showError("");
  });
  // Enter in the username box must not reload the page
  form.addEventListener("submit", function (e) { e.preventDefault(); });

  function check() {
    if (order().quoteFirst || !(order().total > 0)) return "Please pick your order in the calculator first.";
    if (!cleanHandle()) { handle.focus(); return "Please type your " + radio("contact") + " username so Annie can reach you."; }
    if (!tos.checked) { tos.focus(); return "Please read and tick the commission rules first."; }
    return "";
  }

  function render() {
    slot.textContent = "";
    window.paypal.Buttons({
      style: { layout: "vertical", color: "gold", shape: "rect", label: "pay" },
      onClick: function (data, actions) {
        var problem = check();
        showError(problem);
        return problem ? actions.reject() : actions.resolve();
      },
      createOrder: function (data, actions) {
        var o = order();
        var part = radio("paypart") === "half" ? "PART 1 OF 2 (50%)" : "PAID IN FULL";
        var contact = radio("contact") + ": " + cleanHandle();
        // read by worker/paypal.js, which puts the paid order in Annie's queue
        custom = (contact + " | " + (radio("paypart") === "half" ? "half " : "full ") + o.total.toFixed(2) + " | " + o.summary).slice(0, 127);
        return actions.order.create({
          purchase_units: [{
            description: (contact + " | " + part + " | " + o.summary).slice(0, 127),
            custom_id: custom,
            soft_descriptor: "STARRYANN",
            amount: { currency_code: PAYPAL_CURRENCY, value: amountNow().toFixed(2) }
          }],
          application_context: { shipping_preference: "NO_SHIPPING", brand_name: "StarryAnn" }
        });
      },
      onApprove: function (data, actions) {
        return actions.order.capture().then(function (details) {
          var where = radio("contact");
          var text = "Thank you! Your payment (" + money(amountNow()) + ") went through. Annie will message you on " +
            where + " at @" + cleanHandle() + ".";
          if (radio("paypart") === "half") text += " The other 50% is sent to you as a PayPal invoice before the final files.";
          var say = function (t) {
            paid.querySelector("[data-paid-text]").textContent = t;
            if (pop) pop.querySelector("[data-pop-text]").textContent = t;
          };
          say(text);
          // the ANN- number comes from Annie's queue; without an answer the client still gets PayPal's own ID
          report(details).then(function (number) {
            say(text + (number ? " Your order number is " + number + "." : " Your PayPal order ID is " + (details.id || data.orderID) + "."));
          });
          box.hidden = true;
          openBtn.hidden = true;
          paid.hidden = false;
          // a thank-you popup first; the same message also stays on the page underneath
          if (pop && typeof pop.showModal === "function") pop.showModal();
          else showPaid();
        });
      },
      onCancel: function () { showError("Payment cancelled. Nothing was charged."); },
      onError: function () { showError("PayPal had a problem. Nothing was charged. Please try again, or request on Ko-fi instead."); }
    }).render(slot);
  }

  /* tell Annie's Studio about the payment (worker/paypal.js, pageReport). Never bothers the client: PayPal's email is the real proof.
     Gives the order number (ANN-001), or "" when there is none within 6 seconds. */
  function report(details) {
    try {
      var unit = details.purchase_units[0], c = unit.payments.captures[0];
      if (c.status !== "COMPLETED") return Promise.resolve("");
      var sent = fetch("/api/paid", { method: "POST", keepalive: true, headers: { "content-type": "application/json" },
        body: JSON.stringify({ order: details.id, capture: c.id, amount: c.amount.value, custom: c.custom_id || unit.custom_id || custom }) })
        .then(function (r) { return r.ok ? r.json() : {}; })
        .then(function (j) { return /^ANN-\d+$/.test(j.number) ? j.number : ""; })
        .catch(function () { return ""; });
      return Promise.race([sent, new Promise(function (ok) { setTimeout(ok, 6000, ""); })]);
    } catch (e) { return Promise.resolve(""); /* nothing to report */ }
  }

  /* PayPal's script is only loaded when the client opens the PayPal option */
  function load() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement("script");
    s.src = "https://www.paypal.com/sdk/js?client-id=" + encodeURIComponent(PAYPAL_CLIENT_ID) +
      "&currency=" + PAYPAL_CURRENCY + "&intent=capture&components=buttons";
    s.onload = render;
    s.onerror = function () {
      loaded = false;
      slot.textContent = "";
      showError("PayPal couldn't load. Check your connection, or request on Ko-fi instead.");
    };
    document.head.appendChild(s);
  }

  openBtn.addEventListener("click", function () {
    var open = box.hidden;
    box.hidden = !open;
    openBtn.setAttribute("aria-expanded", String(open));
    if (open) { load(); handle.focus(); }
  });
})();
