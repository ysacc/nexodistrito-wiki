import { SponsoredOffer } from "./sponsored-offer";
import { MediaAd } from "./media-ad";
import { CatalogCover } from "./catalog-cover";
import type { Entry } from "./records";

export function MediaGateway({ entry, title, back, href, action, external = false }: {
  entry: Entry;
  title: string;
  back: string;
  href: string;
  action: string;
  external?: boolean;
}) {
  const edition = entry.section === "Manga" ? "manga" : "anime";
  const cover = entry.externalMetadata ? entry.coverUrl : `/covers/${entry.slug}.webp`;
  return <div className="media-edition media-gateway-page" data-edition={edition}>
    <header className="media-header">
      <a className="brand" href="/">NexoDistrito / {entry.section}</a>
    </header>
    <main className="media-gateway">
      <a className="media-back" href={back}>← {entry.title}</a>
      <div className="media-gateway-layout">
        <article className="media-gateway-card">
          <CatalogCover className="media-poster" title={entry.title} src={cover}/>
          <div className="media-gateway-copy">
            <p className="label">{entry.title}</p>
            <h1>{title}</h1>
            {external && <p className="media-hint">Se abre en otra pestaña en {entry.source}.</p>}
            <div className="media-access-actions">
              <a className="chapter-cta" href={href} target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer nofollow" : undefined}>
                {action} <span aria-hidden="true">{external ? "↗" : "→"}</span>
              </a>
              <SponsoredOffer edition={edition}/>
            </div>
          </div>
        </article>
        <MediaAd edition={edition} placement="gateway"/>
      </div>
    </main>
  </div>;
}
