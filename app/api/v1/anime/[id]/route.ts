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
  return detailResponse(entries, id, current.origin);
}
