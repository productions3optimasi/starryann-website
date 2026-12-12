"""Makes a WebP copy of every JPG/PNG in site/gallery and points the pages at it.

- Each <img> from gallery/ is wrapped in <picture> with a WebP <source>; the JPG/PNG stays as the
  fallback for old browsers. Running it again is safe: images already wrapped are skipped.
- The big lightbox image (data-full) uses the WebP file.
Run after adding or changing artwork (after alat\\siapkan-gambar.ps1):
    python alat\\buat-webp.py
Needs Pillow (python -m pip install --user Pillow).
"""
import pathlib
import re

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
GALLERY = SITE / "gallery"


def webp_name(path: str) -> str:
    return re.sub(r"\.(jpe?g|png)$", ".webp", path, flags=re.I)


def make_webp() -> None:
    before = after = 0
    for f in sorted(GALLERY.iterdir()):
        if f.suffix.lower() not in (".jpg", ".jpeg", ".png"):
            continue
        out = f.with_suffix(".webp")
        with Image.open(f) as im:
            if f.suffix.lower() == ".png" and im.mode in ("RGBA", "LA", "P"):
                im.convert("RGBA").save(out, "WEBP", quality=85, method=6)
            else:
                im.convert("RGB").save(out, "WEBP", quality=80, method=6)
        before += f.stat().st_size
        after += out.stat().st_size
        print(f"{f.name:52s} {f.stat().st_size // 1024:5d} KB -> {out.stat().st_size // 1024:5d} KB")
    print(f"TOTAL {before // 1024} KB -> {after // 1024} KB")


IMG = re.compile(r'(?P<indent>[ \t]*)(?P<tag><img\b[^>]*?\bsrc="(?P<src>gallery/[^"]+\.(?:jpe?g|png))"[^>]*>)', re.S)


def attr(tag: str, name: str):
    m = re.search(r'\b' + name + r'="([^"]*)"', tag)
    return m.group(1) if m else None


def wrap(m: re.Match, html: str) -> str:
    start = m.start()
    if html.rfind("<picture>", 0, start) > html.rfind("</picture>", 0, start):
        return m.group(0)  # already inside a <picture>
    indent, tag, src = m.group("indent"), m.group("tag"), m.group("src")
    srcset = attr(tag, "srcset")
    sizes = attr(tag, "sizes")
    webp_set = webp_name(src) if not srcset else re.sub(r"[^\s,]+\.(?:jpe?g|png)", lambda x: webp_name(x.group(0)), srcset)
    source = f'<source type="image/webp" srcset="{webp_set}"' + (f' sizes="{sizes}"' if sizes else "") + ">"
    return f"{indent}<picture>{source}\n{indent}{tag}</picture>"


def update_pages() -> None:
    for page in sorted(SITE.glob("*.html")):
        html = page.read_text(encoding="utf-8")
        new = IMG.sub(lambda m: wrap(m, html), html)
        new = re.sub(r'data-full="(gallery/[^"]+)\.(?:jpe?g|png)"', r'data-full="\1.webp"', new)
        if new != html:
            page.write_text(new, encoding="utf-8", newline="")
            print("updated", page.name)


if __name__ == "__main__":
    make_webp()
    update_pages()
