import { shrinkMeOriginalLink } from "../../affiliates";
import { Installments } from "../../installments";
import { animeProvider } from "../../api/v1/anime/provider.mjs";
import { CatalogCover } from "../../catalog-cover";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { entries } from "../../records";
import novel from "../../la-bajada.json";
import { CDJapan } from "../../cdjapan";
import { mangaChapterId } from "../../manga-chapter-link.mjs";
import { mangaReaderChapters } from "../../manga-reader";
import { frequencyPanels } from "../../chapters";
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
  const description=entry.body.trim() || [entry.title,entry.format || entry.section,entry.summary].join(" · ");
  const images=entry.externalMetadata ? (entry.coverUrl ? [entry.coverUrl] : []) : [origin+"/covers/"+entry.slug+".webp"];
  return {title,description,alternates:{canonical},
    openGraph:{title,description,url:canonical,type:"website",locale:"es_PE",images},
    twitter:{card:images.length?"summary_large_image":"summary",title,description,images}};
}
export default async function Detail(props:Props){
  const {entry,related}=await resolve(props);
  const inSite = entry.section==="Manga" ? await mangaReaderChapters(entry.slug) : [];
  const localIds = new Set(inSite.map(chapter=>chapter.id));
  const externalInstallments = entry.section==="Manga"
    ? entry.installments?.filter(item=>!localIds.has(mangaChapterId(item.url) ?? ""))
    : entry.installments;
  const chapterList = inSite.length ? "#leer-en-nexodistrito" : "#capitulos";
  const sponsoredDownload = entry.chapter==="video" && entry.slug==="frecuencia-cero" ? shrinkMeOriginalLink() : null;
  return <>
    <header><a className="brand" href="/">NexoDistrito / {entry.section}</a></header>
    <main className="detail">
      <a href="/">← Volver a la portada</a>
      <article className="reading">
        <p className="label">{entry.format||entry.section} · {entry.summary}</p>
        <h1>{entry.title}</h1>
        {entry.externalMetadata
          ? <CatalogCover className="work-art" src={entry.coverUrl} title={entry.title}/>
          : <Image className="work-art" src={"/covers/"+entry.slug+".webp"} alt="" width={512} height={341} sizes="(max-width: 560px) 90vw, 512px"/>}
        <p>{entry.body}</p>
        {entry.chapter
          ? <p><a className="chapter-cta" href={entry.chapter==="comic" && inSite.length ? chapterList : "#capitulo"}>{entry.chapter==="video"?"Ver el corto":entry.chapter==="novel"?"Ver capítulos":"Ver capítulo"}</a></p>
          : entry.section==="Manga" ? <>
            {entry.externalMetadata && <p>Ficha de catálogo de {entry.source}.</p>}
            {Boolean(inSite.length || entry.installments?.length || entry.reference) &&
              <p><a className="chapter-cta" href={chapterList}>Ver capítulos</a></p>}
          </>
          : entry.externalMetadata ? <>
            <p>Ficha de catálogo de {entry.source}.</p>
            {entry.installments?.length ? <p><a className="chapter-cta" href="#episodios">Ver episodios</a></p>
              : entry.reference ? <p><a className="chapter-cta" href={entry.reference} target="_blank" rel="noopener noreferrer nofollow">Consultar disponibilidad en {entry.source}</a></p>
              : null}
          </> : <section className="anime-watch" aria-label="Dónde ver">
            <a className="chapter-cta" href={entry.reference}>Ver en {entry.source}</a>
            <p>Consulta el audio y los subtítulos disponibles para tu región en la plataforma.</p>
          </section>}
      </article>
      {inSite.length > 0 && <section id="leer-en-nexodistrito" className="chapter source-installments" aria-labelledby="reader-chapters-title">
        <h2 id="reader-chapters-title">Leer en NexoDistrito</h2>
        <ul className="source-installment-list">{inSite.map(chapter=><li key={chapter.id}>
          <a href={`/ficha/${entry.slug}/leer/${chapter.id}`}>{chapter.title} <span aria-hidden="true">→</span></a>
        </li>)}</ul>
      </section>}
      {Boolean(externalInstallments?.length) && <Installments
        items={externalInstallments!} slug={entry.slug} anime={entry.section==="Anime"} source={entry.source}/>}
      {entry.section==="Manga" && !entry.chapter && !entry.installments?.length && entry.reference &&
        <section id="capitulos" className="chapter source-installments" aria-labelledby="manga-source-title">
          <h2 id="manga-source-title">Capítulos de {entry.title}</h2>
          <p>Consulta los capítulos disponibles para tu región en {entry.source}. La lectura se abre en otra pestaña.</p>
          <a className="chapter-cta" href={entry.reference} target="_blank"
            rel={entry.externalMetadata ? "noopener noreferrer nofollow" : "noopener noreferrer"}>
            Ver en {entry.source} ↗
          </a>
        </section>}
      {entry.chapter==="novel" && <section id="capitulo" className="chapter" aria-labelledby="novel-title">
        <h2 id="novel-title">La bajada</h2>
        <ol className="chapter-list">{novel.map(chapter=><li key={chapter.number}>
          <a href={"/ficha/"+entry.slug+"/capitulo/"+chapter.number}>{chapter.title}</a>
        </li>)}</ol>
      </section>}
      {entry.chapter && entry.chapter!=="novel" && <section className="chapter" id="capitulo" aria-labelledby="chapter-title">
        <p className="label">Capítulo 1</p>
        <h2 id="chapter-title">Una luz encendida</h2>
        {entry.chapter==="video" ? <>
          <video controls playsInline preload="metadata" poster="/covers/frecuencia-cero.webp" aria-label="Frecuencia Cero, capítulo uno">
            <source src="/frecuencia-cero/capitulo-1.mp4" type="video/mp4"/>
            <track src="/frecuencia-cero/capitulo-1.vtt" kind="captions" srcLang="es" label="Español" default/>
          </video>
          {sponsoredDownload && <p>
            <a className="chapter-cta" href={sponsoredDownload} rel="sponsored noopener noreferrer" target="_blank">Descargar el corto con publicidad ↗</a>
          </p>}
          <details><summary>Leer transcripción</summary>{frequencyPanels.map(panel=><p key={panel.caption}>{panel.caption}</p>)}</details>
        </> : <div className="chapter-panels">
          {frequencyPanels.map((panel,index)=><figure key={panel.caption}>
            <Image src={"/frecuencia-cero/vineta-"+(index+1)+".webp"} alt={panel.alt} width={720} height={720} sizes="(max-width: 720px) 92vw, 680px"/>
            <figcaption>{panel.caption}</figcaption>
          </figure>)}
        </div>}
      </section>}
      {entry.section==="Manga" && <CDJapan/>}
      <section aria-labelledby="related">
        <h2 id="related">Más del catálogo</h2>
        <ul>{related.map(item=><li key={item.slug}><a href={"/ficha/"+item.slug}>{item.title}</a></li>)}</ul>
      </section>
    </main>
  </>;
}
