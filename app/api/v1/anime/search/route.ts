import { animeProvider } from "../provider.mjs";
import { entries } from "../../../../records";
import { site } from "../../../../site";
import { apiErrorResponse, searchResponse } from "../contract.mjs";

export async function GET(request: Request) {
  const current = await site();
  if (current.name !== "anime" || !current.allowed) {
    return apiErrorResponse("edition_not_found", "Esta API solo está disponible en la edición Anime.");
  }
  const params = new URL(request.url).searchParams;
  const local = searchResponse(entries, params, current.origin);
  if (!local.ok) return local;
  const remote = await animeProvider.search(params.get("q"));
  return remote.length ? searchResponse([...entries,...remote],params,current.origin) : local;
}
