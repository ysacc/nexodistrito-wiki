import { headers } from "next/headers";
export async function site() {
  const requested=(await headers()).get("host")?.split(":")[0];
  const name=requested==="manga.nexodistrito.lat"?"manga":"anime";
  const indexable=requested===name+".nexodistrito.lat";
  const allowed=indexable || (process.env.NODE_ENV!=="production" && ["localhost","127.0.0.1"].includes(requested ?? ""));
  return {name, origin:"https://"+name+".nexodistrito.lat", indexable, allowed};
}
