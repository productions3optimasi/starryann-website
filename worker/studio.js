/* StarryAnn Studio: the small server behind starryann.com/studio.
   Every other address is served straight from the site/ folder; this code only runs for the routes listed in
   wrangler.jsonc (run_worker_first). The page is worker/studio.html (bundled as text); its CSS and JS are public
   files in site/ (site/studio.css, site/js/studio.js) and hold no secrets.

   Two locks:
   1. Cloudflare Access (Zero Trust) asks for a one-time code sent to Annie's email before /studio opens.
   2. This code checks the Access pass again (signature, audience, expiry, email). Missing settings = locked.

   Saving writes one commit to GitHub; Workers Builds then publishes the site in about a minute.

   Settings in the Cloudflare dashboard (Worker > Settings > Variables and Secrets, type "Secret"), set by Annie:
     GITHUB_TOKEN  fine-grained token: only this repository, Contents read and write
     ACCESS_TEAM   team domain, e.g. something.cloudflareaccess.com
     ACCESS_AUD    Application Audience (AUD) tag of the /studio Access application
     STUDIO_EMAIL  the email allowed in (Annie's)
     PAYPAL_WEBHOOK_ID, PAYPAL_WEBHOOK_ID_SANDBOX  see worker/paypal.js
   Never put these values in this repository. */

import PAGE from "./studio.html"; // the Studio page itself: bundled here, never a public file in site/
import { WORKS_FILE, WORK_PAGES, readWorks, applyWorks, mergeWorks, checkPicture } from "./karya.js";
import { pageReport, paypalHook } from "./paypal.js";
import { notify, orderText } from "./discord.js";
import { orderNo } from "./antrian.js";
export { QueueStore } from "./antrian.js"; // private order storage, bound as env.QUEUE in wrangler.jsonc

const REPO = "productions3optimasi/starryann-website";
const BRANCH = "main";
const DATA_FILE = "site/js/prices.js";
const COMMS_FILES = ["site/index.html", "site/play.html", "site/commission-queue.html", "site/about-starryann.html", "alat/bagian/status-komisi.txt"];
const FROM_FILES = ["site/play.html", "site/commission-prices.html"];
const SERVICES = ["illustration", "eye-banner", "live2d", "chibi-live2d"];
const MAX_PRICE = 10000;

/* ---------- data file ---------- */

export function readData(text) {
  const a = text.indexOf("/*DATA*/"), b = text.indexOf("/*END*/");
  if (a < 0 || b < a) throw new Error("prices.js markers missing");
  return JSON.parse(text.slice(a + 8, b));
}

export function writeData(text, data) {
  const a = text.indexOf("/*DATA*/"), b = text.indexOf("/*END*/");
  return text.slice(0, a + 8) + JSON.stringify(data, null, 2) + text.slice(b);
}

function price(v, what) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0 || n > MAX_PRICE) throw new Error(what + ": price must be a whole number from 0 to " + MAX_PRICE);
  return n;
}

/* Only values change: services, sizes and add-ons (names, ids, order) always come from the current file. */
export function mergeChanges(current, patch) {
  const next = JSON.parse(JSON.stringify(current));
  const notes = [];
  if (patch.comms !== undefined) {
    if (patch.comms !== "OPEN" && patch.comms !== "CLOSED") throw new Error("COMMS must be OPEN or CLOSED");
    if (patch.comms !== next.comms) notes.push("COMMS " + next.comms + " → " + patch.comms);
    next.comms = patch.comms;
  }
  if (patch.promo) {
    const p = patch.promo, o = next.promo;
    const name = String(p.name ?? o.name).trim().toUpperCase();
    if (!/^[A-Z0-9 &'!.\-★]{1,30}$/.test(name)) throw new Error("Sale name: 1–30 letters, numbers, spaces or & ' ! . -");
    const percent = Number(p.percent ?? o.percent);
    if (!Number.isInteger(percent) || percent < 1 || percent > 90) throw new Error("Sale percent must be 1–90");
    const ends = String(p.ends ?? o.ends);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ends) || isNaN(Date.parse(ends + "T00:00:00Z"))) throw new Error("Sale end date is not valid");
    const on = p.on === undefined ? o.on !== false : !!p.on;
    if (on !== (o.on !== false)) notes.push("Sale " + (on ? "on" : "off"));
    if (name !== o.name) notes.push("Sale name " + name);
    if (percent !== o.percent) notes.push("Sale " + o.percent + "% → " + percent + "%");
    if (ends !== o.ends) notes.push("Sale ends " + ends);
    next.promo = { on, name, percent, ends };
  }
  for (const key of Object.keys(patch.prices || {})) {
    const s = next.prices[key], ps = patch.prices[key];
    if (!s) throw new Error("Unknown service " + key);
    const set = (obj, field, v, label) => {
      if (v === undefined) return;
      const n = price(v, label);
      if (obj[field] !== n) notes.push(label + " $" + obj[field] + " → $" + n);
      obj[field] = n;
    };
    set(s, "from", ps.from, s.name + " starting price");
    if (s.vbridger !== undefined) set(s, "vbridger", ps.vbridger, s.name + " VBridger");
    for (const id of Object.keys(ps.sizes || {})) {
      const z = s.sizes.find((x) => x.id === id);
      if (!z) throw new Error("Unknown size " + key + "/" + id);
      set(z, "price", ps.sizes[id].price, s.name + " " + z.name);
      if (z.rigging !== undefined) set(z, "rigging", ps.sizes[id].rigging, s.name + " " + z.name + " rigging");
    }
    for (const id of Object.keys(ps.addons || {})) {
      const a = s.addons.find((x) => x.id === id);
      if (!a) throw new Error("Unknown add-on " + key + "/" + id);
      set(a, "price", ps.addons[id], s.name + " " + a.name);
    }
  }
  return { data: next, notes };
}

