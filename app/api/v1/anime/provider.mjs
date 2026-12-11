const catalogHost = "www3.animeflv.net";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function text(value, limit) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

function cover(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port &&
      (url.hostname === "animeflv.net" || url.hostname.endsWith(".animeflv.net"))) {
      return url.href;
    }
  } catch {}
  return null;
}

/** @returns {import("../../../records").Entry | null} */
function toEntry(record, slug = record?.slug) {
  const title = text(record?.title, 200);
  if (!title || typeof slug !== "string" || slug.length > 120 || !slugPattern.test(slug)) return null;
  return {
    slug: "animeflv-" + slug,
    title,
    section: "Anime",
    source: "AnimeFLV",
    reference: "",
    externalMetadata: true,
    coverUrl: cover(record.image),
    summary: text(record.type, 60) || "Anime",
    body: text(record.description, 4000),
    genres: Array.isArray(record.genres)
      ? record.genres.slice(0, 20).map(genre => text(genre, 50)).filter(Boolean)
      : [],
  };
}

export function createAnimeProvider(env, fetcher = fetch) {
  const apiKey = env.ANIME_PROVIDER_API_KEY?.trim();
  let base;
  try {
    const url = new URL(env.ANIME_PROVIDER_URL);
    if (url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash) {
      base = url.origin;
    }
  } catch {}

  async function request(operation, params) {
    if (!base || !apiKey) return null;
    const url = new URL("/api/v1/anime/" + operation, base);
    url.search = new URLSearchParams(params).toString();
    try {
      const response = await fetcher(url, {
        headers: { "Accept": "application/json", "X-API-Key": apiKey },
        signal: AbortSignal.timeout(3500),
        redirect: "error",
        next: { revalidate: 300 },
      });
      if (!response.ok) return null;
      const result = await response.json();
      return result?.success === true && result.source === "animeflv" ? result.data : null;
    } catch {
      return null;
    }
  }

  async function list(operation, params) {
    const data = await request(operation, params);
    if (!Array.isArray(data?.results)) return [];
    const entries = new Map();
    for (const record of data.results.slice(0, 50)) {
      const entry = toEntry(record);
      if (entry) entries.set(entry.slug, entry);
    }
    return [...entries.values()];
  }

  return {
    catalog: () => list("catalog", { page: "1", provider: "animeflv" }),
    search: query => {
      const q = text(query, 101);
      if (q.length < 2 || q.length > 100) return Promise.resolve([]);
      return list("search", { q, domain: catalogHost });
    },
    async detail(id) {
      if (typeof id !== "string" || !id.startsWith("animeflv-")) return null;
      const slug = id.slice("animeflv-".length);
      if (slug.length > 120 || !slugPattern.test(slug)) return null;
      const data = await request("info", { url: `https://${catalogHost}/anime/${slug}` });
      return data ? toEntry(data, slug) : null;
    },
  };
}

export const animeProvider = createAnimeProvider(process.env);
