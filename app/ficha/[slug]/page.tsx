import { MediaAd } from "../../media-ad";
import { isAdultEntry } from "../../age-rating.mjs";
import { ageGate } from "../../age-gate";
import { Installments } from "../../installments";
import { animeProvider } from "../../api/v1/anime/provider.mjs";
import { CatalogCover } from "../../catalog-cover";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { entries } from "../../records";
import novel from "../../la-bajada.json";
import { CDJapan } from "../../cdjapan";
import { mangaChapterId } from "../../manga-chapter-link.mjs";
import { mangaReaderChapters } from "../../manga-reader";
import { site } from "../../site";

type Props={params:Promise<{slug:string}>};
async function resolve({params}:Props){
  const {slug}=await params;
  const {origin,name,allowed}=await site();
  if(!allowed)notFound();
  const visible=entries.filter(entry=>entry.section.toLowerCase()===name);
  const entry=visible.find(candidate=>candidate.slug===slug) ?? (name==="anime" ? await animeProvider.detail(slug) : null);
  if(!entry)notFound();
  return {entry,origin,related:visible.filter(candidate=>candidate.slug!==slug).slice(0,3)};
}
export async function generateMetadata(props:Props):Promise<Metadata>{
  const {entry,origin}=await resolve(props);
  const title=entry.title+" | "+entry.section+" · NexoDistrito";
  const canonical=origin+"/ficha/"+entry.slug;
  if (isAdultEntry(entry)) return {title, alternates:{canonical}, robots:{index:false,follow:true}};
  const description=entry.body.trim() || [entry.title,entry.format || entry.section,entry.summary].join(" · ");
  const images=entry.externalMetadata ? (entry.coverUrl ? [entry.coverUrl] : []) : [origin+"/covers/"+entry.slug+".webp"];
  return {title,description,alternates:{canonical},
    openGraph:{title,description,url:canonical,type:"website",locale:"es_PE",images},
    twitter:{card:images.length?"summary_large_image":"summary",title,description,images}};
}
export default async function Detail(props:Props){
  return renderDetail((await props.params).slug);
}

async function renderDetail(slug: string, confirmed = false) {
  const {entry,related}=await resolve({params: Promise.resolve({slug})});
  if (!confirmed) {
    const gate = ageGate(entry, async () => {
      "use server";
      return renderDetail(slug, true);
    });
    if (gate) return gate;
  }
  const inSite = entry.section==="Manga" ? await mangaReaderChapters(entry.slug) : [];
  const localIds = new Set(inSite.map(chapter=>chapter.id));
  const externalInstallments = entry.section==="Manga"
    ? entry.installments?.filter(item=>!localIds.has(mangaChapterId(item.url) ?? ""))
    : entry.installments;
  const edition = entry.section === "Manga" ? "manga" : "anime";
  const cover = entry.externalMetadata ? entry.coverUrl : `/covers/${entry.slug}.webp`;
  const back = `/ficha/${entry.slug}`;
  return <div className="media-edition" data-edition={edition}>
    <header className="media-header"><a className="brand" href="/">NexoDistrito / {entry.section}</a></header>
    <main className="detail media-series">
      <a className="media-back" href="/">← Volver a la portada</a>
      <article className="media-series-card">
        <CatalogCover className="media-poster" src={cover} title={entry.title}/>
        <div>
          <p className="label">{entry.format || entry.section} · {entry.summary}</p>
          <h1>{entry.title}</h1>
          {entry.body && <p>{entry.body}</p>}
        </div>
      </article>
      <MediaAd edition={edition}/>
      {entry.chapter === "comic" && <span id="capitulo"/>}
      {inSite.length > 0 && <section id="leer-en-nexodistrito" className="chapter source-installments" aria-labelledby="reader-chapters-title">
        <h2 id="reader-chapters-title">Leer en NexoDistrito</h2>
        <ul className="source-installment-list">{inSite.map(chapter=><li key={chapter.id}>
          <a href={`/ficha/${entry.slug}/leer/${chapter.id}`}>{chapter.title} <span aria-hidden="true">→</span></a>
        </li>)}</ul>
      </section>}
      {Boolean(externalInstallments?.length) && <Installments
        items={externalInstallments!} slug={entry.slug} anime={entry.section==="Anime"} source={entry.source}/>}
      {!entry.chapter && !entry.installments?.length && entry.reference.startsWith("https://") &&
        <section id={edition === "anime" ? "episodios" : "capitulos"} className="chapter source-installments" aria-labelledby="media-source-title">
          <h2 id="media-source-title">{edition === "anime" ? "Episodios" : "Capítulos"}</h2>
          <ul className="source-installment-list"><li><a href={back + "/continuar"}>
            Disponibilidad en {entry.source} <span aria-hidden="true">→</span>
          </a></li></ul>
        </section>}
      {entry.chapter==="novel" && <section id="capitulo" className="chapter" aria-labelledby="novel-title">
        <h2 id="novel-title">Capítulos</h2>
        <ul className="source-installment-list">{novel.map(chapter=><li key={chapter.number}>
          <a href={`${back}/continuar?capitulo=${chapter.number}`}>{chapter.title} <span aria-hidden="true">→</span></a>
        </li>)}</ul>
      </section>}
      {entry.chapter==="video" && <section className="chapter" id="capitulo" aria-labelledby="chapter-title">
        <h2 id="chapter-title">Episodios</h2>
        <ul className="source-installment-list"><li>
          <a href={back + "/episodio/1"}>Una luz encendida <span aria-hidden="true">→</span></a>
        </li></ul>
      </section>}
      {entry.section==="Manga" && <CDJapan/>}
      <section aria-labelledby="related">
        <h2 id="related">Más del catálogo</h2>
        <ul>{related.map(item=><li key={item.slug}><a href={"/ficha/"+item.slug}>{item.title}</a></li>)}</ul>
      </section>
    </main>
  </div>;
}
