import type { EpisodeAd } from "./episode-ads";

export function animeEpisodeAds(): EpisodeAd[] {
  const urls = [
    process.env.ANIME_EPISODE_ADSTERRA_1_URL,
    process.env.ANIME_EPISODE_ADSTERRA_2_URL,
    process.env.ANIME_EPISODE_ADSTERRA_3_URL,
  ];
  const units = new Map<string, EpisodeAd>();
  for (const configured of urls) {
    if (!configured) continue;
    try {
      const url = new URL(configured);
      const key = url.pathname.match(/\/([a-f0-9]{32})(?:\/invoke\.js)?\/?$/)?.[1];
      if (url.protocol === "https:" && !url.username && !url.password && !url.port && !url.hash && key && !units.has(key)) {
        units.set(key, { key, src: url.href });
      }
    } catch {
      // Skip an invalid placement while preserving other configured units.
    }
  }
  return [...units.values()];
}
