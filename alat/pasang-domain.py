"""Fills in everything that needs the website's real address (Stage 8, once the domain exists):

- <link rel="canonical"> and og:url on every page (not on 404)
- og:image and twitter:image: the share picture site/icons/starryann-share.jpg (1200x630),
  so links pasted in X or Discord show a picture card
- site/sitemap.xml (list of pages for Google) and site/robots.txt

Run again whenever the domain changes; old values are replaced, nothing is added twice.
    python alat\\pasang-domain.py https://starryann.com
Optional: --site <folder> to try it on a copy first.
"""
import argparse
import datetime
import pathlib
import re

PAGES = {  # file -> address on the live site (links have no .html)
    "index.html": "/",
    "play.html": "/play",
    "anime-art-portfolio.html": "/anime-art-portfolio",
    "commission-prices.html": "/commission-prices",
    "commission-rules.html": "/commission-rules",
    "commission-queue.html": "/commission-queue",
    "client-reviews.html": "/client-reviews",
    "about-starryann.html": "/about-starryann",
}
SHARE = "/icons/starryann-share.jpg"
MANAGED = re.compile(
    r'[ \t]*<(?:link rel="canonical"|meta property="og:url"|meta property="og:image(?::[a-z]+)?"|meta name="twitter:image")[^>]*>\r?\n'
)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("domain", help="for example https://starryann.com")
    ap.add_argument("--site", default=str(pathlib.Path(__file__).resolve().parent.parent / "site"))
    a = ap.parse_args()
    domain = a.domain.strip().rstrip("/")
    if not re.fullmatch(r"https://[a-z0-9.-]+\.[a-z]{2,}", domain):
        raise SystemExit("Write the address like https://starryann.com (https, no page path).")
    site = pathlib.Path(a.site)

    for name, path in PAGES.items():
        page = site / name
        html = MANAGED.sub("", page.read_text(encoding="utf-8"))
        url = domain + path
        tags = (
            f'<link rel="canonical" href="{url}">\n'
            f'<meta property="og:url" content="{url}">\n'
            f'<meta property="og:image" content="{domain}{SHARE}">\n'
            '<meta property="og:image:width" content="1200">\n'
            '<meta property="og:image:height" content="630">\n'
            f'<meta name="twitter:image" content="{domain}{SHARE}">\n'
        )
        anchor = re.search(r'<meta name="twitter:card"[^>]*>\r?\n', html)
        if not anchor:
            raise SystemExit(f"{name}: no twitter:card line to place the tags after.")
        html = html[: anchor.end()] + tags + html[anchor.end():]
        page.write_text(html, encoding="utf-8", newline="")
        print("OK ", name, "->", url)

    today = datetime.date.today().isoformat()
    urls = "".join(f"  <url><loc>{domain}{p}</loc><lastmod>{today}</lastmod></url>\n" for p in PAGES.values())
    (site / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n",
        encoding="utf-8", newline="")
    # Every crawler may read the site. To keep AI training crawlers out later, add their names here
    # (for example GPTBot, ClaudeBot, Google-Extended) with "Disallow: /" (Annie's decision).
    # Annie's choice (21 Dec 2026, option A): no AI training crawlers; search engines and AI search stay welcome
    no_training = ["GPTBot", "ClaudeBot", "CCBot", "Google-Extended", "Applebot-Extended", "meta-externalagent"]
    robots = "".join(f"User-agent: {bot}\n" for bot in no_training) + "Disallow: /\n\nUser-agent: *\nAllow: /\n"
    (site / "robots.txt").write_text(robots + f"\nSitemap: {domain}/sitemap.xml\n",
                                     encoding="utf-8", newline="")
    print("OK  sitemap.xml, robots.txt")


if __name__ == "__main__":
    main()
