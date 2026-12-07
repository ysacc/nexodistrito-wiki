"use client";
import { useState } from "react";
import Image from "next/image";
import type { Entry } from "./records";
export function Catalog({entries,showFormat}:{entries:Entry[];showFormat:boolean}) {
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("");
  const [format,setFormat]=useState("");
  const categoryOf=(entry:Entry)=>entry.summary.split(" · ")[0];
  const categories=[...new Set(entries.map(categoryOf))].sort();
  const normalize=(text:string)=>text.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
  const matches=entries.filter(entry=>(!category||categoryOf(entry)===category) &&
    (!format||(entry.format||entry.section)===format) &&
    normalize([entry.title,entry.summary,entry.format||entry.section].join(" ")).includes(normalize(query.trim())));
  return <section className="wiki-catalog" id="catalog" aria-labelledby="catalog-title">
    <h2 id="catalog-title">Catálogo</h2>
    {showFormat&&<nav className="wiki-filters" aria-label="Formato">
      {["",...new Set(entries.map(entry=>entry.format||entry.section))].map(item=><button type="button" key={item} aria-pressed={format===item} onClick={()=>setFormat(item)}>{item||"Todos"}</button>)}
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
        <Image src={"/covers/"+entry.slug+".webp"} alt="" width={512} height={341} sizes="(max-width: 560px) 46vw, (max-width: 1000px) 31vw, 245px"/>
      </a>
      <div className="wiki-card-body">
        <span className="label">{entry.format||entry.section}</span>
        <h3><a href={"/ficha/"+entry.slug}>{entry.title}</a></h3>
        <p>{entry.summary}</p>
      </div>
    </article>)}</div>
    {!matches.length&&<p>No encontramos obras con esos filtros.</p>}
  </section>;
}
