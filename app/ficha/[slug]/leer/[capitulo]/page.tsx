import { SponsoredOffer } from "../../../../sponsored-offer";
import { MediaAd } from "../../../../media-ad";
import { ageGate } from "../../../../age-gate";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MediaGateway } from "../../../../media-gateway";
import { mangaChapterId } from "../../../../manga-chapter-link.mjs";
import { entries } from "../../../../records";
import { mangaReaderChapters } from "../../../../manga-reader";
import { site } from "../../../../site";

type Props = { params: Promise<{ slug: string; capitulo: string }>; searchParams: Promise<{ modo?: string }> };
export const metadata: Metadata = { title: "Ver capítulo · NexoDistrito Manga", robots: { index: false, follow: true } };

export default async function ChapterPage({ params, searchParams }: Props) {
  const [{ slug, capitulo }, { modo }] = await Promise.all([params, searchParams]);
  return renderContent(slug, capitulo, modo);
}

async function renderContent(slug: string, capitulo: string, modo: string | undefined, confirmed = false) {
  const current = await site();
  if (!current.allowed || current.name !== "manga") notFound();

  const entry = entries.find(item => item.slug === slug && item.section === "Manga");
  if (!entry) notFound();
  if (!confirmed) {
    const gate = ageGate(entry, async () => {
      "use server";
      return renderContent(slug, capitulo, modo, true);
    });
    if (gate) return gate;
  }
  const available = await mangaReaderChapters(slug);
  const index = available.findIndex(item => item.id === capitulo);
  const inline = available[index];
  const list = `/ficha/${entry.slug}#leer-en-nexodistrito`;
  if (inline && modo !== "lector") return <MediaGateway entry={entry} title={inline.title} back={list}
    href={`/ficha/${slug}/leer/${capitulo}?modo=lector`} action="Abrir lector"/>;
  if (inline) return <div className="media-edition" data-edition="manga">
    <header className="media-header"><a className="brand" href="/">NexoDistrito / Manga</a></header>
    <main className="detail">
      <a href={list}>← Todos los capítulos</a>
      <MediaAd edition={"manga"}/>
      <article className="chapter" aria-labelledby="manga-reader-title">
        <p className="label">{entry.title}</p>
        <h1 id="manga-reader-title">{inline.title}</h1>
    <div className="media-access-actions"><SponsoredOffer edition="manga"/></div>
        <div className="chapter-panels manga-reader-pages">
          {inline.pages.map((page, i) => <figure key={i}>
            <img src={page.src} alt={page.alt ?? `Página ${i + 1} de ${inline.pages.length}`}
              loading={i === 0 ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" />
            {page.caption && <figcaption>{page.caption}</figcaption>}
          </figure>)}
        </div>
      </article>
      <nav className="chapter-navigation" aria-label="Navegación de capítulos">
        {available[index - 1] && <a href={`/ficha/${slug}/leer/${available[index - 1].id}?modo=lector`} rel="prev">← Anterior</a>}
        <a href={list}>Todos los capítulos</a>
        {available[index + 1] && <a href={`/ficha/${slug}/leer/${available[index + 1].id}?modo=lector`} rel="next">Siguiente →</a>}
      </nav>
    </main>
  </div>;

  const chapter = entry.installments?.find(item => mangaChapterId(item.url) === capitulo);
  if (!chapter) notFound();

  return <MediaGateway entry={entry} title={chapter.title} back={`/ficha/${entry.slug}#capitulos`}
    href={chapter.url} action={`Continuar a ${entry.source}`} external/>;
}
