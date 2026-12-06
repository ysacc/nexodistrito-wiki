import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { entries } from "../../records";
import { site } from "../../site";

type Props={params:Promise<{slug:string}>};
async function resolve({params}:Props){
  const {slug}=await params;
  const {origin,name}=await site();
  const visible=entries.filter(entry=>entry.section.toLowerCase()===name);
  const entry=visible.find(candidate=>candidate.slug===slug);
  if(!entry)notFound();
  return {entry,origin,related:visible.filter(candidate=>candidate.slug!==slug).slice(0,3)};
}
export async function generateMetadata(props:Props):Promise<Metadata>{
  const {entry,origin}=await resolve(props);
  const title=entry.title+" · NexoDistrito";
  const canonical=origin+"/ficha/"+entry.slug;
  return {title,description:entry.body,alternates:{canonical},
    openGraph:{title,description:entry.body,url:canonical,type:"website"}};
}
export default async function Detail(props:Props){
  const {entry,related}=await resolve(props);
  return <>
    <header><a className="brand" href="/">NexoDistrito / {entry.section}</a></header>
    <main className="detail">
      <a href="/">← Volver a la portada</a>
      <article className="reading">
        <p className="label">{entry.format||entry.section} · {entry.summary}</p>
        <h1>{entry.title}</h1>
        <Image className="work-art" src={"/covers/"+entry.slug+".webp"} alt="" width={512} height={341} sizes="(max-width: 560px) 90vw, 512px"/>
        <p>{entry.body}</p>
        <p><a href={entry.reference}>Consultar fuente · {entry.source}</a></p>
      </article>
      <section aria-labelledby="related">
        <h2 id="related">Más del catálogo</h2>
        <ul>{related.map(item=><li key={item.slug}><a href={"/ficha/"+item.slug}>{item.title}</a></li>)}</ul>
      </section>
    </main>
  </>;
}