/* Puts the new values into the pages. files: { path: text } -> only the files that changed. */
export function applyToFiles(files, data) {
  const out = {};
  const comms = "COMMS: " + data.comms;
  for (const path of Object.keys(files)) {
    let t = files[path];
    if (path === DATA_FILE) t = writeData(t, data);
    if (path.endsWith("status-komisi.txt")) t = comms;
    else if (COMMS_FILES.includes(path)) t = t.replace(/(<span class="comms[^"]*" data-comms>)[^<]*(<\/span>)/g, (m, a, b) => a + comms + b)
      .replace(/(<dd data-comms-status>)[^<]*/g, (m, a) => a + "comms " + data.comms.toLowerCase()); // About page
    if (FROM_FILES.includes(path)) {
      for (const key of SERVICES) {
        const from = data.prices[key] && data.prices[key].from;
        if (from === undefined) continue;
        t = t.replace(new RegExp('(data-from="' + key + '">)\\$\\d+', "g"), (m, a) => a + "$" + from);
      }
      if (path === "site/commission-prices.html") {
        /* replacer functions, never "$1" strings: a price like $120 would be read as group 12 */
        const f = (k) => (m, a) => a + "$" + data.prices[k].from;
        t = t.replace(/(<meta (?:name="description"|property="og:description") content="[^"]*)/g, (m) =>
          m.replace(/(illustration from )\$\d+/gi, f("illustration"))
           .replace(/(eye banner from )\$\d+/gi, f("eye-banner"))
           .replace(/((?<!chibi )Live2D(?: model)? from )\$\d+/g, f("live2d"))
           .replace(/(chibi Live2D(?: model)? from )\$\d+/gi, f("chibi-live2d")));
      }
    }
    if (t !== files[path]) out[path] = t;
  }
  return out;
}

/* ---------- Cloudflare Access check ---------- */

