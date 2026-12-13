import { animeEpisodeId } from "./episode-link.mjs";
import { mangaChapterId } from "./manga-chapter-link.mjs";
import { CatalogCover } from "./catalog-cover";
import { isAdultEntry } from "./age-rating.mjs";
import type { Entry } from "./records";

const recommended = {
  anime: ["frieren", "haikyu", "my-hero-academia", "animeflv-at-kusuriya-no-hitorigoto-3rd-season", "frecuencia-cero"],
  manga: ["one-piece", "spy-x-family", "lectortmo-komi-san-wa-komy", "lectortmo-one-punch-man-s4", "todavia-voy-a-llegar"],
};

function cover(entry: Entry) {
  return entry.externalMetadata ? entry.coverUrl : `/covers/${entry.slug}.webp`;
}

function highestInstallment(entry: Entry, manga: boolean) {
  const getId = manga ? mangaChapterId : animeEpisodeId;
  let latest: { id: string; title: string; number: number } | undefined;
  for (const item of entry.installments ?? []) {
    const id = getId(item.url);
    const number = Number(item.title.match(/\d+(?:[.,]\d+)?/)?.[0].replace(",", "."));
    if (id && Number.isFinite(number) && (!latest || number > latest.number)) {
      latest = { id, title: item.title, number };
    }
  }
  return latest;
}

export function Discovery({ entries, edition }: { entries: Entry[]; edition: "anime" | "manga" }) {
  const manga = edition === "manga";
  const visible = entries.filter(entry => !isAdultEntry(entry));
  const bySlug = new Map(visible.map(entry => [entry.slug, entry]));
  const ranked = recommended[edition].flatMap(slug => bySlug.get(slug) ?? []);
  const recent = visible.slice().reverse().flatMap(entry => {
    const installment = highestInstallment(entry, manga);
    return installment ? [{ entry, installment }] : [];
  }).slice(0, 6);
  const route = manga ? "leer" : "episodio";

  return <div className="wiki-discovery" id="descubrir">
    <section aria-labelledby="discovery-recent">
      <h2 id="discovery-recent">{manga ? "Capítulos para descubrir" : "Episodios para descubrir"}</h2>
      <p className="discovery-caption">La entrega más avanzada de cada obra recién incorporada.</p>
      <ul className="discovery-recent">
        {recent.map(({ entry, installment }) => <li key={entry.slug}>
          <a href={`/ficha/${entry.slug}/${route}/${installment.id}`}>
            <CatalogCover src={cover(entry)} title={entry.title}/>
            <span className="discovery-card-title"><span>{installment.title}</span><strong>{entry.title}</strong></span>
          </a>
        </li>)}
      </ul>
    </section>
    <aside className="discovery-ranking" aria-labelledby="discovery-ranking">
      <h2 id="discovery-ranking">Ranking editorial</h2>
      <ol>{ranked.map(entry => <li key={entry.slug}>
        <a href={`/ficha/${entry.slug}`}>
          <CatalogCover src={cover(entry)} title={entry.title}/>
          <span><strong>{entry.title}</strong><small>{entry.genres?.[0] || entry.summary.split(" · ")[0]}</small></span>
        </a>
      </li>)}</ol>
    </aside>
  </div>;
}
