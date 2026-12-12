"use client";

import { useState } from "react";
import { animeEpisodeId } from "./episode-link.mjs";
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

  return <section id="episodios" className="chapter source-installments" aria-labelledby="source-installments-title">
    <h2 id="source-installments-title">{label}</h2>
    <p>{items.length} {label.toLowerCase()} · {anime?"Reproducción externa en "+source+".":"Los enlaces abren en "+source+"."}</p>
    <ul className="source-installment-list">
      {items.slice(start, start + pageSize).map(item => {
        const episode = anime ? animeEpisodeId(item.url) : null;
        const href = episode ? `/ficha/${slug}/episodio/${episode}` : item.url;
        return <li key={item.url}><a href={href}
          target={episode ? undefined : "_blank"} rel={episode ? undefined : "noopener noreferrer nofollow"}>
          {item.title} <span aria-hidden="true">{episode ? "→" : "↗"}</span>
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
