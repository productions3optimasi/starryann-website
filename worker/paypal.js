/* PayPal webhook: POST /api/paypal-hook. PayPal calls it after a payment, and the order lands in Annie's queue (antrian.js)
   as "fresh": only she sees it until she approves it.
   The address is public, so nothing is believed until PayPal's signature is checked ("self verification": signature over
   transmission id | time | webhook id | crc32 of the body, with the certificate from paypal.com). No PayPal Secret needed.
   Settings in Cloudflare: PAYPAL_WEBHOOK_ID (real payments) and, only for tests, PAYPAL_WEBHOOK_ID_SANDBOX (play money). */

import { SERVICES } from "./antrian.js";

const CERT = /^https:\/\/api(?:-m)?(\.sandbox)?\.paypal\.com\/v1\/notifications\/certs\/[\w-]+$/;
const MAX_BODY = 100000;

export function crc32(bytes) {
  let c = ~0;
  for (const b of bytes) { c ^= b; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; }
  return ~c >>> 0;
}
const bin = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

/* The public key inside an X.509 certificate (first one in the PEM file). */
export function publicKey(pem) {
  const m = /-----BEGIN CERTIFICATE-----([\s\S]+?)-----END CERTIFICATE-----/.exec(pem);
  if (!m) throw new Error("no certificate");
  const d = bin(m[1].replace(/\s+/g, ""));
  const at = (p) => { // one DER element: where its content starts and ends
    let n = d[p + 1], s = p + 2;
    if (n & 128) { let k = n & 127; n = 0; while (k--) n = n * 256 + d[s++]; }
    if (!(s + n <= d.length)) throw new Error("bad certificate");
    return { tag: d[p], start: s, end: s + n };
  };
  let p = at(at(0).start).start;          // Certificate > tbsCertificate
  if (at(p).tag === 0xa0) p = at(p).end;  // version
  for (let i = 0; i < 5; i++) p = at(p).end; // serial, algorithm, issuer, validity, subject
  return d.slice(p, at(p).end);
}

/* "live", "sandbox", or "" when the call did not come from PayPal. */
export async function verify(headers, bytes, env, get = fetch) {
  const h = (n) => headers.get("paypal-" + n) || "", url = h("cert-url"), m = CERT.exec(url);
  if (!m || !h("transmission-id") || !h("transmission-sig")) return "";
  const id = m[1] ? env.PAYPAL_WEBHOOK_ID_SANDBOX : env.PAYPAL_WEBHOOK_ID;
  if (!id) return "";
  const r = await get(url, { redirect: "manual", cf: { cacheTtl: 86400 } });
  if (r.status !== 200) throw new Error("certificate not available");
  const key = await crypto.subtle.importKey("spki", publicKey(await r.text()), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const text = [h("transmission-id"), h("transmission-time"), id.trim(), crc32(bytes)].join("|");
  let sig; try { sig = bin(h("transmission-sig")); } catch { return ""; }
  return (await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, new TextEncoder().encode(text))) ? (m[1] ? "sandbox" : "live") : "";
}

/* The order in a payment event, or null when the event is about something else.
   custom_id comes from site/js/paypal.js: "Discord: name | half 45.55 | Eye Banner Full + Extra Expression x2" */
export function readPayment(event, mode) {
  const r = event && event.resource;
  if (!r || event.event_type !== "PAYMENT.CAPTURE.COMPLETED" || r.status !== "COMPLETED" || !r.id) return null;
  const custom = String(r.custom_id || ""), number = r.supplementary_data?.related_ids?.order_id || "";
  if (custom ? !/^(Discord|X): /.test(custom) : !number) return null;
  const [contact, part = "", ...rest] = custom.split(" | "), detail = rest.join(" | ");
  const usd = r.amount?.currency_code === "USD", got = usd ? Number(r.amount.value) || 0 : 0;
  const half = /^half /.test(part), told = Number(part.split(" ")[1]);
  const price = !half ? got : Math.abs(told - got * 2) < 0.03 ? told : got * 2; // the total is only believed when it fits the money
  const service = Object.keys(SERVICES).find((k) => detail.startsWith(SERVICES[k])) || "other";
  const note = (mode === "sandbox" ? ["UJI SANDBOX, uang mainan"] : mode === "page" ? ["BELUM DIBUKTIKAN: laporan dari halaman web, cocokkan dulu di PayPal"] : [])
    .concat("PayPal: dibayar " + (r.amount?.value ?? "?") + " " + (r.amount?.currency_code ?? "") + (half ? " (bagian 1 dari 2)" : ""))
    .concat(number ? "Nomor order PayPal: " + number : [], "Nomor transaksi: " + r.id);
  return { ref: "paypal:" + r.id, got, order: {
    client: contact.replace(/^\w+: /, "") || "PayPal " + number, contact, service, detail: detail.slice(0, 200),
    price, paid: half ? "half" : "full", due: "", note: note.join("\n"), hidden: false } };
}

/* POST /api/paid: our own page tells us about a payment right after PayPal accepted it (site/js/paypal.js).
   Anyone could fake this, so the order is marked as not proven. When PayPal's own signed message arrives later, it
   replaces these details (addPaid in antrian.js). */
export async function pageReport(request, origin, claim) {
  if (request.method !== "POST") return 405;
  if (request.headers.get("origin") !== origin) return 403;
  if (Number(request.headers.get("content-length") || 0) > 4000) return 413;
  const text = await request.text();
  if (text.length > 4000) return 413;
  let b; try { b = JSON.parse(text); } catch { return 400; }
  const s = (v) => (typeof v === "string" ? v : "");
  if (!b || !/^[A-Z0-9]{12,24}$/.test(s(b.capture)) || !/^[A-Z0-9]{12,24}$/.test(s(b.order)) || !/^\d{1,5}\.\d{2}$/.test(s(b.amount)) || !(Number(b.amount) > 0)) return 400;
  if (!/^(Discord|X): \S/.test(s(b.custom)) || b.custom.length > 127) return 400;
  const paid = readPayment({ event_type: "PAYMENT.CAPTURE.COMPLETED", resource: { id: b.capture, status: "COMPLETED", custom_id: b.custom,
    amount: { value: b.amount, currency_code: "USD" }, supplementary_data: { related_ids: { order_id: b.order } } } }, "page");
  return (await claim(paid)).status;
}

export async function paypalHook(request, env, add, get) {
  if (request.method !== "POST") return 405;
  if (!env.PAYPAL_WEBHOOK_ID && !env.PAYPAL_WEBHOOK_ID_SANDBOX) return 503;
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY) return 413;
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_BODY) return 413;
  const mode = await verify(request.headers, bytes, env, get);
  if (!mode) return 403;
  const paid = readPayment(JSON.parse(new TextDecoder().decode(bytes)), mode);
  if (paid && !(await add(paid, mode)).ok) return 500; // PayPal tries again later
  return 200;
}
