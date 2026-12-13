import { animeSponsor } from "./affiliates";
import { catalogAdsFor, episodeAdsFor } from "./episode-ad-config";
import { EpisodeAds } from "./episode-ads";

export function MediaAd({ edition, placement = "page" }: {
  edition: "anime" | "manga";
  placement?: "page" | "catalog" | "gateway" | "notice";
}) {
  const catalog = catalogAdsFor(edition);
  const gateway = placement === "gateway";
  const preferBanner = placement !== "gateway" && placement !== "notice";
  const units = gateway
    ? [...episodeAdsFor(edition), ...catalog.banner.filter(unit => unit.format === "compact"), ...catalog.native]
    : [...catalog.banner, ...(placement === "catalog" ? [] : catalog.native)];
  return <div className={`media-ad media-ad-${placement}`}>
    <EpisodeAds units={[...new Map(units.map(unit => [unit.key, unit])).values()]}
      preferBanner={preferBanner} sponsor={gateway && edition === "anime" ? animeSponsor() : null}
      fallback={<aside className="media-house-ad" aria-label="Publicidad de NexoDistrito">
        <div><small>Publicidad · NexoDistrito</small><strong>Arcade Nexus</strong></div>
        <a href="https://games.nexodistrito.lat/" rel="sponsored">Explorar juegos <span aria-hidden="true">→</span></a>
      </aside>}/>
  </div>;
}
