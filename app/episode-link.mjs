export function animeEpisodeId(url) {
  try {
    const link = new URL(url);
    if (link.origin !== "https://animeflv.at" || link.username || link.password) return null;
    return /^\/ver\/([a-z0-9-]{1,180})\/?$/.exec(link.pathname)?.[1] ?? null;
  } catch {
    return null;
  }
}
