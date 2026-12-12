export function normalizeCatalogText(value) {
  return value.normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function matchesCatalogQuery(entry, query) {
  const term = normalizeCatalogText(query);
  if (!term) return true;
  const fields = [entry.title, entry.slug, entry.summary, entry.format, entry.source, ...(entry.genres ?? []), entry.body];
  const index = normalizeCatalogText(fields.filter(Boolean).join(" "));
  return term.split(" ").every(word => index.includes(word)) ||
    normalizeCatalogText(entry.title).replaceAll(" ", "").includes(term.replaceAll(" ", ""));
}
