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
  return configuredUnits(placements);
}

function configuredUnits(placements: {url?: string; format: EpisodeAd["format"]}[]) {
  const units = new Map<string, EpisodeAd>();
  for (const { url: configured, format } of placements) {
    if (!configured) continue;
    try {
      const url = new URL(configured);
      const key = url.pathname.match(/\/([a-f0-9]{32})(?:\/invoke\.js)?\/?$/)?.[1];
      if (format === "native" && !url.pathname.startsWith("/21/")) continue;
      if ((format === "wide" || format === "strip") && !url.pathname.startsWith("/22/")) continue;
      if (url.protocol === "https:" && !url.username && !url.password && !url.port && !url.hash && key && !units.has(key)) {
        units.set(key, { key, src: url.href, format });
      }
    } catch {
      // Skip an invalid placement while preserving other configured units.
    }
  }
  return [...units.values()];
}


export function catalogAdsFor(edition: "anime" | "manga") {
  const manga = edition === "manga";
  return {
    banner: configuredUnits([
      manga
        ? {format: "strip", url: process.env.MANGA_CATALOG_ADSTERRA_BANNER_URL ?? "https://bauval.org/22/4d9510a820ec6a20c0ad0daae5035a29"}
        : {format: "wide", url: process.env.ANIME_CATALOG_ADSTERRA_BANNER_URL ?? "https://bauval.org/22/fc02f59860303047a144bb641179b306"},
      {format: "compact", url: manga
        ? process.env.MANGA_CATALOG_ADSTERRA_COMPACT_URL ?? "https://bauval.org/22/393428b15edaa14f21f4ae5c22dad3ef"
        : process.env.ANIME_CATALOG_ADSTERRA_COMPACT_URL ?? "https://bauval.org/22/3397dab492a270a467c3bc1adaccc874"},
    ]),
    native: configuredUnits([{format: "native", url: manga
      ? process.env.MANGA_CATALOG_ADSTERRA_NATIVE_URL ?? "https://bauval.org/21/0bbe194563847bf2b0dfe61a14083d0a"
      : process.env.ANIME_CATALOG_ADSTERRA_NATIVE_URL ?? "https://bauval.org/21/c53e4ed0f8595ae3acc8881402a5bb3f"}]),
  };
}
