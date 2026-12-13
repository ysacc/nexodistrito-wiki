"use client";

import { useEffect, useState } from "react";

export type EpisodeAd = { key: string; src: string };
type ConsentWindow = Window & {
  nexoConsent?: { current: () => { advertising?: boolean } | null };
};

function frameDocument(ad: EpisodeAd) {
  const options = JSON.stringify({ key: ad.key, format: "iframe", height: 250, width: 300, params: {} });
  const src = ad.src.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  return `<!doctype html><html lang="es"><meta charset="utf-8">
    <style>html,body{margin:0;overflow:hidden;background:transparent}</style>
    <script>window.atOptions=${options}</script>
    <script data-cfasync="false" src="${src}"></script></html>`;
}

export function EpisodeAds({ units }: { units: EpisodeAd[] }) {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!units.length) return;
    const update = () => {
      const consent = (window as ConsentWindow).nexoConsent?.current();
      setAllowed(consent?.advertising === true &&
        (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl !== true);
    };
    document.addEventListener("nexo:consent-change", update);
    window.addEventListener("pageshow", update);
    update();
    return () => {
      document.removeEventListener("nexo:consent-change", update);
      window.removeEventListener("pageshow", update);
    };
  }, [units]);

  if (!allowed) return null;
  return <aside className="episode-ad-grid" aria-label="Publicidad">
    {units.map(ad => <div className="episode-ad" key={ad.key}>
      <p>Publicidad</p>
      <iframe title="Publicidad de Adsterra" loading="lazy" width={300} height={250}
        referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-popups"
        srcDoc={frameDocument(ad)} />
    </div>)}
  </aside>;
}
