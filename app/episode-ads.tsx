"use client";

import { useEffect, useRef, useState } from "react";

export type EpisodeAd = { key: string; src: string; format: "compact" | "wide" | "native" };
const dimensions = { compact: { width: 300, height: 250 }, wide: { width: 728, height: 90 } };
type ConsentWindow = Window & {
  nexoConsent?: { current: () => { advertising?: boolean } | null };
};

function frameDocument(ad: EpisodeAd) {
  const src = ad.src.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  const loader = `<script data-cfasync="false" src="${src}"></script>`;
  const content = ad.format === "native"
    ? `<div id="container-${ad.key}"></div><script async data-cfasync="false" src="${src}"></script>`
    : `<script>window.atOptions=${JSON.stringify({ key: ad.key, format: "iframe", ...dimensions[ad.format], params: {} })}</script>${loader}`;
  return `<!doctype html><html lang="es"><meta charset="utf-8">
    <style>html,body{margin:0;overflow:hidden;background:transparent}</style>${content}</html>`;
}

export function EpisodeAds({ units }: { units: EpisodeAd[] }) {
  const [allowed, setAllowed] = useState(false);
  const [width, setWidth] = useState(0);
  const region = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = region.current;
    if (!allowed || !element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [allowed]);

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
  return <aside className="episode-ad-grid" aria-label="Publicidad" ref={region}>
    {units.filter(ad => width >= (ad.format === "native" ? 1 : dimensions[ad.format].width)).map(ad => {
      const size = ad.format === "native" ? { width: "100%", height: 300 } : dimensions[ad.format];
      return <div className={`episode-ad episode-ad--${ad.format}`} key={ad.key}>
        <p>Publicidad</p>
        <iframe title="Publicidad de Adsterra" loading="lazy" {...size}
          referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-popups"
          srcDoc={frameDocument(ad)} />
      </div>;
    })}
  </aside>;
}
