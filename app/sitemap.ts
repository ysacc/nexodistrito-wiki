import { isAdultEntry } from "./age-rating.mjs";
import type { MetadataRoute } from "next";
import { entries } from "./records";
import novel from "./la-bajada.json";
import { site } from "./site";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const {origin,indexable,name}=await site();
  if(!indexable)return [];
  const visible=entries.filter(entry=>entry.section.toLowerCase()===name && !isAdultEntry(entry));
  return [{url:origin+"/"}, ...visible.map(entry=>({url:origin+"/ficha/"+entry.slug})), ...(name==="manga"?novel.map(chapter=>({url:origin+"/ficha/todavia-voy-a-llegar/capitulo/"+chapter.number})):[])];
}
