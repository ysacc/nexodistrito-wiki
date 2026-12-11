"use client";
import { useState } from "react";
import { CatalogCover } from "./catalog-cover";
import Image from "next/image";
import type { Entry } from "./records";
export function Catalog({entries,showFormat}:{entries:Entry[];showFormat:boolean}) {
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("");
  const [format,setFormat]=useState("");
  const [availability,setAvailability]=useState("");
  const categoriesOf=(entry:Entry)=>entry.genres?.length ? entry.genres : [entry.summary.split(" · ")[0]];
  const categories=[...new Set(entries.flatMap(categoriesOf))].sort();
  const normalize=(text:string)=>text.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
  const matches=entries.filter(entry=>(!category||categoriesOf(entry).includes(category)) &&
    (!format||(entry.format||entry.section)===format) &&
    (!availability || (entry.chapter==="video" ? "local" : entry.externalMetadata ? "catalog" : "provider")===availability) &&
    normalize([entry.title,entry.summary,entry.format||entry.section,entry.source,...categoriesOf(entry)].join(" ")).includes(normalize(query.trim())));
  return <section className="wiki-catalog" id="catalog" aria-labelledby="catalog-title">
    <h2 id="catalog-title">{showFormat?"Catálogo":"Directorio de anime"}</h2>
    {showFormat&&<nav className="wiki-filters" aria-label="Formato">
      {["",...new Set(entries.map(entry=>entry.format||entry.section))].map(item=><button type="button" key={item} aria-pressed={format===item} onClick={()=>setFormat(item)}>{item||"Todos"}</button>)}
    </nav>}
    {!showFormat&&<nav className="wiki-filters anime-filters" aria-label="Dónde ver">
      {[["","Todos"],["local","Aquí en NexoDistrito"],["provider","En plataformas oficiales"]].map(([value,label])=>
        <button type="button" key={value} aria-pressed={availability===value} onClick={()=>setAvailability(value)}>{label}</button>)}
    </nav>}
    <div className="wiki-search">
      <label htmlFor="search">Buscar obras<input id="search" type="search" placeholder="Título, género o autor" value={query} onChange={event=>setQuery(event.target.value)}/></label>
      <label htmlFor="category">Género<select id="category" value={category} onChange={event=>setCategory(event.target.value)}>
        <option value="">Todos</option>{categories.map(option=><option key={option}>{option}</option>)}
      </select></label>
    </div>
    <p role="status" className="wiki-count">{matches.length} {matches.length===1?"obra":"obras"}</p>
    <div className="grid wiki-works">{matches.map(entry=><article key={entry.slug} className="wiki-card">
      <a className="wiki-card-cover" href={"/ficha/"+entry.slug} aria-label={"Ver ficha de "+entry.title}>
        {entry.externalMetadata
          ? <CatalogCover src={entry.coverUrl} title={entry.title}/>
          : <Image src={"/covers/"+entry.slug+".webp"} alt="" width={512} height={341} sizes="(max-width: 560px) 46vw, (max-width: 1000px) 31vw, 245px"/>}
      </a>
      <div className="wiki-card-body">
        <span className="label">{entry.format||entry.section}</span>
        <h3><a href={"/ficha/"+entry.slug}>{entry.title}</a></h3>
        <p>{entry.summary}</p>
        {(!showFormat||entry.externalMetadata)&&<p className="anime-availability">{entry.chapter==="video"?"Subtítulos en español":entry.externalMetadata?"Ficha de catálogo":entry.source}</p>}
      </div>
    </article>)}</div>
    {!matches.length&&<p>No encontramos obras con esos filtros.</p>}
  </section>;
}
