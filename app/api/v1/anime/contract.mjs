const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;
const API_ORIGIN = "https://anime.nexodistrito.lat";
const CACHE_CONTROL = "public, max-age=60, s-maxage=300, stale-while-revalidate=3600";

function responseHeaders(cacheable) {
  return {
    "Cache-Control": cacheable ? CACHE_CONTROL : "no-store",
    Vary: "Host",
  };
}

function normalize(value) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

function readPositiveInteger(value, fallback, maximum = Number.MAX_SAFE_INTEGER) {
  if (value === null) return { value: fallback };
  if (!/^[1-9]\d*$/.test(value)) return { error: true };
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed > maximum) return { error: true };
  return { value: parsed };
}

function readPagination(params) {
  const page = readPositiveInteger(params.get("page"), 1);
  if (page.error) return apiError("invalid_page", "page debe ser un entero positivo.");
  const limit = readPositiveInteger(params.get("limit"), DEFAULT_LIMIT, MAX_LIMIT);
  if (limit.error) return apiError("invalid_limit", `limit debe estar entre 1 y ${MAX_LIMIT}.`);
  return { page: page.value, limit: limit.value };
}

function apiError(code, message, status = 400) {
  return Response.json({ error: { code, message } }, {
    status,
    headers: responseHeaders(false),
  });
}

function animeEntries(entries) {
  return entries.filter(entry => entry.section === "Anime");
}

function toItem(entry, origin = API_ORIGIN) {
  return {
    id: entry.slug,
    title: entry.title,
    coverUrl: entry.externalMetadata ? entry.coverUrl : `${origin}/covers/${entry.slug}.webp`,
    synopsis: entry.body,
    genres: entry.genres ?? [],
    detailUrl: `${origin}/ficha/${entry.slug}`,
  };
}

function collection(items, params, origin) {
  const pagination = readPagination(params);
  if (pagination instanceof Response) return pagination;
  const { page, limit } = pagination;
  const total = items.length;
  const start = (page - 1) * limit;
  return Response.json({
    source: items.some(entry => entry.externalMetadata) ? "mixed" : "editorial",
    items: items.slice(start, start + limit).map(entry => toItem(entry, origin)),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  }, { headers: responseHeaders(true) });
}

export function catalogResponse(entries, params, origin = API_ORIGIN) {
  const genre = params.get("genre")?.trim();
  if (genre && genre.length > 50) return apiError("invalid_genre", "genre no puede superar 50 caracteres.");
  const items = animeEntries(entries).filter(entry =>
    !genre || entry.genres?.some(value => normalize(value) === normalize(genre))
  );
  return collection(items, params, origin);
}

export function searchResponse(entries, params, origin = API_ORIGIN) {
  const query = params.get("q")?.trim() ?? "";
  if (query.length < 2) return apiError("query_too_short", "q debe contener al menos 2 caracteres.");
  if (query.length > 100) return apiError("query_too_long", "q no puede superar 100 caracteres.");
  const term = normalize(query);
  const items = animeEntries(entries).filter(entry =>
    (entry.externalMetadata && entry.source !== "AnimeFLV.at") || normalize([entry.title, entry.body, ...(entry.genres ?? [])].join(" ")).includes(term)
  );
  return collection(items, params, origin);
}

export function detailResponse(entries, id, origin = API_ORIGIN) {
  const entry = animeEntries(entries).find(candidate => candidate.slug === id);
  if (!entry) return apiError("anime_not_found", "No se encontró esa ficha de Anime.", 404);
  return Response.json({ source: entry.source === "AnimeFLV.at" ? "animeflv-at" : entry.externalMetadata ? "animeflv" : "editorial", item: toItem(entry, origin) }, {
    headers: responseHeaders(true),
  });
}

export function apiErrorResponse(code, message, status = 404) {
  return apiError(code, message, status);
}
