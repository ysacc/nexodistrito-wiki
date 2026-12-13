import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { entries } from "../../../../records";
import { site } from "../../../../site";
import { animeEpisodeId } from "../../../../episode-link.mjs";
import { CatalogCover } from "../../../../catalog-cover";
import { animeSponsor } from "../../../../affiliates";
import { EpisodeAds } from "../../../../episode-ads";
import { animeEpisodeAds } from "../../../../episode-ad-config";

type Props = { params: Promise<{ slug: string; episode: string }> };
export const metadata: Metadata = { title: "Ver episodio · NexoDistrito", robots: { index:false, follow:true } };

export default async function EpisodePage({ params }: Props) {
  const [{ slug, episode }, current] = await Promise.all([params,site()]);
  if (!current.allowed || current.name !== "anime") notFound();

  const entry = entries.find(item => item.section === "Anime" && item.source === "AnimeFLV.at" && item.slug === slug);
  const installment = entry?.installments?.find(item => animeEpisodeId(item.url) === episode);
  if (!entry || !installment) notFound();

  const sponsor = animeSponsor();
  return <>
    <header><a className="brand" href="/">NexoDistrito / Anime</a></header>
    <main className="detail">
      <a href={`/ficha/${entry.slug}#episodios`}>← Todos los episodios</a>
      <article className="reading episode-stop">
        <CatalogCover className="work-art" title={entry.title} src={entry.coverUrl}/>
        <div>
          <p className="label">{entry.title}</p>
          <h1>{installment.title}</h1>
          <p>La reproducción se abre en otra pestaña de AnimeFLV.at.</p>
          <a className="chapter-cta" href={installment.url} target="_blank" rel="noopener noreferrer nofollow">Continuar a AnimeFLV.at ↗</a>
        </div>
      </article>
      <EpisodeAds units={animeEpisodeAds()} />
      {sponsor && <aside className="editorial-link episode-sponsor" aria-labelledby="episode-sponsor-title">
        <p className="label">Publicidad</p>
        <h2 id="episode-sponsor-title">{sponsor.title}</h2>
        <p>{sponsor.description}</p>
        <a href={sponsor.url} rel="sponsored noopener noreferrer" target="_blank">{sponsor.cta} ↗</a>
      </aside>}
    </main>
  </>;
}
