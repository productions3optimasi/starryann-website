/* The artwork list behind the Portfolio page and SELECT STAGE on /play.
   Source: worker/karya.json (one artwork per line). The cards in the pages sit between KARYA markers and are always
   written by this file, by the Studio (worker/studio.js) or on the laptop (alat/rakit-karya.py). Do not edit them by hand.

   One artwork: { id, kind, name, alt, file, s:[w,h], l:[w,h], home, hidden, hero?, video?, youtube?, label? }
     file   base name in site/gallery/ : <file>-800.webp/.jpg (size s) and <file>-1600.webp/.jpg (size l)
     hero   true on exactly one artwork: the big picture at the top of /play (never repeated in SELECT STAGE)
     video  silent MP4 in site/gallery/ (added by Claude)      youtube  video ID of a Live2D showcase
     label  optional words for screen readers, e.g. "Halloween illustration" */

export const WORKS_FILE = "worker/karya.json";
export const WORK_PAGES = ["site/anime-art-portfolio.html", "site/play.html"];
export const KINDS = {
  "illustration": { tag: "ILLUSTRATION", noun: "illustration", slug: "anime-illustration" },
  "eye-banner": { tag: "EYE BANNER", noun: "eye banner", slug: "eye-banner" },
  "live2d": { tag: "LIVE2D", noun: "Live2D model showcase", slug: "live2d-model" },
  "chibi-live2d": { tag: "CHIBI LIVE2D", noun: "chibi Live2D model showcase", slug: "chibi-live2d-model" },
};
export const MAX_HOME = 12;
/* the big frame needs a landscape picture: no portraits, no 3:1 eye banners */
export const heroFits = (w) => w.s[0] / w.s[1] >= 1.3 && w.s[0] / w.s[1] <= 2.4;
const ORDER = Object.keys(KINDS);
const FILES = ["800.webp", "800.jpg", "1600.webp", "1600.jpg"];

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export const readWorks = (text) => JSON.parse(text);
export const writeWorks = (works) => "[\n" + works.map((w) => "  " + JSON.stringify(w)).join(",\n") + "\n]\n";

/* ---------- drawing ---------- */

function card(w, stage, eager) {
  const k = KINDS[w.kind], g = "gallery/" + w.file, noun = w.label || k.noun;
  const label = w.youtube ? "Play " + w.name + " " + noun + " video" : "View " + w.name + " " + noun + " larger" + (w.video ? " (animated)" : "");
  const two = w.l[0] > w.s[0], sizes = two ? ' sizes="(max-width: 640px) 100vw, 400px"' : "";
  const set = (ext) => g + "-800." + ext + (two ? " " + w.s[0] + "w, " + g + "-1600." + ext + " " + w.l[0] + "w" : "");
  return '        <figure class="stage-card" data-kind="' + w.kind + '">\n' +
    '          <button type="button" data-full="' + g + '-1600.webp"' + (w.youtube ? ' data-youtube="' + w.youtube + '"' : w.video ? ' data-video="gallery/' + esc(w.video) + '"' : "") + ' aria-label="' + esc(label) + '">\n' +
    (w.youtube ? '            <span class="anim-badge"><i class="tri" aria-hidden="true"></i> SHOWCASE</span>\n' : w.video ? '            <span class="anim-badge">ANIMATED</span>\n' : "") +
    '            <picture><source type="image/webp" srcset="' + set("webp") + '"' + sizes + '>\n' +
    '            <img src="' + g + '-800.jpg"' + (two ? ' srcset="' + set("jpg") + '"' + sizes : "") + ' width="' + w.s[0] + '" height="' + w.s[1] + '"' + (eager ? "" : ' loading="lazy"') + '\n' +
    '                 alt="' + esc(w.alt) + '"></picture>\n' +
    '          </button>\n' +
    '          <figcaption><b>STAGE ' + String(stage).padStart(2, "0") + " · " + esc(w.name.toUpperCase()) + "</b><span>" + k.tag + "</span></figcaption>\n" +
    "        </figure>\n";
}

