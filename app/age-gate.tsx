import { cookies } from "next/headers";
import { isAdultEntry } from "./age-rating.mjs";
import type { Entry } from "./records";

const cookieName = "nexo_media_age";
const noticeVersion = "18-v1";

async function confirmAdultAge() {
  "use server";
  const jar = await cookies();
  jar.set(cookieName, noticeVersion, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function ageGate(entry: Entry) {
  if (!isAdultEntry(entry)) return null;
  if ((await cookies()).get(cookieName)?.value === noticeVersion) return null;

  return <div className="media-edition age-gate" data-edition={entry.section.toLowerCase()}>
    <main className="age-gate-card" aria-labelledby="age-gate-title">
      <span className="age-gate-marker" aria-hidden="true">18+</span>
      <h1 id="age-gate-title">Contenido para mayores de 18 años</h1>
      <p>Esta obra puede incluir violencia gráfica, contenido sexual u otros temas para adultos.</p>
      <p>Al continuar, declaras que tienes al menos 18 años y que puedes acceder a este contenido según la normativa de tu lugar de residencia. Guardamos tu confirmación en una cookie de sesión de este sitio.</p>
      <div className="age-gate-actions">
        <form action={confirmAdultAge}>
          <button className="wiki-primary" type="submit">Soy mayor de edad y continuar</button>
        </form>
        <a href="/#catalog">Regresar</a>
      </div>
      <a className="age-gate-privacy" href="https://games.nexodistrito.lat/privacidad/">Política de privacidad</a>
    </main>
  </div>;
}
