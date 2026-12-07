import { cdJapanLink } from "./affiliates";

export function CDJapan() {
  const link = cdJapanLink();
  return <aside className="editorial-link" aria-labelledby="cdjapan-title">
    <h2 id="cdjapan-title">Manga impreso en japonés</h2>
    <p>Explora las ediciones físicas disponibles en CDJapan.</p>
    <a className="chapter-cta" href={link.url} rel={link.sponsored ? "sponsored" : undefined}>Explorar CDJapan</a>
    {link.sponsored && <p>Podemos recibir una comisión por compras realizadas a través de este enlace.</p>}
  </aside>;
}
