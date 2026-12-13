import { MediaAd } from "../../../../media-ad";
import { ageGate } from "../../../../age-gate";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { entries } from "../../../../records";
import { site } from "../../../../site";
import { animeEpisodeId } from "../../../../episode-link.mjs";
import { MediaGateway } from "../../../../media-gateway";
import { OriginalAnimePlayer } from "../../../../original-anime-player";

type Props = { params: Promise<{ slug: string; episode: string }>; searchParams: Promise<{ modo?: string }> };
export const metadata: Metadata = { title: "Ver episodio · NexoDistrito", robots: { index:false, follow:true } };

export default async function EpisodePage({ params, searchParams }: Props) {
  const [{ slug, episode }, { modo }] = await Promise.all([params, searchParams]);
  return renderContent(slug, episode, modo);
}

async function renderContent(slug: string, episode: string, modo: string | undefined, confirmed = false) {
  const current = await site();
  if (!current.allowed || current.name !== "anime") notFound();

  const entry = entries.find(item => item.section === "Anime" && item.slug === slug);
  if (!entry) notFound();
  if (!confirmed) {
    const gate = ageGate(entry, async () => {
      "use server";
      return renderContent(slug, episode, modo, true);
    });
    if (gate) return gate;
  }
  const back = `/ficha/${entry.slug}`;

  if (entry.slug === "frecuencia-cero" && entry.chapter === "video" && episode === "1") {
    if (modo === "visor") return <div className="media-edition" data-edition="anime">
      <header className="media-header"><a className="brand" href="/">NexoDistrito / Anime</a></header>
      <main className="detail">
        <a href={back + "#capitulo"}>← {entry.title}</a>
      <MediaAd edition={"anime"}/>
        <section className="chapter"><h1>Una luz encendida</h1><OriginalAnimePlayer/></section>
      </main>
    </div>;
    return <MediaGateway entry={entry} title="Una luz encendida" back={back + "#capitulo"}
      href={`${back}/episodio/1?modo=visor`} action="Reproducir corto"/>;
  }
  const installment = entry.installments?.find(item => animeEpisodeId(item.url) === episode);
  if (!installment) notFound();
  return <MediaGateway entry={entry} title={installment.title} back={back + "#episodios"}
    href={installment.url} action={`Continuar a ${entry.source}`} external/>;
}
