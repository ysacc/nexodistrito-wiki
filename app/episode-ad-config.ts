import type { EpisodeAd } from "./episode-ads";

export function episodeAdsFor(edition: "anime" | "manga"): EpisodeAd[] {
  const compact = edition === "manga" ? [process.env.MANGA_CHAPTER_ADSTERRA_COMPACT_URL] : [
    process.env.ANIME_EPISODE_ADSTERRA_1_URL,
    process.env.ANIME_EPISODE_ADSTERRA_2_URL,
    process.env.ANIME_EPISODE_ADSTERRA_3_URL,
  ];
  const placements = [
    ...compact.map(url => ({ url, format: "compact" as const })),
    { url: edition === "anime" ? process.env.ANIME_EPISODE_ADSTERRA_WIDE_URL : undefined, format: "wide" as const },
    { url: edition === "anime" ? process.env.ANIME_EPISODE_ADSTERRA_NATIVE_URL : process.env.MANGA_CHAPTER_ADSTERRA_NATIVE_URL, format: "native" as const },
  ];
  const units = new Map<string, EpisodeAd>();
  for (const { url: configured, format } of placements) {
    if (!configured) continue;
    try {
      const url = new URL(configured);
      const key = url.pathname.match(/\/([a-f0-9]{32})(?:\/invoke\.js)?\/?$/)?.[1];
      if (format === "native" && !url.pathname.startsWith("/21/")) continue;
      if (format === "wide" && !url.pathname.startsWith("/22/")) continue;
      if (url.protocol === "https:" && !url.username && !url.password && !url.port && !url.hash && key && !units.has(key)) {
        units.set(key, { key, src: url.href, format });
      }
    } catch {
      // Skip an invalid placement while preserving other configured units.
    }
  }
  return [...units.values()];
}
