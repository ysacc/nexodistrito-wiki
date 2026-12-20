import Image from "next/image";
import { catalogAdsFor, episodeAdsFor } from "./episode-ad-config";
import { EpisodeAds } from "./episode-ads";

const sponsoredOffer = {
  anime: "https://araplhn.org/4/619a6f8d996ec156e9d3264847bcac3c",
  manga: "https://araplhn.org/4/c7a5f0db37d4314148b7f03a6cfd8c83",
};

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
      preferBanner={preferBanner} sponsor={gateway ? {title:"Oferta patrocinada",description:"",url:sponsoredOffer[edition],cta:"Ver oferta"} : null}
      fallback={<aside className="media-house-ad" aria-label="Explora NexoDistrito">
        <a href="https://games.nexodistrito.lat/">
          <Image src="/promo-arcade.webp" width={80} height={56} alt=""/>
          <span><small>Arcade Nexus · NexoDistrito</small><strong>Descubre tu próximo juego</strong></span>
          <span className="media-house-arrow" aria-hidden="true">→</span>
        </a>
      </aside>}/>
  </div>;
}
