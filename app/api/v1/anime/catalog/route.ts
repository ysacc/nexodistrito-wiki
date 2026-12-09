import { entries } from "../../../../records";
import { site } from "../../../../site";
import { apiErrorResponse, catalogResponse } from "../contract.mjs";

export async function GET(request: Request) {
  const current = await site();
  if (current.name !== "anime" || !current.allowed) {
    return apiErrorResponse("edition_not_found", "Esta API solo está disponible en la edición Anime.");
  }
  return catalogResponse(entries, new URL(request.url).searchParams, current.origin);
}
