import { headers } from "next/headers";
import type { Metadata } from "next";
import { Catalog } from "./catalog";
import { entries } from "./records";
async function edition(){
  return (await headers()).get("host")?.split(":")[0]==="manga.nexodistrito.lat" ? "Manga" : "Anime";
}
export async function generateMetadata():Promise<Metadata>{
  const title=await edition();
  return {title:title+" · NexoDistrito", alternates:{canonical:"https://"+title.toLowerCase()+".nexodistrito.lat/"}};
}
export default async function Home(){
  const title=await edition();
  return <>
    <header><a className="brand" href="/">NexoDistrito / {title}</a>
      <nav aria-label="Ecosistema">
        <a href="https://anime.nexodistrito.lat">Anime</a>
        <a href="https://manga.nexodistrito.lat">Manga</a>
        <a href="https://news.nexodistrito.lat">Noticias</a>
        <a href="https://games.nexodistrito.lat">Juegos</a>
      </nav>
    </header>
    <main>
      <section className="intro"><span className="label">CATÁLOGO EN ESPAÑOL</span>
        <h1>{title}</h1><p>Descubre obras y consulta dónde seguirlas a través de fuentes oficiales.</p>
      </section>
      <Catalog entries={entries.filter(entry=>entry.section===title)}/>
    </main>
    <footer>NexoDistrito <a href="https://games.nexodistrito.lat">Arcade Nexus</a></footer>
  </>;
}
