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
from urllib.request import HTTPRedirectHandler, Request, build_opener

ORIGIN = "https://animeflv.at"
OUTPUT = Path(__file__).resolve().parents[1] / "app" / "animeflv-at.json"
SLUG = re.compile(r"/anime/([a-z0-9-]{1,150})/?")
MAX_BYTES = 2_000_000


def same_origin(url):
    parts = urlsplit(url)
    return parts.scheme == "https" and parts.netloc == "animeflv.at"


class SameOriginRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not same_origin(newurl):
            raise ValueError("Redirección a un origen externo")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch_html(path):
    url = urljoin(ORIGIN, path)
    if not same_origin(url):
        raise ValueError("Origen inválido")
    request = Request(url, headers={"User-Agent": "NexoDistrito catalog importer", "Accept": "text/html"})
    with build_opener(SameOriginRedirects()).open(request, timeout=12) as response:
        if response.headers.get_content_type() != "text/html":
            raise ValueError("Se esperaba HTML")
        data = response.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise ValueError("La página supera el tamaño permitido")
        return data.decode(response.headers.get_content_charset() or "utf-8")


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
            if same_origin(url) and match:
                self.slugs[match.group(1)] = None

    def handle_endtag(self, tag):
        if tag == "article":
            self.in_card = False


def clean(value, limit):
    return " ".join(value.split())[:limit].strip()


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
        if not title or not same_origin(canonical) or urlsplit(canonical).path.rstrip("/") != "/anime/" + slug:
            raise ValueError("La ficha no coincide con el título solicitado")
        image = self.meta.get("og:image", "")
        if not same_origin(image) or not urlsplit(image).path.startswith("/wp-content/uploads/"):
            image = None
        return {
            "slug": "animeflv-at-" + slug,
            "title": title,
            "section": "Anime",
            "source": "AnimeFLV.at",
            "reference": "",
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
    args = parser.parse_args()
    listing = CatalogPage()
    path = f"/browse/?page={args.page}"
    listing.feed(fetch_html(path))
    if not listing.slugs:
        raise SystemExit("El origen no devolvió fichas. Se conservó el catálogo existente.")
    records = {}
    for slug in list(listing.slugs)[:args.limit]:
        time.sleep(0.4)
        try:
            page = AnimePage()
            page.feed(fetch_html(f"/anime/{slug}/"))
            record = page.record(slug)
            records[record["slug"]] = record
        except (OSError, ValueError) as error:
            print(f"{slug}: {error}", file=sys.stderr)
    if not records:
        raise SystemExit("No se importaron fichas. Se conservó el catálogo existente.")
    existing = json.loads(OUTPUT.read_text()) if OUTPUT.exists() else []
    merged = {record["slug"]: record for record in existing}
    merged.update(records)
    temporary = OUTPUT.with_suffix(".tmp")
    temporary.write_text(json.dumps(list(merged.values()), ensure_ascii=False, indent=2) + "\n")
    temporary.replace(OUTPUT)
    print(f"{len(records)} fichas importadas, {len(merged)} guardadas en {OUTPUT.name}.")


if __name__ == "__main__":
    main()
