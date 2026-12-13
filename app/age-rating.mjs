import { normalizeCatalogText } from "./catalog-search.mjs";

const matureGenres = new Set([
  "18", "adulto", "adultos", "contenido adulto", "ecchi", "erotico", "erotica",
  "gore", "hentai", "mature", "smut", "violencia grafica",
]);

export function isAdultEntry(entry) {
  return entry.adultOnly === true || [
    ...(entry.genres ?? []),
    ...((entry.summary ?? "").split(" · ")),
  ].some(value => matureGenres.has(normalizeCatalogText(value)));
}
