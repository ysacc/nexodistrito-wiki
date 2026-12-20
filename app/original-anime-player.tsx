import { SponsoredOffer } from "./sponsored-offer";
import { frequencyPanels } from "./chapters";
import { shrinkMeOriginalLink } from "./affiliates";

export function OriginalAnimePlayer() {
  const sponsoredDownload = shrinkMeOriginalLink();
  return <>
    <div className="media-access-actions"><SponsoredOffer edition="anime"/></div>
    <video controls playsInline preload="metadata" poster="/covers/frecuencia-cero.webp" aria-label="Frecuencia Cero, capítulo uno">
      <source src="/frecuencia-cero/capitulo-1.mp4" type="video/mp4"/>
      <track src="/frecuencia-cero/capitulo-1.vtt" kind="captions" srcLang="es" label="Español" default/>
    </video>
    {sponsoredDownload && <p><a className="chapter-cta" href={sponsoredDownload}
      rel="sponsored noopener noreferrer" target="_blank">Descargar el corto con publicidad ↗</a></p>}
    <details><summary>Leer transcripción</summary>{frequencyPanels.map(panel=><p key={panel.caption}>{panel.caption}</p>)}</details>
  </>;
}
