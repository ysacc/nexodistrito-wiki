#!/usr/bin/env python3
"""Import selected public series metadata from LectorTMO."""
import argparse
import re
import sys
import time
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

from catalog_source import clean, fetch_html, same_origin, save_catalog

ORIGIN = "https://lectortmo.vip"
OUTPUT = Path(__file__).resolve().parents[1] / "app" / "lectortmo.json"
INITIAL = (
    ("komi-san-wa-komy", "Manga"),
    ("yamada-kun-to-lv-no-koi-wo-suru", "Manga"),
    ("el-mejor-ingeniero-del-mundo", "Manhwa"),
    ("lector-omnisciente", "Manhwa"),
    ("kingdom", "Manga"),
    ("fire-force", "Manga"),
    ("kokou-no-hito", "Manga"),
    ("isekai-nonbiri-nouka", "Manga"),
)


class SeriesPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.title = []
        self.in_title = False
        self.synopsis = []
        self.synopsis_depth = 0
        self.short_synopsis = []
        self.short_depth = 0
        self.cover = ""
        self.genre = None
        self.genres = []
        self.chapters = {}
        self.chapter_url = None
        self.chapter_label = None
        self.capture_chapter_label = False

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "meta":
            key = attributes.get("property")
            if key in {"og:url", "og:image", "og:image:alt"}:
                self.meta[key] = attributes.get("content") or ""
        if tag == "h1" and not self.title:
            self.in_title = True
        if tag == "div" and ("data-syn-full" in attributes or self.synopsis_depth):
            self.synopsis_depth += 1
        classes = set((attributes.get("class") or "").split())
        if tag == "div" and (self.short_depth or {"space-y-4", "leading-relaxed", "text-slate-400"} <= classes):
            self.short_depth += 1
        if tag == "img" and not self.cover and "aspect-[2/3]" in classes:
            self.cover = attributes.get("src") or ""
        if tag == "span" and self.chapter_url and {"font-bold", "text-slate-300"} <= classes:
            self.chapter_label = []
            self.capture_chapter_label = True
        if tag == "a":
            url = urljoin(ORIGIN, attributes.get("href") or "")
            if same_origin(url, ORIGIN) and re.fullmatch(r"/manga-genre/[^/]+/", urlsplit(url).path):
                self.genre = []
            if "chapter-card" in classes and same_origin(url, ORIGIN) and re.fullmatch(r"/manga-chapter/[a-z0-9-]+/?", urlsplit(url).path):
                self.chapter_url = url

    def handle_endtag(self, tag):
        if tag == "h1":
            self.in_title = False
        if tag == "div" and self.synopsis_depth:
            self.synopsis_depth -= 1
        if tag == "div" and self.short_depth:
            self.short_depth -= 1
        if tag == "span" and self.capture_chapter_label:
            self.capture_chapter_label = False
        if tag == "a" and self.chapter_url:
            label = clean("".join(self.chapter_label or []), 100)
            if label:
                self.chapters[self.chapter_url] = {"title": label, "url": self.chapter_url}
            self.chapter_url = None
            self.chapter_label = None
        if tag == "a" and self.genre is not None:
            name = clean("".join(self.genre), 48)
            if name and name not in self.genres and len(self.genres) < 12:
                self.genres.append(name)
            self.genre = None

    def handle_data(self, data):
        if self.in_title:
            self.title.append(data)
        if self.genre is not None:
            self.genre.append(data)
        if self.capture_chapter_label:
            self.chapter_label.append(data)
        if self.synopsis_depth:
            self.synopsis.append(data)
        if self.short_depth:
            self.short_synopsis.append(data)

    def record(self, slug, format_name):
        canonical = self.meta.get("og:url", "")
        title = clean("".join(self.title), 200) or clean(self.meta.get("og:image:alt", ""), 200)
        if not title or not same_origin(canonical, ORIGIN) or urlsplit(canonical).path.rstrip("/") != "/manga/" + slug:
            raise ValueError("La ficha no coincide con el título solicitado")
        image = self.meta.get("og:image") or self.cover
        image_parts = urlsplit(image)
        local_image = same_origin(image, ORIGIN) and image_parts.path.startswith("/wp-content/uploads/")
        mal_image = (image_parts.scheme == "https" and image_parts.netloc in {"myanimelist.net", "cdn.myanimelist.net"}
                     and image_parts.path.startswith("/images/manga/"))
        if not (local_image or mal_image):
            image = None
        return {
            "slug": "lectortmo-" + slug,
            "title": title,
            "section": "Manga",
            "format": format_name,
            "source": "LectorTMO",
            "reference": canonical,
            "installments": list(self.chapters.values()),
            "externalMetadata": True,
            "coverUrl": image,
            "summary": " · ".join(self.genres[:3]) or format_name,
            "body": clean("".join(self.synopsis or self.short_synopsis), 750),
            "genres": self.genres,
        }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("slug", nargs="*", help="Identificadores exactos de las fichas")
    parser.add_argument("--format", choices=("Manga", "Manhwa", "Manhua"), default="Manga")
    args = parser.parse_args()
    if len(args.slug) > 24 or any(not re.fullmatch(r"[a-z0-9-]{1,150}", slug) for slug in args.slug):
        parser.error("Indica hasta 24 identificadores de fichas válidos")
    chosen = [(slug, args.format) for slug in dict.fromkeys(args.slug)] if args.slug else INITIAL
    records = {}
    for slug, format_name in chosen:
        time.sleep(0.4)
        try:
            page = SeriesPage()
            page.feed(fetch_html(f"/manga/{slug}/", ORIGIN))
            record = page.record(slug, format_name)
            records[record["slug"]] = record
        except (OSError, ValueError) as error:
            print(f"{slug}: {error}", file=sys.stderr)
    if not records:
        raise SystemExit("No se importaron fichas. Se conservó el catálogo existente.")
    total = save_catalog(OUTPUT, records)
    print(f"{len(records)} fichas importadas, {total} guardadas en {OUTPUT.name}.")


if __name__ == "__main__":
    main()
