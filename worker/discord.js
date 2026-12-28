/* A short message in Annie's private Discord channel for every new paid order.
   DISCORD_WEBHOOK is a Secret in Cloudflare: whoever has that address can post in the channel, so never write it here.
   Not set = no message, everything else keeps working. */

import { SERVICES, orderNo } from "./antrian.js";

const HOOK = /^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;

/* client text shows as plain text: no formatting, links or pings */
const plain = (v) => String(v ?? "").replace(/\s+/g, " ").replace(/:\/\//g, " ").replace(/[\\*_~`|<>[\]()#@]/g, "\\$&").slice(0, 300);

export function orderText({ order, got }, proven, test, id) {
  return [
    (test ? "🧪 **UJI SANDBOX, uang mainan**\n" : "") + "🌟 **Order baru" + (id ? " " + orderNo(id) : "") + "**",
    "Klien: " + plain(order.contact),
    "Pesanan: " + (plain(order.detail) || SERVICES[order.service]),
    "Bayar: $" + Number(got).toFixed(2) + (order.paid === "half" ? " (bagian 1 dari 2, total $" + Number(order.price).toFixed(2) + ")" : " (lunas)"),
    proven ? "Sudah dibuktikan oleh PayPal." : "⚠️ Belum dibuktikan. Cocokkan dulu di PayPal.",
    "Buka Studio: <https://starryann.com/studio>",
  ].join("\n");
}

/* "" when sent, otherwise the reason in Indonesian (never the address itself) */
export async function notify(env, content, send = fetch) {
  const url = String(env.DISCORD_WEBHOOK || "").trim();
  if (!url) return "DISCORD_WEBHOOK belum dipasang di Cloudflare.";
  if (!HOOK.test(url)) return "Isi DISCORD_WEBHOOK bukan alamat webhook Discord. Salin ulang dari Discord.";
  try {
    const r = await send(url, { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: content.slice(0, 1900), allowed_mentions: { parse: [] }, flags: 4 }) });
    if (r.ok) return "";
    return r.status === 401 || r.status === 404 ? "Webhook itu sudah tidak ada di Discord. Buat yang baru." : "Discord menolak pesan (" + r.status + "). Coba lagi sebentar.";
  } catch { return "Discord tidak menjawab. Coba lagi sebentar."; }
}
