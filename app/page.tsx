import { animeProvider } from "./api/v1/anime/provider.mjs";
import type { Metadata } from "next";
import Image from "next/image";
import { CDJapan } from "./cdjapan";
import { Catalog } from "./catalog";
import { entries } from "./records";
import { notFound } from "next/navigation";
import { site } from "./site";

export async function generateMetadata():Promise<Metadata>{
  const {name,origin,allowed}=await site();
  if(!allowed)notFound();
  return {title:(name==="manga"?"Manga y manhwa":"Anime")+" · NexoDistrito",
    description:name==="manga"?"Lee Todavía voy a llegar, explora manga y manhwa en español y consulta ediciones oficiales.":"Explora anime en español y mira el corto original Frecuencia Cero.",
    alternates:{canonical:origin+"/"}};
}

export default async function Home(){
  const {name,allowed}=await site();
  if(!allowed)notFound();
  const manga=name==="manga";
  const title=manga?"Manga y manhwa":"Anime";
  const works=entries.filter(entry=>entry.section===(manga?"Manga":"Anime"));
  const featured=works.find(entry=>entry.slug===(manga?"todavia-voy-a-llegar":"frecuencia-cero"))!;
  const external = manga ? [] : await animeProvider.catalog();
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
    <main className={manga?undefined:"anime-directory"}>
      <section className="wiki-hero" aria-labelledby="edition-title">
        <div className="wiki-hero-copy">
          <h1 id="edition-title">{title}</h1>
          <p>{manga?"Lee capítulos originales y descubre manga japonés y manhwa coreano en sus ediciones oficiales.":"Mira cortos originales y descubre dónde ver tus series en plataformas oficiales."}</p>
          <a className="wiki-primary" href="#catalog">{manga?"Explorar catálogo":"Explorar directorio"}</a>
        </div>
        <div className="wiki-hero-art">
          <Image src={manga?"/covers/todavia-voy-a-llegar.webp":"/anime-editorial.webp"} alt="" width={768} height={512} priority sizes="(max-width: 760px) 100vw, 48vw"/>
          <a className="wiki-feature" href={"/ficha/"+featured.slug}><span>{manga?"Leer los 11 capítulos":"Ver corto original"}</span><strong>{featured.title}</strong></a>
        </div>
      </section>
      {!manga && <section className="anime-originals" aria-labelledby="originals-title">
        <div>
          <h2 id="originals-title">Ver en NexoDistrito</h2>
          <p>Cortos originales con subtítulos en español.</p>
        </div>
        <a className="anime-episode" href={"/ficha/"+featured.slug+"#capitulo"}>
          <Image src={"/covers/"+featured.slug+".webp"} alt="" width={160} height={96} sizes="110px"/>
          <span><strong>{featured.title}</strong><small>Capítulo 1 · Ver ahora</small></span>
          <span aria-hidden="true">▶</span>
        </a>
      </section>}
      <Catalog entries={[...works,...external].map(({installments,...entry})=>({...entry,hasInstallments:Boolean(installments?.length)}))} showFormat={manga}/>
      {manga && <CDJapan/>}
    </main>
    <footer>NexoDistrito <a href="https://games.nexodistrito.lat">Arcade Nexus</a></footer>
  </div>;
}
