import { SponsoredOffer } from "../../../../sponsored-offer";
import { MediaAd } from "../../../../media-ad";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "../../../../site";
import chapters from "../../../../la-bajada.json";

const work = "/ficha/todavia-voy-a-llegar";
type Props = {params:Promise<{numero:string}>};
async function resolve({params}:Props) {
  const [{numero},{name,origin,allowed}] = await Promise.all([params,site()]);
  if (!allowed || name!=="manga" || !/^[1-9]\d?$/.test(numero)) notFound();
  const chapter = chapters.find(item=>item.number===Number(numero));
  if (!chapter) notFound();
  return {chapter,origin};
}
export async function generateMetadata(props:Props):Promise<Metadata> {
  const {chapter,origin} = await resolve(props);
  const title = `Capítulo ${chapter.number} · ${chapter.title} | Todavía voy a llegar`;
  const description = `Lee «${chapter.title}», capítulo ${chapter.number} de Todavía voy a llegar, una novela ligera ilustrada ambientada en Lima.`;
  const canonical = origin+work+"/capitulo/"+chapter.number;
  return {title,description,alternates:{canonical},openGraph:{
    type:"article",title,description,url:canonical,locale:"es_PE",
    images:[{url:origin+"/la-bajada/"+chapter.number+".webp",width:chapter.width,height:chapter.height}],
  }};
}
export default async function ChapterPage(props:Props) {
  const {chapter,origin} = await resolve(props);
  const path = work+"/capitulo/";
  const schema = {"@context":"https://schema.org","@type":"Chapter",name:chapter.title,
    position:chapter.number,inLanguage:"es-PE",url:origin+path+chapter.number,
    isPartOf:{"@type":"Book",name:"Todavía voy a llegar",url:origin+work}};
  return <div className="media-edition" data-edition="manga">
    <header className="media-header"><a className="brand" href="/">NexoDistrito / Manga</a></header>
    <main className="detail novel-reader">
      <MediaAd edition={"manga"}/>
      <a href={work}>← Todavía voy a llegar</a>
      <article className="reading">
        <p className="label">Capítulo {chapter.number} de {chapters.length}</p>
        <h1>{chapter.title}</h1>
    <div className="media-access-actions"><SponsoredOffer edition="manga"/></div>
        <Image className="novel-art" src={"/la-bajada/"+chapter.number+".webp"} alt=""
          width={chapter.width} height={chapter.height} sizes="(max-width: 720px) 92vw, 680px" priority/>
        {chapter.paragraphs.map((paragraph,index)=><p className="novel-paragraph" key={index}>{paragraph}</p>)}
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
      </article>
      <nav className="chapter-navigation" aria-label="Navegación de capítulos">
        {chapter.number>1 && <a href={path+(chapter.number-1)} rel="prev">← Capítulo anterior</a>}
        <a href={work}>Todos los capítulos</a>
        {chapter.number<chapters.length && <a href={path+(chapter.number+1)} rel="next">Capítulo siguiente →</a>}
      </nav>
    </main>
  </div>;
}
