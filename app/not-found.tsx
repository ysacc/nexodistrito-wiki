import { MediaAd } from "./media-ad";
import { site } from "./site";

export default async function NotFound() {
  const { name } = await site();
  const edition = name === "manga" ? "manga" : "anime";
  return <div className="media-edition" data-edition={edition}>
    <main className="detail">
      <h1>Página no encontrada</h1>
      <a href="/#catalog">Volver al catálogo</a>
      <MediaAd edition={edition}/>
    </main>
  </div>;
}
