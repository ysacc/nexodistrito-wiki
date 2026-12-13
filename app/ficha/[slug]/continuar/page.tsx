import { ageGate } from "../../../age-gate";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MediaGateway } from "../../../media-gateway";
import { entries } from "../../../records";
import { site } from "../../../site";
import chapters from "../../../la-bajada.json";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ capitulo?: string }> };
export const metadata: Metadata = { title: "Continuar · NexoDistrito", robots: { index: false, follow: true } };

export default async function ContinuePage({params, searchParams}:Props) {
  const [{slug}, {capitulo}] = await Promise.all([params, searchParams]);
  return renderContent(slug, capitulo);
}

async function renderContent(slug: string, capitulo: string | undefined, confirmed = false) {
  const current = await site();
  if (!current.allowed) notFound();
  const entry = entries.find(item => item.slug === slug && item.section.toLowerCase() === current.name);
  if (!entry) notFound();
  if (!confirmed) {
    const gate = ageGate(entry, async () => {
      "use server";
      return renderContent(slug, capitulo, true);
    });
    if (gate) return gate;
  }
  const back = `/ficha/${entry.slug}`;
  if (entry.chapter === "novel") {
    const chapter = chapters.find(item => String(item.number) === capitulo);
    if (!chapter) notFound();
    return <MediaGateway entry={entry} title={chapter.title} href={`${back}/capitulo/${chapter.number}`}
      back={back + "#capitulo"} action="Abrir lector"/>;
  }

  if (entry.chapter || entry.installments?.length || !entry.reference.startsWith("https://")) notFound();
  const anime = current.name === "anime";
  return <MediaGateway entry={entry} title={anime ? "Episodios" : "Capítulos"} href={entry.reference}
    back={back + (anime ? "#episodios" : "#capitulos")} action={`Continuar a ${entry.source}`} external/>;
}
