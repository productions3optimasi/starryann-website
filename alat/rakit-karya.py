"""Menulis ulang kartu karya di Portfolio dan beranda dari worker/karya.json.

Dipakai setelah worker/karya.json diubah langsung di laptop (misalnya menambah "video" MP4). Studio melakukannya sendiri.
    python alat\\rakit-karya.py          menulis ulang halaman
    python alat\\rakit-karya.py --cek    hanya memeriksa, tidak menulis

Kode penggambarnya satu, worker/karya.js; di laptop ini dijalankan lewat Microsoft Edge tanpa jendela (Node tidak perlu).
"""
import http.server
import json
import pathlib
import subprocess
import sys
import tempfile
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
PAGE = b"""<!doctype html><meta charset="utf-8"><script type="module">
let out;
try {
  const k = await import("/worker/karya.js");
  const files = {};
  for (const p of [k.WORKS_FILE, ...k.WORK_PAGES]) files[p] = await (await fetch("/" + p)).text();
  out = { ok: k.applyWorks(files, k.readWorks(files[k.WORKS_FILE])) };
} catch (e) { out = { error: String(e) }; }
await fetch("/__hasil", { method: "POST", body: JSON.stringify(out) });
</script>"""
RESULT = {}
DONE = threading.Event()


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def __init__(self, *a):
        super().__init__(*a, directory=str(ROOT))

    def do_GET(self):
        if self.path != "/__rakit":
            return super().do_GET()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(PAGE)

    def do_POST(self):
        RESULT.update(json.loads(self.rfile.read(int(self.headers["Content-Length"])).decode("utf-8")))
        self.send_response(204)
        self.end_headers()
        DONE.set()

    def log_message(self, *a):
        pass


def main() -> int:
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        edge = subprocess.Popen([EDGE, "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={tmp}",
                                 "--remote-debugging-port=0", f"http://127.0.0.1:{server.server_port}/__rakit"],
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        DONE.wait(30)
        # only the Edge started here, with its own child processes
        subprocess.run(["taskkill", "/PID", str(edge.pid), "/T", "/F"], capture_output=True)
        edge.wait(10)
    server.shutdown()
    if "ok" not in RESULT:
        print("Gagal:", RESULT.get("error", "Edge tidak menjawab"))
        return 1
    changed = RESULT["ok"]
    for path, text in changed.items():
        print("beda  " if "--cek" in sys.argv else "ditulis", path)
        if "--cek" not in sys.argv:
            (ROOT / path).write_text(text, encoding="utf-8", newline="")
    if not changed:
        print("Semua halaman sudah sesuai worker/karya.json")
    return 1 if changed and "--cek" in sys.argv else 0


if __name__ == "__main__":
    sys.exit(main())
