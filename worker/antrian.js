/* Order queue: Annie's private list in the Studio, and the public board on /commission-queue.
   This repository is public, so orders are NEVER written here. They live in a Durable Object (private storage of this
   Worker, class QueueStore below). Only publicBoard() decides what visitors see: masked name, service and stage. */

export const STAGES = ["queue", "wip", "done"];
export const SERVICES = { "illustration": "Anime Illustration", "eye-banner": "Eye Banner", "live2d": "Live2D Model", "chibi-live2d": "Chibi Live2D Model", "other": "Other" };
const PAID = ["none", "half", "full"];
const DONE_DAYS = 30, DONE_MAX = 6, MAX_ORDERS = 3000;

/* "Shybocchi" -> "Sh***chi". Always three stars, so the length stays hidden too. */
export function maskName(name) {
  const c = Array.from(String(name).trim()), n = c.length;
  const [a, b] = n >= 8 ? [2, 3] : n >= 6 ? [2, 1] : n >= 4 ? [1, 1] : n === 3 ? [1, 0] : [0, 0];
  return c.slice(0, a).join("") + "***" + (b ? c.slice(n - b).join("") : "");
}

const byPlace = (a, b) => a.pos - b.pos || a.id - b.id;
const byDone = (a, b) => (a.done < b.done ? 1 : a.done > b.done ? -1 : b.id - a.id);
export function sortOrders(list) {
  return STAGES.flatMap((s) => list.filter((o) => o.stage === s).sort(s === "done" ? byDone : byPlace));
}

export function publicBoard(list, now = Date.now()) {
  const from = new Date(now - DONE_DAYS * 864e5).toISOString(), out = { queue: [], wip: [], done: [] };
  for (const o of sortOrders(list)) {
    if (o.hidden || o.fresh || (o.stage === "done" && (o.done < from || out.done.length >= DONE_MAX))) continue;
    out[o.stage].push({ name: maskName(o.client), service: SERVICES[o.service] });
  }
  return out;
}

const line = (v, max, what) => {
  const t = String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  if (Array.from(t).length > max) throw new Error(what + " terlalu panjang (maksimal " + max + " huruf)");
  return t;
};
function fields(x) {
  const o = { client: line(x.client, 60, "Nama klien"), contact: line(x.contact, 120, "Kontak"), detail: line(x.detail, 200, "Rincian") };
  if (!o.client) throw new Error("Isi nama kliennya");
  if (!Object.hasOwn(SERVICES, x.service)) throw new Error("Pilih layanannya");
  o.service = x.service;
  const price = x.price === "" || x.price == null ? 0 : Number(x.price);
  if (!Number.isFinite(price) || price < 0 || price > 100000) throw new Error("Harga tidak benar");
  o.price = Math.round(price * 100) / 100;
  if (!PAID.includes(x.paid)) throw new Error("Status bayar tidak benar");
  o.paid = x.paid;
  o.due = String(x.due || "");
  if (o.due && (!/^\d{4}-\d{2}-\d{2}$/.test(o.due) || isNaN(Date.parse(o.due + "T00:00:00Z")))) throw new Error("Tanggal target tidak benar");
  o.note = String(x.note ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim();
  if (o.note.length > 1000) throw new Error("Catatan terlalu panjang (maksimal 1000 huruf)");
  o.hidden = !!x.hidden;
  return o;
}

const key = (id) => "o:" + String(id).padStart(8, "0");
const all = async (storage) => [...(await storage.list({ prefix: "o:" })).values()];

/* A paid order that arrives by itself (worker/paypal.js). ref = the payment's own number: a repeated message changes nothing.
   fresh = not on the public board until Annie approves it. */
export async function addPaid(storage, { ref, order }, now = new Date().toISOString()) {
  if (await storage.get("ref:" + ref)) return false;
  const list = await all(storage), id = (await storage.get("next")) || 1;
  const pos = Math.max(0, ...list.filter((o) => o.stage === "queue").map((o) => o.pos)) + 1;
  await storage.put({ next: id + 1, ["ref:" + ref]: id, [key(id)]: { id, ...fields(order), stage: "queue", pos, created: now, done: "", fresh: true } });
  return true;
}

/* One change from the Studio. storage: get, put, delete, list. Returns the whole list in display order. */
export async function change(storage, body, now = new Date().toISOString()) {
  const list = await all(storage);
  const last = (stage) => Math.max(0, ...list.filter((o) => o.stage === stage).map((o) => o.pos)) + 1;
  if (body.op === "add") {
    if (list.length >= MAX_ORDERS) throw new Error("Daftar order penuh");
    const id = ((await storage.get("next")) || 1), stage = body.order && body.order.stage || "queue";
    if (!STAGES.includes(stage)) throw new Error("Tahap tidak dikenal");
    const o = { id, ...fields(body.order || {}), stage, pos: last(stage), created: now, done: stage === "done" ? now : "" };
    await storage.put({ next: id + 1, [key(id)]: o });
    return sortOrders(list.concat(o));
  }
  const o = list.find((x) => x.id === body.id);
  if (!o) throw new Error("Order ini sudah tidak ada. Muat ulang halaman.");
  if (body.op === "delete") {
    await storage.delete(key(o.id));
    return sortOrders(list.filter((x) => x !== o));
  }
  if (body.op === "edit") Object.assign(o, fields(body.order || {}));
  else if (body.op === "approve") o.fresh = false;
  else if (body.op === "stage") {
    if (!STAGES.includes(body.stage)) throw new Error("Tahap tidak dikenal");
    o.fresh = false;
    if (o.stage !== body.stage) Object.assign(o, { pos: last(body.stage), stage: body.stage, done: body.stage === "done" ? now : "" });
  } else if (body.op === "up" || body.op === "down") {
    const g = list.filter((x) => x.stage === o.stage).sort(byPlace), t = g[g.indexOf(o) + (body.op === "up" ? -1 : 1)];
    if (o.stage !== "done" && t) {
      [o.pos, t.pos] = [t.pos, o.pos];
      await storage.put({ [key(o.id)]: o, [key(t.id)]: t });
    }
    return sortOrders(list);
  } else throw new Error("Perintah tidak dikenal");
  await storage.put({ [key(o.id)]: o });
  return sortOrders(list);
}

/* The private storage. Reached only through worker/studio.js, never directly from the internet.
   Requests run one at a time, so two open tabs cannot overwrite each other. */
export class QueueStore {
  constructor(state) { this.state = state; this.storage = state.storage; }
  async fetch(request) {
    const reply = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });
    const path = new URL(request.url).pathname;
    if (path === "/public") return reply(200, publicBoard(await all(this.storage)));
    if (request.method !== "POST") return reply(200, { orders: sortOrders(await all(this.storage)) });
    const body = await request.json();
    return this.state.blockConcurrencyWhile(async () => {
      try { if (path === "/paid") return reply(200, { added: await addPaid(this.storage, body) }); return reply(200, { orders: await change(this.storage, body) }); }
      catch (e) { return reply(400, { error: String(e.message || e) }); }
    });
  }
}