function heroCard(w) {
  const g = "gallery/" + w.file, sizes = ' sizes="(max-width: 980px) 100vw, 640px"', two = w.l[0] > w.s[0];
  const set = (ext) => g + "-800." + ext + (two ? " " + w.s[0] + "w, " + g + "-1600." + ext + " " + w.l[0] + "w" : "");
  return '          <picture><source type="image/webp" srcset="' + set("webp") + '"' + (two ? sizes : "") + '>\n' +
    '          <img src="' + g + '-1600.jpg"' + (two ? ' srcset="' + set("jpg") + '"' + sizes : "") + ' width="' + w.l[0] + '" height="' + w.l[1] + '" fetchpriority="high"\n' +
    '               alt="' + esc(w.alt) + '"></picture>\n' +
    '          <figcaption>STAGE 01 · ' + esc(w.name.toUpperCase()) + "</figcaption>\n";
}

function between(text, mark, inner) {
  const a = "<!--" + mark + "-->", b = "<!--/" + mark + "-->";
  const i = text.indexOf(a), j = text.indexOf(b);
  if (i < 0 || j < i) throw new Error("Marker " + mark + " missing");
  return text.slice(0, i + a.length) + "\n" + inner + text.slice(text.lastIndexOf("\n", j) + 1);
}

function filters(list) {
  const kinds = ORDER.filter((k) => list.some((w) => w.kind === k));
  return ['<button type="button" data-pick="all" aria-pressed="true">ALL</button>']
    .concat(kinds.map((k) => '<button type="button" data-pick="' + k + '" aria-pressed="false">' + KINDS[k].tag + "</button>"))
    .map((b) => "        " + b + "\n").join("");
}

/* files: { path: text } for WORK_PAGES (and WORKS_FILE) -> only the files that changed */
export function applyWorks(files, works) {
  const shown = works.filter((w) => !w.hidden), out = {};
  for (const path of Object.keys(files)) {
    let t = files[path];
    if (path === WORKS_FILE) t = writeWorks(works);
    else {
      const home = path === "site/play.html", list = home ? shown.filter((w) => w.home && !w.hero) : shown;
      if (home) t = between(t, "KARYA-UTAMA", heroCard(shown.find((w) => w.hero)));
      /* the big picture is stage 01, so SELECT STAGE starts at 02 */
      t = between(t, "KARYA", list.map((w, i) => card(w, i + (home ? 2 : 1), !home && i === 0)).join(""));
      t = between(t, "KARYA-FILTER", filters(list));
    }
    if (t !== files[path]) out[path] = t;
  }
  return out;
}

/* ---------- checking what the Studio sends ---------- */

export function youtubeId(v) {
  v = String(v || "").trim();
  if (!v) return "";
  const m = /^[\w-]{11}$/.exec(v) ||
    /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/.exec(v);
  if (!m) throw new Error("Link YouTube tidak dikenali");
  return m[1] || m[0];
}

const clean = (v) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
const slug = (v) => v.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "") || "artwork";
function size(v) {
  if (!Array.isArray(v) || v.length !== 2 || !v.every((n) => Number.isInteger(n) && n > 0 && n <= 1600)) throw new Error("Ukuran gambar tidak benar");
  return [v[0], v[1]];
}

/* current: list in the repository. incoming: full list from the Studio, in the new order; new pictures come as
   work.image = { shas: { "800.webp": sha, … }, s, l }. names: file names now in site/gallery/.
   -> { works, blobs: [{ path, sha }], notes } */
