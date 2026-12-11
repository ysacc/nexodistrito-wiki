import { animeProvider } from "../provider.mjs";
import { entries } from "../../../../records";
import { site } from "../../../../site";
import { apiErrorResponse, detailResponse } from "../contract.mjs";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const current = await site();
  if (current.name !== "anime" || !current.allowed) {
    return apiErrorResponse("edition_not_found", "Esta API solo está disponible en la edición Anime.");
  }
  const { id } = await context.params;
  const remote = entries.some(entry => entry.section === "Anime" && entry.slug === id)
    ? null : await animeProvider.detail(id);
  return detailResponse(remote ? [remote] : entries, id, current.origin);
}
