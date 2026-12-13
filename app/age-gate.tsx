import { MediaAd } from "./media-ad";
import type { ReactNode } from "react";
import { isAdultEntry } from "./age-rating.mjs";
import type { Entry } from "./records";
import { AgeConfirmation } from "./age-confirmation";

export function ageGate(entry: Entry, reveal: () => Promise<ReactNode>) {
  if (!isAdultEntry(entry)) return null;

  return <AgeConfirmation reveal={reveal}><div className="media-edition age-gate" data-edition={entry.section.toLowerCase()}>
    <main className="age-gate-card" aria-labelledby="age-gate-title">
      <span className="age-gate-marker" aria-hidden="true">18+</span>
      <h1 id="age-gate-title">Contenido para mayores de 18 años</h1>
      <p>Esta obra puede incluir violencia gráfica, contenido sexual u otros temas para adultos.</p>
      <p>Al continuar, declaras que tienes al menos 18 años y que puedes acceder a este contenido según la normativa de tu lugar de residencia.</p>
      <div className="age-gate-actions">
        <button className="wiki-primary" type="submit">Soy mayor de edad y continuar</button>
        <a href="/#catalog">Regresar</a>
      </div>
      <a className="age-gate-privacy" href="https://games.nexodistrito.lat/privacidad/">Política de privacidad</a>
      <MediaAd edition={entry.section === "Manga" ? "manga" : "anime"} placement="notice"/>
    </main>
  </div></AgeConfirmation>;
}
