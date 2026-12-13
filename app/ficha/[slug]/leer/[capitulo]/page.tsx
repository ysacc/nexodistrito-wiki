import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogCover } from "../../../../catalog-cover";
import { mangaChapterId } from "../../../../manga-chapter-link.mjs";
import { entries } from "../../../../records";
import { site } from "../../../../site";

type Props = { params: Promise<{ slug: string; capitulo: string }> };
export const metadata: Metadata = { title: "Ver capítulo · NexoDistrito Manga", robots: { index: false, follow: true } };

export default async function ChapterPage({ params }: Props) {
  const [{ slug, capitulo }, current] = await Promise.all([params, site()]);
  if (!current.allowed || current.name !== "manga") notFound();

  const entry = entries.find(item => item.slug === slug && item.section === "Manga");
  const chapter = entry?.installments?.find(item => mangaChapterId(item.url) === capitulo);
  if (!entry || !chapter) notFound();

  return <>
    <header><a className="brand" href="/">NexoDistrito / Manga</a></header>
    <main className="detail">
      <a href={`/ficha/${entry.slug}#capitulos`}>← Todos los capítulos</a>
      <article className="reading episode-stop">
        <CatalogCover className="work-art" title={entry.title} src={entry.coverUrl}/>
        <div>
          <p className="label">{entry.title}</p>
          <h1>{chapter.title}</h1>
          <p>La lectura se abre en otra pestaña en {entry.source}.</p>
          <a className="chapter-cta" href={chapter.url} target="_blank" rel="noopener noreferrer nofollow">
            Continuar a {entry.source} ↗
          </a>
        </div>
      </article>
    </main>
  </>;
}
