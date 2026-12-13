import { cache } from "react";
import { frequencyPanels } from "./chapters";

type Page = { src: string; alt?: string; caption?: string };
type Chapter = { id: string; title: string; pages: Page[] };
const segment = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const imagePath = /^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|avif|png|jpe?g)$/i;

const original: Chapter = {
  id: "1",
  title: "Capítulo 1 · Una luz encendida",
  pages: frequencyPanels.map((panel, index) => ({
    ...panel, src: `/frecuencia-cero/vineta-${index + 1}.webp`,
  })),
};

export const mangaReaderChapters = cache(async (slug: string): Promise<Chapter[]> => {
  if (!segment.test(slug)) return [];
  const local = slug === "frecuencia-cero" ? [original] : [];
  const configured = process.env.MANGA_READER_ASSETS_URL;
  if (!configured) return local;

  try {
    const root = new URL(configured);
    if (root.protocol !== "https:" || root.username || root.password || root.search || root.hash) return local;
    if (!root.pathname.endsWith("/")) root.pathname += "/";
    const directory = new URL(slug + "/", root);
    const response = await fetch(new URL("chapters.json", directory), {
      redirect: "error",
      signal: AbortSignal.timeout(2500),
      next: { revalidate: 300 },
    });
    if (!response.ok) return local;
    const data: unknown = await response.json();
    if (!Array.isArray(data)) return local;
    const chapters = new Map(local.map(chapter => [chapter.id, chapter]));
    for (const item of data.slice(0, 5000)) {
      if (typeof item?.id !== "string" || !segment.test(item.id) || chapters.has(item.id) ||
          typeof item.title !== "string" || !item.title.trim() || !Array.isArray(item.pages) ||
          !item.pages.length || item.pages.length > 300) continue;
      const paths: unknown[] = item.pages;
      if (!paths.every((path): path is string => typeof path === "string" && imagePath.test(path))) continue;
      chapters.set(item.id, {
        id: item.id,
        title: item.title.trim().slice(0, 150),
        pages: paths.map(path => ({ src: new URL(path, directory).href })),
      });
    }
    return [...chapters.values()];
  } catch {
    return local;
  }
});
