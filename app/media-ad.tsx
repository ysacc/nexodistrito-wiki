import Image from "next/image";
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
    : [...catalog.banner, ...catalog.native];
  return <div className={`media-ad media-ad-${placement}`} data-media-ad>
    <EpisodeAds units={[...new Map(units.map(unit => [unit.key, unit])).values()]}
      preferBanner={preferBanner}
      fallback={<aside className="media-house-ad" aria-label="Explora NexoDistrito">
        <a href="https://games.nexodistrito.lat/">
          <Image src="/promo-arcade.webp" width={80} height={56} alt=""/>
          <span><small>Arcade Nexus · NexoDistrito</small><strong>Descubre tu próximo juego</strong></span>
          <span className="media-house-arrow" aria-hidden="true">→</span>
        </a>
      </aside>}/>
  </div>;
}
