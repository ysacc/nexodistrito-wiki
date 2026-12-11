import json
from urllib.parse import urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

MAX_BYTES = 2_000_000

def same_origin(url, origin):
    parts = urlsplit(url)
    return parts.scheme == "https" and parts.netloc == urlsplit(origin).netloc


class SameOriginRedirects(HTTPRedirectHandler):
    def __init__(self, origin):
        self.origin = origin

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not same_origin(newurl, self.origin):
            raise ValueError("Redirección a un origen externo")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch_html(path, origin):
    url = urljoin(origin, path)
    if not same_origin(url, origin):
        raise ValueError("Origen inválido")
    request = Request(url, headers={"User-Agent": "NexoDistrito catalog importer", "Accept": "text/html"})
    with build_opener(SameOriginRedirects(origin)).open(request, timeout=12) as response:
        if response.headers.get_content_type() != "text/html":
            raise ValueError("Se esperaba HTML")
        data = response.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise ValueError("La página supera el tamaño permitido")
        return data.decode(response.headers.get_content_charset() or "utf-8")


def clean(value, limit):
    return " ".join(value.split())[:limit].strip()


def save_catalog(output, records):
    existing = json.loads(output.read_text()) if output.exists() else []
    merged = {record["slug"]: record for record in existing}
    merged.update(records)
    temporary = output.with_suffix(".tmp")
    temporary.write_text(json.dumps(list(merged.values()), ensure_ascii=False, indent=2) + "\n")
    temporary.replace(output)
    return len(merged)
