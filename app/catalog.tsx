"use client";
import { useState, type ReactNode } from "react";
import { matchesCatalogQuery, normalizeCatalogText } from "./catalog-search.mjs";
import { CatalogCover } from "./catalog-cover";
import Image from "next/image";
import type { Entry } from "./records";
const pageSize = 16;

export function Catalog({entries,showFormat,advertising,children}:{entries:(Entry & {installmentCount:number})[];showFormat:boolean;advertising:ReactNode;children:ReactNode}) {
  const [page,setPage]=useState(1);
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("");
  const [format,setFormat]=useState("");
  const [availability,setAvailability]=useState("");
  const [order,setOrder]=useState("catalog");
  const categoriesOf=(entry:Entry)=>entry.genres?.length ? entry.genres : [entry.summary.split(" · ")[0]];
  const categories = [...new Map(entries.flatMap(categoriesOf).sort((a,b)=>a.localeCompare(b,"es"))
    .map(value=>[normalizeCatalogText(value),value])).entries()];
  const matches=entries.filter(entry=>(!category||categoriesOf(entry).some(value=>normalizeCatalogText(value)===category)) &&
    (!format||(entry.format||entry.section)===format) &&
    (!availability || (entry.chapter==="video" ? "local" : entry.externalMetadata ? (entry.installmentCount ? "external" : "catalog") : "provider")===availability) &&
    matchesCatalogQuery(entry,query));
  if (order === "title") matches.sort((a,b)=>a.title.localeCompare(b.title,"es"));
  if (order === "installments") matches.sort((a,b)=>b.installmentCount-a.installmentCount || a.title.localeCompare(b.title,"es"));
  const pages=Math.max(1,Math.ceil(matches.length/pageSize));
  const currentPage=Math.min(page,pages);
  const start=(currentPage-1)*pageSize;
  function turnPage(step:number) {
    setPage(currentPage+step);
    document.getElementById("catalog-title")?.focus();
  }
  return <>
  <form className="wiki-quick-search" role="search" onSubmit={event=>{
    event.preventDefault();
    document.getElementById("catalog-title")?.focus();
  }}>
    <label htmlFor="search">{showFormat ? "Buscar manga o manhwa" : "Buscar anime"}</label>
    <input id="search" type="search" placeholder="Título, género o autor" value={query} onChange={event=>{setQuery(event.target.value);setPage(1);}}/>
    <button className="wiki-primary" type="submit">Buscar</button>
    <a href="#catalog">Catálogo</a>
    {!query.trim() && <a href="#discovery-ranking">Ranking</a>}
  </form>
  {advertising}
  {!query.trim() && children}
  <section className="wiki-catalog" id="catalog" aria-labelledby="catalog-title">
    <h2 id="catalog-title" tabIndex={-1}>{showFormat?"Catálogo":"Directorio de anime"}</h2>
    {showFormat&&<nav className="wiki-filters" aria-label="Formato">
      {["",...new Set(entries.map(entry=>entry.format||entry.section))].map(item=><button type="button" key={item} aria-pressed={format===item} onClick={()=>{setFormat(item);setPage(1);}}>{item||"Todos"}</button>)}
    </nav>}
    {!showFormat&&<nav className="wiki-filters anime-filters" aria-label="Dónde ver">
      {[["","Todos"],["local","Aquí en NexoDistrito"],["provider","En plataformas oficiales"],["external","Episodios en el sitio de origen"]].map(([value,label])=>
        <button type="button" key={value} aria-pressed={availability===value} onClick={()=>{setAvailability(value);setPage(1);}}>{label}</button>)}
    </nav>}
    <div className="wiki-search">
      <label htmlFor="category">Género<select id="category" value={category} onChange={event=>{setCategory(event.target.value);setPage(1);}}>
        <option value="">Todos</option>{categories.map(([value,label])=><option key={value} value={value}>{label}</option>)}
      </select></label>
      <label htmlFor="catalog-order">Ordenar por<select id="catalog-order" value={order} onChange={event=>{setOrder(event.target.value);setPage(1);}}>
        <option value="catalog">Orden del catálogo</option>
        <option value="title">Título de A a Z</option>
        <option value="installments">{showFormat ? "Más capítulos listados" : "Más episodios listados"}</option>
      </select></label>
    </div>
    <p role="status" className="wiki-count">{matches.length} {matches.length===1?"obra":"obras"}</p>
    <div className="grid wiki-works">{matches.slice(start,start+pageSize).map(entry=><article key={entry.slug} className="wiki-card">
      <a className="wiki-card-cover" href={"/ficha/"+entry.slug} aria-label={"Ver ficha de "+entry.title}>
        {entry.adultOnly || entry.externalMetadata
          ? <CatalogCover src={entry.coverUrl} title={entry.title}/>
          : <Image src={"/covers/"+entry.slug+".webp"} alt="" width={512} height={341} sizes="(max-width: 560px) 46vw, (max-width: 1000px) 31vw, 245px"/>}
      </a>
      <div className="wiki-card-body">
        <span className="label">{entry.format||entry.section}{entry.adultOnly && " · 18+"}</span>
        <h3><a href={"/ficha/"+entry.slug}>{entry.title}</a></h3>
        <p>{entry.summary}</p>
        {(!showFormat||entry.externalMetadata)&&<p className="anime-availability">{entry.chapter==="video"?"Subtítulos en español":entry.externalMetadata?"Ficha de catálogo":entry.source}</p>}
      </div>
    </article>)}</div>
    {pages>1&&<nav className="wiki-filters source-pagination" aria-label="Páginas del catálogo">
      <button type="button" disabled={currentPage===1} onClick={()=>turnPage(-1)}>Anterior</button>
      <span role="status">Página {currentPage} de {pages}</span>
      <button type="button" disabled={currentPage===pages} onClick={()=>turnPage(1)}>Siguiente</button>
    </nav>}
    {!matches.length&&<div className="wiki-filters">
      <p>No encontramos obras con esos filtros.</p>
      <button type="button" onClick={()=>{setQuery("");setCategory("");setFormat("");setAvailability("");setOrder("catalog");setPage(1);}}>Limpiar filtros</button>
    </div>}
  </section>
  </>;
}