export function mergeWorks(current, incoming, names) {
  if (!Array.isArray(incoming) || incoming.length > 300) throw new Error("Daftar karya tidak benar");
  const taken = new Set(names), seen = new Set(), blobs = [], notes = [];
  const works = incoming.map((x) => {
    const old = x.id ? current.find((w) => w.id === x.id) : null;
    if (x.id && !old) throw new Error("Karya tidak dikenal: " + clean(x.id).slice(0, 60));
    if (old && seen.has(old.id)) throw new Error("Karya ganda: " + old.name);
    const name = clean(x.name), alt = clean(x.alt);
    if (!Object.hasOwn(KINDS, x.kind)) throw new Error("Jenis karya tidak dikenal");
    if (!name || name.length > 40) throw new Error("Nama karya harus 1 sampai 40 huruf");
    if (alt.length < 10 || alt.length > 300) throw new Error(name + ": deskripsi harus 10 sampai 300 huruf");
    const w = { id: old ? old.id : "", kind: x.kind, name, alt };
    if (x.image) {
      const base = slug(name) + "-" + KINDS[x.kind].slug;
      let file = base, n = 2;
      while (FILES.some((f) => taken.has(file + "-" + f))) file = base + "-" + n++;
      for (const f of FILES) {
        const sha = x.image.shas && x.image.shas[f];
        if (!/^[0-9a-f]{40}$/.test(sha || "")) throw new Error(name + ": gambar belum lengkap terkirim");
        taken.add(file + "-" + f);
        blobs.push({ path: "site/gallery/" + file + "-" + f, sha });
      }
      Object.assign(w, { file, s: size(x.image.s), l: size(x.image.l) });
    } else if (!old) throw new Error(name + ": gambarnya belum ada");
    else if (x.file && x.file !== old.file) { /* an earlier picture of this artwork, loaded back from the history */
      if (!/^[a-z0-9-]+$/.test(x.file) || !FILES.every((f) => taken.has(x.file + "-" + f))) throw new Error(name + ": gambar lama tidak ditemukan");
      Object.assign(w, { file: x.file, s: size(x.s), l: size(x.l) });
    } else Object.assign(w, { file: old.file, s: old.s, l: old.l });
    if (!w.id) w.id = w.file;
    if (seen.has(w.id)) throw new Error("Karya ganda: " + name);
    seen.add(w.id);
    if (x.hero) w.hero = true;
    w.home = !!x.home && !w.hero; w.hidden = !!x.hidden;
    if (old && old.video) w.video = old.video;
    const yt = youtubeId(x.youtube);
    if (yt) {
      if (w.kind !== "live2d" && w.kind !== "chibi-live2d") throw new Error(name + ": link YouTube hanya untuk Live2D dan Chibi Live2D");
      if (!w.video) w.youtube = yt;
    }
    if (old && old.label && old.kind === w.kind && old.file === w.file) w.label = old.label;
    if (!old) notes.push("new " + name + (w.hero ? " (main picture)" : ""));
    else {
      if (old.hidden !== w.hidden) notes.push((w.hidden ? "hide " : "show ") + name);
      const ch = ["kind", "name", "alt", "file", "youtube"].filter((f) => (old[f] || "") !== (w[f] || ""));
      if (ch.length) notes.push("edit " + name + " (" + ch.map((f) => (f === "file" ? "picture" : f === "alt" ? "description" : f)).join(", ") + ")");
      if (w.hero && !old.hero) notes.push("main picture " + name);
      if (old.home !== w.home) notes.push(name + (w.home ? " on" : " off") + " home page");
    }
    return w;
  });
  const lost = current.find((w) => !seen.has(w.id));
  if (lost) throw new Error("Karya hilang dari daftar: " + lost.name);
  works.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  const shown = works.filter((w) => !w.hidden), home = shown.filter((w) => w.home).length;
  if (!shown.length) throw new Error("Minimal satu karya harus tampil");
  const hero = works.filter((w) => w.hero);
  if (hero.length !== 1 || hero[0].hidden) throw new Error("Beranda harus punya satu gambar utama yang tampil");
  if (!heroFits(hero[0])) throw new Error(hero[0].name + ": gambar utama harus mendatar, bukan tegak atau eye banner");
  if (home < 1 || home > MAX_HOME) throw new Error("Beranda harus berisi 1 sampai " + MAX_HOME + " karya");
  const order = (list) => list.map((w) => w.id).filter((id) => current.some((c) => c.id === id)).join();
  if (order(works) !== order(current)) notes.push("new order");
  return { works, blobs, notes };
}

/* one picture as base64 text: right type and not too big */
export function checkPicture(type, data) {
  if (typeof data !== "string" || data.length < 200 || data.length > 3e6) throw new Error("Ukuran file gambar tidak benar");
  const ok = type === "webp" ? /^UklGR/.test(data) && atob(data.slice(0, 16)).slice(8, 12) === "WEBP" : type === "jpg" ? data.startsWith("/9j/") : false;
  if (!ok || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new Error("File ini bukan gambar yang benar");
}
