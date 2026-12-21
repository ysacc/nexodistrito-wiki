"use client";

import { useState } from "react";
import { animeEpisodeId } from "./episode-link.mjs";
import { mangaChapterId } from "./manga-chapter-link.mjs";
import type { Installment } from "./records";

const pageSize = 24;

export function Installments({ items, anime, source, slug }: {
  items: Installment[];
  anime: boolean;
  source: string;
  slug: string;
}) {
  const id = "source-installments-title";
  const label = anime ? "Episodios" : "Capítulos";

  return <section id={anime ? "episodios" : "capitulos"} className="chapter source-installments" aria-labelledby={id}>
    <h2 id={id} tabIndex={-1}>{label}</h2>
    <p>{items.length} {label.toLowerCase()} · {anime?"Reproducción externa en "+source+".":"Selecciona un capítulo para continuar a "+source+"."}</p>
    <ChapterList heading={id} label={label.toLowerCase()} links={items.map(item => {
      const episode = anime ? animeEpisodeId(item.url) : mangaChapterId(item.url);
      return {
        href: episode ? `/ficha/${slug}/${anime ? "episodio" : "leer"}/${episode}` : item.url,
        title: item.title,
        external: !episode,
      };
    })}/>
  </section>;
}

export function ChapterList({ heading, label = "capítulos", links }: {
  heading: string;
  label?: string;
  links: { href: string; title: string; external?: boolean }[];
}) {
  const [page, setPage] = useState(0);
  const last = Math.max(0, Math.ceil(links.length / pageSize) - 1);
  const current = Math.min(page,last);
  const start = current * pageSize;
  function turn(step:number) {
    setPage(current+step);
    document.getElementById(heading)?.focus();
  }
  return <>
    <ul className="source-installment-list">
      {links.slice(start, start + pageSize).map(link => <li key={link.href}>
        <a href={link.href} target={link.external ? "_blank" : undefined} rel={link.external ? "noopener noreferrer nofollow" : undefined}>
          {link.title} <span aria-hidden="true">{link.external ? "↗" : "→"}</span>
        </a>
      </li>)}
    </ul>
    {last > 0 && <nav className="wiki-filters source-pagination" aria-label={"Páginas de " + label}>
      <button type="button" disabled={current === 0} onClick={() => turn(-1)}>Anterior</button>
      <span role="status">Página {current + 1} de {last + 1}</span>
      <button type="button" disabled={current === last} onClick={() => turn(1)}>Siguiente</button>
    </nav>}
  </>;
}
