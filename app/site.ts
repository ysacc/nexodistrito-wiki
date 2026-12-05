import { headers } from "next/headers";
export async function site() {
  const requested=(await headers()).get("host")?.split(":")[0];
  const name=requested==="manga.nexodistrito.lat"?"manga":"anime";
  return {name, origin:"https://"+name+".nexodistrito.lat", indexable:requested===name+".nexodistrito.lat"};
}
