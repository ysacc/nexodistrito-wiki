import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogCover } from "../../../../catalog-cover";
import { mangaChapterId } from "../../../../manga-chapter-link.mjs";
import { entries } from "../../../../records";
import { mangaReaderChapters } from "../../../../manga-reader";
import { site } from "../../../../site";

type Props = { params: Promise<{ slug: string; capitulo: string }> };
export const metadata: Metadata = { title: "Ver capítulo · NexoDistrito Manga", robots: { index: false, follow: true } };

export default async function ChapterPage({ params }: Props) {
  const [{ slug, capitulo }, current] = await Promise.all([params, site()]);
  if (!current.allowed || current.name !== "manga") notFound();

  const entry = entries.find(item => item.slug === slug && item.section === "Manga");
  if (!entry) notFound();
  const available = await mangaReaderChapters(slug);
  const index = available.findIndex(item => item.id === capitulo);
  const inline = available[index];
  const list = `/ficha/${entry.slug}#leer-en-nexodistrito`;
  if (inline) return <>
    <header><a className="brand" href="/">NexoDistrito / Manga</a></header>
    <main className="detail">
      <a href={list}>← Todos los capítulos</a>
      <article className="chapter" aria-labelledby="manga-reader-title">
        <p className="label">{entry.title}</p>
        <h1 id="manga-reader-title">{inline.title}</h1>
        <div className="chapter-panels manga-reader-pages">
          {inline.pages.map((page, i) => <figure key={i}>
            <img src={page.src} alt={page.alt ?? `Página ${i + 1} de ${inline.pages.length}`}
              loading={i === 0 ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" />
            {page.caption && <figcaption>{page.caption}</figcaption>}
          </figure>)}
        </div>
      </article>
      <nav className="chapter-navigation" aria-label="Navegación de capítulos">
        {available[index - 1] && <a href={`/ficha/${slug}/leer/${available[index - 1].id}`} rel="prev">← Anterior</a>}
        <a href={list}>Todos los capítulos</a>
        {available[index + 1] && <a href={`/ficha/${slug}/leer/${available[index + 1].id}`} rel="next">Siguiente →</a>}
      </nav>
    </main>
  </>;

  const chapter = entry.installments?.find(item => mangaChapterId(item.url) === capitulo);
  if (!chapter) notFound();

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
