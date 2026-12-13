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
  const [page, setPage] = useState(0);
  const last = Math.max(0, Math.ceil(items.length / pageSize) - 1);
  const start = page * pageSize;
  const label = anime ? "Episodios" : "Capítulos";

  return <section id={anime ? "episodios" : "capitulos"} className="chapter source-installments" aria-labelledby="source-installments-title">
    <h2 id="source-installments-title">{label}</h2>
    <p>{items.length} {label.toLowerCase()} · {anime?"Reproducción externa en "+source+".":"Selecciona un capítulo para continuar a "+source+"."}</p>
    <ul className="source-installment-list">
      {items.slice(start, start + pageSize).map(item => {
        const id = anime ? animeEpisodeId(item.url) : mangaChapterId(item.url);
        const href = id ? `/ficha/${slug}/${anime ? "episodio" : "leer"}/${id}` : item.url;
        return <li key={item.url}><a href={href}
          target={id ? undefined : "_blank"} rel={id ? undefined : "noopener noreferrer nofollow"}>
          {item.title} <span aria-hidden="true">{id ? "→" : "↗"}</span>
        </a></li>;
      })}
    </ul>
    {last > 0 && <nav className="wiki-filters source-pagination" aria-label={"Páginas de " + label.toLowerCase()}>
      <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</button>
      <span role="status">{start + 1}–{Math.min(start + pageSize, items.length)} de {items.length}</span>
      <button type="button" disabled={page === last} onClick={() => setPage(page + 1)}>Siguiente</button>
    </nav>}
  </section>;
}
