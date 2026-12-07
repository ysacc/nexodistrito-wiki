import type { Metadata } from "next";
import Image from "next/image";
import { Catalog } from "./catalog";
import { entries } from "./records";
import { site } from "./site";

export async function generateMetadata():Promise<Metadata>{
  const {name,origin}=await site();
  return {title:(name==="manga"?"Manga y manhwa":"Anime")+" · NexoDistrito",
    description:"Explora fichas en español y encuentra sus ediciones oficiales.",
    alternates:{canonical:origin+"/"}};
}

export default async function Home(){
  const {name}=await site();
  const manga=name==="manga";
  const title=manga?"Manga y manhwa":"Anime";
  const works=entries.filter(entry=>entry.section===(manga?"Manga":"Anime"));
  const featured=works.find(entry=>entry.slug==="frecuencia-cero")!;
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
      <section className="wiki-hero" aria-labelledby="edition-title">
        <div className="wiki-hero-copy">
          <h1 id="edition-title">{title}</h1>
          <p>{manga?"Lee capítulos originales y descubre manga japonés y manhwa coreano en sus ediciones oficiales.":"Mira cortos originales y descubre dónde ver tus series en plataformas oficiales."}</p>
          <a className="wiki-primary" href="#catalog">Explorar catálogo</a>
        </div>
        <div className="wiki-hero-art">
          <Image src={manga?"/manga-editorial.webp":"/anime-editorial.webp"} alt="" width={768} height={512} priority sizes="(max-width: 760px) 100vw, 48vw"/>
          <a className="wiki-feature" href={"/ficha/"+featured.slug}><span>{manga?"Leer capítulo original":"Ver corto original"}</span><strong>{featured.title}</strong></a>
        </div>
      </section>
      <Catalog entries={works} showFormat={manga}/>
    </main>
    <footer>NexoDistrito <a href="https://games.nexodistrito.lat">Arcade Nexus</a></footer>
  </div>;
}
