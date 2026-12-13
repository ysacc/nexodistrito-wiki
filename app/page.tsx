import { MediaAd } from "./media-ad";
import { Discovery } from "./discovery";
import { EpisodeAds } from "./episode-ads";
import { catalogAdsFor } from "./episode-ad-config";
import { isAdultEntry } from "./age-rating.mjs";
import { animeProvider } from "./api/v1/anime/provider.mjs";
import type { Metadata } from "next";
import Image from "next/image";
import { CDJapan } from "./cdjapan";
import { Catalog } from "./catalog";
import { entries } from "./records";
import { notFound } from "next/navigation";
import { site } from "./site";

export async function generateMetadata():Promise<Metadata>{
  const {name,origin,allowed,indexable}=await site();
  if(!allowed)notFound();
  const manga=name==="manga";
  const title=manga?"Manga y manhwa en español | NexoDistrito":"Catálogo de anime en español | NexoDistrito";
  const description=manga
    ?"Explora el catálogo de manga y manhwa, consulta ediciones oficiales y lee los capítulos originales de Todavía voy a llegar."
    :"Descubre series de anime por género, consulta dónde verlas y mira Frecuencia Cero, un corto original con subtítulos en español.";
  const url=origin+"/";
  const image=origin+(manga?"/covers/todavia-voy-a-llegar.webp":"/anime-editorial.webp");
  return {title,description,alternates:{canonical:url},
    robots:{index:indexable,follow:true},
    openGraph:{type:"website",title,description,url,locale:"es_PE",images:[image]},
    twitter:{card:"summary_large_image",title,description,images:[image]}};
}

export default async function Home(){
  const {name,allowed}=await site();
  if(!allowed)notFound();
  const manga=name==="manga";
  const title=manga?"Manga y manhwa":"Anime";
  const works=entries.filter(entry=>entry.section===(manga?"Manga":"Anime"));
  const featured=works.find(entry=>entry.slug===(manga?"todavia-voy-a-llegar":"frecuencia-cero"))!;
  const external = manga ? [] : await animeProvider.catalog();
  const edition = manga ? "manga" : "anime";
  const ads = catalogAdsFor(edition);
  return <div className="wiki" data-edition={name}>
    <header className="wiki-bar">
      <a className="brand" href="/"><span className="brand-icon" aria-hidden="true">N</span> NexoDistrito <small>WIKI</small></a>
      <nav aria-label="Ecosistema">
        <a href="https://anime.nexodistrito.lat" aria-current={!manga?"page":undefined}>Anime</a>
        <a href="https://manga.nexodistrito.lat" aria-current={manga?"page":undefined}>Manga y manhwa</a>
        <a href="https://news.nexodistrito.lat">Noticias</a>
        <a href="https://games.nexodistrito.lat">Juegos</a>
      </nav>
    </header>
    <main>
      <Catalog entries={[...works,...external].map(({installments,...entry})=> {
        const adultOnly = isAdultEntry(entry);
        return {...entry, adultOnly, ...(adultOnly ? {coverUrl:null, body:"", reference:""} : {}), installmentCount:installments?.length ?? 0};
      })} showFormat={manga} advertising={<MediaAd edition={edition} placement="catalog"/>}>
        <section className="wiki-hero" aria-labelledby="edition-title">
          <div className="wiki-hero-copy">
            <h1 id="edition-title">{title} <span>en español</span></h1>
            <p>{manga?"Descubre manga y manhwa, encuentra ediciones oficiales y lee historias originales.":"Descubre series, encuentra plataformas oficiales y mira cortos originales."}</p>
            <a className="wiki-primary" href="#catalog">Explorar catálogo</a>
          </div>
          <div className="wiki-hero-art">
            <Image src={manga?"/covers/todavia-voy-a-llegar.webp":"/anime-editorial.webp"} alt="" width={768} height={512} priority sizes="(max-width: 760px) 100vw, 48vw"/>
            <a className="wiki-feature" href={manga ? "/ficha/"+featured.slug : "/ficha/"+featured.slug+"/episodio/1"}><span>{manga?"Leer obra original":"Ver corto original"}</span><strong>{featured.title}</strong></a>
          </div>
        </section>
        <Discovery entries={works} edition={edition}/>
        <EpisodeAds units={ads.native}/>
      </Catalog>
      {manga && <CDJapan/>}
    </main>
    <footer><a href="https://nexodistrito.lat/">NexoDistrito</a> <a href="https://games.nexodistrito.lat/">Arcade Nexus</a> <a href="https://wikigames.nexodistrito.lat/">WikiGames</a></footer>
  </div>;
}
