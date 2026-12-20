"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export type EpisodeAd = { key: string; src: string; format: "compact" | "wide" | "strip" | "native" };
type Sponsor = { title: string; description: string; url: string; cta: string };
type ConsentWindow = Window & {
  nexoConsent?: { current: () => { advertising?: boolean } | null };
};

const dimensions = {
  compact: {width:300,height:250},
  strip: {width:468,height:60},
  wide: {width:728,height:90},
};

function frameDocument(ad: EpisodeAd) {
  const src = ad.src.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  const content = ad.format === "native"
    ? `<div id="container-${ad.key}"></div><script async data-cfasync="false" src="${src}"></script>`
    : `<script>window.atOptions=${JSON.stringify({ key:ad.key, format:"iframe", ...dimensions[ad.format], params:{} })}</script>
       <script data-cfasync="false" src="${src}"></script>`;
  return `<!doctype html><html lang="es"><meta charset="utf-8">
    <style>html,body{margin:0;overflow:hidden;background:transparent}</style>
    <body>${content}<script>
      function report(){
        const creative=[...document.querySelectorAll('iframe,img,a')].find(candidate => {
          const url=candidate.getAttribute(candidate.tagName==='A'?'href':'src') || '';
          return (candidate.hasAttribute('srcdoc') || url.startsWith('https://') || url.startsWith('//')) &&
            candidate.getBoundingClientRect().height>=20;
        });
        if(!creative)return;
        parent.postMessage({type:'nexo-episode-ad-size',height:document.body.scrollHeight},'*');
      }
      new ResizeObserver(report).observe(document.body);
      new MutationObserver(report).observe(document.body,{childList:true,subtree:true});
      document.addEventListener('load',report,true);
      report();
    </script></body></html>`;
}

function DisplayUnit({ ad, onEmpty }: { ad: EpisodeAd; onEmpty: (key: string) => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => onEmpty(ad.key), 6500);
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.data?.type !== "nexo-episode-ad-size") return;
      const value = event.data.height;
      if (typeof value !== "number" || !Number.isFinite(value) || value < 20) return;
      window.clearTimeout(timer);
      setHeight(ad.format === "native" ? Math.min(280, Math.ceil(value)) : dimensions[ad.format].height);
    };
    window.addEventListener("message", receive);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("message", receive);
    };
  }, [ad, onEmpty]);

  return <aside className={`gateway-ad gateway-ad-${ad.format}${height ? "" : " gateway-ad-pending"}`} aria-label="Publicidad" aria-hidden={!height}>
    {Boolean(height) && <p>Publicidad</p>}
    <iframe ref={frame} title="Publicidad de Adsterra" width="100%" height={height || (ad.format === "native" ? 250 : dimensions[ad.format].height)}
      tabIndex={height ? 0 : -1} referrerPolicy="strict-origin-when-cross-origin"
      sandbox="allow-scripts allow-popups" srcDoc={frameDocument(ad)}/>
  </aside>;
}

export function EpisodeAds({ units, sponsor, preferBanner = false, fallback = null }: { units: EpisodeAd[]; sponsor?: Sponsor | null; preferBanner?: boolean; fallback?: ReactNode }) {
  const sizingMarker = useRef<HTMLSpanElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [fittingWidth, setFittingWidth] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);

  const markEmpty = useCallback((key: string) => setFailed(previous => [...previous, key]), []);

  useEffect(() => {
    if (!units.length && !sponsor) return;
    const update = () => {
      const consent = (window as ConsentWindow).nexoConsent?.current();
      setAllowed(consent?.advertising === true &&
        (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl !== true);

    };
    document.addEventListener("nexo:consent-change", update);
    window.addEventListener("pageshow", update);
    const host = sizingMarker.current?.closest("[data-media-ad]") ?? sizingMarker.current?.parentElement;
    const measure = new ResizeObserver(([entry]) => setFittingWidth(entry.contentRect.width));
    if (host) measure.observe(host);
    update();
    return () => {
      document.removeEventListener("nexo:consent-change", update);
      window.removeEventListener("pageshow", update);
      measure.disconnect();
    };
  }, [units, sponsor]);

  const available = units.filter(unit => !failed.includes(unit.key));
  const banner = preferBanner && available.find(ad =>
    (ad.format === "wide" && fittingWidth >= 728) || (ad.format === "strip" && fittingWidth >= 468));
  const unit = banner || (fittingWidth >= 300 ? available.find(ad => ad.format === "compact") : undefined)
    || available.find(ad => ad.format === "native");
  return <>
    <span ref={sizingMarker} hidden/>
    {allowed && fittingWidth > 0 && unit ? <>
      <DisplayUnit key={unit.key} ad={unit} onEmpty={markEmpty}/>{fallback}
    </> : allowed && fittingWidth > 0 && sponsor ? <aside className="gateway-ad gateway-sponsor" aria-label="Publicidad">
      <p>Publicidad</p><strong>{sponsor.title}</strong>
      <a href={sponsor.url} target="_blank" rel="sponsored noopener noreferrer">{sponsor.cta} ↗</a>
    </aside> : fallback}
  </>;
}