function b64url(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(s + "===".slice((s.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
let certCache = { at: 0, team: "", keys: [] };

export async function checkAccess(request, env, now = Date.now()) {
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  const team = String(env.ACCESS_TEAM || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
  if (!token || !team || !env.ACCESS_AUD || !env.STUDIO_EMAIL) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  let header, payload;
  try {
    header = JSON.parse(new TextDecoder().decode(b64url(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(b64url(parts[1])));
  } catch (e) { return null; }
  if (header.alg !== "RS256") return null;
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!aud.includes(env.ACCESS_AUD)) return null;
  if (payload.iss !== "https://" + team) return null;
  if (!(payload.exp * 1000 > now)) return null;
  if (String(payload.email || "").toLowerCase() !== String(env.STUDIO_EMAIL).trim().toLowerCase()) return null;
  if (certCache.team !== team || now - certCache.at > 3600e3 || !certCache.keys.some((k) => k.kid === header.kid)) {
    const r = await fetch("https://" + team + "/cdn-cgi/access/certs");
    if (!r.ok) return null;
    certCache = { at: now, team, keys: (await r.json()).keys || [] };
  }
  const jwk = certCache.keys.find((k) => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64url(parts[2]), new TextEncoder().encode(parts[0] + "." + parts[1]));
  return ok ? payload.email : null;
}

/* ---------- GitHub ---------- */

function gh(env) {
  const base = "https://api.github.com/repos/" + REPO;
  return async (path, init = {}) => {
    const r = await fetch(base + path, {
      ...init,
      headers: {
        authorization: "Bearer " + env.GITHUB_TOKEN,
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        "user-agent": "starryann-studio",
        ...(init.body ? { "content-type": "application/json" } : {}),
      },
    });
    if (!r.ok) throw new Error("GitHub " + r.status + " on " + path.split("?")[0]);
    return r.json();
  };
}
function decode(b64) {
  return new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, "")), (c) => c.charCodeAt(0)));
}
async function readFile(api, path, ref) {
  const j = await api("/contents/" + path + "?ref=" + ref);
  return decode(j.content);
}
async function headSha(api) {
  return (await api("/git/ref/heads/" + BRANCH)).object.sha;
}

async function state(api) {
  const head = await headSha(api);
  const [prices, works] = await Promise.all([readFile(api, DATA_FILE, head), readFile(api, WORKS_FILE, head)]);
  return { head, data: readData(prices), works: readWorks(works) };
}

const STALE = { status: 409, json: { error: "The website changed since you opened the Studio. Reload the page, then make your changes again." } };

/* One commit on top of head. entries: git tree entries (content or sha). Refused by GitHub if main moved meanwhile. */
async function commitOn(api, head, entries, notes) {
  const commit = await api("/git/commits/" + head);
  const tree = await api("/git/trees", { method: "POST", body: JSON.stringify({ base_tree: commit.tree.sha, tree: entries }) });
  const message = "Studio: " + notes.join("; ").slice(0, 300) + "\n\nSaved from starryann.com/studio.";
  const made = await api("/git/commits", { method: "POST", body: JSON.stringify({ message, tree: tree.sha, parents: [head] }) });
  await api("/git/refs/heads/" + BRANCH, { method: "PATCH", body: JSON.stringify({ sha: made.sha, force: false }) });
  return made.sha;
}
const textEntries = (changed) => Object.entries(changed).map(([path, content]) => ({ path, mode: "100644", type: "blob", content }));

/* A picture goes to GitHub first as a loose blob; it only becomes part of the website when the list is saved. */
async function upload(api, body) {
  checkPicture(body.type, body.data);
  return { sha: (await api("/git/blobs", { method: "POST", body: JSON.stringify({ content: body.data, encoding: "base64" }) })).sha };
}

async function saveWorks(api, body) {
  const head = await headSha(api);
  if (body.head !== head) return STALE;
  const files = {}, paths = [WORKS_FILE, ...WORK_PAGES];
  const [texts, gallery] = await Promise.all([
    Promise.all(paths.map((p) => readFile(api, p, head))),
    api("/contents/site/gallery?ref=" + head),
  ]);
  paths.forEach((p, i) => { files[p] = texts[i]; });
  const { works, blobs, notes } = mergeWorks(readWorks(files[WORKS_FILE]), body.works, gallery.map((f) => f.name));
  const changed = applyWorks(files, works);
  if (!notes.length || !Object.keys(changed).length) return { status: 200, json: { head, works, notes: [], unchanged: true } };
  const entries = textEntries(changed).concat(blobs.map((b) => ({ path: b.path, mode: "100644", type: "blob", sha: b.sha })));
  return { status: 200, json: { head: await commitOn(api, head, entries, notes), works, notes } };
}

async function save(api, body) {
  const head = await headSha(api);
  if (body.head !== head) return STALE;
  const files = {};
  for (const p of [DATA_FILE, ...new Set([...COMMS_FILES, ...FROM_FILES])]) files[p] = await readFile(api, p, head);
  const { data, notes } = mergeChanges(readData(files[DATA_FILE]), body.changes || {});
  const changed = applyToFiles(files, data);
  if (!notes.length || !Object.keys(changed).length) return { status: 200, json: { head, data, notes: [], unchanged: true } };
  return { status: 200, json: { head: await commitOn(api, head, textEntries(changed), notes), data, notes } };
}

async function history(api, file) {
  const list = await api("/commits?sha=" + BRANCH + "&path=" + file + "&per_page=12");
  return list.map((c) => ({ sha: c.sha, date: c.commit.author.date, message: c.commit.message.split("\n")[0] }));
}

/* What the data looked like just before that save, so the Studio can load it back for review. */
async function before(api, sha, file) {
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error("bad version");
  const c = await api("/commits/" + sha);
  const parent = c.parents[0] && c.parents[0].sha;
  if (!parent) throw new Error("no earlier version");
  const text = await readFile(api, file, parent);
  return file === WORKS_FILE ? { works: readWorks(text) } : { data: readData(text) };
}

/* ---------- requests ---------- */

const json = (status, obj) => new Response(JSON.stringify(obj), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
});

/* ---------- order queue ---------- */

const store = (env) => env.QUEUE.get(env.QUEUE.idFromName("orders"));

/* The only address here without a lock: masked names, service and stage. Kept at Cloudflare for 30 seconds, so many
   visitors cost little. Browsers must not keep it: the zone's Browser Cache TTL would turn 30 seconds into 4 hours. */
async function queueBoard(url, env, ctx) {
  const cache = globalThis.caches && caches.default, key = url.origin + "/api/queue";
  const hit = cache && (await cache.match(key));
  const send = (text) => new Response(text, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
  if (hit) return send(await hit.text());
  const r = await store(env).fetch("https://queue/public");
  if (!r.ok) return json(503, { error: "offline" });
  const text = await r.text();
  if (cache) ctx.waitUntil(cache.put(key, new Response(text, { headers: { "cache-control": "public, max-age=30" } })));
  return send(text);
}

/* Saves a paid order; only a new one gives a Discord message. */
async function savePaid(env, ctx, path, paid, mode) {
  const r = await store(env).fetch("https://queue/" + path, { method: "POST", body: JSON.stringify(paid) });
  const saved = r.ok ? await r.clone().json() : {};
  if (saved.added) ctx.waitUntil(notify(env, orderText(paid, path === "paid", mode === "sandbox", saved.id)));
  return r;
}

export async function handle(request, env, api = gh(env), ctx = { waitUntil() {} }) {
  const url = new URL(request.url);
  if (url.pathname === "/api/queue") {
    if (request.method !== "GET" && request.method !== "HEAD") return json(405, { error: "GET only" });
    return queueBoard(url, env, ctx).catch(() => json(503, { error: "offline" }));
  }
  if (url.pathname === "/api/paypal-hook") {
    const status = await paypalHook(request, env, (paid, mode) => savePaid(env, ctx, "paid", paid, mode)).catch(() => 500);
    return json(status, { ok: status === 200 });
  }
  if (url.pathname === "/api/paid") {
    let number = ""; // shown to the client in the thank-you message
    const status = await pageReport(request, url.origin, async (paid) => {
      const r = await savePaid(env, ctx, "claim", paid);
      if (r.ok) number = orderNo((await r.clone().json()).id);
      return r;
    }).catch(() => 500);
    return json(status, status === 200 ? { ok: true, number } : { ok: false });
  }
  const email = await checkAccess(request, env);
  if (!email) {
    return url.pathname.startsWith("/api/") ? json(403, { error: "locked" })
      : new Response("StarryAnn Studio is locked.", { status: 403, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" } });
  }
  if (!url.pathname.startsWith("/api/studio/")) {
    return new Response(PAGE, { headers: {
      "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", "x-frame-options": "DENY" } });
  }
  if (url.pathname === "/api/studio/notify-test") {
    if (request.method !== "POST") return json(405, { error: "POST only" });
    if (request.headers.get("origin") !== url.origin) return json(403, { error: "wrong origin" });
    const problem = await notify(env, "✅ **Tes dari StarryAnn Studio.** Notifikasi order akan masuk ke channel ini.");
    return problem ? json(400, { error: problem }) : json(200, { ok: true });
  }
  if (url.pathname === "/api/studio/orders") {
    try {
      if (request.method === "GET") return json(200, await (await store(env).fetch("https://queue/list")).json());
      if (request.method !== "POST") return json(405, { error: "GET or POST" });
      if (request.headers.get("origin") !== url.origin) return json(403, { error: "wrong origin" });
      const r = await store(env).fetch("https://queue/change", { method: "POST", body: JSON.stringify(await request.json()) });
      if (r.ok && globalThis.caches && caches.default) ctx.waitUntil(caches.default.delete(url.origin + "/api/queue"));
      return json(r.status, await r.json());
    } catch (e) { return json(500, { error: "Penyimpanan antrian belum menjawab. Coba lagi sebentar." }); }
  }
  if (!env.GITHUB_TOKEN) return json(500, { error: "GITHUB_TOKEN is not set in Cloudflare." });
  try {
    const route = url.pathname.slice("/api/studio/".length);
    const file = url.searchParams.get("what") === "works" ? WORKS_FILE : DATA_FILE;
    if (request.method === "GET" && route === "state") return json(200, { email, ...(await state(api)) });
    if (request.method === "GET" && route === "history") return json(200, { items: await history(api, file) });
    if (request.method === "GET" && route === "before") return json(200, await before(api, url.searchParams.get("sha") || "", file));
    if (request.method === "POST" && ["save", "save-works", "upload"].includes(route)) {
      if (request.headers.get("origin") !== url.origin) return json(403, { error: "wrong origin" });
      if (Number(request.headers.get("content-length") || 0) > 4e6) return json(413, { error: "too big" });
      const body = await request.json();
      if (route === "upload") return json(200, await upload(api, body));
      const r = await (route === "save" ? save : saveWorks)(api, body);
      return json(r.status, r.json);
    }
    return json(404, { error: "not found" });
  } catch (e) {
    return json(400, { error: String(e.message || e) });
  }
}

export default { fetch: (request, env, ctx) => handle(request, env, gh(env), ctx) };
