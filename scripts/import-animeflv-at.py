#!/usr/bin/env python3
"""Import public catalog metadata from animeflv.at into the Anime edition."""
import argparse
import json
import re
import sys
import time
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from catalog_source import clean, fetch_html, same_origin, save_catalog

ORIGIN = "https://animeflv.at"
OUTPUT = Path(__file__).resolve().parents[1] / "app" / "animeflv-at.json"
SLUG = re.compile(r"/anime/([a-z0-9-]{1,150})/?")


class CatalogPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.slugs = {}
        self.in_card = False

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "article":
            self.in_card = "Anime" in (attributes.get("class") or "").split()
        if self.in_card and tag == "a":
            url = urljoin(ORIGIN, attributes.get("href") or "")
            match = SLUG.fullmatch(urlsplit(url).path)
            if same_origin(url, ORIGIN) and match:
                self.slugs[match.group(1)] = None

    def handle_endtag(self, tag):
        if tag == "article":
            self.in_card = False


def episode_links(html, slug):
    match = re.search(r"(?m)^\s*var episodes\s*=\s*(\[.*?\]);", html)
    if not match:
        return []
    try:
        episodes = json.loads(match.group(1))
    except ValueError:
        return []
    links = {}
    for item in episodes if isinstance(episodes, list) else []:
        if not isinstance(item, list) or len(item) < 3:
            continue
        number, _, url = item[:3]
        if not isinstance(url, str) or not same_origin(url, ORIGIN):
            continue
        path = urlsplit(url).path
        if not re.fullmatch(r"/ver/" + re.escape(slug) + r"-[a-z0-9-]+/?", path):
            continue
        if (type(number) in (int, float) or isinstance(number, str)) and re.fullmatch(r"\d+(?:[.]\d+)?", str(number)):
            links[url] = {"title": f"Episodio {number}", "url": url}
    return list(links.values())


class AnimePage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.title = []
        self.genres = []
        self.in_title = False
        self.in_genres = False
        self.genre = None

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "meta":
            key = attributes.get("property")
            if key in {"og:url", "og:description", "og:image"}:
                self.meta[key] = attributes.get("content") or ""
        if tag == "h1" and "Title" in (attributes.get("class") or "").split():
            self.in_title = True
        if tag == "nav":
            self.in_genres = "Nvgnrs" in (attributes.get("class") or "").split()
        if tag == "a" and self.in_genres:
            self.genre = []

    def handle_endtag(self, tag):
        if tag == "h1":
            self.in_title = False
        if tag == "a" and self.genre is not None:
            name = clean("".join(self.genre), 48)
            if name and name not in self.genres:
                self.genres.append(name)
            self.genre = None
        if tag == "nav":
            self.in_genres = False

    def handle_data(self, data):
        if self.in_title:
            self.title.append(data)
        if self.genre is not None:
            self.genre.append(data)

    def record(self, slug):
        canonical = self.meta.get("og:url", "")
        title = clean("".join(self.title), 200)
        if not title or not same_origin(canonical, ORIGIN) or urlsplit(canonical).path.rstrip("/") != "/anime/" + slug:
            raise ValueError("La ficha no coincide con el título solicitado")
        image = self.meta.get("og:image", "")
        if not same_origin(image, ORIGIN) or not urlsplit(image).path.startswith("/wp-content/uploads/"):
            image = None
        return {
            "slug": "animeflv-at-" + slug,
            "title": title,
            "section": "Anime",
            "source": "AnimeFLV.at",
            "reference": canonical,
            "externalMetadata": True,
            "coverUrl": image,
            "summary": " · ".join(self.genres[:3]) or "Anime",
            "body": clean(self.meta.get("og:description", ""), 1000),
            "genres": self.genres[:12],
        }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int, default=8, choices=range(1, 25), metavar="1-24")
    parser.add_argument("--page", type=int, default=1, choices=range(1, 101), metavar="1-100")
    parser.add_argument("--refresh", action="store_true", help="Actualiza las fichas ya guardadas.")
    args = parser.parse_args()
    listing = CatalogPage()
    path = f"/browse/?page={args.page}"
    if args.refresh:
        prefix = "animeflv-at-"
        saved = json.loads(OUTPUT.read_text()) if OUTPUT.exists() else []
        listing.slugs = {row["slug"][len(prefix):]: None for row in saved
                         if row["slug"].startswith(prefix) and SLUG.fullmatch("/anime/" + row["slug"][len(prefix):])}
    else:
        listing.feed(fetch_html(path, ORIGIN))
    if not listing.slugs:
        raise SystemExit("El origen no devolvió fichas. Se conservó el catálogo existente.")
    records = {}
    for slug in list(listing.slugs)[:args.limit]:
        time.sleep(0.4)
        try:
            page = AnimePage()
            html = fetch_html(f"/anime/{slug}/", ORIGIN)
            page.feed(html)
            record = page.record(slug)
            record["installments"] = episode_links(html, slug)
            records[record["slug"]] = record
        except (OSError, ValueError) as error:
            print(f"{slug}: {error}", file=sys.stderr)
    if not records:
        raise SystemExit("No se importaron fichas. Se conservó el catálogo existente.")
    total = save_catalog(OUTPUT, records)
    print(f"{len(records)} fichas importadas, {total} guardadas en {OUTPUT.name}.")


if __name__ == "__main__":
    main()
